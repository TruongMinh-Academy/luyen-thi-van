# Lớp Văn cô Thảo (Trường Minh Academy)

- **App của cô**: `quan-ly.html` (`so.js` lưu sổ và đồng bộ, `quan-ly.js` màn hình và thao tác).
- **Trang phụ huynh**: `index.html` + `phu-huynh.js`. Mỗi lớp một link cố định `?lop=12T4-XXXXXX` (sáu ký tự cuối là chìa khoá riêng của lớp, app tự tạo, chỉ nằm trong sổ; máy chủ chỉ trả danh sách khi chìa khoá đúng); chọn con xong địa chỉ thành `?lop=12T4-XXXXXX&con=TM045`, lưu ra màn hình chính là mở đúng trang của con.
- **Phép tính dùng chung**: `chung.js` (buổi trong tháng, học phí, nội dung chuyển khoản, mã VietQR, so sánh hai bản sổ). Máy chủ dùng đúng tệp này.
- **Máy chủ**: Google Apps Script, mã ở `may-chu/nguon.js`. Sửa `nguon.js` hoặc `chung.js` ⇒ chạy `node tools/dung-may-chu.mjs` để ghép lại `may-chu/Code.gs`.
- `may-chu/Sua.gs`: phần bổ sung đang chạy cùng `Mã.gs` (bản `Code.gs` ở commit `023c524`) trên máy chủ thật: chìa khoá từng lớp, đăng nhập bằng cách chọn tên, lớp thu gộp hai tháng. Đổi tệp này ⇒ người dùng mở `chep-ma.html#co=<email cô>`, chép, dán đè cả tệp Sua.gs rồi phát hành phiên bản mới. Email chỉ điền lúc chép (`@@CO@@`), không ghi vào kho công khai. Dán trọn `Code.gs` mới thì bỏ được tệp Sua.
- Đăng nhập (31/12/2026, người dùng chốt): màn đầu có hai nút **Cô Thảo** và **Admin**, bấm là mã 6 số về đúng email của người đó (`dnVai`, `dnXac` với `vai`). Admin = người có vai `admin` trong tab NguoiDung, Cô Thảo = người có tên "Cô Thảo". Mỗi tên tối đa 10 mã trong 6 giờ. Người khác bấm **Dùng email khác**.
- Link cập nhật sổ: `quan-ly.html#sua=<base64url của danh sách việc>`, dạng việc ghi ở `VIEC_SUA` trong `quan-ly.js`. Dùng khi cô nhắn danh sách lớp, lịch nghỉ: tạo link, gửi riêng, cô xem lại rồi bấm Cập nhật sổ. Việc có `?` ở đầu là việc phải xác nhận, chọn mới sửa. Lớp thu gộp hai tháng: `lop.gop = { tháng thu: tháng gộp vào }`, đặt bằng việc `so` có hai tháng; trang phụ huynh và tin Zalo tự cộng hai tháng. Link có tên học sinh nên không ghi vào kho.
- `du-lieu-cu.js` chuyển dữ liệu app cũ sang dạng mới.

**Chữ với phụ huynh**: nhẹ nhàng, lễ độ, nhưng mỗi màn hướng dẫn chỉ một chữ "ạ" ở câu mở đầu; các bước viết gọn, không lặp "Các bác" (người dùng góp ý 31/12/2026).

## Trạng thái
Máy chủ đã triển khai và nối vào `cau-hinh.js` (30/12/2026). Trang phụ huynh chỉ đọc từ sổ trên mạng. `mayChu` để trống ⇒ app của cô lưu trên máy đang dùng, không tự ghi nhận chuyển khoản. Sửa máy chủ: dán lại `may-chu/Code.gs`, Quản lý tuỳ chọn triển khai ▸ bút chì ▸ Phiên bản mới để giữ nguyên địa chỉ.

## Nối máy chủ
1. Tạo Google Sheet mới bằng Gmail riêng (sổ có tên học sinh) ▸ Tiện ích mở rộng ▸ Apps Script. Xoá mã có sẵn, dán `may-chu/Code.gs`, lưu. `appsscript.json` không bắt buộc: `caiDat` tự báo nếu múi giờ dự án chưa phải GMT+7.
2. Chọn hàm `caiDat` ▸ Chạy ▸ cấp quyền. Nhật ký phải ghi "ĐÃ CÀI XONG".
3. Triển khai ▸ Tùy chọn triển khai mới ▸ Ứng dụng web ▸ Thực thi: Tôi, Quyền truy cập: Bất kỳ ai. Chép địa chỉ `/exec` vào `cau-hinh.js`.
4. Đăng nhập app trên đúng máy cô vẫn điểm danh, bấm **Đưa sổ lên mạng**.
5. Nối điện thoại báo tiền về (mục dưới).
6. `data.json` (sổ cũ có tên học sinh) đã gỡ khỏi kho 31/12/2026; lịch sử git vẫn giữ bản cũ. `goc.json` chỉ có mã và dấu vết từng mục của bản đó, để máy cô biết đã ghi thêm gì sau 8/12.

Khoá phiên, khoá thông báo, khoá nhận tiền về do `caiDat` tự tạo trong Thuộc tính tập lệnh, không nằm trong kho.

## Nối điện thoại báo tiền về
App Techcombank không có kênh Email trong mục Thông báo biến động số dư (ảnh người dùng gửi 30/12/2026), nên điện thoại đang nhận thông báo của app Techcombank tự chuyển tiếp nguyên văn về máy chủ.
- Địa chỉ nhận: `<địa chỉ /exec>?bao=<KHOA_BAO>`, kiểu POST, thân `text/plain` gồm tiêu đề và nội dung thông báo. Lấy ở Cài đặt ▸ Báo tiền về từ điện thoại ▸ Cách nối (chỉ người quản lý thấy). Khoá này chỉ gửi vào được, không xem được sổ; lộ thì bấm Đổi địa chỉ.
- Android: MacroDroid, khi có thông báo của Techcombank Mobile thì gửi HTTP POST với thân `{not_title}` xuống dòng `{notification}`. Chỉ cho quyền đọc thông báo; Techcombank chặn đăng nhập khi có app được cấp quyền trợ năng.
- Máy chủ chỉ ghi tiền vào có mã học sinh hoặc chữ học phí, bỏ thông báo gửi lặp, không lưu số dư.
- Bộ đọc mới thử với mẫu tự soạn, cần chỉnh theo thông báo thật.
- Điện thoại mất mạng lúc báo thì khoản đó không tới: dùng Dán sao kê, app tự bỏ khoản đã có.

Nếu ngân hàng gửi được email: thêm lại dịch vụ Gmail và quyền `gmail.readonly` vào `appsscript.json`, chạy `caiDat`, rồi `thuDocEmail` để xem app đọc ra sao; địa chỉ gửi khác `techcombank.com.vn` thì đặt thuộc tính `MAIL_TU`. Điện thoại đã báo thì máy chủ thôi đọc email (xoá thuộc tính `BAO_LUC` để đọc lại).

## Quy tắc
- Học phí tháng = học phí mỗi buổi × (buổi theo lịch − buổi lớp nghỉ − buổi em nghỉ). Đổi lịch, đổi học phí có ngày áp dụng, tháng cũ giữ nguyên. Đóng bù tính theo học phí của tháng đó.
- Trang phụ huynh hiện tháng cô gửi tin gần nhất. Mặc định số buổi cao nhất còn phải đóng, chỉ giảm được; đóng bù mặc định 0.
- Lời với phụ huynh nhẹ nhàng, lễ độ. Không viết "Cô sẽ xem lại", không so số buổi các bác chọn với sổ, không nhắc lỗi, không giục, không dùng chữ "nợ". Tin Zalo không nhắc đóng bù. Chênh lệch chỉ hiện ở mục "Cần xem" của cô.
- Câu chữ mới phải qua ChatGPT soát. Từ thống nhất: link, QR, app, chép, đóng bù, thôi học, tiền về, cần xem, báo nghỉ, Thu học phí.
- Tài khoản chỉ nhận học phí (chốt 31/12/2026): mọi khoản tiền vào đều ghi vào sổ. Khoản chưa biết của học sinh nào có `xem: "ai"`, nằm ở Tiền về ▸ Cần xác định (màu cam) cho tới khi cô chọn học sinh; khoản không phải học phí có `bo: 1`, nằm ở Đã loại, không tính vào đâu. Nhật ký không lưu số dư.
- Đổi tệp `.js`, `.css` ⇒ tăng `?v=` ở `index.html`, `quan-ly.html`.
