// Hành Trình Hoa Hạ · nội dung trò chơi theo 3 trình độ (1 = HSK 1–2, 2 = HSK 3–4, 3 = HSK 5–6)
// Mọi chữ Hán đều tự soạn. Pinyin do build.cjs thêm vào, rồi soát tay (tools/hanh-trinh/soat-pinyin.txt).
const G = {};

/* 1 · Hữu Nghị Quan · Qua cửa khẩu (hội thoại): [câu người đối diện, nghĩa, đáp án đúng, nghĩa đáp án, sai1, sai2] */
G.hoithoai = {
  1: [
    ['你好！请给我你的护照。', 'Xin chào! Cho tôi xem hộ chiếu của bạn.', '好的，给您。', 'Vâng, gửi anh.', '我不喝茶。', '不客气。'],
    ['你是哪国人？', 'Bạn là người nước nào?', '我是越南人。', 'Tôi là người Việt Nam.', '我在学校。', '我二十岁。'],
    ['你来中国做什么？', 'Bạn đến Trung Quốc làm gì?', '我来旅游。', 'Tôi đến du lịch.', '我坐火车。', '今天星期一。'],
    ['你在中国住几天？', 'Bạn ở Trung Quốc mấy ngày?', '七天。', 'Bảy ngày.', '三个人。', '在北京。'],
    ['你住在哪儿？', 'Bạn ở đâu?', '我住在南宁的一家酒店。', 'Tôi ở một khách sạn tại Nam Ninh.', '我很好。', '我住了三天。'],
    ['这是你的包吗？', 'Đây là túi của bạn à?', '是的，是我的。', 'Vâng, là của tôi.', '我没有钱。', '我不认识他。'],
    ['你会说汉语吗？', 'Bạn biết nói tiếng Trung không?', '会一点儿。', 'Biết một chút.', '我是学生。', '我想喝水。'],
    ['你一个人来吗？', 'Bạn đến một mình à?', '不，我和朋友一起来。', 'Không, tôi đi cùng bạn.', '我有一个哥哥。', '我要一个。'],
    ['你是第一次来中国吗？', 'Bạn đến Trung Quốc lần đầu à?', '是的，第一次。', 'Vâng, lần đầu.', '我明天回家。', '我是老师。'],
    ['好了，欢迎你来中国！', 'Xong rồi, chào mừng bạn đến Trung Quốc!', '谢谢！', 'Cảm ơn!', '没关系。', '对不起。']
  ],
  2: [
    ['请把护照和签证给我看一下。', 'Vui lòng cho tôi xem hộ chiếu và thị thực.', '好的，都在这儿。', 'Vâng, đều ở đây ạ.', '我已经吃过饭了。', '签证很便宜。'],
    ['你这次来中国的目的是什么？', 'Mục đích chuyến đi Trung Quốc lần này của bạn là gì?', '我是来旅游的，顺便看看朋友。', 'Tôi đến du lịch, tiện thăm bạn bè.', '我打算坐飞机回去。', '目的地很远。'],
    ['你打算在中国待多长时间？', 'Bạn định ở Trung Quốc bao lâu?', '大概两个星期。', 'Khoảng hai tuần.', '我昨天到的。', '我待在房间里。'],
    ['你的行李箱里有没有水果或者肉类？', 'Trong vali của bạn có hoa quả hay đồ thịt không?', '没有，只有衣服和书。', 'Không có, chỉ có quần áo và sách.', '我的行李箱是红色的。', '我很喜欢吃水果。'],
    ['您好，需要换人民币吗？', 'Chào bạn, cần đổi nhân dân tệ không?', '对，我想把越南盾换成人民币。', 'Vâng, tôi muốn đổi tiền đồng sang nhân dân tệ.', '人民币是中国的钱。', '我已经换好衣服了。'],
    ['您要办一张电话卡吗？', 'Bạn có muốn làm một sim điện thoại không?', '要，有没有流量多一点儿的？', 'Có, có loại nhiều dung lượng mạng hơn không?', '我的手机是新的。', '我不会打电话。'],
    ['你要去哪儿？我可以帮你。', 'Bạn muốn đi đâu? Tôi có thể giúp.', '我要去火车站，请问怎么走？', 'Tôi muốn đến ga tàu, xin hỏi đi thế nào?', '我从越南来的。', '我走得很慢。'],
    ['过安检的时候，请把包放在这里。', 'Khi qua kiểm tra an ninh, vui lòng đặt túi ở đây.', '好的，手机也要拿出来吗？', 'Vâng, điện thoại cũng phải lấy ra à?', '我已经检查过身体了。', '这个包是新买的。'],
    ['你以前来过中国吗？', 'Trước đây bạn từng đến Trung Quốc chưa?', '来过一次，那时候去了上海。', 'Đến một lần rồi, lúc đó đi Thượng Hải.', '我以前是老师。', '我明年还想来。'],
    ['祝你旅途愉快！', 'Chúc bạn chuyến đi vui vẻ!', '谢谢，再见！', 'Cảm ơn, tạm biệt!', '没关系，下次吧。', '不用，我自己来。']
  ],
  3: [
    ['请出示您的护照和入境卡。', 'Vui lòng xuất trình hộ chiếu và thẻ nhập cảnh.', '给您，入境卡我已经填好了。', 'Gửi anh, thẻ nhập cảnh tôi đã điền xong rồi.', '护照的有效期是十年。', '入境以后我再填吧。'],
    ['您此行的主要目的是什么？', 'Mục đích chính của chuyến đi này là gì?', '主要是旅游，顺便考察一下当地的市场。', 'Chủ yếu là du lịch, tiện tìm hiểu thị trường địa phương.', '主要是因为天气太热了。', '此行一共有三个人。'],
    ['根据规定，新鲜水果不能入境，请您配合处理一下。', 'Theo quy định, hoa quả tươi không được mang vào, mong bạn hợp tác xử lý.', '不好意思，我不知道有这个规定，那就扔掉吧。', 'Xin lỗi, tôi không biết quy định này, vậy bỏ đi ạ.', '没问题，我把水果分给大家吃。', '规定是规定，我是我。'],
    ['您的签证还有三天就到期了，打算什么时候离境？', 'Thị thực của bạn còn ba ngày nữa hết hạn, định khi nào xuất cảnh?', '我后天就从河口出境回越南。', 'Ngày kia tôi xuất cảnh ở Hà Khẩu về Việt Nam.', '我的签证是去年办的。', '到期的东西不能吃。'],
    ['这件行李超重了，需要另外付费。', 'Kiện hành lý này quá cân, phải trả thêm phí.', '我能不能把一些东西拿出来，放到随身的包里？', 'Tôi lấy bớt đồ ra, cho vào túi xách tay được không?', '这件行李是我妈妈的。', '超重对身体不好。'],
    ['您好，这是入住登记表，麻烦您填一下。', 'Chào bạn, đây là phiếu đăng ký nhận phòng, phiền bạn điền giúp.', '好的，请问联系电话要填中国的号码吗？', 'Vâng, xin hỏi số liên lạc phải điền số Trung Quốc ạ?', '我已经入住三天了。', '麻烦您了，我不填。'],
    ['如果您在旅途中遇到困难，可以随时拨打这个电话。', 'Nếu gặp khó khăn trên đường đi, bạn có thể gọi số này bất cứ lúc nào.', '太感谢了，我先存在手机里。', 'Cảm ơn nhiều, tôi lưu vào điện thoại trước.', '我在旅途中从来不打电话。', '困难总是会过去的。'],
    ['请问您是第一次来华吗？', 'Xin hỏi bạn đến Trung Quốc lần đầu à?', '不是，前几年去过广州，不过这次是第一次走陆路。', 'Không, mấy năm trước tôi đã đi Quảng Châu, nhưng lần này là lần đầu đi đường bộ.', '我来华的时候特别累。', '华人都很热情。'],
    ['为了节省时间，请提前准备好需要申报的物品。', 'Để tiết kiệm thời gian, hãy chuẩn bị trước đồ cần khai báo.', '我没有需要申报的东西，可以走绿色通道吗？', 'Tôi không có đồ cần khai báo, đi lối xanh được không?', '时间就是金钱。', '我已经提前吃过饭了。'],
    ['入境手续都办好了，祝您在中国玩得开心！', 'Thủ tục nhập cảnh xong cả rồi, chúc bạn chơi vui ở Trung Quốc!', '谢谢您的帮助，辛苦了！', 'Cảm ơn anh đã giúp, anh vất vả rồi!', '不用客气，这是我应该做的。', '手续费是多少钱？']
  ]
};

/* 2 · Nam Ninh · Quán bún bạn già (nghe gọi món): [câu khách gọi, nghĩa, món đúng, món bẫy?] */
G.menu = { // món: [chữ, emoji, nghĩa]
  米饭: ['🍚', 'cơm'], 面条: ['🍜', 'mì'], 饺子: ['🥟', 'sủi cảo'], 鸡蛋: ['🥚', 'trứng gà'], 苹果: ['🍎', 'táo'], 西瓜: ['🍉', 'dưa hấu'],
  香蕉: ['🍌', 'chuối'], 茶: ['🍵', 'trà'], 咖啡: ['☕', 'cà phê'], 牛奶: ['🥛', 'sữa bò'], 水: ['💧', 'nước'], 果汁: ['🧃', 'nước ép'],
  啤酒: ['🍺', 'bia'], 鱼: ['🐟', 'cá'], 鸡肉: ['🍗', 'thịt gà'], 牛肉: ['🥩', 'thịt bò'], 面包: ['🍞', 'bánh mì'], 蛋糕: ['🍰', 'bánh ngọt'],
  冰淇淋: ['🍦', 'kem'], 汤: ['🥣', 'canh'], 米粉: ['🍝', 'bún'], 豆浆: ['🫘', 'sữa đậu nành'], 葡萄: ['🍇', 'nho']
};
G.goimon = {
  1: [
    ['我要一碗米饭。', 'Tôi muốn một bát cơm.', '米饭'], ['我想喝咖啡。', 'Tôi muốn uống cà phê.', '咖啡'], ['给我一杯茶。', 'Cho tôi một cốc trà.', '茶'],
    ['我要吃饺子。', 'Tôi muốn ăn sủi cảo.', '饺子'], ['我想吃苹果。', 'Tôi muốn ăn táo.', '苹果'], ['我要一杯牛奶。', 'Tôi muốn một cốc sữa.', '牛奶'],
    ['我要两个鸡蛋。', 'Tôi muốn hai quả trứng.', '鸡蛋'], ['我想喝水。', 'Tôi muốn uống nước.', '水'], ['我喜欢吃西瓜。', 'Tôi thích ăn dưa hấu.', '西瓜'],
    ['给我一碗面条。', 'Cho tôi một bát mì.', '面条'], ['我要一碗米粉。', 'Tôi muốn một bát bún.', '米粉'], ['我想吃鱼。', 'Tôi muốn ăn cá.', '鱼']
  ],
  2: [
    ['我不要咖啡，给我来一杯果汁吧。', 'Tôi không lấy cà phê, cho tôi một cốc nước ép.', '果汁', '咖啡'],
    ['牛肉太贵了，我们还是点鸡肉吧。', 'Thịt bò đắt quá, mình gọi thịt gà thôi.', '鸡肉', '牛肉'],
    ['今天天气这么热，来个冰淇淋吧。', 'Hôm nay nóng thế, ăn cây kem đi.', '冰淇淋'],
    ['我在减肥，不吃蛋糕了，吃根香蕉吧。', 'Tôi đang giảm cân, không ăn bánh ngọt, ăn quả chuối thôi.', '香蕉', '蛋糕'],
    ['服务员，这条鱼不是我们点的，我们点的是牛肉。', 'Phục vụ ơi, con cá này không phải chúng tôi gọi, chúng tôi gọi thịt bò.', '牛肉', '鱼'],
    ['我不喝酒，啤酒给他吧，我喝茶就行。', 'Tôi không uống rượu bia, bia đưa anh ấy, tôi uống trà là được.', '茶', '啤酒'],
    ['先上一碗热汤，暖暖身子。', 'Mang trước một bát canh nóng cho ấm người.', '汤'],
    ['饺子卖完了？那就换成面条吧。', 'Sủi cảo hết rồi à? Vậy đổi sang mì nhé.', '面条', '饺子'],
    ['早上我习惯喝一杯热豆浆。', 'Buổi sáng tôi quen uống một cốc sữa đậu nành nóng.', '豆浆'],
    ['孩子不能喝咖啡，给他一杯牛奶吧。', 'Trẻ con không được uống cà phê, cho bé một cốc sữa nhé.', '牛奶', '咖啡'],
    ['我不太饿，来一个面包就够了。', 'Tôi không đói lắm, một cái bánh mì là đủ.', '面包'],
    ['西瓜卖完了，那就来一斤葡萄。', 'Dưa hấu hết rồi, vậy lấy một cân nho.', '葡萄', '西瓜']
  ],
  3: [
    ['听说这儿的柠檬茶是招牌，可我晚上喝茶睡不着，给我来杯鲜榨果汁算了。', 'Nghe nói trà chanh ở đây là món đặc trưng, nhưng tối uống trà tôi mất ngủ, thôi cho tôi cốc nước ép tươi.', '果汁', '茶'],
    ['我对海鲜过敏，鱼就免了，换成鸡肉吧。', 'Tôi dị ứng hải sản, bỏ món cá, đổi sang thịt gà nhé.', '鸡肉', '鱼'],
    ['天这么冷，冰淇淋就别点了，不如来碗热乎乎的汤。', 'Trời lạnh thế, đừng gọi kem, chi bằng một bát canh nóng hổi.', '汤', '冰淇淋'],
    ['我本来想吃牛肉，但听说今天的牛肉不太新鲜，那就随便来碗面条吧。', 'Tôi định ăn bò, nhưng nghe nói bò hôm nay không tươi lắm, vậy cho đại bát mì.', '面条', '牛肉'],
    ['孩子不能喝啤酒，给他倒一杯热牛奶吧。', 'Trẻ con không được uống bia, rót cho bé cốc sữa nóng nhé.', '牛奶', '啤酒'],
    ['饭后来点儿水果吧，西瓜太凉，就切个苹果。', 'Ăn xong ăn chút hoa quả, dưa hấu mát quá, cắt quả táo thôi.', '苹果', '西瓜'],
    ['蛋糕太甜了，我宁可吃面包。', 'Bánh ngọt ngọt quá, tôi thà ăn bánh mì.', '面包', '蛋糕'],
    ['米饭吃多了容易胖，今天我只吃两个鸡蛋。', 'Ăn nhiều cơm dễ béo, hôm nay tôi chỉ ăn hai quả trứng.', '鸡蛋', '米饭'],
    ['与其喝冰啤酒，不如喝一杯热茶。', 'Uống bia lạnh chẳng bằng uống một cốc trà nóng.', '茶', '啤酒'],
    ['老板，饺子要是现包的就来一盘，不是的话就算了。', 'Ông chủ, sủi cảo mà gói tại chỗ thì cho một đĩa, không thì thôi.', '饺子'],
    ['来南宁不吃老友粉等于白来，给我来一碗，多放点儿酸笋。', 'Đến Nam Ninh không ăn bún bạn già coi như phí, cho tôi một bát, thêm nhiều măng chua.', '米粉'],
    ['咖啡就不要了，我胃不好，来杯温和一点儿的豆浆吧。', 'Thôi không cà phê, dạ dày tôi kém, cho cốc sữa đậu nành dịu nhẹ.', '豆浆', '咖啡']
  ]
};

/* 3 · Quảng Châu · Xe đẩy điểm tâm (lật thẻ ghép đôi): [từ, nghĩa] */
G.diemtam = {
  1: [['茶', 'trà'], ['包子', 'bánh bao'], ['饺子', 'sủi cảo'], ['米饭', 'cơm'], ['鸡蛋', 'trứng gà'], ['面条', 'mì'], ['水果', 'hoa quả'], ['牛奶', 'sữa bò'],
      ['鱼', 'cá'], ['好吃', 'ngon'], ['喝', 'uống'], ['吃', 'ăn'], ['杯子', 'cái cốc'], ['早饭', 'bữa sáng'], ['饭店', 'nhà hàng'], ['菜', 'món ăn']],
  2: [['点心', 'điểm tâm'], ['虾饺', 'há cảo tôm'], ['叉烧包', 'bánh bao xá xíu'], ['烧卖', 'xíu mại'], ['肠粉', 'bánh cuốn'], ['蛋挞', 'bánh tart trứng'],
      ['服务员', 'người phục vụ'], ['菜单', 'thực đơn'], ['味道', 'hương vị'], ['新鲜', 'tươi'], ['甜', 'ngọt'], ['咸', 'mặn'], ['买单', 'tính tiền'], ['打包', 'gói mang về'],
      ['盘子', 'cái đĩa'], ['碗', 'cái bát']],
  3: [['招牌菜', 'món đặc trưng'], ['口味', 'khẩu vị'], ['清淡', 'thanh đạm'], ['油腻', 'ngấy dầu mỡ'], ['地道', 'chính gốc'], ['营养', 'dinh dưỡng'],
      ['讲究', 'cầu kỳ'], ['品尝', 'nếm thử'], ['风味', 'phong vị'], ['酥脆', 'giòn xốp'], ['香喷喷', 'thơm phức'], ['回味无穷', 'dư vị khó quên'],
      ['色香味俱全', 'đủ sắc hương vị'], ['美食家', 'người sành ăn'], ['预订', 'đặt trước'], ['饮食', 'ăn uống']]
};

/* 4 · Hàng Châu · Hái trà Long Tỉnh: 1–2 = [từ, nghĩa]; 3 = [từ đề, đồng nghĩa, nghĩa] */
G.haicha = {
  1: [['大', 'to'], ['小', 'nhỏ'], ['多', 'nhiều'], ['少', 'ít'], ['冷', 'lạnh'], ['热', 'nóng'], ['高兴', 'vui'], ['漂亮', 'đẹp'], ['贵', 'đắt'], ['便宜', 'rẻ'],
      ['快', 'nhanh'], ['慢', 'chậm'], ['远', 'xa'], ['近', 'gần'], ['新', 'mới'], ['早上', 'buổi sáng'], ['晚上', 'buổi tối'], ['朋友', 'bạn bè'], ['家', 'nhà'],
      ['学校', 'trường học'], ['医院', 'bệnh viện'], ['商店', 'cửa hàng'], ['火车站', 'ga tàu'], ['飞机', 'máy bay'], ['出租车', 'taxi'], ['下雨', 'mưa'],
      ['天气', 'thời tiết'], ['衣服', 'quần áo'], ['时间', 'thời gian'], ['水果', 'hoa quả']],
  2: [['风景', 'phong cảnh'], ['环境', 'môi trường'], ['安静', 'yên tĩnh'], ['热闹', 'náo nhiệt'], ['干净', 'sạch sẽ'], ['方便', 'tiện lợi'], ['着急', 'sốt ruột'],
      ['担心', 'lo lắng'], ['满意', 'hài lòng'], ['习惯', 'thói quen'], ['经验', 'kinh nghiệm'], ['机会', 'cơ hội'], ['旅行', 'du lịch'], ['行李', 'hành lý'],
      ['地图', 'bản đồ'], ['护照', 'hộ chiếu'], ['照相', 'chụp ảnh'], ['礼物', 'quà tặng'], ['爬山', 'leo núi'], ['参观', 'tham quan'], ['打算', 'dự định'],
      ['决定', 'quyết định'], ['准备', 'chuẩn bị'], ['联系', 'liên lạc'], ['迷路', 'lạc đường'], ['浪漫', 'lãng mạn'], ['有名', 'nổi tiếng'], ['季节', 'mùa'],
      ['温度', 'nhiệt độ'], ['城市', 'thành phố']],
  3: [['立刻', '马上', 'ngay lập tức'], ['著名', '有名', 'nổi tiếng'], ['宁静', '安静', 'yên tĩnh'], ['迅速', '快速', 'nhanh chóng'], ['珍贵', '宝贵', 'quý giá'],
      ['繁华', '热闹', 'phồn hoa, náo nhiệt'], ['忽然', '突然', 'bỗng nhiên'], ['依然', '仍然', 'vẫn'], ['似乎', '好像', 'dường như'], ['逐渐', '渐渐', 'dần dần'],
      ['居然', '竟然', 'không ngờ'], ['即使', '哪怕', 'cho dù'], ['尽管', '虽然', 'mặc dù'], ['景色', '风景', 'cảnh sắc'], ['优美', '美丽', 'đẹp đẽ'],
      ['赶紧', '赶快', 'vội, nhanh lên'], ['不断', '不停', 'không ngừng'], ['偶尔', '有时候', 'thỉnh thoảng']]
};

/* 5 · Thượng Hải · Tàu điện ngầm tuyến 2 (thứ tự ga thật, đoạn Tĩnh An Tự → Bảo tàng Khoa học) */
G.metroLine = [['静安寺', 'Tĩnh An Tự'], ['南京西路', 'Nam Kinh Tây'], ['人民广场', 'Quảng trường Nhân Dân'], ['南京东路', 'Nam Kinh Đông'],
  ['陆家嘴', 'Lục Gia Chủy'], ['东昌路', 'Đông Xương'], ['世纪大道', 'Đại lộ Thế Kỷ'], ['上海科技馆', 'Bảo tàng Khoa học']];
G.metroXfer = { 人民广场: '可换乘1号线、8号线', 世纪大道: '可换乘4号线、6号线、9号线' };
G.metroClue = [ // trình độ 3: đoán ga từ câu nói
  ['我想去东方明珠塔。', 'Tôi muốn đến tháp Minh Châu Phương Đông.', '陆家嘴'],
  ['我要去外滩看夜景。', 'Tôi muốn ra Bến Thượng Hải ngắm cảnh đêm.', '南京东路'],
  ['我想去上海博物馆。', 'Tôi muốn đến Bảo tàng Thượng Hải.', '人民广场'],
  ['我想去那座有名的古寺拜一拜。', 'Tôi muốn đến ngôi chùa cổ nổi tiếng kia lễ một chút.', '静安寺'],
  ['我要在这儿换四号线。', 'Tôi muốn đổi sang tuyến 4 ở đây.', '世纪大道'],
  ['我想带孩子去科技馆看看。', 'Tôi muốn đưa con đi bảo tàng khoa học.', '上海科技馆'],
  ['我要换一号线去火车站。', 'Tôi muốn đổi tuyến 1 để ra ga tàu hỏa.', '人民广场']
];

/* 6 · Bắc Kinh · Leo Trường Thành (điền ngữ pháp): [câu có ＿, đáp án, sai1, sai2, sai3, nghĩa câu, vì sao] */
G.truongthanh = {
  1: [
    ['我＿越南人。', '是', '在', '有', '叫', 'Tôi là người Việt Nam.', '"Là" dùng 是.'],
    ['你家＿几口人？', '有', '是', '在', '要', 'Nhà bạn có mấy người?', '"Có" dùng 有.'],
    ['他＿学校学习汉语。', '在', '是', '有', '去', 'Anh ấy học tiếng Trung ở trường.', '在 + nơi chốn + động từ: làm gì ở đâu.'],
    ['你是老师＿？', '吗', '呢', '了', '的', 'Bạn là giáo viên à?', 'Câu hỏi có/không thêm 吗 ở cuối.'],
    ['我很好，你＿？', '呢', '吗', '了', '的', 'Tôi khỏe, còn bạn?', '"Còn bạn thì sao?" dùng 呢.'],
    ['昨天我＿去学校。', '没', '不', '别', '很', 'Hôm qua tôi không đi học.', 'Phủ định việc đã qua dùng 没.'],
    ['这是我＿书。', '的', '了', '得', '地', 'Đây là sách của tôi.', 'Sở hữu "của" dùng 的.'],
    ['我们＿火车去桂林。', '坐', '开', '骑', '走', 'Chúng tôi đi tàu đến Quế Lâm.', 'Đi tàu, đi xe khách: 坐.'],
    ['我买＿三张票。', '了', '的', '得', '吗', 'Tôi đã mua ba vé.', '了 sau động từ: việc đã xong.'],
    ['北京＿上海冷。', '比', '跟', '和', '对', 'Bắc Kinh lạnh hơn Thượng Hải.', 'So sánh hơn: A 比 B + tính từ.'],
    ['他说汉语说＿很好。', '得', '的', '地', '了', 'Anh ấy nói tiếng Trung rất giỏi.', 'Bổ ngữ trạng thái: động từ + 得 + đánh giá.'],
    ['我们一起去长城＿！', '吧', '吗', '呢', '的', 'Chúng mình cùng đi Trường Thành nhé!', 'Rủ rê, đề nghị: 吧.']
  ],
  2: [
    ['请你＿护照拿出来。', '把', '被', '给', '让', 'Bạn hãy lấy hộ chiếu ra.', 'Câu chữ 把: 把 + vật + động từ + kết quả.'],
    ['我的钱包＿小偷偷走了。', '被', '把', '对', '向', 'Ví của tôi bị kẻ trộm lấy mất.', 'Câu bị động: A 被 B + động từ.'],
    ['我＿去过长城，这是第一次。', '从来没', '已经', '一直', '刚才', 'Tôi chưa từng đến Trường Thành, đây là lần đầu.', 'Chưa từng: 从来没 + động từ + 过.'],
    ['虽然很累，＿大家都很开心。', '但是', '所以', '因为', '而且', 'Tuy rất mệt nhưng mọi người đều vui.', 'Cặp 虽然…但是… (tuy… nhưng…).'],
    ['你想喝茶＿喝咖啡？', '还是', '或者', '和', '跟', 'Bạn muốn uống trà hay cà phê?', 'Câu hỏi lựa chọn dùng 还是.'],
    ['他笑＿说："欢迎欢迎！"', '着', '了', '过', '得', 'Anh ấy cười nói: "Hoan nghênh!"', 'V1 着 V2: làm V2 trong trạng thái V1.'],
    ['这个菜太辣了，我吃＿下。', '不', '没', '了', '别', 'Món này cay quá, tôi ăn không nổi.', 'Bổ ngữ khả năng phủ định: V 不 下.'],
    ['只要坚持练习，你的汉语＿会越来越好。', '就', '才', '都', '也', 'Chỉ cần kiên trì luyện, tiếng Trung của bạn sẽ ngày càng tốt.', 'Cặp 只要…就… (chỉ cần… là…).'],
    ['我们爬＿山顶的时候，太阳已经出来了。', '到', '完', '好', '见', 'Lúc chúng tôi leo tới đỉnh, mặt trời đã lên.', 'Đến được nơi nào: V + 到 + nơi chốn.'],
    ['这本书我已经看＿三遍了。', '了', '着', '的', '地', 'Cuốn sách này tôi đã đọc ba lần rồi.', 'V + 了 + số lần + 了: đã làm được bao nhiêu (đến giờ).'],
    ['我一到北京，＿给你打电话。', '就', '才', '再', '还', 'Tôi vừa đến Bắc Kinh là gọi cho bạn ngay.', 'Cặp 一…就… (vừa… là…).'],
    ['外面太冷了，你多穿＿衣服吧。', '点儿', '一下', '一次', '一遍', 'Ngoài trời lạnh quá, bạn mặc thêm chút áo đi.', '多 + V + 点儿: làm thêm một chút.']
  ],
  3: [
    ['长城不仅是中国的象征，＿是世界文化遗产。', '而且', '但是', '所以', '否则', 'Trường Thành không chỉ là biểu tượng của Trung Quốc mà còn là di sản văn hóa thế giới.', 'Cặp 不仅…而且… (không chỉ… mà còn…).'],
    ['出门前最好查一下天气，＿遇到下雨天。', '以免', '以便', '于是', '由于', 'Trước khi ra ngoài nên xem thời tiết, kẻo gặp trời mưa.', '以免: để tránh (điều không mong muốn). 以便: để tiện làm gì.'],
    ['＿天气多冷，他每天早上都去跑步。', '不管', '尽管', '虽然', '即使', 'Bất kể trời lạnh thế nào, sáng nào anh ấy cũng đi chạy.', '不管 + 多/什么/怎么… + 都: bất kể.'],
    ['＿明天下大雨，比赛也照常进行。', '即使', '既然', '只要', '因为', 'Cho dù mai mưa to, trận đấu vẫn diễn ra như thường.', 'Giả định nhượng bộ: 即使…也… (cho dù… vẫn…).'],
    ['＿你已经决定了，我就不再劝你了。', '既然', '虽然', '即使', '尽管', 'Đã bạn quyết định rồi thì tôi không khuyên nữa.', 'Cặp 既然…就… (đã… thì…).'],
    ['他忙得连饭＿顾不上吃。', '都', '就', '才', '还', 'Anh ấy bận đến nỗi cơm cũng không kịp ăn.', 'Cặp 连…都… (ngay cả… cũng…).'],
    ['这么简单的问题，你＿不会吗？', '难道', '何况', '简直', '毕竟', 'Câu hỏi dễ thế này, lẽ nào bạn không biết?', 'Câu hỏi tu từ: 难道…吗? (lẽ nào…?).'],
    ['这道题连老师都不会，＿是学生呢？', '何况', '况且', '而且', '甚至', 'Bài này đến thầy còn không làm được, huống chi là học sinh?', '何况…呢: huống chi.'],
    ['他＿没说话，但大家都明白他的意思。', '虽然', '既然', '宁可', '何况', 'Tuy anh ấy không nói gì nhưng ai cũng hiểu ý.', 'Cặp 虽然…但… (tuy… nhưng…).'],
    ['我＿在家睡觉，也不想去人挤人的景点。', '宁可', '与其', '不如', '哪怕', 'Tôi thà ở nhà ngủ chứ không muốn đi điểm du lịch chen chúc.', 'Cặp 宁可…也不… (thà… chứ không…).'],
    ['经过大家的努力，问题终于得到了＿。', '解决', '解释', '决定', '了解', 'Nhờ mọi người cố gắng, vấn đề cuối cùng đã được giải quyết.', 'Kết hợp cố định: 得到解决 (được giải quyết).'],
    ['这里的风景美＿让人不想离开。', '得', '地', '的', '着', 'Phong cảnh ở đây đẹp đến mức khiến người ta không muốn rời đi.', 'Tính từ + 得 + kết quả/mức độ.'],
    ['这次旅行＿我们留下了难忘的回忆。', '给', '对', '向', '往', 'Chuyến đi này để lại cho chúng tôi kỷ niệm khó quên.', '给 + người + 留下 + ấn tượng/kỷ niệm.']
  ]
};

/* 7 · Tây An · Phục dựng đội quân đất nung (lượng từ): [danh từ, emoji, nghĩa, đáp án, sai1, sai2, sai3] */
G.binhma = {
  1: [['书', '📚', 'sách', '本', '张', '只', '件'], ['票', '🎫', 'vé', '张', '本', '件', '只'], ['猫', '🐱', 'mèo', '只', '本', '张', '件'],
      ['衣服', '👕', 'quần áo', '件', '本', '只', '张'], ['茶', '🍵', 'trà', '杯', '本', '张', '件'], ['米饭', '🍚', 'cơm', '碗', '本', '张', '只'],
      ['朋友', '🧑‍🤝‍🧑', 'bạn bè', '个', '本', '张', '件'], ['地图', '🗺️', 'bản đồ', '张', '本', '只', '杯'], ['鸡蛋', '🥚', 'trứng gà', '个', '本', '张', '件'],
      ['鸟', '🐦', 'chim', '只', '本', '张', '件'], ['水', '💧', 'nước', '杯', '本', '张', '只'], ['照片', '🖼️', 'ảnh', '张', '本', '只', '杯']],
  2: [['裤子', '👖', 'quần', '条', '件', '双', '张'], ['鞋', '👟', 'giày', '双', '条', '件', '张'], ['车', '🚗', 'xe ô tô', '辆', '条', '只', '本'],
      ['伞', '☂️', 'ô (dù)', '把', '条', '张', '双'], ['电脑', '💻', 'máy tính', '台', '辆', '条', '双'], ['鱼', '🐟', 'cá', '条', '本', '张', '双'],
      ['信', '✉️', 'lá thư', '封', '条', '双', '辆'], ['河', '🏞️', 'con sông', '条', '双', '辆', '封'], ['饭店', '🏨', 'nhà hàng', '家', '条', '辆', '双'],
      ['钥匙', '🔑', 'chìa khóa', '把', '双', '封', '辆'], ['筷子', '🥢', 'đôi đũa', '双', '把', '辆', '封'], ['电影', '🎬', 'bộ phim', '部', '双', '辆', '把']],
  3: [['山', '⛰️', 'núi', '座', '匹', '艘', '盏'], ['马', '🐎', 'ngựa', '匹', '座', '艘', '枚'], ['船', '🚢', 'tàu thủy', '艘', '匹', '座', '枚'],
      ['灯', '💡', 'ngọn đèn', '盏', '艘', '匹', '枚'], ['星星', '⭐', 'ngôi sao', '颗', '盏', '艘', '匹'], ['硬币', '🪙', 'đồng xu', '枚', '艘', '匹', '盏'],
      ['画', '🖼️', 'bức tranh', '幅', '艘', '匹', '颗'], ['诗', '📜', 'bài thơ', '首', '幅', '匹', '艘'], ['文章', '📰', 'bài văn', '篇', '首', '匹', '艘'],
      ['桥', '🌉', 'cây cầu', '座', '篇', '匹', '盏'], ['大楼', '🏢', 'tòa nhà', '栋', '匹', '艘', '盏'], ['雨', '🌧️', 'trận mưa', '场', '首', '匹', '颗'],
      ['兵马俑', '🗿', 'tượng binh mã', '尊', '匹', '艘', '篇'], ['牛', '🐄', 'con bò', '头', '首', '艘', '盏']]
};

/* 8 · Thành Đô · Gấu trúc nghe giỏi (nghe chọn chữ): mỗi bộ = các từ âm gần nhau, pinyin khác nhau; máy đọc 1 từ bất kỳ */
G.gautruc = {
  1: [['四', '十', '是', '字'], ['买', '卖', '来', '爱'], ['书', '树', '出', '猪'], ['七', '鸡', '西', '吃'], ['热', '饿', '车', '喝'],
      ['南', '狼', '蓝', '能'], ['女', '绿', '去', '鱼'], ['山', '三', '伞', '上'], ['早', '找', '草', '吵'], ['菜', '才', '在', '开']],
  2: [['睡觉', '水饺', '水果'], ['老师', '老是', '考试'], ['商店', '上班', '上网'], ['喜欢', '习惯', '洗澡'], ['公园', '工作', '功夫'],
      ['照片', '照相', '招聘'], ['已经', '眼睛', '安静'], ['支持', '知识', '只是'], ['生气', '生日', '声音'], ['出租', '出发', '厨房']],
  3: [['精彩', '经济', '惊奇'], ['风景', '风俗', '丰富'], ['幸福', '性格', '兴奋'], ['质量', '治疗', '资料'], ['期待', '其他', '气氛'],
      ['熟悉', '书籍', '输入'], ['失去', '失望', '实际'], ['建筑', '坚持', '检查'], ['传统', '传说', '窗户'], ['遗产', '移民', '疑问']]
};

/* 9 · Trùng Khánh · Lẩu uyên ương (phân loại): [tên nồi trái, tên nồi phải, [từ trái], [từ phải]] — nhãn: [zh, vi] */
G.lau = {
  1: [[['吃的', 'Đồ ăn'], ['喝的', 'Đồ uống'], ['米饭', '面条', '饺子', '鸡蛋', '苹果', '面包'], ['茶', '咖啡', '牛奶', '果汁', '啤酒', '水']],
      [['人', 'Người'], ['地方', 'Nơi chốn'], ['老师', '医生', '学生', '朋友', '妈妈', '司机'], ['学校', '医院', '商店', '饭店', '机场', '公园']]],
  2: [[['动词', 'Động từ'], ['形容词', 'Tính từ'], ['参观', '准备', '打扫', '讨论', '帮助', '照顾'], ['干净', '热闹', '安静', '方便', '舒服', '着急']],
      [['天气', 'Thời tiết'], ['交通', 'Giao thông'], ['晴天', '刮风', '下雪', '阴天', '温度', '打雷'], ['地铁', '高铁', '堵车', '红绿灯', '公交车', '加油站']]],
  3: [[['褒义', 'Nghĩa khen'], ['贬义', 'Nghĩa chê'], ['勤奋', '诚实', '慷慨', '谦虚', '热心', '勇敢'], ['懒惰', '虚伪', '吝啬', '自私', '粗心', '狡猾']],
      [['高兴', 'Vui'], ['难过', 'Buồn'], ['兴高采烈', '心花怒放', '喜出望外', '眉开眼笑', '欢天喜地', '笑逐颜开'], ['愁眉苦脸', '垂头丧气', '闷闷不乐', '心灰意冷', '唉声叹气', '忧心忡忡']]]
};

/* 10 · Trương Gia Giới · Cáp treo Thiên Môn (đọc hiểu): [đoạn văn, nghĩa, câu hỏi, nghĩa câu hỏi, đúng, sai1, sai2, sai3] */
G.docHieu = {
  1: [
    ['我叫小月，是越南人。我在河内学习汉语，我的老师是中国人。', 'Tôi tên Tiểu Nguyệt, là người Việt Nam. Tôi học tiếng Trung ở Hà Nội, cô giáo tôi là người Trung Quốc.', '小月的老师是哪国人？', 'Cô giáo của Tiểu Nguyệt là người nước nào?', '中国人', '越南人', '日本人', '美国人'],
    ['今天很冷，外面还下雨了。妈妈说："多穿点儿衣服，带上伞。"', 'Hôm nay rất lạnh, ngoài trời còn mưa. Mẹ nói: "Mặc thêm áo, mang theo ô."', '今天天气怎么样？', 'Thời tiết hôm nay thế nào?', '很冷，还下雨', '很热', '不冷也不热', '天气很好'],
    ['我早上七点起床，七点半吃早饭，八点去上班。', 'Sáng tôi dậy lúc bảy giờ, bảy rưỡi ăn sáng, tám giờ đi làm.', '我几点去上班？', 'Tôi đi làm lúc mấy giờ?', '八点', '七点', '七点半', '九点'],
    ['这家饭店的饺子很好吃，也不贵，一碗只要十五块钱。', 'Sủi cảo quán này rất ngon, cũng không đắt, một bát chỉ mười lăm tệ.', '一碗饺子多少钱？', 'Một bát sủi cảo bao nhiêu tiền?', '十五块', '五十块', '五块', '十块'],
    ['我有一个姐姐和一个弟弟。姐姐是医生，弟弟还是学生。', 'Tôi có một chị gái và một em trai. Chị là bác sĩ, em trai vẫn là học sinh.', '谁是医生？', 'Ai là bác sĩ?', '姐姐', '弟弟', '我', '妈妈'],
    ['明天我和朋友坐火车去北京，我们想去看长城。', 'Mai tôi và bạn đi tàu đến Bắc Kinh, chúng tôi muốn đi xem Trường Thành.', '他们怎么去北京？', 'Họ đến Bắc Kinh bằng gì?', '坐火车', '坐飞机', '开车', '坐船'],
    ['小李喜欢喝咖啡，不喜欢喝茶。今天他买了两杯咖啡。', 'Tiểu Lý thích uống cà phê, không thích uống trà. Hôm nay anh ấy mua hai cốc cà phê.', '小李不喜欢喝什么？', 'Tiểu Lý không thích uống gì?', '茶', '咖啡', '牛奶', '水'],
    ['我家离学校很近，走路十分钟就到了。', 'Nhà tôi rất gần trường, đi bộ mười phút là đến.', '从我家到学校要多长时间？', 'Từ nhà tôi đến trường mất bao lâu?', '十分钟', '一个小时', '十个小时', '二十分钟']
  ],
  2: [
    ['张家界的风景非常美，每年都有很多游客来这里爬山。不过山很高，最好穿一双舒服的鞋。', 'Phong cảnh Trương Gia Giới rất đẹp, năm nào cũng có nhiều du khách đến leo núi. Nhưng núi rất cao, tốt nhất nên đi một đôi giày thoải mái.', '去张家界爬山，最好怎么做？', 'Đi leo núi Trương Gia Giới, tốt nhất nên làm gì?', '穿舒服的鞋', '带很多钱', '早上不吃饭', '穿漂亮的衣服'],
    ['我本来打算坐飞机去上海，但是机票太贵了，所以最后决定坐高铁。', 'Tôi vốn định đi máy bay đến Thượng Hải, nhưng vé đắt quá nên cuối cùng quyết định đi tàu cao tốc.', '他最后怎么去上海？', 'Cuối cùng anh ấy đến Thượng Hải bằng gì?', '坐高铁', '坐飞机', '开车', '不去了'],
    ['这家酒店离地铁站很近，房间也很干净，就是早饭的种类少了点儿。', 'Khách sạn này gần ga tàu điện ngầm, phòng cũng sạch, chỉ là bữa sáng hơi ít món.', '这家酒店有什么缺点？', 'Khách sạn này có nhược điểm gì?', '早饭种类少', '离地铁站远', '房间不干净', '价格太贵'],
    ['小王第一次来中国，什么都觉得新鲜。他说中国的高铁又快又安静，比他想的还要方便。', 'Tiểu Vương lần đầu đến Trung Quốc, thấy cái gì cũng mới lạ. Anh nói tàu cao tốc Trung Quốc vừa nhanh vừa êm, còn tiện hơn anh tưởng.', '小王觉得高铁怎么样？', 'Tiểu Vương thấy tàu cao tốc thế nào?', '又快又方便', '太慢了', '很吵', '不方便'],
    ['下周一是妈妈的生日，我和弟弟商量好了，一起给她做一个蛋糕。', 'Thứ Hai tuần sau là sinh nhật mẹ, tôi và em trai đã bàn xong, cùng làm cho mẹ một cái bánh kem.', '他们打算送妈妈什么？', 'Họ định tặng mẹ gì?', '自己做的蛋糕', '一束花', '一件衣服', '一张卡片'],
    ['如果明天不下雨，我们就去西湖骑自行车；要是下雨的话，就去博物馆参观。', 'Nếu mai không mưa, chúng tôi sẽ đạp xe quanh Tây Hồ; nếu mưa thì đi tham quan bảo tàng.', '下雨的话，他们去哪儿？', 'Nếu mưa, họ đi đâu?', '博物馆', '西湖', '公园', '酒店'],
    ['我在网上订了两张去成都的票，可是后来发现日期订错了，只好打电话改签。', 'Tôi đặt hai vé đi Thành Đô trên mạng, nhưng sau đó phát hiện đặt nhầm ngày, đành gọi điện đổi vé.', '他为什么打电话？', 'Vì sao anh ấy gọi điện?', '票的日期订错了', '想多买一张票', '不想去成都了', '忘了带护照'],
    ['这个城市的冬天不太冷，但夏天特别热，所以最好春天或者秋天来旅游。', 'Mùa đông ở thành phố này không lạnh lắm, nhưng mùa hè rất nóng, nên tốt nhất là đến du lịch vào mùa xuân hoặc mùa thu.', '什么时候来这个城市旅游最好？', 'Đến thành phố này du lịch lúc nào tốt nhất?', '春天或者秋天', '夏天', '冬天', '什么时候都一样']
  ],
  3: [
    ['天门山索道全长七千多米，是世界上最长的高山客运索道之一。坐在缆车里，游客可以把山下的城市和远处的群山尽收眼底。', 'Cáp treo Thiên Môn Sơn dài hơn bảy nghìn mét, là một trong những tuyến cáp treo chở khách trên núi dài nhất thế giới. Ngồi trong cabin, du khách thu trọn vào tầm mắt thành phố dưới chân núi và dãy núi xa xa.', '关于天门山索道，下面哪一项是对的？', 'Về cáp treo Thiên Môn Sơn, ý nào đúng?', '坐缆车能看到很远的风景', '全长七百多米', '只能看到山下的城市', '是世界上最短的索道'],
    ['很多人以为旅行一定要去很远的地方，其实只要换一种心情，家门口的公园也能让人发现新的美。', 'Nhiều người tưởng du lịch nhất định phải đi thật xa, thật ra chỉ cần đổi tâm trạng, công viên trước cửa nhà cũng khiến ta phát hiện vẻ đẹp mới.', '作者想说什么？', 'Tác giả muốn nói gì?', '心情比距离更重要', '旅行必须去远方', '公园没有意思', '家门口什么都没有'],
    ['自从高铁开通以后，两座城市之间的距离仿佛被拉近了，以前需要一整天的路程，现在两个小时就够了。', 'Từ khi tàu cao tốc khai trương, khoảng cách giữa hai thành phố như được kéo gần lại, quãng đường trước đây mất cả ngày nay chỉ cần hai tiếng.', '高铁开通后有什么变化？', 'Sau khi tàu cao tốc khai trương có gì thay đổi?', '路上用的时间少多了', '两座城市的距离变短了', '票价更便宜了', '一整天只有两趟车'],
    ['这家老字号已经有一百多年的历史了，尽管周围开了不少新式餐厅，它的生意依然红火。', 'Cửa hàng lâu đời này đã có hơn trăm năm lịch sử, dù xung quanh mở nhiều nhà hàng kiểu mới, việc làm ăn của nó vẫn phát đạt.', '这家老字号现在怎么样？', 'Cửa hàng lâu đời này hiện nay thế nào?', '生意还是很好', '快要关门了', '变成了新式餐厅', '刚开了一年'],
    ['在景区里，有些游客为了拍照随意踩踏草坪，这种行为不仅破坏环境，也影响了其他人的游览体验。', 'Trong khu du lịch, có du khách vì chụp ảnh mà tùy tiện giẫm lên bãi cỏ, hành vi này không chỉ phá hoại môi trường mà còn ảnh hưởng trải nghiệm tham quan của người khác.', '这段话主要批评什么？', 'Đoạn văn chủ yếu phê phán điều gì?', '不文明的拍照行为', '景区门票太贵', '草坪太少', '游客太少'],
    ['与其在网上看一百张照片，不如亲自去一趟。只有站在长城上，你才能真正体会到它的雄伟。', 'Xem trăm tấm ảnh trên mạng chẳng bằng tự mình đi một chuyến. Chỉ khi đứng trên Trường Thành, bạn mới thật sự cảm nhận được sự hùng vĩ của nó.', '作者建议我们怎么做？', 'Tác giả khuyên chúng ta làm gì?', '亲自去看看', '多看网上的照片', '在家休息', '拍很多照片'],
    ['导游提醒大家，山上气温比山下低得多，而且天气变化快，最好随身带一件外套。', 'Hướng dẫn viên nhắc mọi người, nhiệt độ trên núi thấp hơn dưới chân núi nhiều, lại thay đổi nhanh, tốt nhất mang theo một chiếc áo khoác.', '导游为什么让大家带外套？', 'Vì sao hướng dẫn viên bảo mọi người mang áo khoác?', '山上冷，天气变化快', '山下比山上冷', '外套可以挡太阳', '景区要求穿外套'],
    ['这次旅行虽然遇到了不少麻烦，比如航班延误、行李丢失，但正是这些意外，让旅程变得难忘。', 'Chuyến đi này tuy gặp không ít rắc rối như chuyến bay bị hoãn, mất hành lý, nhưng chính những sự cố ấy làm hành trình trở nên khó quên.', '作者对这次旅行的态度是什么？', 'Thái độ của tác giả về chuyến đi này là gì?', '虽有麻烦，但很难忘', '非常后悔', '以后再也不旅行了', '一切都很顺利']
  ]
};

/* 11 · Quế Lâm · Bè tre sông Ly (thanh điệu): từ không có thanh nhẹ, không có 一/不, không có 2 thanh 3 liền nhau */
G.thanhdieu = {
  1: ['中国', '老师', '喝茶', '米饭', '汉语', '火车', '飞机', '医生', '今天', '明天', '电视', '苹果', '桂林', '北京', '天气', '上海', '大学', '商店', '学校', '工作', '咖啡', '饭店', '熊猫', '长城'],
  2: ['旅游', '环境', '经济', '决定', '准备', '历史', '文化', '风景', '普通', '竹筏', '交通', '习惯', '重要', '安排', '礼物', '美丽', '解决', '城市', '节日', '森林', '着急', '比赛', '机场'],
  3: ['山清水秀', '人山人海', '名胜古迹', '风景如画', '自然风光', '世界遗产', '博物馆', '少数民族', '五颜六色', '千方百计', '东南西北', '春夏秋冬', '心旷神怡', '流连忘返', '甲天下', '火车站', '高速公路', '图书馆']
};

/* 12 · Côn Minh · Xếp đá Thạch Lâm (sắp xếp câu): [các mảnh theo đúng thứ tự, nghĩa, [cách sắp khác cũng đúng (chỉ số)]] */
G.thachlam = {
  1: [
    [['我', '想', '喝', '一杯茶'], 'Tôi muốn uống một cốc trà.'],
    [['你', '叫', '什么', '名字'], 'Bạn tên là gì?'],
    [['我们', '一起', '去', '长城', '吧'], 'Chúng mình cùng đi Trường Thành nhé.'],
    [['这', '是', '我的', '护照'], 'Đây là hộ chiếu của tôi.'],
    [['请问', '火车站', '在', '哪儿'], 'Xin hỏi ga tàu ở đâu?'],
    [['他', '在', '饭店', '吃饭'], 'Anh ấy ăn cơm ở nhà hàng.'],
    [['今天', '天气', '很', '好'], 'Hôm nay thời tiết rất đẹp.', [[1, 0, 2, 3]]],
    [['我', '不', '喜欢', '喝', '咖啡'], 'Tôi không thích uống cà phê.']
  ],
  2: [
    [['请', '把', '护照', '给我', '看一下'], 'Vui lòng đưa hộ chiếu cho tôi xem.'],
    [['我的', '手机', '被', '弟弟', '弄坏了'], 'Điện thoại của tôi bị em trai làm hỏng.'],
    [['他', '汉语', '说得', '比我', '流利'], 'Anh ấy nói tiếng Trung lưu loát hơn tôi.', [[1, 0, 2, 3, 4]]],
    [['我', '从来', '没', '吃过', '北京烤鸭'], 'Tôi chưa bao giờ ăn vịt quay Bắc Kinh.'],
    [['桌子上', '放着', '一张', '地图'], 'Trên bàn đặt một tấm bản đồ.'],
    [['虽然', '很累', '但是', '大家', '很开心'], 'Tuy rất mệt nhưng mọi người rất vui.', [[3, 0, 1, 2, 4]]],
    [['我们', '打算', '坐高铁', '去', '上海'], 'Chúng tôi định đi tàu cao tốc đến Thượng Hải.'],
    [['这个', '城市', '越来越', '漂亮了'], 'Thành phố này ngày càng đẹp.']
  ],
  3: [
    [['长城', '不仅', '是中国的象征', '而且', '是世界遗产'], 'Trường Thành không chỉ là biểu tượng của Trung Quốc mà còn là di sản thế giới.'],
    [['为了', '赶上火车', '他', '天没亮', '就出门了'], 'Để kịp chuyến tàu, anh ấy ra khỏi nhà khi trời chưa sáng.', [[2, 0, 1, 3, 4]]],
    [['这里的', '风景', '美得', '让人', '不想离开'], 'Phong cảnh ở đây đẹp đến mức khiến người ta không muốn rời đi.'],
    [['即使', '下大雨', '我们', '也要', '去看兵马俑'], 'Cho dù mưa to, chúng tôi vẫn muốn đi xem binh mã dũng.', [[2, 0, 1, 3, 4]]],
    [['与其', '在家', '睡觉', '不如', '出去走走'], 'Ở nhà ngủ chẳng bằng ra ngoài đi dạo.'],
    [['他', '连', '一句', '汉语', '都不会说'], 'Anh ấy đến một câu tiếng Trung cũng không biết nói.'],
    [['我们', '被', '眼前的美景', '深深地', '吸引住了'], 'Chúng tôi bị cảnh đẹp trước mắt cuốn hút sâu sắc.', [[0, 3, 1, 2, 4]]],
    [['只有', '亲自来一趟', '才能', '感受到', '它的美'], 'Chỉ khi tự mình đến một chuyến mới cảm nhận được vẻ đẹp của nó.']
  ]
};

module.exports = G;
