"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { check } = require("../scripts/check-links.js");

test("reports missing files, wrong case, missing anchors and empty links", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "links-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.writeFileSync(
    path.join(root, "index.html"),
    '<p id="top"></p><a href="#top"></a><a href="https://example.com"></a><!-- <a href="old.html"></a> -->' +
      '<a href="gone.html"></a><a href="Style.css"></a><a href="#nowhere"></a><a href="#"></a>'
  );
  fs.writeFileSync(path.join(root, "style.css"), 'a { background: url("missing.svg"); }');

  assert.deepEqual(check(root).sort(), [
    'index.html: empty link "#"',
    'index.html: missing anchor "#nowhere"',
    'index.html: missing file "Style.css"',
    'index.html: missing file "gone.html"',
    'style.css: missing file "missing.svg"',
  ]);
});
