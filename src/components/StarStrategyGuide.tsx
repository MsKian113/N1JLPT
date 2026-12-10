"use client";

import React, { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import RubyText from "./RubyText";

interface StarGuideData {
  title: string;
  steps: { num: string; jp: string; vi: string; desc: string }[];
  tip: string;
  example: {
    question: string;
    options: string[];
    answer: string;
    completed: string;
    essence: string;
    translation: string;
  };
}

const STAR_GUIDES: Record<"N3" | "N2" | "N1", StarGuideData> = {
  N3: {
    title: "Cách làm bài Điền Sao N3 — Thợ Dạy Tiếng Nhật (Đào Duy Lập)",
    steps: [
      {
        num: "一",
        jp: "読む",
        vi: "ĐỌC",
        desc: "Đọc cả câu trước, đừng vội xếp mảnh ghép. Xác định nghĩa tổng thể và chỗ còn thiếu: thiếu trợ từ, thiếu động từ, hay thiếu cả một mẫu ngữ pháp?",
      },
      {
        num: "二",
        jp: "探す",
        vi: "TÌM",
        desc: "Tìm \"dấu hiệu khóa\": những cặp luôn đi với nhau — しか〜ない, ても〜, Vる＋のに／ために, てある／ている, thể sai khiến (に＋Vさせる). Mảnh nào bị \"khóa\" thì vị trí gần như cố định.",
      },
      {
        num: "三",
        jp: "組む",
        vi: "GHÉP",
        desc: "Xếp từ dấu hiệu khóa lan ra: đặt mảnh chắc chắn trước, các mảnh còn lại tự vào chỗ của chúng.",
      },
      {
        num: "四",
        jp: "確かめる",
        vi: "KIỂM",
        desc: "Đáp án là mảnh nằm ở vị trí ★. Đọc lại cả câu hoàn chỉnh một lần — người thợ luôn kiểm tra thành phẩm trước khi giao.",
      },
    ],
    tip: "90% câu điền sao N3 được quyết định bởi một mẫu ngữ pháp duy nhất. Mỗi câu trong bộ luyện đều ghi rõ mẫu (型) và bản chất (本質) — nắm được bản chất thì mọi biến thể đều làm được.",
    example: {
      question: "このペンは書き ＿＿ ＿＿ ★ ＿＿ にいい。",
      options: ["1. ので", "2. 書くの", "3. 長い文章を", "4. やすい"],
      answer: "Đáp án: 3 (長い文章を)",
      completed: "このペンは書きやすいので長い文章を書くのにいい。",
      essence:
        "Ba mẫu \"khóa\" nhau: Vます＋やすい (dễ viết); ので (vì — nêu lý do); Vる＋のにいい (tốt cho việc V). Ghép: 書きやすい(4) ＋ ので(1) ＋ 長い文章を(3)★ ＋ 書くの(2) ＋ にいい.",
      translation: "Cây bút này dễ viết nên rất hợp để viết những bài văn dài.",
    },
  },
  N2: {
    title: "Cách làm bài Điền Sao N2 — Thợ Dạy Tiếng Nhật (Đào Duy Lập)",
    steps: [
      {
        num: "一",
        jp: "読む",
        vi: "ĐỌC",
        desc: "Đọc cả câu trước, xác định khung câu chính: chủ ngữ là gì, động từ chính ở đâu.",
      },
      {
        num: "二",
        jp: "探す",
        vi: "TÌM",
        desc: "Tìm \"dấu hiệu khóa\": các mẫu N2 luôn đi thành cặp cố định — 〜ないわけにはいかない, 〜をきっかけに, 〜に越したことはない, 〜て以来, 〜たびに.",
      },
      {
        num: "三",
        jp: "組む",
        vi: "GHÉP",
        desc: "Xếp từ dấu hiệu khóa lan ra. Chú ý các \"bẫy đảo ngữ\" — đề N2 hay đảo trật tự bổ nghĩa để đánh lừa.",
      },
      {
        num: "四",
        jp: "確かめる",
        vi: "KIỂM",
        desc: "Đáp án là mảnh nằm ở vị trí ★. Đọc lại cả câu hoàn chỉnh một lần để kiểm tra tự nhiên về ngữ pháp và nghĩa.",
      },
    ],
    tip: "90% câu điền sao N2 được quyết định bởi một mẫu ngữ pháp duy nhất hoặc trật tự bổ nghĩa danh từ (連体修飾). Nắm chắc dòng 型 và 本質 ở mỗi câu sau khi làm.",
    example: {
      question: "＿＿ ＿＿ ★ ＿＿ このシャツはとても着やすい。",
      options: ["1. シンプルな", "2. 生地で", "3. デザインした", "4. 柔らかい"],
      answer: "Đáp án: 3 (デザインした)",
      completed: "柔らかい生地でデザインしたシンプルなこのシャツはとても着やすい。",
      essence:
        "「柔らかい生地でデザインした」 bổ nghĩa cho 「シンプルなシャツ」. Tính từ và động từ thể thông thường (連体形) luôn đứng ngay trước danh từ mà nó bổ nghĩa.",
      translation: "Chiếc áo sơ mi đơn giản được thiết kế bằng chất liệu mềm này mặc rất thoải mái.",
    },
  },
  N1: {
    title: "Cách làm bài Điền Sao N1 — Thợ Dạy Tiếng Nhật (Đào Duy Lập)",
    steps: [
      {
        num: "一",
        jp: "読む",
        vi: "ĐỌC",
        desc: "Đọc cả câu trước, đừng vội xếp mảnh ghép. Ở N1, câu dài và nhiều mệnh đề — hãy xác định khung câu chính trước: chủ ngữ là gì, động từ chính ở đâu.",
      },
      {
        num: "二",
        jp: "探す",
        vi: "TÌM",
        desc: "Tìm \"dấu hiệu khóa\": các mẫu N1 luôn đi thành cặp cố định — 〜ざるを得ない, 〜を禁じ得ない, 〜にほかならない, 〜のみならず, 〜はおろか, 〜くらいなら〜ても. Mảnh nào bị \"khóa\" thì vị trí gần như cố định.",
      },
      {
        num: "三",
        jp: "組む",
        vi: "GHÉP",
        desc: "Xếp từ dấu hiệu khóa lan ra: đặt mảnh chắc chắn trước, các mảnh còn lại tự vào chỗ của chúng. Chú ý các \"bẫy đảo ngữ\" — N1 hay đảo trật tự để đánh lừa.",
      },
      {
        num: "四",
        jp: "確かめる",
        vi: "KIỂM",
        desc: "Đáp án là mảnh nằm ở vị trí ★. Đọc lại cả câu hoàn chỉnh một lần — người thợ luôn kiểm tra thành phẩm trước khi giao.",
      },
    ],
    tip: "90% câu điền sao N1 được quyết định bởi một mẫu ngữ pháp duy nhất. Nắm được mẫu (型) và bản chất (本質) thì mọi biến thể đảo ngữ đều giải được nhanh.",
    example: {
      question: "時間の ＿＿ ＿＿ ★ ＿＿ 充実したものにできる。",
      options: ["1. とても", "2. 使いよう", "3. 一日を", "4. によっては"],
      answer: "Đáp án: 3 (一日を)",
      completed: "時間の使いようによっては一日をとても充実したものにできる。",
      essence:
        "「使いようによっては」 là cụm cố định (tùy cách dùng mà…); 「とても」 đứng sát 「充実したものにできる」 để bổ nghĩa cho nó.",
      translation: "Tùy vào cách sử dụng thời gian mà có thể khiến mỗi ngày trở nên thật trọn vẹn.",
    },
  },
};

interface Props {
  level: "N3" | "N2" | "N1";
}

export default function StarStrategyGuide({ level }: Props) {
  const [open, setOpen] = useState(true);
  const guide = STAR_GUIDES[level];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#f0fdfa] to-white dark:from-[#0f2626] dark:to-[#111c20] border border-[#99f6e4] dark:border-teal-800/70 overflow-hidden shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-[#ccfbf1]/30 dark:hover:bg-teal-900/20 transition"
      >
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="w-4 h-4 text-[#0f766e] dark:text-[#27c4b5] shrink-0" />
          <span className="text-xs sm:text-sm font-extrabold text-[#004646] dark:text-[#27c4b5] truncate">
            {guide.title}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0f766e] dark:text-teal-300 shrink-0">
          {open ? "Thu gọn" : "Xem cách làm"}
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-1 space-y-3 border-t border-[#ccfbf1] dark:border-teal-900/60">
          {/* 4 Bước làm bài */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            {guide.steps.map((s) => (
              <div
                key={s.num}
                className="rounded-xl bg-white dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800 p-3 space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#004646] dark:text-[#27c4b5]">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#004646] text-[#27c4b5] text-[11px] font-jp">
                    {s.num}
                  </span>
                  <span className="font-jp">{s.jp}</span>
                  <span>— {s.vi}</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Mẹo của thợ */}
          <div className="rounded-xl bg-[#fffbeb] dark:bg-amber-950/30 border border-[#fde68a] dark:border-amber-800/50 px-3.5 py-2.5 text-xs text-[#78350f] dark:text-amber-200 leading-relaxed flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <strong>Mẹo của thợ (職人のコツ):</strong> {guide.tip}
            </div>
          </div>

          {/* Ví dụ mẫu */}
          <div className="rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800 p-3 space-y-1.5 text-xs">
            <div className="font-extrabold text-[#004646] dark:text-[#27c4b5]">
              📌 Ví dụ mẫu ({level}) — {guide.example.answer}
            </div>
            <div className="font-jp font-semibold text-slate-800 dark:text-slate-100">
              {guide.example.question}
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] text-slate-600 dark:text-slate-400 font-jp">
              {guide.example.options.map((opt) => (
                <span
                  key={opt}
                  className="px-2 py-0.5 rounded bg-white dark:bg-[#111c20] border border-[#e2e8f0] dark:border-slate-700"
                >
                  {opt}
                </span>
              ))}
            </div>
            <div className="pt-1 border-t border-dashed border-[#d9e3e4] dark:border-slate-800 space-y-1">
              <div>
                <span className="font-bold text-[#0f766e] dark:text-teal-300">Hoàn chỉnh: </span>
                <RubyText
                  text={guide.example.completed}
                  className="font-jp font-semibold text-slate-900 dark:text-white inline"
                />
              </div>
              <div className="text-slate-600 dark:text-slate-400">
                <strong>Bản chất:</strong> {guide.example.essence}
              </div>
              <div className="text-slate-600 dark:text-slate-400 italic">
                → {guide.example.translation}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
