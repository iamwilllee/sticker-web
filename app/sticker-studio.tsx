"use client";

import Link from "next/link";
import { ChangeEvent, PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { canvasToBlob, CropRect, downloadBlob, renderSticker, StickerSettings } from "./image-utils";
import { deleteLocalProject, getLocalProject, listLocalProjects, LocalProject, saveLocalProject } from "./local-projects";

const defaultSettings: StickerSettings = { offsetX: 0, offsetY: 0, zoom: 1, removeBackground: true, tolerance: 22, outline: true, outlineSize: 7, padding: 20, eraserPaths: [] };
const newSettings = (): StickerSettings => ({ ...defaultSettings, eraserPaths: [] });
const makeGuides = (count: number) => Array.from({ length: count + 1 }, (_, index) => index / count);
const clampGuide = (value: number, guides: number[], index: number) => Math.max(guides[index - 1] + 0.025, Math.min(guides[index + 1] - 0.025, value));

function TileCanvas({ image, crop, settings, selected }: { image: HTMLImageElement; crop: CropRect; settings: StickerSettings; selected: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) renderSticker(image, crop, ref.current, 96, 96, { ...settings, padding: 7, outlineSize: 3 }); }, [image, crop, settings]);
  return <canvas ref={ref} className={selected ? "thumb-canvas selected" : "thumb-canvas"} />;
}

export default function StickerStudio() {
  const inputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [sourceBlob, setSourceBlob] = useState<Blob | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [fileName, setFileName] = useState("sticker-pack");
  const [columns, setColumns] = useState(4);
  const [rows, setRows] = useState(4);
  const [xGuides, setXGuides] = useState(() => makeGuides(4));
  const [yGuides, setYGuides] = useState(() => makeGuides(4));
  const [selected, setSelected] = useState(0);
  const [settings, setSettings] = useState<StickerSettings[]>(() => Array.from({ length: 16 }, newSettings));
  const [outputWidth, setOutputWidth] = useState(240);
  const [outputHeight, setOutputHeight] = useState(240);
  const [dragGuide, setDragGuide] = useState<{ axis: "x" | "y"; index: number } | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const [editMode, setEditMode] = useState<"move" | "erase">("move");
  const [eraserSize, setEraserSize] = useState(22);
  const [isErasing, setIsErasing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState("所有图片只在当前浏览器处理，不会上传云端");
  const [projectId, setProjectId] = useState("");
  const [projects, setProjects] = useState<LocalProject[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [storageReady, setStorageReady] = useState(false);

  const count = columns * rows;
  const current = settings[selected] ?? defaultSettings;
  const crops = useMemo(() => {
    if (!image) return [];
    const result: CropRect[] = [];
    for (let row = 0; row < rows; row += 1) for (let column = 0; column < columns; column += 1) result.push({
      x: xGuides[column] * image.naturalWidth,
      y: yGuides[row] * image.naturalHeight,
      width: (xGuides[column + 1] - xGuides[column]) * image.naturalWidth,
      height: (yGuides[row + 1] - yGuides[row]) * image.naturalHeight,
    });
    return result;
  }, [image, rows, columns, xGuides, yGuides]);

  const loadImageBlob = useCallback((blob: Blob, name: string, id: string, restored = false) => {
    const url = URL.createObjectURL(blob);
    const nextImage = new Image();
    nextImage.onload = () => {
      setImageUrl((previous) => { if (previous) URL.revokeObjectURL(previous); return url; });
      setImage(nextImage); setSourceBlob(blob); setFileName(name); setProjectId(id);
      localStorage.setItem("qiqietie:last-project", id);
      setNotice(restored ? `已恢复「${name}」的上次进度` : `已载入 ${nextImage.naturalWidth} × ${nextImage.naturalHeight}，拖动橙色参考线可校正切片`);
    };
    nextImage.onerror = () => { URL.revokeObjectURL(url); setNotice("图片读取失败，请换一张重试"); };
    nextImage.src = url;
  }, []);

  const loadFile = useCallback((file?: File) => {
    if (!file || !file.type.startsWith("image/")) { setNotice("请选择 PNG、JPG 或 WebP 图片"); return; }
    setColumns(4); setRows(4); setXGuides(makeGuides(4)); setYGuides(makeGuides(4)); setSelected(0);
    setSettings(Array.from({ length: 16 }, newSettings)); setOutputWidth(240); setOutputHeight(240); setHistoryOpen(false);
    loadImageBlob(file, file.name.replace(/\.[^.]+$/, "") || "sticker-pack", crypto.randomUUID());
  }, [loadImageBlob]);

  const loadExampleImage = useCallback(async () => {
    try {
      const response = await fetch("/example-chibi.jpg");
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      loadImageBlob(blob, "示例表情包", crypto.randomUUID());
    } catch {
      setNotice("示例图片加载失败，请换张图或刷新重试");
    }
  }, [loadImageBlob]);

  const restoreProject = useCallback((project: LocalProject) => {
    setColumns(project.columns); setRows(project.rows); setXGuides(project.xGuides); setYGuides(project.yGuides);
    setSelected(Math.min(project.selected, project.columns * project.rows - 1));
    setSettings(project.settings.map((item) => ({ ...item, eraserPaths: item.eraserPaths ?? [] })));
    setOutputWidth(project.outputWidth); setOutputHeight(project.outputHeight); setHistoryOpen(false);
    loadImageBlob(project.imageBlob, project.name, project.id, true);
  }, [loadImageBlob]);

  const refreshProjects = useCallback(async () => { try { setProjects(await listLocalProjects()); } catch { setSaveState("error"); } }, []);

  const goHome = useCallback(() => {
    setImageUrl((previous) => { if (previous) URL.revokeObjectURL(previous); return ""; });
    setImage(null); setSourceBlob(null); setSelected(0); setHistoryOpen(false);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      let skipRestore = false;
      try { skipRestore = sessionStorage.getItem("qiqietie:skipRestore") === "1"; if (skipRestore) sessionStorage.removeItem("qiqietie:skipRestore"); } catch {}
      if (skipRestore) { setStorageReady(true); return; }
      try {
        const all = await listLocalProjects(); if (!active) return; setProjects(all);
        const lastId = localStorage.getItem("qiqietie:last-project");
        const last = (lastId ? await getLocalProject(lastId) : undefined) ?? all[0];
        if (active && last) restoreProject(last);
      } catch { if (active) setSaveState("error"); }
      finally { if (active) setStorageReady(true); }
    })();
    return () => { active = false; };
  }, [restoreProject]);

  useEffect(() => {
    if (!storageReady || !image || !sourceBlob || !projectId) return;
    const timer = window.setTimeout(async () => {
      setSaveState("saving");
      const project: LocalProject = { id: projectId, name: fileName, imageBlob: sourceBlob, updatedAt: Date.now(), columns, rows, xGuides, yGuides, selected, settings, outputWidth, outputHeight };
      try {
        await saveLocalProject(project); localStorage.setItem("qiqietie:last-project", projectId); setSaveState("saved");
        setProjects((previous) => [project, ...previous.filter((item) => item.id !== projectId)].sort((a, b) => b.updatedAt - a.updatedAt));
      } catch { setSaveState("error"); }
    }, 700);
    return () => window.clearTimeout(timer);
  }, [storageReady, image, sourceBlob, projectId, fileName, columns, rows, xGuides, yGuides, selected, settings, outputWidth, outputHeight]);

  useEffect(() => {
    const paste = (event: ClipboardEvent) => { const file = Array.from(event.clipboardData?.files ?? []).find((item) => item.type.startsWith("image/")); if (file) loadFile(file); };
    window.addEventListener("paste", paste); return () => window.removeEventListener("paste", paste);
  }, [loadFile]);

  useEffect(() => { if (image && editorRef.current && crops[selected]) renderSticker(image, crops[selected], editorRef.current, outputWidth, outputHeight, current); }, [image, crops, selected, outputWidth, outputHeight, current]);

  const updateCurrent = (patch: Partial<StickerSettings>) => setSettings((previous) => previous.map((item, index) => index === selected ? { ...item, ...patch } : item));
  const updateGrid = (nextColumns: number, nextRows: number) => {
    setColumns(nextColumns); setRows(nextRows); setXGuides(makeGuides(nextColumns)); setYGuides(makeGuides(nextRows));
    setSettings((previous) => Array.from({ length: nextColumns * nextRows }, (_, index) => previous[index] ? { ...previous[index], eraserPaths: previous[index].eraserPaths.map((path) => ({ ...path, points: [...path.points] })) } : newSettings()));
    setSelected((value) => Math.min(value, nextColumns * nextRows - 1));
  };

  const handleGuideMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragGuide || !gridRef.current) return;
    const rect = gridRef.current.getBoundingClientRect();
    if (dragGuide.axis === "x") setXGuides((previous) => previous.map((item, index) => index === dragGuide.index ? clampGuide((event.clientX - rect.left) / rect.width, previous, index) : item));
    else setYGuides((previous) => previous.map((item, index) => index === dragGuide.index ? clampGuide((event.clientY - rect.top) / rect.height, previous, index) : item));
  };

  const startEditor = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    if (editMode === "erase") {
      const rect = event.currentTarget.getBoundingClientRect();
      const point = { x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) };
      setSettings((previous) => previous.map((item, index) => index === selected ? { ...item, eraserPaths: [...item.eraserPaths, { size: eraserSize / Math.min(rect.width, rect.height), points: [point] }] } : item));
      setIsErasing(true); return;
    }
    setDragStart({ x: event.clientX, y: event.clientY, offsetX: current.offsetX, offsetY: current.offsetY });
  };

  const moveEditor = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!editorRef.current) return;
    const rect = editorRef.current.getBoundingClientRect();
    if (editMode === "erase" && isErasing) {
      const point = { x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) };
      setSettings((previous) => previous.map((item, index) => {
        if (index !== selected || !item.eraserPaths.length) return item;
        return { ...item, eraserPaths: item.eraserPaths.map((path, pathIndex) => pathIndex === item.eraserPaths.length - 1 ? { ...path, points: [...path.points, point] } : path) };
      })); return;
    }
    if (dragStart) updateCurrent({ offsetX: dragStart.offsetX + (event.clientX - dragStart.x) * outputWidth / rect.width, offsetY: dragStart.offsetY + (event.clientY - dragStart.y) * outputHeight / rect.height });
  };
  const endEditor = () => { setDragStart(null); setIsErasing(false); };

  const makeCanvas = (index: number) => { const canvas = document.createElement("canvas"); if (image && crops[index]) renderSticker(image, crops[index], canvas, outputWidth, outputHeight, settings[index] ?? defaultSettings); return canvas; };
  const downloadCurrent = async () => { if (image) downloadBlob(await canvasToBlob(makeCanvas(selected)), `${String(selected + 1).padStart(2, "0")}_sticker.png`); };
  const downloadAll = async () => {
    if (!image) return; setExporting(true); setNotice("正在本地生成 PNG 与 ZIP…");
    try {
      const JSZip = (await import("jszip")).default; const zip = new JSZip();
      for (let index = 0; index < count; index += 1) zip.file(`${String(index + 1).padStart(2, "0")}_sticker.png`, await canvasToBlob(makeCanvas(index)));
      downloadBlob(await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } }), `${fileName}_wechat_${count}.zip`);
      setNotice(`已导出 ${count} 张 ${outputWidth} × ${outputHeight} 透明 PNG`);
    } catch { setNotice("导出失败，请重试"); } finally { setExporting(false); }
  };
  const removeProject = async (id: string) => { if (id !== projectId) { await deleteLocalProject(id); await refreshProjects(); } };

  return <main className="app-shell">
    <header className="topbar">
      <button type="button" className="brand" aria-label="返回首页" onClick={goHome}><span className="brand-mark">切</span><div><strong>切切贴</strong><small>本地表情包工作台</small></div></button>
      <div className="top-center"><div className="privacy-pill"><span />本地处理 · 图片不上传</div>{image && <div className={`save-pill ${saveState}`}><span />{saveState === "saving" ? "正在保存" : saveState === "error" ? "保存失败" : "已自动保存"}</div>}</div>
      <div className="top-actions"><Link href="/guide" className="ghost-button">使用说明</Link>{image && <><button className="ghost-button" onClick={() => { refreshProjects(); setHistoryOpen(true); }}>操作记录{projects.length ? ` (${projects.length})` : ""}</button><button className="ghost-button" onClick={() => inputRef.current?.click()}>重新导入</button><button className="primary-button" disabled={!image || exporting} onClick={downloadAll}>{exporting ? "正在打包…" : "导出全部 ZIP"}</button></>}</div>
    </header>

    {!image ? <section className="welcome">
      <div className="welcome-copy"><span className="eyebrow">完全离线的图片工作流</span><h1>把一张表情大图，<br />切成一套能用的贴纸。</h1><p>自由校正网格、逐张移动缩放、智能去白底、添加透明描边，并批量输出微信常用尺寸。</p><div className="feature-row"><span>自由切片</span><span>边缘去白底</span><span>橡皮擦</span><span>自动保存</span></div>
      <div className="example-demo">
        <div className="demo-preview">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/example-chibi.jpg" alt="AI 生图 + 切片示例：4×4 Q 版表情包" /></div>
        <div className="demo-body"><strong>📸 AI 生图 × 切切贴 完整示例</strong><span>Prompt 模板 → 自动切片 → 精调导出 → 上架微信表情商店</span><button type="button" className="primary-button demo-go" onClick={loadExampleImage}>用这张图直接体验</button><Link href="/example" className="demo-link">查看完整 Prompt 模板 →</Link></div>
      </div></div>
      <div className="drop-zone" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); loadFile(event.dataTransfer.files[0]); }} onClick={() => inputRef.current?.click()}><div className="drop-visual"><span>✦</span><b>4 × 4</b></div><h2>拖入表情包大图</h2><p>或点击选择 PNG、JPG、WebP</p><button className="primary-button">选择图片</button><small>也可以直接 ⌘V / Ctrl+V 粘贴图片</small></div>
    </section> : <section className="workspace">
      <aside className="left-panel panel"><div className="panel-heading"><div><span className="step-dot">1</span><strong>切片列表</strong></div><span>{count} 张</span></div><div className="thumb-grid">{crops.map((crop, index) => <button key={index} className={index === selected ? "thumb-item selected" : "thumb-item"} onClick={() => setSelected(index)}><TileCanvas image={image} crop={crop} settings={settings[index] ?? defaultSettings} selected={index === selected} /><span>{String(index + 1).padStart(2, "0")}</span></button>)}</div></aside>
      <div className="center-stage"><div className="stage-tabs"><button>切片校正</button><span>拖动参考线，让每个角色完整落入单格</span></div><div className="grid-card panel">
        <div ref={gridRef} className="grid-preview" onPointerMove={handleGuideMove} onPointerUp={() => setDragGuide(null)} onPointerLeave={() => setDragGuide(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}<img src={imageUrl} alt="待切片原图" draggable={false} />
          {xGuides.slice(1, -1).map((guide, index) => <button key={`x${index}`} aria-label="移动竖线" className="guide vertical" style={{ left: `${guide * 100}%` }} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setDragGuide({ axis: "x", index: index + 1 }); }} />)}
          {yGuides.slice(1, -1).map((guide, index) => <button key={`y${index}`} aria-label="移动横线" className="guide horizontal" style={{ top: `${guide * 100}%` }} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setDragGuide({ axis: "y", index: index + 1 }); }} />)}
          {crops.map((_, index) => { const row = Math.floor(index / columns), column = index % columns; return <button key={index} className={index === selected ? "grid-cell selected" : "grid-cell"} style={{ left: `${xGuides[column] * 100}%`, top: `${yGuides[row] * 100}%`, width: `${(xGuides[column + 1] - xGuides[column]) * 100}%`, height: `${(yGuides[row + 1] - yGuides[row]) * 100}%` }} onClick={() => setSelected(index)}><span>{index + 1}</span></button>; })}
        </div>
        <div className="grid-toolbar"><label>列 <select value={columns} onChange={(event) => updateGrid(Number(event.target.value), rows)}>{[1,2,3,4,5,6,8].map((value) => <option key={value}>{value}</option>)}</select></label><span>×</span><label>行 <select value={rows} onChange={(event) => updateGrid(columns, Number(event.target.value))}>{[1,2,3,4,5,6,8].map((value) => <option key={value}>{value}</option>)}</select></label><button className="soft-button" onClick={() => updateGrid(columns, rows)}>恢复等分</button><span className="image-meta">原图 {image.naturalWidth} × {image.naturalHeight}</span></div>
      </div></div>
      <aside className="right-panel panel"><div className="panel-heading"><div><span className="step-dot">2</span><strong>单张精调</strong></div><span>第 {selected + 1} 张</span></div>
        <div className="editor-wrap"><div className="editor-tools"><button className={editMode === "move" ? "active" : ""} onClick={() => setEditMode("move")}>✥ 移动</button><button className={editMode === "erase" ? "active" : ""} onClick={() => setEditMode("erase")}>◒ 橡皮擦</button></div><canvas ref={editorRef} className={editMode === "erase" ? "editor-canvas erase-mode" : "editor-canvas"} onPointerDown={startEditor} onPointerMove={moveEditor} onPointerUp={endEditor} onPointerCancel={endEditor} /><span className="drag-hint">{editMode === "erase" ? "涂抹多余白点" : "拖动调整位置"}</span></div>
        {editMode === "erase" && <div className="eraser-controls"><label className="range-row"><span>笔刷</span><input type="range" min="6" max="64" value={eraserSize} onChange={(event) => setEraserSize(Number(event.target.value))} /><b>{eraserSize}px</b></label><div><button disabled={!current.eraserPaths.length} onClick={() => updateCurrent({ eraserPaths: current.eraserPaths.slice(0, -1) })}>撤销上一笔</button><button disabled={!current.eraserPaths.length} onClick={() => updateCurrent({ eraserPaths: [] })}>清空擦除</button></div></div>}
        <div className="control-section"><div className="section-title"><strong>位置与大小</strong><button onClick={() => updateCurrent({ offsetX: 0, offsetY: 0, zoom: 1 })}>重置</button></div><label className="range-row"><span>缩放</span><input type="range" min="0.35" max="2.2" step="0.01" value={current.zoom} onChange={(event) => updateCurrent({ zoom: Number(event.target.value) })} /><b>{Math.round(current.zoom * 100)}%</b></label><label className="range-row"><span>留白</span><input type="range" min="0" max="60" value={current.padding} onChange={(event) => updateCurrent({ padding: Number(event.target.value) })} /><b>{current.padding}px</b></label></div>
        <div className="control-section"><div className="toggle-title"><div><strong>去除白色背景</strong><small>只清除与边缘连通的白色</small></div><input aria-label="去除白色背景" type="checkbox" checked={current.removeBackground} onChange={(event) => updateCurrent({ removeBackground: event.target.checked })} /></div><label className="range-row"><span>容差</span><input type="range" min="2" max="80" value={current.tolerance} onChange={(event) => updateCurrent({ tolerance: Number(event.target.value) })} /><b>{current.tolerance}</b></label></div>
        <div className="control-section"><div className="toggle-title"><div><strong>白色贴纸描边</strong><small>导出透明 PNG</small></div><input aria-label="白色贴纸描边" type="checkbox" checked={current.outline} onChange={(event) => updateCurrent({ outline: event.target.checked })} /></div><label className="range-row"><span>宽度</span><input type="range" min="0" max="18" value={current.outlineSize} onChange={(event) => updateCurrent({ outlineSize: Number(event.target.value) })} /><b>{current.outlineSize}px</b></label></div>
        <div className="control-section"><div className="section-title"><strong>输出尺寸</strong></div><div className="preset-row"><button className={outputWidth === 240 ? "active" : ""} onClick={() => { setOutputWidth(240); setOutputHeight(240); }}>主图 240</button><button onClick={() => { setOutputWidth(50); setOutputHeight(50); }}>图标 50</button><button onClick={() => { setOutputWidth(750); setOutputHeight(400); }}>横幅</button></div><div className="size-inputs"><label><span>宽</span><input type="number" value={outputWidth} onChange={(event) => setOutputWidth(Math.max(16, Number(event.target.value)))} /></label><i>×</i><label><span>高</span><input type="number" value={outputHeight} onChange={(event) => setOutputHeight(Math.max(16, Number(event.target.value)))} /></label><em>px</em></div></div>
        <div className="right-actions"><button className="soft-button" onClick={() => { const { removeBackground, tolerance, outline, outlineSize, padding } = current; setSettings((previous) => previous.map((item) => ({ ...item, removeBackground, tolerance, outline, outlineSize, padding }))); }}>外观应用到全部</button><button className="primary-button" onClick={downloadCurrent}>下载当前 PNG</button></div>
      </aside>
    </section>}

    <footer className="statusbar"><span className="status-dot" />{notice}<span className="status-spacer" />浏览器本地 Canvas 处理</footer>
    {historyOpen && <div className="history-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setHistoryOpen(false); }}><section className="history-dialog" role="dialog" aria-modal="true"><div className="history-header"><div><span className="step-dot">↺</span><div><h2>本地操作记录</h2><p>原图和编辑进度只保存在这个浏览器</p></div></div><button onClick={() => setHistoryOpen(false)}>×</button></div><div className="history-list">{projects.length ? projects.map((project) => <article key={project.id} className={project.id === projectId ? "history-item current" : "history-item"}><div className="history-icon">{project.columns}<small>×</small>{project.rows}</div><div className="history-info"><strong>{project.name}</strong><span>{project.columns * project.rows} 张 · {project.outputWidth} × {project.outputHeight}px</span><time>{new Date(project.updatedAt).toLocaleString("zh-CN")}</time></div><div className="history-actions"><button className="open-project" onClick={() => restoreProject(project)}>{project.id === projectId ? "当前项目" : "继续编辑"}</button><button className="delete-project" disabled={project.id === projectId} onClick={() => removeProject(project.id)}>删除</button></div></article>) : <div className="history-empty"><b>还没有保存记录</b><span>导入图片开始编辑后会自动保存</span></div>}</div><div className="history-foot"><span>自动保存约有 1 秒延迟</span><button className="primary-button" onClick={() => inputRef.current?.click()}>导入新图片</button></div></section></div>}
    <input ref={inputRef} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={(event: ChangeEvent<HTMLInputElement>) => loadFile(event.target.files?.[0])} />
  </main>;
}
