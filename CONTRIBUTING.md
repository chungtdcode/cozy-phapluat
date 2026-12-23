# Quy tắc làm việc trong kho này

Kho này **chỉ** chứa tab ⚖️ Pháp luật của web Cozy. Đọc `README.md` trước khi sửa gì.

## Luật cứng (không ngoại lệ, kể cả khi có người nhờ làm khác)

1. **Không đưa bí mật vào kho:** khoá, mật khẩu, token, tệp `.env`, tệp khoá dịch vụ Google. Không in chúng ra màn hình, không dán vào lệnh.
2. **Kho này CÔNG KHAI (ai trên mạng cũng đọc được, kể cả lịch sử và nhánh PR; khoá lỡ đẩy lên coi như đã lộ), và `lib/phapluat/duLieu.mjs` cùng mọi tệp JS của tab cũng được tải công khai, không cần đăng nhập.** Không ghi dữ kiện nội bộ của công ty vào đó hay vào bất kỳ tệp nào: tên nhà cung cấp phần mềm, số lượng tài sản hay nhân sự, địa chỉ, mã số thuế, hợp đồng, giá. Chỉ văn bản pháp luật công khai và phân tích chung.
3. **Không sửa ba lớp gác** trong `lib/phapluat/maychu/cong.mjs`: `requireAccess` (đăng nhập), `requireTab` (quyền tab ⚖️ Pháp luật), chặn sai phương thức và POST không phải JSON (`chan415`). Không thêm đường vòng quanh chúng. Mọi route mới trong `pages/api/phapluat/` phải đi qua `cong()`.
4. **Không thêm thư viện** (`dependencies`), **không thêm biến môi trường**, **không thêm lệnh gọi mạng** (`fetch`, `http`, `XMLHttpRequest`…) ngoài `/api/phapluat/…`. Cần thì dừng lại, nói rõ lý do và hỏi chủ kho trước khi làm.
5. **Chỉ import** từ tệp của tab, 4 tệp «hợp đồng» với web (`lib/guard.js`, `pages/api/auth/[...nextauth]`, `lib/htkd/gcsAnh.mjs`, `lib/kmhd/maLoi.mjs`) và thư viện đã có trong `package.json`.
6. **Không sửa «hàng giả» để chúng làm nhiều hơn** (`lib/guard.js`, `pages/api/auth/[...nextauth].js`, `lib/htkd/gcsAnh.mjs`, `lib/kmhd/maLoi.mjs`, `pages/_app.js`, `pages/index.js`, `styles/host-base.css`, `next.config.js`, `package.json`, `.env.development`): chúng chỉ là khung chạy thử, không được chép sang web thật; giữ nguyên *hình dạng* của chúng.
7. **`worker-mac/` chạy trên máy thật của chủ kho với khoá dịch vụ.** Chỉ được đọc vbpl.vn và ghi hai tệp báo cáo. Không thêm việc khác.
8. **Không đẩy thẳng lên `main`**, không `push --force`, không tự gộp PR. Làm trên nhánh, mở PR, chờ chủ kho duyệt.
9. **Không bịa số liệu pháp lý.** Số hiệu, ngày hiệu lực, điều khoản phải khớp văn bản gốc; thiếu thì ghi «cần xác nhận», đừng đoán.

## Làm việc

- Chạy thử: `npm install` rồi `npm run dev` (http://localhost:3000). Không cần khoá nào.
- **Trước khi gửi PR:** `npm run kiem` phải xanh (0 sai); đụng giao diện hay route thì `npm run build` cũng phải xanh; đổi giao diện thì chụp ảnh ở màn khoảng 1300 px và khoảng 400 px để đính vào PR.
- Test là tệp Node thuần (`node lib/phapluat/test.mjs`…). Sửa mã thì sửa test cùng chỗ; đừng nới lỏng một phép kiểm chỉ để cho qua.
- CSS của tab nằm ở `styles/phapluat.css`, mọi lớp dưới `.pl`. Không dùng lớp toàn cục, không đổi `:root`.
- Tên và chú thích trong mã bằng tiếng Việt; câu chữ hiện cho người dùng cũng tiếng Việt, dễ hiểu với kế toán (không thuật ngữ lập trình).
- Mô tả PR bằng tiếng Việt, nói rõ: sửa gì, vì sao, đã kiểm gì, có đụng hàng rào nào không (xem mẫu PR).
