/**
 * Expo's static web export emits root-absolute asset paths (e.g.
 * `/_expo/static/js/...`, `/assets/...`), which 404 once the site is
 * served from a GitHub Pages *project* page subpath like
 * `/management-system/`. This rewrites those two prefixes in every
 * exported .html/.js file to include the subpath, and drops a
 * `.nojekyll` marker so GitHub Pages doesn't run Jekyll and silently
 * drop the underscore-prefixed `_expo` directory.
 *
 * Usage: BASE_PATH=/management-system node scripts/fix-gh-pages-base-path.js [distDir]
 */
const fs = require("fs");
const path = require("path");

const basePath = (process.env.BASE_PATH || "").replace(/\/$/, "");
const distDir = path.resolve(process.argv[2] || "dist");

if (!basePath) {
  console.log("BASE_PATH not set — skipping asset path rewrite.");
} else if (!fs.existsSync(distDir)) {
  console.error(`Export directory not found: ${distDir}`);
  process.exit(1);
} else {
  let filesTouched = 0;

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(html|js)$/.test(entry.name)) {
        const original = fs.readFileSync(full, "utf8");
        const rewritten = original
          .replace(/(["'(])\/_expo\//g, `$1${basePath}/_expo/`)
          .replace(/(["'(])\/assets\//g, `$1${basePath}/assets/`);
        if (rewritten !== original) {
          fs.writeFileSync(full, rewritten);
          filesTouched++;
        }
      }
    }
  }

  walk(distDir);
  console.log(`Rewrote asset paths with base "${basePath}" in ${filesTouched} file(s).`);
}

fs.writeFileSync(path.join(distDir, ".nojekyll"), "");
console.log("Wrote .nojekyll");
