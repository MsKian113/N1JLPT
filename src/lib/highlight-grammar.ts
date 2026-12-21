/**
 * Tìm vị trí [start, end] của mẫu ngữ pháp bên trong câu ví dụ tiếng Nhật
 * để tô đậm / làm nổi bật khi học Flashcard.
 */

const JP_RE = /[\u3040-\u30ff\u4e00-\u9fff]/;

function addVariants(set: Set<string>, s: string) {
  if (!s || !JP_RE.test(s)) return;
  set.add(s);

  // Hoán đổi くらい <-> ぐらい, すぎ <-> 過ぎ, がない <-> が無い
  if (s.includes("くらい")) set.add(s.replace(/くらい/g, "ぐらい"));
  if (s.includes("ぐらい")) set.add(s.replace(/ぐらい/g, "くらい"));
  if (s.includes("すぎ")) set.add(s.replace(/すぎ/g, "過ぎ"));
  if (s.includes("過ぎ")) set.add(s.replace(/過ぎ/g, "すぎ"));
  if (s.includes("がない")) set.add(s.replace(/がない/g, "が無い"));
  if (s.includes("おかげで")) set.add("おかげさまで");

  // Bỏ trợ từ / tiền tố chia thể đứng đầu nếu phần còn lại >= 2 ký tự
  for (const pre of ["ては", "て", "た", "ない", "ば", "を", "に", "の", "は"]) {
    if (s.startsWith(pre) && s.length - pre.length >= 2) {
      set.add(s.slice(pre.length));
    }
  }

  // Biến thể chia động từ / tính từ ở cuối mẫu
  if (s.endsWith("って") && s.length >= 3) {
    set.add(s.slice(0, -2) + "ち");
    set.add(s.slice(0, -2) + "っ");
  }
  if (s.endsWith("する") && s.length >= 3) {
    set.add(s.slice(0, -2) + "し");
  }
  if (s.endsWith("なる") && s.length >= 3) {
    set.add(s.slice(0, -1) + "り");
    set.add(s.slice(0, -1) + "っ");
  }
  if (s.endsWith("る") && s.length >= 3) {
    set.add(s.slice(0, -1));
  }
  if (s.endsWith("ない") && s.length >= 3) {
    const stem = s.slice(0, -2);
    set.add(stem + "ません");
    set.add(stem + "なく");
    set.add(stem + "なかっ");
    set.add(stem + "ず");
    if (stem.length >= 2) set.add(stem);
  }
  if (s.endsWith("い") && s.length >= 3) {
    set.add(s.slice(0, -1) + "く");
    set.add(s.slice(0, -1) + "かっ");
  }
  if (s.endsWith("です") && s.length >= 4) {
    set.add(s.slice(0, -2));
  }
  if ((s.endsWith("だ") || s.endsWith("に")) && s.length >= 3) {
    set.add(s.slice(0, -1));
  }
}

export function splitPatternLines(pattern: string): string[] {
  if (!pattern) return [];
  const rawLines = pattern
    .split(/\n+/)
    .flatMap((line) => line.split(/\s*／\s*/))
    .map((s) => s.trim())
    .filter(Boolean);
  return rawLines.length > 0 ? rawLines : [pattern];
}

export function extractGrammarCandidates(pattern: string): string[] {
  const alts: string[] = [];
  for (const rawPart of pattern.split(/[／/\n]/)) {
    const part = rawPart.trim();
    if (!part) continue;

    // Lấy biến thể nằm trong ngoặc nếu là tiếng Nhật
    const parenMatches = part.matchAll(/[（(]([^）)]*)[）)]/g);
    for (const m of parenMatches) {
      const inner = m[1].trim();
      if (inner.includes("～") || inner.includes("〜") || JP_RE.test(inner)) {
        alts.push(inner);
      }
    }
    const withInner = part.replace(/[（()）]/g, "").trim();
    const withoutParen = part.replace(/[（(][^）)]*[）)]/g, "").trim();
    if (withInner) alts.push(withInner);
    if (withoutParen) alts.push(withoutParen);
  }

  const candSet = new Set<string>();
  for (const alt of alts) {
    const segs = alt
      .split(/[～〜…・、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const seg of segs) {
      addVariants(candSet, seg);
    }
  }

  return Array.from(candSet)
    .filter((x) => x.length >= 2 || /[\u4e00-\u9fff]/.test(x) || x === "げ" || x === "ず")
    .sort((a, b) => b.length - a.length);
}

/**
 * Trả về danh sách đoạn [start, end] cần tô đậm trong câu `text`.
 */
export function findGrammarHighlightRanges(
  text: string,
  pattern?: string
): Array<[number, number]> {
  if (!text || !pattern) return [];
  const candidates = extractGrammarCandidates(pattern);
  for (const cand of candidates) {
    const idx = text.indexOf(cand);
    if (idx !== -1) {
      return [[idx, idx + cand.length]];
    }
  }
  return [];
}
