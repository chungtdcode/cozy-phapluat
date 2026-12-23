# «Hợp đồng» giữa tab Pháp luật và web Cozy

Tab được viết để chạy **bên trong** web Cozy. Trong kho này, những thứ web Cozy cung cấp được thay bằng «hàng giả» có **cùng hình dạng**. Tài liệu này ghi lại hình dạng đó, để mã của tab đúng ở cả hai nơi.

> Giữ nguyên các hình dạng dưới đây. Nếu tab cần thêm một thứ từ web (hàm mới, trường mới…), đó là thay đổi **hợp đồng**: mở PR riêng, nói rõ, để chủ kho sửa phía web trước.

## 1. Đăng nhập và quyền: `lib/guard.js`

```js
requireAccess(req, res) → Promise<acc | null>      // null = đã tự trả 401/403, route phải dừng
requireTab(acc, 'phapluat', res) → boolean          // false = đã tự trả 403
acc = { email, role: 'admin' | 'viewer' | …, tabs: string[], active: boolean }
```

- Web thật: đăng nhập Google, tài khoản còn hiệu lực, quyền tab do Admin tick ở màn «Thành viên».
- Bản chạy thử: không có đăng nhập. «Cửa hậu dev» chỉ mở khi **cả ba** điều kiện cùng đúng: không phải production, `DEV_BYPASS=1`, header `x-dev: 1`. Thêm header `x-dev-nhu: <email>` để đóng vai một người **không phải admin** (thử hàng rào quyền).
- Cửa hậu này **không bao giờ** bật trên web thật. Đừng nới điều kiện.

## 2. Phiên đăng nhập: `pages/api/auth/[...nextauth].js`

Chỉ cần xuất `authOptions` (để `cong.mjs` gọi `getServerSession` lấy tên hiển thị). Bản chạy thử xuất một đối tượng rỗng.

## 3. Kho tệp Google: `lib/htkd/gcsAnh.mjs`

```js
docTepGcs(duongDan, toiDaByte?) → Promise<{ noi_dung: string, cap_nhat: string(ISO) } | null>   // null = chưa có tệp
docNhipMay(...) → Promise<… | null>                                                              // nhịp «máy còn sống»
```

Web thật đọc bucket Google. Bản chạy thử đọc tệp trong `dev-data/` theo đúng đường dẫn tương đối (và chặn trèo ra ngoài thư mục đó). Xem [dev-data/README.md](../dev-data/README.md).

## 4. Mã lỗi: `lib/kmhd/maLoi.mjs`

`maLoi(err)` → chuỗi 6 ký tự dùng chung (người dùng thấy câu dễ hiểu + mã; chữ gốc của lỗi chỉ nằm trong log máy chủ). Bản trong kho này là bản chép nguyên văn.

## 5. CSS nền

Tab dùng lại các lớp dùng chung của web: `.card .kpis .kpi .tw .badge .lvstbar .thanhchip .seg .pill .warnbox .note` và các biến `--green --lite --bg --ink --mut --bd --acc --red`. Web thật có chúng trong `styles/globals.css`. Trong kho này, `styles/host-base.css` là **bản trích chỉ đọc** để trang chạy thử trông giống web.

- Cần màu hay kiểu riêng của tab: thêm vào `styles/phapluat.css`, dưới `.pl`, dùng biến **cục bộ** `--pl-…` (đừng đụng `:root`: tab khác sẽ đổi màu theo).
- Cần một lớp dùng chung **mới** của web: đó là thay đổi hợp đồng, hỏi chủ kho.

## 6. Biến môi trường tab đang dùng (đừng thêm biến mới)

| Biến | Dùng để |
|---|---|
| `NODE_ENV`, `VERCEL_ENV` | Phân biệt production với còn lại; nhiều chốt an toàn dựa vào đây. |
| `DEV_BYPASS`, `NEXT_PUBLIC_DEV_BYPASS` | Cửa hậu dev (mục 1). Chỉ sống ngoài production. |
| `PHAPLUAT_KHO` (`nho` / `gcs`), `PHAPLUAT_GCS_BUCKET`, `PHAPLUAT_GCS_DUONG`, `PHAPLUAT_CHO_PHEP_MOI_TRUONG`, `PHAPLUAT_NHO_TRE_MS` | Chọn nơi lưu việc, người phụ trách, dấu duyệt. Bản chạy thử dùng `nho` (bộ nhớ). |
| `PHAPLUAT_HOSO_FILE`, `PHAPLUAT_APDUNG_FILE` | Chỉ ngoài production: nạp «Hồ sơ» / «Áp dụng» từ một tệp cục bộ **bịa** để thử giao diện. |
| `GCP_SA_KEY`, `GCS_BUCKET_GIAY_TO` | Khoá và bucket của web thật. Không cần ở máy Dev. |
| `QUET_PHAP_LUAT_THU_MUC`, `QUET_PHAP_LUAT_EP`, `COZY_SA` | Máy quét trên Mac (xem [may-quet.md](may-quet.md)). |

## 7. Danh sách «dấu hiệu nội bộ» (`noi-bo-cam`)

Bộ kiểm máy chủ soát rằng dữ liệu tĩnh không chứa dấu hiệu nội bộ. Danh sách **thật** nằm ở web Cozy (chính danh sách đó cũng là thông tin nội bộ) và không có trong kho này. Kho này chỉ có bản mẫu `lib/phapluat/maychu/noi-bo-cam.mau.json` để bộ kiểm chạy được. Muốn thử với danh sách riêng: tạo `lib/phapluat/maychu/noi-bo-cam.json` (đã được `.gitignore` chặn); nếu có tệp này, bộ kiểm dùng nó thay cho bản mẫu.
