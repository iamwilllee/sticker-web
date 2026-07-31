import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "切切贴 · 本地表情包工作台",
  description: "在浏览器本地完成表情包切片、抠白底、校正、描边与导出。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
