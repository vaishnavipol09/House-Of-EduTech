import { openDB } from "idb";

const DB_NAME = "collab-docs-db";

const DOCUMENT_STORE = "documents";

const SYNC_STORE = "sync-queue";

export const initDB = async () => {
  return openDB(DB_NAME, 2, {
    upgrade(db) {

      if (!db.objectStoreNames.contains(DOCUMENT_STORE)) {
        db.createObjectStore(DOCUMENT_STORE);
      }

      if (!db.objectStoreNames.contains(SYNC_STORE)) {
        db.createObjectStore(
          SYNC_STORE,
          {
            keyPath: "id",
            autoIncrement: true,
          }
        );
      }
    },
  });
};

export const saveDocumentOffline = async (
  documentId,
  content
) => {

  const db = await initDB();

  await db.put(
    DOCUMENT_STORE,
    content,
    documentId
  );
};

export const getDocumentOffline = async (
  documentId
) => {

  const db = await initDB();

  return db.get(
    DOCUMENT_STORE,
    documentId
  );
};

export const addToSyncQueue = async (
  documentId,
  content
) => {

  const db = await initDB();

  await db.add(
    SYNC_STORE,
    {
      documentId,
      content,
      updatedAt: Date.now(),
    }
  );
};

export const getSyncQueue = async () => {

  const db = await initDB();

  return db.getAll(SYNC_STORE);
};

export const clearSyncQueue = async () => {

  const db = await initDB();

  await db.clear(SYNC_STORE);
};