import Link from "next/link";
import { PROMPTS, PromptTemplate } from "../data/prompts";

const ALL_TAG = "全部";

// Collect unique tags across all prompts
function getAllTags(prompts: PromptTemplate[]): string[] {
  const set = new Set<string>();
  for (const p of prompts) for (const t of p.tags) set.add(t);
  return [ALL_TAG, ...Array.from(set)];
}

export default function PromptsPage() {
  const tags = getAllTags(PROMPTS);

  return (
    <>
      <nav className="guide-nav">
        <Link href="/" className="brand-link">切切贴</Link>
        <div style={{ display: "flex", gap: 14 }}>
          <Link href="/guide" className="back">使用说明</Link>
          <Link href="/editor" className="back">打开工作台</Link>
        </div>
      </nav>

      <main className="guide-page prompts-page">
        <header className="guide-hero">
          <span className="eyebrow">PROMPT MARKET</span>
          <h1>Prompt 广场</h1>
          <p>精选 AI 生图 Prompt 模板，复制后粘贴到 AI 工具，生成一张表情大图再回来切片。</p>
        </header>

        {/* Tag filter — static render, JS-free progressive enhancement */}
        <div className="prompts-tags" role="list" aria-label="风格标签">
          {tags.map((tag) => (
            <span key={tag} className="prompts-tag" role="listitem">{tag}</span>
          ))}
        </div>

        <div className="prompts-grid">
          {PROMPTS.map((prompt) => (
            <Link key={prompt.slug} href={`/prompts/${prompt.slug}`} className="prompt-card">
              <div className="prompt-card-preview">
                {prompt.preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={prompt.preview} alt={prompt.title} />
                ) : (
                  <div className="prompt-card-placeholder">
                    <span>{prompt.grid}</span>
                  </div>
                )}
              </div>
              <div className="prompt-card-body">
                <div className="prompt-card-meta">
                  <span className="prompt-style-badge">{prompt.style}</span>
                  <span className="prompt-grid-badge">{prompt.grid}</span>
                </div>
                <strong className="prompt-card-title">{prompt.title}</strong>
                <p className="prompt-card-desc">{prompt.description}</p>
                <div className="prompt-card-tools">
                  {prompt.aiTools.slice(0, 3).map((tool) => (
                    <span key={tool} className="prompt-tool-chip">{tool}</span>
                  ))}
                  {prompt.aiTools.length > 3 && (
                    <span className="prompt-tool-chip muted">+{prompt.aiTools.length - 3}</span>
                  )}
                </div>
              </div>
            </Link>
          ))}

          {/* Placeholder card for "coming soon" / submit */}
          <div className="prompt-card prompt-card-cta">
            <div className="prompt-cta-inner">
              <span className="prompt-cta-icon">✦</span>
              <strong>更多模板即将上线</strong>
              <p>有好的 Prompt 想分享？欢迎提交给我们</p>
            </div>
          </div>
        </div>

        <p className="guide-foot">
          Prompt 仅供个人创作参考 · 切图与导出在浏览器本地完成
        </p>
      </main>
    </>
  );
}
