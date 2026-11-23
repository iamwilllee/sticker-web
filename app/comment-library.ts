import { updateCloud } from './comment-cloud';
export type CommentItem = { id: string; original: string; caption: string; context: string; source: string; tags: string[]; topics: string[]; status: "待整理" | "想做" | "已制作"; updatedAt: number };
export type Character = { id: string; name: string; images: { id: string; blob: Blob }[] };
export type Design = { commentId: string; text: string; mode: "text" | "character"; characterId: string; imageId: string; style: "大字" | "黑白" | "便签" | "气泡"; background: string; color: string; fontSize: number };
export type Work = { id: string; name: string; designs: Design[]; previews: Blob[]; updatedAt: number };
export type Library = { comments: CommentItem[]; topics: string[]; characters: Character[]; works: Work[] };
export const emptyLibrary = (): Library => ({ comments: [], topics: ["打工人嘴替", "峰哥语录", "婆媳关系", "朋友互怼"], characters: [], works: [] });
export const newDesign = (comment?: CommentItem): Design => ({ commentId: comment?.id ?? "", text: comment?.caption ?? "", mode: "text", characterId: "", imageId: "", style: "大字", background: "#fff1a8", color: "#27231f", fontSize: 64 });

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("qiqietie-comments-v1", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("library");
    request.onsuccess = () => { request.result.onversionchange = () => request.result.close(); resolve(request.result); };
    request.onerror = () => reject(request.error ?? new Error("无法打开素材库"));
    request.onblocked = () => reject(new Error("请关闭其他旧版页面后重试"));
  });
}
// Read and write inside one transaction: other tabs cannot overwrite a newer library.
export async function updateLocalLibrary(change?: (current: Library) => Library): Promise<Library> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction("library", change ? "readwrite" : "readonly");
    const store = transaction.objectStore("library");
    const request = store.get("data");
    let result: Library;
    let changeError: unknown;
    request.onsuccess = () => {
      try { result = request.result ?? emptyLibrary(); if (![result.comments, result.topics, result.characters, result.works].every(Array.isArray)) throw new Error("素材库读取失败，请保留数据并重试"); if (change) { result = change(result); store.put(result, "data"); } }
      catch (error) { changeError = error; transaction.abort(); }
    };
    transaction.oncomplete = () => { database.close(); resolve(result); };
    transaction.onabort = transaction.onerror = () => { database.close(); reject(changeError ?? transaction.error ?? new Error("保存失败，可能存储空间不足")); };
  });
}
export async function addCharacter(name: string, blobs: Blob[], targetId?: string) {
  if (!blobs.length || blobs.length > 64) throw new Error("一次请选择 1–64 张表情图");
  const images = blobs.map(blob => ({ id: crypto.randomUUID(), blob }));
  return updateLibrary(current => {
    if (targetId && !current.characters.some(item => item.id === targetId)) throw new Error("角色已不存在，请重新选择");
    return { ...current, characters: targetId
      ? current.characters.map(item => item.id === targetId ? { ...item, name: name.trim() || item.name, images: [...item.images, ...images] } : item)
      : [...current.characters, { id: crypto.randomUUID(), name: name.trim() || "我的角色", images }] };
  });
}
export function sampleComments(): CommentItem[] {
  return ["那我在家躺着怎么了？", "你说得对，但我不听", "好消息：下班了", "今天的努力到此为止", "让我先缓一缓", "我选择礼貌地拒绝"].map((text, index) => ({ id: crypto.randomUUID(), original: text, caption: text, context: index === 0 ? "领导说，要把公司当成自己的家。" : "", source: "虚构示例", tags: index % 2 ? ["拒绝"] : ["自嘲"], topics: [index % 2 ? "朋友互怼" : "打工人嘴替"], status: "想做", updatedAt: Date.now() }));
}

export const updateLibrary = updateCloud;
export async function importLocalLibrary() {
 const local = await updateLocalLibrary();
 return updateLibrary(current => ({ comments: [...current.comments, ...local.comments.filter(c => !current.comments.some(v => v.id === c.id))], topics: [...new Set([...current.topics, ...local.topics])], characters: [...current.characters, ...local.characters.filter(c => !current.characters.some(v => v.id === c.id))], works: [...current.works, ...local.works.filter(c => !current.works.some(v => v.id === c.id))] }));
}
