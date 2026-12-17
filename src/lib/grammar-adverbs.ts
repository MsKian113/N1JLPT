import type { GrammarPoint } from "./types";

export interface FixedAdverbPairing {
  id: string;
  adverb: string;
  ending: string;
  meaning: string;
  exampleJp: string;
  exampleVi: string;
  /** Grammar pattern stems that pair with this fixed adverb */
  matchStems: string[];
}

/**
 * 20 nhóm phó từ cố định hay đi kèm ngữ pháp (呼応の副詞)
 * Trích nguyên văn từ 5 trang tài liệu người dùng cung cấp (IMG_3028–IMG_3032).
 */
export const FIXED_ADVERB_PAIRINGS: FixedAdverbPairing[] = [
  {
    id: "kanarazushimo",
    adverb: "必ずしも",
    ending: "～とは限らない／～わけではない",
    meaning: "Chưa hẳn là đã...",
    exampleJp: "値段が高いものが必ずしもいいとは限らない。",
    exampleVi: "Những cái đắt tiền chưa hẳn là đã tốt.",
    matchStems: ["とは限らない", "わけではない", "というわけではない", "に限ったことではない", "とも限らない"],
  },
  {
    id: "nanimo_sonnani",
    adverb: "何もそんなに",
    ending: "～ことはない",
    meaning: "Đâu cần phải... đến mức như vậy",
    exampleJp: "何もそんなに怒ることはないでしょう。",
    exampleVi: "Đâu cần phải nổi cáu đến mức như vậy.",
    matchStems: ["ことはない", "までもない"],
  },
  {
    id: "neg_adverbs",
    adverb: "全く／少しも／そんなに／大して／決して／めったに／さっぱり／ちっとも／それほど／ろくに／とうてい",
    ending: "～ない",
    meaning: "Hoàn toàn không / Không... lắm / Tuyệt đối không / Hiếm khi",
    exampleJp: "このことは決して人には言わないでください。",
    exampleVi: "Chuyện này tuyệt đối đừng nói với người khác.",
    matchStems: ["はずがない", "わけがない", "わけはない", "っこない", "べくもない", "どころではない", "にすぎない", "まい"],
  },
  {
    id: "nakanaka",
    adverb: "なかなか",
    ending: "～ない（mãi không）／＋khẳng định（khá là）",
    meaning: "Mãi mà không... / Khá là, hơn mình nghĩ",
    exampleJp: "タクシーがなかなかつかまらない。",
    exampleVi: "Mãi chẳng bắt được taxi.",
    matchStems: ["がたい", "づらい", "にくい", "かねる", "ようがない"],
  },
  {
    id: "sudeni",
    adverb: "すでに",
    ending: "～た／～ている／～てある",
    meaning: "Đã... (hành động/trạng thái đã hoàn thành)",
    exampleJp: "この問題はすでに解決した。",
    exampleVi: "Vấn đề này đã giải quyết.",
    matchStems: ["てある", "たところ", "たばかり", "てしまう"],
  },
  {
    id: "progressive",
    adverb: "少しずつ／次第に／ますます",
    ending: "＋V（chỉ sự thay đổi）",
    meaning: "Từng chút một / Dần dần / Ngày càng",
    exampleJp: "世界の人口はますます増えている。",
    exampleVi: "Dân số thế giới ngày càng tăng.",
    matchStems: ["につれて", "にしたがって", "とともに", "に伴って", "一方だ", "ばかりだ", "つつある", "ようになる", "ていく", "てくる"],
  },
  {
    id: "sonouchi",
    adverb: "そのうち／今に",
    ending: "～だろう／～ようになる（tương lai gần）",
    meaning: "Chẳng bao lâu sau / Một ngày nào đó sẽ...",
    exampleJp: "練習すれば、そのうちできるようになるだろう。",
    exampleVi: "Nếu luyện tập thì chẳng bao lâu sau sẽ có thể làm được.",
    matchStems: ["ようになる", "に違いない", "だろう"],
  },
  {
    id: "moshikashitara",
    adverb: "もしかしたら／もしかすると",
    ending: "～かもしれない／～のではないか／～のではないだろうか",
    meaning: "Có lẽ / Biết đâu...",
    exampleJp: "もしかしたら今晩は雪になるかもしれない。",
    exampleVi: "Có lẽ tối nay sẽ có tuyết rơi.",
    matchStems: ["かもしれない", "のではないか", "のではないだろうか", "おそれがある", "かねない"],
  },
  {
    id: "osoraku",
    adverb: "おそらく",
    ending: "～だろう／～と思う／～のではないか／～のではないだろうか",
    meaning: "Có lẽ...",
    exampleJp: "この仕事はおそらく今日中にできないだろう。",
    exampleVi: "Công việc này có lẽ không thể xong trong hôm nay được.",
    matchStems: ["だろう", "のではないか", "のではないだろうか", "に違いない", "に相違ない", "はずだ"],
  },
  {
    id: "doumo",
    adverb: "どうも",
    ending: "～ようだ／～らしい",
    meaning: "Có vẻ như / Dường như...",
    exampleJp: "どうも計算が間違っているようだ。",
    exampleVi: "Có vẻ như phép tính sai.",
    matchStems: ["ようだ", "らしい", "みたいだ", "っぽい", "げ"],
  },
  {
    id: "imanimo",
    adverb: "今にも",
    ending: "～そうだ／～んばかり",
    meaning: "Sắp sửa / Có thể xảy ra ngay sau đây...",
    exampleJp: "空が暗くなって、今にも雨が降り出しそうだ。",
    exampleVi: "Bầu trời tối và trời như chuẩn bị sắp sửa đổ mưa.",
    matchStems: ["そうだ", "んばかり", "ばかりに"],
  },
  {
    id: "doushitemo",
    adverb: "どうしても",
    ending: "～ない／～たい／～たくない",
    meaning: "Làm cách nào cũng không / Nhất định muốn...",
    exampleJp: "どうしても納得できない。",
    exampleVi: "Làm cách nào cũng không thể hiểu nổi.",
    matchStems: ["わけにはいかない", "ざるをえない", "ざるを得ない", "ほかない", "しかない", "てたまらない", "てならない"],
  },
  {
    id: "marude",
    adverb: "まるで／ちょうど",
    ending: "～ようだ／～みたいだ",
    meaning: "Cứ như... (so sánh ví von)",
    exampleJp: "この人形はまるで生きているようだ。",
    exampleVi: "Búp bê này cứ như người thật vậy.",
    matchStems: ["ようだ", "みたいだ", "かのようだ", "のように", "ごとし", "んばかり"],
  },
  {
    id: "atakamo",
    adverb: "あたかも",
    ending: "～のように／～かのようだ",
    meaning: "Như thể... (ví von trang trọng)",
    exampleJp: "遠い昔の事があたかも昨日の事のように思い出される。",
    exampleVi: "Nhớ lại câu chuyện từ thời xưa cứ như thể chuyện mới ngày hôm qua vậy.",
    matchStems: ["かのようだ", "のように", "ようだ", "ごとし"],
  },
  {
    id: "ittai_hatashite",
    adverb: "いったい／果たして",
    ending: "～だろうか／～のか",
    meaning: "Rốt cục / Liệu...",
    exampleJp: "果たして私の予想は当たるだろうか。",
    exampleVi: "Liệu dự đoán của tôi có đúng không?",
    matchStems: ["だろうか", "ものか", "もんか", "ことか"],
  },
  {
    id: "zehi_nantokashite",
    adverb: "ぜひ／なんとかして",
    ending: "～てください／～たい／～てほしい",
    meaning: "Nhất định / Bằng mọi cách... hãy / muốn...",
    exampleJp: "なんとかしてこの人を捜してほしい。",
    exampleVi: "Tôi muốn (bạn) hãy cố gắng tìm người này.",
    matchStems: ["てほしい", "てもらいたい", "ていただきたい", "たい"],
  },
  {
    id: "tsui",
    adverb: "つい",
    ending: "～てしまった／ついさっき",
    meaning: "Lỡ... (vô thức) / Vừa mới (cực gần)",
    exampleJp: "つい忘れてしまった。",
    exampleVi: "Lỡ quên.",
    matchStems: ["てしまう", "てしまった", "がち", "ばかり"],
  },
  {
    id: "douka",
    adverb: "どうか",
    ending: "～てください／～てほしい",
    meaning: "Mong hãy... (nhờ vả, cầu xin)",
    exampleJp: "どうか私の失敗を許してください。",
    exampleVi: "Mong hãy tha thứ cho sai lầm của tôi.",
    matchStems: ["てほしい", "てください", "ように"],
  },
  {
    id: "moshimo_manichi",
    adverb: "もしも／万一／万が一",
    ending: "～ば／～たら／～なら／～場合は／～ても／～でも",
    meaning: "Nếu chẳng may / Trong trường hợp / Cho dù chẳng may...",
    exampleJp: "万一問題がある場合は、相談してください。",
    exampleVi: "Nếu chẳng may có vấn đề gì thì hãy trao đổi với tôi.",
    matchStems: ["としたら", "とすれば", "とすると", "ものなら", "とあれば", "場合は", "ば", "たら", "なら"],
  },
  {
    id: "donnani_ikura_tatoe",
    adverb: "どんなに／いくら／たとえ",
    ending: "～ても／～でも",
    meaning: "Dù có / Cho dù... thế nào đi nữa... thì...",
    exampleJp: "この時計は、たとえ水中に落としても大丈夫だ。",
    exampleVi: "Cái đồng hồ này giả sử cho dù có bị rơi vào nước cũng không sao.",
    matchStems: ["ても", "でも", "たところで", "といえども", "としても", "にしても", "にしろ", "にせよ", "たとえ"],
  },
  {
    id: "sekkaku",
    adverb: "せっかく",
    ending: "～のに／～ても／～でも／～のだから",
    meaning: "Mặc dù đã mất công... vậy mà / Vì đằng nào cũng mất công... nên",
    exampleJp: "せっかく宿題をやったのに、家に忘れてきた。",
    exampleVi: "Mặc dù đã mất công làm bài tập rồi vậy mà lại để quên ở nhà.",
    matchStems: ["のに", "のだから", "ものの", "にもかかわらず", "ながら(も)", "ながらも", "くせに", "ても"],
  },
  {
    id: "tada_dake",
    adverb: "ただ",
    ending: "～だけ／～しかない／～のみ",
    meaning: "Chỉ...",
    exampleJp: "今はただ無事を祈るしかない。",
    exampleVi: "Bây giờ chỉ còn cách cầu mong cho bình an vô sự thôi.",
    matchStems: ["だけ", "しかない", "ほかない", "のみ", "にすぎない", "ばかり"],
  },
];

function norm(s: string): string {
  return (s || "").replace(/[～〜~\s・()（）「」『』\[\]【】…＋+]/g, "").trim();
}

/**
 * Tìm các phó từ cố định (呼応の副詞) hay đi kèm với một mẫu ngữ pháp cụ thể.
 * Bỏ qua Nhóm 18 N3 (vì chính thẻ đó đã là phó từ rồi).
 */
export function findCooccurringAdverbs(grammar: GrammarPoint): FixedAdverbPairing[] {
  if (!grammar) return [];
  if (grammar.level === "N3" && grammar.group_id === 18) return [];

  const normPat = norm(grammar.pattern);
  const parts = (grammar.pattern || "")
    .split(/[／\/、,]+/)
    .map((p) => norm(p.replace(/（[^）]*）|\([^)]*\)/g, "")))
    .filter(Boolean);

  const hits: FixedAdverbPairing[] = [];
  for (const item of FIXED_ADVERB_PAIRINGS) {
    const matched = item.matchStems.some((rawStem) => {
      const st = norm(rawStem);
      if (!st) return false;
      // Avoid 1-char false positives like "ば" matching inside "でなければ" or "ばかり"
      if (st === "ば") {
        return parts.some((p) => p === "ば" || (p.endsWith("ば") && !p.includes("なければ") && !p.includes("ねば")));
      }
      if (st === "なら") {
        return parts.some((p) => p === "なら" || p === "のなら" || p.endsWith("さえなら"));
      }
      if (st === "たら" || st === "ても" || st === "でも") {
        return parts.some((p) => p === st || p.endsWith(st));
      }
      if (st === "ことか") {
        return parts.some((p) => p.endsWith("ことか") && !p.includes("ことから"));
      }
      if (st === "ことはない") {
        return parts.some((p) => p === "ことはない" || (p.endsWith("ことはない") && !p.includes("ないことはない")));
      }
      if (st === "だけ") {
        return parts.some((p) => p === "だけ" || p === "だけだ" || p === "だけで");
      }
      if (st === "ばかり") {
        return parts.some((p) => p === "ばかり" || p === "ばかりだ");
      }
      return normPat.includes(st);
    });
    if (matched) hits.push(item);
  }
  return hits.slice(0, 3);
}
