export interface SignalKeyword {
  word: string;
  clue: string;
}

export interface GrammarStepHintData {
  hasBlank: boolean;
  beforeSnippet: string;
  afterSnippet: string;
  connectionClue: string;
  afterClue: string;
  keywords: SignalKeyword[];
  eliminationTip: string;
}

const SIGNAL_KEYWORDS: Array<{ pattern: RegExp; word: string; clue: string }> = [
  { pattern: /かえって/, word: "かえって", clue: "Kết quả ngược lại với mong đợi (phản tác dụng)" },
  { pattern: /せっかく/, word: "せっかく", clue: "Cất công làm ~ (hay đi với nuối tiếc のに hoặc khuyên trân trọng から)" },
  { pattern: /いくら|どんなに/, word: "いくら／どんなに", clue: "Dù đến đâu đi nữa → thường hô ứng với ～ても／～でも" },
  { pattern: /たとえ/, word: "たとえ", clue: "Cho dù giả sử → hô ứng với ～ても／～としても" },
  { pattern: /もし|万一/, word: "もし／万一", clue: "Giả định (nếu / nhỡ đâu) → hô ứng với ～たら／～ば／～なら" },
  { pattern: /必ずしも/, word: "必ずしも", clue: "Không hẳn lúc nào cũng → hô ứng phủ định một phần (～とは限らない／～わけではない)" },
  { pattern: /決して|けっして/, word: "決して", clue: "Tuyệt đối không → hô ứng với thể phủ định ～ない" },
  { pattern: /めったに/, word: "めったに", clue: "Hiếm khi → hô ứng với thể phủ định ～ない" },
  { pattern: /少しも|ちっとも|全く|まったく|さっぱり/, word: "全く／少しも", clue: "Hoàn toàn không chút nào → hô ứng với phủ định ～ない" },
  { pattern: /ろくに/, word: "ろくに", clue: "Chẳng ra hồn / không tử tế → hô ứng phủ định ～ない" },
  { pattern: /二度と/, word: "二度と", clue: "Không bao giờ lặp lại lần 2 → hô ứng phủ định ～ない" },
  { pattern: /まさか/, word: "まさか", clue: "Chẳng lẽ / không ngờ → hay đi với ～とは／～ないだろう／～はずがない" },
  { pattern: /まるで|あたかも/, word: "まるで／あたかも", clue: "Cứ như thể là → hô ứng ví von ～ようだ／～みたいだ／～かのようだ" },
  { pattern: /ますます|次第に|だんだん|どんどん/, word: "ますます／次第に", clue: "Biến đổi tăng dần theo thời gian → hay đi với ～につれて／～一方だ／～ばかりだ" },
  { pattern: /わざわざ/, word: "わざわざ", clue: "Cất công, cố tình làm một việc vốn không cần thiết" },
  { pattern: /どうせ/, word: "どうせ", clue: "Đằng nào thì cũng ~ (sắc thái buông xuôi / kết quả không đổi)" },
  { pattern: /むしろ|いっそのこと/, word: "むしろ／いっそ", clue: "Thà rằng / chi bằng → hay đi với ～くらいなら／～ほうが" },
  { pattern: /せめて/, word: "せめて", clue: "Ít nhất thì cũng ~ (mong muốn mức tối thiểu)" },
  { pattern: /ただ|単に/, word: "ただ／単に", clue: "Chỉ đơn thuần là → hay đi với ～だけでなく／～にすぎない" },
  { pattern: /もちろん|当然/, word: "もちろん／当然", clue: "Đương nhiên → hay ghép bổ sung (không chỉ… mà còn…)" },
  { pattern: /ようやく|やっと|ついに/, word: "ようやく／ついに", clue: "Cuối cùng cũng đạt kết quả sau quá trình dài" },
  { pattern: /やはり|やっぱり|案の定/, word: "やはり／案の定", clue: "Quả nhiên, đúng như suy đoán ban đầu" },
  { pattern: /それほど|そんなに|たいして/, word: "それほど／たいして", clue: "Không đến mức ~ lắm → thường đi với phủ định ～ない" },
  { pattern: /おそらく|たぶん|きっと/, word: "おそらく／きっと", clue: "Suy đoán / khẳng định → thường đi với ～だろう／～に違いない／～はずだ" },
  { pattern: /つまり|要するに/, word: "つまり／要するに", clue: "Tóm lại là / nói cách khác → hay đi với ～わけだ／～ということだ" },
  { pattern: /それなのに|それにもかかわらず|ところが/, word: "それなのに／ところが", clue: "Ấy thế mà / trái ngược với vế trước" },
  { pattern: /にもかかわらず/, word: "にもかかわらず", clue: "Mặc dù ~ (nhượng bộ mạnh, kết quả trái ngược)" },
  { pattern: /どうしても/, word: "どうしても", clue: "Dù thế nào cũng / bằng mọi giá (hoặc không thể nào nếu đi với phủ định)" },
  { pattern: /なかなか/, word: "なかなか", clue: "Mãi mà không (khi đi với phủ định) / khá là (khi đi với khẳng định)" },
  { pattern: /すでに/, word: "すでに", clue: "Đã xong rồi / đã bước vào trạng thái đó rồi" },
  { pattern: /少なくとも|せいぜい/, word: "少なくとも／せいぜい", clue: "Giới hạn mức tối thiểu (ít nhất) / tối đa (cùng lắm)" },
];

const BLANK_RE = /[（(]\s*[　\s]*[）)]|＿＿+|＿{2,}/;
const KANJI_RE = /[\u4e00-\u9fff々]/;
const KATA_RE = /[\u30a0-\u30ffー]/;

function detectConnectionClue(before: string, after: string): string {
  const b = before.trim();
  const a = after.trim();
  const parts: string[] = [];

  if (b) {
    if (/(?:ない|なかった|ず|ずに)$/.test(b)) {
      parts.push("Trước (　) là thể phủ định 「～ない／ず」 → loại các mẫu chỉ đi với danh từ hoặc Vた.");
    } else if (/(?:ている|ていた|てある|ておく|てしまう|てきた|ていった)$/.test(b)) {
      parts.push("Trước (　) là động từ thể 「～ている／～た」 → chú ý thời điểm / trạng thái đang diễn ra hoặc kết thúc.");
    } else if (/[てで]$/.test(b)) {
      parts.push("Trước (　) là thể て 「～て／～で」 → kiểm tra mẫu đi với Vて (～てからでないと, ～てばかり, ～て以来…).");
    } else if (/[ただ]$/.test(b)) {
      parts.push("Trước (　) là thể quá khứ 「～た／～だ」 → loại các mẫu chỉ đi với Vる; xét ～たとたん / ～たばかり / ～たら / ～たあげく.");
    } else if (/の$/.test(b)) {
      parts.push("Trước (　) kết thúc bằng 「の」 → ưu tiên mẫu đi với Nの (～のうえで, ～のうちに, ～のとおり, ～のために, ～のもとで…).");
    } else if (/な$/.test(b)) {
      parts.push("Trước (　) kết thúc bằng 「な」 → dạng bổ nghĩa tính từ な (～なのに, ～なので, ～なだけに…).");
    } else if (/[るうくぐすつぬぶむ]$/.test(b)) {
      parts.push("Trước (　) là động từ thể từ điển (Vる) → loại mẫu bắt buộc Vた / Danh từ.");
    } else if (/い$/.test(b)) {
      parts.push("Trước (　) kết thúc bằng 「い」 (tính từ い hoặc Vない) → kiểm tra mẫu đi với thể thông thường.");
    } else if (KANJI_RE.test(b[b.length - 1]) || KATA_RE.test(b[b.length - 1])) {
      parts.push("Trước (　) là Danh từ trực tiếp (không có の) → ưu tiên mẫu gắn thẳng sau N (～に対して, ～によって, ～について, ～といった, ～に限る…).");
    }
  }

  if (a) {
    const first = a[0];
    if (KANJI_RE.test(first) || KATA_RE.test(first)) {
      parts.push("Ngay sau (　) là Danh từ → ưu tiên đáp án có dạng bổ nghĩa danh từ (～の / ～な / ～といった / ～に対する / ～による).");
    } else if (first === "、" || first === "，") {
      parts.push("Ngay sau (　) có dấu phẩy 「、」 → đây là khớp nối giữa 2 mệnh đề.");
    } else if (/^[はがをにでともへ]/.test(a)) {
      parts.push(`Ngay sau (　) có trợ từ 「${first}」 → thử ghép đáp án + 「${first}」 xem có trùng/lệch trợ từ không.`);
    }
  }

  return parts.length > 0
    ? parts.join(" ")
    : "Kiểm tra dạng từ đứng ngay trước và ngay sau chỗ trống (　) để loại đáp án sai tiếp nối.";
}

function detectAfterClue(after: string): string {
  const a = after.trim().replace(/[」』）)]+$/g, "");
  if (!a) {
    return "Chỗ trống nằm ở cuối câu → xét trực tiếp sắc thái khẳng định / phủ định / cảm xúc của cả câu.";
  }

  if (/(?:ない|ません|なかった|ませんでした|できない|わけがない|はずがない|とは限らない|わけではない)[。！？!?]?$/.test(a)) {
    return "Đuôi vế sau là PHỦ ĐỊNH → kiểm tra mẫu hô ứng phủ định hoặc nguyên nhân dẫn tới việc không thể làm được.";
  }
  if (/(?:てください|ましょう|なさい|ほうがいい|べきだ|よう|たい|つもりだ|ほしい|ませんか)[。！？!?]?$/.test(a)) {
    return "Đuôi vế sau là LỜI KHUYÊN / Ý CHÍ / YÊU CẦU → loại các mẫu chỉ kết quả khách quan hoặc tự nhiên xảy ra.";
  }
  if (/(?:だろう|でしょう|かもしれない|に違いない|はずだ|ようだ|らしい|そうだ|と思う|と思います)[。！？!?]?$/.test(a)) {
    return "Đuôi vế sau là SUY ĐOÁN / PHÁN ĐOÁN → xem vế trước là căn cứ cho suy đoán hay giả định.";
  }
  if (/(?:しまった|しまいました|なった|なりました|た|ました|だった|でした)[。！？!?]?$/.test(a)) {
    return "Đuôi vế sau là KẾT QUẢ ĐÃ XẢY RA (quá khứ) → hỏi: kết quả này xảy ra ngay sau hành động vế trước, do nguyên nhân, hay trái mong đợi?";
  }
  if (/[？?]$|か[。]?$/.test(a)) {
    return "Đuôi câu là NGHI VẤN / XÁC NHẬN → chú ý sắc thái hỏi ý kiến hoặc ngạc nhiên.";
  }
  return "Đọc nhanh vế sau chỗ trống để xác định quan hệ với vế trước: Nguyên nhân / Điều kiện / Trái ngược / Thời điểm / Bổ sung?";
}

function detectEliminationTip(options: string[], after: string, keywords: SignalKeyword[]): string {
  const tips: string[] = [];
  if (keywords.length > 0) {
    tips.push(`Dựa vào từ khóa 「${keywords[0].word}」 để loại các đáp án lệch sắc thái.`);
  }
  const hasConditional = options.some((o) => /たら|ば|なら|と$/.test(o));
  const hasConcessive = options.some((o) => /ても|のに|けれど|ものの|とはいえ|にもかかわらず/.test(o));
  const hasTime = options.some((o) => /うちに|間に|最中|とたん|次第|ばかり/.test(o));

  if (hasConditional && hasConcessive) {
    tips.push("Phân biệt rõ câu đang nói ĐIỀU KIỆN/KẾT QUẢ hay TRÁI NGƯỢC/NHƯỢNG BỘ để loại 1 nửa đáp án.");
  } else if (hasTime) {
    tips.push("Kiểm tra mốc thời gian: xảy ra TRONG LÚC đang làm, NGAY SAU KHI làm, hay KẾT QUẢ sau đó?");
  } else if (after.trim().startsWith("、")) {
    tips.push("Gạch bỏ (✕) những đáp án không thể đứng cuối mệnh đề trước dấu phẩy hoặc sai dạng chia.");
  } else {
    tips.push("Dùng nút ✕ gạch bỏ các đáp án sai tiếp nối hoặc lệch ngữ cảnh trước khi chốt đáp án cuối.");
  }
  return tips.join(" ");
}

/**
 * Generates a 3-step zero-spoiler solving guide for any Japanese fill-in-the-blank grammar question.
 */
export function buildGrammarStepHint(question: string, options: string[]): GrammarStepHintData {
  const q = (question || "").trim();
  const match = q.match(BLANK_RE);

  const keywords: SignalKeyword[] = [];
  for (const rule of SIGNAL_KEYWORDS) {
    if (rule.pattern.test(q)) {
      keywords.push({ word: rule.word, clue: rule.clue });
      if (keywords.length >= 3) break;
    }
  }

  if (!match || match.index === undefined) {
    return {
      hasBlank: false,
      beforeSnippet: "",
      afterSnippet: q,
      connectionClue: "Xác định cấu trúc/dạng chia của mẫu ngữ pháp rồi so khớp sắc thái với câu.",
      afterClue: detectAfterClue(q),
      keywords,
      eliminationTip: detectEliminationTip(options, q, keywords),
    };
  }

  const before = q.slice(0, match.index);
  const after = q.slice(match.index + match[0].length);
  const beforeSnippet = before.length > 18 ? "…" + before.slice(-18) : before;
  const afterSnippet = after.length > 26 ? after.slice(0, 26) + "…" : after;

  return {
    hasBlank: true,
    beforeSnippet: beforeSnippet.trim(),
    afterSnippet: afterSnippet.trim(),
    connectionClue: detectConnectionClue(before, after),
    afterClue: detectAfterClue(after),
    keywords,
    eliminationTip: detectEliminationTip(options, after, keywords),
  };
}
