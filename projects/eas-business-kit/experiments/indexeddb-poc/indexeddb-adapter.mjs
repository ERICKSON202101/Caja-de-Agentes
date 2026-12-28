const DATABASE_VERSION = 1;
const STORE_NAME = "profiles";
const PROFILE_KEY = "current";

function storageError(code, message, cause) {
  const error = new Error(message, cause ? { cause } : undefined);
  error.code = code;
  return error;
}

function validateProfile(profile) {
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
    throw storageError("invalid-profile", "A business profile object is required.");
  }
  if (typeof profile.businessName !== "string" || !profile.businessName.trim()) {
    throw storageError("invalid-profile", "Business name is required.");
  }
  if (typeof profile.businessType !== "string" || !profile.businessType) {
    throw storageError("invalid-profile", "Business type is required.");
  }
}

export function openProfileDatabase(indexedDBApi = globalThis.indexedDB) {
  if (!indexedDBApi || typeof indexedDBApi.open !== "function") {
    return Promise.reject(storageError("storage-unavailable", "IndexedDB is unavailable in this browser."));
  }

  return new Promise((resolve, reject) => {
    let request;
    let settled = false;
    try {
      request = indexedDBApi.open("eas-business-kit-poc", DATABASE_VERSION);
    } catch (cause) {
      reject(storageError("storage-open-failed", "Could not open local storage.", cause));
      return;
    }

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onerror = () => {
      if (settled) return;
      settled = true;
      reject(storageError("storage-open-failed", "Could not open local storage.", request.error));
    };
    request.onblocked = () => {
      if (settled) return;
      settled = true;
      reject(storageError("storage-blocked", "Storage upgrade is blocked by another open tab."));
    };
    request.onsuccess = () => {
      if (settled) {
        request.result.close();
        return;
      }
      settled = true;
      resolve(request.result);
    };
  });
}

function runTransaction(database, mode, operation) {
  return new Promise((resolve, reject) => {
    let transaction;
    let result;
    let settled = false;
    const fail = (error) => {
      if (settled) return;
      settled = true;
      database.close();
      reject(error);
    };

    try {
      transaction = database.transaction(STORE_NAME, mode);
      const request = operation(transaction.objectStore(STORE_NAME));
      if (request) request.onsuccess = () => { result = request.result; };
      if (request) request.onerror = () => fail(storageError("storage-operation-failed", "The storage operation failed.", request.error));
    } catch (cause) {
      fail(storageError("storage-operation-failed", "The storage operation could not start.", cause));
      return;
    }

    transaction.oncomplete = () => {
      if (settled) return;
      settled = true;
      database.close();
      resolve(result);
    };
    transaction.onerror = () => fail(storageError("storage-transaction-failed", "The storage transaction failed.", transaction.error));
    transaction.onabort = () => fail(storageError("storage-transaction-aborted", "The storage transaction was aborted.", transaction.error));
  });
}

export async function saveProfile(profile, indexedDBApi = globalThis.indexedDB) {
  validateProfile(profile);
  const database = await openProfileDatabase(indexedDBApi);
  return runTransaction(database, "readwrite", (store) => store.put({ ...profile, id: PROFILE_KEY }));
}

export async function loadProfile(indexedDBApi = globalThis.indexedDB) {
  const database = await openProfileDatabase(indexedDBApi);
  return runTransaction(database, "readonly", (store) => store.get(PROFILE_KEY));
}

export async function deleteProfile(indexedDBApi = globalThis.indexedDB) {
  const database = await openProfileDatabase(indexedDBApi);
  return runTransaction(database, "readwrite", (store) => store.delete(PROFILE_KEY));
}
