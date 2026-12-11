import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("index.html", root), "utf8");
const app = readFileSync(new URL("src/app.js", root), "utf8");
const css = readFileSync(new URL("src/styles.css", root), "utf8");

function ids(source) {
  return new Set([...source.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]));
}

test("HTML document declares a supported language and responsive viewport", () => {
  assert.match(html, /<html\s+lang=["'](?:es|en)["']/i);
  const viewport = html.match(/<meta\b(?=[^>]*\bname=["']viewport["'])([^>]*)>/i);
  assert.ok(viewport, "viewport meta tag must exist");
  assert.match(viewport[1], /\bcontent=["'][^"']*width=device-width/i);
});

test("every translated HTML key, including placeholders, exists in both dictionaries", () => {
  const dictionaries = [...app.matchAll(/^  (es|en): \{([\s\S]*?)^  \},?/gm)];
  assert.equal(dictionaries.length, 2, "expected Spanish and English dictionaries");
  const keysByLanguage = dictionaries.map(([, , body]) =>
    new Set([...body.matchAll(/(?:^|[,\s])([A-Za-z]\w*):/gm)].map((match) => match[1]))
  );
  const htmlKeys = new Set([
    ...html.matchAll(/data-i18n=["']([^"']+)["']/g),
    ...html.matchAll(/data-i18n-placeholder=["']([^"']+)["']/g)
  ].map((match) => match[1]));
  for (const key of htmlKeys) {
    assert.ok(keysByLanguage[0].has(key), "missing Spanish translation: " + key);
    assert.ok(keysByLanguage[1].has(key), "missing English translation: " + key);
  }
});

test("form labels, error descriptions and live regions reference existing IDs", () => {
  const htmlIds = ids(html);
  assert.equal(htmlIds.size, [...html.matchAll(/\bid=["']([^"']+)["']/g)].length, "HTML IDs must be unique");
  for (const [, referenceList] of html.matchAll(/aria-describedby=["']([^"']+)["']/g)) {
    for (const reference of referenceList.split(/\s+/)) assert.ok(htmlIds.has(reference), "missing described-by target: " + reference);
  }
  for (const [, target] of html.matchAll(/<label\b[^>]*for=["']([^"']+)["']/g)) {
    assert.ok(htmlIds.has(target), "label points to missing control: " + target);
  }
  assert.match(html, /id=["']save-status["'][^>]*role=["']status["']/);
  assert.match(html, /id=["']name-error["'][^>]*role=["']alert["']/);
  assert.match(html, /id=["']type-error["'][^>]*role=["']alert["']/);
});

test("JavaScript selectors used by the app exist in the HTML", () => {
  const htmlIds = ids(html);
  const selectors = [...app.matchAll(/document\.querySelector\(["']#([^"']+)["']\)/g)].map((match) => match[1]);
  for (const selector of selectors) assert.ok(htmlIds.has(selector), "missing HTML element: #" + selector);
});

test("responsive layout and visible keyboard focus styles are present", () => {
  assert.match(css, /@media\s*\(max-width:\s*560px\)/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /:focus\s*\{/);
});

test("application uses native browser APIs without remote script or stylesheet dependencies", () => {
  assert.doesNotMatch(html, /<script[^>]+src=["']https?:/i);
  assert.doesNotMatch(html, /<link[^>]+href=["']https?:/i);
  assert.doesNotMatch(css, /@import\s+(?:url\()?\s*["']?https?:/i, "CSS must not import remote stylesheets");
  assert.doesNotMatch(css, /url\(\s*["']?https?:/i, "CSS must not load remote assets");
});

test("Spanish and English dictionaries contain the same complete set of keys", () => {
  const dictionaries = [...app.matchAll(/^  (es|en): \{([\s\S]*?)^  \},?/gm)];
  const keysByLanguage = dictionaries.map(([, , body]) =>
    [...body.matchAll(/(?:^|[,\s])([A-Za-z]\w*):/gm)].map((match) => match[1])
  );
  assert.equal(new Set(keysByLanguage[0]).size, keysByLanguage[0].length, "Spanish dictionary must not repeat keys");
  assert.equal(new Set(keysByLanguage[1]).size, keysByLanguage[1].length, "English dictionary must not repeat keys");
  assert.deepEqual([...keysByLanguage[0]].sort(), [...keysByLanguage[1]].sort(), "Spanish and English dictionaries must define identical keys");
});
