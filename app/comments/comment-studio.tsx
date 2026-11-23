"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cloudLogin, cloudLogout, callCloud } from "../comment-cloud";
import { addCharacter, Character, CommentItem, Design, emptyLibrary, Library, newDesign, sampleComments, updateLibrary, importLocalLibrary, Work } from "../comment-library";
import { renderComment } from "../comment-renderer";
import { canvasToBlob, downloadBlob } from "../image-utils";
import "./comments.css";

function BlobImage({ blob, alt }: { blob: Blob; alt: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => { const next = URL.createObjectURL(blob); const timer = setTimeout(() => setUrl(next), 0); return () => { clearTimeout(timer); URL.revokeObjectURL(next); }; }, [blob]);
  return url ? <img src={url} alt={alt} /> : <span className="cc-placeholder">图片</span>;
}
function Icon({ name }: { name: "comment" | "character" | "work" | "plus" }) {
  const paths = { comment: "M5 4h14v12H9l-4 4V4Z", character: "M4 7 5 3l5 3h4l5-3 1 4v8c0 4-16 4-16 0V7ZM8 11h.01M16 11h.01M10 15h4", work: "M4 4h16v16H4V4Zm0 12 5-5 4 4 3-3 4 4M15 8h.01", plus: "M12 4v16M4 12h16" };
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
function Modal({ title, close, children }: { title: string; close: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className="cc-dialog" onCancel={close}><header><h2>{title}</h2><button aria-label="关闭" onClick={close}>×</button></header>{children}</dialog>;
}
function CommentForm({ item, topics, submit, close, busy }: { item: CommentItem | null; topics: string[]; submit: (item: CommentItem) => void; close: () => void; busy: boolean }) {
  const [draft, setDraft] = useState<CommentItem>(() => item ?? { id: crypto.randomUUID(), original: "", caption: "", context: "", source: "", tags: [], topics: [], status: "待整理", updatedAt: Date.now() });
  const [tagsText, setTagsText] = useState(item?.tags.join("，") ?? "");
  return <Modal title={item ? "编辑神评论" : "收录神评论"} close={close}><form onSubmit={event => { event.preventDefault(); if (!draft.original.trim()) return; if (!draft.caption.trim() && draft.original.trim().length > 120) { alert("请精简表情包配字至 120 字以内"); return; } submit({ ...draft, original: draft.original.trim(), caption: draft.caption.trim() || draft.original.trim(), tags: Array.from(new Set(tagsText.split(/[,，]/).map(t => t.trim()).filter(Boolean))), updatedAt: Date.now() }); }}>
    <label>评论原文<textarea autoFocus required maxLength={500} rows={3} value={draft.original} onChange={e => setDraft({ ...draft, original: e.target.value })} placeholder="粘贴一句让你想收藏的话" /></label>
    <label>表情包配字<textarea maxLength={120} rows={2} value={draft.caption} onChange={e => setDraft({ ...draft, caption: e.target.value })} placeholder="留空时使用原文，最多 120 字" /></label>
    <label>上下文<input maxLength={500} value={draft.context} onChange={e => setDraft({ ...draft, context: e.target.value })} placeholder="原帖在问什么？（选填）" /></label>
    <label>来源<input maxLength={500} value={draft.source} onChange={e => setDraft({ ...draft, source: e.target.value })} placeholder="链接或作者（选填）" /></label>
    <label>标签<input maxLength={200} value={tagsText} onChange={e => setTagsText(e.target.value)} placeholder="职场，自嘲，拒绝" /></label>
    <fieldset><legend>所属专题（可多选）</legend><div className="cc-chips">{topics.map(topic => <label className="cc-check" key={topic}><input type="checkbox" checked={draft.topics.includes(topic)} onChange={e => setDraft({ ...draft, topics: e.target.checked ? [...draft.topics, topic] : draft.topics.filter(t => t !== topic) })} />{topic}</label>)}</div></fieldset>
    <label>状态<select value={draft.status} onChange={e => setDraft({ ...draft, status: e.target.value as CommentItem["status"] })}>{["待整理", "想做", "已制作"].map(s => <option key={s}>{s}</option>)}</select></label>
    <footer><button type="button" className="cc-secondary" onClick={close}>取消</button><button className="cc-primary" disabled={busy}>保存评论</button></footer>
  </form></Modal>;
}

export default function CommentStudio() {
  const [library, setLibrary] = useState<Library>(emptyLibrary);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState("comments");
  const [topic, setTopic] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("全部");
  const [selectedId, setSelectedId] = useState("");
  const [checked, setChecked] = useState<string[]>([]);
  const [editing, setEditing] = useState<CommentItem | null | undefined>();
  const [topicModal, setTopicModal] = useState(false);
  const [newTopic, setNewTopic] = useState("");
  const [characterModal, setCharacterModal] = useState<Character | null | undefined>();
  const [characterName, setCharacterName] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [active, setActive] = useState(0);
  const [workId, setWorkId] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [syncCode, setSyncCode] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [renderError, setRenderError] = useState("");
  const preview = useRef<HTMLCanvasElement>(null);
  const design = designs[active];
  const character = library.characters.find(c => c.id === design?.characterId);
  const selected = library.comments.find(c => c.id === selectedId);
  const visible = library.comments.filter(c => (!topic || c.topics.includes(topic)) && (status === "全部" || c.status === status) && [c.original, c.caption, c.context, c.source, ...c.tags].join(" ").toLowerCase().includes(search.toLowerCase()));
  const load = useCallback(async () => { try { setLibrary(await updateLibrary()); setReady(true); } catch (error) { setNotice(error instanceof Error ? error.message : "云端读取失败，请重试"); } }, []);
  useEffect(() => { const timer = setTimeout(() => { void load(); }, 0); return () => clearTimeout(timer); }, [load]);
  useEffect(() => {
    const refresh = () => { if (!document.hidden) void load(); };
    window.addEventListener("focus", refresh); document.addEventListener("visibilitychange", refresh);
    return () => { window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, [load]);
  useEffect(() => {
    if (!design || !preview.current) return;
    let cancelled = false;
    const offscreen = document.createElement("canvas");
    renderComment(offscreen, design, library.characters).then(() => {
      if (cancelled || !preview.current) return;
      preview.current.width = preview.current.height = 480;
      preview.current.getContext("2d")?.drawImage(offscreen, 0, 0);
      setRenderError("");
    }).catch((error: Error) => { if (!cancelled) { preview.current?.getContext("2d")?.clearRect(0, 0, 480, 480); setRenderError(error.message); } });
    return () => { cancelled = true; };
  }, [design, library.characters]);
  async function run(action: () => Promise<void>) {
    if (busy) return; setBusy(true); setNotice("");
    try { await action(); } catch (error) { setNotice(error instanceof Error ? error.message : "操作失败，请重试"); } finally { setBusy(false); }
  }
  async function change(update: (current: Library) => Library) { const next = await updateLibrary(update); setLibrary(next); }
  function start(items: CommentItem[]) { setDesigns(items.map(newDesign)); setActive(0); setWorkId(""); setNotice(""); }
  function updateDesign(patch: Partial<Design>) { setDesigns(old => old.map((d, i) => i === active ? { ...d, ...patch } : d)); }
  async function renderAll() { const blobs: Blob[] = []; for (const d of designs) { const canvas = document.createElement("canvas"); await renderComment(canvas, d, library.characters); blobs.push(await canvasToBlob(canvas)); } return blobs; }
  async function persistWork(blobs: Blob[], exported: boolean) {
    const id = workId || crypto.randomUUID();
    const work: Work = { id, name: designs[0].text.slice(0, 20), designs, previews: blobs, updatedAt: Date.now() };
    await change(current => ({ ...current, works: [work, ...current.works.filter(w => w.id !== id)], comments: current.comments.map(c => exported && designs.some(d => d.commentId === c.id) ? { ...c, status: "已制作", updatedAt: Date.now() } : c) }));
    setWorkId(id);
  }
  async function exportDesigns() {
    const blobs = await renderAll();
    // Persist first; do not claim success when storage or ZIP generation fails.
    if (blobs.length === 1) { await persistWork(blobs, true); downloadBlob(blobs[0], "神评论表情包.png"); }
    else { const JSZip = (await import("jszip")).default; const zip = new JSZip(); blobs.forEach((blob, i) => zip.file(`${String(i + 1).padStart(2, "0")}.png`, blob)); const archive = await zip.generateAsync({ type: "blob" }); await persistWork(blobs, true); downloadBlob(archive, "神评论表情包.zip"); }
    setNotice(`已导出 ${blobs.length} 张 PNG，并保存到我的作品`);
  }
  const primaryAction = tab === "comments" ? () => setEditing(null) : tab === "characters" ? () => { setCharacterModal(null); setCharacterName(""); setFiles([]); } : () => { start([{ id: "", original: "", caption: "", context: "", source: "", tags: [], topics: [], status: "想做", updatedAt: 0 }]); };
  return <main className="cc-app">
    <aside className="cc-sidebar"><Link href="/" className="cc-brand"><span>切</span><strong>表情切切工坊</strong></Link><nav>{[["comments", "神评论库", "comment"], ["characters", "我的角色", "character"], ["works", "我的作品", "work"]].map(([key, label, icon]) => <button key={key} className={tab === key ? "active" : ""} onClick={() => { setTab(key); setDesigns([]); }}><Icon name={icon as "comment"} />{label}</button>)}</nav><div className="cc-topic-nav"><small>我的专题</small><button className={topic === "" ? "active" : ""} onClick={() => { setTab("comments"); setTopic(""); setDesigns([]); }}>全部素材<span>{library.comments.length}</span></button>{library.topics.map(t => <button key={t} className={topic === t ? "active" : ""} onClick={() => { setTab("comments"); setTopic(t); setDesigns([]); }}>{t}<span>{library.comments.filter(c => c.topics.includes(t)).length}</span></button>)}<button disabled={!ready || busy} onClick={() => setTopicModal(true)}><Icon name="plus" />新建专题</button></div><div className="cc-sidebar-foot"><Link href="/slice">生成与切图工坊 ↗</Link><small>云开发 · qieqie<br />登录后同步素材</small></div></aside>
    <section className="cc-main"><header className="cc-heading"><div><small className="cc-eyebrow">把神评论，做成你的表情包</small><h1>{design ? "表情包制作台" : tab === "comments" ? topic || "神评论库" : tab === "characters" ? "我的角色" : "我的作品"}</h1><p>{design ? "先选表达，再选形式。人物是可选项。" : tab === "comments" ? "收藏好句子，做成好表情。" : tab === "characters" ? "一个角色，很多种表达。" : "保存的制作稿，可以随时继续编辑。"}</p></div><div className="cc-actions">{design ? <><button className="cc-secondary" disabled={busy} onClick={() => setDesigns([])}>返回素材库</button><button className="cc-secondary" disabled={busy} onClick={() => run(async () => { await persistWork(await renderAll(), false); setNotice("制作稿已保存到我的作品"); })}>保存草稿</button><button className="cc-primary" disabled={busy} onClick={() => run(exportDesigns)}>{busy ? "处理中…" : `导出 ${designs.length} 张`}</button></> : <>{tab === "comments" && <button className="cc-secondary" disabled={!checked.length || busy} onClick={() => start(library.comments.filter(c => checked.includes(c.id)))}>批量制作{checked.length ? ` (${checked.length})` : ""}</button>}<button className="cc-primary" disabled={!ready || busy} onClick={primaryAction}><Icon name="plus" />{tab === "comments" ? "收录评论" : tab === "characters" ? "新建角色" : "自己写一句"}</button></>}</div></header>
      <div className="cc-info-banner cc-actions"><button className="cc-secondary" disabled={busy} onClick={() => setLoginOpen(!loginOpen)}>云端账号 / 双端同步</button><button className="cc-secondary" disabled={busy} onClick={() => run(async () => { setLibrary(await updateLibrary()); setReady(true); setNotice("已刷新云端素材"); })}>刷新云端</button><button className="cc-secondary" disabled={!ready || busy} onClick={() => { if (confirm("将当前浏览器的旧素材导入云端？已有同标识素材会保留，本地备份不会删除。")) run(async () => { setLibrary(await importLocalLibrary()); setNotice("本地素材已导入云端"); }); }}>导入旧素材</button></div>
      {loginOpen && <form className="cc-panel cc-sync" onSubmit={e => { e.preventDefault(); run(async () => { await cloudLogin(username, password); setPassword(""); setLibrary(await updateLibrary()); setReady(true); setNotice("已登录云端账号"); }); }}><h3>云端账号</h3><p>使用此云环境的用户名密码登录。首次绑定时，先在小程序生成同步码，再粘贴到这里。已有云端素材的账号不能直接切换素材库。</p><input aria-label="云端用户名" autoComplete="username" placeholder="用户名" value={username} onChange={e => setUsername(e.target.value)} /><input aria-label="云端密码" type="password" autoComplete="current-password" placeholder="密码" value={password} onChange={e => setPassword(e.target.value)} /><button className="cc-primary" disabled={busy || !username || !password} type="submit">登录</button><div className="cc-actions"><input aria-label="小程序同步码" placeholder="粘贴小程序同步码" value={syncCode} onChange={e => setSyncCode(e.target.value)} /><button className="cc-secondary" disabled={busy || !syncCode} type="button" onClick={() => run(async () => { await callCloud("bind", { code: syncCode.trim() }); setSyncCode(""); setLibrary(await updateLibrary()); setReady(true); setNotice("已绑定小程序素材库"); })}>绑定小程序</button><button className="cc-text-button" type="button" disabled={busy} onClick={() => run(async () => { await cloudLogout(); setLibrary(emptyLibrary()); setDesigns([]); setReady(false); setNotice("已退出云端账号"); })}>退出登录</button></div></form>}
      {notice && <div className="cc-notice" role="status">{notice}</div>}
      {!ready ? <div className="cc-empty">请登录云端账号，然后刷新素材库。</div> : design ? <div className="cc-editor">
        <aside className="cc-panel cc-design-list"><strong>已选 {designs.length} 条配字</strong>{designs.map((d, i) => <button key={i} className={i === active ? "active" : ""} onClick={() => setActive(i)}><span>{String(i + 1).padStart(2, "0")}</span>{d.text || "待填写配字"}</button>)}</aside>
        <div className="cc-stage"><div className="cc-mode"><button className={design.mode === "text" ? "active" : ""} onClick={() => updateDesign({ mode: "text" })}>纯文字</button><button className={design.mode === "character" ? "active" : ""} onClick={() => updateDesign({ mode: "character" })}>人物配字</button><button disabled>情境对话<small>即将上线</small></button></div><div className="cc-canvas-wrap"><canvas ref={preview} width="480" height="480" aria-label="表情包预览" />{renderError && <div className="cc-render-error">{renderError}</div>}</div><small className="cc-preview-note">480 × 480 PNG · 文字过长时自动缩小</small></div>
        <aside className="cc-panel cc-controls">{design.mode === "character" && <><h3>我的角色</h3>{!library.characters.length ? <div className="cc-inline-empty">还没有角色。可先切图存入角色库，或返回新建角色导入单张图片。<Link href="/slice">打开切图工坊 ↗</Link></div> : <><div className="cc-character-picker">{library.characters.map(c => <button key={c.id} className={c.id === design.characterId ? "active" : ""} onClick={() => updateDesign({ characterId: c.id, imageId: c.images[0]?.id ?? "" })}>{c.images[0] && <BlobImage blob={c.images[0].blob} alt={c.name} />}<span>{c.name}</span></button>)}</div><h3>选择表情</h3><div className="cc-image-picker">{character?.images.map(img => <button key={img.id} aria-label="选择表情" className={img.id === design.imageId ? "active" : ""} onClick={() => updateDesign({ imageId: img.id })}><BlobImage blob={img.blob} alt="角色表情" /></button>)}</div></>}</>}
          <label>配字<textarea aria-label="配字" maxLength={120} rows={4} value={design.text} onChange={e => updateDesign({ text: e.target.value })} placeholder="写一句你的神回复" /></label><h3>文字风格</h3><div className="cc-styles">{(["大字", "黑白", "便签", "气泡"] as const).map(style => <button className={style === design.style ? "active" : ""} key={style} onClick={() => updateDesign({ style, ...(style === "黑白" ? { background: "#ffffff", color: "#27231f" } : {}) })}>{style}</button>)}</div><label>字号 <span>{design.fontSize}</span><input aria-label="字号" type="range" min="28" max="100" value={design.fontSize} onChange={e => updateDesign({ fontSize: Number(e.target.value) })} /></label><h3>背景颜色</h3><div className="cc-swatches">{["#fff1a8", "#ffffff", "#ffd8dc", "#dcebf7", "#e2efbd", "#ffe1c2"].map(color => <button key={color} aria-label={`背景 ${color}`} className={color === design.background ? "active" : ""} style={{ background: color }} onClick={() => updateDesign({ background: color })} />)}</div><label className="cc-color-label">文字颜色<input aria-label="文字颜色" type="color" value={design.color} onChange={e => updateDesign({ color: e.target.value })} /></label>{designs.length > 1 && <button className="cc-secondary cc-full" onClick={() => { const { mode, characterId, imageId, style, background, color, fontSize } = design; setDesigns(old => old.map(d => ({ ...d, mode, characterId, imageId, style, background, color, fontSize }))); }}>将样式应用到整套</button>}
        </aside></div> : tab === "comments" ? <><div className="cc-filter"><input aria-label="搜索评论" type="search" placeholder="搜索评论、来源或标签" value={search} onChange={e => setSearch(e.target.value)} /><div className="cc-chips">{["全部", "待整理", "想做", "已制作"].map(s => <button className={status === s ? "active" : ""} key={s} onClick={() => setStatus(s)}>{s}</button>)}</div>{topic && <button className="cc-text-button" onClick={() => { if (confirm(`删除专题「${topic}」？评论会保留。`)) run(async () => { await change(current => ({ ...current, topics: current.topics.filter(t => t !== topic), comments: current.comments.map(c => ({ ...c, topics: c.topics.filter(t => t !== topic) })) })); setTopic(""); }); }}>删除专题</button>}</div>
        <div className={`cc-library-layout ${selected ? "has-detail" : ""}`}><div className="cc-quote-grid">{visible.map(c => <article key={c.id} className={`cc-quote-card ${selectedId === c.id ? "selected" : ""}`}><div className="cc-card-top"><label><input aria-label={`选择 ${c.caption}`} type="checkbox" checked={checked.includes(c.id)} onChange={e => setChecked(e.target.checked ? [...checked, c.id] : checked.filter(id => id !== c.id))} />选择</label><small>{c.status}</small></div><button className="cc-quote-text" onClick={() => setSelectedId(c.id)}>{c.caption}</button><div className="cc-tags">{c.tags.map(t => <span key={t}>{t}</span>)}</div><footer><small>{c.source ? c.source.slice(0, 25) : "我的收藏"}</small><button onClick={() => start([c])}>做成表情包 →</button></footer></article>)}{!visible.length && <div className="cc-empty"><b>{library.comments.length ? "没有匹配的评论" : "先收藏一句神评论"}</b><p>{library.comments.length ? "试试其他关键词或筛选条件。" : "粘贴文字收录，或者用虚构示例体验制作流程。"}</p>{!library.comments.length && <button className="cc-secondary" disabled={busy} onClick={() => run(async () => { await change(current => ({ ...current, comments: [...sampleComments(), ...current.comments] })); })}>载入 6 条虚构示例</button>}</div>}</div>{selected && <aside className="cc-panel cc-detail"><header><strong>评论详情</strong><button aria-label="关闭详情" onClick={() => setSelectedId("")}>×</button></header><h3>原文</h3>{selected.context && <p className="cc-context">原帖：{selected.context}</p>}<p>{selected.original}</p><h3>表情包配字</h3><blockquote>{selected.caption}</blockquote>{selected.caption !== selected.original && <small>配字已改写，原文完整保留</small>}<h3>来源</h3><p className="cc-source">{selected.source || "未填写"}</p><h3>所属专题</h3><p>{selected.topics.join("、") || "未分类"}</p><button className="cc-primary cc-full" onClick={() => start([selected])}>用这句做表情包</button><div className="cc-actions"><button className="cc-secondary" onClick={() => setEditing(selected)}>编辑</button><button className="cc-text-button" disabled={busy} onClick={() => { if (confirm("删除这条评论？已保存作品会保留。")) run(async () => { await change(current => ({ ...current, comments: current.comments.filter(c => c.id !== selected.id) })); setSelectedId(""); setChecked(old => old.filter(id => id !== selected.id)); }); }}>删除</button></div></aside>}</div></> : tab === "characters" ? <><div className="cc-info-banner">上传同一个角色的多张独立表情图，或从 <Link href="/slice">生成与切图工坊</Link> 将切片存入角色库。</div><div className="cc-character-grid">{library.characters.map(c => <article className="cc-panel cc-character-card" key={c.id}><header><h2>{c.name}</h2><small>{c.images.length} 张</small></header><div className="cc-role-images">{c.images.map(img => <div key={img.id}><BlobImage blob={img.blob} alt={c.name} /></div>)}</div><footer><button className="cc-secondary" onClick={() => { setCharacterModal(c); setCharacterName(c.name); setFiles([]); }}>管理 / 添加表情</button><button className="cc-text-button" disabled={busy} onClick={() => { if (confirm(`删除角色「${c.name}」？作品预览会保留，但使用它的制作稿需重新选图。`)) run(async () => { await change(current => ({ ...current, characters: current.characters.filter(item => item.id !== c.id) })); }); }}>删除角色</button></footer></article>)}{!library.characters.length && <div className="cc-empty"><b>保存一个角色，反复使用</b><p>猫、原创小人、自己的卡通形象，都可以拥有独立的表情库。</p></div>}</div></> : <div className="cc-work-grid">{library.works.map(work => <article className="cc-panel cc-work-card" key={work.id}><div className="cc-work-preview">{work.previews[0] && <BlobImage blob={work.previews[0]} alt={work.name} />}</div><h2>{work.name}</h2><small>{work.designs.length} 张 · {new Date(work.updatedAt).toLocaleDateString("zh-CN")}</small><footer><button className="cc-secondary" onClick={() => { setDesigns(work.designs); setWorkId(work.id); setActive(0); }}>继续编辑</button><button className="cc-text-button" disabled={busy} onClick={() => { if (confirm("删除这份制作稿？")) run(async () => { await change(current => ({ ...current, works: current.works.filter(w => w.id !== work.id) })); }); }}>删除</button></footer></article>)}{!library.works.length && <div className="cc-empty"><b>还没有作品</b><p>选一句神评论，或自己写一句，开始制作。</p></div>}</div>}
    </section>
    {editing !== undefined && <CommentForm item={editing} topics={library.topics} busy={busy} close={() => setEditing(undefined)} submit={item => run(async () => { await change(current => ({ ...current, comments: [item, ...current.comments.filter(c => c.id !== item.id)] })); setEditing(undefined); setSelectedId(item.id); })} />}
    {topicModal && <Modal title="新建专题" close={() => setTopicModal(false)}><form onSubmit={event => { event.preventDefault(); const name = newTopic.trim(); if (!name) return; run(async () => { await change(current => { if (current.topics.includes(name)) throw new Error("已有同名专题"); return { ...current, topics: [...current.topics, name] }; }); setNewTopic(""); setTopicModal(false); setTopic(name); setTab("comments"); }); }}><label>专题名称<input autoFocus required maxLength={30} value={newTopic} onChange={e => setNewTopic(e.target.value)} placeholder="例如：周一嘴替" /></label><footer><button className="cc-primary" disabled={busy}>创建专题</button></footer></form></Modal>}
    {characterModal !== undefined && <Modal title={characterModal ? "管理角色" : "新建角色"} close={() => setCharacterModal(undefined)}><form onSubmit={event => { event.preventDefault(); run(async () => { if (!characterModal && !files.length) throw new Error("请选择至少一张独立表情图"); if (files.length > 64) throw new Error("一次最多导入 64 张"); for (const file of files) { if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) throw new Error("请选择小于 10 MB 的图片"); const bitmap = await createImageBitmap(file); bitmap.close(); } if (files.length) setLibrary(await addCharacter(characterName, files, characterModal?.id)); if (characterModal && !files.length) await change(current => ({ ...current, characters: current.characters.map(c => c.id === characterModal.id ? { ...c, name: characterName.trim() || c.name } : c) })); setCharacterModal(undefined); setFiles([]); }); }}><label>角色名称<input required autoFocus maxLength={30} value={characterName} onChange={e => setCharacterName(e.target.value)} /></label><label>导入独立表情图<input aria-label="导入独立表情图" type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={e => setFiles(Array.from(e.target.files ?? []))} /></label><p className="cc-muted">{files.length ? `已选 ${files.length} 张` : "每张图片对应一个表情；宫格图请先到切图工坊分割。"}</p>{characterModal && <div className="cc-image-picker">{characterModal.images.map(img => <div key={img.id}><BlobImage blob={img.blob} alt="已存表情" /><button type="button" disabled={busy || characterModal.images.length <= 1} onClick={() => run(async () => { let nextCharacter: Character | undefined; await change(current => { const characters = current.characters.map(c => { if (c.id !== characterModal.id) return c; nextCharacter = { ...c, images: c.images.filter(i => i.id !== img.id) }; return nextCharacter; }); return { ...current, characters }; }); if (nextCharacter) setCharacterModal(nextCharacter); })}>移除</button></div>)}</div>}<footer><button className="cc-primary" disabled={busy}>保存角色</button></footer></form></Modal>}
  </main>;
}
