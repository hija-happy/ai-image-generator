import { useCallback, useEffect, useRef, useState } from 'react';

const DB_NAME = 'pixelprompt_history_v1';
const STORE_NAME = 'generations';
const MAX_HISTORY_ITEMS = 30;

function openHistoryDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('IndexedDB open failed'));
  });
}

async function readAllEntries() {
  const db = await openHistoryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result || []).sort((a, b) => b.createdAt - a.createdAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

async function putEntry(entry) {
  const db = await openHistoryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(entry);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function deleteEntry(id) {
  const db = await openHistoryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function clearEntries() {
  const db = await openHistoryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

/**
 * Persistent client-side generation history backed by IndexedDB + Blob Object URLs
 * with graceful in-memory fallback and strict URL revocation cleanup.
 */
export function useHistoryStore() {
  const [items, setItems] = useState([]);
  const [storageMode, setStorageMode] = useState(() =>
    typeof indexedDB === 'undefined' ? 'memory' : 'indexeddb'
  );
  const urlsRef = useRef(new Map());

  const createEntryWithUrl = useCallback((record) => {
    let url = urlsRef.current.get(record.id);
    if (!url && record.blob) {
      url = URL.createObjectURL(record.blob);
      urlsRef.current.set(record.id, url);
    }
    return { ...record, url };
  }, []);

  useEffect(() => {
    const urlMap = urlsRef.current;
    if (typeof indexedDB === 'undefined') {
      return () => {
        urlMap.forEach((url) => URL.revokeObjectURL(url));
        urlMap.clear();
      };
    }

    let cancelled = false;

    (async () => {
      try {
        const stored = await readAllEntries();
        if (cancelled) return;
        setItems(stored.map(createEntryWithUrl));
      } catch {
        if (cancelled) return;
        setStorageMode('memory');
      }
    })();

    return () => {
      cancelled = true;
      urlMap.forEach((url) => URL.revokeObjectURL(url));
      urlMap.clear();
    };
  }, [createEntryWithUrl]);

  const addItem = useCallback(
    async ({ formData, prompt, aspectRatio, durationMs, blob }) => {
      const id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const record = {
        id,
        createdAt: Date.now(),
        formData: { ...formData },
        prompt,
        aspectRatio,
        durationMs,
        blob,
      };
      const entry = createEntryWithUrl(record);

      setItems((prev) => {
        const next = [entry, ...prev];
        if (next.length > MAX_HISTORY_ITEMS) {
          const evicted = next.slice(MAX_HISTORY_ITEMS);
          evicted.forEach((item) => {
            const url = urlsRef.current.get(item.id);
            if (url) {
              URL.revokeObjectURL(url);
              urlsRef.current.delete(item.id);
            }
            if (storageMode === 'indexeddb') {
              deleteEntry(item.id).catch(() => {});
            }
          });
          return next.slice(0, MAX_HISTORY_ITEMS);
        }
        return next;
      });

      if (storageMode === 'indexeddb') {
        try {
          await putEntry(record);
        } catch {
          setStorageMode('memory');
        }
      }

      return entry;
    },
    [createEntryWithUrl, storageMode]
  );

  const removeItem = useCallback(
    async (id) => {
      const url = urlsRef.current.get(id);
      if (url) {
        URL.revokeObjectURL(url);
        urlsRef.current.delete(id);
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (storageMode === 'indexeddb') {
        try {
          await deleteEntry(id);
        } catch {
          setStorageMode('memory');
        }
      }
    },
    [storageMode]
  );

  const clearHistory = useCallback(async () => {
    urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    urlsRef.current.clear();
    setItems([]);
    if (storageMode === 'indexeddb') {
      try {
        await clearEntries();
      } catch {
        setStorageMode('memory');
      }
    }
  }, [storageMode]);

  return {
    items,
    storageMode,
    addItem,
    removeItem,
    clearHistory,
  };
}
