"use strict";

const ABSOLUTE_ZERO_C = -273.15;
const HISTORY_KEY = "oibsip.temperature.history";
const HISTORY_LIMIT = 10;

const UNITS = {
  celsius: { symbol: "°C", toCelsius: (v) => v, fromCelsius: (c) => c },
  fahrenheit: { symbol: "°F", toCelsius: (v) => ((v - 32) * 5) / 9, fromCelsius: (c) => (c * 9) / 5 + 32 },
  kelvin: { symbol: "K", toCelsius: (v) => v + ABSOLUTE_ZERO_C, fromCelsius: (c) => c - ABSOLUTE_ZERO_C },
};

// Returns null for blank input and NaN for anything that is not a finite number.
function parseValue(text) {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : NaN;
}

function convert(value, from, to) {
  const celsius = UNITS[from].toCelsius(value);
  // The small margin absorbs floating point error at exactly absolute zero.
  if (celsius < ABSOLUTE_ZERO_C - 1e-9) {
    throw new RangeError("That is below absolute zero.");
  }
  const result = UNITS[to].fromCelsius(celsius);
  if (!Number.isFinite(result)) {
    throw new RangeError("That number is too large to convert.");
  }
  return result;
}

// Up to four decimal places, without trailing zeros.
function format(number, unit) {
  return `${Number(number.toFixed(4))} ${UNITS[unit].symbol}`;
}

function describe({ value, from, to }) {
  return `${format(value, from)} = ${format(convert(value, from, to), to)}`;
}

// Newest first. Repeating a conversion moves it to the top instead of listing it twice.
function addToHistory(history, entry) {
  const others = history.filter((e) => e.value !== entry.value || e.from !== entry.from || e.to !== entry.to);
  return [entry, ...others].slice(0, HISTORY_LIMIT);
}

// Saved history can be missing, damaged or edited by hand, so keep only entries that still convert.
function parseHistory(json) {
  let data;
  try {
    data = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const valid = data.filter((e) => {
    if (!e || !Number.isFinite(e.value) || !Object.hasOwn(UNITS, e.from) || !Object.hasOwn(UNITS, e.to)) return false;
    try {
      convert(e.value, e.from, e.to);
      return true;
    } catch {
      return false;
    }
  });
  return valid.slice(0, HISTORY_LIMIT);
}

if (typeof document !== "undefined") {
  const form = document.getElementById("converter");
  const input = document.getElementById("value");
  const from = document.getElementById("from");
  const to = document.getElementById("to");
  const result = document.getElementById("result");
  const message = document.getElementById("message");
  const list = document.getElementById("history");
  const empty = document.getElementById("history-empty");
  const clearButton = document.getElementById("clear-history");

  // Storage can be blocked, for example by privacy settings. The history then lasts until the page closes.
  const loadHistory = () => {
    try {
      return parseHistory(localStorage.getItem(HISTORY_KEY));
    } catch {
      return [];
    }
  };
  const saveHistory = () => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Nothing to do: the list on screen is still correct.
    }
  };
  let history = loadHistory();

  const renderHistory = () => {
    list.replaceChildren(
      ...history.map((entry) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = describe(entry);
        button.addEventListener("click", () => {
          input.value = String(entry.value);
          from.value = entry.from;
          to.value = entry.to;
          update();
          input.focus();
        });
        const item = document.createElement("li");
        item.append(button);
        return item;
      })
    );
    empty.hidden = history.length > 0;
    clearButton.hidden = history.length === 0;
  };

  const show = (text, error = "") => {
    result.value = text;
    message.textContent = error;
    input.setAttribute("aria-invalid", String(error !== ""));
  };

  const update = () => {
    const value = parseValue(input.value);
    if (value === null) return show("");
    if (Number.isNaN(value)) return show("", "Enter a number, such as 25 or -40.");
    try {
      show(format(convert(value, from.value, to.value), to.value));
    } catch (error) {
      show("", error.message);
    }
  };

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    update();
    const value = parseValue(input.value);
    if (value === null) return show("", "Enter a value to convert.");
    // An empty result means update() rejected the value.
    if (result.value === "") return;
    history = addToHistory(history, { value, from: from.value, to: to.value });
    saveHistory();
    renderHistory();
  });
  form.addEventListener("reset", () => show(""));

  const swap = () => {
    [from.value, to.value] = [to.value, from.value];
    update();
  };
  document.getElementById("swap").addEventListener("click", swap);

  // Enter is handled by the form itself.
  document.addEventListener("keydown", (event) => {
    if (event.altKey && event.code === "KeyX") {
      event.preventDefault();
      swap();
    } else if (event.key === "Escape" && !(event.target instanceof HTMLSelectElement)) {
      input.value = "";
      show("");
      input.focus();
    }
  });

  clearButton.addEventListener("click", () => {
    history = [];
    saveHistory();
    renderHistory();
    input.focus();
  });

  // Browsers can restore typed values after a reload or back navigation.
  update();
  renderHistory();
}

if (typeof module !== "undefined") {
  module.exports = { parseValue, convert, format, describe, addToHistory, parseHistory };
}
