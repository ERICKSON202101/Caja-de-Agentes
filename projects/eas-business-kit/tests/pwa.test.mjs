import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("public/index.html", root), "utf8");
const manifest = JSON.parse(readFileSync(new URL("public/manifest.webmanifest", root), "utf8"));
const worker = readFileSync(new URL("public/service-worker.js", root), "utf8");
const icon = readFileSync(new URL("public/assets/eas-icon.svg", root), "utf8");
const app = readFileSync(new URL("public/src/app.js", root), "utf8");
const wrangler = JSON.parse(readFileSync(new URL("wrangler.jsonc", root), "utf8"));

test("HTML links a local PWA manifest and theme metadata", () => {
  assert.match(html, /rel=["']manifest["'][^>]*href=["']\.\/manifest\.webmanifest["']/);
  assert.match(html, /name=["']theme-color["']/);
  assert.match(html, /rel=["']apple-touch-icon["']/);
});

test("PWA manifest is install-oriented and uses a local icon", () => {
  assert.equal(manifest.name, "EAS Business Kit 1.0");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "./index.html");
  assert.equal(manifest.scope, "./");
  assert.ok(manifest.icons.some((entry) => entry.src === "./assets/eas-icon.svg"));
  assert.equal(manifest.icons.some((entry) => /^https?:/.test(entry.src)), false);
});

test("service worker precaches the complete local application shell", () => {
  for (const asset of ["./", "./index.html", "./manifest.webmanifest", "./src/styles.css", "./src/app.js", "./assets/eas-icon.svg"]) {
    assert.ok(worker.includes(asset), "missing precached asset: " + asset);
  }
  assert.match(worker, /addAll\(APP_SHELL\)/);
  assert.match(worker, /request\.mode === "navigate"/);
  assert.match(worker, /caches\.delete\(key\)/);
});

test("service worker registration is restricted to secure contexts", () => {
  const app = readFileSync(new URL("public/src/app.js", root), "utf8");
  assert.match(app, /"serviceWorker" in navigator && window\.isSecureContext/);
  assert.match(app, /register\("\.\/service-worker\.js"\)/);
});

test("app icon is a local scalable SVG with the EAS identity", () => {
  assert.match(icon, /<svg[^>]+viewBox=["']0 0 512 512["']/);
  assert.match(icon, />EAS<\/text>/);
});

const publicSource = [html, manifest && JSON.stringify(manifest), worker, icon, app].join("\n");
test("public PWA files do not contain server-side credential names", () => {
  assert.doesNotMatch(publicSource, /EAS_PREVIEW_PASSWORD|EAS_PREVIEW_SESSION_SECRET/);
});

test("Cloudflare config runs the Worker before serving only the public asset directory", () => {
  assert.equal(wrangler.main, "worker.mjs");
  assert.equal(wrangler.assets.directory, "./public");
  assert.equal(wrangler.assets.binding, "ASSETS");
  assert.equal(wrangler.assets.run_worker_first, true);
});

test("service worker bypasses authentication endpoints", () => {
  assert.match(worker, /url\.pathname\.startsWith\("\/__auth\/"\)/);
  assert.match(worker, /Authentication endpoints must always reach the Worker/);
});

test("service worker parses Cache-Control directives before caching", () => {
  assert.match(worker, /function isCacheableResponse\(response\)/);
  assert.match(worker, /directives\.includes\("no-store"\)/);
  assert.equal((worker.match(/isCacheableResponse\(response\)/g) || []).length, 3);
});
