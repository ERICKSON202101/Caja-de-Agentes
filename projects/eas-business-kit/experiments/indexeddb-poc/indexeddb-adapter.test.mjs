import test from "node:test";
import assert from "node:assert/strict";
import { loadProfile, saveProfile, deleteProfile, openProfileDatabase } from "./indexeddb-adapter.mjs";

test("reports unavailable IndexedDB without throwing synchronously", async () => {
  await assert.rejects(openProfileDatabase(undefined), { code: "storage-unavailable" });
});

test("rejects invalid profile data before opening a database", async () => {
  let opened = false;
  const indexedDBApi = { open() { opened = true; throw new Error("should not open"); } };
  await assert.rejects(saveProfile({ businessName: "  ", businessType: "retail" }, indexedDBApi), { code: "invalid-profile" });
  assert.equal(opened, false);
});

test("propagates an IndexedDB open error with a stable error code", async () => {
  const indexedDBApi = {
    open() {
      const request = {};
      queueMicrotask(() => {
        request.error = new Error("permission denied");
        request.onerror();
      });
      return request;
    }
  };
  await assert.rejects(loadProfile(indexedDBApi), { code: "storage-open-failed" });
});

test("propagates a synchronous database-open exception", async () => {
  const indexedDBApi = { open() { throw new Error("blocked by policy"); } };
  await assert.rejects(deleteProfile(indexedDBApi), { code: "storage-open-failed" });
});

test("closes a database that opens after a blocked request was rejected", async () => {
  let request;
  let closed = false;
  const indexedDBApi = {
    open() {
      request = {};
      queueMicrotask(() => request.onblocked());
      return request;
    }
  };
  await assert.rejects(openProfileDatabase(indexedDBApi), { code: "storage-blocked" });
  request.result = { close() { closed = true; } };
  request.onsuccess();
  assert.equal(closed, true);
});
