## Việc này làm gì? (1–3 câu, tiếng Việt)

## Đã kiểm

- [ ] `npm run kiem` xanh (0 sai)
- [ ] `npm run build` xanh (bắt buộc nếu đụng giao diện hoặc route)
- [ ] Đổi giao diện: đã đính ảnh chụp trước/sau ở màn rộng (~1300 px) và màn điện thoại (~400 px)
- [ ] Đổi dữ liệu pháp luật: đã đính link văn bản gốc cho từng thay đổi (số hiệu, ngày hiệu lực, điều khoản)

## Hàng rào — tick nếu PR này ĐỤNG tới (để trống nếu không)

- [ ] `lib/phapluat/maychu/cong.mjs` hoặc `pages/api/**` (cổng đăng nhập, phân quyền, route)
- [ ] Thêm thư viện mới hoặc đổi `package.json`
- [ ] Thêm biến môi trường mới
- [ ] Thêm lệnh gọi mạng (`fetch`, `http`…) ngoài `/api/phapluat/…`
- [ ] `worker-mac/` (máy quét chạy trên máy thật của chủ kho)
- [ ] «Hàng giả» / khung chạy thử (`lib/guard.js`, `lib/htkd/`, `lib/kmhd/`, `pages/_app.js`, `pages/index.js`, `styles/host-base.css`…)

Tick ô nào thì giải thích vì sao ngay dưới đây:

## Cam kết

- [ ] Không có khoá, mật khẩu, token, tệp `.env` hay tệp khoá dịch vụ trong thay đổi này.
- [ ] Không đưa dữ kiện nội bộ của công ty (tên nhà cung cấp phần mềm, số tài sản / nhân sự, địa chỉ, mã số thuế, hợp đồng, giá…) vào `duLieu.mjs` hay bất kỳ tệp nào. Tệp đó tải công khai được.
- [ ] Tôi hiểu kho này CÔNG KHAI: mọi thứ tôi đẩy lên (kể cả commit xoá sau đó) ai cũng đọc được.
