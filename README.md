# cozy-phapluat — mã của tab ⚖️ Pháp luật (web Cozy)

Kho này chỉ chứa **một tab**: ⚖️ Pháp luật của dashboard Cozy, kèm máy quét văn bản mới của tab. **Không có tab nào khác của web Cozy ở đây**, nên làm việc trong kho này không thể đụng tới các tab khác.

**Kho này CÔNG KHAI:** ai trên mạng cũng đọc được mọi thứ trong kho, kể cả lịch sử commit và nhánh PR. Đã đẩy lên là không thu hồi được, nên kho chỉ được chứa thứ công khai được (xem «Luật nội dung» bên dưới).

Đây **không phải nơi chạy thật**. Web Cozy (kho riêng, bạn không cần và không có quyền vào) mới là nơi chạy thật. Kho này là nơi **sửa và kiểm** phần Pháp luật. Sau khi chủ kho duyệt và gộp vào `main`, người của chủ kho chép bản đó sang web Cozy bằng một yêu cầu gộp (PR) riêng, có bộ kiểm tự động chặn những thứ ngoài phạm vi tab.

## Chạy thử trên máy (không cần khoá, không cần tài khoản nào)

Cần Node 20 trở lên.

```bash
npm install
npm run dev        # mở http://localhost:3000 — thấy đúng tab Pháp luật, có cả phần lưu việc và duyệt (lưu trong bộ nhớ, tắt máy là mất)
npm run kiem       # chạy toàn bộ bộ kiểm — LUÔN chạy trước khi gửi PR
npm run build      # biên dịch thử (bắt buộc khi đụng giao diện hoặc route)
```

Trang chạy thử dựng một khung nền giống web Cozy và gắn tab vào với quyền admin giả. Không có đăng nhập thật, không nối mạng ra kho tệp thật.

## Cái gì của bạn, cái gì là «hàng giả»

**Của tab (sửa được; sau khi duyệt sẽ được chép sang web Cozy):**

| Đường dẫn | Là gì |
|---|---|
| `lib/phapluat/PhapLuatPanel.js`, `PhapLuatTab.js`, `HoSoEco.js`, `ApDungEco.js`, `QuetTuDong.js`, `luuThat.js`, `bam.mjs` | Giao diện của tab (React). Tab tải lười: chỉ `react` được import ở đây, không import mã máy chủ. |
| `lib/phapluat/duLieu.mjs` | Dữ liệu pháp luật **tĩnh**. ⚠ Tệp này **ai cũng tải được, không cần đăng nhập** (xem «Luật nội dung» bên dưới). |
| `lib/phapluat/maychu/*.mjs` | Phần máy chủ: cổng gác `cong.mjs`, nơi lưu (`kho*.mjs`), xử lý (`xuLy*.mjs`), kiểm dữ liệu vào (`kiemTra.mjs`), lỗi (`loi.mjs`). |
| `lib/phapluat/test.mjs`, `lib/phapluat/maychu/test.mjs` | Bộ kiểm của tab (chạy bằng `npm run kiem-phapluat`). |
| `pages/api/phapluat/*.js` | 6 route API của tab. |
| `worker-mac/` | Máy quét văn bản mới trên vbpl.vn (chạy riêng trên máy Mac, không chạy trong web). Xem [docs/may-quet.md](docs/may-quet.md). |
| `styles/phapluat.css` | CSS của tab; mọi lớp nằm dưới `.pl` để không đổi màu hay bố cục của tab khác. |

**«Hàng giả» và khung chạy thử (chỉ để chạy trên máy bạn, KHÔNG bao giờ được chép sang web Cozy):**

| Đường dẫn | Thay cho |
|---|---|
| `lib/guard.js`, `pages/api/auth/[...nextauth].js` | Đăng nhập Google và phân quyền từng tab của web thật. Giữ nguyên *hình dạng* (tên hàm, kiểu trả về), đừng đổi. |
| `lib/htkd/gcsAnh.mjs` | Đọc kho tệp Google thật. Bản chạy thử đọc tệp mẫu trong `dev-data/`. |
| `lib/kmhd/maLoi.mjs` | Bản chép nguyên văn hàm tạo mã lỗi 6 ký tự của web. |
| `pages/_app.js`, `pages/index.js`, `styles/host-base.css`, `next.config.js`, `package.json`, `.env.development` | Khung chạy thử. Muốn đổi giao diện của tab thì sửa `styles/phapluat.css`, không sửa `host-base.css`. |

Chi tiết «hợp đồng» giữa tab và web: [docs/HOP-DONG-VOI-WEB.md](docs/HOP-DONG-VOI-WEB.md).

## Quy trình làm việc

1. Lấy mã về rồi tạo nhánh từ `main`: `git checkout -b ten-viec-ngan-gon`. Kho công khai nên **không cần quyền gì ở kho này cũng làm được**: bấm Fork để sao kho về tài khoản của bạn, sửa ở đó rồi mở PR vào `main` của kho này. Nếu chủ kho thêm bạn làm người cộng tác thì bạn đẩy nhánh thẳng vào kho này rồi mở PR.
2. Sửa. Chạy `npm run kiem` (và `npm run build` nếu đụng giao diện hoặc route).
3. Đẩy nhánh, mở PR vào `main`, điền mẫu PR. Đổi giao diện thì đính ảnh chụp trước/sau ở màn rộng (khoảng 1300 px) và màn điện thoại (khoảng 400 px).
4. Bộ kiểm tự động (`kiem`) chạy trên PR (với PR từ bản sao, chủ kho phải bấm cho phép chạy). Chủ kho xem, góp ý, duyệt. **Không ai tự gộp PR của chính mình** và không ai đẩy thẳng lên `main`.
5. Gộp vào `main` của kho này **chưa** đưa lên web Cozy. Chủ kho quyết định lúc nào chép sang web Cozy.

Sửa dữ liệu pháp luật trong `duLieu.mjs`: mỗi thay đổi về số hiệu, ngày hiệu lực, điều khoản phải **kèm link văn bản gốc** (vanban.chinhphu.vn, congbao.chinhphu.vn, vbpl.vn) trong mô tả PR; câu trích phải nằm đúng trong văn bản gốc. Đừng tự đổi kết luận pháp lý («đang hiệu lực», «hết hiệu lực», mức ảnh hưởng) nếu chưa có người chuyên môn (kế toán) xác nhận.

## Luật nội dung (đọc kỹ)

1. **`duLieu.mjs` và mọi tệp JS của tab được tải về máy người dùng khi mở web, kể cả người chưa đăng nhập.** Chỉ để thông tin **công khai** (văn bản pháp luật, phân tích chung). **Cấm** đưa vào đó, hay vào bất kỳ tệp nào của kho: tên nhà cung cấp phần mềm nội bộ, số lượng tài sản, số nhân sự, địa chỉ, mã số thuế, hợp đồng, bảng giá, hay bất cứ dữ kiện nội bộ nào của công ty. Dữ kiện nội bộ nằm ở kho tệp riêng tư của web thật, không ở đây. (Ngoại lệ duy nhất: vài «dấu hiệu» dùng để bộ kiểm soát rò rỉ, nằm trong `lib/phapluat/maychu/test.mjs` và `noi-bo-cam.mau.json`.)
2. **Không có khoá, mật khẩu, token, tệp `.env`, tệp khoá dịch vụ trong kho.** `.gitignore` đã chặn các tên phổ biến, nhưng chặn không thay được sự cẩn thận. Kho công khai nên khoá lỡ đẩy lên phải coi là **đã lộ**: báo ngay cho chủ kho để đổi khoá (xoá commit không thu hồi được). GitHub có bật quét lộ khoá và chặn đẩy khoá, nhưng đừng dựa vào đó.
3. Dữ liệu thử của bạn (báo cáo máy quét mẫu, hồ sơ mẫu…) để trong `dev-data/`, được `.gitignore` chặn. Dùng dữ liệu **bịa**, không chép dữ liệu thật của công ty vào máy rồi để lẫn vào kho.

## Hàng rào kỹ thuật (bộ kiểm sẽ chặn, và chủ kho sẽ soát)

- **Không sửa ba lớp gác** trong `lib/phapluat/maychu/cong.mjs` (đăng nhập, quyền tab ⚖️ Pháp luật, đúng phương thức + POST phải là JSON). Cần đổi thì hỏi chủ kho trước.
- **Không thêm thư viện mới** (`dependencies`) và **không thêm biến môi trường mới.** Cần thì mở PR riêng giải thích lý do để chủ kho quyết.
- **Không gọi mạng ra ngoài** (`fetch`, `http`…) ngoài `/api/phapluat/…`. Ngoại lệ duy nhất là máy quét trong `worker-mac/`, chỉ được **đọc** vbpl.vn.
- **Chỉ import** từ: tệp của tab, 4 tệp «hợp đồng» với web (`lib/guard.js`, `pages/api/auth/[...nextauth]`, `lib/htkd/gcsAnh.mjs`, `lib/kmhd/maLoi.mjs`), và các thư viện đã khai trong `package.json`. Không với tay sang chỗ khác của web Cozy.
- **Máy quét (`worker-mac/`) chạy trên máy Mac của chủ kho với một khoá dịch vụ.** Mọi thay đổi ở đó được đọc kỹ từng dòng trước khi cài lên máy; đừng thêm gì ngoài việc đọc vbpl.vn và ghi hai tệp báo cáo.

## Ghi chú kỹ thuật

- Khung chạy thử ghim cùng phiên bản Next (14.2.15) với web Cozy để cách hiển thị giống nhau. Khi web nâng phiên bản, kho này sẽ nâng theo.
- Bộ kiểm là các tệp Node thuần (không Jest/Vitest): `node lib/phapluat/test.mjs` v.v. Có 3 phần: tab, máy chủ của tab, máy quét; cộng một bộ soát ký tự điều khiển lạ (`scripts/kiem-ky-tu-la.js`).
- Tên biến, tên tệp, chú thích trong mã dùng tiếng Việt; giữ nguyên nếp đó cho đồng nhất.
