// Uploaded files are kept in the browser's IndexedDB (localStorage is too small for files).

const DB_NAME = "todo-attachments";
const STORE = "files";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T> | void
): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req ? req.result : undefined);
    tx.onerror = () => reject(tx.error);
  });
}

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export function putFile(id: string, file: Blob) {
  return run("readwrite", (s) => s.put(file, id));
}

export function getFile(id: string) {
  return run<Blob>("readonly", (s) => s.get(id));
}

export async function deleteFiles(ids: string[]) {
  if (ids.length === 0) return;
  await run("readwrite", (s) => {
    ids.forEach((id) => s.delete(id));
  });
}

export async function downloadFile(id: string, name: string) {
  const blob = await getFile(id);
  if (!blob) {
    alert("This file could not be found.");
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
