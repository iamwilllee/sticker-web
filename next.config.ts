import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 纯客户端应用，导出为静态文件，部署到 Cloudflare Pages
  output: "export",
  // 生成 /guide/index.html 形式，Cloudflare Pages 静态托管下访问更稳
  trailingSlash: true,
  images: {
    // 静态导出不支持服务端图片优化
    unoptimized: true,
  },
};

export default nextConfig;
