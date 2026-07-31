"use client";

import { useCallback, useState } from "react";
import Link from "next/link";

const PROMPT = `Using the uploaded reference photograph as the only character reference, create a cohesive chibi sticker pack featuring the same person.

IDENTITY:
Faithfully preserve the person's recognizable facial features, hairstyle, hair color, skin tone, eye shape, age, and overall identity from the reference photograph. Transform the person into an adorable polished chibi character with a large head, small body, short limbs, expressive eyes, soft rounded facial features, and consistent clothing across all stickers. The same character must appear in every panel with strong identity consistency.

CANVAS AND GRID:
Create one clean vertical 4:5 canvas containing exactly 16 separate stickers arranged in a strict 4-column × 4-row grid.
- Exactly 4 columns and exactly 4 rows
- All 16 cells must have identical dimensions
- Wide, uniform white gutters between every cell
- Equal outer margins on all four sides
- One sticker centered inside each cell
- Keep every character and caption fully inside its own cell
- Leave at least 12% empty safe space around every sticker
- No element may cross into another cell

STICKER STYLE:
Cute premium illustrated chibi sticker style, clean professional line art, soft pastel colors, smooth cel shading, lively facial expressions, charming hand-drawn details, playful poses, polished commercial messaging-app sticker quality.
Each sticker must have:
- A transparent-sticker visual appearance on pure white background
- A thick, smooth, uniform white die-cut outline surrounding the character and caption together
- A very subtle light-gray outer shadow
- Large, readable caption text — one caption only per sticker
- Minimal decorative accents (hearts, stars, sparkles, motion lines, etc.)

Create 16 stickers in left-to-right, top-to-bottom order:

ROW 1:
1. "Good morning!" — happily waving, cheerful smile, tiny sun accent.
2. "Whattt?!" — extremely shocked expression, wide eyes, open mouth, hands raised.
3. "Huh?" — confused expression, tilted head, one raised eyebrow, small question mark.
4. "I'm reminding you!" — pointing forward seriously but cutely, holding a tiny reminder note.

ROW 2:
5. "So sleepy..." — yawning, rubbing one eye, wearing a cute nightcap, tiny sleep bubbles.
6. "Wow!" — amazed sparkling eyes, hands beside cheeks, stars and sparkles.
7. "Approved!" — confident happy expression, holding a large approval stamp or check mark.
8. "Nice!" — cheerful thumbs-up pose, bright proud smile.

ROW 3:
9. "Hey you!" — playfully pointing toward the viewer, mischievous friendly expression.
10. "Achoo!" — cute sneezing pose, holding a tissue, tiny motion lines.
11. "Angry!" — adorably grumpy, puffed cheeks, crossed arms, tiny comic anger symbol.
12. "Huh???" — deeply confused and overwhelmed, several question marks circling the head.

ROW 4:
13. "Good night :3" — sleeping peacefully while hugging a small pillow, moon and stars.
14. "Too cuteee!" — blushing excitedly, hands against cheeks, surrounded by tiny hearts.
15. "Am I cool yet?!" — wearing stylish sunglasses, confident pose, playful sparkle.
16. "Yummy!" — happily eating a favorite snack, delighted expression, tiny food sparkles.`;

export default function ExamplePage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback for non-secure contexts
      const ta = document.createElement("textarea");
      ta.value = PROMPT;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, []);

  return <>
    <nav className="guide-nav">
      <Link href="/" className="brand-link" onClick={() => { try { sessionStorage.setItem("qiqietie:skipRestore", "1"); } catch {} }}>切切贴</Link>
      <div style={{ display: "flex", gap: 14 }}>
        <Link href="/guide" className="back">使用说明</Link>
        <Link href="/" className="back">返回工作台</Link>
      </div>
    </nav>

    <main className="guide-page">
      <header className="guide-hero">
        <span className="eyebrow">EXAMPLE</span>
        <h1>AI 生图 + 切切贴 完整工作流示例</h1>
        <p>用 AI 生图工具生成 4×4 表情大图 → 导入切切贴切片精调 → 导出微信规格 PNG → 上架微信表情商店。</p>
      </header>

      {/* Step 1: 参考效果 */}
      <section className="guide-section">
        <h2><span className="num">1</span>AI 生成的 4×4 表情大图（示例）</h2>
        <p>下面是一张用上述 Prompt 在 AI 生图工具中生成的 Q 版表情包大图。注意它的特点：</p>
        <ul>
          <li><strong>严格 4×4 网格</strong>：16 个格子等宽等高，白色间隔均匀——这正是切切贴默认的 4×4 切片模式要处理的格式。</li>
          <li><strong>每格独立</strong>：角色、文字、装饰元素都完整落在各自格子里，不会跨格——切片后每张都是完整的单张表情。</li>
          <li><strong>白底 + 白描边</strong>：纯白背景、角色周围有白色 die-cut 描边——切切贴的「去除白色背景」+「白色贴纸描边」可以进一步优化。</li>
          <li><strong>带英文 Caption</strong>：每张下方有文字标签——上架微信时可替换为中文含义词。</li>
        </ul>

        <div style={{ textAlign: "center", margin: "20px 0" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/example-chibi.jpg"
            alt="Q版表情包 4×4 示例大图"
            style={{
              maxWidth: "100%",
              borderRadius: 14,
              border: "1px solid var(--line)",
              boxShadow: "0 16px 45px rgba(43,34,27,.12)",
            }}
          />
          <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 8 }}>↑ AI 生成的 4×4 Q 版表情大图（点击可查看原图）</p>
        </div>
      </section>

      {/* Step 2: Prompt 模板 */}
      <section className="guide-section">
        <h2><span className="num">2</span>Prompt 模板（可直接复制）</h2>
        <p>下面是生成这张图的完整 Prompt。你可以：</p>
        <ol>
          <li><strong>复制 Prompt</strong> → 粘贴到 AI 生图工具（如 Midjourney、DALL·E、通义万相、混元生图等）</li>
          <li>把开头的「上传参考照片」换成你自己的照片/形象</li>
          <li>修改 16 个表情的文字和动作描述来定制你的表情包</li>
          <li>生成后下载大图 → 导入切切贴 → 自动 4×4 切片</li>
        </ol>

        <div style={{ position: "relative", marginTop: 16 }}>
          <button
            onClick={handleCopy}
            className={copied ? "primary-button" : "soft-button"}
            style={{
              position: "absolute",
              right: 10,
              top: 10,
              zIndex: 2,
              fontSize: 12,
              padding: "7px 13px",
              pointerEvents: copied ? "none" : undefined,
              opacity: copied ? 0.85 : 1,
            }}
          >
            {copied ? "✓ 已复制！" : "📋 复制全部 Prompt"}
          </button>
          <pre style={{
            background: "#faf6f1",
            border: "1px solid var(--line)",
            borderRadius: 14,
            padding: "18px 20px 18px 16px",
            fontSize: 13,
            lineHeight: 1.72,
            color: "#3d3832",
            overflowX: "auto",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
          }}>{PROMPT}</pre>
        </div>

        <div className="guide-tip" style={{ marginTop: 14 }}>
          <strong>使用提示：</strong>
          <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
            <li>不同 AI 工具对 Prompt 的遵循度不同，Midjourney / DALL·E 效果通常最好；国产工具（通义万相、混元）也能用，可能需要多跑几次挑最好的那张。</li>
            <li>如果生成的网格不够整齐，可以在切切贴里<strong>拖动橙色参考线手动校正</strong>——这是切切贴的核心优势之一。</li>
            <li>建议一次生成多张（--q 或变体），选网格最规整的那张导入。</li>
          </ul>
        </div>
      </section>

      {/* Step 3: 完整工作流 */}
      <section className="guide-section">
        <h2><span className="num">3</span>从零到上架：完整流程</h2>
        <ol className="guide-steps">
          <li>
            <strong>准备参考图</strong>
            <br />拍一张正面清晰的照片（或用你喜欢的 IP 形象），作为 AI 生图的「人物参考」。
          </li>
          <li>
            <strong>AI 生成 4×4 大图</strong>
            <br />把上面的 Prompt 粘贴到 AI 生图工具，替换人物描述和表情内容。生成一张<strong>白底、4×4 网格、带描边</strong>的表情大图。
          </li>
          <li>
            <strong>导入切切贴</strong>
            <br />打开切切贴工作台，<strong>拖入或粘贴</strong>刚生成的大图。
          </li>
          <li>
            <strong>校正切片</strong>
            <br />默认 4×4 等分；如果 AI 生成的格子不均匀，<strong>拖动橙色参考线</strong>让每个角色完整落入单格。
          </li>
          <li>
            <strong>逐张精调</strong>
            <br />选中每一格：
            <ul style={{ marginTop: 4 }}>
              <li>勾「<strong>去除白色背景</strong>」清除多余白底</li>
              <li>勾「<strong>白色贴纸描边</strong>」（微信推荐 2~7px 白边防锯齿）</li>
              <li>用<strong>橡皮擦</strong>擦掉漏网的白点或瑕疵</li>
              <li>调<strong>缩放 / 位置 / 留白</strong>让角色居中且不切边</li>
            </ul>
          </li>
          <li>
            <strong>导出全部 ZIP</strong>
            <br />输出尺寸选「<strong>主图 240</strong>」（微信标准），点「导出全部 ZIP」→ 得到 16 张按序号命名的透明 PNG。
          </li>
          <li>
            <strong>产出其他物料</strong>
            <br />在切切贴里切换输出尺寸：
            <ul style={{ marginTop: 4 }}>
              <li>「<strong>图标 50</strong>」→ 挑最简洁的一张做聊天面板图标</li>
              <li>「<strong>横幅</strong>」（750×400）→ 做详情页横幅（加实色背景）</li>
              <li>封面图从主图里挑最醒目的一张即可</li>
            </ul>
          </li>
          <li>
            <strong>投稿微信表情开放平台</strong>
            <br />登录 <code>sticker.weixin.qq.com</code> → 投稿「表情专辑」→ 按规范上传各素材 → 填写名称/简介/含义词 → 提交审核。
          </li>
        </ol>
      </section>

      {/* 快速入口 */}
      <section className="guide-section" style={{ textAlign: "center" }}>
        <h2 style={{ justifyContent: "center" }}><span className="num">✦</span>开始制作</h2>
        <p style={{ marginBottom: 18 }}>准备好参考图了吗？直接进入工作台开始切片。</p>
        <Link href="/" className="primary-button" style={{ display: "inline-flex", textDecoration: "none", padding: "13px 28px", fontSize: 15 }}>
          打开切切贴工作台 →
        </Link>
      </section>

      <p className="guide-foot">
        示例图片由 AI 生成 · Prompt 可自由修改用于个人创作<br />
        切切贴 · 图片全程在浏览器本地处理，不会上传云端
      </p>
    </main>
  </>;
}
