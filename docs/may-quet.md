# Máy quét văn bản pháp luật mới

> Tài liệu của phần `worker-mac/quet-phap-luat.mjs` (chạy trên Mac, ngoài web). Chép từ README của web Cozy ngày 23/12/2026; đường dẫn `~/…` và tên máy là của máy chạy thật.


Mỗi sáng 7:45 (sau máy canh link 7:30) máy đọc trang của **Bộ Tư pháp** (`vbpl.vn`, Cơ sở dữ liệu quốc gia về văn bản pháp luật), tìm văn bản **MỚI hoặc MỚI SỬA** có tiêu đề khớp bộ từ khoá của tab (thuế, hóa đơn, kế toán, khuyến mại, lao động, tiền lương, bảo hiểm, an toàn thực phẩm, nhãn hàng hóa, bao bì…: đúng danh sách `TU_KHOA_GIU` trong `lib/phapluat/duLieu.mjs`), rồi ghi báo cáo lên kho tệp. Tab hiện kết quả ở màn 🆕 **Cập nhật mới**, thẻ **Văn bản mới từ máy quét**. Máy chỉ báo; kế toán xem rồi tự quyết.

**Không dùng AI, không BigQuery** — chỉ `curl` + `node` → 0đ. Một lượt rồi thoát (không chạy nền 24/7). Chỉ ĐỌC, không ghi gì lên vbpl.vn.

### Cài (chạy trong thư mục `worker-mac`, hoặc scp 3 file sang Mac rồi chạy)

```bash
scp quet-phap-luat.mjs package-quet-phap-luat.json cai-dat-quet-phap-luat.sh <tên-người-dùng>@<địa-chỉ-máy-Mac>:~/   # từ PC, nếu chưa có repo trên Mac
bash cai-dat-quet-phap-luat.sh      # trên Mac, mở Terminal ở máy (launchd phải đăng ký từ phiên đăng nhập, không qua SSH)
```

Script chép sang `~/cozy-quet-phap-luat`, cài thư viện, **đọc thử nhẹ** vbpl.vn (chỉ mục, sitemap và tối đa 2 trang, khoảng 1–2 phút; không ghi gì; thử mà thấy NGUỒN LỖI thì dừng, chưa hẹn giờ), **thử ghi** kho tệp (ghi rồi xoá một tệp nhỏ), đăng ký `net.cozy.phapluat.quet` (7:45 mỗi sáng + một lượt ngay lúc cài, mất khoảng 5–6 phút vì máy nghỉ 20 giây giữa hai yêu cầu) rồi ĐỢI lượt đầu chạy xong (tối đa 15 phút), chỉ in ✅ khi lượt đó thoát mã 0 (mã 3 = đọc được nhưng nguồn lỗi, mã khác = lỗi: in 20 dòng cuối nhật ký). Dùng khoá dịch vụ có sẵn trên máy (mặc định `~/cozy-live/sa.json`; chỉ ghi 2 tệp nhỏ ở kho tệp), không chép khoá đi đâu. Khoá này do chủ kho giữ: Dev không có và không cần.

### Luồng

1. Tải chỉ mục `https://vbpl.vn/sitemap.xml` (kiểm còn `sitemap/1.xml`), rồi `sitemap/1.xml` (5.000 văn bản có ngày sửa MỚI NHẤT, ~4 MB, xin gzip). **Chốt chặn**: nếu mục cũ nhất của tệp vừa đọc vẫn mới hơn mốc lần trước (lần chạy trước trừ 2 ngày) thì đọc tiếp tệp 2, rồi 3 (tối đa 3 tệp mỗi lượt). Chỉ đọc tệp "Trung ương" (1–12), không đọc 0 (trang tĩnh) và 13–36 (địa phương).
2. So với tập **đã thấy** trên Mac (`~/cozy-quet-phap-luat/trang-thai.json`: mã → ngày sửa trong 120 ngày, hàng đợi đọc lại, lịch sử 30 ngày) → văn bản **MỚI** (mã chưa thấy) hoặc **ĐỔI** (ngày sửa khác). Ngày nào có từ 150 văn bản đổi cùng lúc trở lên (vd 08/05/2026: gần 4.000 văn bản) là **cập nhật hàng loạt**: ghi nhận nhưng không mở từng trang, và nói rõ trong báo cáo.
3. **Lần đầu là MỐC**: ghi nhận hiện trạng, KHÔNG báo "mới". Để thẻ không trống, báo cáo lần đầu có `ganDay` = văn bản khớp từ khoá có ngày sửa trong 7 ngày gần nhất (kèm cờ `lanDau`).
4. **Mở trang** từng văn bản mới/đổi (tối đa **40 trang** mỗi lượt, nghỉ **20 giây** giữa hai yêu cầu): trang có tiêu đề (slug) khớp từ khoá mở trước, rồi mới nhất. Đọc khối dữ liệu `initialDoc` nhúng trong trang (Next.js: các lần `self.__next_f.push`): số hiệu, trích yếu, loại, cơ quan, ngày ban hành, hiệu lực từ/đến, **tình trạng hiệu lực do Bộ Tư pháp xếp** (Còn hiệu lực, Hết hiệu lực một phần…), ngày cập nhật, người ký. Khớp từ khoá trên **tiêu đề thật** của trang (không chỉ slug): không phân biệt hoa thường, "hóa/hoá" như nhau, **"thuế" KHÔNG khớp "thuê"** (thuê đất, thuê nhà); ghi lại TỪ KHOÁ NÀO khớp. Trang khớp slug mà tiêu đề thật không khớp (vd "thuê đất") vào danh sách `khac`.
5. Văn bản khớp quá hạn mức 40 trang (hoặc chưa mở được vì bị chặn/hết giờ) **không mất**: xếp hàng đợi, các lượt sau mở trước (tối đa 4 lượt thử, 14 ngày). Trang không khớp slug mà vượt hạn mức thì bỏ (không xếp hàng), báo cáo nói rõ số lượng.
6. Ghi báo cáo lên kho tệp Google (`baocaosanv2-htkd-giay-to`): `phapluat/quet/ket-qua.json` (cho web) + `nhip-may/may_quet_phap_luat.json` (nhịp "máy còn sống"). **Trạng thái đã thấy chỉ lưu SAU khi tải báo cáo thành công** — tải hỏng thì lần sau vẫn thấy lại đúng các mục đó. Báo cáo mang **lịch sử 30 ngày** văn bản khớp nên một lượt lỗi vẫn hiện được kết quả các lần trước.
7. Web đọc hai tệp qua `GET /api/phapluat/quet` (cùng cổng với các route khác của tab: đăng nhập + tick tab ⚖️ Pháp luật), làm sạch lại (cắt độ dài, bỏ ký tự điều khiển/vô hình, chỉ nhận link `https://vbpl.vn/van-ban/chi-tiet/…`) rồi hiện thẻ. Tuổi báo cáo tính theo đồng hồ máy chủ Google, quá 30 giờ thì thẻ báo đỏ. Chưa có báo cáo thì thẻ KHÔNG vẽ gì (tab y hệt trước khi có máy quét).

Báo cáo (lược đồ `v:1`): `chay` (ISO) · `lanDau` · `nguon: [{ ma:'vbpl', ten, tt:'ok'|'loi', ghi, soMuc, soDoi, soDoc, soKhop, soKhac, soCho, soTep, canhBao[], hongNgayLien, loi? }]` · `moi: [{ id, so, ten, loai, coQuan, ban, hl, het, tinhTrang:{ten,ma}|null, capNhat, lastmod, url, ky, khoa[], cd:'moi'|'doi', thay }]` (CHỈ khớp từ khoá, 30 ngày) · `khac: [{ so, ten, url }]` (đổi hôm nay nhưng không khớp, tối đa 60) · `ganDay` (lần đầu, giữ 14 ngày).

### Nguồn LỖI không bao giờ im lặng

Không tải được sitemap, sitemap hỏng/cụt/rỗng/ít bất thường, chỉ mục mất `sitemap/1.xml`, **ít nhất một nửa số trang đáng đọc mà không đọc được** (trang đổi cấu trúc, không thấy `initialDoc`; hoặc lỗi 5xx/mạng/chứng chỉ), bị chặn 401/403/429 → báo cáo vẫn được tải lên với `tt:'loi'` kèm lý do bằng chữ thường, thẻ trên tab hiện **đỏ** ("Nguồn lỗi (N ngày liền) … không phải 'không có gì mới'"), nhịp ghi `loi`, lượt thoát **mã 3**. Trạng thái đã thấy KHÔNG bị hỏng: lỗi ở sitemap thì giữ nguyên; lỗi giữa chừng khi mở trang thì mục chưa đọc xếp hàng đợi. Lỗi ngay lần đầu (chưa học được gì) thì không ghi trạng thái, lần sau vẫn là lần đầu. Ít hơn một nửa số trang đáng đọc mà hỏng thì chỉ là cảnh báo trong thẻ (máy thử lại sáng mai).

### Lịch sự và an toàn (robots.txt của vbpl.vn kiểm 11/11/2026: `Allow: /`, `Disallow: /api/`, `Disallow: /Pages/`)

- **Khai tên thật**: User-Agent `CozyPhapLuatBot/1.0 (cong cu noi bo doc van ban moi, doc it, theo robots.txt)`; không giả trình duyệt (curl mặc định bị 403). Mỗi sáng ≤ 1 lượt; nghỉ **20 giây** giữa hai yêu cầu (3 yêu cầu mỗi phút; luật cứng không bao giờ dưới 3 giây, kể cả khi ai sửa hằng số); tối đa 40 trang + 4 tệp sitemap mỗi lượt (lưới an toàn 100 yêu cầu); xin nén gzip cho nhẹ máy chủ của họ.
- **Danh sách đường dẫn CỐ ĐỊNH trong mã** (`diaChiDuocPhep`): chỉ `/sitemap.xml`, `/sitemap/1..12.xml`, `/van-ban/chi-tiet/<mã>` trên `https://vbpl.vn`. **KHÔNG BAO GIỜ gọi `/api/` hay `/Pages/`** (không có API công khai dùng được): mọi địa chỉ, kể cả địa chỉ chuyển hướng, đi qua danh sách này TRƯỚC khi gọi; sitemap chứa địa chỉ lạ thì mục đó bị bỏ. Chuyển hướng do máy tự theo từng chặng (tối đa 2), chỉ trong danh sách.
- **Trần byte**: tệp sitemap ≤ 8 MB, trang ≤ 3 MB, cả byte trên dây (`--max-filesize`) lẫn sau giải nén gzip (giải nén có trần: không có bom nén); hạn giờ 120 giây (sitemap) / 60 giây (trang). Không bao giờ bỏ qua kiểm chứng chứng chỉ (không `-k`); không cookie.
- **Thử lại tối đa MỘT lần** (nghỉ 30 giây) khi mất mạng/hết giờ/5xx. Gặp **401/403/429: DỪNG NGAY**, ghi lỗi, không thử lại dồn dập, phần còn lại xếp hàng đợi sáng mai.
- Chữ lấy từ trang được làm sạch (ký tự điều khiển/vô hình/đảo chiều, chồng dấu, cắt độ dài); link trong báo cáo dựng lại từ mã chứ không lấy từ trang. Chống hai lượt chạy chồng (khoá thư mục, quá 60 phút là khoá chết), chó canh 45 phút, hạn giờ 60 giây mỗi lần tải lên kho tệp, đợi tối đa 2 phút cho có mạng lúc khởi động, dọn thư mục tạm sót.

### Giới hạn (nói thẳng, cũng hiện trong thẻ)

- Nguồn chỉ là **trang của Bộ Tư pháp**: **không có công văn của Cục Thuế**, không có Công báo, không có trang riêng của Bộ/ngành.
- **Không biết văn bản nào sửa văn bản nào** (quan hệ sửa đổi nằm trong API nội bộ của trang, mà robots.txt cấm `/api/`): máy chỉ thấy văn bản đổi ngày sửa, và **tình trạng hiệu lực do Bộ Tư pháp xếp** (AI chưa đọc văn bản).
- Chỉ lọc theo từ khoá trong **tiêu đề**; không đọc toàn văn, không tóm tắt bằng AI. Từ khoá "lao động" khớp cả văn bản của Bộ Lao động; "thuế" khớp mọi văn bản về thuế dù không liên quan Cozy: máy đưa vào để người xem sàng.
- **Không phải API chính thức**: trang đổi cấu trúc thì máy báo "nguồn lỗi", không đoán. Máy không tải lại `robots.txt` mỗi sáng; danh sách đường dẫn được cố định theo bản kiểm 11/11/2026 — Bộ Tư pháp đổi quy tắc thì phải sửa `diaChiDuocPhep`.
- Bucket có luật tự xoá tệp sau 3 ngày: báo cáo được ghi đè mỗi sáng nên không bị xoá, nhưng **máy tắt quá 3 ngày thì tệp mất và thẻ biến mất (không báo đỏ)**, giống canh link. Muốn thẻ báo "máy ngừng" thì cần đặt ngoại lệ cho tiền tố `phapluat/` ở luật của bucket. Trước khi tệp mất, báo cáo quá 30 giờ được báo "Báo cáo đã cũ".
- Văn bản có sẵn từ trước khi bật máy chỉ lên thẻ qua `ganDay` (7 ngày gần nhất); phần cũ hơn thì xem ở bảng nền của tab. Ngày cập nhật hàng loạt (từ 150 văn bản) xử lý có chủ đích và nói rõ trong cảnh báo (xem mục bên dưới).

- **Nhãn "Mới thấy" nghĩa là máy mới thấy văn bản này trong cửa sổ 120 ngày của nó**, không phải "mới ban hành": một luật 2024 được Bộ Tư pháp sửa hôm nay cũng ra "Mới thấy" (thẻ luôn hiện kèm ngày ban hành để nhìn ra).
- **Trang văn bản hỏng hoặc 404 có thể không bao giờ được mở lại**: máy thử lại tối đa 4 lượt (hàng đợi giữ 14 ngày), riêng 404/410 thì bỏ ngay; sitemap có thể liệt kê văn bản trước khi trang lên, nên 404 thoáng qua là mất. Chấp nhận ở bản đầu; nếu gặp thì xoá mục khỏi `trang-thai.json` (khoá `daThay`) để máy thấy lại.
- **Một trang hỏng lẻ chỉ là cảnh báo** (cần ≥ 3 trang hỏng, hoặc 2 trang hỏng mà không đọc được trang nào, mới là "nguồn lỗi"); trang mở được mà thiếu `initialDoc` (đổi cấu trúc) vẫn tính theo một nửa.
- **Ngày cập nhật hàng loạt** (≥ 150 văn bản cùng ngày): máy chỉ mở văn bản MỚI (mã chưa thấy) có tiêu đề khớp từ khoá; văn bản chỉ bị sửa lại thì ghi nhận chứ không mở.
- **Chống chạy lại**: launchd chạy thêm một lượt mỗi lần đăng nhập/khởi động lại (`RunAtLoad`, để bù lượt 7:45 bị lỡ khi máy tắt); lượt thật vừa xong dưới 20 giờ thì máy **bỏ qua** (mã 0). Chạy ép bằng tay: `QUET_PHAP_LUAT_EP=1 node quet-phap-luat.mjs`.

### Vận hành

```bash
tail -f ~/cozy-quet-phap-luat/log/quet-phap-luat.log                           # nhật ký
cd ~/cozy-quet-phap-luat && COZY_SA=~/cozy-live/sa.json node quet-phap-luat.mjs   # quét ngay (ghi báo cáo thật, ~5 phút vì nghỉ 20 giây giữa hai yêu cầu)
cd ~/cozy-quet-phap-luat && node quet-phap-luat.mjs --toi-da-trang=3 --ra=/tmp/quet-phap-luat-thu.json   # chạy THỬ nhẹ: không ghi kho tệp, không đổi trạng thái đã thấy
node quet-phap-luat.mjs --thu-kho                                              # thử ghi rồi xoá một tệp nhỏ ở kho tệp (bộ cài dùng)
launchctl bootout gui/$(id -u)/net.cozy.phapluat.quet                          # tắt
```

**Đọc kết quả**: trên web, tab ⚖️ Pháp luật › 🆕 Cập nhật mới › thẻ "Văn bản mới từ máy quét" (đầu thẻ có "Nguồn đọc được" hay "Nguồn lỗi", giờ quét gần nhất, mục "Chi tiết lượt quét gần nhất" có số liệu của máy). Báo cáo thô là tệp `phapluat/quet/ket-qua.json` trong bucket `baocaosanv2-htkd-giay-to` (Cloud Console › Cloud Storage); nhịp là `nhip-may/may_quet_phap_luat.json`. Muốn xem JSON ngay trên máy: chạy thử `--ra=` rồi mở tệp. Chạy thử trên Mac mà chưa có trạng thái thì đó là lần đầu (ghi mốc); muốn thử đường "mới/đổi" thì xoá bớt vài mã khỏi `daThay` trong bản sao của `trang-thai.json` rồi chạy `--ra=` với `QUET_PHAP_LUAT_THU_MUC` trỏ tới bản sao đó.

Mã thoát: `0` xong và nguồn đọc được · `3` xong, đã báo cáo, nhưng **nguồn lỗi** · `1` lỗi không lường trước hoặc tải lên hỏng · `2` sai tham số. `--toi-da-trang` (1–40) bắt buộc kèm `--ra` (đọc ít trang mà tải lên kho tệp thì báo cáo thiếu). Biến môi trường: `QUET_PHAP_LUAT_THU_MUC` (mặc định `~/cozy-quet-phap-luat`), `COZY_SA` (mặc định `~/cozy-live/sa.json`).

Muốn đổi bộ từ khoá: sửa `TU_KHOA_GIU` ở `lib/phapluat/duLieu.mjs` **và** `TU_KHOA` ở đầu `quet-phap-luat.mjs` (bộ kiểm đối chiếu hai danh sách, lệch là đỏ), chép robot sang Mac, chạy lại `cai-dat-quet-phap-luat.sh`.

### Kiểm thử

```bash
npm run kiem-quet-phap-luat   # robot: từ khoá (có dấu, hóa/hoá, thuế ≠ thuê, đối chiếu TU_KHOA_GIU), danh sách đường dẫn (không /api/ /Pages/), sitemap hỏng/cụt/hostile, initialDoc thật + nháy kép thoát,
                              # nhịp độ (đồng hồ giả), thử lại, 403/429 dừng ngay, trần byte + bom gzip, lần đầu = mốc / lần hai thấy mới và đổi / chốt chặn / cập nhật hàng loạt / hạn mức 40 trang,
                              # nguồn lỗi không làm hỏng trạng thái, trạng thái chỉ ghi sau khi tải lên + curl THẬT với máy chủ HTTP cục bộ (UA, gzip, chuyển hướng ra /api/…)
npm run kiem-phapluat         # tab Pháp luật, gồm phía web của máy quét: làm sạch báo cáo, bộ xử lý, hợp đồng máy ↔ web (báo cáo robot dựng đi qua bộ làm sạch không rớt trường nào), route, thẻ giao diện dựng thật bằng react-dom/server
```

Mẫu thật cắt gọn (vài chục KB mỗi tệp) ở `worker-mac/mau-quet-phap-luat/`: chỉ mục sitemap, 53 mục đầu/cuối của `sitemap/1.xml`, hai trang văn bản (VBHN 27/2026, NĐ 181/2025 "Hết hiệu lực một phần") lấy ngày 11/11/2026.
