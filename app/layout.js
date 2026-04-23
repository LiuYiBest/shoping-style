import "./globals.css";

export const metadata = {
  title: "毛玻璃壁纸生成器",
  description: "基于 React + Next.js 的毛玻璃壁纸编辑与导出工具。"
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

