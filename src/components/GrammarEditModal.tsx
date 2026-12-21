"use client";

import React, { useState } from "react";
import { Plus, RotateCcw, Save, Trash2, X } from "lucide-react";
import type { GrammarExample, GrammarPoint } from "@/lib/types";

interface Props {
  grammar: GrammarPoint;
  hasOverride?: boolean;
  onSave: (updated: GrammarPoint) => Promise<void>;
  onReset?: (grammarId: number) => Promise<void>;
  onClose: () => void;
}

export default function GrammarEditModal({
  grammar,
  hasOverride = false,
  onSave,
  onReset,
  onClose,
}: Props) {
  const [pattern, setPattern] = useState(grammar.pattern || "");
  const [meaning, setMeaning] = useState(grammar.meaning || "");
  const [structure, setStructure] = useState(grammar.structure || "");
  const [explanation, setExplanation] = useState(grammar.explanation || "");
  const [comparison, setComparison] = useState(grammar.comparison || "");
  const [notes, setNotes] = useState(grammar.notes || "");
  const [examples, setExamples] = useState<GrammarExample[]>(
    grammar.examples && grammar.examples.length > 0
      ? grammar.examples.map((ex) => ({ jp: ex.jp || "", vi: ex.vi || "" }))
      : [{ jp: "", vi: "" }]
  );
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pattern.trim() || !meaning.trim()) {
      setErr("Mẫu ngữ pháp và nghĩa tiếng Việt không được để trống.");
      return;
    }
    setSaving(true);
    setErr("");
    try {
      const cleanExamples = examples
        .map((ex) => ({ jp: ex.jp.trim(), vi: ex.vi.trim() }))
        .filter((ex) => ex.jp.length > 0);

      await onSave({
        ...grammar,
        pattern: pattern.trim(),
        meaning: meaning.trim(),
        structure: structure.trim(),
        explanation: explanation.trim(),
        comparison: comparison.trim(),
        notes: notes.trim(),
        examples: cleanExamples,
      });
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!onReset) return;
    setSaving(true);
    try {
      await onReset(grammar.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-700 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#004646] text-white flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold">
              ✏️ Chỉnh sửa dữ liệu ({grammar.level || "N1"} #{String(grammar.id % 1000 || grammar.id).padStart(3, "0")})
            </h3>
            <p className="text-[11px] text-white/75">
              Lưu trực tiếp lên Neon DB — tự đồng bộ điện thoại &amp; máy tính
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 text-xs sm:text-sm">
          {err && (
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
              {err}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#004646] dark:text-[#27c4b5]">
                Mẫu ngữ pháp (tự xuống dòng theo ／ hoặc Enter)
              </span>
              <textarea
                rows={2}
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-700 font-jp font-bold leading-snug"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#004646] dark:text-[#27c4b5]">
                Nghĩa tiếng Việt
              </span>
              <textarea
                rows={2}
                value={meaning}
                onChange={(e) => setMeaning(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-700 font-semibold leading-snug"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#004646] dark:text-[#27c4b5]">
              Công thức kết hợp
            </span>
            <textarea
              rows={2}
              value={structure}
              onChange={(e) => setStructure(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-700 font-jp-sans text-xs"
            />
          </label>

          {/* Examples */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#004646] dark:text-[#27c4b5]">
                Câu ví dụ (câu đầu tiên hiện ở mặt trước Flashcard)
              </span>
              <button
                type="button"
                onClick={() => setExamples((prev) => [...prev, { jp: "", vi: "" }])}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#f0fdfa] dark:bg-teal-500/15 text-[#0f766e] dark:text-teal-300 border border-[#ccfbf1] dark:border-teal-500/30 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm ví dụ
              </button>
            </div>

            {examples.map((ex, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#64748b]">Ví dụ #{idx + 1}</span>
                  {examples.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setExamples((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-500 hover:text-rose-600 p-1 cursor-pointer"
                      title="Xóa ví dụ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input
                  value={ex.jp}
                  onChange={(e) =>
                    setExamples((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, jp: e.target.value } : item))
                    )
                  }
                  placeholder="Câu tiếng Nhật..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-700 font-jp text-xs sm:text-sm"
                />
                <input
                  value={ex.vi}
                  onChange={(e) =>
                    setExamples((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, vi: e.target.value } : item))
                    )
                  }
                  placeholder="Dịch nghĩa tiếng Việt..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-700 text-xs"
                />
              </div>
            ))}
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#004646] dark:text-[#27c4b5]">
              Giải thích cách dùng
            </span>
            <textarea
              rows={3}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-700 text-xs"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#004646] dark:text-[#27c4b5]">
              Đối chiếu / Sắc thái
            </span>
            <textarea
              rows={2}
              value={comparison}
              onChange={(e) => setComparison(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-700 text-xs"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[#004646] dark:text-[#27c4b5]">
              Lưu ý khi sử dụng
            </span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-700 text-xs"
            />
          </label>

          {/* Footer actions */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#e2e8f0] dark:border-slate-800">
            <div>
              {hasOverride && onReset && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Khôi phục bản gốc
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#d9e3e4] dark:border-slate-700 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#004646] hover:bg-[#003838] text-white disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? "Đang lưu..." : "Lưu vào DB"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
