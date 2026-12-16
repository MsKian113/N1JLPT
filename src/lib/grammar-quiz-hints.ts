import type { GrammarPoint } from "./types";

export interface SignalKeyword {
  word: string;
  clue: string;
}

export interface OptionGrammarHint {
  option: string;
  connection: string;
  role: string;
}

export interface GrammarStepHintData {
  mode: "cloze" | "meaning";
  beforeSnippet: string;
  afterSnippet: string;
  beforeWord: string;
  afterWord: string;
  connectionClue: string;
  afterClue: string;
  keywords: SignalKeyword[];
  optionHints: OptionGrammarHint[];
  eliminationTip: string;
  // For "meaning" mode (StrictStageModal pattern -> meaning questions)
  patternStructure?: string;
  patternExampleJp?: string;
}

const SIGNAL_KEYWORDS: Array<{ pattern: RegExp; label?: string; clue: string }> = [
  // Phó từ hô ứng kinh điển N3-N2-N1
  { pattern: /かえって/, clue: "Ngược lại với mong đợi / phản tác dụng" },
  { pattern: /せっかく/, clue: "Cất công làm ~ (hay đi với tiếc nuối のに hoặc khuyên trân trọng)" },
  { pattern: /いくら|どんなに/, clue: "Dù đến đâu đi nữa → thường hô ứng với ～ても／～でも" },
  { pattern: /たとえ/, clue: "Cho dù giả sử → hô ứng với ～ても／～としても" },
  { pattern: /もし|万一/, clue: "Giả định (nếu / nhỡ đâu) → hô ứng ～たら／～ば／～なら／～としたら" },
  { pattern: /必ずしも/, clue: "Không hẳn lúc nào cũng → phủ định một phần (～とは限らない／～わけではない)" },
  { pattern: /決して|けっして/, clue: "Tuyệt đối không → hô ứng phủ định ～ない" },
  { pattern: /めったに/, clue: "Hiếm khi → hô ứng phủ định ～ない" },
  { pattern: /少しも|ちっとも|全く|まったく|さっぱり/, clue: "Hoàn toàn không chút nào → hô ứng phủ định ～ない" },
  { pattern: /ろくに/, clue: "Chẳng ra hồn / không tử tế → hô ứng phủ định ～ない" },
  { pattern: /二度と/, clue: "Không bao giờ lặp lại lần 2 → hô ứng phủ định ～ない" },
  { pattern: /まさか/, clue: "Chẳng lẽ / không ngờ → hay đi với ～とは／～ないだろう／～はずがない" },
  { pattern: /まるで|あたかも/, clue: "Cứ như thể là → hô ứng ví von ～ようだ／～みたいだ／～かのようだ" },
  { pattern: /ますます|次第に|だんだん|どんどん/, clue: "Biến đổi tăng dần theo thời gian → ～につれて／～一方だ／～ばかりだ" },
  { pattern: /わざわざ/, clue: "Cất công, cố tình làm việc vốn không cần thiết" },
  { pattern: /どうせ/, clue: "Đằng nào thì cũng ~ (sắc thái buông xuôi)" },
  { pattern: /むしろ|いっそのこと/, clue: "Thà rằng / chi bằng → hay đi với ～くらいなら／～ほうが" },
  { pattern: /せめて/, clue: "Ít nhất thì cũng ~ (mong muốn tối thiểu)" },
  { pattern: /ただ|単に/, clue: "Chỉ đơn thuần là → hay đi với ～だけでなく／～にすぎない" },
  { pattern: /もちろん|当然/, clue: "Đương nhiên → hay ghép bổ sung (không chỉ… mà còn…)" },
  { pattern: /ようやく|やっと|ついに/, clue: "Cuối cùng cũng đạt kết quả sau quá trình dài" },
  { pattern: /やはり|やっぱり|案の定/, clue: "Quả nhiên, đúng như dự đoán ban đầu" },
  { pattern: /それほど|そんなに|たいして|あまり/, clue: "Không đến mức lắm → thường hô ứng phủ định ～ない" },
  { pattern: /おそらく|たぶん|きっと|必ず/, clue: "Suy đoán / khẳng định chắc chắn (～だろう／～に違いない／～はずだ)" },
  { pattern: /つまり|要するに/, clue: "Tóm lại là / nói cách khác (～わけだ／～ということだ)" },
  { pattern: /それなのに|それにもかかわらず|ところが|しかし/, clue: "Chuyển ý trái ngược với vế trước" },
  { pattern: /にもかかわらず/, clue: "Mặc dù ~ (nhượng bộ mạnh)" },
  { pattern: /どうしても/, clue: "Bằng mọi giá / dù thế nào cũng (hoặc không thể nào nếu đi với phủ định)" },
  { pattern: /なかなか/, clue: "Mãi mà không (+ phủ định) / khá là (+ khẳng định)" },
  { pattern: /すでに|もうすでに/, clue: "Đã hoàn thành / đã ở trạng thái đó rồi" },
  { pattern: /少なくとも|せいぜい/, clue: "Giới hạn mức tối thiểu (ít nhất) / tối đa (cùng lắm)" },
  { pattern: /もう少しで|もうちょっとで/, clue: "Suýt nữa thì ~ (hay đi với ～ところだった)" },
  { pattern: /たった|ほんの/, clue: "Chỉ vỏn vẹn một chút → hay đi với ～だけ／～しか～ない" },
  { pattern: /さえ|すら/, clue: "Thậm chí ngay cả ~ (ví dụ cực đoan)" },
  { pattern: /おかげで|おかげだ/, clue: "Nhờ có ~ (nguyên nhân kết quả TỐT)" },
  { pattern: /せいで|せいだ|せいか/, clue: "Tại vì ~ (nguyên nhân kết quả XẤU)" },
  { pattern: /たびに/, clue: "Mỗi lần ~ đều lặp lại" },
  { pattern: /ばかり/, clue: "Toàn là / vừa mới / chỉ toàn" },
  // Câu hỏi gián tiếp & từ để hỏi
  { pattern: /何人|何時|何年|何円|何度|どこ|いつ|だれ|誰|どれ|どの|なぜ|どうして|どう/, clue: "Có từ để hỏi → kiểm tra cấu trúc câu hỏi gián tiếp (～か) hoặc phủ định toàn bộ (～も～ない / ～ても)" },
  // Số lượng / đơn vị đo lường / tốc độ / thời lượng
  { pattern: /[0-9０-９一二三四五六七八九十百千万]+(?:枚|個|人|本|冊|台|回|円|キロ|メートル|センチ|時間|分|年|か月|カ月|週間|日)/, clue: "Có số lượng / đơn vị đo → phân biệt mức độ ước lượng (ほど／くらい), giới hạn (だけ／しか), hay tốc độ/phương tiện (で)" },
  // Đối lập hai mốc thời gian / hai đối tượng
  { pattern: /昔|以前は|前は|子供のころ|以前は/, clue: "Mốc thời gian quá khứ → thường đối chiếu sự thay đổi với hiện tại (今／最近)" },
  { pattern: /最近|近頃|このごろ|今では/, clue: "Mốc thời gian hiện tại / gần đây → hay tả xu hướng biến đổi (～ようになった／～つつある／～一方だ)" },
  { pattern: /まだ/, clue: "Vẫn chưa (+ phủ định) hoặc vẫn còn (+ khẳng định)" },
  { pattern: /これから|今後|将来/, clue: "Hướng về tương lai → chú ý ý chí, dự định hoặc xu hướng sắp tới" },
  { pattern: /さっき|たった今|先ほど/, clue: "Vừa mới xảy ra lúc nãy → chú ý ～たばかり／～たところだ" },
  // Văn cảnh kính ngữ / đối tượng
  { pattern: /お客様|社長|部長|先生|皆様|申し訳|恐れ入りますが|いらっしゃい|ご覧|拝見/, clue: "Văn cảnh trang trọng / Kính ngữ → phân biệt Tôn kính ngữ (hành động đối phương) vs Khiêm nhường ngữ (hành động mình)" },
  { pattern: /「[^」]+」\s*「/, clue: "Hội thoại 2 người → xác định rõ AI làm hành động (tặng/nhận くれる・あげる・もらう, hay đề nghị/khuyên)" },
  { pattern: /ニュース|新聞|天気予報|話では|によると|うわさ/, clue: "Nguồn thông tin gián tiếp → ưu tiên mẫu truyền đạt (～そうだ／～とのことだ／～ということだ／～らしい)" },
  { pattern: /法律|ルール|規則|禁止|決まり/, clue: "Quy định / luật lệ khách quan → ưu tiên ～ことになっている／～てはいけない／～べきだ" },
  { pattern: /毎朝|毎日|毎週|いつも|必ず/, clue: "Thói quen lặp đi lặp lại → phân biệt thói quen tự đặt ra (～ことにしている) vs cố gắng duy trì (～ようにしている)" },
];

// Compact built-in reference for common JLPT N3/N2/N1 particles & forms not always listed as standalone grammar patterns
const BUILTIN_OPTION_INFO: Record<string, { connection: string; role: string }> = {
  "は": { connection: "N / cụm + は", role: "Chủ đề câu hoặc nhấn mạnh tương phản" },
  "が": { connection: "N + が", role: "Chủ ngữ / đối tượng của ほしい・できる・わかる・好き" },
  "を": { connection: "N + を", role: "Tân ngữ trực tiếp / nơi đi qua, rời khỏi" },
  "に": { connection: "N / Vるのに + に", role: "Đích đến, thời điểm, mục đích, đối tượng tác động" },
  "で": { connection: "N + で", role: "Nơi diễn ra hành động / phương tiện, cách thức, tốc độ, nguyên nhân" },
  "と": { connection: "Vる / trích dẫn + と", role: "Trích dẫn nội dung / cùng với / điều kiện tất yếu" },
  "の": { connection: "N + の + N", role: "Sở hữu / bổ nghĩa danh từ / danh từ hóa" },
  "も": { connection: "N / số lượng + も", role: "Cũng / nhấn mạnh số lượng nhiều hoặc phủ định hoàn toàn" },
  "か": { connection: "Thể thông thường + か", role: "Câu hỏi gián tiếp lồng trong câu / hay là" },
  "から": { connection: "Điểm bắt đầu / nguyên nhân + から", role: "Từ mốc ~ / vì ~ (nguyên nhân chủ quan)" },
  "まで": { connection: "Mốc + まで", role: "Cho đến tận mốc ~ (duy trì liên tục)" },
  "までは": { connection: "Mốc + までは", role: "Cho tới tận mốc ~ thì (nhấn mạnh phạm vi / thường đi phủ định)" },
  "までで": { connection: "Mốc + までで", role: "Kết thúc tại mốc ~" },
  "までに": { connection: "Mốc + までに", role: "Trước hạn chót ~ (hoàn thành 1 lần)" },
  "とか": { connection: "AとかBとか / TT + とか", role: "Liệt kê ví dụ (~ hay là ~) / nghe đồn là ~" },
  "とも": { connection: "Số lượng + とも / Vる + とも", role: "Cả hai / tất cả (như 二人とも) hoặc dù ~" },
  "ようにした": { connection: "Vる / Vない + ようにした", role: "Đã cố gắng / làm sao để đạt trạng thái ~" },
  "ほど": { connection: "Vる / N / số lượng + ほど", role: "Khoảng (ước lượng) / đến mức / không bằng (～ほど～ない)" },
  "くらい": { connection: "V / N / số lượng + くらい", role: "Khoảng chừng / đến mức / ít nhất cũng cỡ ~" },
  "ぐらい": { connection: "V / N / số lượng + ぐらい", role: "Khoảng chừng / đến mức" },
  "ごろ": { connection: "Mốc thời gian + ごろ", role: "Vào khoảng (chỉ dùng cho MỐC giờ/ngày/tháng, KHÔNG dùng cho số lượng)" },
  "だけ": { connection: "N / V + だけ", role: "Chỉ ~ (đi được cả khẳng định & phủ định)" },
  "しか": { connection: "N / V + しか…ない", role: "Chỉ ~ (BẮT BUỘC cuối câu có phủ định ～ない)" },
  "ばかり": { connection: "N / Vて / Vた + ばかり", role: "Toàn là ~ / vừa mới ~" },
  "といった": { connection: "N1やN2 + といった + N", role: "Những thứ như là… (bổ nghĩa trực tiếp cho danh từ sau)" },
  "までも": { connection: "N + までも", role: "Đến tận cả ~ (không đứng trực tiếp bổ nghĩa danh từ)" },
  "きりの": { connection: "Vた / N + きり", role: "Chỉ / từ đó tới nay không còn ~" },
  "くれる": { connection: "Vて + くれる", role: "Ai đó làm giúp CHO MÌNH (người khác → mình)" },
  "あげる": { connection: "Vて + あげる", role: "Mình làm cho người khác (lịch sự vừa)" },
  "やる": { connection: "Vて + やる", role: "Mình làm cho người dưới / bạn thân / động vật" },
  "もらう": { connection: "Nに + Vて + もらう", role: "Mình nhờ / nhận được ai làm cho" },
  "いたす": { connection: "Khiêm nhường ngữ của する", role: "Dùng cho hành động bản thân với người trên (không đi với 案内して＋いたす)" },
  "ある": { connection: "Vて + ある", role: "Trạng thái kết quả đã được làm sẵn có chủ đích" },
  "いる": { connection: "Vて + いる", role: "Đang diễn ra / trạng thái đang duy trì" },
  "おく": { connection: "Vて + おく", role: "Làm sẵn trước để chuẩn bị" },
  "しまう": { connection: "Vて + しまう", role: "Hoàn thành xong hết / lỡ mất (tiếc nuối)" },
  "たら": { connection: "Vた / Aかった / Nだった + たら", role: "Nếu ~ / Sau khi làm A thì phát hiện kết quả B" },
  "ば": { connection: "Thể điều kiện ば", role: "Nếu ~ (giả định chung; ít dùng khi vế sau là quá khứ bất ngờ)" },
  "なら": { connection: "Thể thông thường + なら", role: "Nếu nói về ~ thì (dựa trên thông tin đối phương nêu)" },
  "ても": { connection: "Vて / Aくて / Nで + も", role: "Dù ~ đi nữa vẫn ~ (nhượng bộ)" },
  "のに": { connection: "Thể thông thường (な/Nな) + のに", role: "Mặc dù ~ vậy mà (tiếc nuối, bất mãn)" },
  "ので": { connection: "Thể thông thường (な/Nな) + ので", role: "Vì ~ nên (nguyên nhân khách quan, lịch sự)" },
  "だから": { connection: "N / Aな + だから", role: "Vì là ~ nên (nối nguyên nhân thân mật)" },
  "ことから": { connection: "Thể thông thường (Aな/Nである) + ことから", role: "Từ sự việc/đặc điểm ~ mà suy ra / đặt tên" },
  "ために": { connection: "Vる / Nの + ために", role: "Để (mục đích) hoặc Vì (nguyên nhân)" },
  "ように": { connection: "Vる / Vない / Nの + ように", role: "Để (mục đích không chủ ý) / Giống như là" },
  "うちに": { connection: "Vる / Vている / Vない / Nの + うちに", role: "Tranh thủ lúc ~ (trước khi đổi) / Trong lúc ~ thì tự nhiên xảy ra" },
  "間に": { connection: "Vている / Nの + 間に", role: "Trong khoảng thời gian ~ (xảy ra 1 sự việc)" },
  "最中に": { connection: "Vている / Nの + 最中に", role: "Đúng ngay giữa lúc đang ~ thì bị chen ngang" },
  "とたん": { connection: "Vた + とたん(に)", role: "Ngay khoảnh khắc vừa ~ thì xảy ra sự việc bất ngờ" },
  "次第": { connection: "Vます + 次第", role: "Ngay sau khi ~ sẽ lập tức làm (vế sau hướng tương lai)" },
  "たびに": { connection: "Vる / Nの + たびに", role: "Mỗi lần ~ đều ~" },
  "わりに": { connection: "Thể thông thường (Nの) + わりに", role: "Tuy ~ nhưng so với mức đó thì lại ~" },
  "くせに": { connection: "Thể thông thường (Nの) + くせに", role: "Vậy mà / mang tiếng là ~ (chê trách)" },
  "はずだ": { connection: "Thể thông thường (Nの) + はずだ", role: "Chắc chắn là (có căn cứ logic)" },
  "はずがない": { connection: "Thể thông thường (Nの) + はずがない", role: "Không đời nào có chuyện ~" },
  "わけだ": { connection: "Thể thông thường + わけだ", role: "Hèn gì / thảo nào / có nghĩa là" },
  "わけではない": { connection: "Thể thông thường + わけではない", role: "Không hẳn là ~ (phủ định một phần)" },
  "わけにはいかない": { connection: "Vる + わけにはいかない", role: "Không thể làm ~ (vì lý do xã hội/tâm lý)" },
  "ないわけにはいかない": { connection: "Vない + わけにはいかない", role: "Không thể không làm ~ (bắt buộc)" },
  "にちがいない": { connection: "Thể thông thường + に違いない", role: "Chắc chắn là ~ (suy đoán chủ quan mạnh)" },
  "に違いない": { connection: "Thể thông thường + に違いない", role: "Chắc chắn là ~ (suy đoán chủ quan mạnh)" },
  "ことにしている": { connection: "Vる / Vない + ことにしている", role: "Tự đặt thói quen cho bản thân" },
  "ことになっている": { connection: "Vる / Vない + ことになっている", role: "Quy định / lịch trình khách quan đã định sẵn" },
  "ようになった": { connection: "Vる / Vない + ようになった", role: "Trở nên có thể / thay đổi thói quen" },
  "ようにしている": { connection: "Vる / Vない + ようにしている", role: "Cố gắng duy trì làm ~" },
  "みたい": { connection: "N / V / A + みたい (không cần の)", role: "Giống như / có vẻ như (khẩu ngữ)" },
  "らしい": { connection: "N / V / A + らしい (không cần の)", role: "Nghe nói là / đúng chất N" },
  "ようだ": { connection: "Nの / V / A + ようだ", role: "Có vẻ như / giống như (cảm nhận trực tiếp)" },
  "そうだ": { connection: "Vます/A gốc + そうだ (trông có vẻ) | TT + そうだ (nghe nói)", role: "Phân biệt tiếp nối trước そうだ!" },
  "に対して": { connection: "N + に対して", role: "Đối với (đối tượng) / Trái ngược với" },
  "について": { connection: "N + について", role: "Về chủ đề ~" },
  "にとって": { connection: "N + にとって", role: "Đối với lập trường của ~" },
  "によって": { connection: "N + によって", role: "Tùy theo / bởi / nhờ vào phương pháp" },
  "による": { connection: "N + による + N", role: "Do ~ / bằng ~ (dạng bổ nghĩa danh từ)" },
  "に関して": { connection: "N + に関して", role: "Liên quan đến ~ (trang trọng hơn について)" },
  "関する": { connection: "N + に関する + N", role: "Liên quan đến ~ (bổ nghĩa danh từ)" },
  "対する": { connection: "N + に対する + N", role: "Đối với ~ (bổ nghĩa danh từ)" },
  "おいて": { connection: "N + において", role: "Tại địa điểm / lĩnh vực / thời điểm (trang trọng)" },
  "わたって": { connection: "N(thời gian/không gian) + にわたって", role: "Trải dài suốt phạm vi / khoảng thời gian" },
  "かけて": { connection: "AからB + にかけて", role: "Kéo dài từ mốc A đến mốc B" },
  "中心に": { connection: "N + を中心に", role: "Lấy N làm trung tâm" },
  "はじめ": { connection: "N + をはじめ", role: "Bắt đầu từ N tiêu biểu và nhiều thứ khác" },
  "通して": { connection: "N + を通して", role: "Thông qua phương tiện / xuyên suốt khoảng thời gian" },
  "通じて": { connection: "N + を通じて", role: "Thông qua / xuyên suốt" },
  "かわりに": { connection: "Vる / Nの + かわりに", role: "Thay cho / bù lại" },
  "とおり": { connection: "Vる / Vた / Nの + とおり(に)", role: "Đúng như ~" },
  "どおり": { connection: "N + どおり(に)", role: "Đúng như N (gắn trực tiếp sau danh từ)" },
  "につれて": { connection: "Vる / N + につれて", role: "Cùng với biến đổi A thì B cũng biến đổi theo" },
  "にしたがって": { connection: "Vる / N + にしたがって", role: "Tuân theo / cùng với sự thay đổi ~" },
  "とともに": { connection: "Vる / N + とともに", role: "Cùng với ~ / đồng thời" },
  "ばかりでなく": { connection: "Thể thông thường / N + ばかりでなく", role: "Không chỉ ~ mà còn ~" },
  "はもちろん": { connection: "N + はもちろん", role: "N đương nhiên rồi, mà còn ~" },
  "どころか": { connection: "Thể thông thường / N + どころか", role: "Đừng nói đến ~, thậm chí ngược lại / hơn thế nữa" },
  "からには": { connection: "Thể thông thường + からには", role: "Một khi đã ~ thì phải ~" },
  "からといって": { connection: "Thể thông thường + からといって…ない", role: "Dù nói là ~ nhưng không hẳn ~" },
  "しかない": { connection: "Vる + しかない", role: "Chỉ còn cách duy nhất là ~" },
  "ほかない": { connection: "Vる + ほかない", role: "Không còn cách nào khác ngoài ~" },
  "ことはない": { connection: "Vる + ことはない", role: "Không cần thiết phải ~" },
  "ないことはない": { connection: "Vない / Aくない + ことはない", role: "Không phải là không ~ (có thể ở mức độ nào đó)" },
  "に決まっている": { connection: "Thể thông thường + に決まっている", role: "Chắc chắn 100% là ~ (suy đoán mạnh)" },
  "おそれがある": { connection: "Vる / Nの + おそれがある", role: "Có nguy cơ / e rằng xảy ra điều xấu" },
  "がち": { connection: "Vます / N + がち", role: "Hay có khuynh hướng (thường tiêu cực)" },
  "ぎみ": { connection: "Vます / N + ぎみ", role: "Hơi có triệu chứng / cảm giác hơi ~" },
  "っぽい": { connection: "N / Vます + っぽい", role: "Trông giống như / có vẻ ~ (dễ ~)" },
  "きり": { connection: "Vた / N + きり", role: "Kể từ lúc ~ đến nay không còn / chỉ có ~" },
  "っぱなし": { connection: "Vます + っぱなし", role: "Cứ để nguyên trạng thái đó không xử lý" },
  "ところだった": { connection: "Vる + ところだった", role: "Suýt nữa thì đã ~" },
};

const BLANK_RE = /[（(]\s*[　\s＿_]*[）)]|＿＿+|＿{2,}|_{3,}/;
const KANJI_RE = /[\u4e00-\u9fff々]/;
const KATA_RE = /[\u30a0-\u30ffー]/;

function normalizeJp(s: string): string {
  return (s || "").replace(/[～〜~\s・()（）「」『』\[\]【】…]/g, "");
}

function extractTailWord(before: string): string {
  const b = before.trim();
  if (!b) return "";
  const m = b.match(/([^\s、。「」『』（）(),!?！？]{1,8})$/);
  return m ? m[1] : b.slice(-6);
}

function extractHeadWord(after: string): string {
  const a = after.trim();
  if (!a) return "";
  if (a.startsWith("、") || a.startsWith("，")) {
    const rest = a.slice(1).trim();
    const m = rest.match(/^([^\s、。「」『』（）(),!?！？]{1,8})/);
    return m ? `、${m[1]}` : "、";
  }
  const m = a.match(/^([^\s、。「」『』（）(),!?！？]{1,8})/);
  return m ? m[1] : a.slice(0, 6);
}

function extractEndingClause(after: string): string {
  const cleaned = after.trim().replace(/[」』）)]+$/g, "");
  if (!cleaned) return "";
  const segs = cleaned.split(/[、。「」]/).filter((s) => s.trim().length > 0);
  const last = (segs[segs.length - 1] || cleaned).trim();
  return last.length > 16 ? "…" + last.slice(-16) : last;
}

/** True only when the text immediately after (　) starts with a Noun (not a Kanji-stem verb/adjective like 教えて or 持って). */
function extractFollowingNoun(after: string): string | null {
  const a = after.trim();
  if (!a) return null;
  // Pure Katakana word (e.g. カメラ, アルバイト)
  const kata = a.match(/^([\u30a0-\u30ffー]{2,10})/);
  if (kata) return kata[1];
  // 2+ Kanji compound (e.g. 文房具, 実験室, 調査) or 1 Kanji followed directly by particle/comma/period (e.g. 人を, 本が, 家に)
  const compound = a.match(/^([\u4e00-\u9fff々]{2,8})/);
  if (compound) {
    const rest = a.slice(compound[1].length);
    // Exclude suru-verb conjugations immediately attached like 勉強して / 説明した
    if (!/^(?:する|した|して|しない|され|でき|しよ|しま)/.test(rest)) {
      return compound[1];
    }
  }
  const singleNoun = a.match(/^([\u4e00-\u9fff々])(?=[はがをにでともへの、。])/);
  if (singleNoun) return singleNoun[1];
  return null;
}

function detectConnectionClue(before: string, after: string): string {
  const b = before.trim();
  const a = after.trim();
  const bWord = extractTailWord(b);
  const aWord = extractHeadWord(a);
  const followingNoun = extractFollowingNoun(a);
  const parts: string[] = [];

  if (b) {
    if (/(?:ない|なかった|ず|ずに)$/.test(b)) {
      parts.push(`Trước chỗ trống là 「${bWord}」 (thể phủ định Vない/ず) → loại mẫu chỉ nối Danh từ hoặc Vた.`);
    } else if (/(?:ている|ていた|てある|ておく|てしまう|てきた|ていった)$/.test(b)) {
      parts.push(`Trước chỗ trống là 「${bWord}」 (trạng thái ～ている/～た) → xét mẫu chỉ thời điểm đang diễn ra hoặc kết quả.`);
    } else if (/[てで]$/.test(b)) {
      parts.push(`Trước chỗ trống là 「${bWord}」 (thể て/で) → chỉ giữ mẫu/động từ bổ trợ đi sau Vて (như ～てくれる/やる/から/以来…).`);
    } else if (/[ただ]$/.test(b)) {
      parts.push(`Trước chỗ trống là 「${bWord}」 (thể quá khứ た/だ) → loại mẫu bắt buộc Vる hoặc Danh từ.`);
    } else if (/の$/.test(b)) {
      parts.push(`Trước chỗ trống là 「${bWord}」 (kết thúc bằng 「の」) → loại mẫu gắn trực tiếp không cần の; xét Nの + mẫu hoặc danh từ hóa の + trợ từ.`);
    } else if (/な$/.test(b)) {
      parts.push(`Trước chỗ trống là 「${bWord}」 (đuôi 「な」) → kiểm tra mẫu đi sau tính từ な / danh từ bổ nghĩa.`);
    } else if (/に$/.test(b)) {
      parts.push(`Trước chỗ trống đã có sẵn trợ từ 「に」 (「${bWord}」) → đáp án sẽ ghép thành cụm 「に＋(đáp án)」 (như に対して/関して/よって/ついて/わたって/かけて…).`);
    } else if (/を$/.test(b)) {
      parts.push(`Trước chỗ trống đã có sẵn trợ từ 「を」 (「${bWord}」) → đáp án ghép thành cụm 「を＋(đáp án)」 (như を中心に/はじめ/通して/こめて/きっかけに…).`);
    } else if (/は$/.test(b)) {
      parts.push(`Trước chỗ trống đã có sẵn 「は」 (「${bWord}」) → xét cụm 「は＋(đáp án)」 (như はもちろん/もとより/ともかく/さておき…).`);
    } else if (/[るうくぐすつぬぶむ]$/.test(b)) {
      parts.push(`Trước chỗ trống là 「${bWord}」 (động từ thể từ điển Vる) → loại mẫu bắt buộc Vた, Vて hoặc chỉ đi với Danh từ.`);
    } else if (/い$/.test(b)) {
      parts.push(`Trước chỗ trống là 「${bWord}」 (tính từ い / thể thông thường) → loại mẫu chỉ đi với Danh từ hoặc cần 「な」.`);
    } else if (KANJI_RE.test(b[b.length - 1]) || KATA_RE.test(b[b.length - 1])) {
      parts.push(`Trước chỗ trống là 「${bWord}」 (Danh từ / tính từ な không có の) → ưu tiên trợ từ hoặc mẫu gắn thẳng sau N.`);
    } else {
      parts.push(`Nhìn cụm ngay trước chỗ trống 「${bWord}」 để kiểm tra dạng tiếp nối hợp lệ.`);
    }
  }

  const aNoPunct = a.replace(/[。！？!?」』）)\s]+/g, "");
  if (aNoPunct) {
    const first = a[0];
    if (followingNoun) {
      parts.push(`Ngay sau chỗ trống là danh từ 「${followingNoun}」 → đáp án cần dạng bổ nghĩa danh từ (～の / ～な / ～る / ～た / ～といった / ～による / ～に関する).`);
    } else if (first === "、" || first === "，") {
      parts.push(`Ngay sau có dấu phẩy 「、」 (vế sau mở đầu bằng 「${aWord.slice(1)}」) → cần mẫu nối 2 mệnh đề.`);
    } else if (/^[はがをにでともへ]/.test(a)) {
      parts.push(`Ngay sau có trợ từ 「${first}」 (「${aWord}」) → thử ghép đáp án + 「${first}」 để loại phương án bị trùng trợ từ.`);
    } else {
      parts.push(`Ngay sau chỗ trống là vị ngữ/động từ 「${aWord}」 → chọn trợ từ hoặc mẫu nối hợp nghĩa vào 「${aWord}」.`);
    }
  }

  return parts.join(" ");
}

function detectAfterClue(after: string): string {
  const a = after.trim().replace(/[」』）)！？!?。.\s]+$/g, "");
  if (!a) {
    return "Chỗ trống nằm ngay CUỐI CÂU → xét sắc thái kết thúc câu của cả mệnh đề trước (quy định khách quan, thói quen tự đặt, suy đoán hay cảm xúc?).";
  }
  const tail = extractEndingClause(a);

  if (/(?:ない|ません|なかった|ませんでした|できない|できません|わけがない|はずがない|とは限らない|わけではない|つもりはない|ないだろう)$/.test(a)) {
    return `Đuôi vế sau là 「${tail}」 (PHỦ ĐỊNH) → kiểm tra mẫu hô ứng phủ định (しか…ない / ほど…ない / てからでないと…ない) hoặc nguyên nhân dẫn đến kết quả phủ định.`;
  }
  if (/(?:てください|ましょう|なさい|ほうがいい|べきだ|よう|たい|つもりだ|つもりです|ほしい|ませんか|くれ|よ)$/.test(a)) {
    return `Đuôi vế sau là 「${tail}」 (Ý CHÍ / LỜI KHUYÊN / NHỜ VẢ) → loại các mẫu chỉ dùng cho kết quả khách quan đã xảy ra ngoài ý muốn.`;
  }
  if (/(?:だろう|でしょう|かもしれない|に違いない|はずだ|ようだ|らしい|そうだ|と思う|と思います|気がする)$/.test(a)) {
    return `Đuôi vế sau là 「${tail}」 (SUY ĐOÁN / PHÁN ĐOÁN) → vế trước thường nêu căn cứ, dấu hiệu hoặc điều kiện giả định cho suy đoán này.`;
  }
  if (/(?:しまった|しまいました|なった|なりました|た|ました|だった|でした)$/.test(a)) {
    return `Đuôi vế sau là 「${tail}」 (KẾT QUẢ ĐÃ XẢY RA) → tự hỏi: kết quả này là hệ quả nguyên nhân, xảy ra ngay sau hành động trước, hay trái ngược mong đợi?`;
  }
  if (/か$/.test(a) || /[？?]/.test(after)) {
    return `Đuôi câu là 「${tail}」 (NGHI VẤN / XÁC NHẬN) → xét sắc thái hỏi thông tin, xin phép hay xác nhận ý kiến.`;
  }
  return `Vế sau chốt ở 「${tail}」 → xác định quan hệ giữa vế trước và 「${tail}」: Nguyên nhân / Điều kiện / Trái ngược / Mục đích / Đối tượng?`;
}

function lookupOptionHints(
  options: string[],
  allGrammar: GrammarPoint[]
): OptionGrammarHint[] {
  const results: OptionGrammarHint[] = [];

  for (const rawOpt of options) {
    const opt = (rawOpt || "").trim();
    if (!opt) continue;
    const normOpt = normalizeJp(opt);

    // 1. Direct exact match in built-in table (highest precision)
    const direct = BUILTIN_OPTION_INFO[opt] || BUILTIN_OPTION_INFO[normOpt];
    if (direct) {
      results.push({ option: opt, connection: direct.connection, role: direct.role });
      continue;
    }

    // 2. Match against app's N3/N2/N1 grammar database (strict: exact match, or >=3 char variant inside option)
    let matchedGrammar: GrammarPoint | null = null;
    if (allGrammar.length > 0 && normOpt.length >= 2) {
      // Exact variant match first
      for (const g of allGrammar) {
        const variants = (g.pattern || "")
          .split(/[／\/、,]+/)
          .map((v) => normalizeJp(v.replace(/（[^）]*）|\([^)]*\)/g, "")))
          .filter((v) => v.length >= 2);
        if (variants.some((v) => v === normOpt)) {
          matchedGrammar = g;
          break;
        }
      }
      // Substring match only if variant >= 3 chars AND contained inside normOpt (e.g. "飲むからには" contains "からには")
      if (!matchedGrammar && normOpt.length >= 4) {
        for (const g of allGrammar) {
          const variants = (g.pattern || "")
            .split(/[／\/、,]+/)
            .map((v) => normalizeJp(v.replace(/（[^）]*）|\([^)]*\)/g, "")))
            .filter((v) => v.length >= 3);
          if (variants.some((v) => normOpt.includes(v))) {
            matchedGrammar = g;
            break;
          }
        }
      }
    }

    if (matchedGrammar) {
      const firstStruct = (matchedGrammar.structure || "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)[0] || "";
      const shortMeaning = (matchedGrammar.meaning || "").split(/[。；;\n]/)[0].trim();
      results.push({
        option: opt,
        connection: firstStruct || matchedGrammar.pattern,
        role: shortMeaning.length > 68 ? shortMeaning.slice(0, 68) + "…" : shortMeaning,
      });
      continue;
    }

    // 3. Suffix fallback in built-in table for conjugated options (e.g. "買うなら" -> "なら", "飲んでいては" -> not falsely matched)
    const sortedBuiltinKeys = Object.keys(BUILTIN_OPTION_INFO).sort((a, b) => b.length - a.length);
    for (const k of sortedBuiltinKeys) {
      if (k.length >= 2 && normOpt.length > k.length && normOpt.endsWith(k)) {
        const info = BUILTIN_OPTION_INFO[k];
        results.push({ option: opt, connection: info.connection, role: info.role });
        break;
      }
    }
  }

  return results;
}

function buildEliminationTip(
  before: string,
  after: string,
  options: string[],
  keywords: SignalKeyword[],
  optionHints: OptionGrammarHint[]
): string {
  const b = before.trim();
  const a = after.trim();
  const followingNoun = extractFollowingNoun(a);
  const tips: string[] = [];

  if (keywords.length > 0) {
    tips.push(`Bám từ khóa 「${keywords[0].word}」 để loại các phương án lệch sắc thái.`);
  }

  if (followingNoun) {
    tips.push(`Vì ngay sau (　) là danh từ 「${followingNoun}」, gạch bỏ (✕) ngay các phương án KHÔNG ở dạng bổ nghĩa danh từ.`);
  } else if (/[てで]$/.test(b)) {
    tips.push(`Thử ghép trực tiếp 「${extractTailWord(b)}」 + từng đáp án — phương án nào sai ngôi nói hoặc đọc gượng thì gạch (✕).`);
  } else if (optionHints.length >= 2) {
    tips.push("Đối chiếu cách nối & sắc thái của các phương án ngay bên trên với câu gốc rồi dùng nút ✕ gạch bỏ phương án lệch.");
  } else if (options.some((o) => /たら|ば|なら|と$/.test(o)) && options.some((o) => /ても|のに|けれど/.test(o))) {
    tips.push("Chốt rõ câu là ĐIỀU KIỆN/KẾT QUẢ hay TRÁI NGƯỢC/NHƯỢNG BỘ để gạch bỏ 1 nửa đáp án.");
  } else {
    const aWord = extractHeadWord(a);
    tips.push(`Đọc ghép 「${extractTailWord(b)} + [đáp án]${aWord ? " + " + aWord : ""}」 cho từng lựa chọn rồi dùng ✕ loại dần.`);
  }

  return tips.join(" ");
}

/**
 * Generates a specific, zero-spoiler 3-step hint tailored to THIS exact question & its 4 options.
 */
export function buildGrammarStepHint(
  question: string,
  options: string[],
  allGrammar: GrammarPoint[] = [],
  meta?: {
    promptType?: "meaning" | "cloze" | "book_mcq";
    structure?: string;
    exampleJp?: string;
  }
): GrammarStepHintData {
  const q = (question || "").trim();

  // Mode 1: Pattern -> Meaning question (no blank sentence)
  if (meta?.promptType === "meaning") {
    return {
      mode: "meaning",
      beforeSnippet: "",
      afterSnippet: q,
      beforeWord: "",
      afterWord: "",
      connectionClue: meta.structure
        ? `Cấu trúc tiếp nối của mẫu 「${q}」: ${meta.structure.split("\n").filter(Boolean).join(" ／ ")}`
        : `Nhớ lại cấu trúc tiếp nối của mẫu 「${q}」 để phân biệt với các mẫu dễ nhầm.`,
      afterClue: meta.exampleJp
        ? `Đọc ngữ cảnh câu ví dụ bên dưới rồi đoán sắc thái (nguyên nhân / thời điểm / phủ định / cảm xúc…), chưa cần dịch từng chữ.`
        : `Phân loại nhóm nghĩa của 「${q}」 rồi dùng nút ✕ gạch các nghĩa thuộc nhóm hoàn toàn khác.`,
      keywords: [],
      optionHints: [],
      eliminationTip: "Gạch bỏ (✕) những nghĩa trái sắc thái (tốt/xấu, khẳng định/phủ định) trước khi chọn.",
      patternStructure: meta.structure,
      patternExampleJp: meta.exampleJp,
    };
  }

  const match = q.match(BLANK_RE);

  // Extract concrete signal words actually found in THIS sentence
  const keywords: SignalKeyword[] = [];
  for (const rule of SIGNAL_KEYWORDS) {
    const m = q.match(rule.pattern);
    if (m) {
      const found = rule.label || m[0];
      if (!keywords.some((k) => k.word === found)) {
        keywords.push({ word: found, clue: rule.clue });
      }
      if (keywords.length >= 3) break;
    }
  }

  const optionHints = lookupOptionHints(options, allGrammar);

  if (!match || match.index === undefined) {
    return {
      mode: "cloze",
      beforeSnippet: "",
      afterSnippet: q,
      beforeWord: "",
      afterWord: "",
      connectionClue: "Kiểm tra dạng chia từ và trợ từ đi kèm của 4 phương án bên dưới.",
      afterClue: detectAfterClue(q),
      keywords,
      optionHints,
      eliminationTip: buildEliminationTip("", q, options, keywords, optionHints),
    };
  }

  const before = q.slice(0, match.index);
  const after = q.slice(match.index + match[0].length);
  const beforeSnippet = before.length > 20 ? "…" + before.slice(-20) : before;
  const afterSnippet = after.length > 28 ? after.slice(0, 28) + "…" : after;

  return {
    mode: "cloze",
    beforeSnippet: beforeSnippet.trim(),
    afterSnippet: afterSnippet.trim(),
    beforeWord: extractTailWord(before),
    afterWord: extractHeadWord(after),
    connectionClue: detectConnectionClue(before, after),
    afterClue: detectAfterClue(after),
    keywords,
    optionHints,
    eliminationTip: buildEliminationTip(before, after, options, keywords, optionHints),
  };
}
