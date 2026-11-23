import type { Library } from './comment-library';
export const CLOUD_ENV = 'qieqie-d2gv09s211275cd44';
type WireLibrary = Omit<Library, 'characters' | 'works'> & {
  characters: { id: string; name: string; images: { id: string; fileID: string }[] }[];
  works: { id: string; name: string; designs: Library['works'][number]['designs']; previews: string[]; updatedAt: number }[];
};
type Reply = { ok: boolean; message?: string; code?: string; revision: number; workspace: string; library: WireLibrary; urls: Record<string, string>; uploadPrefix: string; expiresAt: number };
let client: ReturnType<typeof import('@cloudbase/js-sdk')['init']> | undefined;
const blobs = new Map<string, Blob>();
const fileIDs = new WeakMap<Blob, string>();
async function app() { if (!client) { const { default: cloudbase } = await import('@cloudbase/js-sdk'); client = cloudbase.init({ env: CLOUD_ENV }); } return client; }
export async function cloudLogin(username: string, password: string) {
  const sdk = await app(); const { error } = await sdk.auth({ persistence: 'local' }).signInWithPassword({ username, password });
  if (error) throw new Error(error.message || '登录失败');
}
export async function cloudLogout() { const sdk = await app(); await sdk.auth().signOut(); blobs.clear(); }
export async function callCloud(action: string, data: Record<string, unknown> = {}): Promise<Reply> {
  const sdk = await app(); const session = await sdk.auth({ persistence: 'local' }).getSession();
  if (session.error || !session.data?.session) throw new Error('请先使用云开发账号登录');
  const response = await sdk.callFunction({ name: 'sticker-library', data: { ...data, action }, parse: true });
  const raw = response.result ?? response;
  const result = (typeof raw === 'string' ? JSON.parse(raw) : raw) as unknown as Reply;
  if (!result?.ok) throw new Error(result?.message || '云端读取失败');
  return result;
}
async function image(id: string, urls: Record<string, string>) {
  let blob = blobs.get(id);
  if (!blob) {
    if (!urls[id]) throw new Error('云端图片暂不可用，请刷新重试');
    const response = await fetch(urls[id]); if (!response.ok) throw new Error('图片下载失败');
    blob = await response.blob(); blobs.set(id, blob);
  }
  fileIDs.set(blob, id); return blob;
}
async function hydrate(reply: Reply): Promise<Library> {
  const data = reply.library;
  return { ...data,
    characters: await Promise.all(data.characters.map(async c => ({ ...c, images: await Promise.all(c.images.map(async i => ({ id: i.id, blob: await image(i.fileID, reply.urls) }))) }))),
    works: await Promise.all(data.works.map(async w => ({ ...w, previews: await Promise.all(w.previews.map(id => image(id, reply.urls))) })))
  };
}
let queue: Promise<unknown> = Promise.resolve();
export function updateCloud(change?: (current: Library) => Library): Promise<Library> {
  const execute = async () => {
    const reply = await callCloud('read'); const current = await hydrate(reply);
    if (!change) return current;
    const next = change(current); const sdk = await app();
    async function upload(blob: Blob) {
      const saved = fileIDs.get(blob); if (saved) return saved;
      if (!blob.type.startsWith('image/') || blob.size > 10 * 1024 * 1024) throw new Error('请选择 10MB 以内的图片');
      // This environment returns a bare array; SDK 3.4.8's upload adapter expects data[].
      // Use the documented HTTP direct-upload API with the current end-user session.
      const session = await sdk.auth().getSession();
      const token = session.data?.session?.access_token;
      if (!token) throw new Error('登录已过期，请重新登录');
      const response = await fetch(`https://${CLOUD_ENV}.api.tcloudbasegateway.com/v1/storages/get-objects-upload-info`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify([{ objectId: reply.uploadPrefix + crypto.randomUUID() }])
      });
      const body = await response.json();
      const info = Array.isArray(body) ? body[0] : undefined;
      if (!response.ok || !info?.uploadUrl || !info.cloudObjectId?.startsWith(`cloud://${CLOUD_ENV}.`)) throw new Error(info?.message || body.message || '图片上传授权失败');
      const uploaded = await fetch(info.uploadUrl, {
        method: 'PUT', headers: { Authorization: info.authorization, 'X-Cos-Security-Token': info.token, 'X-Cos-Meta-Fileid': info.cloudObjectMeta }, body: blob
      });
      if (!uploaded.ok) throw new Error('图片上传失败，请重试');
      fileIDs.set(blob, info.cloudObjectId); return info.cloudObjectId as string;
    }
    const wire: WireLibrary = { ...next,
      characters: await Promise.all(next.characters.map(async c => ({ ...c, images: await Promise.all(c.images.map(async i => ({ id: i.id, fileID: await upload(i.blob) }))) }))),
      works: await Promise.all(next.works.map(async w => ({ ...w, previews: await Promise.all(w.previews.map(upload)) })))
    };
    // Keep uploaded assets on uncertain network failure: the metadata transaction may have committed.
    // They are never reported as a saved work until the function acknowledges the revision.
    await callCloud('save', { revision: reply.revision, library: wire });
    return next;
  };
  const pending = queue.then(execute, execute); queue = pending.catch(() => {}); return pending;
}
