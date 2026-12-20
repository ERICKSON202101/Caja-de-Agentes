import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("public/index.html", root), "utf8");
const app = readFileSync(new URL("public/src/app.js", root), "utf8");

test("each required field is associated with its bilingual inline error region", () => {
  assert.match(html, /id="business-name"[^>]*aria-describedby="name-error"/);
  assert.match(html, /id="name-error" role="alert"/);
  assert.match(html, /id="business-type"[^>]*aria-describedby="type-error"/);
  assert.match(html, /id="type-error" role="alert"/);
  assert.match(app, /nameRequired:/);
  assert.match(app, /typeRequired:/);
});

test("invalid fields expose aria-invalid and focus moves to the first invalid field", () => {
  assert.match(app, /field\.setAttribute\("aria-invalid", message \? "true" : "false"\)/);
  assert.match(app, /setFieldError\(nameInput, nameError, t\.nameRequired\)[\s\S]*?nameInput\.focus\(\)/);
  assert.match(app, /setFieldError\(typeSelect, typeError, t\.typeRequired\)[\s\S]*?typeSelect\.focus\(\)/);
});

test("correcting a field clears its error state", () => {
  assert.match(app, /nameInput\.addEventListener\("input", \(\) => clearFieldError\(nameInput, nameError\)\)/);
  assert.match(app, /typeSelect\.addEventListener\("change", \(\) => clearFieldError\(typeSelect, typeError\)\)/);
});

test("changing interface language clears stale validation state", () => {
  assert.match(app, /function applyLanguage\(language\)[\s\S]*?clearFieldError\(nameInput, nameError\)[\s\S]*?clearFieldError\(typeSelect, typeError\)/);
});
