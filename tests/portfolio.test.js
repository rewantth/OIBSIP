"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { buildMailto } = require("../portfolio/script.js");

const fields = { name: " Asha ", email: "asha@example.com", subject: "Work & study", message: "Hello?\nSecond line" };

test("encodes the message so special characters survive", () => {
  const url = new URL(buildMailto("me@example.com", fields));
  assert.equal(url.pathname, "me@example.com");
  assert.equal(url.searchParams.get("subject"), "Work & study");
  assert.equal(url.searchParams.get("body"), "Hello?\nSecond line\n\nAsha\nasha@example.com");
});

test("writes a subject when the visitor leaves it blank", () => {
  const url = new URL(buildMailto("me@example.com", { ...fields, subject: "  " }));
  assert.equal(url.searchParams.get("subject"), "Portfolio enquiry from Asha");
});
