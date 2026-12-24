import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const workerSource = readFileSync(new URL("../public/service-worker.js", import.meta.url), "utf8");

function createWorkerHarness(fetchResponse) {
  const listeners = new Map();
  const stored = [];
  let fetchCalls = 0;
  const self = {
    location: { origin: "https://eas.example.test" },
    clients: { claim() {} },
    addEventListener(type, listener) { listeners.set(type, listener); },
    skipWaiting() {}
  };
  const caches = {
    match: async () => null,
    open: async () => ({ put: async (key, response) => stored.push({ key, response }) })
  };
  const fetch = async () => {
    fetchCalls += 1;
    return fetchResponse.clone();
  };

  runInNewContext(workerSource, { self, caches, fetch, URL, Response });
  return {
    stored,
    get fetchCalls() { return fetchCalls; },
    async dispatch(request) {
      let responsePromise;
      listeners.get("fetch")({
        request,
        respondWith(promise) { responsePromise = promise; }
      });
      if (responsePromise) return responsePromise;
      return undefined;
    }
  };
}

test("authentication requests bypass the service worker without fetching or caching", async () => {
  const harness = createWorkerHarness(new Response("ok"));
  const result = await harness.dispatch({
    method: "GET",
    mode: "cors",
    url: "https://eas.example.test/__auth/logout"
  });

  assert.equal(result, undefined);
  assert.equal(harness.fetchCalls, 0);
  assert.equal(harness.stored.length, 0);
});

test("no-store responses are returned but never written to cache", async () => {
  const harness = createWorkerHarness(new Response("private", {
    headers: { "Cache-Control": "private, no-store" }
  }));
  const result = await harness.dispatch({
    method: "GET",
    mode: "cors",
    url: "https://eas.example.test/src/private.json"
  });

  assert.equal(await result.text(), "private");
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(harness.stored.length, 0);
});

test("a similarly named directive is not mistaken for no-store", async () => {
  const harness = createWorkerHarness(new Response("public", {
    headers: { "Cache-Control": "public, no-storex" }
  }));
  const result = await harness.dispatch({
    method: "GET",
    mode: "cors",
    url: "https://eas.example.test/src/public.json"
  });

  assert.equal(await result.text(), "public");
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(harness.stored.length, 1);
});

test("navigation responses marked no-store are not cached as the app shell", async () => {
  const harness = createWorkerHarness(new Response("private page", {
    headers: { "Cache-Control": "no-store" }
  }));
  const result = await harness.dispatch({
    method: "GET",
    mode: "navigate",
    url: "https://eas.example.test/private"
  });

  assert.equal(await result.text(), "private page");
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(harness.stored.length, 0);
});
