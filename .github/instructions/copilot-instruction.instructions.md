# Quy tắc phát triển dự án Mini-expense-tracker

## 1. Bối cảnh & Kiến trúc
- Dự án frontend tĩnh dùng `index.html`, `style.css` và các ES module thuần trong thư mục `js/` (không framework, bundler hay thư viện ngoài Chart.js qua CDN).
- Ngôn ngữ giao diện và comment giải thích code: tiếng Việt tự nhiên, ngắn gọn, dễ hiểu.

## 2. Chuẩn Giao diện (UI/UX) - Tránh cảm giác "AI rập khuôn"
- **Phong cách tối giản, thực dụng:** Ưu tiên giống app tài chính thật (sạch, thoáng, nhiều khoảng trắng), không nhồi nhét icon/emoji thừa thãi.
- **Màu sắc:** Chỉ dùng tối đa 1 màu nhấn chính (accent) kết hợp các sắc độ trung tính (slate/gray) cho nền, viền và chữ. Tránh màu neon, màu cầu vồng hoặc gradient loè loẹt.
- **Phân cấp rõ ràng:** Dùng độ đậm chữ và đường viền mỏng (`1px solid`) thay vì lạm dụng `box-shadow` dày.
- **Biểu đồ:** Ẩn các danh mục bằng `0`, giới hạn số màu hiển thị tối đa 5 màu dịu mắt; gộp các mục nhỏ thành "Khác" nếu cần.
- **Số liệu tiền tệ:** Luôn căn thẳng hàng (`font-variant-numeric: tabular-nums`), định dạng rõ ràng theo chuẩn Việt Nam (ví dụ: `50.000 đ`).
- **Tương thích màn hình:** Luôn đảm bảo hiển thị gọn gàng trên cả máy tính lẫn điện thoại (`320px–375px`), không tràn ngang.

## 3. Chuẩn Code & Toàn vẹn dữ liệu (`localStorage`)
- **Không làm mất dữ liệu:** Khi đọc dữ liệu từ `localStorage` trong `loadTransactions()`, nếu JSON lỗi hoặc có bản ghi hỏng thì phải sao lưu chuỗi gốc sang key dự phòng (`_backup_<timestamp>`) và dùng `.filter()` chỉ loại bản ghi hỏng, không trả về mảng rỗng `[]` làm ghi đè mất dữ liệu đúng.
- **Đồng bộ nhiều tab:** Luôn duy trì lắng nghe sự kiện `window.addEventListener('storage', ...)` để các tab tự cập nhật khi dữ liệu thay đổi.
- **Tương thích ngược:** Khi thêm trường mới vào giao dịch (như `date`, `category`), phải có giá trị mặc định cho các bản ghi cũ đã lưu trước đó.
- **Giữ code gọn:** Chỉ sửa đúng phần liên quan đến yêu cầu, không tự ý viết lại toàn bộ file nếu không được yêu cầu.

## 4. Quy trình làm việc
- Trước khi sửa code lớn, tóm tắt ngắn gọn sẽ thay đổi những gì.
- Sau khi sửa xong, nêu rõ đã sửa file nào và cách để tôi tự kiểm tra nhanh trên trình duyệt.
Mẹo chỉnh thêm cho hợp gu của bạn
Bộ quy tắc trên mới là khung chuẩn để "khử mùi AI" và giữ an toàn cho localStorage. Sau này nếu dùng mà thấy Copilot vẫn làm chỗ nào chưa vừa mắt (ví dụ bạn thích phông chữ nào, màu chủ đạo cụ thể là xanh dương hay xanh lá, hay muốn danh sách giao dịch hiển thị kiểu bảng giống Excel), bạn chỉ cần thêm đúng 1 gạch đầu dòng vào file copilot-instructions.md là từ đó về sau nó tự tuân theo.

(Lưu ý nhỏ: Khi Commit & Push lên GitHub, file .github/copilot-instructions.md đi kèm luôn trong repo cũng rất tốt — người khác xem code sẽ thấy dự án có quy chuẩn rõ ràng).