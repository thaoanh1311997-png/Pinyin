// Hành Trình Hoa Hạ · các ga + địa danh (nguồn, chưa có pinyin; build.cjs thêm pinyin)
// spot: [zh, tên Việt, 1 dòng giới thiệu, câu zh, câu Việt, [[từ, nghĩa], ...]]
module.exports = [
  { id: 'youyiguan', zh: '友谊关', vi: 'Hữu Nghị Quan', prov: 'Bằng Tường · Quảng Tây', lon: 106.75, lat: 22.02, game: 'hoithoai',
    spots: [
      ['友谊关', 'Hữu Nghị Quan', 'Cửa khẩu nối Lạng Sơn với Bằng Tường, cổng vào Trung Quốc của chuyến tàu.', '我们从友谊关进入中国。', 'Chúng tôi vào Trung Quốc qua Hữu Nghị Quan.', [['友谊', 'tình hữu nghị'], ['进入', 'đi vào']]],
      ['凭祥', 'Bằng Tường', 'Thành phố biên giới của Quảng Tây, nhiều hoa quả Việt Nam được chở qua đây.', '凭祥离越南很近。', 'Bằng Tường rất gần Việt Nam.', [['离', 'cách'], ['近', 'gần']]],
      ['护照', 'Hộ chiếu', 'Mang theo hộ chiếu và thị thực để làm thủ tục nhập cảnh.', '过关的时候要带好护照。', 'Lúc qua cửa khẩu phải mang theo hộ chiếu.', [['护照', 'hộ chiếu'], ['过关', 'qua cửa khẩu']]]
    ] },
  { id: 'nanning', zh: '南宁', vi: 'Nam Ninh', prov: 'Thủ phủ Quảng Tây', lon: 108.37, lat: 22.82, game: 'goimon',
    spots: [
      ['青秀山', 'Thanh Tú Sơn', 'Công viên núi xanh mát ngay giữa thành phố.', '周末很多人去青秀山散步。', 'Cuối tuần nhiều người đến Thanh Tú Sơn đi dạo.', [['周末', 'cuối tuần'], ['散步', 'đi dạo']]],
      ['老友粉', 'Bún "bạn già"', 'Món bún chua cay nổi tiếng nhất Nam Ninh.', '老友粉又酸又辣，非常好吃。', 'Bún bạn già vừa chua vừa cay, rất ngon.', [['酸', 'chua'], ['辣', 'cay']]],
      ['中山路', 'Phố Trung Sơn', 'Phố ẩm thực về đêm, đủ món ăn vặt.', '晚上我们去中山路吃小吃。', 'Buổi tối chúng tôi đến phố Trung Sơn ăn vặt.', [['晚上', 'buổi tối'], ['小吃', 'món ăn vặt']]]
    ] },
  { id: 'guangzhou', zh: '广州', vi: 'Quảng Châu', prov: 'Thủ phủ Quảng Đông', lon: 113.26, lat: 23.13, game: 'diemtam',
    spots: [
      ['广州塔', 'Tháp Quảng Châu', 'Tháp truyền hình eo thon bên sông Châu Giang.', '广州塔的外号叫"小蛮腰"。', 'Tháp Quảng Châu có biệt danh là "eo thon".', [['外号', 'biệt danh'], ['塔', 'tháp']]],
      ['早茶', 'Trà sáng', 'Người Quảng Đông thích vừa uống trà vừa ăn điểm tâm.', '广东人喜欢一边喝茶，一边吃点心。', 'Người Quảng Đông thích vừa uống trà vừa ăn điểm tâm.', [['点心', 'điểm tâm'], ['一边', 'vừa… vừa…']]],
      ['珠江', 'Sông Châu Giang', 'Buổi tối đi thuyền ngắm đèn hai bên bờ sông.', '晚上可以坐船看珠江夜景。', 'Buổi tối có thể đi thuyền ngắm cảnh đêm sông Châu Giang.', [['坐船', 'đi thuyền'], ['夜景', 'cảnh đêm']]]
    ] },
  { id: 'hangzhou', zh: '杭州', vi: 'Hàng Châu', prov: 'Thủ phủ Chiết Giang', lon: 120.15, lat: 30.27, game: 'haicha',
    spots: [
      ['西湖', 'Tây Hồ', 'Hồ nổi tiếng nhất Hàng Châu, có cầu Đoạn Kiều và tháp Lôi Phong.', '西湖的风景一年四季都很美。', 'Phong cảnh Tây Hồ đẹp quanh năm.', [['风景', 'phong cảnh'], ['四季', 'bốn mùa']]],
      ['龙井茶', 'Trà Long Tỉnh', 'Trà xanh nổi tiếng, trồng trên đồi quanh Tây Hồ.', '杭州的龙井茶很有名。', 'Trà Long Tỉnh của Hàng Châu rất nổi tiếng.', [['茶', 'trà'], ['有名', 'nổi tiếng']]],
      ['灵隐寺', 'Chùa Linh Ẩn', 'Ngôi chùa cổ nổi tiếng trong núi rừng Hàng Châu.', '灵隐寺是杭州很有名的寺庙。', 'Chùa Linh Ẩn là ngôi chùa rất nổi tiếng ở Hàng Châu.', [['寺庙', 'chùa'], ['很有名', 'rất nổi tiếng']]]
    ] },
  { id: 'shanghai', zh: '上海', vi: 'Thượng Hải', prov: 'Thành phố cảng bên sông Hoàng Phố', lon: 121.47, lat: 31.23, game: 'metro',
    spots: [
      ['外滩', 'Bến Thượng Hải', 'Dãy nhà cổ kiểu châu Âu bên sông Hoàng Phố.', '晚上的外滩灯光非常漂亮。', 'Đèn ở Bến Thượng Hải buổi tối rất đẹp.', [['灯光', 'ánh đèn'], ['漂亮', 'đẹp']]],
      ['东方明珠', 'Tháp Minh Châu Phương Đông', 'Tháp có những quả cầu tròn, biểu tượng của Thượng Hải.', '东方明珠在黄浦江边。', 'Tháp Minh Châu Phương Đông ở bên sông Hoàng Phố.', [['江边', 'bên sông'], ['东方', 'phương Đông']]],
      ['豫园', 'Dự Viên', 'Khu vườn cổ kiểu Giang Nam giữa lòng thành phố.', '豫园是一座古典园林。', 'Dự Viên là một khu vườn cổ điển.', [['园林', 'vườn cảnh'], ['古典', 'cổ điển']]]
    ] },
  { id: 'beijing', zh: '北京', vi: 'Bắc Kinh', prov: 'Thủ đô Trung Quốc', lon: 116.40, lat: 39.90, game: 'truongthanh',
    spots: [
      ['长城', 'Vạn Lý Trường Thành', 'Bức tường dài hơn 20 nghìn km, uốn lượn trên núi.', '不到长城非好汉。', 'Chưa đến Trường Thành chưa phải hảo hán.', [['长城', 'Trường Thành'], ['好汉', 'hảo hán']]],
      ['故宫', 'Cố Cung', 'Tử Cấm Thành, nơi các hoàng đế từng sống.', '故宫以前是皇帝住的地方。', 'Cố Cung trước đây là nơi hoàng đế ở.', [['皇帝', 'hoàng đế'], ['以前', 'trước đây']]],
      ['天安门', 'Thiên An Môn', 'Sáng sớm có lễ thượng cờ ở quảng trường.', '很多游客早上去天安门广场看升旗。', 'Nhiều du khách sáng sớm đến quảng trường Thiên An Môn xem thượng cờ.', [['游客', 'du khách'], ['广场', 'quảng trường']]],
      ['北京烤鸭', 'Vịt quay Bắc Kinh', 'Món ăn nhất định phải thử khi đến Bắc Kinh.', '来北京一定要尝尝北京烤鸭。', 'Đến Bắc Kinh nhất định phải nếm thử vịt quay Bắc Kinh.', [['烤鸭', 'vịt quay'], ['尝', 'nếm']]]
    ] },
  { id: 'xian', zh: '西安', vi: 'Tây An', prov: 'Kinh đô cổ · Thiểm Tây', lon: 108.94, lat: 34.34, game: 'binhma',
    spots: [
      ['兵马俑', 'Binh mã dũng', 'Đội quân đất nung canh lăng Tần Thủy Hoàng.', '兵马俑已经有两千多年的历史了。', 'Binh mã dũng đã có lịch sử hơn hai nghìn năm.', [['历史', 'lịch sử'], ['两千多年', 'hơn hai nghìn năm']]],
      ['西安城墙', 'Tường thành Tây An', 'Tường thành cổ còn nguyên vẹn, có thể đạp xe trên đó.', '可以在西安城墙上骑自行车。', 'Có thể đạp xe trên tường thành Tây An.', [['城墙', 'tường thành'], ['骑自行车', 'đạp xe']]],
      ['回民街', 'Phố Hồi Dân', 'Con phố ăn vặt nổi tiếng, có bánh kẹp thịt.', '回民街有很多好吃的小吃。', 'Phố Hồi Dân có rất nhiều món ăn vặt ngon.', [['好吃', 'ngon'], ['小吃', 'món ăn vặt']]]
    ] },
  { id: 'chengdu', zh: '成都', vi: 'Thành Đô', prov: 'Thủ phủ Tứ Xuyên', lon: 104.07, lat: 30.67, game: 'gautruc',
    spots: [
      ['熊猫基地', 'Cơ sở gấu trúc', 'Nơi nuôi và nghiên cứu gấu trúc lớn.', '在成都可以看到可爱的大熊猫。', 'Ở Thành Đô có thể ngắm gấu trúc lớn đáng yêu.', [['熊猫', 'gấu trúc'], ['可爱', 'đáng yêu']]],
      ['宽窄巷子', 'Ngõ Rộng Hẹp', 'Ba con ngõ cổ với nhà xưa và quán trà.', '宽窄巷子有很多老房子和茶馆。', 'Ngõ Rộng Hẹp có nhiều nhà cổ và quán trà.', [['老房子', 'nhà cũ'], ['茶馆', 'quán trà']]],
      ['川菜', 'Món Tứ Xuyên', 'Đặc trưng là vị tê của hoa tiêu và vị cay.', '四川菜的特点是又麻又辣。', 'Đặc điểm của món Tứ Xuyên là vừa tê vừa cay.', [['特点', 'đặc điểm'], ['麻', 'tê']]]
    ] },
  { id: 'chongqing', zh: '重庆', vi: 'Trùng Khánh', prov: 'Thành phố núi', lon: 106.55, lat: 29.56, game: 'lau',
    spots: [
      ['洪崖洞', 'Hồng Nhai Động', 'Khu nhà sàn nhiều tầng bám vách núi, lên đèn buổi tối.', '晚上的洪崖洞像童话里的城市。', 'Hồng Nhai Động buổi tối giống thành phố trong truyện cổ tích.', [['童话', 'truyện cổ tích'], ['像', 'giống']]],
      ['重庆火锅', 'Lẩu Trùng Khánh', 'Lẩu dầu đỏ rất cay, ăn kèm nhiều món nhúng.', '重庆火锅很辣，但是大家都很爱吃。', 'Lẩu Trùng Khánh rất cay nhưng ai cũng thích ăn.', [['火锅', 'lẩu'], ['爱吃', 'thích ăn']]],
      ['李子坝', 'Ga Lý Tử Bá', 'Tàu đường sắt nhẹ chạy xuyên qua một tòa nhà.', '在李子坝可以看到轻轨从楼里穿过去。', 'Ở Lý Tử Bá có thể thấy tàu điện chạy xuyên qua tòa nhà.', [['轻轨', 'đường sắt nhẹ'], ['穿过', 'xuyên qua']]]
    ] },
  { id: 'zhangjiajie', zh: '张家界', vi: 'Trương Gia Giới', prov: 'Hồ Nam', lon: 110.48, lat: 29.12, game: 'docHieu',
    spots: [
      ['森林公园', 'Công viên rừng quốc gia', 'Những cột đá cao vút giữa mây, công viên rừng quốc gia đầu tiên của Trung Quốc.', '张家界是中国第一个国家森林公园。', 'Trương Gia Giới là công viên rừng quốc gia đầu tiên của Trung Quốc.', [['森林', 'rừng'], ['公园', 'công viên']]],
      ['天门山', 'Thiên Môn Sơn', 'Núi có hang đá tự nhiên khổng lồ xuyên qua, gọi là Thiên Môn Động.', '天门山上有一个很大的山洞，叫"天门洞"。', 'Trên núi Thiên Môn có một hang núi rất lớn, gọi là "Thiên Môn Động".', [['山洞', 'hang núi'], ['叫', 'gọi là']]],
      ['玻璃桥', 'Cầu kính', 'Cầu đáy kính bắc qua hẻm núi sâu.', '走在玻璃桥上，很多人都不敢往下看。', 'Đi trên cầu kính, nhiều người không dám nhìn xuống.', [['玻璃', 'kính'], ['不敢', 'không dám']]]
    ] },
  { id: 'guilin', zh: '桂林', vi: 'Quế Lâm', prov: 'Quảng Tây', lon: 110.29, lat: 25.27, game: 'thanhdieu',
    spots: [
      ['漓江', 'Sông Ly', 'Dòng sông uốn quanh những ngọn núi đá vôi.', '坐竹筏游漓江，风景像一幅画。', 'Đi bè tre trên sông Ly, phong cảnh như một bức tranh.', [['竹筏', 'bè tre'], ['画', 'bức tranh']]],
      ['象鼻山', 'Núi Voi', 'Ngọn núi giống con voi đang vươn vòi uống nước.', '象鼻山看起来像一头大象在喝水。', 'Núi Voi trông giống một con voi đang uống nước.', [['大象', 'con voi'], ['看起来', 'trông có vẻ']]],
      ['桂林山水', 'Non nước Quế Lâm', 'Câu ca ngợi quen thuộc: non nước Quế Lâm đẹp nhất thiên hạ.', '桂林山水甲天下。', 'Non nước Quế Lâm đẹp nhất thiên hạ.', [['山水', 'non nước'], ['天下', 'thiên hạ']]]
    ] },
  { id: 'kunming', zh: '昆明', vi: 'Côn Minh', prov: 'Thủ phủ Vân Nam', lon: 102.83, lat: 24.88, game: 'thachlam',
    spots: [
      ['石林', 'Thạch Lâm', 'Rừng đá vôi với vô số cột đá đủ hình dáng.', '石林里的石头有各种各样的形状。', 'Đá ở Thạch Lâm có đủ loại hình dáng.', [['石头', 'đá'], ['形状', 'hình dáng']]],
      ['滇池', 'Hồ Điền Trì', 'Mùa đông có hàng nghìn con mòng biển bay về.', '冬天很多海鸥飞到滇池。', 'Mùa đông có rất nhiều mòng biển bay đến hồ Điền Trì.', [['冬天', 'mùa đông'], ['海鸥', 'mòng biển']]],
      ['春城', 'Thành phố mùa xuân', 'Khí hậu ôn hòa quanh năm nên Côn Minh được gọi là "Xuân Thành".', '昆明一年四季都像春天，所以叫"春城"。', 'Côn Minh bốn mùa đều như mùa xuân, nên gọi là "Xuân Thành".', [['春天', 'mùa xuân'], ['所以', 'cho nên']]]
    ] },
  { id: 'hekou', zh: '河口', vi: 'Hà Khẩu · Lào Cai', prov: 'Vân Nam · về Việt Nam', lon: 103.95, lat: 22.51, game: 'tongon',
    spots: [
      ['河口', 'Hà Khẩu', 'Thị trấn biên giới đối diện Lào Cai, chỉ cách một con sông.', '河口和越南老街只隔着一条河。', 'Hà Khẩu và Lào Cai của Việt Nam chỉ cách nhau một con sông.', [['隔', 'cách'], ['河', 'sông']]],
      ['回家', 'Về nhà', 'Qua cầu là về đến Lào Cai, kết thúc chuyến tàu.', '旅行结束了，我们回家吧！', 'Chuyến đi kết thúc rồi, chúng ta về nhà thôi!', [['旅行', 'du lịch'], ['结束', 'kết thúc']]]
    ] }
];
