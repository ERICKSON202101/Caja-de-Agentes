import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const app = readFileSync(new URL("public/src/app.js", root), "utf8");

test("initial language setup clears both field errors and marks fields as valid", () => {
  assert.match(app, /function clearFieldError\(field, errorElement\)[\s\S]*?setFieldError\(field, errorElement, ""\)/);
  assert.match(app, /function setFieldError\(field, errorElement, message\)[\s\S]*?field\.setAttribute\("aria-invalid", message \? "true" : "false"\)/);
  assert.match(app, /clearFieldError\(nameInput, nameError\)[\s\S]*?clearFieldError\(typeSelect, typeError\)/);
  assert.match(app, /applyLanguage\("es"\);/);
});

test("both validation messages are reset during initial language application", () => {
  const languageFunction = app.match(/function applyLanguage\(language\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(languageFunction, "applyLanguage should be defined");
  assert.match(languageFunction, /clearFieldError\(nameInput, nameError\)/);
  assert.match(languageFunction, /clearFieldError\(typeSelect, typeError\)/);
});
