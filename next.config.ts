import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 纯客户端应用，导出为静态文件，部署到 Cloudflare Pages
  output: "export",
  images: {
    // 静态导出不支持服务端图片优化
    unoptimized: true,
  },
};

export default nextConfig;
