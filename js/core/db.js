// Scriptorium — Camada de Persistência Offline (IndexedDB)
// Schema versionado para evolução incremental sem perda de dados do usuário.

const DB_NAME = 'ScriptoriumDB';
const DB_VERSION = 2;

export const STORES = [
  'bookStudies',
  'plans',
  'notes',
  'flashcards',
  'discursiveQuestions',
  'memorizations',
  'doubts',
  'spiritualJournal',
  'theologicalWorks',
  'bibliographicGaps',
  'prayers',
  'graphNodes',
  'graphEdges',
  'coramDeoPautas',
  'coupleEntries',
  'couplePrayers',
  'meta'
];

let dbPromise = null;

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      for (const storeName of STORES) {
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName, { keyPath: 'id' });
        }
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

function withStore(storeName, mode, operation) {
  return openDB().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const req = operation(store);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
}

export async function dbGet(storeName, id) {
  return withStore(storeName, 'readonly', (store) => store.get(id));
}

export async function dbGetAll(storeName) {
  const rows = await withStore(storeName, 'readonly', (store) => store.getAll());
  return Array.isArray(rows) ? rows : [];
}

export async function dbPut(storeName, record) {
  const now = new Date().toISOString();
  const payload = {
    schemaVersion: 1,
    createdAt: record.createdAt || now,
    ...record,
    updatedAt: now
  };
  await withStore(storeName, 'readwrite', (store) => store.put(payload));
  return payload;
}

export async function dbDelete(storeName, id) {
  return withStore(storeName, 'readwrite', (store) => store.delete(id));
}

export async function getMeta(key, fallback = null) {
  const row = await dbGet('meta', key);
  return row ? row.value : fallback;
}

export async function setMeta(key, value) {
  return dbPut('meta', { id: key, value });
}

export async function exportDatabase() {
  const snapshot = {
    application: 'Scriptorium',
    schemaVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    stores: {}
  };
  for (const storeName of STORES) {
    snapshot.stores[storeName] = await dbGetAll(storeName);
  }
  await setMeta('lastBackupAt', snapshot.exportedAt);
  return snapshot;
}

export async function importDatabase(snapshot, { mode = 'merge' } = {}) {
  if (!snapshot || typeof snapshot !== 'object' || !snapshot.stores) {
    throw new Error('Arquivo JSON inválido: estrutura "stores" não encontrada.');
  }
  const db = await openDB();
  let importedCount = 0;

  for (const storeName of STORES) {
    const records = snapshot.stores[storeName];
    if (!Array.isArray(records)) continue;

    await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      if (mode === 'replace') {
        store.clear();
      }
      for (const item of records) {
        if (item && item.id) {
          store.put(item);
          importedCount += 1;
        }
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  return { importedCount, mode };
}
