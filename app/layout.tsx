import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "表情切切工坊 · 神评论表情包",
  description: "收藏神评论，制作纯文字和人物配字表情包；支持角色切图与本地导出。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
