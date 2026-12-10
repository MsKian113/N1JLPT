UPDATE grammar_n1_quiz SET question='彼女は電話を切る（  ）、部屋を飛び出していった。', options='["次第", "が早", "いか", "うちに"]'::jsonb, correct_option=2, completed_sentence='いか彼女は電話を切るが早いか、部屋を飛び出していった。', translation='Cô ấy vừa cúp máy là lao ra khỏi phòng.', explanation='Vế sau là hành động thực tế đã xảy ra ngay lập tức, nên chọn 「が早
いか」. 「次第」 đi với
V ます và vế sau là ý chí hướng tương lai; 「うちに」 nghĩa là ''trong lúc''; 「以来」 phải đi với V て.' WHERE id=1;
UPDATE grammar_n1_quiz SET question='合格者の番号が張り出される（  ）、受験生たちが一斉に掲示板に駆け寄った。', options='["以来", "そばから", "につけ", "からというもの"]'::jsonb, correct_option=4, completed_sentence='や合格者の番号が張り出されるや否や、受験生たちが一斉に掲示板に駆け寄った。', translation='Số báo danh người đỗ vừa được dán lên, các thí sinh đồng loạt chạy ùa đến bảng thông báo.', explanation='B là phản ứng tức thì trước A, chủ ngữ hai vế khác nhau, nên 「や否
や」 phù hợp. 「そばか
ら」 dùng cho việc lặp lại; 「につけ」 vế sau là cảm xúc; 「からというもの」 phải đi với V て và vế sau
là trạng thái kéo dài.' WHERE id=2;
UPDATE grammar_n1_quiz SET question='母は私の顔を見る（  ）、「どうしたの、その髪！」と叫んだ。', options='["や否", "や", "なり", "をもって"]'::jsonb, correct_option=1, completed_sentence='母は私の顔を見るなり、「どうしたの、その髪！」と叫んだ。', translation='Mẹ vừa thấy mặt tôi liền hét lên: ''Tóc con làm sao thế kia!''.', explanation='Cùng chủ ngữ (mẹ), hành động sau mang tính bất ngờ, nên chọn 「なり」. 「をもって」 và
「を皮切
りに」 đi với danh từ; 「にあって」 chỉ hoàn cảnh.' WHERE id=3;
UPDATE grammar_n1_quiz SET question='いくら注意しても、うちの子は叱られた（  ）同じいたずらを繰り返す。', options='["を皮切", "りに", "にあって", "を限"]'::jsonb, correct_option=3, completed_sentence='いくら注意しても、うちの子は叱られたそばから同じいたずらを繰り返す。', translation='Dù nhắc nhở bao nhiêu, con tôi vừa bị mắng xong là lại tái diễn trò nghịch cũ.', explanation='Việc lặp đi lặp lại, lời mắng trở nên vô ích, nên chọn 「そばから」. 「なり」 chỉ dùng cho một
lần và vế sau thường là hành động bất ngờ chứ không mang nghĩa lặp; 「を限
りに」 đi với danh từ chỉ
thời gian; 「ものの」 là nghịch tiếp.' WHERE id=4;
UPDATE grammar_n1_quiz SET question='犬を飼い始めて（  ）、父は毎朝欠かさず散歩に出かけるようになった。', options='["りに", "ものの", "そばから", "なり"]'::jsonb, correct_option=3, completed_sentence='犬を飼い始めてからというもの、父は毎朝欠かさず散歩に出かけるようになった。', translation='Kể từ khi bắt đầu nuôi chó, bố tôi đi dạo mỗi sáng không bỏ buổi nào.', explanation='Mốc A gây ra thay đổi kéo dài (ようになった), nên chọn 「からというもの」. 「からには」
là ''một khi đã … thì phải''; 「以上」 không đi với V て; 「からして」 là ''ngay từ … đã''.' WHERE id=5;
UPDATE grammar_n1_quiz SET question='大阪での講演会を（  ）、彼は全国各地で講演活動を行った。', options='["からには", "以上", "からというもの", "からして"]'::jsonb, correct_option=1, completed_sentence='りに大阪での講演会を皮切りに、彼は全国各地で講演活動を行った。', translation='Mở đầu bằng buổi diễn thuyết ở Osaka, ông ấy đã đi diễn thuyết khắp cả nước.', explanation='A là điểm khởi đầu của chuỗi hoạt động cùng loại lan rộng, nên chọn 「を皮切
りに」. 「を限
りに」 chỉ mốc chấm dứt; 「をよそに」 là ''phớt lờ''; 「をもって」 chỉ mốc thời gian hoặc phương tiện,
không mang nghĩa ''khởi đầu rồi lan ra''.' WHERE id=6;
UPDATE grammar_n1_quiz SET question='長年ご愛顧いただきましたが、当店は本日を（  ）閉店させていただきます。', options='["皮切", "りに", "限りに", "よそに"]'::jsonb, correct_option=4, completed_sentence='長年ご愛顧いただきましたが、当店は本日を限りに閉店させていただきます。', translation='Cảm ơn quý khách đã ủng hộ trong nhiều năm qua, cửa hàng chúng tôi xin phép đóng cửa kể từ hôm nay.', explanation='Lấy hôm nay làm mốc chấm dứt, vế sau là 閉店, nên chọn 「を限
りに」. 「を皮切
りに」 là
khởi đầu; 「を問
わず」 là không phân biệt; 「をよそに」 là phớt lờ.' WHERE id=7;
UPDATE grammar_n1_quiz SET question='以上（  ）、本日の説明会を終了いたします。', options='["もって", "皮切", "りに", "問わず"]'::jsonb, correct_option=2, completed_sentence='以上をもちまして、本日の説明会を終了いたします。', translation='Với những nội dung trên, chúng tôi xin kết thúc buổi giới thiệu hôm nay.', explanation='「以上をもちまして」 là cách nói cố định trong thông báo kết thúc trang trọng. 「以上を限
り
に」 không tự nhiên vì 「以上」 không phải mốc thời gian; 「にあって」 chỉ hoàn cảnh; 「にかけて」
chỉ phạm vi ''từ … đến …''.' WHERE id=8;
UPDATE grammar_n1_quiz SET question='戦時下（  ）も、人々は文化を楽しむ心を失わなかった。', options='["よそに", "限りに", "を限", "りに"]'::jsonb, correct_option=1, completed_sentence='戦時下にあっても、人々は文化を楽しむ心を失わなかった。', translation='Ngay cả trong thời chiến, con người vẫn không đánh mất tâm hồn thưởng thức văn hóa.', explanation='Nhấn mạnh hoàn cảnh đặc biệt và nghịch tiếp ''dù ở trong đó vẫn …'', nên chọn 「にあって
も」. 「にとって」 là ''đối với''; 「にかけて」 là phạm vi; 「について」 là ''về''.' WHERE id=9;
UPDATE grammar_n1_quiz SET question='古いアルバムを見る（  ）、亡くなった祖父のことが思い出される。', options='["をもちまして", "にあって", "にかけて", "にあって"]'::jsonb, correct_option=4, completed_sentence='古いアルバムを見るにつけ、亡くなった祖父のことが思い出される。', translation='Mỗi lần xem cuốn album cũ, tôi lại nhớ đến người ông đã mất.', explanation='Vế sau là cảm xúc tự phát, lặp lại mỗi lần, nên chọn 「につけ」. 「なり」, 「や否
や」, 「が
早
いか」 đều chỉ một lần và vế sau là hành động chứ không phải cảm xúc tự phát.' WHERE id=10;
UPDATE grammar_n1_quiz SET question='この映画は、ストーリー（  ）、映像の美しさが観客を魅了している。', options='["はおろか", "がてら", "もさることながら", "にとどまらず"]'::jsonb, correct_option=3, completed_sentence='この映画は、ストーリーもさることながら、映像の美しさが観客を魅了している。', translation='Bộ phim này, cốt truyện thì đã đành, vẻ đẹp của hình ảnh còn làm khán giả say mê.', explanation='Công nhận cốt truyện nhưng nhấn mạnh vẻ đẹp hình ảnh, ngữ cảnh tích cực, nên chọn 「も
さることながら」. 「はおろか」 cần vế sau phủ định, tiêu cực; 「がてら」 là nhân tiện; 「にとどまら
ず」 nói về phạm vi lan rộng, không hợp với ''cốt truyện''.' WHERE id=11;
UPDATE grammar_n1_quiz SET question='足を骨折して、走ること（  ）、歩くことさえできない。', options='["もさることながら", "はおろか", "にとどまらず", "かたわら"]'::jsonb, correct_option=2, completed_sentence='足を骨折して、走ることはおろか、歩くことさえできない。', translation='Bị gãy chân nên đừng nói là chạy, ngay cả đi bộ cũng không được.', explanation='Vế sau có 「さえ」 và phủ định, mức độ tăng dần, nên chọn 「はおろか」. 「もさることな
がら」 dùng trong đánh giá tích cực; 「にとどまらず」 nói về phạm vi; 「かたわら」 là làm song song.' WHERE id=12;
UPDATE grammar_n1_quiz SET question='彼の研究は、医学の分野（  ）、工学にも大きな影響を与えた。', options='["にあって", "にとどまらず", "にもまして", "をおいて"]'::jsonb, correct_option=2, completed_sentence='彼の研究は、医学の分野にとどまらず、工学にも大きな影響を与えた。', translation='Nghiên cứu của ông ấy không chỉ dừng lại ở lĩnh vực y học mà còn ảnh hưởng lớn đến cả ngành kỹ thuật.', explanation='Phạm vi ảnh hưởng vượt ra ngoài y học, vế sau có 「にも」, nên chọn 「にとどまらず」.
「にあって」 là trong hoàn cảnh; 「にもまして」 là so sánh hơn; 「をおいて」 cần vế sau phủ định
''không ai khác ngoài''.' WHERE id=13;
UPDATE grammar_n1_quiz SET question='高齢化は、（  ）地方のみならず、都市部でも深刻な問題になっている。', options='["たとえ", "よもや", "ただ", "いかに"]'::jsonb, correct_option=3, completed_sentence='高齢化は、ただ地方のみならず、都市部でも深刻な問題になっている。', translation='Già hóa dân số không chỉ ở các địa phương mà cả ở đô thị cũng đang trở thành vấn đề nghiêm trọng.', explanation='Cấu trúc cố định 「ただ～のみならず」. 「たとえ」 đi với 「ても」; 「よもや」 đi với phủ
định suy đoán ''chắc không''; 「いかに」 đi với 「ても／ようと」.' WHERE id=14;
UPDATE grammar_n1_quiz SET question='地球温暖化は（  ）一国の問題ではなく、人類全体の課題である。', options='["ひとり", "ただちに", "まして", "あえて"]'::jsonb, correct_option=1, completed_sentence='地球温暖化はひとり一国の問題ではなく、人類全体の課題である。', translation='Hiện tượng nóng lên toàn cầu không phải là vấn đề của riêng một quốc gia mà là thách thức của cả nhân loại.', explanation='「ひとり～の問題ではない」 = không phải vấn đề của riêng …. 「ただちに」 là ''ngay lập
tức''; 「まして」 là ''huống chi''; 「あえて」 là ''dám, cố tình''.' WHERE id=15;
UPDATE grammar_n1_quiz SET question='料理のおいしさが夜景の美しさ（  ）、そのレストランは恋人たちに大人気だ。', options='["をよそに", "にひきかえ", "はおろか", "と相"]'::jsonb, correct_option=4, completed_sentence='まって料理のおいしさが夜景の美しさと相まって、そのレストランは恋人たちに大人気だ。', translation='Món ăn ngon cộng hưởng với cảnh đêm đẹp, nhà hàng đó rất được các cặp đôi yêu thích.', explanation='Hai yếu tố cộng hưởng tạo ra kết quả, nên chọn 「と相
まって」. 「をよそに」 là phớt lờ;
「にひきかえ」 là đối lập; 「はおろか」 cần vế sau phủ định.' WHERE id=16;
UPDATE grammar_n1_quiz SET question='先日のお礼（  ）、近いうちにお宅へ伺うつもりです。', options='["まって", "かたわら", "かたがた", "ながらに"]'::jsonb, correct_option=2, completed_sentence='先日のお礼かたがた、近いうちにお宅へ伺うつもりです。', translation='Tôi định sớm ghé thăm nhà anh, nhân tiện để cảm ơn về hôm trước.', explanation='「お礼かたがた伺う」 là cách nói trang trọng cố định. 「かたわら」 dùng cho hai hoạt động
kéo dài; 「ながらに」 là ''trong trạng thái''; 「そばから」 là việc lặp lại.' WHERE id=17;
UPDATE grammar_n1_quiz SET question='兄は銀行に勤める（  ）、週末は地元の子どもたちにサッカーを教えている。', options='["そばから", "がてら", "なり", "かたがた"]'::jsonb, correct_option=4, completed_sentence='兄は銀行に勤めるかたわら、週末は地元の子どもたちにサッカーを教えている。', translation='Anh trai tôi bên cạnh công việc ở ngân hàng, cuối tuần còn dạy bóng đá cho trẻ em địa phương.', explanation='Việc chính (làm ngân hàng) và việc phụ (dạy bóng đá) đều kéo dài, nên chọn 「かたわら」.
「がてら」 và 「かたがた」 chỉ dùng cho một lần ''nhân tiện''; 「なり」 là ''vừa … liền''.' WHERE id=18;
UPDATE grammar_n1_quiz SET question='天気もいいし、散歩（  ）、郵便局で手紙を出してこよう。', options='["かたわら", "がてら", "かたわら", "からして"]'::jsonb, correct_option=1, completed_sentence='天気もいいし、散歩がてら、郵便局で手紙を出してこよう。', translation='Trời cũng đẹp, mình đi dạo rồi tiện thể ra bưu điện gửi thư.', explanation='Đi dạo và tiện làm thêm việc khác, văn nói thân mật, nên chọn 「がてら」. 「かたわら」 cho
hoạt động kéo dài; 「からして」 là ''ngay từ … đã''; 「なりに」 là ''theo cách của''.' WHERE id=19;
UPDATE grammar_n1_quiz SET question='戦を前に、選手たちはいつ（  ）厳しい練習に取り組んでいる。', options='["なりに", "10 決勝", "はおろか", "にとどまらず"]'::jsonb, correct_option=3, completed_sentence='決勝戦を前に、選手たちはいつにもまして厳しい練習に取り組んでいる。', translation='Trước trận chung kết, các tuyển thủ đang tập luyện khắc nghiệt hơn mọi khi.', explanation='Cụm cố định 「いつにもまして」 = hơn mọi khi. Ba lựa chọn còn lại không kết hợp được với
「いつ」.' WHERE id=20;
UPDATE grammar_n1_quiz SET question='彼は毎日忙しくて、ゆっくり食事をする時間（  ）ないらしい。', options='["なり", "だに", "すら", "からの"]'::jsonb, correct_option=3, completed_sentence='彼は毎日忙しくて、ゆっくり食事をする時間すらないらしい。', translation='Hình như anh ấy bận đến mức ngay cả thời gian thong thả ăn một bữa cũng không có.', explanation='Nêu ví dụ cực đoan kèm vế sau phủ định, nên chọn 「すら」. 「だに」 chỉ đi với một số động
từ (想像する…); 「なり」 không dùng ở vị trí này; 「からの」 dùng với con số lớn.' WHERE id=21;
UPDATE grammar_n1_quiz SET question='大切な家族を失うなんて、考える（  ）恐ろしい。', options='["だに", "たりとも", "なり", "であれ"]'::jsonb, correct_option=1, completed_sentence='大切な家族を失うなんて、考えるだに恐ろしい。', translation='Mất đi người thân yêu ư, chỉ nghĩ thôi đã thấy sợ.', explanation='Kết hợp cố định 「考えるだに恐ろしい」 = chỉ nghĩ thôi đã thấy sợ. 「たりとも」 đi với ''một
+ đơn vị đếm''; 「なり」 nghĩa là ''vừa … liền''; 「であれ」 đi với danh từ.' WHERE id=22;
UPDATE grammar_n1_quiz SET question='本番まであと三日だ。一日（  ）練習を休むわけにはいかない。', options='["にして", "であれ", "からある", "たりとも"]'::jsonb, correct_option=4, completed_sentence='本番まであと三日だ。一日たりとも練習を休むわけにはいかない。', translation='Còn ba ngày nữa là đến buổi biểu diễn chính thức. Dù một ngày cũng không thể nghỉ tập.', explanation='''Một + đơn vị đếm'' cùng vế sau phủ định thể hiện ý chí, nên chọn 「たりとも」. 「にして」
không mang nghĩa này; 「であれ」 là ''dù là''; 「からある」 nhấn mạnh số lượng lớn.' WHERE id=23;
UPDATE grammar_n1_quiz SET question='と呼ばれた彼（  ）はじめて完成させることができたのだ。', options='["この大作は、天才", "ですら", "にして", "として"]'::jsonb, correct_option=2, completed_sentence='この大作は、天才と呼ばれた彼にしてはじめて完成させることができたのだ。', translation='Tác phẩm đồ sộ này phải là người được gọi là thiên tài như ông ấy mới hoàn thành được.', explanation='Cấu trúc 「N にしてはじめて」 = phải là N mới …. 「ですら」 là ''ngay cả'', không đi với 「は
じめて」; 「として」 là ''với tư cách''; 「なり」 không đi với danh từ theo nghĩa này.' WHERE id=24;
UPDATE grammar_n1_quiz SET question='そのレストランのコース料理は、一人5 万円（  ）そうだ。', options='["なり", "からする", "からある", "からの"]'::jsonb, correct_option=1, completed_sentence='そのレストランのコース料理は、一人5 万円からするそうだ。', translation='Nghe nói suất ăn theo set của nhà hàng đó có giá tới 5 vạn yên một người.', explanation='Nhấn mạnh giá tiền lớn, nên dùng 「からする」. 「からある」 dùng cho kích thước, trọng
lượng; 「からの」 thường đứng trước danh từ chỉ người; 「からして」 là ''ngay từ … đã''.' WHERE id=25;
UPDATE grammar_n1_quiz SET question='驚いたことに、クラスの誰一人（  ）その答えを知らなかった。', options='["からして", "たりとも", "すら", "にして"]'::jsonb, correct_option=4, completed_sentence='驚いたことに、クラスの誰一人としてその答えを知らなかった。', translation='Đáng ngạc nhiên là không một ai trong lớp biết câu trả lời đó.', explanation='Miêu tả sự thật khách quan với 「誰一人」, nên dùng 「として」. 「誰一人たりとも」 thiên
về ý chí, cấm đoán, không hợp với câu kể sự thật; 「すら」 và 「にして」 không đi với 「誰一人」 theo
nghĩa này.' WHERE id=26;
UPDATE grammar_n1_quiz SET question='理由が何（  ）、無断欠勤は認められない。', options='["として", "なり", "といい", "であれ"]'::jsonb, correct_option=3, completed_sentence='理由が何であれ、無断欠勤は認められない。', translation='Dù lý do là gì đi nữa, việc nghỉ làm không xin phép là không được chấp nhận.', explanation='Cụm 「何であれ」 = dù là gì đi nữa. 「なり」 dùng để gợi ý lựa chọn; 「といい」 phải đi
thành cặp và dùng để đánh giá; 「にして」 không hợp nghĩa.' WHERE id=27;
UPDATE grammar_n1_quiz SET question='一人で悩んでいないで、先輩に相談する（  ）、専門家に聞く（  ）してみたらどうですか。', options='["にして", "とも・とも", "なり・なり", "といい・といい"]'::jsonb, correct_option=2, completed_sentence='一人で悩んでいないで、先輩に相談するなり、専門家に聞くなりしてみたらどうですか。', translation='Đừng phiền muộn một mình nữa, thử hỏi ý kiến đàn anh hay hỏi chuyên gia gì đó xem sao?', explanation='Đưa ra lựa chọn trong lời khuyên, có 「～してみたらどうですか」, nên chọn 「なり～なり」.
「といい～といい」 dùng để đánh giá; 「であれ」 đi với danh từ; 「とも～とも」 không phải mẫu này.' WHERE id=28;
UPDATE grammar_n1_quiz SET question='このホテルは、サービス（  ）料理（  ）、文句のつけようがない。', options='["であれ・であれ", "といわず・といわず", "といい・といい", "なり・なり"]'::jsonb, correct_option=2, completed_sentence='このホテルは、サービスといい料理といい、文句のつけようがない。', translation='Khách sạn này, cả dịch vụ lẫn đồ ăn đều không có gì để chê.', explanation='Xét các khía cạnh để đánh giá tổng thể (khen), nên chọn 「といい～といい」. 「といわず～
といわず」 miêu tả trạng thái bao trùm khắp nơi chứ không dùng để đánh giá; 「なり～なり」 dùng để
gợi ý.' WHERE id=29;
UPDATE grammar_n1_quiz SET question='大掃除を手伝った子どもたちは、手（  ）足（  ）、ほこりで真っ黒になっていた。', options='["にして・にして", "といい・といい", "であれ・であれ", "といわず・といわず"]'::jsonb, correct_option=3, completed_sentence='大掃除を手伝った子どもたちは、手といわず足といわず、ほこりで真っ黒になっていた。', translation='Bọn trẻ phụ dọn dẹp, chân tay chỗ nào cũng đen nhẻm bụi bặm.', explanation='Miêu tả trạng thái bao trùm toàn bộ (khắp người), nên chọn 「といわず～といわず」. 「とい
い～といい」 cần vế sau là đánh giá chủ quan của người nói; 「なり～なり」 là gợi ý lựa chọn.' WHERE id=30;
UPDATE grammar_n1_quiz SET question='を任せられるのは、田中さん（  ）ほかにいない。', options='["この難しい交渉", "をおいて", "ならでは", "にとどまらず"]'::jsonb, correct_option=1, completed_sentence='この難しい交渉を任せられるのは、田中さんをおいてほかにいない。', translation='Người có thể giao phó cuộc đàm phán khó khăn này thì ngoài anh Tanaka ra không còn ai khác.', explanation='Đi với 「ほかにいない」 và đánh giá cao, nên chọn 「をおいて」. 「ならでは」 đi với 「の
＋N」; 「にとどまらず」 là phạm vi; 「ときたら」 là chê.' WHERE id=31;
UPDATE grammar_n1_quiz SET question='の食材を使った、この地方（  ）料理を味わってください。', options='["ときたら", "地元", "きっての", "たる"]'::jsonb, correct_option=4, completed_sentence='地元の食材を使った、この地方ならではの料理を味わってください。', translation='Xin hãy thưởng thức món ăn đặc trưng chỉ vùng này mới có, được làm từ nguyên liệu địa phương.', explanation='Nét đặc trưng chỉ vùng này mới có, nên chọn 「ならではの」. 「きっての」 là ''nhất trong'';
「たる」 là tư cách; 「あっての」 là điều kiện tiên quyết.' WHERE id=32;
UPDATE grammar_n1_quiz SET question='彼女は社内（  ）英語の達人として知られている。', options='["あっての", "ならではの", "ならではの", "きっての"]'::jsonb, correct_option=2, completed_sentence='彼女は社内きっての英語の達人として知られている。', translation='Cô ấy được biết đến là người giỏi tiếng Anh nhất công ty.', explanation='''Nhất trong phạm vi công ty'', nên chọn 「きっての」. 「ならではの」 không đi với phạm vi 社
内 theo nghĩa ''nhất''; 「なりの」 là ''theo cách riêng''; 「たる」 là tư cách.' WHERE id=33;
UPDATE grammar_n1_quiz SET question='彼が約束を破るのは、今回（  ）。', options='["なりの", "たる", "をおいてない", "ならではだ"]'::jsonb, correct_option=4, completed_sentence='ったことではない彼が約束を破るのは、今回に限ったことではない。', translation='Anh ta thất hứa đâu phải chỉ lần này.', explanation='Sự việc tiêu cực không chỉ riêng lần này, nên chọn 「に限
ったことではない」. Ba lựa chọn
còn lại đều mang sắc thái khen hoặc tích cực.' WHERE id=34;
UPDATE grammar_n1_quiz SET question='医者（  ）者、患者の秘密を他人に話してはならない。', options='["あってのことだ", "に限", "ったことではない", "たる"]'::jsonb, correct_option=1, completed_sentence='医者たる者、患者の秘密を他人に話してはならない。', translation='Đã là bác sĩ thì không được kể bí mật của bệnh nhân cho người khác.', explanation='Cấu trúc 「N たる者」 nêu cương vị kèm vế sau ''không được''. 「ともなる」 không đi trực
tiếp với 「者」; 「なりの」 và 「きっての」 không hợp nghĩa.' WHERE id=35;
UPDATE grammar_n1_quiz SET question='大学4 年生（  ）、就職活動で忙しくなる。', options='["ともなる", "なりの", "きっての", "ならでは"]'::jsonb, correct_option=3, completed_sentence='大学4 年生ともなると、就職活動で忙しくなる。', translation='Đã là sinh viên năm 4 thì bận rộn với việc tìm việc làm.', explanation='Đến một giai đoạn đặc biệt thì có trạng thái tất yếu, nên chọn 「ともなると」. 「ときたら」
là chê; 「をおいて」 cần vế phủ định; 「ならでは」 là đặc trưng.' WHERE id=36;
UPDATE grammar_n1_quiz SET question='経験は浅いが、私は私（  ）精一杯努力してきたつもりだ。', options='["ときたら", "ともなると", "をおいて", "たるもの"]'::jsonb, correct_option=3, completed_sentence='経験は浅いが、私は私なりに精一杯努力してきたつもりだ。', translation='Kinh nghiệm còn ít, nhưng tôi nghĩ mình đã cố gắng hết sức theo cách của mình.', explanation='Thừa nhận hạn chế và cố gắng trong khả năng của mình, nên chọn 「なりに」. Các lựa chọn
khác không hợp nghĩa.' WHERE id=37;
UPDATE grammar_n1_quiz SET question='選手は、応援してくれるファン（  ）存在だ。', options='["あっての", "なりに", "ともなれば", "あっての"]'::jsonb, correct_option=1, completed_sentence='選手は、応援してくれるファンあっての存在だ。', translation='Tuyển thủ tồn tại được là nhờ có người hâm mộ cổ vũ.', explanation='Có A thì mới có B, nên chọn 「あっての」. 「ならではの」 là đặc trưng; 「きっての」 là nhất;
「をおいての」 không dùng theo cách này.' WHERE id=38;
UPDATE grammar_n1_quiz SET question='世界最高の技術（  ）、この問題を完全に解決するのは難しい。', options='["をおいての", "ならではの", "きっての", "をもってすれば"]'::jsonb, correct_option=4, completed_sentence='世界最高の技術をもってしても、この問題を完全に解決するのは難しい。', translation='Dù có dùng công nghệ tốt nhất thế giới thì cũng khó giải quyết triệt để vấn đề này.', explanation='Vế sau là ''khó'', nên chọn 「をもってしても」 (dù … cũng không). 「をもってすれば」 đi với
vế sau tích cực ''làm được''.' WHERE id=39;
UPDATE grammar_n1_quiz SET question='うちの夫（  ）、休みの日は一日中寝てばかりいる。', options='["ともなると", "にとどまらず", "をもってしても", "たるもの"]'::jsonb, correct_option=2, completed_sentence='うちの夫ときたら、休みの日は一日中寝てばかりいる。', translation='Nói đến chồng tôi thì ngày nghỉ chỉ toàn ngủ suốt cả ngày.', explanation='Nêu chủ đề kèm phàn nàn, nên chọn 「ときたら」. Các lựa chọn khác không mang chức
năng nêu chủ đề để chê.' WHERE id=40;
UPDATE grammar_n1_quiz SET question='この報告書は、事実に（  ）書かれていないので、信頼性に欠ける。', options='["即", "して", "かかわって", "至"]'::jsonb, correct_option=1, completed_sentence='してこの報告書は、事実に即して書かれていないので、信頼性に欠ける。', translation='Bản báo cáo này không được viết đúng theo sự thật nên thiếu độ tin cậy.', explanation='Đi với 「事実」 và mang nghĩa ''bám sát sự thật'', nên chọn 「に即
して」. 「に準
じて」 là
áp dụng tương đương với chuẩn; 「に至
るまで」 là phạm vi; 「にかかわって」 không hợp nghĩa.' WHERE id=41;
UPDATE grammar_n1_quiz SET question='大会では、選手全員がルールに（  ）、正々堂々と戦った。', options='["るまで", "準", "じて", "照らして"]'::jsonb, correct_option=4, completed_sentence='大会では、選手全員がルールにのっとって、正々堂々と戦った。', translation='Tại giải đấu, tất cả tuyển thủ đã thi đấu đường hoàng theo đúng luật.', explanation='Tuân thủ luật lệ khi hành động, nên chọn 「にのっとって」. 「に照
らして」 dùng để đối
chiếu nhằm phán đoán, không dùng cho hành động thi đấu.' WHERE id=42;
UPDATE grammar_n1_quiz SET question='前回の失敗を（  ）、今回は準備に十分な時間をかけた。', options='["至", "るまで", "かかわる", "のっとって"]'::jsonb, correct_option=3, completed_sentence='まえて前回の失敗を踏まえて、今回は準備に十分な時間をかけた。', translation='Trên cơ sở thất bại lần trước, lần này chúng tôi đã dành đủ thời gian chuẩn bị.', explanation='Lấy thất bại làm tiền đề để hành động tiếp, nên chọn 「を踏
まえて」. 「を機
に」 là ''nhân dịp''
(sự kiện); 「をよそに」 là phớt lờ; 「をもって」 là phương tiện, mốc thời gian.' WHERE id=43;
UPDATE grammar_n1_quiz SET question='社会の常識に（  ）考えれば、彼の行動は明らかに非常識だ。', options='["もって", "機に", "踏", "まえて"]'::jsonb, correct_option=2, completed_sentence='社会の常識に照らして考えれば、彼の行動は明らかに非常識だ。', translation='Xét theo lẽ thường của xã hội thì hành động của anh ta rõ ràng là bất thường.', explanation='Đối chiếu với chuẩn mực để phán đoán (明らかに非常識だ), nên chọn 「に照
らして」. 「に
のっとって」 dùng để hành động theo quy tắc chứ không dùng để phán đoán.' WHERE id=44;
UPDATE grammar_n1_quiz SET question='は、正社員に（  ）決められている。', options='["よそに", "準", "じて", "照らして"]'::jsonb, correct_option=2, completed_sentence='じて契約社員の待遇は、正社員に準じて決められている。', translation='Đãi ngộ của nhân viên hợp đồng được quy định tương đương với nhân viên chính thức.', explanation='Áp dụng tương đương lấy chuẩn là nhân viên chính thức, nên chọn 「に準
じて」. 「に即
し
て」 dùng với thực tế, sự thật; 「にかかわらず」 là ''bất kể''.' WHERE id=45;
UPDATE grammar_n1_quiz SET question='の結果（  ）、計画を大きく変更しなければならないかもしれない。', options='["至", "るまで", "のっとって", "契約社員の待遇"]'::jsonb, correct_option=3, completed_sentence='交渉の結果いかんでは、計画を大きく変更しなければならないかもしれない。', translation='Tùy vào kết quả đàm phán, có thể chúng tôi sẽ phải thay đổi kế hoạch đáng kể.', explanation='Kết quả phụ thuộc vào đàm phán, hàm ý khả năng bất lợi (かもしれない), nên chọn 「いかん
では」. 「いかんにかかわらず」 có nghĩa ngược lại là ''bất kể''.' WHERE id=46;
UPDATE grammar_n1_quiz SET question='理由の（  ）、無断で欠席した場合は単位を与えない。', options='["即", "して", "準", "じて"]'::jsonb, correct_option=1, completed_sentence='わず理由のいかんを問わず、無断で欠席した場合は単位を与えない。', translation='Bất kể lý do gì, trường hợp vắng mặt không xin phép sẽ không được cấp tín chỉ.', explanation='Kết quả không thay đổi dù lý do ra sao, nên chọn 「いかんを問
わず」. 「いかんで」 mang
nghĩa ngược lại ''tùy thuộc vào''.' WHERE id=47;
UPDATE grammar_n1_quiz SET question='彼女のこだわりは、服装から言葉遣い（  ）、あらゆる面に表れている。', options='["かかわらず", "至", "って", "交渉"]'::jsonb, correct_option=4, completed_sentence='るまで彼女のこだわりは、服装から言葉遣いに至るまで、あらゆる面に表れている。', translation='Sự kỹ tính của cô ấy thể hiện ở mọi mặt, từ trang phục cho đến cả cách ăn nói.', explanation='Cấu trúc 「A からB に至
るまで」 nhấn mạnh phạm vi trải rộng. Các lựa chọn khác không kết
hợp với 「から」.' WHERE id=48;
UPDATE grammar_n1_quiz SET question='ブレーキの故障は、乗客の命に（  ）重大な問題だ。', options='["いかんにかかわらず", "に至", "るまで", "いかんでは"]'::jsonb, correct_option=2, completed_sentence='ブレーキの故障は、乗客の命にかかわる重大な問題だ。', translation='Hỏng phanh là vấn đề nghiêm trọng liên quan đến tính mạng hành khách.', explanation='Đi với 「命」, ảnh hưởng nghiêm trọng, nên chọn 「にかかわる」. Ba lựa chọn còn lại không
kết hợp tự nhiên với 「命」.' WHERE id=49;
UPDATE grammar_n1_quiz SET question='を（  ）、田舎に移り住んで農業を始めた。', options='["を踏", "まえて", "いかんを問", "わず"]'::jsonb, correct_option=4, completed_sentence='定年退職を機に、田舎に移り住んで農業を始めた。', translation='Nhân dịp nghỉ hưu, tôi chuyển về quê sống và bắt đầu làm nông.', explanation='Lấy cột mốc làm cơ hội thay đổi, nên chọn 「を機
に」. 「を皮切
りに」 là khởi đầu của chuỗi
sự việc cùng loại; 「を限
りに」 là mốc chấm dứt; 「を踏
まえて」 là lấy làm tiền đề.' WHERE id=50;
UPDATE grammar_n1_quiz SET question='先生が厳しく指導するのは、学生のことを思え（  ）だ。', options='["ばこそ", "ゆえ", "こととて", "手前"]'::jsonb, correct_option=1, completed_sentence='先生が厳しく指導するのは、学生のことを思えばこそだ。', translation='Thầy hướng dẫn nghiêm khắc chính là vì nghĩ cho sinh viên.', explanation='Đi sau thể ば (思え) và nhấn mạnh lý do tích cực, nên chọn 「ばこそ」. Ba lựa chọn còn lại
không đi với thể ば.' WHERE id=51;
UPDATE grammar_n1_quiz SET question='今日は人気アイドルのコンサート（  ）、駅前は若者であふれていた。', options='["とあれば", "ではあるまいし", "とあって", "にかこつけて"]'::jsonb, correct_option=3, completed_sentence='今日は人気アイドルのコンサートとあって、駅前は若者であふれていた。', translation='Vì hôm nay là buổi hòa nhạc của thần tượng nổi tiếng nên khu trước ga tràn ngập người trẻ.', explanation='Hoàn cảnh đặc biệt dẫn đến tình trạng mà người nói quan sát thấy, nên chọn 「とあって」.
「とあれば」 là điều kiện; 「ではあるまいし」 dùng để trách móc.' WHERE id=52;
UPDATE grammar_n1_quiz SET question='彼は真面目である（  ）、人に誤解されることもある。', options='["ばこそ", "手前", "がゆえに", "とあって"]'::jsonb, correct_option=3, completed_sentence='彼は真面目であるがゆえに、人に誤解されることもある。', translation='Chính vì quá nghiêm túc nên anh ấy cũng hay bị người khác hiểu lầm.', explanation='「である＋がゆえに」 là kết hợp đúng ngữ pháp. 「ばこそ」 phải đi sau thể ば (であればこ
そ), không thể đứng sau 「である」; 「手前
」 là vì thể diện; 「とあって」 cần một hoàn cảnh đặc biệt
và vế sau là tình trạng quan sát được.' WHERE id=53;
UPDATE grammar_n1_quiz SET question='何分不慣れな（  ）、ご迷惑をおかけするかもしれませんが、よろしくお願いいたします。', options='["こととて", "手前", "ばこそ", "べく"]'::jsonb, correct_option=1, completed_sentence='何分不慣れなこととて、ご迷惑をおかけするかもしれませんが、よろしくお願いいたします。', translation='Vì chưa quen việc nên có thể sẽ gây phiền phức, rất mong được quý vị giúp đỡ.', explanation='Lý do kèm lời xin thông cảm, rất trang trọng, nên chọn 「こととて」. 「手前
」 là vì thể diện;
「ばこそ」 cần thể ば; 「べく」 là mục đích.' WHERE id=54;
UPDATE grammar_n1_quiz SET question='した（  ）、今さら諦めるわけにはいかない。', options='["「必ず合格する」と皆に宣言", "こととて", "とあって", "ゆえの"]'::jsonb, correct_option=4, completed_sentence='「必ず合格する」と皆に宣言した手前、今さら諦めるわけにはいかない。', translation='Vì đã tuyên bố với mọi người là ''nhất định sẽ đỗ'' nên giờ không thể bỏ cuộc được.', explanation='Đã lỡ nói trước mặt mọi người, vì thể diện nên phải làm tiếp, kèm 「わけにはいかない」, nên
chọn 「手前
」.' WHERE id=55;
UPDATE grammar_n1_quiz SET question='小学生（  ）、そんな簡単なことで泣くんじゃない。', options='["手前", "とあって", "ではあるまいし", "ならでは"]'::jsonb, correct_option=2, completed_sentence='小学生ではあるまいし、そんな簡単なことで泣くんじゃない。', translation='Có phải học sinh tiểu học đâu, đừng khóc vì chuyện đơn giản như thế.', explanation='Phủ nhận một trường hợp phi lý để trách móc, vế sau là mệnh lệnh, nên chọn 「ではあるま
いし」.' WHERE id=56;
UPDATE grammar_n1_quiz SET question='さすが10 年もパリで修業した（  ）。このケーキは本当に絶品だ。', options='["であればこそ", "だけのことはある", "とあって", "手前"]'::jsonb, correct_option=1, completed_sentence='さすが10 年もパリで修業しただけのことはある。このケーキは本当に絶品だ。', translation='Quả không hổ danh đã tu nghiệp ở Paris suốt 10 năm. Chiếc bánh này thật tuyệt hảo.', explanation='Có 「さすが」 và là đánh giá tích cực tương xứng với nỗ lực, nên chọn 「だけのことはあ
る」.' WHERE id=57;
UPDATE grammar_n1_quiz SET question='す（  ）、社長自ら海外へ出向いた。', options='["だ", "ばこそだ", "新しい市場を開拓", "んがため"]'::jsonb, correct_option=4, completed_sentence='新しい市場を開拓すべく、社長自ら海外へ出向いた。', translation='Để khai phá thị trường mới, đích thân giám đốc đã ra nước ngoài.', explanation='Có gốc 「す」 (từ する) nên đi với 「べく」 (すべく). 「んがため」 cần dạng 「せんがため」,
không phải 「すんがため」.' WHERE id=58;
UPDATE grammar_n1_quiz SET question='彼らは、ただ金を儲け（  ）、危険な商品を売り続けた。', options='["ばこそ", "こととて", "べく", "べく"]'::jsonb, correct_option=3, completed_sentence='彼らは、ただ金を儲けんがために、危険な商品を売り続けた。', translation='Chỉ để kiếm tiền, bọn họ đã tiếp tục bán những sản phẩm nguy hiểm.', explanation='Gốc 「儲け」 là dạng ない (儲けない), ghép với 「んがために」 thể hiện mục đích bất chấp.
「べく」 cần thể từ điển (儲けるべく).' WHERE id=59;
UPDATE grammar_n1_quiz SET question='（  ）、毎月のように海外旅行をしている。', options='["がゆえに", "んがために", "手前", "10 彼は取材"]'::jsonb, correct_option=2, completed_sentence='彼は取材にかこつけて、毎月のように海外旅行をしている。', translation='Anh ta lấy cớ đi lấy tin để tháng nào cũng đi du lịch nước ngoài.', explanation='Lấy công việc làm cái cớ cho việc đi chơi, nên chọn 「にかこつけて」.' WHERE id=60;
UPDATE grammar_n1_quiz SET question='愛する家族のため（  ）、どんな困難にも耐えてみせる。', options='["とあって", "とあれば", "ではあるまいし", "ならいざ知"]'::jsonb, correct_option=2, completed_sentence='愛する家族のためとあれば、どんな困難にも耐えてみせる。', translation='Nếu là vì gia đình yêu thương thì khó khăn nào tôi cũng sẽ chịu đựng được.', explanation='Điều kiện đặc biệt và sự sẵn sàng làm việc khó, nên chọn 「とあれば」. 「とあって」 nêu lý
do cho sự việc đã xảy ra; 「ならいざ知
らず」 dùng để đối lập và phê phán.' WHERE id=61;
UPDATE grammar_n1_quiz SET question='戻れる（  ）、10 年前に戻ってやり直したい。', options='["らず", "ようものなら", "が最後", "ものなら"]'::jsonb, correct_option=3, completed_sentence='戻れるものなら、10 年前に戻ってやり直したい。', translation='Nếu có thể quay lại, tôi muốn trở về 10 năm trước để làm lại.', explanation='Thể khả năng 「戻れる」 đi với 「ものなら」, vế sau là mong ước 「～たい」. 「ようもの
なら」 cần thể ý chí; 「が最後
」 và 「日には」 cần thể た.' WHERE id=62;
UPDATE grammar_n1_quiz SET question='あの課長に少しでも反論し（  ）、何時間も説教される。', options='["日には", "ようものなら", "たものなら", "ないことには"]'::jsonb, correct_option=1, completed_sentence='あの課長に少しでも反論しようものなら、何時間も説教される。', translation='Lỡ phản bác trưởng phòng đó dù chỉ một chút là bị giảng đạo hàng mấy tiếng.', explanation='Thể ý chí 「しよう」 cùng 「ものなら」 cảnh báo hậu quả tệ, nên chọn 「ようものなら」.' WHERE id=63;
UPDATE grammar_n1_quiz SET question='地域住民の理解（  ）、このプロジェクトを進めることはできない。', options='["てからというもの", "とあれば", "ならでは", "を機"]'::jsonb, correct_option=4, completed_sentence='地域住民の理解なくしては、このプロジェクトを進めることはできない。', translation='Không có sự thấu hiểu của người dân địa phương thì không thể tiến hành dự án này.', explanation='Nhấn mạnh điều kiện tiên quyết, vế sau phủ định, nên chọn 「なくしては」.' WHERE id=64;
UPDATE grammar_n1_quiz SET question='彼は何の連絡（  ）、会社を三日も休んだ。', options='["に", "なくしては", "なくして", "もなしに"]'::jsonb, correct_option=2, completed_sentence='彼は何の連絡もなしに、会社を三日も休んだ。', translation='Anh ta nghỉ làm ba ngày mà không hề liên lạc gì.', explanation='Nghĩa ''mà không có …'' (thiếu phép tắc), nên chọn 「(も)なしに」. 「なくして」 yêu cầu vế
sau phủ định ''không thể''.' WHERE id=65;
UPDATE grammar_n1_quiz SET question='この店のラーメンは、一度食べた（  ）、やみつきになってしまう。', options='["をおいて", "ならでは", "ものなら", "とあれば"]'::jsonb, correct_option=4, completed_sentence='この店のラーメンは、一度食べたが最後、やみつきになってしまう。', translation='Mì ramen ở quán này một khi đã ăn thử là nghiện luôn.', explanation='Một khi đã làm A thì chắc chắn dẫn đến B, nên chọn 「が最後
」 (đi với V た).' WHERE id=66;
UPDATE grammar_n1_quiz SET question='新入社員（  ）、ベテランの君がこんな初歩的なミスをするなんて。', options='["ばこそ", "が最後", "ならいざ知", "らず"]'::jsonb, correct_option=1, completed_sentence='らず新入社員ならいざ知らず、ベテランの君がこんな初歩的なミスをするなんて。', translation='Nhân viên mới thì không nói, chứ người kỳ cựu như cậu mà mắc lỗi sơ đẳng thế này thì thật là.', explanation='Đối lập ''A thì còn chấp nhận được, còn B thì không'', nên chọn 「ならいざ知
らず」.' WHERE id=67;
UPDATE grammar_n1_quiz SET question='どんなに立派な計画を立てても、実行しなけれ（  ）。', options='["とあって", "にして", "たる", "ばこそだ"]'::jsonb, correct_option=3, completed_sentence='どんなに立派な計画を立てても、実行しなければそれまでだ。', translation='Dù lập kế hoạch hoành tráng đến đâu mà không thực hiện thì cũng vô ích.', explanation='Có 「どんなに～ても」 và mang nghĩa mọi thứ trở nên vô nghĩa, nên chọn 「ばそれまでだ」.' WHERE id=68;
UPDATE grammar_n1_quiz SET question='親（  ）親なら、子も子だ。どちらも挨拶一つしない。', options='["ばかりだ", "ばそれまでだ", "ばいい", "は"]'::jsonb, correct_option=3, completed_sentence='親が親なら、子も子だ。どちらも挨拶一つしない。', translation='Cha nào con nấy. Cả hai đều không chào hỏi lấy một câu.', explanation='Thành ngữ cố định 「親が親なら子も子だ」.' WHERE id=69;
UPDATE grammar_n1_quiz SET question='こんな高い時計を壊し（  ）、弁償するのに何年かかるか分からない。', options='["も", "が", "で", "た日"]'::jsonb, correct_option=1, completed_sentence='にはこんな高い時計を壊した日には、弁償するのに何年かかるか分からない。', translation='Mà làm hỏng chiếc đồng hồ đắt thế này thì không biết bao năm mới đền nổi.', explanation='Giả định hậu quả tồi tệ trong văn nói, nên chọn 「た日
には」.' WHERE id=70;
UPDATE grammar_n1_quiz SET question='たとえ大臣（  ）、法律を破れば罰せられる。', options='["にして", "とあって", "ならでは", "といえども"]'::jsonb, correct_option=4, completed_sentence='たとえ大臣といえども、法律を破れば罰せられる。', translation='Dù có là bộ trưởng thì vi phạm pháp luật cũng sẽ bị trừng phạt.', explanation='Có 「たとえ」 và mang nghĩa ''dù là đối tượng đặc biệt thì cũng không ngoại lệ'', nên chọn
「といえども」.' WHERE id=71;
UPDATE grammar_n1_quiz SET question='合格した（  ）、まだ正式に入学が決まったわけではない。', options='["とあれば", "とはいえ", "ばこそ", "からには"]'::jsonb, correct_option=2, completed_sentence='合格したとはいえ、まだ正式に入学が決まったわけではない。', translation='Dù đã đỗ, nhưng việc nhập học vẫn chưa được quyết định chính thức.', explanation='Thừa nhận sự thật nhưng thực tế khác, nên chọn 「とはいえ」. 「からには」 cần vế sau là
ý chí hoặc nghĩa vụ.' WHERE id=72;
UPDATE grammar_n1_quiz SET question='今さら後悔した（  ）、時間は戻らない。', options='["ところで", "ものを", "と思", "いきや"]'::jsonb, correct_option=1, completed_sentence='今さら後悔したところで、時間は戻らない。', translation='Giờ có hối hận thì thời gian cũng không quay lại được.', explanation='Dù làm A cũng vô ích, nên chọn 「たところで」. 「たが最後
」 nghĩa là ''một khi đã … thì
không thể cứu vãn'', không hợp vế sau.' WHERE id=73;
UPDATE grammar_n1_quiz SET question='私（  ）、好きでこんな仕事をしているわけではない。', options='["が最後", "こととて", "ゆえに", "なりに"]'::jsonb, correct_option=4, completed_sentence='私とて、好きでこんな仕事をしているわけではない。', translation='Ngay cả tôi cũng đâu phải thích thú gì mà làm công việc này.', explanation='「私とて」 = ngay cả tôi cũng không ngoại lệ, vế sau là 「わけではない」. 「こととて」 là
lý do kèm xin lỗi.' WHERE id=74;
UPDATE grammar_n1_quiz SET question='一言相談してくれれば力になった（  ）、なぜ一人で抱え込んだのか。', options='["とて", "ものの", "ものなら", "ものを"]'::jsonb, correct_option=3, completed_sentence='一言相談してくれれば力になったものを、なぜ一人で抱え込んだのか。', translation='Nếu cậu chỉ cần hỏi tôi một câu thì tôi đã giúp rồi, sao lại ôm một mình như vậy?', explanation='Tiếc nuối, trách móc với cấu trúc 「～ば～たものを」, nên chọn 「ものを」. 「ものの」 là
nghịch tiếp về sự thật; 「ものなら」 là giả định; 「もので」 là lý do.' WHERE id=75;
UPDATE grammar_n1_quiz SET question='高級レストランだから高いだろうと（  ）、意外にも手頃な値段だった。', options='["もので", "思うと", "思", "いきや"]'::jsonb, correct_option=2, completed_sentence='いきや高級レストランだから高いだろうと思いきや、意外にも手頃な値段だった。', translation='Cứ tưởng nhà hàng cao cấp thì chắc đắt, ai ngờ giá lại phải chăng bất ngờ.', explanation='Có 「意外にも」, kết quả ngược với dự đoán, nên chọn 「と思
いきや」.' WHERE id=76;
UPDATE grammar_n1_quiz SET question='周りにどう思われ（  ）、自分の信じる道を進むつもりだ。', options='["思えば", "思うにつけ", "るまで", "ようと"]'::jsonb, correct_option=2, completed_sentence='周りにどう思われようと、自分の信じる道を進むつもりだ。', translation='Dù bị người xung quanh nghĩ thế nào đi nữa, tôi vẫn định đi theo con đường mình tin tưởng.', explanation='Có từ để hỏi 「どう」 và vế sau không thay đổi, nên chọn 「ようと」 (思われようと).' WHERE id=77;
UPDATE grammar_n1_quiz SET question='彼が賛成し（  ）、私はこの計画を実行するつもりだ。', options='["てこそ", "たら最後", "たところで", "ないまでも"]'::jsonb, correct_option=3, completed_sentence='彼が賛成しようがしまいが、私はこの計画を実行するつもりだ。', translation='Dù anh ấy có tán thành hay không, tôi vẫn định thực hiện kế hoạch này.', explanation='Hai khả năng đối lập (tán thành hay không) không ảnh hưởng đến kết quả, nên chọn 「よう
がしまいが」.' WHERE id=78;
UPDATE grammar_n1_quiz SET question='満点とは言わ（  ）、せめて80 点は取りたい。', options='["ようがしまいが", "たが最後", "ないまでも", "ないばかりか"]'::jsonb, correct_option=1, completed_sentence='満点とは言わないまでも、せめて80 点は取りたい。', translation='Không đến mức điểm tuyệt đối, nhưng ít nhất tôi cũng muốn được 80 điểm.', explanation='Có 「せめて」 và so sánh hai mức độ, nên chọn 「ないまでも」 (cấu trúc 「とは言わないま
でも」).' WHERE id=79;
UPDATE grammar_n1_quiz SET question='責任者の彼（  ）、こんな事態になるとは予想していなかっただろう。', options='["ずとも", "ずにはおかない", "たりとも", "ならでは"]'::jsonb, correct_option=4, completed_sentence='責任者の彼にしたところで、こんな事態になるとは予想していなかっただろう。', translation='Ngay cả anh ấy, người phụ trách, chắc cũng không lường trước được tình huống thế này.', explanation='Nêu một người cụ thể và nói họ cũng không ngoại lệ, nên chọn 「にしたところで」.' WHERE id=80;
UPDATE grammar_n1_quiz SET question='その選手は骨折（  ）、決勝戦に出場して見事に優勝した。', options='["をよそに", "をものともせず", "を差", "し置"]'::jsonb, correct_option=2, completed_sentence='その選手は骨折をものともせず、決勝戦に出場して見事に優勝した。', translation='Vận động viên đó không hề nao núng trước chấn thương gãy xương, đã thi đấu trận chung kết và giành chức vô địch ngoạn mục.', explanation='Vượt qua khó khăn, sắc thái khen ngợi, nên chọn 「をものともせず」. 「をよそに」 là phớt
lờ người khác, thường dùng để chê.' WHERE id=81;
UPDATE grammar_n1_quiz SET question='家族の心配（  ）、彼は一人で冬山に登った。', options='["いて", "にひきかえ", "をおいて", "はさておき"]'::jsonb, correct_option=4, completed_sentence='家族の心配をよそに、彼は一人で冬山に登った。', translation='Mặc kệ sự lo lắng của gia đình, anh ấy một mình leo núi mùa đông.', explanation='Phớt lờ sự lo lắng của người khác, nên chọn 「をよそに」.' WHERE id=82;
UPDATE grammar_n1_quiz SET question='社長は病（  ）、新製品の発表会に出席した。', options='["ならまだしも", "をよそに", "をおして", "をもって"]'::jsonb, correct_option=1, completed_sentence='社長は病をおして、新製品の発表会に出席した。', translation='Giám đốc gượng bệnh để tham dự buổi ra mắt sản phẩm mới.', explanation='Kết hợp cố định 「病をおして」 = cố gượng dù bệnh. 「を顧
みず」 thường đi với 危険・身
の安全, không đi với 病.' WHERE id=83;
UPDATE grammar_n1_quiz SET question='消防士は自らの危険（  ）、炎の中に飛び込んでいった。', options='["を顧", "みず", "を機", "に"]'::jsonb, correct_option=3, completed_sentence='みず消防士は自らの危険を顧みず、炎の中に飛び込んでいった。', translation='Người lính cứu hỏa không màng nguy hiểm cho bản thân, lao vào biển lửa.', explanation='Đi với 「危険」, nghĩa không màng đến nguy hiểm, nên chọn 「を顧
みず」.' WHERE id=84;
UPDATE grammar_n1_quiz SET question='彼は挨拶（  ）、すぐに仕事の話を始めた。', options='["をおいて", "にひきかえ", "を顧", "みず"]'::jsonb, correct_option=3, completed_sentence='彼は挨拶もそこそこに、すぐに仕事の話を始めた。', translation='Anh ấy chào hỏi qua loa rồi bắt đầu nói chuyện công việc ngay.', explanation='Làm A qua loa vì vội làm B, nên chọn 「もそこそこに」. 「はさておき」 là gác hẳn sang bên.' WHERE id=85;
UPDATE grammar_n1_quiz SET question='冗談（  ）、来月の旅行の計画を立てましょう。', options='["もそこそこに", "はさておき", "をよそに", "もそこそこに"]'::jsonb, correct_option=1, completed_sentence='冗談はさておき、来月の旅行の計画を立てましょう。', translation='Thôi đùa đủ rồi, hãy lập kế hoạch cho chuyến du lịch tháng sau nào.', explanation='Gác chuyện đùa sang bên để vào việc chính, nên chọn 「はさておき」.' WHERE id=86;
UPDATE grammar_n1_quiz SET question='学生（  ）、社会人がこんな基本的なマナーも知らないとは驚いた。', options='["ならまだしも", "はさておき", "もそこそこに", "を差"]'::jsonb, correct_option=4, completed_sentence='学生ならまだしも、社会人がこんな基本的なマナーも知らないとは驚いた。', translation='Sinh viên thì còn được, chứ người đi làm mà không biết phép lịch sự cơ bản thế này thì thật ngạc nhiên.', explanation='''A thì còn chấp nhận được, chứ B thì không'', nên chọn 「ならまだしも」.' WHERE id=87;
UPDATE grammar_n1_quiz SET question='まじめな姉（  ）、妹は遊んでばかりいる。', options='["し置", "いて", "をものともせず", "にひきかえ"]'::jsonb, correct_option=2, completed_sentence='まじめな姉にひきかえ、妹は遊んでばかりいる。', translation='Trái ngược với cô chị nghiêm túc, cô em chỉ toàn ham chơi.', explanation='So sánh hai người đối lập, nên chọn 「にひきかえ」. 「とは裏腹
に」 so sánh vẻ ngoài và
thực chất của cùng một đối tượng.' WHERE id=88;
UPDATE grammar_n1_quiz SET question='「大丈夫だよ」という言葉（  ）、彼の手は震えていた。', options='["とは裏腹", "に", "をよそに", "ならまだしも"]'::jsonb, correct_option=1, completed_sentence='に「大丈夫だよ」という言葉とは裏腹に、彼の手は震えていた。', translation='Trái với câu nói ''Không sao đâu'', tay anh ấy run lên.', explanation='Đối lập giữa lời nói và thực tế của cùng một người, nên chọn 「とは裏腹
に」.' WHERE id=89;
UPDATE grammar_n1_quiz SET question='経験豊富な先輩たち（  ）、入社2 年目の彼がリーダーに選ばれた。', options='["とは裏腹", "に", "にひきかえ", "ならまだしも"]'::jsonb, correct_option=4, completed_sentence='し置いて経験豊富な先輩たちを差し置いて、入社2 年目の彼がリーダーに選ばれた。', translation='Vượt mặt các đàn anh giàu kinh nghiệm, cậu ấy mới vào công ty năm thứ hai đã được chọn làm trưởng nhóm.', explanation='Bỏ qua những người lẽ ra phải được ưu tiên, nên chọn 「を差
し置
いて」.' WHERE id=90;
UPDATE grammar_n1_quiz SET question='コンサートが終わると、会場は割れ（  ）拍手に包まれた。', options='["とばかりの", "ともなしの", "んばかりの", "ながらの"]'::jsonb, correct_option=3, completed_sentence='コンサートが終わると、会場は割れんばかりの拍手に包まれた。', translation='Buổi hòa nhạc vừa kết thúc, hội trường ngập trong tràng pháo tay như muốn vỡ tung.', explanation='Gốc 「割れ」 là dạng ない của 割れる, ghép thành 「割れんばかりの」 (kết hợp cố định).
「とばかりの」 đi với câu trích dẫn.' WHERE id=91;
UPDATE grammar_n1_quiz SET question='彼は「待ってました」（  ）、勢いよく立ち上がった。', options='["んばかりに", "とばかりに", "ともなく", "ながらに"]'::jsonb, correct_option=2, completed_sentence='彼は「待ってました」とばかりに、勢いよく立ち上がった。', translation='Anh ta như thể ''chờ mãi rồi'', đứng phắt dậy đầy hăng hái.', explanation='Đi sau câu trích dẫn 「待ってました」, nên chọn 「とばかりに」.' WHERE id=92;
UPDATE grammar_n1_quiz SET question='電車の中で、聞く（  ）隣の人の会話を聞いていた。', options='["んばかりに", "ともなしに", "ながらに", "とばかりに"]'::jsonb, correct_option=2, completed_sentence='電車の中で、聞くともなしに隣の人の会話を聞いていた。', translation='Trên tàu điện, tôi vô tình nghe câu chuyện của người bên cạnh.', explanation='Cấu trúc lặp 「聞くともなしに聞く」 = nghe một cách vô thức.' WHERE id=93;
UPDATE grammar_n1_quiz SET question='オンライン授業なら、自宅に（  ）有名大学の講義が受けられる。', options='["いるともなく", "いんばかりに", "いながらにして", "いるとばかりに"]'::jsonb, correct_option=3, completed_sentence='オンライン授業なら、自宅にいながらにして有名大学の講義が受けられる。', translation='Nếu học trực tuyến thì ngồi ở nhà vẫn có thể nghe giảng của các trường đại học danh tiếng.', explanation='Giữ nguyên trạng thái ở nhà mà vẫn làm được việc khác, kết hợp cố định 「いながらにし
て」.' WHERE id=94;
UPDATE grammar_n1_quiz SET question='息子は大学に合格し、恋人もでき、今年はいいこと（  ）だ。', options='["ずくめ", "まみれ", "だらけ", "めいた"]'::jsonb, correct_option=1, completed_sentence='息子は大学に合格し、恋人もでき、今年はいいことずくめだ。', translation='Con trai tôi đỗ đại học, lại có người yêu, năm nay toàn chuyện tốt đẹp.', explanation='「いいことずくめ」 là kết hợp cố định, mang sắc thái tích cực. 「だらけ」 và 「まみれ」
thường tiêu cực.' WHERE id=95;
UPDATE grammar_n1_quiz SET question='畑仕事を終えた父は、全身泥（  ）だった。', options='["ずくめ", "めく", "じみ", "まみれ"]'::jsonb, correct_option=4, completed_sentence='畑仕事を終えた父は、全身泥まみれだった。', translation='Bố tôi làm đồng xong, toàn thân lấm lem bùn đất.', explanation='Bùn bám dính trên bề mặt, nên chọn 「泥まみれ」.' WHERE id=96;
UPDATE grammar_n1_quiz SET question='三月に入り、日差しもだんだん春（  ）きた。', options='["じみて", "めいて", "まみれて", "ずくめて"]'::jsonb, correct_option=2, completed_sentence='三月に入り、日差しもだんだん春めいてきた。', translation='Sang tháng Ba, ánh nắng cũng dần mang hơi xuân.', explanation='Kết hợp cố định 「春めく」 = chớm xuân, mang dấu hiệu của mùa xuân.' WHERE id=97;
UPDATE grammar_n1_quiz SET question='いい大人が、そんな子ども（  ）ことを言うものではない。', options='["めいた", "ずくめの", "まみれの", "じみた"]'::jsonb, correct_option=4, completed_sentence='いい大人が、そんな子どもじみたことを言うものではない。', translation='Người lớn đàng hoàng mà lại nói những lời trẻ con như thế thì không nên.', explanation='「子どもじみた」 mang sắc thái chê, nên chọn 「じみた」.' WHERE id=98;
UPDATE grammar_n1_quiz SET question='彼は他人の意見を聞かず、何でも一人で決めてしまう（  ）。', options='["きらいがある", "始末", "だ", "ずくめだ"]'::jsonb, correct_option=1, completed_sentence='彼は他人の意見を聞かず、何でも一人で決めてしまうきらいがある。', translation='Anh ấy có khuynh hướng không nghe ý kiến người khác mà tự mình quyết định mọi thứ.', explanation='Nói về khuynh hướng xấu, nên chọn 「きらいがある」. 「始末
だ」 cần một chuỗi diễn biến
dẫn đến kết cục tệ.' WHERE id=99;
UPDATE grammar_n1_quiz SET question='兄は仕事を次々に辞め、ついには親に借金を頼む（  ）。', options='["までもない", "きらいがある", "までだ", "始末"]'::jsonb, correct_option=3, completed_sentence='だ兄は仕事を次々に辞め、ついには親に借金を頼む始末だ。', translation='Anh trai tôi bỏ việc hết chỗ này đến chỗ khác, rốt cuộc còn hỏi vay tiền bố mẹ.', explanation='Có 「ついには」 và là kết cục tồi tệ sau một quá trình, nên chọn 「始末
だ」.' WHERE id=100;
UPDATE grammar_n1_quiz SET question='客に向かってあんな言葉を使うとは、失礼（  ）。', options='["の至", "りだ", "の極", "みだ"]'::jsonb, correct_option=3, completed_sentence='まりない客に向かってあんな言葉を使うとは、失礼極まりない。', translation='Dùng lời lẽ như thế với khách thì thật là vô cùng thất lễ.', explanation='Tính từ đuôi な 「失礼」 dạng gốc đi với 「極
まりない」. 「の至
り」 dùng cho cảm xúc
khiêm nhường; 「の極
み」 thường không đi với 「失礼」.' WHERE id=101;
UPDATE grammar_n1_quiz SET question='（  ）でございます。', options='["極", "まりない", "てやまない", "このような栄誉ある賞をいただき、光栄"]'::jsonb, correct_option=1, completed_sentence='りこのような栄誉ある賞をいただき、光栄の至りでございます。', translation='Được nhận giải thưởng vinh dự như thế này, tôi vô cùng vinh hạnh.', explanation='Kết hợp cố định 「光栄
の至
り」, dùng trong phát biểu trang trọng.' WHERE id=102;
UPDATE grammar_n1_quiz SET question='（  ）に達していた。', options='["の至", "り", "極まり", "に堪"]'::jsonb, correct_option=4, completed_sentence='み三日間一睡もせずに働き、疲労の極みに達していた。', translation='Làm việc ba ngày không ngủ, tôi đã mệt mỏi đến cực độ.', explanation='「疲労
の極
み」 là kết hợp tự nhiên; 「の至
り」 dùng cho cảm xúc khiêm nhường; 「極
まり
ない」 không đứng trước 「に」.' WHERE id=103;
UPDATE grammar_n1_quiz SET question='卒業生の皆さんの今後のご活躍を期待して（  ）。', options='["えない", "といったらない", "三日間一睡もせずに働き、疲労", "の至"]'::jsonb, correct_option=2, completed_sentence='卒業生の皆さんの今後のご活躍を期待してやみません。', translation='Tôi luôn kỳ vọng vào sự thành công sau này của các em tốt nghiệp.', explanation='Cảm xúc tích cực kéo dài, trang trọng trong diễn văn, nên chọn 「てやみません」.' WHERE id=104;
UPDATE grammar_n1_quiz SET question='になったと聞き、怒りを（  ）。', options='["り", "極", "まりない", "ずくめ"]'::jsonb, correct_option=1, completed_sentence='じ得なかった罪のない子どもたちが犠牲になったと聞き、怒りを禁じ得なかった。', translation='Nghe tin những đứa trẻ vô tội trở thành nạn nhân, tôi không kìm được cơn giận.', explanation='Cảm xúc trào dâng không kìm được, đi với danh từ 「怒り」, nên chọn 「を禁
じ得
ない」.' WHERE id=105;
UPDATE grammar_n1_quiz SET question='合格発表で自分の番号を見つけた時の嬉しさ（  ）。', options='["の極", "み", "はばかりません", "やみません"]'::jsonb, correct_option=4, completed_sentence='合格発表で自分の番号を見つけた時の嬉しさといったらなかった。', translation='Niềm vui lúc tìm thấy số báo danh của mình trên bảng kết quả thì không gì sánh bằng.', explanation='Nhấn mạnh mức độ cảm xúc cao không tả xiết, nên chọn 「といったらない」.' WHERE id=106;
UPDATE grammar_n1_quiz SET question='して（  ）。', options='["なりません", "おきません", "罪のない子どもたちが犠牲", "禁"]'::jsonb, correct_option=3, completed_sentence='彼は、自分こそが次期社長にふさわしいと公言してはばからない。', translation='Anh ta không ngần ngại tuyên bố công khai rằng chính mình mới là người xứng đáng làm giám đốc tiếp theo.', explanation='Đi với 「公言
して」, nói thẳng không e dè, nên chọn 「てはばからない」.' WHERE id=107;
UPDATE grammar_n1_quiz SET question='この小説は、読む者に生きる意味を考えさせ（  ）。', options='["じ得", "なかった", "余儀", "なくされた"]'::jsonb, correct_option=2, completed_sentence='この小説は、読む者に生きる意味を考えさせずにはおかない。', translation='Cuốn tiểu thuyết này chắc chắn khiến người đọc phải suy ngẫm về ý nghĩa cuộc sống.', explanation='Thể sai khiến 「考えさせ」 cùng nghĩa tác động tự nhiên lên người khác, nên chọn 「ずには
おかない」. 「ずにはすまない」 là nghĩa vụ xã hội.' WHERE id=108;
UPDATE grammar_n1_quiz SET question='大切な書類をなくしてしまったのだから、部長に報告せ（  ）だろう。', options='["はばからなかった", "極めた", "に堪", "えなかった"]'::jsonb, correct_option=2, completed_sentence='大切な書類をなくしてしまったのだから、部長に報告せずにはすまないだろう。', translation='Đã làm mất tài liệu quan trọng thì chắc không thể không báo cáo với trưởng ban.', explanation='Nghĩa vụ do hoàn cảnh, không làm không xong, nên chọn 「ずにはすまない」.' WHERE id=109;
UPDATE grammar_n1_quiz SET question='を（  ）。', options='["を余儀", "なくされた", "きらいがあった", "といったらなかった"]'::jsonb, correct_option=3, completed_sentence='なくされた記録的な大雨のため、多くの住民が避難を余儀なくされた。', translation='Do trận mưa lớn kỷ lục, nhiều người dân buộc phải đi sơ tán.', explanation='Hoàn cảnh bất khả kháng buộc phải làm, đi với 「避難
」, nên chọn 「を余儀
なくされた」.' WHERE id=110;
UPDATE grammar_n1_quiz SET question='彼が優れたリーダーであることは、言う（  ）。', options='["までもない", "にはあたらない", "べくもない", "には足りない"]'::jsonb, correct_option=1, completed_sentence='彼が優れたリーダーであることは、言うまでもない。', translation='Anh ấy là một nhà lãnh đạo xuất sắc, điều đó thì khỏi phải nói.', explanation='Cụm cố định 「言うまでもない」 = khỏi phải nói.' WHERE id=111;
UPDATE grammar_n1_quiz SET question='「駅までお送りしましょうか。」「いえ、近いですから、それには（  ）。」えませんびません', options='["あたりません", "堪", "足りません", "及"]'::jsonb, correct_option=4, completed_sentence='びません「駅までお送りしましょうか。」「いえ、近いですから、それには及びません。」', translation='''Để tôi đưa anh ra ga nhé.'' ''Không, gần thôi mà, không cần đâu ạ.''', explanation='Từ chối lịch sự lời đề nghị của người khác, nên chọn 「には及
ばない」.' WHERE id=112;
UPDATE grammar_n1_quiz SET question='彼の実力からすれば、今回の優勝は驚くに（  ）。', options='["及", "ばない", "あたらない", "堪"]'::jsonb, correct_option=2, completed_sentence='彼の実力からすれば、今回の優勝は驚くにあたらない。', translation='Xét theo thực lực của anh ấy thì chức vô địch lần này chẳng có gì đáng ngạc nhiên.', explanation='Kết hợp 「驚くにはあたらない」 = không đáng ngạc nhiên. 「に及
ばない」 là ''không cần''
hoặc ''không bằng''.' WHERE id=113;
UPDATE grammar_n1_quiz SET question='それは取る（  ）小さな問題だから、気にしなくていい。', options='["えない", "すぎない", "に堪", "えない"]'::jsonb, correct_option=4, completed_sentence='りないそれは取るに足りない小さな問題だから、気にしなくていい。', translation='Đó là vấn đề nhỏ vặt vãnh không đáng kể, không cần bận tâm đâu.', explanation='Thành ngữ 「取るに足
りない」 = không đáng kể.' WHERE id=114;
UPDATE grammar_n1_quiz SET question='は、あまりにひどくて見る（  ）ものだった。', options='["べくもない", "までもない", "に足", "りない"]'::jsonb, correct_option=1, completed_sentence='えないテレビで流れた事故の映像は、あまりにひどくて見るに堪えないものだった。', translation='Hình ảnh vụ tai nạn phát trên tivi khủng khiếp đến mức không thể xem nổi.', explanation='「見るに堪
えない」 = tệ đến mức không xem nổi.' WHERE id=115;
UPDATE grammar_n1_quiz SET question='されて（  ）。', options='["テレビで流れた事故の映像", "に堪", "えない", "に足"]'::jsonb, correct_option=3, completed_sentence='これほどの不正が明らかになったのだから、責任者は処分されてしかるべきだ。', translation='Sai phạm nghiêm trọng thế này đã bị phơi bày thì người chịu trách nhiệm đương nhiên phải bị xử lý.', explanation='Đi với bị động 「処分
されて」, mang nghĩa lẽ đương nhiên, nên chọn 「てしかるべきだ」.' WHERE id=116;
UPDATE grammar_n1_quiz SET question='幼かった私には、両親の苦労など知る（  ）。', options='["る", "までもない", "にあたらない", "これほどの不正が明らかになったのだから、責任者は処分"]'::jsonb, correct_option=3, completed_sentence='幼かった私には、両親の苦労など知るべくもなかった。', translation='Tôi khi còn nhỏ hoàn toàn không thể biết được nỗi vất vả của bố mẹ.', explanation='Kết hợp cố định 「知るべくもない」 = hoàn toàn không thể biết.' WHERE id=117;
UPDATE grammar_n1_quiz SET question='次第では、その仕事を引き受け（  ）。', options='["やまない", "はばからない", "しかるべきだ", "までだ"]'::jsonb, correct_option=1, completed_sentence='報酬次第では、その仕事を引き受けないものでもない。', translation='Tùy theo thù lao, tôi cũng không phải là không nhận công việc đó.', explanation='Khẳng định yếu, tùy điều kiện (次第では), nên chọn 「ないものでもない」.' WHERE id=118;
UPDATE grammar_n1_quiz SET question='誰も手伝ってくれないなら、一人でやる（  ）。', options='["までもなかった", "に足", "りなかった", "べくもなかった"]'::jsonb, correct_option=4, completed_sentence='誰も手伝ってくれないなら、一人でやるまでだ。', translation='Nếu không ai giúp thì tôi tự làm một mình là được.', explanation='V 辞書形＋「までだ」 = chỉ còn cách, thái độ quyết đoán.' WHERE id=119;
UPDATE grammar_n1_quiz SET question='見ず知らずの人のために命をかける。これが勇気（  ）。', options='["にあたらなかった", "報酬", "ないものでもない", "ずにはおかない"]'::jsonb, correct_option=2, completed_sentence='見ず知らずの人のために命をかける。これが勇気でなくてなんだろう。', translation='Liều mạng vì một người hoàn toàn xa lạ. Đây không phải là lòng dũng cảm thì là gì?', explanation='Câu hỏi tu từ khẳng định mạnh, nên chọn 「でなくてなんだろう」. 「にすぎない」 mang
nghĩa hạ thấp (''chỉ là'').' WHERE id=120;
UPDATE grammar_n1_quiz SET question='者にある（  ）行為だ。', options='["患者の個人情報を漏", "らすなど、医療従事", "まじき", "べからず"]'::jsonb, correct_option=1, completed_sentence='患者の個人情報を漏らすなど、医療従事者にあるまじき行為だ。', translation='Làm lộ thông tin cá nhân của bệnh nhân là hành vi không thể chấp nhận ở nhân viên y tế.', explanation='Cấu trúc cố định 「N にあるまじき行為
」. 「べからず」 không đứng trước danh từ (phải
dùng 「べからざる」).' WHERE id=121;
UPDATE grammar_n1_quiz SET question='健康は、幸せな人生に欠く（  ）ものである。', options='["べくもない", "ずじまいの", "まじき", "べくもない"]'::jsonb, correct_option=4, completed_sentence='健康は、幸せな人生に欠くべからざるものである。', translation='Sức khỏe là thứ không thể thiếu cho một cuộc sống hạnh phúc.', explanation='Kết hợp cố định 「欠
くべからざる」 = không thể thiếu, đứng trước danh từ.' WHERE id=122;
UPDATE grammar_n1_quiz SET question='旅行中は雨続きで、楽しみにしていた花火大会には行け（  ）だった。', options='["ずとも", "べからざる", "まじき", "ずとも"]'::jsonb, correct_option=3, completed_sentence='旅行中は雨続きで、楽しみにしていた花火大会には行けずじまいだった。', translation='Trong chuyến du lịch trời mưa liên tục, rốt cuộc tôi đã không đi được lễ hội pháo hoa mà mình mong chờ.', explanation='Rốt cuộc không làm được, kèm tiếc nuối, nên chọn 「ずじまい」.' WHERE id=123;
UPDATE grammar_n1_quiz SET question='練習不足の今のチームでは、一回戦を勝つのが（  ）だ。', options='["ずじまい", "べからず", "始末", "関"]'::jsonb, correct_option=2, completed_sentence='の山練習不足の今のチームでは、一回戦を勝つのが関の山だ。', translation='Với đội hình thiếu tập luyện hiện nay, nhiều lắm cũng chỉ thắng được vòng một.', explanation='Giới hạn tối đa có thể đạt được, nên chọn 「のが関
の山
だ」.' WHERE id=124;
UPDATE grammar_n1_quiz SET question='あんなに仲の良かった二人が離婚する（  ）、誰も想像していなかった。', options='["の山", "極み", "至り", "とて"]'::jsonb, correct_option=2, completed_sentence='あんなに仲の良かった二人が離婚するとは、誰も想像していなかった。', translation='Không ai tưởng tượng được hai người từng hạnh phúc như thế lại ly hôn.', explanation='Biểu lộ ngạc nhiên trước sự việc ngoài dự đoán, nên chọn 「とは」.' WHERE id=125;
UPDATE grammar_n1_quiz SET question='前回の会議で説明した（  ）、来月から新しいシステムを導入します。', options='["とは", "たるや", "ごとき", "ごとき"]'::jsonb, correct_option=3, completed_sentence='前回の会議で説明したごとく、来月から新しいシステムを導入します。', translation='Như đã giải thích trong cuộc họp lần trước, chúng tôi sẽ đưa hệ thống mới vào sử dụng từ tháng sau.', explanation='Đứng trước động từ, vai trò như 「ように」, nên chọn 「ごとく」. 「ごとき」 đứng trước
danh từ.' WHERE id=126;
UPDATE grammar_n1_quiz SET question='その滝の迫力（  ）、思わず言葉を失うほどだった。', options='["たるや", "ごとく", "とは", "たるや"]'::jsonb, correct_option=1, completed_sentence='その滝の迫力たるや、思わず言葉を失うほどだった。', translation='Sức mạnh của thác nước đó thì đến mức khiến người ta không thốt nên lời.', explanation='Nêu chủ đề để nhấn mạnh mức độ đáng kinh ngạc, nên chọn 「たるや」. 「たる」 phải đứng
trước danh từ.' WHERE id=127;
UPDATE grammar_n1_quiz SET question='長年一緒に働いてきたのだから、言わ（  ）、彼の考えていることは分かる。', options='["たる", "とて", "ごとき", "ずじまい"]'::jsonb, correct_option=4, completed_sentence='長年一緒に働いてきたのだから、言わずとも、彼の考えていることは分かる。', translation='Đã làm việc cùng nhau nhiều năm nên dù anh ấy không nói, tôi cũng hiểu anh ấy đang nghĩ gì.', explanation='Văn viết của 「言わなくても」, nên chọn 「ずとも」.' WHERE id=128;
UPDATE grammar_n1_quiz SET question='失敗を経験する（  ）、本当の成長はありえない。', options='["まじき", "んばかり", "ずとも", "ことから"]'::jsonb, correct_option=2, completed_sentence='失敗を経験することなしに、本当の成長はありえない。', translation='Không trải qua thất bại thì không thể có sự trưởng thành thật sự.', explanation='Không làm A thì không thể có B, vế sau phủ định, nên chọn 「ことなしに」. 「ことから」
chỉ căn cứ, lý do; 「までもなく」 là ''không cần đến''; 「ずとも」 phải đi với thể ない (経験せずとも) và
mang nghĩa ''dù không … vẫn được'', trái với vế sau.' WHERE id=129;
UPDATE grammar_n1_quiz SET question='これだけの損害を与えたのだから、「うっかりしていました」（  ）。', options='["ことなしに", "までもなく", "ずとも", "ずにはおかない"]'::jsonb, correct_option=4, completed_sentence='これだけの損害を与えたのだから、「うっかりしていました」ではすまされない。', translation='Đã gây thiệt hại đến mức này thì không thể cho qua chỉ bằng câu ''Tôi sơ ý quá''.', explanation='Không thể kết thúc chỉ bằng lời biện minh nhẹ nhàng, nên chọn 「ではすまされない」.' WHERE id=130;