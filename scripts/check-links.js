"use strict";

// Checks that every local link, asset and #anchor in the HTML, CSS and Markdown files exists.
// External URLs are skipped so that CI does not fail when another site is down.

const fs = require("node:fs");
const path = require("node:path");

const SKIP_DIRS = new Set([".git", "node_modules"]);
const PATTERNS = {
  ".html": [/\s(?:href|src|action)\s*=\s*"([^"]*)"/gi],
  ".css": [/url\(\s*["']?([^"')]+)["']?\s*\)/gi],
  ".md": [/\]\(\s*<?([^)>\s]+)>?\s*\)/g],
};

function listFiles(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return SKIP_DIRS.has(entry.name) ? [] : listFiles(full, base);
    return [path.relative(base, full).split(path.sep).join("/")];
  });
}

function check(root) {
  // Compare against the real file names so that a case mistake fails on Windows and macOS too.
  const files = new Set(listFiles(root));
  const read = (file) => fs.readFileSync(path.join(root, file), "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const problems = [];

  for (const file of files) {
    const patterns = PATTERNS[path.extname(file)];
    if (!patterns) continue;
    const text = read(file);

    for (const pattern of patterns) {
      for (const [, link] of text.matchAll(pattern)) {
        // Anything with a scheme (https:, mailto:, data:) or a protocol-relative URL is external.
        if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(link)) continue;
        if (link === "" || link === "#") {
          problems.push(`${file}: empty link "${link}"`);
          continue;
        }

        const [target, anchor] = link.split("#");
        let resolved = target ? path.posix.join(path.posix.dirname(file), decodeURI(target.split("?")[0])) : file;
        if (resolved === "." || resolved.endsWith("/")) resolved = path.posix.join(resolved, "index.html");
        if (!files.has(resolved) && files.has(`${resolved}/index.html`)) resolved = `${resolved}/index.html`;

        if (!files.has(resolved)) {
          problems.push(`${file}: missing file "${link}"`);
        } else if (anchor && resolved.endsWith(".html") && !read(resolved).includes(`id="${anchor}"`)) {
          problems.push(`${file}: missing anchor "${link}"`);
        }
      }
    }
  }
  return problems;
}

if (require.main === module) {
  const problems = check(path.resolve(__dirname, ".."));
  problems.forEach((problem) => console.error(problem));
  console.log(problems.length ? `${problems.length} broken link(s)` : "All local links resolve");
  process.exitCode = problems.length ? 1 : 0;
}

module.exports = { check };
