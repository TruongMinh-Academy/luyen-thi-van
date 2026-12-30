# Bản duyệt giao diện mới (30/12/2026)

Trang bấm thử, tách khỏi app đang chạy. Mở `index.html` qua máy chủ tĩnh (`python3 -m http.server`). Tên học sinh là tên giả; lịch, học phí, sĩ số giống thật.

- `du-lieu.js`: dữ liệu mẫu + phép tính dùng chung (buổi trong tháng, học phí, nội dung chuyển khoản, mã VietQR).
- `quan-ly.js`: app của cô. `phu-huynh.js`: trang phụ huynh, app ngân hàng mô phỏng, đường đi của tiền.

Quy tắc đang dùng, chờ người dùng duyệt:
- Học phí = học phí mỗi buổi × (buổi theo lịch − buổi lớp nghỉ − buổi em nghỉ). Tháng nào tính tháng đó.
- Phụ huynh: mặc định số buổi cao nhất còn phải đóng, chỉ giảm được; tháng trước đóng bù bằng cách thêm buổi, mặc định 0. Không dùng chữ "nợ".
- Nội dung chuyển khoản: `TM070 12T4 T12B4 [T11B2] TEN` (mã học sinh, mã lớp, tháng + số buổi, tên nếu còn chỗ), tối đa 25 ký tự khi đóng 1 đến 2 tháng.
- Số buổi phụ huynh chọn ít hơn sổ, hoặc nội dung không đọc được ⇒ vào mục "Cần xem", cô quyết định.
