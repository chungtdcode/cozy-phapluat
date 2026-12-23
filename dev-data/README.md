# dev-data — dữ liệu mẫu để thử trên máy bạn

Thư mục này **không được đưa vào git** (chỉ tệp README này được giữ). Bản chạy thử đọc tệp ở đây thay cho kho tệp Google thật (`lib/htkd/gcsAnh.mjs`).

**Chỉ dùng dữ liệu BỊA.** Đừng chép dữ liệu thật của công ty vào đây.

## Thử thẻ «Văn bản mới từ máy quét» (màn 🆕 Cập nhật mới)

Tạo tệp `dev-data/phapluat/quet/ket-qua.json` theo lược đồ `v:1` mô tả trong [docs/may-quet.md](../docs/may-quet.md) (mục «Báo cáo»). Tối thiểu: `v` bằng `1` và `nguon` có ít nhất một mục hợp lệ (`ma` gồm chữ thường/số, tối đa 12 ký tự, ví dụ `vbpl`; kèm `ten`, `tt`). Mỗi mục trong `moi` / `ganDay` cần `url` dạng `https://vbpl.vn/van-ban/chi-tiet/…` và có `ten` hoặc `so`; mục sai bị bỏ lặng lẽ (web làm sạch lại báo cáo trước khi hiện). Không có tệp này thì thẻ không hiện (đúng như web khi máy quét chưa chạy).

Gợi ý: chạy bộ kiểm máy quét (`node worker-mac/test-quet-phap-luat.mjs`), các mẫu HTML/XML trong `worker-mac/mau-quet-phap-luat/` cho thấy dạng dữ liệu máy đọc từ vbpl.vn.

## Thử «Hồ sơ» và «Áp dụng»

Hai màn này đọc từ nơi lưu riêng tư của web thật nên mặc định **không hiện** ở máy bạn. Muốn thử giao diện: tự soạn một tệp JSON bịa đúng lược đồ (xem `lib/phapluat/maychu/hoSo.mjs`, `apDung.mjs`), rồi chạy:

```bash
PHAPLUAT_HOSO_FILE=dev-data/hoso-bia.json PHAPLUAT_APDUNG_FILE=dev-data/apdung-bia.json npm run dev
```

(Trên Windows PowerShell: đặt `$env:PHAPLUAT_HOSO_FILE=...` rồi `npm run dev`.) Các biến này bị bỏ qua khi `NODE_ENV=production`.
