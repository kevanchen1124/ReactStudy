import type { Metadata } from "next";
import "./globals.css";

// 這份 metadata 會由 Next.js 自動輸出到 <head>，可用於 SEO 與頁面資訊。
export const metadata: Metadata = {
  title: "Next.js SSR Study Template",
  description: "Learn React SSR concepts with Next.js App Router and TypeScript."
};

// RootLayout 的 children 代表目前路由對應的頁面內容。
type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  // app 目錄下所有路由都會先被這個 RootLayout 包住。
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
