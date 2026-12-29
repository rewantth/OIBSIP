"use strict";

// There is no server, so the form hands the message to the visitor's email app.
// encodeURIComponent keeps "&", "?" and line breaks from cutting the message short.
function buildMailto(to, { name, email, subject, message }) {
  const title = subject.trim() || `Portfolio enquiry from ${name.trim()}`;
  const body = `${message.trim()}\n\n${name.trim()}\n${email.trim()}`;
  return `mailto:${to}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

if (typeof document !== "undefined") {
  const form = document.getElementById("contact-form");

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const to = form.getAttribute("action").replace("mailto:", "");
      window.location.href = buildMailto(to, Object.fromEntries(new FormData(form)));
    });
  }
}

if (typeof module !== "undefined") {
  module.exports = { buildMailto };
}
