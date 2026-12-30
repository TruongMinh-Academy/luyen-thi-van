# Bản duyệt giao diện mới (30/12/2026)

Trang bấm thử, tách khỏi app đang chạy. Mở `index.html` qua máy chủ tĩnh (`python3 -m http.server`). Tên học sinh là tên giả; lịch, học phí, sĩ số giống thật.

- `du-lieu.js`: dữ liệu mẫu + phép tính dùng chung (buổi trong tháng, học phí, nội dung chuyển khoản, mã VietQR).
- `quan-ly.js`: app của cô. `phu-huynh.js`: trang phụ huynh, app ngân hàng mô phỏng, đường đi của tiền.

Quy tắc đang dùng, chờ người dùng duyệt:
- Học phí = học phí mỗi buổi × (buổi theo lịch − buổi lớp nghỉ − buổi em nghỉ). Tháng nào tính tháng đó.
- Mỗi lớp một link + một mã QR cố định; tháng nào mở ra cũng là học phí tháng đang thu. Phụ huynh quét QR lớp (hoặc bấm link), chọn tên con, ra QR chuyển khoản riêng của con. Không cần cài app.
- Tạo lớp một lần là xong: tên, lịch, học phí, ngày học đầu tiên, danh sách học sinh; lưu xong có ngay link, mã QR và tin nhắn Zalo. Gửi Zalo: chọn tháng, xưng "cô" hoặc "em".
- Lời với phụ huynh (người dùng chốt 30/12/2026): nhẹ nhàng, lễ độ, "cô nhờ các bác". Cấm "Cô sẽ xem lại" và mọi câu so số buổi phụ huynh chọn với sổ, giục đóng tiền, nhắc lỗi. Chênh số buổi chỉ báo cho cô ở mục "Cần xem".
- Tin Zalo (người dùng chốt 30/12/2026): lời cô gửi lại thông tin học phí, ghi số buổi của lớp rồi nhờ các bác chủ động trừ đi số buổi nghỉ của các con (nếu có) giúp cô. Không nhắc đóng bù trong tin; đóng bù chỉ có trên trang mở từ link.
- Câu chữ do ChatGPT viết và soát (30/12/2026). Từ dùng thống nhất: link, QR, app, chép, đóng bù, thôi học, tiền về.
- Phụ huynh: mặc định số buổi cao nhất còn phải đóng, chỉ giảm được; tháng trước đóng bù bằng cách thêm buổi, mặc định 0. Không dùng chữ "nợ".
- Nội dung chuyển khoản: `TM070 12T4 T12B4 [T11B2] TEN` (mã học sinh, mã lớp, tháng + số buổi, tên nếu còn chỗ), tối đa 25 ký tự khi đóng 1 đến 2 tháng.
- Số buổi phụ huynh chọn ít hơn sổ, hoặc nội dung không đọc được ⇒ vào mục "Cần xem", cô quyết định.
