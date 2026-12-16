import test from "node:test";
import assert from "node:assert/strict";
import {
  createSessionToken,
  verifySessionToken,
  handlePreviewAccess
} from "../auth-gate.mjs";

const password = "test-only-password";
const secret = "local-test-secret-with-enough-entropy-0123456789";
const now = 1_800_000_000_000;

function request(path = "/", options = {}) {
  return new Request("https://preview.example.test" + path, options);
}

test("preview fails closed when server secrets are missing", async () => {
  const response = await handlePreviewAccess(request(), {});
  assert.equal(response.status, 503);
});

test("unauthenticated requests receive a no-store login page, not app files", async () => {
  const response = await handlePreviewAccess(request(), { password, sessionSecret: secret, now });
  const body = await response.text();
  assert.equal(response.status, 401);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.match(body, /Private preview|Vista previa privada/);
  assert.doesNotMatch(body, /business-form/);
});

test("incorrect passwords are rejected", async () => {
  const body = new URLSearchParams({ password: "wrong-password" });
  const response = await handlePreviewAccess(request("/__auth/login", {
    method: "POST",
    body,
    headers: { "content-type": "application/x-www-form-urlencoded", "accept-language": "en" }
  }), { password, sessionSecret: secret, now });
  assert.equal(response.status, 401);
  assert.match(await response.text(), /password is incorrect/);
});

test("correct password receives a secure HttpOnly session cookie", async () => {
  const body = new URLSearchParams({ password });
  const response = await handlePreviewAccess(request("/__auth/login", {
    method: "POST",
    body,
    headers: { "content-type": "application/x-www-form-urlencoded" }
  }), { password, sessionSecret: secret, now });
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), "/");
  const cookie = response.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Strict/);
  assert.match(cookie, /Max-Age=43200/);
});

test("valid session grants access and expired or tampered sessions do not", async () => {
  const token = await createSessionToken(secret, now);
  assert.equal(await verifySessionToken(token, secret, now), true);
  assert.equal(await verifySessionToken(token, secret, now + 13 * 60 * 60 * 1000), false);
  assert.equal(await verifySessionToken(token + "x", secret, now), false);
  const response = await handlePreviewAccess(request("/", {
    headers: { cookie: "eas_preview_session=" + token }
  }), { password, sessionSecret: secret, now });
  assert.equal(response, null);
});

test("logout clears the session cookie", async () => {
  const response = await handlePreviewAccess(request("/__auth/logout"), {
    password, sessionSecret: secret, now
  });
  assert.match(response.headers.get("set-cookie"), /Max-Age=0/);
});

test("preview fails closed when the session signing secret is too short", async () => {
  const response = await handlePreviewAccess(request(), { password, sessionSecret: "short", now });
  assert.equal(response.status, 503);
});

test("malformed, oversized, and structurally invalid session tokens are rejected", async () => {
  for (const token of [
    "",
    "not-a-token",
    "123.",
    ".signature",
    "123.signature.extra",
    "x".repeat(257),
    null
  ]) {
    assert.equal(await verifySessionToken(token, secret, now), false);
  }
});

test("session tokens cannot be verified with a different signing secret", async () => {
  const token = await createSessionToken(secret, now);
  assert.equal(await verifySessionToken(token, "another-secret-with-at-least-32-characters", now), false);
});

test("login rejects passwords longer than the configured input limit", async () => {
  const oversizedCandidate = new URLSearchParams({ password: "x".repeat(257) });
  const candidateResponse = await handlePreviewAccess(request("/__auth/login", {
    method: "POST",
    body: oversizedCandidate,
    headers: { "content-type": "application/x-www-form-urlencoded" }
  }), { password, sessionSecret: secret, now });
  assert.equal(candidateResponse.status, 401);

  const oversizedConfiguredPassword = new URLSearchParams({ password: "x".repeat(257) });
  const configuredResponse = await handlePreviewAccess(request("/__auth/login", {
    method: "POST",
    body: oversizedConfiguredPassword,
    headers: { "content-type": "application/x-www-form-urlencoded" }
  }), { password: "x".repeat(257), sessionSecret: secret, now });
  assert.equal(configuredResponse.status, 401);
});
