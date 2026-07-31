"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveLocalProject } from "./local-projects";
import { createProject } from "./project-factory";

export default function Welcome() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState("所有图片只在当前浏览器处理，不会上传云端");

  const startWithBlob = useCallback(async (blob: Blob, name: string) => {
    try {
      const id = crypto.randomUUID();
      await saveLocalProject(createProject(blob, name, id));
      localStorage.setItem("qiqietie:last-project", id);
      router.push("/editor");
    } catch {
      setNotice("本地存储写入失败，请检查浏览器存储权限");
    }
  }, [router]);

  const onFile = useCallback((file?: File) => {
    if (!file || !file.type.startsWith("image/")) { setNotice("请选择 PNG、JPG 或 WebP 图片"); return; }
    startWithBlob(file, file.name.replace(/\.[^.]+$/, "") || "sticker-pack");
  }, [startWithBlob]);

  const onExample = useCallback(async () => {
    try {
      const response = await fetch("/example-chibi.jpg");
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      startWithBlob(blob, "示例表情包");
    } catch {
      setNotice("示例图片加载失败，请刷新重试");
    }
  }, [startWithBlob]);

  return <main className="app-shell">
    <header className="topbar">
      <Link href="/" className="brand" aria-label="返回首页"><span className="brand-mark">切</span><div><strong>切切贴</strong><small>本地表情包工作台</small></div></Link>
      <div className="top-center"><div className="privacy-pill"><span />本地处理 · 图片不上传</div></div>
      <div className="top-actions"><Link href="/guide" className="ghost-button">使用说明</Link></div>
    </header>

    <section className="welcome">
      <div className="welcome-copy"><span className="eyebrow">完全离线的图片工作流</span><h1>一张表情大图，<br />秒变整套贴纸。</h1><p>自由校正网格、逐张移动缩放、智能去白底、添加透明描边，并批量输出微信常用尺寸。</p><div className="feature-row"><span>自由切片</span><span>边缘去白底</span><span>橡皮擦</span><span>自动保存</span></div>
        <div className="example-demo">
          <div className="demo-preview">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/example-chibi.jpg" alt="AI 生图 + 切片示例：4×4 Q 版表情包" /></div>
          <div className="demo-body"><strong>📸 AI 生图 × 切切贴 完整示例</strong><span>Prompt 模板 → 自动切片 → 精调导出 → 上架微信表情商店</span><button type="button" className="primary-button demo-go" onClick={onExample}>用这张图直接体验</button><Link href="/example" className="demo-link">查看完整 Prompt 模板 →</Link></div>
        </div>
        <div className="qr-showcase">
          <div className="qr-label"><strong>✅ 用切切贴做的成品</strong><span>微信扫一扫，直接看上架效果</span></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}<img src="/wechat-qr.png" alt="微信扫码查看切切贴制作的表情包成品" className="qr-img" />
        </div></div>
      <div className="drop-zone" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); onFile(event.dataTransfer.files[0]); }} onClick={() => inputRef.current?.click()}><div className="drop-visual"><span>✦</span><b>4 × 4</b></div><h2>拖入表情包大图</h2><p>或点击选择 PNG、JPG、WebP</p><button className="primary-button">选择图片</button><small>也可以直接 ⌘V / Ctrl+V 粘贴图片</small></div>
    </section>

    <footer className="statusbar"><span className="status-dot" />{notice}<span className="status-spacer" />浏览器本地 Canvas 处理</footer>
    <input ref={inputRef} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => onFile(event.target.files?.[0])} />
  </main>;
}
