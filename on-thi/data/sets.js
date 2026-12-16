/* Danh sách bộ đề. Thêm bộ mới: tạo data/<id>.js (window.ONTHI_SETS.push({...})) rồi thêm id vào mảng dưới (thứ tự = thứ tự nút chọn sách).
   Bộ mặc định khi chưa chọn: ONTHI_DEFAULT. Sách đang chọn lưu ở ot.set (dùng chung cho Tài liệu ôn, Tổng hợp ngữ pháp, Ôn nhanh). */
window.ONTHI_DEFAULT="ck-hk5";
["hn4-15-25","hn1-1-25","ck-hk5"].forEach(function(id){ document.write('<script src="data/' + id + '.js?v=4"><\/script>'); });
