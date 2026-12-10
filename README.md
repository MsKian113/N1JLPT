# N1 JLPT Master — Vercel + Neon PostgreSQL + Python AI Pipeline

Hệ thống học, luyện tập và thu thập dữ liệu ngữ pháp & từ vựng JLPT N1, xây dựng trên **Next.js (React) + Neon PostgreSQL (Vercel Marketplace)** kết hợp **Python Data Pipeline (Playwright + AI API)**.

## Cấu trúc thư mục

```text
N1JLPT/
├── src/
│   ├── app/                  # Next.js App Router (UI + API routes)
│   │   ├── api/data/         # Nạp dữ liệu từ Neon Postgres (tự fallback data/*.json)
│   │   ├── api/progress/     # Đồng bộ tiến độ học, câu sai, thống kê ngày
│   │   ├── api/admin/        # Thêm & duyệt câu hỏi (chống trùng SHA-256)
│   │   └── api/health/       # Kiểm tra kết nối Neon DB
│   ├── components/           # Giao diện React (N1MasterApp)
│   └── lib/                  # Kết nối Neon DB, schema.sql, types, fallback loader
├── data/                     # Dữ liệu N1 sạch sẵn có (130 ngữ pháp, 130 quiz, 5 bài đọc, 578 từ vựng)
├── pipeline/                 # Python Pipeline: kiểm tra robots.txt, Playwright crawler, dedup, AI giải thích, import DB
├── docs/source_pdfs/         # Tài liệu PDF nguồn
└── legacy/                   # Lưu trữ bản quiz-app/index.html và scripts cũ để đối chiếu
```

## Triển khai trên Vercel (giống QUANLYTAICHINH)

1. Import repo `MsKian113/N1JLPT` vào **Vercel** và bấm **Deploy** (app chạy ngay lập tức bằng dữ liệu trong `data/*.json`).
2. Trong Dashboard của project trên Vercel → tab **Storage** → cài **Neon Postgres** (Vercel Marketplace). Vercel sẽ tự thêm biến `DATABASE_URL`.
3. Nạp toàn bộ dữ liệu sẵn có lên Neon PostgreSQL (chạy 1 lần):
   ```bash
   pip install -r pipeline/requirements.txt
   export DATABASE_URL="postgresql://..."
   python3 pipeline/import_existing.py
   ```
4. Sau khi nạp xong, web trên Vercel sẽ tự động chuyển sang đọc/ghi trực tiếp từ **Neon PostgreSQL**.

## Chạy thử trên máy cá nhân

```bash
npm install
npm run dev
```
