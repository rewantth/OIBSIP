"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { parseValue, convert, format, describe, addToHistory, parseHistory } = require("../temperature-converter/script.js");

test("converts between all three units", () => {
  const cases = [
    [100, "celsius", "fahrenheit", 212],
    [100, "celsius", "kelvin", 373.15],
    [32, "fahrenheit", "celsius", 0],
    [32, "fahrenheit", "kelvin", 273.15],
    [273.15, "kelvin", "celsius", 0],
    [273.15, "kelvin", "fahrenheit", 32],
    [-40, "celsius", "fahrenheit", -40],
    [12.5, "kelvin", "kelvin", 12.5],
  ];
  for (const [value, from, to, expected] of cases) {
    assert.ok(Math.abs(convert(value, from, to) - expected) < 1e-9, `${value} ${from} to ${to}`);
  }
});

test("accepts absolute zero in every unit and rejects anything colder", () => {
  for (const [value, unit] of [[-273.15, "celsius"], [-459.67, "fahrenheit"], [0, "kelvin"]]) {
    assert.doesNotThrow(() => convert(value, unit, "kelvin"));
    assert.throws(() => convert(value - 0.01, unit, "kelvin"), /below absolute zero/);
  }
});

test("rejects a result too large to represent", () => {
  assert.throws(() => convert(1e308, "celsius", "fahrenheit"), /too large/);
});

test("tells blank input apart from text that is not a number", () => {
  assert.equal(parseValue("   "), null);
  assert.ok(Number.isNaN(parseValue("abc")));
  assert.ok(Number.isNaN(parseValue("Infinity")));
  assert.equal(parseValue(" -40.5 "), -40.5);
});

test("formats results without floating point noise", () => {
  assert.equal(format(convert(100, "fahrenheit", "celsius"), "celsius"), "37.7778 °C");
  assert.equal(format(373.15, "kelvin"), "373.15 K");
  assert.equal(describe({ value: 25, from: "celsius", to: "fahrenheit" }), "25 °C = 77 °F");
});

test("keeps history newest first, without duplicates, capped at ten", () => {
  let history = [];
  for (let value = 1; value <= 12; value++) {
    history = addToHistory(history, { value, from: "celsius", to: "kelvin" });
  }
  assert.equal(history.length, 10);
  assert.equal(history[0].value, 12);

  history = addToHistory(history, { value: 5, from: "celsius", to: "kelvin" });
  assert.equal(history.length, 10);
  assert.equal(history[0].value, 5);
  assert.equal(history.filter((e) => e.value === 5).length, 1);
});

test("ignores damaged saved history", () => {
  assert.deepEqual(parseHistory(null), []);
  assert.deepEqual(parseHistory("not json"), []);
  assert.deepEqual(parseHistory('{"value":1}'), []);

  const good = { value: 1, from: "celsius", to: "kelvin" };
  const bad = [
    null,
    { value: "1", from: "celsius", to: "kelvin" },
    { value: 1, from: "toString", to: "kelvin" },
    { value: -500, from: "celsius", to: "kelvin" },
  ];
  assert.deepEqual(parseHistory(JSON.stringify([...bad, good])), [good]);
});
