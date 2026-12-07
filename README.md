# Học phí · Lớp Văn cô Thảo (Trường Minh Academy)

- **Trang phụ huynh**: `index.html`. Link gửi nhóm Zalo của từng lớp là `…/?lop=MÃ_LỚP`. Phụ huynh bấm tên con và thấy số buổi đã học, số tiền cần đóng (cộng dồn tháng chưa đóng), mã VietQR Techcombank có điền sẵn số tiền và nội dung (mã học sinh, tên con, tháng).
- **Trang quản lý**: `quan-ly.html`. Dùng để quản lý lớp, lịch học, điểm danh, công nợ, đối soát chuyển khoản và copy tin nhắn Zalo.
- **Dữ liệu**: `data.json`. Bản này là **dữ liệu ảo** (tên học sinh giả), sinh bằng `python3 tools/tao-du-lieu-ao.py`.

Bản hiện tại: trang quản lý lưu thay đổi trong trình duyệt. Muốn cập nhật trang phụ huynh thì bấm **Cài đặt → Tải file data.json**, rồi tải file đó lên kho thay file cũ. Bản sau sẽ nối Google Sheets để tự cập nhật.

Bật trang web: Settings → Pages → Branch `main`, thư mục `/ (root)` → Save.
