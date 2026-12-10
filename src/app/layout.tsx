import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "N1 JLPT Master — Ngữ Pháp · Luyện Tập · Đọc Hiểu · Từ Vựng",
  description:
    "Hệ thống học và luyện thi JLPT N1 trên Vercel + Neon PostgreSQL: 130 mẫu ngữ pháp, luyện tập giải thích chi tiết tiếng Việt, đọc hiểu, từ vựng và ôn tập câu sai.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}
