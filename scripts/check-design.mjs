import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function fail(message) {
  failures.push(message);
}

function lin(channel) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const value = parseInt(hex.slice(1), 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a, b) {
  const left = luminance(a);
  const right = luminance(b);
  const hi = Math.max(left, right);
  const lo = Math.min(left, right);
  return (hi + 0.05) / (lo + 0.05);
}

function color(source, name) {
  const match = source.match(new RegExp(`${name}:\\s*"(#[0-9A-Fa-f]{6})"`));
  return match?.[1] ?? "";
}

const brand = read("src/config/brand.config.ts");
const vars = read("src/lib/brand-vars.ts");
const css = read("src/app/globals.css");

const muted = color(brand, "textMuted");
const page = color(brand, "page");
const panel = color(brand, "panel");
const secondary = color(brand, "textSecondary");

if (!muted || !page || !panel || !secondary) {
  fail("brand.config.ts is missing textMuted, page, panel, or textSecondary");
} else {
  const onPage = contrast(muted, page);
  const onPanel = contrast(muted, panel);
  const secondaryOnPanel = contrast(secondary, panel);
  if (onPage < 4.5) fail(`muted text on page is ${onPage.toFixed(2)}:1`);
  if (onPanel < 4.5) fail(`muted text on panel is ${onPanel.toFixed(2)}:1`);
  if (secondaryOnPanel - onPanel < 1.5) {
    fail("muted text is too close to secondary text");
  }
  if (!vars.includes(`textMuted: "${muted}"`)) fail("brand-vars fallback textMuted does not match brand.config");
  if (!css.includes(`--text-muted: ${muted}`)) fail(":root --text-muted does not match brand.config");
}

for (const token of ["--color-text-primary: var(--text-primary)", "--color-text-secondary: var(--text-secondary)", "--color-text-muted: var(--text-muted)", "--color-text-on-accent: var(--text-on-accent)"]) {
  if (!css.includes(token)) fail(`globals.css is missing ${token}`);
}

if (!vars.includes('"--font-brand"') || !vars.includes('"--font-ui"')) {
  fail("getBrandCssVars does not emit font variables");
}
if (css.includes("shadow-gold") || css.includes("@import url(")) {
  fail("globals.css still hardcodes the old font import or gold shadow");
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(tsx|css)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const hex = /#[0-9A-Fa-f]{3,8}\b/g;
for (const file of walk(path.join(root, "src/components"))) {
  const text = fs.readFileSync(file, "utf8");
  const found = text.match(hex);
  if (found) fail(`${path.relative(root, file)} has hardcoded color ${found.join(", ")}`);
}

const rootStart = css.indexOf(":root");
const rootEnd = css.indexOf("}", rootStart);
const outsideRoot = css.slice(0, rootStart) + css.slice(rootEnd + 1);
for (const line of outsideRoot.split("\n")) {
  if (line.includes("--color-success") || line.includes("--color-error")) continue;
  const found = line.match(hex);
  if (found) fail(`globals.css has undocumented color ${found.join(", ")}: ${line.trim()}`);
}

if (failures.length) {
  for (const message of failures) console.error(message);
  process.exit(1);
}

console.log("design checks passed");
