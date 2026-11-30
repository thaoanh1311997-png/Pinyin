# Ra đề ôn thi

Web mini: chọn môn → bấm "Ra đề mới" → làm bài → nộp để chấm. Có ô dán cấu trúc đề để tự tạo dạng đề mới.

## Thêm một bộ đề mới (đợt thi mới)

1. Tạo `data/<id>.js` với nội dung `window.ONTHI_SETS.push({...})`:
   - `id`, `name`, `short`
   - `banks`: ngân hàng câu theo dạng
     - `mcq`: `{q, o:[4 lựa chọn], a: số thứ tự đáp án đúng, src}`
     - `sx` (sắp xếp): `{p:[các mảnh], a: câu đúng, src}`
     - `ss` (sửa câu sai): `{q: câu sai, a: câu đúng ("A / B" nếu nhiều cách), n: giải thích, src}`
     - `dt` (điền trống): `{q: câu có ＿＿＿, a:[các đáp án chấp nhận], vi?, src}`
     - `tv`, `vt` (dịch câu), `tvd`, `vtd` (dịch đoạn): `{zh, vi, py?, src}`
   - Mỗi câu có thể thêm `x` (giải thích), `g` (mã thẻ ngữ pháp), MCQ thêm `xo` (giải thích từng lựa chọn).
   - `cards`: thẻ ngữ pháp `{id, les, title, f:[công thức], note:[giải thích], ex:[[zh, vi]], warn:[bẫy]}` (hiện trong Sổ ngữ pháp).
   - `structures`: các đề mặc định `{id, name, icon, color: coral|teal|blue, date: "YYYY-MM-DD", min, sections:[{type, n, pts}]}`
2. Thêm `id` vào mảng trong `data/sets.js` (bộ cuối cùng là bộ mặc định).

## Tài liệu ôn (tai-lieu.html)
Song ngữ 2 cột / Luyện dịch (chỉ tiếng Việt, ô viết lưu localStorage `tl.w.*`) / Ngữ pháp (bảng chung + từng bài), nút In (CSS print A4).
Tài liệu có sẵn: `data/doc-<id>.js` → `window.ONTHI_DOCS.push({id,name,builtin:true,lessons:[{n,zh,vi,texts:[{zh,vi,phu,pairs:[[zh,vi]]}],grammar:[{title,f:[],note,ex:[[zh,vi]],warn:[]}]}]})`, khai báo trong `data/docs.js`.
Tài liệu mới: đọc PDF (pdf.js, trang scan → Tesseract OCR), Word (mammoth), ảnh, .txt/dán chữ → chia bài theo 第X课/Bài N → Groq (key trong localStorage `bb.groq`, đặt qua `?gq=`) dịch + soạn ngữ pháp → lưu IndexedDB `ot-docs`. Không commit key.

## Tổng hợp ngữ pháp (ngu-phap.html)
Một trang in hết các bài: tab Tổng hợp ngữ pháp (bảng tóm tắt + từng điểm, lấy `grammar` của `data/doc-hn4-15-25.js`) và tab Câu trọng tâm (`data/cau-trong-tam-15-25.js`). Thẻ mở trang nằm ở trang chủ Ôn thi (chỉ bộ hn4-15-25). Câu ví dụ có giọng đọc thu sẵn (xem tools/voice).

## Ôn nhanh mỗi ngày (on-nhanh.html)
20 thẻ/ngày, lặp lại ngắt quãng (hộp 0–6, ôn lại sau 0/1/2/4/7/15/30 ngày; sai → gặp lại sau 3 thẻ và ngày mai).
Hai môn tách riêng (tab 📘 Giáo trình · 📖 Đọc hiểu, mỗi môn hàng thẻ + tiến độ riêng: ot.qday.gt / ot.qday.dh, ot.srs / ot.srs.dh): câu trọng tâm ngữ pháp (`data/cau-trong-tam-15-25.js`) và từ đồng nghĩa Đọc hiểu (`data/doc-hieu-tu.js`, lấy từ file "Ôn thi Đọc hiểu - 12 bài"). Tỉ lệ thẻ Đọc hiểu tăng trước kỳ thi Đọc hiểu (lịch thi trong `EXAMS`).
Tiến độ: `ot.srs` (mảng {id,b,d,at,w,n}, gộp theo id khi đồng bộ ☁), `ot.qday` (hàng thẻ hôm nay), `ot.qdone`, `ot.qmode`.
