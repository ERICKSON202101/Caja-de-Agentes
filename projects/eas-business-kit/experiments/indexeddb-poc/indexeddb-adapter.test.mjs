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

function createIndexedDBMock() {
  const records = new Map();
  const database = {
    objectStoreNames: { contains: (name) => name === "profiles" },
    createObjectStore() {},
    close() {},
    transaction(_storeName, mode) {
      const transaction = {
        objectStore() {
          const makeRequest = (action) => {
            const request = {};
            queueMicrotask(() => {
              try {
                request.result = action();
                request.onsuccess?.();
                queueMicrotask(() => transaction.oncomplete?.());
              } catch (error) {
                request.error = error;
                request.onerror?.();
                transaction.error = error;
                transaction.onerror?.();
              }
            });
            return request;
          };
          return {
            put(value) {
              assert.equal(mode, "readwrite");
              return makeRequest(() => { records.set(value.id, structuredClone(value)); return value.id; });
            },
            get(key) { return makeRequest(() => records.has(key) ? structuredClone(records.get(key)) : undefined); },
            delete(key) {
              assert.equal(mode, "readwrite");
              return makeRequest(() => { records.delete(key); return undefined; });
            }
          };
        }
      };
      return transaction;
    }
  };
  return {
    open() {
      const request = { result: database };
      queueMicrotask(() => request.onsuccess?.());
      return request;
    },
    records
  };
}

test("saves and loads a profile through successful read/write transactions", async () => {
  const indexedDBApi = createIndexedDBMock();
  const profile = { businessName: "EAS Demo", businessType: "services" };
  await saveProfile(profile, indexedDBApi);
  assert.deepEqual(await loadProfile(indexedDBApi), { ...profile, id: "current" });
});

test("deletes the saved profile and returns undefined when it is absent", async () => {
  const indexedDBApi = createIndexedDBMock();
  await saveProfile({ businessName: "EAS Demo", businessType: "services" }, indexedDBApi);
  await deleteProfile(indexedDBApi);
  assert.equal(await loadProfile(indexedDBApi), undefined);
});
