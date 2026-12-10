import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "N1 JLPT Master — Điền Sao · Ngữ Pháp · Đọc Hiểu · Từ Vựng",
  description:
    "Hệ thống học và luyện thi JLPT N1: 320 câu Điền Sao, 130 mẫu Ngữ pháp chuẩn editorial, 130 câu Luyện Ngữ pháp, 5 bài Đọc hiểu và 590 câu Từ vựng.",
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
