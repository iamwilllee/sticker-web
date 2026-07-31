import type { StickerSettings } from "./image-utils";

const DATABASE_NAME = "qiqietie-local";
const STORE_NAME = "projects";

export type LocalProject = {
  id: string; name: string; imageBlob: Blob; updatedAt: number;
  columns: number; rows: number; xGuides: number[]; yGuides: number[];
  selected: number; settings: StickerSettings[]; outputWidth: number; outputHeight: number;
};

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(STORE_NAME)) request.result.createObjectStore(STORE_NAME, { keyPath: "id" }); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("无法打开本地项目库"));
  });
}

async function transact<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) {
  const database = await openDatabase();
  return new Promise<T>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode);
    const request = action(transaction.objectStore(STORE_NAME));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("本地存储操作失败"));
    transaction.oncomplete = () => database.close();
  });
}

export const saveLocalProject = (project: LocalProject) => transact<IDBValidKey>("readwrite", (store) => store.put(project));
export const getLocalProject = (id: string) => transact<LocalProject | undefined>("readonly", (store) => store.get(id));
export async function listLocalProjects() { return (await transact<LocalProject[]>("readonly", (store) => store.getAll())).sort((a, b) => b.updatedAt - a.updatedAt); }
export const deleteLocalProject = (id: string) => transact<undefined>("readwrite", (store) => store.delete(id) as IDBRequest<undefined>);
