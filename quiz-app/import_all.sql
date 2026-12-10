
CREATE TABLE IF NOT EXISTS grammar_n1 (
  id INT PRIMARY KEY,
  group_id INT NOT NULL,
  group_name TEXT,
  pattern TEXT NOT NULL,
  meaning TEXT,
  core TEXT,
  structure TEXT,
  explanation TEXT,
  examples JSONB,
  comparison TEXT,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS grammar_n1_quiz (
  id INT PRIMARY KEY,
  group_id INT NOT NULL,
  question_number INT NOT NULL,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_option INT NOT NULL,
  completed_sentence TEXT,
  translation TEXT,
  explanation TEXT
);

CREATE TABLE IF NOT EXISTS grammar_n1_reading (
  id INT PRIMARY KEY,
  title TEXT NOT NULL,
  passage TEXT NOT NULL,
  questions JSONB NOT NULL,
  sentences JSONB NOT NULL
);

ALTER TABLE grammar_n1 ENABLE ROW LEVEL SECURITY;
ALTER TABLE grammar_n1_quiz ENABLE ROW LEVEL SECURITY;
ALTER TABLE grammar_n1_reading ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read grammar_n1" ON grammar_n1;
CREATE POLICY "Public read grammar_n1" ON grammar_n1 FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read grammar_n1_quiz" ON grammar_n1_quiz;
CREATE POLICY "Public read grammar_n1_quiz" ON grammar_n1_quiz FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read grammar_n1_reading" ON grammar_n1_reading;
CREATE POLICY "Public read grammar_n1_reading" ON grammar_n1_reading FOR SELECT USING (true);

INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (1, 1, 'Thời điểm – Liên tiếp – Bối cảnh', '～が早', 'Vừa mới … thì lập tức …
★', 'Hai hành động gần như đồng thời; nhấn mạnh tốc độ, vế sau là sự việc thực tế đã xảy
ra.', 'V 辞書形 ＋ が早
いか
V た形 ＋ が早
いか', 'Diễn tả ngay khi hành động A vừa xảy ra (thậm chí chưa kịp xong) thì B đã xảy ra. Thường dùng để
miêu tả sự việc trong quá khứ hoặc một thói quen, nhấn mạnh rằng B diễn ra nhanh đến mức đáng
ngạc nhiên.', '[{"jp": "① 息子は家に帰ってくるが早", "vi": "いか、かばんを放 り出 して遊びに行った。 → Con trai tôi vừa về đến nhà đã quẳng cặp sách rồi chạy đi chơi."}, {"jp": "② ベルが鳴るが早", "vi": "いか、生徒たちは教室を飛び出した。 → Chuông vừa reo là học sinh đã lao ra khỏi lớp."}, {"jp": "③ 彼は給料をもらうが早", "vi": "いか、全部使ってしまう。 → Anh ta cứ vừa nhận lương là tiêu sạch."}, {"jp": "④ シャッターが上がるが早", "vi": "いか、客が店内になだれ込 んだ。 → Cửa cuốn vừa kéo lên là khách đã ùa vào trong tiệm."}]'::jsonb, '⇄  ～たとたん(に)    N3
B xảy ra ngay sau A và thường là điều bất ngờ ngoài ý muốn. 「が早
いか」 nhấn mạnh tốc độ, sắc
thái văn viết, cứng hơn.
⇄  ～次第    N2
「ngay sau khi … thì sẽ」, hướng về tương lai, vế sau là ý chí hoặc yêu cầu (分かり次第ご連絡しま
す). 「が早
いか」 không dùng vế sau ý chí.
⇄  ～かと思うと    N2
Vế sau là sự việc bất ngờ, chủ thể không phải người nói; gần nghĩa nhưng 「が早
いか」 trang trọng
và nhấn mạnh tốc độ hơn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (2, 1, 'Thời điểm – Liên tiếp – Bối cảnh', '～や否', 'Vừa … thì ngay lập tức …
★', 'B là phản ứng tức thì trước A; văn viết, trang trọng.', 'V 辞書形 ＋ や否
や
V 辞書形 ＋ や', 'Ngay khi A xảy ra thì B xảy ra, B thường là phản ứng trực tiếp đối với A. Đây là cách nói văn viết,
hay gặp trong báo chí, tiểu thuyết. Dạng rút gọn 「～や」 còn cứng hơn.', '[{"jp": "① 彼女はその知らせを聞くや否", "vi": "や、泣き崩れた。 → Vừa nghe tin ấy, cô ấy liền khóc ngất."}, {"jp": "② 新製品は発売されるや否", "vi": "や、たちまち売り切れた。 → Sản phẩm mới vừa được bán ra là đã hết sạch ngay."}, {"jp": "③ 犯人は警官の姿を見るや、一目散", "vi": "に逃 げ出 した。 → Thủ phạm vừa thấy bóng cảnh sát là chạy biến."}]'::jsonb, '⇄  ～とすぐ(に)    N4
Trung tính, vế sau có thể là ý chí (家に帰るとすぐ宿題をしよう). 「や否
や」 không dùng vế sau ý chí,
mệnh lệnh.
⇄  ～たとたん    N3
Nhấn mạnh sự bất ngờ; 「や否
や」 trang trọng hơn và thường diễn tả phản ứng chủ động trước A.
⇄  ～が早
いか    N1
Rất gần nghĩa. 「が早
いか」 nhấn mạnh ''nhanh đến mức'', 「や否
や」 nhấn mạnh ''phản ứng tức thì''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (3, 1, 'Thời điểm – Liên tiếp – Bối cảnh', '～なり', 'Vừa … xong là liền …
★', 'Cùng một chủ ngữ; hành động sau thường bất ngờ, khác thường.', 'V 辞書形 ＋ なり', 'Ngay sau khi làm A, người đó liền làm B, và B thường khiến người xung quanh bất ngờ. Chủ ngữ
của hai vế bắt buộc là một và thường là ngôi thứ ba.', '[{"jp": "① 父は部屋に入ってくるなり、大声で怒鳴り始めた。", "vi": "Bố vừa bước vào phòng là bắt đầu quát ầm lên."}, {"jp": "② 彼女は私の顔を見るなり、わっと泣き出した。", "vi": "Cô ấy vừa nhìn thấy mặt tôi liền òa khóc."}, {"jp": "③ 夫は帰宅するなり、ソファに倒れ込んで寝てしまった。", "vi": "Chồng tôi vừa về đến nhà đã đổ vật xuống sofa ngủ mất."}]'::jsonb, '⇄  ～たとたん    N3
Chủ ngữ hai vế có thể khác nhau (ドアを開けたとたん、猫が飛び込んできた). 「なり」 bắt buộc
cùng chủ ngữ.
⇄  ～や否
や    N1
Chủ ngữ hai vế có thể khác nhau; 「なり」 thì không.
⇄  ～たなり    N1
Khác nghĩa hoàn toàn: ''để nguyên như thế rồi không …'' (出かけたなり帰ってこない).', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (4, 1, 'Thời điểm – Liên tiếp – Bối cảnh', '～そばから', 'Vừa … xong thì lại …
★', 'Việc lặp đi lặp lại, công sức vừa bỏ ra liền bị xóa; sắc thái chán nản.', 'V 辞書形 ＋ そばから
V た形 ＋ そばから', 'Ngay sau khi làm A thì B xảy ra, khiến A trở nên vô ích, và chuyện này lặp lại nhiều lần. Người nói
thường cảm thấy bực bội, bất lực.', '[{"jp": "① 子どもたちは、片付けるそばから部屋を散らかしていく。", "vi": "Tôi vừa dọn xong là bọn trẻ lại bày bừa ra."}, {"jp": "② 年のせいか、聞いたそばから忘れてしまう。", "vi": "Có lẽ do tuổi tác, nghe xong là quên ngay."}, {"jp": "③ 雪かきをするそばから、また雪が積もっていく。", "vi": "Vừa xúc tuyết xong thì tuyết lại phủ dày."}]'::jsonb, '⇄  ～たとたん    N3
Chỉ một lần duy nhất. 「そばから」 diễn tả việc lặp đi lặp lại.
⇄  ～が早
いか    N1
Một sự việc cụ thể, nhấn mạnh tốc độ. 「そばから」 nhấn mạnh cảm giác ''công cốc''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (5, 1, 'Thời điểm – Liên tiếp – Bối cảnh', '～てからというもの', 'Kể từ khi … thì (đã thay đổi hẳn)
★', 'Mốc A gây ra thay đổi lớn, trạng thái mới kéo dài đến hiện tại.', 'V て ＋ からというもの', 'Lấy sự kiện A làm mốc, sau đó tình trạng thay đổi rõ rệt và tiếp tục kéo dài. Người nói thường mang
cảm xúc mạnh (ngạc nhiên, cảm khái) về sự thay đổi đó.', '[{"jp": "① 子どもが生まれてからというもの、夫はお酒をやめて早く帰るようになった。", "vi": "Từ khi con chào đời, chồng tôi bỏ rượu và về nhà sớm hẳn."}, {"jp": "② 日本に来てからというもの、毎日が驚きの連続だ。", "vi": "Kể từ khi đến Nhật, mỗi ngày đều là chuỗi bất ngờ."}, {"jp": "③ 祖父を亡くしてからというもの、祖母はすっかり元気をなくしてしまった。", "vi": "Từ khi mất ông, bà tôi suy sụp hẳn."}]'::jsonb, '⇄  ～てから    N5
Chỉ thứ tự trước sau. 「からというもの」 nhấn mạnh thay đổi lớn và kéo dài.
⇄  ～て以来    N2
''Từ khi … đến nay'', mang tính khách quan; 「からというもの」 đậm cảm xúc hơn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (6, 1, 'Thời điểm – Liên tiếp – Bối cảnh', '～を皮切', 'Bắt đầu từ … rồi tiếp nối, lan rộng
★', 'A là điểm khởi đầu, sau đó hàng loạt sự việc cùng loại phát triển mạnh.', 'N ＋ を皮切
りに(して)
N ＋ を皮切
りとして', 'A là cái đầu tiên trong một chuỗi sự việc cùng loại, sau A thì các sự việc tiếp theo diễn ra liên tục, sôi
động, lan rộng.', '[{"jp": "① このバンドは、東京公演を皮切", "vi": "りに全国ツアーを開始する。 → Ban nhạc này khởi động tour diễn toàn quốc, mở màn bằng đêm diễn ở Tokyo."}, {"jp": "② 彼の発言", "vi": "を皮切 りに、参加者から次々と反対意見が出た。 → Mở đầu bằng phát biểu của anh ấy, các ý kiến phản đối lần lượt nổ ra."}, {"jp": "③ 駅前の店を皮切", "vi": "りに、その会社は市内に十店舗を展開した。 → Khởi đầu từ cửa hàng trước ga, công ty đó đã mở 10 chi nhánh trong thành phố."}]'::jsonb, '⇄  ～から    N5
Chỉ điểm bắt đầu đơn thuần. 「皮切
りに」 nhấn mạnh sự phát triển, lan rộng sau đó.
⇄  ～をきっかけに    N2
A là nguyên nhân, cơ hội dẫn đến thay đổi. 「皮切
りに」: A là cái đầu tiên trong chuỗi sự việc cùng
loại.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (7, 1, 'Thời điểm – Liên tiếp – Bối cảnh', '～を限', 'Kể từ … sẽ chấm dứt / Dốc hết (sức)
★', 'Lấy mốc thời gian làm điểm kết thúc của một việc vốn đang kéo dài.', 'N(thời gian) ＋ を限
りに', 'Việc vẫn đang diễn ra sẽ kết thúc tại mốc A, sau đó không còn nữa. Ngoài ra, 「声を限
りに」 là
thành ngữ nghĩa là ''gào hết sức''.', '[{"jp": "① 本日を限", "vi": "りに、この店は閉店いたします。 → Hôm nay là ngày cuối cùng, cửa hàng sẽ đóng cửa."}, {"jp": "② 今年度を限", "vi": "りに、彼は現役を引退する。 → Hết năm tài khóa này, anh ấy sẽ giải nghệ."}, {"jp": "③ 今日を限", "vi": "りにたばこをやめる。 → Kể từ hôm nay tôi bỏ thuốc lá."}, {"jp": "④ 遭難", "vi": "者は声を限 りに助けを求めた。 → Người gặp nạn đã gào hết sức kêu cứu."}]'::jsonb, '⇄  ～まで(で)    N5
Chỉ giới hạn. 「を限
りに」 trang trọng, nhấn mạnh sự chấm dứt hoàn toàn.
⇄  ～をもって    N1
Cũng chỉ mốc kết thúc nhưng mang tính thông báo chính thức; 「を限
りに」 có sắc thái ''lần cuối, từ
nay không còn''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (8, 1, 'Thời điểm – Liên tiếp – Bối cảnh', '～をもって', '(1) Lấy mốc … (2) Bằng, với (phương tiện)
★', 'Từ trang trọng dùng trong thông báo, văn bản chính thức.', 'N ＋ をもって
N ＋ をもちまして (lịch sự hơn)', 'Nghĩa (1): chỉ thời điểm kết thúc hoặc bắt đầu, dùng trong thông báo, nghi lễ. Nghĩa (2): chỉ phương
tiện, cách thức, thường đi với danh từ trừu tượng.', '[{"jp": "① 本日の営業は午後8 時をもちまして終了いたします。", "vi": "Việc kinh doanh hôm nay sẽ kết thúc vào lúc 8 giờ tối."}, {"jp": "② 以上をもちまして、本日の式典を閉会いたします。", "vi": "Với những nội dung trên, chúng tôi xin bế mạc buổi lễ hôm nay."}, {"jp": "③ 合否の結果は、書面をもってお知らせします。", "vi": "Kết quả đỗ trượt sẽ được thông báo bằng văn bản."}, {"jp": "④ 彼は誠意をもって謝罪した。", "vi": "Anh ấy đã xin lỗi bằng tất cả thành ý."}]'::jsonb, '⇄  ～で    N5
Chỉ thời điểm, phương tiện. 「をもって」 là phiên bản trang trọng.
⇄  ～によって    N3
''Bằng (phương pháp)''; 「をもって」 trang trọng hơn, hay đi với danh từ trừu tượng (誠意・書面・実
力).
⇄  ～を限
りに    N1
Xem mục 7: 「を限
りに」 nhấn mạnh ''lần cuối''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (9, 1, 'Thời điểm – Liên tiếp – Bối cảnh', '～にあって', 'Trong (hoàn cảnh, thời đại, cương vị) …
★', 'Nhấn mạnh hoàn cảnh đặc biệt; 「にあっても」 = dù ở hoàn cảnh đó vẫn …', 'N ＋ にあって／にあっては／にあっても', 'Chỉ hoàn cảnh, thời đại, vị trí đặc biệt mà người hoặc sự vật đang ở. 「にあっては」 nhấn mạnh
''chính vì ở đó nên …'', còn 「にあっても」 mang nghĩa nghịch tiếp ''dù ở đó vẫn …''.', '[{"jp": "① 不況", "vi": "下にあって、この会社は売り上げを伸ばし続けている。 → Trong bối cảnh suy thoái, công ty này vẫn tiếp tục tăng doanh thu."}, {"jp": "② 社長という立場にあっては、軽率", "vi": "な発言 は許されない。 → Ở cương vị giám đốc thì không được phép phát ngôn khinh suất."}, {"jp": "③ 彼は苦境にあっても、決して笑顔を忘れなかった。", "vi": "Dù ở trong nghịch cảnh, anh ấy chưa bao giờ quên nụ cười."}]'::jsonb, '⇄  ～で    N5
Chỉ nơi chốn, bối cảnh trung tính.
⇄  ～において    N2
Dùng cho địa điểm, lĩnh vực (会議において). 「にあって」 nhấn mạnh tính đặc biệt của hoàn cảnh.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (10, 1, 'Thời điểm – Liên tiếp – Bối cảnh', '～につけ', '(1) Mỗi khi … là lại … (2) Dù … hay … đều
★', 'Mỗi lần gặp kích thích A, cảm xúc hoặc suy nghĩ B tự nhiên trỗi dậy.', 'V 辞書形 ＋ につけ
A／V ＋ につけ ＋ A／V ＋ につけ
何かにつけ', 'Nghĩa (1): mỗi khi nhìn, nghe, nghĩ về A thì tự nhiên nảy sinh cảm xúc B. Nghĩa (2): 「～につけ～に
つけ」 nghĩa là ''dù trường hợp nào thì cũng''.', '[{"jp": "① この写真を見るにつけ、故郷の家族を思い出す。", "vi": "Mỗi lần nhìn tấm ảnh này tôi lại nhớ gia đình ở quê."}, {"jp": "② 彼の活躍を聞くにつけ、自分も頑張らねばと思う。", "vi": "Mỗi khi nghe tin anh ấy thành công, tôi lại nghĩ mình cũng phải cố gắng."}, {"jp": "③ 嬉しいにつけ悲しいにつけ、母はいつも私のそばにいてくれた。", "vi": "Dù lúc vui hay lúc buồn, mẹ luôn ở bên cạnh tôi."}, {"jp": "④ 何かにつけ、彼は文句を言う。", "vi": "Hễ có chuyện gì là anh ta lại phàn nàn."}]'::jsonb, '⇄  ～たびに    N3
''Mỗi lần'' khách quan, vế sau là bất kỳ sự việc nào. 「につけ」 vế sau là cảm xúc, suy nghĩ tự phát (思
い出す・思う・感じる).
⇄  ～にしても～にしても    N2
Gần nghĩa (2); 「につけ～につけ」 mang tính thành ngữ hơn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (11, 2, 'Không chỉ... mà còn – Song song – Kết hợp', '～もさることながら', 'A thì đã đành, nhưng B còn hơn thế
★', 'Công nhận A, nhưng trọng tâm đặt vào B, thứ còn đáng nói hơn.', 'N ＋ もさることながら', 'Người nói thừa nhận A là quan trọng hoặc đáng khen, nhưng muốn nhấn mạnh B còn đáng chú ý
hơn nữa. Thường dùng trong đánh giá tích cực hoặc trung tính.', '[{"jp": "① この店は、料理の味もさることながら、店員のサービスが素晴らしい。", "vi": "Quán này, hương vị món ăn thì khỏi bàn, nhưng dịch vụ của nhân viên còn tuyệt vời hơn."}, {"jp": "② 彼の作品は、デザインもさることながら、使いやすさが高く評価されている。", "vi": "Sản phẩm của anh ấy, thiết kế thì đã đành, tính dễ sử dụng còn được đánh giá rất cao."}, {"jp": "③ 試験に合格するには、努力もさることながら、効率", "vi": "的な勉強法が大切だ。 → Để đỗ kỳ thi, nỗ lực là đương nhiên, nhưng phương pháp học hiệu quả còn quan trọng hơn."}]'::jsonb, '⇄  ～だけでなく    N3
Liệt kê ngang hàng. 「もさることながら」 dồn trọng tâm vào B.
⇄  ～はもちろん    N2
A là đương nhiên, B cũng vậy, trọng tâm cân bằng. 「もさることながら」 trang trọng và nghiêng hẳn
về B.
⇄  ～はおろか    N1
Thường dùng cho vế phủ định, tiêu cực; 「もさることながら」 thường dùng khi đánh giá tích cực.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (12, 2, 'Không chỉ... mà còn – Song song – Kết hợp', '～はおろか', 'Đừng nói A, ngay cả B cũng (không) …
★', 'A là mức hiển nhiên; ngay cả B ở mức cực đoan cũng … (thường phủ định, bất mãn).', 'N ＋ はおろか', 'A thì đương nhiên rồi, ngay cả B (mức độ thấp hơn hoặc cực đoan hơn) cũng như vậy. Thường dùng
với câu phủ định và thể hiện sự bất mãn, ngạc nhiên.', '[{"jp": "① 忙しくて、旅行はおろか、近所の散歩さえできない。", "vi": "Bận đến mức đừng nói đi du lịch, ngay cả đi dạo quanh nhà cũng không được."}, {"jp": "② 彼は漢字はおろか、ひらがなも書けない。", "vi": "Anh ta đừng nói chữ Hán, đến chữ hiragana còn không viết được."}, {"jp": "③ 事故の後、彼は歩くことはおろか、立つことすらできなかった。", "vi": "Sau tai nạn, anh ấy đừng nói là đi, ngay cả đứng cũng không được."}]'::jsonb, '⇄  ～どころか    N2
Có thể dùng với nghĩa đảo ngược (''không những không A mà ngược lại B''). 「はおろか」 chỉ dùng
cho mức độ tăng dần, không đổi chiều ý nghĩa.
⇄  ～はもちろん    N2
Trung tính, dùng được cả tích cực. 「はおろか」 thường mang sắc thái tiêu cực.
⇄  ～さえ／～も    N3
Thường đi kèm ở vế sau của 「はおろか」.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (13, 2, 'Không chỉ... mà còn – Song song – Kết hợp', '～にとどまらず', 'Không chỉ dừng lại ở … mà còn lan rộng
★', 'Phạm vi của sự việc vượt ra ngoài A.', 'N ＋ にとどまらず', 'Sự việc không chỉ giới hạn trong phạm vi A mà còn mở rộng ra phạm vi lớn hơn. Danh từ đi trước
thường là một phạm vi về địa lý, lĩnh vực hoặc thời gian.', '[{"jp": "① 環境問題は一国にとどまらず、世界全体の問題だ。", "vi": "Vấn đề môi trường không chỉ dừng lại ở một quốc gia mà là vấn đề của toàn thế giới."}, {"jp": "② その歌手の人気は国内にとどまらず、アジア各国に広がっている。", "vi": "Sự nổi tiếng của ca sĩ đó không chỉ trong nước mà lan khắp các nước châu Á."}, {"jp": "③ 被害は農作物にとどまらず、住宅にまで及", "vi": "んだ。 → Thiệt hại không chỉ ở nông sản mà còn lan đến cả nhà cửa."}]'::jsonb, '⇄  ～だけでなく    N3
Liệt kê đơn thuần; 「にとどまらず」 nhấn mạnh việc vượt qua giới hạn phạm vi.
⇄  ～ばかりか    N2
Thường kèm cảm xúc ngạc nhiên; 「にとどまらず」 thiên về phạm vi (地域・分野).', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (14, 2, 'Không chỉ... mà còn – Song song – Kết hợp', 'ただ～のみならず', 'Không chỉ đơn thuần … mà còn …
★', 'Phiên bản văn viết của 「だけでなく」; 「ただ」 tăng sắc thái nhấn mạnh.', '(ただ) N／普通形 ＋ のみならず
N である ＋ のみならず
ただ～のみ (= chỉ)', '「のみ」 là cách nói văn viết của 「だけ」, nên 「のみならず」 tương đương 「だけでなく」.
Thêm 「ただ」 ở đầu để nhấn mạnh. Riêng 「ただ～のみ」 nghĩa là ''chỉ có …''.', '[{"jp": "① この問題は、ただ一企業のみならず、業界全体に関わる。", "vi": "Vấn đề này không chỉ của riêng một doanh nghiệp mà liên quan đến toàn ngành."}, {"jp": "② 彼はただ優秀であるのみならず、人柄", "vi": "も素晴らしい。 → Anh ấy không chỉ giỏi mà nhân cách cũng tuyệt vời."}, {"jp": "③ やるべきことはやった。今はただ結果を待つのみだ。", "vi": "Việc cần làm đã làm rồi. Giờ chỉ còn chờ kết quả."}]'::jsonb, '⇄  ～だけでなく    N3
Văn nói; 「のみならず」 văn viết.
⇄  ～ばかりでなく    N3
Tương tự 「だけでなく」.
⇄  ～だけ    N5
「ただ～のみ」 là cách nói trang trọng của 「～だけ」.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (15, 2, 'Không chỉ... mà còn – Song song – Kết hợp', 'ひとり～だけでなく', 'Không chỉ riêng … (mà cả tập thể)
★', 'Vấn đề không thuộc riêng một cá thể mà liên quan đến phạm vi rộng hơn.', 'ひとり N ＋ だけでなく／のみならず
ひとり N ＋ だけの問題ではない', '「ひとり」 ở đây nghĩa là ''chỉ riêng'', dùng để đặt một cá nhân, tổ chức hay quốc gia đối lập với tổng
thể. Thường dùng khi bàn về các vấn đề xã hội.', '[{"jp": "① 少子化は、ひとり日本だけの問題ではない。", "vi": "Tỉ lệ sinh giảm không phải là vấn đề của riêng Nhật Bản."}, {"jp": "② 交通安全は、ひとりドライバーのみならず、歩行者も意識すべきことだ。", "vi": "An toàn giao thông không chỉ riêng tài xế mà cả người đi bộ cũng phải ý thức."}, {"jp": "③ この事件は、ひとり学校だけでなく、地域社会全体で考えるべきだ。", "vi": "Vụ việc này không chỉ riêng nhà trường mà cả cộng đồng phải cùng suy nghĩ."}]'::jsonb, '⇄  ～だけでなく    N3
Không có 「ひとり」 thì trung tính; 「ひとり」 nhấn mạnh ''một cá thể'' so với ''tổng thể''.
⇄  ただ～のみならず    N1
Gần nghĩa; 「ひとり」 thường đi với danh từ chỉ người, tổ chức, quốc gia.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (16, 2, 'Không chỉ... mà còn – Song song – Kết hợp', '～と相', 'Kết hợp với …, cộng hưởng với …
★', 'Hai yếu tố cộng hưởng, tạo hiệu quả lớn hơn từng yếu tố riêng lẻ.', 'N ＋ と相
まって
N と N が相
まって', 'Yếu tố A và B tác động lẫn nhau, làm cho kết quả trở nên mạnh mẽ hơn. Kết quả có thể tích cực
hoặc tiêu cực.', '[{"jp": "① 美しい景色と相", "vi": "まって、その料理は一層おいしく感じられた。 → Cộng hưởng với phong cảnh đẹp, món ăn đó càng thấy ngon hơn."}, {"jp": "② 円安と観光ブームが相", "vi": "まって、外国人観光客が急増した。 → Đồng yên yếu cộng hưởng với cơn sốt du lịch khiến khách nước ngoài tăng vọt."}, {"jp": "③ 彼の努力は、生まれ持った才能と相", "vi": "まって、大きな成果 を生んだ。 → Nỗ lực của anh ấy kết hợp với tài năng bẩm sinh đã tạo nên thành quả lớn."}]'::jsonb, '⇄  ～とともに    N2
''Cùng với'', diễn ra song song. 「と相
まって」 nhấn mạnh tác động tương hỗ tạo ra kết quả.
⇄  ～に加えて    N2
Chỉ cộng thêm; 「と相
まって」 có hiệu ứng nhân lên.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (17, 2, 'Không chỉ... mà còn – Song song – Kết hợp', '～かたがた', 'Nhân tiện …, đồng thời để …
★', 'Một hành động mang hai mục đích; trang trọng, hay dùng trong thư từ.', 'N ＋ かたがた', 'Làm một việc (thường là đi thăm, gửi thư) đồng thời nhằm hai mục đích. Đây là cách nói lịch sự,
trang trọng.', '[{"jp": "① 先日のお礼かたがた、ご挨拶に伺いました。", "vi": "Tôi đến chào hỏi, nhân tiện cảm ơn về hôm trước."}, {"jp": "② 散歩かたがた、駅前の本屋に寄った。", "vi": "Tôi đi dạo, nhân tiện ghé hiệu sách trước ga."}, {"jp": "③ まずは書中にて、お礼かたがたご報告申し上げます。", "vi": "Trước hết xin gửi thư báo cáo, đồng thời gửi lời cảm ơn."}]'::jsonb, '⇄  ～ついでに    N3
Văn nói, hành động phụ mang tính tình cờ. 「かたがた」 trang trọng, cả hai mục đích đã được định
sẵn.
⇄  ～がてら    N1
Cũng là ''nhân tiện'' nhưng thân mật hơn, vế sau thường là động từ di chuyển.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (18, 2, 'Không chỉ... mà còn – Song song – Kết hợp', '～かたわら', 'Bên cạnh (công việc chính), còn làm …
★', 'Song song việc chính và việc phụ trong một thời gian dài.', 'V 辞書形 ＋ かたわら
N の ＋ かたわら', 'Vừa làm công việc chính A, vừa làm thêm hoạt động B. Cả hai đều diễn ra trong một khoảng thời
gian dài của cuộc sống, không phải một lần.', '[{"jp": "① 彼は会社勤めのかたわら、小説を書いている。", "vi": "Bên cạnh công việc ở công ty, anh ấy còn viết tiểu thuyết."}, {"jp": "② 母は家事のかたわら、地域のボランティア活動にも参加している。", "vi": "Ngoài việc nhà, mẹ tôi còn tham gia hoạt động tình nguyện ở địa phương."}, {"jp": "③ 彼女は大学で教えるかたわら、通訳としても活躍している。", "vi": "Bên cạnh việc giảng dạy ở đại học, cô ấy còn làm phiên dịch rất tích cực."}]'::jsonb, '⇄  ～ながら    N4
Hai hành động diễn ra cùng lúc trong thời gian ngắn. 「かたわら」 là hai hoạt động lâu dài.
⇄  ～一方で    N2
Nêu hai mặt đối lập; 「かたわら」 là làm thêm một việc phụ.
⇄  ～がてら    N1
Một lần, nhân tiện; 「かたわら」 kéo dài.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (19, 2, 'Không chỉ... mà còn – Song song – Kết hợp', '～がてら', 'Nhân tiện …, tranh thủ …
★', 'Làm A đồng thời tranh thủ làm B, vế sau thường là hành động đi lại.', 'V ます ＋ がてら
N ＋ がてら', 'Khi làm A thì tranh thủ làm luôn B. Vế sau thường là động từ di chuyển như 行く・来る・歩く・寄
る.', '[{"jp": "① 散歩がてら、コンビニまで牛乳を買いに行った。", "vi": "Tôi đi dạo, tiện thể ra cửa hàng tiện lợi mua sữa."}, {"jp": "② 駅まで友達を送りがてら、本屋に寄ってきた。", "vi": "Tiễn bạn ra ga, nhân tiện tôi ghé hiệu sách."}, {"jp": "③ 花見がてら、久しぶりに実家", "vi": "に帰った。 → Nhân dịp đi ngắm hoa, tôi về thăm nhà sau một thời gian dài."}]'::jsonb, '⇄  ～ついでに    N3
Hành động phụ phát sinh nhờ hành động chính. Với 「がてら」, cả hai việc đều có chủ đích.
⇄  ～かたがた    N1
Trang trọng hơn, dùng trong thư từ.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (20, 2, 'Không chỉ... mà còn – Song song – Kết hợp', '～にもまして', 'Hơn cả …
★', 'A vốn đã ở mức cao, B còn cao hơn nữa.', 'N ＋ にもまして
何にもまして／いつにもまして／誰にもまして', 'Dùng để so sánh và nhấn mạnh: A vốn đã ở mức đáng kể, nhưng B còn vượt hơn. Các cụm 「何に
もまして」 (hơn hết thảy) và 「いつにもまして」 (hơn mọi khi) rất hay gặp.', '[{"jp": "① 今年の夏は、去年にもまして暑い。", "vi": "Mùa hè năm nay còn nóng hơn cả năm ngoái."}, {"jp": "② 何にもまして大切なのは、健康だ。", "vi": "Điều quan trọng hơn hết thảy chính là sức khỏe."}, {"jp": "③ 試験前の彼は、いつにもまして真剣な顔をしていた。", "vi": "Trước kỳ thi, anh ấy có vẻ mặt nghiêm túc hơn mọi khi."}]'::jsonb, '⇄  ～より    N5
So sánh trung tính. 「にもまして」 hàm ý A vốn đã cao, B còn hơn.
⇄  ～以上に    N2
Gần nghĩa; 「にもまして」 văn viết hơn, hay đi với 何・いつ・誰.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (21, 3, 'Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê', '～すら／～ですら', 'Ngay cả … (cũng)
★', 'Đưa ra ví dụ cực đoan, ngầm ý ''huống chi những thứ khác''.', 'N (＋助詞) ＋ すら
N ＋ ですら', 'Nêu một ví dụ ở mức cực đoan (dễ nhất hoặc khó nhất) để ngầm nói rằng những trường hợp khác
càng như vậy. Văn viết, sắc thái cứng hơn 「さえ」.', '[{"jp": "① 疲れ果", "vi": "てて、立っていることすらできなかった。 → Mệt lả đến mức ngay cả đứng cũng không nổi."}, {"jp": "② 専門家ですら、この現象を説明できない。", "vi": "Ngay cả chuyên gia cũng không giải thích được hiện tượng này."}, {"jp": "③ 彼は親にすら本当のことを話さなかった。", "vi": "Anh ta ngay cả với bố mẹ cũng không nói thật."}]'::jsonb, '⇄  ～さえ／～でさえ    N3
Nghĩa gần như giống nhau. 「すら」 văn viết, cứng hơn. 「さえ」 còn có mẫu 「さえ～ば」 (chỉ
cần … là), 「すら」 không có.
⇄  ～も    N5
Trung tính, không nhấn mạnh tính cực đoan.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (22, 3, 'Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê', '～だに', 'Chỉ cần … thôi cũng đã … / ngay cả … cũng không
★', '(1) Chỉ nghĩ hay nghe thôi đã thấy … (2) 「～だにしない」: ngay cả … cũng không.', 'V 辞書形 ＋ だに (想像する・考える・聞く・思う)
N ＋ だにしない (微動
だにしない・一顧
だにしない)
夢にだに思わない', 'Nghĩa (1): chỉ cần tưởng tượng hoặc nghe thôi đã thấy sợ hãi, đau lòng. Nghĩa (2): dạng 「N だにし
ない」 nghĩa là ''không hề …''. Cách kết hợp rất hạn chế, gần như là thành ngữ.', '[{"jp": "① 地震で家が倒れるなんて、想像するだに恐ろしい。", "vi": "Nhà sập vì động đất ư, chỉ tưởng tượng thôi đã thấy sợ."}, {"jp": "② あの事故のことは、思い出すだに胸が痛む。", "vi": "Chuyện tai nạn đó, chỉ nhớ lại thôi đã thấy đau lòng."}, {"jp": "③ 彼が優勝するとは、夢にだに思わなかった。", "vi": "Tôi chưa từng mơ đến việc anh ấy vô địch."}, {"jp": "④ 兵士", "vi": "たちは微動 だにしなかった。 → Những người lính không hề nhúc nhích."}]'::jsonb, '⇄  ～だけで    N4
''Chỉ cần … là'', trung tính. 「だに」 văn viết, chỉ đi với một số động từ.
⇄  ～さえ／～すら    N3／N1
「～だにしない」 gần với 「さえしない」 nhưng mang tính thành ngữ.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (23, 3, 'Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê', '～たりとも', 'Dù chỉ một … cũng không …
★', 'Phủ định tuyệt đối, nhấn mạnh đơn vị nhỏ nhất; hay đi với ý chí, cấm đoán.', '一 ＋ 助数詞 ＋ たりとも ～ない', 'Nhấn mạnh rằng ngay cả số lượng nhỏ nhất cũng không được phép, không thể. Thường gặp trong
câu thể hiện ý chí mạnh hoặc lệnh cấm.', '[{"jp": "① 試験まであと一週間だ。一日たりとも無駄にはできない。", "vi": "Còn một tuần nữa là thi. Dù một ngày cũng không thể lãng phí."}, {"jp": "② 水は貴重だから、一滴たりとも無駄にするな。", "vi": "Nước quý lắm, dù một giọt cũng không được lãng phí."}, {"jp": "③ 一瞬たりとも気を抜いてはいけない。", "vi": "Dù chỉ một giây cũng không được lơ là."}]'::jsonb, '⇄  一～も～ない    N4
(一日も休まない) trung tính. 「たりとも」 nhấn mạnh hơn, văn viết.
⇄  一～として～ない    N1
Thường miêu tả sự thật khách quan (一人として来なかった); 「たりとも」 thiên về ý chí, cấm đoán.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (24, 3, 'Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê', '～にして', '(1) Phải là … mới (2) Ngay cả … (3) Vừa là … (4) Chỉ trong …
★', 'N là mức độ đặc biệt cao hoặc hiếm; cần đọc ngữ cảnh để chọn nghĩa.', 'N ＋ にして
N ＋ にしてはじめて
一瞬にして／一夜にして', 'Mẫu nhiều nghĩa. Hay gặp nhất là 「N にしてはじめて」 (phải là N mới …), 「年齢＋にして」 (đến
tuổi … mới), 「N にして」 (ngay cả N cũng …), và 「一瞬にして」 (chỉ trong chớp mắt).', '[{"jp": "① この難しい手術は、ベテランの彼にしてはじめて可能なことだ。", "vi": "Ca phẫu thuật khó này phải là người dày dạn như anh ấy mới làm được."}, {"jp": "② 40 歳にしてようやく自分の店を持つことができた。", "vi": "Đến 40 tuổi tôi mới có được cửa hàng của riêng mình."}, {"jp": "③ 名人にしてこのような失敗をすることがある。", "vi": "Ngay cả bậc thầy cũng có lúc thất bại như thế này."}, {"jp": "④ 彼は医者にして作家でもある。", "vi": "Ông ấy vừa là bác sĩ vừa là nhà văn."}, {"jp": "⑤ 家は一瞬にして炎に包まれた。", "vi": "Ngôi nhà chỉ trong chớp mắt đã chìm trong biển lửa."}]'::jsonb, '⇄  ～でさえ    N3
Gần với nghĩa (2); 「にして」 trang trọng hơn.
⇄  ～てはじめて    N2
''Phải … mới'' đi với động từ; 「にしてはじめて」 đi với danh từ chỉ người hoặc tuổi.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (25, 3, 'Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê', '～からある／～からする／～からの', 'Đến tận …, có tới …
★', 'Nhấn mạnh con số rất lớn, hàm ý ''ít nhất cũng phải …''.', '数量 ＋ からある (dài, nặng)
金額 ＋ からする (giá tiền)
数量 ＋ からの ＋ N (số người, số lượng)', 'Người nói ngạc nhiên trước một con số lớn. Dạng dùng tùy theo loại số: 「からある」 cho kích
thước, trọng lượng; 「からする」 cho giá tiền; 「からの」 thường cho số người.', '[{"jp": "① 彼は100 キロからある荷物を一人で運んだ。", "vi": "Anh ấy một mình khiêng kiện hàng nặng tới cả trăm ký."}, {"jp": "② 彼女は100 万円からするバッグを買った。", "vi": "Cô ta mua chiếc túi giá tới cả triệu yên."}, {"jp": "③ コンサートには5 万人からの観客が集まった。", "vi": "Có đến hơn 5 vạn khán giả tụ tập tại buổi hòa nhạc."}]'::jsonb, '⇄  ～も    N4
(100 キロも) nhấn mạnh nhiều; 「からある」 mạnh hơn, văn viết.
⇄  ～以上    N4
Khách quan; 「からある」 có cảm xúc ngạc nhiên.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (26, 3, 'Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê', '一～として～ない', 'Không một … nào
★', 'Phủ định toàn bộ, thiên về miêu tả sự thật.', '一人／一つ／一日／一度 ＋ として ＋ ～ない
誰一人として／何一つとして', 'Nhấn mạnh rằng không có lấy một trường hợp nào. Thường dùng để miêu tả sự thật khách quan,
văn viết.', '[{"jp": "① 会議では、誰一人として反対しなかった。", "vi": "Trong cuộc họp, không một ai phản đối."}, {"jp": "② この世に一つとして同じ指紋はない。", "vi": "Trên đời này không có hai dấu vân tay nào giống nhau."}, {"jp": "③ 彼は一日として休まず練習を続けた。", "vi": "Anh ấy luyện tập liên tục, không nghỉ lấy một ngày."}]'::jsonb, '⇄  一～も～ない    N4
Trung tính; 「として」 nhấn mạnh hơn, văn viết.
⇄  一～たりとも～ない    N1
「たりとも」 thiên về ý chí, cấm đoán; 「として」 thiên về miêu tả sự thật.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (27, 3, 'Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê', '～であれ～であれ', 'Dù là A hay B thì cũng … / Dù là … đi nữa
★', 'Không phân biệt trường hợp nào, kết luận vẫn như nhau.', 'N ＋ であれ ＋ N ＋ であれ
疑問詞 ＋ であれ (何であれ・誰であれ)', 'Đưa ra các trường hợp khác nhau và khẳng định kết luận ở vế sau đúng với tất cả. Dạng dùng với
từ để hỏi (何であれ) nghĩa là ''dù là gì đi nữa''.', '[{"jp": "① 大人であれ子どもであれ、ルールは守らなければならない。", "vi": "Dù là người lớn hay trẻ con thì cũng phải tuân thủ quy tắc."}, {"jp": "② 理由が何であれ、暴力", "vi": "は許されない。 → Dù lý do là gì đi nữa, bạo lực là không thể chấp nhận."}, {"jp": "③ たとえ社長であれ、規則に違反すれば処分", "vi": "される。 → Dù là giám đốc, vi phạm quy định cũng sẽ bị xử lý."}]'::jsonb, '⇄  ～でも～でも    N4
Văn nói; 「であれ」 văn viết.
⇄  ～にしても～にしても    N2
Tương tự; 「であれ」 trang trọng hơn.
⇄  ～といえども    N1
Chỉ một đối tượng vốn được kỳ vọng (''dù là bậc thầy …''); 「であれ～であれ」 liệt kê nhiều trường
hợp.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (28, 3, 'Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê', '～なり～なり', '… hay … gì đó (đưa ra lựa chọn)
★', 'Gợi ý vài lựa chọn; vế sau thường là lời khuyên, đề nghị.', 'N／V 辞書形 ＋ なり ＋ N／V 辞書形 ＋ なり', 'Đưa ra một vài phương án làm ví dụ để người nghe chọn. Vế sau thường là khuyên bảo, yêu cầu,
đề nghị.', '[{"jp": "① 分からないことがあったら、先生に聞くなり辞書で調べるなりしなさい。", "vi": "Có gì không hiểu thì hỏi thầy hay tra từ điển gì đó đi."}, {"jp": "② 休みの日は、映画を見るなり買い物に行くなりして、気分転換", "vi": "したらどう？ → Ngày nghỉ thì đi xem phim hay đi mua sắm gì đó để đổi không khí xem sao?"}, {"jp": "③ 困ったときは、親なり友達なりに相談してください。", "vi": "Khi gặp khó khăn hãy bàn với bố mẹ hay bạn bè."}]'::jsonb, '⇄  ～たり～たり    N4
Liệt kê hành động; 「なり～なり」 là đưa ra lựa chọn, thường trong lời khuyên.
⇄  ～とか～とか    N4
Liệt kê ví dụ trung tính.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (29, 3, 'Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê', '～といい～といい', 'Cả A lẫn B (đều) …
★', 'Lấy vài khía cạnh làm ví dụ để đưa ra đánh giá tổng thể (khen hoặc chê).', 'N ＋ といい ＋ N ＋ といい', 'Người nói xem xét vài khía cạnh của một đối tượng và rút ra nhận xét chung rằng khía cạnh nào
cũng vậy.', '[{"jp": "① この部屋は、広さといい日当たりといい、申", "vi": "し分 ない。 → Căn phòng này, cả độ rộng lẫn ánh nắng đều không chê vào đâu được."}, {"jp": "② 彼女は、顔といい声といい、母親にそっくりだ。", "vi": "Cô ấy, cả khuôn mặt lẫn giọng nói đều giống mẹ như đúc."}, {"jp": "③ 味といい値段といい、この店は最高だ。", "vi": "Cả hương vị lẫn giá cả, quán này đều tuyệt nhất."}]'::jsonb, '⇄  ～も～も    N5
Liệt kê đơn thuần. 「といい～といい」 kèm đánh giá chủ quan của người nói.
⇄  ～といわず～といわず    N1
Nhấn mạnh ''khắp mọi chỗ, không phân biệt''; 「といい～といい」 là ''xét khía cạnh nào cũng''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (30, 3, 'Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê', '～といわず～といわず', 'Không kể A hay B, tất cả đều …
★', 'Toàn bộ, khắp nơi, không chừa chỗ nào.', 'N ＋ といわず ＋ N ＋ といわず', 'Nêu hai ví dụ tiêu biểu để nói rằng toàn bộ đều ở trong một trạng thái nào đó. Thường miêu tả sự
thật, hay kèm sắc thái tiêu cực.', '[{"jp": "① 子どもは、顔といわず手といわず、泥だらけになって遊んでいた。", "vi": "Bọn trẻ chơi đùa, mặt mũi chân tay chỗ nào cũng lấm lem bùn đất."}, {"jp": "② 彼は昼といわず夜といわず、研究に打", "vi": "ち込 んでいる。 → Anh ấy miệt mài nghiên cứu bất kể ngày đêm."}, {"jp": "③ 家の中といわず外といわず、ゴミが散らかっている。", "vi": "Cả trong lẫn ngoài nhà, đâu đâu cũng vương vãi rác."}]'::jsonb, '⇄  ～も～も    N5
Liệt kê; 「といわず～といわず」 nhấn mạnh ''toàn bộ, không phân biệt''.
⇄  ～といい～といい    N1
Dùng để đánh giá; 「といわず～といわず」 miêu tả trạng thái bao trùm.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (31, 4, 'Giới hạn – Đặc trưng – Tư cách – Chủ đề', '～をおいて(～ない)', 'Ngoài … ra thì không có (ai/cái gì) …
★', 'Đánh giá cao: chỉ N là phù hợp nhất, không có lựa chọn nào khác.', 'N ＋ をおいて ＋ ～ない
N ＋ をおいてほかに(は)～ない', 'Khẳng định rằng ngoài N thì không có ai hoặc cái gì thích hợp bằng. Đây là cách nói đánh giá rất
cao, vế sau gần như luôn là phủ định.', '[{"jp": "① このプロジェクトのリーダーは、彼をおいてほかにいない。", "vi": "Người lãnh đạo dự án này, ngoài anh ấy ra không còn ai khác."}, {"jp": "② 日本の伝統文化を学ぶなら、京都をおいてほかにないだろう。", "vi": "Nếu học văn hóa truyền thống Nhật thì không đâu bằng Kyoto."}, {"jp": "③ 今をおいて、チャンスはない。", "vi": "Ngoài lúc này ra sẽ không còn cơ hội nào nữa."}]'::jsonb, '⇄  ～しか～ない    N4
''Chỉ có …'' trung tính, có thể mang sắc thái tiêu cực (1000 円しかない). 「をおいて」 luôn là đánh giá
cao.
⇄  ～以外に～ない    N3
Gần nghĩa nhưng khách quan; 「をおいて」 trang trọng và đề cao N.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (32, 4, 'Giới hạn – Đặc trưng – Tư cách – Chủ đề', '～ならでは(の)', 'Chỉ có ở … mới có / đặc trưng của …
★', 'Nét đặc trưng tốt đẹp mà chỉ N mới có.', 'N ＋ ならではの ＋ N
N ＋ ならでは ＋ だ／～ない', 'Khen ngợi một đặc điểm độc đáo chỉ N mới có được. Danh từ trước thường là người, vùng đất, mùa,
tổ chức.', '[{"jp": "① これは、職人ならではの技術だ。", "vi": "Đây là kỹ thuật chỉ người thợ lành nghề mới có."}, {"jp": "② 旅先では、その土地ならではの料理を楽しみたい。", "vi": "Khi đi du lịch, tôi muốn thưởng thức món ăn đặc trưng chỉ vùng đất đó mới có."}, {"jp": "③ 子どもならではの自由な発想に、大人たちは驚かされた。", "vi": "Người lớn bị bất ngờ trước lối suy nghĩ tự do chỉ trẻ con mới có."}]'::jsonb, '⇄  ～らしい    N4
''Đúng chất …'' (男らしい). 「ならでは」 nhấn mạnh sự độc nhất: ngoài N ra không đâu có.
⇄  ～だけの    N4
''Chỉ của riêng'' trung tính; 「ならでは」 luôn mang sắc thái khen.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (33, 4, 'Giới hạn – Đặc trưng – Tư cách – Chủ đề', '～きっての', 'Nhất trong (phạm vi) …
★', 'Trong phạm vi N thì đây là số một (thường dùng để khen).', 'N(phạm vi) ＋ きっての ＋ N', 'Nói rằng ai đó hoặc cái gì đó là hàng đầu trong một tập thể, tổ chức, vùng miền. Thường dùng với
danh từ chỉ người.', '[{"jp": "① 彼は社内きっての切", "vi": "れ者 だ。 → Anh ấy là người sắc sảo nhất trong công ty."}, {"jp": "② この旅館は、町きっての老舗", "vi": "として知られている。 → Lữ quán này nổi tiếng là tiệm lâu đời bậc nhất thị trấn."}, {"jp": "③ 彼女は学校きっての秀才", "vi": "だ。 → Cô ấy là học sinh xuất sắc nhất trường."}]'::jsonb, '⇄  ～で一番    N5
Trung tính, văn nói; 「きっての」 trang trọng, mang tính khen ngợi.
⇄  ～随一
の    N1
Gần nghĩa (業界随一
), 「きっての」 thường đi với danh từ chỉ tập thể (社内・町・学校).', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (34, 4, 'Giới hạn – Đặc trưng – Tư cách – Chủ đề', '～に限', 'Không chỉ riêng … (mà nơi khác cũng vậy)
★', 'Sự việc (thường tiêu cực) không chỉ xảy ra với N mà ở đâu cũng có.', 'N ＋ に限
ったことではない', 'Phủ nhận việc chỉ có N mới như vậy. Thường dùng khi nói về vấn đề, thói quen không tốt để cho
thấy nó là hiện tượng phổ biến.', '[{"jp": "① 彼の遅刻は今日に限", "vi": "ったことではない。 → Việc anh ta đến muộn không chỉ riêng hôm nay."}, {"jp": "② 人手不足は、この業界に限", "vi": "ったことではない。 → Thiếu nhân lực không chỉ riêng ngành này."}, {"jp": "③ ごみのポイ捨ては、若者に限", "vi": "ったことではない。 → Vứt rác bừa bãi không chỉ riêng giới trẻ."}]'::jsonb, '⇄  ～だけではない    N4
Trung tính. 「に限
ったことではない」 thường dùng để phê phán, nhận xét một vấn đề.
⇄  ～に限って    N2
''Riêng … thì (lại)'' (急いでいる時に限って…). Ý nghĩa gần như ngược lại.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (35, 4, 'Giới hạn – Đặc trưng – Tư cách – Chủ đề', '～たる(もの)', 'Đã là … (ở cương vị đó) thì phải …
★', 'Nêu tư cách, cương vị cao và yêu cầu hành xử tương xứng.', 'N ＋ たる ＋ もの／者 ＋ は
N ＋ たる ＋ N', 'Nói rằng người ở vị trí N cần có hành vi, phẩm chất tương xứng. Vế sau thường là 「～べきだ」
「～てはならない」. Văn viết, cứng.', '[{"jp": "① 教師たる者、生徒の手本", "vi": "とならなければならない。 → Đã là giáo viên thì phải làm gương cho học sinh."}, {"jp": "② 一国の首相たる者が、そのような発言", "vi": "をすべきではない。 → Người ở cương vị thủ tướng một nước không nên phát ngôn như vậy."}, {"jp": "③ プロたるもの、言", "vi": "い訳 をしてはいけない。 → Đã là dân chuyên nghiệp thì không được biện minh."}]'::jsonb, '⇄  ～として    N3
''Với tư cách là'', trung tính. 「たる」 nhấn mạnh phẩm giá của cương vị và đòi hỏi hành vi tương xứng.
⇄  ～からには    N2
''Một khi đã … thì phải''; 「たるもの」 đi với danh từ chỉ cương vị.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (36, 4, 'Giới hạn – Đặc trưng – Tư cách – Chủ đề', '～ともなると／～ともなれば', 'Khi đã đến (mức, vị trí, thời điểm) … thì đương nhiên …
★', 'Khi lên đến một vị trí, mức độ đặc biệt thì tình trạng cũng thay đổi tương ứng.', 'N／V 辞書形 ＋ ともなると／ともなれば', 'Khi đạt tới một giai đoạn, cương vị, thời điểm đặc biệt thì đương nhiên có tình trạng tương ứng. Vế
sau là kết quả mang tính hiển nhiên.', '[{"jp": "① 社長ともなると、休日もゆっくり休めないようだ。", "vi": "Đã là giám đốc thì có vẻ ngày nghỉ cũng không được nghỉ ngơi thong thả."}, {"jp": "② 12 月ともなれば、街はクリスマスの飾りでいっぱいになる。", "vi": "Đến tháng 12 là phố phường tràn ngập đồ trang trí Giáng sinh."}, {"jp": "③ 結婚するともなれば、いろいろと準備が必要だ。", "vi": "Một khi đã tính đến chuyện kết hôn thì cần chuẩn bị nhiều thứ."}]'::jsonb, '⇄  ～になると    N4
Chỉ sự thay đổi trung tính. 「ともなると」 nhấn mạnh tính đặc biệt của giai đoạn, vị trí đó.
⇄  ～たる(もの)    N1
Nhấn mạnh trách nhiệm phải có; 「ともなると」 nhấn mạnh trạng thái tất yếu.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (37, 4, 'Giới hạn – Đặc trưng – Tư cách – Chủ đề', '～なりに／～なりの', 'Theo cách của …, tương xứng với …
★', 'Dù có hạn chế, vẫn làm hết sức trong khả năng hoặc lập trường của mình.', 'N／普通形 ＋ なりに
N ＋ なりの ＋ N
それなりに', 'Thừa nhận N có giới hạn hoặc không hoàn hảo, nhưng trong phạm vi đó vẫn có cách làm, suy nghĩ
phù hợp riêng. 「それなりに」 nghĩa là ''ở mức tương ứng, tạm được''.', '[{"jp": "① 子どもは子どもなりに、家族のことを心配している。", "vi": "Trẻ con cũng có cách lo lắng cho gia đình theo kiểu của trẻ con."}, {"jp": "② 私なりに考えた結果、留学することにした。", "vi": "Sau khi suy nghĩ theo cách của mình, tôi đã quyết định đi du học."}, {"jp": "③ 安いホテルだが、それなりに快適だった。", "vi": "Khách sạn rẻ nhưng cũng tương đối thoải mái."}]'::jsonb, '⇄  ～らしく    N3
''Ra dáng …''; 「なりに」 nhấn mạnh giới hạn và sự cố gắng trong giới hạn đó.
⇄  ～に応じて    N2
''Tùy theo'' khách quan; 「なりに」 mang tính cá nhân.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (38, 4, 'Giới hạn – Đặc trưng – Tư cách – Chủ đề', '～あっての', 'Có … thì mới có …
★', 'A là điều kiện không thể thiếu để B tồn tại.', 'N ＋ あっての ＋ N', 'Nhấn mạnh rằng B tồn tại được là nhờ có A; nếu không có A thì B cũng không có. Thường mang
sắc thái biết ơn.', '[{"jp": "① お客様あっての商売です。", "vi": "Có khách hàng thì mới có việc kinh doanh."}, {"jp": "② 健康あっての人生だ。無理をしてはいけない。", "vi": "Có sức khỏe mới có cuộc sống. Đừng làm quá sức."}, {"jp": "③ 今の私があるのは、皆さんの支えあってのことです。", "vi": "Tôi có được ngày hôm nay là nhờ sự ủng hộ của mọi người."}]'::jsonb, '⇄  ～のおかげで    N4
''Nhờ …'' chỉ nguyên nhân tích cực. 「あっての」 nhấn mạnh A là điều kiện tiên quyết.
⇄  ～なくして(は)    N1
Cách nói từ phía phủ định: ''nếu không có A thì không có B''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (39, 4, 'Giới hạn – Đặc trưng – Tư cách – Chủ đề', '～をもってすれば／～をもってしても', 'Nếu dùng … thì (làm được) / Dù dùng … cũng (không được)
★', 'N là năng lực, phương tiện rất mạnh; 「すれば」 thì làm được, 「しても」 thì vẫn
không làm được.', 'N ＋ をもってすれば
N ＋ をもってしても', '「をもってすれば」: với năng lực N thì việc khó cũng làm được. 「をもってしても」: dù có năng
lực N mạnh như vậy cũng không làm được, nhấn mạnh độ khó.', '[{"jp": "① 彼の実力をもってすれば、優勝も夢ではない。", "vi": "Với thực lực của anh ấy thì vô địch cũng không phải là mơ."}, {"jp": "② 現代の医学をもってしても、この病気を治すことはできない。", "vi": "Dù với y học hiện đại cũng không chữa được căn bệnh này."}, {"jp": "③ 最新の技術をもってすれば、数時間で完成するだろう。", "vi": "Nếu dùng công nghệ mới nhất thì có lẽ vài giờ là xong."}]'::jsonb, '⇄  ～を使えば    N4
Trung tính. 「をもってすれば」 trang trọng và đề cao năng lực của N.
⇄  ～でも    N4
''Dù … cũng''. 「をもってしても」 nhấn mạnh N rất mạnh mà vẫn không làm được.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (40, 4, 'Giới hạn – Đặc trưng – Tư cách – Chủ đề', '～ときたら', 'Nói đến … thì (thật là …)
★', 'Nêu chủ đề kèm lời phàn nàn, chê trách.', 'N ＋ ときたら', 'Đưa một người hoặc vật thân quen lên làm chủ đề và phàn nàn về họ. Văn nói, sắc thái bất mãn.', '[{"jp": "① うちの息子ときたら、毎日ゲームばかりしている。", "vi": "Nói đến thằng con nhà tôi thì ngày nào cũng chỉ chơi game."}, {"jp": "② このパソコンときたら、すぐにフリーズする。", "vi": "Cái máy tính này thì cứ chốc chốc lại đơ."}, {"jp": "③ 最近の天気ときたら、暑かったり寒かったりで体調を崩しそうだ。", "vi": "Thời tiết dạo này thì lúc nóng lúc lạnh, sắp ốm đến nơi."}]'::jsonb, '⇄  ～は    N5
Nêu chủ đề trung tính.
⇄  ～といえば    N3
Nêu chủ đề, liên tưởng trung tính; 「ときたら」 luôn kèm sự bất mãn.
⇄  ～にいたっては    N1
Nêu ví dụ cực đoan nhất trong số những thứ tệ; 「ときたら」 chỉ nêu chủ đề để chê.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (41, 5, 'Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan', '～に即', 'Phù hợp với …, bám sát …
★', 'Căn cứ vào thực tế, sự thật hoặc quy định để hành động cho phù hợp.', 'N ＋ に即
して
N ＋ に即
した ＋ N', 'Hành động, xem xét một cách bám sát thực tế, tình hình hoặc quy định. Danh từ trước thường là 事
実・現実・実態
・状況・法律.', '[{"jp": "① 事実に即", "vi": "して報告してください。 → Hãy báo cáo đúng theo sự thật."}, {"jp": "② 現状に即", "vi": "した対策を立てる必要がある。 → Cần đề ra biện pháp phù hợp với tình hình hiện tại."}, {"jp": "③ 法律に即", "vi": "して、厳正に処分 する。 → Xử lý nghiêm minh theo đúng pháp luật."}]'::jsonb, '⇄  ～に基づいて    N3
''Dựa trên'' tài liệu, dữ liệu làm cơ sở. 「に即
して」 nhấn mạnh sự phù hợp với thực tế.
⇄  ～に沿って    N2
''Theo'' một kế hoạch, phương châm. 「に即
して」 dùng nhiều với thực tế, sự thật.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (42, 5, 'Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan', '～にのっとって', 'Tuân theo, căn cứ vào (quy tắc, truyền thống)
★', 'Làm theo đúng khuôn mẫu, quy tắc, truyền thống đã được xác lập.', 'N ＋ にのっとって／にのっとった ＋ N', 'Hành động tuân thủ chuẩn mực có sẵn như luật lệ, nghi thức, truyền thống. Kanji là 「則
って」.', '[{"jp": "① 式は古来の伝統にのっとって行われた。", "vi": "Buổi lễ được tiến hành theo đúng truyền thống từ xưa."}, {"jp": "② スポーツマンシップにのっとり、正々堂々と戦うことを誓います。", "vi": "Chúng tôi xin thề sẽ thi đấu đường hoàng theo tinh thần thể thao."}, {"jp": "③ 会社の規定", "vi": "にのっとって処理します。 → Chúng tôi sẽ xử lý theo quy định của công ty."}]'::jsonb, '⇄  ～に従って    N3
''Theo'' trung tính. 「にのっとって」 trang trọng, dùng với quy tắc, truyền thống, nghi lễ.
⇄  ～に即
して    N1
Bám sát thực tế; 「にのっとって」 tuân theo khuôn phép đã định.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (43, 5, 'Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan', '～を踏', 'Dựa trên, trên cơ sở … (rồi tiến hành bước tiếp)
★', 'Lấy kết quả, sự thật đã có làm nền để suy nghĩ, hành động bước tiếp theo.', 'N ＋ を踏
まえて／を踏
まえた ＋ N', 'Coi A (kết quả, kinh nghiệm, ý kiến) là tiền đề, rồi trên cơ sở đó xem xét hoặc hành động. Rất hay
dùng trong công việc, văn bản.', '[{"jp": "① 前回の反省を踏", "vi": "まえて、計画を見直した。 → Dựa trên những rút kinh nghiệm lần trước, chúng tôi đã xem xét lại kế hoạch."}, {"jp": "② アンケート結果を踏", "vi": "まえ、新商品を開発 する。 → Trên cơ sở kết quả khảo sát, chúng tôi sẽ phát triển sản phẩm mới."}, {"jp": "③ 現状を踏", "vi": "まえた議論が求められている。 → Cần có những cuộc thảo luận dựa trên tình hình thực tế."}]'::jsonb, '⇄  ～をもとに    N3
Lấy làm nguyên liệu, chất liệu (事実をもとにした小説). 「を踏
まえて」 là lấy làm tiền đề để bước tiếp.
⇄  ～に基づいて    N3
Căn cứ vào tiêu chuẩn, dữ liệu; 「を踏
まえて」 nhấn mạnh việc đã cân nhắc A rồi mới làm.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (44, 5, 'Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan', '～に照', 'Đối chiếu với …, xét theo …
★', 'So sánh với một chuẩn mực để phán đoán đúng sai.', 'N ＋ に照
らして／に照
らすと／に照
らせば', 'Lấy luật lệ, tiền lệ, kinh nghiệm làm thước đo rồi đối chiếu để đưa ra phán đoán.', '[{"jp": "① 法律に照", "vi": "らして判断すれば、彼の行為 は違法だ。 → Xét theo pháp luật thì hành vi của anh ta là phạm pháp."}, {"jp": "② 過去の例に照", "vi": "らしてみると、今回の対応 は適切だった。 → Đối chiếu với các trường hợp trước đây thì cách ứng phó lần này là thích hợp."}, {"jp": "③ 自分の経験に照", "vi": "らして、後輩にアドバイスした。 → Tôi đối chiếu với kinh nghiệm của bản thân để khuyên đàn em."}]'::jsonb, '⇄  ～によると    N4
Chỉ nguồn thông tin. 「に照
らして」 là đối chiếu để phán đoán.
⇄  ～と比べて    N4
So sánh hai thứ ngang hàng; 「に照
らして」 so với một chuẩn mực.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (45, 5, 'Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan', '～に準', 'Theo, căn cứ, tương đương với …
★', 'Lấy A làm chuẩn rồi áp dụng tương tự.', 'N ＋ に準
じて／に準
じた ＋ N', 'Áp dụng một cách tương tự như A, coi A là chuẩn. Thường dùng trong quy định, chế độ, tiền lương.', '[{"jp": "① アルバイトの給料は、正社員の規定", "vi": "に準 じて支払われる。 → Lương làm thêm được trả theo quy định tương đương nhân viên chính thức."}, {"jp": "② 参加費は、年齢に準", "vi": "じて決められている。 → Phí tham gia được quy định tùy theo độ tuổi."}, {"jp": "③ 以下の規則に準", "vi": "じて行動してください。 → Hãy hành động theo các quy tắc dưới đây."}]'::jsonb, '⇄  ～に応じて    N2
''Tùy theo'' sự thay đổi của A. 「に準
じて」 là áp dụng tương đương với chuẩn A.
⇄  ～に従って    N3
Tuân theo; 「に準
じて」 trang trọng, mang tính quy chế.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (46, 5, 'Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan', '～いかんで(は)／～いかんだ', 'Tùy thuộc vào …, tùy theo …
★', 'Kết quả thay đổi theo A; 「いかんでは」 hàm ý có thể xảy ra trường hợp xấu.', 'N(の) ＋ いかんで／いかんによって(は)
N(の) ＋ いかんだ', 'Kết quả phụ thuộc vào A. Dạng 「いかんでは」 thường nói về một khả năng đặc biệt, có khi bất lợi.
Văn viết của 「次第」.', '[{"jp": "① 試験の結果いかんで、進学できるかどうかが決まる。", "vi": "Có học lên được hay không là tùy thuộc vào kết quả thi."}, {"jp": "② 今後の努力いかんでは、合格も十分可能だ。", "vi": "Tùy vào sự nỗ lực sau này, việc đỗ là hoàn toàn có thể."}, {"jp": "③ 成功するかどうかは、準備のいかんだ。", "vi": "Thành công hay không là tùy vào sự chuẩn bị."}]'::jsonb, '⇄  ～次第で／～次第だ    N2
Nghĩa giống hệt; 「いかん」 trang trọng hơn, văn viết.
⇄  ～によって    N3
''Tùy theo'' trung tính, có thể chỉ sự khác biệt (人によって違う).', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (47, 5, 'Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan', '～いかんにかかわらず', 'Bất kể … như thế nào
★', 'Kết quả không phụ thuộc vào A.', 'N(の) ＋ いかんにかかわらず
N(の) ＋ いかんによらず
N(の) ＋ いかんを問
わず', 'Đây là dạng phủ định của 「いかんで」: dù A thế nào thì cũng không ảnh hưởng đến vế sau. Hay
gặp trong thông báo, quy định.', '[{"jp": "① 理由のいかんにかかわらず、提出期限を過ぎたレポートは受", "vi": "け付 けません。 → Bất kể lý do gì, báo cáo nộp quá hạn sẽ không được nhận."}, {"jp": "② 国籍のいかんを問", "vi": "わず、誰でも応募 できる。 → Bất kể quốc tịch, ai cũng có thể ứng tuyển."}, {"jp": "③ 結果のいかんによらず、挑戦したことに意味がある。", "vi": "Bất kể kết quả ra sao, việc đã thử thách bản thân là có ý nghĩa."}]'::jsonb, '⇄  ～にかかわらず    N2
Đi với cặp đối lập (晴雨にかかわらず) hoặc danh từ; 「いかんにかかわらず」 trang trọng, nhấn mạnh
''dù thế nào''.
⇄  ～を問
わず    N2
Tương tự; thêm 「いかん」 thì văn viết, cứng hơn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (48, 5, 'Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan', '～に至', 'Cho đến tận …
★', 'Nhấn mạnh phạm vi trải rộng đến cả những chi tiết, mức độ bất ngờ.', 'N ＋ に至
るまで', 'Liệt kê phạm vi từ cái lớn đến cả cái nhỏ nhất, hoặc từ chỗ gần đến chỗ xa bất ngờ. Thường đi với
「から」: 「A からB に至
るまで」.', '[{"jp": "① この店では、食料品から家具に至", "vi": "るまで、何でも売っている。 → Cửa hàng này bán mọi thứ, từ thực phẩm cho đến cả đồ nội thất."}, {"jp": "② 彼の部屋は、机の引き出しの中に至", "vi": "るまで、きれいに整理されている。 → Phòng anh ấy được sắp xếp gọn gàng đến tận bên trong ngăn bàn."}, {"jp": "③ 子どもからお年寄りに至", "vi": "るまで、多くの人が祭りを楽しんだ。 → Từ trẻ em cho đến người già, rất nhiều người đã vui hội."}]'::jsonb, '⇄  ～まで    N5
Chỉ điểm kết thúc trung tính. 「に至
るまで」 nhấn mạnh ''đến cả'', phạm vi bao trùm.
⇄  ～にわたって    N2
Nhấn mạnh phạm vi thời gian, không gian rộng. 「に至
るまで」 nhấn mạnh đến tận chi tiết.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (49, 5, 'Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan', '～にかかわる', 'Ảnh hưởng đến, liên quan nghiêm trọng đến …
★', 'Liên quan đến điều hệ trọng như tính mạng, danh dự, tương lai.', 'N ＋ にかかわる', 'Không chỉ là ''liên quan'', mà còn hàm ý ảnh hưởng nghiêm trọng đến những thứ quan trọng. Danh từ
trước thường là 命・名誉
・将来・信用.', '[{"jp": "① これは人の命にかかわる問題だ。", "vi": "Đây là vấn đề liên quan đến tính mạng con người."}, {"jp": "② そんなことをしたら、会社の信用にかかわる。", "vi": "Nếu làm như thế sẽ ảnh hưởng đến uy tín của công ty."}, {"jp": "③ 将来にかかわる大事な決断", "vi": "だから、よく考えなさい。 → Đây là quyết định quan trọng ảnh hưởng đến tương lai, hãy suy nghĩ kỹ."}]'::jsonb, '⇄  ～に関する    N3
''Liên quan đến'' trung tính (経済に関する本). 「にかかわる」 hàm ý mức độ hệ trọng.
⇄  ～にかかわらず    N2
Mẫu khác hẳn: ''bất kể''. Đừng nhầm.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (50, 5, 'Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan', '～を機', 'Nhân dịp …, lấy … làm bước ngoặt
★', 'Lấy một sự kiện làm cơ hội để bắt đầu thay đổi.', 'N ＋ を機
に
V 普通形 ＋ のを機
に', 'Nhân một sự kiện (thường là cột mốc cuộc đời) mà bắt đầu làm điều gì mới hoặc thay đổi. Vế sau
thường có ý chí của chủ thể.', '[{"jp": "① 結婚を機", "vi": "に、仕事を辞めた。 → Nhân dịp kết hôn, tôi đã nghỉ việc."}, {"jp": "② 入院したのを機", "vi": "に、たばこをやめた。 → Nhân lần nhập viện, tôi đã bỏ thuốc lá."}, {"jp": "③ 創立", "vi": "50 周年を機 に、社名を変更する。 → Nhân dịp kỷ niệm 50 năm thành lập, công ty sẽ đổi tên."}]'::jsonb, '⇄  ～をきっかけに    N2
Gần nghĩa; 「きっかけ」 có thể là chuyện tình cờ, nhỏ. 「を機
に」 trang trọng, hay đi với sự kiện lớn,
có chủ đích.
⇄  ～を皮切
りに    N1
Điểm khởi đầu của chuỗi sự việc cùng loại; 「を機
に」 là cơ hội để thay đổi.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (51, 6, 'Nguyên nhân – Lý do – Mục đích', '～ばこそ', 'Chính vì … nên mới …
★', 'Nhấn mạnh lý do tích cực, duy nhất; thường dùng để giải thích một hành động tưởng
như tiêu cực.', 'V／A い ば形 ＋ こそ
N であれ ＋ ばこそ
A な であれ ＋ ばこそ', 'Khẳng định mạnh rằng chính vì A mà mới có B. Thường dùng khi muốn nói hành động nghe có vẻ
tiêu cực (mắng, nghiêm khắc) thật ra xuất phát từ lý do tốt đẹp. Cuối câu hay có 「のだ」.', '[{"jp": "① 親が厳しく叱るのは、子どもの将来を思えばこそだ。", "vi": "Bố mẹ mắng nghiêm khắc chính là vì lo cho tương lai của con."}, {"jp": "② 健康であればこそ、好きな仕事も続けられる。", "vi": "Chính vì khỏe mạnh nên mới có thể tiếp tục công việc mình yêu thích."}, {"jp": "③ あなたを信頼していればこそ、この仕事を任せたのです。", "vi": "Chính vì tin tưởng anh nên tôi mới giao công việc này."}]'::jsonb, '⇄  ～から    N5
Lý do trung tính. 「ばこそ」 nhấn mạnh ''chính vì vậy chứ không phải lý do khác''.
⇄  ～からこそ    N2
Nghĩa gần như giống; 「ばこそ」 văn viết, cứng hơn và thường dùng cho lý do tích cực.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (52, 6, 'Nguyên nhân – Lý do – Mục đích', '～とあって', 'Vì là … (hoàn cảnh đặc biệt) nên …
★', 'Lý do là một tình huống đặc biệt; vế sau là tình trạng tương ứng, thường do người nói
quan sát thấy.', 'N／普通形 ＋ とあって', 'Vì A là tình huống đặc biệt nên đương nhiên xảy ra B. Vế sau thường là sự việc khách quan (đông
người, náo nhiệt), không phải ý chí của người nói.', '[{"jp": "① 連休", "vi": "とあって、観光地はどこも人でいっぱいだった。 → Vì là kỳ nghỉ dài nên khu du lịch nào cũng đông nghịt người."}, {"jp": "② 人気歌手が来るとあって、会場には朝から長い列ができた。", "vi": "Vì ca sĩ nổi tiếng đến nên từ sáng đã có hàng dài người ở hội trường."}, {"jp": "③ 初めての海外旅行とあって、娘はずっと興奮している。", "vi": "Vì là chuyến du lịch nước ngoài đầu tiên nên con gái tôi phấn khích suốt."}]'::jsonb, '⇄  ～ので    N4
Lý do trung tính. 「とあって」 chỉ dùng với hoàn cảnh đặc biệt.
⇄  ～だけあって    N2
''Quả là xứng đáng vì …'' kèm đánh giá. 「とあって」 chỉ nêu hoàn cảnh đặc biệt và kết quả tự nhiên.
⇄  ～とあれば    N1
Mẫu điều kiện: ''nếu là vì …''. Đừng nhầm.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (53, 6, 'Nguyên nhân – Lý do – Mục đích', '～ゆえ(に)／～ゆえの', 'Vì, do …
★', 'Cách nói lý do kiểu văn viết, cổ điển.', 'N(の)／普通形 ＋ ゆえ(に)
N ＋ ゆえの ＋ N
A な／N ＋ (である)がゆえに', 'Tương đương 「から・ので」 nhưng trang trọng, hay gặp trong văn viết, triết lý, báo chí. 「がゆえ
に」 là dạng nhấn mạnh.', '[{"jp": "① 若", "vi": "さゆえの過 ちだった。 → Đó là sai lầm do tuổi trẻ."}, {"jp": "② 彼は正直であるがゆえに、損をすることも多い。", "vi": "Chính vì thật thà nên anh ấy cũng hay chịu thiệt."}, {"jp": "③ 貧困", "vi": "ゆえに教育を受けられない子どもたちがいる。 → Có những đứa trẻ không được đi học vì nghèo đói."}]'::jsonb, '⇄  ～から／～ので    N5／N4
Văn nói; 「ゆえ」 văn viết.
⇄  ～ため(に)    N3
Lý do trong văn viết trung tính; 「ゆえ」 cổ điển, trang trọng hơn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (54, 6, 'Nguyên nhân – Lý do – Mục đích', '～こととて', 'Vì là … nên (mong thông cảm)
★', 'Nêu lý do kèm lời xin lỗi, xin thông cảm một cách lịch sự, cổ điển.', 'N の ＋ こととて
普通形 ＋ こととて', 'Đưa ra hoàn cảnh để giải thích, thường đi kèm lời xin lỗi hoặc mong được tha thứ. Văn viết cổ, rất
trang trọng.', '[{"jp": "① 慣れぬこととて、ご迷惑をおかけしました。", "vi": "Vì chưa quen việc nên đã gây phiền phức cho quý vị."}, {"jp": "② 子どものしたこととて、どうかお許しください。", "vi": "Vì là việc trẻ con làm, mong ông bà bỏ qua cho."}, {"jp": "③ 休日のこととて、担当者が不在", "vi": "でございます。 → Vì là ngày nghỉ nên người phụ trách không có mặt ạ."}]'::jsonb, '⇄  ～ので    N4
Lý do trung tính; 「こととて」 trang trọng, kèm sắc thái xin lỗi.
⇄  ～ものだから    N3
Lý do để biện minh trong văn nói; 「こととて」 là phiên bản trang trọng.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (55, 6, 'Nguyên nhân – Lý do – Mục đích', '～手前', 'Vì (đã nói, đã làm) … nên (giữ thể diện) phải …
★', 'Vì đã lỡ nói hoặc làm điều gì trước mặt người khác, nên phải giữ thể diện.', 'V 普通形 ＋ 手前
N の ＋ 手前', 'Lý do xuất phát từ thể diện, sĩ diện: vì đã tuyên bố, hứa hẹn hoặc vì có người đang nhìn, nên không
thể hành động khác.', '[{"jp": "① みんなの前で約束した手前", "vi": "、途中でやめるわけにはいかない。 → Vì đã hứa trước mặt mọi người nên tôi không thể bỏ dở giữa chừng."}, {"jp": "② 子どもの手前", "vi": "、親が嘘をつくわけにはいかない。 → Trước mặt con cái, bố mẹ không thể nói dối."}, {"jp": "③ 自分から言い出した手前", "vi": "、引き受けないわけにはいかなかった。 → Vì chính mình đề xuất nên tôi không thể không nhận."}]'::jsonb, '⇄  ～から    N5
Lý do trung tính; 「手前
」 nhấn mạnh lý do thể diện.
⇄  ～以上(は)    N2
''Một khi đã … thì phải'' mang tính trách nhiệm; 「手前
」 nhấn mạnh ánh mắt của người khác.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (56, 6, 'Nguyên nhân – Lý do – Mục đích', '～ではあるまいし', 'Có phải là … đâu mà …
★', 'Phủ nhận một tình huống phi lý để trách móc, khuyên bảo.', 'N ＋ ではあるまいし
V 普通形 ＋ のではあるまいし', 'Người nói đưa ra một trường hợp rõ ràng không đúng (trẻ con, thần thánh …) để phê phán hoặc
khuyên ai đó. Vế sau thường là chỉ trích, mệnh lệnh, khuyên nhủ.', '[{"jp": "① 子どもではあるまいし、自分のことは自分でしなさい。", "vi": "Có phải trẻ con đâu, việc của mình thì tự làm đi."}, {"jp": "② 神様ではあるまいし、未来のことなんか分かるはずがない。", "vi": "Có phải thần thánh đâu mà biết được chuyện tương lai."}, {"jp": "③ 一生会えないわけではあるまいし、そんなに泣かないで。", "vi": "Có phải cả đời không gặp lại nhau đâu, đừng khóc thế."}]'::jsonb, '⇄  ～わけではない    N3
Phủ định một phần trung tính. 「ではあるまいし」 kèm trách móc.
⇄  ～じゃあるまいし    N1
Dạng văn nói của cùng mẫu này.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (57, 6, 'Nguyên nhân – Lý do – Mục đích', '～だけのことはある', 'Quả là xứng đáng, không hổ danh là …
★', 'Kết quả tương xứng với nỗ lực, danh tiếng; người nói công nhận và khen.', '普通形 ＋ だけのことはある
N な／N ＋ だけのことはある', 'Người nói thấy kết quả hoặc đặc điểm hiện tại tương xứng với lý do (nỗ lực, danh tiếng, giá tiền) và
đánh giá cao. Dạng 「～だけのことはあって」 dùng ở giữa câu.', '[{"jp": "① 毎日練習しただけのことはある。素晴らしい演奏だった。", "vi": "Quả không uổng công luyện tập mỗi ngày. Đó là một màn trình diễn tuyệt vời."}, {"jp": "② さすが一流ホテルだけのことはある。サービスが行き届いている。", "vi": "Quả không hổ danh khách sạn hạng nhất, dịch vụ rất chu đáo."}, {"jp": "③ 高かっただけのことはあって、このかばんは丈夫だ。", "vi": "Quả đúng là đồ đắt tiền, chiếc túi này rất bền."}]'::jsonb, '⇄  ～だけあって    N2
Nghĩa gần như giống; 「だけのことはある」 thường đặt ở cuối câu, nhấn mạnh sự công nhận.
⇄  ～さすが    N3
Hay đi kèm: 「さすが～だけのことはある」.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (58, 6, 'Nguyên nhân – Lý do – Mục đích', '～べく', 'Để …, nhằm …
★', 'Mục đích có ý chí mạnh, văn viết trang trọng.', 'V 辞書形 ＋ べく
する → すべく／するべく', 'Thể hiện mục đích mà chủ thể quyết tâm đạt được. Văn viết, hay gặp trong báo chí, diễn văn.', '[{"jp": "① 彼は医者になるべく、毎日夜遅くまで勉強している。", "vi": "Anh ấy học đến khuya mỗi ngày để trở thành bác sĩ."}, {"jp": "② 被災地を支援すべく、多くのボランティアが集まった。", "vi": "Nhiều tình nguyện viên đã tập trung để hỗ trợ vùng bị thiên tai."}, {"jp": "③ 期待に応えるべく、全力を尽", "vi": "くします。 → Tôi sẽ dốc toàn lực để đáp ứng kỳ vọng."}]'::jsonb, '⇄  ～ために    N4
Mục đích trung tính. 「べく」 văn viết, ý chí mạnh.
⇄  ～ように    N4
Mục đích với động từ không ý chí, khả năng; 「べく」 chỉ đi với động từ ý chí.
⇄  ～んがため(に)    N1
Ý chí còn mạnh hơn, quyết liệt hơn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (59, 6, 'Nguyên nhân – Lý do – Mục đích', '～んがため(に)', 'Nhằm mục đích …, để mà …
★', 'Mục đích với quyết tâm rất mạnh, sẵn sàng làm mọi thứ.', 'V ない形 ＋ んがため(に)
する → せんがため
N の ＋ ための ⇒ V んがための ＋ N', 'Diễn tả ý chí quyết liệt để đạt mục đích, đôi khi bất chấp. Văn viết, cổ điển. Chú ý cách chia: V ない
bỏ ない rồi thêm んが (言う → 言わんが, する → せんが).', '[{"jp": "① 彼は夢を実現せんがため、全財産をつぎ込んだ。", "vi": "Để thực hiện ước mơ, anh ấy đã dốc toàn bộ tài sản."}, {"jp": "② 勝たんがために、手段を選ばない人もいる。", "vi": "Có những người bất chấp thủ đoạn chỉ để chiến thắng."}, {"jp": "③ 生きんがための仕事だった。", "vi": "Đó là công việc chỉ để mà sống."}]'::jsonb, '⇄  ～ために    N4
Trung tính. 「んがため」 thể hiện quyết tâm rất cao, văn cổ.
⇄  ～べく    N1
Cũng văn viết, nhưng 「んがため」 mạnh mẽ, quyết liệt hơn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (60, 6, 'Nguyên nhân – Lý do – Mục đích', '～にかこつけて', 'Lấy cớ …, viện cớ …
★', 'Lấy một lý do không thật sự là lý do chính để làm điều mình muốn.', 'N ＋ にかこつけて', 'Dùng A làm cái cớ bề ngoài để làm B, trong khi mục đích thật là B. Sắc thái hơi tiêu cực.', '[{"jp": "① 彼は仕事にかこつけて、よく飲みに行く。", "vi": "Anh ta hay lấy cớ công việc để đi nhậu."}, {"jp": "② 出張にかこつけて、観光を楽しんできた。", "vi": "Lấy cớ đi công tác, tôi đã đi tham quan vui chơi."}, {"jp": "③ 病気にかこつけて、会議を欠席した。", "vi": "Anh ta viện cớ ốm để vắng mặt cuộc họp."}]'::jsonb, '⇄  ～を口実に    N2
Gần nghĩa; 「にかこつけて」 thường dùng khi A có thật nhưng bị lợi dụng.
⇄  ～ついでに    N3
''Nhân tiện'' trung tính, không có ý viện cớ.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (61, 7, 'Điều kiện – Giả định', '～とあれば', 'Nếu là (vì) … thì (sẵn sàng) …
★', 'Nếu điều kiện đặc biệt là A thì sẵn sàng làm việc mà bình thường không làm.', 'N／普通形 ＋ とあれば', 'A là một điều kiện đặc biệt quan trọng (vì con cái, vì tiền, vì yêu cầu của ai đó); nếu là vì A thì sẵn
lòng làm B dù B khó khăn.', '[{"jp": "① 子どものためとあれば、どんな苦労もいとわない。", "vi": "Nếu là vì con thì vất vả thế nào tôi cũng không ngại."}, {"jp": "② 社長の命令とあれば、従うしかない。", "vi": "Nếu là lệnh của giám đốc thì chỉ còn cách tuân theo."}, {"jp": "③ お金がもらえるとあれば、彼は何でもする。", "vi": "Hễ có tiền là anh ta làm bất cứ việc gì."}]'::jsonb, '⇄  ～なら    N4
Điều kiện trung tính. 「とあれば」 nhấn mạnh A là lý do đặc biệt khiến chủ thể sẵn sàng làm.
⇄  ～とあって    N1
Lý do (sự việc đã là thực tế): ''vì là …''. 「とあれば」 là giả định.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (62, 7, 'Điều kiện – Giả định', '～ものなら', 'Nếu có thể … thì (muốn) …
★', 'Giả định một điều rất khó thực hiện, kèm mong ước hoặc thách thức.', 'V 可能形(辞書形) ＋ ものなら', 'Đi với động từ thể khả năng: nếu (giả sử) làm được việc gần như không thể thì muốn làm B. Còn
dùng để thách thức: ''làm được thì làm thử xem''.', '[{"jp": "① できるものなら、もう一度学生時代に戻りたい。", "vi": "Nếu có thể, tôi muốn quay lại thời sinh viên một lần nữa."}, {"jp": "② 行けるものなら、今すぐにでも故郷に帰りたい。", "vi": "Nếu đi được thì tôi muốn về quê ngay bây giờ."}, {"jp": "③ やれるものならやってみろ。", "vi": "Làm được thì làm thử xem."}]'::jsonb, '⇄  ～たら    N4
Điều kiện trung tính. 「ものなら」 hàm ý điều kiện khó thực hiện.
⇄  ～(よ)うものなら    N1
Dạng ý chí: ''nếu lỡ làm … thì hậu quả xấu''. Khác hoàn toàn về sắc thái.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (63, 7, 'Điều kiện – Giả định', '～(よ)うものなら', 'Nếu lỡ … thì (hậu quả tồi tệ)
★', 'Nếu làm A (dù chỉ một chút) thì sẽ dẫn đến kết quả rất xấu.', 'V 意向形 ＋ ものなら', 'Cảnh báo rằng chỉ cần làm A là sẽ gây ra hậu quả nghiêm trọng. Thường mang tính phóng đại.', '[{"jp": "① 父に口答えしようものなら、ひどく怒られる。", "vi": "Nếu lỡ cãi lại bố thì sẽ bị mắng thậm tệ."}, {"jp": "② あの先生の授業に一分でも遅れようものなら、教室に入れてもらえない。", "vi": "Lỡ đến muộn giờ thầy ấy dù chỉ một phút là không được vào lớp."}, {"jp": "③ この秘密を人に話そうものなら、大変なことになる。", "vi": "Nếu lỡ kể bí mật này cho người khác thì sẽ to chuyện."}]'::jsonb, '⇄  ～たら    N4
Trung tính. 「ようものなら」 nhấn mạnh hậu quả nghiêm trọng.
⇄  ～ものなら    N1
Đi với thể khả năng, mang nghĩa mong ước; 「ようものなら」 đi với thể ý chí, mang nghĩa cảnh báo.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (64, 7, 'Điều kiện – Giả định', '～なくして(は)', 'Nếu không có … thì không thể …
★', 'A là điều kiện không thể thiếu; thiếu A thì B không thể thành.', 'N ＋ なくして(は) ～ない', 'Nhấn mạnh tầm quan trọng của A: nếu không có A thì không thể có B. Vế sau luôn phủ định hoặc
mang nghĩa ''khó''.', '[{"jp": "① 皆様のご協力なくしては、この計画は成功しなかったでしょう。", "vi": "Nếu không có sự hợp tác của mọi người, kế hoạch này có lẽ đã không thành công."}, {"jp": "② 努力なくして成功はない。", "vi": "Không có nỗ lực thì không có thành công."}, {"jp": "③ 愛なくしては、生きていけない。", "vi": "Không có tình yêu thì không thể sống nổi."}]'::jsonb, '⇄  ～がなければ    N4
Điều kiện trung tính; 「なくしては」 văn viết, nhấn mạnh A là điều kiện tiên quyết.
⇄  ～あっての    N1
Cách nói khẳng định: ''có A mới có B''.
⇄  ～なしに(は)    N1
Gần nghĩa; 「なしに」 còn có nghĩa ''mà không …'' (断りなしに).', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (65, 7, 'Điều kiện – Giả định', '～なしに(は)／～なしでは', '(1) Mà không … (2) Nếu không có … thì không …
★', '(1) Làm B mà không có A (thường là thiếu phép tắc) (2) Không có A thì không thể B.', 'N ＋ なしに
N ＋ なしに(は)／なしでは ～ない', 'Nghĩa (1): hành động mà bỏ qua bước lẽ ra phải có (断りなしに). Nghĩa (2): giống 「なくしては」,
nhấn mạnh A là điều kiện cần.', '[{"jp": "① 彼は断りなしに私のパソコンを使った。", "vi": "Anh ta dùng máy tính của tôi mà không xin phép."}, {"jp": "② 予約なしには入場できません。", "vi": "Không đặt chỗ trước thì không thể vào."}, {"jp": "③ スマホなしでは生活できない人が増えている。", "vi": "Ngày càng nhiều người không thể sống thiếu điện thoại."}]'::jsonb, '⇄  ～ないで    N4
''Mà không'' với động từ. 「なしに」 đi với danh từ, văn viết hơn.
⇄  ～ことなしに    N1
Dạng đi với động từ (nhóm 13).', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (66, 7, 'Điều kiện – Giả định', '～が最後', 'Một khi đã … thì (không thể cứu vãn)
★', 'Chỉ cần A xảy ra là sẽ dẫn đến tình trạng xấu không thể quay lại.', 'V た形 ＋ が最後
V た形 ＋ ら最後', 'Một khi A đã xảy ra thì nhất định dẫn đến kết quả B (thường tiêu cực) và không thể đảo ngược. 「た
ら最後
」 là dạng văn nói hơn.', '[{"jp": "① 彼はお酒を飲んだが最後", "vi": "、朝まで帰ってこない。 → Anh ta mà đã uống rượu là đến sáng mới về."}, {"jp": "② このゲームは一度始めたら最後", "vi": "、なかなかやめられない。 → Trò chơi này một khi đã bắt đầu thì khó mà dừng lại."}, {"jp": "③ ここで諦", "vi": "めたが最後 、二度とチャンスは来ないだろう。 → Một khi bỏ cuộc ở đây thì sẽ không còn cơ hội lần nữa."}]'::jsonb, '⇄  ～たら    N4
Trung tính. 「が最後
」 nhấn mạnh kết quả không thể cứu vãn.
⇄  ～(よ)うものなら    N1
Cảnh báo hậu quả với việc chưa xảy ra; 「が最後
」 nhấn mạnh ''một khi đã … thì chắc chắn''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (67, 7, 'Điều kiện – Giả định', '～ならいざ知', 'Nếu là … thì đã đành (không nói làm gì), chứ …
★', 'Trường hợp A thì có thể chấp nhận, nhưng B thì không thể.', 'N ＋ ならいざ知
らず
普通形 ＋ のならいざ知
らず', 'Đưa ra trường hợp A (có thể tha thứ, ngoại lệ) để đối lập với B, trường hợp mà người nói cho là
không chấp nhận được.', '[{"jp": "① 子どもならいざ知", "vi": "らず、大人がこんなことも知らないなんて。 → Trẻ con thì không nói, chứ người lớn mà không biết chuyện này thì thật là."}, {"jp": "② 昔ならいざ知", "vi": "らず、今は誰でもインターネットで情報を得られる。 → Ngày xưa thì không nói, chứ bây giờ ai cũng lấy được thông tin qua Internet."}, {"jp": "③ 初心", "vi": "者ならいざ知 らず、プロがこんなミスをするとは信じられない。 → Người mới thì đã đành, chứ dân chuyên mà mắc lỗi thế này thì không tin nổi."}]'::jsonb, '⇄  ～ならともかく    N2
Nghĩa gần như giống; 「いざ知
らず」 trang trọng, văn viết.
⇄  ～ならまだしも    N1
Rất gần nghĩa: ''A thì còn chấp nhận được, chứ B thì …''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (68, 7, 'Điều kiện – Giả định', '～ばそれまでだ', 'Nếu … thì mọi thứ coi như vô ích / chấm hết
★', 'Chỉ cần A xảy ra là mọi công sức, giá trị trở thành vô nghĩa.', 'V ば形 ＋ それまでだ', 'Dù đã chuẩn bị, cố gắng đến đâu, nếu A xảy ra thì tất cả coi như hết. Hay đi với 「いくら～ても」.', '[{"jp": "① いくらお金を貯めても、死んでしまえばそれまでだ。", "vi": "Dù có dành dụm bao nhiêu tiền, chết đi là hết."}, {"jp": "② どんなに準備しても、当日雨が降ればそれまでだ。", "vi": "Dù chuẩn bị kỹ đến đâu, hôm đó mà mưa thì coi như xong."}, {"jp": "③ 高い機械を買っても、使い方が分からなければそれまでだ。", "vi": "Mua máy đắt tiền mà không biết cách dùng thì cũng vô ích."}]'::jsonb, '⇄  ～たら終わりだ    N3
Văn nói, nghĩa tương tự.
⇄  ～までだ    N1
''Chỉ còn cách …'' hoặc ''chỉ là …''; khác nghĩa (nhóm 12).', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (69, 7, 'Điều kiện – Giả định', '～が～なら', 'A như vậy thì B cũng như vậy (cha nào con nấy)
★', 'Lặp lại cùng một danh từ để phê phán: A không ra gì thì B cũng vậy.', 'N ＋ が ＋ N ＋ なら', 'Mẫu lặp danh từ để nói rằng A đã không tốt thì B cũng không tốt. Thành ngữ tiêu biểu: 親が親なら
子も子だ.', '[{"jp": "① 親が親なら子も子だ。二人とも全く反省していない。", "vi": "Cha nào con nấy. Cả hai đều chẳng hề hối lỗi."}, {"jp": "② 社長が社長なら、社員も社員だ。", "vi": "Giám đốc thế nào thì nhân viên thế ấy."}, {"jp": "③ 店が店なら客も客だ。", "vi": "Quán nào khách nấy."}]'::jsonb, '⇄  ～も～も    N5
Liệt kê trung tính. 「が～なら」 mang tính phê phán, thành ngữ.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (70, 7, 'Điều kiện – Giả định', '～た日', 'Nếu mà … thì (sẽ khốn đốn)
★', 'Giả định một việc mà nếu xảy ra sẽ gây hậu quả rất tệ; văn nói, phóng đại.', 'V た形 ＋ 日には', 'Người nói tưởng tượng nếu A xảy ra thì hậu quả sẽ thật khủng khiếp. Văn nói, thường mang sắc thái
than thở.', '[{"jp": "① こんな成績を親に見られた日", "vi": "には、ただでは済まない。 → Mà để bố mẹ thấy bảng điểm thế này thì chẳng yên đâu."}, {"jp": "② 彼に運転させた日", "vi": "には、命がいくつあっても足りない。 → Mà để anh ta lái xe thì có bao nhiêu mạng cũng không đủ."}, {"jp": "③ こんな雨の中で外出した日", "vi": "には、風邪を引いてしまう。 → Trời mưa thế này mà ra ngoài thì cảm mất."}]'::jsonb, '⇄  ～たら    N4
Trung tính. 「た日
には」 nhấn mạnh hậu quả tệ, phóng đại.
⇄  ～(よ)うものなら    N1
Rất gần nghĩa; 「た日
には」 thân mật hơn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (71, 8, 'Nghịch tiếp – Nhượng bộ', '～といえども', 'Dù là … đi nữa thì cũng …
★', 'Dù A là đối tượng đặc biệt (được kỳ vọng) thì vẫn không ngoại lệ.', 'N／普通形 ＋ といえども
たとえ／いかに ～ といえども', 'Thừa nhận A (thường là người hoặc vật có vị thế đặc biệt) nhưng khẳng định vế sau vẫn đúng. Văn
viết, trang trọng.', '[{"jp": "① 子どもといえども、ルールは守らなければならない。", "vi": "Dù là trẻ con cũng phải tuân thủ quy tắc."}, {"jp": "② いかに優秀な人といえども、失敗することはある。", "vi": "Dù là người xuất sắc đến đâu cũng có lúc thất bại."}, {"jp": "③ 日曜日といえども、店長は休めない。", "vi": "Dù là chủ nhật, cửa hàng trưởng cũng không được nghỉ."}]'::jsonb, '⇄  ～ても    N4
Nhượng bộ trung tính. 「といえども」 văn viết, nhấn mạnh A là trường hợp đặc biệt.
⇄  ～とはいえ    N1
Thừa nhận một sự thật rồi nói điều trái ngược; 「といえども」 hay đi với 「たとえ・いかに」.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (72, 8, 'Nghịch tiếp – Nhượng bộ', '～とはいえ', 'Dù nói là …, nhưng thực tế …
★', 'Thừa nhận sự thật A, nhưng thực tế không như người ta nghĩ.', 'N／普通形 ＋ とはいえ', 'Công nhận A là sự thật, nhưng nhấn mạnh rằng kết quả hoặc thực tế khác với điều mà A gợi ra.', '[{"jp": "① 春とはいえ、まだ朝晩は寒い。", "vi": "Dù đã là mùa xuân nhưng sáng tối vẫn còn lạnh."}, {"jp": "② 仕事が忙しいとはいえ、家族に連絡くらいはするべきだ。", "vi": "Dù bận công việc nhưng ít nhất cũng nên liên lạc với gia đình."}, {"jp": "③ 少しとはいえ、給料が上がったのは嬉しい。", "vi": "Dù chỉ một chút thôi nhưng được tăng lương vẫn vui."}]'::jsonb, '⇄  ～けれども／～が    N5
Nghịch tiếp trung tính.
⇄  ～といっても    N3
Văn nói, thường dùng để giảm nhẹ mức độ (''nói là … nhưng thật ra chỉ …''). 「とはいえ」 văn viết
hơn.
⇄  ～ものの    N2
Gần nghĩa; 「とはいえ」 có thể đứng đầu câu như một liên từ.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (73, 8, 'Nghịch tiếp – Nhượng bộ', '～たところで', 'Dù có … đi nữa thì cũng (vô ích)
★', 'Dù làm A thì cũng không thu được kết quả mong muốn.', 'V た形 ＋ ところで', 'Người nói phán đoán rằng có làm A cũng chẳng thay đổi được gì. Vế sau thường là phủ định, đánh
giá thấp. Hay đi với từ để hỏi hoặc 「いくら」.', '[{"jp": "① 今から急いだところで、もう間に合わない。", "vi": "Giờ có vội thì cũng không kịp nữa."}, {"jp": "② いくら説明したところで、彼は分かってくれないだろう。", "vi": "Dù có giải thích bao nhiêu, chắc anh ấy cũng không hiểu cho đâu."}, {"jp": "③ 失敗したところで、大した損害はない。", "vi": "Dù có thất bại cũng chẳng thiệt hại gì lớn."}]'::jsonb, '⇄  ～ても    N4
Trung tính, vế sau có thể tích cực. 「たところで」 thường đi với kết quả vô ích hoặc mức độ nhỏ.
⇄  ～にしたところで    N1
Mẫu khác, đi với danh từ: ''ngay cả … cũng''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (74, 8, 'Nghịch tiếp – Nhượng bộ', '～とて', 'Dù là … / Ngay cả … cũng
★', 'Ngay cả A (người được cho là ngoại lệ) cũng giống như những người khác.', 'N ＋ とて
V た ＋ とて (= たところで)', 'Nghĩa (1): ''Ngay cả A cũng …'', thường dùng với người (私とて・彼とて). Nghĩa (2): ''Dù có … cũng'',
giống 「たところで」. Văn viết, cổ.', '[{"jp": "① 私とて、この結果に満足しているわけではない。", "vi": "Ngay cả tôi cũng đâu có hài lòng với kết quả này."}, {"jp": "② 先生とて人間だ。間違えることもある。", "vi": "Thầy giáo cũng là con người. Cũng có lúc sai."}, {"jp": "③ 今さら謝ったとて、許してはもらえないだろう。", "vi": "Giờ có xin lỗi thì chắc cũng không được tha thứ."}]'::jsonb, '⇄  ～も    N5
''Cũng'' trung tính. 「とて」 nhấn mạnh ''dù là người đó cũng không ngoại lệ''.
⇄  ～でさえ    N3
Nhấn mạnh mức độ cực đoan; 「とて」 nhấn mạnh ''cũng giống người khác''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (75, 8, 'Nghịch tiếp – Nhượng bộ', '～ものを', 'Giá mà … thì đã … vậy mà
★', 'Bày tỏ tiếc nuối, trách móc: lẽ ra đã có kết quả tốt, vậy mà …', '普通形 ＋ ものを
V ば ～ ものを', 'Người nói tiếc nuối hoặc trách móc vì một việc lẽ ra nên làm lại không làm, dẫn đến kết quả không
tốt. Thường đứng cuối câu.', '[{"jp": "① 早く病院に行けば治ったものを。", "vi": "Giá mà đi bệnh viện sớm thì đã khỏi rồi, vậy mà."}, {"jp": "② 言ってくれれば手伝ったものを、どうして黙っていたの？", "vi": "Nếu cậu nói thì tôi đã giúp rồi, sao lại im lặng thế?"}, {"jp": "③ 素直に謝ればいいものを、彼は言", "vi": "い訳 ばかりしている。 → Cứ thành thật xin lỗi là được, vậy mà anh ta toàn biện minh."}]'::jsonb, '⇄  ～のに    N4
Nghịch tiếp kèm bất mãn; 「ものを」 văn viết, nhấn mạnh tiếc nuối hơn.
⇄  ～ば～た    N3
Câu điều kiện trái thực tế; 「ものを」 thêm cảm xúc.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (76, 8, 'Nghịch tiếp – Nhượng bộ', '～と思', 'Cứ tưởng là … ai ngờ …
★', 'Kết quả thực tế ngược với dự đoán của người nói.', '普通形 ＋ と思
いきや', 'Người nói đã nghĩ A, nhưng kết quả lại hoàn toàn khác. Vế sau là sự thật bất ngờ.', '[{"jp": "① 簡単な試験だと思", "vi": "いきや、意外に難しかった。 → Cứ tưởng là kỳ thi dễ, ai ngờ lại khó bất ngờ."}, {"jp": "② もう帰ったかと思", "vi": "いきや、彼はまだ会社にいた。 → Cứ tưởng anh ấy đã về rồi, hóa ra vẫn còn ở công ty."}, {"jp": "③ 雨がやんだと思", "vi": "いきや、また降り出した。 → Tưởng mưa đã tạnh, ai ngờ lại đổ xuống."}]'::jsonb, '⇄  ～と思ったが    N4
Văn nói trung tính. 「と思
いきや」 nhấn mạnh sự bất ngờ, văn viết.
⇄  ～かと思うと    N2
''Vừa … thì đã'' (hai sự việc liên tiếp). Khác nghĩa.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (77, 8, 'Nghịch tiếp – Nhượng bộ', '～(よ)うが／～(よ)うと', 'Dù có … thì cũng (không liên quan)
★', 'Dù A thế nào đi nữa, vế sau vẫn không thay đổi.', 'V 意向形 ＋ が／と
A い → かろうが
N／A な → だろうが／であろうが', 'Nhượng bộ mạnh: bất kể A ra sao, quyết định hoặc trạng thái ở vế sau không bị ảnh hưởng. Hay đi
với từ để hỏi: 何をしようが・誰が反対しようと.', '[{"jp": "① 誰が何と言おうと、私の決心は変わらない。", "vi": "Dù ai nói gì đi nữa, quyết tâm của tôi vẫn không thay đổi."}, {"jp": "② どんなに辛かろうが、最後までやり遂げるつもりだ。", "vi": "Dù vất vả đến mấy, tôi cũng định làm đến cùng."}, {"jp": "③ 雨だろうが、試合は予定通り行われる。", "vi": "Dù trời mưa, trận đấu vẫn diễn ra theo kế hoạch."}]'::jsonb, '⇄  ～ても    N4
Trung tính. 「ようが」 nhấn mạnh hơn, mang tính quyết đoán.
⇄  ～にかかわらず    N2
Đi với danh từ; 「ようが」 đi với động từ, tính từ, có cảm xúc mạnh.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (78, 8, 'Nghịch tiếp – Nhượng bộ', '～(よ)うが～まいが', 'Dù có … hay không … thì cũng
★', 'Dù làm hay không làm A thì kết quả cũng như nhau.', 'V 意向形 ＋ が ＋ V 辞書形 ＋ まいが
V 意向形 ＋ と ＋ V 辞書形 ＋ まいと', 'Đặt hai khả năng đối lập (làm và không làm) để khẳng định vế sau không thay đổi. 「まい」 là dạng
phủ định ý chí.', '[{"jp": "① 君が来ようが来るまいが、パーティーは始める。", "vi": "Dù cậu có đến hay không, bữa tiệc vẫn bắt đầu."}, {"jp": "② 信じようと信じまいと、これは本当の話だ。", "vi": "Dù tin hay không thì đây là chuyện có thật."}, {"jp": "③ 参加しようがしまいが、会費は払わなければならない。", "vi": "Dù tham gia hay không thì cũng phải đóng hội phí."}]'::jsonb, '⇄  ～ても～なくても    N4
Văn nói trung tính; 「ようが～まいが」 nhấn mạnh, văn viết.
⇄  ～かどうかにかかわらず    N2
Trang trọng, khách quan.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (79, 8, 'Nghịch tiếp – Nhượng bộ', '～ないまでも', 'Dù không đến mức … thì ít nhất cũng …
★', 'Không đòi hỏi mức cao A, nhưng ít nhất cũng phải đạt mức thấp hơn B.', 'V ない形 ＋ までも', 'A là mức độ cao (lý tưởng), B là mức độ thấp hơn mà ít nhất cũng nên đạt. Vế sau thường có 「せ
めて・少なくとも」 hoặc 「～べきだ」「～てほしい」.', '[{"jp": "① 毎日とは言わないまでも、週に一度は運動したほうがいい。", "vi": "Không đến mức mỗi ngày, nhưng ít nhất mỗi tuần nên vận động một lần."}, {"jp": "② 優勝できないまでも、決勝", "vi": "には進みたい。 → Dù không vô địch được thì ít nhất cũng muốn vào chung kết."}, {"jp": "③ 完璧とは言えないまでも、かなりいい出来だ。", "vi": "Không thể nói là hoàn hảo, nhưng thành phẩm khá tốt."}]'::jsonb, '⇄  ～なくても    N4
Trung tính. 「ないまでも」 thể hiện sự so sánh hai mức độ.
⇄  せめて    N3
Hay đi kèm ở vế sau.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (80, 8, 'Nghịch tiếp – Nhượng bộ', '～にしたところで／～にしたって', 'Ngay cả … (thì cũng vậy)
★', 'Lấy một người, một lập trường cụ thể và nói rằng họ cũng không ngoại lệ.', 'N ＋ にしたところで
N ＋ にしたって (văn nói)', 'Nêu một đối tượng (thường là người) và nói rằng dù là người đó thì cũng có hoàn cảnh hoặc suy
nghĩ tương tự. Thường mang sắc thái bênh vực hoặc phê phán nhẹ.', '[{"jp": "① 私にしたところで、いい考えがあるわけではない。", "vi": "Ngay cả tôi cũng đâu có ý tưởng gì hay."}, {"jp": "② 社長にしたって、この不況", "vi": "では打つ手がないだろう。 → Ngay cả giám đốc thì trong cuộc suy thoái này cũng chẳng có cách gì."}, {"jp": "③ 彼の意見にしたところで、根拠", "vi": "があるわけではない。 → Ngay cả ý kiến của anh ấy cũng không phải có căn cứ."}]'::jsonb, '⇄  ～にしても    N2
Nghĩa gần như giống; 「にしたところで」 nhấn mạnh hơn.
⇄  ～たところで    N1
Đi với động từ: ''dù có … cũng vô ích''. Khác về cách nối.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (81, 9, 'Bất chấp – Gác lại – Đối lập', '～をものともせず(に)', 'Không hề nao núng trước …, bất chấp …
★', 'Dũng cảm vượt qua khó khăn, trở ngại; người nói khen ngợi.', 'N ＋ をものともせず(に)', 'Không coi khó khăn, nguy hiểm A ra gì mà vẫn mạnh mẽ hành động. Thường miêu tả người khác
với sắc thái ngưỡng mộ.', '[{"jp": "① 彼は足のけがをものともせず、最後まで走り抜いた。", "vi": "Không hề nao núng trước vết thương ở chân, anh ấy đã chạy đến đích."}, {"jp": "② 登山隊は激しい吹雪をものともせずに、頂上を目指した。", "vi": "Đoàn leo núi bất chấp trận bão tuyết dữ dội, tiến về phía đỉnh núi."}, {"jp": "③ 周囲の反対をものともせず、彼女は起業した。", "vi": "Bất chấp sự phản đối của xung quanh, cô ấy đã khởi nghiệp."}]'::jsonb, '⇄  ～にもかかわらず    N3
''Mặc dù'' trung tính. 「をものともせず」 kèm sự khen ngợi tinh thần vượt khó.
⇄  ～をよそに    N1
Phớt lờ lo lắng của người khác, thường mang sắc thái chê.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (82, 9, 'Bất chấp – Gác lại – Đối lập', '～をよそに', 'Phớt lờ …, mặc kệ …
★', 'Không quan tâm đến lo lắng, kỳ vọng, phản đối của người xung quanh.', 'N ＋ をよそに', 'Hành động mà không để tâm đến cảm xúc, ý kiến của người khác. Thường mang sắc thái phê phán.', '[{"jp": "① 親の心配をよそに、息子は危険な旅に出た。", "vi": "Mặc kệ sự lo lắng của bố mẹ, cậu con trai đã lên đường trong một chuyến đi nguy hiểm."}, {"jp": "② 住民の反対をよそに、工事は強行", "vi": "された。 → Phớt lờ sự phản đối của người dân, công trình đã bị cưỡng chế tiến hành."}, {"jp": "③ 周囲の期待をよそに、彼は試合に負けてしまった。", "vi": "Trái với kỳ vọng của xung quanh, anh ấy đã thua trận."}]'::jsonb, '⇄  ～を無視して    N3
''Phớt lờ'' trực tiếp. 「をよそに」 văn viết hơn.
⇄  ～をものともせず    N1
Vượt khó, khen; 「をよそに」 phớt lờ người khác, thường chê.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (83, 9, 'Bất chấp – Gác lại – Đối lập', '～をおして', 'Bất chấp (bệnh tật, phản đối), cố …
★', 'Biết là có trở ngại (bệnh, phản đối) nhưng vẫn cố gắng làm.', 'N ＋ をおして', 'Bất chấp trở ngại của bản thân hoặc phản đối của người khác, vẫn cố làm. Danh từ thường là 病・
反対・無理.', '[{"jp": "① 彼は病をおして会議に出席した。", "vi": "Anh ấy cố gượng bệnh để dự cuộc họp."}, {"jp": "② 家族の反対をおして、彼女は海外へ渡った。", "vi": "Bất chấp gia đình phản đối, cô ấy đã ra nước ngoài."}, {"jp": "③ 無理をおして仕事を続けたため、体を壊してしまった。", "vi": "Vì cố làm việc quá sức nên đã hỏng cả sức khỏe."}]'::jsonb, '⇄  ～のに    N4
Nghịch tiếp trung tính.
⇄  ～をものともせず    N1
Nhấn mạnh tinh thần dũng cảm; 「をおして」 nhấn mạnh sự gắng gượng.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (84, 9, 'Bất chấp – Gác lại – Đối lập', '～を顧', 'Không màng đến (nguy hiểm, bản thân) …
★', 'Không nghĩ đến nguy hiểm cho bản thân hay ảnh hưởng đến người khác.', 'N ＋ を顧
みず', 'Bỏ qua, không cân nhắc A (nguy hiểm, an toàn, gia đình) mà hành động. Có thể khen (dũng cảm)
hoặc chê (thiếu suy nghĩ).', '[{"jp": "① 彼は危険を顧", "vi": "みず、川に飛び込んで子どもを助けた。 → Không màng nguy hiểm, anh ấy nhảy xuống sông cứu đứa bé."}, {"jp": "② 家庭を顧", "vi": "みず仕事ばかりしていた。 → Anh ta chỉ biết làm việc mà chẳng đoái hoài gì đến gia đình."}, {"jp": "③ 自らの身の安全を顧", "vi": "みず、救助活動を続けた。 → Không màng an nguy của bản thân, họ tiếp tục công tác cứu hộ."}]'::jsonb, '⇄  ～を気にせず    N3
''Không bận tâm'' trung tính.
⇄  ～をものともせず    N1
Vượt qua khó khăn; 「を顧
みず」 nhấn mạnh việc không nghĩ đến hậu quả.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (85, 9, 'Bất chấp – Gác lại – Đối lập', '～もそこそこに', 'Làm … qua loa, vội vã rồi …
★', 'Làm A một cách qua loa, không trọn vẹn vì vội làm B.', 'N ＋ もそこそこに', 'Vì vội làm B nên A chỉ làm sơ sài cho xong. A thường là việc lẽ ra nên làm đầy đủ (chào hỏi, ăn
uống).', '[{"jp": "① 彼は挨拶もそこそこに、本題に入った。", "vi": "Anh ấy chào hỏi qua loa rồi vào thẳng vấn đề chính."}, {"jp": "② 朝食もそこそこに、家を飛び出した。", "vi": "Ăn sáng vội vàng rồi lao ra khỏi nhà."}, {"jp": "③ 子どもたちは宿題もそこそこに、遊びに出かけた。", "vi": "Bọn trẻ làm bài tập qua loa rồi đi chơi."}]'::jsonb, '⇄  ～ずに    N3
''Không làm A'' hoàn toàn. 「もそこそこに」 là có làm nhưng qua loa.
⇄  ～かけ    N3
''Đang làm dở''; 「もそこそこに」 nhấn mạnh sự vội vàng.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (86, 9, 'Bất chấp – Gác lại – Đối lập', '～はさておき', 'Tạm gác … sang một bên
★', 'Tạm không bàn đến A để nói về vấn đề quan trọng hơn.', 'N ＋ はさておき
それはさておき', 'Đặt A sang một bên (không phải vì không quan trọng mà vì lúc này ưu tiên chuyện khác). 「それは
さておき」 dùng để chuyển chủ đề.', '[{"jp": "① 冗談はさておき、本題に入りましょう。", "vi": "Đùa thôi, giờ vào vấn đề chính nhé."}, {"jp": "② 費用の問題はさておき、まず計画を立てよう。", "vi": "Tạm gác chuyện chi phí, trước hết hãy lập kế hoạch."}, {"jp": "③ 結果はさておき、最後まで頑張ったことを評価したい。", "vi": "Kết quả để sau, tôi muốn ghi nhận việc đã cố gắng đến cùng."}]'::jsonb, '⇄  ～はともかく(として)    N2
Nghĩa gần như giống; 「さておき」 hơi trang trọng hơn.
⇄  ～はおいといて    N3
Văn nói.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (87, 9, 'Bất chấp – Gác lại – Đối lập', '～ならまだしも', 'Nếu là … thì còn chấp nhận được, chứ …
★', 'A thì còn chấp nhận được, còn B (mức độ tệ hơn) thì không thể.', 'N／普通形 ＋ ならまだしも', 'So sánh hai mức độ: A ở mức có thể chấp nhận, B ở mức không thể chấp nhận. Vế sau thường là
phê phán, bất mãn.', '[{"jp": "① 一度ならまだしも、何度も同じミスをするのは困る。", "vi": "Một lần thì còn được, chứ lặp lại cùng một lỗi nhiều lần thì phiền lắm."}, {"jp": "② 少しの遅刻ならまだしも、2 時間も遅れるなんてありえない。", "vi": "Muộn một chút thì còn được, chứ muộn tận 2 tiếng thì không thể chấp nhận."}, {"jp": "③ 子どもならまだしも、大人がそんなことを言うなんて。", "vi": "Trẻ con thì còn được, chứ người lớn mà nói thế thì thật là."}]'::jsonb, '⇄  ～ならいざ知
らず    N1
Rất gần nghĩa; 「いざ知
らず」 trang trọng hơn và nhấn mạnh ''không bàn đến A''.
⇄  ～ならともかく    N2
Tương tự, văn nói hơn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (88, 9, 'Bất chấp – Gác lại – Đối lập', '～にひきかえ', 'Trái ngược với …, so với … thì
★', 'So sánh hai đối tượng có tính chất trái ngược, kèm đánh giá chủ quan.', 'N ＋ にひきかえ
普通形 ＋ のにひきかえ', 'Đặt A và B cạnh nhau để làm nổi bật sự khác biệt rõ rệt, thường một bên tốt và một bên xấu. Mang
sắc thái chủ quan của người nói.', '[{"jp": "① 働き者の兄にひきかえ、弟は怠けてばかりいる。", "vi": "Trái ngược với người anh chăm chỉ, cậu em chỉ toàn lười biếng."}, {"jp": "② 去年の猛暑にひきかえ、今年の夏は涼しい。", "vi": "Trái với năm ngoái nắng nóng gay gắt, mùa hè năm nay mát mẻ."}, {"jp": "③ 姉が社交", "vi": "的なのにひきかえ、妹は人見知りだ。 → Trái với cô chị hòa đồng, cô em lại nhút nhát."}]'::jsonb, '⇄  ～に対して    N3
So sánh đối lập khách quan. 「にひきかえ」 kèm đánh giá chủ quan.
⇄  ～に反して    N3
''Trái với dự đoán, kỳ vọng''; 「にひきかえ」 so sánh hai đối tượng.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (89, 9, 'Bất chấp – Gác lại – Đối lập', '～とは裏腹', 'Trái ngược với …
★', 'Bề ngoài, lời nói, kỳ vọng thì A, nhưng thực tế lại hoàn toàn ngược lại.', 'N ＋ とは裏腹
に
N ＋ と裏腹
な ＋ N', 'Nhấn mạnh sự đối lập giữa vẻ ngoài và thực chất, hoặc giữa kỳ vọng và kết quả.', '[{"jp": "① 言葉とは裏腹", "vi": "に、彼女の顔は悲しそうだった。 → Trái với lời nói, gương mặt cô ấy trông buồn bã."}, {"jp": "② 期待とは裏腹", "vi": "に、新商品は全く売れなかった。 → Trái với kỳ vọng, sản phẩm mới hoàn toàn không bán được."}, {"jp": "③ 見た目とは裏腹", "vi": "に、彼はとても優しい人だ。 → Trái với vẻ bề ngoài, anh ấy là người rất hiền."}]'::jsonb, '⇄  ～に反して    N3
Trái với dự đoán, kỳ vọng; 「とは裏腹
に」 nhấn mạnh sự đối lập giữa vẻ ngoài và bên trong.
⇄  ～にひきかえ    N1
So sánh hai đối tượng; 「とは裏腹
に」 so sánh hai mặt của cùng một đối tượng.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (90, 9, 'Bất chấp – Gác lại – Đối lập', '～を差', 'Bỏ qua, vượt mặt (người/việc lẽ ra phải ưu tiên)
★', 'Bỏ qua người hoặc việc lẽ ra phải được ưu tiên; thường mang sắc thái phê phán.', 'N ＋ を差
し置
いて', 'Lẽ ra A phải được ưu tiên (người trên, việc quan trọng), nhưng lại bỏ qua A để làm B. Thường dùng
để chỉ trích sự vô lễ.', '[{"jp": "① 先輩を差", "vi": "し置 いて、新人 の私が発言 するわけにはいかない。 → Tôi là người mới, không thể vượt mặt các đàn anh mà phát biểu."}, {"jp": "② 課長を差", "vi": "し置 いて、部長に直接報告するのは失礼だ。 → Bỏ qua trưởng phòng mà báo cáo thẳng lên trưởng ban là thất lễ."}, {"jp": "③ 何を差", "vi": "し置 いても、まず家族の安全を確認すべきだ。 → Gác lại mọi thứ, trước hết phải xác nhận an toàn của gia đình."}]'::jsonb, '⇄  ～を飛ばして    N3
''Bỏ qua, nhảy cóc'' trung tính.
⇄  ～はさておき    N1
Gác vấn đề sang bên (không phải người); 「を差
し置
いて」 thường nói về người lẽ ra được ưu tiên.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (91, 10, 'Dáng vẻ – Trạng thái – Khuynh hướng', '～んばかりに', 'Như thể sắp …, gần như …
★', 'Trạng thái ở mức gần như sắp xảy ra hành động đó (thực tế chưa xảy ra).', 'V ない形 ＋ んばかりに／んばかりの ＋ N／んばかりだ
する → せんばかりに', 'Miêu tả một trạng thái mạnh đến mức trông như sắp làm A. Ví dụ 「泣かんばかりに」 là gần như
sắp khóc. Văn viết.', '[{"jp": "① 彼女は泣かんばかりに頼んできた。", "vi": "Cô ấy cầu xin như thể sắp khóc đến nơi."}, {"jp": "② 会場は割れんばかりの拍手に包まれた。", "vi": "Hội trường ngập trong tràng pháo tay như muốn vỡ tung."}, {"jp": "③ 彼は今にも飛びかからんばかりの勢いで怒鳴った。", "vi": "Anh ta quát lên với khí thế như sắp lao vào."}]'::jsonb, '⇄  ～そうだ    N4
''Trông có vẻ sắp …'' trung tính. 「んばかり」 nhấn mạnh mức độ cực đoan.
⇄  ～とばかりに    N1
''Như muốn nói rằng …'' (đi với lời nói); 「んばかりに」 đi với động từ hành động.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (92, 10, 'Dáng vẻ – Trạng thái – Khuynh hướng', '～とばかりに', 'Như muốn nói rằng …
★', 'Không nói ra nhưng thái độ, cử chỉ thể hiện rõ ý đó.', 'Câu (普通形・命令形) ＋ とばかりに', 'Người đó không nói thành lời, nhưng thái độ cho thấy như đang nói ''A''. Vế trước thường là câu trích
dẫn: 「早く帰れ」とばかりに.', '[{"jp": "① 店員は「早く帰れ」とばかりに、片付けを始めた。", "vi": "Nhân viên bắt đầu dọn dẹp như muốn nói ''về nhanh đi''."}, {"jp": "② 彼はチャンスとばかりに、自分の意見を主張した。", "vi": "Anh ta coi đó là cơ hội, liền khẳng định ý kiến của mình."}, {"jp": "③ 犬は待ってましたとばかりに、尻尾を振って飛び出した。", "vi": "Con chó như thể ''chờ mãi rồi'', vẫy đuôi lao ra."}]'::jsonb, '⇄  ～ように    N3
''Như thể'' trung tính.
⇄  ～んばかりに    N1
Đi với động từ V ない (泣かん); 「とばかりに」 đi với lời nói, câu trích dẫn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (93, 10, 'Dáng vẻ – Trạng thái – Khuynh hướng', '～ともなく／～ともなしに', 'Không có chủ ý …, vô tình …
★', 'Làm A một cách vô thức, không có mục đích rõ ràng.', 'V 辞書形 ＋ ともなく／ともなしに
疑問詞(＋助詞) ＋ ともなく', 'Nghĩa (1): làm một hành động mà không có ý định rõ ràng (見るともなく見る). Nghĩa (2): với từ để
hỏi, ''không rõ là … nào'' (どこからともなく = không biết từ đâu).', '[{"jp": "① テレビを見るともなく見ていたら、友人が映っていて驚いた。", "vi": "Đang xem tivi một cách vô thức thì giật mình thấy bạn mình xuất hiện."}, {"jp": "② 聞くともなしに、隣の人の話が耳に入ってきた。", "vi": "Không cố ý nghe nhưng câu chuyện của người bên cạnh lọt vào tai."}, {"jp": "③ どこからともなく、いい匂いが漂", "vi": "ってきた。 → Không biết từ đâu, một mùi thơm thoang thoảng bay đến."}]'::jsonb, '⇄  なんとなく    N3
''Không hiểu sao'' trung tính. 「ともなく」 thường lặp động từ (見るともなく見る).
⇄  ～ず(に)    N3
''Mà không''; 「ともなく」 là ''có làm nhưng không có chủ ý''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (94, 10, 'Dáng vẻ – Trạng thái – Khuynh hướng', '～ながらに(して)', 'Trong khi vẫn …, ngay từ khi …
★', 'Giữ nguyên trạng thái A mà vẫn có B; mang tính cố định, thành ngữ.', 'N／V ます ＋ ながらに(して)／ながらの ＋ N', 'Trạng thái A được duy trì mà vẫn xảy ra B. Kết hợp có giới hạn: 生まれながら・涙ながら・いなが
らにして・昔ながら.', '[{"jp": "① インターネットを使えば、家にいながらにして世界中の情報が手に入る。", "vi": "Dùng Internet thì ngồi ở nhà mà vẫn có được thông tin khắp thế giới."}, {"jp": "② 彼女は涙ながらに事故の様子を語った。", "vi": "Cô ấy vừa khóc vừa kể lại vụ tai nạn."}, {"jp": "③ この町には昔ながらの家並みが残っている。", "vi": "Thị trấn này vẫn còn những dãy nhà giữ nguyên dáng vẻ xưa."}, {"jp": "④ 彼は生まれながらの音楽家だ。", "vi": "Anh ấy là nhạc sĩ bẩm sinh."}]'::jsonb, '⇄  ～ながら    N4
Hai hành động đồng thời. 「ながらに(して)」 là trạng thái duy trì, mang tính thành ngữ.
⇄  ～まま    N4
''Giữ nguyên'' trung tính; 「ながらに」 có giới hạn kết hợp.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (95, 10, 'Dáng vẻ – Trạng thái – Khuynh hướng', '～ずくめ', 'Toàn là …
★', 'Bao quanh bởi toàn một thứ; thường dùng cho chuyện vui hoặc màu sắc.', 'N ＋ ずくめ', 'Mọi thứ đều là A từ đầu đến cuối. Thường dùng với 「いいこと・ごちそう・黒」, có thể tích cực
hoặc trung tính.', '[{"jp": "① 今年は結婚に昇進", "vi": "に、いいことずくめの一年だった。 → Năm nay kết hôn rồi thăng chức, toàn chuyện tốt đẹp."}, {"jp": "② 彼女は黒ずくめの服装で現れた。", "vi": "Cô ấy xuất hiện với trang phục đen từ đầu đến chân."}, {"jp": "③ 規則ずくめの生活に疲れてしまった。", "vi": "Tôi mệt mỏi với cuộc sống toàn là quy tắc."}]'::jsonb, '⇄  ～だらけ    N3
''Đầy …'' thường tiêu cực (間違いだらけ). 「ずくめ」 hay dùng cho tích cực hoặc màu sắc.
⇄  ～まみれ    N1
Bám dính đầy bề mặt (泥まみれ); 「ずくめ」 là ''toàn là'' về toàn thể.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (96, 10, 'Dáng vẻ – Trạng thái – Khuynh hướng', '～まみれ', 'Lấm lem, dính đầy …
★', 'Chất lỏng hoặc vật nhỏ bám dính đầy bề mặt, gây cảm giác khó chịu.', 'N ＋ まみれ', 'Bề mặt bị bao phủ bởi thứ dơ bẩn như bùn, mồ hôi, máu, bụi. Cũng dùng ẩn dụ: 借金まみれ (ngập
trong nợ).', '[{"jp": "① 子どもたちは泥まみれになって遊んでいた。", "vi": "Bọn trẻ chơi đùa lấm lem bùn đất."}, {"jp": "② 彼は汗まみれで働いている。", "vi": "Anh ấy làm việc mồ hôi nhễ nhại."}, {"jp": "③ 借金まみれの生活から抜", "vi": "け出 したい。 → Tôi muốn thoát khỏi cuộc sống ngập trong nợ nần."}]'::jsonb, '⇄  ～だらけ    N3
''Đầy …'' dùng rộng hơn (傷だらけ・ゴミだらけ). 「まみれ」 chỉ dùng cho thứ bám dính trên bề mặt.
⇄  ～ずくめ    N1
Toàn là, thường tích cực; 「まみれ」 tiêu cực.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (97, 10, 'Dáng vẻ – Trạng thái – Khuynh hướng', '～めく', 'Có vẻ như …, mang dáng dấp …
★', 'Có dấu hiệu, yếu tố của A (dù chưa hoàn toàn là A).', 'N ＋ めく／めいた ＋ N', 'Bắt đầu mang dáng vẻ, dấu hiệu của A. Hay gặp: 春めく (chớm xuân), 皮肉めいた (mang giọng mỉa
mai), 謎めいた (bí ẩn).', '[{"jp": "① 日差しが暖かくなり、だんだん春めいてきた。", "vi": "Nắng ấm dần, trời bắt đầu chớm xuân."}, {"jp": "② 彼は皮肉めいた言い方をした。", "vi": "Anh ta nói bằng giọng phảng phất mỉa mai."}, {"jp": "③ 謎めいた微笑みを浮かべていた。", "vi": "Cô ấy nở một nụ cười đầy bí ẩn."}]'::jsonb, '⇄  ～らしい    N4
''Đúng chất'' (春らしい); 「めく」 là ''bắt đầu có dấu hiệu''.
⇄  ～っぽい    N3
Văn nói, ''có vẻ'' (子どもっぽい); 「めく」 văn viết, kết hợp hạn chế.
⇄  ～じみる    N1
Thường tiêu cực (子どもじみた); 「めく」 trung tính.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (98, 10, 'Dáng vẻ – Trạng thái – Khuynh hướng', '～じみる', 'Có vẻ như …, nhuốm …
★', 'Mang dáng vẻ hoặc tính chất của A, thường là tính chất không tốt.', 'N ＋ じみる／じみた ＋ N', 'Dùng để chê: hành vi trẻ con (子どもじみた), bẩn thỉu (汗じみた), lỗi thời (年寄りじみた).', '[{"jp": "① そんな子どもじみたことはやめなさい。", "vi": "Đừng có làm những trò trẻ con như thế."}, {"jp": "② 汗じみたシャツを洗濯した。", "vi": "Tôi giặt chiếc áo sơ mi thấm đẫm mồ hôi."}, {"jp": "③ 彼の考え方は年寄りじみている。", "vi": "Lối suy nghĩ của anh ta già cỗi như ông già."}]'::jsonb, '⇄  ～っぽい    N3
Văn nói, trung tính hoặc tiêu cực.
⇄  ～めく    N1
Trung tính (春めく); 「じみる」 thường mang sắc thái tiêu cực.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (99, 10, 'Dáng vẻ – Trạng thái – Khuynh hướng', '～きらいがある', 'Có khuynh hướng …, hay …
★', 'Có xu hướng tự nhiên dễ làm điều không tốt.', 'V 辞書形／V ない形 ＋ きらいがある
N の ＋ きらいがある', 'Chỉ khuynh hướng không tốt của người hoặc nhóm người. Văn viết, dùng để nhận xét, phê bình một
cách tế nhị.', '[{"jp": "① 彼は物事を悲観", "vi": "的に考えるきらいがある。 → Anh ấy có khuynh hướng suy nghĩ bi quan về mọi chuyện."}, {"jp": "② 最近の若者は、すぐに結果を求めるきらいがある。", "vi": "Giới trẻ gần đây có khuynh hướng đòi hỏi kết quả ngay."}, {"jp": "③ 彼女は自分の意見を押しつけるきらいがある。", "vi": "Cô ấy hay áp đặt ý kiến của mình."}]'::jsonb, '⇄  ～傾向がある    N2
''Có xu hướng'' khách quan, trung tính. 「きらいがある」 luôn mang sắc thái tiêu cực.
⇄  ～がちだ    N3
''Hay, thường'' (病気がち); 「きらいがある」 văn viết hơn, chỉ tính cách.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (100, 10, 'Dáng vẻ – Trạng thái – Khuynh hướng', '～始末', 'Rốt cuộc đến mức …, kết cục là …
★', 'Kết quả tồi tệ sau một quá trình xấu dần; người nói bất mãn.', 'V 辞書形 ＋ 始末
だ
この始末
だ', 'Sau một chuỗi tình trạng xấu, cuối cùng dẫn đến một kết cục thậm chí còn tệ hơn. 「この始末
だ」
nghĩa là ''ra nông nỗi này''.', '[{"jp": "① 彼は毎日遅刻し、ついには無断", "vi": "で欠勤する始末 だ。 → Anh ta đi muộn hằng ngày, rốt cuộc còn nghỉ làm không phép."}, {"jp": "② 弟は親の言うことを聞かず、とうとう家出", "vi": "する始末 だ。 → Thằng em không nghe lời bố mẹ, cuối cùng còn bỏ nhà đi."}, {"jp": "③ あれだけ注意したのに、この始末", "vi": "だ。 → Đã nhắc nhở bao nhiêu lần rồi mà ra nông nỗi này."}]'::jsonb, '⇄  ～結果になった    N3
Kết quả trung tính. 「始末
だ」 luôn tiêu cực, kèm bất mãn.
⇄  ～羽目
になる    N1
Rơi vào tình cảnh khó xử (bản thân phải làm điều không muốn); 「始末
だ」 thường chê người khác.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (101, 11, 'Cảm xúc mạnh – Mức độ cực điểm – Tất yếu', '～極', 'Vô cùng …, hết sức …
★', 'Mức độ lên đến cực điểm; hai dạng nghĩa như nhau, thường dùng để phê phán.', 'A な(語幹) ＋ 極
まる
A な(語幹) ＋ 極
まりない', 'Diễn tả mức độ cao nhất của một tính chất, thường là tiêu cực (失礼・危険・不愉快). Dù có 「な
い」, 「極
まりない」 vẫn mang nghĩa khẳng định ''vô cùng''.', '[{"jp": "① 彼の態度は失礼極", "vi": "まりない。 → Thái độ của anh ta vô cùng thất lễ."}, {"jp": "② 雨の日に自転車でスマホを見ながら走るのは、危険極", "vi": "まる行為 だ。 → Vừa đạp xe dưới mưa vừa xem điện thoại là hành vi cực kỳ nguy hiểm."}, {"jp": "③ この映画は退屈極", "vi": "まりなかった。 → Bộ phim này cực kỳ nhàm chán."}]'::jsonb, '⇄  とても／非常に    N4
Trung tính. 「極
まりない」 văn viết, cảm xúc mạnh.
⇄  ～の極
み    N1
Đi với danh từ, thường tích cực hoặc trang trọng (光栄
の極
み).', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (102, 11, 'Cảm xúc mạnh – Mức độ cực điểm – Tất yếu', '～の至', 'Vô cùng …, hết sức …
★', 'Cảm xúc ở mức cao nhất; dùng trong lời chào, phát biểu trang trọng.', 'N ＋ の至
り(だ)', 'Diễn tả cảm xúc ở mức cao nhất, hay dùng trong phát biểu, lời cảm ơn trang trọng. 「若気
の至
り」
là thành ngữ: ''do bồng bột tuổi trẻ''.', '[{"jp": "① このような賞をいただき、光栄", "vi": "の至 りです。 → Được nhận giải thưởng như thế này, tôi vô cùng vinh dự."}, {"jp": "② 皆様にご迷惑をおかけし、恐縮", "vi": "の至 りです。 → Đã gây phiền phức cho quý vị, tôi hết sức áy náy."}, {"jp": "③ あれは若気", "vi": "の至 りだった。 → Đó là do bồng bột thời trẻ."}]'::jsonb, '⇄  とても    N5
Trung tính.
⇄  ～の極
み    N1
Gần nghĩa; 「の至
り」 thường đi với cảm xúc khiêm nhường (光栄
・恐縮
・感激).', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (103, 11, 'Cảm xúc mạnh – Mức độ cực điểm – Tất yếu', '～の極', 'Đỉnh điểm của …, cực kỳ …
★', 'Trạng thái ở mức tột cùng, có thể tích cực hoặc tiêu cực.', 'N ＋ の極
み(だ)', 'Diễn tả trạng thái đạt đến cực điểm. Có thể dùng với nghĩa tích cực (贅沢の極
み) hoặc tiêu cực (疲労
の極
み・無責任の極
み).', '[{"jp": "① 一流ホテルのスイートに泊まるなんて、贅沢の極", "vi": "みだ。 → Ở phòng suite của khách sạn hạng nhất, đúng là xa xỉ tột bậc."}, {"jp": "② 徹夜続きで、疲労", "vi": "の極 みに達していた。 → Thức trắng liên tục, tôi đã mệt mỏi đến cực độ."}, {"jp": "③ 事故の責任を部下", "vi": "に押しつけるとは、無責任の極 みだ。 → Đổ trách nhiệm tai nạn cho cấp dưới, đúng là vô trách nhiệm hết mức."}]'::jsonb, '⇄  ～極
まりない    N1
Đi với tính từ đuôi な; 「の極
み」 đi với danh từ.
⇄  ～の至
り    N1
Thường dùng trong lời khiêm nhường; 「の極
み」 dùng rộng hơn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (104, 11, 'Cảm xúc mạnh – Mức độ cực điểm – Tất yếu', '～てやまない', 'Luôn luôn …, không ngừng (mong, yêu …)
★', 'Cảm xúc mạnh mẽ kéo dài mãi; văn viết, dùng trong diễn văn, thư từ.', 'V て ＋ やまない', 'Một cảm xúc (mong muốn, yêu thương, kính trọng) tồn tại mạnh mẽ và liên tục. Thường đi với động
từ chỉ cảm xúc.', '[{"jp": "① 皆様のご健康を願ってやみません。", "vi": "Tôi luôn cầu chúc sức khỏe của quý vị."}, {"jp": "② 彼は生涯、故郷を愛してやまなかった。", "vi": "Suốt cuộc đời, ông ấy luôn yêu quê hương tha thiết."}, {"jp": "③ 私が尊敬してやまない恩師の言葉です。", "vi": "Đây là lời của người thầy mà tôi luôn kính trọng."}]'::jsonb, '⇄  ～ている    N5
Trạng thái trung tính.
⇄  ～てならない    N2
Cảm xúc tự phát không kiềm chế được (心配でならない); 「てやまない」 trang trọng, cảm xúc tích
cực lâu dài.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (105, 11, 'Cảm xúc mạnh – Mức độ cực điểm – Tất yếu', '～を禁', 'Không thể kìm nén …
★', 'Cảm xúc tự nhiên trào dâng, không kìm được (văn viết).', 'N ＋ を禁
じ得
ない', 'Khi chứng kiến một sự việc, cảm xúc tự nhiên nảy sinh và không thể kiềm chế. Danh từ là cảm xúc:
涙・怒り・同情
・驚き.', '[{"jp": "① 被災者の話を聞いて、涙を禁", "vi": "じ得 なかった。 → Nghe câu chuyện của người bị thiên tai, tôi không cầm được nước mắt."}, {"jp": "② 不公平な判決", "vi": "に、怒りを禁 じ得 ない。 → Trước bản án bất công, tôi không kìm được cơn giận."}, {"jp": "③ 彼の境遇", "vi": "には同情 を禁 じ得 ない。 → Tôi không khỏi thương cảm trước hoàn cảnh của anh ấy."}]'::jsonb, '⇄  ～ずにはいられない    N2
Đi với động từ, văn nói hơn (泣かずにはいられない). 「を禁
じ得
ない」 đi với danh từ, văn viết.
⇄  ～てならない    N2
Cảm xúc tự phát; 「を禁
じ得
ない」 trang trọng hơn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (106, 11, 'Cảm xúc mạnh – Mức độ cực điểm – Tất yếu', '～といったらない', '… không gì bằng, hết chỗ nói
★', 'Mức độ đặc biệt cao, không thể diễn tả bằng lời.', 'N／A い ＋ といったらない
～といったらありはしない／ったらない (văn nói)', 'Nhấn mạnh rằng mức độ cao đến mức không lời nào tả xiết. Dùng cho cả tích cực và tiêu cực.', '[{"jp": "① 初めて富士山の頂上から見た朝日の美しさといったらなかった。", "vi": "Vẻ đẹp của bình minh lần đầu tiên ngắm từ đỉnh Phú Sĩ thì không gì sánh bằng."}, {"jp": "② 満員電車で毎日通勤するつらさといったらない。", "vi": "Nỗi khổ đi làm bằng tàu chật ních mỗi ngày thì khỏi phải nói."}, {"jp": "③ あの時の恥ずかしさといったらありはしない。", "vi": "Lúc ấy xấu hổ hết chỗ nói."}]'::jsonb, '⇄  とても    N5
Trung tính.
⇄  ～限りだ    N2
Cảm xúc của chính người nói (嬉しい限りだ); 「といったらない」 dùng rộng hơn, cả cho đánh giá.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (107, 11, 'Cảm xúc mạnh – Mức độ cực điểm – Tất yếu', '～てはばからない', 'Không ngần ngại …, thẳng thừng …
★', 'Nói hoặc làm điều táo bạo một cách công khai, không e dè.', 'V て ＋ はばからない', 'Người đó thẳng thắn tuyên bố hoặc làm điều mà người khác có thể e ngại. Thường đi với động từ
nói: 公言
する・断言
する・言う.', '[{"jp": "① 彼は自分が天才", "vi": "だと公言 してはばからない。 → Anh ta không ngần ngại tuyên bố công khai rằng mình là thiên tài."}, {"jp": "② その政治家は、増税は必要だと言ってはばからなかった。", "vi": "Chính trị gia đó không e dè khẳng định việc tăng thuế là cần thiết."}, {"jp": "③ 彼女は社長の方針を批判してはばからない。", "vi": "Cô ấy thẳng thừng phê phán đường lối của giám đốc."}]'::jsonb, '⇄  遠慮なく    N3
''Không khách sáo'' trung tính.
⇄  ～て平気だ    N3
''Làm … mà thản nhiên''; 「てはばからない」 văn viết, nhấn mạnh sự công khai.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (108, 11, 'Cảm xúc mạnh – Mức độ cực điểm – Tất yếu', '～ずにはおかない', 'Chắc chắn sẽ …, nhất định …
★', '(1) Tự nhiên gây ra cảm xúc (2) Ý chí quyết tâm làm cho bằng được.', 'V ない形 ＋ ずにはおかない
する → せずにはおかない', 'Nghĩa (1): sự việc chắc chắn khiến người ta có cảm xúc (感動させずにはおかない). Nghĩa (2): ý chí
mạnh của người nói (謝らせずにはおかない).', '[{"jp": "① 彼の演奏は、聴く人を感動させずにはおかない。", "vi": "Tiếng đàn của anh ấy chắc chắn làm người nghe xúc động."}, {"jp": "② この映画は、見る人に深い印象を与えずにはおかないだろう。", "vi": "Bộ phim này chắc chắn sẽ để lại ấn tượng sâu sắc cho người xem."}, {"jp": "③ 今度こそ、真相", "vi": "を突き止めずにはおかない。 → Lần này nhất định tôi sẽ làm rõ sự thật."}]'::jsonb, '⇄  必ず～する    N4
Trung tính.
⇄  ～ずにはいられない    N2
Cảm xúc của bản thân không kìm được; 「ずにはおかない」 là tác động lên người khác hoặc ý chí
mạnh.
⇄  ～ずにはすまない    N1
Nghĩa vụ (không thể không làm); 「ずにはおかない」 là ý chí hoặc tác động tự nhiên.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (109, 11, 'Cảm xúc mạnh – Mức độ cực điểm – Tất yếu', '～ずにはすまない', 'Không thể không …, buộc phải …
★', 'Xét về lẽ thường, hoàn cảnh hay đạo lý thì bắt buộc phải làm.', 'V ない形 ＋ ずにはすまない
V ない ＋ ないではすまない', 'Dựa vào tình huống, quy tắc xã hội, không thể không làm A, nếu không sẽ không êm chuyện.', '[{"jp": "① 人のものを壊したのだから、弁償", "vi": "せずにはすまない。 → Đã làm hỏng đồ của người ta thì không thể không bồi thường."}, {"jp": "② これだけ迷惑をかけたのだから、謝らずにはすまないだろう。", "vi": "Đã gây phiền phức đến mức này thì chắc phải xin lỗi thôi."}, {"jp": "③ 大切な会議を欠席したのだから、上司に説明しないではすまない。", "vi": "Đã vắng mặt cuộc họp quan trọng thì không thể không giải thích với sếp."}]'::jsonb, '⇄  ～なければならない    N4
Nghĩa vụ trung tính. 「ずにはすまない」 nhấn mạnh ''hoàn cảnh không cho phép không làm''.
⇄  ～ずにはおかない    N1
Ý chí hoặc tác động tự nhiên; 「ずにはすまない」 là nghĩa vụ xã hội.
⇄  ～ではすまされない    N1
''Không thể cho qua bằng …'' (nhóm 13).', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (110, 11, 'Cảm xúc mạnh – Mức độ cực điểm – Tất yếu', '～を余儀', 'Buộc phải …, đành phải …
★', 'Hoàn cảnh bất khả kháng buộc phải làm điều không mong muốn.', 'N ＋ を余儀
なくされる (bị buộc)
N ＋ を余儀
なくさせる (khiến ai buộc phải)', '「される」: chủ ngữ bị hoàn cảnh ép phải làm A. 「させる」: một sự việc khiến ai đó phải làm A.
Văn viết, hay gặp trong tin tức.', '[{"jp": "① 台風の影響で、試合は中止を余儀", "vi": "なくされた。 → Do ảnh hưởng của bão, trận đấu buộc phải hủy."}, {"jp": "② 業績", "vi": "悪化 により、会社は工場の閉鎖 を余儀 なくされた。 → Do kết quả kinh doanh xấu đi, công ty buộc phải đóng cửa nhà máy."}, {"jp": "③ 大雪が住民に避難", "vi": "を余儀 なくさせた。 → Trận tuyết lớn đã khiến người dân buộc phải đi sơ tán."}]'::jsonb, '⇄  ～ざるを得ない    N2
''Không thể không'' với động từ, chủ thể tự quyết; 「を余儀
なくされる」 đi với danh từ, do hoàn cảnh
bên ngoài ép.
⇄  ～しかない    N4
Văn nói.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (111, 12, 'Đánh giá – Phán đoán – Không cần thiết', '～までもない', 'Không cần phải …, chẳng cần …
★', 'Việc quá rõ ràng hoặc đơn giản nên không cần làm đến mức đó.', 'V 辞書形 ＋ までもない
言うまでもなく', 'Vì việc đã rõ ràng hoặc đơn giản nên không cần làm A. 「言うまでもない」 là cụm cực kỳ phổ biến:
''khỏi phải nói''.', '[{"jp": "① そんな簡単なことは、わざわざ先生に聞くまでもない。", "vi": "Chuyện đơn giản thế thì chẳng cần mất công hỏi thầy."}, {"jp": "② 健康が大切なことは言うまでもない。", "vi": "Sức khỏe quan trọng thì khỏi phải nói."}, {"jp": "③ 電話で済む用件", "vi": "だから、会いに行くまでもない。 → Việc có thể giải quyết qua điện thoại nên không cần đến gặp."}]'::jsonb, '⇄  ～なくてもいい    N4
''Không cần cũng được'' trung tính. 「までもない」 nhấn mạnh việc quá hiển nhiên.
⇄  ～には及
ばない    N1
''Không cần'' thường dùng khi đáp lại người khác một cách lịch sự.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (112, 12, 'Đánh giá – Phán đoán – Không cần thiết', '～には及', '(1) Không cần phải … (2) Không bằng …
★', '(1) Từ chối lịch sự sự lo lắng của người khác (2) Không sánh bằng.', 'V 辞書形／N ＋ には及ばない
N ＋ に(は)及ばない (không bằng)', 'Nghĩa (1): ''không đến mức phải làm'', thường dùng để trấn an, đáp lại người khác. Nghĩa (2): ''không
bằng, không sánh được với''.', '[{"jp": "① わざわざ来ていただくには及", "vi": "びません。メールで結構です。 → Không cần anh phải mất công đến tận nơi. Gửi email là được rồi."}, {"jp": "② 軽い風邪ですから、心配には及", "vi": "びません。 → Chỉ là cảm nhẹ thôi, không cần lo lắng."}, {"jp": "③ 料理の腕では、私は母には及", "vi": "ばない。 → Về tay nghề nấu ăn, tôi không bằng mẹ."}]'::jsonb, '⇄  ～なくてもいい    N4
Trung tính. 「には及
ばない」 lịch sự, trang trọng.
⇄  ～までもない    N1
Nhấn mạnh việc quá hiển nhiên; 「には及
ばない」 thường dùng khi đáp lời người khác.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (113, 12, 'Đánh giá – Phán đoán – Không cần thiết', '～にはあたらない', 'Không đáng để …, chẳng có gì đáng …
★', 'Sự việc không đến mức phải phản ứng (ngạc nhiên, khen, chê) như vậy.', 'V 辞書形／N ＋ にはあたらない', 'Người nói đánh giá rằng sự việc không đáng để ngạc nhiên, khen ngợi hay trách móc. Động từ
thường là 驚く・非難
する・称賛する.', '[{"jp": "① 彼が合格したのは、驚くにはあたらない。毎日努力していたのだから。", "vi": "Việc anh ấy đỗ chẳng có gì đáng ngạc nhiên. Vì ngày nào cũng cố gắng mà."}, {"jp": "② 子どものいたずらだ。そんなに責めるにはあたらない。", "vi": "Trò nghịch của trẻ con thôi. Không đáng phải trách mắng đến thế."}, {"jp": "③ この程度の成果", "vi": "は、称賛にはあたらない。 → Thành quả ở mức này thì không đáng để ca ngợi."}]'::jsonb, '⇄  ～必要はない    N3
''Không cần thiết'' trung tính. 「にはあたらない」 là đánh giá ''không đáng''.
⇄  ～までもない    N1
Không cần làm vì quá rõ; 「にはあたらない」 không đáng phản ứng.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (114, 12, 'Đánh giá – Phán đoán – Không cần thiết', '～に足', 'Đáng để … / Không đáng để …
★', 'Có đủ giá trị (hoặc không đủ giá trị) để làm A.', 'V 辞書形／N ＋ に足
る ＋ N
V 辞書形／N ＋ に足
りない／に足
らない', '「に足
る」: xứng đáng, đủ giá trị để làm A (信頼するに足
る). 「に足
りない」: không đáng để làm A
(取るに足
りない = vặt vãnh, không đáng kể).', '[{"jp": "① 彼は信頼するに足", "vi": "る人物だ。 → Anh ấy là người đáng tin cậy."}, {"jp": "② それは取るに足", "vi": "りない問題だ。 → Đó là vấn đề vặt vãnh, không đáng kể."}, {"jp": "③ 満足するに足", "vi": "る結果は得られなかった。 → Đã không đạt được kết quả đủ để hài lòng."}]'::jsonb, '⇄  ～に値
する    N1
Gần nghĩa với 「に足
る」 (一読に値
する). 「に足
る」 hay đi với 信頼する・尊敬する・満足する.
⇄  ～てもいい    N4
Cho phép; không mang tính đánh giá giá trị.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (115, 12, 'Đánh giá – Phán đoán – Không cần thiết', '～に堪', '(1) Đáng để … (2) Không thể chịu nổi … (3) Vô cùng (cảm xúc)
★', '(1) Đủ giá trị (2) Quá tệ đến mức không chịu nổi (3) 感謝・同情
に堪
えない: vô cùng.', 'V 辞書形 ＋ に堪
える／に堪
えない
N ＋ に堪
えない (cảm xúc)', '「に堪
える」: xứng đáng để làm (鑑賞に堪
える). 「に堪
えない」 với động từ 見る・聞く: tệ đến
mức không xem, nghe nổi. 「に堪
えない」 với danh từ cảm xúc: vô cùng (感謝に堪
えない).', '[{"jp": "① この作品は、大人の鑑賞にも十分堪", "vi": "える。 → Tác phẩm này hoàn toàn đáng để người lớn thưởng thức."}, {"jp": "② 彼らの言い争いは聞くに堪", "vi": "えない。 → Cuộc cãi vã của họ nghe không lọt tai."}, {"jp": "③ 皆様の温かいご支援に、感謝に堪", "vi": "えません。 → Tôi vô cùng biết ơn sự ủng hộ nồng hậu của quý vị."}]'::jsonb, '⇄  ～に足
る    N1
Gần nghĩa (1); 「に堪
える」 hay đi với 鑑賞・批判・使用.
⇄  ～てたまらない    N2
Cảm xúc không chịu được (văn nói); 「に堪
えない」 trang trọng.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (116, 12, 'Đánh giá – Phán đoán – Không cần thiết', '～てしかるべきだ', 'Lẽ ra phải …, đáng lẽ đương nhiên …
★', 'Theo lẽ thường, việc A là đương nhiên và hợp lý (thường hàm ý thực tế không như
vậy).', 'V て ＋ しかるべきだ
A くて ＋ しかるべきだ
しかるべき ＋ N', 'Người nói cho rằng làm A là hợp lẽ, đương nhiên. Thường dùng để phê phán việc thực tế không
đúng như vậy. 「しかるべき＋N」 nghĩa là ''thích đáng''.', '[{"jp": "① これだけの被害が出たのだから、会社は謝罪してしかるべきだ。", "vi": "Thiệt hại lớn thế này thì lẽ đương nhiên công ty phải xin lỗi."}, {"jp": "② 彼の功績は、もっと評価されてしかるべきだ。", "vi": "Công lao của anh ấy đáng lẽ phải được đánh giá cao hơn."}, {"jp": "③ しかるべき手続きを経て、申請してください。", "vi": "Hãy nộp đơn sau khi làm các thủ tục thích đáng."}]'::jsonb, '⇄  ～べきだ    N3
''Nên'' về đạo lý. 「てしかるべきだ」 trang trọng, nhấn mạnh tính hợp lý đương nhiên.
⇄  ～のは当然だ    N3
''Là đương nhiên'' trung tính.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (117, 12, 'Đánh giá – Phán đoán – Không cần thiết', '～べくもない', 'Hoàn toàn không thể …
★', 'Phủ định tuyệt đối khả năng; thường đi với một số động từ cố định.', 'V 辞書形 ＋ べくもない
する → すべくもない', 'Diễn tả việc A là không thể, nằm ngoài khả năng hoặc không có cách nào. Văn viết, kết hợp cố định
với 知る・望む・比べる.', '[{"jp": "① 当時の私には、彼の苦しみなど知るべくもなかった。", "vi": "Tôi lúc đó hoàn toàn không thể biết được nỗi khổ của anh ấy."}, {"jp": "② 大企業と比べるべくもないが、うちの会社にも強みはある。", "vi": "Không thể so sánh với doanh nghiệp lớn, nhưng công ty chúng tôi cũng có thế mạnh."}, {"jp": "③ この給料では、家を買うことなど望むべくもない。", "vi": "Với mức lương này, mua nhà là điều không thể mơ tới."}]'::jsonb, '⇄  ～ようがない    N2
''Không có cách nào'' vì thiếu phương tiện; 「べくもない」 văn viết, dùng với một số động từ cố định.
⇄  ～わけがない    N3
Phủ định khả năng dựa trên lập luận.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (118, 12, 'Đánh giá – Phán đoán – Không cần thiết', '～ないものでもない', 'Cũng không phải là không …
★', 'Khẳng định yếu: có khả năng, tùy điều kiện thì có thể làm.', 'V ない形 ＋ ないものでもない
V ない ＋ ないでもない', 'Phủ định của phủ định, mang nghĩa khẳng định ở mức yếu, dè dặt: ''nếu điều kiện cho phép thì cũng
có thể …''.', '[{"jp": "① 条件次第では、引き受けないものでもない。", "vi": "Tùy điều kiện, tôi cũng không phải là không nhận."}, {"jp": "② 急げば、間に合わないものでもない。", "vi": "Nếu gấp rút thì cũng không phải là không kịp."}, {"jp": "③ 彼の気持ちも分からないものでもない。", "vi": "Tôi cũng không phải là không hiểu cảm giác của anh ấy."}]'::jsonb, '⇄  ～かもしれない    N4
Khả năng trung tính. 「ないものでもない」 thể hiện sự miễn cưỡng, dè dặt.
⇄  ～ないこともない    N3
Nghĩa gần như giống; 「ないものでもない」 văn viết hơn.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (119, 12, 'Đánh giá – Phán đoán – Không cần thiết', '～までだ／～までのことだ', '(1) Chỉ còn cách … (2) Chỉ là … mà thôi
★', '(1) Nếu không được thì làm cách khác, thái độ quyết đoán (2) Chỉ đơn giản là, không có
ý gì sâu xa.', 'V 辞書形 ＋ までだ (chỉ còn cách)
V た形 ＋ までだ／までのことだ (chỉ là)', 'Nghĩa (1) (V 辞書形): nếu phương án này không được thì chỉ cần làm cách khác, không sao cả.
Nghĩa (2) (V た形): tôi chỉ làm việc đó thôi, không có ý gì khác.', '[{"jp": "① 電車がなければ、歩いて帰るまでだ。", "vi": "Nếu không có tàu thì đi bộ về là được."}, {"jp": "② 今年がだめなら、来年また挑戦するまでのことだ。", "vi": "Năm nay không được thì sang năm thử thách lại thôi."}, {"jp": "③ 当然のことをしたまでです。お礼には及", "vi": "びません。 → Tôi chỉ làm điều đương nhiên thôi. Không cần cảm ơn đâu."}]'::jsonb, '⇄  ～しかない    N4
''Chỉ còn cách'' có sắc thái bất đắc dĩ; 「までだ」 thể hiện thái độ quyết đoán, không bận tâm.
⇄  ～だけだ    N5
''Chỉ là'' trung tính; 「たまでだ」 khiêm tốn, lịch sự.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (120, 12, 'Đánh giá – Phán đoán – Không cần thiết', '～でなくてなんだろう', 'Nếu không phải … thì là gì? (chính là …)
★', 'Câu hỏi tu từ khẳng định mạnh: đây chính là A, không gì khác.', 'N ＋ でなくてなんだろう(か)', 'Người nói khẳng định một cách cảm xúc rằng sự việc chính là A. Văn viết, hay gặp trong tiểu luận,
văn học.', '[{"jp": "① 命をかけて子どもを守る。これが愛でなくてなんだろう。", "vi": "Đánh đổi mạng sống để bảo vệ con. Đây không phải là tình yêu thì là gì?"}, {"jp": "② 偶然二人が同じ日に生まれたなんて、運命", "vi": "でなくてなんだろうか。 → Hai người tình cờ sinh cùng ngày, đó không phải là định mệnh thì là gì?"}, {"jp": "③ 国民の声を無視するのは、政治の怠慢", "vi": "でなくてなんだろう。 → Phớt lờ tiếng nói của người dân, đó chẳng phải là sự tắc trách của chính trị sao?"}]'::jsonb, '⇄  ～にほかならない    N2
''Chính là …'' khẳng định trực tiếp. 「でなくてなんだろう」 dùng câu hỏi tu từ, cảm xúc mạnh hơn.
⇄  ～ではないだろうか    N3
Đưa ý kiến một cách dè dặt; 「でなくてなんだろう」 khẳng định mạnh.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (121, 13, 'Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt', '～まじき', 'Không được phép …, không thể chấp nhận được
★', 'Hành vi trái với đạo lý của người ở cương vị đó; thường đi kèm 「N にあるまじき」.', 'V 辞書形 ＋ まじき ＋ N
する → すまじき／するまじき', 'Phê phán gay gắt hành vi không thể chấp nhận đối với người có địa vị, nghề nghiệp nhất định. Cấu
trúc hay gặp: 「N として／N にあるまじき行為
」.', '[{"jp": "① 生徒に暴力", "vi": "をふるうなど、教師にあるまじき行為 だ。 → Dùng bạo lực với học sinh là hành vi không thể chấp nhận ở một giáo viên."}, {"jp": "② 賄賂を受け取るとは、政治家としてあるまじきことだ。", "vi": "Nhận hối lộ là điều không được phép với tư cách một chính trị gia."}, {"jp": "③ それは医師として許すまじき過", "vi": "ちだ。 → Đó là sai lầm không thể tha thứ đối với một bác sĩ."}]'::jsonb, '⇄  ～べきではない    N3
''Không nên'' trung tính. 「まじき」 văn viết, phê phán gay gắt hơn.
⇄  ～てはならない    N4
Cấm đoán trực tiếp.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (122, 13, 'Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt', '～べからず／～べからざる', 'Cấm …, không được …
★', 'Cấm đoán mạnh kiểu biển báo; 「べからざる」 đứng trước danh từ.', 'V 辞書形 ＋ べからず (cuối câu)
V 辞書形 ＋ べからざる ＋ N
する → すべからず', '「べからず」 dùng ở cuối câu như biển cấm. 「べからざる＋N」 nghĩa là ''không được phép'' hoặc
''không thể thiếu'' (欠
くべからざる = không thể thiếu).', '[{"jp": "① 芝生に入るべからず。", "vi": "Cấm đi vào bãi cỏ."}, {"jp": "② 初心", "vi": "忘 るべからず。 → Chớ quên tâm niệm ban đầu."}, {"jp": "③ 水は人間の生活に欠", "vi": "くべからざるものだ。 → Nước là thứ không thể thiếu trong cuộc sống con người."}, {"jp": "④ それは許すべからざる行為", "vi": "だ。 → Đó là hành vi không thể tha thứ."}]'::jsonb, '⇄  ～な    N4
Mệnh lệnh cấm trong văn nói.
⇄  ～てはいけない    N5
Cấm đoán thông thường.
⇄  ～まじき    N1
Phê phán hành vi theo cương vị; 「べからず」 là lệnh cấm chung.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (123, 13, 'Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt', '～ずじまい', 'Rốt cuộc đã không …
★', 'Định làm nhưng cuối cùng không làm được, kèm tiếc nuối.', 'V ない形 ＋ ずじまい(だ／に終わる)
する → せずじまい', 'Một việc đã có ý định làm, nhưng vì lý do nào đó mà cuối cùng không làm được. Người nói tiếc nuối.', '[{"jp": "① 忙しくて、彼女に本当の気持ちを言えずじまいだった。", "vi": "Vì bận nên rốt cuộc tôi đã không nói được tình cảm thật với cô ấy."}, {"jp": "② せっかく京都に行ったのに、金閣寺は見ずじまいだった。", "vi": "Đã cất công đến Kyoto mà rốt cuộc không xem được chùa Vàng."}, {"jp": "③ 買ったまま読まずじまいの本が何冊もある。", "vi": "Có mấy cuốn sách mua về rồi rốt cuộc chẳng đọc."}]'::jsonb, '⇄  ～ないで終わる    N3
Văn nói tương đương.
⇄  結局～なかった    N3
Trung tính; 「ずじまい」 có sắc thái tiếc nuối.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (124, 13, 'Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt', '～が関', 'Nhiều lắm cũng chỉ … là cùng
★', 'Giới hạn tối đa có thể làm được, và giới hạn đó cũng không cao.', 'V 辞書形 ＋ のが関
の山
だ
N ＋ が関
の山
だ', 'Người nói đánh giá rằng dù cố gắng thì cũng chỉ đạt được mức thấp đó mà thôi. Sắc thái coi nhẹ, bi
quan.', '[{"jp": "① 今の私の実力では、予選を通過するのが関", "vi": "の山 だ。 → Với thực lực hiện tại, tôi nhiều lắm cũng chỉ qua được vòng loại."}, {"jp": "② この給料では、月に一回外食するのが関", "vi": "の山 だ。 → Với mức lương này, nhiều lắm mỗi tháng đi ăn ngoài được một lần."}, {"jp": "③ 急いでも、10 時に着くのが関", "vi": "の山 だろう。 → Dù có vội thì sớm nhất cũng phải 10 giờ mới đến."}]'::jsonb, '⇄  せいぜい    N2
''Cùng lắm'' phó từ, thường đi kèm 「が関
の山
」.
⇄  ～にすぎない    N2
''Chỉ là'' hạ thấp; 「が関
の山
」 nhấn mạnh giới hạn tối đa có thể.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (125, 13, 'Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt', '～とは', '… mà lại … (thật bất ngờ)
★', 'Biểu lộ ngạc nhiên, cảm thán trước sự việc ngoài dự đoán.', '普通形 ＋ とは
～とは驚いた／思わなかった', 'Đặt ở cuối câu hoặc trước 「驚いた・思わなかった」 để thể hiện sự ngạc nhiên, phẫn nộ hoặc cảm
thán. Phần sau thường được lược bỏ.', '[{"jp": "① あの真面目な彼が嘘をつくとは。", "vi": "Anh ta nghiêm túc như thế mà lại nói dối."}, {"jp": "② 10 年ぶりにこんなところで会えるとは思わなかった。", "vi": "Không ngờ sau 10 năm lại gặp nhau ở chỗ như thế này."}, {"jp": "③ 一人で全部食べてしまったとは驚いた。", "vi": "Một mình ăn hết sạch, thật là ngạc nhiên."}]'::jsonb, '⇄  ～なんて    N3
Văn nói, có thể kèm khinh thường; 「とは」 văn viết hơn.
⇄  ～とは～のことだ    N3
''… nghĩa là …'' (định nghĩa). Khác nghĩa.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (126, 13, 'Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt', '～ごとき／～ごとく', 'Như là …, giống như …
★', 'Cách so sánh văn viết; 「N ごとき」 còn dùng để hạ thấp.', 'N の／V た(が) ＋ ごとく (= ように)
N の ＋ ごとき ＋ N (= ような)
N ＋ ごとき (khinh miệt)', '「ごとく」 = 「ように」, 「ごとき」 = 「ような」 trong văn viết. Ngoài ra 「私ごとき」 là khiêm
tốn, 「お前ごとき」 là coi thường.', '[{"jp": "① 時間は矢", "vi": "のごとく過ぎていく。 → Thời gian trôi đi như tên bắn."}, {"jp": "② 前述のごとく、計画は来月から始まる。", "vi": "Như đã nói ở trên, kế hoạch sẽ bắt đầu từ tháng sau."}, {"jp": "③ 私ごときにこのような大役が務", "vi": "まるでしょうか。 → Người như tôi liệu có đảm đương nổi trọng trách thế này không?"}]'::jsonb, '⇄  ～ように／～ような    N4
Văn nói; 「ごとく／ごとき」 là phiên bản văn viết cổ.
⇄  ～みたいに    N4
Văn nói thân mật.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (127, 13, 'Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt', '～たるや', 'Nói đến … thì (thật đáng kinh ngạc)
★', 'Nêu chủ đề để nhấn mạnh mức độ đặc biệt của nó.', 'N ＋ たるや', 'Đưa N lên làm chủ đề rồi miêu tả mức độ đáng kinh ngạc. Văn viết, hơi cường điệu.', '[{"jp": "① その迫力たるや、言葉では言い表せないほどだった。", "vi": "Sức mạnh của nó thì không lời nào tả xiết."}, {"jp": "② 彼の怒りようたるや、すさまじいものだった。", "vi": "Cơn giận của anh ấy thì thật khủng khiếp."}, {"jp": "③ その料理の味たるや、一度食べたら忘れられない。", "vi": "Hương vị món ăn đó thì đã ăn một lần là không quên được."}]'::jsonb, '⇄  ～は    N5
Nêu chủ đề trung tính.
⇄  ～といったら    N3
''Nói đến …'' trong văn nói; 「たるや」 trang trọng, nhấn mạnh mức độ đặc biệt.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (128, 13, 'Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt', '～ずとも', 'Dù không … cũng (được)
★', 'Không cần làm A thì vẫn đạt được B (văn viết của 「なくても」).', 'V ない形 ＋ ずとも
する → せずとも', 'Tương đương 「～なくても」 trong văn viết, cổ điển. Thường đi với 「～わかる・～いい・～でき
る」.', '[{"jp": "① 言わずとも、君の気持ちは分かっている。", "vi": "Dù cậu không nói, tôi cũng hiểu cảm giác của cậu."}, {"jp": "② 急がずとも、まだ時間は十分ある。", "vi": "Không cần vội đâu, vẫn còn nhiều thời gian."}, {"jp": "③ そんなことは調べずとも分かる。", "vi": "Chuyện đó thì không cần tra cũng biết."}]'::jsonb, '⇄  ～なくても    N4
Văn nói; 「ずとも」 văn viết.
⇄  ～までもない    N1
''Không cần đến mức …''; 「ずとも」 nhấn mạnh ''dù không … vẫn''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (129, 13, 'Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt', '～ことなしに', '(1) Mà không … (2) Nếu không … thì không thể …
★', 'Phiên bản động từ của 「なしに」: không làm A thì không thể B.', 'V 辞書形 ＋ ことなしに(は)', 'Nghĩa (1): làm B mà không làm A. Nghĩa (2): 「～ことなしには～ない」, nếu không làm A thì không
thể B. Văn viết.', '[{"jp": "① 努力することなしに、成功は得られない。", "vi": "Không nỗ lực thì không thể có được thành công."}, {"jp": "② 彼は休むことなしに、10 時間働き続けた。", "vi": "Anh ấy làm việc liên tục 10 tiếng không nghỉ."}, {"jp": "③ 相手を理解することなしには、本当の信頼関係は築けない。", "vi": "Không thấu hiểu đối phương thì không thể xây dựng được mối quan hệ tin cậy thật sự."}]'::jsonb, '⇄  ～ないで    N4
''Mà không'' văn nói.
⇄  ～なくして(は)／～なしに    N1
Đi với danh từ; 「ことなしに」 đi với động từ.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES (130, 13, 'Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt', '～ではすまされない', 'Không thể cho qua chỉ bằng …
★', 'Sự việc nghiêm trọng, không thể giải quyết qua loa bằng cách đó.', 'N／普通形 ＋ ではすまされない
～では済まされない', 'Khẳng định sự việc nghiêm trọng đến mức không thể kết thúc bằng một lời xin lỗi hay lý do nhẹ
nhàng như A. Hay gặp: 知らなかったではすまされない.', '[{"jp": "① 社会人なら、知らなかったではすまされない。", "vi": "Đã là người đi làm thì không thể cho qua chỉ bằng câu ''tôi không biết''."}, {"jp": "② これほどの被害を出しておいて、謝罪だけではすまされない。", "vi": "Gây ra thiệt hại đến mức này thì không thể chỉ xin lỗi là xong."}, {"jp": "③ 冗談ではすまされない発言", "vi": "だ。 → Đó là phát ngôn không thể coi là chuyện đùa."}]'::jsonb, '⇄  ～ずにはすまない    N1
Phải làm A thì mới xong (nghĩa vụ); 「ではすまされない」 là A chưa đủ để kết thúc.
⇄  ～てはいけない    N5
Cấm đoán; không mang nghĩa ''chưa đủ''.', '') ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (1, 1, 1, '次第', '[]'::jsonb, 2, 'が早', 'いか 彼女は電話を切るが早 いか、部屋を飛び出していった。 → Cô ấy vừa cúp máy là lao ra khỏi phòng.', 'Vế sau là hành động thực tế đã xảy ra ngay lập tức, nên chọn 「が早
いか」. 「次第」 đi với
V ます và vế sau là ý chí hướng tương lai; 「うちに」 nghĩa là ''trong lúc''; 「以来」 phải đi với V て.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (2, 1, 2, 'が早 いか', '[]'::jsonb, 4, 'や否', 'や 合格者の番号が張り出されるや否 や、受験生たちが一斉に掲示板に駆け寄った。 → Số báo danh người đỗ vừa được dán lên, các thí sinh đồng loạt chạy ùa đến bảng thông báo.', 'B là phản ứng tức thì trước A, chủ ngữ hai vế khác nhau, nên 「や否
や」 phù hợp. 「そばか
ら」 dùng cho việc lặp lại; 「につけ」 vế sau là cảm xúc; 「からというもの」 phải đi với V て và vế sau
là trạng thái kéo dài.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (3, 1, 3, 'うちに', '[]'::jsonb, 1, 'なり', '母は私の顔を見るなり、「どうしたの、その髪！」と叫んだ。 → Mẹ vừa thấy mặt tôi liền hét lên: ''Tóc con làm sao thế kia!''.', 'Cùng chủ ngữ (mẹ), hành động sau mang tính bất ngờ, nên chọn 「なり」. 「をもって」 và
「を皮切
りに」 đi với danh từ; 「にあって」 chỉ hoàn cảnh.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (4, 1, 4, '以来 合格者の番号が張り出される（  ）、受験生たちが一斉に掲示板に駆け寄った。', '["そばから", "につけ", "からというもの", "や否 や 母は私の顔を見る（  ）、「どうしたの、その髪！」と叫んだ。 1  なり 2  をもって 3  を皮切 りに 4  にあって いくら注意しても、うちの子は叱られた（  ）同じいたずらを繰り返す。 1  を限 りに 2  ものの 3  そばから 4  なり 犬を飼い始めて（  ）、父は毎朝欠かさず散歩に出かけるようになった。 1  からには 2  以上 3  からというもの 4  からして 大阪での講演会を（  ）、彼は全国各地で講演活動を行った。 1  皮切 りに 2  限りに 3  よそに 4  もって 長年ご愛顧いただきましたが、当店は本日を（  ）閉店させていただきます。 1  皮切 りに 2  問わず 3  よそに 4  限りに 以上（  ）、本日の説明会を終了いたします。 1  を限 りに 2  をもちまして 3  にあって 4  にかけて 戦時下（  ）も、人々は文化を楽しむ心を失わなかった。 1  にあって 2  にとって 3  にかけて 4  について 10 古いアルバムを見る（  ）、亡くなった祖父のことが思い出される。 1  なり 2  や否 や 3  が早 いか 4  につけ"]'::jsonb, 3, 'そばから', 'いくら注意しても、うちの子は叱られたそばから同じいたずらを繰り返す。 → Dù nhắc nhở bao nhiêu, con tôi vừa bị mắng xong là lại tái diễn trò nghịch cũ.', 'Việc lặp đi lặp lại, lời mắng trở nên vô ích, nên chọn 「そばから」. 「なり」 chỉ dùng cho một
lần và vế sau thường là hành động bất ngờ chứ không mang nghĩa lặp; 「を限
りに」 đi với danh từ chỉ
thời gian; 「ものの」 là nghịch tiếp.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (5, 1, 5, '', '[]'::jsonb, 3, 'からというもの', '犬を飼い始めてからというもの、父は毎朝欠かさず散歩に出かけるようになった。 → Kể từ khi bắt đầu nuôi chó, bố tôi đi dạo mỗi sáng không bỏ buổi nào.', 'Mốc A gây ra thay đổi kéo dài (ようになった), nên chọn 「からというもの」. 「からには」
là ''một khi đã … thì phải''; 「以上」 không đi với V て; 「からして」 là ''ngay từ … đã''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (6, 1, 6, '', '[]'::jsonb, 1, '皮切', 'りに 大阪での講演会を皮切 りに、彼は全国各地で講演活動を行った。 → Mở đầu bằng buổi diễn thuyết ở Osaka, ông ấy đã đi diễn thuyết khắp cả nước.', 'A là điểm khởi đầu của chuỗi hoạt động cùng loại lan rộng, nên chọn 「を皮切
りに」. 「を限
りに」 chỉ mốc chấm dứt; 「をよそに」 là ''phớt lờ''; 「をもって」 chỉ mốc thời gian hoặc phương tiện,
không mang nghĩa ''khởi đầu rồi lan ra''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (7, 1, 7, '', '[]'::jsonb, 4, '限りに', '長年ご愛顧いただきましたが、当店は本日を限りに閉店させていただきます。 → Cảm ơn quý khách đã ủng hộ trong nhiều năm qua, cửa hàng chúng tôi xin phép đóng cửa kể từ hôm nay.', 'Lấy hôm nay làm mốc chấm dứt, vế sau là 閉店, nên chọn 「を限
りに」. 「を皮切
りに」 là
khởi đầu; 「を問
わず」 là không phân biệt; 「をよそに」 là phớt lờ.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (8, 1, 8, '', '[]'::jsonb, 2, 'をもちまして', '以上をもちまして、本日の説明会を終了いたします。 → Với những nội dung trên, chúng tôi xin kết thúc buổi giới thiệu hôm nay.', '「以上をもちまして」 là cách nói cố định trong thông báo kết thúc trang trọng. 「以上を限
り
に」 không tự nhiên vì 「以上」 không phải mốc thời gian; 「にあって」 chỉ hoàn cảnh; 「にかけて」
chỉ phạm vi ''từ … đến …''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (9, 1, 9, '', '[]'::jsonb, 1, 'にあって', '戦時下にあっても、人々は文化を楽しむ心を失わなかった。 → Ngay cả trong thời chiến, con người vẫn không đánh mất tâm hồn thưởng thức văn hóa.', 'Nhấn mạnh hoàn cảnh đặc biệt và nghịch tiếp ''dù ở trong đó vẫn …'', nên chọn 「にあって
も」. 「にとって」 là ''đối với''; 「にかけて」 là phạm vi; 「について」 là ''về''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (10, 1, 10, '', '[]'::jsonb, 4, 'につけ', '古いアルバムを見るにつけ、亡くなった祖父のことが思い出される。 → Mỗi lần xem cuốn album cũ, tôi lại nhớ đến người ông đã mất.', 'Vế sau là cảm xúc tự phát, lặp lại mỗi lần, nên chọn 「につけ」. 「なり」, 「や否
や」, 「が
早
いか」 đều chỉ một lần và vế sau là hành động chứ không phải cảm xúc tự phát.
NHÓM 2   Không chỉ… mà còn – Song song – Kết hợp
付加・並行
Nhóm này dùng khi muốn nói ''không chỉ A mà còn B'', ''A kết hợp với B'', hoặc ''làm A song song với B''.
Cần chú ý vế sau mang sắc thái tích cực hay tiêu cực, và hai hành động diễn ra một lần (nhân tiện) hay
kéo dài (song song).
Sơ đồ tư duy nhóm 2: Không chỉ… mà còn – Song song – Kết hợp
011   ～もさることながら
Nghĩa:  A thì đã đành, nhưng B còn hơn thế
★ CỐT LÕI   Công nhận A, nhưng trọng tâm đặt vào B, thứ còn đáng nói hơn.
■ Cấu trúc
N ＋ もさることながら
■ Giải thích
Người nói thừa nhận A là quan trọng hoặc đáng khen, nhưng muốn nhấn mạnh B còn đáng chú ý
hơn nữa. Thường dùng trong đánh giá tích cực hoặc trung tính.
■ Ví dụ
① この店は、料理の味もさることながら、店員のサービスが素晴らしい。
→ Quán này, hương vị món ăn thì khỏi bàn, nhưng dịch vụ của nhân viên còn tuyệt vời hơn.
② 彼の作品は、デザインもさることながら、使いやすさが高く評価されている。
→ Sản phẩm của anh ấy, thiết kế thì đã đành, tính dễ sử dụng còn được đánh giá rất cao.
③ 試験に合格するには、努力もさることながら、効率
的な勉強法が大切だ。
→ Để đỗ kỳ thi, nỗ lực là đương nhiên, nhưng phương pháp học hiệu quả còn quan trọng hơn.
■ Đối chiếu với ngữ pháp đã học
⇄  ～だけでなく    N3
Liệt kê ngang hàng. 「もさることながら」 dồn trọng tâm vào B.
⇄  ～はもちろん    N2
A là đương nhiên, B cũng vậy, trọng tâm cân bằng. 「もさることながら」 trang trọng và nghiêng hẳn
về B.
⇄  ～はおろか    N1
Thường dùng cho vế phủ định, tiêu cực; 「もさることながら」 thường dùng khi đánh giá tích cực.
■ Lưu ý khi sử dụng
•
Chỉ đi với danh từ.
•
Ít dùng cho những chuyện tiêu cực.
012   ～はおろか
Nghĩa:  Đừng nói A, ngay cả B cũng (không) …
★ CỐT LÕI   A là mức hiển nhiên; ngay cả B ở mức cực đoan cũng … (thường phủ định, bất mãn).
■ Cấu trúc
N ＋ はおろか
■ Giải thích
A thì đương nhiên rồi, ngay cả B (mức độ thấp hơn hoặc cực đoan hơn) cũng như vậy. Thường dùng
với câu phủ định và thể hiện sự bất mãn, ngạc nhiên.
■ Ví dụ
① 忙しくて、旅行はおろか、近所の散歩さえできない。
→ Bận đến mức đừng nói đi du lịch, ngay cả đi dạo quanh nhà cũng không được.
② 彼は漢字はおろか、ひらがなも書けない。
→ Anh ta đừng nói chữ Hán, đến chữ hiragana còn không viết được.
③ 事故の後、彼は歩くことはおろか、立つことすらできなかった。
→ Sau tai nạn, anh ấy đừng nói là đi, ngay cả đứng cũng không được.
■ Đối chiếu với ngữ pháp đã học
⇄  ～どころか    N2
Có thể dùng với nghĩa đảo ngược (''không những không A mà ngược lại B''). 「はおろか」 chỉ dùng
cho mức độ tăng dần, không đổi chiều ý nghĩa.
⇄  ～はもちろん    N2
Trung tính, dùng được cả tích cực. 「はおろか」 thường mang sắc thái tiêu cực.
⇄  ～さえ／～も    N3
Thường đi kèm ở vế sau của 「はおろか」.
■ Lưu ý khi sử dụng
•
Vế sau thường có も／さえ／すら và ở dạng phủ định.
•
Không dùng với câu mệnh lệnh, ý chí, rủ rê.
013   ～にとどまらず
Nghĩa:  Không chỉ dừng lại ở … mà còn lan rộng
★ CỐT LÕI   Phạm vi của sự việc vượt ra ngoài A.
■ Cấu trúc
N ＋ にとどまらず
■ Giải thích
Sự việc không chỉ giới hạn trong phạm vi A mà còn mở rộng ra phạm vi lớn hơn. Danh từ đi trước
thường là một phạm vi về địa lý, lĩnh vực hoặc thời gian.
■ Ví dụ
① 環境問題は一国にとどまらず、世界全体の問題だ。
→ Vấn đề môi trường không chỉ dừng lại ở một quốc gia mà là vấn đề của toàn thế giới.
② その歌手の人気は国内にとどまらず、アジア各国に広がっている。
→ Sự nổi tiếng của ca sĩ đó không chỉ trong nước mà lan khắp các nước châu Á.
③ 被害は農作物にとどまらず、住宅にまで及
んだ。
→ Thiệt hại không chỉ ở nông sản mà còn lan đến cả nhà cửa.
■ Đối chiếu với ngữ pháp đã học
⇄  ～だけでなく    N3
Liệt kê đơn thuần; 「にとどまらず」 nhấn mạnh việc vượt qua giới hạn phạm vi.
⇄  ～ばかりか    N2
Thường kèm cảm xúc ngạc nhiên; 「にとどまらず」 thiên về phạm vi (地域・分野).
■ Lưu ý khi sử dụng
•
Vế sau thường có まで／にも.
•
Danh từ trước: 国内・学校内・一時的・個人 …
014   ただ～のみならず
Nghĩa:  Không chỉ đơn thuần … mà còn …
★ CỐT LÕI   Phiên bản văn viết của 「だけでなく」; 「ただ」 tăng sắc thái nhấn mạnh.
■ Cấu trúc
(ただ) N／普通形 ＋ のみならず
N である ＋ のみならず
ただ～のみ (= chỉ)
■ Giải thích
「のみ」 là cách nói văn viết của 「だけ」, nên 「のみならず」 tương đương 「だけでなく」.
Thêm 「ただ」 ở đầu để nhấn mạnh. Riêng 「ただ～のみ」 nghĩa là ''chỉ có …''.
■ Ví dụ
① この問題は、ただ一企業のみならず、業界全体に関わる。
→ Vấn đề này không chỉ của riêng một doanh nghiệp mà liên quan đến toàn ngành.
② 彼はただ優秀であるのみならず、人柄
も素晴らしい。
→ Anh ấy không chỉ giỏi mà nhân cách cũng tuyệt vời.
③ やるべきことはやった。今はただ結果を待つのみだ。
→ Việc cần làm đã làm rồi. Giờ chỉ còn chờ kết quả.
■ Đối chiếu với ngữ pháp đã học
⇄  ～だけでなく    N3
Văn nói; 「のみならず」 văn viết.
⇄  ～ばかりでなく    N3
Tương tự 「だけでなく」.
⇄  ～だけ    N5
「ただ～のみ」 là cách nói trang trọng của 「～だけ」.
■ Lưu ý khi sử dụng
•
Với danh từ và tính từ đuôi な: dùng 「である＋のみならず」.
•
「ただ」 có thể lược bỏ.
015   ひとり～だけでなく
Nghĩa:  Không chỉ riêng … (mà cả tập thể)
★ CỐT LÕI   Vấn đề không thuộc riêng một cá thể mà liên quan đến phạm vi rộng hơn.
■ Cấu trúc
ひとり N ＋ だけでなく／のみならず
ひとり N ＋ だけの問題ではない
■ Giải thích
「ひとり」 ở đây nghĩa là ''chỉ riêng'', dùng để đặt một cá nhân, tổ chức hay quốc gia đối lập với tổng
thể. Thường dùng khi bàn về các vấn đề xã hội.
■ Ví dụ
① 少子化は、ひとり日本だけの問題ではない。
→ Tỉ lệ sinh giảm không phải là vấn đề của riêng Nhật Bản.
② 交通安全は、ひとりドライバーのみならず、歩行者も意識すべきことだ。
→ An toàn giao thông không chỉ riêng tài xế mà cả người đi bộ cũng phải ý thức.
③ この事件は、ひとり学校だけでなく、地域社会全体で考えるべきだ。
→ Vụ việc này không chỉ riêng nhà trường mà cả cộng đồng phải cùng suy nghĩ.
■ Đối chiếu với ngữ pháp đã học
⇄  ～だけでなく    N3
Không có 「ひとり」 thì trung tính; 「ひとり」 nhấn mạnh ''một cá thể'' so với ''tổng thể''.
⇄  ただ～のみならず    N1
Gần nghĩa; 「ひとり」 thường đi với danh từ chỉ người, tổ chức, quốc gia.
■ Lưu ý khi sử dụng
•
Mẫu 「ひとり～の問題ではない」 rất hay gặp trong bài đọc.
•
Văn viết.
016   ～と相
あい
まって
Nghĩa:  Kết hợp với …, cộng hưởng với …
★ CỐT LÕI   Hai yếu tố cộng hưởng, tạo hiệu quả lớn hơn từng yếu tố riêng lẻ.
■ Cấu trúc
N ＋ と相
まって
N と N が相
まって
■ Giải thích
Yếu tố A và B tác động lẫn nhau, làm cho kết quả trở nên mạnh mẽ hơn. Kết quả có thể tích cực
hoặc tiêu cực.
■ Ví dụ
① 美しい景色と相
まって、その料理は一層おいしく感じられた。
→ Cộng hưởng với phong cảnh đẹp, món ăn đó càng thấy ngon hơn.
② 円安と観光ブームが相
まって、外国人観光客が急増した。
→ Đồng yên yếu cộng hưởng với cơn sốt du lịch khiến khách nước ngoài tăng vọt.
③ 彼の努力は、生まれ持った才能と相
まって、大きな成果
を生んだ。
→ Nỗ lực của anh ấy kết hợp với tài năng bẩm sinh đã tạo nên thành quả lớn.
■ Đối chiếu với ngữ pháp đã học
⇄  ～とともに    N2
''Cùng với'', diễn ra song song. 「と相
まって」 nhấn mạnh tác động tương hỗ tạo ra kết quả.
⇄  ～に加えて    N2
Chỉ cộng thêm; 「と相
まって」 có hiệu ứng nhân lên.
■ Lưu ý khi sử dụng
•
Hay đi với 一層・さらに・ますます.
017   ～かたがた
Nghĩa:  Nhân tiện …, đồng thời để …
★ CỐT LÕI   Một hành động mang hai mục đích; trang trọng, hay dùng trong thư từ.
■ Cấu trúc
N ＋ かたがた
■ Giải thích
Làm một việc (thường là đi thăm, gửi thư) đồng thời nhằm hai mục đích. Đây là cách nói lịch sự,
trang trọng.
■ Ví dụ
① 先日のお礼かたがた、ご挨拶に伺いました。
→ Tôi đến chào hỏi, nhân tiện cảm ơn về hôm trước.
② 散歩かたがた、駅前の本屋に寄った。
→ Tôi đi dạo, nhân tiện ghé hiệu sách trước ga.
③ まずは書中にて、お礼かたがたご報告申し上げます。
→ Trước hết xin gửi thư báo cáo, đồng thời gửi lời cảm ơn.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ついでに    N3
Văn nói, hành động phụ mang tính tình cờ. 「かたがた」 trang trọng, cả hai mục đích đã được định
sẵn.
⇄  ～がてら    N1
Cũng là ''nhân tiện'' nhưng thân mật hơn, vế sau thường là động từ di chuyển.
■ Lưu ý khi sử dụng
•
Thường đi với お礼・ご挨拶・ご報告・お見舞い・散歩.
•
Vế sau thường là 伺う・訪ねる・参る.
018   ～かたわら
Nghĩa:  Bên cạnh (công việc chính), còn làm …
★ CỐT LÕI   Song song việc chính và việc phụ trong một thời gian dài.
■ Cấu trúc
V 辞書形 ＋ かたわら
N の ＋ かたわら
■ Giải thích
Vừa làm công việc chính A, vừa làm thêm hoạt động B. Cả hai đều diễn ra trong một khoảng thời
gian dài của cuộc sống, không phải một lần.
■ Ví dụ
① 彼は会社勤めのかたわら、小説を書いている。
→ Bên cạnh công việc ở công ty, anh ấy còn viết tiểu thuyết.
② 母は家事のかたわら、地域のボランティア活動にも参加している。
→ Ngoài việc nhà, mẹ tôi còn tham gia hoạt động tình nguyện ở địa phương.
③ 彼女は大学で教えるかたわら、通訳としても活躍している。
→ Bên cạnh việc giảng dạy ở đại học, cô ấy còn làm phiên dịch rất tích cực.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ながら    N4
Hai hành động diễn ra cùng lúc trong thời gian ngắn. 「かたわら」 là hai hoạt động lâu dài.
⇄  ～一方で    N2
Nêu hai mặt đối lập; 「かたわら」 là làm thêm một việc phụ.
⇄  ～がてら    N1
Một lần, nhân tiện; 「かたわら」 kéo dài.
■ Lưu ý khi sử dụng
•
Vế trước là nghề nghiệp hoặc hoạt động chính, vế sau là hoạt động phụ.
•
Không dùng cho hành động tức thời.
019   ～がてら
Nghĩa:  Nhân tiện …, tranh thủ …
★ CỐT LÕI   Làm A đồng thời tranh thủ làm B, vế sau thường là hành động đi lại.
■ Cấu trúc
V ます ＋ がてら
N ＋ がてら
■ Giải thích
Khi làm A thì tranh thủ làm luôn B. Vế sau thường là động từ di chuyển như 行く・来る・歩く・寄
る.
■ Ví dụ
① 散歩がてら、コンビニまで牛乳を買いに行った。
→ Tôi đi dạo, tiện thể ra cửa hàng tiện lợi mua sữa.
② 駅まで友達を送りがてら、本屋に寄ってきた。
→ Tiễn bạn ra ga, nhân tiện tôi ghé hiệu sách.
③ 花見がてら、久しぶりに実家
に帰った。
→ Nhân dịp đi ngắm hoa, tôi về thăm nhà sau một thời gian dài.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ついでに    N3
Hành động phụ phát sinh nhờ hành động chính. Với 「がてら」, cả hai việc đều có chủ đích.
⇄  ～かたがた    N1
Trang trọng hơn, dùng trong thư từ.
■ Lưu ý khi sử dụng
•
Vế sau thường là động từ di chuyển.
•
Ít trang trọng hơn 「かたがた」.
020   ～にもまして
Nghĩa:  Hơn cả …
★ CỐT LÕI   A vốn đã ở mức cao, B còn cao hơn nữa.
■ Cấu trúc
N ＋ にもまして
何にもまして／いつにもまして／誰にもまして
■ Giải thích
Dùng để so sánh và nhấn mạnh: A vốn đã ở mức đáng kể, nhưng B còn vượt hơn. Các cụm 「何に
もまして」 (hơn hết thảy) và 「いつにもまして」 (hơn mọi khi) rất hay gặp.
■ Ví dụ
① 今年の夏は、去年にもまして暑い。
→ Mùa hè năm nay còn nóng hơn cả năm ngoái.
② 何にもまして大切なのは、健康だ。
→ Điều quan trọng hơn hết thảy chính là sức khỏe.
③ 試験前の彼は、いつにもまして真剣な顔をしていた。
→ Trước kỳ thi, anh ấy có vẻ mặt nghiêm túc hơn mọi khi.
■ Đối chiếu với ngữ pháp đã học
⇄  ～より    N5
So sánh trung tính. 「にもまして」 hàm ý A vốn đã cao, B còn hơn.
⇄  ～以上に    N2
Gần nghĩa; 「にもまして」 văn viết hơn, hay đi với 何・いつ・誰.
■ Lưu ý khi sử dụng
•
何にもまして = hơn hết; いつにもまして = hơn mọi khi; 誰にもまして = hơn bất kỳ ai.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (11, 2, 1, 'はおろか', '[]'::jsonb, 3, 'もさることながら', 'この映画は、ストーリーもさることながら、映像 の美しさが観客を魅了している。 → Bộ phim này, cốt truyện thì đã đành, vẻ đẹp của hình ảnh còn làm khán giả say mê.', 'Công nhận cốt truyện nhưng nhấn mạnh vẻ đẹp hình ảnh, ngữ cảnh tích cực, nên chọn 「も
さることながら」. 「はおろか」 cần vế sau phủ định, tiêu cực; 「がてら」 là nhân tiện; 「にとどまら
ず」 nói về phạm vi lan rộng, không hợp với ''cốt truyện''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (12, 2, 2, 'がてら', '[]'::jsonb, 2, 'はおろか', '足を骨折して、走ることはおろか、歩くことさえできない。 → Bị gãy chân nên đừng nói là chạy, ngay cả đi bộ cũng không được.', 'Vế sau có 「さえ」 và phủ định, mức độ tăng dần, nên chọn 「はおろか」. 「もさることな
がら」 dùng trong đánh giá tích cực; 「にとどまらず」 nói về phạm vi; 「かたわら」 là làm song song.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (13, 2, 3, 'もさることながら', '[]'::jsonb, 2, 'にとどまらず', '彼の研究は、医学の分野にとどまらず、工学 にも大きな影響を与えた。 → Nghiên cứu của ông ấy không chỉ dừng lại ở lĩnh vực y học mà còn ảnh hưởng lớn đến cả ngành kỹ thuật.', 'Phạm vi ảnh hưởng vượt ra ngoài y học, vế sau có 「にも」, nên chọn 「にとどまらず」.
「にあって」 là trong hoàn cảnh; 「にもまして」 là so sánh hơn; 「をおいて」 cần vế sau phủ định
''không ai khác ngoài''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (14, 2, 4, 'にとどまらず 足を骨折して、走ること（  ）、歩くことさえできない。', '["もさることながら", "はおろか", "にとどまらず", "かたわら 彼の研究は、医学の分野（  ）、工学 にも大きな影響を与えた。 1  にあって 2  にとどまらず 3  にもまして 4  をおいて 高齢化は、（  ）地方のみならず、都市部でも深刻な問題になっている。 1  たとえ 2  よもや 3  ただ 4  いかに 地球温暖化は（  ）一国の問題ではなく、人類全体の課題である。 1  ひとり 2  ただちに 3  まして 4  あえて 料理のおいしさが夜景の美しさ（  ）、そのレストランは恋人たちに大人気だ。 1  をよそに 2  にひきかえ 3  はおろか 4  と相 まって 先日のお礼（  ）、近いうちにお宅へ伺うつもりです。 1  かたわら 2  かたがた 3  ながらに 4  そばから 兄は銀行に勤める（  ）、週末は地元 の子どもたちにサッカーを教えている。 1  がてら 2  なり 3  かたがた 4  かたわら 天気もいいし、散歩（  ）、郵便局で手紙を出してこよう。 1  がてら 2  かたわら 3  からして 4  なりに 10 決勝 戦を前に、選手たちはいつ（  ）厳しい練習に取 り組 んでいる。 1  はおろか 2  にとどまらず 3  にもまして 4  と相 まって"]'::jsonb, 3, 'ただ', '高齢化は、ただ地方のみならず、都市部でも深刻な問題になっている。 → Già hóa dân số không chỉ ở các địa phương mà cả ở đô thị cũng đang trở thành vấn đề nghiêm trọng.', 'Cấu trúc cố định 「ただ～のみならず」. 「たとえ」 đi với 「ても」; 「よもや」 đi với phủ
định suy đoán ''chắc không''; 「いかに」 đi với 「ても／ようと」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (15, 2, 5, '', '[]'::jsonb, 1, 'ひとり', '地球温暖化はひとり一国の問題ではなく、人類全体の課題である。 → Hiện tượng nóng lên toàn cầu không phải là vấn đề của riêng một quốc gia mà là thách thức của cả nhân loại.', '「ひとり～の問題ではない」 = không phải vấn đề của riêng …. 「ただちに」 là ''ngay lập
tức''; 「まして」 là ''huống chi''; 「あえて」 là ''dám, cố tình''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (16, 2, 6, '', '[]'::jsonb, 4, 'と相', 'まって 料理のおいしさが夜景の美しさと相 まって、そのレストランは恋人たちに大人気だ。 → Món ăn ngon cộng hưởng với cảnh đêm đẹp, nhà hàng đó rất được các cặp đôi yêu thích.', 'Hai yếu tố cộng hưởng tạo ra kết quả, nên chọn 「と相
まって」. 「をよそに」 là phớt lờ;
「にひきかえ」 là đối lập; 「はおろか」 cần vế sau phủ định.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (17, 2, 7, '', '[]'::jsonb, 2, 'かたがた', '先日のお礼かたがた、近いうちにお宅へ伺うつもりです。 → Tôi định sớm ghé thăm nhà anh, nhân tiện để cảm ơn về hôm trước.', '「お礼かたがた伺う」 là cách nói trang trọng cố định. 「かたわら」 dùng cho hai hoạt động
kéo dài; 「ながらに」 là ''trong trạng thái''; 「そばから」 là việc lặp lại.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (18, 2, 8, '', '[]'::jsonb, 4, 'かたわら', '兄は銀行に勤めるかたわら、週末は地元 の子どもたちにサッカーを教えている。 → Anh trai tôi bên cạnh công việc ở ngân hàng, cuối tuần còn dạy bóng đá cho trẻ em địa phương.', 'Việc chính (làm ngân hàng) và việc phụ (dạy bóng đá) đều kéo dài, nên chọn 「かたわら」.
「がてら」 và 「かたがた」 chỉ dùng cho một lần ''nhân tiện''; 「なり」 là ''vừa … liền''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (19, 2, 9, '', '[]'::jsonb, 1, 'がてら', '天気もいいし、散歩がてら、郵便局で手紙を出してこよう。 → Trời cũng đẹp, mình đi dạo rồi tiện thể ra bưu điện gửi thư.', 'Đi dạo và tiện làm thêm việc khác, văn nói thân mật, nên chọn 「がてら」. 「かたわら」 cho
hoạt động kéo dài; 「からして」 là ''ngay từ … đã''; 「なりに」 là ''theo cách của''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (20, 2, 10, '', '[]'::jsonb, 3, 'にもまして', '決勝 戦を前に、選手たちはいつにもまして厳しい練習に取 り組 んでいる。 → Trước trận chung kết, các tuyển thủ đang tập luyện khắc nghiệt hơn mọi khi.', 'Cụm cố định 「いつにもまして」 = hơn mọi khi. Ba lựa chọn còn lại không kết hợp được với
「いつ」.
NHÓM 3   Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê
極端な例・強調・例示
Nhóm này dùng để nêu một ví dụ cực đoan nhằm nhấn mạnh (''ngay cả …'', ''dù chỉ một …''), nhấn mạnh
con số lớn, hoặc liệt kê ví dụ để đánh giá chung. Chú ý vế sau là khẳng định hay phủ định, và người nói
đang đánh giá hay chỉ miêu tả.
Sơ đồ tư duy nhóm 3: Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê
021   ～すら／～ですら
Nghĩa:  Ngay cả … (cũng)
★ CỐT LÕI   Đưa ra ví dụ cực đoan, ngầm ý ''huống chi những thứ khác''.
■ Cấu trúc
N (＋助詞) ＋ すら
N ＋ ですら
■ Giải thích
Nêu một ví dụ ở mức cực đoan (dễ nhất hoặc khó nhất) để ngầm nói rằng những trường hợp khác
càng như vậy. Văn viết, sắc thái cứng hơn 「さえ」.
■ Ví dụ
① 疲れ果
てて、立っていることすらできなかった。
→ Mệt lả đến mức ngay cả đứng cũng không nổi.
② 専門家ですら、この現象を説明できない。
→ Ngay cả chuyên gia cũng không giải thích được hiện tượng này.
③ 彼は親にすら本当のことを話さなかった。
→ Anh ta ngay cả với bố mẹ cũng không nói thật.
■ Đối chiếu với ngữ pháp đã học
⇄  ～さえ／～でさえ    N3
Nghĩa gần như giống nhau. 「すら」 văn viết, cứng hơn. 「さえ」 còn có mẫu 「さえ～ば」 (chỉ
cần … là), 「すら」 không có.
⇄  ～も    N5
Trung tính, không nhấn mạnh tính cực đoan.
■ Lưu ý khi sử dụng
•
Vế sau thường phủ định hoặc tiêu cực.
•
Có thể chen trợ từ: にすら・とすら・ですら.
022   ～だに
Nghĩa:  Chỉ cần … thôi cũng đã … / ngay cả … cũng không
★ CỐT LÕI   (1) Chỉ nghĩ hay nghe thôi đã thấy … (2) 「～だにしない」: ngay cả … cũng không.
■ Cấu trúc
V 辞書形 ＋ だに (想像する・考える・聞く・思う)
N ＋ だにしない (微動
だにしない・一顧
だにしない)
夢にだに思わない
■ Giải thích
Nghĩa (1): chỉ cần tưởng tượng hoặc nghe thôi đã thấy sợ hãi, đau lòng. Nghĩa (2): dạng 「N だにし
ない」 nghĩa là ''không hề …''. Cách kết hợp rất hạn chế, gần như là thành ngữ.
■ Ví dụ
① 地震で家が倒れるなんて、想像するだに恐ろしい。
→ Nhà sập vì động đất ư, chỉ tưởng tượng thôi đã thấy sợ.
② あの事故のことは、思い出すだに胸が痛む。
→ Chuyện tai nạn đó, chỉ nhớ lại thôi đã thấy đau lòng.
③ 彼が優勝するとは、夢にだに思わなかった。
→ Tôi chưa từng mơ đến việc anh ấy vô địch.
④ 兵士
たちは微動
だにしなかった。
→ Những người lính không hề nhúc nhích.
■ Đối chiếu với ngữ pháp đã học
⇄  ～だけで    N4
''Chỉ cần … là'', trung tính. 「だに」 văn viết, chỉ đi với một số động từ.
⇄  ～さえ／～すら    N3／N1
「～だにしない」 gần với 「さえしない」 nhưng mang tính thành ngữ.
■ Lưu ý khi sử dụng
•
Kết hợp cố định: 想像するだに・考えるだに・聞くだに・微動
だにしない・一顧
だにしない.
•
Vế sau thường là cảm xúc tiêu cực (恐ろしい・ぞっとする).
023   ～たりとも
Nghĩa:  Dù chỉ một … cũng không …
★ CỐT LÕI   Phủ định tuyệt đối, nhấn mạnh đơn vị nhỏ nhất; hay đi với ý chí, cấm đoán.
■ Cấu trúc
一 ＋ 助数詞 ＋ たりとも ～ない
■ Giải thích
Nhấn mạnh rằng ngay cả số lượng nhỏ nhất cũng không được phép, không thể. Thường gặp trong
câu thể hiện ý chí mạnh hoặc lệnh cấm.
■ Ví dụ
① 試験まであと一週間だ。一日たりとも無駄にはできない。
→ Còn một tuần nữa là thi. Dù một ngày cũng không thể lãng phí.
② 水は貴重だから、一滴たりとも無駄にするな。
→ Nước quý lắm, dù một giọt cũng không được lãng phí.
③ 一瞬たりとも気を抜いてはいけない。
→ Dù chỉ một giây cũng không được lơ là.
■ Đối chiếu với ngữ pháp đã học
⇄  一～も～ない    N4
(一日も休まない) trung tính. 「たりとも」 nhấn mạnh hơn, văn viết.
⇄  一～として～ない    N1
Thường miêu tả sự thật khách quan (一人として来なかった); 「たりとも」 thiên về ý chí, cấm đoán.
■ Lưu ý khi sử dụng
•
Hay đi với 一日・一瞬・一円・一人・一滴.
•
Vế sau phủ định: できない・許されない・～な.
024   ～にして
Nghĩa:  (1) Phải là … mới (2) Ngay cả … (3) Vừa là … (4) Chỉ trong …
★ CỐT LÕI   N là mức độ đặc biệt cao hoặc hiếm; cần đọc ngữ cảnh để chọn nghĩa.
■ Cấu trúc
N ＋ にして
N ＋ にしてはじめて
一瞬にして／一夜にして
■ Giải thích
Mẫu nhiều nghĩa. Hay gặp nhất là 「N にしてはじめて」 (phải là N mới …), 「年齢＋にして」 (đến
tuổi … mới), 「N にして」 (ngay cả N cũng …), và 「一瞬にして」 (chỉ trong chớp mắt).
■ Ví dụ
① この難しい手術は、ベテランの彼にしてはじめて可能なことだ。
→ Ca phẫu thuật khó này phải là người dày dạn như anh ấy mới làm được.
② 40 歳にしてようやく自分の店を持つことができた。
→ Đến 40 tuổi tôi mới có được cửa hàng của riêng mình.
③ 名人にしてこのような失敗をすることがある。
→ Ngay cả bậc thầy cũng có lúc thất bại như thế này.
④ 彼は医者にして作家でもある。
→ Ông ấy vừa là bác sĩ vừa là nhà văn.
⑤ 家は一瞬にして炎に包まれた。
→ Ngôi nhà chỉ trong chớp mắt đã chìm trong biển lửa.
■ Đối chiếu với ngữ pháp đã học
⇄  ～でさえ    N3
Gần với nghĩa (2); 「にして」 trang trọng hơn.
⇄  ～てはじめて    N2
''Phải … mới'' đi với động từ; 「にしてはじめて」 đi với danh từ chỉ người hoặc tuổi.
■ Lưu ý khi sử dụng
•
Hay gặp: N にしてはじめて・一瞬にして・一夜にして・生まれながらにして.
•
Phân biệt với 「～にしては」 (N3: so với … thì).
025   ～からある／～からする／～からの
Nghĩa:  Đến tận …, có tới …
★ CỐT LÕI   Nhấn mạnh con số rất lớn, hàm ý ''ít nhất cũng phải …''.
■ Cấu trúc
数量 ＋ からある (dài, nặng)
金額 ＋ からする (giá tiền)
数量 ＋ からの ＋ N (số người, số lượng)
■ Giải thích
Người nói ngạc nhiên trước một con số lớn. Dạng dùng tùy theo loại số: 「からある」 cho kích
thước, trọng lượng; 「からする」 cho giá tiền; 「からの」 thường cho số người.
■ Ví dụ
① 彼は100 キロからある荷物を一人で運んだ。
→ Anh ấy một mình khiêng kiện hàng nặng tới cả trăm ký.
② 彼女は100 万円からするバッグを買った。
→ Cô ta mua chiếc túi giá tới cả triệu yên.
③ コンサートには5 万人からの観客が集まった。
→ Có đến hơn 5 vạn khán giả tụ tập tại buổi hòa nhạc.
■ Đối chiếu với ngữ pháp đã học
⇄  ～も    N4
(100 キロも) nhấn mạnh nhiều; 「からある」 mạnh hơn, văn viết.
⇄  ～以上    N4
Khách quan; 「からある」 có cảm xúc ngạc nhiên.
■ Lưu ý khi sử dụng
•
Không dùng với con số nhỏ.
•
Phân biệt với 「からして」 (ngay từ … đã).
026   一～として～ない
Nghĩa:  Không một … nào
★ CỐT LÕI   Phủ định toàn bộ, thiên về miêu tả sự thật.
■ Cấu trúc
一人／一つ／一日／一度 ＋ として ＋ ～ない
誰一人として／何一つとして
■ Giải thích
Nhấn mạnh rằng không có lấy một trường hợp nào. Thường dùng để miêu tả sự thật khách quan,
văn viết.
■ Ví dụ
① 会議では、誰一人として反対しなかった。
→ Trong cuộc họp, không một ai phản đối.
② この世に一つとして同じ指紋はない。
→ Trên đời này không có hai dấu vân tay nào giống nhau.
③ 彼は一日として休まず練習を続けた。
→ Anh ấy luyện tập liên tục, không nghỉ lấy một ngày.
■ Đối chiếu với ngữ pháp đã học
⇄  一～も～ない    N4
Trung tính; 「として」 nhấn mạnh hơn, văn viết.
⇄  一～たりとも～ない    N1
「たりとも」 thiên về ý chí, cấm đoán; 「として」 thiên về miêu tả sự thật.
■ Lưu ý khi sử dụng
•
Vế sau bắt buộc phủ định.
•
Thường gặp: 誰一人として・何一つとして・一度として.
027   ～であれ～であれ
Nghĩa:  Dù là A hay B thì cũng … / Dù là … đi nữa
★ CỐT LÕI   Không phân biệt trường hợp nào, kết luận vẫn như nhau.
■ Cấu trúc
N ＋ であれ ＋ N ＋ であれ
疑問詞 ＋ であれ (何であれ・誰であれ)
■ Giải thích
Đưa ra các trường hợp khác nhau và khẳng định kết luận ở vế sau đúng với tất cả. Dạng dùng với
từ để hỏi (何であれ) nghĩa là ''dù là gì đi nữa''.
■ Ví dụ
① 大人であれ子どもであれ、ルールは守らなければならない。
→ Dù là người lớn hay trẻ con thì cũng phải tuân thủ quy tắc.
② 理由が何であれ、暴力
は許されない。
→ Dù lý do là gì đi nữa, bạo lực là không thể chấp nhận.
③ たとえ社長であれ、規則に違反すれば処分
される。
→ Dù là giám đốc, vi phạm quy định cũng sẽ bị xử lý.
■ Đối chiếu với ngữ pháp đã học
⇄  ～でも～でも    N4
Văn nói; 「であれ」 văn viết.
⇄  ～にしても～にしても    N2
Tương tự; 「であれ」 trang trọng hơn.
⇄  ～といえども    N1
Chỉ một đối tượng vốn được kỳ vọng (''dù là bậc thầy …''); 「であれ～であれ」 liệt kê nhiều trường
hợp.
■ Lưu ý khi sử dụng
•
Văn viết.
•
Vế sau thường là nhận định chung, quy tắc, nghĩa vụ.
028   ～なり～なり
Nghĩa:  … hay … gì đó (đưa ra lựa chọn)
★ CỐT LÕI   Gợi ý vài lựa chọn; vế sau thường là lời khuyên, đề nghị.
■ Cấu trúc
N／V 辞書形 ＋ なり ＋ N／V 辞書形 ＋ なり
■ Giải thích
Đưa ra một vài phương án làm ví dụ để người nghe chọn. Vế sau thường là khuyên bảo, yêu cầu,
đề nghị.
■ Ví dụ
① 分からないことがあったら、先生に聞くなり辞書で調べるなりしなさい。
→ Có gì không hiểu thì hỏi thầy hay tra từ điển gì đó đi.
② 休みの日は、映画を見るなり買い物に行くなりして、気分転換
したらどう？
→ Ngày nghỉ thì đi xem phim hay đi mua sắm gì đó để đổi không khí xem sao?
③ 困ったときは、親なり友達なりに相談してください。
→ Khi gặp khó khăn hãy bàn với bố mẹ hay bạn bè.
■ Đối chiếu với ngữ pháp đã học
⇄  ～たり～たり    N4
Liệt kê hành động; 「なり～なり」 là đưa ra lựa chọn, thường trong lời khuyên.
⇄  ～とか～とか    N4
Liệt kê ví dụ trung tính.
■ Lưu ý khi sử dụng
•
Không dùng cho sự việc đã xảy ra trong quá khứ.
•
Thường nói với người ngang hàng hoặc người dưới.
•
Phân biệt với 「～なり」 (vừa … liền, nhóm 1).
029   ～といい～といい
Nghĩa:  Cả A lẫn B (đều) …
★ CỐT LÕI   Lấy vài khía cạnh làm ví dụ để đưa ra đánh giá tổng thể (khen hoặc chê).
■ Cấu trúc
N ＋ といい ＋ N ＋ といい
■ Giải thích
Người nói xem xét vài khía cạnh của một đối tượng và rút ra nhận xét chung rằng khía cạnh nào
cũng vậy.
■ Ví dụ
① この部屋は、広さといい日当たりといい、申
し分
ない。
→ Căn phòng này, cả độ rộng lẫn ánh nắng đều không chê vào đâu được.
② 彼女は、顔といい声といい、母親にそっくりだ。
→ Cô ấy, cả khuôn mặt lẫn giọng nói đều giống mẹ như đúc.
③ 味といい値段といい、この店は最高だ。
→ Cả hương vị lẫn giá cả, quán này đều tuyệt nhất.
■ Đối chiếu với ngữ pháp đã học
⇄  ～も～も    N5
Liệt kê đơn thuần. 「といい～といい」 kèm đánh giá chủ quan của người nói.
⇄  ～といわず～といわず    N1
Nhấn mạnh ''khắp mọi chỗ, không phân biệt''; 「といい～といい」 là ''xét khía cạnh nào cũng''.
■ Lưu ý khi sử dụng
•
Vế sau là nhận xét, đánh giá.
•
Các danh từ thường là thuộc tính của cùng một đối tượng.
030   ～といわず～といわず
Nghĩa:  Không kể A hay B, tất cả đều …
★ CỐT LÕI   Toàn bộ, khắp nơi, không chừa chỗ nào.
■ Cấu trúc
N ＋ といわず ＋ N ＋ といわず
■ Giải thích
Nêu hai ví dụ tiêu biểu để nói rằng toàn bộ đều ở trong một trạng thái nào đó. Thường miêu tả sự
thật, hay kèm sắc thái tiêu cực.
■ Ví dụ
① 子どもは、顔といわず手といわず、泥だらけになって遊んでいた。
→ Bọn trẻ chơi đùa, mặt mũi chân tay chỗ nào cũng lấm lem bùn đất.
② 彼は昼といわず夜といわず、研究に打
ち込
んでいる。
→ Anh ấy miệt mài nghiên cứu bất kể ngày đêm.
③ 家の中といわず外といわず、ゴミが散らかっている。
→ Cả trong lẫn ngoài nhà, đâu đâu cũng vương vãi rác.
■ Đối chiếu với ngữ pháp đã học
⇄  ～も～も    N5
Liệt kê; 「といわず～といわず」 nhấn mạnh ''toàn bộ, không phân biệt''.
⇄  ～といい～といい    N1
Dùng để đánh giá; 「といわず～といわず」 miêu tả trạng thái bao trùm.
■ Lưu ý khi sử dụng
•
Thường miêu tả sự thật khách quan.
•
Hay đi với だらけ・一面
・いつも.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (21, 3, 1, 'なり', '[]'::jsonb, 3, 'すら', '彼は毎日忙しくて、ゆっくり食事をする時間すらないらしい。 → Hình như anh ấy bận đến mức ngay cả thời gian thong thả ăn một bữa cũng không có.', 'Nêu ví dụ cực đoan kèm vế sau phủ định, nên chọn 「すら」. 「だに」 chỉ đi với một số động
từ (想像する…); 「なり」 không dùng ở vị trí này; 「からの」 dùng với con số lớn.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (22, 3, 2, 'だに', '[]'::jsonb, 1, 'だに', '大切な家族を失うなんて、考えるだに恐ろしい。 → Mất đi người thân yêu ư, chỉ nghĩ thôi đã thấy sợ.', 'Kết hợp cố định 「考えるだに恐ろしい」 = chỉ nghĩ thôi đã thấy sợ. 「たりとも」 đi với ''một
+ đơn vị đếm''; 「なり」 nghĩa là ''vừa … liền''; 「であれ」 đi với danh từ.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (23, 3, 3, 'すら', '[]'::jsonb, 4, 'たりとも', '本番まであと三日だ。一日たりとも練習を休むわけにはいかない。 → Còn ba ngày nữa là đến buổi biểu diễn chính thức. Dù một ngày cũng không thể nghỉ tập.', '''Một + đơn vị đếm'' cùng vế sau phủ định thể hiện ý chí, nên chọn 「たりとも」. 「にして」
không mang nghĩa này; 「であれ」 là ''dù là''; 「からある」 nhấn mạnh số lượng lớn.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (24, 3, 4, 'からの 大切な家族を失うなんて、考える（  ）恐ろしい。', '["だに", "たりとも", "なり", "であれ 本番まであと三日だ。一日（  ）練習を休むわけにはいかない。 1  にして 2  であれ 3  からある 4  たりとも この大作は、天才 と呼ばれた彼（  ）はじめて完成させることができたのだ。 1  ですら 2  にして 3  として 4  なり そのレストランのコース料理は、一人5 万円（  ）そうだ。 1  からする 2  からある 3  からの 4  からして 驚いたことに、クラスの誰一人（  ）その答えを知らなかった。 1  たりとも 2  すら 3  にして 4  として 理由が何（  ）、無断 欠勤は認められない。 1  なり 2  といい 3  であれ 4  にして 一人で悩んでいないで、先輩に相談する（  ）、専門家に聞く（  ）してみたらどうで すか。 1  とも・とも 2  なり・なり 3  といい・といい 4  であれ・であれ このホテルは、サービス（  ）料理（  ）、文句のつけようがない。 1  といわず・といわず 2  といい・といい 3  なり・なり 4  にして・にして 10 大掃除を手伝った子どもたちは、手（  ）足（  ）、ほこりで真っ黒になっていた。 1  といい・といい 2  であれ・であれ 3  といわず・といわず 4  なり・なり"]'::jsonb, 2, 'にして', 'この大作は、天才 と呼ばれた彼にしてはじめて完成させることができたのだ。 → Tác phẩm đồ sộ này phải là người được gọi là thiên tài như ông ấy mới hoàn thành được.', 'Cấu trúc 「N にしてはじめて」 = phải là N mới …. 「ですら」 là ''ngay cả'', không đi với 「は
じめて」; 「として」 là ''với tư cách''; 「なり」 không đi với danh từ theo nghĩa này.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (25, 3, 5, '', '[]'::jsonb, 1, 'からする', 'そのレストランのコース料理は、一人5 万円からするそうだ。 → Nghe nói suất ăn theo set của nhà hàng đó có giá tới 5 vạn yên một người.', 'Nhấn mạnh giá tiền lớn, nên dùng 「からする」. 「からある」 dùng cho kích thước, trọng
lượng; 「からの」 thường đứng trước danh từ chỉ người; 「からして」 là ''ngay từ … đã''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (26, 3, 6, '', '[]'::jsonb, 4, 'として', '驚いたことに、クラスの誰一人としてその答えを知らなかった。 → Đáng ngạc nhiên là không một ai trong lớp biết câu trả lời đó.', 'Miêu tả sự thật khách quan với 「誰一人」, nên dùng 「として」. 「誰一人たりとも」 thiên
về ý chí, cấm đoán, không hợp với câu kể sự thật; 「すら」 và 「にして」 không đi với 「誰一人」 theo
nghĩa này.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (27, 3, 7, '', '[]'::jsonb, 3, 'であれ', '理由が何であれ、無断 欠勤は認められない。 → Dù lý do là gì đi nữa, việc nghỉ làm không xin phép là không được chấp nhận.', 'Cụm 「何であれ」 = dù là gì đi nữa. 「なり」 dùng để gợi ý lựa chọn; 「といい」 phải đi
thành cặp và dùng để đánh giá; 「にして」 không hợp nghĩa.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (28, 3, 8, '', '[]'::jsonb, 2, 'なり・なり', '一人で悩んでいないで、先輩に相談するなり、専門家に聞くなりしてみたらどうですか。 → Đừng phiền muộn một mình nữa, thử hỏi ý kiến đàn anh hay hỏi chuyên gia gì đó xem sao?', 'Đưa ra lựa chọn trong lời khuyên, có 「～してみたらどうですか」, nên chọn 「なり～なり」.
「といい～といい」 dùng để đánh giá; 「であれ」 đi với danh từ; 「とも～とも」 không phải mẫu này.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (29, 3, 9, '', '[]'::jsonb, 2, 'といい・といい', 'このホテルは、サービスといい料理といい、文句のつけようがない。 → Khách sạn này, cả dịch vụ lẫn đồ ăn đều không có gì để chê.', 'Xét các khía cạnh để đánh giá tổng thể (khen), nên chọn 「といい～といい」. 「といわず～
といわず」 miêu tả trạng thái bao trùm khắp nơi chứ không dùng để đánh giá; 「なり～なり」 dùng để
gợi ý.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (30, 3, 10, '', '[]'::jsonb, 3, 'といわず・といわず', '大掃除を手伝った子どもたちは、手といわず足といわず、ほこりで真っ黒になっていた。 → Bọn trẻ phụ dọn dẹp, chân tay chỗ nào cũng đen nhẻm bụi bặm.', 'Miêu tả trạng thái bao trùm toàn bộ (khắp người), nên chọn 「といわず～といわず」. 「とい
い～といい」 cần vế sau là đánh giá chủ quan của người nói; 「なり～なり」 là gợi ý lựa chọn.
NHÓM 4   Giới hạn – Đặc trưng – Tư cách – Chủ đề
限定・特徴・立場・話題
Nhóm này nói về sự duy nhất (''không ai khác ngoài''), nét đặc trưng chỉ có ở một đối tượng, tư cách hoặc
cương vị, và cách nêu chủ đề kèm đánh giá. Hãy chú ý vế sau là khen hay chê, và danh từ đi trước là
người, nơi chốn hay vị trí.
Sơ đồ tư duy nhóm 4: Giới hạn – Đặc trưng – Tư cách – Chủ đề
031   ～をおいて(～ない)
Nghĩa:  Ngoài … ra thì không có (ai/cái gì) …
★ CỐT LÕI   Đánh giá cao: chỉ N là phù hợp nhất, không có lựa chọn nào khác.
■ Cấu trúc
N ＋ をおいて ＋ ～ない
N ＋ をおいてほかに(は)～ない
■ Giải thích
Khẳng định rằng ngoài N thì không có ai hoặc cái gì thích hợp bằng. Đây là cách nói đánh giá rất
cao, vế sau gần như luôn là phủ định.
■ Ví dụ
① このプロジェクトのリーダーは、彼をおいてほかにいない。
→ Người lãnh đạo dự án này, ngoài anh ấy ra không còn ai khác.
② 日本の伝統文化を学ぶなら、京都をおいてほかにないだろう。
→ Nếu học văn hóa truyền thống Nhật thì không đâu bằng Kyoto.
③ 今をおいて、チャンスはない。
→ Ngoài lúc này ra sẽ không còn cơ hội nào nữa.
■ Đối chiếu với ngữ pháp đã học
⇄  ～しか～ない    N4
''Chỉ có …'' trung tính, có thể mang sắc thái tiêu cực (1000 円しかない). 「をおいて」 luôn là đánh giá
cao.
⇄  ～以外に～ない    N3
Gần nghĩa nhưng khách quan; 「をおいて」 trang trọng và đề cao N.
■ Lưu ý khi sử dụng
•
Không dùng cho đánh giá tiêu cực.
•
Phân biệt với 「～はさておき」 (gác lại …).
032   ～ならでは(の)
Nghĩa:  Chỉ có ở … mới có / đặc trưng của …
★ CỐT LÕI   Nét đặc trưng tốt đẹp mà chỉ N mới có.
■ Cấu trúc
N ＋ ならではの ＋ N
N ＋ ならでは ＋ だ／～ない
■ Giải thích
Khen ngợi một đặc điểm độc đáo chỉ N mới có được. Danh từ trước thường là người, vùng đất, mùa,
tổ chức.
■ Ví dụ
① これは、職人ならではの技術だ。
→ Đây là kỹ thuật chỉ người thợ lành nghề mới có.
② 旅先では、その土地ならではの料理を楽しみたい。
→ Khi đi du lịch, tôi muốn thưởng thức món ăn đặc trưng chỉ vùng đất đó mới có.
③ 子どもならではの自由な発想に、大人たちは驚かされた。
→ Người lớn bị bất ngờ trước lối suy nghĩ tự do chỉ trẻ con mới có.
■ Đối chiếu với ngữ pháp đã học
⇄  ～らしい    N4
''Đúng chất …'' (男らしい). 「ならでは」 nhấn mạnh sự độc nhất: ngoài N ra không đâu có.
⇄  ～だけの    N4
''Chỉ của riêng'' trung tính; 「ならでは」 luôn mang sắc thái khen.
■ Lưu ý khi sử dụng
•
Chỉ dùng khi đánh giá tích cực.
•
Dạng 「N ならでは～ない」 nghĩa là ''nếu không phải N thì không …''.
033   ～きっての
Nghĩa:  Nhất trong (phạm vi) …
★ CỐT LÕI   Trong phạm vi N thì đây là số một (thường dùng để khen).
■ Cấu trúc
N(phạm vi) ＋ きっての ＋ N
■ Giải thích
Nói rằng ai đó hoặc cái gì đó là hàng đầu trong một tập thể, tổ chức, vùng miền. Thường dùng với
danh từ chỉ người.
■ Ví dụ
① 彼は社内きっての切
れ者
だ。
→ Anh ấy là người sắc sảo nhất trong công ty.
② この旅館は、町きっての老舗
として知られている。
→ Lữ quán này nổi tiếng là tiệm lâu đời bậc nhất thị trấn.
③ 彼女は学校きっての秀才
だ。
→ Cô ấy là học sinh xuất sắc nhất trường.
■ Đối chiếu với ngữ pháp đã học
⇄  ～で一番    N5
Trung tính, văn nói; 「きっての」 trang trọng, mang tính khen ngợi.
⇄  ～随一
の    N1
Gần nghĩa (業界随一
), 「きっての」 thường đi với danh từ chỉ tập thể (社内・町・学校).
■ Lưu ý khi sử dụng
•
Danh từ trước là phạm vi: 社内・学内・町・県・業界.
•
Danh từ sau thường chỉ người hoặc tổ chức được khen.
034   ～に限
かぎ
ったことではない
Nghĩa:  Không chỉ riêng … (mà nơi khác cũng vậy)
★ CỐT LÕI   Sự việc (thường tiêu cực) không chỉ xảy ra với N mà ở đâu cũng có.
■ Cấu trúc
N ＋ に限
ったことではない
■ Giải thích
Phủ nhận việc chỉ có N mới như vậy. Thường dùng khi nói về vấn đề, thói quen không tốt để cho
thấy nó là hiện tượng phổ biến.
■ Ví dụ
① 彼の遅刻は今日に限
ったことではない。
→ Việc anh ta đến muộn không chỉ riêng hôm nay.
② 人手不足は、この業界に限
ったことではない。
→ Thiếu nhân lực không chỉ riêng ngành này.
③ ごみのポイ捨ては、若者に限
ったことではない。
→ Vứt rác bừa bãi không chỉ riêng giới trẻ.
■ Đối chiếu với ngữ pháp đã học
⇄  ～だけではない    N4
Trung tính. 「に限
ったことではない」 thường dùng để phê phán, nhận xét một vấn đề.
⇄  ～に限って    N2
''Riêng … thì (lại)'' (急いでいる時に限って…). Ý nghĩa gần như ngược lại.
■ Lưu ý khi sử dụng
•
Thường dùng với sự việc tiêu cực.
•
Hay đi với 今日に限
ったことではない (không phải lần đầu).
035   ～たる(もの)
Nghĩa:  Đã là … (ở cương vị đó) thì phải …
★ CỐT LÕI   Nêu tư cách, cương vị cao và yêu cầu hành xử tương xứng.
■ Cấu trúc
N ＋ たる ＋ もの／者 ＋ は
N ＋ たる ＋ N
■ Giải thích
Nói rằng người ở vị trí N cần có hành vi, phẩm chất tương xứng. Vế sau thường là 「～べきだ」
「～てはならない」. Văn viết, cứng.
■ Ví dụ
① 教師たる者、生徒の手本
とならなければならない。
→ Đã là giáo viên thì phải làm gương cho học sinh.
② 一国の首相たる者が、そのような発言
をすべきではない。
→ Người ở cương vị thủ tướng một nước không nên phát ngôn như vậy.
③ プロたるもの、言
い訳
をしてはいけない。
→ Đã là dân chuyên nghiệp thì không được biện minh.
■ Đối chiếu với ngữ pháp đã học
⇄  ～として    N3
''Với tư cách là'', trung tính. 「たる」 nhấn mạnh phẩm giá của cương vị và đòi hỏi hành vi tương xứng.
⇄  ～からには    N2
''Một khi đã … thì phải''; 「たるもの」 đi với danh từ chỉ cương vị.
■ Lưu ý khi sử dụng
•
Danh từ trước là cương vị được coi trọng: 教師・医者・社会人・プロ・リーダー.
•
Vế sau thường là べきだ・なければならない・てはならない.
036   ～ともなると／～ともなれば
Nghĩa:  Khi đã đến (mức, vị trí, thời điểm) … thì đương nhiên …
★ CỐT LÕI   Khi lên đến một vị trí, mức độ đặc biệt thì tình trạng cũng thay đổi tương ứng.
■ Cấu trúc
N／V 辞書形 ＋ ともなると／ともなれば
■ Giải thích
Khi đạt tới một giai đoạn, cương vị, thời điểm đặc biệt thì đương nhiên có tình trạng tương ứng. Vế
sau là kết quả mang tính hiển nhiên.
■ Ví dụ
① 社長ともなると、休日もゆっくり休めないようだ。
→ Đã là giám đốc thì có vẻ ngày nghỉ cũng không được nghỉ ngơi thong thả.
② 12 月ともなれば、街はクリスマスの飾りでいっぱいになる。
→ Đến tháng 12 là phố phường tràn ngập đồ trang trí Giáng sinh.
③ 結婚するともなれば、いろいろと準備が必要だ。
→ Một khi đã tính đến chuyện kết hôn thì cần chuẩn bị nhiều thứ.
■ Đối chiếu với ngữ pháp đã học
⇄  ～になると    N4
Chỉ sự thay đổi trung tính. 「ともなると」 nhấn mạnh tính đặc biệt của giai đoạn, vị trí đó.
⇄  ～たる(もの)    N1
Nhấn mạnh trách nhiệm phải có; 「ともなると」 nhấn mạnh trạng thái tất yếu.
■ Lưu ý khi sử dụng
•
Vế sau là trạng thái hiển nhiên, không dùng ý chí, mệnh lệnh.
•
Danh từ trước thường chỉ tuổi, chức vụ, thời điểm.
037   ～なりに／～なりの
Nghĩa:  Theo cách của …, tương xứng với …
★ CỐT LÕI   Dù có hạn chế, vẫn làm hết sức trong khả năng hoặc lập trường của mình.
■ Cấu trúc
N／普通形 ＋ なりに
N ＋ なりの ＋ N
それなりに
■ Giải thích
Thừa nhận N có giới hạn hoặc không hoàn hảo, nhưng trong phạm vi đó vẫn có cách làm, suy nghĩ
phù hợp riêng. 「それなりに」 nghĩa là ''ở mức tương ứng, tạm được''.
■ Ví dụ
① 子どもは子どもなりに、家族のことを心配している。
→ Trẻ con cũng có cách lo lắng cho gia đình theo kiểu của trẻ con.
② 私なりに考えた結果、留学することにした。
→ Sau khi suy nghĩ theo cách của mình, tôi đã quyết định đi du học.
③ 安いホテルだが、それなりに快適だった。
→ Khách sạn rẻ nhưng cũng tương đối thoải mái.
■ Đối chiếu với ngữ pháp đã học
⇄  ～らしく    N3
''Ra dáng …''; 「なりに」 nhấn mạnh giới hạn và sự cố gắng trong giới hạn đó.
⇄  ～に応じて    N2
''Tùy theo'' khách quan; 「なりに」 mang tính cá nhân.
■ Lưu ý khi sử dụng
•
Không dùng 「なりに」 để nói về người trên (× 社長なりに) vì hàm ý ''có hạn chế''.
•
Phân biệt với 「～なり」 (vừa … liền) và 「～なり～なり」.
038   ～あっての
Nghĩa:  Có … thì mới có …
★ CỐT LÕI   A là điều kiện không thể thiếu để B tồn tại.
■ Cấu trúc
N ＋ あっての ＋ N
■ Giải thích
Nhấn mạnh rằng B tồn tại được là nhờ có A; nếu không có A thì B cũng không có. Thường mang
sắc thái biết ơn.
■ Ví dụ
① お客様あっての商売です。
→ Có khách hàng thì mới có việc kinh doanh.
② 健康あっての人生だ。無理をしてはいけない。
→ Có sức khỏe mới có cuộc sống. Đừng làm quá sức.
③ 今の私があるのは、皆さんの支えあってのことです。
→ Tôi có được ngày hôm nay là nhờ sự ủng hộ của mọi người.
■ Đối chiếu với ngữ pháp đã học
⇄  ～のおかげで    N4
''Nhờ …'' chỉ nguyên nhân tích cực. 「あっての」 nhấn mạnh A là điều kiện tiên quyết.
⇄  ～なくして(は)    N1
Cách nói từ phía phủ định: ''nếu không có A thì không có B''.
■ Lưu ý khi sử dụng
•
Cấu trúc 「A あってのB」: A là nền tảng, B là kết quả.
•
Hay gặp 「～あってのことだ」.
039   ～をもってすれば／～をもってしても
Nghĩa:  Nếu dùng … thì (làm được) / Dù dùng … cũng (không được)
★ CỐT LÕI   N là năng lực, phương tiện rất mạnh; 「すれば」 thì làm được, 「しても」 thì vẫn
không làm được.
■ Cấu trúc
N ＋ をもってすれば
N ＋ をもってしても
■ Giải thích
「をもってすれば」: với năng lực N thì việc khó cũng làm được. 「をもってしても」: dù có năng
lực N mạnh như vậy cũng không làm được, nhấn mạnh độ khó.
■ Ví dụ
① 彼の実力をもってすれば、優勝も夢ではない。
→ Với thực lực của anh ấy thì vô địch cũng không phải là mơ.
② 現代の医学をもってしても、この病気を治すことはできない。
→ Dù với y học hiện đại cũng không chữa được căn bệnh này.
③ 最新の技術をもってすれば、数時間で完成するだろう。
→ Nếu dùng công nghệ mới nhất thì có lẽ vài giờ là xong.
■ Đối chiếu với ngữ pháp đã học
⇄  ～を使えば    N4
Trung tính. 「をもってすれば」 trang trọng và đề cao năng lực của N.
⇄  ～でも    N4
''Dù … cũng''. 「をもってしても」 nhấn mạnh N rất mạnh mà vẫn không làm được.
■ Lưu ý khi sử dụng
•
Danh từ trước là năng lực, công nghệ, tài năng.
•
Vế sau của 「をもってしても」 thường phủ định (できない・難しい).
040   ～ときたら
Nghĩa:  Nói đến … thì (thật là …)
★ CỐT LÕI   Nêu chủ đề kèm lời phàn nàn, chê trách.
■ Cấu trúc
N ＋ ときたら
■ Giải thích
Đưa một người hoặc vật thân quen lên làm chủ đề và phàn nàn về họ. Văn nói, sắc thái bất mãn.
■ Ví dụ
① うちの息子ときたら、毎日ゲームばかりしている。
→ Nói đến thằng con nhà tôi thì ngày nào cũng chỉ chơi game.
② このパソコンときたら、すぐにフリーズする。
→ Cái máy tính này thì cứ chốc chốc lại đơ.
③ 最近の天気ときたら、暑かったり寒かったりで体調を崩しそうだ。
→ Thời tiết dạo này thì lúc nóng lúc lạnh, sắp ốm đến nơi.
■ Đối chiếu với ngữ pháp đã học
⇄  ～は    N5
Nêu chủ đề trung tính.
⇄  ～といえば    N3
Nêu chủ đề, liên tưởng trung tính; 「ときたら」 luôn kèm sự bất mãn.
⇄  ～にいたっては    N1
Nêu ví dụ cực đoan nhất trong số những thứ tệ; 「ときたら」 chỉ nêu chủ đề để chê.
■ Lưu ý khi sử dụng
•
Vế sau là phàn nàn, chê trách.
•
Thường dùng với người hoặc vật gần gũi với người nói.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (31, 4, 1, 'をおいて', '[]'::jsonb, 1, 'をおいて', 'この難しい交渉 を任せられるのは、田中さんをおいてほかにいない。 → Người có thể giao phó cuộc đàm phán khó khăn này thì ngoài anh Tanaka ra không còn ai khác.', 'Đi với 「ほかにいない」 và đánh giá cao, nên chọn 「をおいて」. 「ならでは」 đi với 「の
＋N」; 「にとどまらず」 là phạm vi; 「ときたら」 là chê.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (32, 4, 2, 'ならでは', '[]'::jsonb, 4, 'ならではの', '地元 の食材を使った、この地方ならではの料理を味わってください。 → Xin hãy thưởng thức món ăn đặc trưng chỉ vùng này mới có, được làm từ nguyên liệu địa phương.', 'Nét đặc trưng chỉ vùng này mới có, nên chọn 「ならではの」. 「きっての」 là ''nhất trong'';
「たる」 là tư cách; 「あっての」 là điều kiện tiên quyết.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (33, 4, 3, 'にとどまらず', '[]'::jsonb, 2, 'きっての', '彼女は社内きっての英語の達人として知られている。 → Cô ấy được biết đến là người giỏi tiếng Anh nhất công ty.', '''Nhất trong phạm vi công ty'', nên chọn 「きっての」. 「ならではの」 không đi với phạm vi 社
内 theo nghĩa ''nhất''; 「なりの」 là ''theo cách riêng''; 「たる」 là tư cách.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (34, 4, 4, 'ときたら 地元 の食材を使った、この地方（  ）料理を味わってください。', '["きっての", "たる", "あっての", "ならではの 彼女は社内（  ）英語の達人として知られている。 1  ならではの 2  きっての 3  なりの 4  たる 彼が約束を破るのは、今回（  ）。 1  をおいてない 2  ならではだ 3  あってのことだ 4  に限 ったことではない 医者（  ）者、患者の秘密を他人に話してはならない。 1  たる 2  ともなる 3  なりの 4  きっての 大学4 年生（  ）、就職活動で忙しくなる。 1  ならでは 2  ときたら 3  ともなると 4  をおいて 経験は浅いが、私は私（  ）精一杯努力してきたつもりだ。 1  たるもの 2  あっての 3  なりに 4  ともなれば 選手は、応援してくれるファン（  ）存在だ。 1  あっての 2  をおいての 3  ならではの 4  きっての 世界最高の技術（  ）、この問題を完全に解決するのは難しい。 1  をもってすれば 2  ともなると 3  にとどまらず 4  をもってしても 10 うちの夫（  ）、休みの日は一日中寝てばかりいる。 1  たるもの 2  ときたら 3  ならでは 4  をおいて"]'::jsonb, 4, 'に限', 'ったことではない 彼が約束を破るのは、今回に限 ったことではない。 → Anh ta thất hứa đâu phải chỉ lần này.', 'Sự việc tiêu cực không chỉ riêng lần này, nên chọn 「に限
ったことではない」. Ba lựa chọn
còn lại đều mang sắc thái khen hoặc tích cực.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (35, 4, 5, '', '[]'::jsonb, 1, 'たる', '医者たる者、患者の秘密を他人に話してはならない。 → Đã là bác sĩ thì không được kể bí mật của bệnh nhân cho người khác.', 'Cấu trúc 「N たる者」 nêu cương vị kèm vế sau ''không được''. 「ともなる」 không đi trực
tiếp với 「者」; 「なりの」 và 「きっての」 không hợp nghĩa.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (36, 4, 6, '', '[]'::jsonb, 3, 'ともなると', '大学4 年生ともなると、就職活動で忙しくなる。 → Đã là sinh viên năm 4 thì bận rộn với việc tìm việc làm.', 'Đến một giai đoạn đặc biệt thì có trạng thái tất yếu, nên chọn 「ともなると」. 「ときたら」
là chê; 「をおいて」 cần vế phủ định; 「ならでは」 là đặc trưng.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (37, 4, 7, '', '[]'::jsonb, 3, 'なりに', '経験は浅いが、私は私なりに精一杯努力してきたつもりだ。 → Kinh nghiệm còn ít, nhưng tôi nghĩ mình đã cố gắng hết sức theo cách của mình.', 'Thừa nhận hạn chế và cố gắng trong khả năng của mình, nên chọn 「なりに」. Các lựa chọn
khác không hợp nghĩa.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (38, 4, 8, '', '[]'::jsonb, 1, 'あっての', '選手は、応援してくれるファンあっての存在だ。 → Tuyển thủ tồn tại được là nhờ có người hâm mộ cổ vũ.', 'Có A thì mới có B, nên chọn 「あっての」. 「ならではの」 là đặc trưng; 「きっての」 là nhất;
「をおいての」 không dùng theo cách này.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (39, 4, 9, '', '[]'::jsonb, 4, 'をもってしても', '世界最高の技術をもってしても、この問題を完全に解決するのは難しい。 → Dù có dùng công nghệ tốt nhất thế giới thì cũng khó giải quyết triệt để vấn đề này.', 'Vế sau là ''khó'', nên chọn 「をもってしても」 (dù … cũng không). 「をもってすれば」 đi với
vế sau tích cực ''làm được''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (40, 4, 10, '', '[]'::jsonb, 2, 'ときたら', 'うちの夫ときたら、休みの日は一日中寝てばかりいる。 → Nói đến chồng tôi thì ngày nghỉ chỉ toàn ngủ suốt cả ngày.', 'Nêu chủ đề kèm phàn nàn, nên chọn 「ときたら」. Các lựa chọn khác không mang chức
năng nêu chủ đề để chê.
NHÓM 5   Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan
基準・根拠・範囲・関連
Nhóm này giúp diễn đạt việc dựa vào tiêu chuẩn nào để hành động hay phán đoán, kết quả phụ thuộc
vào điều gì, phạm vi trải rộng đến đâu, và mức độ liên quan. Đây là các mẫu rất hay xuất hiện trong bài
đọc mang tính học thuật, báo chí.
Sơ đồ tư duy nhóm 5: Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan
041   ～に即
そく
して／～に即
そく
した
Nghĩa:  Phù hợp với …, bám sát …
★ CỐT LÕI   Căn cứ vào thực tế, sự thật hoặc quy định để hành động cho phù hợp.
■ Cấu trúc
N ＋ に即
して
N ＋ に即
した ＋ N
■ Giải thích
Hành động, xem xét một cách bám sát thực tế, tình hình hoặc quy định. Danh từ trước thường là 事
実・現実・実態
・状況・法律.
■ Ví dụ
① 事実に即
して報告してください。
→ Hãy báo cáo đúng theo sự thật.
② 現状に即
した対策を立てる必要がある。
→ Cần đề ra biện pháp phù hợp với tình hình hiện tại.
③ 法律に即
して、厳正に処分
する。
→ Xử lý nghiêm minh theo đúng pháp luật.
■ Đối chiếu với ngữ pháp đã học
⇄  ～に基づいて    N3
''Dựa trên'' tài liệu, dữ liệu làm cơ sở. 「に即
して」 nhấn mạnh sự phù hợp với thực tế.
⇄  ～に沿って    N2
''Theo'' một kế hoạch, phương châm. 「に即
して」 dùng nhiều với thực tế, sự thật.
■ Lưu ý khi sử dụng
•
Văn viết, hay gặp trong văn bản hành chính, báo cáo.
042   ～にのっとって
Nghĩa:  Tuân theo, căn cứ vào (quy tắc, truyền thống)
★ CỐT LÕI   Làm theo đúng khuôn mẫu, quy tắc, truyền thống đã được xác lập.
■ Cấu trúc
N ＋ にのっとって／にのっとった ＋ N
■ Giải thích
Hành động tuân thủ chuẩn mực có sẵn như luật lệ, nghi thức, truyền thống. Kanji là 「則
って」.
■ Ví dụ
① 式は古来の伝統にのっとって行われた。
→ Buổi lễ được tiến hành theo đúng truyền thống từ xưa.
② スポーツマンシップにのっとり、正々堂々と戦うことを誓います。
→ Chúng tôi xin thề sẽ thi đấu đường hoàng theo tinh thần thể thao.
③ 会社の規定
にのっとって処理します。
→ Chúng tôi sẽ xử lý theo quy định của công ty.
■ Đối chiếu với ngữ pháp đã học
⇄  ～に従って    N3
''Theo'' trung tính. 「にのっとって」 trang trọng, dùng với quy tắc, truyền thống, nghi lễ.
⇄  ～に即
して    N1
Bám sát thực tế; 「にのっとって」 tuân theo khuôn phép đã định.
■ Lưu ý khi sử dụng
•
Danh từ trước: 法律・規則・伝統・作法・ルール.
•
Câu thề trong lễ khai mạc thể thao (選手宣誓) là ví dụ kinh điển.
043   ～を踏
ふ
まえて
Nghĩa:  Dựa trên, trên cơ sở … (rồi tiến hành bước tiếp)
★ CỐT LÕI   Lấy kết quả, sự thật đã có làm nền để suy nghĩ, hành động bước tiếp theo.
■ Cấu trúc
N ＋ を踏
まえて／を踏
まえた ＋ N
■ Giải thích
Coi A (kết quả, kinh nghiệm, ý kiến) là tiền đề, rồi trên cơ sở đó xem xét hoặc hành động. Rất hay
dùng trong công việc, văn bản.
■ Ví dụ
① 前回の反省を踏
まえて、計画を見直した。
→ Dựa trên những rút kinh nghiệm lần trước, chúng tôi đã xem xét lại kế hoạch.
② アンケート結果を踏
まえ、新商品を開発
する。
→ Trên cơ sở kết quả khảo sát, chúng tôi sẽ phát triển sản phẩm mới.
③ 現状を踏
まえた議論が求められている。
→ Cần có những cuộc thảo luận dựa trên tình hình thực tế.
■ Đối chiếu với ngữ pháp đã học
⇄  ～をもとに    N3
Lấy làm nguyên liệu, chất liệu (事実をもとにした小説). 「を踏
まえて」 là lấy làm tiền đề để bước tiếp.
⇄  ～に基づいて    N3
Căn cứ vào tiêu chuẩn, dữ liệu; 「を踏
まえて」 nhấn mạnh việc đã cân nhắc A rồi mới làm.
■ Lưu ý khi sử dụng
•
Danh từ trước: 結果・経験・反省・意見・現状.
044   ～に照
て
らして
Nghĩa:  Đối chiếu với …, xét theo …
★ CỐT LÕI   So sánh với một chuẩn mực để phán đoán đúng sai.
■ Cấu trúc
N ＋ に照
らして／に照
らすと／に照
らせば
■ Giải thích
Lấy luật lệ, tiền lệ, kinh nghiệm làm thước đo rồi đối chiếu để đưa ra phán đoán.
■ Ví dụ
① 法律に照
らして判断すれば、彼の行為
は違法だ。
→ Xét theo pháp luật thì hành vi của anh ta là phạm pháp.
② 過去の例に照
らしてみると、今回の対応
は適切だった。
→ Đối chiếu với các trường hợp trước đây thì cách ứng phó lần này là thích hợp.
③ 自分の経験に照
らして、後輩にアドバイスした。
→ Tôi đối chiếu với kinh nghiệm của bản thân để khuyên đàn em.
■ Đối chiếu với ngữ pháp đã học
⇄  ～によると    N4
Chỉ nguồn thông tin. 「に照
らして」 là đối chiếu để phán đoán.
⇄  ～と比べて    N4
So sánh hai thứ ngang hàng; 「に照
らして」 so với một chuẩn mực.
■ Lưu ý khi sử dụng
•
Vế sau thường là phán đoán: 判断する・明らかだ・適切だ.
045   ～に準
じゅん
じて
Nghĩa:  Theo, căn cứ, tương đương với …
★ CỐT LÕI   Lấy A làm chuẩn rồi áp dụng tương tự.
■ Cấu trúc
N ＋ に準
じて／に準
じた ＋ N
■ Giải thích
Áp dụng một cách tương tự như A, coi A là chuẩn. Thường dùng trong quy định, chế độ, tiền lương.
■ Ví dụ
① アルバイトの給料は、正社員の規定
に準
じて支払われる。
→ Lương làm thêm được trả theo quy định tương đương nhân viên chính thức.
② 参加費は、年齢に準
じて決められている。
→ Phí tham gia được quy định tùy theo độ tuổi.
③ 以下の規則に準
じて行動してください。
→ Hãy hành động theo các quy tắc dưới đây.
■ Đối chiếu với ngữ pháp đã học
⇄  ～に応じて    N2
''Tùy theo'' sự thay đổi của A. 「に準
じて」 là áp dụng tương đương với chuẩn A.
⇄  ～に従って    N3
Tuân theo; 「に準
じて」 trang trọng, mang tính quy chế.
■ Lưu ý khi sử dụng
•
Văn bản hành chính, quy định.
046   ～いかんで(は)／～いかんだ
Nghĩa:  Tùy thuộc vào …, tùy theo …
★ CỐT LÕI   Kết quả thay đổi theo A; 「いかんでは」 hàm ý có thể xảy ra trường hợp xấu.
■ Cấu trúc
N(の) ＋ いかんで／いかんによって(は)
N(の) ＋ いかんだ
■ Giải thích
Kết quả phụ thuộc vào A. Dạng 「いかんでは」 thường nói về một khả năng đặc biệt, có khi bất lợi.
Văn viết của 「次第」.
■ Ví dụ
① 試験の結果いかんで、進学できるかどうかが決まる。
→ Có học lên được hay không là tùy thuộc vào kết quả thi.
② 今後の努力いかんでは、合格も十分可能だ。
→ Tùy vào sự nỗ lực sau này, việc đỗ là hoàn toàn có thể.
③ 成功するかどうかは、準備のいかんだ。
→ Thành công hay không là tùy vào sự chuẩn bị.
■ Đối chiếu với ngữ pháp đã học
⇄  ～次第で／～次第だ    N2
Nghĩa giống hệt; 「いかん」 trang trọng hơn, văn viết.
⇄  ～によって    N3
''Tùy theo'' trung tính, có thể chỉ sự khác biệt (人によって違う).
■ Lưu ý khi sử dụng
•
Có thể có 「の」 hoặc không: 結果いかんで／結果のいかんで.
047   ～いかんにかかわらず
Nghĩa:  Bất kể … như thế nào
★ CỐT LÕI   Kết quả không phụ thuộc vào A.
■ Cấu trúc
N(の) ＋ いかんにかかわらず
N(の) ＋ いかんによらず
N(の) ＋ いかんを問
わず
■ Giải thích
Đây là dạng phủ định của 「いかんで」: dù A thế nào thì cũng không ảnh hưởng đến vế sau. Hay
gặp trong thông báo, quy định.
■ Ví dụ
① 理由のいかんにかかわらず、提出期限を過ぎたレポートは受
け付
けません。
→ Bất kể lý do gì, báo cáo nộp quá hạn sẽ không được nhận.
② 国籍のいかんを問
わず、誰でも応募
できる。
→ Bất kể quốc tịch, ai cũng có thể ứng tuyển.
③ 結果のいかんによらず、挑戦したことに意味がある。
→ Bất kể kết quả ra sao, việc đã thử thách bản thân là có ý nghĩa.
■ Đối chiếu với ngữ pháp đã học
⇄  ～にかかわらず    N2
Đi với cặp đối lập (晴雨にかかわらず) hoặc danh từ; 「いかんにかかわらず」 trang trọng, nhấn mạnh
''dù thế nào''.
⇄  ～を問
わず    N2
Tương tự; thêm 「いかん」 thì văn viết, cứng hơn.
■ Lưu ý khi sử dụng
•
Thường dùng trong thông báo, nội quy.
•
Ba dạng かかわらず／よらず／問わず nghĩa như nhau.
048   ～に至
いた
るまで
Nghĩa:  Cho đến tận …
★ CỐT LÕI   Nhấn mạnh phạm vi trải rộng đến cả những chi tiết, mức độ bất ngờ.
■ Cấu trúc
N ＋ に至
るまで
■ Giải thích
Liệt kê phạm vi từ cái lớn đến cả cái nhỏ nhất, hoặc từ chỗ gần đến chỗ xa bất ngờ. Thường đi với
「から」: 「A からB に至
るまで」.
■ Ví dụ
① この店では、食料品から家具に至
るまで、何でも売っている。
→ Cửa hàng này bán mọi thứ, từ thực phẩm cho đến cả đồ nội thất.
② 彼の部屋は、机の引き出しの中に至
るまで、きれいに整理されている。
→ Phòng anh ấy được sắp xếp gọn gàng đến tận bên trong ngăn bàn.
③ 子どもからお年寄りに至
るまで、多くの人が祭りを楽しんだ。
→ Từ trẻ em cho đến người già, rất nhiều người đã vui hội.
■ Đối chiếu với ngữ pháp đã học
⇄  ～まで    N5
Chỉ điểm kết thúc trung tính. 「に至
るまで」 nhấn mạnh ''đến cả'', phạm vi bao trùm.
⇄  ～にわたって    N2
Nhấn mạnh phạm vi thời gian, không gian rộng. 「に至
るまで」 nhấn mạnh đến tận chi tiết.
■ Lưu ý khi sử dụng
•
Phân biệt với 「～に至
って」 (đến mức …, khi đến …) và 「～に至
っては」 (riêng … thì).
049   ～にかかわる
Nghĩa:  Ảnh hưởng đến, liên quan nghiêm trọng đến …
★ CỐT LÕI   Liên quan đến điều hệ trọng như tính mạng, danh dự, tương lai.
■ Cấu trúc
N ＋ にかかわる
■ Giải thích
Không chỉ là ''liên quan'', mà còn hàm ý ảnh hưởng nghiêm trọng đến những thứ quan trọng. Danh từ
trước thường là 命・名誉
・将来・信用.
■ Ví dụ
① これは人の命にかかわる問題だ。
→ Đây là vấn đề liên quan đến tính mạng con người.
② そんなことをしたら、会社の信用にかかわる。
→ Nếu làm như thế sẽ ảnh hưởng đến uy tín của công ty.
③ 将来にかかわる大事な決断
だから、よく考えなさい。
→ Đây là quyết định quan trọng ảnh hưởng đến tương lai, hãy suy nghĩ kỹ.
■ Đối chiếu với ngữ pháp đã học
⇄  ～に関する    N3
''Liên quan đến'' trung tính (経済に関する本). 「にかかわる」 hàm ý mức độ hệ trọng.
⇄  ～にかかわらず    N2
Mẫu khác hẳn: ''bất kể''. Đừng nhầm.
■ Lưu ý khi sử dụng
•
Danh từ trước: 命・生死
・名誉
・信用・将来・沽券
.
050   ～を機
き
に
Nghĩa:  Nhân dịp …, lấy … làm bước ngoặt
★ CỐT LÕI   Lấy một sự kiện làm cơ hội để bắt đầu thay đổi.
■ Cấu trúc
N ＋ を機
に
V 普通形 ＋ のを機
に
■ Giải thích
Nhân một sự kiện (thường là cột mốc cuộc đời) mà bắt đầu làm điều gì mới hoặc thay đổi. Vế sau
thường có ý chí của chủ thể.
■ Ví dụ
① 結婚を機
に、仕事を辞めた。
→ Nhân dịp kết hôn, tôi đã nghỉ việc.
② 入院したのを機
に、たばこをやめた。
→ Nhân lần nhập viện, tôi đã bỏ thuốc lá.
③ 創立
50 周年を機
に、社名を変更する。
→ Nhân dịp kỷ niệm 50 năm thành lập, công ty sẽ đổi tên.
■ Đối chiếu với ngữ pháp đã học
⇄  ～をきっかけに    N2
Gần nghĩa; 「きっかけ」 có thể là chuyện tình cờ, nhỏ. 「を機
に」 trang trọng, hay đi với sự kiện lớn,
có chủ đích.
⇄  ～を皮切
りに    N1
Điểm khởi đầu của chuỗi sự việc cùng loại; 「を機
に」 là cơ hội để thay đổi.
■ Lưu ý khi sử dụng
•
Danh từ trước: 結婚・就職・入学・退職
・〇周年.
•
Vế sau thường là hành động có ý chí, sự thay đổi.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (41, 5, 1, '即 して', '[]'::jsonb, 1, '即', 'して この報告書は、事実に即 して書かれていないので、信頼性に欠ける。 → Bản báo cáo này không được viết đúng theo sự thật nên thiếu độ tin cậy.', 'Đi với 「事実」 và mang nghĩa ''bám sát sự thật'', nên chọn 「に即
して」. 「に準
じて」 là
áp dụng tương đương với chuẩn; 「に至
るまで」 là phạm vi; 「にかかわって」 không hợp nghĩa.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (42, 5, 2, 'かかわって', '[]'::jsonb, 4, 'のっとって', '大会では、選手全員がルールにのっとって、正々堂々と戦った。 → Tại giải đấu, tất cả tuyển thủ đã thi đấu đường hoàng theo đúng luật.', 'Tuân thủ luật lệ khi hành động, nên chọn 「にのっとって」. 「に照
らして」 dùng để đối
chiếu nhằm phán đoán, không dùng cho hành động thi đấu.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (43, 5, 3, '至 るまで', '[]'::jsonb, 3, '踏', 'まえて 前回の失敗を踏 まえて、今回は準備に十分な時間をかけた。 → Trên cơ sở thất bại lần trước, lần này chúng tôi đã dành đủ thời gian chuẩn bị.', 'Lấy thất bại làm tiền đề để hành động tiếp, nên chọn 「を踏
まえて」. 「を機
に」 là ''nhân dịp''
(sự kiện); 「をよそに」 là phớt lờ; 「をもって」 là phương tiện, mốc thời gian.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (44, 5, 4, '準 じて 大会では、選手全員がルールに（  ）、正々堂々と戦った。', '["照らして", "至 るまで", "かかわる", "のっとって 前回の失敗を（  ）、今回は準備に十分な時間をかけた。 1  もって 2  機に 3  踏 まえて 4  よそに 社会の常識に（  ）考えれば、彼の行動は明らかに非常識だ。 1  準 じて 2  照らして 3  至 るまで 4  のっとって 契約社員の待遇 は、正社員に（  ）決められている。 1  即 して 2  準 じて 3  かかわらず 4  至 って 交渉 の結果（  ）、計画を大きく変更しなければならないかもしれない。 1  いかんにかかわらず 2  に至 るまで 3  いかんでは 4  を踏 まえて 理由の（  ）、無断 で欠席した場合は単位を与えない。 1  いかんを問 わず 2  いかんで 3  に即 して 4  を機 に 彼女のこだわりは、服装から言葉遣い（  ）、あらゆる面に表れている。 1  にかかわる 2  にのっとって 3  いかんで 4  に至 るまで ブレーキの故障は、乗客の命に（  ）重大な問題だ。 1  準 じた 2  かかわる 3  即 した 4  照らした 10 定年 退職 を（  ）、田舎に移り住んで農業を始めた。 1  皮切 りに 2  踏 まえて 3  限りに 4  機に"]'::jsonb, 2, '照らして', '社会の常識に照らして考えれば、彼の行動は明らかに非常識だ。 → Xét theo lẽ thường của xã hội thì hành động của anh ta rõ ràng là bất thường.', 'Đối chiếu với chuẩn mực để phán đoán (明らかに非常識だ), nên chọn 「に照
らして」. 「に
のっとって」 dùng để hành động theo quy tắc chứ không dùng để phán đoán.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (45, 5, 5, '', '[]'::jsonb, 2, '準', 'じて 契約社員の待遇 は、正社員に準 じて決められている。 → Đãi ngộ của nhân viên hợp đồng được quy định tương đương với nhân viên chính thức.', 'Áp dụng tương đương lấy chuẩn là nhân viên chính thức, nên chọn 「に準
じて」. 「に即
し
て」 dùng với thực tế, sự thật; 「にかかわらず」 là ''bất kể''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (46, 5, 6, '', '[]'::jsonb, 3, 'いかんでは', '交渉 の結果いかんでは、計画を大きく変更しなければならないかもしれない。 → Tùy vào kết quả đàm phán, có thể chúng tôi sẽ phải thay đổi kế hoạch đáng kể.', 'Kết quả phụ thuộc vào đàm phán, hàm ý khả năng bất lợi (かもしれない), nên chọn 「いかん
では」. 「いかんにかかわらず」 có nghĩa ngược lại là ''bất kể''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (47, 5, 7, '', '[]'::jsonb, 1, 'いかんを問', 'わず 理由のいかんを問 わず、無断 で欠席した場合は単位を与えない。 → Bất kể lý do gì, trường hợp vắng mặt không xin phép sẽ không được cấp tín chỉ.', 'Kết quả không thay đổi dù lý do ra sao, nên chọn 「いかんを問
わず」. 「いかんで」 mang
nghĩa ngược lại ''tùy thuộc vào''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (48, 5, 8, '', '[]'::jsonb, 4, 'に至', 'るまで 彼女のこだわりは、服装から言葉遣いに至 るまで、あらゆる面に表れている。 → Sự kỹ tính của cô ấy thể hiện ở mọi mặt, từ trang phục cho đến cả cách ăn nói.', 'Cấu trúc 「A からB に至
るまで」 nhấn mạnh phạm vi trải rộng. Các lựa chọn khác không kết
hợp với 「から」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (49, 5, 9, '', '[]'::jsonb, 2, 'かかわる', 'ブレーキの故障は、乗客の命にかかわる重大な問題だ。 → Hỏng phanh là vấn đề nghiêm trọng liên quan đến tính mạng hành khách.', 'Đi với 「命」, ảnh hưởng nghiêm trọng, nên chọn 「にかかわる」. Ba lựa chọn còn lại không
kết hợp tự nhiên với 「命」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (50, 5, 10, '', '[]'::jsonb, 4, '機に', '定年 退職 を機に、田舎に移り住んで農業を始めた。 → Nhân dịp nghỉ hưu, tôi chuyển về quê sống và bắt đầu làm nông.', 'Lấy cột mốc làm cơ hội thay đổi, nên chọn 「を機
に」. 「を皮切
りに」 là khởi đầu của chuỗi
sự việc cùng loại; 「を限
りに」 là mốc chấm dứt; 「を踏
まえて」 là lấy làm tiền đề.
NHÓM 6   Nguyên nhân – Lý do – Mục đích
原因・理由・目的
Các mẫu lý do ở N1 không chỉ nói ''vì'' mà còn kèm sắc thái: nhấn mạnh lý do duy nhất, hoàn cảnh đặc
biệt, xin lỗi một cách lịch sự, vì giữ thể diện, hay trách móc. Các mẫu mục đích ở N1 thì trang trọng và
thể hiện ý chí mạnh.
Sơ đồ tư duy nhóm 6: Nguyên nhân – Lý do – Mục đích
051   ～ばこそ
Nghĩa:  Chính vì … nên mới …
★ CỐT LÕI   Nhấn mạnh lý do tích cực, duy nhất; thường dùng để giải thích một hành động tưởng
như tiêu cực.
■ Cấu trúc
V／A い ば形 ＋ こそ
N であれ ＋ ばこそ
A な であれ ＋ ばこそ
■ Giải thích
Khẳng định mạnh rằng chính vì A mà mới có B. Thường dùng khi muốn nói hành động nghe có vẻ
tiêu cực (mắng, nghiêm khắc) thật ra xuất phát từ lý do tốt đẹp. Cuối câu hay có 「のだ」.
■ Ví dụ
① 親が厳しく叱るのは、子どもの将来を思えばこそだ。
→ Bố mẹ mắng nghiêm khắc chính là vì lo cho tương lai của con.
② 健康であればこそ、好きな仕事も続けられる。
→ Chính vì khỏe mạnh nên mới có thể tiếp tục công việc mình yêu thích.
③ あなたを信頼していればこそ、この仕事を任せたのです。
→ Chính vì tin tưởng anh nên tôi mới giao công việc này.
■ Đối chiếu với ngữ pháp đã học
⇄  ～から    N5
Lý do trung tính. 「ばこそ」 nhấn mạnh ''chính vì vậy chứ không phải lý do khác''.
⇄  ～からこそ    N2
Nghĩa gần như giống; 「ばこそ」 văn viết, cứng hơn và thường dùng cho lý do tích cực.
■ Lưu ý khi sử dụng
•
Không dùng cho lý do tiêu cực.
•
Kết câu thường là 「～ばこそだ」「～ばこそ～のだ」.
052   ～とあって
Nghĩa:  Vì là … (hoàn cảnh đặc biệt) nên …
★ CỐT LÕI   Lý do là một tình huống đặc biệt; vế sau là tình trạng tương ứng, thường do người nói
quan sát thấy.
■ Cấu trúc
N／普通形 ＋ とあって
■ Giải thích
Vì A là tình huống đặc biệt nên đương nhiên xảy ra B. Vế sau thường là sự việc khách quan (đông
người, náo nhiệt), không phải ý chí của người nói.
■ Ví dụ
① 連休
とあって、観光地はどこも人でいっぱいだった。
→ Vì là kỳ nghỉ dài nên khu du lịch nào cũng đông nghịt người.
② 人気歌手が来るとあって、会場には朝から長い列ができた。
→ Vì ca sĩ nổi tiếng đến nên từ sáng đã có hàng dài người ở hội trường.
③ 初めての海外旅行とあって、娘はずっと興奮している。
→ Vì là chuyến du lịch nước ngoài đầu tiên nên con gái tôi phấn khích suốt.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ので    N4
Lý do trung tính. 「とあって」 chỉ dùng với hoàn cảnh đặc biệt.
⇄  ～だけあって    N2
''Quả là xứng đáng vì …'' kèm đánh giá. 「とあって」 chỉ nêu hoàn cảnh đặc biệt và kết quả tự nhiên.
⇄  ～とあれば    N1
Mẫu điều kiện: ''nếu là vì …''. Đừng nhầm.
■ Lưu ý khi sử dụng
•
Vế sau không dùng ý chí, mệnh lệnh của người nói.
•
Thường gặp trong tin tức, phóng sự.
053   ～ゆえ(に)／～ゆえの
Nghĩa:  Vì, do …
★ CỐT LÕI   Cách nói lý do kiểu văn viết, cổ điển.
■ Cấu trúc
N(の)／普通形 ＋ ゆえ(に)
N ＋ ゆえの ＋ N
A な／N ＋ (である)がゆえに
■ Giải thích
Tương đương 「から・ので」 nhưng trang trọng, hay gặp trong văn viết, triết lý, báo chí. 「がゆえ
に」 là dạng nhấn mạnh.
■ Ví dụ
① 若
さゆえの過
ちだった。
→ Đó là sai lầm do tuổi trẻ.
② 彼は正直であるがゆえに、損をすることも多い。
→ Chính vì thật thà nên anh ấy cũng hay chịu thiệt.
③ 貧困
ゆえに教育を受けられない子どもたちがいる。
→ Có những đứa trẻ không được đi học vì nghèo đói.
■ Đối chiếu với ngữ pháp đã học
⇄  ～から／～ので    N5／N4
Văn nói; 「ゆえ」 văn viết.
⇄  ～ため(に)    N3
Lý do trong văn viết trung tính; 「ゆえ」 cổ điển, trang trọng hơn.
■ Lưu ý khi sử dụng
•
「ゆえの＋N」 hay gặp: 若
さゆえの・愛ゆえの.
054   ～こととて
Nghĩa:  Vì là … nên (mong thông cảm)
★ CỐT LÕI   Nêu lý do kèm lời xin lỗi, xin thông cảm một cách lịch sự, cổ điển.
■ Cấu trúc
N の ＋ こととて
普通形 ＋ こととて
■ Giải thích
Đưa ra hoàn cảnh để giải thích, thường đi kèm lời xin lỗi hoặc mong được tha thứ. Văn viết cổ, rất
trang trọng.
■ Ví dụ
① 慣れぬこととて、ご迷惑をおかけしました。
→ Vì chưa quen việc nên đã gây phiền phức cho quý vị.
② 子どものしたこととて、どうかお許しください。
→ Vì là việc trẻ con làm, mong ông bà bỏ qua cho.
③ 休日のこととて、担当者が不在
でございます。
→ Vì là ngày nghỉ nên người phụ trách không có mặt ạ.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ので    N4
Lý do trung tính; 「こととて」 trang trọng, kèm sắc thái xin lỗi.
⇄  ～ものだから    N3
Lý do để biện minh trong văn nói; 「こととて」 là phiên bản trang trọng.
■ Lưu ý khi sử dụng
•
Hay đi với dạng phủ định cổ 「～ぬ」 (知らぬこととて・慣れぬこととて).
•
Vế sau thường là xin lỗi, xin tha thứ.
055   ～手前
てまえ
Nghĩa:  Vì (đã nói, đã làm) … nên (giữ thể diện) phải …
★ CỐT LÕI   Vì đã lỡ nói hoặc làm điều gì trước mặt người khác, nên phải giữ thể diện.
■ Cấu trúc
V 普通形 ＋ 手前
N の ＋ 手前
■ Giải thích
Lý do xuất phát từ thể diện, sĩ diện: vì đã tuyên bố, hứa hẹn hoặc vì có người đang nhìn, nên không
thể hành động khác.
■ Ví dụ
① みんなの前で約束した手前
、途中でやめるわけにはいかない。
→ Vì đã hứa trước mặt mọi người nên tôi không thể bỏ dở giữa chừng.
② 子どもの手前
、親が嘘をつくわけにはいかない。
→ Trước mặt con cái, bố mẹ không thể nói dối.
③ 自分から言い出した手前
、引き受けないわけにはいかなかった。
→ Vì chính mình đề xuất nên tôi không thể không nhận.
■ Đối chiếu với ngữ pháp đã học
⇄  ～から    N5
Lý do trung tính; 「手前
」 nhấn mạnh lý do thể diện.
⇄  ～以上(は)    N2
''Một khi đã … thì phải'' mang tính trách nhiệm; 「手前
」 nhấn mạnh ánh mắt của người khác.
■ Lưu ý khi sử dụng
•
Vế sau thường là 「～わけにはいかない」「～なければならない」.
056   ～ではあるまいし
Nghĩa:  Có phải là … đâu mà …
★ CỐT LÕI   Phủ nhận một tình huống phi lý để trách móc, khuyên bảo.
■ Cấu trúc
N ＋ ではあるまいし
V 普通形 ＋ のではあるまいし
■ Giải thích
Người nói đưa ra một trường hợp rõ ràng không đúng (trẻ con, thần thánh …) để phê phán hoặc
khuyên ai đó. Vế sau thường là chỉ trích, mệnh lệnh, khuyên nhủ.
■ Ví dụ
① 子どもではあるまいし、自分のことは自分でしなさい。
→ Có phải trẻ con đâu, việc của mình thì tự làm đi.
② 神様ではあるまいし、未来のことなんか分かるはずがない。
→ Có phải thần thánh đâu mà biết được chuyện tương lai.
③ 一生会えないわけではあるまいし、そんなに泣かないで。
→ Có phải cả đời không gặp lại nhau đâu, đừng khóc thế.
■ Đối chiếu với ngữ pháp đã học
⇄  ～わけではない    N3
Phủ định một phần trung tính. 「ではあるまいし」 kèm trách móc.
⇄  ～じゃあるまいし    N1
Dạng văn nói của cùng mẫu này.
■ Lưu ý khi sử dụng
•
Vế sau là phê phán, khuyên bảo, mệnh lệnh.
•
Văn nói dùng 「じゃあるまいし」.
057   ～だけのことはある
Nghĩa:  Quả là xứng đáng, không hổ danh là …
★ CỐT LÕI   Kết quả tương xứng với nỗ lực, danh tiếng; người nói công nhận và khen.
■ Cấu trúc
普通形 ＋ だけのことはある
N な／N ＋ だけのことはある
■ Giải thích
Người nói thấy kết quả hoặc đặc điểm hiện tại tương xứng với lý do (nỗ lực, danh tiếng, giá tiền) và
đánh giá cao. Dạng 「～だけのことはあって」 dùng ở giữa câu.
■ Ví dụ
① 毎日練習しただけのことはある。素晴らしい演奏だった。
→ Quả không uổng công luyện tập mỗi ngày. Đó là một màn trình diễn tuyệt vời.
② さすが一流ホテルだけのことはある。サービスが行き届いている。
→ Quả không hổ danh khách sạn hạng nhất, dịch vụ rất chu đáo.
③ 高かっただけのことはあって、このかばんは丈夫だ。
→ Quả đúng là đồ đắt tiền, chiếc túi này rất bền.
■ Đối chiếu với ngữ pháp đã học
⇄  ～だけあって    N2
Nghĩa gần như giống; 「だけのことはある」 thường đặt ở cuối câu, nhấn mạnh sự công nhận.
⇄  ～さすが    N3
Hay đi kèm: 「さすが～だけのことはある」.
■ Lưu ý khi sử dụng
•
Chỉ dùng cho đánh giá tích cực.
•
Thường đi với 「さすが」.
058   ～べく
Nghĩa:  Để …, nhằm …
★ CỐT LÕI   Mục đích có ý chí mạnh, văn viết trang trọng.
■ Cấu trúc
V 辞書形 ＋ べく
する → すべく／するべく
■ Giải thích
Thể hiện mục đích mà chủ thể quyết tâm đạt được. Văn viết, hay gặp trong báo chí, diễn văn.
■ Ví dụ
① 彼は医者になるべく、毎日夜遅くまで勉強している。
→ Anh ấy học đến khuya mỗi ngày để trở thành bác sĩ.
② 被災地を支援すべく、多くのボランティアが集まった。
→ Nhiều tình nguyện viên đã tập trung để hỗ trợ vùng bị thiên tai.
③ 期待に応えるべく、全力を尽
くします。
→ Tôi sẽ dốc toàn lực để đáp ứng kỳ vọng.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ために    N4
Mục đích trung tính. 「べく」 văn viết, ý chí mạnh.
⇄  ～ように    N4
Mục đích với động từ không ý chí, khả năng; 「べく」 chỉ đi với động từ ý chí.
⇄  ～んがため(に)    N1
Ý chí còn mạnh hơn, quyết liệt hơn.
■ Lưu ý khi sử dụng
•
Vế sau không dùng mệnh lệnh, nhờ vả.
•
Chủ ngữ hai vế giống nhau.
•
Phân biệt với 「べくもない」 (nhóm 12) và 「べからず」 (nhóm 13).
059   ～んがため(に)
Nghĩa:  Nhằm mục đích …, để mà …
★ CỐT LÕI   Mục đích với quyết tâm rất mạnh, sẵn sàng làm mọi thứ.
■ Cấu trúc
V ない形 ＋ んがため(に)
する → せんがため
N の ＋ ための ⇒ V んがための ＋ N
■ Giải thích
Diễn tả ý chí quyết liệt để đạt mục đích, đôi khi bất chấp. Văn viết, cổ điển. Chú ý cách chia: V ない
bỏ ない rồi thêm んが (言う → 言わんが, する → せんが).
■ Ví dụ
① 彼は夢を実現せんがため、全財産をつぎ込んだ。
→ Để thực hiện ước mơ, anh ấy đã dốc toàn bộ tài sản.
② 勝たんがために、手段を選ばない人もいる。
→ Có những người bất chấp thủ đoạn chỉ để chiến thắng.
③ 生きんがための仕事だった。
→ Đó là công việc chỉ để mà sống.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ために    N4
Trung tính. 「んがため」 thể hiện quyết tâm rất cao, văn cổ.
⇄  ～べく    N1
Cũng văn viết, nhưng 「んがため」 mạnh mẽ, quyết liệt hơn.
■ Lưu ý khi sử dụng
•
Không dùng vế sau là mệnh lệnh, nhờ vả.
•
Chú ý cách chia: する → せんがため.
060   ～にかこつけて
Nghĩa:  Lấy cớ …, viện cớ …
★ CỐT LÕI   Lấy một lý do không thật sự là lý do chính để làm điều mình muốn.
■ Cấu trúc
N ＋ にかこつけて
■ Giải thích
Dùng A làm cái cớ bề ngoài để làm B, trong khi mục đích thật là B. Sắc thái hơi tiêu cực.
■ Ví dụ
① 彼は仕事にかこつけて、よく飲みに行く。
→ Anh ta hay lấy cớ công việc để đi nhậu.
② 出張にかこつけて、観光を楽しんできた。
→ Lấy cớ đi công tác, tôi đã đi tham quan vui chơi.
③ 病気にかこつけて、会議を欠席した。
→ Anh ta viện cớ ốm để vắng mặt cuộc họp.
■ Đối chiếu với ngữ pháp đã học
⇄  ～を口実に    N2
Gần nghĩa; 「にかこつけて」 thường dùng khi A có thật nhưng bị lợi dụng.
⇄  ～ついでに    N3
''Nhân tiện'' trung tính, không có ý viện cớ.
■ Lưu ý khi sử dụng
•
Sắc thái tiêu cực nhẹ, phê phán.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (51, 6, 1, 'ばこそ', '[]'::jsonb, 1, 'ばこそ', '先生が厳しく指導するのは、学生のことを思えばこそだ。 → Thầy hướng dẫn nghiêm khắc chính là vì nghĩ cho sinh viên.', 'Đi sau thể ば (思え) và nhấn mạnh lý do tích cực, nên chọn 「ばこそ」. Ba lựa chọn còn lại
không đi với thể ば.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (52, 6, 2, 'ゆえ', '[]'::jsonb, 3, 'とあって', '今日は人気アイドルのコンサートとあって、駅前は若者であふれていた。 → Vì hôm nay là buổi hòa nhạc của thần tượng nổi tiếng nên khu trước ga tràn ngập người trẻ.', 'Hoàn cảnh đặc biệt dẫn đến tình trạng mà người nói quan sát thấy, nên chọn 「とあって」.
「とあれば」 là điều kiện; 「ではあるまいし」 dùng để trách móc.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (53, 6, 3, 'こととて', '[]'::jsonb, 3, 'がゆえに', '彼は真面目であるがゆえに、人に誤解されることもある。 → Chính vì quá nghiêm túc nên anh ấy cũng hay bị người khác hiểu lầm.', '「である＋がゆえに」 là kết hợp đúng ngữ pháp. 「ばこそ」 phải đi sau thể ば (であればこ
そ), không thể đứng sau 「である」; 「手前
」 là vì thể diện; 「とあって」 cần một hoàn cảnh đặc biệt
và vế sau là tình trạng quan sát được.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (54, 6, 4, '手前 今日は人気アイドルのコンサート（  ）、駅前は若者であふれていた。', '["とあれば", "ではあるまいし", "とあって", "にかこつけて 彼は真面目である（  ）、人に誤解されることもある。 1  ばこそ 2  手前 3  がゆえに 4  とあって 何分不慣れな（  ）、ご迷惑をおかけするかもしれませんが、よろしくお願いいたしま す。 1  こととて 2  手前 3  ばこそ 4  べく 「必ず合格する」と皆に宣言 した（  ）、今さら諦めるわけにはいかない。 1  こととて 2  とあって 3  ゆえの 4  手前 小学生（  ）、そんな簡単なことで泣くんじゃない。 1  とあって 2  ではあるまいし 3  ならでは 4  であればこそ さすが10 年もパリで修業した（  ）。このケーキは本当に絶品だ。 1  だけのことはある 2  とあって 3  手前 だ 4  ばこそだ 新しい市場を開拓 す（  ）、社長自ら海外へ出向いた。 1  んがため 2  ばこそ 3  こととて 4  べく 彼らは、ただ金を儲け（  ）、危険な商品を売り続けた。 1  べく 2  がゆえに 3  んがために 4  手前 10 彼は取材 （  ）、毎月のように海外旅行をしている。 1  を踏 まえて 2  にかこつけて 3  とあって 4  に即 して"]'::jsonb, 1, 'こととて', '何分不慣れなこととて、ご迷惑をおかけするかもしれませんが、よろしくお願いいたします。 → Vì chưa quen việc nên có thể sẽ gây phiền phức, rất mong được quý vị giúp đỡ.', 'Lý do kèm lời xin thông cảm, rất trang trọng, nên chọn 「こととて」. 「手前
」 là vì thể diện;
「ばこそ」 cần thể ば; 「べく」 là mục đích.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (55, 6, 5, '', '[]'::jsonb, 4, '手前', '「必ず合格する」と皆に宣言 した手前 、今さら諦めるわけにはいかない。 → Vì đã tuyên bố với mọi người là ''nhất định sẽ đỗ'' nên giờ không thể bỏ cuộc được.', 'Đã lỡ nói trước mặt mọi người, vì thể diện nên phải làm tiếp, kèm 「わけにはいかない」, nên
chọn 「手前
」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (56, 6, 6, '', '[]'::jsonb, 2, 'ではあるまいし', '小学生ではあるまいし、そんな簡単なことで泣くんじゃない。 → Có phải học sinh tiểu học đâu, đừng khóc vì chuyện đơn giản như thế.', 'Phủ nhận một trường hợp phi lý để trách móc, vế sau là mệnh lệnh, nên chọn 「ではあるま
いし」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (57, 6, 7, '', '[]'::jsonb, 1, 'だけのことはある', 'さすが10 年もパリで修業しただけのことはある。このケーキは本当に絶品だ。 → Quả không hổ danh đã tu nghiệp ở Paris suốt 10 năm. Chiếc bánh này thật tuyệt hảo.', 'Có 「さすが」 và là đánh giá tích cực tương xứng với nỗ lực, nên chọn 「だけのことはあ
る」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (58, 6, 8, '', '[]'::jsonb, 4, 'べく', '新しい市場を開拓 すべく、社長自ら海外へ出向いた。 → Để khai phá thị trường mới, đích thân giám đốc đã ra nước ngoài.', 'Có gốc 「す」 (từ する) nên đi với 「べく」 (すべく). 「んがため」 cần dạng 「せんがため」,
không phải 「すんがため」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (59, 6, 9, '', '[]'::jsonb, 3, 'んがために', '彼らは、ただ金を儲けんがために、危険な商品を売り続けた。 → Chỉ để kiếm tiền, bọn họ đã tiếp tục bán những sản phẩm nguy hiểm.', 'Gốc 「儲け」 là dạng ない (儲けない), ghép với 「んがために」 thể hiện mục đích bất chấp.
「べく」 cần thể từ điển (儲けるべく).') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (60, 6, 10, '', '[]'::jsonb, 2, 'にかこつけて', '彼は取材 にかこつけて、毎月のように海外旅行をしている。 → Anh ta lấy cớ đi lấy tin để tháng nào cũng đi du lịch nước ngoài.', 'Lấy công việc làm cái cớ cho việc đi chơi, nên chọn 「にかこつけて」.
NHÓM 7   Điều kiện – Giả định
条件・仮定
Điều kiện ở N1 thường đi kèm cảm xúc: ''nếu là vì … thì việc gì cũng làm'', ''nếu lỡ … thì hậu quả tồi tệ'',
''nếu không có … thì không thể''. Hãy để ý vế sau là tích cực (sẵn sàng) hay tiêu cực (hậu quả xấu).
Sơ đồ tư duy nhóm 7: Điều kiện – Giả định
061   ～とあれば
Nghĩa:  Nếu là (vì) … thì (sẵn sàng) …
★ CỐT LÕI   Nếu điều kiện đặc biệt là A thì sẵn sàng làm việc mà bình thường không làm.
■ Cấu trúc
N／普通形 ＋ とあれば
■ Giải thích
A là một điều kiện đặc biệt quan trọng (vì con cái, vì tiền, vì yêu cầu của ai đó); nếu là vì A thì sẵn
lòng làm B dù B khó khăn.
■ Ví dụ
① 子どものためとあれば、どんな苦労もいとわない。
→ Nếu là vì con thì vất vả thế nào tôi cũng không ngại.
② 社長の命令とあれば、従うしかない。
→ Nếu là lệnh của giám đốc thì chỉ còn cách tuân theo.
③ お金がもらえるとあれば、彼は何でもする。
→ Hễ có tiền là anh ta làm bất cứ việc gì.
■ Đối chiếu với ngữ pháp đã học
⇄  ～なら    N4
Điều kiện trung tính. 「とあれば」 nhấn mạnh A là lý do đặc biệt khiến chủ thể sẵn sàng làm.
⇄  ～とあって    N1
Lý do (sự việc đã là thực tế): ''vì là …''. 「とあれば」 là giả định.
■ Lưu ý khi sử dụng
•
Vế sau thường thể hiện sự sẵn sàng: 何でもする・いとわない・従うしかない.
062   ～ものなら
Nghĩa:  Nếu có thể … thì (muốn) …
★ CỐT LÕI   Giả định một điều rất khó thực hiện, kèm mong ước hoặc thách thức.
■ Cấu trúc
V 可能形(辞書形) ＋ ものなら
■ Giải thích
Đi với động từ thể khả năng: nếu (giả sử) làm được việc gần như không thể thì muốn làm B. Còn
dùng để thách thức: ''làm được thì làm thử xem''.
■ Ví dụ
① できるものなら、もう一度学生時代に戻りたい。
→ Nếu có thể, tôi muốn quay lại thời sinh viên một lần nữa.
② 行けるものなら、今すぐにでも故郷に帰りたい。
→ Nếu đi được thì tôi muốn về quê ngay bây giờ.
③ やれるものならやってみろ。
→ Làm được thì làm thử xem.
■ Đối chiếu với ngữ pháp đã học
⇄  ～たら    N4
Điều kiện trung tính. 「ものなら」 hàm ý điều kiện khó thực hiện.
⇄  ～(よ)うものなら    N1
Dạng ý chí: ''nếu lỡ làm … thì hậu quả xấu''. Khác hoàn toàn về sắc thái.
■ Lưu ý khi sử dụng
•
Vế sau thường là mong muốn (～たい) hoặc thách thức (～てみろ).
063   ～(よ)うものなら
Nghĩa:  Nếu lỡ … thì (hậu quả tồi tệ)
★ CỐT LÕI   Nếu làm A (dù chỉ một chút) thì sẽ dẫn đến kết quả rất xấu.
■ Cấu trúc
V 意向形 ＋ ものなら
■ Giải thích
Cảnh báo rằng chỉ cần làm A là sẽ gây ra hậu quả nghiêm trọng. Thường mang tính phóng đại.
■ Ví dụ
① 父に口答えしようものなら、ひどく怒られる。
→ Nếu lỡ cãi lại bố thì sẽ bị mắng thậm tệ.
② あの先生の授業に一分でも遅れようものなら、教室に入れてもらえない。
→ Lỡ đến muộn giờ thầy ấy dù chỉ một phút là không được vào lớp.
③ この秘密を人に話そうものなら、大変なことになる。
→ Nếu lỡ kể bí mật này cho người khác thì sẽ to chuyện.
■ Đối chiếu với ngữ pháp đã học
⇄  ～たら    N4
Trung tính. 「ようものなら」 nhấn mạnh hậu quả nghiêm trọng.
⇄  ～ものなら    N1
Đi với thể khả năng, mang nghĩa mong ước; 「ようものなら」 đi với thể ý chí, mang nghĩa cảnh báo.
■ Lưu ý khi sử dụng
•
Vế sau là kết quả tiêu cực: 大変だ・怒られる・ただでは済まない.
064   ～なくして(は)
Nghĩa:  Nếu không có … thì không thể …
★ CỐT LÕI   A là điều kiện không thể thiếu; thiếu A thì B không thể thành.
■ Cấu trúc
N ＋ なくして(は) ～ない
■ Giải thích
Nhấn mạnh tầm quan trọng của A: nếu không có A thì không thể có B. Vế sau luôn phủ định hoặc
mang nghĩa ''khó''.
■ Ví dụ
① 皆様のご協力なくしては、この計画は成功しなかったでしょう。
→ Nếu không có sự hợp tác của mọi người, kế hoạch này có lẽ đã không thành công.
② 努力なくして成功はない。
→ Không có nỗ lực thì không có thành công.
③ 愛なくしては、生きていけない。
→ Không có tình yêu thì không thể sống nổi.
■ Đối chiếu với ngữ pháp đã học
⇄  ～がなければ    N4
Điều kiện trung tính; 「なくしては」 văn viết, nhấn mạnh A là điều kiện tiên quyết.
⇄  ～あっての    N1
Cách nói khẳng định: ''có A mới có B''.
⇄  ～なしに(は)    N1
Gần nghĩa; 「なしに」 còn có nghĩa ''mà không …'' (断りなしに).
■ Lưu ý khi sử dụng
•
Danh từ trước thường trừu tượng, tích cực: 努力・協力・愛・理解.
065   ～なしに(は)／～なしでは
Nghĩa:  (1) Mà không … (2) Nếu không có … thì không …
★ CỐT LÕI   (1) Làm B mà không có A (thường là thiếu phép tắc) (2) Không có A thì không thể B.
■ Cấu trúc
N ＋ なしに
N ＋ なしに(は)／なしでは ～ない
■ Giải thích
Nghĩa (1): hành động mà bỏ qua bước lẽ ra phải có (断りなしに). Nghĩa (2): giống 「なくしては」,
nhấn mạnh A là điều kiện cần.
■ Ví dụ
① 彼は断りなしに私のパソコンを使った。
→ Anh ta dùng máy tính của tôi mà không xin phép.
② 予約なしには入場できません。
→ Không đặt chỗ trước thì không thể vào.
③ スマホなしでは生活できない人が増えている。
→ Ngày càng nhiều người không thể sống thiếu điện thoại.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ないで    N4
''Mà không'' với động từ. 「なしに」 đi với danh từ, văn viết hơn.
⇄  ～ことなしに    N1
Dạng đi với động từ (nhóm 13).
■ Lưu ý khi sử dụng
•
Nghĩa (1) thường kèm sắc thái phê phán: 断りなしに・連絡なしに・許可なしに.
066   ～が最後
さいご
／～たら最後
さいご
Nghĩa:  Một khi đã … thì (không thể cứu vãn)
★ CỐT LÕI   Chỉ cần A xảy ra là sẽ dẫn đến tình trạng xấu không thể quay lại.
■ Cấu trúc
V た形 ＋ が最後
V た形 ＋ ら最後
■ Giải thích
Một khi A đã xảy ra thì nhất định dẫn đến kết quả B (thường tiêu cực) và không thể đảo ngược. 「た
ら最後
」 là dạng văn nói hơn.
■ Ví dụ
① 彼はお酒を飲んだが最後
、朝まで帰ってこない。
→ Anh ta mà đã uống rượu là đến sáng mới về.
② このゲームは一度始めたら最後
、なかなかやめられない。
→ Trò chơi này một khi đã bắt đầu thì khó mà dừng lại.
③ ここで諦
めたが最後
、二度とチャンスは来ないだろう。
→ Một khi bỏ cuộc ở đây thì sẽ không còn cơ hội lần nữa.
■ Đối chiếu với ngữ pháp đã học
⇄  ～たら    N4
Trung tính. 「が最後
」 nhấn mạnh kết quả không thể cứu vãn.
⇄  ～(よ)うものなら    N1
Cảnh báo hậu quả với việc chưa xảy ra; 「が最後
」 nhấn mạnh ''một khi đã … thì chắc chắn''.
■ Lưu ý khi sử dụng
•
Vế sau là kết quả tất yếu, thường tiêu cực.
067   ～ならいざ知
し
らず
Nghĩa:  Nếu là … thì đã đành (không nói làm gì), chứ …
★ CỐT LÕI   Trường hợp A thì có thể chấp nhận, nhưng B thì không thể.
■ Cấu trúc
N ＋ ならいざ知
らず
普通形 ＋ のならいざ知
らず
■ Giải thích
Đưa ra trường hợp A (có thể tha thứ, ngoại lệ) để đối lập với B, trường hợp mà người nói cho là
không chấp nhận được.
■ Ví dụ
① 子どもならいざ知
らず、大人がこんなことも知らないなんて。
→ Trẻ con thì không nói, chứ người lớn mà không biết chuyện này thì thật là.
② 昔ならいざ知
らず、今は誰でもインターネットで情報を得られる。
→ Ngày xưa thì không nói, chứ bây giờ ai cũng lấy được thông tin qua Internet.
③ 初心
者ならいざ知
らず、プロがこんなミスをするとは信じられない。
→ Người mới thì đã đành, chứ dân chuyên mà mắc lỗi thế này thì không tin nổi.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ならともかく    N2
Nghĩa gần như giống; 「いざ知
らず」 trang trọng, văn viết.
⇄  ～ならまだしも    N1
Rất gần nghĩa: ''A thì còn chấp nhận được, chứ B thì …''.
■ Lưu ý khi sử dụng
•
Vế sau thường là phê phán, ngạc nhiên.
068   ～ばそれまでだ
Nghĩa:  Nếu … thì mọi thứ coi như vô ích / chấm hết
★ CỐT LÕI   Chỉ cần A xảy ra là mọi công sức, giá trị trở thành vô nghĩa.
■ Cấu trúc
V ば形 ＋ それまでだ
■ Giải thích
Dù đã chuẩn bị, cố gắng đến đâu, nếu A xảy ra thì tất cả coi như hết. Hay đi với 「いくら～ても」.
■ Ví dụ
① いくらお金を貯めても、死んでしまえばそれまでだ。
→ Dù có dành dụm bao nhiêu tiền, chết đi là hết.
② どんなに準備しても、当日雨が降ればそれまでだ。
→ Dù chuẩn bị kỹ đến đâu, hôm đó mà mưa thì coi như xong.
③ 高い機械を買っても、使い方が分からなければそれまでだ。
→ Mua máy đắt tiền mà không biết cách dùng thì cũng vô ích.
■ Đối chiếu với ngữ pháp đã học
⇄  ～たら終わりだ    N3
Văn nói, nghĩa tương tự.
⇄  ～までだ    N1
''Chỉ còn cách …'' hoặc ''chỉ là …''; khác nghĩa (nhóm 12).
■ Lưu ý khi sử dụng
•
Thường đi kèm 「いくら～ても」「どんなに～ても」.
069   ～が～なら
Nghĩa:  A như vậy thì B cũng như vậy (cha nào con nấy)
★ CỐT LÕI   Lặp lại cùng một danh từ để phê phán: A không ra gì thì B cũng vậy.
■ Cấu trúc
N ＋ が ＋ N ＋ なら
■ Giải thích
Mẫu lặp danh từ để nói rằng A đã không tốt thì B cũng không tốt. Thành ngữ tiêu biểu: 親が親なら
子も子だ.
■ Ví dụ
① 親が親なら子も子だ。二人とも全く反省していない。
→ Cha nào con nấy. Cả hai đều chẳng hề hối lỗi.
② 社長が社長なら、社員も社員だ。
→ Giám đốc thế nào thì nhân viên thế ấy.
③ 店が店なら客も客だ。
→ Quán nào khách nấy.
■ Đối chiếu với ngữ pháp đã học
⇄  ～も～も    N5
Liệt kê trung tính. 「が～なら」 mang tính phê phán, thành ngữ.
■ Lưu ý khi sử dụng
•
Gần như chỉ dùng để chê trách.
•
Danh từ lặp lại hai lần trong vế trước.
070   ～た日
ひ
には
Nghĩa:  Nếu mà … thì (sẽ khốn đốn)
★ CỐT LÕI   Giả định một việc mà nếu xảy ra sẽ gây hậu quả rất tệ; văn nói, phóng đại.
■ Cấu trúc
V た形 ＋ 日には
■ Giải thích
Người nói tưởng tượng nếu A xảy ra thì hậu quả sẽ thật khủng khiếp. Văn nói, thường mang sắc thái
than thở.
■ Ví dụ
① こんな成績を親に見られた日
には、ただでは済まない。
→ Mà để bố mẹ thấy bảng điểm thế này thì chẳng yên đâu.
② 彼に運転させた日
には、命がいくつあっても足りない。
→ Mà để anh ta lái xe thì có bao nhiêu mạng cũng không đủ.
③ こんな雨の中で外出した日
には、風邪を引いてしまう。
→ Trời mưa thế này mà ra ngoài thì cảm mất.
■ Đối chiếu với ngữ pháp đã học
⇄  ～たら    N4
Trung tính. 「た日
には」 nhấn mạnh hậu quả tệ, phóng đại.
⇄  ～(よ)うものなら    N1
Rất gần nghĩa; 「た日
には」 thân mật hơn.
■ Lưu ý khi sử dụng
•
Vế sau là hậu quả tiêu cực.
•
Văn nói.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (61, 7, 1, 'とあって', '[]'::jsonb, 2, 'とあれば', '愛する家族のためとあれば、どんな困難にも耐 えてみせる。 → Nếu là vì gia đình yêu thương thì khó khăn nào tôi cũng sẽ chịu đựng được.', 'Điều kiện đặc biệt và sự sẵn sàng làm việc khó, nên chọn 「とあれば」. 「とあって」 nêu lý
do cho sự việc đã xảy ra; 「ならいざ知
らず」 dùng để đối lập và phê phán.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (62, 7, 2, 'とあれば', '[]'::jsonb, 3, 'ものなら', '戻れるものなら、10 年前に戻ってやり直したい。 → Nếu có thể quay lại, tôi muốn trở về 10 năm trước để làm lại.', 'Thể khả năng 「戻れる」 đi với 「ものなら」, vế sau là mong ước 「～たい」. 「ようもの
なら」 cần thể ý chí; 「が最後
」 và 「日には」 cần thể た.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (63, 7, 3, 'ではあるまいし', '[]'::jsonb, 1, 'ようものなら', 'あの課長に少しでも反論しようものなら、何時間も説教される。 → Lỡ phản bác trưởng phòng đó dù chỉ một chút là bị giảng đạo hàng mấy tiếng.', 'Thể ý chí 「しよう」 cùng 「ものなら」 cảnh báo hậu quả tệ, nên chọn 「ようものなら」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (64, 7, 4, 'ならいざ知 らず 戻れる（  ）、10 年前に戻ってやり直したい。', '["ようものなら", "が最後", "ものなら", "日には あの課長に少しでも反論し（  ）、何時間も説教される。 1  ようものなら 2  たものなら 3  ないことには 4  てからというもの 地域住民の理解（  ）、このプロジェクトを進めることはできない。 1  とあれば 2  ならでは 3  を機 に 4  なくしては 彼は何の連絡（  ）、会社を三日も休んだ。 1  なくして 2  もなしに 3  をおいて 4  ならでは この店のラーメンは、一度食べた（  ）、やみつきになってしまう。 1  ものなら 2  とあれば 3  ばこそ 4  が最後 新入社員（  ）、ベテランの君がこんな初歩的なミスをするなんて。 1  ならいざ知 らず 2  とあって 3  にして 4  たる どんなに立派な計画を立てても、実行しなけれ（  ）。 1  ばこそだ 2  ばかりだ 3  ばそれまでだ 4  ばいい 親（  ）親なら、子も子だ。どちらも挨拶一つしない。 1  は 2  も 3  が 4  で 10 こんな高い時計を壊し（  ）、弁償 するのに何年かかるか分からない。 1  た日 には 2  たが早 いか 3  ようものの 4  てこそ"]'::jsonb, 4, 'なくしては', '地域住民の理解なくしては、このプロジェクトを進めることはできない。 → Không có sự thấu hiểu của người dân địa phương thì không thể tiến hành dự án này.', 'Nhấn mạnh điều kiện tiên quyết, vế sau phủ định, nên chọn 「なくしては」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (65, 7, 5, '', '[]'::jsonb, 2, 'もなしに', '彼は何の連絡もなしに、会社を三日も休んだ。 → Anh ta nghỉ làm ba ngày mà không hề liên lạc gì.', 'Nghĩa ''mà không có …'' (thiếu phép tắc), nên chọn 「(も)なしに」. 「なくして」 yêu cầu vế
sau phủ định ''không thể''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (66, 7, 6, '', '[]'::jsonb, 4, 'が最後', 'この店のラーメンは、一度食べたが最後 、やみつきになってしまう。 → Mì ramen ở quán này một khi đã ăn thử là nghiện luôn.', 'Một khi đã làm A thì chắc chắn dẫn đến B, nên chọn 「が最後
」 (đi với V た).') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (67, 7, 7, '', '[]'::jsonb, 1, 'ならいざ知', 'らず 新入社員ならいざ知 らず、ベテランの君がこんな初歩的なミスをするなんて。 → Nhân viên mới thì không nói, chứ người kỳ cựu như cậu mà mắc lỗi sơ đẳng thế này thì thật là.', 'Đối lập ''A thì còn chấp nhận được, còn B thì không'', nên chọn 「ならいざ知
らず」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (68, 7, 8, '', '[]'::jsonb, 3, 'ばそれまでだ', 'どんなに立派な計画を立てても、実行しなければそれまでだ。 → Dù lập kế hoạch hoành tráng đến đâu mà không thực hiện thì cũng vô ích.', 'Có 「どんなに～ても」 và mang nghĩa mọi thứ trở nên vô nghĩa, nên chọn 「ばそれまでだ」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (69, 7, 9, '', '[]'::jsonb, 3, 'が', '親が親なら、子も子だ。どちらも挨拶一つしない。 → Cha nào con nấy. Cả hai đều không chào hỏi lấy một câu.', 'Thành ngữ cố định 「親が親なら子も子だ」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (70, 7, 10, '', '[]'::jsonb, 1, 'た日', 'には こんな高い時計を壊した日 には、弁償 するのに何年かかるか分からない。 → Mà làm hỏng chiếc đồng hồ đắt thế này thì không biết bao năm mới đền nổi.', 'Giả định hậu quả tồi tệ trong văn nói, nên chọn 「た日
には」.
NHÓM 8   Nghịch tiếp – Nhượng bộ
逆接・譲歩
Nhóm này diễn tả ''dù … nhưng'', ''dù có … cũng vô ích'', ''cứ tưởng … hóa ra''. Ở N1, các mẫu nhượng bộ
thường đi với từ để hỏi hoặc phó từ nhấn mạnh (たとえ・いくら・どんなに). Hãy chú ý vế sau có phủ
định hay không và mức độ cảm xúc.
Sơ đồ tư duy nhóm 8: Nghịch tiếp – Nhượng bộ
071   ～といえども
Nghĩa:  Dù là … đi nữa thì cũng …
★ CỐT LÕI   Dù A là đối tượng đặc biệt (được kỳ vọng) thì vẫn không ngoại lệ.
■ Cấu trúc
N／普通形 ＋ といえども
たとえ／いかに ～ といえども
■ Giải thích
Thừa nhận A (thường là người hoặc vật có vị thế đặc biệt) nhưng khẳng định vế sau vẫn đúng. Văn
viết, trang trọng.
■ Ví dụ
① 子どもといえども、ルールは守らなければならない。
→ Dù là trẻ con cũng phải tuân thủ quy tắc.
② いかに優秀な人といえども、失敗することはある。
→ Dù là người xuất sắc đến đâu cũng có lúc thất bại.
③ 日曜日といえども、店長は休めない。
→ Dù là chủ nhật, cửa hàng trưởng cũng không được nghỉ.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ても    N4
Nhượng bộ trung tính. 「といえども」 văn viết, nhấn mạnh A là trường hợp đặc biệt.
⇄  ～とはいえ    N1
Thừa nhận một sự thật rồi nói điều trái ngược; 「といえども」 hay đi với 「たとえ・いかに」.
■ Lưu ý khi sử dụng
•
Vế sau thường là nghĩa vụ, nhận định chung (～なければならない・～ことはある).
072   ～とはいえ
Nghĩa:  Dù nói là …, nhưng thực tế …
★ CỐT LÕI   Thừa nhận sự thật A, nhưng thực tế không như người ta nghĩ.
■ Cấu trúc
N／普通形 ＋ とはいえ
■ Giải thích
Công nhận A là sự thật, nhưng nhấn mạnh rằng kết quả hoặc thực tế khác với điều mà A gợi ra.
■ Ví dụ
① 春とはいえ、まだ朝晩は寒い。
→ Dù đã là mùa xuân nhưng sáng tối vẫn còn lạnh.
② 仕事が忙しいとはいえ、家族に連絡くらいはするべきだ。
→ Dù bận công việc nhưng ít nhất cũng nên liên lạc với gia đình.
③ 少しとはいえ、給料が上がったのは嬉しい。
→ Dù chỉ một chút thôi nhưng được tăng lương vẫn vui.
■ Đối chiếu với ngữ pháp đã học
⇄  ～けれども／～が    N5
Nghịch tiếp trung tính.
⇄  ～といっても    N3
Văn nói, thường dùng để giảm nhẹ mức độ (''nói là … nhưng thật ra chỉ …''). 「とはいえ」 văn viết
hơn.
⇄  ～ものの    N2
Gần nghĩa; 「とはいえ」 có thể đứng đầu câu như một liên từ.
■ Lưu ý khi sử dụng
•
Có thể dùng đầu câu như liên từ: 「とはいえ、…」.
073   ～たところで
Nghĩa:  Dù có … đi nữa thì cũng (vô ích)
★ CỐT LÕI   Dù làm A thì cũng không thu được kết quả mong muốn.
■ Cấu trúc
V た形 ＋ ところで
■ Giải thích
Người nói phán đoán rằng có làm A cũng chẳng thay đổi được gì. Vế sau thường là phủ định, đánh
giá thấp. Hay đi với từ để hỏi hoặc 「いくら」.
■ Ví dụ
① 今から急いだところで、もう間に合わない。
→ Giờ có vội thì cũng không kịp nữa.
② いくら説明したところで、彼は分かってくれないだろう。
→ Dù có giải thích bao nhiêu, chắc anh ấy cũng không hiểu cho đâu.
③ 失敗したところで、大した損害はない。
→ Dù có thất bại cũng chẳng thiệt hại gì lớn.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ても    N4
Trung tính, vế sau có thể tích cực. 「たところで」 thường đi với kết quả vô ích hoặc mức độ nhỏ.
⇄  ～にしたところで    N1
Mẫu khác, đi với danh từ: ''ngay cả … cũng''.
■ Lưu ý khi sử dụng
•
Vế sau không dùng thể quá khứ thực tế.
•
Phân biệt với 「V たところ」 (N3: khi làm thử thì …).
074   ～とて
Nghĩa:  Dù là … / Ngay cả … cũng
★ CỐT LÕI   Ngay cả A (người được cho là ngoại lệ) cũng giống như những người khác.
■ Cấu trúc
N ＋ とて
V た ＋ とて (= たところで)
■ Giải thích
Nghĩa (1): ''Ngay cả A cũng …'', thường dùng với người (私とて・彼とて). Nghĩa (2): ''Dù có … cũng'',
giống 「たところで」. Văn viết, cổ.
■ Ví dụ
① 私とて、この結果に満足しているわけではない。
→ Ngay cả tôi cũng đâu có hài lòng với kết quả này.
② 先生とて人間だ。間違えることもある。
→ Thầy giáo cũng là con người. Cũng có lúc sai.
③ 今さら謝ったとて、許してはもらえないだろう。
→ Giờ có xin lỗi thì chắc cũng không được tha thứ.
■ Đối chiếu với ngữ pháp đã học
⇄  ～も    N5
''Cũng'' trung tính. 「とて」 nhấn mạnh ''dù là người đó cũng không ngoại lệ''.
⇄  ～でさえ    N3
Nhấn mạnh mức độ cực đoan; 「とて」 nhấn mạnh ''cũng giống người khác''.
■ Lưu ý khi sử dụng
•
Hay gặp: 私とて・彼とて・誰とて.
•
Phân biệt với 「こととて」 (nhóm 6).
075   ～ものを
Nghĩa:  Giá mà … thì đã … vậy mà
★ CỐT LÕI   Bày tỏ tiếc nuối, trách móc: lẽ ra đã có kết quả tốt, vậy mà …
■ Cấu trúc
普通形 ＋ ものを
V ば ～ ものを
■ Giải thích
Người nói tiếc nuối hoặc trách móc vì một việc lẽ ra nên làm lại không làm, dẫn đến kết quả không
tốt. Thường đứng cuối câu.
■ Ví dụ
① 早く病院に行けば治ったものを。
→ Giá mà đi bệnh viện sớm thì đã khỏi rồi, vậy mà.
② 言ってくれれば手伝ったものを、どうして黙っていたの？
→ Nếu cậu nói thì tôi đã giúp rồi, sao lại im lặng thế?
③ 素直に謝ればいいものを、彼は言
い訳
ばかりしている。
→ Cứ thành thật xin lỗi là được, vậy mà anh ta toàn biện minh.
■ Đối chiếu với ngữ pháp đã học
⇄  ～のに    N4
Nghịch tiếp kèm bất mãn; 「ものを」 văn viết, nhấn mạnh tiếc nuối hơn.
⇄  ～ば～た    N3
Câu điều kiện trái thực tế; 「ものを」 thêm cảm xúc.
■ Lưu ý khi sử dụng
•
Thường kết hợp: 「～ば～ものを」「～ばいいものを」.
076   ～と思
おも
いきや
Nghĩa:  Cứ tưởng là … ai ngờ …
★ CỐT LÕI   Kết quả thực tế ngược với dự đoán của người nói.
■ Cấu trúc
普通形 ＋ と思
いきや
■ Giải thích
Người nói đã nghĩ A, nhưng kết quả lại hoàn toàn khác. Vế sau là sự thật bất ngờ.
■ Ví dụ
① 簡単な試験だと思
いきや、意外に難しかった。
→ Cứ tưởng là kỳ thi dễ, ai ngờ lại khó bất ngờ.
② もう帰ったかと思
いきや、彼はまだ会社にいた。
→ Cứ tưởng anh ấy đã về rồi, hóa ra vẫn còn ở công ty.
③ 雨がやんだと思
いきや、また降り出した。
→ Tưởng mưa đã tạnh, ai ngờ lại đổ xuống.
■ Đối chiếu với ngữ pháp đã học
⇄  ～と思ったが    N4
Văn nói trung tính. 「と思
いきや」 nhấn mạnh sự bất ngờ, văn viết.
⇄  ～かと思うと    N2
''Vừa … thì đã'' (hai sự việc liên tiếp). Khác nghĩa.
■ Lưu ý khi sử dụng
•
Hay đi kèm 「意外にも・なんと」 ở vế sau.
•
Không dùng cho dự đoán của người khác.
077   ～(よ)うが／～(よ)うと
Nghĩa:  Dù có … thì cũng (không liên quan)
★ CỐT LÕI   Dù A thế nào đi nữa, vế sau vẫn không thay đổi.
■ Cấu trúc
V 意向形 ＋ が／と
A い → かろうが
N／A な → だろうが／であろうが
■ Giải thích
Nhượng bộ mạnh: bất kể A ra sao, quyết định hoặc trạng thái ở vế sau không bị ảnh hưởng. Hay đi
với từ để hỏi: 何をしようが・誰が反対しようと.
■ Ví dụ
① 誰が何と言おうと、私の決心は変わらない。
→ Dù ai nói gì đi nữa, quyết tâm của tôi vẫn không thay đổi.
② どんなに辛かろうが、最後までやり遂げるつもりだ。
→ Dù vất vả đến mấy, tôi cũng định làm đến cùng.
③ 雨だろうが、試合は予定通り行われる。
→ Dù trời mưa, trận đấu vẫn diễn ra theo kế hoạch.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ても    N4
Trung tính. 「ようが」 nhấn mạnh hơn, mang tính quyết đoán.
⇄  ～にかかわらず    N2
Đi với danh từ; 「ようが」 đi với động từ, tính từ, có cảm xúc mạnh.
■ Lưu ý khi sử dụng
•
Chú ý cách chia tính từ: 高い → 高かろう, 静か → 静かだろう.
078   ～(よ)うが～まいが
Nghĩa:  Dù có … hay không … thì cũng
★ CỐT LÕI   Dù làm hay không làm A thì kết quả cũng như nhau.
■ Cấu trúc
V 意向形 ＋ が ＋ V 辞書形 ＋ まいが
V 意向形 ＋ と ＋ V 辞書形 ＋ まいと
■ Giải thích
Đặt hai khả năng đối lập (làm và không làm) để khẳng định vế sau không thay đổi. 「まい」 là dạng
phủ định ý chí.
■ Ví dụ
① 君が来ようが来るまいが、パーティーは始める。
→ Dù cậu có đến hay không, bữa tiệc vẫn bắt đầu.
② 信じようと信じまいと、これは本当の話だ。
→ Dù tin hay không thì đây là chuyện có thật.
③ 参加しようがしまいが、会費は払わなければならない。
→ Dù tham gia hay không thì cũng phải đóng hội phí.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ても～なくても    N4
Văn nói trung tính; 「ようが～まいが」 nhấn mạnh, văn viết.
⇄  ～かどうかにかかわらず    N2
Trang trọng, khách quan.
■ Lưu ý khi sử dụng
•
Cách chia 「まい」: nhóm 1 → V 辞書形+まい; nhóm 2 → V ない形+まい hoặc V 辞書形+まい; する
→ しまい／するまい; 来る → 来まい／来るまい.
079   ～ないまでも
Nghĩa:  Dù không đến mức … thì ít nhất cũng …
★ CỐT LÕI   Không đòi hỏi mức cao A, nhưng ít nhất cũng phải đạt mức thấp hơn B.
■ Cấu trúc
V ない形 ＋ までも
■ Giải thích
A là mức độ cao (lý tưởng), B là mức độ thấp hơn mà ít nhất cũng nên đạt. Vế sau thường có 「せ
めて・少なくとも」 hoặc 「～べきだ」「～てほしい」.
■ Ví dụ
① 毎日とは言わないまでも、週に一度は運動したほうがいい。
→ Không đến mức mỗi ngày, nhưng ít nhất mỗi tuần nên vận động một lần.
② 優勝できないまでも、決勝
には進みたい。
→ Dù không vô địch được thì ít nhất cũng muốn vào chung kết.
③ 完璧とは言えないまでも、かなりいい出来だ。
→ Không thể nói là hoàn hảo, nhưng thành phẩm khá tốt.
■ Đối chiếu với ngữ pháp đã học
⇄  ～なくても    N4
Trung tính. 「ないまでも」 thể hiện sự so sánh hai mức độ.
⇄  せめて    N3
Hay đi kèm ở vế sau.
■ Lưu ý khi sử dụng
•
Cấu trúc hay gặp: 「～とは言わないまでも」.
080   ～にしたところで／～にしたって
Nghĩa:  Ngay cả … (thì cũng vậy)
★ CỐT LÕI   Lấy một người, một lập trường cụ thể và nói rằng họ cũng không ngoại lệ.
■ Cấu trúc
N ＋ にしたところで
N ＋ にしたって (văn nói)
■ Giải thích
Nêu một đối tượng (thường là người) và nói rằng dù là người đó thì cũng có hoàn cảnh hoặc suy
nghĩ tương tự. Thường mang sắc thái bênh vực hoặc phê phán nhẹ.
■ Ví dụ
① 私にしたところで、いい考えがあるわけではない。
→ Ngay cả tôi cũng đâu có ý tưởng gì hay.
② 社長にしたって、この不況
では打つ手がないだろう。
→ Ngay cả giám đốc thì trong cuộc suy thoái này cũng chẳng có cách gì.
③ 彼の意見にしたところで、根拠
があるわけではない。
→ Ngay cả ý kiến của anh ấy cũng không phải có căn cứ.
■ Đối chiếu với ngữ pháp đã học
⇄  ～にしても    N2
Nghĩa gần như giống; 「にしたところで」 nhấn mạnh hơn.
⇄  ～たところで    N1
Đi với động từ: ''dù có … cũng vô ích''. Khác về cách nối.
■ Lưu ý khi sử dụng
•
Vế sau thường là phủ định hoặc 「～わけではない」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (71, 8, 1, 'にして', '[]'::jsonb, 4, 'といえども', 'たとえ大臣といえども、法律を破れば罰せられる。 → Dù có là bộ trưởng thì vi phạm pháp luật cũng sẽ bị trừng phạt.', 'Có 「たとえ」 và mang nghĩa ''dù là đối tượng đặc biệt thì cũng không ngoại lệ'', nên chọn
「といえども」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (72, 8, 2, 'とあって', '[]'::jsonb, 2, 'とはいえ', '合格したとはいえ、まだ正式に入学が決まったわけではない。 → Dù đã đỗ, nhưng việc nhập học vẫn chưa được quyết định chính thức.', 'Thừa nhận sự thật nhưng thực tế khác, nên chọn 「とはいえ」. 「からには」 cần vế sau là
ý chí hoặc nghĩa vụ.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (73, 8, 3, 'ならでは', '[]'::jsonb, 1, 'ところで', '今さら後悔したところで、時間は戻らない。 → Giờ có hối hận thì thời gian cũng không quay lại được.', 'Dù làm A cũng vô ích, nên chọn 「たところで」. 「たが最後
」 nghĩa là ''một khi đã … thì
không thể cứu vãn'', không hợp vế sau.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (74, 8, 4, 'といえども 合格した（  ）、まだ正式に入学が決まったわけではない。', '["とあれば", "とはいえ", "ばこそ", "からには 今さら後悔した（  ）、時間は戻らない。 1  ところで 2  ものを 3  と思 いきや 4  が最後 私（  ）、好きでこんな仕事をしているわけではない。 1  こととて 2  ゆえに 3  なりに 4  とて 一言相談してくれれば力になった（  ）、なぜ一人で抱え込んだのか。 1  ものの 2  ものなら 3  ものを 4  もので 高級レストランだから高いだろうと（  ）、意外にも手頃な値段だった。 1  思うと 2  思 いきや 3  思えば 4  思うにつけ 周りにどう思われ（  ）、自分の信じる道を進むつもりだ。 1  るまで 2  ようと 3  てこそ 4  たら最後 彼が賛成し（  ）、私はこの計画を実行するつもりだ。 1  たところで 2  ないまでも 3  ようがしまいが 4  たが最後 満点とは言わ（  ）、せめて80 点は取りたい。 1  ないまでも 2  ないばかりか 3  ずとも 4  ずにはおかない 10 責任者の彼（  ）、こんな事態になるとは予想していなかっただろう。 1  たりとも 2  ならでは 3  あっての 4  にしたところで"]'::jsonb, 4, 'とて', '私とて、好きでこんな仕事をしているわけではない。 → Ngay cả tôi cũng đâu phải thích thú gì mà làm công việc này.', '「私とて」 = ngay cả tôi cũng không ngoại lệ, vế sau là 「わけではない」. 「こととて」 là
lý do kèm xin lỗi.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (75, 8, 5, '', '[]'::jsonb, 3, 'ものを', '一言相談してくれれば力になったものを、なぜ一人で抱え込んだのか。 → Nếu cậu chỉ cần hỏi tôi một câu thì tôi đã giúp rồi, sao lại ôm một mình như vậy?', 'Tiếc nuối, trách móc với cấu trúc 「～ば～たものを」, nên chọn 「ものを」. 「ものの」 là
nghịch tiếp về sự thật; 「ものなら」 là giả định; 「もので」 là lý do.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (76, 8, 6, '', '[]'::jsonb, 2, '思', 'いきや 高級レストランだから高いだろうと思 いきや、意外にも手頃な値段だった。 → Cứ tưởng nhà hàng cao cấp thì chắc đắt, ai ngờ giá lại phải chăng bất ngờ.', 'Có 「意外にも」, kết quả ngược với dự đoán, nên chọn 「と思
いきや」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (77, 8, 7, '', '[]'::jsonb, 2, 'ようと', '周りにどう思われようと、自分の信じる道を進むつもりだ。 → Dù bị người xung quanh nghĩ thế nào đi nữa, tôi vẫn định đi theo con đường mình tin tưởng.', 'Có từ để hỏi 「どう」 và vế sau không thay đổi, nên chọn 「ようと」 (思われようと).') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (78, 8, 8, '', '[]'::jsonb, 3, 'ようがしまいが', '彼が賛成しようがしまいが、私はこの計画を実行するつもりだ。 → Dù anh ấy có tán thành hay không, tôi vẫn định thực hiện kế hoạch này.', 'Hai khả năng đối lập (tán thành hay không) không ảnh hưởng đến kết quả, nên chọn 「よう
がしまいが」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (79, 8, 9, '', '[]'::jsonb, 1, 'ないまでも', '満点とは言わないまでも、せめて80 点は取りたい。 → Không đến mức điểm tuyệt đối, nhưng ít nhất tôi cũng muốn được 80 điểm.', 'Có 「せめて」 và so sánh hai mức độ, nên chọn 「ないまでも」 (cấu trúc 「とは言わないま
でも」).') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (80, 8, 10, '', '[]'::jsonb, 4, 'にしたところで', '責任者の彼にしたところで、こんな事態になるとは予想していなかっただろう。 → Ngay cả anh ấy, người phụ trách, chắc cũng không lường trước được tình huống thế này.', 'Nêu một người cụ thể và nói họ cũng không ngoại lệ, nên chọn 「にしたところで」.
NHÓM 9   Bất chấp – Gác lại – Đối lập
無視・不問・対比
Nhóm này diễn tả việc hành động bất chấp khó khăn, nguy hiểm hay lo lắng của người khác; việc gác
một chuyện sang bên; và sự đối lập giữa hai sự vật. Điểm phân biệt quan trọng là người nói đang khen
(vượt khó) hay chê (phớt lờ, vô trách nhiệm).
Sơ đồ tư duy nhóm 9: Bất chấp – Gác lại – Đối lập
081   ～をものともせず(に)
Nghĩa:  Không hề nao núng trước …, bất chấp …
★ CỐT LÕI   Dũng cảm vượt qua khó khăn, trở ngại; người nói khen ngợi.
■ Cấu trúc
N ＋ をものともせず(に)
■ Giải thích
Không coi khó khăn, nguy hiểm A ra gì mà vẫn mạnh mẽ hành động. Thường miêu tả người khác
với sắc thái ngưỡng mộ.
■ Ví dụ
① 彼は足のけがをものともせず、最後まで走り抜いた。
→ Không hề nao núng trước vết thương ở chân, anh ấy đã chạy đến đích.
② 登山隊は激しい吹雪をものともせずに、頂上を目指した。
→ Đoàn leo núi bất chấp trận bão tuyết dữ dội, tiến về phía đỉnh núi.
③ 周囲の反対をものともせず、彼女は起業した。
→ Bất chấp sự phản đối của xung quanh, cô ấy đã khởi nghiệp.
■ Đối chiếu với ngữ pháp đã học
⇄  ～にもかかわらず    N3
''Mặc dù'' trung tính. 「をものともせず」 kèm sự khen ngợi tinh thần vượt khó.
⇄  ～をよそに    N1
Phớt lờ lo lắng của người khác, thường mang sắc thái chê.
■ Lưu ý khi sử dụng
•
Không dùng cho bản thân người nói.
•
Danh từ trước là khó khăn: 困難・けが・反対・悪天候.
082   ～をよそに
Nghĩa:  Phớt lờ …, mặc kệ …
★ CỐT LÕI   Không quan tâm đến lo lắng, kỳ vọng, phản đối của người xung quanh.
■ Cấu trúc
N ＋ をよそに
■ Giải thích
Hành động mà không để tâm đến cảm xúc, ý kiến của người khác. Thường mang sắc thái phê phán.
■ Ví dụ
① 親の心配をよそに、息子は危険な旅に出た。
→ Mặc kệ sự lo lắng của bố mẹ, cậu con trai đã lên đường trong một chuyến đi nguy hiểm.
② 住民の反対をよそに、工事は強行
された。
→ Phớt lờ sự phản đối của người dân, công trình đã bị cưỡng chế tiến hành.
③ 周囲の期待をよそに、彼は試合に負けてしまった。
→ Trái với kỳ vọng của xung quanh, anh ấy đã thua trận.
■ Đối chiếu với ngữ pháp đã học
⇄  ～を無視して    N3
''Phớt lờ'' trực tiếp. 「をよそに」 văn viết hơn.
⇄  ～をものともせず    N1
Vượt khó, khen; 「をよそに」 phớt lờ người khác, thường chê.
■ Lưu ý khi sử dụng
•
Danh từ trước: 心配・反対・期待・不安・批判.
083   ～をおして
Nghĩa:  Bất chấp (bệnh tật, phản đối), cố …
★ CỐT LÕI   Biết là có trở ngại (bệnh, phản đối) nhưng vẫn cố gắng làm.
■ Cấu trúc
N ＋ をおして
■ Giải thích
Bất chấp trở ngại của bản thân hoặc phản đối của người khác, vẫn cố làm. Danh từ thường là 病・
反対・無理.
■ Ví dụ
① 彼は病をおして会議に出席した。
→ Anh ấy cố gượng bệnh để dự cuộc họp.
② 家族の反対をおして、彼女は海外へ渡った。
→ Bất chấp gia đình phản đối, cô ấy đã ra nước ngoài.
③ 無理をおして仕事を続けたため、体を壊してしまった。
→ Vì cố làm việc quá sức nên đã hỏng cả sức khỏe.
■ Đối chiếu với ngữ pháp đã học
⇄  ～のに    N4
Nghịch tiếp trung tính.
⇄  ～をものともせず    N1
Nhấn mạnh tinh thần dũng cảm; 「をおして」 nhấn mạnh sự gắng gượng.
■ Lưu ý khi sử dụng
•
Kết hợp cố định: 病をおして・反対をおして・無理をおして.
084   ～を顧
かえり
みず
Nghĩa:  Không màng đến (nguy hiểm, bản thân) …
★ CỐT LÕI   Không nghĩ đến nguy hiểm cho bản thân hay ảnh hưởng đến người khác.
■ Cấu trúc
N ＋ を顧
みず
■ Giải thích
Bỏ qua, không cân nhắc A (nguy hiểm, an toàn, gia đình) mà hành động. Có thể khen (dũng cảm)
hoặc chê (thiếu suy nghĩ).
■ Ví dụ
① 彼は危険を顧
みず、川に飛び込んで子どもを助けた。
→ Không màng nguy hiểm, anh ấy nhảy xuống sông cứu đứa bé.
② 家庭を顧
みず仕事ばかりしていた。
→ Anh ta chỉ biết làm việc mà chẳng đoái hoài gì đến gia đình.
③ 自らの身の安全を顧
みず、救助活動を続けた。
→ Không màng an nguy của bản thân, họ tiếp tục công tác cứu hộ.
■ Đối chiếu với ngữ pháp đã học
⇄  ～を気にせず    N3
''Không bận tâm'' trung tính.
⇄  ～をものともせず    N1
Vượt qua khó khăn; 「を顧
みず」 nhấn mạnh việc không nghĩ đến hậu quả.
■ Lưu ý khi sử dụng
•
Danh từ trước: 危険・身の安全・家庭・周囲の迷惑.
085   ～もそこそこに
Nghĩa:  Làm … qua loa, vội vã rồi …
★ CỐT LÕI   Làm A một cách qua loa, không trọn vẹn vì vội làm B.
■ Cấu trúc
N ＋ もそこそこに
■ Giải thích
Vì vội làm B nên A chỉ làm sơ sài cho xong. A thường là việc lẽ ra nên làm đầy đủ (chào hỏi, ăn
uống).
■ Ví dụ
① 彼は挨拶もそこそこに、本題に入った。
→ Anh ấy chào hỏi qua loa rồi vào thẳng vấn đề chính.
② 朝食もそこそこに、家を飛び出した。
→ Ăn sáng vội vàng rồi lao ra khỏi nhà.
③ 子どもたちは宿題もそこそこに、遊びに出かけた。
→ Bọn trẻ làm bài tập qua loa rồi đi chơi.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ずに    N3
''Không làm A'' hoàn toàn. 「もそこそこに」 là có làm nhưng qua loa.
⇄  ～かけ    N3
''Đang làm dở''; 「もそこそこに」 nhấn mạnh sự vội vàng.
■ Lưu ý khi sử dụng
•
Danh từ trước: 挨拶・食事・朝食・準備・宿題.
086   ～はさておき
Nghĩa:  Tạm gác … sang một bên
★ CỐT LÕI   Tạm không bàn đến A để nói về vấn đề quan trọng hơn.
■ Cấu trúc
N ＋ はさておき
それはさておき
■ Giải thích
Đặt A sang một bên (không phải vì không quan trọng mà vì lúc này ưu tiên chuyện khác). 「それは
さておき」 dùng để chuyển chủ đề.
■ Ví dụ
① 冗談はさておき、本題に入りましょう。
→ Đùa thôi, giờ vào vấn đề chính nhé.
② 費用の問題はさておき、まず計画を立てよう。
→ Tạm gác chuyện chi phí, trước hết hãy lập kế hoạch.
③ 結果はさておき、最後まで頑張ったことを評価したい。
→ Kết quả để sau, tôi muốn ghi nhận việc đã cố gắng đến cùng.
■ Đối chiếu với ngữ pháp đã học
⇄  ～はともかく(として)    N2
Nghĩa gần như giống; 「さておき」 hơi trang trọng hơn.
⇄  ～はおいといて    N3
Văn nói.
■ Lưu ý khi sử dụng
•
「それはさておき」 = Nói chuyện khác thì …, quay lại chuyện chính.
087   ～ならまだしも
Nghĩa:  Nếu là … thì còn chấp nhận được, chứ …
★ CỐT LÕI   A thì còn chấp nhận được, còn B (mức độ tệ hơn) thì không thể.
■ Cấu trúc
N／普通形 ＋ ならまだしも
■ Giải thích
So sánh hai mức độ: A ở mức có thể chấp nhận, B ở mức không thể chấp nhận. Vế sau thường là
phê phán, bất mãn.
■ Ví dụ
① 一度ならまだしも、何度も同じミスをするのは困る。
→ Một lần thì còn được, chứ lặp lại cùng một lỗi nhiều lần thì phiền lắm.
② 少しの遅刻ならまだしも、2 時間も遅れるなんてありえない。
→ Muộn một chút thì còn được, chứ muộn tận 2 tiếng thì không thể chấp nhận.
③ 子どもならまだしも、大人がそんなことを言うなんて。
→ Trẻ con thì còn được, chứ người lớn mà nói thế thì thật là.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ならいざ知
らず    N1
Rất gần nghĩa; 「いざ知
らず」 trang trọng hơn và nhấn mạnh ''không bàn đến A''.
⇄  ～ならともかく    N2
Tương tự, văn nói hơn.
■ Lưu ý khi sử dụng
•
Vế sau là chê trách: 困る・ありえない・許せない.
088   ～にひきかえ
Nghĩa:  Trái ngược với …, so với … thì
★ CỐT LÕI   So sánh hai đối tượng có tính chất trái ngược, kèm đánh giá chủ quan.
■ Cấu trúc
N ＋ にひきかえ
普通形 ＋ のにひきかえ
■ Giải thích
Đặt A và B cạnh nhau để làm nổi bật sự khác biệt rõ rệt, thường một bên tốt và một bên xấu. Mang
sắc thái chủ quan của người nói.
■ Ví dụ
① 働き者の兄にひきかえ、弟は怠けてばかりいる。
→ Trái ngược với người anh chăm chỉ, cậu em chỉ toàn lười biếng.
② 去年の猛暑にひきかえ、今年の夏は涼しい。
→ Trái với năm ngoái nắng nóng gay gắt, mùa hè năm nay mát mẻ.
③ 姉が社交
的なのにひきかえ、妹は人見知りだ。
→ Trái với cô chị hòa đồng, cô em lại nhút nhát.
■ Đối chiếu với ngữ pháp đã học
⇄  ～に対して    N3
So sánh đối lập khách quan. 「にひきかえ」 kèm đánh giá chủ quan.
⇄  ～に反して    N3
''Trái với dự đoán, kỳ vọng''; 「にひきかえ」 so sánh hai đối tượng.
■ Lưu ý khi sử dụng
•
Thường so sánh hai người hoặc hai thời điểm.
089   ～とは裏腹
うらはら
に
Nghĩa:  Trái ngược với …
★ CỐT LÕI   Bề ngoài, lời nói, kỳ vọng thì A, nhưng thực tế lại hoàn toàn ngược lại.
■ Cấu trúc
N ＋ とは裏腹
に
N ＋ と裏腹
な ＋ N
■ Giải thích
Nhấn mạnh sự đối lập giữa vẻ ngoài và thực chất, hoặc giữa kỳ vọng và kết quả.
■ Ví dụ
① 言葉とは裏腹
に、彼女の顔は悲しそうだった。
→ Trái với lời nói, gương mặt cô ấy trông buồn bã.
② 期待とは裏腹
に、新商品は全く売れなかった。
→ Trái với kỳ vọng, sản phẩm mới hoàn toàn không bán được.
③ 見た目とは裏腹
に、彼はとても優しい人だ。
→ Trái với vẻ bề ngoài, anh ấy là người rất hiền.
■ Đối chiếu với ngữ pháp đã học
⇄  ～に反して    N3
Trái với dự đoán, kỳ vọng; 「とは裏腹
に」 nhấn mạnh sự đối lập giữa vẻ ngoài và bên trong.
⇄  ～にひきかえ    N1
So sánh hai đối tượng; 「とは裏腹
に」 so sánh hai mặt của cùng một đối tượng.
■ Lưu ý khi sử dụng
•
Danh từ trước: 言葉・表情・見た目・期待・予想.
090   ～を差
さ
し置
お
いて
Nghĩa:  Bỏ qua, vượt mặt (người/việc lẽ ra phải ưu tiên)
★ CỐT LÕI   Bỏ qua người hoặc việc lẽ ra phải được ưu tiên; thường mang sắc thái phê phán.
■ Cấu trúc
N ＋ を差
し置
いて
■ Giải thích
Lẽ ra A phải được ưu tiên (người trên, việc quan trọng), nhưng lại bỏ qua A để làm B. Thường dùng
để chỉ trích sự vô lễ.
■ Ví dụ
① 先輩を差
し置
いて、新人
の私が発言
するわけにはいかない。
→ Tôi là người mới, không thể vượt mặt các đàn anh mà phát biểu.
② 課長を差
し置
いて、部長に直接報告するのは失礼だ。
→ Bỏ qua trưởng phòng mà báo cáo thẳng lên trưởng ban là thất lễ.
③ 何を差
し置
いても、まず家族の安全を確認すべきだ。
→ Gác lại mọi thứ, trước hết phải xác nhận an toàn của gia đình.
■ Đối chiếu với ngữ pháp đã học
⇄  ～を飛ばして    N3
''Bỏ qua, nhảy cóc'' trung tính.
⇄  ～はさておき    N1
Gác vấn đề sang bên (không phải người); 「を差
し置
いて」 thường nói về người lẽ ra được ưu tiên.
■ Lưu ý khi sử dụng
•
「何を差
し置
いても」 = gác lại mọi thứ khác (ưu tiên hàng đầu).') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (81, 9, 1, 'をよそに', '[]'::jsonb, 2, 'をものともせず', 'その選手は骨折をものともせず、決勝 戦に出場して見事に優勝した。 → Vận động viên đó không hề nao núng trước chấn thương gãy xương, đã thi đấu trận chung kết và giành chức vô địch ngoạn mục.', 'Vượt qua khó khăn, sắc thái khen ngợi, nên chọn 「をものともせず」. 「をよそに」 là phớt
lờ người khác, thường dùng để chê.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (82, 9, 2, 'をものともせず', '[]'::jsonb, 4, 'をよそに', '家族の心配をよそに、彼は一人で冬山に登った。 → Mặc kệ sự lo lắng của gia đình, anh ấy một mình leo núi mùa đông.', 'Phớt lờ sự lo lắng của người khác, nên chọn 「をよそに」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (83, 9, 3, 'を差 し置 いて', '[]'::jsonb, 1, 'をおして', '社長は病をおして、新製品の発表会に出席した。 → Giám đốc gượng bệnh để tham dự buổi ra mắt sản phẩm mới.', 'Kết hợp cố định 「病をおして」 = cố gượng dù bệnh. 「を顧
みず」 thường đi với 危険・身
の安全, không đi với 病.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (84, 9, 4, 'にひきかえ 家族の心配（  ）、彼は一人で冬山に登った。', '["をおいて", "はさておき", "ならまだしも", "をよそに 社長は病（  ）、新製品の発表会に出席した。 1  をおして 2  をもって 3  を顧 みず 4  を機 に 消防士は自らの危険（  ）、炎の中に飛び込んでいった。 1  をおいて 2  にひきかえ 3  を顧 みず 4  もそこそこに 彼は挨拶（  ）、すぐに仕事の話を始めた。 1  はさておき 2  をよそに 3  もそこそこに 4  ならまだしも 冗談（  ）、来月の旅行の計画を立てましょう。 1  はさておき 2  もそこそこに 3  を差 し置 いて 4  をものともせず 学生（  ）、社会人がこんな基本的なマナーも知らないとは驚いた。 1  にひきかえ 2  とは裏腹 に 3  をよそに 4  ならまだしも まじめな姉（  ）、妹は遊んでばかりいる。 1  とは裏腹 に 2  にひきかえ 3  ならまだしも 4  をよそに 「大丈夫だよ」という言葉（  ）、彼の手は震えていた。 1  とは裏腹 に 2  にひきかえ 3  を差 し置 いて 4  をおして 10 経験豊富な先輩たち（  ）、入社2 年目の彼がリーダーに選ばれた。 1  をおして 2  をものともせず 3  はさておき 4  を差 し置 いて"]'::jsonb, 3, 'を顧', 'みず 消防士は自らの危険を顧 みず、炎の中に飛び込んでいった。 → Người lính cứu hỏa không màng nguy hiểm cho bản thân, lao vào biển lửa.', 'Đi với 「危険」, nghĩa không màng đến nguy hiểm, nên chọn 「を顧
みず」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (85, 9, 5, '', '[]'::jsonb, 3, 'もそこそこに', '彼は挨拶もそこそこに、すぐに仕事の話を始めた。 → Anh ấy chào hỏi qua loa rồi bắt đầu nói chuyện công việc ngay.', 'Làm A qua loa vì vội làm B, nên chọn 「もそこそこに」. 「はさておき」 là gác hẳn sang bên.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (86, 9, 6, '', '[]'::jsonb, 1, 'はさておき', '冗談はさておき、来月の旅行の計画を立てましょう。 → Thôi đùa đủ rồi, hãy lập kế hoạch cho chuyến du lịch tháng sau nào.', 'Gác chuyện đùa sang bên để vào việc chính, nên chọn 「はさておき」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (87, 9, 7, '', '[]'::jsonb, 4, 'ならまだしも', '学生ならまだしも、社会人がこんな基本的なマナーも知らないとは驚いた。 → Sinh viên thì còn được, chứ người đi làm mà không biết phép lịch sự cơ bản thế này thì thật ngạc nhiên.', '''A thì còn chấp nhận được, chứ B thì không'', nên chọn 「ならまだしも」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (88, 9, 8, '', '[]'::jsonb, 2, 'にひきかえ', 'まじめな姉にひきかえ、妹は遊んでばかりいる。 → Trái ngược với cô chị nghiêm túc, cô em chỉ toàn ham chơi.', 'So sánh hai người đối lập, nên chọn 「にひきかえ」. 「とは裏腹
に」 so sánh vẻ ngoài và
thực chất của cùng một đối tượng.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (89, 9, 9, '', '[]'::jsonb, 1, 'とは裏腹', 'に 「大丈夫だよ」という言葉とは裏腹 に、彼の手は震えていた。 → Trái với câu nói ''Không sao đâu'', tay anh ấy run lên.', 'Đối lập giữa lời nói và thực tế của cùng một người, nên chọn 「とは裏腹
に」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (90, 9, 10, '', '[]'::jsonb, 4, 'を差', 'し置 いて 経験豊富な先輩たちを差 し置 いて、入社2 年目の彼がリーダーに選ばれた。 → Vượt mặt các đàn anh giàu kinh nghiệm, cậu ấy mới vào công ty năm thứ hai đã được chọn làm trưởng nhóm.', 'Bỏ qua những người lẽ ra phải được ưu tiên, nên chọn 「を差
し置
いて」.
NHÓM 10   Dáng vẻ – Trạng thái – Khuynh hướng
様子・状態・傾向
Nhóm này miêu tả dáng vẻ (như sắp …), trạng thái bao phủ (toàn là, lấm lem), cảm giác ''có vẻ như'' và
khuynh hướng xấu. Rất hay gặp trong bài đọc văn học. Cần phân biệt các hậu tố 「ずくめ・まみれ・だ
らけ」 và 「めく・じみる・っぽい」.
Sơ đồ tư duy nhóm 10: Dáng vẻ – Trạng thái – Khuynh hướng
091   ～んばかりに
Nghĩa:  Như thể sắp …, gần như …
★ CỐT LÕI   Trạng thái ở mức gần như sắp xảy ra hành động đó (thực tế chưa xảy ra).
■ Cấu trúc
V ない形 ＋ んばかりに／んばかりの ＋ N／んばかりだ
する → せんばかりに
■ Giải thích
Miêu tả một trạng thái mạnh đến mức trông như sắp làm A. Ví dụ 「泣かんばかりに」 là gần như
sắp khóc. Văn viết.
■ Ví dụ
① 彼女は泣かんばかりに頼んできた。
→ Cô ấy cầu xin như thể sắp khóc đến nơi.
② 会場は割れんばかりの拍手に包まれた。
→ Hội trường ngập trong tràng pháo tay như muốn vỡ tung.
③ 彼は今にも飛びかからんばかりの勢いで怒鳴った。
→ Anh ta quát lên với khí thế như sắp lao vào.
■ Đối chiếu với ngữ pháp đã học
⇄  ～そうだ    N4
''Trông có vẻ sắp …'' trung tính. 「んばかり」 nhấn mạnh mức độ cực đoan.
⇄  ～とばかりに    N1
''Như muốn nói rằng …'' (đi với lời nói); 「んばかりに」 đi với động từ hành động.
■ Lưu ý khi sử dụng
•
Kết hợp hay gặp: 泣かんばかり・割れんばかり・あふれんばかり.
•
Không dùng cho bản thân người nói.
092   ～とばかりに
Nghĩa:  Như muốn nói rằng …
★ CỐT LÕI   Không nói ra nhưng thái độ, cử chỉ thể hiện rõ ý đó.
■ Cấu trúc
Câu (普通形・命令形) ＋ とばかりに
■ Giải thích
Người đó không nói thành lời, nhưng thái độ cho thấy như đang nói ''A''. Vế trước thường là câu trích
dẫn: 「早く帰れ」とばかりに.
■ Ví dụ
① 店員は「早く帰れ」とばかりに、片付けを始めた。
→ Nhân viên bắt đầu dọn dẹp như muốn nói ''về nhanh đi''.
② 彼はチャンスとばかりに、自分の意見を主張した。
→ Anh ta coi đó là cơ hội, liền khẳng định ý kiến của mình.
③ 犬は待ってましたとばかりに、尻尾を振って飛び出した。
→ Con chó như thể ''chờ mãi rồi'', vẫy đuôi lao ra.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ように    N3
''Như thể'' trung tính.
⇄  ～んばかりに    N1
Đi với động từ V ない (泣かん); 「とばかりに」 đi với lời nói, câu trích dẫn.
■ Lưu ý khi sử dụng
•
Miêu tả người khác, không dùng cho bản thân.
•
Hay gặp: ここぞとばかりに・チャンスとばかりに.
093   ～ともなく／～ともなしに
Nghĩa:  Không có chủ ý …, vô tình …
★ CỐT LÕI   Làm A một cách vô thức, không có mục đích rõ ràng.
■ Cấu trúc
V 辞書形 ＋ ともなく／ともなしに
疑問詞(＋助詞) ＋ ともなく
■ Giải thích
Nghĩa (1): làm một hành động mà không có ý định rõ ràng (見るともなく見る). Nghĩa (2): với từ để
hỏi, ''không rõ là … nào'' (どこからともなく = không biết từ đâu).
■ Ví dụ
① テレビを見るともなく見ていたら、友人が映っていて驚いた。
→ Đang xem tivi một cách vô thức thì giật mình thấy bạn mình xuất hiện.
② 聞くともなしに、隣の人の話が耳に入ってきた。
→ Không cố ý nghe nhưng câu chuyện của người bên cạnh lọt vào tai.
③ どこからともなく、いい匂いが漂
ってきた。
→ Không biết từ đâu, một mùi thơm thoang thoảng bay đến.
■ Đối chiếu với ngữ pháp đã học
⇄  なんとなく    N3
''Không hiểu sao'' trung tính. 「ともなく」 thường lặp động từ (見るともなく見る).
⇄  ～ず(に)    N3
''Mà không''; 「ともなく」 là ''có làm nhưng không có chủ ý''.
■ Lưu ý khi sử dụng
•
Cấu trúc lặp: V＋ともなく＋V (見るともなく見る・聞くともなく聞く).
•
Với từ để hỏi: 誰からともなく・どこからともなく・いつからともなく.
094   ～ながらに(して)
Nghĩa:  Trong khi vẫn …, ngay từ khi …
★ CỐT LÕI   Giữ nguyên trạng thái A mà vẫn có B; mang tính cố định, thành ngữ.
■ Cấu trúc
N／V ます ＋ ながらに(して)／ながらの ＋ N
■ Giải thích
Trạng thái A được duy trì mà vẫn xảy ra B. Kết hợp có giới hạn: 生まれながら・涙ながら・いなが
らにして・昔ながら.
■ Ví dụ
① インターネットを使えば、家にいながらにして世界中の情報が手に入る。
→ Dùng Internet thì ngồi ở nhà mà vẫn có được thông tin khắp thế giới.
② 彼女は涙ながらに事故の様子を語った。
→ Cô ấy vừa khóc vừa kể lại vụ tai nạn.
③ この町には昔ながらの家並みが残っている。
→ Thị trấn này vẫn còn những dãy nhà giữ nguyên dáng vẻ xưa.
④ 彼は生まれながらの音楽家だ。
→ Anh ấy là nhạc sĩ bẩm sinh.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ながら    N4
Hai hành động đồng thời. 「ながらに(して)」 là trạng thái duy trì, mang tính thành ngữ.
⇄  ～まま    N4
''Giữ nguyên'' trung tính; 「ながらに」 có giới hạn kết hợp.
■ Lưu ý khi sử dụng
•
Kết hợp cố định: 生まれながら(にして)・涙ながら・いながらにして・昔ながらの.
095   ～ずくめ
Nghĩa:  Toàn là …
★ CỐT LÕI   Bao quanh bởi toàn một thứ; thường dùng cho chuyện vui hoặc màu sắc.
■ Cấu trúc
N ＋ ずくめ
■ Giải thích
Mọi thứ đều là A từ đầu đến cuối. Thường dùng với 「いいこと・ごちそう・黒」, có thể tích cực
hoặc trung tính.
■ Ví dụ
① 今年は結婚に昇進
に、いいことずくめの一年だった。
→ Năm nay kết hôn rồi thăng chức, toàn chuyện tốt đẹp.
② 彼女は黒ずくめの服装で現れた。
→ Cô ấy xuất hiện với trang phục đen từ đầu đến chân.
③ 規則ずくめの生活に疲れてしまった。
→ Tôi mệt mỏi với cuộc sống toàn là quy tắc.
■ Đối chiếu với ngữ pháp đã học
⇄  ～だらけ    N3
''Đầy …'' thường tiêu cực (間違いだらけ). 「ずくめ」 hay dùng cho tích cực hoặc màu sắc.
⇄  ～まみれ    N1
Bám dính đầy bề mặt (泥まみれ); 「ずくめ」 là ''toàn là'' về toàn thể.
■ Lưu ý khi sử dụng
•
Kết hợp hay gặp: いいことずくめ・黒ずくめ・ごちそうずくめ・規則ずくめ.
096   ～まみれ
Nghĩa:  Lấm lem, dính đầy …
★ CỐT LÕI   Chất lỏng hoặc vật nhỏ bám dính đầy bề mặt, gây cảm giác khó chịu.
■ Cấu trúc
N ＋ まみれ
■ Giải thích
Bề mặt bị bao phủ bởi thứ dơ bẩn như bùn, mồ hôi, máu, bụi. Cũng dùng ẩn dụ: 借金まみれ (ngập
trong nợ).
■ Ví dụ
① 子どもたちは泥まみれになって遊んでいた。
→ Bọn trẻ chơi đùa lấm lem bùn đất.
② 彼は汗まみれで働いている。
→ Anh ấy làm việc mồ hôi nhễ nhại.
③ 借金まみれの生活から抜
け出
したい。
→ Tôi muốn thoát khỏi cuộc sống ngập trong nợ nần.
■ Đối chiếu với ngữ pháp đã học
⇄  ～だらけ    N3
''Đầy …'' dùng rộng hơn (傷だらけ・ゴミだらけ). 「まみれ」 chỉ dùng cho thứ bám dính trên bề mặt.
⇄  ～ずくめ    N1
Toàn là, thường tích cực; 「まみれ」 tiêu cực.
■ Lưu ý khi sử dụng
•
Danh từ: 泥・汗・血・ほこり・油・借金.
•
Không dùng cho vết thương, lỗi sai (× 間違いまみれ).
097   ～めく
Nghĩa:  Có vẻ như …, mang dáng dấp …
★ CỐT LÕI   Có dấu hiệu, yếu tố của A (dù chưa hoàn toàn là A).
■ Cấu trúc
N ＋ めく／めいた ＋ N
■ Giải thích
Bắt đầu mang dáng vẻ, dấu hiệu của A. Hay gặp: 春めく (chớm xuân), 皮肉めいた (mang giọng mỉa
mai), 謎めいた (bí ẩn).
■ Ví dụ
① 日差しが暖かくなり、だんだん春めいてきた。
→ Nắng ấm dần, trời bắt đầu chớm xuân.
② 彼は皮肉めいた言い方をした。
→ Anh ta nói bằng giọng phảng phất mỉa mai.
③ 謎めいた微笑みを浮かべていた。
→ Cô ấy nở một nụ cười đầy bí ẩn.
■ Đối chiếu với ngữ pháp đã học
⇄  ～らしい    N4
''Đúng chất'' (春らしい); 「めく」 là ''bắt đầu có dấu hiệu''.
⇄  ～っぽい    N3
Văn nói, ''có vẻ'' (子どもっぽい); 「めく」 văn viết, kết hợp hạn chế.
⇄  ～じみる    N1
Thường tiêu cực (子どもじみた); 「めく」 trung tính.
■ Lưu ý khi sử dụng
•
Kết hợp cố định: 春めく・秋めく・皮肉めいた・謎めいた・冗談めいた.
098   ～じみる
Nghĩa:  Có vẻ như …, nhuốm …
★ CỐT LÕI   Mang dáng vẻ hoặc tính chất của A, thường là tính chất không tốt.
■ Cấu trúc
N ＋ じみる／じみた ＋ N
■ Giải thích
Dùng để chê: hành vi trẻ con (子どもじみた), bẩn thỉu (汗じみた), lỗi thời (年寄りじみた).
■ Ví dụ
① そんな子どもじみたことはやめなさい。
→ Đừng có làm những trò trẻ con như thế.
② 汗じみたシャツを洗濯した。
→ Tôi giặt chiếc áo sơ mi thấm đẫm mồ hôi.
③ 彼の考え方は年寄りじみている。
→ Lối suy nghĩ của anh ta già cỗi như ông già.
■ Đối chiếu với ngữ pháp đã học
⇄  ～っぽい    N3
Văn nói, trung tính hoặc tiêu cực.
⇄  ～めく    N1
Trung tính (春めく); 「じみる」 thường mang sắc thái tiêu cực.
■ Lưu ý khi sử dụng
•
Kết hợp hay gặp: 子どもじみた・年寄りじみた・所帯じみた・汗じみた・狂気じみた.
099   ～きらいがある
Nghĩa:  Có khuynh hướng …, hay …
★ CỐT LÕI   Có xu hướng tự nhiên dễ làm điều không tốt.
■ Cấu trúc
V 辞書形／V ない形 ＋ きらいがある
N の ＋ きらいがある
■ Giải thích
Chỉ khuynh hướng không tốt của người hoặc nhóm người. Văn viết, dùng để nhận xét, phê bình một
cách tế nhị.
■ Ví dụ
① 彼は物事を悲観
的に考えるきらいがある。
→ Anh ấy có khuynh hướng suy nghĩ bi quan về mọi chuyện.
② 最近の若者は、すぐに結果を求めるきらいがある。
→ Giới trẻ gần đây có khuynh hướng đòi hỏi kết quả ngay.
③ 彼女は自分の意見を押しつけるきらいがある。
→ Cô ấy hay áp đặt ý kiến của mình.
■ Đối chiếu với ngữ pháp đã học
⇄  ～傾向がある    N2
''Có xu hướng'' khách quan, trung tính. 「きらいがある」 luôn mang sắc thái tiêu cực.
⇄  ～がちだ    N3
''Hay, thường'' (病気がち); 「きらいがある」 văn viết hơn, chỉ tính cách.
■ Lưu ý khi sử dụng
•
Chỉ dùng cho khuynh hướng xấu.
•
Ít dùng cho bản thân người nói.
100   ～始末
しまつ
だ
Nghĩa:  Rốt cuộc đến mức …, kết cục là …
★ CỐT LÕI   Kết quả tồi tệ sau một quá trình xấu dần; người nói bất mãn.
■ Cấu trúc
V 辞書形 ＋ 始末
だ
この始末
だ
■ Giải thích
Sau một chuỗi tình trạng xấu, cuối cùng dẫn đến một kết cục thậm chí còn tệ hơn. 「この始末
だ」
nghĩa là ''ra nông nỗi này''.
■ Ví dụ
① 彼は毎日遅刻し、ついには無断
で欠勤する始末
だ。
→ Anh ta đi muộn hằng ngày, rốt cuộc còn nghỉ làm không phép.
② 弟は親の言うことを聞かず、とうとう家出
する始末
だ。
→ Thằng em không nghe lời bố mẹ, cuối cùng còn bỏ nhà đi.
③ あれだけ注意したのに、この始末
だ。
→ Đã nhắc nhở bao nhiêu lần rồi mà ra nông nỗi này.
■ Đối chiếu với ngữ pháp đã học
⇄  ～結果になった    N3
Kết quả trung tính. 「始末
だ」 luôn tiêu cực, kèm bất mãn.
⇄  ～羽目
になる    N1
Rơi vào tình cảnh khó xử (bản thân phải làm điều không muốn); 「始末
だ」 thường chê người khác.
■ Lưu ý khi sử dụng
•
Hay đi kèm 「ついには・とうとう・挙句
の果
てに」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (91, 10, 1, 'とばかりの', '[]'::jsonb, 3, 'んばかりの', 'コンサートが終わると、会場は割れんばかりの拍手に包まれた。 → Buổi hòa nhạc vừa kết thúc, hội trường ngập trong tràng pháo tay như muốn vỡ tung.', 'Gốc 「割れ」 là dạng ない của 割れる, ghép thành 「割れんばかりの」 (kết hợp cố định).
「とばかりの」 đi với câu trích dẫn.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (92, 10, 2, 'ともなしの', '[]'::jsonb, 2, 'とばかりに', '彼は「待ってました」とばかりに、勢いよく立ち上がった。 → Anh ta như thể ''chờ mãi rồi'', đứng phắt dậy đầy hăng hái.', 'Đi sau câu trích dẫn 「待ってました」, nên chọn 「とばかりに」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (93, 10, 3, 'んばかりの', '[]'::jsonb, 2, 'ともなしに', '電車の中で、聞くともなしに隣の人の会話を聞いていた。 → Trên tàu điện, tôi vô tình nghe câu chuyện của người bên cạnh.', 'Cấu trúc lặp 「聞くともなしに聞く」 = nghe một cách vô thức.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (94, 10, 4, 'ながらの 彼は「待ってました」（  ）、勢いよく立ち上がった。', '["んばかりに", "とばかりに", "ともなく", "ながらに 電車の中で、聞く（  ）隣の人の会話を聞いていた。 1  んばかりに 2  ともなしに 3  ながらに 4  とばかりに オンライン授業なら、自宅に（  ）有名大学の講義が受けられる。 1  いるともなく 2  いんばかりに 3  いながらにして 4  いるとばかりに 息子は大学に合格し、恋人もでき、今年はいいこと（  ）だ。 1  ずくめ 2  まみれ 3  だらけ 4  めいた 畑仕事を終えた父は、全身泥（  ）だった。 1  ずくめ 2  めく 3  じみ 4  まみれ 三月に入り、日差しもだんだん春（  ）きた。 1  じみて 2  めいて 3  まみれて 4  ずくめて いい大人が、そんな子ども（  ）ことを言うものではない。 1  めいた 2  ずくめの 3  まみれの 4  じみた 彼は他人の意見を聞かず、何でも一人で決めてしまう（  ）。 1  きらいがある 2  始末 だ 3  ずくめだ 4  までもない 10 兄は仕事を次々に辞め、ついには親に借金を頼む（  ）。 1  きらいがある 2  までだ 3  始末 だ 4  に越したことはない"]'::jsonb, 3, 'いながらにして', 'オンライン授業なら、自宅にいながらにして有名大学の講義が受けられる。 → Nếu học trực tuyến thì ngồi ở nhà vẫn có thể nghe giảng của các trường đại học danh tiếng.', 'Giữ nguyên trạng thái ở nhà mà vẫn làm được việc khác, kết hợp cố định 「いながらにし
て」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (95, 10, 5, '', '[]'::jsonb, 1, 'ずくめ', '息子は大学に合格し、恋人もでき、今年はいいことずくめだ。 → Con trai tôi đỗ đại học, lại có người yêu, năm nay toàn chuyện tốt đẹp.', '「いいことずくめ」 là kết hợp cố định, mang sắc thái tích cực. 「だらけ」 và 「まみれ」
thường tiêu cực.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (96, 10, 6, '', '[]'::jsonb, 4, 'まみれ', '畑仕事を終えた父は、全身泥まみれだった。 → Bố tôi làm đồng xong, toàn thân lấm lem bùn đất.', 'Bùn bám dính trên bề mặt, nên chọn 「泥まみれ」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (97, 10, 7, '', '[]'::jsonb, 2, 'めいて', '三月に入り、日差しもだんだん春めいてきた。 → Sang tháng Ba, ánh nắng cũng dần mang hơi xuân.', 'Kết hợp cố định 「春めく」 = chớm xuân, mang dấu hiệu của mùa xuân.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (98, 10, 8, '', '[]'::jsonb, 4, 'じみた', 'いい大人が、そんな子どもじみたことを言うものではない。 → Người lớn đàng hoàng mà lại nói những lời trẻ con như thế thì không nên.', '「子どもじみた」 mang sắc thái chê, nên chọn 「じみた」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (99, 10, 9, '', '[]'::jsonb, 1, 'きらいがある', '彼は他人の意見を聞かず、何でも一人で決めてしまうきらいがある。 → Anh ấy có khuynh hướng không nghe ý kiến người khác mà tự mình quyết định mọi thứ.', 'Nói về khuynh hướng xấu, nên chọn 「きらいがある」. 「始末
だ」 cần một chuỗi diễn biến
dẫn đến kết cục tệ.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (100, 10, 10, '', '[]'::jsonb, 3, '始末', 'だ 兄は仕事を次々に辞め、ついには親に借金を頼む始末 だ。 → Anh trai tôi bỏ việc hết chỗ này đến chỗ khác, rốt cuộc còn hỏi vay tiền bố mẹ.', 'Có 「ついには」 và là kết cục tồi tệ sau một quá trình, nên chọn 「始末
だ」.
NHÓM 11   Cảm xúc mạnh – Mức độ cực điểm – Tất yếu
感情・極限・不可避
Nhóm này diễn tả cảm xúc hoặc mức độ ở đỉnh điểm (''vô cùng'', ''hết sức''), cảm xúc không kìm nén được,
và những việc tất yếu, không thể tránh. Phần lớn là văn viết hoặc cách nói trang trọng, hay xuất hiện
trong diễn văn, thư từ, tin tức.
Sơ đồ tư duy nhóm 11: Cảm xúc mạnh – Mức độ cực điểm – Tất yếu
101   ～極
きわ
まる／～極
きわ
まりない
Nghĩa:  Vô cùng …, hết sức …
★ CỐT LÕI   Mức độ lên đến cực điểm; hai dạng nghĩa như nhau, thường dùng để phê phán.
■ Cấu trúc
A な(語幹) ＋ 極
まる
A な(語幹) ＋ 極
まりない
■ Giải thích
Diễn tả mức độ cao nhất của một tính chất, thường là tiêu cực (失礼・危険・不愉快). Dù có 「な
い」, 「極
まりない」 vẫn mang nghĩa khẳng định ''vô cùng''.
■ Ví dụ
① 彼の態度は失礼極
まりない。
→ Thái độ của anh ta vô cùng thất lễ.
② 雨の日に自転車でスマホを見ながら走るのは、危険極
まる行為
だ。
→ Vừa đạp xe dưới mưa vừa xem điện thoại là hành vi cực kỳ nguy hiểm.
③ この映画は退屈極
まりなかった。
→ Bộ phim này cực kỳ nhàm chán.
■ Đối chiếu với ngữ pháp đã học
⇄  とても／非常に    N4
Trung tính. 「極
まりない」 văn viết, cảm xúc mạnh.
⇄  ～の極
み    N1
Đi với danh từ, thường tích cực hoặc trang trọng (光栄
の極
み).
■ Lưu ý khi sử dụng
•
Đi với tính từ đuôi な dạng gốc: 失礼・危険・不愉快・退屈・無礼
.
•
Lưu ý: 「極
まりない」 không phải phủ định.
102   ～の至
いた
り
Nghĩa:  Vô cùng …, hết sức …
★ CỐT LÕI   Cảm xúc ở mức cao nhất; dùng trong lời chào, phát biểu trang trọng.
■ Cấu trúc
N ＋ の至
り(だ)
■ Giải thích
Diễn tả cảm xúc ở mức cao nhất, hay dùng trong phát biểu, lời cảm ơn trang trọng. 「若気
の至
り」
là thành ngữ: ''do bồng bột tuổi trẻ''.
■ Ví dụ
① このような賞をいただき、光栄
の至
りです。
→ Được nhận giải thưởng như thế này, tôi vô cùng vinh dự.
② 皆様にご迷惑をおかけし、恐縮
の至
りです。
→ Đã gây phiền phức cho quý vị, tôi hết sức áy náy.
③ あれは若気
の至
りだった。
→ Đó là do bồng bột thời trẻ.
■ Đối chiếu với ngữ pháp đã học
⇄  とても    N5
Trung tính.
⇄  ～の極
み    N1
Gần nghĩa; 「の至
り」 thường đi với cảm xúc khiêm nhường (光栄
・恐縮
・感激).
■ Lưu ý khi sử dụng
•
Kết hợp cố định: 光栄
の至
り・恐縮
の至
り・感激の至
り・若気
の至
り.
103   ～の極
きわ
み
Nghĩa:  Đỉnh điểm của …, cực kỳ …
★ CỐT LÕI   Trạng thái ở mức tột cùng, có thể tích cực hoặc tiêu cực.
■ Cấu trúc
N ＋ の極
み(だ)
■ Giải thích
Diễn tả trạng thái đạt đến cực điểm. Có thể dùng với nghĩa tích cực (贅沢の極
み) hoặc tiêu cực (疲労
の極
み・無責任の極
み).
■ Ví dụ
① 一流ホテルのスイートに泊まるなんて、贅沢の極
みだ。
→ Ở phòng suite của khách sạn hạng nhất, đúng là xa xỉ tột bậc.
② 徹夜続きで、疲労
の極
みに達していた。
→ Thức trắng liên tục, tôi đã mệt mỏi đến cực độ.
③ 事故の責任を部下
に押しつけるとは、無責任の極
みだ。
→ Đổ trách nhiệm tai nạn cho cấp dưới, đúng là vô trách nhiệm hết mức.
■ Đối chiếu với ngữ pháp đã học
⇄  ～極
まりない    N1
Đi với tính từ đuôi な; 「の極
み」 đi với danh từ.
⇄  ～の至
り    N1
Thường dùng trong lời khiêm nhường; 「の極
み」 dùng rộng hơn.
■ Lưu ý khi sử dụng
•
Kết hợp hay gặp: 贅沢の極
み・疲労
の極
み・感動の極
み・無責任の極
み.
104   ～てやまない
Nghĩa:  Luôn luôn …, không ngừng (mong, yêu …)
★ CỐT LÕI   Cảm xúc mạnh mẽ kéo dài mãi; văn viết, dùng trong diễn văn, thư từ.
■ Cấu trúc
V て ＋ やまない
■ Giải thích
Một cảm xúc (mong muốn, yêu thương, kính trọng) tồn tại mạnh mẽ và liên tục. Thường đi với động
từ chỉ cảm xúc.
■ Ví dụ
① 皆様のご健康を願ってやみません。
→ Tôi luôn cầu chúc sức khỏe của quý vị.
② 彼は生涯、故郷を愛してやまなかった。
→ Suốt cuộc đời, ông ấy luôn yêu quê hương tha thiết.
③ 私が尊敬してやまない恩師の言葉です。
→ Đây là lời của người thầy mà tôi luôn kính trọng.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ている    N5
Trạng thái trung tính.
⇄  ～てならない    N2
Cảm xúc tự phát không kiềm chế được (心配でならない); 「てやまない」 trang trọng, cảm xúc tích
cực lâu dài.
■ Lưu ý khi sử dụng
•
Động từ: 願う・祈る・愛する・期待する・尊敬する.
•
Thường dùng ở dạng lịch sự 「～てやみません」.
105   ～を禁
きん
じ得
え
ない
Nghĩa:  Không thể kìm nén …
★ CỐT LÕI   Cảm xúc tự nhiên trào dâng, không kìm được (văn viết).
■ Cấu trúc
N ＋ を禁
じ得
ない
■ Giải thích
Khi chứng kiến một sự việc, cảm xúc tự nhiên nảy sinh và không thể kiềm chế. Danh từ là cảm xúc:
涙・怒り・同情
・驚き.
■ Ví dụ
① 被災者の話を聞いて、涙を禁
じ得
なかった。
→ Nghe câu chuyện của người bị thiên tai, tôi không cầm được nước mắt.
② 不公平な判決
に、怒りを禁
じ得
ない。
→ Trước bản án bất công, tôi không kìm được cơn giận.
③ 彼の境遇
には同情
を禁
じ得
ない。
→ Tôi không khỏi thương cảm trước hoàn cảnh của anh ấy.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ずにはいられない    N2
Đi với động từ, văn nói hơn (泣かずにはいられない). 「を禁
じ得
ない」 đi với danh từ, văn viết.
⇄  ～てならない    N2
Cảm xúc tự phát; 「を禁
じ得
ない」 trang trọng hơn.
■ Lưu ý khi sử dụng
•
Danh từ: 涙・怒り・同情
・驚き・失望・憤り.
106   ～といったらない
Nghĩa:  … không gì bằng, hết chỗ nói
★ CỐT LÕI   Mức độ đặc biệt cao, không thể diễn tả bằng lời.
■ Cấu trúc
N／A い ＋ といったらない
～といったらありはしない／ったらない (văn nói)
■ Giải thích
Nhấn mạnh rằng mức độ cao đến mức không lời nào tả xiết. Dùng cho cả tích cực và tiêu cực.
■ Ví dụ
① 初めて富士山の頂上から見た朝日の美しさといったらなかった。
→ Vẻ đẹp của bình minh lần đầu tiên ngắm từ đỉnh Phú Sĩ thì không gì sánh bằng.
② 満員電車で毎日通勤するつらさといったらない。
→ Nỗi khổ đi làm bằng tàu chật ních mỗi ngày thì khỏi phải nói.
③ あの時の恥ずかしさといったらありはしない。
→ Lúc ấy xấu hổ hết chỗ nói.
■ Đối chiếu với ngữ pháp đã học
⇄  とても    N5
Trung tính.
⇄  ～限りだ    N2
Cảm xúc của chính người nói (嬉しい限りだ); 「といったらない」 dùng rộng hơn, cả cho đánh giá.
■ Lưu ý khi sử dụng
•
Danh từ thường là danh từ hóa của tính từ: 美しさ・つらさ・悔しさ.
107   ～てはばからない
Nghĩa:  Không ngần ngại …, thẳng thừng …
★ CỐT LÕI   Nói hoặc làm điều táo bạo một cách công khai, không e dè.
■ Cấu trúc
V て ＋ はばからない
■ Giải thích
Người đó thẳng thắn tuyên bố hoặc làm điều mà người khác có thể e ngại. Thường đi với động từ
nói: 公言
する・断言
する・言う.
■ Ví dụ
① 彼は自分が天才
だと公言
してはばからない。
→ Anh ta không ngần ngại tuyên bố công khai rằng mình là thiên tài.
② その政治家は、増税は必要だと言ってはばからなかった。
→ Chính trị gia đó không e dè khẳng định việc tăng thuế là cần thiết.
③ 彼女は社長の方針を批判してはばからない。
→ Cô ấy thẳng thừng phê phán đường lối của giám đốc.
■ Đối chiếu với ngữ pháp đã học
⇄  遠慮なく    N3
''Không khách sáo'' trung tính.
⇄  ～て平気だ    N3
''Làm … mà thản nhiên''; 「てはばからない」 văn viết, nhấn mạnh sự công khai.
■ Lưu ý khi sử dụng
•
Động từ: 公言
する・断言
する・言う・主張する・批判する.
•
Thường dùng để miêu tả người khác.
108   ～ずにはおかない
Nghĩa:  Chắc chắn sẽ …, nhất định …
★ CỐT LÕI   (1) Tự nhiên gây ra cảm xúc (2) Ý chí quyết tâm làm cho bằng được.
■ Cấu trúc
V ない形 ＋ ずにはおかない
する → せずにはおかない
■ Giải thích
Nghĩa (1): sự việc chắc chắn khiến người ta có cảm xúc (感動させずにはおかない). Nghĩa (2): ý chí
mạnh của người nói (謝らせずにはおかない).
■ Ví dụ
① 彼の演奏は、聴く人を感動させずにはおかない。
→ Tiếng đàn của anh ấy chắc chắn làm người nghe xúc động.
② この映画は、見る人に深い印象を与えずにはおかないだろう。
→ Bộ phim này chắc chắn sẽ để lại ấn tượng sâu sắc cho người xem.
③ 今度こそ、真相
を突き止めずにはおかない。
→ Lần này nhất định tôi sẽ làm rõ sự thật.
■ Đối chiếu với ngữ pháp đã học
⇄  必ず～する    N4
Trung tính.
⇄  ～ずにはいられない    N2
Cảm xúc của bản thân không kìm được; 「ずにはおかない」 là tác động lên người khác hoặc ý chí
mạnh.
⇄  ～ずにはすまない    N1
Nghĩa vụ (không thể không làm); 「ずにはおかない」 là ý chí hoặc tác động tự nhiên.
■ Lưu ý khi sử dụng
•
Nghĩa (1) hay dùng thể sai khiến: 感動させずにはおかない・考えさせずにはおかない.
109   ～ずにはすまない
Nghĩa:  Không thể không …, buộc phải …
★ CỐT LÕI   Xét về lẽ thường, hoàn cảnh hay đạo lý thì bắt buộc phải làm.
■ Cấu trúc
V ない形 ＋ ずにはすまない
V ない ＋ ないではすまない
■ Giải thích
Dựa vào tình huống, quy tắc xã hội, không thể không làm A, nếu không sẽ không êm chuyện.
■ Ví dụ
① 人のものを壊したのだから、弁償
せずにはすまない。
→ Đã làm hỏng đồ của người ta thì không thể không bồi thường.
② これだけ迷惑をかけたのだから、謝らずにはすまないだろう。
→ Đã gây phiền phức đến mức này thì chắc phải xin lỗi thôi.
③ 大切な会議を欠席したのだから、上司に説明しないではすまない。
→ Đã vắng mặt cuộc họp quan trọng thì không thể không giải thích với sếp.
■ Đối chiếu với ngữ pháp đã học
⇄  ～なければならない    N4
Nghĩa vụ trung tính. 「ずにはすまない」 nhấn mạnh ''hoàn cảnh không cho phép không làm''.
⇄  ～ずにはおかない    N1
Ý chí hoặc tác động tự nhiên; 「ずにはすまない」 là nghĩa vụ xã hội.
⇄  ～ではすまされない    N1
''Không thể cho qua bằng …'' (nhóm 13).
■ Lưu ý khi sử dụng
•
Chú ý: する → せずにはすまない.
110   ～を余儀
よ
ぎ
なくされる／～を余儀
よ
ぎ
なくさせる
Nghĩa:  Buộc phải …, đành phải …
★ CỐT LÕI   Hoàn cảnh bất khả kháng buộc phải làm điều không mong muốn.
■ Cấu trúc
N ＋ を余儀
なくされる (bị buộc)
N ＋ を余儀
なくさせる (khiến ai buộc phải)
■ Giải thích
「される」: chủ ngữ bị hoàn cảnh ép phải làm A. 「させる」: một sự việc khiến ai đó phải làm A.
Văn viết, hay gặp trong tin tức.
■ Ví dụ
① 台風の影響で、試合は中止を余儀
なくされた。
→ Do ảnh hưởng của bão, trận đấu buộc phải hủy.
② 業績
悪化
により、会社は工場の閉鎖
を余儀
なくされた。
→ Do kết quả kinh doanh xấu đi, công ty buộc phải đóng cửa nhà máy.
③ 大雪が住民に避難
を余儀
なくさせた。
→ Trận tuyết lớn đã khiến người dân buộc phải đi sơ tán.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ざるを得ない    N2
''Không thể không'' với động từ, chủ thể tự quyết; 「を余儀
なくされる」 đi với danh từ, do hoàn cảnh
bên ngoài ép.
⇄  ～しかない    N4
Văn nói.
■ Lưu ý khi sử dụng
•
Danh từ: 中止・延期・変更・撤退・入院・避難
・閉鎖
.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (101, 11, 1, 'の至 りだ', '[]'::jsonb, 3, '極', 'まりない 客に向かってあんな言葉を使うとは、失礼極 まりない。 → Dùng lời lẽ như thế với khách thì thật là vô cùng thất lễ.', 'Tính từ đuôi な 「失礼」 dạng gốc đi với 「極
まりない」. 「の至
り」 dùng cho cảm xúc
khiêm nhường; 「の極
み」 thường không đi với 「失礼」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (102, 11, 2, 'の極 みだ', '[]'::jsonb, 1, 'の至', 'り このような栄誉ある賞をいただき、光栄 の至 りでございます。 → Được nhận giải thưởng vinh dự như thế này, tôi vô cùng vinh hạnh.', 'Kết hợp cố định 「光栄
の至
り」, dùng trong phát biểu trang trọng.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (103, 11, 3, '極 まりない', '[]'::jsonb, 4, 'の極', 'み 三日間一睡もせずに働き、疲労 の極 みに達していた。 → Làm việc ba ngày không ngủ, tôi đã mệt mỏi đến cực độ.', '「疲労
の極
み」 là kết hợp tự nhiên; 「の至
り」 dùng cho cảm xúc khiêm nhường; 「極
まり
ない」 không đứng trước 「に」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (104, 11, 4, 'てやまない このような栄誉ある賞をいただき、光栄 （  ）でございます。', '["の至 り", "極まり", "に堪 えない", "といったらない 三日間一睡もせずに働き、疲労 （  ）に達していた。 1  の至 り 2  極 まりない 3  ずくめ 4  の極 み 卒業生の皆さんの今後のご活躍を期待して（  ）。 1  はばかりません 2  やみません 3  なりません 4  おきません 罪のない子どもたちが犠牲 になったと聞き、怒りを（  ）。 1  禁 じ得 なかった 2  余儀 なくされた 3  はばからなかった 4  極めた 合格発表で自分の番号を見つけた時の嬉しさ（  ）。 1  に堪 えなかった 2  を余儀 なくされた 3  きらいがあった 4  といったらなかった 彼は、自分こそが次期社長にふさわしいと公言 して（  ）。 1  やまない 2  ならない 3  はばからない 4  すまない この小説は、読む者に生きる意味を考えさせ（  ）。 1  ずにはすまない 2  ずにはおかない 3  ないではいられない 4  ざるを得ない 大切な書類をなくしてしまったのだから、部長に報告せ（  ）だろう。 1  ずにはおかない 2  ずにはすまない 3  ずじまい 4  んばかり 10 記録的な大雨のため、多くの住民が避難 を（  ）。 1  禁 じ得 なかった 2  はばからなかった 3  余儀 なくされた 4  やまなかった"]'::jsonb, 2, 'やみません', '卒業生の皆さんの今後のご活躍を期待してやみません。 → Tôi luôn kỳ vọng vào sự thành công sau này của các em tốt nghiệp.', 'Cảm xúc tích cực kéo dài, trang trọng trong diễn văn, nên chọn 「てやみません」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (105, 11, 5, '', '[]'::jsonb, 1, '禁', 'じ得 なかった 罪のない子どもたちが犠牲 になったと聞き、怒りを禁 じ得 なかった。 → Nghe tin những đứa trẻ vô tội trở thành nạn nhân, tôi không kìm được cơn giận.', 'Cảm xúc trào dâng không kìm được, đi với danh từ 「怒り」, nên chọn 「を禁
じ得
ない」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (106, 11, 6, '', '[]'::jsonb, 4, 'といったらなかった', '合格発表で自分の番号を見つけた時の嬉しさといったらなかった。 → Niềm vui lúc tìm thấy số báo danh của mình trên bảng kết quả thì không gì sánh bằng.', 'Nhấn mạnh mức độ cảm xúc cao không tả xiết, nên chọn 「といったらない」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (107, 11, 7, '', '[]'::jsonb, 3, 'はばからない', '彼は、自分こそが次期社長にふさわしいと公言 してはばからない。 → Anh ta không ngần ngại tuyên bố công khai rằng chính mình mới là người xứng đáng làm giám đốc tiếp theo.', 'Đi với 「公言
して」, nói thẳng không e dè, nên chọn 「てはばからない」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (108, 11, 8, '', '[]'::jsonb, 2, 'ずにはおかない', 'この小説は、読む者に生きる意味を考えさせずにはおかない。 → Cuốn tiểu thuyết này chắc chắn khiến người đọc phải suy ngẫm về ý nghĩa cuộc sống.', 'Thể sai khiến 「考えさせ」 cùng nghĩa tác động tự nhiên lên người khác, nên chọn 「ずには
おかない」. 「ずにはすまない」 là nghĩa vụ xã hội.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (109, 11, 9, '', '[]'::jsonb, 2, 'ずにはすまない', '大切な書類をなくしてしまったのだから、部長に報告せずにはすまないだろう。 → Đã làm mất tài liệu quan trọng thì chắc không thể không báo cáo với trưởng ban.', 'Nghĩa vụ do hoàn cảnh, không làm không xong, nên chọn 「ずにはすまない」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (110, 11, 10, '', '[]'::jsonb, 3, '余儀', 'なくされた 記録的な大雨のため、多くの住民が避難 を余儀 なくされた。 → Do trận mưa lớn kỷ lục, nhiều người dân buộc phải đi sơ tán.', 'Hoàn cảnh bất khả kháng buộc phải làm, đi với 「避難
」, nên chọn 「を余儀
なくされた」.
NHÓM 12   Đánh giá – Phán đoán – Không cần thiết
評価・判断・不必要
Nhóm này dùng để đưa ra nhận định: không cần thiết, không đáng, đáng để, lẽ đương nhiên, hoàn toàn
không thể, hoặc ''chẳng phải là … sao''. Đây là các mẫu cuối câu rất hay xuất hiện trong phần 文章の文
法 và đọc hiểu.
Sơ đồ tư duy nhóm 12: Đánh giá – Phán đoán – Không cần thiết
111   ～までもない
Nghĩa:  Không cần phải …, chẳng cần …
★ CỐT LÕI   Việc quá rõ ràng hoặc đơn giản nên không cần làm đến mức đó.
■ Cấu trúc
V 辞書形 ＋ までもない
言うまでもなく
■ Giải thích
Vì việc đã rõ ràng hoặc đơn giản nên không cần làm A. 「言うまでもない」 là cụm cực kỳ phổ biến:
''khỏi phải nói''.
■ Ví dụ
① そんな簡単なことは、わざわざ先生に聞くまでもない。
→ Chuyện đơn giản thế thì chẳng cần mất công hỏi thầy.
② 健康が大切なことは言うまでもない。
→ Sức khỏe quan trọng thì khỏi phải nói.
③ 電話で済む用件
だから、会いに行くまでもない。
→ Việc có thể giải quyết qua điện thoại nên không cần đến gặp.
■ Đối chiếu với ngữ pháp đã học
⇄  ～なくてもいい    N4
''Không cần cũng được'' trung tính. 「までもない」 nhấn mạnh việc quá hiển nhiên.
⇄  ～には及
ばない    N1
''Không cần'' thường dùng khi đáp lại người khác một cách lịch sự.
■ Lưu ý khi sử dụng
•
「言うまでもなく」 dùng như phó từ: ''khỏi phải nói, đương nhiên''.
112   ～には及
およ
ばない
Nghĩa:  (1) Không cần phải … (2) Không bằng …
★ CỐT LÕI   (1) Từ chối lịch sự sự lo lắng của người khác (2) Không sánh bằng.
■ Cấu trúc
V 辞書形／N ＋ には及ばない
N ＋ に(は)及ばない (không bằng)
■ Giải thích
Nghĩa (1): ''không đến mức phải làm'', thường dùng để trấn an, đáp lại người khác. Nghĩa (2): ''không
bằng, không sánh được với''.
■ Ví dụ
① わざわざ来ていただくには及
びません。メールで結構です。
→ Không cần anh phải mất công đến tận nơi. Gửi email là được rồi.
② 軽い風邪ですから、心配には及
びません。
→ Chỉ là cảm nhẹ thôi, không cần lo lắng.
③ 料理の腕では、私は母には及
ばない。
→ Về tay nghề nấu ăn, tôi không bằng mẹ.
■ Đối chiếu với ngữ pháp đã học
⇄  ～なくてもいい    N4
Trung tính. 「には及
ばない」 lịch sự, trang trọng.
⇄  ～までもない    N1
Nhấn mạnh việc quá hiển nhiên; 「には及
ばない」 thường dùng khi đáp lời người khác.
■ Lưu ý khi sử dụng
•
Hay gặp: 心配には及
ばない・お礼には及
びません.
113   ～にはあたらない
Nghĩa:  Không đáng để …, chẳng có gì đáng …
★ CỐT LÕI   Sự việc không đến mức phải phản ứng (ngạc nhiên, khen, chê) như vậy.
■ Cấu trúc
V 辞書形／N ＋ にはあたらない
■ Giải thích
Người nói đánh giá rằng sự việc không đáng để ngạc nhiên, khen ngợi hay trách móc. Động từ
thường là 驚く・非難
する・称賛する.
■ Ví dụ
① 彼が合格したのは、驚くにはあたらない。毎日努力していたのだから。
→ Việc anh ấy đỗ chẳng có gì đáng ngạc nhiên. Vì ngày nào cũng cố gắng mà.
② 子どものいたずらだ。そんなに責めるにはあたらない。
→ Trò nghịch của trẻ con thôi. Không đáng phải trách mắng đến thế.
③ この程度の成果
は、称賛にはあたらない。
→ Thành quả ở mức này thì không đáng để ca ngợi.
■ Đối chiếu với ngữ pháp đã học
⇄  ～必要はない    N3
''Không cần thiết'' trung tính. 「にはあたらない」 là đánh giá ''không đáng''.
⇄  ～までもない    N1
Không cần làm vì quá rõ; 「にはあたらない」 không đáng phản ứng.
■ Lưu ý khi sử dụng
•
Động từ: 驚く・悲観
する・非難
する・責める・称賛する.
114   ～に足
た
る／～に足
た
りない
Nghĩa:  Đáng để … / Không đáng để …
★ CỐT LÕI   Có đủ giá trị (hoặc không đủ giá trị) để làm A.
■ Cấu trúc
V 辞書形／N ＋ に足
る ＋ N
V 辞書形／N ＋ に足
りない／に足
らない
■ Giải thích
「に足
る」: xứng đáng, đủ giá trị để làm A (信頼するに足
る). 「に足
りない」: không đáng để làm A
(取るに足
りない = vặt vãnh, không đáng kể).
■ Ví dụ
① 彼は信頼するに足
る人物だ。
→ Anh ấy là người đáng tin cậy.
② それは取るに足
りない問題だ。
→ Đó là vấn đề vặt vãnh, không đáng kể.
③ 満足するに足
る結果は得られなかった。
→ Đã không đạt được kết quả đủ để hài lòng.
■ Đối chiếu với ngữ pháp đã học
⇄  ～に値
する    N1
Gần nghĩa với 「に足
る」 (一読に値
する). 「に足
る」 hay đi với 信頼する・尊敬する・満足する.
⇄  ～てもいい    N4
Cho phép; không mang tính đánh giá giá trị.
■ Lưu ý khi sử dụng
•
「取るに足
りない」 là thành ngữ rất hay gặp.
•
「に足
る」 thường đứng trước danh từ.
115   ～に堪
た
える／～に堪
た
えない
Nghĩa:  (1) Đáng để … (2) Không thể chịu nổi … (3) Vô cùng (cảm xúc)
★ CỐT LÕI   (1) Đủ giá trị (2) Quá tệ đến mức không chịu nổi (3) 感謝・同情
に堪
えない: vô cùng.
■ Cấu trúc
V 辞書形 ＋ に堪
える／に堪
えない
N ＋ に堪
えない (cảm xúc)
■ Giải thích
「に堪
える」: xứng đáng để làm (鑑賞に堪
える). 「に堪
えない」 với động từ 見る・聞く: tệ đến
mức không xem, nghe nổi. 「に堪
えない」 với danh từ cảm xúc: vô cùng (感謝に堪
えない).
■ Ví dụ
① この作品は、大人の鑑賞にも十分堪
える。
→ Tác phẩm này hoàn toàn đáng để người lớn thưởng thức.
② 彼らの言い争いは聞くに堪
えない。
→ Cuộc cãi vã của họ nghe không lọt tai.
③ 皆様の温かいご支援に、感謝に堪
えません。
→ Tôi vô cùng biết ơn sự ủng hộ nồng hậu của quý vị.
■ Đối chiếu với ngữ pháp đã học
⇄  ～に足
る    N1
Gần nghĩa (1); 「に堪
える」 hay đi với 鑑賞・批判・使用.
⇄  ～てたまらない    N2
Cảm xúc không chịu được (văn nói); 「に堪
えない」 trang trọng.
■ Lưu ý khi sử dụng
•
Kết hợp: 見るに堪
えない・聞くに堪
えない・読むに堪
えない・感謝に堪
えない・同情
に堪
えない.
116   ～てしかるべきだ
Nghĩa:  Lẽ ra phải …, đáng lẽ đương nhiên …
★ CỐT LÕI   Theo lẽ thường, việc A là đương nhiên và hợp lý (thường hàm ý thực tế không như
vậy).
■ Cấu trúc
V て ＋ しかるべきだ
A くて ＋ しかるべきだ
しかるべき ＋ N
■ Giải thích
Người nói cho rằng làm A là hợp lẽ, đương nhiên. Thường dùng để phê phán việc thực tế không
đúng như vậy. 「しかるべき＋N」 nghĩa là ''thích đáng''.
■ Ví dụ
① これだけの被害が出たのだから、会社は謝罪してしかるべきだ。
→ Thiệt hại lớn thế này thì lẽ đương nhiên công ty phải xin lỗi.
② 彼の功績は、もっと評価されてしかるべきだ。
→ Công lao của anh ấy đáng lẽ phải được đánh giá cao hơn.
③ しかるべき手続きを経て、申請してください。
→ Hãy nộp đơn sau khi làm các thủ tục thích đáng.
■ Đối chiếu với ngữ pháp đã học
⇄  ～べきだ    N3
''Nên'' về đạo lý. 「てしかるべきだ」 trang trọng, nhấn mạnh tính hợp lý đương nhiên.
⇄  ～のは当然だ    N3
''Là đương nhiên'' trung tính.
■ Lưu ý khi sử dụng
•
Hay đi với bị động: 評価されてしかるべき・処罰
されてしかるべき.
117   ～べくもない
Nghĩa:  Hoàn toàn không thể …
★ CỐT LÕI   Phủ định tuyệt đối khả năng; thường đi với một số động từ cố định.
■ Cấu trúc
V 辞書形 ＋ べくもない
する → すべくもない
■ Giải thích
Diễn tả việc A là không thể, nằm ngoài khả năng hoặc không có cách nào. Văn viết, kết hợp cố định
với 知る・望む・比べる.
■ Ví dụ
① 当時の私には、彼の苦しみなど知るべくもなかった。
→ Tôi lúc đó hoàn toàn không thể biết được nỗi khổ của anh ấy.
② 大企業と比べるべくもないが、うちの会社にも強みはある。
→ Không thể so sánh với doanh nghiệp lớn, nhưng công ty chúng tôi cũng có thế mạnh.
③ この給料では、家を買うことなど望むべくもない。
→ Với mức lương này, mua nhà là điều không thể mơ tới.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ようがない    N2
''Không có cách nào'' vì thiếu phương tiện; 「べくもない」 văn viết, dùng với một số động từ cố định.
⇄  ～わけがない    N3
Phủ định khả năng dựa trên lập luận.
■ Lưu ý khi sử dụng
•
Kết hợp cố định: 知るべくもない・望むべくもない・比べるべくもない・疑うべくもない.
118   ～ないものでもない
Nghĩa:  Cũng không phải là không …
★ CỐT LÕI   Khẳng định yếu: có khả năng, tùy điều kiện thì có thể làm.
■ Cấu trúc
V ない形 ＋ ないものでもない
V ない ＋ ないでもない
■ Giải thích
Phủ định của phủ định, mang nghĩa khẳng định ở mức yếu, dè dặt: ''nếu điều kiện cho phép thì cũng
có thể …''.
■ Ví dụ
① 条件次第では、引き受けないものでもない。
→ Tùy điều kiện, tôi cũng không phải là không nhận.
② 急げば、間に合わないものでもない。
→ Nếu gấp rút thì cũng không phải là không kịp.
③ 彼の気持ちも分からないものでもない。
→ Tôi cũng không phải là không hiểu cảm giác của anh ấy.
■ Đối chiếu với ngữ pháp đã học
⇄  ～かもしれない    N4
Khả năng trung tính. 「ないものでもない」 thể hiện sự miễn cưỡng, dè dặt.
⇄  ～ないこともない    N3
Nghĩa gần như giống; 「ないものでもない」 văn viết hơn.
■ Lưu ý khi sử dụng
•
Hay đi với điều kiện: 条件次第では・急げば.
119   ～までだ／～までのことだ
Nghĩa:  (1) Chỉ còn cách … (2) Chỉ là … mà thôi
★ CỐT LÕI   (1) Nếu không được thì làm cách khác, thái độ quyết đoán (2) Chỉ đơn giản là, không có
ý gì sâu xa.
■ Cấu trúc
V 辞書形 ＋ までだ (chỉ còn cách)
V た形 ＋ までだ／までのことだ (chỉ là)
■ Giải thích
Nghĩa (1) (V 辞書形): nếu phương án này không được thì chỉ cần làm cách khác, không sao cả.
Nghĩa (2) (V た形): tôi chỉ làm việc đó thôi, không có ý gì khác.
■ Ví dụ
① 電車がなければ、歩いて帰るまでだ。
→ Nếu không có tàu thì đi bộ về là được.
② 今年がだめなら、来年また挑戦するまでのことだ。
→ Năm nay không được thì sang năm thử thách lại thôi.
③ 当然のことをしたまでです。お礼には及
びません。
→ Tôi chỉ làm điều đương nhiên thôi. Không cần cảm ơn đâu.
■ Đối chiếu với ngữ pháp đã học
⇄  ～しかない    N4
''Chỉ còn cách'' có sắc thái bất đắc dĩ; 「までだ」 thể hiện thái độ quyết đoán, không bận tâm.
⇄  ～だけだ    N5
''Chỉ là'' trung tính; 「たまでだ」 khiêm tốn, lịch sự.
■ Lưu ý khi sử dụng
•
Phân biệt theo thể động từ: V 辞書形 → chỉ còn cách; V た形 → chỉ là.
120   ～でなくてなんだろう
Nghĩa:  Nếu không phải … thì là gì? (chính là …)
★ CỐT LÕI   Câu hỏi tu từ khẳng định mạnh: đây chính là A, không gì khác.
■ Cấu trúc
N ＋ でなくてなんだろう(か)
■ Giải thích
Người nói khẳng định một cách cảm xúc rằng sự việc chính là A. Văn viết, hay gặp trong tiểu luận,
văn học.
■ Ví dụ
① 命をかけて子どもを守る。これが愛でなくてなんだろう。
→ Đánh đổi mạng sống để bảo vệ con. Đây không phải là tình yêu thì là gì?
② 偶然二人が同じ日に生まれたなんて、運命
でなくてなんだろうか。
→ Hai người tình cờ sinh cùng ngày, đó không phải là định mệnh thì là gì?
③ 国民の声を無視するのは、政治の怠慢
でなくてなんだろう。
→ Phớt lờ tiếng nói của người dân, đó chẳng phải là sự tắc trách của chính trị sao?
■ Đối chiếu với ngữ pháp đã học
⇄  ～にほかならない    N2
''Chính là …'' khẳng định trực tiếp. 「でなくてなんだろう」 dùng câu hỏi tu từ, cảm xúc mạnh hơn.
⇄  ～ではないだろうか    N3
Đưa ý kiến một cách dè dặt; 「でなくてなんだろう」 khẳng định mạnh.
■ Lưu ý khi sử dụng
•
Danh từ trước thường trừu tượng: 愛・運命
・奇跡・怠慢
.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (111, 12, 1, 'までもない', '[]'::jsonb, 1, 'までもない', '彼が優れたリーダーであることは、言うまでもない。 → Anh ấy là một nhà lãnh đạo xuất sắc, điều đó thì khỏi phải nói.', 'Cụm cố định 「言うまでもない」 = khỏi phải nói.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (112, 12, 2, 'にはあたらない', '[]'::jsonb, 4, '及', 'びません 「駅までお送りしましょうか。」「いえ、近いですから、それには及 びません。」 → ''Để tôi đưa anh ra ga nhé.'' ''Không, gần thôi mà, không cần đâu ạ.''', 'Từ chối lịch sự lời đề nghị của người khác, nên chọn 「には及
ばない」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (113, 12, 3, 'べくもない', '[]'::jsonb, 2, 'あたらない', '彼の実力からすれば、今回の優勝は驚くにあたらない。 → Xét theo thực lực của anh ấy thì chức vô địch lần này chẳng có gì đáng ngạc nhiên.', 'Kết hợp 「驚くにはあたらない」 = không đáng ngạc nhiên. 「に及
ばない」 là ''không cần''
hoặc ''không bằng''.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (114, 12, 4, 'には足りない 「駅までお送りしましょうか。」「いえ、近いですから、それには（  ）。」', '["あたりません", "堪 えません", "足りません", "及 びません 彼の実力からすれば、今回の優勝は驚くに（  ）。 1  及 ばない 2  あたらない 3  堪 えない 4  すぎない それは取る（  ）小さな問題だから、気にしなくていい。 1  に堪 えない 2  べくもない 3  までもない 4  に足 りない テレビで流れた事故の映像 は、あまりにひどくて見る（  ）ものだった。 1  に堪 えない 2  に足 る 3  までもない 4  にあたらない これほどの不正が明らかになったのだから、責任者は処分 されて（  ）。 1  やまない 2  はばからない 3  しかるべきだ 4  までだ 幼かった私には、両親の苦労など知る（  ）。 1  までもなかった 2  に足 りなかった 3  べくもなかった 4  にあたらなかった 報酬 次第では、その仕事を引き受け（  ）。 1  ないものでもない 2  ずにはおかない 3  るまでもない 4  るべくもない 誰も手伝ってくれないなら、一人でやる（  ）。 1  べくもない 2  にあたらない 3  に足 る 4  までだ 10 見ず知らずの人のために命をかける。これが勇気（  ）。 1  にすぎない 2  でなくてなんだろう 3  どころではない 4  とは限らない"]'::jsonb, 4, 'に足', 'りない それは取るに足 りない小さな問題だから、気にしなくていい。 → Đó là vấn đề nhỏ vặt vãnh không đáng kể, không cần bận tâm đâu.', 'Thành ngữ 「取るに足
りない」 = không đáng kể.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (115, 12, 5, '', '[]'::jsonb, 1, 'に堪', 'えない テレビで流れた事故の映像 は、あまりにひどくて見るに堪 えないものだった。 → Hình ảnh vụ tai nạn phát trên tivi khủng khiếp đến mức không thể xem nổi.', '「見るに堪
えない」 = tệ đến mức không xem nổi.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (116, 12, 6, '', '[]'::jsonb, 3, 'しかるべきだ', 'これほどの不正が明らかになったのだから、責任者は処分 されてしかるべきだ。 → Sai phạm nghiêm trọng thế này đã bị phơi bày thì người chịu trách nhiệm đương nhiên phải bị xử lý.', 'Đi với bị động 「処分
されて」, mang nghĩa lẽ đương nhiên, nên chọn 「てしかるべきだ」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (117, 12, 7, '', '[]'::jsonb, 3, 'べくもなかった', '幼かった私には、両親の苦労など知るべくもなかった。 → Tôi khi còn nhỏ hoàn toàn không thể biết được nỗi vất vả của bố mẹ.', 'Kết hợp cố định 「知るべくもない」 = hoàn toàn không thể biết.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (118, 12, 8, '', '[]'::jsonb, 1, 'ないものでもない', '報酬 次第では、その仕事を引き受けないものでもない。 → Tùy theo thù lao, tôi cũng không phải là không nhận công việc đó.', 'Khẳng định yếu, tùy điều kiện (次第では), nên chọn 「ないものでもない」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (119, 12, 9, '', '[]'::jsonb, 4, 'までだ', '誰も手伝ってくれないなら、一人でやるまでだ。 → Nếu không ai giúp thì tôi tự làm một mình là được.', 'V 辞書形＋「までだ」 = chỉ còn cách, thái độ quyết đoán.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (120, 12, 10, '', '[]'::jsonb, 2, 'でなくてなんだろう', '見ず知らずの人のために命をかける。これが勇気でなくてなんだろう。 → Liều mạng vì một người hoàn toàn xa lạ. Đây không phải là lòng dũng cảm thì là gì?', 'Câu hỏi tu từ khẳng định mạnh, nên chọn 「でなくてなんだろう」. 「にすぎない」 mang
nghĩa hạ thấp (''chỉ là'').
NHÓM 13   Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt
禁止・結末・文語的表現
Nhóm cuối tập hợp các mẫu văn viết, cổ điển: cấm đoán theo đạo lý, kết cục ''rốt cuộc không …'', giới hạn
khả năng, cảm thán ngạc nhiên, so sánh ''như là'', và những cách nói phủ định đặc biệt. Đây là những
mẫu thường làm thí sinh lúng túng vì cách chia động từ cổ.
Sơ đồ tư duy nhóm 13: Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt
121   ～まじき
Nghĩa:  Không được phép …, không thể chấp nhận được
★ CỐT LÕI   Hành vi trái với đạo lý của người ở cương vị đó; thường đi kèm 「N にあるまじき」.
■ Cấu trúc
V 辞書形 ＋ まじき ＋ N
する → すまじき／するまじき
■ Giải thích
Phê phán gay gắt hành vi không thể chấp nhận đối với người có địa vị, nghề nghiệp nhất định. Cấu
trúc hay gặp: 「N として／N にあるまじき行為
」.
■ Ví dụ
① 生徒に暴力
をふるうなど、教師にあるまじき行為
だ。
→ Dùng bạo lực với học sinh là hành vi không thể chấp nhận ở một giáo viên.
② 賄賂を受け取るとは、政治家としてあるまじきことだ。
→ Nhận hối lộ là điều không được phép với tư cách một chính trị gia.
③ それは医師として許すまじき過
ちだ。
→ Đó là sai lầm không thể tha thứ đối với một bác sĩ.
■ Đối chiếu với ngữ pháp đã học
⇄  ～べきではない    N3
''Không nên'' trung tính. 「まじき」 văn viết, phê phán gay gắt hơn.
⇄  ～てはならない    N4
Cấm đoán trực tiếp.
■ Lưu ý khi sử dụng
•
Luôn đứng trước danh từ: 行為
・発言
・こと・態度.
•
Cấu trúc hay gặp nhất: 「N にあるまじき」.
122   ～べからず／～べからざる
Nghĩa:  Cấm …, không được …
★ CỐT LÕI   Cấm đoán mạnh kiểu biển báo; 「べからざる」 đứng trước danh từ.
■ Cấu trúc
V 辞書形 ＋ べからず (cuối câu)
V 辞書形 ＋ べからざる ＋ N
する → すべからず
■ Giải thích
「べからず」 dùng ở cuối câu như biển cấm. 「べからざる＋N」 nghĩa là ''không được phép'' hoặc
''không thể thiếu'' (欠
くべからざる = không thể thiếu).
■ Ví dụ
① 芝生に入るべからず。
→ Cấm đi vào bãi cỏ.
② 初心
忘
るべからず。
→ Chớ quên tâm niệm ban đầu.
③ 水は人間の生活に欠
くべからざるものだ。
→ Nước là thứ không thể thiếu trong cuộc sống con người.
④ それは許すべからざる行為
だ。
→ Đó là hành vi không thể tha thứ.
■ Đối chiếu với ngữ pháp đã học
⇄  ～な    N4
Mệnh lệnh cấm trong văn nói.
⇄  ～てはいけない    N5
Cấm đoán thông thường.
⇄  ～まじき    N1
Phê phán hành vi theo cương vị; 「べからず」 là lệnh cấm chung.
■ Lưu ý khi sử dụng
•
「欠
くべからざる」 = không thể thiếu (rất hay gặp).
•
「忘
るべからず」 dùng dạng cổ của 忘れる.
123   ～ずじまい
Nghĩa:  Rốt cuộc đã không …
★ CỐT LÕI   Định làm nhưng cuối cùng không làm được, kèm tiếc nuối.
■ Cấu trúc
V ない形 ＋ ずじまい(だ／に終わる)
する → せずじまい
■ Giải thích
Một việc đã có ý định làm, nhưng vì lý do nào đó mà cuối cùng không làm được. Người nói tiếc nuối.
■ Ví dụ
① 忙しくて、彼女に本当の気持ちを言えずじまいだった。
→ Vì bận nên rốt cuộc tôi đã không nói được tình cảm thật với cô ấy.
② せっかく京都に行ったのに、金閣寺は見ずじまいだった。
→ Đã cất công đến Kyoto mà rốt cuộc không xem được chùa Vàng.
③ 買ったまま読まずじまいの本が何冊もある。
→ Có mấy cuốn sách mua về rồi rốt cuộc chẳng đọc.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ないで終わる    N3
Văn nói tương đương.
⇄  結局～なかった    N3
Trung tính; 「ずじまい」 có sắc thái tiếc nuối.
■ Lưu ý khi sử dụng
•
Chú ý: する → せずじまい.
•
Hay đi với 「結局・とうとう」.
124   ～が関
せき
の山
やま
Nghĩa:  Nhiều lắm cũng chỉ … là cùng
★ CỐT LÕI   Giới hạn tối đa có thể làm được, và giới hạn đó cũng không cao.
■ Cấu trúc
V 辞書形 ＋ のが関
の山
だ
N ＋ が関
の山
だ
■ Giải thích
Người nói đánh giá rằng dù cố gắng thì cũng chỉ đạt được mức thấp đó mà thôi. Sắc thái coi nhẹ, bi
quan.
■ Ví dụ
① 今の私の実力では、予選を通過するのが関
の山
だ。
→ Với thực lực hiện tại, tôi nhiều lắm cũng chỉ qua được vòng loại.
② この給料では、月に一回外食するのが関
の山
だ。
→ Với mức lương này, nhiều lắm mỗi tháng đi ăn ngoài được một lần.
③ 急いでも、10 時に着くのが関
の山
だろう。
→ Dù có vội thì sớm nhất cũng phải 10 giờ mới đến.
■ Đối chiếu với ngữ pháp đã học
⇄  せいぜい    N2
''Cùng lắm'' phó từ, thường đi kèm 「が関
の山
」.
⇄  ～にすぎない    N2
''Chỉ là'' hạ thấp; 「が関
の山
」 nhấn mạnh giới hạn tối đa có thể.
■ Lưu ý khi sử dụng
•
Hay đi kèm 「せいぜい」.
•
Mang sắc thái tự ti hoặc coi nhẹ.
125   ～とは
Nghĩa:  … mà lại … (thật bất ngờ)
★ CỐT LÕI   Biểu lộ ngạc nhiên, cảm thán trước sự việc ngoài dự đoán.
■ Cấu trúc
普通形 ＋ とは
～とは驚いた／思わなかった
■ Giải thích
Đặt ở cuối câu hoặc trước 「驚いた・思わなかった」 để thể hiện sự ngạc nhiên, phẫn nộ hoặc cảm
thán. Phần sau thường được lược bỏ.
■ Ví dụ
① あの真面目な彼が嘘をつくとは。
→ Anh ta nghiêm túc như thế mà lại nói dối.
② 10 年ぶりにこんなところで会えるとは思わなかった。
→ Không ngờ sau 10 năm lại gặp nhau ở chỗ như thế này.
③ 一人で全部食べてしまったとは驚いた。
→ Một mình ăn hết sạch, thật là ngạc nhiên.
■ Đối chiếu với ngữ pháp đã học
⇄  ～なんて    N3
Văn nói, có thể kèm khinh thường; 「とは」 văn viết hơn.
⇄  ～とは～のことだ    N3
''… nghĩa là …'' (định nghĩa). Khác nghĩa.
■ Lưu ý khi sử dụng
•
Có thể kết thúc câu bằng 「とは」 (lược phần sau).
126   ～ごとき／～ごとく
Nghĩa:  Như là …, giống như …
★ CỐT LÕI   Cách so sánh văn viết; 「N ごとき」 còn dùng để hạ thấp.
■ Cấu trúc
N の／V た(が) ＋ ごとく (= ように)
N の ＋ ごとき ＋ N (= ような)
N ＋ ごとき (khinh miệt)
■ Giải thích
「ごとく」 = 「ように」, 「ごとき」 = 「ような」 trong văn viết. Ngoài ra 「私ごとき」 là khiêm
tốn, 「お前ごとき」 là coi thường.
■ Ví dụ
① 時間は矢
のごとく過ぎていく。
→ Thời gian trôi đi như tên bắn.
② 前述のごとく、計画は来月から始まる。
→ Như đã nói ở trên, kế hoạch sẽ bắt đầu từ tháng sau.
③ 私ごときにこのような大役が務
まるでしょうか。
→ Người như tôi liệu có đảm đương nổi trọng trách thế này không?
■ Đối chiếu với ngữ pháp đã học
⇄  ～ように／～ような    N4
Văn nói; 「ごとく／ごとき」 là phiên bản văn viết cổ.
⇄  ～みたいに    N4
Văn nói thân mật.
■ Lưu ý khi sử dụng
•
「前述のごとく」 hay gặp trong văn bản.
•
「N ごとき」 không có 「の」: 私ごとき・子どもごとき.
127   ～たるや
Nghĩa:  Nói đến … thì (thật đáng kinh ngạc)
★ CỐT LÕI   Nêu chủ đề để nhấn mạnh mức độ đặc biệt của nó.
■ Cấu trúc
N ＋ たるや
■ Giải thích
Đưa N lên làm chủ đề rồi miêu tả mức độ đáng kinh ngạc. Văn viết, hơi cường điệu.
■ Ví dụ
① その迫力たるや、言葉では言い表せないほどだった。
→ Sức mạnh của nó thì không lời nào tả xiết.
② 彼の怒りようたるや、すさまじいものだった。
→ Cơn giận của anh ấy thì thật khủng khiếp.
③ その料理の味たるや、一度食べたら忘れられない。
→ Hương vị món ăn đó thì đã ăn một lần là không quên được.
■ Đối chiếu với ngữ pháp đã học
⇄  ～は    N5
Nêu chủ đề trung tính.
⇄  ～といったら    N3
''Nói đến …'' trong văn nói; 「たるや」 trang trọng, nhấn mạnh mức độ đặc biệt.
■ Lưu ý khi sử dụng
•
Phân biệt với 「～たる(もの)」 (nhóm 4: đã là … thì phải).
128   ～ずとも
Nghĩa:  Dù không … cũng (được)
★ CỐT LÕI   Không cần làm A thì vẫn đạt được B (văn viết của 「なくても」).
■ Cấu trúc
V ない形 ＋ ずとも
する → せずとも
■ Giải thích
Tương đương 「～なくても」 trong văn viết, cổ điển. Thường đi với 「～わかる・～いい・～でき
る」.
■ Ví dụ
① 言わずとも、君の気持ちは分かっている。
→ Dù cậu không nói, tôi cũng hiểu cảm giác của cậu.
② 急がずとも、まだ時間は十分ある。
→ Không cần vội đâu, vẫn còn nhiều thời gian.
③ そんなことは調べずとも分かる。
→ Chuyện đó thì không cần tra cũng biết.
■ Đối chiếu với ngữ pháp đã học
⇄  ～なくても    N4
Văn nói; 「ずとも」 văn viết.
⇄  ～までもない    N1
''Không cần đến mức …''; 「ずとも」 nhấn mạnh ''dù không … vẫn''.
■ Lưu ý khi sử dụng
•
Chú ý: する → せずとも.
129   ～ことなしに
Nghĩa:  (1) Mà không … (2) Nếu không … thì không thể …
★ CỐT LÕI   Phiên bản động từ của 「なしに」: không làm A thì không thể B.
■ Cấu trúc
V 辞書形 ＋ ことなしに(は)
■ Giải thích
Nghĩa (1): làm B mà không làm A. Nghĩa (2): 「～ことなしには～ない」, nếu không làm A thì không
thể B. Văn viết.
■ Ví dụ
① 努力することなしに、成功は得られない。
→ Không nỗ lực thì không thể có được thành công.
② 彼は休むことなしに、10 時間働き続けた。
→ Anh ấy làm việc liên tục 10 tiếng không nghỉ.
③ 相手を理解することなしには、本当の信頼関係は築けない。
→ Không thấu hiểu đối phương thì không thể xây dựng được mối quan hệ tin cậy thật sự.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ないで    N4
''Mà không'' văn nói.
⇄  ～なくして(は)／～なしに    N1
Đi với danh từ; 「ことなしに」 đi với động từ.
■ Lưu ý khi sử dụng
•
Vế sau thường phủ định (nghĩa 2).
130   ～ではすまされない
Nghĩa:  Không thể cho qua chỉ bằng …
★ CỐT LÕI   Sự việc nghiêm trọng, không thể giải quyết qua loa bằng cách đó.
■ Cấu trúc
N／普通形 ＋ ではすまされない
～では済まされない
■ Giải thích
Khẳng định sự việc nghiêm trọng đến mức không thể kết thúc bằng một lời xin lỗi hay lý do nhẹ
nhàng như A. Hay gặp: 知らなかったではすまされない.
■ Ví dụ
① 社会人なら、知らなかったではすまされない。
→ Đã là người đi làm thì không thể cho qua chỉ bằng câu ''tôi không biết''.
② これほどの被害を出しておいて、謝罪だけではすまされない。
→ Gây ra thiệt hại đến mức này thì không thể chỉ xin lỗi là xong.
③ 冗談ではすまされない発言
だ。
→ Đó là phát ngôn không thể coi là chuyện đùa.
■ Đối chiếu với ngữ pháp đã học
⇄  ～ずにはすまない    N1
Phải làm A thì mới xong (nghĩa vụ); 「ではすまされない」 là A chưa đủ để kết thúc.
⇄  ～てはいけない    N5
Cấm đoán; không mang nghĩa ''chưa đủ''.
■ Lưu ý khi sử dụng
•
Danh từ trước: 知らなかった・冗談・謝罪・言
い訳
・ミス.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (121, 13, 1, 'まじき', '[]'::jsonb, 1, 'まじき', '患者の個人情報を漏 らすなど、医療従事 者にあるまじき行為 だ。 → Làm lộ thông tin cá nhân của bệnh nhân là hành vi không thể chấp nhận ở nhân viên y tế.', 'Cấu trúc cố định 「N にあるまじき行為
」. 「べからず」 không đứng trước danh từ (phải
dùng 「べからざる」).') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (122, 13, 2, 'べからず', '[]'::jsonb, 4, 'べからざる', '健康は、幸せな人生に欠くべからざるものである。 → Sức khỏe là thứ không thể thiếu cho một cuộc sống hạnh phúc.', 'Kết hợp cố định 「欠
くべからざる」 = không thể thiếu, đứng trước danh từ.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (123, 13, 3, 'べくもない', '[]'::jsonb, 3, 'ずじまい', '旅行中は雨続きで、楽しみにしていた花火大会には行けずじまいだった。 → Trong chuyến du lịch trời mưa liên tục, rốt cuộc tôi đã không đi được lễ hội pháo hoa mà mình mong chờ.', 'Rốt cuộc không làm được, kèm tiếc nuối, nên chọn 「ずじまい」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (124, 13, 4, 'ずじまいの 健康は、幸せな人生に欠く（  ）ものである。', '["まじき", "べくもない", "ずとも", "べからざる 旅行中は雨続きで、楽しみにしていた花火大会には行け（  ）だった。 1  まじき 2  ずとも 3  ずじまい 4  べからず 練習不足の今のチームでは、一回戦を勝つのが（  ）だ。 1  始末 2  関 の山 3  極み 4  至り あんなに仲の良かった二人が離婚する（  ）、誰も想像していなかった。 1  とて 2  とは 3  たるや 4  ごとき 前回の会議で説明した（  ）、来月から新しいシステムを導入 します。 1  ごとき 2  たるや 3  ごとく 4  とは その滝の迫力（  ）、思わず言葉を失うほどだった。 1  たるや 2  たる 3  とて 4  ごとき 長年一緒に働いてきたのだから、言わ（  ）、彼の考えていることは分かる。 1  ずじまい 2  まじき 3  んばかり 4  ずとも 失敗を経験する（  ）、本当の成長はありえない。 1  ことから 2  ことなしに 3  までもなく 4  ずとも 10 これだけの損害を与えたのだから、「うっかりしていました」（  ）。 1  ずにはおかない 2  までのことだ 3  に越したことはない 4  ではすまされない"]'::jsonb, 2, '関', 'の山 練習不足の今のチームでは、一回戦を勝つのが関 の山 だ。 → Với đội hình thiếu tập luyện hiện nay, nhiều lắm cũng chỉ thắng được vòng một.', 'Giới hạn tối đa có thể đạt được, nên chọn 「のが関
の山
だ」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (125, 13, 5, '', '[]'::jsonb, 2, 'とは', 'あんなに仲の良かった二人が離婚するとは、誰も想像していなかった。 → Không ai tưởng tượng được hai người từng hạnh phúc như thế lại ly hôn.', 'Biểu lộ ngạc nhiên trước sự việc ngoài dự đoán, nên chọn 「とは」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (126, 13, 6, '', '[]'::jsonb, 3, 'ごとく', '前回の会議で説明したごとく、来月から新しいシステムを導入 します。 → Như đã giải thích trong cuộc họp lần trước, chúng tôi sẽ đưa hệ thống mới vào sử dụng từ tháng sau.', 'Đứng trước động từ, vai trò như 「ように」, nên chọn 「ごとく」. 「ごとき」 đứng trước
danh từ.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (127, 13, 7, '', '[]'::jsonb, 1, 'たるや', 'その滝の迫力たるや、思わず言葉を失うほどだった。 → Sức mạnh của thác nước đó thì đến mức khiến người ta không thốt nên lời.', 'Nêu chủ đề để nhấn mạnh mức độ đáng kinh ngạc, nên chọn 「たるや」. 「たる」 phải đứng
trước danh từ.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (128, 13, 8, '', '[]'::jsonb, 4, 'ずとも', '長年一緒に働いてきたのだから、言わずとも、彼の考えていることは分かる。 → Đã làm việc cùng nhau nhiều năm nên dù anh ấy không nói, tôi cũng hiểu anh ấy đang nghĩ gì.', 'Văn viết của 「言わなくても」, nên chọn 「ずとも」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (129, 13, 9, '', '[]'::jsonb, 2, 'ことなしに', '失敗を経験することなしに、本当の成長はありえない。 → Không trải qua thất bại thì không thể có sự trưởng thành thật sự.', 'Không làm A thì không thể có B, vế sau phủ định, nên chọn 「ことなしに」. 「ことから」
chỉ căn cứ, lý do; 「までもなく」 là ''không cần đến''; 「ずとも」 phải đi với thể ない (経験せずとも) và
mang nghĩa ''dù không … vẫn được'', trái với vế sau.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES (130, 13, 10, '', '[]'::jsonb, 4, 'ではすまされない', 'これだけの損害を与えたのだから、「うっかりしていました」ではすまされない。 → Đã gây thiệt hại đến mức này thì không thể cho qua chỉ bằng câu ''Tôi sơ ý quá''.', 'Không thể kết thúc chỉ bằng lời biện minh nhẹ nhàng, nên chọn 「ではすまされない」.') ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;
INSERT INTO grammar_n1_reading (id, title, passage, questions, sentences) VALUES (1, '「待つ」ということ  —  Chuyện ''chờ đợi''', '「待つ」ということ
最近、「待つ」ことが苦手になったと感じる人が増えているという。スマートフォンを開け
ば、知りたい情報は数秒で手に入り、注文した商品は翌日には届く。私たちの生活は、待ち時間
を少しでも減らす方向へと進化
してきた 1 。
しかし、待つことは本当に無駄な時間なのだろうか。かつて人々は、遠く離れた恋人からの
手紙を何日も何週間も待ち続けた。電話が普及してからも、相手が家にいる時間を見計
らってか
け、つながらなければ後でかけ直すしかなかった。返事が来るまでの間、相手は今何をしている
のか、自分の言葉をどう受
け止
めただろうかと、あれこれ思いを巡らせたに違いない。 2 時間が
あったからこそ、届いた手紙の一文字一文字が、かけがえのないものに感じられたのだろう。
待つ時間は、単なる空白ではなく、想像力を育てる時間 3 。ところが、今の私たちは、わず
か数分の待ち時間に 4 耐
えられず、すぐにスマートフォンに手を伸ばしてしまう。
もちろん、便利さそのものを否定するつもりはない。待つことを通して、私たちは相手を思
いやり、物事が熟すのを見守る力を身につけてきたのではないだろうか。何でもすぐに手に入る
時代だからこそ、あえて待つ時間を楽しむ余裕を持ちたい 5 。', '[{"slot": 1, "options": ["といえる", "にすぎない", "とは限らない", "わけがない"], "correct_option": 1, "answer_text": "といえる", "explanation": "Câu trước nêu ví dụ cụ thể (thông tin vài giây, hàng hôm sau tới), câu này khái quát lại, nên dùng 「とい\nえる」 (có thể nói rằng). 「にすぎない」 mang nghĩa hạ thấp ''chỉ là''; 「とは限らない」 và 「わけがな\nい」 phủ nhận, mâu thuẫn với các ví dụ ở câu trước."}, {"slot": 2, "options": ["いかなる", "そうした", "あの", "いずれの"], "correct_option": 2, "answer_text": "そうした", "explanation": "Cần từ chỉ định thay cho nội dung vừa nói ở các câu trước (khoảng thời gian chờ thư, chờ điện thoại, suy\nnghĩ đủ điều). 「そうした」 dùng để chỉ lại nội dung vừa nêu trong văn viết. 「あの」 chỉ điều cả người\nviết lẫn người đọc cùng biết; 「いかなる」 và 「いずれの」 là từ để hỏi hoặc phiếm chỉ, không hợp."}, {"slot": 3, "options": ["にすぎなかった", "であるはずがない", "でもあったのだ", "とは限らない"], "correct_option": 3, "answer_text": "でもあったのだ", "explanation": "Câu có cấu trúc 「単なる空白ではなく、～」 (không đơn thuần là … mà còn …), nên cần một kết luận\nkhẳng định có 「も」: 「でもあったのだ」. 「にすぎなかった」 mâu thuẫn với 「単なる～ではなく」;\n「であるはずがない」 và 「とは限らない」 phủ định, trái với lập luận của đoạn văn."}, {"slot": 4, "options": ["こそ", "すら", "だけ", "しか"], "correct_option": 2, "answer_text": "すら", "explanation": "Nêu ví dụ cực đoan (chỉ vài phút) kèm vế sau phủ định 「耐\nえられず」, nên dùng 「すら」 (ngay cả).\n「こそ」 nhấn mạnh khẳng định; 「しか」 phải đi với phủ định nhưng nghĩa ''chỉ chịu được vài phút''\nkhông hợp; 「だけ」 không tạo được nghĩa ''ngay cả''."}, {"slot": 5, "options": ["ものだ", "ことだ", "わけだ", "はずだ"], "correct_option": 1, "answer_text": "ものだ", "explanation": "「～たいものだ」 thể hiện mong muốn tha thiết của người viết, rất hay gặp ở câu kết bài luận. 「ことだ」\nlà lời khuyên cho người khác (không đi với ～たい); 「わけだ」 là kết luận logic; 「はずだ」 là suy đoán."}]'::jsonb, '[{"jp": "Đoạn 1", "vi": ""}, {"jp": "(1) 最近、「待つ」ことが苦手になったと感じる人が増えているという。", "vi": "Nghe nói gần đây ngày càng nhiều người cảm thấy mình trở nên kém kiên nhẫn với việc ''chờ đợi''."}, {"jp": "(2) スマートフォンを開けば、知りたい情報は数秒で手に入り、注文した商品は翌日には届", "vi": "く。 → Chỉ cần mở điện thoại là thông tin muốn biết có trong vài giây, hàng đặt mua thì hôm sau đã tới."}, {"jp": "(3) 私たちの生活は、待ち時間を少しでも減らす方向へと進化", "vi": "してきたといえる［1］。 → Có thể nói cuộc sống của chúng ta đã tiến hóa theo hướng giảm thời gian chờ đợi dù chỉ một chút. Đoạn 2"}, {"jp": "(4) しかし、待つことは本当に無駄な時間なのだろうか。", "vi": "Nhưng chờ đợi có thật sự là khoảng thời gian lãng phí không?"}, {"jp": "(5) かつて人々は、遠く離れた恋人からの手紙を何日も何週間も待ち続けた。", "vi": "Ngày xưa, người ta chờ thư của người yêu ở phương xa hàng ngày, hàng tuần liền."}, {"jp": "(6) 電話が普及してからも、相手が家にいる時間を見計", "vi": "らってかけ、つながらなければ後でか け直すしかなかった。 → Ngay cả khi điện thoại đã phổ biến, người ta vẫn phải canh giờ đối phương ở nhà để gọi, không được thì chỉ còn cách gọi lại sau."}, {"jp": "(7) 返事が来るまでの間、相手は今何をしているのか、自分の言葉をどう受", "vi": "け止 めただろうか と、あれこれ思いを巡らせたに違いない。 → Trong lúc chờ hồi âm, hẳn họ đã suy nghĩ đủ điều: không biết người kia đang làm gì, đã đón nhận lời mình nói ra sao."}, {"jp": "(8) そうした［2］時間があったからこそ、届いた手紙の一文字一文字が、かけがえのないもの", "vi": "に感じられたのだろう。 → Chính vì có khoảng thời gian như thế mà từng con chữ trong lá thư nhận được mới trở nên vô cùng quý giá. Đoạn 3"}, {"jp": "(9) 待つ時間は、単なる空白ではなく、想像力を育てる時間でもあったのだ［3］。", "vi": "Thời gian chờ đợi không đơn thuần là khoảng trống, mà còn là thời gian nuôi dưỡng trí tưởng tượng."}, {"jp": "(10) ところが、今の私たちは、わずか数分の待ち時間にすら［4］耐", "vi": "えられず、すぐにスマート フォンに手を伸ばしてしまう。 → Vậy mà chúng ta bây giờ ngay cả vài phút chờ đợi cũng không chịu nổi, lập tức với tay lấy điện thoại. Đoạn 4"}, {"jp": "(11) もちろん、便利さそのものを否定するつもりはない。", "vi": "Tất nhiên tôi không có ý phủ nhận bản thân sự tiện lợi."}, {"jp": "(12) 待つことを通して、私たちは相手を思いやり、物事が熟すのを見守る力を身につけてきた", "vi": "のではないだろうか。 → Phải chăng thông qua việc chờ đợi, chúng ta đã học được khả năng quan tâm đến người khác và kiên nhẫn dõi theo mọi việc chín muồi?"}, {"jp": "(13) 何でもすぐに手に入る時代だからこそ、あえて待つ時間を楽しむ余裕を持ちたいものだ", "vi": "［5］。 → Chính vì sống trong thời đại cái gì cũng có ngay, tôi muốn có được sự thư thái để cố ý tận hưởng thời gian chờ đợi."}]'::jsonb) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, passage=EXCLUDED.passage, questions=EXCLUDED.questions, sentences=EXCLUDED.sentences;
INSERT INTO grammar_n1_reading (id, title, passage, questions, sentences) VALUES (2, '失敗から学ぶ力  —  Năng lực học từ thất bại', '失敗から学ぶ力
日本の学校教育では、長い間、「正解
」を早く正確に出すことが重視されてきた。テストで
間違えれば点数が下がり、授業中に見当違いの発言
をすれば、周りから笑われるかもしれない。
そうした環境の中で、子どもたちは次第に失敗を恐
れ、挑戦すること自体を避けるようになって
いく。
しかし、社会に出てから直面
する問題の多くは、あらかじめ正解
が用意されているものでは
ない。試行錯誤を繰り返し、失敗から学ぶ 1 、新しい答えにたどり着くことはできないのである。
ある研究者は、「失敗は成功の反対ではなく、成功の一部だ」と述べている。失敗を経験した人
2 、なぜうまくいかなかったのかを考え、次の手を工夫することができるというのだ。
最近では、こうした考え方を授業に取り入れる学校も増えてきた。ある小学校では、間違え
た答えをあえて黒板に書き出し、どこで考え方がずれたのかをクラス全員で話し合う。間違えた
子どもは恥ずかしい思いをする 3 、むしろ「みんなの学びに貢献した」と評価されるのだという。
失敗を許さない社会は、一見
すると効率
的に見える 4 。しかし、そこからは新しいものは生
まれにくい。子どもたちが安心して間違えられる場をつくること。それこそが、これからの教育
に求められている 5 。', '[{"slot": 1, "options": ["ことには", "ことから", "ことなしに", "ことだし"], "correct_option": 3, "answer_text": "ことなしに", "explanation": "Vế sau là phủ định khả năng 「たどり着くことはできない」, nên cần 「ことなしに」 (không làm A thì\nkhông thể B). 「ことには」 phải là 「ないことには」 mới có nghĩa này; 「ことから」 chỉ căn cứ; 「こ\nとだし」 nêu lý do trong văn nói."}, {"slot": 2, "options": ["にしては", "だからこそ", "とあって", "なのに"], "correct_option": 2, "answer_text": "だからこそ", "explanation": "Nhấn mạnh lý do duy nhất ''chính vì đã từng thất bại nên mới …'', nên chọn 「だからこそ」. 「にしては」\nlà ''so với … thì''; 「とあって」 cần hoàn cảnh đặc biệt và vế sau là tình trạng quan sát được; 「なのに」\nlà nghịch tiếp, trái với mạch văn."}, {"slot": 3, "options": ["ばかりか", "ものの", "くせに", "どころか"], "correct_option": 4, "answer_text": "どころか", "explanation": "Sau chỗ trống có 「むしろ」 (ngược lại), nên cần 「どころか」 (không những không … mà ngược lại …).\n「ばかりか」 là ''không chỉ … mà còn'' (cùng chiều), mâu thuẫn với むしろ; 「ものの」 và 「くせに」 là\nnghịch tiếp thông thường."}, {"slot": 4, "options": ["かもしれない", "はずがない", "ものか", "どころではない"], "correct_option": 1, "answer_text": "かもしれない", "explanation": "Câu sau bắt đầu bằng 「しかし」, nên câu này là nhượng bộ: thừa nhận một phần ''thoạt nhìn có thể\ntrông hiệu quả''. 「かもしれない」 phù hợp với 「一見\nすると」. 「はずがない」 và 「ものか」 phủ định\nmạnh, không cần 「しかし」 phía sau."}, {"slot": 5, "options": ["わけにはいかない", "ことはない", "のではないだろうか", "までもない"], "correct_option": 3, "answer_text": "のではないだろうか", "explanation": "Câu kết đưa ra chủ trương của người viết một cách mềm mỏng, nên dùng 「のではないだろうか」 (phải\nchăng là …). 「わけにはいかない」 là ''không thể làm''; 「ことはない」 là ''không cần''; 「までもない」 là\n''không cần đến mức'', không đi được với 「求められている」."}]'::jsonb, '[{"jp": "Đoạn 1", "vi": ""}, {"jp": "(1) 日本の学校教育では、長い間、「正解", "vi": "」を早く正確に出すことが重視されてきた。 → Trong giáo dục trường học ở Nhật, từ lâu việc đưa ra ''đáp án đúng'' nhanh và chính xác đã được coi trọng."}, {"jp": "(2) テストで間違えれば点数が下がり、授業中に見当違いの発言", "vi": "をすれば、周りから笑われる かもしれない。 → Làm sai trong bài kiểm tra thì bị trừ điểm, phát biểu lạc đề trong giờ học thì có thể bị xung quanh cười."}, {"jp": "(3) そうした環境の中で、子どもたちは次第に失敗を恐", "vi": "れ、挑戦すること自体を避けるように なっていく。 → Trong môi trường như vậy, trẻ em dần sợ thất bại và tránh né ngay cả việc thử thách bản thân. Đoạn 2"}, {"jp": "(4) しかし、社会に出てから直面", "vi": "する問題の多くは、あらかじめ正解 が用意されているもので はない。 → Tuy nhiên, phần lớn những vấn đề phải đối mặt sau khi ra xã hội không có sẵn đáp án đúng."}, {"jp": "(5) 試行錯誤を繰り返し、失敗から学ぶことなしに［1］、新しい答えにたどり着くことはでき", "vi": "ないのである。 → Không lặp đi lặp lại thử và sai, không học từ thất bại thì không thể tìm ra câu trả lời mới."}, {"jp": "(6) ある研究者は、「失敗は成功の反対ではなく、成功の一部だ」と述べている。", "vi": "Một nhà nghiên cứu đã nói: ''Thất bại không phải là mặt đối lập của thành công, mà là một phần của thành công''."}, {"jp": "(7) 失敗を経験した人だからこそ［2］、なぜうまくいかなかったのかを考え、次の手を工夫す", "vi": "ることができるというのだ。 → Theo ông, chính những người đã trải qua thất bại mới có thể suy nghĩ vì sao không thành công và tìm cách cải tiến bước tiếp theo. Đoạn 3"}, {"jp": "(8) 最近では、こうした考え方を授業に取り入れる学校も増えてきた。", "vi": "Gần đây, số trường học đưa cách nghĩ này vào giờ học cũng tăng lên."}, {"jp": "(9) ある小学校では、間違えた答えをあえて黒板に書き出し、どこで考え方がずれたのかをク", "vi": "ラス全員で話し合う。 → Ở một trường tiểu học, giáo viên cố ý viết các câu trả lời sai lên bảng, rồi cả lớp cùng thảo luận xem cách nghĩ đã lệch ở đâu."}, {"jp": "(10) 間違えた子どもは恥ずかしい思いをするどころか［3］、むしろ「みんなの学びに貢献し", "vi": "た」と評価されるのだという。 → Nghe nói đứa trẻ trả lời sai không những không phải xấu hổ mà ngược lại còn được đánh giá là ''đã đóng góp cho việc học của cả lớp''. Đoạn 4"}, {"jp": "(11) 失敗を許さない社会は、一見", "vi": "すると効率 的に見えるかもしれない［4］。 → Một xã hội không chấp nhận thất bại thoạt nhìn có thể trông hiệu quả."}, {"jp": "(12) しかし、そこからは新しいものは生まれにくい。", "vi": "Nhưng từ đó khó mà nảy sinh điều gì mới."}, {"jp": "(13) 子どもたちが安心して間違えられる場をつくること。それこそが、これからの教育に求め", "vi": "られているのではないだろうか［5］。 → Tạo ra nơi mà trẻ em có thể yên tâm mắc lỗi. Phải chăng đó chính là điều giáo dục từ nay về sau đang cần?"}]'::jsonb) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, passage=EXCLUDED.passage, questions=EXCLUDED.questions, sentences=EXCLUDED.sentences;
INSERT INTO grammar_n1_reading (id, title, passage, questions, sentences) VALUES (3, '方言の価値  —  Giá trị của phương ngữ', '方言の価値
方言は、かつて「標準語を話せない恥ずかしいもの」として、学校で使用を禁
じられた時代
もあった。地方から都会に出てきた若者の中には、言葉のなまりをからかわれ、故郷の言葉を封
印した人も少なくない 1 。
ところが近年、方言を見直す動きが各地で広がっている。テレビドラマや漫画で方言を話す
登場人物が人気を集め、若者の間では、あえて方言を使うことが「かわいい」「親
しみやすい」
と受
け止
められる 2 なった。地方自治体の中には、方言を観光の資源として積極的に活用してい
るところもある。
方言には、標準語では表しきれない微妙な感情や、その土地の暮らしの知恵が込
められてい
る。例えば、雪国には雪の状態を細かく言い分ける言葉が数多く存在する。これは、雪とともに
生きてきた人々にとって、その違いが生活に直結する重要な情報だった 3 。
一つの方言が消えるということは、単に言葉が一つなくなる 4 。そこに住む人々が長い年月
をかけて培ってきた、ものの見方や文化そのものが失われることを意味する。標準語が全国に広
まった今 5 、方言の価値を改めて見つめ直す必要があるのではないだろうか。', '[{"slot": 1, "options": ["ものか", "までだ", "という", "しまつだ"], "correct_option": 3, "answer_text": "という", "explanation": "Người viết thuật lại thông tin nghe được về những người khác, nên dùng 「という」 (nghe nói là). 「も\nのか」 là phủ định mạnh ''làm gì có chuyện''; 「までだ」 là ''chỉ còn cách / chỉ là''; 「しまつだ」 chỉ kết cục\ntồi tệ, không đi sau 「少なくない」."}, {"slot": 2, "options": ["ために", "ように", "ほどに", "までに"], "correct_option": 2, "answer_text": "ように", "explanation": "Mẫu 「～ようになった」 diễn tả sự thay đổi trạng thái theo thời gian, phù hợp với ''những năm gần đây''.\n「ために」 là mục đích hoặc lý do; 「ほどに」 là mức độ; 「までに」 là thời hạn."}, {"slot": 3, "options": ["からといって", "からにほかならない", "からには", "からして"], "correct_option": 2, "answer_text": "からにほかならない", "explanation": "Câu bắt đầu bằng 「これは」 và giải thích lý do của hiện tượng ở câu trước, nên dùng 「からにほかな\nらない」 (không gì khác là vì). 「からといって」 cần vế sau phủ định ''không phải cứ … là''; 「からには」\ncần vế sau là ý chí hoặc nghĩa vụ; 「からして」 là ''ngay từ … đã''."}, {"slot": 4, "options": ["にほかならない", "に越したことはない", "だけのことではない", "よりほかない"], "correct_option": 3, "answer_text": "だけのことではない", "explanation": "Câu sau nói đến ý nghĩa lớn hơn (''mất đi cả văn hóa''), nên câu này phải là ''không chỉ đơn giản là mất một\nngôn ngữ'': 「だけのことではない」. 「にほかならない」 khẳng định ''chính là'', ngược ý; 「に越したこ\nとはない」 là ''tốt nhất là''; 「よりほかない」 là ''chỉ còn cách''."}, {"slot": 5, "options": ["ばかりに", "ものの", "だからこそ", "くせに"], "correct_option": 3, "answer_text": "だからこそ", "explanation": "Nhấn mạnh lý do ''chính vì hiện nay tiếng chuẩn đã phổ biến nên càng cần nhìn lại phương ngữ'', nên dùng\n「だからこそ」. 「ばかりに」 dẫn đến kết quả xấu ngoài ý muốn; 「ものの」 và 「くせに」 là nghịch\ntiếp."}]'::jsonb, '[{"jp": "Đoạn 1", "vi": ""}, {"jp": "(1) 方言は、かつて「標準語を話せない恥ずかしいもの」として、学校で使用を禁", "vi": "じられた時 代もあった。 → Đã có thời phương ngữ bị coi là ''thứ đáng xấu hổ của người không nói được tiếng chuẩn'' và bị cấm dùng ở trường học."}, {"jp": "(2) 地方から都会に出てきた若者の中には、言葉のなまりをからかわれ、故郷の言葉を封印し", "vi": "た人も少なくないという［1］。 → Nghe nói không ít người trẻ từ địa phương lên thành phố bị trêu chọc vì giọng nói và đã niêm phong tiếng quê mình. Đoạn 2"}, {"jp": "(3) ところが近年、方言を見直す動きが各地で広がっている。", "vi": "Thế nhưng những năm gần đây, phong trào nhìn nhận lại phương ngữ đang lan rộng khắp nơi."}, {"jp": "(4) テレビドラマや漫画で方言を話す登場人物が人気を集め、若者の間では、あえて方言を使", "vi": "うことが「かわいい」「親 しみやすい」と受 け止 められるように［2］なった。 → Các nhân vật nói phương ngữ trong phim truyền hình và truyện tranh được yêu thích, và trong giới trẻ việc cố ý dùng phương ngữ đã trở nên được xem là ''dễ thương'', ''gần gũi''."}, {"jp": "(5) 地方自治体の中には、方言を観光の資源として積極的に活用しているところもある。", "vi": "Một số chính quyền địa phương còn tích cực tận dụng phương ngữ như một nguồn tài nguyên du lịch. Đoạn 3"}, {"jp": "(6) 方言には、標準語では表しきれない微妙な感情や、その土地の暮らしの知恵が込", "vi": "められて いる。 → Trong phương ngữ chứa đựng những cảm xúc tinh tế mà tiếng chuẩn không diễn đạt hết, cùng trí tuệ sinh hoạt của vùng đất đó."}, {"jp": "(7) 例えば、雪国には雪の状態を細かく言い分ける言葉が数多く存在する。", "vi": "Chẳng hạn, ở xứ tuyết có rất nhiều từ để phân biệt tỉ mỉ trạng thái của tuyết."}, {"jp": "(8) これは、雪とともに生きてきた人々にとって、その違いが生活に直結する重要な情報だっ", "vi": "たからにほかならない［3］。 → Điều này không gì khác là vì đối với những người sống cùng tuyết, sự khác biệt đó là thông tin quan trọng gắn liền trực tiếp với cuộc sống. Đoạn 4"}, {"jp": "(9) 一つの方言が消えるということは、単に言葉が一つなくなるだけのことではない［4］。", "vi": "Việc một phương ngữ biến mất không chỉ đơn giản là mất đi một ngôn ngữ."}, {"jp": "(10) そこに住む人々が長い年月をかけて培ってきた、ものの見方や文化そのものが失われるこ", "vi": "とを意味する。 → Nó còn có nghĩa là mất đi chính cách nhìn sự vật và văn hóa mà người dân nơi đó đã vun đắp qua năm tháng dài."}, {"jp": "(11) 標準語が全国に広まった今だからこそ［5］、方言の価値を改めて見つめ直す必要があるの", "vi": "ではないだろうか。 → Chính vì bây giờ tiếng chuẩn đã phổ biến khắp cả nước, phải chăng chúng ta cần nhìn nhận lại giá trị của phương ngữ?"}]'::jsonb) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, passage=EXCLUDED.passage, questions=EXCLUDED.questions, sentences=EXCLUDED.sentences;
INSERT INTO grammar_n1_reading (id, title, passage, questions, sentences) VALUES (4, '手書きの手紙  —  Lá thư viết tay', '手書きの手紙
先日、引っ越しの準備をしていると、押し入れの奥から古い箱が出てきた。開けてみると、
学生時代に友人たちからもらった手紙が、束になって入っていた。懐かしさのあまり、私は片付
けの手を止め、一通ずつ読み返さず 1 いられなかった。
丁寧な字もあれば、急いで書いたらしい乱
れた字もある。便箋の端に描かれた小さなイラス
トや、何度も書き直した跡を見る 2 、書いた友人の顔や、その頃の出来事が鮮
やかによみがえっ
てきた。
今では、連絡を取るのにメールやSNS を使うのが当たり前になった。送ればすぐに相手に届
き、返事も数分で返ってくる。便利なこと 3 、私自身、手紙を書くことはほとんどなくなってし
まった。しかし、画面の上に並ぶ文字は、どれも同じ形をしている。そこには、書き手の迷いや、
相手を思いながらペンを走らせた時間の痕跡は残らない。
手書きの手紙が人の心を打つのは、文字そのもの 4 、そこに込
められた手間と時間が伝わる
からだろう。今年の年末は、久しぶりに友人たちに手紙を書いてみよう 5 。', '[{"slot": 1, "options": ["とも", "じまい", "には", "して"], "correct_option": 3, "answer_text": "には", "explanation": "Mẫu 「～ずにはいられない」 (không thể không …) diễn tả cảm xúc không kìm được, hợp với 「懐かし\nさのあまり」. 「ずともいられない」 và 「ずじまいいられない」 sai ngữ pháp; 「ずしていられない」\nkhông phải mẫu đúng."}, {"slot": 2, "options": ["ばかりに", "につけ", "かたわら", "ものの"], "correct_option": 2, "answer_text": "につけ", "explanation": "Mỗi khi nhìn thấy A thì cảm xúc, kỷ niệm B tự nhiên trỗi dậy, nên dùng 「につけ」. 「ばかりに」 dẫn đến\nkết quả xấu; 「かたわら」 là làm song song hai việc kéo dài; 「ものの」 là nghịch tiếp."}, {"slot": 3, "options": ["はおろか", "をよそに", "にひきかえ", "もさることながら"], "correct_option": 2, "answer_text": "この上ないが", "explanation": "「～ことこの上ない」 nghĩa là ''không gì hơn, vô cùng'' (便利なことこの上ない = tiện lợi vô cùng). 「に\nすぎない」 hạ thấp, mâu thuẫn với câu trước; 「を禁\nじ得\nない」 đi với danh từ cảm xúc; 「を余儀\nなく\nされる」 đi với danh từ hành động."}, {"slot": 4, "options": ["ものか", "かと思う", "までもない", "ずにはすまない"], "correct_option": 4, "answer_text": "もさることながら", "explanation": "Công nhận A (nét chữ) nhưng nhấn mạnh B (công sức và thời gian) còn quan trọng hơn, sắc thái tích cực,\nnên dùng 「もさることながら」. 「はおろか」 cần vế sau phủ định; 「をよそに」 là phớt lờ; 「にひき\nかえ」 là so sánh hai đối tượng đối lập."}, {"slot": 5, "options": [], "correct_option": 2, "answer_text": "かと思う", "explanation": "「V ようかと思う」 diễn tả dự định còn đang cân nhắc, hợp với câu kết nhẹ nhàng của bài tùy bút. 「も\nのか」 là phủ định mạnh; 「までもない」 và 「ずにはすまない」 không đi sau thể ý chí."}]'::jsonb, '[{"jp": "Đoạn 1", "vi": ""}, {"jp": "(1) 先日、引っ越しの準備をしていると、押し入れの奥から古い箱が出てきた。", "vi": "Hôm trước, khi đang chuẩn bị chuyển nhà, tôi tìm thấy một chiếc hộp cũ trong góc tủ âm tường."}, {"jp": "(2) 開けてみると、学生時代に友人たちからもらった手紙が、束になって入っていた。", "vi": "Mở ra thì thấy những lá thư bạn bè gửi cho tôi thời sinh viên được buộc thành từng xấp."}, {"jp": "(3) 懐かしさのあまり、私は片付けの手を止め、一通ずつ読み返さずには［1］いられなかっ", "vi": "た。 → Vì quá đỗi hoài niệm, tôi dừng tay dọn dẹp và không thể không đọc lại từng lá một. Đoạn 2"}, {"jp": "(4) 丁寧な字もあれば、急いで書いたらしい乱", "vi": "れた字もある。 → Có lá viết chữ nắn nót, cũng có lá chữ nguệch ngoạc như được viết vội."}, {"jp": "(5) 便箋の端に描かれた小さなイラストや、何度も書き直した跡を見るにつけ［2］、書いた友", "vi": "人の顔や、その頃の出来事が鮮 やかによみがえってきた。 → Mỗi lần nhìn những hình vẽ nhỏ ở góc giấy viết thư, hay những vết viết đi viết lại nhiều lần, gương mặt người bạn và những chuyện ngày ấy lại hiện về rõ nét. Đoạn 3"}, {"jp": "(6) 今では、連絡を取るのにメールやSNS を使うのが当たり前になった。", "vi": "Ngày nay, dùng email hay mạng xã hội để liên lạc đã trở thành điều đương nhiên."}, {"jp": "(7) 送ればすぐに相手に届き、返事も数分で返ってくる。", "vi": "Gửi đi là đến tay người nhận ngay, hồi âm cũng chỉ mất vài phút."}, {"jp": "(8) 便利なことこの上ないが［3］、私自身、手紙を書くことはほとんどなくなってしまった。", "vi": "Tiện lợi thì không gì bằng, nhưng chính tôi cũng gần như không còn viết thư nữa."}, {"jp": "(9) しかし、画面の上に並ぶ文字は、どれも同じ形をしている。", "vi": "Thế nhưng những con chữ xếp trên màn hình thì cái nào cũng cùng một hình dạng."}, {"jp": "(10) そこには、書き手の迷いや、相手を思いながらペンを走らせた時間の痕跡は残らない。", "vi": "Ở đó không còn lưu lại dấu vết của sự ngập ngừng của người viết, hay khoảng thời gian họ vừa nghĩ về người nhận vừa đưa bút. Đoạn 4"}, {"jp": "(11) 手書きの手紙が人の心を打つのは、文字そのものもさることながら［4］、そこに込", "vi": "められ た手間と時間が伝わるからだろう。 → Lá thư viết tay chạm đến lòng người, có lẽ là vì nét chữ thì đã đành, nhưng hơn thế là công sức và thời gian gửi gắm trong đó được truyền đến người nhận."}, {"jp": "(12) 今年の年末は、久しぶりに友人たちに手紙を書いてみようかと思う［5］。", "vi": "Cuối năm nay, tôi đang nghĩ hay là thử viết thư cho bạn bè sau bao lâu không viết."}]'::jsonb) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, passage=EXCLUDED.passage, questions=EXCLUDED.questions, sentences=EXCLUDED.sentences;
INSERT INTO grammar_n1_reading (id, title, passage, questions, sentences) VALUES (5, '雑談', '雑談
の効用
「仕事中に雑談
をするのは無駄だ」と考える人は少なくない。確かに、限られた時間の中で
成果
を上げなければならない以上、仕事に関係のない話は控
えるべきだ 1 考え方にも一理ある。
ところが、ある企業が社員同士の会話を調査したところ、意外な結果が明らかになった。
雑談
の多いチーム 2 、仕事の生産性が高い傾向が見られたのだ。雑談
を通して、メンバーはお互
いの性格や得意なことを自然に知るようになる。その結果、困ったときに気軽
に助けを求めたり、
意見を言い合ったりしやすくなるというのである。
最近は在宅勤務
が広がり、同僚と顔を合わせる機会が減った。用件
だけを伝えるメッセージ
のやり取りは効率
的である 3 、ちょっとした相談がしにくくなったと感じる人も多いという。そ
こで、オンライン上にあえて雑談
のための時間を設
ける会社も出てきている。
雑談
は、一見
すると仕事の役に立たない無駄な時間に思える。しかし、人と人との間に信頼
関係を築く上で、雑談
ほど大切なもの 4 。効率
ばかりを追い求める 5 、私たちは、こうした「無
駄」の価値を見落
としてはいないだろうか。', '[{"slot": 1, "options": ["として", "とはいえ", "という", "とあって"], "correct_option": 3, "answer_text": "という", "explanation": "Cần từ nối nội dung suy nghĩ với danh từ 「考え方」: 「A というN」 (cách nghĩ rằng A). 「として」 là\n''với tư cách''; 「とはいえ」 là nghịch tiếp; 「とあって」 chỉ lý do trong hoàn cảnh đặc biệt."}, {"slot": 2, "options": ["さえ", "ほど", "なり", "すら"], "correct_option": 2, "answer_text": "ほど", "explanation": "Mẫu 「N ほど」 (càng … càng) diễn tả mối tương quan: nhóm càng nói chuyện phiếm nhiều thì năng suất\ncàng cao. 「さえ」 và 「すら」 nêu ví dụ cực đoan; 「なり」 dùng để liệt kê lựa chọn."}, {"slot": 3, "options": ["以上", "あまり", "上で", "反面"], "correct_option": 4, "answer_text": "反面", "explanation": "Nêu hai mặt đối lập của cùng một sự việc (hiệu quả và khó hỏi ý kiến), nên dùng 「反面」 (mặt khác).\n「以上」 là ''một khi đã''; 「あまり」 là ''vì quá …''; 「上で」 là ''sau khi / trong việc''."}, {"slot": 4, "options": ["はない", "もある", "にすぎない", "とは限らない"], "correct_option": 1, "answer_text": "はない", "explanation": "Mẫu 「N ほど～ものはない」 (không có gì … bằng N) nhấn mạnh tầm quan trọng của chuyện phiếm, hợp\nvới 「しかし」 đảo chiều lập luận. 「もある」 không đi với 「ほど」; 「にすぎない」 và 「とは限らな\nい」 ngược ý."}, {"slot": 5, "options": ["ばかりか", "あまり", "一方で", "からには"], "correct_option": 2, "answer_text": "あまり", "explanation": "「V あまり」 nghĩa là ''vì quá … nên (dẫn đến kết quả không tốt)''. Mải mê chạy theo hiệu quả dẫn đến bỏ\nqua giá trị của ''lãng phí'', nên chọn 「あまり」. 「ばかりか」 là ''không chỉ''; 「一方で」 là đối lập; 「から\nには」 cần vế sau là ý chí hoặc nghĩa vụ.\nPHỤ LỤC. BẢNG TỔNG HỢP 130 MẪU NGỮ PHÁP N1\nSTT\nNgữ pháp\nNghĩa\nNhóm\nNhóm 1: Thời điểm – Liên tiếp – Bối cảnh  時間・時点\n～が早\nいか\nVừa mới … thì lập tức …\n～や否\nや／～や\nVừa … thì ngay lập tức …\n～なり\nVừa … xong là liền …\n～そばから\nVừa … xong thì lại …\n～てからというもの\nKể từ khi … thì (đã thay đổi hẳn)\n～を皮切\nりに(して)\nBắt đầu từ … rồi tiếp nối, lan rộng\n～を限\nりに\nKể từ … sẽ chấm dứt / Dốc hết (sức)\n～をもって\n(1) Lấy mốc … (2) Bằng, với (phương tiện)\n～にあって\nTrong (hoàn cảnh, thời đại, cương vị) …\n～につけ\n(1) Mỗi khi … là lại … (2) Dù … hay … đều\nNhóm 2: Không chỉ… mà còn – Song song – Kết hợp  付加・並行\n～もさることながら\nA thì đã đành, nhưng B còn hơn thế\n～はおろか\nĐừng nói A, ngay cả B cũng (không) …\n～にとどまらず\nKhông chỉ dừng lại ở … mà còn lan rộng\nただ～のみならず\nKhông chỉ đơn thuần … mà còn …\nひとり～だけでなく\nKhông chỉ riêng … (mà cả tập thể)\n～と相\nまって\nKết hợp với …, cộng hưởng với …\n～かたがた\nNhân tiện …, đồng thời để …\n～かたわら\nBên cạnh (công việc chính), còn làm …\n～がてら\nNhân tiện …, tranh thủ …\n～にもまして\nHơn cả …\nNhóm 3: Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê  極端な例・強調・例示\n～すら／～ですら\nNgay cả … (cũng)\n～だに\nChỉ cần … thôi cũng đã … / ngay cả … cũng không\n～たりとも\nDù chỉ một … cũng không …\n～にして\n(1) Phải là … mới (2) Ngay cả … (3) Vừa là … (4)\nChỉ trong …\n～からある／～からする／～\nからの\nĐến tận …, có tới …\n一～として～ない\nKhông một … nào\n～であれ～であれ\nDù là A hay B thì cũng … / Dù là … đi nữa\n～なり～なり\n… hay … gì đó (đưa ra lựa chọn)\nSTT\nNgữ pháp\nNghĩa\nNhóm\n～といい～といい\nCả A lẫn B (đều) …\n～といわず～といわず\nKhông kể A hay B, tất cả đều …\nNhóm 4: Giới hạn – Đặc trưng – Tư cách – Chủ đề  限定・特徴・立場・話題\n～をおいて(～ない)\nNgoài … ra thì không có (ai/cái gì) …\n～ならでは(の)\nChỉ có ở … mới có / đặc trưng của …\n～きっての\nNhất trong (phạm vi) …\n～に限\nったことではない\nKhông chỉ riêng … (mà nơi khác cũng vậy)\n～たる(もの)\nĐã là … (ở cương vị đó) thì phải …\n～ともなると／～ともなれば\nKhi đã đến (mức, vị trí, thời điểm) … thì đương\nnhiên …\n～なりに／～なりの\nTheo cách của …, tương xứng với …\n～あっての\nCó … thì mới có …\n～をもってすれば／～をもっ\nてしても\nNếu dùng … thì (làm được) / Dù dùng … cũng\n(không được)\n～ときたら\nNói đến … thì (thật là …)\nNhóm 5: Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan  基準・根拠・範囲・関連\n～に即\nして／～に即\nした\nPhù hợp với …, bám sát …\n～にのっとって\nTuân theo, căn cứ vào (quy tắc, truyền thống)\n～を踏\nまえて\nDựa trên, trên cơ sở … (rồi tiến hành bước tiếp)\n～に照\nらして\nĐối chiếu với …, xét theo …\n～に準\nじて\nTheo, căn cứ, tương đương với …\n～いかんで(は)／～いかんだ\nTùy thuộc vào …, tùy theo …\n～いかんにかかわらず\nBất kể … như thế nào\n～に至\nるまで\nCho đến tận …\n～にかかわる\nẢnh hưởng đến, liên quan nghiêm trọng đến …\n～を機\nに\nNhân dịp …, lấy … làm bước ngoặt\nNhóm 6: Nguyên nhân – Lý do – Mục đích  原因・理由・目的\n～ばこそ\nChính vì … nên mới …\n～とあって\nVì là … (hoàn cảnh đặc biệt) nên …\n～ゆえ(に)／～ゆえの\nVì, do …\n～こととて\nVì là … nên (mong thông cảm)\n～手前\nVì (đã nói, đã làm) … nên (giữ thể diện) phải …\n～ではあるまいし\nCó phải là … đâu mà …\nSTT\nNgữ pháp\nNghĩa\nNhóm\n～だけのことはある\nQuả là xứng đáng, không hổ danh là …\n～べく\nĐể …, nhằm …\n～んがため(に)\nNhằm mục đích …, để mà …\n～にかこつけて\nLấy cớ …, viện cớ …\nNhóm 7: Điều kiện – Giả định  条件・仮定\n～とあれば\nNếu là (vì) … thì (sẵn sàng) …\n～ものなら\nNếu có thể … thì (muốn) …\n～(よ)うものなら\nNếu lỡ … thì (hậu quả tồi tệ)\n～なくして(は)\nNếu không có … thì không thể …\n～なしに(は)／～なしでは\n(1) Mà không … (2) Nếu không có … thì không …\n～が最後\n／～たら最後\nMột khi đã … thì (không thể cứu vãn)\n～ならいざ知\nらず\nNếu là … thì đã đành (không nói làm gì), chứ …\n～ばそれまでだ\nNếu … thì mọi thứ coi như vô ích / chấm hết\n～が～なら\nA như vậy thì B cũng như vậy (cha nào con nấy)\n～た日\nには\nNếu mà … thì (sẽ khốn đốn)\nNhóm 8: Nghịch tiếp – Nhượng bộ  逆接・譲歩\n～といえども\nDù là … đi nữa thì cũng …\n～とはいえ\nDù nói là …, nhưng thực tế …\n～たところで\nDù có … đi nữa thì cũng (vô ích)\n～とて\nDù là … / Ngay cả … cũng\n～ものを\nGiá mà … thì đã … vậy mà\n～と思\nいきや\nCứ tưởng là … ai ngờ …\n～(よ)うが／～(よ)うと\nDù có … thì cũng (không liên quan)\n～(よ)うが～まいが\nDù có … hay không … thì cũng\n～ないまでも\nDù không đến mức … thì ít nhất cũng …\n～にしたところで／～にした\nって\nNgay cả … (thì cũng vậy)\nNhóm 9: Bất chấp – Gác lại – Đối lập  無視・不問・対比\n～をものともせず(に)\nKhông hề nao núng trước …, bất chấp …\n～をよそに\nPhớt lờ …, mặc kệ …\n～をおして\nBất chấp (bệnh tật, phản đối), cố …\n～を顧\nみず\nKhông màng đến (nguy hiểm, bản thân) …\n～もそこそこに\nLàm … qua loa, vội vã rồi …\n～はさておき\nTạm gác … sang một bên\nSTT\nNgữ pháp\nNghĩa\nNhóm\n～ならまだしも\nNếu là … thì còn chấp nhận được, chứ …\n～にひきかえ\nTrái ngược với …, so với … thì\n～とは裏腹\nに\nTrái ngược với …\n～を差\nし置\nいて\nBỏ qua, vượt mặt (người/việc lẽ ra phải ưu tiên)\nNhóm 10: Dáng vẻ – Trạng thái – Khuynh hướng  様子・状態・傾向\n～んばかりに\nNhư thể sắp …, gần như …\n～とばかりに\nNhư muốn nói rằng …\n～ともなく／～ともなしに\nKhông có chủ ý …, vô tình …\n～ながらに(して)\nTrong khi vẫn …, ngay từ khi …\n～ずくめ\nToàn là …\n～まみれ\nLấm lem, dính đầy …\n～めく\nCó vẻ như …, mang dáng dấp …\n～じみる\nCó vẻ như …, nhuốm …\n～きらいがある\nCó khuynh hướng …, hay …\n～始末\nだ\nRốt cuộc đến mức …, kết cục là …\nNhóm 11: Cảm xúc mạnh – Mức độ cực điểm – Tất yếu  感情・極限・不可避\n～極\nまる／～極\nまりない\nVô cùng …, hết sức …\n～の至\nり\nVô cùng …, hết sức …\n～の極\nみ\nĐỉnh điểm của …, cực kỳ …\n～てやまない\nLuôn luôn …, không ngừng (mong, yêu …)\n～を禁\nじ得\nない\nKhông thể kìm nén …\n～といったらない\n… không gì bằng, hết chỗ nói\n～てはばからない\nKhông ngần ngại …, thẳng thừng …\n～ずにはおかない\nChắc chắn sẽ …, nhất định …\n～ずにはすまない\nKhông thể không …, buộc phải …\n～を余儀\nなくされる／～を\n余儀\nなくさせる\nBuộc phải …, đành phải …\nNhóm 12: Đánh giá – Phán đoán – Không cần thiết  評価・判断・不必要\n～までもない\nKhông cần phải …, chẳng cần …\n～には及\nばない\n(1) Không cần phải … (2) Không bằng …\n～にはあたらない\nKhông đáng để …, chẳng có gì đáng …\n～に足\nる／～に足\nりない\nĐáng để … / Không đáng để …\nSTT\nNgữ pháp\nNghĩa\nNhóm\n～に堪\nえる／～に堪\nえない\n(1) Đáng để … (2) Không thể chịu nổi … (3) Vô\ncùng (cảm xúc)\n～てしかるべきだ\nLẽ ra phải …, đáng lẽ đương nhiên …\n～べくもない\nHoàn toàn không thể …\n～ないものでもない\nCũng không phải là không …\n～までだ／～までのことだ\n(1) Chỉ còn cách … (2) Chỉ là … mà thôi\n～でなくてなんだろう\nNếu không phải … thì là gì? (chính là …)\nNhóm 13: Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt  禁止・結末・文語的表現\n～まじき\nKhông được phép …, không thể chấp nhận được\n～べからず／～べからざる\nCấm …, không được …\n～ずじまい\nRốt cuộc đã không …\n～が関\nの山\nNhiều lắm cũng chỉ … là cùng\n～とは\n… mà lại … (thật bất ngờ)\n～ごとき／～ごとく\nNhư là …, giống như …\n～たるや\nNói đến … thì (thật đáng kinh ngạc)\n～ずとも\nDù không … cũng (được)\n～ことなしに\n(1) Mà không … (2) Nếu không … thì không thể …\n～ではすまされない\nKhông thể cho qua chỉ bằng …\nTHÔNG TIN LIÊN HỆ\nFacebook: https://www.facebook.com/tiengnhathqm/\nChúc bạn ôn luyện hiệu quả và chinh phục N1!"}]'::jsonb, '[{"jp": "Đoạn 1", "vi": ""}, {"jp": "(1) 「仕事中に雑談", "vi": "をするのは無駄だ」と考える人は少なくない。 → Không ít người cho rằng ''nói chuyện phiếm trong giờ làm là lãng phí''."}, {"jp": "(2) 確かに、限られた時間の中で成果", "vi": "を上げなければならない以上、仕事に関係のない話は控 えるべきだという［1］考え方にも一理ある。 → Quả thật, một khi đã phải tạo ra kết quả trong thời gian có hạn thì cách nghĩ rằng nên hạn chế những câu chuyện không liên quan đến công việc cũng có phần đúng. Đoạn 2"}, {"jp": "(3) ところが、ある企業が社員同士の会話を調査したところ、意外な結果が明らかになった。", "vi": "Thế nhưng, khi một doanh nghiệp khảo sát các cuộc trò chuyện giữa nhân viên với nhau, một kết quả bất ngờ đã được làm rõ."}, {"jp": "(4) 雑談", "vi": "の多いチームほど［2］、仕事の生産性が高い傾向が見られたのだ。 → Đó là nhóm nào càng nói chuyện phiếm nhiều thì càng có xu hướng năng suất làm việc cao."}, {"jp": "(5) 雑談", "vi": "を通して、メンバーはお互いの性格や得意なことを自然に知るようになる。 → Thông qua chuyện phiếm, các thành viên tự nhiên biết được tính cách và sở trường của nhau."}, {"jp": "(6) その結果、困ったときに気軽", "vi": "に助けを求めたり、意見を言い合ったりしやすくなるという のである。 → Kết quả là khi gặp khó khăn, họ dễ dàng nhờ giúp đỡ và trao đổi ý kiến với nhau hơn. Đoạn 3"}, {"jp": "(7) 最近は在宅勤務", "vi": "が広がり、同僚と顔を合わせる機会が減った。 → Gần đây làm việc tại nhà trở nên phổ biến, cơ hội gặp mặt đồng nghiệp đã giảm đi."}, {"jp": "(8) 用件", "vi": "だけを伝えるメッセージのやり取りは効率 的である反面［3］、ちょっとした相談がし にくくなったと感じる人も多いという。 → Trao đổi tin nhắn chỉ truyền đạt công việc tuy hiệu quả, nhưng mặt khác nghe nói nhiều người cảm thấy khó hỏi ý kiến những chuyện nhỏ hơn."}, {"jp": "(9) そこで、オンライン上にあえて雑談", "vi": "のための時間を設 ける会社も出てきている。 → Vì thế, đã xuất hiện những công ty cố ý dành ra thời gian để nói chuyện phiếm trên môi trường trực tuyến. Đoạn 4"}, {"jp": "(10) 雑談", "vi": "は、一見 すると仕事の役に立たない無駄な時間に思える。 → Chuyện phiếm thoạt nhìn có vẻ là khoảng thời gian lãng phí, chẳng giúp ích gì cho công việc."}, {"jp": "(11) しかし、人と人との間に信頼関係を築く上で、雑談", "vi": "ほど大切なものはない［4］。 → Nhưng trong việc xây dựng lòng tin giữa người với người, không có gì quan trọng bằng chuyện phiếm."}, {"jp": "(12) 効率", "vi": "ばかりを追い求めるあまり［5］、私たちは、こうした「無駄」の価値を見落 としては いないだろうか。 → Phải chăng vì quá mải mê chạy theo hiệu quả mà chúng ta đã bỏ qua giá trị của những thứ ''lãng phí'' như thế này?"}]'::jsonb) ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, passage=EXCLUDED.passage, questions=EXCLUDED.questions, sentences=EXCLUDED.sentences;