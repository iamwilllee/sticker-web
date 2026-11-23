"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { PromptTemplate } from "../../data/prompts";

export default function PromptDetailClient({ prompt }: { prompt: PromptTemplate }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(prompt.prompt);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = prompt.prompt;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [prompt.prompt]);

  const handleCopyAndGo = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(prompt.prompt);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = prompt.prompt;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    // Navigate to editor — the user can now paste the prompt into their AI tool
    window.location.href = `/editor?grid=${encodeURIComponent(prompt.grid)}`;
  }, [prompt.prompt, prompt.grid]);

  return (
    <>
      <nav className="guide-nav">
        <Link href="/prompts" className="brand-link">← Prompt 广场</Link>
        <div style={{ display: "flex", gap: 14 }}>
          <Link href="/guide" className="back">使用说明</Link>
          <Link href="/editor" className="back">打开工作台</Link>
        </div>
      </nav>

      <main className="guide-page">
        <header className="guide-hero" style={{ textAlign: "left", padding: "18px 0 10px" }}>
          <div className="prompt-detail-meta">
            <span className="prompt-style-badge">{prompt.style}</span>
            <span className="prompt-grid-badge">{prompt.grid}</span>
            {prompt.author && <span className="prompt-author">by {prompt.author}</span>}
          </div>
          <h1 style={{ fontSize: "clamp(26px,4vw,38px)", margin: "10px 0 8px" }}>{prompt.title}</h1>
          <p style={{ maxWidth: "none" }}>{prompt.description}</p>

          <div className="prompt-detail-tags" style={{ marginTop: 14 }}>
            {prompt.tags.map((tag) => (
              <span key={tag} className="badge-row-item">{tag}</span>
            ))}
          </div>
        </header>

        {/* Preview image */}
        {prompt.preview && (
          <section className="guide-section" style={{ padding: "18px" }}>
            <h2><span className="num">👀</span>效果预览</h2>
            <div style={{ textAlign: "center", marginTop: 14 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={prompt.preview}
                alt={`${prompt.title} 效果预览`}
                style={{ maxWidth: "100%", borderRadius: 12, border: "1px solid var(--line)", boxShadow: "0 8px 28px rgba(43,34,27,.1)" }}
              />
            </div>
          </section>
        )}

        {/* Recommended AI tools */}
        <section className="guide-section" style={{ marginTop: 16 }}>
          <h2><span className="num">🛠</span>推荐 AI 工具</h2>
          <p style={{ marginBottom: 12 }}>以下工具经过验证，对这个 Prompt 的遵循度较好：</p>
          <div className="badge-row">
            {prompt.aiTools.map((tool) => (
              <span key={tool}>{tool}</span>
            ))}
          </div>
        </section>

        {/* Prompt block */}
        <section className="guide-section" style={{ marginTop: 16 }}>
          <h2><span className="num">📋</span>Prompt 模板</h2>
          <p>复制后粘贴到 AI 生图工具，根据提示修改人物/表情描述即可：</p>

          <div style={{ position: "relative", marginTop: 16 }}>
            <button
              onClick={handleCopy}
              className={copied ? "primary-button" : "soft-button"}
              style={{ position: "absolute", right: 10, top: 10, zIndex: 2, fontSize: 12, padding: "7px 13px", pointerEvents: copied ? "none" : undefined, opacity: copied ? 0.85 : 1 }}
            >
              {copied ? "✓ 已复制！" : "📋 复制全部 Prompt"}
            </button>
            <pre style={{ background: "#faf6f1", border: "1px solid var(--line)", borderRadius: 14, padding: "18px 20px 18px 16px", fontSize: 13, lineHeight: 1.72, color: "#3d3832", overflowX: "auto", whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace' }}>
              {prompt.prompt}
            </pre>
          </div>

          {prompt.notes && (
            <div className="guide-tip" style={{ marginTop: 14 }}>
              <strong>使用提示：</strong>
              <p style={{ margin: "6px 0 0" }}>{prompt.notes}</p>
            </div>
          )}
        </section>

        {/* CTA */}
        <section className="guide-section" style={{ marginTop: 16, textAlign: "center" }}>
          <h2 style={{ justifyContent: "center" }}><span className="num">✦</span>生图完成了？</h2>
          <p style={{ marginBottom: 20 }}>把 AI 生成的大图导入切切贴，开始切片精调。</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={handleCopyAndGo} className="primary-button" style={{ padding: "13px 24px", fontSize: 14 }}>
              📋 复制 Prompt 并打开工作台
            </button>
            <Link href="/prompts" className="ghost-button" style={{ padding: "13px 24px", fontSize: 14, textDecoration: "none" }}>
              ← 返回广场
            </Link>
          </div>
          <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 14 }}>
            点击后 Prompt 已复制到剪贴板，可直接粘贴到 AI 生图工具；生图完成后把大图拖入工作台开始切片。
          </p>
        </section>

        <p className="guide-foot">
          Prompt 仅供个人创作参考 · 切切贴 · 切图与导出在浏览器本地完成
        </p>
      </main>
    </>
  );
}
