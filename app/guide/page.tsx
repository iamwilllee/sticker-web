import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "使用说明 & 上架微信表情 · 切切贴",
  description: "切切贴本地表情包工作台的使用方法，以及如何把导出的表情上架到微信表情开放平台。",
};

export default function GuidePage() {
  return <>
    <nav className="guide-nav">
      <Link href="/" className="brand-link">切切贴</Link>
      <Link href="/editor" className="back">← 返回工作台</Link>
    </nav>

    <main className="guide-page">
      <header className="guide-hero">
        <span className="eyebrow">GUIDE</span>
        <h1>使用说明 &amp; 上架微信表情</h1>
        <p>从一张表情大图到微信表情商店，这一步步走通。切图与导出在你的浏览器里完成，登录保存的角色与作品可同步云端。</p>
        <div style={{ marginTop: 14 }}>
          <Link href="/example" className="primary-button" style={{ display: "inline-flex", textDecoration: "none", padding: "10px 20px", fontSize: 13 }}>
            📸 查看完整示例（AI 生图 + 切片 + 上架）
          </Link>
        </div>
      </header>

      <section className="guide-section">
        <h2><span className="num">1</span>工作台怎么用</h2>

        <h3>① 导入表情大图</h3>
        <ul>
          <li>把拼好的表情大图<strong>拖进虚线框</strong>，或点击「选择图片」。</li>
          <li>也可以直接 <code>⌘V</code> / <code>Ctrl+V</code> 粘贴剪贴板里的图片。</li>
          <li>支持 PNG、JPG、WebP。原图会自动保存在本浏览器，下次打开可继续。</li>
        </ul>

        <h3>② 校正切片网格</h3>
        <ul>
          <li>默认按 <strong>4 × 4</strong> 等分网格切片，可在工具栏改列数 / 行数（1、2、3、4、5、6、8）。</li>
          <li>拖动图中的<strong>橙色参考线</strong>，让每个角色完整落入单格；点「恢复等分」可重来。</li>
        </ul>

        <h3>③ 逐张精调</h3>
        <ul>
          <li>点左侧缩略图选中某一格，在右侧面板调整：<strong>移动 / 缩放 / 留白</strong>。</li>
          <li><strong>去除白色背景</strong>：勾选后清除与边缘连通的白底，用「容差」控制范围，配合<strong>橡皮擦</strong>涂抹漏网的白点。</li>
          <li><strong>白色贴纸描边</strong>：给角色加一圈白边，上架微信后可避免边缘锯齿（强烈建议）。</li>
          <li>调好一张后点「外观应用到全部」，一键统一整包风格。</li>
        </ul>

        <h3>④ 设置输出尺寸</h3>
        <p>右侧「输出尺寸」里有三个微信常用预设，也可自定义宽高（单位 px）：</p>
        <div className="badge-row">
          <span>主图 240（表情主图）</span>
          <span>图标 50（聊天面板图标）</span>
          <span>横幅 750 × 400（详情页横幅）</span>
        </div>

        <h3>⑤ 导出</h3>
        <ul>
          <li>「下载当前 PNG」：只导出当前选中的一张。</li>
          <li>「导出全部 ZIP」：整包导出为透明 PNG，自动命名为 <code>01_sticker.png</code>、<code>02_sticker.png</code>…，压缩包名为 <code>项目名_wechat_数量.zip</code>。</li>
        </ul>

        <h3>⑥ 自动保存</h3>
        <p>编辑进度实时存在浏览器里（约 1 秒延迟），点顶部「操作记录」可查看、恢复或删除历史项目。</p>
      </section>

      <section className="guide-section">
        <h2><span className="num">2</span>上架微信表情</h2>
        <p>切切贴导出的就是微信表情开放平台要的格式。先在平台投稿，再把 ZIP 里的图片对应上传即可。</p>

        <h3>投稿平台</h3>
        <p>
          登录 <strong>微信表情开放平台</strong>（<code>sticker.weixin.qq.com</code>），用微信扫码进入。
          投稿分两种：<strong>表情专辑</strong>（一套 8~24 张，推荐）和 <strong>表情单品</strong>（只传 1 张）。
        </p>

        <h3>素材规范（表情专辑）</h3>
        <table className="spec-table">
          <thead>
            <tr><th>素材</th><th>数量</th><th>格式</th><th>尺寸</th><th>大小</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>表情主图</strong><br />（聊天里发的图）</td><td className="req">8~24 张</td><td>PNG（静态）</td><td><code>240 × 240</code></td><td>≤ 500KB</td></tr>
            <tr><td><strong>表情封面图</strong><br />（表情商店展示）</td><td>1 张</td><td>PNG</td><td><code>240 × 240</code></td><td>≤ 500KB</td></tr>
            <tr><td><strong>详情页横幅</strong><br />（进详情页顶部）</td><td>1 张</td><td>PNG / JPG</td><td><code>750 × 400</code></td><td>≤ 500KB</td></tr>
            <tr><td><strong>聊天面板图标</strong></td><td>1 张</td><td>PNG</td><td><code>50 × 50</code></td><td>≤ 100KB</td></tr>
          </tbody>
        </table>
        <p style={{ color: "var(--muted)", fontSize: 13 }}>缩略图（120 × 120）平台会按主图自动生成，无需手动上传。</p>

        <h3>用切切贴产出对应素材</h3>
        <ul>
          <li><strong>每张表情主图</strong> → 输出尺寸选「主图 240」，记得勾「白色贴纸描边」。</li>
          <li><strong>详情页横幅</strong> → 输出尺寸选「横幅」（750 × 400）。注意加<strong>实色背景、不要透明底</strong>，也别加文字。</li>
          <li><strong>聊天面板图标</strong> → 输出尺寸选「图标 50」，挑一张最简洁、辨识度高的图。</li>
          <li><strong>表情封面图</strong> → 从主图里挑一张最醒目的，透明底、不要白边。</li>
        </ul>

        <h3>上传流程</h3>
        <ol className="guide-steps">
          <li>在切切贴里「导出全部 ZIP」，解压得到 <code>01_sticker.png …</code> 等按序号排列的图。</li>
          <li>平台点「投稿」→ 选<strong>表情专辑</strong> → 上传<strong>表情主图</strong>（可一次多选，顺序即序号）。</li>
          <li>平台自动生成 120 × 120 缩略图，无需处理。</li>
          <li>上传<strong>表情封面图</strong>（挑最醒目的一张，透明底、无白边）。</li>
          <li>上传<strong>详情页横幅</strong>（750 × 400，实色背景、不加文字）。</li>
          <li>上传<strong>聊天面板图标</strong>（50 × 50）。</li>
          <li>填写名称、简介、含义词，勾选合适标签。</li>
          <li>提交审核，通常 <strong>1~3 个工作日</strong>出结果；通过后即可在微信表情商店搜到你的表情包。</li>
        </ol>

        <div className="guide-tip">
          <strong>小贴士：</strong>
          <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
            <li>主图角色加 2px 白描边（切切贴的「白色贴纸描边」）能有效防锯齿。</li>
            <li>同一套表情风格要统一，角色不要与图片边缘相切。</li>
            <li>单张超过 500KB 就调低缩放 / 留白，或提高去白底容差减少冗余像素。</li>
            <li>横幅、封面不要透明底、不要白/近白背景、不要加文字。</li>
            <li>想开<strong>赞赏</strong>需额外做赞赏引导图 / 致谢图，并向平台邮件申请开通。</li>
          </ul>
        </div>
      </section>

      <p className="guide-foot">切切贴 · 切图与导出在浏览器本地完成。<br />导出即符合微信表情尺寸规范，祝你一次过审。</p>
    </main>
  </>;
}
