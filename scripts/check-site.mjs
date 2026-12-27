#!/usr/bin/env node
/**
 * Zero-dependency static validator for go.eatatbeacon.com.
 * Runs in GitHub Actions on every PR and push to main.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT, "site");
const EXPECTED_HOST = "go.eatatbeacon.com";

const errors = [];

function fail(msg) {
  errors.push(msg);
}

// 1. Validate site/CNAME and site/.nojekyll
const cnamePath = path.join(SITE_DIR, "CNAME");
if (!fs.existsSync(cnamePath)) {
  fail("Missing site/CNAME");
} else {
  const cname = fs.readFileSync(cnamePath, "utf8").trim();
  if (cname !== EXPECTED_HOST) {
    fail(`site/CNAME must be "${EXPECTED_HOST}", got "${cname}"`);
  }
}

if (!fs.existsSync(path.join(SITE_DIR, ".nojekyll"))) {
  fail("Missing site/.nojekyll");
}

// 2. Walk site/ to ensure no hidden/env/secret files leaked into static publish folder
const FORBIDDEN_PATTERNS = [/^\.env/i, /secret/i, /token/i, /\.pem$/i, /\.key$/i];
function walk(dir, rel = "") {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const entryRel = rel ? `${rel}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.name !== ".nojekyll" && entry.name.startsWith(".")) {
      fail(`Hidden file/folder not allowed in site/: ${entryRel}`);
    }
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.test(entry.name)) {
        fail(`Potentially sensitive file not allowed in site/: ${entryRel}`);
      }
    }
    if (entry.isDirectory()) {
      walk(full, entryRel);
    }
  }
}
walk(SITE_DIR);

// 3. Validate each landing page folder under site/<slug>/
const subdirs = fs
  .readdirSync(SITE_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

if (subdirs.length === 0) {
  fail("Expected at least one campaign folder under site/<slug>/");
}

for (const slug of subdirs) {
  const pageDir = path.join(SITE_DIR, slug);
  const indexPath = path.join(pageDir, "index.html");
  if (!fs.existsSync(indexPath)) {
    fail(`Missing index.html in site/${slug}/`);
    continue;
  }

  const html = fs.readFileSync(indexPath, "utf8");

  if (!/<title>[^<]+<\/title>/i.test(html)) {
    fail(`site/${slug}/index.html is missing a <title> tag`);
  }

  if (/gifts\.eatatbeacon\.com/i.test(html)) {
    fail(`site/${slug}/index.html still references placeholder host gifts.eatatbeacon.com`);
  }

  const expectedCanonical = `https://${EXPECTED_HOST}/${slug}/`;
  if (!html.includes(`href="${expectedCanonical}"`)) {
    fail(`site/${slug}/index.html canonical should point to ${expectedCanonical}`);
  }

  // Verify every local relative assets/... reference exists on disk
  const assetRefs = new Set();
  for (const m of html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)) {
    assetRefs.add(m[1]);
  }
  for (const m of html.matchAll(/url\(["']?(assets\/[^"')]+)["']?\)/g)) {
    assetRefs.add(m[1]);
  }
  for (const m of html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)) {
    for (const part of m[1].split(",")) {
      const ref = part.trim().split(/\s+/)[0];
      if (ref && ref.startsWith("assets/")) {
        assetRefs.add(ref);
      }
    }
  }

  for (const ref of assetRefs) {
    const fileRef = ref.split("?")[0].split("#")[0];
    const fullAsset = path.join(pageDir, fileRef);
    if (!fs.existsSync(fullAsset)) {
      fail(`site/${slug}/index.html references missing asset: ${ref}`);
    }
  }

  console.log(`✓ site/${slug}/ (${assetRefs.size} local assets verified)`);
}

if (errors.length > 0) {
  console.error("\nSite validation failed:");
  for (const err of errors) {
    console.error(`  ✗ ${err}`);
  }
  process.exit(1);
}

console.log(`\nAll static site checks passed for ${EXPECTED_HOST}.`);
