import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JLPT Master — Mỗi ngày 20 từ · Chạm đỉnh JLPT",
  description:
    "Hệ thống học và luyện thi JLPT N3 · N2 · N1: Flashcard SRS, Điền Sao, Đọc hiểu, Từ vựng & Khu vườn cây học tập.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#004646" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="JLPT Master" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Shippori+Mincho+B1:wght@500;600;700&family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-[#f8fbfa] text-[#0f172a] dark:bg-[#0b1215] dark:text-[#eef5f4]">
        {children}
      </body>
    </html>
  );
}
