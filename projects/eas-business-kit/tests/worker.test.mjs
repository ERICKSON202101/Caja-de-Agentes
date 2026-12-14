import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.mjs";

const password = "test-only-password";
const sessionSecret = "local-test-secret-with-enough-entropy-0123456789";
const assets = { fetch: async (request) => new Response("asset:" + new URL(request.url).pathname) };
const env = { EAS_PREVIEW_PASSWORD: password, EAS_PREVIEW_SESSION_SECRET: sessionSecret, ASSETS: assets };

test("Worker blocks the app before static asset delivery when there is no session", async () => {
  const response = await worker.fetch(new Request("https://preview.example.test/"), env);
  assert.equal(response.status, 401);
  assert.match(await response.text(), /Vista previa privada/);
});

test("Worker allows a valid session to fetch the app shell", async () => {
  const login = await worker.fetch(new Request("https://preview.example.test/__auth/login", {
    method: "POST",
    body: new URLSearchParams({ password }),
    headers: { "content-type": "application/x-www-form-urlencoded" }
  }), env);
  assert.equal(login.status, 303);
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const response = await worker.fetch(new Request("https://preview.example.test/", { headers: { cookie } }), env);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "asset:/");
});

test("Worker does not expose tests, server code, or repository documentation", async () => {
  const token = (await import("../auth-gate.mjs")).createSessionToken;
  const session = await token(sessionSecret);
  for (const path of ["/tests/auth-gate.test.mjs", "/auth-gate.mjs", "/worker.mjs", "/README.md", "/wrangler.jsonc"]) {
    const response = await worker.fetch(new Request("https://preview.example.test" + path, {
      headers: { cookie: "eas_preview_session=" + session }
    }), env);
    assert.equal(response.status, 404, "must not serve " + path);
  }
});

test("Worker fails closed when the preview secrets are missing", async () => {
  const response = await worker.fetch(new Request("https://preview.example.test/"), { ASSETS: assets });
  assert.equal(response.status, 503);
});
