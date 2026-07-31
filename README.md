# 切切贴

完全在浏览器本地运行的表情包切片与处理工具。图片不会上传服务器。

## 功能

- 任意行列网格切片与拖动参考线
- 逐张移动、缩放、留白调整
- 边缘连通白底移除、贴纸描边
- 逐张橡皮擦、撤销与清空
- 微信常用尺寸预设
- PNG 单张下载和 ZIP 批量导出
- IndexedDB 自动保存、启动恢复与项目记录

## 运行

```bash
corepack pnpm install
corepack pnpm dev
```

打开 `http://localhost:3000`。

## 本地预览静态产物

`next build` 会导出静态文件到 `out/` 目录，可用任意静态服务器预览：

```bash
corepack pnpm build
npx serve out
```

## 部署到 Cloudflare Pages

项目已配置 GitHub Actions（`.github/workflows/deploy.yml`）：推送到 `main` 分支或手动触发后，
会自动执行 `pnpm build`（静态导出）并通过 Wrangler 部署到 Cloudflare Pages。

### 需要的仓库密钥（Repository Secrets）

在 GitHub 仓库 `Settings → Secrets and variables → Actions` 中添加：

| Secret | 说明 |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | 具备 `Cloudflare Pages: Edit` 权限的 API Token（在 Cloudflare 控制台 Dashboard → My Profile → API Tokens 创建） |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare 账户 ID（右侧边栏 Overview 页面获取） |

> 部署目标项目名为 `sticker-web`，首次推送会自动创建。如需改名，修改工作流里的 `--project-name` 与 `wrangler.toml` 的 `name`。

部署完成后访问 `https://sticker-web.pages.dev`（或绑定的自定义域名）。
