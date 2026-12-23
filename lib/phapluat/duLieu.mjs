// Dữ liệu tab ⚖️ Pháp luật (bản TĨNH): văn bản thật lấy từ vanban.chinhphu.vn, congbao.chinhphu.vn, gdt.gov.vn (và vbpl.vn cho bản hợp nhất 27/2026). Cập nhật lần 3 ngày 11/11/2026, sau khi kiểm chéo với bản gốc.
// 17/11/2026: thêm hai chủ đề dạng trang tổng hợp 5 phần (Thưởng trưng bày, Phí trưng bày); mỗi dòng đã qua kiểm máy (câu trích nằm đúng trong văn bản gốc) và hai người kiểm độc lập.
// KHÔNG có API, KHÔNG gọi BigQuery. Cập nhật = sửa tệp này rồi gộp PR. Trường gk/chk/xn đánh dấu chỗ AI chưa chắc ("Cần xác nhận"); trường ghi ở dòng chủ đề là ghi chú trung tính.
// Số hiệu, ngày ban hành, ngày hiệu lực, điều khoản trích: đã đối chiếu bản gốc. Tình trạng "Đang hiệu lực" và phần phân tích: AI viết, chờ người duyệt.
// 05/12/2026: thêm tay Nghị định 424/2026/NĐ-CP (ban hành 27/11, ngoài đợt quét 11/11, nên thẻ Cập nhật mới mang themTay). Bản gốc là ảnh quét; Điều 3, 7, 8 chép lại bằng mắt đã khớp bài đăng của Báo Chính phủ.
export const NGAY_LAY = "11/11/2026";
export const QUET = {
  tong: 264,
  vanban: { n: 239, tu: "12/10/2026", den: "10/11/2026" },
  congvanThue: { n: 25, tu: "12/10/2026", den: "06/11/2026" },
  lanCuoi: "11/11/2026",
  lanToi: "chưa có lịch tự động, hiện cập nhật tay",
  nguon: [
    { ten: "Cổng Chính phủ (vanban.chinhphu.vn)", tt: "ok", ghi: "Đã quét 11/11: 239 văn bản từ 12/10 đến 10/11." },
    { ten: "Cục Thuế (gdt.gov.vn)", tt: "ok", ghi: "Đã quét 11/11: 30 hàng từ 12/10 đến 06/11, gồm công văn và văn bản quy phạm." },
    { ten: "Công báo (congbao.chinhphu.vn)", tt: "dung", ghi: "Dùng để đối chiếu bản có chữ khi đọc văn bản, chưa quét hằng ngày." },
    { ten: "Bảo hiểm xã hội Việt Nam", tt: "loi", ghi: "Trang báo “Hệ thống đang được nâng cấp” (kiểm lại 11/11), chưa quét được." },
    { ten: "Bộ Công Thương", tt: "chua", ghi: "Chưa quét trang riêng. Thông tư, nghị định của Bộ đã có qua Cổng Chính phủ, công văn của Bộ chưa có." },
    { ten: "Bộ Nội vụ", tt: "chua", ghi: "Chưa quét trang riêng. Thông tư của Bộ đã có qua Cổng Chính phủ, công văn của Bộ chưa có." }
  ]
};

// Bộ từ khóa BẮT BUỘC GIỮ LẠI: tiêu đề có từ nào ở đây thì AI không được loại chỉ vì tiêu đề. Phải mở ra đọc, hoặc ghi chú rõ lý do xếp "không liên quan".
// Bộ kiểm (test.mjs) soát từng dòng AI loại theo danh sách này. Cần thêm từ khóa thì sửa ở đây.
export const TU_KHOA_GIU = [
  "thuế", "hóa đơn", "chứng từ", "kế toán", "kiểm toán", "lệ phí",
  "khuyến mại", "xúc tiến thương mại", "chiết khấu", "quảng cáo", "thương mại điện tử",
  "tiền lương", "lương tối thiểu", "bảo hiểm xã hội", "bảo hiểm y tế", "bảo hiểm thất nghiệp", "thai sản", "lao động",
  "an toàn thực phẩm", "nhãn hàng hóa", "ghi nhãn", "bao bì", "tái chế", "đồ uống", "nước giải khát"
];

const U = {
  vb: function (id) { return "https://vanban.chinhphu.vn/?pageid=27160&docid=" + id; },
  cb: function (slug) { return "https://congbao.chinhphu.vn/van-ban/" + slug + ".htm"; }
};

const TT39_CB = "https://congbao.chinhphu.vn/van-ban/thong-tu-so-39-2025-tt-bct-45278/57143.htm";
const KHONG_SUA_181 = "Đã đọc hai nghị định sửa Nghị định 181 (359/2025 và 144/2026): cả hai không sửa điều khoản này (Nghị định 144 chỉ sửa Điều 4, điểm b khoản 1 Điều 9, khoản 2 Điều 23, điểm g khoản 2 Điều 26 và thay Phụ lục I, II; Nghị định 359 chỉ bổ sung khoản 1b Điều 4 và bãi bỏ khoản 3 Điều 37, khoản 3 Điều 39). AI chưa thấy nghị định nào sửa tiếp.";

export const AREAS = { thue: "Thuế", nhansu: "Nhân sự" };

export const GROUPS = {
  thue: [
    { id: "gtgt", name: "Thuế GTGT", desc: "Luật, nghị định, thông tư về thuế giá trị gia tăng và chính sách giảm thuế đang áp dụng." },
    { id: "hoadon", name: "Hóa đơn, chứng từ", desc: "Hóa đơn điện tử và chứng từ điện tử." },
    { id: "ttdb", name: "Thuế tiêu thụ đặc biệt", desc: "Có lộ trình thuế riêng cho nước giải khát có đường." },
    { id: "tndn", name: "Thuế thu nhập doanh nghiệp", desc: "Luật Thuế thu nhập doanh nghiệp hiện hành." },
    { id: "tncn", name: "Thuế thu nhập cá nhân", desc: "Luật Thuế thu nhập cá nhân hiện hành." },
    { id: "qlt", name: "Quản lý thuế (chung)", desc: "Luật Quản lý thuế, hướng dẫn về tờ khai và luật sửa đổi nhiều luật thuế cùng lúc." },
    { id: "kmtm", name: "Khuyến mại (Luật Thương mại)", desc: "Quy định về hoạt động khuyến mại, hạn mức khuyến mại, ảnh hưởng tới cách tính thuế và lập hóa đơn." },
    { id: "het", name: "Đã hết hiệu lực (để tra cứu)", desc: "Văn bản đã bị thay thế hoặc bãi bỏ, giữ lại để tra cứu." }
  ],
  nhansu: [
    { id: "luong", name: "Lao động, tiền lương", desc: "Bộ luật Lao động và mức lương tối thiểu theo vùng." },
    { id: "bhxh", name: "Bảo hiểm xã hội, thai sản", desc: "Luật Bảo hiểm xã hội, nghị định hướng dẫn và mức đóng quỹ tai nạn lao động, bệnh nghề nghiệp." }
  ]
};

export const DOCS = [
  { id: "luat-48-2024", area: "thue", g: "gtgt", loai: "Luật", so: "48/2024/QH15", ten: "Luật Thuế giá trị gia tăng", ban: "26/11/2024", hl: "01/07/2025", tt: "hl", sd: "du",
    ghi: "Ba luật đã sửa, đều đã đọc phần liên quan: Luật 90/2025/QH15 (Điều 4 chỉ sửa điểm a khoản 1 Điều 9, định nghĩa hàng xuất khẩu); Luật 149/2025/QH15 (11/12/2025, hiệu lực 01/01/2026: sửa khoản 1 và khoản 25 Điều 5, khoản 5 Điều 9, bãi bỏ khoản 3 Điều 12 và điểm c khoản 9 Điều 15); Luật 09/2026/QH16 (sửa khoản 25 Điều 5). Theo lời dẫn của Luật 09/2026, đến 24/04/2026 chỉ có hai luật đầu sửa luật này. Bản hợp nhất 93/VBHN-VPQH (22/08/2025) chưa gồm Luật 149/2025 và Luật 09/2026.", gk: "info",
    nd: [
      "Luật Thuế GTGT áp dụng với hàng hóa, dịch vụ sử dụng cho sản xuất, kinh doanh và tiêu dùng ở Việt Nam, trừ đối tượng không chịu thuế tại Điều 5; luật cũng quy định khấu trừ, hoàn thuế (Điều 1, Điều 3).",
      "Thời điểm xác định thuế của hàng hóa là lúc chuyển giao quyền sở hữu hoặc sử dụng cho người mua hoặc lúc lập hóa đơn, dù đã thu tiền hay chưa; hàng xuất khẩu, nhập khẩu do Chính phủ quy định (Điều 8).",
      "Thuế suất 0% với hàng hóa, dịch vụ xuất khẩu (có ngoại lệ), 5% với nhóm như nước sạch, phân bón, thuốc, thiết bị y tế, còn lại 10%; bán nhiều mức phải khai riêng, không tách được nộp mức cao nhất (Điều 9).",
      "Doanh nghiệp đủ chế độ kế toán, hóa đơn, chứng từ có doanh thu năm từ 01 tỷ đồng trở lên dùng phương pháp khấu trừ; dưới mức đó nộp 1% doanh thu khi bán hàng hóa, trừ khi tự nguyện khấu trừ (Điều 11, Điều 12).",
      "Thuế GTGT đầu vào chỉ được khấu trừ khi có hóa đơn (hoặc chứng từ nộp thuế) và chứng từ thanh toán không dùng tiền mặt, trừ trường hợp đặc thù do Chính phủ quy định (Điều 14 khoản 2, khoản 3)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(212476)], ["Bản hợp nhất 93/VBHN-VPQH", U.vb(215072)], ["Luật 149/2025", U.vb(216588)], ["Luật 90/2025", U.cb("luat-so-90-2025-qh15-45389")]] },
  { id: "nd-181-2025", area: "thue", g: "gtgt", loai: "Nghị định", so: "181/2025/NĐ-CP", ten: "Quy định chi tiết thi hành một số điều của Luật Thuế giá trị gia tăng", ban: "01/07/2025", hl: "01/07/2025", tt: "hl", sd: "du",
    ghi: "Đã có hai nghị định sửa, AI đã đọc cả hai (xem hai dòng ngay dưới): Nghị định 359/2025/NĐ-CP (hiệu lực 01/01/2026) và Nghị định 144/2026/NĐ-CP (hiệu lực 20/06/2026). Điều 6, Điều 14 và khoản 7 Điều 23 (khuyến mại, chiết khấu, biếu tặng) không bị sửa. AI chưa thấy nghị định nào sửa tiếp.", gk: "info",
    nd: [
      "Hàng hóa, dịch vụ khuyến mại đúng pháp luật về thương mại có giá tính thuế bằng không (0), riêng giảm giá thì tính giá đã giảm; khuyến mại không đúng quy định thì tính như hàng biếu, tặng, cho (Điều 6 khoản 2).",
      "Có chiết khấu thương mại thì giá tính thuế GTGT là giá bán đã chiết khấu, chưa có thuế; thuế đầu vào của hàng hóa dùng để cho, biếu, tặng, khuyến mại, quảng cáo được khấu trừ (Điều 14 khoản 2, Điều 23 khoản 7).",
      "Mua vào từ 05 triệu đồng trở lên đã gồm thuế GTGT (tính gộp các lần mua trong ngày từ một người nộp thuế) chỉ được khấu trừ khi có chứng từ thanh toán không dùng tiền mặt, trừ trường hợp đặc thù (Điều 26).",
      "Ô tô chở người từ 09 chỗ trở xuống làm tài sản cố định, trị giá trên 1,6 tỷ đồng: chỉ khấu trừ thuế đầu vào phần đến 1,6 tỷ đồng, trừ ô tô kinh doanh vận tải, du lịch, khách sạn, xe lái thử (Điều 24 khoản 4).",
      "Cơ sở kinh doanh có đủ chế độ kế toán, hóa đơn, chứng từ và doanh thu năm từ 01 tỷ đồng trở lên (trừ hộ, cá nhân sản xuất, kinh doanh) dùng phương pháp khấu trừ, ổn định 02 năm liên tục (Điều 21 khoản 1)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(214336)], ["Công báo", U.cb("nghi-dinh-so-181-2025-nd-cp-45379")]] },
  { id: "nd-359-2025", area: "thue", g: "gtgt", loai: "Nghị định", so: "359/2025/NĐ-CP", ten: "Sửa đổi, bổ sung một số điều của Nghị định 181/2025/NĐ-CP quy định chi tiết thi hành một số điều của Luật Thuế giá trị gia tăng", ban: "31/12/2025", hl: "01/01/2026", tt: "hl", sd: "du",
    ghi: "Đã đọc đủ 3 trang. Điều 1: bổ sung khoản 1b Điều 4 (doanh nghiệp, hợp tác xã mua nông sản chưa chế biến hoặc mới sơ chế thông thường bán cho doanh nghiệp, hợp tác xã khác thì không phải kê khai, tính nộp thuế GTGT nhưng được khấu trừ đầu vào; bán cho hộ, cá nhân thì tính 5%; nộp theo phương pháp trực tiếp thì tính 1% doanh thu) và bãi bỏ khoản 3 Điều 37, khoản 3 Điều 39. Điều 2: hồ sơ hoàn thuế đã được tiếp nhận trước 01/01/2026 mà chưa có quyết định hoàn thì không phải đáp ứng điều kiện người bán đã kê khai, nộp thuế.", gk: "info",
    nd: [
      "Nghị định này sửa đổi Nghị định 181/2025/NĐ-CP hướng dẫn Luật Thuế GTGT: thêm khoản 1b Điều 4 về bán sản phẩm cây trồng, rừng trồng, chăn nuôi, thủy sản chưa chế biến hoặc sơ chế thông thường (Điều 1).",
      "Doanh nghiệp, hợp tác xã áp dụng phương pháp khấu trừ bán các sản phẩm này cho doanh nghiệp, hợp tác xã khác ở khâu thương mại không phải kê khai, tính nộp thuế nhưng được khấu trừ đầu vào (Điều 1 khoản 1).",
      "Bán các sản phẩm này cho hộ, cá nhân sản xuất, kinh doanh và tổ chức, cá nhân khác thì doanh nghiệp, hợp tác xã nộp thuế khấu trừ phải tính thuế GTGT 5% theo khoản 3 Điều 19 Nghị định 181 (Điều 1 khoản 1).",
      "Hộ, cá nhân, doanh nghiệp, hợp tác xã, tổ chức kinh tế khác nộp thuế theo phương pháp tính trực tiếp khi bán các sản phẩm này ở khâu thương mại thì tính thuế GTGT bằng 1% nhân doanh thu (Điều 1 khoản 1).",
      "Bãi bỏ khoản 3 Điều 37 (điều kiện hoàn thuế người bán đã kê khai, nộp thuế) và khoản 3 Điều 39; hồ sơ tiếp nhận trước 01/01/2026 chưa có quyết định hoàn cũng không phải đáp ứng điều kiện này (Điều 1, Điều 2)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(216388)], ["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/359-nd.signed.pdf"]] },
  { id: "nd-144-2026", area: "thue", g: "gtgt", loai: "Nghị định", so: "144/2026/NĐ-CP", ten: "Sửa đổi, bổ sung một số điều của Nghị định 181/2025/NĐ-CP đã được sửa đổi, bổ sung bởi Nghị định 359/2025/NĐ-CP", ban: "05/05/2026", hl: "20/06/2026", tt: "hl", sd: "du",
    ghi: "Đã đọc các điều sửa (Công báo số 278). Điều 1: bổ sung khoản 3a Điều 4 (các loại bảo hiểm không chịu thuế), sửa điểm đ khoản 4 (bán nợ) và khoản 14 (sản phẩm xuất khẩu là tài nguyên, khoáng sản). Điều 2: sửa điểm b khoản 1 Điều 9. Điều 3: sửa một số điểm khoản 2 Điều 23. Điều 4: sửa điểm g khoản 2 Điều 26. Điều 5: thay Phụ lục I, II của Nghị định 181 (danh mục sản phẩm xuất khẩu là tài nguyên, khoáng sản). Không sửa Điều 6, Điều 14 và khoản 7 Điều 23.", gk: "info",
    nd: [
      "Nghị định này sửa đổi, bổ sung Nghị định 181/2025/NĐ-CP hướng dẫn Luật Thuế GTGT (đã được sửa bởi Nghị định 359/2025/NĐ-CP) ở một số điều và thay Phụ lục I, Phụ lục II (Điều 1 đến Điều 5).",
      "Mua trả chậm, trả góp từ 05 triệu đồng trở lên có hợp đồng văn bản: chưa đến hạn vẫn được khấu trừ; đến hạn thiếu chứng từ không dùng tiền mặt thì điều chỉnh giảm, có chứng từ thì khấu trừ lại (Điều 4).",
      "Sửa một số điểm khoản 2 Điều 23 Nghị định 181/2025/NĐ-CP (thuế đầu vào dùng chung): doanh thu chịu thuế GTGT gồm cả doanh thu hàng hóa không phải kê khai, tính nộp thuế theo khoản 1 Điều 5 Luật GTGT (Điều 3).",
      "Sửa Điều 4 Nghị định 181/2025/NĐ-CP (đối tượng không chịu thuế): thêm khoản 3a về các loại bảo hiểm; sửa điểm đ khoản 4 (bán nợ, bỏ cụm giữa người nộp thuế không phải là tổ chức tín dụng) và khoản 14 (Điều 1).",
      "Nghị định có hiệu lực từ 20/06/2026 và thay Phụ lục I (sản phẩm xuất khẩu là tài nguyên, khoáng sản chưa chế biến), Phụ lục II (đã chế biến) của Nghị định 181/2025/NĐ-CP (Điều 5, Điều 6)."
    ],
    nguon: [["Công báo", U.cb("nghi-dinh-so-144-2026-nd-cp-469482")], ["vanban.chinhphu.vn", U.vb(218020)]] },
  { id: "tt-69-2025", area: "thue", g: "gtgt", loai: "Thông tư", so: "69/2025/TT-BTC", ten: "Quy định chi tiết một số điều của Luật Thuế giá trị gia tăng và hướng dẫn thực hiện Nghị định 181/2025/NĐ-CP", ban: "01/07/2025", hl: "01/07/2025", tt: "hl", sd: "chua",
    ghi: "AI chưa kiểm có văn bản sửa đổi thông tư này hay chưa.", gk: "info",
    nd: [
      "Quy định chi tiết Luật Thuế GTGT, hướng dẫn Nghị định 181/2025/NĐ-CP về hồ sơ không chịu thuế và thuế suất 0%, tỷ lệ % tính thuế, hoàn thuế hàng xuất khẩu, thuế với tổ chức, cá nhân nước ngoài (Điều 1).",
      "Tính thuế theo tỷ lệ %: bán buôn, bán lẻ 1% (trừ giá trị hàng đại lý bán đúng giá hưởng hoa hồng); dịch vụ, hoa hồng đại lý 5%; sản xuất, vận tải, ăn uống, dịch vụ gắn với hàng hóa 3%; còn lại 2% (Phụ lục I).",
      "Hoàn thuế hàng xuất khẩu khi thuế đầu vào dùng cho xuất khẩu, sau bù trừ thuế nội địa, còn từ 300 triệu đồng trở lên; tối đa 10% doanh thu xuất khẩu (trừ hàng nhập khẩu rồi xuất sang nước khác) (Phụ lục II).",
      "Tổ chức tại Việt Nam nộp thay thuế GTGT cho tổ chức, cá nhân nước ngoài không có cơ sở thường trú hoặc không cư trú phải có chứng từ nộp ngân sách nhà nước để khấu trừ thuế đầu vào (Điều 6).",
      "Có hiệu lực từ ngày 01/07/2025, thay thế Thông tư 219/2013/TT-BTC, Thông tư 193/2015/TT-BTC và một số thông tư khác hướng dẫn thuế GTGT (Điều 10 khoản 1, khoản 2)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(214417)], ["Công báo", U.cb("thong-tu-so-69-2025-tt-btc-45440")]] },
  { id: "nd-174-2025", area: "thue", g: "gtgt", loai: "Nghị định", so: "174/2025/NĐ-CP", ten: "Quy định chính sách giảm thuế giá trị gia tăng theo Nghị quyết 204/2025/QH15", ban: "30/06/2025", hl: "01/07/2025", tt: "hl", sd: "du", cuoi: "31/12/2026",
    ghi: "Giảm thuế GTGT xuống 8% cho nhóm hàng đang chịu 10%, trừ nhóm viễn thông, tài chính, bất động sản, kim loại, khai khoáng (Phụ lục I) và hàng chịu thuế tiêu thụ đặc biệt (Phụ lục II). Hiệu lực đến hết 31/12/2026 (Điều 2 khoản 1). Lưu ý với đồ uống: Phụ lục II, mục II (hàng chịu thuế tiêu thụ đặc biệt theo quy định từ 01/01/2026 đến hết 31/12/2026), điểm k ghi “Nước giải khát theo Tiêu chuẩn quốc gia (TCVN) có hàm lượng đường trên 5g/100ml” vào danh mục không được giảm thuế. Luật 66/2025 lại chỉ áp thuế tiêu thụ đặc biệt nhóm này từ 01/01/2027, nên AI chưa chắc hai văn bản ăn khớp thế nào trong năm 2026. Đồ uống có đường cần đối chiếu hàm lượng đường từng sản phẩm và hỏi cơ quan thuế trước khi áp 8%.", gk: "warn",
    nd: [
      "Giảm thuế GTGT theo Nghị quyết 204/2025/QH15 cho hàng hóa, dịch vụ đang chịu thuế suất 10%, áp dụng ở khâu nhập khẩu, sản xuất, gia công, kinh doanh thương mại, trừ một số nhóm loại trừ (Điều 1 khoản 1).",
      "Không được giảm: viễn thông, tài chính, ngân hàng, chứng khoán, bảo hiểm, bất động sản, sản phẩm kim loại, sản phẩm khai khoáng (trừ than); danh mục chi tiết ở Phụ lục I (Điều 1 khoản 1 điểm a, Phụ lục I).",
      "Cơ sở khấu trừ áp dụng thuế suất 8%, ghi 8% tại dòng thuế suất khi lập hóa đơn GTGT; cơ sở tính theo tỷ lệ % trên doanh thu được giảm 20% mức tỷ lệ % và hóa đơn ghi rõ số tiền giảm (Điều 1 khoản 2, khoản 3).",
      "Hàng chịu thuế TTĐB (trừ xăng) không được giảm theo Phụ lục II; giai đoạn 01/01/2026 đến hết 31/12/2026 gồm cả nước giải khát có hàm lượng đường trên 5g/100ml (Điều 1 khoản 1 điểm b, Phụ lục II).",
      "Nghị định có hiệu lực từ ngày 01/07/2025 đến hết ngày 31/12/2026; cơ sở kinh doanh kê khai hàng hóa, dịch vụ được giảm theo Mẫu số 01 Phụ lục III cùng Tờ khai thuế GTGT (Điều 1 khoản 6, Điều 2 khoản 1)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(214310)], ["Công báo", U.cb("nghi-dinh-so-174-2025-nd-cp-45374")]] },

  { id: "nd-254-2026", area: "thue", g: "hoadon", loai: "Nghị định", so: "254/2026/NĐ-CP", ten: "Quy định chi tiết một số điều và biện pháp thi hành Luật Quản lý thuế về hóa đơn điện tử, chứng từ điện tử", ban: "30/06/2026", hl: "01/07/2026", tt: "hl", sd: "du",
    ghi: "Điều 43 khoản 2 liệt kê các văn bản hết hiệu lực từ 01/07/2026, gồm Nghị định 123/2020/NĐ-CP, Điều 1 Nghị định 41/2022/NĐ-CP và Nghị định 70/2025/NĐ-CP.", gk: "info",
    nd: [
      "Người bán phải lập hóa đơn điện tử cả với hàng hóa, dịch vụ dùng để khuyến mại, quảng cáo, hàng mẫu; cho, biếu, tặng, trao đổi; trả thay lương; tiêu dùng nội bộ, trừ trường hợp tại Điều 7 (Điều 4 khoản 1).",
      "Hàng khuyến mại, cho, biếu, tặng được lập hóa đơn tổng hợp theo tháng, quý phù hợp kỳ khai thuế GTGT; khách hàng yêu cầu thì phải lập hóa đơn theo từng giao dịch (Phụ lục điểm 5).",
      "Khi bán hàng hóa, lập hóa đơn vào lúc chuyển giao quyền sở hữu hoặc quyền sử dụng, không phân biệt đã thu tiền hay chưa; xuất khẩu chậm nhất ngày làm việc tiếp theo kể từ ngày thông quan (Điều 9 khoản 1).",
      "Hóa đơn có mã của cơ quan thuế là hình thức chính; một số lĩnh vực như thương mại điện tử, siêu thị, vận tải đủ điều kiện được dùng hóa đơn không mã, trừ trường hợp rủi ro cao về thuế (Điều 6 khoản 1).",
      "Hóa đơn phải có thông tin người bán, người mua, hàng hóa, thuế suất, tiền thuế; hóa đơn điện tử không nhất thiết có chữ ký số của người mua, trừ khi người mua, người bán thỏa thuận (Điều 10 khoản 1)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(218689)], ["Công báo", U.cb("nghi-dinh-so-254-2026-nd-cp-469957")]] },
  { id: "tt-91-2026", area: "thue", g: "hoadon", loai: "Thông tư", so: "91/2026/TT-BTC", ten: "Quy định một số điều của Luật Quản lý thuế và Nghị định 254/2026/NĐ-CP về hóa đơn điện tử, chứng từ điện tử", ban: "30/06/2026", hl: "01/07/2026", tt: "hl", sd: "chua",
    ghi: "Có hướng dẫn xử lý hóa đơn điện tử đã lập (Điều 10) và định dạng hóa đơn điện tử (Điều 3), được Cục Thuế viện dẫn trong công văn 7839/CT-QLNT và 7813/CT-QLNT.", gk: "info",
    nd: [
      "Hướng dẫn Nghị định 254/2026/NĐ-CP và Luật Quản lý thuế về hóa đơn điện tử, chứng từ điện tử; có hiệu lực từ 01/07/2026, làm Thông tư 32/2025/TT-BTC hết hiệu lực (Điều 1, Điều 25).",
      "Sai mã số thuế, số tiền, thuế suất, tiền thuế hoặc hàng hóa: điều chỉnh hoặc thay thế; chỉ sai tên, địa chỉ hay nội dung khác: thông báo người mua và cơ quan thuế, không lập lại (Điều 10 khoản 1).",
      "Điều chỉnh, thay thế hóa đơn cần văn bản thỏa thuận với người mua là tổ chức, hộ, cá nhân kinh doanh, trừ khi gửi bảng tổng hợp, bảng chi tiết giao dịch, bán trên nền tảng thương mại điện tử (Điều 10 khoản 1).",
      "Chiết khấu thương mại theo số lượng, doanh số: điều chỉnh trên hóa đơn lần mua cuối cùng hoặc kỳ tiếp sau, không vượt giá trị ghi trên hóa đơn đó, hoặc lập hóa đơn điều chỉnh kèm bảng kê (Điều 10 khoản 5).",
      "Trả lại hàng: người bán lập hóa đơn điều chỉnh, trừ khi hai bên thỏa thuận người mua lập hóa đơn trả lại hàng; hóa đơn điều chỉnh: người bán kê khai vào kỳ lập, người mua vào kỳ nhận (Điều 10 khoản 5, khoản 6)."
    ],
    nguon: [["Công báo", "https://congbao.chinhphu.vn/van-ban/thong-tu-so-91-2026-tt-btc-470171/67424.htm"], ["vanban.chinhphu.vn", U.vb(219006)]] },

  { id: "luat-66-2025", area: "thue", g: "ttdb", loai: "Luật", so: "66/2025/QH15", ten: "Luật Thuế tiêu thụ đặc biệt", ban: "14/06/2025", hl: "01/01/2026", tt: "hl", sd: "du",
    ghi: "Biểu thuế, phần I mục 12 (Công báo số 973+974, trang 14): nước giải khát theo tiêu chuẩn quốc gia có hàm lượng đường trên 5g/100ml chịu 8% từ 01/01/2027 và 10% từ 01/01/2028. Đã đọc toàn văn Luật 09/2026/QH16: Điều 4 chỉ sửa điểm g mục 4 phần I (xe dưới 24 chỗ chạy pin), không đổi mục 12. Báo chí từng nêu đề xuất lùi thời hạn áp thuế nước giải khát có đường, AI chưa thấy văn bản chính thức nào lùi.", gk: "info",
    nd: [
      "Luật quy định thuế TTĐB với thuốc lá, rượu, bia, xe có gắn động cơ dưới 24 chỗ, mô tô trên 125 cm3, xăng, điều hòa trên 24.000 BTU đến 90.000 BTU, nước giải khát có đường và hàng hóa, dịch vụ khác (Điều 2).",
      "Từ 01/01/2026 bia, rượu từ 20 độ trở lên 65%, rượu dưới 20 độ 35%, đến 01/01/2031 là 90% và 60%; nước giải khát có hàm lượng đường trên 5g/100ml 8% từ 01/01/2027, 10% từ 01/01/2028 (Điều 8, Biểu thuế).",
      "Người nộp thuế: tổ chức, cá nhân sản xuất, gia công, nhập khẩu hàng chịu thuế, kinh doanh dịch vụ chịu thuế; hàng xuất khẩu không chịu thuế, nhưng mua để xuất khẩu mà bán trong nước phải nộp (Điều 3, Điều 4).",
      "Thời điểm xác định thuế với hàng hóa là lúc chuyển giao quyền sở hữu hoặc quyền sử dụng cho người mua, không phân biệt đã thu tiền hay chưa; hàng nhập khẩu là lúc đăng ký tờ khai hải quan (Điều 7 khoản 1, 3).",
      "Người nộp thuế nhập khẩu được khấu trừ thuế TTĐB đã nộp ở khâu nhập khẩu khi tính thuế ở khâu bán ra; người sản xuất được khấu trừ thuế đã nộp đối với nguyên liệu có chứng từ hợp pháp (Điều 9 khoản 2, 3)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(214598)], ["Công báo", U.cb("luat-so-66-2025-qh15-45587")]] },
  { id: "luat-67-2025", area: "thue", g: "tndn", loai: "Luật", so: "67/2025/QH15", ten: "Luật Thuế thu nhập doanh nghiệp", ban: "14/06/2025", hl: "01/10/2025", tt: "hl", sd: "chua",
    ghi: "Theo lời dẫn của Luật 09/2026, luật này còn được sửa bởi Luật 116/2025, 127/2025, 133/2025, 141/2025 và 143/2025/QH15, AI chưa đọc các luật đó. Luật 09/2026 (đã đọc) bổ sung khoản 14a Điều 4: doanh nghiệp có tổng doanh thu năm từ mức Chính phủ quy định trở xuống được miễn thuế thu nhập doanh nghiệp, hiệu lực từ 01/01/2026.", gk: "warn",
    nd: [
      "Thuế suất 20%; 15% nếu doanh thu kỳ tính thuế liền kề trước không quá 03 tỷ đồng, 17% nếu trên 03 tỷ đến 50 tỷ đồng; có trường hợp không được áp dụng 15%, 17% (Điều 10 khoản 1, 2, 3, Điều 18 khoản 3, 4).",
      "Khoản chi thực tế phát sinh liên quan đến sản xuất, kinh doanh được trừ khi có đủ hóa đơn, chứng từ thanh toán không dùng tiền mặt theo quy định, trừ trường hợp đặc thù do Chính phủ quy định (Điều 9 khoản 1).",
      "Khoản chi không được trừ gồm cả: chi không đủ điều kiện khoản 1, tiền phạt vi phạm hành chính, thuế GTGT đầu vào đã khấu trừ, thuế TNDN, tiền chậm nộp thuế, khấu hao sai quy định (Điều 9 khoản 2).",
      "Doanh nghiệp có lỗ được chuyển lỗ sang năm sau, liên tục không quá 05 năm kể từ năm tiếp theo năm phát sinh lỗ (Điều 16 khoản 1).",
      "Luật có hiệu lực từ ngày 01 tháng 10 năm 2025 và áp dụng từ kỳ tính thuế năm 2025; Luật Thuế TNDN số 14/2008/QH12 cùng các luật sửa đổi hết hiệu lực từ ngày Luật này có hiệu lực (Điều 19 khoản 1, khoản 2)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(214607)], ["Công báo", U.cb("luat-so-67-2025-qh15-45557")]] },
  { id: "luat-109-2025", area: "thue", g: "tncn", loai: "Luật", so: "109/2025/QH15", ten: "Luật Thuế thu nhập cá nhân", ban: "10/12/2025", hl: "01/07/2026", tt: "hl", sd: "du",
    ghi: "Luật 09/2026 (đã đọc) sửa khoản 1 Điều 7: cá nhân cư trú sản xuất, kinh doanh có doanh thu năm từ mức Chính phủ quy định trở xuống không phải nộp thuế, hiệu lực từ 01/01/2026. Theo lời dẫn của luật đó, chưa có luật nào sửa luật này trước đó. Điều 29 (đã đọc bản gốc): khoản 1 luật có hiệu lực từ 01/07/2026, trừ khoản 2; khoản 2 các quy định liên quan đến thu nhập từ kinh doanh, từ tiền lương, tiền công của cá nhân cư trú áp dụng từ kỳ tính thuế năm 2026; khoản 3 Luật Thuế thu nhập cá nhân số 04/2007/QH12 hết hiệu lực từ ngày luật này có hiệu lực, riêng phần thu nhập từ kinh doanh, tiền lương, tiền công của cá nhân cư trú hết hiệu lực từ kỳ tính thuế năm 2026.", gk: "info",
    nd: [
      "Tiền lương, tiền công của cá nhân cư trú chịu biểu thuế lũy tiến từng phần, từ 5% với phần thu nhập tính thuế đến 120 triệu đồng/năm đến 35% với phần trên 1.200 triệu đồng/năm (Điều 8, Điều 9 khoản 2).",
      "Giảm trừ gia cảnh với tiền lương, tiền công: 15,5 triệu đồng/tháng cho người nộp thuế, 6,2 triệu đồng/tháng cho mỗi người phụ thuộc; Ủy ban Thường vụ Quốc hội quy định lại theo đề nghị của Chính phủ (Điều 10).",
      "Cá nhân cư trú kinh doanh có doanh thu năm vượt mức không phải nộp thuế: 15% (đến 03 tỷ đồng), 17% (trên 03 đến 50 tỷ), 20% (trên 50 tỷ) nhân thu nhập tính thuế, trừ cho thuê bất động sản (Điều 7 khoản 2).",
      "Cá nhân kinh doanh có doanh thu đến 03 tỷ đồng được chọn nộp thuế theo phần doanh thu vượt mức không phải nộp thuế nhân thuế suất theo ngành, từ 0,5% (phân phối, cung cấp hàng hóa) đến 5% (Điều 7 khoản 3).",
      "Luật có hiệu lực từ ngày 01 tháng 7 năm 2026; quy định về kinh doanh, tiền lương, tiền công của cá nhân cư trú áp dụng từ kỳ tính thuế năm 2026 và thay Luật số 04/2007/QH12 từ kỳ đó (Điều 29 khoản 1, 2, 3)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(216495)], ["Công báo", U.cb("luat-so-109-2025-qh15-468671")]] },
  { id: "nd-398-2026", area: "thue", g: "tncn", loai: "Nghị định", so: "398/2026/NĐ-CP", ten: "Quy định chi tiết Nghị quyết 43/2026/QH16 về giảm thuế thu nhập cá nhân, thuế thu nhập doanh nghiệp đối với cá nhân và doanh nghiệp", ban: "29/10/2026", hl: "29/10/2026", tt: "hl", sd: "du",
    ghi: "Giảm 30% thuế TNCN của cá nhân kinh doanh và 30% thuế TNDN của doanh nghiệp, kỳ tính thuế 2026 và 2027, khi doanh thu năm không quá 10 tỷ đồng. Bên khấu trừ thuế TNCN khi trả tiền cho cá nhân kinh doanh cũng giảm 30% số thuế khấu trừ, theo điều kiện ở điểm b khoản 4 Điều 2 (Mẫu số 02). Đã đọc đủ 10 trang, xem thẻ ở mục Cập nhật mới. Chưa đọc Nghị quyết 43/2026/QH16 và Nghị định 68/2026/NĐ-CP.", gk: "info",
    nd: [
      "Nghị định quy định chi tiết Nghị quyết số 43/2026/QH16: giảm 30% thuế TNCN, TNDN kỳ tính thuế năm 2026, năm 2027 cho cá nhân kinh doanh, doanh nghiệp có doanh thu hằng năm không quá 10 tỷ đồng (Điều 1, 2, 3).",
      "Doanh nghiệp tự xác định số thuế TNDN được giảm khi tạm nộp hằng quý nếu dự kiến doanh thu năm 2026, năm 2027 không quá 10 tỷ đồng; đang được ưu đãi thuế thì số giảm tính sau khi trừ ưu đãi (Điều 3 khoản 2, 4).",
      "Doanh thu xét giảm thuế TNDN gồm bán hàng, cung cấp dịch vụ (không gồm giảm trừ doanh thu), doanh thu tài chính và thu nhập khác; doanh thu thực tế vượt 10 tỷ đồng thì nộp đủ thuế thiếu (Điều 3 khoản 3, 4).",
      "Bên khấu trừ giảm 30% thuế TNCN phải khấu trừ của cá nhân kinh doanh, căn cứ doanh thu không quá 10 tỷ đồng thuộc phạm vi khấu trừ, kê khai theo Mẫu số 02 (Điều 2 khoản 4 điểm b).",
      "Cá nhân kinh doanh có tổng doanh thu thực tế trong năm vượt 10 tỷ đồng không được giảm, phải nộp bổ sung thuế TNCN đã giảm và kê khai Mẫu số 03 (Điều 2 khoản 4 điểm c)."
    ],
    nguon: [["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/398_2026_nd-cp_29102026-signed.signed.pdf"]] },
  { id: "luat-108-2025", area: "thue", g: "qlt", loai: "Luật", so: "108/2025/QH15", ten: "Luật Quản lý thuế", ban: "10/12/2025", hl: "01/07/2026", tt: "hl", sd: "chua",
    nd: [
      "Hồ sơ khai thuế có sai, sót được khai bổ sung trong 05 năm kể từ ngày hết hạn nộp hồ sơ khai của kỳ tính thuế đó, trong các trường hợp luật nêu như trước khi công bố thanh tra, kiểm tra (Điều 12 khoản 5).",
      "Thuế tự tính phải nộp chậm nhất vào ngày cuối cùng của thời hạn nộp hồ sơ khai (trừ tạm nộp theo quý); chậm nộp bị tính tiền chậm nộp 0,03%/ngày trên số tiền thuế chậm nộp (Điều 14 khoản 1, Điều 16 khoản 2).",
      "Khai sai làm thiếu thuế mà nghiệp vụ đã ghi đủ sổ kế toán bị phạt 20% số thuế thiếu; trốn thuế (như không lập hóa đơn và không kê khai thuế khi bán hàng) phạt từ 01 đến 03 lần số thuế trốn (Điều 44, Điều 45).",
      "Tự khai bổ sung và nộp đủ thuế trước khi cơ quan thuế công bố quyết định kiểm tra thì không bị phạt do khai sai, nhưng vẫn phải nộp tiền chậm nộp (Điều 44 khoản 2, Điều 16 khoản 1).",
      "Luật có hiệu lực từ ngày 01 tháng 7 năm 2026 và thay Luật số 38/2019/QH14, trừ trường hợp chuyển tiếp (Điều 53 khoản 1, 3); Điều 13 và hóa đơn điện tử của hộ kinh doanh từ ngày 01 tháng 01 năm 2026 (Điều 52)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(216541)], ["Công báo", U.cb("luat-so-108-2025-qh15-468670")]] },
  { id: "nd-252-2026", area: "thue", g: "qlt", loai: "Nghị định", so: "252/2026/NĐ-CP", ten: "Quy định chi tiết một số điều và biện pháp để tổ chức, hướng dẫn thi hành Luật Quản lý thuế", ban: "30/06/2026", hl: "01/07/2026", tt: "hl", sd: "chua",
    ghi: "Mới lấy thông tin từ trang văn bản, AI chưa đọc nội dung. Nghị định hướng dẫn chung của Luật Quản lý thuế, cùng ngày với Nghị định 254/2026 về hóa đơn.", gk: "info",
    nd: [
      "Nghị định 252/2026/NĐ-CP quy định chi tiết một số điều và biện pháp thi hành Luật Quản lý thuế số 108/2025/QH15, áp dụng cho người nộp thuế, tổ chức khấu trừ nộp thay và cơ quan quản lý thuế (Điều 1, Điều 2).",
      "Hạn nộp hồ sơ khai thuế: ngày thứ 20 của tháng tiếp theo (khai tháng); ngày cuối cùng của tháng đầu quý tiếp theo (khai quý); hàng hóa xuất khẩu, nhập khẩu theo pháp luật hải quan (Điều 10).",
      "Quyết toán thuế chậm nhất ngày cuối tháng thứ 03 sau kỳ quyết toán (TNCN của cá nhân tự quyết toán: tháng thứ 04); chấm dứt hoạt động, giải thể, phá sản và một số trường hợp khác: ngày thứ 45 (Điều 10 khoản 5).",
      "Thuế TNDN tạm nộp theo quý chậm nhất ngày cuối của tháng đầu quý tiếp theo; tổng số đã tạm nộp 04 quý không thấp hơn 80% số phải nộp theo quyết toán năm, thiếu thì tính tiền chậm nộp (Điều 24 khoản 2, 3).",
      "Nghị định có hiệu lực từ ngày 01 tháng 7 năm 2026, thay thế Nghị định 126/2020/NĐ-CP, Nghị định 91/2022/NĐ-CP, Nghị định 49/2025/NĐ-CP, Nghị định 117/2025/NĐ-CP, Nghị định 373/2025/NĐ-CP (Điều 74)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(218690)], ["Công báo", U.cb("nghi-dinh-so-252-2026-nd-cp-469958")]] },
  { id: "tt-89-2026", area: "thue", g: "qlt", loai: "Thông tư", so: "89/2026/TT-BTC", ten: "Quy định chi tiết một số điều của Luật Quản lý thuế và Nghị định 252/2026/NĐ-CP", ban: "30/06/2026", hl: "01/07/2026", tt: "hl", sd: "chua",
    ghi: "Bản gốc 839 trang chỉ có ảnh quét; AI mới đọc một phần (Điều 1, 2, 19, 21, 22, 99, 100), chưa đọc các Chương còn lại và phần phụ lục mẫu biểu. Công văn 7813/CT-QLNT viện dẫn thông tư này cho Tờ khai 01/GTGT (chỉ tiêu [34a]). Quyết định 2551/QĐ-BTC đính chính thông tư này (đăng Công báo số 524 ngày 25/09/2026) chỉ đổi mã hai mẫu thay thế ở khoản 5 Điều 99, AI đã đọc.", gk: "warn",
    nd: [
      "Thông tư 89/2026/TT-BTC quy định chi tiết một số điều của Luật Quản lý thuế và Nghị định 252/2026/NĐ-CP về giao dịch điện tử, khai thuế, nộp thuế, hoàn thuế, miễn giảm, kiểm tra (Điều 1, Điều 2).",
      "Thông tư gồm mười Chương và Phụ lục I đến V (hồ sơ khai thuế, khai bổ sung, mẫu biểu, thông báo); Quyết định 2551/QĐ-BTC ngày 15 tháng 9 năm 2026 chỉ đính chính khoản 5 Điều 99 (Điều 99, Phụ lục V).",
      "Thuế GTGT khai theo tháng; doanh thu năm trước liền kề từ 50 tỷ đồng trở xuống được chọn khai theo quý ổn định trọn năm, đổi từ tháng sang quý gửi văn bản đề nghị chậm nhất ngày 31 tháng 01 (Điều 19 khoản 1).",
      "Thuế TNDN tạm nộp theo quý và quyết toán năm, trừ khai từng lần phát sinh; tổ chức, cá nhân trả tiền lương, tiền công khai thuế TNCN đã khấu trừ theo quý và quyết toán năm (Điều 21 khoản 1, Điều 22 khoản 1).",
      "Thông tư có hiệu lực từ ngày 01 tháng 7 năm 2026, bãi bỏ Thông tư 80/2021/TT-BTC và một số thông tư khác; hồ sơ khai thuế có kỳ tính thuế trước ngày đó dùng mẫu biểu cũ (Điều 99, Điều 100 khoản 1)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(218974)], ["Quyết định đính chính 2551/QĐ-BTC", U.cb("quyet-dinh-so-2551-qd-btc-470485")]] },
  { id: "luat-09-2026", area: "thue", g: "qlt", loai: "Luật", so: "09/2026/QH16", ten: "Luật sửa đổi, bổ sung một số điều của Luật Thuế thu nhập cá nhân, Luật Thuế giá trị gia tăng, Luật Thuế thu nhập doanh nghiệp và Luật Thuế tiêu thụ đặc biệt", ban: "24/04/2026", hl: "24/04/2026", tt: "hl", sd: "du",
    ghi: "Đã đọc toàn văn (2 trang, Công báo số 286). Điều 1 sửa khoản 1 Điều 7 Luật TNCN; Điều 2 sửa khoản 25 Điều 5 Luật GTGT; Điều 3 bổ sung khoản 14a Điều 4 Luật TNDN (doanh nghiệp doanh thu năm từ mức Chính phủ quy định trở xuống được miễn thuế); Điều 4 sửa điểm g mục 4 phần I Biểu thuế tiêu thụ đặc biệt (xe dưới 24 chỗ chạy pin). Điều 1, 2, 3 hiệu lực từ 01/01/2026, các điều còn lại từ 24/04/2026.", gk: "info",
    nd: [
      "Luật này sửa đổi, bổ sung Luật Thuế TNCN số 109/2025/QH15, Luật Thuế GTGT số 48/2024/QH15, Luật Thuế TNDN số 67/2025/QH15 và Luật Thuế TTĐB số 66/2025/QH15 (Điều 1, Điều 2, Điều 3, Điều 4).",
      "Bổ sung khoản 14a Điều 4 Luật TNDN: thu nhập của doanh nghiệp, tổ chức thành lập theo pháp luật Việt Nam có tổng doanh thu năm từ mức Chính phủ quy định trở xuống được miễn thuế TNDN (Điều 3).",
      "Cá nhân cư trú kinh doanh có doanh thu năm từ mức Chính phủ quy định trở xuống không phải nộp thuế TNCN; hộ, cá nhân kinh doanh ở mức đó thuộc đối tượng không chịu thuế GTGT (khoản 25 Điều 5) (Điều 1, Điều 2).",
      "Biểu thuế TTĐB: xe có gắn động cơ dưới 24 chỗ chạy bằng pin chịu thuế từ 1% đến 3% tùy loại xe từ 01/01/2026 và từ 4% đến 11% từ 01/01/2031 (Điều 4).",
      "Điều 1, Điều 2 và Điều 3 có hiệu lực từ 01/01/2026; các quy định còn lại có hiệu lực từ ngày được thông qua 24/04/2026 (Điều 5)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(218095)], ["Công báo", U.cb("luat-so-09-2026-qh16-469536")]] },

  { id: "vbhn-55", area: "thue", g: "kmtm", loai: "Văn bản hợp nhất", so: "55/VBHN-BCT", ten: "Nghị định quy định chi tiết Luật Thương mại về hoạt động xúc tiến thương mại (hợp nhất Nghị định 81/2018/NĐ-CP)", ban: "01/07/2026", hl: "", tt: "hl", sd: "du", dong: "Hợp nhất ngày 01/07/2026 · đăng Công báo số 374 (07/07/2026)",
    ghi: "Bản hợp nhất chính thức, gồm Nghị định 81/2018, 17/2020, 128/2024 và 239/2026. Nên đọc bản này thay vì từng nghị định sửa đổi. Lưu ý: bản này còn hai chỗ dẫn chiếu tới điều đã bãi bỏ: khoản 1 Điều 10 (giảm giá, dẫn Điều 7) và khoản 2 Điều 11 (phiếu mua hàng, dẫn Điều 6). Hạn mức nay xem Thông tư 39/2025/TT-BCT (AI suy ra).", gk: "info",
    nd: [
      "Hàng mẫu, tặng hàng, giảm giá, phiếu mua hàng, khách hàng thường xuyên và hình thức khoản 8 Điều 92 Luật Thương mại không phải làm thủ tục thông báo, không phải báo cáo kết quả (Điều 17 khoản 2, Điều 21).",
      "Phiếu dự thi: thông báo trước 03 ngày làm việc, trừ khi tổng giá trị giải thưởng, quà tặng dưới 100 triệu đồng hoặc chỉ bán qua sàn thương mại điện tử; may rủi: phải đăng ký, xác nhận trước (Điều 17, Điều 19).",
      "May rủi không có người trúng thưởng: trích 50% giá trị giải đã công bố vào ngân sách nhà nước, nộp trong 45 ngày kể từ khi nhận quyết định thu nộp; chứng từ chương trình phải lưu trữ (Điều 13, Điều 21).",
      "Không được khuyến mại, dùng để khuyến mại: rượu, xổ số, thuốc lá, sữa thay thế sữa mẹ, thuốc kê đơn (trừ khi cho thương nhân thuốc), khám chữa bệnh, giáo dục của cơ sở công lập, hàng bị cấm (Điều 5 khoản 1).",
      "Điều 6, Điều 7 (hạn mức) đã bị bãi bỏ từ 26/06/2026 nhưng Điều 10 khoản 1 (giảm giá), Điều 11 khoản 2 (phiếu mua hàng) vẫn dẫn chiếu tới; hạn mức do Bộ Công Thương quy định (Điều 32 khoản 1 điểm b)."
    ],
    nguon: [["Công báo", U.cb("van-ban-hop-nhat-so-55-vbhn-bct-469977")]] },
  { id: "nd-239-2026", area: "thue", g: "kmtm", loai: "Nghị định", so: "239/2026/NĐ-CP", ten: "Sửa đổi, bổ sung một số điều của Nghị định 81/2018/NĐ-CP về hoạt động xúc tiến thương mại", ban: "26/06/2026", hl: "26/06/2026", tt: "hl", sd: "du",
    ghi: "Bãi bỏ (Điều 11): Điều 6 và Điều 7 của Nghị định 81/2018 (khoản 1, là bản đã được Nghị định 128/2024 sửa), khoản 5 Điều 10 (giới hạn 120 ngày mỗi năm khi giảm giá một nhãn hiệu, theo bản 2018) và điểm c khoản 4 Điều 19 (khoản 2). Thay các Mẫu số 03, 08, 11, 12, 13, 14 (khoản 3). Sửa: Điều 5 hàng hóa được khuyến mại (Điều 1), khoản 1 Điều 11 phiếu mua hàng (Điều 2), khoản 1 và 5 Điều 13 may rủi (Điều 3), khoản 1, 2, 3 Điều 17 thông báo (Điều 4), khoản 2 Điều 18 (Điều 5), khoản 3 Điều 19 đăng ký (Điều 6), khoản 2, 3 Điều 20 (Điều 7), điểm b khoản 2 và khoản 3, 7, 8, 9 Điều 29 về hội chợ, triển lãm thương mại (Điều 8), khoản 2, 3 Điều 30 (Điều 9), điểm b khoản 1 và điểm b khoản 4 Điều 32 (Điều 10, giao Bộ Công Thương quy định hạn mức tối đa và mức giảm giá tối đa). Điều 12: hiệu lực từ 26/06/2026 và bãi bỏ Điều 14 Mục 2 Chương IV Nghị định 146/2025/NĐ-CP. Điều 13: hồ sơ hợp lệ nộp trước ngày đó tiếp tục theo thủ tục cũ. Hạn mức: Nghị định 239 giao Bộ Công Thương quy định. AI suy ra Thông tư 39/2025/TT-BCT vẫn là văn bản dùng cho hạn mức vì chưa thấy văn bản nào thay thế.", gk: "info",
    nd: [
      "Sửa đổi, bổ sung Nghị định 81/2018/NĐ-CP (đã sửa bởi Nghị định 128/2024/NĐ-CP) về hàng hóa khuyến mại, phiếu mua hàng, may rủi, thông báo, đăng ký, hội chợ; hiệu lực từ ngày ký 26/06/2026 (Điều 1 đến Điều 12).",
      "Bãi bỏ Điều 6, Điều 7 và khoản 5 Điều 10 Nghị định 81/2018/NĐ-CP; bổ sung vào Điều 32 nhiệm vụ của Bộ Công Thương quy định cụ thể hạn mức tối đa hàng khuyến mại và mức giảm giá tối đa (Điều 11, Điều 10).",
      "Sửa Điều 5: không được khuyến mại, dùng để khuyến mại rượu, xổ số, thuốc lá, sữa thay thế sữa mẹ, thuốc kê đơn (trừ khi cho thương nhân thuốc), khám chữa bệnh, giáo dục của cơ sở công lập, hàng bị cấm (Điều 1).",
      "Khuyến mại phiếu dự thi phải thông báo trước 03 ngày làm việc, trừ khi tổng giá trị giải thưởng, quà tặng dưới 100 triệu đồng hoặc chỉ bán qua sàn; hàng mẫu, tặng hàng, giảm giá không phải thông báo (Điều 4).",
      "Giải không có người trúng (may rủi) là giải còn lại khi hết hạn trao thưởng, trừ trao quá hạn do bất khả kháng hoặc trở ngại khách quan; chỉ với chương trình xác nhận đăng ký sau 26/06/2026 (Điều 3, Điều 13)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(218591)]] },
  { id: "tt-39-2025", area: "thue", g: "kmtm", loai: "Thông tư", so: "39/2025/TT-BCT", ten: "Quy định hạn mức tối đa về giá trị của hàng hóa, dịch vụ dùng để khuyến mại, mức giảm giá tối đa đối với hàng hóa, dịch vụ được khuyến mại", ban: "22/06/2025", hl: "01/07/2025", tt: "hl", sd: "chua",
    ghi: "Đã đọc đủ 3 trang (Công báo số 855+856). Điều 3: hạn mức 50% theo từng đơn vị hàng (khoản 1) và theo cả chương trình (khoản 2), có các hình thức được loại trừ (xem hai dòng Hạn mức khuyến mại ở chủ đề Hàng khuyến mại); khuyến mại tập trung được tới 100%. Điều 4: mức giảm giá tối đa 50%, khuyến mại tập trung 100%. AI chưa thấy văn bản sửa đổi hay thay thế. Lưu ý về căn cứ: thông tư căn cứ Nghị định 81/2018, Nghị định 128/2024 và Nghị định 146/2025 (phân quyền, phân cấp). Nghị định 239/2026 (26/06/2026) bãi bỏ Điều 6, 7 Nghị định 81 và Điều 14 Mục 2 Chương IV Nghị định 146, rồi giao lại cho Bộ Công Thương quy định hạn mức tại Điều 32 Nghị định 81, nhưng không nêu tên thông tư này. AI chưa thấy văn bản nào nói thông tư còn hay hết hiệu lực sau 26/06/2026: cần xác nhận với Bộ Công Thương hoặc Sở Công Thương.", gk: "warn",
    nd: [
      "Thông tư có hiệu lực từ 01/07/2025, quy định hạn mức tối đa giá trị hàng khuyến mại và mức giảm giá tối đa cho thương nhân thực hiện khuyến mại hoặc kinh doanh dịch vụ khuyến mại (Điều 1, Điều 2, Điều 5).",
      "Hàng dùng để khuyến mại tối đa 50% giá bán ngay trước khuyến mại của mỗi đơn vị hàng được khuyến mại và 50% tổng giá trị hàng được khuyến mại; có ngoại lệ như hàng mẫu, tặng hàng không kèm mua bán (Điều 3).",
      "Giá trị hàng dùng để khuyến mại tính theo giá mua hoặc giá thị trường lúc công bố nếu không tự sản xuất, nhập khẩu; nếu tự sản xuất, nhập khẩu thì tính theo giá thành hoặc giá nhập khẩu (Điều 3 khoản 3).",
      "Khuyến mại tập trung (hạn mức 100%): chương trình do cơ quan nhà nước trung ương, tỉnh quyết định; đợt lễ, tết (Tết Âm lịch 30 ngày trước ngày đầu năm; nghỉ lễ, tết khác), mỗi đợt không quá kỳ nghỉ (Điều 3).",
      "Giảm giá tối đa 50% giá ngay trước khuyến mại, 100% nếu khuyến mại tập trung; không áp dụng với hàng bình ổn giá, thực phẩm tươi sống, hàng của doanh nghiệp phá sản, giải thể, đổi địa điểm, ngành nghề (Điều 4)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(214098)], ["Công báo", TT39_CB]] },
  { id: "nd-128-2024", area: "thue", g: "kmtm", loai: "Nghị định", so: "128/2024/NĐ-CP", ten: "Sửa đổi, bổ sung một số điều của Nghị định 81/2018/NĐ-CP về hoạt động xúc tiến thương mại", ban: "10/10/2024", hl: "01/12/2024", tt: "hl", sd: "du",
    ghi: "Đã hợp nhất vào 55/VBHN-BCT.", gk: "info",
    nd: [
      "Sửa đổi Nghị định 81/2018/NĐ-CP về hạn mức khuyến mại (Điều 6, Điều 7), thông báo, đăng ký, báo cáo kết quả khuyến mại, mẫu biểu; hạn mức đã bị bãi bỏ sau đó, nhiều khoản khác được sửa tiếp (Điều 1, Điều 2).",
      "Phiếu dự thi, may rủi và hình thức khác theo khoản 9 Điều 92 Luật Thương mại: công bố kết quả trúng thưởng, trao giải trong 45 ngày kể từ ngày kết thúc khuyến mại, trừ bất khả kháng (Điều 1 khoản 7).",
      "May rủi, hình thức theo khoản 9 Điều 92: báo cáo kết quả trong 45 ngày kể từ hết hạn trao giải; nộp 50% giá trị giải không có người trúng trong 45 ngày sau quyết định thu nộp; lưu trữ chứng từ (Điều 1 khoản 7).",
      "Hàng mẫu, tặng hàng, giảm giá, phiếu mua hàng, phiếu dự thi, khách hàng thường xuyên và hình thức khoản 8 Điều 92 Luật Thương mại không phải báo cáo kết quả (Điều 1 khoản 7).",
      "Có hiệu lực từ ngày 01 tháng 12 năm 2024; hồ sơ thủ tục hành chính nộp trước ngày đó tiếp tục theo Nghị định 81/2018/NĐ-CP, hồ sơ nộp từ ngày đó theo Nghị định này (Điều 3)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(211405)], ["Công báo", U.cb("nghi-dinh-so-128-2024-nd-cp-42886")]] },
  { id: "nd-81-2018", area: "thue", g: "kmtm", loai: "Nghị định", so: "81/2018/NĐ-CP", ten: "Quy định chi tiết Luật Thương mại về hoạt động xúc tiến thương mại", ban: "22/05/2018", hl: "15/07/2018", tt: "hl", sd: "du",
    ghi: "Văn bản gốc, đã sửa nhiều lần. Điều 6 và Điều 7 (trần 50%) đã bị bãi bỏ từ 26/06/2026. Mức trần hiện nay AI suy ra là xem Thông tư 39/2025/TT-BCT (chưa có văn bản nào xác nhận rõ). Khoản 5 Điều 10 (giới hạn 120 ngày mỗi năm khi giảm giá một nhãn hiệu, theo bản 2018) cũng bị bãi bỏ cùng ngày. Đọc qua bản hợp nhất 55/VBHN-BCT.", gk: "warn",
    nd: [
      "Nghị định quy định chi tiết thi hành Luật thương mại về khuyến mại, hội chợ, triển lãm thương mại; áp dụng cho thương nhân thực hiện khuyến mại, kinh doanh dịch vụ khuyến mại, tổ chức hội chợ (Điều 1, Điều 2).",
      "Khuyến mại có phiếu dự thi: việc thi và mở thưởng phải công khai, thông báo Sở Công Thương trước ngày tổ chức; tổng giá trị giải thưởng dưới 100 triệu đồng thì không phải thông báo (Điều 12 khoản 2).",
      "Khuyến mại mang tính may rủi mà không có người trúng thưởng phải trích 50% giá trị giải thưởng đã công bố vào ngân sách nhà nước; khoản 5 về giải không có người trúng đã được sửa sau đó (Điều 13 khoản 4).",
      "Giảm giá: không giảm hàng Nhà nước định giá cụ thể, không giảm dưới giá tối thiểu Nhà nước quy định, cấm bán phá giá; giới hạn 120 ngày mỗi năm cho một nhãn hiệu (khoản 5) sau đó bị bãi bỏ (Điều 10).",
      "Có hiệu lực từ 15/07/2018, đã sửa nhiều lần; trần 50% ở Điều 6, Điều 7 đã bị bãi bỏ, hạn mức nay do Bộ Công Thương quy định cụ thể, nên đọc kèm bản hợp nhất (Điều 6, Điều 7, Điều 33)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(193772)], ["Công báo", U.cb("nghi-dinh-so-81-2018-nd-cp-26570")]] },

  { id: "bl-lao-dong-2019", area: "nhansu", g: "luong", loai: "Bộ luật", so: "45/2019/QH14", ten: "Bộ luật Lao động", ban: "20/11/2019", hl: "01/01/2021", tt: "hl", sd: "chua",
    ghi: "Đã được sửa bởi Luật 71/2025/QH15, Luật Dân số 113/2025/QH15 (hiệu lực 01/07/2026; sửa Điều 139: sinh con thứ hai được nghỉ thai sản 07 tháng) và Luật 124/2025/QH15. Nội dung chính tóm tắt theo Văn bản hợp nhất 18/VBHN-VPQH (12/02/2026); AI chưa kiểm sửa đổi sau ngày đó. Chưa đưa vào ý: hợp đồng lao động dưới 01 tháng không áp dụng thử việc (Điều 24 khoản 3).", gk: "info",
    nd: [
      "HĐLĐ xác định thời hạn tối đa 36 tháng; hết hạn vẫn làm mà quá 30 ngày không ký mới thì thành không xác định thời hạn; chỉ được ký thêm 01 lần xác định thời hạn, trừ trường hợp luật định (Điều 20).",
      "Thử việc một lần/việc, lương từ 85% lương việc đó; tối đa 180 ngày (quản lý doanh nghiệp), 60 (cần từ cao đẳng), 30 (trung cấp, công nhân kỹ thuật, nghiệp vụ), 6 ngày làm việc (khác) (Điều 24-26).",
      "Trả lương đủ, đúng hạn; cấm phạt tiền, cắt lương thay xử lý kỷ luật; chỉ khấu trừ để bồi thường làm hỏng tài sản, mỗi tháng tối đa 30% lương thực trả sau trích BHXH, BHYT, BHTN, thuế TNCN (Điều 94, 102, 127).",
      "Làm thêm phải được đồng ý, trần gồm 40 giờ/tháng, 200 giờ/năm (có việc 300), trừ khi khẩn cấp; trả từ 150% ngày thường, 200% nghỉ tuần, 300% lễ, tết chưa kể lương lễ nếu hưởng lương ngày (Điều 98, 107, 108).",
      "Đơn phương chấm dứt HĐLĐ: báo trước từ 45 ngày (không thời hạn), 30 (12-36 tháng), 03 ngày làm việc (dưới 12 tháng), có ngoại lệ; doanh nghiệp cần căn cứ luật, bị cấm ở vài trường hợp như thai sản (Điều 35-37)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(198540)], ["Bản hợp nhất 18/VBHN-VPQH", U.cb("van-ban-hop-nhat-so-18-vbhn-vpqh-468971")]] },
  { id: "nd-293-2025", area: "nhansu", g: "luong", loai: "Nghị định", so: "293/2025/NĐ-CP", ten: "Quy định mức lương tối thiểu đối với người lao động làm việc theo hợp đồng lao động", ban: "10/11/2025", hl: "01/01/2026", tt: "hl", sd: "du", cuoi: "31/12/2026",
    ghi: "Mức hiện nay (đồng/tháng): vùng I 5.310.000, vùng II 4.730.000, vùng III 4.140.000, vùng IV 3.700.000 (Điều 3). Hết hiệu lực khi Nghị định 399/2026/NĐ-CP có hiệu lực ngày 01/01/2027.", gk: "warn",
    nd: [
      "Lương tối thiểu tháng/giờ cho người làm việc theo HĐLĐ (đồng): vùng I 5.310.000/25.500; vùng II 4.730.000/22.700; vùng III 4.140.000/20.000; vùng IV 3.700.000/17.800 (Điều 3 khoản 1).",
      "Vùng được xác định theo nơi người sử dụng lao động, đơn vị, chi nhánh hoạt động; có quy định riêng, như khu công nghiệp nằm trên địa bàn khác mức thì theo mức cao nhất (Điều 3 khoản 3).",
      "Mức tối thiểu là sàn cho lương theo công việc, chức danh khi làm đủ giờ bình thường, hoàn thành định mức hoặc việc đã thỏa thuận; lương tuần, ngày, sản phẩm, khoán quy đổi cũng không được thấp hơn (Điều 4).",
      "Phải rà soát HĐLĐ, thỏa ước, quy chế để điều chỉnh; không bỏ, giảm chế độ luật định, gồm cả lương làm thêm, làm đêm; thỏa thuận lợi hơn cho người lao động được giữ, trừ khi thỏa thuận khác (Điều 5 khoản 4).",
      "Hiệu lực từ 01/01/2026; nơi bị hạ mức do điều chỉnh địa bàn thì người được tuyển từ 31/12/2025 trở về trước vẫn theo mức tại ngày đó, đến khi có quy định mới (Điều 5 khoản 1, khoản 5)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(215832)], ["Công báo", U.cb("nghi-dinh-so-293-2025-nd-cp-46568")]] },
  { id: "nd-399-2026", area: "nhansu", g: "luong", loai: "Nghị định", so: "399/2026/NĐ-CP", ten: "Quy định mức lương tối thiểu đối với người lao động làm việc theo hợp đồng lao động", ban: "02/11/2026", hl: "01/01/2027", tt: "sap", sd: "du",
    ghi: "Thay Nghị định 293/2025/NĐ-CP từ 01/01/2027. Phụ lục địa bàn đã đọc phần Hà Nội. Xem phân tích ở mục Cập nhật mới.", gk: "info",
    nd: [
      "Từ 01/01/2027, lương tối thiểu tháng/giờ cho người làm theo HĐLĐ (đồng): vùng I 5.700.000/27.400; vùng II 5.080.000/24.400; vùng III 4.450.000/21.400; vùng IV 4.040.000/19.400 (Điều 3, Điều 5).",
      "Vùng được xác định theo nơi người sử dụng lao động, đơn vị, chi nhánh hoạt động; có quy định riêng, như khu công nghiệp, khu thương mại tự do nằm trên địa bàn khác mức thì theo mức cao nhất (Điều 3 khoản 3).",
      "Mức tối thiểu là sàn cho lương theo công việc, chức danh khi làm đủ giờ bình thường, hoàn thành định mức hoặc việc đã thỏa thuận; lương tuần, ngày, sản phẩm, khoán quy đổi cũng không được thấp hơn (Điều 4).",
      "Phải rà soát HĐLĐ, thỏa ước, quy chế để điều chỉnh; không bỏ, giảm chế độ luật định, gồm cả lương làm thêm, làm đêm; thỏa thuận lợi hơn cho người lao động được giữ, trừ khi thỏa thuận khác (Điều 5 khoản 3).",
      "Thay Nghị định 293/2025/NĐ-CP; Phụ lục địa bàn mới có nơi đổi vùng, ví dụ phường Bà Rịa (Thành phố Hồ Chí Minh) từ vùng II lên vùng I (Điều 5 khoản 2, Phụ lục)."
    ],
    nguon: [["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"], ["Phụ lục địa bàn (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_7-signed.pdf"]] },

  { id: "luat-41-2024", area: "nhansu", g: "bhxh", loai: "Luật", so: "41/2024/QH15", ten: "Luật Bảo hiểm xã hội", ban: "29/06/2024", hl: "01/07/2025", tt: "hl", sd: "chua",
    ghi: "Đã được sửa bởi Luật 73/2025/QH15, Luật 84/2025/QH15, Luật Dân số 113/2025/QH15 (hiệu lực 01/07/2026; sửa Điều 53 về nghỉ thai sản khi vợ sinh con) và Luật 142/2025/QH15. Các Điều trích trong Nội dung chính không đổi so với Văn bản hợp nhất 19/VBHN-VPQH (12/02/2026); chế độ thai sản chưa tóm tắt. Mức 3% và 14% của đơn vị chưa gồm quỹ tai nạn lao động, bệnh nghề nghiệp (đóng riêng: đến hết 31/01/2027 theo Nghị định 58/2020 đã được Nghị định 158/2025 sửa; từ 01/02/2027 theo Nghị định 424/2026/NĐ-CP).", gk: "info",
    nd: [
      "Bắt buộc gồm cả người làm HĐLĐ không thời hạn hoặc từ đủ 01 tháng (kể cả tên khác), quản lý doanh nghiệp dù không lương, người nước ngoài HĐLĐ từ đủ 12 tháng; có loại trừ như người hưởng lương hưu (Điều 2).",
      "Ở doanh nghiệp, đóng trên lương công việc, chức danh, phụ cấp lương, khoản bổ sung thỏa thuận trả thường xuyên, ổn định; sàn là mức tham chiếu (lương cơ sở khi chưa bỏ), trần 20 lần (Điều 31, Điều 141).",
      "Người lao động đóng 8% lương căn cứ, đơn vị 3% (ốm đau, thai sản) và 14% (hưu trí, tử tuất), hạn cuối tháng sau; không hưởng lương từ 14 ngày làm việc/tháng thì không đóng, trừ ngoại lệ (Điều 33, Điều 34).",
      "Đăng ký trong 30 ngày từ khi thuộc diện; trốn đóng gồm cả khai lương đóng thấp hơn quy định, quá hạn 60 ngày chưa đăng ký đủ người hoặc chưa đóng đủ dù bị đôn đốc, trừ lý do chính đáng (Điều 28, Điều 39).",
      "Chậm đóng, trốn đóng BHXH bắt buộc, BHTN phải đóng đủ, nộp thêm 0,03%/ngày trên số tiền và số ngày đó; chậm đóng bị phạt hành chính, trốn đóng bị phạt hành chính hoặc truy cứu hình sự (Điều 40, Điều 41)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(211199)], ["Công báo", U.cb("luat-so-41-2024-qh15-42576")], ["Bản hợp nhất 19/VBHN-VPQH", U.cb("van-ban-hop-nhat-so-19-vbhn-vpqh-468972")]] },
  { id: "nd-158-2025", area: "nhansu", g: "bhxh", loai: "Nghị định", so: "158/2025/NĐ-CP", ten: "Quy định chi tiết và hướng dẫn thi hành một số điều của Luật Bảo hiểm xã hội về bảo hiểm xã hội bắt buộc", ban: "25/06/2025", hl: "01/07/2025", tt: "hl", sd: "chua",
    ghi: "Khoản 2 Điều 43 (sửa mức đóng quỹ tai nạn lao động ở Nghị định 58/2020/NĐ-CP) hết hiệu lực từ 01/02/2027 theo khoản 2 Điều 8 Nghị định 424/2026/NĐ-CP. Các ý trong Nội dung chính không thuộc khoản này.", gk: "info",
    nd: [
      "Từ 01/07/2025, không thuộc diện BHXH bắt buộc: người làm theo hợp đồng thử việc; người làm HĐLĐ không trọn thời gian có lương tháng thấp hơn căn cứ đóng thấp nhất (Điều 3 khoản 5, Điều 44).",
      "Căn cứ đóng gồm mức lương theo công việc hoặc chức danh, phụ cấp lương và khoản bổ sung xác định được mức tiền cụ thể, trả thường xuyên, ổn định, đều thỏa thuận trong HĐLĐ (Điều 7 khoản 1).",
      "Phụ cấp lương, khoản bổ sung nếu phụ thuộc hoặc biến động theo năng suất lao động, quá trình làm việc và chất lượng thực hiện công việc thì không tính vào căn cứ đóng (Điều 7 khoản 1).",
      "Tăng lương hồi tố làm tăng căn cứ đóng phải truy đóng; quá ngày cuối cùng của tháng tiếp theo sau tháng có quyết định mà chưa đóng thì thu theo quy định chậm đóng, trốn đóng (Điều 8 khoản 1, khoản 2).",
      "Người lao động bị tạm đình chỉ công việc từ 14 ngày làm việc trở lên trong tháng thì tạm dừng đóng BHXH; nếu sau đó được trả đủ lương thì đóng bù, hạn cuối tháng tiếp theo tháng hết tạm dừng (Điều 11 khoản 2)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(214189)], ["Công báo", U.cb("nghi-dinh-so-158-2025-nd-cp-45240")]] },
  { id: "nd-424-2026", area: "nhansu", g: "bhxh", loai: "Nghị định", so: "424/2026/NĐ-CP", ten: "Quy định mức đóng bảo hiểm xã hội bắt buộc vào Quỹ bảo hiểm tai nạn lao động, bệnh nghề nghiệp", ban: "27/11/2026", hl: "01/02/2027", tt: "sap", sd: "du",
    ghi: "Thay Nghị định 58/2020/NĐ-CP. Đến hết 31/01/2027 vẫn theo quy định cũ: mức bình thường 0,5%; mức 0,3% chỉ cho doanh nghiệp đủ điều kiện và được quyết định (Nghị định 58/2020, đã được Nghị định 158/2025 sửa). Phân tích ở mục Cập nhật mới.", gk: "info",
    nd: [
      "Từ 01/02/2027 đến hết 31/12/2027, đơn vị đóng vào quỹ tai nạn lao động, bệnh nghề nghiệp 0,3% quỹ lương làm căn cứ đóng BHXH; từ 01/01/2028 là 0,5% (Điều 3 khoản 1).",
      "Áp cho điểm a, b, c, d, đ, e, i, l khoản 1 và khoản 2 Điều 2 Luật BHXH 2024, như HĐLĐ từ đủ 01 tháng, quản lý có lương, người nước ngoài thuộc diện; trừ giúp việc gia đình (Điều 3 khoản 1).",
      "Quyết định cho đóng 0,3% theo Nghị định 58/2020 có trước 01/02/2027 còn hạn thì dùng đến hết hạn; hồ sơ đề nghị đã tiếp nhận mà chưa xong thì không xét tiếp (Điều 7 khoản 1, khoản 2).",
      "Có mức 0% trong 12 tháng cho doanh nghiệp mới thành lập từ hợp tác xã hoặc chuyển đổi từ hộ kinh doanh đủ điều kiện; điều kiện xem thẻ phân tích (Điều 3 khoản 1 điểm c, d).",
      "Hiệu lực từ 01/02/2027; Nghị định 58/2020/NĐ-CP và khoản 2 Điều 43 Nghị định 158/2025/NĐ-CP hết hiệu lực từ ngày đó (Điều 8)."
    ],
    nguon: [["vanban.chinhphu.vn", U.vb(220428)], ["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/424_2026_ndcp_27112026-signed.signed.pdf"]] },
  { id: "nd-123-2020", area: "thue", g: "het", loai: "Nghị định", so: "123/2020/NĐ-CP", ten: "Quy định về hóa đơn, chứng từ", ban: "19/10/2020", hl: "", tt: "het", sd: "du", het: "01/07/2026",
    ghi: "Hết hiệu lực từ 01/07/2026 theo điểm a khoản 2 Điều 43 Nghị định 254/2026/NĐ-CP, cùng với Điều 1 Nghị định 41/2022/NĐ-CP và Nghị định 70/2025/NĐ-CP. Thay bằng Nghị định 254/2026. Điều 44 Nghị định 254 chỉ nêu chuyển tiếp cho hóa đơn bán hàng dự trữ quốc gia, biên lai giấy (dùng đến hết 31/12/2026) và hóa đơn đặt in của cơ quan thuế (hết giá trị từ 01/07/2026). AI chưa tìm quy định chuyển tiếp chung cho hóa đơn đã lập trước 01/07/2026.", gk: "info",
    nguon: [["Căn cứ hết hiệu lực: Nghị định 254/2026 (Công báo)", U.cb("nghi-dinh-so-254-2026-nd-cp-469957")]] },
  { id: "nd-70-2025", area: "thue", g: "het", loai: "Nghị định", so: "70/2025/NĐ-CP", ten: "Sửa đổi, bổ sung một số điều của Nghị định 123/2020/NĐ-CP quy định về hóa đơn, chứng từ", ban: "20/03/2025", hl: "", tt: "het", sd: "du", het: "01/07/2026",
    ghi: "Hết hiệu lực từ 01/07/2026 theo điểm c khoản 2 Điều 43 Nghị định 254/2026/NĐ-CP.", gk: "info",
    nguon: [["Căn cứ hết hiệu lực: Nghị định 254/2026 (Công báo)", U.cb("nghi-dinh-so-254-2026-nd-cp-469957")]] }
];

export const MOC = [
  { iso: "2026-12-31", title: "Hết hạn giảm thuế GTGT xuống 8%",
    text: "Nghị định 174/2025/NĐ-CP có hiệu lực đến hết 31/12/2026 (Điều 2 khoản 1). Hàng đang áp 8% theo nghị định này sẽ về mức 10% nếu không có văn bản gia hạn. Nước giải khát theo TCVN có đường trên 5g/100ml được ghi trong Phụ lục II của chính nghị định này (nhóm không được giảm thuế). AI chưa chắc cách áp dụng trong năm 2026 vì Luật 66/2025 chỉ đánh thuế tiêu thụ đặc biệt nhóm này từ 01/01/2027: xem ghi chú ở dòng Nghị định 174. AI tìm lại ngày 11/11 và chưa thấy văn bản gia hạn.",
    src: ["Công báo", U.cb("nghi-dinh-so-174-2025-nd-cp-45374")] },
  { iso: "2027-01-01", title: "Lương tối thiểu vùng tăng",
    text: "Nghị định 399/2026/NĐ-CP: vùng I 5.700.000, vùng II 5.080.000, vùng III 4.450.000, vùng IV 4.040.000 đồng/tháng. Thay Nghị định 293/2025/NĐ-CP.",
    src: ["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"] },
  { iso: "2027-01-01", title: "Thuế tiêu thụ đặc biệt với nước giải khát có đường",
    text: "Luật 66/2025/QH15: nước giải khát theo Tiêu chuẩn quốc gia (TCVN) có hàm lượng đường trên 5g/100ml chịu 8% từ 01/01/2027 và 10% từ 01/01/2028. Luật 09/2026 có sửa Biểu thuế nhưng không đổi mục này (đã đọc). Cần kiểm hàm lượng đường từng sản phẩm của Cozy và xem sản phẩm có thuộc nhóm nước giải khát theo TCVN không.",
    src: ["Công báo", U.cb("luat-so-66-2025-qh15-45587")] },
  { area: "nhansu", nhan: "Bắt đầu áp dụng", iso: "2027-02-01", title: "Mức đóng quỹ tai nạn lao động, bệnh nghề nghiệp đổi",
    text: "Nghị định 424/2026/NĐ-CP: đơn vị đóng 0,3% quỹ lương làm căn cứ đóng BHXH từ 01/02/2027 đến hết 31/12/2027, từ 01/01/2028 là 0,5% (quyết định 0,3% theo Nghị định 58/2020 còn hạn thì dùng đến hết hạn). Tiền đóng tháng 01/2027 vẫn theo quy định cũ.",
    src: ["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/424_2026_ndcp_27112026-signed.signed.pdf"] }
];

/* Chủ đề: một chủ đề, nhiều lớp quy định. Mọi dòng đều đã đối chiếu với bản đăng Công báo.
   Chủ đề DẠNG ĐẦY ĐỦ (trang tổng hợp 5 phần, theo góp ý của chị Quỳnh) có thêm, ngoài rows (= phần 1 "Quy định hiện hành"):
     xl  (tuỳ chọn) { intro?, cot: [..], bang: [[..], ..], xn }   cách xếp loại: mỗi dòng một cách xếp, cột đầu là tên cách xếp; xn = chỗ AI suy ra cần người xác nhận
     ct  [{ id, text, cite? }]                                    phần 3, checklist chứng từ
     rr  [{ id, muc: cao|vua|thap, rui, phat, cite, chk, xn?, nguon }]   phần 4, rủi ro và mức phạt
     ls  [{ ngay: dd/mm/yyyy, vb, noi, chk, xn?, nguon }]         phần 5, lịch sử thay đổi, xếp từ cũ đến mới
   ct, rr, ls phải có đủ cả ba hoặc không có cái nào (bộ kiểm soát). Phần 2 "ECO áp dụng thế nào" KHÔNG có trường nào ở đây:
   nó dựa trên hồ sơ nội bộ của ECO, mà tệp này ai cũng tải được không cần đăng nhập, nên phải đi qua API có đăng nhập. */
export const THEMES = [
  { id: "cd-khuyen-mai", name: "Hàng khuyến mại", intro: "Bốn lớp quy định cùng chạm vào một chương trình khuyến mại: thuế GTGT, hóa đơn, thủ tục thương mại và hạn mức khuyến mại.", rows: [
    { layer: "Thuế GTGT", cite: "Nghị định 181/2025/NĐ-CP · Điều 6 khoản 2", chk: "goc",
      body: "Hàng hóa, dịch vụ dùng để khuyến mại đúng quy định pháp luật thương mại có giá tính thuế bằng 0. Hàng mẫu cho dùng thử và hàng tặng không thu tiền đều tính 0. Khuyến mại bằng giảm giá thì tính thuế trên giá đã giảm, trong thời gian khuyến mại đã đăng ký hoặc thông báo. Bán hàng kèm phiếu mua hàng, phiếu dự thi, chương trình may rủi hoặc chương trình khách hàng thường xuyên: giá tính thuế của hàng bán ra không gồm giá trị phiếu, hàng trúng thưởng, hàng dùng để trao thưởng hoặc thẻ khách hàng (điểm c đến e).",
      quote: "“… giá tính thuế được xác định bằng không (0), trừ trường hợp bán hàng, cung cấp dịch vụ với giá thấp hơn giá bán hàng, cung cấp dịch vụ trước đó, được áp dụng trong thời gian khuyến mại (khuyến mại bằng hình thức giảm giá) thì giá tính thuế là giá bán đã giảm áp dụng trong thời gian khuyến mại đã đăng ký hoặc thông báo …”",
      ghi: KHONG_SUA_181, nguon: [["Công báo", U.cb("nghi-dinh-so-181-2025-nd-cp-45379")]] },
    { layer: "Thuế GTGT", cite: "Nghị định 181/2025/NĐ-CP · Điều 6 khoản 2 (đoạn cuối)", chk: "goc",
      body: "Nếu chương trình không làm đúng quy định khuyến mại của pháp luật thương mại, giá tính thuế được tính như hàng biếu, tặng, cho, tức theo giá hàng cùng loại.",
      quote: "“Trường hợp bán hàng hóa, cung cấp dịch vụ quy định tại khoản này nhưng không thực hiện theo quy định về khuyến mại của pháp luật về thương mại thì giá tính thuế thực hiện như hàng hóa biếu, tặng, cho quy định tại khoản 1 Điều này.”",
      ghi: KHONG_SUA_181, nguon: [["Công báo", U.cb("nghi-dinh-so-181-2025-nd-cp-45379")]] },
    { layer: "Thuế GTGT", cite: "Nghị định 181/2025/NĐ-CP · Điều 23 khoản 7", chk: "goc",
      body: "Thuế GTGT đầu vào của hàng hóa dùng để cho, biếu, tặng, khuyến mại, quảng cáo được khấu trừ.",
      quote: "“Thuế giá trị gia tăng đầu vào của hàng hóa (kể cả hàng hóa mua ngoài hoặc hàng hóa do cơ sở kinh doanh tự sản xuất) mà cơ sở kinh doanh sử dụng để cho, biếu, tặng, khuyến mại, quảng cáo thì được khấu trừ.”",
      ghi: KHONG_SUA_181, nguon: [["Công báo", U.cb("nghi-dinh-so-181-2025-nd-cp-45379")]] },
    { layer: "Hóa đơn", cite: "Nghị định 254/2026/NĐ-CP · Điều 4 khoản 1", chk: "goc",
      body: "Vẫn phải lập hóa đơn điện tử giao cho người mua, kể cả với hàng khuyến mại, quảng cáo, hàng mẫu.",
      nguon: [["Công báo", U.cb("nghi-dinh-so-254-2026-nd-cp-469957")]] },
    { layer: "Hóa đơn", cite: "Nghị định 254/2026/NĐ-CP · Phụ lục (Công báo số 402, trang 113)", chk: "goc",
      body: "Hàng khuyến mại đúng pháp luật thương mại được lập hóa đơn tổng hợp theo tháng hoặc quý, cùng kỳ khai thuế GTGT. Người bán phải lưu danh sách chi tiết hàng khuyến mại. Khách yêu cầu thì lập hóa đơn từng giao dịch. Hóa đơn ghi rõ “kèm theo bảng kê số …”.",
      quote: "“Đối với hàng hóa, dịch vụ khuyến mại theo quy định của pháp luật về thương mại; hàng hóa, dịch vụ cho, biếu, tặng phù hợp với quy định của pháp luật, doanh nghiệp được lập hóa đơn tổng hợp cho các giao dịch phát sinh trong tháng, quý phù hợp với kỳ khai thuế giá trị gia tăng của tổ chức, cá nhân bán hàng hóa.”",
      nguon: [["Công báo", U.cb("nghi-dinh-so-254-2026-nd-cp-469957")]] },
    { layer: "Thủ tục thương mại", cite: "55/VBHN-BCT (Nghị định 81/2018) · Điều 17 khoản 2", chk: "goc",
      body: "Không phải thông báo Sở Công Thương với: các hình thức ở khoản 8 Điều 92 Luật Thương mại, hàng mẫu (Điều 8), tặng hàng không thu tiền (Điều 9), giảm giá (Điều 10), kèm phiếu mua hàng (Điều 11), chương trình khách hàng thường xuyên (Điều 14). Hình thức kèm phiếu dự thi (Điều 12) cũng không phải thông báo khi tổng giá trị giải thưởng, quà tặng dưới 100 triệu đồng, hoặc khi chỉ chạy cho hàng bán qua sàn thương mại điện tử, ứng dụng sàn thương mại điện tử, website khuyến mại trực tuyến hoặc ứng dụng khuyến mại trực tuyến (điểm a, b, c khoản 2).",
      nguon: [["Công báo", U.cb("van-ban-hop-nhat-so-55-vbhn-bct-469977")]] },
    { layer: "Thủ tục thương mại", cite: "55/VBHN-BCT · Điều 17 khoản 1, Điều 19", chk: "goc",
      body: "Kèm phiếu dự thi (Điều 12): phải thông báo đến tất cả Sở Công Thương nơi tổ chức khuyến mại, hồ sơ gửi tối thiểu 03 ngày làm việc trước khi thực hiện, trừ hai trường hợp ở dòng ngay trên (khoản 1 Điều 17). Chương trình may rủi (Điều 13) và các hình thức khác theo khoản 9 Điều 92 Luật Thương mại: phải đăng ký và được cơ quan có thẩm quyền xác nhận trước khi thực hiện. Chương trình may rủi chạy trong một tỉnh thì đăng ký ở Sở Công Thương. May rủi chạy từ hai tỉnh trở lên, và mọi hình thức khác (kể cả chạy trong một tỉnh), thì đăng ký ở Bộ Công Thương (khoản 1, 2 Điều 19). Hồ sơ gồm Mẫu số 02 và Thể lệ Mẫu số 03 (khoản 4 Điều 19). Cơ quan trả lời trong 05 ngày làm việc kể từ ngày nhận hồ sơ (khoản 6 Điều 19). Mẫu số 03 đã được Nghị định 239 thay bằng mẫu mới, dùng mẫu trong bản hợp nhất.",
      nguon: [["Công báo", U.cb("van-ban-hop-nhat-so-55-vbhn-bct-469977")]] },
    { layer: "Thay đổi mới", tone: "warn", cite: "Nghị định 239/2026/NĐ-CP · khoản 1 và khoản 2 Điều 11, khoản 1 Điều 10 (hiệu lực 26/06/2026)", chk: "goc",
      body: "Điều 6 (trần 50% giá trị hàng dùng để khuyến mại) và Điều 7 (trần giảm giá 50%, khuyến mại tập trung 100%) của Nghị định 81/2018 bị bãi bỏ (khoản 1 Điều 11). Khoản 5 Điều 10 cũng bị bãi bỏ (khoản 2 Điều 11): theo bản 2018, đó là giới hạn tổng thời gian khuyến mại bằng hình thức giảm giá đối với một loại nhãn hiệu không quá 120 ngày trong một năm, không tính khuyến mại tập trung và các chương trình, hoạt động xúc tiến thương mại do Thủ tướng Chính phủ quyết định. Điểm c khoản 4 Điều 19 cũng bị bãi bỏ. Các Mẫu số 03, 08, 11, 12, 13, 14 được thay bằng mẫu mới (khoản 3 Điều 11). Điều 32 khoản 1 điểm b của Nghị định 81 nay giao Bộ Công Thương quy định cụ thể hạn mức tối đa về giá trị hàng hóa dùng để khuyến mại và mức giảm giá tối đa (khoản 1 Điều 10).",
      quote: "“1. Bãi bỏ Điều 6, Điều 7 Nghị định số 81/2018/NĐ-CP đã được sửa đổi, bổ sung theo điểm a và điểm b khoản 1, khoản 2 Điều 1 Nghị định số 128/2024/NĐ-CP. 2. Bãi bỏ khoản 5 Điều 10 và điểm c khoản 4 Điều 19 Nghị định số 81/2018/NĐ-CP.”",
      ghi: "Điều 6, 7 bị bãi bỏ là bản đã được Nghị định 128/2024 sửa (theo khoản 1 Điều 11 Nghị định 239). AI mới đối chiếu với bản 2018 nên nội dung chi tiết bản 2024 có thể khác. Với khoản 5 Điều 10, AI chưa đối chiếu bản sau lần sửa 2024. Mức cụ thể hiện hành xem hai dòng Hạn mức khuyến mại ngay dưới.", nguon: [["Bản hợp nhất", U.cb("van-ban-hop-nhat-so-55-vbhn-bct-469977")], ["Bản cũ 2018", U.cb("nghi-dinh-so-81-2018-nd-cp-26570")], ["vanban.chinhphu.vn", U.vb(218591)]] },
    { layer: "Hạn mức khuyến mại", cite: "Thông tư 39/2025/TT-BCT · Điều 3 khoản 1 đến 3 (hiệu lực 01/07/2025)", chk: "goc",
      body: "Hạn mức theo MỘT đơn vị hàng (khoản 1): giá trị vật chất dùng để khuyến mại cho một đơn vị hàng được khuyến mại không quá 50% giá bán ngay trước thời gian khuyến mại. Khoản này loại trừ các hình thức ở khoản 8 và khoản 9 Điều 92 Luật Thương mại, hàng mẫu (Điều 8), tặng hàng không kèm việc mua bán (khoản 2 Điều 9), kèm phiếu dự thi (Điều 12), may rủi (Điều 13), khách hàng thường xuyên (Điều 14) của Nghị định 81. Hạn mức theo MỘT chương trình (khoản 2): tổng giá trị hàng dùng để khuyến mại không quá 50% tổng giá trị hàng được khuyến mại. Khoản này chỉ loại trừ các hình thức ở khoản 8 và khoản 9 Điều 92 Luật Thương mại, hàng mẫu (Điều 8) và tặng hàng không kèm việc mua bán (khoản 2 Điều 9). Kèm phiếu dự thi, may rủi, khách hàng thường xuyên vẫn nằm trong trần tổng này. Cách tính giá trị (khoản 3): hàng do chính thương nhân sản xuất hoặc nhập khẩu tính theo giá thành hoặc giá nhập khẩu; hàng mua ngoài tính theo giá thanh toán hoặc giá thị trường tại thời điểm công bố.",
      quote: "“Giá trị vật chất dùng để khuyến mại cho một đơn vị hàng hóa, dịch vụ được khuyến mại không được vượt quá 50% giá bán ngay trước thời gian khuyến mại của đơn vị hàng hóa, dịch vụ được khuyến mại đó …”",
      xn: "AI suy ra: kiểu “mua X tặng Y” (khoản 1 Điều 9 Nghị định 81, tặng hàng kèm việc mua bán) không nằm trong nhóm được loại khỏi hạn mức nên vẫn bị khống chế 50%. Cần người có chuyên môn xác nhận.", nguon: [["Công báo", TT39_CB], ["vanban.chinhphu.vn", U.vb(214098)]] },
    { layer: "Hạn mức khuyến mại", cite: "Thông tư 39/2025/TT-BCT · Điều 3 khoản 4, 5 và Điều 4", chk: "goc",
      body: "Khuyến mại tập trung được tới 100% hạn mức giá trị (Điều 3 khoản 4) và tới 100% mức giảm giá (Điều 4 khoản 2). Khuyến mại tập trung gồm: chương trình do cơ quan nhà nước cấp trung ương hoặc cấp tỉnh quyết định để thực hiện chính sách phát triển kinh tế; các đợt lễ, tết theo luật lao động, gồm Tết Âm lịch trong 30 ngày ngay trước ngày đầu năm Âm lịch và các ngày nghỉ lễ, tết khác trong thời gian nghỉ tương ứng (khoản 5). Mức 100% cũng áp dụng cho khuyến mại trong chương trình do cơ quan có thẩm quyền cấp trung ương quyết định. Mức giảm giá tối đa là 50% giá ngay trước thời gian khuyến mại (Điều 4 khoản 1). Không áp dụng hạn mức giảm giá với hàng thực hiện chính sách bình ổn giá của Nhà nước, thực phẩm tươi sống, hàng của doanh nghiệp phá sản, giải thể, thay đổi địa điểm hoặc ngành nghề sản xuất, kinh doanh (Điều 4 khoản 3).",
      quote: "“Mức giảm giá tối đa đối với hàng hóa, dịch vụ được khuyến mại không được vượt quá 50% giá hàng hóa, dịch vụ đó ngay trước thời gian khuyến mại.”", nguon: [["Công báo", TT39_CB], ["vanban.chinhphu.vn", U.vb(214098)]] }
  ],
    ct: [{"id":"chon-hinh-thuc","text":"Xác định chương trình thuộc hình thức khuyến mại nào (tặng hàng, giảm giá, kèm phiếu mua hàng, kèm phiếu dự thi, may rủi, khách hàng thường xuyên…): mỗi hình thức có thủ tục với cơ quan quản lý và hạn mức riêng.","cite":"Luật Thương mại 36/2005/QH11 · Điều 92; 55/VBHN-BCT (Nghị định 81/2018) · Điều 17, Điều 19"},{"id":"thong-bao-cong-khai","text":"Thông báo công khai chương trình đủ các nội dung ở Điều 97 khoản 1: tên chương trình; giá bán hàng và chi phí giao hàng; tên, địa chỉ, số điện thoại thương nhân; thời gian, địa bàn; điều kiện kèm theo. Thêm giá bán hàng được tặng (khoản 2 điểm a).","cite":"Luật Thương mại 36/2005/QH11 · Điều 97 khoản 1 và khoản 2 điểm a"},{"id":"thu-tuc-co-quan","text":"Thủ tục với cơ quan quản lý: tặng hàng, hàng mẫu, giảm giá, kèm phiếu mua hàng, khách hàng thường xuyên không phải thông báo Sở Công Thương. Kèm phiếu dự thi phải thông báo (hồ sơ gửi tối thiểu 03 ngày làm việc trước khi thực hiện), trừ giải thưởng, quà tặng dưới 100 triệu đồng hoặc chỉ chạy cho hàng bán qua sàn thương mại điện tử. May rủi và hình thức khác phải đăng ký, được xác nhận trước khi thực hiện.","cite":"55/VBHN-BCT (Nghị định 81/2018) · Điều 17 khoản 1, 2; Điều 19"},{"id":"kiem-han-muc","text":"Kiểm hạn mức trước khi chạy: giá trị hàng dùng để khuyến mại không quá 50% giá bán một đơn vị hàng và không quá 50% tổng giá trị hàng được khuyến mại trong một chương trình (có ngoại lệ theo hình thức); mức giảm giá tối đa 50%; khuyến mại tập trung (Tết, các đợt lễ, chương trình do cơ quan nhà nước quyết định) tới 100%.","cite":"Thông tư 39/2025/TT-BCT · Điều 3, Điều 4"},{"id":"hoa-don-hang-khuyen-mai","text":"Lập hóa đơn điện tử cho hàng khuyến mại (kể cả hàng mẫu), lập khi chuyển giao quyền sở hữu hoặc sử dụng hàng. Hàng khuyến mại đúng pháp luật thương mại được lập hóa đơn tổng hợp theo tháng hoặc quý, cùng kỳ khai thuế GTGT; khách yêu cầu thì lập hóa đơn từng giao dịch.","cite":"Nghị định 254/2026/NĐ-CP · Điều 4 khoản 1, Điều 9 khoản 1 và Phụ lục (Công báo số 402, trang 113)"},{"id":"luu-danh-sach","text":"Lưu danh sách chi tiết hàng khuyến mại; hóa đơn tổng hợp ghi rõ “kèm theo bảng kê số …”.","cite":"Nghị định 254/2026/NĐ-CP · Phụ lục (Công báo số 402, trang 113)"},{"id":"hoa-don-dau-vao","text":"Hóa đơn GTGT đầu vào của hàng đem khuyến mại (mua ngoài hoặc tự sản xuất) để khấu trừ thuế GTGT đầu vào.","cite":"Luật Thuế GTGT 48/2024/QH15 · Điều 14 khoản 2 điểm a; Nghị định 181/2025/NĐ-CP · Điều 23 khoản 7"},{"id":"chung-tu-thanh-toan","text":"Chứng từ thanh toán không dùng tiền mặt cho hàng hóa, dịch vụ mua vào từ 05 triệu đồng trở lên (hàng mua để khuyến mại hoặc dịch vụ liên quan): để khấu trừ GTGT đầu vào (từ 01/07/2025) và để tính chi phí được trừ TNDN (từ 15/12/2025, theo quy định về thuế GTGT).","cite":"Nghị định 181/2025/NĐ-CP · Điều 26; Nghị định 320/2025/NĐ-CP · Điều 9 khoản 1 điểm c"},{"id":"the-khach-hang-thuong-xuyen","text":"Chương trình khách hàng thường xuyên (tặng thưởng căn cứ số lượng hoặc trị giá mua): xác nhận kịp thời, chính xác sự tham gia của khách hàng; thẻ hoặc phiếu ghi thông tin khách, điều kiện ghi nhận, số lượng hoặc trị giá hàng mua. Thiếu thì phạt 5 đến 10 triệu đồng (AI chưa chắc áp cho tổ chức hay cá nhân).","cite":"55/VBHN-BCT (Nghị định 81/2018) · Điều 14 khoản 1, 2; Nghị định 98/2020/NĐ-CP (03/VBHN-BCT) · Điều 33 khoản 1 điểm g, h"},{"id":"thue-suat-hang-khuyen-mai","text":"AI đề xuất: kiểm thuế suất ghi trên hóa đơn từng mặt hàng dùng để khuyến mại. Hàng thuộc diện giảm ghi “8%” (đến hết 31/12/2026); hàng chịu thuế tiêu thụ đặc biệt không được giảm. Hàng giao từ 01/01/2027: AI chưa thấy văn bản gia hạn, nên theo thuế suất 10% trừ khi có văn bản mới.","cite":"Nghị định 174/2025/NĐ-CP · Điều 1 khoản 1, khoản 3 điểm a, Điều 2 khoản 1; Luật Thuế GTGT 48/2024/QH15 · Điều 9 khoản 3"}],
    rr: [{"id":"khong-lap-hoa-don","muc":"cao","rui":"Giao hàng khuyến mại mà không lập hóa đơn.","phat":"Hàng khuyến mại, cho, biếu, tặng, trao đổi: 01 số hóa đơn cảnh cáo; 02 đến dưới 10 số: 1.000.000 đến 2.000.000 đồng; 10 đến dưới 50 số: 2.000.000 đến 10.000.000 đồng; 50 đến dưới 100 số: 10.000.000 đến 30.000.000 đồng; từ 100 số: 30.000.000 đến 50.000.000 đồng. Đây là mức của tổ chức (Điều 7 khoản 4 điểm a); cá nhân và hộ kinh doanh bằng một nửa (Điều 5 khoản 5). Thời hiệu 02 năm, tính từ ngày phát hiện vì là hành vi đang thực hiện (Điều 8 khoản 1).","cite":"Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 24 khoản 3; Điều 5 khoản 5; Điều 7 khoản 4 điểm a; Điều 8 khoản 1","chk":"xn","xn":"Khung phạt này là của nhóm “khuyến mại, cho, biếu, tặng, trao đổi”. Nếu bị coi là bán hàng hóa thì khung phạt cùng khoản cao hơn (xem Nghị định 125/2020, Điều 24). Cần người có chuyên môn xác nhận.","nguon":[["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]},{"id":"lap-hoa-don-tre","muc":"vua","rui":"Lập hóa đơn cho hàng khuyến mại không đúng thời điểm.","phat":"Hàng khuyến mại, cho, biếu, tặng, trao đổi: 01 số hóa đơn cảnh cáo; 02 đến dưới 10 số: 500.000 đến 1.500.000 đồng; 10 đến dưới 50 số: 2.000.000 đến 5.000.000 đồng; 50 đến dưới 100 số: 5.000.000 đến 15.000.000 đồng; từ 100 số: 15.000.000 đến 30.000.000 đồng. Đây là mức của tổ chức (Điều 7 khoản 4 điểm a); cá nhân và hộ kinh doanh bằng một nửa (Điều 5 khoản 5). Thời hiệu 02 năm, tính từ ngày chấm dứt hành vi vì là hành vi đã kết thúc (Điều 8 khoản 1).","cite":"Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 24 khoản 2; Điều 5 khoản 5; Điều 7 khoản 4 điểm a; Điều 8 khoản 1; Nghị định 254/2026/NĐ-CP · Điều 9 khoản 1","chk":"xn","xn":"Khung phạt này là của nhóm “khuyến mại, cho, biếu, tặng, trao đổi”. Nếu bị coi là bán hàng hóa thì khung phạt cùng khoản cao hơn (xem Nghị định 125/2020, Điều 24). Thời điểm lập đúng xem Nghị định 254/2026, Điều 9. Cần người có chuyên môn xác nhận.","nguon":[["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]},{"id":"khai-thieu-gtgt-dau-ra","muc":"cao","rui":"Chương trình không đúng quy định khuyến mại của pháp luật thương mại nên giá tính thuế không được tính bằng 0 mà phải tính như hàng biếu, tặng (giá hàng cùng loại); nếu vẫn khai bằng 0 thì khai thiếu thuế GTGT đầu ra.","phat":"Phạt 20% số tiền thuế khai thiếu khi khai sai căn cứ tính thuế mà nghiệp vụ đã được phản ánh đầy đủ trên sổ kế toán, hóa đơn, chứng từ hợp pháp; kèm buộc nộp đủ thuế thiếu và tiền chậm nộp. Mức này không nhân đôi cho tổ chức (Điều 5 khoản 5). Thời hiệu khai sai dẫn đến thiếu thuế là 05 năm (Điều 8 khoản 2 điểm b).","cite":"Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 16 khoản 1 điểm a, khoản 2; Điều 5 khoản 5; Điều 8 khoản 2 điểm b","chk":"xn","nguon":[["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]],"xn":"AI áp Điều 16 khoản 1 điểm a vào tình huống chương trình khuyến mại không đúng quy định nên bị tính thuế như hàng biếu, tặng. Điểm a chỉ áp khi nghiệp vụ đã được phản ánh đầy đủ trên sổ kế toán, hóa đơn, chứng từ hợp pháp; nếu không, có thể xét Điều 17 (trốn thuế). Cần người có chuyên môn xác nhận."},{"id":"sai-quy-dinh-khuyen-mai","muc":"vua","rui":"Làm khuyến mại sai quy định thương mại: không thông báo hoặc đăng ký khi thuộc diện phải làm, không báo cáo kết quả khi phải báo cáo, hoặc vượt hạn mức giá trị hàng khuyến mại.","phat":"Phạt 10.000.000 đến 20.000.000 đồng với hành vi không thông báo hoặc không đăng ký theo quy định (điểm c), không báo cáo kết quả (điểm d), hoặc vượt hạn mức tối đa về giá trị hàng dùng để khuyến mại (điểm e), khoản 2 Điều 33. Tặng hàng thuộc nhóm không phải thông báo và không phải báo cáo kết quả (Điều 17 khoản 2 điểm a, Điều 21 khoản 2 điểm b Nghị định 81). AI hiểu mức ở Điều 33 không nhân đôi cho tổ chức; văn bản không nói thẳng.","cite":"Nghị định 98/2020/NĐ-CP (03/VBHN-BCT) · Điều 33 khoản 2 điểm c, d, e; Điều 4 khoản 4 điểm b; 55/VBHN-BCT · Điều 17 khoản 2, Điều 21 khoản 2 điểm b","chk":"xn","xn":"Văn bản không nói thẳng mức ở Điều 33 áp cho cá nhân hay tổ chức; Điều 4 khoản 4 điểm b chỉ loại Điều 33 khỏi câu “mức phạt tiền quy định tại Chương II là mức áp dụng đối với cá nhân”. AI chưa thể chắc mức áp cho doanh nghiệp. Cần người có chuyên môn xác nhận.","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-03-vbhn-bct-44925.htm"],["Bản hợp nhất 55/VBHN-BCT","https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-55-vbhn-bct-469977.htm"]]},{"id":"khuyen-mai-ruou-bia","muc":"vua","rui":"Dùng rượu, bia hoặc thuốc lá làm hàng khuyến mại khi luật cấm.","phat":"Phạt 20.000.000 đến 30.000.000 đồng với hành vi khuyến mại cho rượu, thuốc lá (điểm a) hoặc dùng rượu, thuốc lá làm hàng khuyến mại (điểm b), khoản 3 Điều 33; có thể bị tịch thu tang vật (khoản 5). Luật Thương mại cấm khuyến mại rượu, bia cho người dưới 18 tuổi và cấm dùng thuốc lá, rượu, bia từ 15 độ trở lên để khuyến mại (Điều 100 khoản 3, 4). Nghị định 81 loại “rượu” khỏi hàng khuyến mại (Điều 5 khoản 1).","cite":"Nghị định 98/2020/NĐ-CP (03/VBHN-BCT) · Điều 33 khoản 3 điểm a, b, khoản 5; Luật Thương mại 36/2005/QH11 · Điều 100 khoản 3, 4; 55/VBHN-BCT · Điều 5 khoản 1","chk":"xn","xn":"AI chưa chắc bia dưới 15 độ cồn có nằm trong chữ “rượu” của Điều 33 Nghị định 98 và Điều 5 Nghị định 81 hay không: các điều này chỉ ghi “rượu”, còn Điều 100 Luật Thương mại ghi “rượu, bia”. Văn bản không nói thẳng mức Điều 33 áp cho tổ chức hay cá nhân. Chỉ cần xét nếu hàng thưởng là rượu, bia, thuốc lá. Cần người có chuyên môn xác nhận.","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-03-vbhn-bct-44925.htm"],["Công báo","https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"],["Bản hợp nhất 55/VBHN-BCT","https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-55-vbhn-bct-469977.htm"]]},{"id":"thoi-hieu-xu-phat-khuyen-mai","muc":"thap","rui":"Chương trình khuyến mại, thưởng đã làm từ trước vẫn có thể bị xử phạt nếu còn thời hiệu.","phat":"AI không thấy điều riêng về thời hiệu trong bản hợp nhất 03/VBHN-BCT. Luật Xử lý vi phạm hành chính (bản hợp nhất 171/2026) Điều 6 khoản 1 điểm a: thời hiệu xử phạt chung là 01 năm; riêng một số lĩnh vực, trong đó có hóa đơn và “sản xuất, xuất khẩu, nhập khẩu, kinh doanh hàng hóa”, là 02 năm. Thời hiệu về hóa đơn theo Nghị định 125 là 02 năm (Điều 8 khoản 1).","cite":"Luật Xử lý vi phạm hành chính (171/2026/VBHN-LQ-VPQH) · Điều 6 khoản 1 điểm a; Nghị định 125/2020/NĐ-CP · Điều 8 khoản 1","chk":"xn","xn":"AI chưa kết luận được vi phạm về khuyến mại thuộc nhóm 01 năm hay 02 năm: Luật không nêu riêng “khuyến mại”, chỉ nêu “kinh doanh hàng hóa”. Cần pháp chế xác nhận.","nguon":[["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/10/171-vbhn-vpqh.signed.pdf"],["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]}],
    ls: [{"ngay":"01/01/2006","vb":"Luật Thương mại 36/2005/QH11","chk":"goc","noi":"Có hiệu lực. Luật gốc về khuyến mại và dịch vụ trưng bày. Luật 75/2025/QH15 (hiệu lực 01/01/2026) bãi bỏ các điều về quảng cáo thương mại (Điều 102 đến 116).","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"]]},{"ngay":"15/07/2018","vb":"Nghị định 81/2018/NĐ-CP","chk":"goc","noi":"Có hiệu lực. Quy định chi tiết Luật Thương mại về hoạt động xúc tiến thương mại; sau đó được sửa bởi Nghị định 17/2020 (hiệu lực 22/03/2020), Nghị định 128/2024 (hiệu lực 01/12/2024) và Nghị định 239/2026 (hiệu lực 26/06/2026).","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-55-vbhn-bct-469977.htm"]]},{"ngay":"15/10/2020","vb":"Nghị định 98/2020/NĐ-CP","chk":"goc","noi":"Có hiệu lực. Xử phạt vi phạm hành chính trong hoạt động thương mại: Điều 33 phạt vi phạm về khuyến mại, Điều 34 phạt vi phạm về trưng bày. Sau đó được sửa bởi Nghị định 17/2022 và Nghị định 24/2025.","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-03-vbhn-bct-44925.htm"]]},{"ngay":"05/12/2020","vb":"Nghị định 125/2020/NĐ-CP","chk":"goc","noi":"Có hiệu lực. Xử phạt vi phạm hành chính về thuế, hóa đơn, trong đó Điều 24 phạt không lập, lập không đúng thời điểm hóa đơn cho hàng khuyến mại, tặng, biếu. Sau đó được sửa bởi Nghị định 102/2021, 310/2025 và 291/2026.","nguon":[["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]},{"ngay":"01/12/2024","vb":"Nghị định 128/2024/NĐ-CP","noi":"Có hiệu lực. Sửa Nghị định 81: Điều 6 đặt hạn mức khuyến mại 50% (khoản 1, 2) với ngoại lệ theo hình thức, khuyến mại tập trung 100%; sửa cả Điều 17 về thông báo. Điều 6, 7 sau đó bị Nghị định 239/2026 bãi bỏ.","chk":"goc","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-128-2024-nd-cp-42886.htm"]]},{"ngay":"01/07/2025","vb":"Luật Thuế GTGT 48/2024/QH15","chk":"goc","noi":"Có hiệu lực, thay Luật Thuế GTGT 13/2008/QH12. Điều 7 khoản 1 điểm c: giá tính thuế của hàng khuyến mại theo pháp luật thương mại bằng 0. Cùng ngày Nghị quyết 204/2025/QH15 giảm 2% thuế suất (còn 8%) cho các nhóm thuộc khoản 3 Điều 9, đến hết 31/12/2026.","nguon":[["Luật 48/2024/QH15 (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/01/luat48.pdf"],["Bản hợp nhất 12/VBHN-VPQH (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/02/12-vbhn-vpqh.pdf"]]},{"ngay":"01/07/2025","vb":"Nghị định 181/2025/NĐ-CP","chk":"goc","noi":"Có hiệu lực, thay Nghị định 209/2013 và 49/2022. Điều 6: giá tính thuế hàng biếu, tặng, khuyến mại; Điều 14 khoản 2: chiết khấu thương mại; Điều 26: chứng từ thanh toán không dùng tiền mặt từ 05 triệu đồng (trước đó 20 triệu theo Thông tư 219/2013). Được sửa bởi Nghị định 359/2025 (AI đọc ảnh quét) và 144/2026 (sửa Điều 4, điểm b khoản 1 Điều 9, khoản 2 Điều 23, điểm g khoản 2 Điều 26 và thay Phụ lục I, II).","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"]]},{"ngay":"01/07/2025","vb":"Thông tư 39/2025/TT-BCT","chk":"goc","noi":"Có hiệu lực. Đặt hạn mức giá trị hàng dùng để khuyến mại: không quá 50% giá bán một đơn vị hàng và không quá 50% tổng giá trị hàng được khuyến mại trong một chương trình, có ngoại lệ theo hình thức. Chương trình đang áp dụng hạn mức theo Điều 6, 7 Nghị định 81 trước ngày này tiếp tục áp dụng đến hết thời hạn (Điều 5 khoản 2).","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/thong-tu-so-39-2025-tt-bct-45278/57143.htm"],["vanban.chinhphu.vn","https://vanban.chinhphu.vn/?pageid=27160&docid=214098"]]},{"ngay":"01/01/2026","vb":"Luật 75/2025/QH15 (sửa Luật Thương mại)","noi":"Có hiệu lực. Sửa khoản 2 Điều 4 Luật Thương mại: quảng cáo thương mại theo pháp luật về quảng cáo; bãi bỏ Mục 2 Chương IV (Điều 102 đến 116). Luật chỉ sửa hai điểm này, không sửa phần khuyến mại và trưng bày.","chk":"goc","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/luat-so-75-2025-qh15-45566.htm"]]},{"ngay":"16/01/2026","vb":"Nghị định 310/2025/NĐ-CP","chk":"goc","noi":"Có hiệu lực. Sửa Nghị định 125/2020, viết lại khoản 2, khoản 3 Điều 24: phạt hóa đơn cho hàng khuyến mại, tặng, biếu tính theo số hóa đơn. Hành vi đã kết thúc trước ngày này vẫn theo mức cũ (Điều 3 khoản 1); hành vi đang thực hiện từ trước và bị phát hiện sau ngày này xét theo nghị định mới (khoản 2).","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-310-2025-nd-cp-46755/60183.htm"]]},{"ngay":"26/06/2026","vb":"Nghị định 239/2026/NĐ-CP","chk":"goc","noi":"Có hiệu lực từ ngày ký. Bãi bỏ Điều 6, Điều 7 và khoản 5 Điều 10 Nghị định 81 (Điều 11); sửa Điều 5 về hàng không được khuyến mại (Điều 1) và Điều 17 về thông báo (Điều 4); giao Bộ Công Thương quy định hạn mức (Điều 10); bãi bỏ Điều 14 Mục 2 Chương IV Nghị định 146/2025 (Điều 12 khoản 2).","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-239-2026-nd-cp-469871.htm"]]},{"ngay":"01/07/2026","vb":"Nghị định 254/2026/NĐ-CP, Thông tư 91/2026/TT-BTC","chk":"goc","noi":"Có hiệu lực. Hóa đơn điện tử, chứng từ điện tử theo quy định mới; Nghị định 123/2020, Nghị định 70/2025 và Thông tư 32/2025 hết hiệu lực. Thông tư 91 hướng dẫn điều chỉnh hóa đơn khi chiết khấu thương mại.","nguon":[["Công báo (Nghị định 254/2026)","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"],["Công báo (Thông tư 91/2026)","https://congbao.chinhphu.vn/van-ban/thong-tu-so-91-2026-tt-btc-470171/67424.htm"]]},{"ngay":"01/07/2026","vb":"Nghị định 252/2026/NĐ-CP","noi":"Có hiệu lực. Điều 74 khoản 4: Nghị định 125/2020 (sửa bởi 102/2021 và 310/2025) tiếp tục có hiệu lực từ 01/07/2026 cho đến khi có văn bản thay thế. Nghị định 291/2026 (21/07/2026) sửa tiếp, đã gộp vào bản hợp nhất 27/2026.","chk":"goc","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"],["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]}] },
  { id: "cd-chiet-khau", name: "Chiết khấu", intro: "Chiết khấu thương mại ảnh hưởng tới giá tính thuế và cách ghi trên hóa đơn.", rows: [
    { layer: "Thuế GTGT", cite: "Nghị định 181/2025/NĐ-CP · Điều 14 khoản 2", chk: "goc",
      body: "Khi áp dụng chiết khấu thương mại cho khách hàng, giá tính thuế GTGT là giá bán đã trừ chiết khấu thương mại, chưa có thuế GTGT.",
      quote: "“Trường hợp cơ sở kinh doanh áp dụng hình thức chiết khấu thương mại dành cho khách hàng (nếu có) thì giá tính thuế giá trị gia tăng là giá bán đã chiết khấu thương mại dành cho khách hàng chưa có thuế giá trị gia tăng.”",
      ghi: KHONG_SUA_181, nguon: [["Công báo", U.cb("nghi-dinh-so-181-2025-nd-cp-45379")]] },
    { layer: "Hóa đơn", cite: "Nghị định 254/2026/NĐ-CP · Điều 10 (nội dung hóa đơn), điểm k", chk: "goc",
      body: "Nội dung hóa đơn có mục chiết khấu thương mại, khuyến mại (nếu có).",
      nguon: [["Công báo", U.cb("nghi-dinh-so-254-2026-nd-cp-469957")]] },
    { layer: "Hóa đơn", cite: "Nghị định 254/2026/NĐ-CP · Phụ lục (Công báo số 402, trang 114), điểm đ", chk: "goc",
      body: "Khi áp dụng chiết khấu thương mại hoặc khuyến mại theo quy định, phải thể hiện rõ khoản chiết khấu, khuyến mại trên hóa đơn. Thành tiền chưa có thuế GTGT xác định theo pháp luật thuế GTGT.",
      nguon: [["Công báo", U.cb("nghi-dinh-so-254-2026-nd-cp-469957")]] },
    { layer: "Câu hỏi mở", tone: "warn", cite: "Chiết khấu trả sau, chiết khấu theo tháng", chk: "xn",
      body: "Hai văn bản trên chỉ nói về chiết khấu thương mại. Chiết khấu trả sau hoặc theo kỳ phải xếp đúng loại (thương mại, thanh toán hay gắn với chương trình khuyến mại) thì mới biết ghi trên hóa đơn thế nào.",
      xn: "Cần người có chuyên môn xác nhận. AI chưa tìm thấy điều khoản định nghĩa trong hai văn bản đã đọc.", nguon: [] }
  ],
    ct: [{"id":"gia-tinh-thue","text":"Giá tính thuế GTGT là giá bán đã trừ chiết khấu thương mại, chưa có thuế GTGT.","cite":"Nghị định 181/2025/NĐ-CP · Điều 14 khoản 2"},{"id":"ghi-ro-tren-hoa-don","text":"Thể hiện rõ khoản chiết khấu thương mại trên hóa đơn (nội dung hóa đơn có mục chiết khấu thương mại, khuyến mại nếu có); thành tiền chưa có thuế GTGT xác định theo pháp luật thuế GTGT.","cite":"Nghị định 254/2026/NĐ-CP · Điều 10 điểm k và Phụ lục khoản 5 điểm đ (Công báo số 402, trang 114)"},{"id":"chiet-khau-sau-ban","text":"Chiết khấu tính sau theo số lượng, doanh số của hàng đã bán: tính điều chỉnh trên hóa đơn của lần mua cuối cùng hoặc kỳ tiếp sau (không vượt quá giá trị hàng ghi trên hóa đơn đó), hoặc lập hóa đơn điều chỉnh kèm bảng kê.","cite":"Thông tư 91/2026/TT-BTC · Điều 10 khoản 5 điểm b"},{"id":"bang-ke-chiet-khau","text":"Chiết khấu theo số lượng, doanh số xử lý bằng hóa đơn điều chỉnh: kèm bảng kê các số hóa đơn cần điều chỉnh, số tiền, tiền thuế điều chỉnh; lưu tại đơn vị, xuất trình khi cơ quan thuế yêu cầu. Cách điều chỉnh vào hóa đơn lần mua cuối hoặc kỳ sau: điều này không nêu bảng kê.","cite":"Thông tư 91/2026/TT-BTC · Điều 10 khoản 5 điểm b"},{"id":"thoa-thuan-hoa-don-sai","text":"Hóa đơn lập sai mã số thuế, tên hàng hóa, số tiền, thuế suất, tiền thuế hoặc nội dung bắt buộc khác (điểm b): nếu người mua là tổ chức kinh tế, tổ chức khác, hộ hoặc cá nhân kinh doanh thì có văn bản thỏa thuận ghi rõ nội dung sai trước khi điều chỉnh, thay thế (có ngoại lệ không bắt buộc).","cite":"Thông tư 91/2026/TT-BTC · Điều 10 khoản 1 điểm b"},{"id":"phan-loai-chiet-khau","text":"AI đề xuất (luật không bắt buộc): ghi điều kiện chiết khấu (số lượng, doanh số, kỳ tính) trong hợp đồng hoặc chính sách bằng văn bản, để xếp đúng loại chiết khấu (thương mại, thanh toán, hay gắn với chương trình khuyến mại).","cite":"Lý do: chiết khấu trả sau hoặc theo kỳ phải xếp đúng loại thì mới biết ghi trên hóa đơn thế nào (dòng Câu hỏi mở ở mục 1)."}],
    rr: [{"id":"xep-sai-loai-khai-thieu","muc":"cao","rui":"Xếp sai loại chiết khấu (ví dụ coi khoản không phải chiết khấu thương mại là chiết khấu thương mại) nên giá tính thuế GTGT sai và khai thiếu thuế đầu ra.","phat":"Phạt 20% số tiền thuế khai thiếu khi khai sai căn cứ tính thuế mà nghiệp vụ đã được phản ánh đầy đủ trên sổ kế toán, hóa đơn, chứng từ hợp pháp; kèm buộc nộp đủ thuế thiếu và tiền chậm nộp. Mức này không nhân đôi cho tổ chức (Điều 5 khoản 5). Thời hiệu khai sai dẫn đến thiếu thuế là 05 năm (Điều 8 khoản 2 điểm b).","cite":"Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 16 khoản 1 điểm a, khoản 2; Điều 5 khoản 5; Điều 8 khoản 2 điểm b","chk":"xn","nguon":[["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]],"xn":"AI áp Điều 16 khoản 1 điểm a vào tình huống xếp sai loại chiết khấu; văn bản không nói riêng. Điểm a chỉ áp khi nghiệp vụ đã được phản ánh đầy đủ trên sổ kế toán, hóa đơn, chứng từ hợp pháp; nếu không, có thể xét Điều 17 (trốn thuế). Cần người có chuyên môn xác nhận."},{"id":"dieu-chinh-sai-cach","muc":"vua","rui":"Điều chỉnh chiết khấu sau khi bán không đúng cách (vượt giá trị hàng ghi trên hóa đơn, hoặc lập hóa đơn điều chỉnh mà không kèm bảng kê).","phat":"Văn bản đã đọc nói cách điều chỉnh đúng (hóa đơn lần mua cuối hoặc kỳ tiếp sau, không vượt giá trị hàng ghi trên hóa đơn đó; hoặc hóa đơn điều chỉnh kèm bảng kê). AI chưa đọc điều phạt riêng cho lỗi này nên chưa nêu số tiền; hóa đơn lập sai thì xem cách xử lý ở Thông tư 91/2026 và mức phạt hóa đơn ở Nghị định 125/2020.","cite":"Thông tư 91/2026/TT-BTC · Điều 10 khoản 1 điểm b, khoản 5 điểm b","chk":"xn","xn":"Cần người có chuyên môn xác nhận mức phạt áp cho lỗi điều chỉnh chiết khấu.","nguon":[]},{"id":"chung-tu-sai-ban-chat","muc":"cao","rui":"Dùng chứng từ, tài liệu không phản ánh đúng bản chất giao dịch, như gọi một khoản là chiết khấu thương mại trong khi thực chất là khoản khác, để xác định sai số thuế phải nộp.","phat":"Phạt từ 01 đến 03 lần số tiền thuế trốn đối với hành vi sử dụng chứng từ, tài liệu không phản ánh đúng bản chất giao dịch hoặc giá trị giao dịch thực tế để xác định sai số tiền thuế phải nộp, được miễn, giảm, hoàn (Điều 17 khoản 1 điểm đ, khoản 2 đến 5; Điều 7 khoản 1 điểm b). Buộc nộp đủ số tiền thuế trốn (khoản 6 điểm a).","cite":"Nghị định 125/2020/NĐ-CP (bản hợp nhất 27/2026) Điều 17 khoản 1 điểm đ","chk":"xn","xn":"AI nhận định: xếp loại một khoản không đúng thực chất (chiết khấu thương mại, chiết khấu thanh toán hay hỗ trợ) có thể bị xem là chứng từ không phản ánh đúng bản chất giao dịch. Văn bản không nêu ví dụ này. Cần chuyên gia thuế xác nhận theo hợp đồng thực tế.","nguon":[["vbpl.vn (bản hợp nhất 27/2026/VBHN-NĐ-BTC)","https://vbpl.vn/van-ban/chi-tiet/van-ban-hop-nhat-so-27-2026-vbhn-nd-btc-hop-nhat-nghi-dinh-so-125-2020-nd-cp-ngay-19-thang-10-nam-2020-cua-chinh-phu-quy-dinh-xu-phat-vi-pham-hanh-chinh-ve-thue-hoa-don--5b9dc850-aa87-11f1-bce9-3116fe8dfcfc"]]},{"id":"hoa-don-khong-hop-phap","muc":"cao","rui":"Dùng hóa đơn không hợp pháp, như hóa đơn khống, hóa đơn không phản ánh đúng giá trị thực tế phát sinh hoặc hóa đơn không ghi đầy đủ nội dung bắt buộc","phat":"Sử dụng hóa đơn không hợp pháp hoặc sử dụng không hợp pháp hóa đơn (Điều 4): phạt 20.000.000 đến 50.000.000 đồng, mức của tổ chức, cá nhân bằng một nửa (Điều 28 khoản 1; Điều 7 khoản 4 điểm a; Điều 5 khoản 5). Trừ hai trường hợp: dùng để khai thuế làm giảm số thuế phải nộp thì phạt từ 01 đến 03 lần số tiền thuế trốn (Điều 17 khoản 1 điểm d; Điều 7 khoản 1 điểm b); người mua chứng minh lỗi thuộc bên bán và đã hạch toán đầy đủ thì phạt 20% số thuế khai thiếu (Điều 16 khoản 1 điểm đ).","cite":"Nghị định 125/2020/NĐ-CP (bản hợp nhất 27/2026) Điều 4, 5, 7, 16, 17, 28","chk":"goc","nguon":[["vbpl.vn (bản hợp nhất 27/2026/VBHN-NĐ-BTC)","https://vbpl.vn/van-ban/chi-tiet/van-ban-hop-nhat-so-27-2026-vbhn-nd-btc-hop-nhat-nghi-dinh-so-125-2020-nd-cp-ngay-19-thang-10-nam-2020-cua-chinh-phu-quy-dinh-xu-phat-vi-pham-hanh-chinh-ve-thue-hoa-don--5b9dc850-aa87-11f1-bce9-3116fe8dfcfc"]]}],
    ls: [{"ngay":"05/12/2020","vb":"Nghị định 125/2020/NĐ-CP","chk":"goc","noi":"Có hiệu lực. Xử phạt vi phạm hành chính về thuế, hóa đơn (Điều 16, 17 về khai sai, trốn thuế; Điều 24 về lập hóa đơn). Sau đó được sửa bởi Nghị định 102/2021, 310/2025 và 291/2026.","nguon":[["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]},{"ngay":"01/07/2025","vb":"Nghị định 181/2025/NĐ-CP","chk":"goc","noi":"Có hiệu lực, thay Nghị định 209/2013 và 49/2022. Điều 14 khoản 2: giá tính thuế khi áp dụng chiết khấu thương mại là giá đã trừ chiết khấu. Được sửa bởi Nghị định 359/2025 (AI đọc ảnh quét) và 144/2026 (sửa Điều 4, điểm b khoản 1 Điều 9, khoản 2 Điều 23, điểm g khoản 2 Điều 26 và thay Phụ lục I, II); cả hai không sửa Điều 14 khoản 2.","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"]]},{"ngay":"01/07/2026","vb":"Nghị định 254/2026/NĐ-CP, Thông tư 91/2026/TT-BTC","chk":"goc","noi":"Có hiệu lực. Hóa đơn điện tử, chứng từ điện tử theo quy định mới; Nghị định 123/2020, Nghị định 70/2025 và Thông tư 32/2025 hết hiệu lực. Thông tư 91 hướng dẫn điều chỉnh hóa đơn khi chiết khấu thương mại.","nguon":[["Công báo (Nghị định 254/2026)","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"],["Công báo (Thông tư 91/2026)","https://congbao.chinhphu.vn/van-ban/thong-tu-so-91-2026-tt-btc-470171/67424.htm"]]},{"ngay":"01/07/2026","vb":"Nghị định 252/2026/NĐ-CP","noi":"Có hiệu lực. Điều 74 khoản 4: Nghị định 125/2020 (sửa bởi 102/2021 và 310/2025) tiếp tục có hiệu lực từ 01/07/2026 cho đến khi có văn bản thay thế. Nghị định 291/2026 (21/07/2026) sửa tiếp, đã gộp vào bản hợp nhất 27/2026.","chk":"goc","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"],["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]}] },
  { id: "cd-bieu-tang", name: "Hàng biếu, tặng", intro: "Cách tính thuế, khấu trừ đầu vào và lập hóa đơn cho hàng biếu, tặng, cho.", rows: [
    { layer: "Thuế GTGT", cite: "Nghị định 181/2025/NĐ-CP · Điều 6 khoản 1", chk: "goc",
      body: "Hàng hóa, dịch vụ biếu, tặng, cho có giá tính thuế là giá tính thuế của hàng hóa, dịch vụ cùng loại hoặc tương đương tại thời điểm phát sinh. Riêng hàng chuyển kho nội bộ, hàng dùng cho sản xuất kinh doanh và tài sản điều chuyển giữa các đơn vị thành viên không bị coi là tiêu dùng nội bộ, nên không phải tính thuế (điểm a đến c).",
      quote: "“Đối với hàng hóa, dịch vụ dùng để trao đổi, tiêu dùng nội bộ, biếu, tặng, cho là giá tính thuế giá trị gia tăng của hàng hóa, dịch vụ cùng loại hoặc tương đương tại thời điểm phát sinh các hoạt động này.”",
      ghi: KHONG_SUA_181, nguon: [["Công báo", U.cb("nghi-dinh-so-181-2025-nd-cp-45379")]] },
    { layer: "Thuế GTGT", cite: "Nghị định 181/2025/NĐ-CP · Điều 23 khoản 7", chk: "goc",
      body: "Thuế GTGT đầu vào của hàng hóa dùng để cho, biếu, tặng, khuyến mại, quảng cáo được khấu trừ.",
      ghi: KHONG_SUA_181, nguon: [["Công báo", U.cb("nghi-dinh-so-181-2025-nd-cp-45379")]] },
    { layer: "Hóa đơn", cite: "Nghị định 254/2026/NĐ-CP · Điều 4 khoản 1", chk: "goc",
      body: "Vẫn phải lập hóa đơn điện tử giao cho người mua, kể cả hàng cho, biếu, tặng, trao đổi, trả thay lương cho người lao động và tiêu dùng nội bộ.",
      nguon: [["Công báo", U.cb("nghi-dinh-so-254-2026-nd-cp-469957")]] },
    { layer: "Hóa đơn", cite: "Nghị định 254/2026/NĐ-CP · Phụ lục (Công báo số 402, trang 113)", chk: "goc",
      body: "Hàng cho, biếu, tặng phù hợp với quy định pháp luật được lập hóa đơn tổng hợp theo tháng hoặc quý, kèm bảng kê. Người bán lưu danh sách chi tiết và hồ sơ liên quan.",
      nguon: [["Công báo", U.cb("nghi-dinh-so-254-2026-nd-cp-469957")]] }
  ],
    ct: [{"id":"hoa-don-bieu-tang","text":"Vẫn lập hóa đơn điện tử cho hàng cho, biếu, tặng, trao đổi, trả thay lương cho người lao động và tiêu dùng nội bộ; lập khi chuyển giao quyền sở hữu hoặc sử dụng hàng.","cite":"Nghị định 254/2026/NĐ-CP · Điều 4 khoản 1, Điều 9 khoản 1"},{"id":"hoa-don-tong-hop","text":"Hàng cho, biếu, tặng phù hợp với quy định pháp luật được lập hóa đơn tổng hợp theo tháng hoặc quý, kèm bảng kê; khách yêu cầu thì lập hóa đơn từng giao dịch.","cite":"Nghị định 254/2026/NĐ-CP · Phụ lục (Công báo số 402, trang 113)"},{"id":"luu-danh-sach","text":"Lưu danh sách chi tiết hàng cho, biếu, tặng và hồ sơ liên quan.","cite":"Nghị định 254/2026/NĐ-CP · Phụ lục (Công báo số 402, trang 113)"},{"id":"gia-tinh-thue","text":"Giá tính thuế GTGT là giá tính thuế của hàng hóa, dịch vụ cùng loại hoặc tương đương tại thời điểm phát sinh. Hàng chuyển kho nội bộ, hàng dùng cho sản xuất kinh doanh và tài sản điều chuyển giữa các đơn vị thành viên không bị coi là tiêu dùng nội bộ nên không phải tính thuế.","cite":"Nghị định 181/2025/NĐ-CP · Điều 6 khoản 1 điểm a đến c"},{"id":"khau-tru-dau-vao","text":"Hóa đơn GTGT đầu vào của hàng đem biếu, tặng (mua ngoài hoặc tự sản xuất) để khấu trừ thuế GTGT đầu vào.","cite":"Luật Thuế GTGT 48/2024/QH15 · Điều 14 khoản 2 điểm a; Nghị định 181/2025/NĐ-CP · Điều 23 khoản 7"},{"id":"chung-tu-thanh-toan","text":"Chứng từ thanh toán không dùng tiền mặt cho hàng hóa, dịch vụ mua vào từ 05 triệu đồng trở lên (hàng mua để biếu, tặng): để khấu trừ GTGT đầu vào (từ 01/07/2025) và để tính chi phí được trừ TNDN (từ 15/12/2025, theo quy định về thuế GTGT).","cite":"Nghị định 181/2025/NĐ-CP · Điều 26; Nghị định 320/2025/NĐ-CP · Điều 9 khoản 1 điểm c"},{"id":"chi-phi-tndn","text":"Khoản chi vẫn phải thực tế, có hóa đơn, chứng từ và tương ứng doanh thu. Thuế GTGT đầu ra của hàng biếu, tặng không thu tiền phục vụ hoạt động sản xuất, kinh doanh không bị loại khỏi chi phí.","cite":"Luật Thuế TNDN 67/2025/QH15 · Điều 9; Nghị định 320/2025/NĐ-CP · Điều 10 khoản 12"},{"id":"phan-biet-khuyen-mai","text":"Phân biệt với khuyến mại: tặng hàng không nhằm xúc tiến mua bán, không phải khuyến mại hợp lệ và không trả công dịch vụ là hàng biếu, tặng, cho; khuyến mại không đúng quy định của pháp luật thương mại cũng rơi về nhóm này (AI hiểu ranh giới là mục đích, không phải việc có kèm mua hàng).","cite":"Nghị định 181/2025/NĐ-CP · Điều 6 khoản 1, 2"}],
    rr: [{"id":"khong-lap-hoa-don","muc":"cao","rui":"Giao hàng biếu, tặng, cho mà không lập hóa đơn.","phat":"Hàng khuyến mại, cho, biếu, tặng, trao đổi: 01 số hóa đơn cảnh cáo; 02 đến dưới 10 số: 1.000.000 đến 2.000.000 đồng; 10 đến dưới 50 số: 2.000.000 đến 10.000.000 đồng; 50 đến dưới 100 số: 10.000.000 đến 30.000.000 đồng; từ 100 số: 30.000.000 đến 50.000.000 đồng. Đây là mức của tổ chức (Điều 7 khoản 4 điểm a); cá nhân và hộ kinh doanh bằng một nửa (Điều 5 khoản 5). Thời hiệu 02 năm, tính từ ngày phát hiện vì là hành vi đang thực hiện (Điều 8 khoản 1).","cite":"Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 24 khoản 3; Điều 5 khoản 5; Điều 7 khoản 4 điểm a; Điều 8 khoản 1","chk":"xn","xn":"Khung phạt này là của nhóm “khuyến mại, cho, biếu, tặng, trao đổi”. Nếu bị coi là bán hàng hóa thì khung phạt cùng khoản cao hơn (xem Nghị định 125/2020, Điều 24). Cần người có chuyên môn xác nhận.","nguon":[["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]},{"id":"lap-hoa-don-tre","muc":"vua","rui":"Lập hóa đơn cho hàng biếu, tặng, cho không đúng thời điểm.","phat":"Hàng khuyến mại, cho, biếu, tặng, trao đổi: 01 số hóa đơn cảnh cáo; 02 đến dưới 10 số: 500.000 đến 1.500.000 đồng; 10 đến dưới 50 số: 2.000.000 đến 5.000.000 đồng; 50 đến dưới 100 số: 5.000.000 đến 15.000.000 đồng; từ 100 số: 15.000.000 đến 30.000.000 đồng. Đây là mức của tổ chức (Điều 7 khoản 4 điểm a); cá nhân và hộ kinh doanh bằng một nửa (Điều 5 khoản 5). Thời hiệu 02 năm, tính từ ngày chấm dứt hành vi vì là hành vi đã kết thúc (Điều 8 khoản 1).","cite":"Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 24 khoản 2; Điều 5 khoản 5; Điều 7 khoản 4 điểm a; Điều 8 khoản 1; Nghị định 254/2026/NĐ-CP · Điều 9 khoản 1","chk":"xn","xn":"Khung phạt này là của nhóm “khuyến mại, cho, biếu, tặng, trao đổi”. Nếu bị coi là bán hàng hóa thì khung phạt cùng khoản cao hơn (xem Nghị định 125/2020, Điều 24). Thời điểm lập đúng xem Nghị định 254/2026, Điều 9. Cần người có chuyên môn xác nhận.","nguon":[["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]},{"id":"khong-lap-khong-khai-tron-thue","muc":"cao","rui":"Giao hàng biếu, tặng không lập hóa đơn và cũng không khai thuế cho giá trị hàng đã giao.","phat":"Không lập hóa đơn khi bán hàng hóa, dịch vụ mà chưa khai thuế vào kỳ tương ứng có thể bị coi là trốn thuế: phạt từ 1 đến 3 lần số thuế trốn, kèm buộc nộp đủ thuế trốn (Điều 17 khoản 1 điểm c, khoản 2 đến 6; Điều 7 khoản 1 điểm b). Mức theo tỷ lệ này không nhân đôi cho tổ chức (Điều 5 khoản 5). Thời hiệu 05 năm (Điều 8 khoản 2 điểm b).","cite":"Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 17 khoản 1 điểm c; Điều 7 khoản 1 điểm b; Điều 8 khoản 2 điểm b","chk":"xn","xn":"AI áp Điều 17 vào hàng biếu, tặng. Điểm c chỉ nói “bán hàng hóa, dịch vụ”, không nói hàng biếu, tặng; chỉ xét nếu khoản tặng bị xếp là bán hàng. Cần người có chuyên môn xác nhận.","nguon":[["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]},{"id":"khai-thieu-gtgt-dau-ra","muc":"cao","rui":"Coi hàng tặng là khuyến mại (giá tính thuế bằng 0) trong khi thực chất là biếu, tặng, nên khai thiếu thuế GTGT đầu ra.","phat":"Phạt 20% số tiền thuế khai thiếu khi khai sai căn cứ tính thuế mà nghiệp vụ đã được phản ánh đầy đủ trên sổ kế toán, hóa đơn, chứng từ hợp pháp; kèm buộc nộp đủ thuế thiếu và tiền chậm nộp. Mức này không nhân đôi cho tổ chức (Điều 5 khoản 5). Thời hiệu khai sai dẫn đến thiếu thuế là 05 năm (Điều 8 khoản 2 điểm b).","cite":"Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 16 khoản 1 điểm a, khoản 2; Điều 5 khoản 5; Điều 8 khoản 2 điểm b","chk":"xn","nguon":[["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]],"xn":"AI áp Điều 16 khoản 1 điểm a vào tình huống coi hàng tặng là khuyến mại nhưng thực chất là biếu, tặng. Điểm a chỉ áp khi nghiệp vụ đã được phản ánh đầy đủ trên sổ kế toán, hóa đơn, chứng từ hợp pháp; nếu không, có thể xét Điều 17 (trốn thuế). Cần người có chuyên môn xác nhận."},{"id":"chi-phi-bi-loai","muc":"cao","rui":"Khoản chi hàng biếu, tặng bị loại khỏi chi phí được trừ khi tính thuế TNDN (thiếu hóa đơn, chứng từ; không tương ứng doanh thu; không đúng điều kiện chi).","phat":"Khoản chi không đáp ứng điều kiện (thiếu hóa đơn, chứng từ; không tương ứng doanh thu, trừ các khoản chi ở điểm b khoản 1 Điều 9 Luật 67 và điểm i khoản 2 Điều 9 Nghị định 320; không đúng điều kiện chi theo pháp luật chuyên ngành) không được trừ khi xác định thu nhập chịu thuế. Tiền phạt vi phạm hành chính cũng không được trừ. Nếu vì vậy khai thiếu thuế, bị buộc nộp đủ thuế thiếu và tiền chậm nộp.","cite":"Luật 67/2025/QH15 · Điều 9 khoản 2 điểm a, b, m; Nghị định 320/2025/NĐ-CP · Điều 10 khoản 22; Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 16 khoản 2 điểm a","chk":"xn","nguon":[["Công báo (Luật 67/2025)","https://congbao.chinhphu.vn/van-ban/luat-so-67-2025-qh15-45557.htm"],["Công báo (Nghị định 320/2025)","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-320-2025-nd-cp-46841.htm"],["Cổng TTĐT Chính phủ (VBHN 27/2026)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]],"xn":"AI áp các điều kiện chi vào hàng biếu, tặng; văn bản không nói riêng về từng khoản. Khoản chi có bị loại hay không tùy hồ sơ cụ thể (hóa đơn, chứng từ). Cần người có chuyên môn xác nhận."}],
    ls: [{"ngay":"05/12/2020","vb":"Nghị định 125/2020/NĐ-CP","chk":"goc","noi":"Có hiệu lực. Xử phạt vi phạm hành chính về thuế, hóa đơn, trong đó Điều 24 phạt không lập, lập không đúng thời điểm hóa đơn cho hàng khuyến mại, tặng, biếu. Sau đó được sửa bởi Nghị định 102/2021, 310/2025 và 291/2026.","nguon":[["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]},{"ngay":"01/07/2025","vb":"Luật Thuế GTGT 48/2024/QH15","chk":"goc","noi":"Có hiệu lực, thay Luật Thuế GTGT 13/2008/QH12. Điều 7 khoản 1 điểm c: giá tính thuế của hàng hóa, dịch vụ dùng để trao đổi, tiêu dùng nội bộ, biếu, tặng, cho là giá của hàng hóa, dịch vụ cùng loại hoặc tương đương tại thời điểm phát sinh.","nguon":[["Luật 48/2024/QH15 (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/01/luat48.pdf"],["Bản hợp nhất 12/VBHN-VPQH (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/02/12-vbhn-vpqh.pdf"]]},{"ngay":"01/07/2025","vb":"Nghị định 181/2025/NĐ-CP","chk":"goc","noi":"Có hiệu lực, thay Nghị định 209/2013 và 49/2022. Điều 6 khoản 1: giá tính thuế hàng biếu, tặng, cho; Điều 23 khoản 7: khấu trừ thuế GTGT đầu vào của hàng dùng để cho, biếu, tặng, khuyến mại, quảng cáo. Được sửa bởi Nghị định 359/2025 (AI đọc ảnh quét) và 144/2026 (sửa Điều 4, điểm b khoản 1 Điều 9, khoản 2 Điều 23, điểm g khoản 2 Điều 26 và thay Phụ lục I, II); cả hai không sửa khoản 1 Điều 6 và khoản 7 Điều 23.","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"]]},{"ngay":"01/10/2025","vb":"Luật Thuế TNDN 67/2025/QH15","chk":"goc","noi":"Có hiệu lực, áp dụng từ kỳ tính thuế năm 2025, thay Luật 14/2008/QH12. Điều 9 là gốc của điều kiện khoản chi được trừ và các khoản chi không được trừ.","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/luat-so-67-2025-qh15-45557.htm"]]},{"ngay":"15/12/2025","vb":"Nghị định 320/2025/NĐ-CP","chk":"goc","noi":"Có hiệu lực từ ngày ký, áp dụng từ kỳ tính thuế năm 2025. Điều 9, Điều 10 hướng dẫn khoản chi được trừ, không được trừ; quy định chứng từ thanh toán không dùng tiền mặt áp dụng từ ngày nghị định có hiệu lực.","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-320-2025-nd-cp-46841.htm"]]},{"ngay":"16/01/2026","vb":"Nghị định 310/2025/NĐ-CP","chk":"goc","noi":"Có hiệu lực. Sửa Nghị định 125/2020, viết lại khoản 2, khoản 3 Điều 24: phạt hóa đơn cho hàng khuyến mại, tặng, biếu tính theo số hóa đơn. Hành vi đã kết thúc trước ngày này vẫn theo mức cũ (Điều 3 khoản 1); hành vi đang thực hiện từ trước và bị phát hiện sau ngày này xét theo nghị định mới (khoản 2).","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-310-2025-nd-cp-46755/60183.htm"]]},{"ngay":"01/07/2026","vb":"Nghị định 254/2026/NĐ-CP, Thông tư 91/2026/TT-BTC","chk":"goc","noi":"Có hiệu lực. Hóa đơn điện tử, chứng từ điện tử theo quy định mới; Nghị định 123/2020, Nghị định 70/2025 và Thông tư 32/2025 hết hiệu lực. Thông tư 91 hướng dẫn điều chỉnh hóa đơn khi chiết khấu thương mại.","nguon":[["Công báo (Nghị định 254/2026)","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"],["Công báo (Thông tư 91/2026)","https://congbao.chinhphu.vn/van-ban/thong-tu-so-91-2026-tt-btc-470171/67424.htm"]]},{"ngay":"01/07/2026","vb":"Nghị định 252/2026/NĐ-CP","noi":"Có hiệu lực. Điều 74 khoản 4: Nghị định 125/2020 (sửa bởi 102/2021 và 310/2025) tiếp tục có hiệu lực từ 01/07/2026 cho đến khi có văn bản thay thế. Nghị định 291/2026 (21/07/2026) sửa tiếp, đã gộp vào bản hợp nhất 27/2026.","chk":"goc","nguon":[["Công báo","https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"],["Cổng TTĐT Chính phủ (PDF)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]}] },
  {
    "id": "cd-thuong-trung-bay",
    "name": "Thưởng trưng bày",
    "intro": "Doanh nghiệp tặng hàng cho nhà phân phối như phần thưởng khi điểm bán đạt tiêu chuẩn trưng bày; luật không có điều riêng cho khoản này nên cách xếp loại quyết định thuế GTGT, hóa đơn và chi phí được trừ.",
    "rows": [
      {
        "layer": "Xếp loại",
        "cite": "Luật Thương mại 36/2005/QH11 · Điều 88 khoản 1, Điều 92 khoản 2 và 7",
        "chk": "goc",
        "body": "Khuyến mại là hoạt động xúc tiến thương mại của thương nhân, dành cho khách hàng những lợi ích nhất định để xúc tiến mua bán. Hình thức khuyến mại gồm tặng hàng hóa cho khách hàng (khoản 2) và chương trình khách hàng thường xuyên, tặng thưởng theo số lượng hoặc trị giá mua (khoản 7).",
        "quote": "“Khuyến mại là hoạt động xúc tiến thương mại của thương nhân nhằm xúc tiến việc mua bán hàng hóa, cung ứng dịch vụ bằng cách dành cho khách hàng những lợi ích nhất định.”",
        "ghi": "Bản hợp nhất 113/VBHN-VPQH (27/08/2025) không có chú thích sửa các điều này. AI hiểu thưởng chỉ dựa vào tiêu chuẩn trưng bày, không dựa vào số lượng hoặc trị giá mua, nên khó khớp khoản 7 và gần với tặng hàng ở khoản 2.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ]
        ]
      },
      {
        "layer": "Xếp loại",
        "cite": "Luật Thương mại 36/2005/QH11 · Điều 3 khoản 10, Điều 117, Điều 119",
        "chk": "goc",
        "body": "Xúc tiến thương mại gồm khuyến mại, quảng cáo thương mại, trưng bày, giới thiệu hàng hóa, dịch vụ, hội chợ, triển lãm. Trưng bày là hoạt động của thương nhân dùng hàng hóa để giới thiệu với khách hàng. Kinh doanh dịch vụ trưng bày là hoạt động thương mại: một thương nhân cung ứng dịch vụ trưng bày cho thương nhân khác.",
        "quote": "“Kinh doanh dịch vụ trưng bày, giới thiệu hàng hóa, dịch vụ là hoạt động thương mại, theo đó một thương nhân thực hiện cung ứng dịch vụ trưng bày, giới thiệu hàng hóa, dịch vụ cho thương nhân khác.”",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ]
        ]
      },
      {
        "layer": "Thương mại",
        "cite": "Thông tư 39/2025/TT-BCT · Điều 3 khoản 1 đến 3 (hiệu lực 01/07/2025)",
        "chk": "xn",
        "body": "Khoản 1 (một đơn vị hàng): giá trị vật chất dùng để khuyến mại không quá 50% giá bán ngay trước thời gian khuyến mại. Không áp dụng cho khoản 8, 9 Điều 92 Luật Thương mại và Điều 8, khoản 2 Điều 9, Điều 12, 13, 14 Nghị định 81. Khoản 2 (cả chương trình): tổng giá trị hàng khuyến mại không quá 50% tổng giá trị hàng được khuyến mại; chỉ loại khoản 8, 9 Điều 92 và Điều 8, khoản 2 Điều 9 (Điều 12, 13, 14 vẫn chịu hạn mức này). Khoản 3: hàng tự sản xuất hoặc nhập khẩu tính bằng giá thành hoặc giá nhập khẩu; hàng mua ngoài tính bằng giá mua hoặc giá thị trường.",
        "quote": "“Giá trị vật chất dùng để khuyến mại cho một đơn vị hàng hóa, dịch vụ được khuyến mại không được vượt quá 50% giá bán ngay trước thời gian khuyến mại của đơn vị hàng hóa, dịch vụ được khuyến mại đó …”",
        "xn": "AI suy ra: (1) thưởng trưng bày không gắn việc mua nên nhiều khả năng là tặng hàng không kèm mua bán (khoản 2 Điều 9 Nghị định 81), được loại khỏi cả hai hạn mức; nếu bị xếp là tặng kèm khi mua hàng (khoản 1 Điều 9) thì vẫn bị 50%, nếu là khách hàng thường xuyên (Điều 14) thì chỉ được loại ở khoản 1; (2) Thông tư vẫn dùng được sau Nghị định 239 vì AI chưa thấy văn bản bãi bỏ hay thay thế. Cần người có chuyên môn xác nhận.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-39-2025-tt-bct-45278/57143.htm"
          ],
          [
            "vanban.chinhphu.vn",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=214098"
          ]
        ],
        "ghi": "Căn cứ ban hành của Thông tư nêu Nghị định 81, Nghị định 128/2024 và Nghị định 146/2025. Nghị định 239/2026 bãi bỏ Điều 6, 7 Nghị định 81 (khoản 1 Điều 11) và Điều 14 Nghị định 146 (khoản 2 Điều 12), đồng thời giao Bộ Công Thương quy định hạn mức (Điều 10). Khoản 4, 5: khuyến mại tập trung (cơ quan nhà nước quyết định, dịp lễ, Tết) thì hạn mức 100%. Chuyển tiếp: xem dòng lịch sử 01/07/2025."
      },
      {
        "layer": "Thương mại",
        "tone": "warn",
        "cite": "Luật Thương mại 36/2005/QH11 · Điều 94 khoản 4, Điều 100 khoản 3, 4 và 10",
        "chk": "goc",
        "body": "Chính phủ quy định hạn mức tối đa về giá trị hàng dùng để khuyến mại (Điều 94 khoản 4); vượt hạn mức là hành vi bị cấm (Điều 100 khoản 10). Cấm khuyến mại hoặc dùng rượu, bia để khuyến mại cho người dưới 18 tuổi (khoản 3). Cấm khuyến mại hoặc dùng thuốc lá, rượu, bia có độ cồn từ 15 độ trở lên để khuyến mại dưới mọi hình thức (khoản 4).",
        "quote": "“Khuyến mại hoặc sử dụng thuốc lá, rượu, bia có độ cồn từ 15 độ trở lên để khuyến mại dưới mọi hình thức.”",
        "ghi": "Luật Phòng, chống tác hại của rượu, bia 44/2019/QH14 đã đổi “rượu có độ cồn từ 30 độ” thành “rượu, bia có độ cồn từ 15 độ” ở khoản 4 (chú thích 8 của bản hợp nhất). Dòng này chỉ cần xét nếu hàng thưởng là rượu, bia hoặc thuốc lá.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ]
        ]
      },
      {
        "layer": "Thương mại",
        "tone": "warn",
        "cite": "55/VBHN-BCT (Nghị định 81/2018) · Điều 5 khoản 1 (do Nghị định 239/2026 Điều 1 sửa)",
        "chk": "goc",
        "body": "Hàng hóa được khuyến mại và hàng dùng để khuyến mại không gồm rượu, xổ số, thuốc lá, sữa thay thế sữa mẹ, thuốc kê đơn (trừ khuyến mại cho thương nhân kinh doanh thuốc), một số dịch vụ của cơ sở công lập, hàng bị cấm lưu hành và hàng bị cấm khuyến mại theo Điều 100 Luật Thương mại.",
        "ghi": "Điều 5 khoản 1 chỉ ghi “rượu”, không ghi “bia”; bia vẫn bị cấm trong các trường hợp ở Điều 100 khoản 3, 4 Luật Thương mại. Bản hợp nhất 55/VBHN-BCT (Công báo số 374) ghi Điều 5 được sửa theo Điều 1 Nghị định 239/2026.",
        "nguon": [
          [
            "Bản hợp nhất 55/VBHN-BCT",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-55-vbhn-bct-469977.htm"
          ],
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-239-2026-nd-cp-469871.htm"
          ]
        ]
      },
      {
        "layer": "Thủ tục thương mại",
        "cite": "55/VBHN-BCT (Nghị định 81/2018) · Điều 17 khoản 1, 2; Điều 19 khoản 1; Điều 21 khoản 2 điểm b",
        "chk": "goc",
        "body": "Thông báo với Sở Công Thương áp dụng cho hình thức phiếu dự thi (Điều 12), trừ giải thưởng dưới 100 triệu đồng hoặc chỉ bán qua sàn thương mại điện tử. Không phải thông báo: tặng hàng (Điều 9), hàng mẫu (Điều 8), giảm giá (Điều 10), phiếu mua hàng (Điều 11), khách hàng thường xuyên (Điều 14) và hình thức ở khoản 8 Điều 92. Đăng ký (cơ quan có thẩm quyền xác nhận trước khi thực hiện) áp dụng cho hình thức may rủi (Điều 13) và hình thức khác ở khoản 9 Điều 92. Không phải báo cáo kết quả (Điều 21 khoản 2 điểm b): khoản 8 Điều 92, Điều 8, 9, 10, 11, 12 và 14, trong đó có tặng hàng.",
        "ghi": "Điều 17 được sửa theo Điều 4 Nghị định 239/2026 (hiệu lực 26/06/2026). Với chương trình bắt đầu trước ngày này, AI chưa đối chiếu hết chuyển tiếp: Điều 13 Nghị định 239 chỉ nói về hồ sơ hợp lệ đã nộp trước ngày hiệu lực.",
        "nguon": [
          [
            "Bản hợp nhất 55/VBHN-BCT",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-55-vbhn-bct-469977.htm"
          ],
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-239-2026-nd-cp-469871.htm"
          ]
        ]
      },
      {
        "layer": "Thuế GTGT",
        "cite": "Luật Thuế GTGT 48/2024/QH15 · Điều 7 khoản 1 điểm c",
        "chk": "goc",
        "body": "Hàng hóa, dịch vụ dùng để trao đổi, tiêu dùng nội bộ, biếu, tặng, cho có giá tính thuế là giá của hàng hóa, dịch vụ cùng loại hoặc tương đương tại thời điểm phát sinh. Hàng hóa, dịch vụ dùng để khuyến mại theo quy định của pháp luật về thương mại có giá tính thuế bằng không (0).",
        "ghi": "Đã so với bản hợp nhất 114/VBHN-VPQH và ba luật sửa (90/2025, 149/2025, 09/2026): không điều nào sửa điểm này.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/01/luat48.pdf"
          ]
        ]
      },
      {
        "layer": "Thuế GTGT",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 6 khoản 2",
        "chk": "goc",
        "body": "Hàng hóa, dịch vụ dùng để khuyến mại đúng quy định pháp luật thương mại có giá tính thuế bằng 0; tặng hàng không thu tiền cũng tính 0 (điểm b). Khuyến mại bằng giảm giá thì tính thuế trên giá đã giảm, trong thời gian khuyến mại đã đăng ký hoặc thông báo. Nếu không thực hiện theo quy định về khuyến mại của pháp luật thương mại thì giá tính thuế như hàng biếu, tặng, cho (khoản 1 Điều 6).",
        "quote": "“… giá tính thuế được xác định bằng không (0), trừ trường hợp bán hàng, cung cấp dịch vụ với giá thấp hơn giá bán hàng, cung cấp dịch vụ trước đó, được áp dụng trong thời gian khuyến mại (khuyến mại bằng hình thức giảm giá) thì giá tính thuế là giá bán đã giảm áp dụng trong thời gian khuyến mại đã đăng ký hoặc thông báo …”",
        "ghi": "Đã đọc hai nghị định sửa Nghị định 181 (359/2025 và 144/2026): cả hai không sửa điều khoản này (Nghị định 144 chỉ sửa Điều 4, điểm b khoản 1 Điều 9, khoản 2 Điều 23, điểm g khoản 2 Điều 26 và thay Phụ lục I, II; Nghị định 359 chỉ bổ sung khoản 1b Điều 4 và bãi bỏ khoản 3 Điều 37, khoản 3 Điều 39). AI chưa thấy nghị định nào sửa tiếp.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ]
        ]
      },
      {
        "layer": "Thuế GTGT",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 6 khoản 1",
        "chk": "goc",
        "body": "Hàng hóa, dịch vụ biếu, tặng, cho có giá tính thuế là giá tính thuế của hàng hóa, dịch vụ cùng loại hoặc tương đương tại thời điểm phát sinh.",
        "quote": "“Đối với hàng hóa, dịch vụ dùng để trao đổi, tiêu dùng nội bộ, biếu, tặng, cho là giá tính thuế giá trị gia tăng của hàng hóa, dịch vụ cùng loại hoặc tương đương tại thời điểm phát sinh các hoạt động này.”",
        "ghi": "Đã đọc Nghị định 359/2025 và 144/2026 (sửa Nghị định 181): cả hai không sửa điều khoản này (Nghị định 144 chỉ sửa Điều 4, điểm b khoản 1 Điều 9, khoản 2 Điều 23, điểm g khoản 2 Điều 26 và thay Phụ lục I, II; Nghị định 359 chỉ bổ sung khoản 1b Điều 4 và bãi bỏ khoản 3 Điều 37, khoản 3 Điều 39).",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ]
        ]
      },
      {
        "layer": "Thuế GTGT",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 14 khoản 2",
        "chk": "goc",
        "body": "Khi áp dụng chiết khấu thương mại cho khách hàng, giá tính thuế GTGT là giá bán đã trừ chiết khấu thương mại, chưa có thuế GTGT.",
        "quote": "“Trường hợp cơ sở kinh doanh áp dụng hình thức chiết khấu thương mại dành cho khách hàng (nếu có) thì giá tính thuế giá trị gia tăng là giá bán đã chiết khấu thương mại dành cho khách hàng chưa có thuế giá trị gia tăng.”",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ]
        ]
      },
      {
        "layer": "Thuế GTGT",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 23 khoản 7",
        "chk": "goc",
        "body": "Thuế GTGT đầu vào của hàng hóa dùng để cho, biếu, tặng, khuyến mại, quảng cáo được khấu trừ.",
        "quote": "“Thuế giá trị gia tăng đầu vào của hàng hóa (kể cả hàng hóa mua ngoài hoặc hàng hóa do cơ sở kinh doanh tự sản xuất) mà cơ sở kinh doanh sử dụng để cho, biếu, tặng, khuyến mại, quảng cáo thì được khấu trừ.”",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ]
        ]
      },
      {
        "layer": "Thuế GTGT",
        "cite": "Luật Thuế GTGT 48/2024/QH15 · Điều 14 khoản 1 điểm a, khoản 2, khoản 3",
        "chk": "goc",
        "body": "Thuế GTGT đầu vào của hàng hóa, dịch vụ dùng cho sản xuất, kinh doanh hàng hóa, dịch vụ chịu thuế được khấu trừ toàn bộ. Điều kiện khấu trừ gồm có hóa đơn GTGT mua hàng hóa, dịch vụ và có chứng từ thanh toán không dùng tiền mặt, trừ một số trường hợp đặc thù do Chính phủ quy định. Không đáp ứng thì không được khấu trừ.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/01/luat48.pdf"
          ]
        ]
      },
      {
        "layer": "Thuế GTGT",
        "cite": "Nghị định 174/2025/NĐ-CP · Điều 1 khoản 1, 2; Điều 2 khoản 1; Phụ lục II",
        "chk": "xn",
        "body": "Từ 01/07/2025 đến hết 31/12/2026, cơ sở nộp thuế GTGT theo phương pháp khấu trừ áp dụng thuế suất 8% cho hàng đang chịu 10%, trừ nhóm ở Phụ lục I và hàng chịu thuế tiêu thụ đặc biệt ở Phụ lục II. Phụ lục II, phần II (từ 01/01/2026 đến hết 31/12/2026) nêu thuốc lá, rượu, bia và nước giải khát có hàm lượng đường trên 5g/100ml. Hóa đơn ghi thuế suất “8%” cho hàng được giảm.",
        "xn": "AI suy ra từ nhiều văn bản: (1) nếu không có văn bản gia hạn thì hàng giao từ 01/01/2027 tính 10% (Điều 9 khoản 3 Luật 48/2024); AI chưa thấy văn bản gia hạn; (2) AI chưa đối chiếu Luật Thuế tiêu thụ đặc biệt 66/2025/QH15 nên chưa chắc từng sản phẩm đồ uống có thuộc Phụ lục II không. Cần tư vấn thuế xác nhận từng mặt hàng.",
        "nguon": [
          [
            "vanban.chinhphu.vn",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=214310"
          ]
        ]
      },
      {
        "layer": "Hóa đơn",
        "cite": "Nghị định 254/2026/NĐ-CP · Điều 4 khoản 1 và Phụ lục (Công báo số 402, trang 113)",
        "chk": "goc",
        "body": "Vẫn phải lập hóa đơn điện tử giao cho người mua, kể cả với hàng khuyến mại, quảng cáo, hàng mẫu và hàng cho, biếu, tặng, trao đổi. Hàng khuyến mại đúng pháp luật thương mại và hàng cho, biếu, tặng phù hợp quy định pháp luật được lập hóa đơn tổng hợp theo tháng hoặc quý, cùng kỳ khai thuế GTGT. Người bán phải lưu danh sách chi tiết và hồ sơ liên quan; khách yêu cầu thì lập hóa đơn từng giao dịch. Hóa đơn ghi rõ “kèm theo bảng kê số …”.",
        "quote": "“Đối với hàng hóa, dịch vụ khuyến mại theo quy định của pháp luật về thương mại; hàng hóa, dịch vụ cho, biếu, tặng phù hợp với quy định của pháp luật, doanh nghiệp được lập hóa đơn tổng hợp cho các giao dịch phát sinh trong tháng, quý phù hợp với kỳ khai thuế giá trị gia tăng của tổ chức, cá nhân bán hàng hóa.”",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ]
        ]
      },
      {
        "layer": "Hóa đơn",
        "cite": "Nghị định 254/2026/NĐ-CP · Điều 9 khoản 1 và khoản 3 (thời điểm lập hóa đơn)",
        "chk": "goc",
        "body": "Thời điểm lập hóa đơn khi bán hàng hóa là lúc chuyển giao quyền sở hữu hoặc quyền sử dụng hàng cho người mua, không phân biệt đã thu tiền hay chưa. Giao hàng nhiều lần thì mỗi lần giao đều phải lập hóa đơn cho phần hàng giao tương ứng.",
        "ghi": "AI hiểu quy tắc này áp dụng cả cho hàng khuyến mại, cho, biếu, tặng vì Điều 4 khoản 1 bắt lập hóa đơn cho cả các trường hợp đó. Văn bản không có dòng riêng về thời điểm lập hóa đơn của hàng thưởng.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ]
        ]
      },
      {
        "layer": "Hóa đơn",
        "cite": "Thông tư 91/2026/TT-BTC · Điều 10 khoản 5 điểm b",
        "chk": "goc",
        "body": "Khi chiết khấu thương mại căn cứ vào số lượng, doanh số, số tiền chiết khấu của hàng đã bán được tính điều chỉnh trên hóa đơn của lần mua cuối cùng hoặc kỳ tiếp sau, không vượt quá giá trị hàng ghi trên hóa đơn đó. Hoặc lập hóa đơn điều chỉnh kèm bảng kê số hóa đơn cần điều chỉnh, số tiền, tiền thuế điều chỉnh. Bảng kê lưu tại đơn vị và xuất trình khi cơ quan thuế yêu cầu.",
        "ghi": "AI thấy điểm này chỉ nói chiết khấu căn cứ vào số lượng, doanh số; không nói đến khoản thưởng gắn với tiêu chuẩn trưng bày.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-91-2026-tt-btc-470171/67424.htm"
          ]
        ]
      },
      {
        "layer": "Chứng từ thanh toán",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 26 (đoạn đầu), khoản 2 điểm a và điểm đ",
        "chk": "goc",
        "body": "Cơ sở kinh doanh phải có chứng từ thanh toán không dùng tiền mặt cho hàng hóa, dịch vụ mua vào từ 05 triệu đồng trở lên (đã gồm thuế GTGT). Mua vào theo phương thức thanh toán bù trừ giữa giá trị hàng hóa, dịch vụ mua vào với giá trị hàng hóa, dịch vụ bán ra, ghi cụ thể trong hợp đồng, thì phải có biên bản đối chiếu số liệu và xác nhận giữa hai bên về việc bù trừ. Phần còn lại thanh toán bằng tiền từ 05 triệu đồng trở lên thì chỉ được khấu trừ thuế khi có chứng từ thanh toán không dùng tiền mặt.",
        "ghi": "Điều này viết cho điều kiện khấu trừ thuế GTGT đầu vào. Nghị định 320/2025 (Điều 9 khoản 1 điểm c) viết: “Chứng từ thanh toán không dùng tiền mặt thực hiện theo quy định của các văn bản pháp luật về thuế giá trị gia tăng”. AI hiểu dẫn chiếu này gồm cả các trường hợp đặc thù ở khoản 2 Điều 26 (như bù trừ); văn bản không nói thẳng. Nghị định 144/2026 (Điều 4) chỉ sửa điểm g khoản 2, không sửa điểm a và đ mà dòng này dẫn.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNDN",
        "cite": "Luật Thuế TNDN 67/2025/QH15 · Điều 9 khoản 1 và khoản 2 điểm a, b, m",
        "chk": "goc",
        "body": "Doanh nghiệp được trừ khoản chi khi đáp ứng đủ điều kiện, trong đó có khoản chi thực tế phát sinh liên quan đến hoạt động sản xuất, kinh doanh (điểm a) và khoản chi có đủ hóa đơn, chứng từ thanh toán không dùng tiền mặt, trừ các trường hợp đặc thù do Chính phủ quy định (điểm c). Không được trừ khoản chi không đáp ứng điều kiện, tiền phạt vi phạm hành chính, khoản chi không tương ứng với doanh thu tính thuế (trừ các khoản chi ở điểm b khoản 1) và khoản chi không đáp ứng điều kiện chi theo pháp luật chuyên ngành.",
        "ghi": "Đã so bản hợp nhất 113/VBHN-VPQH (20/05/2026) với bản gốc: Điều 9 không có chú thích sửa. Trang đầu bản hợp nhất ghi nhầm hiệu lực Luật 67 là 01/10/2026; Điều 19 của Luật ghi 01/10/2025, dùng mốc này.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/luat-so-67-2025-qh15-45557.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNDN",
        "cite": "Nghị định 320/2025/NĐ-CP · Điều 10 khoản 12",
        "chk": "goc",
        "body": "Thuế GTGT đầu vào đã được khấu trừ và thuế GTGT nộp theo phương pháp khấu trừ là khoản chi không được trừ khi tính thuế TNDN. Phần thuế GTGT nộp theo phương pháp khấu trừ này không bao gồm thuế GTGT đầu ra của hàng biếu, hàng tặng không thu tiền phục vụ hoạt động sản xuất, kinh doanh của doanh nghiệp.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-320-2025-nd-cp-46841.htm"
          ]
        ],
        "ghi": "AI đã dò chú thích của bản hợp nhất 19/VBHN-BTC (Công báo số 338): Nghị định 141/2026 (hiệu lực 01/01/2026) và Quyết định 517/QĐ-BTC không có chú thích sửa Điều 9 và Điều 10."
      },
      {
        "layer": "Thay đổi mới",
        "tone": "warn",
        "cite": "Nghị định 239/2026/NĐ-CP · Điều 10, khoản 1 và 2 Điều 11, Điều 12 (hiệu lực 26/06/2026)",
        "chk": "goc",
        "body": "Điều 6 và Điều 7 của Nghị định 81/2018 (bản đã được Nghị định 128/2024 sửa) bị bãi bỏ (khoản 1 Điều 11). Khoản 5 Điều 10 và điểm c khoản 4 Điều 19 cũng bị bãi bỏ (khoản 2 Điều 11). Điều 10 sửa điểm b khoản 1 Điều 32 Nghị định 81: Bộ Công Thương quy định cụ thể hạn mức tối đa về giá trị hàng dùng để khuyến mại và mức giảm giá tối đa. Điều 12: có hiệu lực từ ngày ký (khoản 1); bãi bỏ Điều 14 Mục 2 Chương IV Nghị định 146/2025 (khoản 2). Điều 1 (sửa Điều 5) và Điều 4 (sửa Điều 17) xem hai dòng riêng ở trên.",
        "quote": "“1. Bãi bỏ Điều 6, Điều 7 Nghị định số 81/2018/NĐ-CP đã được sửa đổi, bổ sung theo điểm a và điểm b khoản 1, khoản 2 Điều 1 Nghị định số 128/2024/NĐ-CP. 2. Bãi bỏ khoản 5 Điều 10 và điểm c khoản 4 Điều 19 Nghị định số 81/2018/NĐ-CP.”",
        "ghi": "Bản sửa năm 2024 (Nghị định 128, hiệu lực 01/12/2024) đặt hạn mức 50% và mức 100% cho khuyến mại tập trung; Thông tư 39/2025 đặt các mức tương tự (50%; 100% với khuyến mại tập trung). Hạn mức hiện hành xem dòng Thông tư 39/2025/TT-BCT; cần tra lại vì Nghị định 239 giao Bộ Công Thương quy định cụ thể.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-239-2026-nd-cp-469871.htm"
          ],
          [
            "Bản hợp nhất",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-55-vbhn-bct-469977.htm"
          ],
          [
            "Bản cũ 2018",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-81-2018-nd-cp-26570.htm"
          ],
          [
            "vanban.chinhphu.vn",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=218591"
          ]
        ]
      },
      {
        "layer": "Thay đổi mới",
        "tone": "warn",
        "cite": "Nghị quyết 204/2025/QH15 · Điều 1 khoản 1 và Điều 2 (chép trong chú thích 5 và 9 của 12/VBHN-VPQH)",
        "chk": "goc",
        "body": "Giảm 2% thuế suất GTGT cho các nhóm hàng hóa, dịch vụ thuộc khoản 3 Điều 9 Luật Thuế GTGT (còn 8%), trừ một số nhóm, trong đó có sản phẩm hàng hóa và dịch vụ chịu thuế tiêu thụ đặc biệt (trừ xăng). Hiệu lực từ 01/07/2025 đến hết 31/12/2026.",
        "ghi": "Bản Nghị quyết trên datafiles chỉ có ảnh quét; chữ lấy từ chú thích của bản hợp nhất 12/VBHN-VPQH (06/02/2026). AI chưa xét từng mặt hàng đồ uống thuộc nhóm được giảm hay nhóm loại trừ, và chưa thấy văn bản gia hạn sau 31/12/2026. AI hiểu nếu không gia hạn thì hàng giao từ 01/01/2027 tính 10% (Điều 9 khoản 3 Luật 48/2024); xem dòng Nghị định 174/2025.",
        "nguon": [
          [
            "Bản hợp nhất 12/VBHN-VPQH",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/02/12-vbhn-vpqh.pdf"
          ],
          [
            "Nghị quyết 204/2025/QH15 (ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/204-qh15.signed.pdf"
          ]
        ]
      },
      {
        "layer": "Câu hỏi mở",
        "tone": "warn",
        "cite": "Đối tượng hưởng khuyến mại: nhà phân phối có là “khách hàng” không",
        "chk": "xn",
        "body": "Luật Thương mại định nghĩa khuyến mại là dành lợi ích cho “khách hàng”. Nghị định 81 cho phép thương nhân khuyến mại thông qua các thương nhân phân phối, và nội dung thông báo (Điều 17 khoản 5, nay chỉ áp dụng cho hình thức phiếu dự thi theo Điều 12) nêu “khách hàng của chương trình khuyến mại (đối tượng hưởng khuyến mại)”. AI chưa thấy điều nào nói rõ nhà phân phối nhận thưởng có là đối tượng hưởng khuyến mại hay không.",
        "xn": "Cần pháp chế xác nhận nhà phân phối là bên mua để bán lại (Điều 3 khoản 8 Luật Thương mại) hay đại lý (Điều 166), và có tính là “khách hàng” của chương trình khuyến mại hay không.",
        "nguon": [
          [
            "Công báo (Luật Thương mại)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ],
          [
            "Công báo (55/VBHN-BCT)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-55-vbhn-bct-469977.htm"
          ]
        ]
      }
    ],
    "xl": {
      "intro": "Luật không xếp loại sẵn khoản thưởng này. Mỗi cách xếp dưới đây kéo theo hệ quả thuế khác nhau; cách nào đúng tùy hợp đồng và thực chất nghiệp vụ.",
      "cot": [
        "Cách xếp loại",
        "Khi nào đúng",
        "Thuế GTGT đầu ra",
        "Hóa đơn",
        "Chi phí được trừ TNDN"
      ],
      "bang": [
        [
          "Khuyến mại theo Luật Thương mại",
          "Dành lợi ích cho khách hàng theo hình thức ở Điều 92: tặng hàng (khoản 2) hoặc khách hàng thường xuyên (khoản 7, tặng thưởng căn cứ số lượng hoặc trị giá mua). Luật không nói NPP có là “khách hàng” hay không. (Điều 88 khoản 1, Điều 92 Luật Thương mại)",
          "Giá tính thuế bằng 0 nếu đúng quy định khuyến mại của pháp luật thương mại; nếu không đúng thì tính như hàng biếu, tặng, cho. (Điều 7 khoản 1 điểm c Luật 48/2024; Điều 6 khoản 2 Nghị định 181/2025)",
          "Vẫn lập hóa đơn điện tử; được lập hóa đơn tổng hợp theo tháng hoặc quý kèm bảng kê; khách yêu cầu thì lập từng giao dịch. (Điều 4 khoản 1 và Phụ lục Nghị định 254/2026)",
          "Phải thực tế, có hóa đơn, chứng từ, tương ứng doanh thu (trừ một số khoản luật liệt kê), đúng điều kiện chi theo pháp luật chuyên ngành. AI chưa chắc hạn mức khuyến mại có là “mức chi” đó. (Điều 9 khoản 1, Điều 10 khoản 22, 23 Nghị định 320/2025)"
        ],
        [
          "Chiết khấu thương mại",
          "Khoản giảm trừ căn cứ vào số lượng, doanh số NPP đã mua. Văn bản đã đọc chỉ nêu tiêu chí số lượng, doanh số. (Điều 10 khoản 5 điểm b Thông tư 91/2026)",
          "Giá tính thuế là giá bán đã trừ chiết khấu thương mại, chưa có thuế GTGT. (Điều 14 khoản 2 Nghị định 181/2025)",
          "Điều chỉnh trên hóa đơn lần mua cuối hoặc kỳ sau, hoặc lập hóa đơn điều chỉnh kèm bảng kê; ghi rõ chiết khấu trên hóa đơn. (Điều 10 khoản 5 điểm b Thông tư 91/2026; Điều 10 khoản 1 điểm k Nghị định 254/2026)",
          "Văn bản TNDN đã đọc không nhắc chiết khấu thương mại của bên bán. AI hiểu là giảm giá bán, không phải khoản chi riêng, cần xác nhận. (Điều 9 khoản 1 Nghị định 320/2025)"
        ],
        [
          "Trả tiền dịch vụ trưng bày do NPP cung cấp (đổi hàng lấy dịch vụ)",
          "Doanh nghiệp thuê NPP trưng bày theo hợp đồng văn bản; NPP cung cấp dịch vụ và nhận thù lao, trả bằng hàng. Luật không nêu hình thức trả thù lao. (Điều 119, 124, 126 khoản 3 Luật Thương mại)",
          "Hàng đưa đi để trao đổi tính thuế theo giá hàng hóa cùng loại hoặc tương đương tại thời điểm trao đổi. (Điều 7 khoản 1 điểm c Luật 48/2024; Điều 6 khoản 1 Nghị định 181/2025)",
          "Doanh nghiệp lập hóa đơn cho hàng trao đổi; hóa đơn dịch vụ của NPP là chứng từ đầu vào. (Điều 4 khoản 1 Nghị định 254/2026; Điều 14 khoản 2 Luật 48/2024; Điều 9 khoản 1 Nghị định 320/2025)",
          "Phải thực tế, có hóa đơn; từ 05 triệu đồng cần chứng từ thanh toán không dùng tiền mặt theo quy định về thuế GTGT. AI hiểu biên bản bù trừ khi trả bằng hàng cũng dùng được. (Điều 9 khoản 1 Nghị định 320/2025; Điều 26 khoản 2 điểm a Nghị định 181/2025)"
        ],
        [
          "Hàng biếu, tặng, cho",
          "Tặng hàng không nhằm xúc tiến mua bán, không phải khuyến mại hợp lệ, không trả công dịch vụ; cũng là chỗ rơi về nếu khuyến mại sai quy định. AI hiểu ranh giới là mục đích, không phải việc có kèm mua hàng. (Điều 6 khoản 1, 2 Nghị định 181/2025)",
          "Giá tính thuế là giá hàng cùng loại hoặc tương đương tại thời điểm tặng; thuế đầu vào của hàng đem tặng vẫn được khấu trừ. (Điều 6 khoản 1, Điều 23 khoản 7 Nghị định 181/2025)",
          "Vẫn lập hóa đơn; được lập hóa đơn tổng hợp theo tháng hoặc quý kèm bảng kê nếu phù hợp quy định pháp luật; khách yêu cầu thì lập từng giao dịch. (Điều 4 khoản 1 và Phụ lục Nghị định 254/2026)",
          "Thuế GTGT đầu ra của hàng biếu, tặng không thu tiền phục vụ kinh doanh không bị loại khỏi chi phí; khoản chi vẫn phải thực tế, có hóa đơn, tương ứng doanh thu. (Điều 10 khoản 12 Nghị định 320/2025; Điều 9 Luật 67/2025)"
        ]
      ],
      "xn": "AI suy ra bảng này từ nhiều văn bản. Luật không định nghĩa “chiết khấu thương mại”, “hàng biếu, tặng” cho trường hợp này và không có điều riêng về thưởng trưng bày; ranh giới giữa bốn cách do hợp đồng và thực chất nghiệp vụ quyết định. Ba chỗ AI chưa chắc: NPP có là “khách hàng” được hưởng khuyến mại không; hạn mức khuyến mại có là “mức chi theo pháp luật chuyên ngành” không; biên bản bù trừ hàng với dịch vụ có dùng được làm chứng từ thanh toán cho chi phí TNDN không (Nghị định 320 dẫn sang quy định thuế GTGT, AI hiểu là có, văn bản không nói riêng). Cần kế toán trưởng hoặc tư vấn thuế xác nhận theo hợp đồng thực tế."
    },
    "ct": [
      {
        "id": "hop-dong-thuong",
        "text": "Nên có (AI đề xuất, luật không bắt buộc): hợp đồng hoặc phụ lục với NPP ghi tiêu chuẩn trưng bày, kỳ xét thưởng, loại và số lượng hàng thưởng, và cách xếp khoản thưởng (khuyến mại, chiết khấu hay trả tiền dịch vụ).",
        "cite": "Lý do: để chứng minh khoản chi thực tế phát sinh, liên quan đến hoạt động sản xuất, kinh doanh (Điều 9 khoản 1 điểm a Luật 67/2025/QH15)."
      },
      {
        "id": "hop-dong-dich-vu",
        "text": "Nếu xếp là trả tiền dịch vụ trưng bày do NPP cung cấp: hợp đồng dịch vụ trưng bày lập thành văn bản hoặc hình thức khác có giá trị pháp lý tương đương.",
        "cite": "Luật Thương mại 36/2005/QH11 · Điều 124"
      },
      {
        "id": "thong-bao-khuyen-mai",
        "text": "Nếu xếp là khuyến mại: thông báo công khai đủ các nội dung ở Điều 97 khoản 1: tên chương trình; giá bán hàng và chi phí giao hàng; tên, địa chỉ, số điện thoại thương nhân; thời gian, địa bàn; điều kiện kèm theo. Thêm giá bán hàng được tặng (khoản 2 điểm a).",
        "cite": "Luật Thương mại 36/2005/QH11 · Điều 97 khoản 1 và khoản 2 điểm a"
      },
      {
        "id": "mien-thu-tuc-tang-hang",
        "text": "Tặng hàng (Điều 9 Nghị định 81) không phải thực hiện thủ tục thông báo với Sở Công Thương và không phải báo cáo kết quả. Thủ tục thông báo áp dụng cho hình thức phiếu dự thi (Điều 12); đăng ký áp dụng cho hình thức may rủi (Điều 13) và hình thức khác (khoản 9 Điều 92).",
        "cite": "55/VBHN-BCT (Nghị định 81/2018) · Điều 17 khoản 1, khoản 2 điểm a; Điều 19 khoản 1; Điều 21 khoản 2 điểm b"
      },
      {
        "id": "hoa-don-hang-thuong",
        "text": "Hóa đơn điện tử giao cho NPP cho hàng thưởng, lập khi chuyển giao quyền sở hữu hoặc sử dụng hàng. Hàng khuyến mại, cho, biếu, tặng đúng quy định được lập hóa đơn tổng hợp theo tháng hoặc quý; khách yêu cầu thì lập hóa đơn từng giao dịch.",
        "cite": "Nghị định 254/2026/NĐ-CP · Điều 4 khoản 1, Điều 9 khoản 1 và Phụ lục (Công báo số 402, trang 113)"
      },
      {
        "id": "hoa-don-dau-vao",
        "text": "Hóa đơn GTGT đầu vào của hàng đem thưởng (mua ngoài hoặc tự sản xuất) để khấu trừ thuế GTGT đầu vào.",
        "cite": "Luật Thuế GTGT 48/2024/QH15 · Điều 14 khoản 2 điểm a; Nghị định 181/2025/NĐ-CP · Điều 23 khoản 7"
      },
      {
        "id": "chung-tu-thanh-toan",
        "text": "Chứng từ thanh toán không dùng tiền mặt cho hàng hóa, dịch vụ mua vào từ 05 triệu đồng trở lên: để khấu trừ GTGT đầu vào (từ 01/07/2025) và để tính chi phí được trừ TNDN (từ 15/12/2025, theo quy định về thuế GTGT).",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 26; Nghị định 320/2025/NĐ-CP · Điều 9 khoản 1 điểm c"
      },
      {
        "id": "bien-ban-bu-tru",
        "text": "Nếu hợp đồng cho thanh toán bù trừ hàng với dịch vụ trưng bày: biên bản đối chiếu số liệu và xác nhận giữa hai bên về việc bù trừ; bù trừ qua bên thứ ba thì biên bản ba bên.",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 26 khoản 2 điểm a (điều kiện khấu trừ thuế GTGT đầu vào)"
      },
      {
        "id": "bang-ke-chiet-khau",
        "text": "Nếu chọn lập hóa đơn điều chỉnh cho chiết khấu thương mại theo số lượng, doanh số: kèm bảng kê số hóa đơn cần điều chỉnh, số tiền, tiền thuế điều chỉnh, lưu tại đơn vị và xuất trình khi cơ quan thuế yêu cầu. Cách khác là điều chỉnh trên hóa đơn lần mua cuối hoặc kỳ sau.",
        "cite": "Thông tư 91/2026/TT-BTC · Điều 10 khoản 5 điểm b"
      },
      {
        "id": "the-khach-hang-thuong-xuyen",
        "text": "Chỉ khi thưởng căn cứ số lượng hoặc trị giá mua (khách hàng thường xuyên): xác nhận kịp thời, chính xác sự tham gia của NPP; thẻ hoặc phiếu ghi thông tin khách, điều kiện ghi nhận, số lượng hoặc trị giá hàng mua. Thiếu thì phạt 5 đến 10 triệu đồng (AI chưa chắc áp cho tổ chức hay cá nhân).",
        "cite": "55/VBHN-BCT (Nghị định 81/2018) · Điều 14 khoản 1, 2; Nghị định 98/2020/NĐ-CP (03/VBHN-BCT) · Điều 33 khoản 1 điểm g, h"
      },
      {
        "id": "thue-suat-hang-thuong",
        "text": "AI đề xuất: kiểm thuế suất ghi trên hóa đơn từng mặt hàng thưởng. Hàng thuộc diện giảm ghi “8%” (đến hết 31/12/2026); hàng chịu thuế tiêu thụ đặc biệt không được giảm. Hàng giao từ 01/01/2027: AI chưa thấy văn bản gia hạn, nên theo thuế suất 10% trừ khi có văn bản mới.",
        "cite": "Nghị định 174/2025/NĐ-CP · Điều 1 khoản 1, khoản 3 điểm a, Điều 2 khoản 1; Luật Thuế GTGT 48/2024/QH15 · Điều 9 khoản 3"
      }
    ],
    "rr": [
      {
        "id": "khong-lap-hoa-don",
        "muc": "cao",
        "rui": "Giao hàng thưởng cho NPP mà không lập hóa đơn.",
        "phat": "Hàng khuyến mại, cho, biếu, tặng, trao đổi: 01 số hóa đơn cảnh cáo; 02 đến dưới 10 số: 1.000.000 đến 2.000.000 đồng; 10 đến dưới 50 số: 2.000.000 đến 10.000.000 đồng; 50 đến dưới 100 số: 10.000.000 đến 30.000.000 đồng; từ 100 số: 30.000.000 đến 50.000.000 đồng. Đây là mức của tổ chức (Điều 7 khoản 4 điểm a); cá nhân và hộ kinh doanh bằng một nửa (Điều 5 khoản 5). Thời hiệu 02 năm, tính từ ngày phát hiện vì là hành vi đang thực hiện (Điều 8 khoản 1).",
        "cite": "Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 24 khoản 3; Điều 5 khoản 5; Điều 7 khoản 4 điểm a; Điều 8 khoản 1",
        "chk": "xn",
        "xn": "AI chưa chắc hàng thưởng thuộc nhóm “khuyến mại, cho, biếu, tặng” hay nhóm “bán hàng hóa”. Nếu là bán hàng, khung phạt cùng khoản cao hơn (từ 50 số hóa đơn trở lên: 60.000.000 đến 80.000.000 đồng, điểm e). Cách xếp loại do hợp đồng và thực chất quyết định; cần kế toán trưởng hoặc tư vấn thuế xác nhận.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ]
      },
      {
        "id": "lap-hoa-don-tre",
        "muc": "vua",
        "rui": "Lập hóa đơn cho hàng thưởng không đúng thời điểm.",
        "phat": "Hàng khuyến mại, cho, biếu, tặng, trao đổi: 01 số hóa đơn cảnh cáo; 02 đến dưới 10 số: 500.000 đến 1.500.000 đồng; 10 đến dưới 50 số: 2.000.000 đến 5.000.000 đồng; 50 đến dưới 100 số: 5.000.000 đến 15.000.000 đồng; từ 100 số: 15.000.000 đến 30.000.000 đồng. Đây là mức của tổ chức (Điều 7 khoản 4 điểm a); cá nhân và hộ kinh doanh bằng một nửa (Điều 5 khoản 5). Thời hiệu 02 năm, tính từ ngày chấm dứt hành vi vì là hành vi đã kết thúc (Điều 8 khoản 1).",
        "cite": "Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 24 khoản 2; Điều 5 khoản 5; Điều 7 khoản 4 điểm a; Điều 8 khoản 1; Nghị định 254/2026/NĐ-CP · Điều 9 khoản 1",
        "chk": "xn",
        "xn": "AI chưa chắc hàng thưởng thuộc nhóm “khuyến mại, cho, biếu, tặng” hay nhóm “bán hàng hóa”. Nếu là bán hàng, khung phạt cùng khoản cao hơn (từ 100 số hóa đơn trở lên: 50.000.000 đến 70.000.000 đồng, điểm g). Thời điểm lập đúng xem dòng Nghị định 254/2026 Điều 9. Cần người có chuyên môn xác nhận.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ]
      },
      {
        "id": "khong-lap-khong-khai-tron-thue",
        "muc": "cao",
        "rui": "Giao hàng thưởng không lập hóa đơn và cũng không khai thuế cho giá trị hàng đã giao.",
        "phat": "Không lập hóa đơn khi bán hàng hóa, dịch vụ mà chưa khai thuế vào kỳ tương ứng có thể bị coi là trốn thuế: phạt từ 1 đến 3 lần số thuế trốn, kèm buộc nộp đủ thuế trốn (Điều 17 khoản 1 điểm c, khoản 2 đến 6; Điều 7 khoản 1 điểm b). Mức theo tỷ lệ này không nhân đôi cho tổ chức (Điều 5 khoản 5). Thời hiệu 05 năm (Điều 8 khoản 2 điểm b).",
        "cite": "Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 17 khoản 1 điểm c; Điều 7 khoản 1 điểm b; Điều 8 khoản 2 điểm b",
        "chk": "xn",
        "xn": "AI áp Điều 17 vào hàng thưởng. Điểm c chỉ nói “bán hàng hóa, dịch vụ”, không nói hàng khuyến mại, biếu, tặng; chỉ xét nếu khoản thưởng bị xếp là bán hàng. Cần người có chuyên môn xác nhận.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ]
      },
      {
        "id": "khai-thieu-gtgt-dau-ra",
        "muc": "cao",
        "rui": "Xếp thưởng là khuyến mại (giá tính thuế bằng 0) nhưng thực chất là biếu, tặng hoặc trao đổi, nên khai thiếu thuế GTGT đầu ra.",
        "phat": "Phạt 20% số tiền thuế khai thiếu khi khai sai căn cứ tính thuế mà nghiệp vụ đã được phản ánh đầy đủ trên sổ kế toán, hóa đơn, chứng từ hợp pháp; kèm buộc nộp đủ thuế thiếu và tiền chậm nộp. Mức này không nhân đôi cho tổ chức (Điều 5 khoản 5). Thời hiệu khai sai dẫn đến thiếu thuế là 05 năm (Điều 8 khoản 2 điểm b).",
        "cite": "Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 16 khoản 1 điểm a, khoản 2; Điều 5 khoản 5; Điều 8 khoản 2 điểm b",
        "chk": "xn",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ],
        "xn": "AI áp Điều 16 khoản 1 điểm a vào tình huống xếp thưởng sai loại. Điểm a chỉ áp khi nghiệp vụ đã được phản ánh đầy đủ trên sổ kế toán, hóa đơn, chứng từ hợp pháp; nếu không, có thể xét Điều 17 (trốn thuế). Cần người có chuyên môn xác nhận."
      },
      {
        "id": "chi-phi-bi-loai",
        "muc": "cao",
        "rui": "Khoản thưởng bị loại khỏi chi phí được trừ khi tính thuế TNDN (thiếu hóa đơn, chứng từ; không tương ứng doanh thu; không đúng điều kiện chi).",
        "phat": "Khoản chi không đáp ứng điều kiện (thiếu hóa đơn, chứng từ; không tương ứng doanh thu, trừ các khoản chi ở điểm b khoản 1 Điều 9 Luật 67 và điểm i khoản 2 Điều 9 Nghị định 320; không đúng điều kiện chi theo pháp luật chuyên ngành) không được trừ khi xác định thu nhập chịu thuế. Tiền phạt vi phạm hành chính cũng không được trừ. Nếu vì vậy khai thiếu thuế, bị buộc nộp đủ thuế thiếu và tiền chậm nộp.",
        "cite": "Luật 67/2025/QH15 · Điều 9 khoản 2 điểm a, b, m; Nghị định 320/2025/NĐ-CP · Điều 10 khoản 22; Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 16 khoản 2 điểm a",
        "chk": "xn",
        "nguon": [
          [
            "Công báo (Luật 67/2025)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-67-2025-qh15-45557.htm"
          ],
          [
            "Công báo (Nghị định 320/2025)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-320-2025-nd-cp-46841.htm"
          ],
          [
            "Cổng TTĐT Chính phủ (VBHN 27/2026)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ],
        "xn": "AI áp các điều kiện chi vào khoản thưởng; văn bản không nói riêng về thưởng trưng bày. Khoản thưởng có bị loại hay không tùy hồ sơ cụ thể (hóa đơn, chứng từ, hợp đồng). Cần người có chuyên môn xác nhận."
      },
      {
        "id": "sai-quy-dinh-khuyen-mai",
        "muc": "vua",
        "rui": "Làm khuyến mại sai quy định thương mại: không thông báo hoặc đăng ký khi thuộc diện phải làm, không báo cáo kết quả khi phải báo cáo, hoặc vượt hạn mức giá trị hàng khuyến mại.",
        "phat": "Phạt 10.000.000 đến 20.000.000 đồng với hành vi không thông báo hoặc không đăng ký theo quy định (điểm c), không báo cáo kết quả (điểm d), hoặc vượt hạn mức tối đa về giá trị hàng dùng để khuyến mại (điểm e), khoản 2 Điều 33. Tặng hàng thuộc nhóm không phải thông báo và không phải báo cáo kết quả (Điều 17 khoản 2 điểm a, Điều 21 khoản 2 điểm b Nghị định 81). AI hiểu mức ở Điều 33 không nhân đôi cho tổ chức; văn bản không nói thẳng.",
        "cite": "Nghị định 98/2020/NĐ-CP (03/VBHN-BCT) · Điều 33 khoản 2 điểm c, d, e; Điều 4 khoản 4 điểm b; 55/VBHN-BCT · Điều 17 khoản 2, Điều 21 khoản 2 điểm b",
        "chk": "xn",
        "xn": "Văn bản không nói thẳng mức ở Điều 33 áp cho cá nhân hay tổ chức; Điều 4 khoản 4 điểm b chỉ loại Điều 33 khỏi câu “mức phạt tiền quy định tại Chương II là mức áp dụng đối với cá nhân”. AI chưa thể chắc mức áp cho doanh nghiệp. Cần người có chuyên môn xác nhận.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-03-vbhn-bct-44925.htm"
          ],
          [
            "Bản hợp nhất 55/VBHN-BCT",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-55-vbhn-bct-469977.htm"
          ]
        ]
      },
      {
        "id": "khuyen-mai-ruou-bia",
        "muc": "vua",
        "rui": "Dùng rượu, bia hoặc thuốc lá làm hàng thưởng khuyến mại khi luật cấm.",
        "phat": "Phạt 20.000.000 đến 30.000.000 đồng với hành vi khuyến mại cho rượu, thuốc lá (điểm a) hoặc dùng rượu, thuốc lá làm hàng khuyến mại (điểm b), khoản 3 Điều 33; có thể bị tịch thu tang vật (khoản 5). Luật Thương mại cấm khuyến mại rượu, bia cho người dưới 18 tuổi và cấm dùng thuốc lá, rượu, bia từ 15 độ trở lên để khuyến mại (Điều 100 khoản 3, 4). Nghị định 81 loại “rượu” khỏi hàng khuyến mại (Điều 5 khoản 1).",
        "cite": "Nghị định 98/2020/NĐ-CP (03/VBHN-BCT) · Điều 33 khoản 3 điểm a, b, khoản 5; Luật Thương mại 36/2005/QH11 · Điều 100 khoản 3, 4; 55/VBHN-BCT · Điều 5 khoản 1",
        "chk": "xn",
        "xn": "AI chưa chắc bia dưới 15 độ cồn có nằm trong chữ “rượu” của Điều 33 Nghị định 98 và Điều 5 Nghị định 81 hay không: các điều này chỉ ghi “rượu”, còn Điều 100 Luật Thương mại ghi “rượu, bia”. Văn bản không nói thẳng mức Điều 33 áp cho tổ chức hay cá nhân. Chỉ cần xét nếu hàng thưởng là rượu, bia, thuốc lá. Cần người có chuyên môn xác nhận.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-03-vbhn-bct-44925.htm"
          ],
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ],
          [
            "Bản hợp nhất 55/VBHN-BCT",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-55-vbhn-bct-469977.htm"
          ]
        ]
      },
      {
        "id": "thoi-hieu-xu-phat-khuyen-mai",
        "muc": "thap",
        "rui": "Chương trình khuyến mại, thưởng đã làm từ trước vẫn có thể bị xử phạt nếu còn thời hiệu.",
        "phat": "AI không thấy điều riêng về thời hiệu trong bản hợp nhất 03/VBHN-BCT. Luật Xử lý vi phạm hành chính (bản hợp nhất 171/2026) Điều 6 khoản 1 điểm a: thời hiệu xử phạt chung là 01 năm; riêng một số lĩnh vực, trong đó có hóa đơn và “sản xuất, xuất khẩu, nhập khẩu, kinh doanh hàng hóa”, là 02 năm. Thời hiệu về hóa đơn theo Nghị định 125 là 02 năm (Điều 8 khoản 1).",
        "cite": "Luật Xử lý vi phạm hành chính (171/2026/VBHN-LQ-VPQH) · Điều 6 khoản 1 điểm a; Nghị định 125/2020/NĐ-CP · Điều 8 khoản 1",
        "chk": "xn",
        "xn": "AI chưa kết luận được vi phạm về khuyến mại thuộc nhóm 01 năm hay 02 năm: Luật không nêu riêng “khuyến mại”, chỉ nêu “kinh doanh hàng hóa”. Cần pháp chế xác nhận.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/10/171-vbhn-vpqh.signed.pdf"
          ],
          [
            "Cổng TTĐT Chính phủ (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ]
      }
    ],
    "ls": [
      {
        "ngay": "01/01/2006",
        "vb": "Luật Thương mại 36/2005/QH11",
        "chk": "goc",
        "noi": "Có hiệu lực. Luật gốc về khuyến mại và dịch vụ trưng bày. Luật 75/2025/QH15 (hiệu lực 01/01/2026) bãi bỏ các điều về quảng cáo thương mại (Điều 102 đến 116).",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ]
        ]
      },
      {
        "ngay": "15/07/2018",
        "vb": "Nghị định 81/2018/NĐ-CP",
        "chk": "goc",
        "noi": "Có hiệu lực. Quy định chi tiết Luật Thương mại về hoạt động xúc tiến thương mại; sau đó được sửa bởi Nghị định 17/2020 (hiệu lực 22/03/2020), Nghị định 128/2024 (hiệu lực 01/12/2024) và Nghị định 239/2026 (hiệu lực 26/06/2026).",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-55-vbhn-bct-469977.htm"
          ]
        ]
      },
      {
        "ngay": "15/10/2020",
        "vb": "Nghị định 98/2020/NĐ-CP",
        "chk": "goc",
        "noi": "Có hiệu lực. Xử phạt vi phạm hành chính trong hoạt động thương mại: Điều 33 phạt vi phạm về khuyến mại, Điều 34 phạt vi phạm về trưng bày. Sau đó được sửa bởi Nghị định 17/2022 và Nghị định 24/2025.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-03-vbhn-bct-44925.htm"
          ]
        ]
      },
      {
        "ngay": "05/12/2020",
        "vb": "Nghị định 125/2020/NĐ-CP",
        "chk": "goc",
        "noi": "Có hiệu lực. Xử phạt vi phạm hành chính về thuế, hóa đơn, trong đó Điều 24 phạt không lập, lập không đúng thời điểm hóa đơn cho hàng khuyến mại, tặng, biếu. Sau đó được sửa bởi Nghị định 102/2021, 310/2025 và 291/2026.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ]
      },
      {
        "ngay": "01/12/2024",
        "vb": "Nghị định 128/2024/NĐ-CP",
        "noi": "Có hiệu lực. Sửa Nghị định 81: Điều 6 đặt hạn mức khuyến mại 50% (khoản 1, 2) với ngoại lệ theo hình thức, khuyến mại tập trung 100%; sửa cả Điều 17 về thông báo. Điều 6, 7 sau đó bị Nghị định 239/2026 bãi bỏ.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-128-2024-nd-cp-42886.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2025",
        "vb": "Luật Thuế GTGT 48/2024/QH15",
        "chk": "goc",
        "noi": "Có hiệu lực, thay Luật Thuế GTGT 13/2008/QH12. Điều 7 khoản 1 điểm c: giá tính thuế của hàng khuyến mại theo pháp luật thương mại bằng 0. Cùng ngày Nghị quyết 204/2025/QH15 giảm 2% thuế suất (còn 8%) cho các nhóm thuộc khoản 3 Điều 9, đến hết 31/12/2026.",
        "nguon": [
          [
            "Luật 48/2024/QH15 (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/01/luat48.pdf"
          ],
          [
            "Bản hợp nhất 12/VBHN-VPQH (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/02/12-vbhn-vpqh.pdf"
          ]
        ]
      },
      {
        "ngay": "01/07/2025",
        "vb": "Nghị định 181/2025/NĐ-CP",
        "chk": "goc",
        "noi": "Có hiệu lực, thay Nghị định 209/2013 và 49/2022. Điều 6: giá tính thuế hàng biếu, tặng, khuyến mại; Điều 14 khoản 2: chiết khấu thương mại; Điều 26: chứng từ thanh toán không dùng tiền mặt từ 05 triệu đồng (trước đó 20 triệu theo Thông tư 219/2013). Được sửa bởi Nghị định 359/2025 (AI đọc ảnh quét) và 144/2026 (sửa Điều 4, điểm b khoản 1 Điều 9, khoản 2 Điều 23, điểm g khoản 2 Điều 26 và thay Phụ lục I, II).",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2025",
        "vb": "Nghị định 174/2025/NĐ-CP",
        "noi": "Có hiệu lực đến hết 31/12/2026. Hướng dẫn Nghị quyết 204/2025/QH15: thuế suất GTGT 8% cho hàng đang chịu 10%, trừ nhóm ở Phụ lục I và hàng chịu thuế tiêu thụ đặc biệt ở Phụ lục II. AI chưa thấy văn bản gia hạn sau 31/12/2026.",
        "chk": "goc",
        "nguon": [
          [
            "vanban.chinhphu.vn",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=214310"
          ]
        ]
      },
      {
        "ngay": "01/07/2025",
        "vb": "Thông tư 39/2025/TT-BCT",
        "chk": "goc",
        "noi": "Có hiệu lực. Đặt hạn mức giá trị hàng dùng để khuyến mại: không quá 50% giá bán một đơn vị hàng và không quá 50% tổng giá trị hàng được khuyến mại trong một chương trình, có ngoại lệ theo hình thức. Chương trình đang áp dụng hạn mức theo Điều 6, 7 Nghị định 81 trước ngày này tiếp tục áp dụng đến hết thời hạn (Điều 5 khoản 2).",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-39-2025-tt-bct-45278/57143.htm"
          ],
          [
            "vanban.chinhphu.vn",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=214098"
          ]
        ]
      },
      {
        "ngay": "01/10/2025",
        "vb": "Luật Thuế TNDN 67/2025/QH15",
        "chk": "goc",
        "noi": "Có hiệu lực, áp dụng từ kỳ tính thuế năm 2025, thay Luật 14/2008/QH12. Điều 9 là gốc của điều kiện khoản chi được trừ và các khoản chi không được trừ.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/luat-so-67-2025-qh15-45557.htm"
          ]
        ]
      },
      {
        "ngay": "15/12/2025",
        "vb": "Nghị định 320/2025/NĐ-CP",
        "chk": "goc",
        "noi": "Có hiệu lực từ ngày ký, áp dụng từ kỳ tính thuế năm 2025. Điều 9, Điều 10 hướng dẫn khoản chi được trừ, không được trừ; quy định chứng từ thanh toán không dùng tiền mặt áp dụng từ ngày nghị định có hiệu lực.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-320-2025-nd-cp-46841.htm"
          ]
        ]
      },
      {
        "ngay": "01/01/2026",
        "vb": "Luật 75/2025/QH15 (sửa Luật Thương mại)",
        "noi": "Có hiệu lực. Sửa khoản 2 Điều 4 Luật Thương mại: quảng cáo thương mại theo pháp luật về quảng cáo; bãi bỏ Mục 2 Chương IV (Điều 102 đến 116). Luật chỉ sửa hai điểm này, không sửa phần khuyến mại và trưng bày.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/luat-so-75-2025-qh15-45566.htm"
          ]
        ]
      },
      {
        "ngay": "16/01/2026",
        "vb": "Nghị định 310/2025/NĐ-CP",
        "chk": "goc",
        "noi": "Có hiệu lực. Sửa Nghị định 125/2020, viết lại khoản 2, khoản 3 Điều 24: phạt hóa đơn cho hàng khuyến mại, tặng, biếu tính theo số hóa đơn. Hành vi đã kết thúc trước ngày này vẫn theo mức cũ (Điều 3 khoản 1); hành vi đang thực hiện từ trước và bị phát hiện sau ngày này xét theo nghị định mới (khoản 2).",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-310-2025-nd-cp-46755/60183.htm"
          ]
        ]
      },
      {
        "ngay": "12/03/2026",
        "vb": "Thông tư 20/2026/TT-BTC",
        "noi": "Có hiệu lực, áp dụng từ kỳ tính thuế 2025; thay Thông tư 78/2014 và 96/2015. Khoản chi phát sinh trước ngày này mà Thông tư 96/2015 đã quy định cụ thể điều kiện, hồ sơ thì kỳ 2025 vẫn theo Thông tư 96/2015 (Điều 10 khoản 2); chứng từ thanh toán không dùng tiền mặt áp dụng từ ngày Nghị định 320 có hiệu lực (khoản 3).",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-20-2026-tt-btc-469144.htm"
          ]
        ]
      },
      {
        "ngay": "26/06/2026",
        "vb": "Nghị định 239/2026/NĐ-CP",
        "chk": "goc",
        "noi": "Có hiệu lực từ ngày ký. Bãi bỏ Điều 6, Điều 7 và khoản 5 Điều 10 Nghị định 81 (Điều 11); sửa Điều 5 về hàng không được khuyến mại (Điều 1) và Điều 17 về thông báo (Điều 4); giao Bộ Công Thương quy định hạn mức (Điều 10); bãi bỏ Điều 14 Mục 2 Chương IV Nghị định 146/2025 (Điều 12 khoản 2).",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-239-2026-nd-cp-469871.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2026",
        "vb": "Nghị định 254/2026/NĐ-CP, Thông tư 91/2026/TT-BTC",
        "chk": "goc",
        "noi": "Có hiệu lực. Hóa đơn điện tử, chứng từ điện tử theo quy định mới; Nghị định 123/2020, Nghị định 70/2025 và Thông tư 32/2025 hết hiệu lực. Thông tư 91 hướng dẫn điều chỉnh hóa đơn khi chiết khấu thương mại.",
        "nguon": [
          [
            "Công báo (Nghị định 254/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ],
          [
            "Công báo (Thông tư 91/2026)",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-91-2026-tt-btc-470171/67424.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2026",
        "vb": "Nghị định 252/2026/NĐ-CP",
        "noi": "Có hiệu lực. Điều 74 khoản 4: Nghị định 125/2020 (sửa bởi 102/2021 và 310/2025) tiếp tục có hiệu lực từ 01/07/2026 cho đến khi có văn bản thay thế. Nghị định 291/2026 (21/07/2026) sửa tiếp, đã gộp vào bản hợp nhất 27/2026.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"
          ],
          [
            "Cổng TTĐT Chính phủ (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ]
      }
    ]
  },
  {
    "id": "cd-phi-trung-bay",
    "name": "Phí trưng bày",
    "intro": "Doanh nghiệp trả tiền cho siêu thị hoặc chuỗi bán lẻ để có vị trí hoặc dịch vụ trưng bày; cách xếp loại khoản phí này quyết định hóa đơn, khấu trừ thuế GTGT và chi phí được trừ.",
    "rows": [
      {
        "layer": "Xếp loại",
        "cite": "Luật Thương mại 36/2005/QH11 · Điều 117, Điều 119",
        "chk": "goc",
        "body": "Trưng bày, giới thiệu hàng hóa, dịch vụ là hoạt động xúc tiến thương mại (Điều 117). Kinh doanh dịch vụ trưng bày là hoạt động thương mại, trong đó một thương nhân cung ứng dịch vụ trưng bày cho thương nhân khác (Điều 119).",
        "quote": "“Kinh doanh dịch vụ trưng bày, giới thiệu hàng hóa, dịch vụ là hoạt động thương mại, theo đó một thương nhân thực hiện cung ứng dịch vụ trưng bày, giới thiệu hàng hóa, dịch vụ cho thương nhân khác.”",
        "ghi": "Bản hợp nhất 113/VBHN-VPQH ngày 27/08/2025 không có chú thích sửa các điều này.",
        "nguon": [
          [
            "Công báo (bản hợp nhất 113/VBHN-VPQH ngày 27/08/2025)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ]
        ]
      },
      {
        "layer": "Xếp loại",
        "cite": "Luật Thương mại 36/2005/QH11 · Điều 126 khoản 3",
        "chk": "xn",
        "body": "AI không thấy văn bản nào trong bộ đã đọc định nghĩa “chiết khấu thương mại”, hay nói khoản tiền trả cho siêu thị để trưng bày là chiết khấu hay thù lao dịch vụ. Luật Thương mại chỉ nói bên thuê dịch vụ trưng bày, trừ trường hợp có thỏa thuận khác, phải trả thù lao dịch vụ và các chi phí hợp lý khác. AI nhận định: cách xếp loại do hợp đồng và thực chất nghiệp vụ quyết định.",
        "xn": "AI đã tìm trong tệp chữ Luật Thương mại các cụm “chiết khấu”, “phí trưng bày” và “siêu thị”: không thấy. Trong các tệp chữ AI đã mở để soạn trang này, “chiết khấu thương mại” chỉ có ở Nghị định 181/2025, Nghị định 254/2026 và Thông tư 91/2026, không tệp nào định nghĩa. Đây là kết quả không tìm thấy. Cần pháp chế hoặc chuyên gia thuế xác nhận theo hợp đồng thực tế.",
        "nguon": [
          [
            "Công báo (bản hợp nhất 113/VBHN-VPQH ngày 27/08/2025)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ]
        ]
      },
      {
        "layer": "Thương mại",
        "cite": "Luật Thương mại 36/2005/QH11 · Điều 124, Điều 3 khoản 15",
        "chk": "goc",
        "body": "Hợp đồng dịch vụ trưng bày phải được lập thành văn bản hoặc bằng hình thức khác có giá trị pháp lý tương đương. Các hình thức tương đương văn bản gồm điện báo, telex, fax, thông điệp dữ liệu và các hình thức khác theo quy định của pháp luật.",
        "quote": "“Hợp đồng dịch vụ trưng bày, giới thiệu hàng hóa, dịch vụ phải được lập thành văn bản hoặc bằng hình thức khác có giá trị pháp lý tương đương.”",
        "nguon": [
          [
            "Công báo (bản hợp nhất 113/VBHN-VPQH ngày 27/08/2025)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ]
        ]
      },
      {
        "layer": "Thương mại",
        "cite": "Luật Thương mại 36/2005/QH11 · Điều 125, Điều 128 khoản 1",
        "chk": "goc",
        "body": "Trừ khi hai bên thỏa thuận khác: bên thuê dịch vụ trưng bày có quyền yêu cầu thực hiện đúng hợp đồng, kiểm tra và giám sát việc thực hiện. Bên cung ứng phải thực hiện việc trưng bày theo thỏa thuận trong hợp đồng.",
        "ghi": "AI đã tìm trong tệp chữ Luật Thương mại: không có chữ “nghiệm thu”; quyền của bên thuê là kiểm tra, giám sát việc thực hiện hợp đồng.",
        "nguon": [
          [
            "Công báo (bản hợp nhất 113/VBHN-VPQH ngày 27/08/2025)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ]
        ]
      },
      {
        "layer": "Thương mại",
        "cite": "Luật Thương mại 36/2005/QH11 · Điều 121, Điều 123 khoản 4, khoản 5",
        "chk": "goc",
        "body": "Hàng hóa, dịch vụ trưng bày phải là hàng hóa, dịch vụ kinh doanh hợp pháp trên thị trường và tuân thủ quy định về chất lượng, ghi nhãn (Điều 121). Cấm trưng bày hàng của thương nhân khác để so sánh với hàng của mình, trừ hàng giả hoặc hàng vi phạm quyền sở hữu trí tuệ (Điều 123 khoản 4); cấm trưng bày mẫu không đúng hàng đang kinh doanh nhằm lừa dối khách hàng (khoản 5).",
        "quote": "“Trưng bày, giới thiệu hàng hóa của thương nhân khác để so sánh với hàng hóa của mình, trừ trường hợp hàng hóa đem so sánh là hàng giả, hàng vi phạm quyền sở hữu trí tuệ theo quy định của pháp luật.”",
        "ghi": "AI không thấy văn bản giải thích cụm “để so sánh” trong bối cảnh kệ siêu thị có nhiều thương hiệu cạnh nhau. AI không phân tích theo từng hợp đồng.",
        "nguon": [
          [
            "Công báo (bản hợp nhất 113/VBHN-VPQH ngày 27/08/2025)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ]
        ]
      },
      {
        "layer": "Thuế GTGT",
        "cite": "Nghị định 174/2025/NĐ-CP · Điều 1 khoản 1, 2 và Điều 2 khoản 1",
        "chk": "goc",
        "body": "Giảm thuế GTGT đối với các nhóm hàng hóa, dịch vụ đang áp dụng mức 10%, trừ viễn thông, hoạt động tài chính, ngân hàng, chứng khoán, bảo hiểm, kinh doanh bất động sản, sản phẩm kim loại, sản phẩm khai khoáng (trừ than) và sản phẩm, dịch vụ chịu thuế tiêu thụ đặc biệt (trừ xăng). Cơ sở kinh doanh nộp thuế theo phương pháp khấu trừ áp dụng thuế suất 8%. Hiệu lực từ 01/07/2025 đến hết 31/12/2026.",
        "quote": "“Nghị định này có hiệu lực thi hành từ ngày 01 tháng 7 năm 2025 đến hết ngày 31 tháng 12 năm 2026.”",
        "ghi": "Nghị định tự hết hạn sau ngày 31/12/2026. AI chưa thấy văn bản gia hạn tính đến ngày đối chiếu nguồn 11/11/2026. Điều 1 khoản 5: hóa đơn đã lập theo mức thuế suất chưa giảm thì người bán và người mua xử lý theo pháp luật về hóa đơn, chứng từ; người mua kê khai điều chỉnh thuế đầu vào (nếu có).",
        "nguon": [
          [
            "vanban.chinhphu.vn",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=214310"
          ]
        ]
      },
      {
        "layer": "Thuế GTGT",
        "cite": "AI suy ra · thuế suất dịch vụ trưng bày của siêu thị năm 2026",
        "chk": "xn",
        "body": "AI nhận định: dịch vụ trưng bày không thuộc nhóm thuế suất 0% hoặc 5% của Điều 9 khoản 1, 2 Luật GTGT, nên chịu mức 10% và trong năm 2026 có thể được giảm còn 8%. Nếu hợp đồng thực chất là thuê mặt bằng, Phụ lục I của Nghị định 174 (danh mục không được giảm) có dòng “Dịch vụ cho thuê nhà và quyền sử dụng đất không để ở”.",
        "quote": "“Dịch vụ cho thuê nhà và quyền sử dụng đất không để ở”",
        "xn": "AI đã đọc Điều 9 khoản 1, 2 Luật GTGT và không thấy dịch vụ trưng bày, nhưng chưa đối chiếu từng mã dịch vụ và chưa mở Nghị quyết 204/2025/QH15 (bản gốc là ảnh quét). Cần xem hóa đơn thật của siêu thị ghi 8% hay 10% và hỏi chuyên gia thuế về từng hợp đồng. AI chưa thấy văn bản nào nói hóa đơn lập sau 31/12/2026 cho dịch vụ hoàn thành trong năm 2026 chịu thuế suất bao nhiêu.",
        "nguon": [
          [
            "vanban.chinhphu.vn",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=214310"
          ],
          [
            "Bản gốc Luật 48/2024",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/01/luat48.pdf"
          ]
        ]
      },
      {
        "layer": "Thuế GTGT",
        "cite": "Luật Thuế GTGT 48/2024/QH15 · Điều 14 khoản 2, khoản 3",
        "chk": "goc",
        "body": "Điều kiện khấu trừ thuế GTGT đầu vào: có hóa đơn GTGT của dịch vụ mua vào và có chứng từ thanh toán không dùng tiền mặt, trừ một số trường hợp đặc thù do Chính phủ quy định. Cơ sở kinh doanh không đáp ứng quy định về khấu trừ thì không được khấu trừ thuế GTGT.",
        "quote": "“… Có hóa đơn giá trị gia tăng mua hàng hóa, dịch vụ … Có chứng từ thanh toán không dùng tiền mặt đối với hàng hóa, dịch vụ mua vào, trừ một số trường hợp đặc thù theo quy định của Chính phủ …”",
        "ghi": "Chữ Điều 14 không đổi: bản hợp nhất 114/VBHN-VPQH giống bản gốc.",
        "nguon": [
          [
            "Bản gốc Luật 48/2024",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/01/luat48.pdf"
          ]
        ]
      },
      {
        "layer": "Thuế GTGT",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 14 khoản 2",
        "chk": "goc",
        "body": "Khi áp dụng chiết khấu thương mại cho khách hàng, giá tính thuế GTGT là giá bán đã trừ chiết khấu thương mại, chưa có thuế GTGT.",
        "quote": "“Trường hợp cơ sở kinh doanh áp dụng hình thức chiết khấu thương mại dành cho khách hàng (nếu có) thì giá tính thuế giá trị gia tăng là giá bán đã chiết khấu thương mại dành cho khách hàng chưa có thuế giá trị gia tăng.”",
        "ghi": "Đã đọc hai nghị định sửa Nghị định 181 (359/2025 và 144/2026): cả hai không sửa điều khoản này (Nghị định 144 chỉ sửa Điều 4, điểm b khoản 1 Điều 9, khoản 2 Điều 23, điểm g khoản 2 Điều 26 và thay Phụ lục I, II; Nghị định 359 chỉ bổ sung khoản 1b Điều 4 và bãi bỏ khoản 3 Điều 37, khoản 3 Điều 39). AI chưa thấy nghị định nào sửa tiếp.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ]
        ]
      },
      {
        "layer": "Hóa đơn",
        "cite": "Nghị định 254/2026/NĐ-CP · Điều 4 khoản 1, Điều 9 khoản 2 (cung cấp dịch vụ)",
        "chk": "goc",
        "body": "Khi cung cấp dịch vụ, người bán phải lập hóa đơn điện tử giao cho người mua, trừ trường hợp không phải dùng hóa đơn điện tử theo Điều 7. Thời điểm lập hóa đơn dịch vụ là lúc hoàn thành dịch vụ, không phân biệt đã thu tiền hay chưa; nếu thu tiền trước hoặc trong khi cung cấp dịch vụ thì là lúc thu tiền, không tính tiền đặt cọc theo Bộ luật Dân sự để bảo đảm thực hiện hợp đồng.",
        "quote": "“Thời điểm lập hóa đơn đối với cung cấp dịch vụ là thời điểm hoàn thành việc cung cấp dịch vụ (bao gồm cả cung cấp dịch vụ cho tổ chức, cá nhân nước ngoài) không phân biệt đã thu được tiền hay chưa thu được tiền.”",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ]
        ]
      },
      {
        "layer": "Hóa đơn",
        "cite": "Nghị định 254/2026/NĐ-CP · Phụ lục khoản 5 điểm đ (Công báo số 402, trang 114)",
        "chk": "goc",
        "body": "Khi áp dụng chiết khấu thương mại hoặc khuyến mại theo quy định, phải thể hiện rõ khoản chiết khấu, khuyến mại trên hóa đơn. Thành tiền chưa có thuế GTGT xác định theo pháp luật thuế GTGT.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ]
        ]
      },
      {
        "layer": "Hóa đơn",
        "cite": "Thông tư 91/2026/TT-BTC · Điều 10 khoản 5 điểm b",
        "chk": "goc",
        "body": "Khi chiết khấu thương mại căn cứ vào số lượng, doanh số, số tiền chiết khấu được tính điều chỉnh trên hóa đơn của lần mua cuối cùng hoặc kỳ tiếp sau (không vượt quá giá trị trên hóa đơn đó), hoặc lập hóa đơn điều chỉnh kèm bảng kê các số hóa đơn cần điều chỉnh, số tiền, tiền thuế điều chỉnh. Bảng kê lưu tại đơn vị và xuất trình khi cơ quan thuế yêu cầu.",
        "quote": "“… số tiền chiết khấu của hàng hóa, dịch vụ đã bán được tính điều chỉnh trên hóa đơn bán hàng hóa, cung cấp dịch vụ của lần mua cuối cùng hoặc kỳ tiếp sau …”",
        "ghi": "Điểm này chỉ nói chiết khấu căn cứ vào số lượng, doanh số và không dẫn mẫu biểu cho bảng kê. Bảng kê đi kèm khi chọn lập hóa đơn điều chỉnh. Hóa đơn điều chỉnh theo khoản 5: người bán kê khai vào kỳ phát sinh hóa đơn điều chỉnh, người mua kê khai vào kỳ nhận được hóa đơn (khoản 6 điểm d).",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-91-2026-tt-btc-470171/67424.htm"
          ]
        ]
      },
      {
        "layer": "Hóa đơn",
        "cite": "Thông tư 91/2026/TT-BTC · Điều 10 khoản 1 điểm b (hóa đơn lập sai)",
        "chk": "goc",
        "body": "Hóa đơn điện tử lập sai mã số thuế, tên hàng hóa, số tiền, thuế suất, tiền thuế hoặc nội dung bắt buộc khác (điểm b): người bán chọn điều chỉnh hoặc thay thế. Trước đó, nếu người mua là tổ chức kinh tế, tổ chức khác, hộ kinh doanh hoặc cá nhân kinh doanh thì hai bên phải lập văn bản thỏa thuận ghi rõ nội dung sai.",
        "quote": "“Trường hợp người mua là tổ chức kinh tế, tổ chức khác, hộ kinh doanh, cá nhân kinh doanh thì người bán và người mua phải lập văn bản thỏa thuận ghi rõ nội dung sai …”",
        "ghi": "Có ngoại lệ không bắt buộc lập văn bản thỏa thuận (dữ liệu hóa đơn theo bảng tổng hợp, bán hàng trên nền tảng thương mại điện tử). Điểm a (sai tên, địa chỉ, số tiền bằng chữ hoặc nội dung khác, không sai mã số thuế, số tiền, thuế suất, tiền thuế, hàng hóa): người bán chỉ thông báo cho người mua, không phải lập lại hóa đơn.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-91-2026-tt-btc-470171/67424.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNDN",
        "cite": "Luật Thuế TNDN 67/2025/QH15 · Điều 9 khoản 1 và khoản 2",
        "chk": "goc",
        "body": "Doanh nghiệp được trừ khoản chi khi xác định thu nhập chịu thuế nếu đáp ứng đủ các điều kiện, trong đó có khoản chi thực tế phát sinh liên quan đến hoạt động sản xuất, kinh doanh (điểm a) và khoản chi có đủ hóa đơn, chứng từ thanh toán không dùng tiền mặt, trừ trường hợp đặc thù do Chính phủ quy định (điểm c). Không được trừ: khoản chi không đáp ứng điều kiện khoản 1 (điểm a), tiền phạt do vi phạm hành chính (điểm b), khoản chi không tương ứng với doanh thu tính thuế (trừ các khoản ở điểm b khoản 1) và khoản chi không đáp ứng điều kiện chi, nội dung chi theo pháp luật chuyên ngành (điểm m).",
        "quote": "“Các khoản chi có đủ hoá đơn, chứng từ thanh toán không dùng tiền mặt theo quy định của pháp luật, trừ các trường hợp đặc thù theo quy định của Chính phủ.”",
        "ghi": "AI đã đối chiếu bản hợp nhất 113/VBHN-VPQH ngày 20/05/2026 của Luật 67 (cùng số nhưng khác bản hợp nhất Luật Thương mại ngày 27/08/2025): không có chú thích sửa Điều 9.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/luat-so-67-2025-qh15-45557.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNDN",
        "cite": "Thông tư 20/2026/TT-BTC · Điều 3 (mở đầu) và khoản 13 điểm c",
        "chk": "goc",
        "body": "Khoản chi thuộc điểm b, điểm c khoản 1 Điều 9 Luật phải có đủ hóa đơn, chứng từ theo quy định và các thành phần hồ sơ. Mua hàng hóa, dịch vụ từng lần từ 05 triệu đồng trở lên mà đến lúc ghi nhận chi phí chưa thanh toán: được tính vào chi phí nếu có hợp đồng mua hàng hóa, dịch vụ, biên bản bàn giao hàng hóa, dịch vụ, và khi thanh toán phải có chứng từ không dùng tiền mặt.",
        "quote": "“… trong trường hợp có hợp đồng mua hàng hóa, dịch vụ, biên bản bàn giao hàng hóa, dịch vụ và khi thanh toán doanh nghiệp phải có chứng từ thanh toán không dùng tiền mặt …”",
        "ghi": "AI đã tìm trong tệp chữ: Thông tư không có danh mục hồ sơ riêng cho thưởng hoặc phí trưng bày. Chứng từ thanh toán không dùng tiền mặt áp dụng từ ngày Nghị định 320/2025 có hiệu lực (Điều 10 khoản 3); khoản chi phát sinh trước 12/03/2026 mà Thông tư 96/2015 đã quy định cụ thể thì theo Thông tư 96/2015 cho kỳ tính thuế 2025 (Điều 10 khoản 2).",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-20-2026-tt-btc-469144.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNDN",
        "cite": "Nghị định 320/2025/NĐ-CP · Điều 10 khoản 23 (chi quảng cáo)",
        "chk": "goc",
        "body": "Khoản chi không đáp ứng điều kiện chi, nội dung chi theo pháp luật chuyên ngành thì không được trừ khi xác định thu nhập chịu thuế. Gồm khoản chi quảng cáo sản phẩm, hàng hóa, dịch vụ bị cấm quảng cáo, hoặc phải đăng ký quảng cáo với cơ quan có thẩm quyền mà doanh nghiệp không đăng ký theo quy định của pháp luật.",
        "quote": "“… khoản chi quảng cáo trong trường hợp quảng cáo các sản phẩm, hàng hóa, dịch vụ bị cấm quảng cáo hoặc quảng cáo các sản phẩm, hàng hóa, dịch vụ phải đăng ký với cơ quan có thẩm quyền nhưng doanh nghiệp không thực hiện đăng ký quảng cáo theo quy định của pháp luật …”",
        "ghi": "AI không thấy văn bản nói phí trưng bày trả cho siêu thị có phải “chi quảng cáo” hay không (xem câu hỏi mở về ranh giới trưng bày và quảng cáo). AI chưa mở luật chuyên ngành về quảng cáo hoặc về rượu, bia nên không nêu mặt hàng nào bị cấm hoặc phải đăng ký.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-320-2025-nd-cp-46841.htm"
          ]
        ]
      },
      {
        "layer": "Chứng từ thanh toán",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 26 (mở đầu và khoản 2 điểm a, đ)",
        "chk": "goc",
        "body": "Phải có chứng từ thanh toán không dùng tiền mặt đối với hàng hóa, dịch vụ mua vào từ 05 triệu đồng trở lên, đã bao gồm thuế GTGT. Bù trừ là một trường hợp đặc thù theo Luật GTGT (Điều 14 khoản 2 điểm b): nếu cách bù trừ giữa dịch vụ mua vào với hàng hóa, dịch vụ bán ra được quy định cụ thể trong hợp đồng thì phải có biên bản đối chiếu số liệu và xác nhận giữa hai bên; bù trừ qua bên thứ ba thì phải có biên bản ba bên. Phần còn lại trả bằng tiền từ 05 triệu đồng trở lên thì chỉ được khấu trừ khi có chứng từ không dùng tiền mặt (điểm đ).",
        "quote": "“… phương thức thanh toán này được quy định cụ thể trong hợp đồng thì phải có biên bản đối chiếu số liệu và xác nhận giữa hai bên về việc thanh toán bù trừ giữa hàng hóa, dịch vụ mua vào với hàng hóa, dịch vụ bán ra, vay mượn …”",
        "ghi": "Trong Điều 26, Nghị định 144/2026 chỉ sửa điểm g khoản 2 (trả chậm, trả góp); Nghị định 359/2025 không sửa Điều 26. AI chưa thấy nghị định nào sửa tiếp.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ]
        ]
      },
      {
        "layer": "Chứng từ thanh toán",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 26 khoản 1, khoản 2 điểm g, h và khoản 3",
        "chk": "goc",
        "body": "Chứng từ thanh toán không dùng tiền mặt là chứng từ chứng minh việc thanh toán theo Nghị định 52/2024, trừ chứng từ bên mua nộp tiền mặt vào tài khoản của bên bán (khoản 1). Mua từng lần theo hóa đơn dưới 05 triệu đồng (giá đã có thuế GTGT) thì không cần chứng từ này (khoản 2 điểm h). Mua của một người nộp thuế nhiều lần trong cùng một ngày, mỗi lần dưới 05 triệu đồng nhưng tổng từ 05 triệu đồng trở lên: chỉ được khấu trừ khi có chứng từ (khoản 3). Mua trả chậm, trả góp từ 05 triệu đồng: chưa đến hạn thanh toán theo hợp đồng thì vẫn khấu trừ; đến hạn mà thiếu chứng từ thì điều chỉnh giảm phần giá trị đó (điểm g, theo Nghị định 144/2026 từ 20/06/2026).",
        "quote": "“… mua vào từng lần theo hóa đơn dưới 05 triệu đồng theo giá đã có thuế giá trị gia tăng …”",
        "ghi": "Điểm h chỉ nói không cần chứng từ với hàng hóa, dịch vụ mua vào từng lần theo hóa đơn dưới 05 triệu đồng; nghị định không nêu riêng phí trưng bày. Nghị định 144/2026 chỉ sửa điểm g khoản 2 Điều 26 (Điều 4 của Nghị định 144, hiệu lực 20/06/2026).",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ],
          [
            "vanban.chinhphu.vn",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=218020"
          ]
        ]
      },
      {
        "layer": "Chứng từ thanh toán",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 23 khoản 16",
        "chk": "goc",
        "body": "Thuế GTGT đầu vào không được khấu trừ thì được tính vào chi phí tính thuế TNDN, trừ thuế GTGT của hàng hóa, dịch vụ mua vào từng lần có giá trị từ 05 triệu đồng trở lên không có chứng từ thanh toán không dùng tiền mặt. Phần thuế đó không được tính vào chi phí.",
        "quote": "“… trừ số thuế giá trị gia tăng của hàng hóa, dịch vụ mua vào từng lần có giá trị từ 05 triệu đồng trở lên không có chứng từ thanh toán không dùng tiền mặt.”",
        "ghi": "Đã đọc hai nghị định sửa Nghị định 181 (359/2025 và 144/2026): cả hai không sửa khoản này.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ]
        ]
      },
      {
        "layer": "Chứng từ thanh toán",
        "cite": "Nghị định 320/2025/NĐ-CP · Điều 9 khoản 1 điểm c và điểm c3",
        "chk": "goc",
        "body": "Về thuế TNDN, khoản chi mua hàng hóa, dịch vụ và các khoản thanh toán khác từng lần từ 05 triệu đồng trở lên phải có chứng từ thanh toán không dùng tiền mặt, thực hiện theo các văn bản pháp luật về thuế GTGT (điểm c). Nếu đến lúc ghi nhận chi phí chưa thanh toán thì vẫn được tính vào chi phí; khi thanh toán mà không có chứng từ không dùng tiền mặt thì phải kê khai, điều chỉnh giảm chi phí đối với phần giá trị không có chứng từ vào kỳ tính thuế phát sinh việc thanh toán bằng tiền mặt (điểm c3).",
        "quote": "“Chứng từ thanh toán không dùng tiền mặt thực hiện theo quy định của các văn bản pháp luật về thuế giá trị gia tăng.”",
        "ghi": "AI chưa thấy văn bản sửa điểm c. Bản hợp nhất 19/VBHN-BTC (Công báo số 338 ngày 19/06/2026) hợp nhất Nghị định 141/2026 và Quyết định 517/QĐ-BTC; AI không thấy chú thích sửa Điều 9 khoản 1 điểm c, c1, c3 và Điều 10 khoản 23. Điểm c áp dụng từ ngày Nghị định có hiệu lực (xem dòng chuyển tiếp).",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-320-2025-nd-cp-46841.htm"
          ]
        ]
      },
      {
        "layer": "Xử phạt",
        "cite": "Nghị định 125/2020/NĐ-CP (bản hợp nhất 27/2026/VBHN-NĐ-BTC) · Điều 8",
        "chk": "goc",
        "body": "Thời hiệu xử phạt vi phạm hành chính về hóa đơn là 02 năm. Thời hiệu xử phạt hành vi trốn thuế chưa đến mức truy cứu trách nhiệm hình sự và hành vi khai sai dẫn đến thiếu thuế là 05 năm. Quá thời hiệu xử phạt vi phạm hành chính về thuế thì không bị xử phạt nhưng vẫn phải nộp đủ thuế truy thu và tiền chậm nộp trong thời hạn mười năm trở về trước, kể từ ngày phát hiện hành vi. Người nộp thuế không đăng ký thuế thì phải nộp cho toàn bộ thời gian trở về trước.",
        "quote": "“Quá thời hiệu xử phạt vi phạm hành chính về thuế thì người nộp thuế không bị xử phạt nhưng vẫn phải nộp đủ tiền thuế truy thu … vào ngân sách nhà nước trong thời hạn mười năm trở về trước, kể từ ngày phát hiện hành vi vi phạm.”",
        "ghi": "Bản hợp nhất 27/2026 đã gộp Nghị định 102/2021, 310/2025 và 291/2026. Nghị định 252/2026 Điều 74 khoản 4 ghi Nghị định 125/2020 tiếp tục có hiệu lực từ 01/07/2026 cho đến khi có văn bản thay thế.",
        "nguon": [
          [
            "vbpl.vn (bản hợp nhất 27/2026/VBHN-NĐ-BTC)",
            "https://vbpl.vn/van-ban/chi-tiet/van-ban-hop-nhat-so-27-2026-vbhn-nd-btc-hop-nhat-nghi-dinh-so-125-2020-nd-cp-ngay-19-thang-10-nam-2020-cua-chinh-phu-quy-dinh-xu-phat-vi-pham-hanh-chinh-ve-thue-hoa-don--5b9dc850-aa87-11f1-bce9-3116fe8dfcfc"
          ],
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"
          ]
        ]
      },
      {
        "layer": "Thay đổi mới",
        "cite": "Luật 75/2025/QH15 · Điều 2 và Điều 3 khoản 1 (hiệu lực 01/01/2026)",
        "chk": "goc",
        "body": "Từ 01/01/2026, Mục 2 Chương IV Luật Thương mại (Điều 102 đến 116) bị bãi bỏ, và hoạt động quảng cáo thương mại thực hiện theo pháp luật về quảng cáo (sửa Điều 4 khoản 2). Luật chỉ bãi bỏ Mục 2; các điều về trưng bày (Điều 117 đến 128) không nằm trong phần bị bãi bỏ.",
        "quote": "“Bãi bỏ Mục 2 Chương IV của Luật Thương mại.”",
        "tone": "warn",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/luat-so-75-2025-qh15-45566.htm"
          ]
        ]
      },
      {
        "layer": "Thay đổi mới",
        "cite": "Nghị định 254/2026/NĐ-CP · Điều 43 và Thông tư 91/2026/TT-BTC · Điều 25 (hiệu lực 01/07/2026)",
        "chk": "goc",
        "body": "Từ 01/07/2026, Nghị định 254/2026 về hóa đơn, chứng từ có hiệu lực; Nghị định 123/2020, Điều 1 Nghị định 41/2022 và Nghị định 70/2025 hết hiệu lực. Thông tư 91/2026 cũng có hiệu lực từ 01/07/2026.",
        "ghi": "Hóa đơn đã lập theo Nghị định 123/2020, Nghị định 70/2025 và Thông tư 32/2025 mà sai thì được điều chỉnh hoặc thay thế “theo quy định” (Thông tư 91/2026 Điều 24 khoản 2).",
        "tone": "warn",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ],
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-91-2026-tt-btc-470171/67424.htm"
          ]
        ]
      },
      {
        "layer": "Thay đổi mới",
        "cite": "Nghị định 310/2025/NĐ-CP · Điều 1 khoản 14, Điều 2 khoản 2, Điều 3, Điều 4 (hiệu lực 16/01/2026)",
        "chk": "goc",
        "body": "Từ 16/01/2026, Nghị định 125/2020 được sửa như sau: sửa đổi, bổ sung khoản 2, khoản 3 và khoản 6 Điều 24 (xử phạt về lập hóa đơn); bãi bỏ điểm a khoản 1, điểm a khoản 4 và khoản 5 Điều 24. Hành vi đã kết thúc trước ngày này thì áp dụng quy định có hiệu lực tại thời điểm vi phạm.",
        "ghi": "Hành vi đang được thực hiện trước 16/01/2026 mà bị phát hiện sau ngày đó thì áp dụng Nghị định 310/2025 (Điều 3 khoản 2).",
        "tone": "warn",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-310-2025-nd-cp-46755/60183.htm"
          ]
        ]
      },
      {
        "layer": "Thay đổi mới",
        "cite": "Nghị định 320/2025/NĐ-CP · Điều 24 khoản 1 điểm b; Thông tư 20/2026/TT-BTC · Điều 10 khoản 2, khoản 3 (chuyển tiếp)",
        "chk": "goc",
        "body": "Quy định chứng từ thanh toán không dùng tiền mặt (Nghị định 320 Điều 9 khoản 1 điểm c) áp dụng từ ngày Nghị định có hiệu lực, tức ngày ký 15/12/2025 (Điều 24 khoản 1 điểm b). Thông tư 20 cũng cho quy định này áp dụng từ ngày Nghị định 320 có hiệu lực (Điều 10 khoản 3). Khoản chi phát sinh trước 12/03/2026 mà Thông tư 96/2015 đã quy định cụ thể điều kiện, hồ sơ thì theo Thông tư 96/2015 cho kỳ tính thuế 2025 (Điều 10 khoản 2).",
        "quote": "“Quy định về chứng từ thanh toán không dùng tiền mặt … áp dụng từ ngày Nghị định này có hiệu lực thi hành.”",
        "ghi": "Thông tư 96/2015 (Điều 4, sửa Điều 6 Thông tư 78/2014, khoản 1 điểm c) dùng ngưỡng 20 triệu đồng, giá đã bao gồm thuế GTGT, cho hóa đơn mua từng lần. AI không thấy văn bản nói rõ khoản chi của kỳ 2025 trước 15/12/2025 theo ngưỡng nào (xem câu hỏi mở chung).",
        "tone": "warn",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-320-2025-nd-cp-46841.htm"
          ],
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-20-2026-tt-btc-469144.htm"
          ]
        ]
      },
      {
        "layer": "Câu hỏi mở",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 26 khoản 2 điểm a, điểm b (điều kiện về hợp đồng)",
        "chk": "xn",
        "body": "Điểm a áp dụng khi cách thanh toán bù trừ “được quy định cụ thể trong hợp đồng”. AI không thấy điều nào nói rõ cách xử lý khi hợp đồng không có điều khoản bù trừ hoặc chỉ ghi chung chung, hoặc khi chỉ có biên bản mà hợp đồng không quy định. Điểm b (bù trừ công nợ như vay, mượn tiền hoặc cấn trừ qua bên thứ ba, gồm cả bù trừ giữa giá trị mua vào với khoản tiền bên bán hỗ trợ cho bên mua) đòi hợp đồng vay, mượn bằng văn bản lập trước và chứng từ chuyển tiền.",
        "quote": "“… mà phương thức thanh toán này được quy định cụ thể trong hợp đồng …”",
        "xn": "AI nhận định có rủi ro không đủ điều kiện khấu trừ thuế nếu thiếu điều khoản bù trừ trong hợp đồng hoặc thiếu biên bản đối chiếu. AI chưa chắc khoản hỗ trợ trưng bày của siêu thị có rơi vào điểm b hay không. Cần chuyên gia thuế xác nhận.",
        "tone": "warn",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ]
        ]
      },
      {
        "layer": "Câu hỏi mở",
        "cite": "Nghị định 320/2025/NĐ-CP · Điều 9 khoản 1 điểm c (ngưỡng 05 triệu đồng)",
        "chk": "xn",
        "body": "Nghị định 181 Điều 26 tính ngưỡng 05 triệu đồng trên giá đã bao gồm thuế GTGT; điểm h nói hàng hóa, dịch vụ mua vào “từng lần theo hóa đơn dưới 05 triệu đồng” không cần chứng từ, khoản 3 cộng dồn các lần mua cùng ngày. Nghị định 320 nói “từng lần có giá trị từ 05 triệu đồng trở lên”, không nói có gồm thuế hay không; điểm c1 cũng cộng dồn các lần mua của một người bán trong cùng một ngày. AI không thấy văn bản nói cách tính “từng lần” với phí trả theo tháng, quý hoặc một hóa đơn trả nhiều đợt.",
        "xn": "AI chưa chắc cách tính ngưỡng cho thuế TNDN: có gồm thuế GTGT hay không, và “từng lần” với phí trả nhiều đợt. Phần “từng lần theo hóa đơn” và cộng dồn cùng ngày đã có chữ trong Nghị định 181 và Nghị định 320 điểm c1. Cần người có chuyên môn xác nhận.",
        "tone": "warn",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-320-2025-nd-cp-46841.htm"
          ],
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ]
        ]
      },
      {
        "layer": "Câu hỏi mở",
        "cite": "Luật Thương mại 36/2005/QH11 · Điều 4 khoản 3 (thuê vị trí, mặt bằng)",
        "chk": "xn",
        "body": "AI đã tìm chữ “thuê vị trí” và “mặt bằng” trong tệp chữ Luật Thương mại: không thấy. Điều 4 khoản 3 giao hoạt động thương mại không được quy định cho Bộ luật Dân sự. AI chưa mở Bộ luật Dân sự nên chưa nêu quy định về thuê tài sản nếu hợp đồng với siêu thị thực chất là thuê vị trí hoặc mặt bằng.",
        "xn": "AI chưa chắc hợp đồng thuê vị trí, kệ được xem là dịch vụ trưng bày theo Luật Thương mại hay là thuê tài sản theo Bộ luật Dân sự. Cần pháp chế xác nhận; kết quả ảnh hưởng đến loại hóa đơn và thuế suất (dịch vụ cho thuê nhà và đất không để ở nằm trong Phụ lục I của Nghị định 174).",
        "tone": "warn",
        "nguon": [
          [
            "Công báo (bản hợp nhất 113/VBHN-VPQH ngày 27/08/2025)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ]
        ]
      }
    ],
    "xl": {
      "intro": "Luật không tự xếp loại khoản tiền doanh nghiệp trả cho siêu thị để trưng bày hàng. Cách xếp loại do hợp đồng và thực chất nghiệp vụ quyết định. Bảng dưới là AI suy ra từ nhiều văn bản: mỗi cách xếp đúng khi nào và kéo theo hệ quả gì.",
      "cot": [
        "Cách xếp loại",
        "Khi nào đúng",
        "Thuế GTGT đầu vào",
        "Hóa đơn và chứng từ",
        "Chi phí được trừ TNDN"
      ],
      "bang": [
        [
          "Dịch vụ trưng bày hoặc thuê vị trí do siêu thị cung cấp theo hợp đồng dịch vụ (Điều 117 đến 128 Luật Thương mại)",
          "AI suy ra: đúng khi siêu thị thật sự cung ứng vị trí, kệ hoặc chăm sóc trưng bày theo hợp đồng và nhận thù lao riêng cho dịch vụ đó (Điều 119 Luật Thương mại)",
          "Khấu trừ được nếu có hóa đơn GTGT của siêu thị; dịch vụ từ 05 triệu đồng trở lên (đã gồm thuế) còn cần chứng từ thanh toán không dùng tiền mặt (Điều 14 khoản 2 Luật 48/2024; Điều 26 NĐ 181/2025)",
          "Siêu thị lập hóa đơn dịch vụ khi hoàn thành dịch vụ hoặc khi thu tiền trước, không tính tiền đặt cọc theo Bộ luật Dân sự (Điều 9 khoản 2 NĐ 254/2026)",
          "Được trừ nếu là chi thực tế liên quan sản xuất kinh doanh, có hóa đơn, chứng từ; mua từng lần từ 05 triệu đồng còn cần chứng từ thanh toán không dùng tiền mặt (Điều 9 khoản 1 điểm a, c Luật 67/2025; điểm b, c NĐ 320/2025)"
        ],
        [
          "Chiết khấu thương mại cho siêu thị, thể hiện trên hóa đơn bán hàng của doanh nghiệp (Điều 14 khoản 2 NĐ 181/2025; Phụ lục khoản 5 điểm đ NĐ 254/2026)",
          "AI suy ra: đúng khi khoản giảm gắn với việc bán hàng (số lượng, doanh số, giảm giá) và siêu thị không cung ứng dịch vụ riêng. AI không thấy văn bản định nghĩa chiết khấu thương mại (Điều 14 khoản 2 NĐ 181/2025)",
          "AI suy ra: doanh nghiệp là bên bán nên không có thuế đầu vào của dịch vụ. Giá tính thuế đầu ra là giá đã chiết khấu, chưa có thuế GTGT (Điều 14 khoản 2 NĐ 181/2025)",
          "Ghi rõ chiết khấu trên hóa đơn (Phụ lục khoản 5 điểm đ NĐ 254/2026). Chiết khấu tính sau theo số lượng, doanh số: điều chỉnh vào hóa đơn lần mua cuối hoặc kỳ sau, hoặc hóa đơn điều chỉnh kèm bảng kê (Điều 10 khoản 5 điểm b TT 91/2026, chỉ loại này)",
          "AI chưa thấy điều nào của Luật 67/2025, NĐ 320/2025, TT 20/2026 nói riêng về chiết khấu thương mại bên bán; cần chuyên gia xác nhận (Điều 9 Luật 67/2025)"
        ],
        [
          "Khoản phí hoặc chiết khấu trừ thẳng vào tiền hàng bán cho siêu thị, tức bù trừ công nợ (Điều 26 khoản 2 điểm a NĐ 181/2025)",
          "Hợp đồng ghi cụ thể việc bù trừ giữa dịch vụ mua vào và hàng bán ra. AI suy ra: đây là cách thanh toán của cách xếp loại 1 (có dịch vụ mua vào); cách 2 không có dịch vụ mua vào nên Điều 26 không áp dụng (Điều 26 khoản 2 điểm a NĐ 181/2025)",
          "Phải có biên bản đối chiếu số liệu, hai bên xác nhận việc bù trừ. Phần còn lại trả bằng tiền từ 05 triệu đồng cần chứng từ không dùng tiền mặt (Điều 26 khoản 2 điểm a, đ NĐ 181/2025)",
          "AI suy ra: siêu thị vẫn lập hóa đơn dịch vụ theo giá trị dịch vụ, không phân biệt đã thu tiền hay chưa; hai bên giữ thêm biên bản bù trừ (Điều 9 khoản 2 NĐ 254/2026)",
          "NĐ 320/2025 dẫn chứng từ thanh toán sang văn bản thuế GTGT. AI suy ra: biên bản bù trừ cũng cần cho chi phí TNDN; cần xác nhận (Điều 9 khoản 1 điểm c NĐ 320/2025)"
        ]
      ],
      "xn": "AI suy ra toàn bộ bảng này từ nhiều văn bản. AI không thấy văn bản nào định nghĩa “chiết khấu thương mại” hay xếp loại phí trưng bày, nên luật không tự xác định cách xếp loại. Cần người có chuyên môn (kế toán trưởng, pháp chế, tư vấn thuế) xác nhận theo hợp đồng và thực chất nghiệp vụ của từng siêu thị trước khi áp dụng."
    },
    "ct": [
      {
        "id": "hop-dong-van-ban",
        "text": "Hợp đồng dịch vụ trưng bày lập thành văn bản hoặc hình thức khác có giá trị pháp lý tương đương.",
        "cite": "Luật Thương mại 36/2005/QH11 · Điều 124"
      },
      {
        "id": "hoa-don-gtgt-sieu-thi",
        "text": "Hóa đơn GTGT của siêu thị cho dịch vụ trưng bày, đúng thuế suất (8% nếu thuộc diện giảm đến hết 31/12/2026, nếu không thì 10%), lập khi hoàn thành dịch vụ hoặc thu tiền trước (trừ tiền đặt cọc). Nếu lập theo mức chưa giảm: xử lý theo pháp luật hóa đơn, người mua điều chỉnh thuế đầu vào (nếu có).",
        "cite": "Nghị định 254/2026/NĐ-CP · Điều 9 khoản 2; Nghị định 174/2025/NĐ-CP · Điều 1 khoản 3; Luật GTGT 48/2024/QH15 · Điều 9 khoản 3; Nghị định 174/2025/NĐ-CP · Điều 1 khoản 5"
      },
      {
        "id": "chung-tu-khong-tien-mat",
        "text": "Chứng từ thanh toán không dùng tiền mặt cho dịch vụ mua vào từ 05 triệu đồng trở lên (đã gồm thuế). Nếu trừ thẳng vào tiền hàng: điều khoản bù trừ trong hợp đồng và biên bản đối chiếu số liệu hai bên xác nhận.",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 26 mở đầu và khoản 2 điểm a"
      },
      {
        "id": "cong-don-cung-ngay",
        "text": "Gộp các lần mua cùng ngày của cùng một người bán: mỗi lần dưới 05 triệu đồng nhưng tổng từ 05 triệu đồng trở lên thì vẫn cần chứng từ thanh toán không dùng tiền mặt (khấu trừ GTGT và chi phí TNDN).",
        "cite": "Nghị định 181/2025/NĐ-CP · Điều 26 khoản 3; Nghị định 320/2025/NĐ-CP · Điều 9 khoản 1 điểm c1"
      },
      {
        "id": "bang-ke-chiet-khau",
        "text": "Chiết khấu theo số lượng, doanh số xử lý bằng hóa đơn điều chỉnh: kèm bảng kê các số hóa đơn cần điều chỉnh, số tiền, tiền thuế điều chỉnh; lưu tại đơn vị, xuất trình khi cơ quan thuế yêu cầu. Cách điều chỉnh vào hóa đơn lần mua cuối hoặc kỳ sau: điều này không nêu bảng kê.",
        "cite": "Thông tư 91/2026/TT-BTC · Điều 10 khoản 5 điểm b"
      },
      {
        "id": "thoa-thuan-hoa-don-sai",
        "text": "Hóa đơn lập sai mã số thuế, tên hàng hóa, số tiền, thuế suất, tiền thuế hoặc nội dung bắt buộc khác (điểm b): nếu người mua là tổ chức kinh tế, tổ chức khác, hộ hoặc cá nhân kinh doanh thì có văn bản thỏa thuận ghi rõ nội dung sai trước khi điều chỉnh, thay thế (có ngoại lệ không bắt buộc).",
        "cite": "Thông tư 91/2026/TT-BTC · Điều 10 khoản 1 điểm b"
      },
      {
        "id": "ho-so-chi-phi-tndn",
        "text": "Hồ sơ khoản chi: hóa đơn, chứng từ theo quy định. Mua từng lần từ 05 triệu đồng mà chưa thanh toán lúc ghi nhận chi phí: thêm hợp đồng, biên bản bàn giao, và khi thanh toán phải có chứng từ không dùng tiền mặt. Hồ sơ là bản chính, bản sao có chứng thực hoặc đóng dấu, hoặc chứng từ điện tử.",
        "cite": "Thông tư 20/2026/TT-BTC · Điều 3 khoản 13 điểm c, khoản 14"
      },
      {
        "id": "nghiem-thu-trung-bay",
        "text": "Nên có (AI đề xuất, luật không bắt buộc): biên bản xác nhận đã trưng bày từng kỳ (ảnh kệ, vị trí, thời gian) trước khi thanh toán.",
        "cite": "Lý do: chứng minh khoản chi thực tế phát sinh liên quan sản xuất, kinh doanh (Luật 67/2025 Điều 9 khoản 1 điểm a) và dùng quyền kiểm tra, giám sát của bên thuê (Luật Thương mại Điều 125 khoản 2)."
      }
    ],
    "rr": [
      {
        "id": "rr-khau-tru-thieu-chung-tu",
        "muc": "cao",
        "rui": "Khấu trừ thuế GTGT đầu vào khi thiếu hóa đơn của siêu thị, chứng từ thanh toán không dùng tiền mặt hoặc biên bản bù trừ",
        "phat": "Thuế GTGT đầu vào không được khấu trừ nếu không đáp ứng điều kiện (Luật 48/2024 Điều 14 khoản 3). Phần thuế GTGT đó không được tính vào chi phí TNDN nếu mua vào từng lần từ 05 triệu đồng không có chứng từ không dùng tiền mặt (Nghị định 181/2025 Điều 23 khoản 16). Khai khấu trừ sai gây thiếu thuế mà nghiệp vụ đã ghi đủ sổ, hóa đơn, chứng từ hợp pháp: phạt 20% số thuế khai thiếu, buộc nộp đủ thuế thiếu và tiền chậm nộp (Nghị định 125/2020 Điều 16 khoản 1 điểm a, khoản 2 điểm a).",
        "cite": "Luật 48/2024/QH15 Điều 14 khoản 3; Nghị định 181/2025/NĐ-CP Điều 23 khoản 16; Nghị định 125/2020/NĐ-CP (bản hợp nhất 27/2026) Điều 16",
        "chk": "xn",
        "nguon": [
          [
            "Bản gốc Luật 48/2024",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/01/luat48.pdf"
          ],
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ],
          [
            "vbpl.vn (bản hợp nhất 27/2026/VBHN-NĐ-BTC)",
            "https://vbpl.vn/van-ban/chi-tiet/van-ban-hop-nhat-so-27-2026-vbhn-nd-btc-hop-nhat-nghi-dinh-so-125-2020-nd-cp-ngay-19-thang-10-nam-2020-cua-chinh-phu-quy-dinh-xu-phat-vi-pham-hanh-chinh-ve-thue-hoa-don--5b9dc850-aa87-11f1-bce9-3116fe8dfcfc"
          ]
        ],
        "xn": "AI nối ba văn bản (Luật 48, Nghị định 181, Nghị định 125) thành chuỗi: thiếu chứng từ, khai khấu trừ sai, phạt 20%. Văn bản không nói thẳng chuỗi này. Mức 20% chỉ đúng khi nghiệp vụ đã ghi đủ sổ, hóa đơn, chứng từ hợp pháp (Điều 16 khoản 1 điểm a); nếu hóa đơn không hợp pháp thì xem dòng rủi ro về hóa đơn không hợp pháp. Cần chuyên gia thuế xác nhận."
      },
      {
        "id": "rr-hoa-don-khong-hop-phap",
        "muc": "cao",
        "rui": "Dùng hóa đơn không hợp pháp, như hóa đơn khống, hóa đơn không phản ánh đúng giá trị thực tế phát sinh hoặc hóa đơn không ghi đầy đủ nội dung bắt buộc",
        "phat": "Sử dụng hóa đơn không hợp pháp hoặc sử dụng không hợp pháp hóa đơn (Điều 4): phạt 20.000.000 đến 50.000.000 đồng, mức của tổ chức, cá nhân bằng một nửa (Điều 28 khoản 1; Điều 7 khoản 4 điểm a; Điều 5 khoản 5). Trừ hai trường hợp: dùng để khai thuế làm giảm số thuế phải nộp thì phạt từ 01 đến 03 lần số tiền thuế trốn (Điều 17 khoản 1 điểm d; Điều 7 khoản 1 điểm b); người mua chứng minh lỗi thuộc bên bán và đã hạch toán đầy đủ thì phạt 20% số thuế khai thiếu (Điều 16 khoản 1 điểm đ).",
        "cite": "Nghị định 125/2020/NĐ-CP (bản hợp nhất 27/2026) Điều 4, 5, 7, 16, 17, 28",
        "chk": "goc",
        "nguon": [
          [
            "vbpl.vn (bản hợp nhất 27/2026/VBHN-NĐ-BTC)",
            "https://vbpl.vn/van-ban/chi-tiet/van-ban-hop-nhat-so-27-2026-vbhn-nd-btc-hop-nhat-nghi-dinh-so-125-2020-nd-cp-ngay-19-thang-10-nam-2020-cua-chinh-phu-quy-dinh-xu-phat-vi-pham-hanh-chinh-ve-thue-hoa-don--5b9dc850-aa87-11f1-bce9-3116fe8dfcfc"
          ]
        ]
      },
      {
        "id": "rr-chi-phi-tndn-bi-loai",
        "muc": "cao",
        "rui": "Khoản chi trả cho siêu thị bị loại khỏi chi phí được trừ TNDN khi thiếu hóa đơn, chứng từ hoặc chứng từ thanh toán không dùng tiền mặt",
        "phat": "Khoản chi không đáp ứng điều kiện về hóa đơn, chứng từ thanh toán không dùng tiền mặt thì không được trừ (Luật 67/2025 Điều 9 khoản 1 điểm c, khoản 2 điểm a). Chưa thanh toán lúc ghi nhận chi phí mà khi thanh toán thiếu chứng từ không dùng tiền mặt: điều chỉnh giảm chi phí phần giá trị đó (Nghị định 320/2025 Điều 9 khoản 1 điểm c3). Nếu đã trừ và khai thiếu thuế mà sổ, hóa đơn, chứng từ hợp pháp: phạt 20% số thuế khai thiếu (Nghị định 125/2020 Điều 16 khoản 1 điểm a).",
        "cite": "Luật 67/2025/QH15 Điều 9 khoản 1 điểm c, khoản 2 điểm a; Nghị định 320/2025/NĐ-CP Điều 9 khoản 1 điểm c3; Nghị định 125/2020/NĐ-CP (bản hợp nhất 27/2026) Điều 16",
        "chk": "xn",
        "xn": "AI nối Luật 67, Nghị định 320 và Nghị định 125 thành chuỗi: chi phí bị loại, khai thiếu thuế TNDN, phạt 20%. Văn bản không nói thẳng chuỗi này cho phí trưng bày. Cần chuyên gia thuế xác nhận.",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/luat-so-67-2025-qh15-45557.htm"
          ],
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-320-2025-nd-cp-46841.htm"
          ],
          [
            "vbpl.vn (bản hợp nhất 27/2026/VBHN-NĐ-BTC)",
            "https://vbpl.vn/van-ban/chi-tiet/van-ban-hop-nhat-so-27-2026-vbhn-nd-btc-hop-nhat-nghi-dinh-so-125-2020-nd-cp-ngay-19-thang-10-nam-2020-cua-chinh-phu-quy-dinh-xu-phat-vi-pham-hanh-chinh-ve-thue-hoa-don--5b9dc850-aa87-11f1-bce9-3116fe8dfcfc"
          ]
        ]
      },
      {
        "id": "rr-chung-tu-sai-ban-chat",
        "muc": "cao",
        "rui": "Dùng chứng từ, tài liệu không phản ánh đúng bản chất hoặc giá trị giao dịch thực tế để xác định thuế, như xếp loại khoản trả cho siêu thị không đúng thực chất",
        "phat": "Phạt từ 01 đến 03 lần số tiền thuế trốn đối với hành vi sử dụng chứng từ, tài liệu không phản ánh đúng bản chất giao dịch hoặc giá trị giao dịch thực tế để xác định sai số tiền thuế phải nộp, được miễn, giảm, hoàn (Điều 17 khoản 1 điểm đ, khoản 2 đến 5; Điều 7 khoản 1 điểm b). Buộc nộp đủ số tiền thuế trốn (khoản 6 điểm a).",
        "cite": "Nghị định 125/2020/NĐ-CP (bản hợp nhất 27/2026) Điều 17 khoản 1 điểm đ",
        "chk": "xn",
        "xn": "AI nhận định: xếp loại khoản trả cho siêu thị không đúng thực chất (dịch vụ, chiết khấu hay hỗ trợ) có thể bị xem là chứng từ không phản ánh đúng bản chất giao dịch. Văn bản không nêu ví dụ này. Cần chuyên gia thuế xác nhận theo hợp đồng thực tế.",
        "nguon": [
          [
            "vbpl.vn (bản hợp nhất 27/2026/VBHN-NĐ-BTC)",
            "https://vbpl.vn/van-ban/chi-tiet/van-ban-hop-nhat-so-27-2026-vbhn-nd-btc-hop-nhat-nghi-dinh-so-125-2020-nd-cp-ngay-19-thang-10-nam-2020-cua-chinh-phu-quy-dinh-xu-phat-vi-pham-hanh-chinh-ve-thue-hoa-don--5b9dc850-aa87-11f1-bce9-3116fe8dfcfc"
          ]
        ]
      },
      {
        "id": "rr-tien-phat-khong-duoc-tru",
        "muc": "vua",
        "rui": "Tiền phạt vi phạm hành chính, kể cả phạt về thuế và tiền chậm nộp thuế, không được trừ khi tính thuế TNDN",
        "phat": "Khoản tiền phạt do vi phạm hành chính không được trừ khi xác định thu nhập chịu thuế (Luật 67/2025 Điều 9 khoản 2 điểm b). Nghị định 320/2025 Điều 10 khoản 2 nêu rõ gồm vi phạm pháp luật về thuế, kể cả tiền chậm nộp thuế theo Luật Quản lý thuế.",
        "cite": "Luật 67/2025/QH15 Điều 9 khoản 2 điểm b; Nghị định 320/2025/NĐ-CP Điều 10 khoản 2",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/luat-so-67-2025-qh15-45557.htm"
          ],
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-320-2025-nd-cp-46841.htm"
          ]
        ]
      },
      {
        "id": "rr-vi-pham-hop-dong",
        "muc": "vua",
        "rui": "Vi phạm hợp đồng dịch vụ trưng bày, như không trưng bày đúng thỏa thuận hoặc chậm trả thù lao",
        "phat": "Đây là chế tài hợp đồng giữa hai bên, không phải xử phạt hành chính. Phạt vi phạm chỉ áp dụng nếu hợp đồng có thỏa thuận và không quá 8% giá trị phần nghĩa vụ bị vi phạm, trừ trường hợp Điều 266 (Luật Thương mại Điều 300, 301). Chậm trả thù lao dịch vụ: bên bị vi phạm được đòi tiền lãi theo lãi suất nợ quá hạn trung bình trên thị trường, trừ khi có thỏa thuận khác hoặc pháp luật có quy định khác (Điều 306).",
        "cite": "Luật Thương mại 36/2005/QH11 Điều 300, 301, 306",
        "chk": "goc",
        "nguon": [
          [
            "Công báo (bản hợp nhất 113/VBHN-VPQH ngày 27/08/2025)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ]
        ]
      }
    ],
    "ls": [
      {
        "ngay": "01/01/2006",
        "vb": "36/2005/QH11",
        "noi": "Luật Thương mại có hiệu lực. Mục 3 Chương IV quy định về trưng bày, giới thiệu hàng hóa, dịch vụ.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo (bản hợp nhất 113/VBHN-VPQH ngày 27/08/2025)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-46050.htm"
          ]
        ]
      },
      {
        "ngay": "05/12/2020",
        "vb": "125/2020/NĐ-CP",
        "noi": "Nghị định xử phạt vi phạm hành chính về thuế, hóa đơn có hiệu lực. Các mức phạt về hóa đơn, khai sai thuế, trốn thuế trong trang này lấy từ nghị định này (bản hợp nhất 27/2026).",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-125-2020-nd-cp-32305.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2025",
        "vb": "48/2024/QH15",
        "noi": "Luật Thuế GTGT có hiệu lực; Luật 13/2008 hết hiệu lực. Điều 14 khoản 2: điều kiện khấu trừ gồm hóa đơn GTGT và chứng từ thanh toán không dùng tiền mặt, trừ một số trường hợp đặc thù do Chính phủ quy định.",
        "chk": "goc",
        "nguon": [
          [
            "Bản gốc Luật 48/2024",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/01/luat48.pdf"
          ]
        ]
      },
      {
        "ngay": "01/07/2025",
        "vb": "181/2025/NĐ-CP",
        "noi": "Nghị định hướng dẫn Luật GTGT có hiệu lực. Điều 26: chứng từ thanh toán không dùng tiền mặt cho hàng hóa, dịch vụ mua vào từ 05 triệu đồng trở lên (đã gồm thuế). Bản hợp nhất 01/VBHN-BTC của Thông tư 219/2013 dùng ngưỡng 20 triệu đồng cho phần giá trị còn lại trả bằng tiền; Thông tư 219/2013 bị thay từ 01/07/2025 (Thông tư 69/2025).",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-181-2025-nd-cp-45379.htm"
          ],
          [
            "vanban.chinhphu.vn",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=214417"
          ],
          [
            "Công báo (bản hợp nhất 01/VBHN-BTC)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-01-vbhn-btc-41036.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2025",
        "vb": "174/2025/NĐ-CP",
        "noi": "Giảm thuế suất GTGT còn 8% cho cơ sở kinh doanh tính thuế theo phương pháp khấu trừ, với nhóm hàng hóa, dịch vụ ở khoản 1 Điều 1 (trừ các nhóm loại trừ), từ 01/07/2025 đến hết 31/12/2026. Nhóm tính thuế theo tỷ lệ % trên doanh thu được giảm 20% tỷ lệ % (khoản 2 điểm b).",
        "chk": "goc",
        "nguon": [
          [
            "vanban.chinhphu.vn",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=214310"
          ]
        ]
      },
      {
        "ngay": "01/10/2025",
        "vb": "67/2025/QH15",
        "noi": "Luật Thuế TNDN có hiệu lực từ 01/10/2025, áp dụng từ kỳ tính thuế 2025; Luật 14/2008 hết hiệu lực (Điều 19). Phần đầu bản hợp nhất 113/VBHN-VPQH ngày 20/05/2026 ghi năm 2026, khác Điều 19; AI theo Điều 19.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/luat-so-67-2025-qh15-45557.htm"
          ]
        ]
      },
      {
        "ngay": "15/12/2025",
        "vb": "320/2025/NĐ-CP",
        "noi": "Nghị định hướng dẫn Luật TNDN có hiệu lực từ ngày ký (15/12/2025), áp dụng từ kỳ tính thuế TNDN năm 2025. Riêng quy định chứng từ thanh toán không dùng tiền mặt (Điều 9 khoản 1 điểm c) áp dụng từ ngày Nghị định có hiệu lực (Điều 24 khoản 1 điểm b). Thông tư 96/2015 trước đó dùng ngưỡng 20 triệu đồng.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-320-2025-nd-cp-46841.htm"
          ],
          [
            "Thông tư 96/2015 (Công báo)",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-96-2015-tt-btc-14852.htm"
          ]
        ]
      },
      {
        "ngay": "01/01/2026",
        "vb": "75/2025/QH15",
        "noi": "Bãi bỏ Mục 2 Chương IV Luật Thương mại; sửa Điều 4 khoản 2: quảng cáo thương mại thực hiện theo pháp luật về quảng cáo.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/luat-so-75-2025-qh15-45566.htm"
          ]
        ]
      },
      {
        "ngay": "16/01/2026",
        "vb": "310/2025/NĐ-CP",
        "noi": "Sửa Nghị định 125/2020: sửa đổi, bổ sung khoản 2, khoản 3 và khoản 6 Điều 24 (xử phạt về lập hóa đơn).",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-310-2025-nd-cp-46755/60183.htm"
          ]
        ]
      },
      {
        "ngay": "12/03/2026",
        "vb": "20/2026/TT-BTC",
        "noi": "Thông tư hướng dẫn thuế TNDN có hiệu lực, áp dụng từ kỳ tính thuế 2025, thay Thông tư 78/2014 và 96/2015 (khoản 6). Khoản chi phát sinh trước 12/03/2026 mà Thông tư 96/2015 đã quy định cụ thể thì theo Thông tư 96/2015 cho kỳ 2025 (khoản 2); chứng từ không dùng tiền mặt áp dụng từ ngày Nghị định 320 có hiệu lực (khoản 3).",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-20-2026-tt-btc-469144.htm"
          ]
        ]
      },
      {
        "ngay": "20/06/2026",
        "vb": "144/2026/NĐ-CP",
        "noi": "Nghị định sửa Nghị định 181/2025 có hiệu lực. Điều 4 sửa điểm g khoản 2 Điều 26: mua trả chậm, trả góp từ 05 triệu đồng, chưa đến hạn thanh toán thì vẫn khấu trừ; đến hạn mà thiếu chứng từ không dùng tiền mặt thì điều chỉnh giảm phần giá trị đó.",
        "chk": "goc",
        "nguon": [
          [
            "vanban.chinhphu.vn",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=218020"
          ]
        ]
      },
      {
        "ngay": "01/07/2026",
        "vb": "254/2026/NĐ-CP; 91/2026/TT-BTC",
        "noi": "Hóa đơn, chứng từ điện tử: Nghị định 254/2026 có hiệu lực; Nghị định 123/2020, Điều 1 Nghị định 41/2022 và Nghị định 70/2025 hết hiệu lực. Thông tư 91/2026 có hiệu lực cùng ngày.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ],
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-91-2026-tt-btc-470171/67424.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2026",
        "vb": "108/2025/QH15; 252/2026/NĐ-CP",
        "noi": "Luật Quản lý thuế 108/2025 có hiệu lực, Luật 38/2019 hết hiệu lực (trừ một số quy định). Nghị định 252/2026 hướng dẫn có hiệu lực cùng ngày và ghi Nghị định 125/2020 tiếp tục có hiệu lực cho đến khi có văn bản thay thế.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/luat-so-108-2025-qh15-468670.htm"
          ],
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"
          ]
        ]
      },
      {
        "ngay": "21/07/2026",
        "vb": "291/2026/NĐ-CP",
        "noi": "Nghị định sửa Nghị định 125/2020: sửa điểm d khoản 3 Điều 5 và bổ sung Điều 19a (xử phạt hành vi về cung cấp thông tin phục vụ trao đổi thông tin thuế). Hiệu lực từ ngày ký ban hành (21/07/2026).",
        "chk": "goc",
        "nguon": [
          [
            "Công báo",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-291-2026-nd-cp-470143/67309.htm"
          ]
        ]
      },
      {
        "ngay": "27/08/2026",
        "vb": "27/2026/VBHN-NĐ-BTC",
        "noi": "Văn bản hợp nhất Nghị định 125/2020, gộp Nghị định 102/2021, 310/2025 và 291/2026. Trang này lấy mức phạt hiện hành từ bản hợp nhất này.",
        "chk": "goc",
        "nguon": [
          [
            "vbpl.vn (bản hợp nhất 27/2026/VBHN-NĐ-BTC)",
            "https://vbpl.vn/van-ban/chi-tiet/van-ban-hop-nhat-so-27-2026-vbhn-nd-btc-hop-nhat-nghi-dinh-so-125-2020-nd-cp-ngay-19-thang-10-nam-2020-cua-chinh-phu-quy-dinh-xu-phat-vi-pham-hanh-chinh-ve-thue-hoa-don--5b9dc850-aa87-11f1-bce9-3116fe8dfcfc"
          ],
          [
            "Bản hợp nhất 27/2026 (datafiles.chinhphu.vn)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ]
      }
    ]
  },
  {
    "id": "cd-luong-toi-thieu",
    "area": "nhansu",
    "name": "Lương tối thiểu vùng",
    "intro": "Gom bốn lớp quy định: Bộ luật Lao động (lương công việc không thấp hơn mức tối thiểu), Nghị định 399/2026/NĐ-CP (mức tháng, giờ theo vùng từ 01/01/2027, cách xác định vùng, quy đổi lương, rà soát hợp đồng), Luật BHXH 2024 cùng Nghị định 158/2025 (điểm chạm sang tiền lương đóng BHXH) và Nghị định 283/2026/NĐ-CP (xử phạt).",
    "rows": [
      {
        "layer": "Nguyên tắc tiền lương",
        "cite": "Bộ luật Lao động 45/2019/QH14 (bản hợp nhất 18/VBHN-VPQH) · Điều 90 khoản 1, 2",
        "chk": "goc",
        "body": "Tiền lương gồm mức lương theo công việc hoặc chức danh, phụ cấp lương và các khoản bổ sung khác. Điều kiện không được thấp hơn mức lương tối thiểu được đặt cho riêng mức lương theo công việc hoặc chức danh.",
        "quote": "“1. Tiền lương là số tiền mà người sử dụng lao động trả cho người lao động theo thỏa thuận để thực hiện công việc, bao gồm mức lương theo công việc hoặc chức danh, phụ cấp lương và các khoản bổ sung khác. 2. Mức lương theo công việc hoặc chức danh không được thấp hơn mức lương tối thiểu.”",
        "ghi": "Văn bản không nói thẳng phụ cấp lương hay khoản bổ sung khác có được cộng vào để đạt mức tối thiểu hay không. Bản hợp nhất 18/VBHN-VPQH gộp ba luật sửa đổi (71/2025, 113/2025, 124/2025); AI đối chiếu Điều 90 với bản gốc 2019 thì chữ giống nhau.",
        "nguon": [
          [
            "Công báo: Văn bản hợp nhất 18/VBHN-VPQH (Bộ luật Lao động, 12/02/2026)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ],
          [
            "Công báo: Bộ luật Lao động 45/2019/QH14 (bản gốc)",
            "https://congbao.chinhphu.vn/van-ban/nghi-quyet-so-45-2019-qh14-30232/29070.htm"
          ]
        ]
      },
      {
        "layer": "Khái niệm mức lương tối thiểu",
        "cite": "Bộ luật Lao động 45/2019/QH14 · Điều 91 khoản 1, 2, 4",
        "chk": "goc",
        "body": "Mức lương tối thiểu là mức lương thấp nhất trả cho người lao động làm công việc giản đơn nhất trong điều kiện lao động bình thường; xác lập theo vùng, ấn định theo tháng, giờ. Chính phủ quy định chi tiết, quyết định và công bố mức này trên cơ sở khuyến nghị của Hội đồng tiền lương quốc gia.",
        "quote": "“Mức lương tối thiểu là mức lương thấp nhất được trả cho người lao động làm công việc giản đơn nhất trong điều kiện lao động bình thường … Mức lương tối thiểu được xác lập theo vùng, ấn định theo tháng, giờ.”",
        "nguon": [
          [
            "Công báo: Văn bản hợp nhất 18/VBHN-VPQH (Bộ luật Lao động, 12/02/2026)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ],
          [
            "Công báo: Bộ luật Lao động 45/2019/QH14 (bản gốc)",
            "https://congbao.chinhphu.vn/van-ban/nghi-quyet-so-45-2019-qh14-30232/29070.htm"
          ]
        ]
      },
      {
        "layer": "Phạm vi và đối tượng (từ 01/01/2027)",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 1, Điều 2 khoản 1, 2",
        "chk": "goc",
        "body": "Nghị định quy định mức lương tối thiểu tháng và mức lương tối thiểu giờ theo vùng cho người lao động làm việc theo hợp đồng lao động. Người sử dụng lao động gồm doanh nghiệp theo Luật Doanh nghiệp và cơ quan, tổ chức, hợp tác xã, hộ gia đình, cá nhân có thuê mướn, sử dụng người lao động theo thỏa thuận.",
        "quote": "“Nghị định này quy định mức lương tối thiểu tháng và mức lương tối thiểu giờ theo vùng áp dụng đối với người lao động làm việc theo hợp đồng lao động.”",
        "ghi": "AI: Nghị định chỉ nói tới người làm việc theo hợp đồng lao động. Cộng tác viên, người sáng tạo nội dung có thuộc diện này hay không phụ thuộc bản chất quan hệ giữa hai bên; trang này không phân tích.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ]
        ]
      },
      {
        "layer": "Mức lương tối thiểu từ 01/01/2027",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 3 khoản 1 (hiệu lực 01/01/2027)",
        "chk": "goc",
        "body": "Vùng I: 5.700.000 đồng/tháng, 27.400 đồng/giờ. Vùng II: 5.080.000 đồng/tháng, 24.400 đồng/giờ. Vùng III: 4.450.000 đồng/tháng, 21.400 đồng/giờ. Vùng IV: 4.040.000 đồng/tháng, 19.400 đồng/giờ.",
        "quote": "“Vùng I 5.700.000 27.400 Vùng II 5.080.000 24.400 Vùng III 4.450.000 21.400 Vùng IV 4.040.000 19.400”",
        "ghi": "Trích bảng của văn bản (cột: vùng, đồng/tháng, đồng/giờ). AI tính so với Nghị định 293/2025: vùng I tăng 390.000 đồng/tháng (khoảng 7,3%), vùng II tăng 350.000 (7,4%), vùng III tăng 310.000 (7,5%), vùng IV tăng 340.000 (9,2%); mức giờ tăng 1.900, 1.700, 1.400 và 1.600 đồng.",
        "tone": "warn",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ],
          [
            "Công báo: Nghị định 293/2025/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-293-2025-nd-cp-46568.htm"
          ]
        ]
      },
      {
        "layer": "Mức hiện hành đến hết 31/12/2026",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 5 khoản 1, 2; Nghị định 293/2025/NĐ-CP · Điều 3 khoản 1, Điều 5 khoản 1",
        "chk": "goc",
        "body": "Nghị định 293/2025 còn hiệu lực đến hết 31/12/2026: vùng I 5.310.000 đồng/tháng (25.500 đồng/giờ), vùng II 4.730.000 (22.700), vùng III 4.140.000 (20.000), vùng IV 3.700.000 (17.800). Nghị định 399 có hiệu lực từ 01/01/2027 và từ đó Nghị định 293 hết hiệu lực.",
        "quote": "“1. Nghị định này có hiệu lực thi hành từ ngày 01 tháng 01 năm 2027. 2. Nghị định số 293/2025/NĐ-CP ngày 10 tháng 11 năm 2025 của Chính phủ quy định mức lương tối thiểu đối với người lao động làm việc theo hợp đồng lao động hết hiệu lực kể từ ngày Nghị định này có hiệu lực thi hành.”",
        "ghi": "Khoản 5 Điều 5 Nghị định 293 (giữ mức lương tối thiểu tại thời điểm 31/12/2025 cho người lao động tuyển dụng đến hết 31/12/2025 nếu phụ lục mới làm mức của địa bàn thấp đi) hết hiệu lực cùng Nghị định 293. AI không thấy khoản tương tự trong Nghị định 399.",
        "tone": "warn",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ],
          [
            "Công báo: Nghị định 293/2025/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-293-2025-nd-cp-46568.htm"
          ]
        ]
      },
      {
        "layer": "Xác định vùng",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 3 khoản 2, khoản 3 điểm a, b và Phụ lục",
        "chk": "goc",
        "body": "Vùng được xác định theo nơi hoạt động của người sử dụng lao động, tra theo Phụ lục. Hoạt động trên địa bàn thuộc vùng nào thì áp dụng mức của vùng đó; có đơn vị, chi nhánh ở các địa bàn có mức khác nhau thì mỗi đơn vị, chi nhánh áp dụng mức của địa bàn nơi mình hoạt động.",
        "quote": "“a) Người sử dụng lao động hoạt động trên địa bàn thuộc vùng nào thì áp dụng mức lương tối thiểu quy định đối với địa bàn đó. … b) Người sử dụng lao động có đơn vị, chi nhánh hoạt động trên các địa bàn có mức lương tối thiểu khác nhau thì đơn vị, chi nhánh hoạt động ở địa bàn nào, áp dụng mức lương tối thiểu quy định đối với địa bàn đó.”",
        "ghi": "Phụ lục chia theo từng tỉnh, thành phố rồi theo phường, xã. Ví dụ mục Hà Nội liệt kê tên các phường, xã vùng I và ghi vùng II là \"các xã, phường còn lại\"; phải tra từng phường, xã.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ],
          [
            "Cổng TTĐT Chính phủ: Phụ lục địa bàn kèm Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_7-signed.pdf"
          ]
        ]
      },
      {
        "layer": "Xác định vùng (khu đặc thù, đổi tên, hợp nhất)",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 3 khoản 3 điểm c, d, đ",
        "chk": "goc",
        "body": "Hoạt động trong khu công nghiệp, khu chế xuất, khu công nghệ cao, khu công nghệ số tập trung, khu kinh tế đặc biệt, khu thương mại tự do, khu nông nghiệp ứng dụng công nghệ cao nằm trên các địa bàn có mức khác nhau: áp dụng địa bàn có mức cao nhất. Địa bàn đổi tên hoặc chia: tạm áp dụng mức của địa bàn trước đó. Địa bàn lập từ nhiều địa bàn có mức khác nhau: áp dụng mức cao nhất. Cả hai trường hợp sau kéo dài đến khi Chính phủ có quy định mới.",
        "quote": "“c) Người sử dụng lao động hoạt động trong khu công nghiệp, khu chế xuất, khu công nghệ cao, khu công nghệ số tập trung, khu kinh tế đặc biệt, khu thương mại tự do, khu nông nghiệp ứng dụng công nghệ cao nằm trên các địa bàn có mức lương tối thiểu khác nhau thì áp dụng theo địa bàn có mức lương tối thiểu cao nhất.”",
        "ghi": "AI so với Điều 3 khoản 3 điểm c Nghị định 293/2025: bản 399 thêm khu kinh tế đặc biệt, khu thương mại tự do và khu nông nghiệp ứng dụng công nghệ cao vào danh sách khu.",
        "tone": "warn",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ],
          [
            "Công báo: Nghị định 293/2025/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-293-2025-nd-cp-46568.htm"
          ]
        ]
      },
      {
        "layer": "Cách áp dụng mức tháng và mức giờ",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 4 khoản 1, 2",
        "chk": "goc",
        "body": "Mức tháng là mức thấp nhất làm cơ sở thỏa thuận và trả lương cho người hưởng lương theo tháng: mức lương theo công việc hoặc chức danh của người làm đủ thời giờ làm việc bình thường trong tháng và hoàn thành định mức lao động hoặc công việc đã thỏa thuận không được thấp hơn mức tháng. Mức giờ áp dụng tương tự cho người hưởng lương theo giờ.",
        "quote": "“1. Mức lương tối thiểu tháng là mức lương thấp nhất làm cơ sở để thỏa thuận và trả lương đối với người lao động áp dụng hình thức trả lương theo tháng, bảo đảm mức lương theo công việc hoặc chức danh của người lao động làm việc đủ thời giờ làm việc bình thường trong tháng và hoàn thành định mức lao động hoặc công việc đã thỏa thuận không được thấp hơn mức lương tối thiểu tháng.”",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ]
        ]
      },
      {
        "layer": "Quy đổi lương tuần, ngày, sản phẩm, khoán",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 4 khoản 3 điểm a, b",
        "chk": "goc",
        "body": "Lương theo tuần, ngày, sản phẩm hoặc khoán khi quy đổi ra tháng hoặc giờ không được thấp hơn mức tối thiểu tháng hoặc giờ, tính trên thời giờ làm việc bình thường do người sử dụng lao động lựa chọn. Tháng = lương tuần × 52 tuần ÷ 12 tháng, hoặc lương ngày × số ngày làm việc bình thường trong tháng, hoặc lương sản phẩm, khoán trong thời giờ làm việc bình thường của tháng. Giờ = lương tuần, ngày ÷ số giờ làm việc bình thường trong tuần, ngày; hoặc lương sản phẩm, khoán ÷ số giờ làm việc để làm ra sản phẩm, thực hiện nhiệm vụ khoán.",
        "quote": "“a) Mức lương quy đổi theo tháng bằng mức lương theo tuần nhân với 52 tuần chia cho 12 tháng; hoặc bằng mức lương theo ngày nhân với số ngày làm việc bình thường trong tháng; hoặc bằng mức lương theo sản phẩm, lương khoán thực hiện trong thời giờ làm việc bình thường trong tháng.”",
        "ghi": "Thời giờ làm việc bình thường theo Bộ luật Lao động Điều 105: không quá 08 giờ/ngày và 48 giờ/tuần; nếu quy định theo tuần thì không quá 10 giờ/ngày và 48 giờ/tuần.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ],
          [
            "Công báo: Văn bản hợp nhất 18/VBHN-VPQH (Bộ luật Lao động, 12/02/2026)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ]
        ]
      },
      {
        "layer": "Thỏa thuận có lợi hơn",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 5 khoản 3 (phần sau)",
        "chk": "goc",
        "body": "Nội dung đã thỏa thuận, cam kết trong hợp đồng lao động, thỏa ước lao động tập thể hoặc thỏa thuận hợp pháp khác có lợi hơn cho người lao động so với Nghị định thì tiếp tục được thực hiện, trừ khi các bên thỏa thuận khác. Văn bản nêu ví dụ: lương công việc đòi hỏi qua đào tạo nghề cao hơn ít nhất 7% so với mức tối thiểu; công việc nặng nhọc, độc hại, nguy hiểm cao hơn ít nhất 5%; đặc biệt nặng nhọc, độc hại, nguy hiểm cao hơn ít nhất 7% so với công việc phức tạp tương đương trong điều kiện bình thường.",
        "quote": "“Đối với các nội dung đã thỏa thuận, cam kết trong hợp đồng lao động, thoả ước lao động tập thể hoặc các thoả thuận hợp pháp khác có lợi hơn cho người lao động … thì tiếp tục được thực hiện, trừ trường hợp các bên có thoả thuận khác.”",
        "ghi": "Các tỷ lệ 7%, 5%, 7% nằm trong ngoặc làm ví dụ. Văn bản không nói thẳng thỏa thuận ghi theo công thức tính từ mức tối thiểu sẽ tự tăng theo mức mới hay giữ nguyên; xem mục Rủi ro.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ]
        ]
      },
      {
        "layer": "Rà soát và điểm chạm sang làm thêm giờ, làm đêm",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 5 khoản 3 (phần đầu)",
        "chk": "goc",
        "body": "Người sử dụng lao động phải tổ chức rà soát các thỏa thuận trong hợp đồng lao động, thỏa ước lao động tập thể và các quy chế, quy định để điều chỉnh, bổ sung cho phù hợp. Không được xóa bỏ hoặc cắt giảm các chế độ tiền lương khi người lao động làm thêm giờ, làm việc vào ban đêm, chế độ bồi dưỡng bằng hiện vật và các chế độ khác theo pháp luật lao động.",
        "quote": "“Người sử dụng lao động có trách nhiệm tổ chức rà soát lại các thoả thuận trong hợp đồng lao động, thoả ước lao động tập thể và các quy chế, quy định của người sử dụng lao động để điều chỉnh, bổ sung cho phù hợp; không được xoá bỏ hoặc cắt giảm các chế độ tiền lương khi người lao động làm thêm giờ, làm việc vào ban đêm, chế độ bồi dưỡng bằng hiện vật và các chế độ khác theo quy định của pháp luật lao động.”",
        "tone": "warn",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ]
        ]
      },
      {
        "layer": "Làm thêm giờ, làm đêm",
        "cite": "Bộ luật Lao động 45/2019/QH14 · Điều 98 khoản 1, 2, 3",
        "chk": "goc",
        "body": "Làm thêm giờ được trả theo đơn giá tiền lương hoặc tiền lương thực trả theo công việc đang làm, ít nhất 150% (ngày thường), 200% (ngày nghỉ hằng tuần), 300% (ngày lễ, tết, nghỉ có hưởng lương, chưa kể tiền lương ngày đó với người hưởng lương ngày). Làm đêm được trả thêm ít nhất 30%. Làm thêm giờ vào ban đêm được trả thêm 20% nữa ngoài các mức trên.",
        "quote": "“1. Người lao động làm thêm giờ được trả lương tính theo đơn giá tiền lương hoặc tiền lương thực trả theo công việc đang làm như sau: a) Vào ngày thường, ít nhất bằng 150%; b) Vào ngày nghỉ hằng tuần, ít nhất bằng 200%; c) Vào ngày nghỉ lễ, tết, ngày nghỉ có hưởng lương, ít nhất bằng 300% chưa kể tiền lương ngày lễ, tết, ngày nghỉ có hưởng lương đối với người lao động hưởng lương ngày. … 2. Người lao động làm việc vào ban đêm thì được trả thêm ít nhất bằng 30% tiền lương tính theo đơn giá tiền lương hoặc tiền lương thực trả theo công việc của ngày làm việc bình thường.”",
        "ghi": "Căn cứ tính là đơn giá tiền lương hoặc tiền lương thực trả theo công việc, không phải mức lương tối thiểu vùng. Nghị định hướng dẫn chi tiết Điều 98 (khoản 4) AI chưa tải đọc ở phiên này.",
        "nguon": [
          [
            "Công báo: Văn bản hợp nhất 18/VBHN-VPQH (Bộ luật Lao động, 12/02/2026)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ],
          [
            "Công báo: Bộ luật Lao động 45/2019/QH14 (bản gốc)",
            "https://congbao.chinhphu.vn/van-ban/nghi-quyet-so-45-2019-qh14-30232/29070.htm"
          ]
        ]
      },
      {
        "layer": "Lương ngừng việc",
        "cite": "Bộ luật Lao động 45/2019/QH14 · Điều 99 khoản 2, 3",
        "chk": "goc",
        "body": "Ngừng việc do lỗi của người lao động: những người lao động khác cùng đơn vị phải ngừng việc được trả theo mức hai bên thỏa thuận nhưng không thấp hơn mức lương tối thiểu. Ngừng việc vì sự cố điện, nước không do lỗi của người sử dụng lao động, thiên tai, hỏa hoạn, dịch bệnh nguy hiểm, địch họa, di dời địa điểm theo yêu cầu cơ quan nhà nước hoặc lý do kinh tế: từ 14 ngày làm việc trở xuống thì không thấp hơn mức tối thiểu; trên 14 ngày thì 14 ngày đầu không thấp hơn mức tối thiểu.",
        "quote": "“2. Nếu do lỗi của người lao động thì người đó không được trả lương; những người lao động khác trong cùng đơn vị phải ngừng việc thì được trả lương theo mức do hai bên thỏa thuận nhưng không được thấp hơn mức lương tối thiểu; … a) Trường hợp ngừng việc từ 14 ngày làm việc trở xuống thì tiền lương ngừng việc được thỏa thuận không thấp hơn mức lương tối thiểu;”",
        "nguon": [
          [
            "Công báo: Văn bản hợp nhất 18/VBHN-VPQH (Bộ luật Lao động, 12/02/2026)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ],
          [
            "Công báo: Bộ luật Lao động 45/2019/QH14 (bản gốc)",
            "https://congbao.chinhphu.vn/van-ban/nghi-quyet-so-45-2019-qh14-30232/29070.htm"
          ]
        ]
      },
      {
        "layer": "Thang lương, bảng lương",
        "cite": "Bộ luật Lao động 45/2019/QH14 · Điều 93 khoản 1, 3",
        "chk": "goc",
        "body": "Người sử dụng lao động phải xây dựng thang lương, bảng lương và định mức lao động làm cơ sở thỏa thuận mức lương theo công việc hoặc chức danh trong hợp đồng và trả lương. Phải tham khảo ý kiến tổ chức đại diện người lao động tại cơ sở (nơi có) khi xây dựng; thang lương, bảng lương và mức lao động phải công bố công khai tại nơi làm việc trước khi thực hiện.",
        "quote": "“1. Người sử dụng lao động phải xây dựng thang lương, bảng lương và định mức lao động làm cơ sở để tuyển dụng, sử dụng lao động, thỏa thuận mức lương theo công việc hoặc chức danh ghi trong hợp đồng lao động và trả lương cho người lao động. … Thang lương, bảng lương và mức lao động phải được công bố công khai tại nơi làm việc trước khi thực hiện.”",
        "nguon": [
          [
            "Công báo: Văn bản hợp nhất 18/VBHN-VPQH (Bộ luật Lao động, 12/02/2026)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ],
          [
            "Công báo: Bộ luật Lao động 45/2019/QH14 (bản gốc)",
            "https://congbao.chinhphu.vn/van-ban/nghi-quyet-so-45-2019-qh14-30232/29070.htm"
          ]
        ]
      },
      {
        "layer": "Bảng kê trả lương",
        "cite": "Bộ luật Lao động 45/2019/QH14 · Điều 95 khoản 3",
        "chk": "goc",
        "body": "Mỗi lần trả lương, người sử dụng lao động phải thông báo bảng kê trả lương cho người lao động, ghi rõ tiền lương, tiền lương làm thêm giờ, tiền lương làm việc vào ban đêm, nội dung và số tiền bị khấu trừ (nếu có).",
        "quote": "“3. Mỗi lần trả lương, người sử dụng lao động phải thông báo bảng kê trả lương cho người lao động, trong đó ghi rõ tiền lương, tiền lương làm thêm giờ, tiền lương làm việc vào ban đêm, nội dung và số tiền bị khấu trừ (nếu có).”",
        "nguon": [
          [
            "Công báo: Văn bản hợp nhất 18/VBHN-VPQH (Bộ luật Lao động, 12/02/2026)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ],
          [
            "Công báo: Bộ luật Lao động 45/2019/QH14 (bản gốc)",
            "https://congbao.chinhphu.vn/van-ban/nghi-quyet-so-45-2019-qh14-30232/29070.htm"
          ]
        ]
      },
      {
        "layer": "Bảo hiểm xã hội: tiền lương làm căn cứ đóng",
        "cite": "Luật Bảo hiểm xã hội 41/2024/QH15 · Điều 7; Điều 31 khoản 1 điểm b, đ (hiệu lực 01/07/2025)",
        "chk": "goc",
        "body": "Với người lao động theo chế độ tiền lương do người sử dụng lao động quyết định, tiền lương làm căn cứ đóng BHXH bắt buộc là tiền lương tháng gồm mức lương theo công việc hoặc chức danh, phụ cấp lương và các khoản bổ sung khác được thỏa thuận trả thường xuyên, ổn định mỗi kỳ trả lương. Mức thấp nhất bằng mức tham chiếu, cao nhất 20 lần mức tham chiếu tại thời điểm đóng. Mức tham chiếu do Chính phủ quyết định.",
        "quote": "“b) Người lao động thuộc đối tượng thực hiện chế độ tiền lương do người sử dụng lao động quyết định thì tiền lương làm căn cứ đóng bảo hiểm xã hội bắt buộc là tiền lương tháng, bao gồm mức lương theo công việc hoặc chức danh, phụ cấp lương và các khoản bổ sung khác được thỏa thuận trả thường xuyên, ổn định trong mỗi kỳ trả lương. … đ) Tiền lương làm căn cứ đóng bảo hiểm xã hội bắt buộc thấp nhất bằng mức tham chiếu và cao nhất bằng 20 lần mức tham chiếu tại thời điểm đóng.”",
        "ghi": "AI đọc Điều 31 và Điều 7 Luật 41/2024 và không thấy điều nào dùng mức lương tối thiểu vùng làm mức thấp nhất để đóng BHXH bắt buộc; mức thấp nhất ghi là mức tham chiếu. AI chưa kiểm được việc Quốc hội có thông qua luật sửa đổi Luật BHXH 2024 trong kỳ họp cuối năm 2026 hay chưa.",
        "nguon": [
          [
            "Công báo: Luật Bảo hiểm xã hội 41/2024/QH15",
            "https://congbao.chinhphu.vn/van-ban/luat-so-41-2024-qh15-42576.htm"
          ]
        ]
      },
      {
        "layer": "Bảo hiểm xã hội: hướng dẫn chi tiết và mức tham chiếu",
        "cite": "Nghị định 158/2025/NĐ-CP · Điều 5 khoản 2, Điều 7 khoản 1; Nghị định 161/2026/NĐ-CP · Điều 3 khoản 2",
        "chk": "xn",
        "body": "Nghị định 158: mức lương theo công việc hoặc chức danh tính theo tháng theo thang lương, bảng lương và được thỏa thuận trong hợp đồng; phụ cấp lương và khoản bổ sung khác chỉ tính khi xác định được mức tiền cụ thể, thỏa thuận trong hợp đồng và trả thường xuyên, ổn định, không tính khoản phụ thuộc hoặc biến động theo năng suất, quá trình làm việc, chất lượng công việc. Khi chưa bãi bỏ mức lương cơ sở thì mức tham chiếu bằng mức lương cơ sở; từ 01/07/2026 mức lương cơ sở là 2.530.000 đồng/tháng.",
        "quote": "“2. Khi chưa bãi bỏ mức lương cơ sở thì mức tham chiếu quy định tại Luật Bảo hiểm xã hội bằng mức lương cơ sở.”",
        "ghi": "Nghị định 115/2015/NĐ-CP (hướng dẫn cũ về BHXH bắt buộc) hết hiệu lực từ 01/07/2025 theo Điều 44 Nghị định 158; AI chưa đọc nội dung cũ này.",
        "xn": "AI nối Điều 5 khoản 2 Nghị định 158 với Điều 3 khoản 2 Nghị định 161 để suy ra mức thấp nhất hiện nay là 2.530.000 đồng/tháng; AI chưa tìm văn bản riêng của Chính phủ quy định mức tham chiếu khác. Việc mức lương tối thiểu tăng kéo theo tiền lương đóng BHXH tăng chỉ là hệ quả AI suy ra: khi mức lương theo công việc trong hợp đồng tăng thì tiền lương tháng làm căn cứ đóng tăng theo. Cần người làm BHXH xác nhận.",
        "nguon": [
          [
            "Công báo: Nghị định 158/2025/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-158-2025-nd-cp-45240.htm"
          ],
          [
            "Công báo: Nghị định 161/2026/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-161-2026-nd-cp-469550/65052.htm"
          ]
        ]
      },
      {
        "layer": "Xử phạt hiện hành",
        "cite": "Nghị định 283/2026/NĐ-CP · Điều 3 khoản 4, Điều 7 khoản 1, 2, Điều 23, Điều 66 khoản 1, 4",
        "chk": "goc",
        "body": "Từ 10/09/2026 Nghị định 283/2026 là văn bản xử phạt hiện hành về lao động, BHXH, thay Nghị định 12/2022/NĐ-CP. Mức phạt tiền ghi trong Chương II là mức đối với cá nhân; tổ chức, kể cả doanh nghiệp, bị phạt gấp 02 lần. Thời hiệu xử phạt vi phạm hành chính về lao động, BHXH là 01 năm. Điều 23 là điều về tiền lương; mức phạt chi tiết xem phần Rủi ro.",
        "quote": "“4. Nghị định số 12/2022/NĐ-CP ngày 17 tháng 01 năm 2022 của Chính phủ quy định xử phạt vi phạm hành chính trong lĩnh vực lao động, bảo hiểm xã hội, người lao động Việt Nam đi làm việc ở nước ngoài theo hợp đồng hết hiệu lực thi hành kể từ ngày Nghị định này có hiệu lực thi hành.”",
        "ghi": "AI chưa đọc Nghị định 12/2022/NĐ-CP nên không so mức phạt cũ với mức mới.",
        "nguon": [
          [
            "Công báo: Nghị định 283/2026/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ]
        ]
      }
    ],
    "ct": [
      {
        "id": "danh-muc-noi-hoat-dong",
        "text": "Danh mục nơi hoạt động của người sử dụng lao động (trụ sở, từng đơn vị, chi nhánh có người làm việc theo hợp đồng lao động), ghi địa chỉ đến phường, xã, kèm bản đối chiếu với Phụ lục Nghị định 399 để xác định vùng I, II, III hay IV; lưu ngày đối chiếu và người đối chiếu.",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 3 khoản 2, 3 và Phụ lục"
      },
      {
        "id": "bang-vung-muc",
        "text": "Bảng nơi hoạt động, vùng, mức tháng và mức giờ áp dụng từ 01/01/2027; ghi riêng nơi nằm trong khu công nghiệp, khu chế xuất, khu kinh tế đặc biệt... hoặc địa bàn đổi tên, chia, hợp nhất, kèm căn cứ áp dụng mức cao nhất hoặc mức của địa bàn trước đó.",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 3 khoản 3 điểm c, d, đ"
      },
      {
        "id": "ra-soat-hop-dong",
        "text": "Bảng rà soát toàn bộ hợp đồng lao động, phụ lục, thỏa ước lao động tập thể, thang lương, bảng lương, quy chế lương và thưởng: từng người, mức lương theo công việc hoặc chức danh hiện tại, mức tối thiểu của vùng nơi làm việc từ 01/01/2027, chênh lệch và phương án điều chỉnh. Nên hoàn thành trước 01/01/2027 (AI đề xuất; Nghị định 399 giao trách nhiệm rà soát nhưng không đặt hạn).",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 5 khoản 3; Bộ luật Lao động · Điều 90 khoản 2"
      },
      {
        "id": "bang-quy-doi",
        "text": "Bảng quy đổi tháng và giờ cho người hưởng lương tuần, ngày, sản phẩm, khoán: ghi thời giờ làm việc bình thường đã chọn (giờ/ngày, giờ/tuần, số ngày làm việc bình thường trong tháng), công thức, kết quả và so sánh với mức tối thiểu.",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 4 khoản 3; Bộ luật Lao động · Điều 105"
      },
      {
        "id": "phu-luc-hop-dong",
        "text": "Hồ sơ điều chỉnh lương cho từng người: phụ lục hợp đồng lao động hoặc hợp đồng mới được ký, ngày hiệu lực, kèm quyết định điều chỉnh thang lương, bảng lương.",
        "cite": "Bộ luật Lao động · Điều 33 khoản 1, 2"
      },
      {
        "id": "tham-khao-cong-khai",
        "text": "Biên bản tham khảo ý kiến tổ chức đại diện người lao động tại cơ sở (nơi có) khi xây dựng hoặc điều chỉnh thang lương, bảng lương, định mức lao động; bằng chứng đã công bố công khai tại nơi làm việc trước khi thực hiện.",
        "cite": "Bộ luật Lao động · Điều 93 khoản 3; Nghị định 283/2026/NĐ-CP · Điều 23 khoản 1"
      },
      {
        "id": "doi-chieu-them-gio-dem",
        "text": "Bảng so sánh trước và sau điều chỉnh về đơn giá làm thêm giờ (150%, 200%, 300%), làm đêm (30%), làm thêm giờ ban đêm (20%) và chế độ bồi dưỡng bằng hiện vật, để chứng minh không xóa bỏ hoặc cắt giảm; lưu cách tính đơn giá giờ.",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 5 khoản 3; Bộ luật Lao động · Điều 98"
      },
      {
        "id": "danh-muc-thoa-thuan-co-loi",
        "text": "AI đề xuất (luật không bắt buộc lập): danh mục các thỏa thuận đang trả cao hơn mức tối thiểu (nguồn: hợp đồng, thỏa ước, quy chế; nội dung; tỷ lệ hoặc số tiền), đánh dấu riêng thỏa thuận ghi theo công thức tính từ mức tối thiểu để người có thẩm quyền quyết định cách áp dụng sau 01/01/2027.",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 5 khoản 3 (phần sau)"
      },
      {
        "id": "bang-ke-tra-luong",
        "text": "Bảng kê trả lương mỗi kỳ ghi rõ tiền lương, tiền lương làm thêm giờ, tiền lương làm việc vào ban đêm, nội dung và số tiền bị khấu trừ (nếu có); kiểm kỳ lương đầu tiên sau 01/01/2027.",
        "cite": "Bộ luật Lao động · Điều 95 khoản 3"
      },
      {
        "id": "ngung-viec",
        "text": "Biên bản ngừng việc ghi nguyên nhân, số ngày làm việc ngừng và tiền lương ngừng việc đã trả; đối chiếu để không thấp hơn mức lương tối thiểu trong các trường hợp Điều 99 quy định mức sàn.",
        "cite": "Bộ luật Lao động · Điều 99 khoản 2, 3"
      },
      {
        "id": "doi-chieu-bhxh",
        "text": "AI đề xuất (luật không bắt buộc lập): bảng đối chiếu tiền lương đăng ký đóng BHXH bắt buộc với tiền lương tháng trong hợp đồng sau điều chỉnh (mức lương theo công việc, phụ cấp lương, khoản bổ sung trả thường xuyên, ổn định), lập trước kỳ đóng tháng 01/2027.",
        "cite": "Luật Bảo hiểm xã hội 41/2024/QH15 · Điều 31 khoản 1 điểm b; Nghị định 158/2025/NĐ-CP · Điều 7 khoản 1"
      }
    ],
    "rr": [
      {
        "id": "luong-thap-hon-toi-thieu",
        "muc": "cao",
        "rui": "Từ 01/01/2027 vẫn trả mức lương theo công việc hoặc chức danh (hoặc lương tuần, ngày, sản phẩm, khoán quy đổi ra tháng, giờ) thấp hơn mức tối thiểu mới của vùng.",
        "phat": "Phạt tiền theo số người lao động bị vi phạm. Mức trong Điều 23 khoản 3 là mức cá nhân: 20 đến 30 triệu đồng (1 đến 10 người), 30 đến 50 triệu (11 đến 50 người), 50 đến 75 triệu (từ 51 người). Doanh nghiệp là tổ chức nên gấp 02 lần (Điều 7; AI nhân đôi): 40 đến 60 triệu, 60 đến 100 triệu, 100 đến 150 triệu đồng. Buộc trả đủ tiền lương cộng lãi theo lãi suất tiền gửi không kỳ hạn cao nhất của các ngân hàng thương mại nhà nước tại thời điểm xử phạt. Thời hiệu 01 năm.",
        "cite": "Nghị định 283/2026/NĐ-CP · Điều 23 khoản 3, khoản 5 điểm a; Điều 7 khoản 1, 2 điểm b; Điều 3 khoản 4 điểm a",
        "chk": "goc",
        "nguon": [
          [
            "Công báo: Nghị định 283/2026/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ]
        ]
      },
      {
        "id": "sai-vung",
        "muc": "cao",
        "rui": "Xác định sai vùng: tra nhầm phường, xã trong Phụ lục; bỏ sót đơn vị, chi nhánh ở địa bàn có mức cao hơn; chưa cập nhật khi địa bàn đổi tên, chia, hợp nhất; áp sai quy tắc khu công nghiệp, khu kinh tế.",
        "phat": "AI suy ra: trả theo vùng thấp hơn vùng đúng thì thành hành vi trả lương thấp hơn mức lương tối thiểu (Điều 23 khoản 3 Nghị định 283), mức phạt như dòng trên. Nghị định 283 không có điều riêng về xác định sai vùng.",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 3 khoản 3; Nghị định 283/2026/NĐ-CP · Điều 23 khoản 3",
        "chk": "xn",
        "xn": "Mối liên hệ giữa Điều 3 Nghị định 399 và Điều 23 khoản 3 Nghị định 283 do AI suy ra; văn bản không nói thẳng.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ],
          [
            "Công báo: Nghị định 283/2026/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ]
        ]
      },
      {
        "id": "quy-doi-sai",
        "muc": "vua",
        "rui": "Lương theo tuần, ngày, sản phẩm hoặc khoán quy đổi ra tháng hoặc giờ (theo thời giờ làm việc bình thường mà người sử dụng lao động chọn) thấp hơn mức tối thiểu.",
        "phat": "AI suy ra: cùng chế tài trả lương thấp hơn mức tối thiểu (Điều 23 khoản 3 Nghị định 283), xem dòng đầu về mức phạt và buộc trả đủ cộng lãi.",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 4 khoản 3; Nghị định 283/2026/NĐ-CP · Điều 23 khoản 3",
        "chk": "xn",
        "xn": "AI nối Điều 4 khoản 3 Nghị định 399 với Điều 23 khoản 3 Nghị định 283; văn bản không nói thẳng quy đổi thấp là hành vi này, và không hướng dẫn cách tính khi người lao động làm không đủ ngày công.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ],
          [
            "Công báo: Nghị định 283/2026/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ]
        ]
      },
      {
        "id": "cat-giam-them-gio-dem",
        "muc": "vua",
        "rui": "Khi nâng lương cho đạt mức mới, gộp phụ cấp hoặc đơn giá làm thêm giờ, làm đêm vào lương cơ bản, hoặc giảm đơn giá, bồi dưỡng hiện vật, dẫn đến trả thiếu.",
        "phat": "Điều 23 khoản 2 phạt hành vi không trả hoặc trả không đủ tiền lương làm thêm giờ, tiền lương làm việc vào ban đêm. Mức cá nhân: 5 đến 10 triệu đồng (1 đến 10 người), 10 đến 20 triệu (11 đến 50), 20 đến 30 triệu (51 đến 100), 30 đến 40 triệu (101 đến 300), 40 đến 50 triệu (từ 301 người); tổ chức gấp 02 lần (Điều 7; AI nhân đôi). Buộc trả đủ cộng lãi (khoản 5 điểm a).",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 5 khoản 3; Nghị định 283/2026/NĐ-CP · Điều 23 khoản 2, khoản 5 điểm a; Điều 7",
        "chk": "goc",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ],
          [
            "Công báo: Nghị định 283/2026/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ]
        ]
      },
      {
        "id": "bhxh-thap",
        "muc": "vua",
        "rui": "Tăng lương theo mức mới nhưng vẫn đăng ký tiền lương làm căn cứ đóng BHXH theo mức cũ, thấp hơn tiền lương tháng (mức lương theo công việc, phụ cấp lương, khoản bổ sung ổn định) ghi trong hợp đồng.",
        "phat": "Điều 44 khoản 2 điểm a Nghị định 283: đăng ký tiền lương làm căn cứ đóng BHXH bắt buộc thấp hơn quy định tại khoản 1 Điều 31 Luật BHXH là hành vi trốn đóng; phạt 18% đến 20% tổng số tiền trốn đóng, tối đa không quá 75 triệu đồng theo văn bản; buộc đóng đủ và nộp 0,03%/ngày trên số tiền trốn đóng. AI chưa chắc cách áp dụng mức tối đa cho tổ chức theo Điều 7.",
        "cite": "Nghị định 283/2026/NĐ-CP · Điều 44 khoản 2 điểm a, khoản 3 điểm b; Luật BHXH 41/2024/QH15 · Điều 31 khoản 1",
        "chk": "xn",
        "xn": "AI suy ra tình huống tăng lương mà không điều chỉnh tiền lương đóng BHXH thuộc điểm a; văn bản không nói thẳng. Chưa rõ trần 75.000.000 đồng có nhân đôi cho tổ chức theo Điều 7 khoản 1 hay không. Cần xác nhận với cơ quan BHXH hoặc người có chuyên môn.",
        "nguon": [
          [
            "Công báo: Nghị định 283/2026/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ],
          [
            "Công báo: Luật Bảo hiểm xã hội 41/2024/QH15",
            "https://congbao.chinhphu.vn/van-ban/luat-so-41-2024-qh15-42576.htm"
          ]
        ]
      },
      {
        "id": "thang-luong-cong-khai",
        "muc": "vua",
        "rui": "Thang lương, bảng lương, định mức lao động hoặc quy chế thưởng chưa điều chỉnh, chưa tham khảo ý kiến tổ chức đại diện người lao động tại cơ sở (nơi có), hoặc chưa công bố công khai tại nơi làm việc.",
        "phat": "Điều 23 khoản 1: phạt 5 đến 10 triệu đồng (mức cá nhân) với hành vi không công bố công khai thang lương, bảng lương, mức lao động, quy chế thưởng; không xây dựng thang lương, bảng lương hoặc định mức lao động; không tham khảo ý kiến tổ chức đại diện người lao động tại cơ sở. Tổ chức gấp 02 lần: 10 đến 20 triệu đồng (AI nhân đôi theo Điều 7).",
        "cite": "Nghị định 283/2026/NĐ-CP · Điều 23 khoản 1 điểm a, b, c; Điều 7 khoản 1; Bộ luật Lao động · Điều 93",
        "chk": "goc",
        "nguon": [
          [
            "Công báo: Nghị định 283/2026/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ],
          [
            "Công báo: Văn bản hợp nhất 18/VBHN-VPQH (Bộ luật Lao động, 12/02/2026)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ]
        ]
      },
      {
        "id": "khong-ra-soat",
        "muc": "thap",
        "rui": "Không rà soát hợp đồng lao động, thỏa ước lao động tập thể, quy chế trước 01/01/2027, còn điều khoản ghi mức thấp hơn mức tối thiểu mới.",
        "phat": "Điều 5 khoản 3 Nghị định 399 giao trách nhiệm rà soát, nhưng AI không thấy điều nào của Nghị định 283 phạt riêng việc không rà soát. Hậu quả thực tế đến từ các dòng trên: trả thấp hơn mức tối thiểu (Điều 23 khoản 3), trả không đủ lương theo thỏa thuận trong hợp đồng (Điều 23 khoản 2).",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 5 khoản 3; Nghị định 283/2026/NĐ-CP · Điều 23",
        "chk": "xn",
        "xn": "AI chỉ đọc kỹ các Điều 3, 7, 23, 43, 44, 48, 66, 67 và tiêu đề các điều còn lại của Nghị định 283; có thể còn điều khác liên quan.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ],
          [
            "Công báo: Nghị định 283/2026/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ]
        ]
      },
      {
        "id": "cong-thuc-theo-toi-thieu",
        "muc": "vua",
        "rui": "Hợp đồng, thỏa ước hoặc quy chế ghi lương theo công thức tính từ mức tối thiểu (ví dụ cao hơn mức tối thiểu một tỷ lệ cho công việc đòi hỏi đào tạo nghề hoặc điều kiện nặng nhọc, độc hại), nhưng sau khi mức tối thiểu tăng chỉ nâng người thấp nhất và để các chức danh này giữ mức cũ.",
        "phat": "AI suy ra: nếu hợp đồng ghi công thức đó thì trả mức cũ là trả không đủ tiền lương theo thỏa thuận trong hợp đồng lao động, rơi vào Điều 23 khoản 2 Nghị định 283 (mức cá nhân từ 5 đến 10 triệu đồng với 1 đến 10 người lao động, tăng dần đến 40 đến 50 triệu đồng với từ 301 người; tổ chức gấp 02 lần), kèm buộc trả đủ cộng lãi.",
        "cite": "Nghị định 399/2026/NĐ-CP · Điều 5 khoản 3; Nghị định 283/2026/NĐ-CP · Điều 23 khoản 2, khoản 5",
        "chk": "xn",
        "xn": "Điều 5 khoản 3 chỉ nói thỏa thuận có lợi hơn tiếp tục được thực hiện, trừ khi các bên thỏa thuận khác; văn bản không nói công thức tính từ mức tối thiểu có tự tăng theo mức mới hay không. Phải xem từng hợp đồng; AI không khẳng định.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ],
          [
            "Công báo: Nghị định 283/2026/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ]
        ]
      },
      {
        "id": "thoi-hieu",
        "muc": "thap",
        "rui": "Trả thiếu kéo dài nhiều kỳ lương rồi bị phát hiện sau.",
        "phat": "Thời hiệu xử phạt vi phạm hành chính về lao động, BHXH là 01 năm (Điều 3 khoản 4 Nghị định 283). Theo Luật Xử lý vi phạm hành chính Điều 6 khoản 1: vi phạm đã kết thúc thì tính từ lúc chấm dứt hành vi; vi phạm đang được thực hiện thì tính từ lúc phát hiện. Nghị định 283 dẫn Điều 8 khoản 1 Nghị định 118/2021/NĐ-CP để xác định hành vi đã kết thúc hay đang thực hiện (AI chưa đọc văn bản này). Biện pháp buộc trả đủ lương cộng lãi vẫn áp dụng khi xử phạt.",
        "cite": "Nghị định 283/2026/NĐ-CP · Điều 3 khoản 4, 5; Luật Xử lý vi phạm hành chính (VBHN 171/2026) · Điều 6 khoản 1",
        "chk": "xn",
        "xn": "AI chưa đọc Nghị định 118/2021/NĐ-CP nên chưa biết trả thiếu lương nhiều kỳ được tính là hành vi đã kết thúc hay đang thực hiện; chưa rõ thời hiệu tính từ kỳ lương nào.",
        "nguon": [
          [
            "Công báo: Nghị định 283/2026/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ],
          [
            "Cổng TTĐT Chính phủ: Văn bản hợp nhất 171/2026/VBHN-LQ-VPQH (Luật Xử lý vi phạm hành chính, 30/09/2026)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/10/171-vbhn-vpqh.signed.pdf"
          ]
        ]
      }
    ],
    "ls": [
      {
        "ngay": "15/11/2019",
        "vb": "Nghị định 90/2019/NĐ-CP (ban hành)",
        "chk": "goc",
        "noi": "Nghị định quy định mức lương tối thiểu vùng; hết hiệu lực khi Nghị định 38/2022/NĐ-CP có hiệu lực (01/07/2022). AI chưa đọc nội dung nghị định này nên không nêu mức.",
        "nguon": [
          [
            "Công báo: Nghị định 38/2022/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-38-2022-nd-cp-37348.htm"
          ]
        ]
      },
      {
        "ngay": "01/01/2021",
        "vb": "Bộ luật Lao động 45/2019/QH14 (thông qua 20/11/2019)",
        "chk": "goc",
        "noi": "Điều 90 (mức lương theo công việc không thấp hơn mức tối thiểu), Điều 91 (mức tối thiểu xác lập theo vùng, ấn định theo tháng, giờ) và Điều 98 (làm thêm giờ, làm đêm) có hiệu lực. Bản hợp nhất 18/VBHN-VPQH (12/02/2026) gộp ba luật sửa đổi; AI đối chiếu Điều 90, 91, 93, 95, 98, 99, 105 thì chữ giữ nguyên so với bản gốc.",
        "nguon": [
          [
            "Công báo: Bộ luật Lao động 45/2019/QH14 (bản gốc)",
            "https://congbao.chinhphu.vn/van-ban/nghi-quyet-so-45-2019-qh14-30232/29070.htm"
          ],
          [
            "Công báo: Văn bản hợp nhất 18/VBHN-VPQH (Bộ luật Lao động, 12/02/2026)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2022",
        "vb": "Nghị định 38/2022/NĐ-CP (ban hành 12/06/2022)",
        "chk": "goc",
        "noi": "Vùng I 4.680.000 đồng/tháng (22.500 đồng/giờ), vùng II 4.160.000 (20.000), vùng III 3.640.000 (17.500), vùng IV 3.250.000 (15.600). Thay Nghị định 90/2019/NĐ-CP.",
        "nguon": [
          [
            "Công báo: Nghị định 38/2022/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-38-2022-nd-cp-37348.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2024",
        "vb": "Nghị định 74/2024/NĐ-CP (ban hành 30/06/2024)",
        "chk": "goc",
        "noi": "Vùng I 4.960.000 đồng/tháng (23.800 đồng/giờ), vùng II 4.410.000 (21.200), vùng III 3.860.000 (18.600), vùng IV 3.450.000 (16.600). Thay Nghị định 38/2022. Nội dung đọc qua văn bản hợp nhất 02/VBHN-BNV (14/11/2025).",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Văn bản hợp nhất 02/VBHN-BNV (Nghị định 74/2024/NĐ-CP, 14/11/2025)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/11/02-vbhn-bnv.pdf"
          ]
        ]
      },
      {
        "ngay": "01/07/2025",
        "vb": "Nghị định 128/2025/NĐ-CP (ban hành 11/06/2025; phân quyền, phân cấp lĩnh vực nội vụ)",
        "chk": "goc",
        "noi": "Bãi bỏ điểm e khoản 3 Điều 3 và Phụ lục của Nghị định 74/2024; ban hành danh mục địa bàn cấp xã áp dụng từ 01/07/2025. Nếu mức theo địa bàn cấp xã thấp hơn mức cấp huyện trước 01/07/2025 thì tiếp tục mức cũ đến khi Chính phủ có quy định mới. AI đọc qua đoạn trích Điều 15 trong chú thích của văn bản hợp nhất 02/VBHN-BNV, chưa đọc toàn văn.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Văn bản hợp nhất 02/VBHN-BNV (Nghị định 74/2024/NĐ-CP, 14/11/2025)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/11/02-vbhn-bnv.pdf"
          ]
        ]
      },
      {
        "ngay": "01/07/2025",
        "vb": "Luật Bảo hiểm xã hội 41/2024/QH15 và Nghị định 158/2025/NĐ-CP (ban hành 25/06/2025)",
        "chk": "goc",
        "noi": "Hiệu lực cùng ngày. Luật 41/2024 Điều 31: tiền lương làm căn cứ đóng BHXH bắt buộc thấp nhất bằng mức tham chiếu. Nghị định 158 làm Nghị định 115/2015/NĐ-CP hết hiệu lực từ ngày này; AI chưa đọc nội dung cũ của Nghị định 115/2015 nên không nêu điểm thay đổi cụ thể.",
        "nguon": [
          [
            "Công báo: Luật Bảo hiểm xã hội 41/2024/QH15",
            "https://congbao.chinhphu.vn/van-ban/luat-so-41-2024-qh15-42576.htm"
          ],
          [
            "Công báo: Nghị định 158/2025/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-158-2025-nd-cp-45240.htm"
          ]
        ]
      },
      {
        "ngay": "01/01/2026",
        "vb": "Nghị định 293/2025/NĐ-CP (ban hành 10/11/2025)",
        "chk": "goc",
        "noi": "Vùng I 5.310.000 đồng/tháng (25.500 đồng/giờ), vùng II 4.730.000 (22.700), vùng III 4.140.000 (20.000), vùng IV 3.700.000 (17.800); AI tính vùng I tăng 350.000 đồng (khoảng 7,1%) so với Nghị định 74/2024. Thay Nghị định 74/2024. Khoản 5 Điều 5 giữ mức tại 31/12/2025 cho người lao động tuyển dụng đến hết 31/12/2025 nếu phụ lục mới làm mức thấp đi. Bãi bỏ khoản 7 Điều 15 và Phụ lục I của Nghị định 128/2025.",
        "nguon": [
          [
            "Công báo: Nghị định 293/2025/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-293-2025-nd-cp-46568.htm"
          ]
        ]
      },
      {
        "ngay": "10/09/2026",
        "vb": "Nghị định 283/2026/NĐ-CP (ban hành 15/07/2026)",
        "chk": "goc",
        "noi": "Quy định xử phạt vi phạm hành chính về lao động, BHXH, người lao động đi làm việc ở nước ngoài theo hợp đồng; thay Nghị định 12/2022/NĐ-CP. Điều 23 khoản 3 phạt hành vi trả lương thấp hơn mức lương tối thiểu theo số người lao động bị vi phạm. AI chưa đọc Nghị định 12/2022 nên không so mức phạt cũ.",
        "nguon": [
          [
            "Công báo: Nghị định 283/2026/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ]
        ]
      },
      {
        "ngay": "01/01/2027",
        "vb": "Nghị định 399/2026/NĐ-CP (ban hành 02/11/2026)",
        "chk": "goc",
        "noi": "Vùng I 5.700.000 đồng/tháng (27.400 đồng/giờ), vùng II 5.080.000 (24.400), vùng III 4.450.000 (21.400), vùng IV 4.040.000 (19.400). Thay Nghị định 293/2025. Điều 5 yêu cầu rà soát hợp đồng, thỏa ước, quy chế và không cắt giảm tiền lương làm thêm giờ, làm đêm, bồi dưỡng hiện vật. Ngày ban hành 02/11/2026 lấy theo Phụ lục (thân văn bản chưa điền ngày, dấu ký số của thân ghi 03/11/2026).",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"
          ],
          [
            "Cổng TTĐT Chính phủ: Phụ lục địa bàn kèm Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_7-signed.pdf"
          ]
        ]
      },
      {
        "ngay": "01/01/2027",
        "vb": "Nghị định 399/2026/NĐ-CP · Phụ lục địa bàn so với Nghị định 293/2025",
        "chk": "xn",
        "noi": "AI so bằng máy hai Phụ lục: mục Hà Nội giữ nguyên; một số tỉnh, thành đổi cách chia vùng, ví dụ Hải Phòng, TP Hồ Chí Minh và Hưng Yên (phần \"còn lại\" được tính vào vùng cao hơn) và Quảng Ninh, Gia Lai, Đà Nẵng, Đồng Nai (đổi danh sách phường, xã). Phải tra Phụ lục theo từng phường, xã.",
        "xn": "AI chỉ so bằng chương trình, chưa soát từng địa danh; chỉ ba ví dụ Hải Phòng, TP Hồ Chí Minh, Hưng Yên được dẫn nguyên văn ở bằng chứng. Các tỉnh còn lại do AI đếm số địa danh khác nhau, cần người đối chiếu.",
        "nguon": [
          [
            "Cổng TTĐT Chính phủ: Phụ lục địa bàn kèm Nghị định 399/2026/NĐ-CP (PDF)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_7-signed.pdf"
          ],
          [
            "Công báo: Nghị định 293/2025/NĐ-CP",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-293-2025-nd-cp-46568.htm"
          ]
        ]
      }
    ]
  },
  {
    "id": "cd-tncn-tien-luong",
    "area": "nhansu",
    "name": "Thuế TNCN từ tiền lương",
    "intro": "Gom các lớp quy định về thuế thu nhập cá nhân từ tiền lương, tiền công do doanh nghiệp trả: Luật Thuế TNCN 109/2025/QH15 cùng Nghị định 253/2026/NĐ-CP và Thông tư 87/2026/TT-BTC (thu nhập chịu thuế, giảm trừ, biểu thuế, khấu trừ); Luật Quản lý thuế 108/2025/QH15 cùng Nghị định 252/2026/NĐ-CP và Thông tư 89/2026/TT-BTC (kỳ khai, hạn nộp, quyết toán); Nghị định 254/2026/NĐ-CP (chứng từ khấu trừ) và Nghị định 125/2020/NĐ-CP hợp nhất (xử phạt).",
    "rows": [
      {
        "layer": "Thu nhập chịu thuế",
        "cite": "Luật Thuế TNCN 109/2025/QH15 · Điều 3 khoản 2; Điều 29 (hiệu lực 01/07/2026; phần tiền lương áp dụng từ kỳ tính thuế 2026)",
        "chk": "goc",
        "body": "Thu nhập chịu thuế từ tiền lương, tiền công gồm: tiền lương, tiền công và các khoản có tính chất lương; tiền thù lao và các lợi ích bằng tiền hoặc không bằng tiền dưới mọi hình thức; phụ cấp, trợ cấp, thu nhập khác, trừ những khoản luật loại ra (trợ cấp bảo hiểm xã hội, trợ cấp thôi việc, mất việc làm, phụ cấp độc hại nguy hiểm, trợ cấp khó khăn đột xuất và các khoản không mang tính chất lương do Chính phủ quy định). Luật có hiệu lực từ 01/07/2026; phần tiền lương, tiền công của cá nhân cư trú áp dụng từ kỳ tính thuế năm 2026.",
        "quote": "“2. Thu nhập từ tiền lương, tiền công, bao gồm: a) Tiền lương, tiền công và các khoản có tính chất tiền lương, tiền công; b) Tiền thù lao, các khoản lợi ích bằng tiền hoặc không bằng tiền dưới mọi hình thức;”",
        "ghi": "Luật 109 sau đó được Luật 09/2026/QH16 (thông qua 24/04/2026) sửa khoản 1 Điều 7 (ngưỡng doanh thu của thu nhập từ kinh doanh); AI đã đọc, không đổi phần tiền lương.",
        "nguon": [
          [
            "Công báo: Luật Thuế thu nhập cá nhân 109/2025/QH15 (Công báo 37, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-109-2025-qh15-468671.htm"
          ],
          [
            "Công báo: Luật 09/2026/QH16 sửa đổi Luật Thuế TNCN và các luật thuế (Công báo 286, 27/05/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-09-2026-qh16-469536.htm"
          ]
        ]
      },
      {
        "layer": "Thu nhập chịu thuế",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 8 khoản 1 và 2; Điều 17 (hiệu lực 01/07/2026)",
        "chk": "goc",
        "body": "Thu nhập chịu thuế gồm tiền lương, tiền công và khoản có tính chất lương mà người lao động nhận từ người sử dụng lao động dưới mọi hình thức, bằng tiền hoặc không bằng tiền; cùng các khoản thù lao và lợi ích khác: thưởng (kể cả thưởng cuộc thi, sự kiện do công ty tổ chức, thưởng bằng chứng khoán), phí hội viên chăm sóc sức khỏe, thể thao, giải trí ghi tên cá nhân, chi trả thay cho đích danh cá nhân (tư vấn, thủ tục thuế, người giúp việc, lái xe), tiền thù lao nhận được do cá nhân chưa đăng ký kinh doanh, chưa đăng ký thuế cung cấp dịch vụ. Khoản không bằng tiền quy đổi theo giá giao dịch thông thường trên thị trường.",
        "quote": "“1. Tiền lương, tiền công và các khoản có tính chất tiền lương, tiền công mà người lao động nhận được từ người sử dụng lao động dưới mọi hình thức bằng tiền hoặc không bằng tiền. … i) Các khoản thưởng bằng tiền hoặc không bằng tiền, bao gồm cả thưởng bằng chứng khoán; thưởng từ cuộc thi, sự kiện do người sử dụng lao động tổ chức cho người lao động.”",
        "ghi": "Cộng tác viên, người sáng tạo nội dung nhận thù lao: việc xếp vào nhóm tiền lương, tiền công (khoản 2 điểm c) hay nhóm thu nhập kinh doanh phụ thuộc hồ sơ từng người; nằm ngoài phạm vi trang này.",
        "nguon": [
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Thu nhập chịu thuế",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 8 khoản 2 điểm g; Điều 69 khoản 1 điểm b (tiền ăn giữa ca, ăn trưa)",
        "chk": "xn",
        "body": "Khoản tiền ăn giữa ca, ăn trưa công ty chi vượt 1,2 triệu đồng/người/tháng thuộc thu nhập chịu thuế. Nếu công ty tổ chức bữa ăn (trực tiếp nấu, mua suất ăn, cấp phiếu ăn) thì không tính vào thu nhập chịu thuế của cá nhân. Quy định này áp dụng từ 01/07/2026; mức áp dụng cho các tháng từ 01/01 đến 30/06/2026 AI chưa đọc vì phụ thuộc văn bản cũ.",
        "quote": "“g) Khoản tiền ăn giữa ca, ăn trưa do người sử dụng lao động chi cho người lao động vượt quá 1,2 triệu đồng/người/tháng. Trường hợp người sử dụng lao động tổ chức bữa ăn giữa ca, ăn trưa cho người lao động dưới các hình thức như trực tiếp nấu ăn, mua suất ăn, cấp phiếu ăn thì không tính vào thu nhập chịu thuế của cá nhân; … b) Quy định về tiền ăn giữa ca, tiền ăn trưa quy định tại điểm g khoản 2 Điều 8 của Nghị định này áp dụng từ ngày 01 tháng 7 năm 2026.”",
        "xn": "Câu chữ là 'khoản tiền ăn giữa ca, ăn trưa ... vượt quá 1,2 triệu đồng/người/tháng'; AI hiểu là chỉ phần vượt mức bị tính vào thu nhập chịu thuế, văn bản không viết rõ chữ 'phần'. Cần kế toán trưởng xác nhận cách cơ quan thuế hướng dẫn, và cách xử lý các tháng trước 01/07/2026.",
        "tone": "warn",
        "nguon": [
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Thu nhập chịu thuế",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 8 khoản 2 điểm đ, e, h (khoán chi, bảo hiểm do công ty đóng, tiền nhà)",
        "chk": "goc",
        "body": "Tính vào thu nhập chịu thuế: (1) phần khoán chi văn phòng phẩm, công tác phí, điện thoại, trang phục cao hơn mức quy định; với doanh nghiệp sản xuất, kinh doanh, mức khoán chi theo cách xác định chi phí được trừ khi tính thuế TNDN; (2) tiền công ty đóng bảo hiểm hưu trí bổ sung, mua bảo hiểm hưu trí tự nguyện, bảo hiểm nhân thọ cho người lao động (người lao động được trừ tối đa 3 triệu đồng/tháng, xem dòng Điều 46 khoản 2 điểm a); (3) tiền thuê nhà, điện, nước công ty trả thay, tính theo số thực trả nhưng không vượt 15% tổng thu nhập chịu thuế chưa gồm các khoản này.",
        "quote": "“tính vào thu nhập chịu thuế của cá nhân theo số thực tế trả thay nhưng không vượt quá 15% tổng thu nhập chịu thuế của người lao động phát sinh tại đơn vị chưa bao gồm tiền thuê nhà, điện nước và dịch vụ kèm theo (nếu có); … e) Khoản tiền do người sử dụng lao động đóng góp tham gia bảo hiểm hưu trí bổ sung theo quy định của Luật Bảo hiểm xã hội, mua bảo hiểm hưu trí tự nguyện, bảo hiểm nhân thọ cho người lao động;”",
        "nguon": [
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Thu nhập chịu thuế",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 8 khoản 3 và 4 (phụ cấp, trợ cấp và khoản không mang tính chất lương)",
        "chk": "goc",
        "body": "Phụ cấp, trợ cấp, thu nhập khác đều tính thuế, trừ danh sách ở khoản 3 (ví dụ phụ cấp độc hại, nguy hiểm, bồi dưỡng bằng hiện vật; trợ cấp bảo hiểm xã hội; trợ cấp thôi việc, mất việc làm; trợ cấp khó khăn đột xuất; trợ cấp thất nghiệp); các khoản này phải do cơ quan nhà nước có thẩm quyền quy định, phần vượt mức vẫn tính thuế (trừ trợ cấp thôi việc, mất việc làm theo quy chế cao hơn luật). Khoản 4 liệt kê khoản không mang tính chất lương, không tính thuế: hỗ trợ khám chữa bệnh hiểm nghèo, đào tạo phù hợp công việc, chi đi công tác có chứng từ, đám hiếu hỉ theo quy chế, v.v.",
        "quote": "“Các khoản phụ cấp, trợ cấp không tính vào thu nhập chịu thuế quy định tại khoản này phải được cơ quan nhà nước có thẩm quyền quy định theo pháp luật về ưu đãi người có công, quốc phòng, an ninh, ngoại giao, lao động, bảo hiểm xã hội, y tế, giáo dục - đào tạo và pháp luật liên quan khác. Trường hợp khoản phụ cấp, trợ cấp nhận được cao hơn mức phụ cấp, trợ cấp quy định thì phần vượt phải tính vào thu nhập chịu thuế thu nhập cá nhân của cá nhân, trừ quy định tại điểm h khoản này.”",
        "ghi": "Danh sách đầy đủ nằm ở khoản 3 điểm a đến n và khoản 4 điểm a đến o; bảng này chỉ nêu nhóm thường gặp ở doanh nghiệp.",
        "nguon": [
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Thu nhập chịu thuế",
        "cite": "Luật Thuế TNCN 109/2025/QH15 · Điều 4 khoản 8; Nghị định 253/2026/NĐ-CP · Điều 26 (miễn thuế lương làm đêm, làm thêm giờ)",
        "chk": "goc",
        "body": "Được miễn thuế: tiền lương làm việc ban đêm, làm thêm giờ và tiền lương, tiền công trả cho những ngày không nghỉ phép theo quy định pháp luật. Điều kiện: phù hợp điều kiện, thời gian theo pháp luật lao động; công ty lập bảng kê thời gian và số tiền (nếu không lập riêng thì chứng minh bằng bảng lương, bảng chấm công, hợp đồng lao động), lưu tại công ty, xuất trình khi cơ quan thuế yêu cầu. Phần vượt mức pháp luật quy định thì tính vào thu nhập chịu thuế.",
        "quote": "“8. Tiền lương làm việc ban đêm, làm thêm giờ, tiền lương, tiền công trả cho những ngày không nghỉ phép theo quy định của pháp luật. … Tổ chức, doanh nghiệp trả thu nhập phải lập bảng kê phản ánh rõ thời gian làm đêm, làm thêm giờ tại nơi làm việc, khoản tiền lương làm đêm, làm thêm giờ đã trả cho người lao động. … thì phần vượt mức quy định tính vào thu nhập chịu thuế của cá nhân.”",
        "nguon": [
          [
            "Công báo: Luật Thuế thu nhập cá nhân 109/2025/QH15 (Công báo 37, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-109-2025-qh15-468671.htm"
          ],
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Giảm trừ gia cảnh",
        "cite": "Luật Thuế TNCN 109/2025/QH15 · Điều 10 khoản 1 và 2",
        "chk": "goc",
        "body": "Giảm trừ gia cảnh trừ vào thu nhập chịu thuế từ tiền lương, tiền công của cá nhân cư trú: bản thân người nộp thuế 15,5 triệu đồng/tháng (186 triệu đồng/năm); mỗi người phụ thuộc 6,2 triệu đồng/tháng. Khi giá cả, thu nhập biến động, Chính phủ trình Ủy ban Thường vụ Quốc hội điều chỉnh mức này. Mức trên trùng với Nghị quyết 110/2025/UBTVQH15 (hiệu lực 01/01/2026, áp dụng từ kỳ tính thuế 2026).",
        "quote": "“a) Mức giảm trừ đối với người nộp thuế là 15,5 triệu đồng/tháng (186 triệu đồng/năm); b) Mức giảm trừ đối với mỗi người phụ thuộc là 6,2 triệu đồng/tháng.”",
        "ghi": "Nghị quyết 110/2025/UBTVQH15 đọc từ ảnh quét, không đưa vào bangChung; xem thêm dòng Lịch sử 17/10/2025.",
        "nguon": [
          [
            "Công báo: Luật Thuế thu nhập cá nhân 109/2025/QH15 (Công báo 37, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-109-2025-qh15-468671.htm"
          ],
          [
            "Cổng Chính phủ: Nghị quyết 110/2025/UBTVQH15 (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=215927"
          ]
        ]
      },
      {
        "layer": "Giảm trừ gia cảnh",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 47, 48; Thông tư 87/2026/TT-BTC · Điều 3, 4 (người phụ thuộc)",
        "chk": "goc",
        "body": "Người phụ thuộc gồm: con dưới 18 tuổi; con từ 18 tuổi trở lên mất năng lực hành vi, khuyết tật, không có khả năng lao động hoặc đang học; vợ hoặc chồng; cha mẹ (kể cả cha mẹ nuôi, cha mẹ vợ hoặc chồng, cha dượng, mẹ kế); cá nhân khác không nơi nương tựa phải trực tiếp nuôi dưỡng. Thu nhập bình quân tháng trong năm của người phụ thuộc không vượt 03 triệu đồng; vợ, chồng, cha mẹ, người khác trong độ tuổi lao động còn phải không có khả năng lao động (suy giảm từ 81% trở lên). Đăng ký người phụ thuộc cùng hồ sơ trước ngày 31 tháng 12 của năm tính thuế; mỗi người chỉ tính một lần vào một người nộp thuế; công ty lưu giữ hồ sơ để phục vụ thanh tra.",
        "quote": "“Mức thu nhập bình quân tháng trong năm từ tất cả các nguồn thu nhập của người phụ thuộc … không vượt quá 03 triệu đồng. … Thời hạn đăng ký người phụ thuộc cùng với hồ sơ chứng minh người phụ thuộc trước ngày 31 tháng 12 của năm tính thuế và thực hiện ổn định cho các năm sau nếu không có thay đổi.”",
        "nguon": [
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ],
          [
            "Công báo: Thông tư 87/2026/TT-BTC (Công báo 420, 20/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-87-2026-tt-btc-470001.htm"
          ]
        ]
      },
      {
        "layer": "Giảm trừ gia cảnh",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 46 khoản 2 điểm a; Điều 49 (các khoản được trừ khác)",
        "chk": "goc",
        "body": "Trước khi tính thuế được trừ: bảo hiểm xã hội, y tế, thất nghiệp bắt buộc; bảo hiểm trách nhiệm nghề nghiệp bắt buộc; bảo hiểm xã hội, y tế tự nguyện; hưu trí bổ sung, hưu trí tự nguyện, bảo hiểm nhân thọ tổng tối đa 3 triệu đồng/tháng (gồm cả phần công ty đóng); đóng góp từ thiện, nhân đạo, khuyến học đúng tổ chức; chi khám chữa bệnh trong danh mục bảo hiểm y tế chi trả tối đa 23 triệu đồng/năm; chi giáo dục - đào tạo trong nước tối đa 24 triệu đồng/năm. Chi y tế, giáo dục cần hóa đơn, chứng từ mang tên người nộp thuế hoặc người phụ thuộc, không được người khác chi trả.",
        "quote": "“tổng tối đa không quá 03 triệu đồng/tháng cho các hình thức tham gia bảo hiểm này … a) Các khoản chi cho khám bệnh, chữa bệnh tại cơ sở y tế trong nước thuộc phạm vi danh mục do bảo hiểm y tế chi trả tổng không quá 23 triệu đồng/năm; b) Các khoản chi cho giáo dục - đào tạo tại cơ sở giáo dục - đào tạo trong nước tổng không quá 24 triệu đồng/năm”",
        "ghi": "Cá nhân muốn trừ các khoản từ thiện, y tế, giáo dục phải tự quyết toán, không ủy quyền cho công ty (Điều 51 khoản 3).",
        "nguon": [
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Biểu thuế",
        "cite": "Luật Thuế TNCN 109/2025/QH15 · Điều 8 khoản 1, 2; Điều 9 khoản 2 (biểu lũy tiến từng phần)",
        "chk": "goc",
        "body": "Thuế bằng thu nhập tính thuế nhân thuế suất theo biểu lũy tiến từng phần, không phân biệt nơi trả thu nhập. Thu nhập tính thuế là tổng thu nhập chịu thuế nhận trong kỳ tính thuế (năm dương lịch) trừ bảo hiểm và các khoản giảm trừ. Biểu 5 bậc, thu nhập tính thuế theo tháng: đến 10 triệu đồng 5%; trên 10 đến 30 triệu 10%; trên 30 đến 60 triệu 20%; trên 60 đến 100 triệu 30%; trên 100 triệu 35% (theo năm: 120, 360, 720, 1.200 triệu). Số thuế tính theo từng bậc bằng phần thu nhập của bậc nhân thuế suất bậc đó (Nghị định 253 Điều 46 khoản 1).",
        "quote": "“1 Đến 120 Đến 10 5 2 Trên 120 đến 360 Trên 10 đến 30 10 3 Trên 360 đến 720 Trên 30 đến 60 20 4 Trên 720 đến 1.200 Trên 60 đến 100 30 5 Trên 1.200 Trên 100 35”",
        "ghi": "Trong quote, các số là chữ trong bảng gốc (bậc, đến/trên, thuế suất %). Thời điểm xác định thu nhập tính thuế: lúc công ty trả tiền lương, tiền công (Nghị định 253 Điều 46 khoản 3).",
        "nguon": [
          [
            "Công báo: Luật Thuế thu nhập cá nhân 109/2025/QH15 (Công báo 37, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-109-2025-qh15-468671.htm"
          ],
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Khấu trừ tại nguồn",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 50 khoản 1 và 2",
        "chk": "goc",
        "body": "Khi trả thu nhập, doanh nghiệp phải khấu trừ thuế trước khi trả, căn cứ thu nhập tính thuế tháng và biểu lũy tiến. Hợp đồng lao động từ 03 tháng trở lên (kể cả ký ở nhiều nơi): khấu trừ theo biểu lũy tiến. Không ký hợp đồng hoặc hợp đồng dưới 03 tháng (kể cả trả cho người đã chấm dứt hợp đồng): từ 05 triệu đồng/lần trở lên khấu trừ 10%; dưới 05 triệu đồng/lần chỉ khấu trừ 10% khi cá nhân yêu cầu. Cá nhân chỉ có thu nhập loại này mà ước tính chưa đến mức phải nộp thuế làm cam kết thì tạm chưa bị khấu trừ; cuối năm công ty vẫn lập danh sách nộp cơ quan thuế.",
        "quote": "“Đối với cá nhân cư trú ký hợp đồng lao động từ 03 tháng trở lên thì tổ chức, cá nhân trả thu nhập thực hiện khấu trừ thuế theo Biểu thuế lũy tiến từng phần theo quy định tại khoản 1 Điều này, kể cả trường hợp cá nhân ký hợp đồng từ 03 tháng trở lên tại nhiều nơi. … mức chi trả thu nhập dưới 05 triệu đồng/lần thì tổ chức, cá nhân trả thu nhập được khấu trừ thuế theo tỷ lệ 10% khi cá nhân có yêu cầu”",
        "nguon": [
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Khấu trừ tại nguồn",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 64 khoản 1; Điều 67 khoản 1 (cá nhân không cư trú; trách nhiệm khấu trừ, nộp thay)",
        "chk": "goc",
        "body": "Tiền lương, tiền công của cá nhân không cư trú: thuế suất 20% trên tổng số tiền nhận được do làm việc tại Việt Nam, không phân biệt nơi trả. Cá nhân cư trú là người có mặt tại Việt Nam từ 183 ngày trở lên trong một năm dương lịch hoặc trong 12 tháng liên tục kể từ ngày đầu tiên có mặt, hoặc có nơi ở thường xuyên (thường trú, hoặc nhà thuê từ 183 ngày). Tổ chức, cá nhân chi trả thu nhập (kể cả bên Việt Nam hoàn trả lương cho bên nước ngoài) phải khấu trừ và nộp số thuế đã khấu trừ trước khi chi trả.",
        "quote": "“Thuế thu nhập cá nhân đối với thu nhập từ tiền lương, tiền công của cá nhân không cư trú được xác định bằng tổng số tiền lương, tiền công mà cá nhân nhận được do thực hiện công việc tại Việt Nam nhân (x) với thuế suất 20%.”",
        "nguon": [
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ],
          [
            "Công báo: Luật Thuế thu nhập cá nhân 109/2025/QH15 (Công báo 37, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-109-2025-qh15-468671.htm"
          ]
        ]
      },
      {
        "layer": "Kỳ khai thuế",
        "cite": "Thông tư 89/2026/TT-BTC · Điều 22 khoản 1 điểm a, c; Phụ lục I mục 7.1 (hiệu lực 01/07/2026) — KẾT LUẬN KIỂM",
        "chk": "goc",
        "body": "Kết luận kiểm nhận định 'khai thuế TNCN tiền lương đã chuyển sang theo quý từ 2026': ĐÚNG, kèm hai chỉnh. Từ 01/07/2026 Thông tư 89 quy định tổ chức, cá nhân trả thu nhập khai theo quý số thuế đã khấu trừ và quyết toán năm; AI không thấy điều kiện về doanh thu hay số lao động, không thấy lựa chọn khai tháng cho tiền lương. Chỉnh 1: không phải từ 01/01/2026; đến trước Nghị quyết 66.16 (hiệu lực 15/04/2026) vẫn là quy tắc cũ (tháng, hoặc quý nếu đủ tiêu chí); Cục Thuế hướng dẫn kỳ quý II/2026 (AI chưa đọc công văn). Chỉnh 2: chỉ tờ khai chuyển sang quý; khấu trừ vẫn theo từng kỳ trả lương, quyết toán năm vẫn bắt buộc.",
        "ghi": "Đọc từ ảnh quét: Thông tư 89 (tệp PDF ảnh quét trên Cổng Chính phủ) Điều 22 khoản 1 ở trang in 49 đến 52; Phụ lục I mục 7.1 ở trang in 6 đến 7 của phụ lục liệt kê tờ khai quý 05/KK-TNCN (tờ khai tháng không còn trong mục này). Không đưa vào bangChung vì là ảnh quét. Điểm d.1 cùng khoản: tổ chức khấu trừ thuế thu nhập từ cổ phiếu thưởng, ESOP khai theo tháng hoặc quý cùng kỳ GTGT. Nghị định 252 Điều 11 khoản 6 vẫn nhắc 'khai thuế TNCN theo tháng, quý' ở nghĩa chung. Quyết định đính chính 2551/QĐ-BTC (15/09/2026) chỉ sửa Điều 99 khoản 5, không đụng Điều 22.",
        "tone": "warn",
        "nguon": [
          [
            "Cổng Chính phủ: Thông tư 89/2026/TT-BTC (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=218974"
          ],
          [
            "Tệp PDF Thông tư 89/2026/TT-BTC (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/7/89-btc.signed.pdf"
          ],
          [
            "Công báo: Quyết định 2551/QĐ-BTC đính chính Thông tư 89/2026/TT-BTC (Công báo 524, 25/09/2026)",
            "https://congbao.chinhphu.vn/van-ban/quyet-dinh-so-2551-qd-btc-470485.htm"
          ]
        ]
      },
      {
        "layer": "Kỳ khai thuế",
        "cite": "Nghị quyết 66.16/2026/NQ-CP · Điều 19; Phụ lục I.9 mục D.I (hiệu lực 15/04/2026 đến hết 28/02/2027)",
        "chk": "xn",
        "body": "Nghị quyết 66.16/2026/NQ-CP (07/04/2026) viết lại điều khoản khai thuế của Nghị định 126/2020 cho TNCN từ tiền lương, tiền công: nhóm khai theo tháng nay là thuế GTGT và TNCN 'trừ TNCN đối với thu nhập từ tiền lương, tiền công'; nhóm khai theo quý có thêm TNCN của tổ chức, cá nhân trả thu nhập từ tiền lương, tiền công thuộc diện khấu trừ. Hiệu lực từ 15/04/2026; phần tương ứng hết hiệu lực khi văn bản mới có hiệu lực (Điều 19 khoản 2), tức Thông tư 89 từ 01/07/2026.",
        "quote": "“Thuế giá trị gia tăng, thuế thu nhập cá nhân (trừ thuế thu nhập cá nhân đối với thu nhập từ tiền lương, tiền công). … Thuế thu nhập cá nhân đối với tổ chức, cá nhân trả thu nhập thuộc diện khấu trừ thuế theo quy định của pháp luật thuế thu nhập cá nhân, mà tổ chức, cá nhân trả thu nhập đó thuộc diện khai thuế giá trị gia tăng theo quý và lựa chọn khai thuế thu nhập cá nhân theo quý; thuế thu nhập cá nhân đối với tổ chức, cá nhân trả thu nhập từ tiền lương, tiền công thuộc diện khấu trừ thuế theo quy định của pháp luật thuế thu nhập cá nhân;”",
        "xn": "Nghị quyết không dùng chữ 'chuyển từ tháng sang quý'; AI đọc là TNCN tiền lương không còn ở nhóm khai tháng và nằm ở nhóm khai quý. Khớp với Công văn 4021/CT-NVT của Cục Thuế theo bài đăng trên xaydungchinhsach.chinhphu.vn (kỳ quý II/2026 trở đi; hạn nộp tờ khai quý II/2026 là 31/07/2026; tờ khai tháng 4/2026 đã được chấp nhận thì quý II chỉ gộp tháng 5 và 6, thuế tháng 4 nộp theo hạn quý II). AI CHƯA đọc bản gốc công văn nên không dùng làm căn cứ chính. Việc phần này của nghị quyết hết hiệu lực từ 01/07/2026 do Thông tư 89 là AI suy từ Điều 19 khoản 2.",
        "nguon": [
          [
            "Công báo: Nghị quyết 66.16/2026/NQ-CP (Công báo 246, 23/04/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-quyet-so-6616-2026-nq-cp-469362.htm"
          ]
        ]
      },
      {
        "layer": "Kỳ khai thuế",
        "cite": "Nghị định 126/2020/NĐ-CP · Điều 8 khoản 1 điểm a, Điều 9; sửa bởi Nghị định 373/2025/NĐ-CP (quy tắc cũ, thay thế từ 01/07/2026)",
        "chk": "goc",
        "body": "Quy tắc cũ: thuế TNCN thuộc nhóm khai theo tháng; được chọn khai theo quý nếu người nộp thuế đủ điều kiện khai GTGT theo quý (doanh thu bán hàng hóa, cung cấp dịch vụ của năm trước liền kề từ 50 tỷ đồng trở xuống, hoặc mới hoạt động). Chọn một lần từ quý đầu tiên phát sinh nghĩa vụ, ổn định cả năm dương lịch; đổi từ tháng sang quý phải gửi văn bản trước 31 tháng 01 của năm. Nghị định 373/2025 (hiệu lực 14/02/2026) sửa điểm b khoản 1 Điều 9 theo hướng TNCN được chọn khai quý nếu đủ điều kiện GTGT quý. Nghị định 252/2026 thay thế Nghị định 126 từ 01/07/2026 (Điều 74 khoản 3).",
        "quote": "“a) Thuế giá trị gia tăng, thuế thu nhập cá nhân. Trường hợp người nộp thuế đáp ứng các tiêu chí theo quy định tại Điều 9 Nghị định này thì được lựa chọn khai theo quý. … nếu có tổng doanh thu bán hàng hóa và cung cấp dịch vụ của năm trước liền kề từ 50 tỷ đồng trở xuống thì được khai thuế giá trị gia tăng theo quý. … b.2) Việc khai thuế theo quý được xác định một lần kể từ quý đầu tiên phát sinh nghĩa vụ khai thuế và được áp dụng ổn định trong cả năm dương lịch.”",
        "nguon": [
          [
            "Công báo: Nghị định 126/2020/NĐ-CP (Công báo 1019+1020, 02/11/2020)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-126-2020-nd-cp-32310.htm"
          ],
          [
            "Công báo: Nghị định 373/2025/NĐ-CP (Công báo 70, 31/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-373-2025-nd-cp-468791.htm"
          ],
          [
            "Công báo: Nghị định 252/2026/NĐ-CP (Công báo 401, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"
          ]
        ]
      },
      {
        "layer": "Kỳ khai thuế",
        "cite": "Nghị định 252/2026/NĐ-CP · Điều 3 khoản 7, Điều 10 khoản 2, 3, Điều 11 khoản 6; Luật Quản lý thuế 108/2025/QH15 · Điều 14 khoản 1 điểm a (hạn nộp tờ khai và hạn nộp thuế)",
        "chk": "goc",
        "body": "Hồ sơ khai theo quý nộp chậm nhất ngày cuối cùng của tháng đầu của quý tiếp theo: quý I hạn 30/04, quý II hạn 31/07, quý III hạn 31/10, quý IV hạn 31/01 năm sau. Khai theo tháng (nếu còn áp dụng, ví dụ khấu trừ thuế cổ phiếu thưởng theo kỳ GTGT): chậm nhất ngày thứ 20 của tháng sau. Thuế đã khấu trừ phải nộp chậm nhất vào ngày cuối cùng của thời hạn nộp hồ sơ khai. Hạn trùng ngày nghỉ thì tính là ngày làm việc liền kề sau ngày nghỉ.",
        "quote": "“3. Đối với loại thuế khai theo quý, thời hạn nộp hồ sơ khai thuế chậm nhất là ngày cuối cùng của tháng đầu của quý tiếp theo quý phát sinh nghĩa vụ thuế. … 2. Đối với loại thuế khai theo tháng, thời hạn nộp hồ sơ khai thuế chậm nhất là ngày thứ 20 của tháng tiếp theo tháng phát sinh nghĩa vụ thuế. … Trường hợp người nộp thuế tự tính thuế, khoản thu khác thì thời hạn nộp thuế, khoản thu khác chậm nhất là ngày cuối cùng của thời hạn nộp hồ sơ khai thuế, khoản thu khác.”",
        "ghi": "Kỳ không phát sinh khấu trừ thuế thì không phải nộp tờ khai; riêng quý cuối năm (hoặc quý chia, tách, giải thể...) không phát sinh khấu trừ mà thuộc trường hợp không phải quyết toán thì vẫn phải nộp (Nghị định 252 Điều 11 khoản 6). Ngày cụ thể từng quý là AI ghép từ Điều 10 khoản 3, chưa tính lịch nghỉ lễ. Ví dụ khai tháng cho cổ phiếu thưởng: Thông tư 89 Điều 22 khoản 1 điểm d.1 (đọc từ ảnh quét, không đưa vào bangChung).",
        "nguon": [
          [
            "Công báo: Nghị định 252/2026/NĐ-CP (Công báo 401, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"
          ],
          [
            "Công báo: Luật Quản lý thuế 108/2025/QH15 (Công báo 38, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-108-2025-qh15-468670.htm"
          ]
        ]
      },
      {
        "layer": "Quyết toán",
        "cite": "Nghị định 252/2026/NĐ-CP · Điều 9 khoản 2 điểm đ.2; Điều 10 khoản 5 điểm a, b, c, d (kỳ và hạn quyết toán)",
        "chk": "goc",
        "body": "Kỳ quyết toán thuế TNCN theo năm dương lịch. Tổ chức trả thu nhập (kể cả quyết toán thay): chậm nhất ngày cuối cùng của tháng thứ 03 kể từ ngày kết thúc kỳ quyết toán (31/03 năm sau). Cá nhân có thu nhập tiền lương trực tiếp quyết toán: ngày cuối cùng của tháng thứ 04 (30/04 năm sau). Khi chấm dứt hoạt động, giải thể, phá sản, chấm dứt hợp đồng...: chậm nhất ngày thứ 45 kể từ ngày có quyết định. Cá nhân cư trú là người nước ngoài kết thúc hợp đồng lao động: quyết toán trước khi xuất cảnh, nhưng không quá 45 ngày kể từ ngày kết thúc hợp đồng.",
        "quote": "“đ.2) Kỳ quyết toán thuế đối với thuế thu nhập cá nhân được xác định theo năm dương lịch. … a) Chậm nhất là ngày cuối cùng của tháng thứ 03 kể từ ngày kết thúc kỳ quyết toán thuế; … c) Chậm nhất là ngày cuối cùng của tháng thứ 04 kể từ ngày kết thúc năm dương lịch đối với hồ sơ quyết toán thuế thu nhập cá nhân của cá nhân có thu nhập từ tiền lương, tiền công trực tiếp quyết toán thuế.”",
        "ghi": "Hạn nộp thuế còn phải nộp khi quyết toán bằng hạn nộp hồ sơ (Luật Quản lý thuế Điều 14 khoản 1 điểm a). Ngày 31/03 và 30/04 là AI tính từ quy tắc 'tháng thứ 03', 'tháng thứ 04', chưa tính lịch nghỉ lễ.",
        "nguon": [
          [
            "Công báo: Nghị định 252/2026/NĐ-CP (Công báo 401, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"
          ]
        ]
      },
      {
        "layer": "Quyết toán",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 51; Thông tư 89/2026/TT-BTC · Điều 22 khoản 1 điểm a, b (ai quyết toán, ủy quyền, hồ sơ)",
        "chk": "goc",
        "body": "Tổ chức trả thu nhập và cá nhân cư trú có thu nhập tiền lương phải quyết toán theo năm, trừ: cá nhân có số thuế phải nộp nhỏ hơn số đã nộp mà không yêu cầu hoàn hoặc bù trừ; cá nhân có thêm thu nhập ở nơi khác bình quân tháng không quá 15 triệu đồng đã bị khấu trừ 10%. Được ủy quyền cho công ty quyết toán thay: chỉ có một nguồn thu nhập tiền lương, hợp đồng từ 03 tháng trở lên tại một nơi và đang làm việc tại đó lúc quyết toán (kể cả không đủ 12 tháng); cũng được ủy quyền khi ngoài nguồn đó còn có thu nhập ở nơi khác (bình quân tháng không quá 15 triệu đồng) đã bị khấu trừ 10% (Điều 51 khoản 2 điểm b). Phải tự quyết toán: có đề nghị giảm thuế do thiên tai, bệnh hiểm nghèo... hoặc yêu cầu trừ từ thiện, y tế, giáo dục. Thông tư 89: giấy ủy quyền mẫu 08/UQ-QTT-TNCN; công ty nộp 05/QTT-TNCN và các bảng kê 05-1, 05-2, 05-3/BK-QTT-TNCN.",
        "quote": "“1. Tổ chức, cá nhân trả thu nhập; cá nhân cư trú có thu nhập từ tiền lương, tiền công có trách nhiệm quyết toán thuế theo năm, trừ các trường hợp sau: … a) Cá nhân chỉ có một nguồn thu nhập từ tiền lương, tiền công ký hợp đồng lao động từ 03 tháng trở lên phát sinh tại một tổ chức và thực tế đang làm việc tại đó vào thời điểm quyết toán thuế … người nộp thuế phải tự quyết toán thuế.”",
        "ghi": "Phần Thông tư 89 và tên mẫu biểu đọc từ ảnh quét (trang in 49 đến 52; Phụ lục I mục 7.1), không đưa vào bangChung. Số thuế phát sinh phải nộp hằng năm sau quyết toán từ 50.000 đồng trở xuống được miễn; số nộp thừa từ 50.000 đồng trở xuống được bù trừ vào kỳ sau, không hoàn (Nghị định 252 Điều 32 khoản 2 điểm a, Điều 29 khoản 4 điểm a). Công ty không phát sinh trả tiền lương, tiền công thì không phải nộp hồ sơ quyết toán TNCN (Nghị định 252 Điều 11 khoản 7); còn khi có trả lương, Thông tư 89 Điều 22 khoản 1 điểm a.2.1 yêu cầu công ty quyết toán và quyết toán thay cho người ủy quyền, không phân biệt có hay không phát sinh khấu trừ (đọc từ ảnh quét).",
        "nguon": [
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ],
          [
            "Cổng Chính phủ: Thông tư 89/2026/TT-BTC (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=218974"
          ],
          [
            "Tệp PDF Thông tư 89/2026/TT-BTC (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/7/89-btc.signed.pdf"
          ],
          [
            "Công báo: Nghị định 252/2026/NĐ-CP (Công báo 401, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"
          ]
        ]
      },
      {
        "layer": "Chứng từ khấu trừ",
        "cite": "Nghị định 254/2026/NĐ-CP · Điều 22, 23, 24; Thông tư 91/2026/TT-BTC · Phụ lục II (chứng từ khấu trừ thuế TNCN)",
        "chk": "goc",
        "body": "Khi khấu trừ thuế TNCN phải lập chứng từ khấu trừ giao cho người bị khấu trừ. Nội dung: tên, ký hiệu mẫu, số chứng từ; tên, địa chỉ, mã số thuế bên trả thu nhập; thông tin người nhận (mã số thuế hoặc số định danh); khoản thu nhập, thời điểm trả, tổng thu nhập chịu thuế, khoản đóng bảo hiểm bắt buộc, từ thiện, số thuế đã khấu trừ; ngày lập; chữ ký (chữ ký số nếu điện tử). Hợp đồng lao động từ 03 tháng trở lên: một chứng từ cho cả năm tính thuế. Không ký hợp đồng hoặc dưới 03 tháng: lập mỗi lần khấu trừ, hoặc một chứng từ cho nhiều lần khi cá nhân yêu cầu. Cá nhân đã ủy quyền quyết toán thì công ty không phải lập. Ký hiệu mẫu điện tử 03/TNCN.",
        "quote": "“2. Trường hợp cá nhân ủy quyền quyết toán thuế thì tổ chức khấu trừ thuế thu nhập cá nhân không phải lập chứng từ khấu trừ thuế thu nhập cá nhân. … Đối với cá nhân ký hợp đồng lao động từ 03 tháng trở lên, tổ chức, cá nhân trả thu nhập chỉ lập một chứng từ khấu trừ thuế trong một năm tính thuế.”",
        "nguon": [
          [
            "Công báo: Nghị định 254/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ],
          [
            "Công báo: Thông tư 91/2026/TT-BTC",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-91-2026-tt-btc-470171.htm"
          ],
          [
            "Công báo: Luật Quản lý thuế 108/2025/QH15 (Công báo 38, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-108-2025-qh15-468670.htm"
          ]
        ]
      },
      {
        "layer": "Chuyển tiếp",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 70 khoản 2; Điều 69 khoản 1 điểm a (kỳ tính thuế 2026)",
        "chk": "goc",
        "body": "Khoản đã kê khai, nộp thuế TNCN tiền lương cho kỳ tính thuế 2026 trong thời gian từ 01/01/2026 đến trước 01/07/2026 theo văn bản cũ thì không phải nộp lại hồ sơ khai thuế tháng, quý; điều chỉnh (nếu có chênh lệch) vào hồ sơ quyết toán năm 2026. Nghị định 253 và Luật 109 áp dụng phần thu nhập từ tiền lương, tiền công của cá nhân cư trú từ kỳ tính thuế năm 2026 dù hiệu lực chung từ 01/07/2026; riêng quy định tiền ăn giữa ca, ăn trưa áp dụng từ 01/07/2026.",
        "quote": "“2. Các trường hợp đã kê khai, nộp thuế đối với thu nhập từ tiền lương, tiền công cho kỳ tính thuế năm 2026 trong thời gian kể từ ngày 01 tháng 01 năm 2026 đến trước ngày Nghị định này có hiệu lực thi hành theo quy định tại các văn bản quy phạm pháp luật về thuế thu nhập cá nhân áp dụng trước thời điểm Nghị định này có hiệu lực thi hành thì không phải nộp lại hồ sơ khai thuế tháng, quý mà thực hiện điều chỉnh vào hồ sơ khai quyết toán thuế năm 2026.”",
        "tone": "warn",
        "nguon": [
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ],
          [
            "Công báo: Luật Thuế thu nhập cá nhân 109/2025/QH15 (Công báo 37, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-109-2025-qh15-468671.htm"
          ]
        ]
      }
    ],
    "ct": [
      {
        "id": "hop-dong-3-thang",
        "text": "Hợp đồng lao động hoặc hợp đồng cộng tác của từng người, để chứng minh người đó thuộc nhóm hợp đồng từ 03 tháng trở lên (khấu trừ theo biểu lũy tiến) hay không ký hoặc dưới 03 tháng (khấu trừ 10% khi từ 05 triệu đồng/lần trở lên).",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 50 khoản 2"
      },
      {
        "id": "bang-luong-bang-ke-lam-them",
        "text": "Bảng lương, bảng chấm công và bảng kê thời gian làm đêm, làm thêm giờ cùng số tiền đã trả, để chứng minh phần lương làm đêm, làm thêm giờ được miễn thuế; lưu tại công ty, xuất trình khi cơ quan thuế yêu cầu.",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 26 khoản 1"
      },
      {
        "id": "ho-so-nguoi-phu-thuoc",
        "text": "Hồ sơ người phụ thuộc của từng người lao động: đăng ký người phụ thuộc trước ngày 31 tháng 12 của năm tính thuế kèm bản chụp giấy tờ theo từng đối tượng (giấy khai sinh, thẻ căn cước, giấy chứng nhận kết hôn, giấy xác nhận khuyết tật, thẻ sinh viên hoặc xác nhận của nhà trường...). Thu nhập bình quân tháng của người phụ thuộc không vượt 03 triệu đồng. Công ty lưu giữ để phục vụ thanh tra, kiểm tra.",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 48 khoản 2; Thông tư 87/2026/TT-BTC · Điều 3, Điều 4"
      },
      {
        "id": "cam-ket-chua-khau-tru",
        "text": "Bản cam kết của cá nhân chỉ có thu nhập thuộc diện khấu trừ 10% mà ước tính chưa đến mức phải nộp thuế (mẫu theo văn bản hướng dẫn về quản lý thuế), để công ty tạm chưa khấu trừ; cuối năm lập danh sách và thu nhập của những người này nộp cơ quan thuế.",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 50 khoản 2"
      },
      {
        "id": "chung-tu-bao-hiem-tu-thien-y-te",
        "text": "Chứng từ nộp tiền bảo hiểm tự nguyện, hưu trí bổ sung, nhân thọ kèm xác nhận của công ty về số đã khấu trừ, đã nộp; chứng từ đóng góp từ thiện, nhân đạo, khuyến học; hóa đơn, chứng từ chi y tế (kèm bảng kê chi phí khám chữa bệnh), chi giáo dục mang tên người nộp thuế hoặc người phụ thuộc, không được người khác chi trả.",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 46 khoản 2 điểm a; Điều 49 khoản 1, 3"
      },
      {
        "id": "chung-tu-an-trua-khoan-chi",
        "text": "Chứng từ chi ăn giữa ca, ăn trưa (mức bình quân từng người mỗi tháng so với 1,2 triệu đồng; hợp đồng suất ăn hoặc phiếu ăn nếu công ty tổ chức bữa ăn); quy chế khoán chi, quy chế tài chính hoặc nội bộ về công tác phí, đám hiếu hỉ, hỗ trợ khám chữa bệnh, đào tạo, để chứng minh khoản không tính vào thu nhập chịu thuế.",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 8 khoản 2 điểm g, đ và khoản 4"
      },
      {
        "id": "chung-tu-khau-tru-03-tncn",
        "text": "Chứng từ khấu trừ thuế TNCN (ký hiệu mẫu 03/TNCN) lập tại thời điểm khấu trừ: một chứng từ cho cả năm với hợp đồng từ 03 tháng trở lên; hợp đồng dưới 03 tháng hoặc không ký thì lập mỗi lần hoặc một chứng từ nhiều lần khi cá nhân yêu cầu; không phải lập nếu cá nhân đã ủy quyền quyết toán.",
        "cite": "Nghị định 254/2026/NĐ-CP · Điều 24; Thông tư 91/2026/TT-BTC · Phụ lục II"
      },
      {
        "id": "to-khai-quy-05-kk-tncn",
        "text": "Tờ khai quý 05/KK-TNCN (kèm phụ lục 05-1/PBT-KK-TNCN nếu khai tập trung và phân bổ số thuế đã khấu trừ cho từng tỉnh) và chứng từ nộp tiền thuế đã khấu trừ, nộp chậm nhất ngày cuối cùng của tháng đầu quý sau: 30/04, 31/07, 31/10, 31/01. Quý không phát sinh khấu trừ thì không phải nộp tờ khai, trừ trường hợp quý cuối năm nêu ở Điều 11 khoản 6.",
        "cite": "Thông tư 89/2026/TT-BTC · Phụ lục I mục 7.1 (đọc từ ảnh quét); Nghị định 252/2026/NĐ-CP · Điều 10 khoản 3, Điều 11 khoản 6"
      },
      {
        "id": "giay-uy-quyen-08-uq-qtt",
        "text": "Giấy ủy quyền quyết toán thuế mẫu 08/UQ-QTT-TNCN của từng người lao động đủ điều kiện ủy quyền, thu trước khi công ty quyết toán thay. Người không đủ điều kiện hoặc có yêu cầu trừ từ thiện, y tế, giáo dục, đề nghị giảm thuế do thiên tai... thì tự quyết toán, công ty không quyết toán thay.",
        "cite": "Thông tư 89/2026/TT-BTC · Điều 22 khoản 1 điểm b (đọc từ ảnh quét); Nghị định 253/2026/NĐ-CP · Điều 51 khoản 2, 3"
      },
      {
        "id": "ho-so-quyet-toan-05-qtt",
        "text": "Hồ sơ quyết toán năm của công ty: tờ khai 05/QTT-TNCN và các bảng kê 05-1/BK-QTT-TNCN (tính theo biểu lũy tiến), 05-2/BK-QTT-TNCN (thuế suất toàn phần), 05-3/BK-QTT-TNCN (người phụ thuộc giảm trừ gia cảnh); nộp chậm nhất ngày cuối cùng của tháng thứ 03 kể từ ngày kết thúc năm dương lịch (năm 2026: 31/03/2027, AI tính, chưa tính lịch nghỉ lễ).",
        "cite": "Thông tư 89/2026/TT-BTC · Phụ lục I mục 7.1 (đọc từ ảnh quét); Nghị định 252/2026/NĐ-CP · Điều 10 khoản 5 điểm a"
      }
    ],
    "rr": [
      {
        "id": "nop-cham-to-khai",
        "muc": "cao",
        "rui": "Nộp tờ khai quý hoặc hồ sơ quyết toán quá hạn (hạn quý: ngày cuối của tháng đầu quý sau; hạn quyết toán của tổ chức trả thu nhập: ngày cuối của tháng thứ 03), kể cả do vẫn khai theo tháng vì nhầm kỳ khai.",
        "phat": "Mức phạt tiền áp dụng cho tổ chức (Nghị định 125/2020 hợp nhất 27/2026, Điều 13): quá hạn 01 đến 05 ngày và có tình tiết giảm nhẹ: cảnh cáo; 01 đến 30 ngày: 2 đến 5 triệu đồng; 31 đến 60 ngày: 5 đến 8 triệu đồng; 61 đến 90 ngày: 8 đến 15 triệu đồng; quá 90 ngày, có thuế phải nộp và đã nộp đủ thuế, tiền chậm nộp trước khi cơ quan thuế công bố quyết định kiểm tra hoặc lập biên bản: 15 đến 25 triệu đồng. Không nộp hoặc nộp sau 90 ngày (trừ các trường hợp Điều 13 khoản 4 điểm b, c và khoản 5) bị xử như trốn thuế: 1 đến 3 lần số thuế trốn (Điều 17). Nếu việc chậm nộp hồ sơ dẫn đến chậm nộp tiền thuế thì thêm tiền chậm nộp 0,03%/ngày (Luật 108 Điều 16). Thời hiệu xử phạt thủ tục thuế 02 năm (Điều 8).",
        "cite": "Nghị định 125/2020/NĐ-CP (VBHN 27/2026) · Điều 7 khoản 4, Điều 8, Điều 13, Điều 17 khoản 1 điểm a; Luật Quản lý thuế 108/2025 · Điều 16 khoản 2",
        "chk": "goc",
        "nguon": [
          [
            "Cổng Chính phủ: Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=219310"
          ],
          [
            "Tệp PDF Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ],
          [
            "Công báo: Luật Quản lý thuế 108/2025/QH15 (Công báo 38, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-108-2025-qh15-468670.htm"
          ]
        ]
      },
      {
        "id": "khong-khau-tru-nop-thieu",
        "muc": "cao",
        "rui": "Không khấu trừ, khấu trừ thiếu (chọn sai nhóm hợp đồng, tính sai khoản miễn thuế, khoản không tính thuế, giảm trừ) hoặc đã khấu trừ nhưng không nộp đủ, đúng hạn số thuế vào ngân sách.",
        "phat": "Tổ chức khấu trừ, khai và nộp thay mà vi phạm thì tự bị xử phạt theo Nghị định 125 (Điều 3 khoản 1 điểm a). Nộp thiếu, nộp chậm số thuế đã khấu trừ: phải nộp tiền chậm nộp 0,03%/ngày thay cho người nộp thuế (Luật Quản lý thuế 108/2025 Điều 16 khoản 1 điểm h, khoản 2 điểm a). Khai thiếu số thuế phải nộp: phạt 20% số thuế khai thiếu nếu thuộc Điều 16 khoản 1 điểm a, hoặc 1 đến 3 lần số thuế trốn nếu thuộc hành vi trốn thuế (Điều 17); buộc nộp đủ thuế thiếu và tiền chậm nộp.",
        "cite": "Luật Quản lý thuế 108/2025 · Điều 12 khoản 3, Điều 16; Nghị định 125/2020 (VBHN 27/2026) · Điều 3, 16, 17",
        "chk": "xn",
        "xn": "Nghị định 125 hợp nhất không có điều riêng gọi tên hành vi 'không khấu trừ' hoặc 'khấu trừ thiếu'; AI ghép từ Điều 3 khoản 1 điểm a, Điều 16, Điều 17 và Luật 108 Điều 12, 16. Cần kế toán trưởng hoặc tư vấn thuế xác nhận cách cơ quan thuế áp dụng.",
        "nguon": [
          [
            "Công báo: Luật Quản lý thuế 108/2025/QH15 (Công báo 38, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-108-2025-qh15-468670.htm"
          ],
          [
            "Cổng Chính phủ: Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=219310"
          ],
          [
            "Tệp PDF Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ]
      },
      {
        "id": "khai-sai-khong-thieu-thue",
        "muc": "vua",
        "rui": "Khai sai, khai không đầy đủ các chỉ tiêu trên tờ khai quý hoặc hồ sơ quyết toán nhưng không làm thiếu số thuế phải nộp.",
        "phat": "Mức đối với tổ chức (Nghị định 125 hợp nhất, Điều 12): 500.000 đến 1.500.000 đồng (chỉ tiêu không liên quan xác định nghĩa vụ thuế); 1.500.000 đến 2.500.000 đồng (chỉ tiêu trên tờ khai, phụ lục kèm theo, không liên quan nghĩa vụ thuế); 5.000.000 đến 8.000.000 đồng (chỉ tiêu liên quan xác định nghĩa vụ thuế). Biện pháp: buộc khai lại và nộp bổ sung tài liệu. Được khai bổ sung trong 05 năm kể từ ngày hết hạn nộp hồ sơ của kỳ có sai sót nếu chưa có quyết định thanh tra, kiểm tra (Luật 108 Điều 12 khoản 5).",
        "cite": "Nghị định 125/2020 (VBHN 27/2026) · Điều 12; Luật Quản lý thuế 108/2025 · Điều 12 khoản 5",
        "chk": "goc",
        "nguon": [
          [
            "Cổng Chính phủ: Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=219310"
          ],
          [
            "Tệp PDF Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ],
          [
            "Công báo: Luật Quản lý thuế 108/2025/QH15 (Công báo 38, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-108-2025-qh15-468670.htm"
          ]
        ]
      },
      {
        "id": "khai-thieu-thue-20-phan-tram",
        "muc": "vua",
        "rui": "Tờ khai hoặc hồ sơ quyết toán bị phát hiện khai sai căn cứ tính thuế, làm thiếu số thuế phải nộp.",
        "phat": "Phạt 20% số thuế khai thiếu nếu thuộc Điều 16 khoản 1 điểm a (khai sai căn cứ tính thuế mà nghiệp vụ đã phản ánh đầy đủ trên sổ kế toán, chứng từ); phạt 1 đến 3 lần số thuế trốn nếu thuộc hành vi trốn thuế (Điều 17); buộc nộp đủ thuế thiếu và tiền chậm nộp. Không xử phạt nếu đã khai bổ sung và nộp đủ thuế trước khi cơ quan thuế công bố quyết định kiểm tra hoặc trước khi bị phát hiện (Điều 9 khoản 3). Thời hiệu xử phạt 05 năm; truy thu thuế trong 10 năm trở về trước kể từ ngày phát hiện (Điều 8 khoản 2 điểm b, khoản 6).",
        "cite": "Nghị định 125/2020 (VBHN 27/2026) · Điều 8, Điều 9 khoản 3, Điều 16, Điều 17",
        "chk": "goc",
        "nguon": [
          [
            "Cổng Chính phủ: Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=219310"
          ],
          [
            "Tệp PDF Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ]
      },
      {
        "id": "thieu-ho-so-nguoi-phu-thuoc",
        "muc": "vua",
        "rui": "Giảm trừ gia cảnh cho người phụ thuộc hoặc các khoản trừ (y tế, giáo dục, từ thiện) mà thiếu hồ sơ, hóa đơn, chứng từ hợp lệ khi thanh tra, kiểm tra.",
        "phat": "Thông tư 87/2026 giao người nộp thuế tự chịu trách nhiệm về tính chính xác việc đăng ký người phụ thuộc và kê khai thu nhập của người phụ thuộc; công ty trả thu nhập phải lưu giữ, cung cấp đủ hồ sơ khi thanh tra, kiểm tra; kê khai không đúng bị xử lý theo pháp luật quản lý thuế (Điều 3 khoản 2, Điều 4 khoản 6, 8). Khoản giảm trừ bị loại làm phát sinh thuế thiếu và có thể bị phạt theo Điều 16 Nghị định 125 (xem dòng khai thiếu thuế).",
        "cite": "Thông tư 87/2026/TT-BTC · Điều 3 khoản 2, Điều 4 khoản 6, 8; Nghị định 253/2026/NĐ-CP · Điều 47 khoản 5, Điều 49 khoản 3",
        "chk": "xn",
        "xn": "Văn bản không ghi mức phạt riêng cho thiếu hồ sơ người phụ thuộc; việc đưa vào Điều 16 hoặc Điều 12 Nghị định 125 là AI suy ra.",
        "nguon": [
          [
            "Công báo: Thông tư 87/2026/TT-BTC (Công báo 420, 20/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-87-2026-tt-btc-470001.htm"
          ],
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "id": "khong-lap-chung-tu-khau-tru",
        "muc": "vua",
        "rui": "Không lập, không giao hoặc lập sai chứng từ khấu trừ thuế TNCN khi khấu trừ (hoặc không cấp khi cá nhân có quyền yêu cầu).",
        "phat": "AI chưa thấy trong bản chữ Nghị định 125/2020 hợp nhất (27/2026/VBHN-NĐ-BTC) một điều xử phạt riêng cho hành vi này nên KHÔNG nêu số tiền; AI chưa đọc phần sửa đổi cụ thể của Nghị định 310/2025 và 291/2026. Nghĩa vụ lập, giao chứng từ khi khấu trừ: Nghị định 254/2026 Điều 24 khoản 1; người nộp thuế có quyền yêu cầu tổ chức khấu trừ cấp chứng từ khấu trừ điện tử (Luật 108 Điều 37).",
        "cite": "Nghị định 254/2026/NĐ-CP · Điều 24 khoản 1; Luật Quản lý thuế 108/2025 · Điều 37 khoản 1 điểm b",
        "chk": "xn",
        "xn": "AI chưa tìm thấy điều khoản xử phạt riêng cho hành vi này trong Nghị định 125 hợp nhất nên không nêu mức phạt; cần kế toán trưởng hoặc tư vấn thuế kiểm tra thêm.",
        "nguon": [
          [
            "Công báo: Nghị định 254/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ],
          [
            "Công báo: Luật Quản lý thuế 108/2025/QH15 (Công báo 38, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-108-2025-qh15-468670.htm"
          ],
          [
            "Cổng Chính phủ: Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=219310"
          ]
        ]
      },
      {
        "id": "cung-cap-thong-tin-tien-luong",
        "muc": "thap",
        "rui": "Không cung cấp hoặc cung cấp không chính xác thông tin tiền lương, tiền công của người lao động theo yêu cầu của cơ quan thuế.",
        "phat": "Nghị định 125 hợp nhất, Điều 19: cung cấp không chính xác thông tin liên quan đến tiền lương, tiền công hoặc thu nhập của người nộp thuế do mình nắm giữ: 6.000.000 đến 10.000.000 đồng (khoản 2 điểm c); không cung cấp: 10.000.000 đến 16.000.000 đồng (khoản 3 điểm c). Buộc cung cấp thông tin đầy đủ, chính xác (khoản 4).",
        "cite": "Nghị định 125/2020 (VBHN 27/2026) · Điều 7 khoản 4 điểm a, Điều 19 khoản 2, 3, 4",
        "chk": "xn",
        "xn": "Điều 7 khoản 4 điểm a chỉ nêu khoản 1, 2 Điều 19 là mức phạt đối với tổ chức; AI chưa xác định rõ đối tượng áp dụng mức của khoản 3. Ngoài ra AI chưa chắc hành vi này áp cho doanh nghiệp khi chính họ là bên trả lương.",
        "nguon": [
          [
            "Cổng Chính phủ: Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=219310"
          ],
          [
            "Tệp PDF Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ]
      },
      {
        "id": "quyet-toan-cham-ca-nhan",
        "muc": "thap",
        "rui": "Cá nhân phải tự quyết toán nộp hồ sơ quá hạn; hoặc công ty quyết toán thay mà thiếu giấy ủy quyền, hồ sơ.",
        "phat": "Chậm nộp hồ sơ quyết toán bị phạt theo Điều 13 như dòng nộp chậm tờ khai (mức ghi ở dòng đó là mức của tổ chức; cá nhân bằng một nửa theo Điều 5 khoản 5, Điều 7 khoản 4 điểm a). Không xử phạt hành vi vi phạm thủ tục thuế đối với cá nhân trực tiếp quyết toán TNCN chậm nộp hồ sơ mà có phát sinh số tiền thuế được hoàn (Điều 9 khoản 4). Tổ chức được ủy quyền thực hiện nghĩa vụ thuế mà có hành vi vi phạm thì tổ chức được ủy quyền bị xử phạt (Điều 3 khoản 1 điểm a).",
        "cite": "Nghị định 125/2020 (VBHN 27/2026) · Điều 3 khoản 1 điểm a, Điều 9 khoản 4, Điều 13",
        "chk": "goc",
        "nguon": [
          [
            "Cổng Chính phủ: Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=219310"
          ],
          [
            "Tệp PDF Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ]
      }
    ],
    "ls": [
      {
        "ngay": "27/06/2013",
        "vb": "Nghị định 65/2013/NĐ-CP",
        "noi": "Nghị định hướng dẫn Luật Thuế TNCN và luật sửa đổi (ban hành 27/06/2013). Bị Nghị định 253/2026/NĐ-CP thay thế từ 01/07/2026 (Điều 69 khoản 2). AI chưa đọc nội dung cũ.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "ngay": "15/08/2013",
        "vb": "Thông tư 111/2013/TT-BTC",
        "noi": "Thông tư hướng dẫn Luật Thuế TNCN và Nghị định 65/2013 (ban hành 15/08/2013). Bị Thông tư 87/2026/TT-BTC thay thế từ 01/07/2026 (Điều 6 khoản 2). AI chưa đọc nội dung cũ.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo: Thông tư 87/2026/TT-BTC (Công báo 420, 20/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-87-2026-tt-btc-470001.htm"
          ]
        ]
      },
      {
        "ngay": "02/06/2020",
        "vb": "Nghị quyết 954/2020/UBTVQH14",
        "noi": "Nghị quyết của Ủy ban Thường vụ Quốc hội điều chỉnh mức giảm trừ gia cảnh của thuế TNCN; hết hiệu lực từ ngày Nghị quyết 110/2025/UBTVQH15 có hiệu lực (01/01/2026). AI chưa đọc nội dung nghị quyết này nên không nêu mức cũ (biết qua Điều 2 khoản 2 của Nghị quyết 110, đọc từ ảnh quét).",
        "chk": "goc",
        "nguon": [
          [
            "Cổng Chính phủ: Nghị quyết 110/2025/UBTVQH15 (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=215927"
          ],
          [
            "Tệp PDF Nghị quyết 110/2025/UBTVQH15 (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/11/nq110cuaubtvqh.pdf"
          ]
        ]
      },
      {
        "ngay": "19/10/2020",
        "vb": "Nghị định 125/2020/NĐ-CP",
        "noi": "Nghị định xử phạt vi phạm hành chính về thuế, hóa đơn (hiệu lực 05/12/2020), sửa bởi Nghị định 102/2021 (hiệu lực 01/01/2022), Nghị định 310/2025 (hiệu lực 16/01/2026), Nghị định 291/2026 (hiệu lực 21/07/2026). Tiếp tục có hiệu lực từ 01/07/2026 cho đến khi có văn bản thay thế (Nghị định 252 Điều 74 khoản 4).",
        "chk": "goc",
        "nguon": [
          [
            "Cổng Chính phủ: Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=219310"
          ],
          [
            "Tệp PDF Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ],
          [
            "Công báo: Nghị định 252/2026/NĐ-CP (Công báo 401, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"
          ]
        ]
      },
      {
        "ngay": "19/10/2020",
        "vb": "Nghị định 126/2020/NĐ-CP",
        "noi": "Nghị định quy định chi tiết Luật Quản lý thuế 38/2019. Điều 8 và 9: thuế TNCN thuộc nhóm khai theo tháng, được chọn khai theo quý nếu đủ điều kiện khai GTGT theo quý (doanh thu năm trước liền kề từ 50 tỷ đồng trở xuống). Được sửa bởi Nghị định 91/2022 và 373/2025; bị Nghị định 252/2026 thay thế từ 01/07/2026.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo: Nghị định 126/2020/NĐ-CP (Công báo 1019+1020, 02/11/2020)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-126-2020-nd-cp-32310.htm"
          ],
          [
            "Công báo: Nghị định 252/2026/NĐ-CP (Công báo 401, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"
          ]
        ]
      },
      {
        "ngay": "17/10/2025",
        "vb": "Nghị quyết 110/2025/UBTVQH15",
        "noi": "Ủy ban Thường vụ Quốc hội điều chỉnh giảm trừ gia cảnh: 15,5 triệu đồng/tháng (186 triệu đồng/năm) cho người nộp thuế và 6,2 triệu đồng/tháng cho mỗi người phụ thuộc; hiệu lực 01/01/2026, áp dụng từ kỳ tính thuế 2026; thay Nghị quyết 954/2020. Luật 109 ghi lại đúng các mức này ở Điều 10.",
        "chk": "goc",
        "nguon": [
          [
            "Cổng Chính phủ: Nghị quyết 110/2025/UBTVQH15 (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=215927"
          ],
          [
            "Tệp PDF Nghị quyết 110/2025/UBTVQH15 (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/11/nq110cuaubtvqh.pdf"
          ],
          [
            "Công báo: Luật Thuế thu nhập cá nhân 109/2025/QH15 (Công báo 37, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-109-2025-qh15-468671.htm"
          ]
        ]
      },
      {
        "ngay": "10/12/2025",
        "vb": "Luật Quản lý thuế 108/2025/QH15",
        "noi": "Quốc hội thông qua Luật Quản lý thuế mới; hiệu lực 01/07/2026 (riêng Điều 13 và việc dùng hóa đơn điện tử của hộ, cá nhân kinh doanh từ 01/01/2026); thay Luật Quản lý thuế 38/2019/QH14 (Điều 52).",
        "chk": "goc",
        "nguon": [
          [
            "Công báo: Luật Quản lý thuế 108/2025/QH15 (Công báo 38, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-108-2025-qh15-468670.htm"
          ]
        ]
      },
      {
        "ngay": "10/12/2025",
        "vb": "Luật Thuế TNCN 109/2025/QH15",
        "noi": "Quốc hội thông qua Luật Thuế TNCN mới: biểu 5 bậc, giảm trừ gia cảnh ghi ngay trong luật (15,5 và 6,2 triệu đồng/tháng); hiệu lực 01/07/2026, phần tiền lương và kinh doanh của cá nhân cư trú từ kỳ tính thuế 2026; thay Luật 04/2007/QH12 và các luật sửa đổi (Điều 29). Luật 09/2026/QH16 (24/04/2026) sau đó chỉ sửa khoản 1 Điều 7 về kinh doanh.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo: Luật Thuế thu nhập cá nhân 109/2025/QH15 (Công báo 37, 22/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-109-2025-qh15-468671.htm"
          ],
          [
            "Công báo: Luật 09/2026/QH16 sửa đổi Luật Thuế TNCN và các luật thuế (Công báo 286, 27/05/2026)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-09-2026-qh16-469536.htm"
          ]
        ]
      },
      {
        "ngay": "31/12/2025",
        "vb": "Nghị định 373/2025/NĐ-CP",
        "noi": "Sửa Nghị định 126/2020; hiệu lực 14/02/2026. Sửa điểm b khoản 1 Điều 9: người nộp thuế khai TNCN theo tháng mà đủ điều kiện khai GTGT theo quý thì được chọn khai TNCN theo quý; bổ sung cách xử lý khi khai quý nhưng không đủ điều kiện.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo: Nghị định 373/2025/NĐ-CP (Công báo 70, 31/01/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-373-2025-nd-cp-468791.htm"
          ]
        ]
      },
      {
        "ngay": "07/04/2026",
        "vb": "Nghị quyết 66.16/2026/NQ-CP",
        "noi": "Chính phủ cắt giảm, đơn giản hóa thủ tục hành chính; hiệu lực 15/04/2026 đến hết 28/02/2027. Phụ lục I.9 mục D.I viết lại điều khoản khai thuế TNCN tiền lương theo hướng đưa vào nhóm khai theo quý (xem dòng Kỳ khai thuế).",
        "chk": "xn",
        "nguon": [
          [
            "Công báo: Nghị quyết 66.16/2026/NQ-CP (Công báo 246, 23/04/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-quyet-so-6616-2026-nq-cp-469362.htm"
          ]
        ],
        "xn": "Phần 'đưa vào nhóm khai theo quý' là AI đọc từ chữ viết lại của nghị quyết, không có câu 'chuyển từ tháng sang quý'; công văn hướng dẫn của Cục Thuế AI chưa đọc bản gốc."
      },
      {
        "ngay": "30/06/2026",
        "vb": "Nghị định 252/2026/NĐ-CP",
        "noi": "Nghị định hướng dẫn Luật Quản lý thuế 108/2025: kỳ tính thuế, hạn nộp hồ sơ khai (quý: cuối tháng đầu quý sau; quyết toán TNCN: tháng thứ 03 hoặc 04), không phải khai khi không khấu trừ. Hiệu lực 01/07/2026; thay Nghị định 126/2020, 373/2025 và các nghị định liên quan.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo: Nghị định 252/2026/NĐ-CP (Công báo 401, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"
          ]
        ]
      },
      {
        "ngay": "30/06/2026",
        "vb": "Nghị định 253/2026/NĐ-CP",
        "noi": "Nghị định hướng dẫn Luật Thuế TNCN 109/2025: thu nhập chịu thuế, khoản miễn, giảm trừ, khấu trừ, quyết toán; hiệu lực 01/07/2026, phần tiền lương của cá nhân cư trú từ kỳ tính thuế 2026, tiền ăn giữa ca mức 1,2 triệu đồng từ 01/07/2026; thay Nghị định 65/2013.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo: Nghị định 253/2026/NĐ-CP (Công báo 402, 16/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "ngay": "30/06/2026",
        "vb": "Thông tư 87/2026/TT-BTC",
        "noi": "Thông tư hướng dẫn Luật Thuế TNCN và Nghị định 253: mức thu nhập người phụ thuộc không quá 03 triệu đồng/tháng, hồ sơ người phụ thuộc, thuế chứng khoán phái sinh; hiệu lực 01/07/2026, nội dung tiền lương từ kỳ tính thuế 2026; thay Thông tư 111/2013.",
        "chk": "goc",
        "nguon": [
          [
            "Công báo: Thông tư 87/2026/TT-BTC (Công báo 420, 20/07/2026)",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-87-2026-tt-btc-470001.htm"
          ]
        ]
      },
      {
        "ngay": "30/06/2026",
        "vb": "Thông tư 89/2026/TT-BTC",
        "noi": "Thông tư hướng dẫn Luật Quản lý thuế 108/2025 và Nghị định 252: Điều 22 quy định tổ chức, cá nhân trả thu nhập khai TNCN tiền lương theo quý và quyết toán năm, Phụ lục I mục 7.1 liệt kê mẫu 05/KK-TNCN, 05/QTT-TNCN, 08/UQ-QTT-TNCN. Hiệu lực 01/07/2026; bãi bỏ Thông tư 80/2021 cùng các thông tư sửa đổi (Thông tư 94/2025, 21/2026). Đọc từ ảnh quét (Điều 22, Điều 99, 100). Đính chính bởi Quyết định 2551/QĐ-BTC (15/09/2026) chỉ ở Điều 99 khoản 5.",
        "chk": "goc",
        "nguon": [
          [
            "Cổng Chính phủ: Thông tư 89/2026/TT-BTC (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=218974"
          ],
          [
            "Tệp PDF Thông tư 89/2026/TT-BTC (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/7/89-btc.signed.pdf"
          ],
          [
            "Công báo: Quyết định 2551/QĐ-BTC đính chính Thông tư 89/2026/TT-BTC (Công báo 524, 25/09/2026)",
            "https://congbao.chinhphu.vn/van-ban/quyet-dinh-so-2551-qd-btc-470485.htm"
          ]
        ]
      },
      {
        "ngay": "27/08/2026",
        "vb": "Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC",
        "noi": "Bộ Tài chính hợp nhất Nghị định 125/2020 với các nghị định sửa đổi đến Nghị định 291/2026; là bản chữ dùng để tra mức phạt hiện hành về thuế, hóa đơn ở dòng Rủi ro và mức phạt của trang này.",
        "chk": "goc",
        "nguon": [
          [
            "Cổng Chính phủ: Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (trang văn bản)",
            "https://vanban.chinhphu.vn/?pageid=27160&docid=219310"
          ],
          [
            "Tệp PDF Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (bản ảnh quét)",
            "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"
          ]
        ]
      }
    ]
  },
  {
    "id": "cd-hop-dong-dich-vu",
    "area": "nhansu",
    "name": "Hợp đồng dịch vụ với cá nhân",
    "intro": "Chủ đề này gom các lớp quy định khi doanh nghiệp thuê cá nhân (người sáng tạo nội dung, KOC, KOL, người livestream, cộng tác viên) bằng hợp đồng dịch vụ thay vì hợp đồng lao động: ranh giới với hợp đồng lao động, thuế TNCN khấu trừ hay tự khai, chi phí được trừ thuế TNDN, hóa đơn chứng từ, trách nhiệm quảng cáo và mức phạt.",
    "rows": [
      {
        "layer": "Hợp đồng dịch vụ (dân sự)",
        "cite": "Bộ luật Dân sự 91/2015/QH13 · Điều 513 đến Điều 521 (hiệu lực 01/01/2017)",
        "chk": "goc",
        "body": "Hợp đồng dịch vụ là thỏa thuận để bên cung ứng dịch vụ thực hiện công việc, bên sử dụng dịch vụ trả tiền (Điều 513); đối tượng là công việc làm được, không trái luật và đạo đức (Điều 514). Bên cung ứng làm đúng chất lượng, số lượng, thời hạn, địa điểm và không được giao người khác làm thay nếu bên sử dụng không đồng ý (Điều 517). Tiền dịch vụ theo thỏa thuận, không có thỏa thuận thì theo giá thị trường, trả khi hoàn thành (Điều 519). Không đạt hoặc trễ hạn thì được giảm tiền, đòi bồi thường (Điều 519 khoản 4); chấm dứt đơn phương theo Điều 520.",
        "quote": "“Hợp đồng dịch vụ là sự thỏa thuận giữa các bên, theo đó bên cung ứng dịch vụ thực hiện công việc cho bên sử dụng dịch vụ, bên sử dụng dịch vụ phải trả tiền dịch vụ cho bên cung ứng dịch vụ.”",
        "ghi": "Đọc bản gốc đăng Công báo số 1245+1246 (28/12/2015); trang Công báo của Bộ luật không liệt kê văn bản sửa đổi. AI chưa kiểm xem luật nào sau đó sửa riêng Điều 513 trở đi.",
        "nguon": [
          [
            "Bộ luật Dân sự 91/2015/QH13 (Công báo)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-91-2015-qh13-18397.htm"
          ]
        ]
      },
      {
        "layer": "Ranh giới với hợp đồng lao động",
        "cite": "Bộ luật Lao động 45/2019/QH14 (hợp nhất 18/VBHN-VPQH) · Điều 3 khoản 1, 6; Điều 13 khoản 1",
        "chk": "goc",
        "tone": "warn",
        "body": "Người lao động là người làm việc cho người sử dụng lao động theo thỏa thuận, được trả lương và chịu sự quản lý, điều hành, giám sát. Nếu hai bên đặt tên khác (ví dụ ‘hợp đồng dịch vụ’, ‘hợp tác’) nhưng nội dung thể hiện việc làm có trả công, tiền lương và sự quản lý, điều hành, giám sát của một bên thì vẫn được coi là hợp đồng lao động. Người làm việc không có quan hệ lao động là người làm việc không trên cơ sở thuê mướn bằng hợp đồng lao động (Điều 3 khoản 6).",
        "quote": "“Trường hợp hai bên thỏa thuận bằng tên gọi khác nhưng có nội dung thể hiện về việc làm có trả công, tiền lương và sự quản lý, điều hành, giám sát của một bên thì được coi là hợp đồng lao động.”",
        "ghi": "Đọc bản hợp nhất 18/VBHN-VPQH (Công báo số 131, 28/02/2026), gộp Luật 71/2025, 113/2025, 124/2025.",
        "nguon": [
          [
            "Bộ luật Lao động, văn bản hợp nhất 18/VBHN-VPQH (Công báo)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ]
        ]
      },
      {
        "layer": "Ranh giới với hợp đồng lao động",
        "cite": "Bộ luật Lao động · Điều 13 khoản 2; Điều 14 khoản 1, 2",
        "chk": "goc",
        "body": "Trước khi nhận người lao động vào làm việc, người sử dụng lao động phải giao kết hợp đồng lao động. Hợp đồng lao động phải bằng văn bản, làm 02 bản (hoặc thông điệp dữ liệu điện tử có giá trị như văn bản). Chỉ được giao kết bằng lời nói khi hợp đồng có thời hạn dưới 01 tháng, trừ các trường hợp loại trừ nêu ở Điều 14 khoản 2.",
        "quote": "“Hợp đồng lao động phải được giao kết bằng văn bản và được làm thành 02 bản, người lao động giữ 01 bản, người sử dụng lao động giữ 01 bản”",
        "nguon": [
          [
            "Bộ luật Lao động, văn bản hợp nhất 18/VBHN-VPQH (Công báo)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ]
        ]
      },
      {
        "layer": "Bảo hiểm xã hội nếu bị coi là quan hệ lao động",
        "cite": "Luật Bảo hiểm xã hội 41/2024/QH15 · Điều 2 khoản 1 điểm a (hiệu lực 01/07/2025)",
        "chk": "goc",
        "body": "Người làm việc theo hợp đồng lao động không xác định thời hạn, hoặc xác định thời hạn từ đủ 01 tháng trở lên, thuộc đối tượng bảo hiểm xã hội bắt buộc, kể cả khi hai bên thỏa thuận bằng tên gọi khác nhưng nội dung thể hiện việc làm có trả công, tiền lương và sự quản lý, điều hành, giám sát của một bên.",
        "quote": "“a) Người làm việc theo hợp đồng lao động không xác định thời hạn, hợp đồng lao động xác định thời hạn có thời hạn từ đủ 01 tháng trở lên, kể cả trường hợp người lao động và người sử dụng lao động thỏa thuận bằng tên gọi khác nhưng có nội dung thể hiện về việc làm có trả công, tiền lương và sự quản lý, điều hành, giám sát của một bên;”",
        "nguon": [
          [
            "Luật Bảo hiểm xã hội 41/2024/QH15 (Công báo)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-41-2024-qh15-42576.htm"
          ]
        ]
      },
      {
        "layer": "Ranh giới với hợp đồng lao động",
        "cite": "AI ghép Bộ luật Lao động Điều 3, 13 với Bộ luật Dân sự Điều 513, 519",
        "chk": "xn",
        "body": "AI đọc: luật nêu ba yếu tố để coi là hợp đồng lao động: có trả công, tiền lương; có sự quản lý, điều hành, giám sát của một bên; và tên gọi hợp đồng không quyết định. Hợp đồng dịch vụ dân sự xoay quanh một công việc cụ thể và tiền dịch vụ theo thỏa thuận. Khi người nhận việc phải theo giờ giấc, chỉ tiêu, quy trình do doanh nghiệp kiểm soát và nhận khoản tiền cố định hằng tháng thì có nguy cơ bị xem là quan hệ lao động.",
        "xn": "Văn bản không liệt kê dấu hiệu chi tiết hay ngưỡng để phân biệt; đây là cách AI ghép Điều 3, 13 Bộ luật Lao động với Điều 513, 519 Bộ luật Dân sự. AI chưa tìm án lệ hay hướng dẫn của cơ quan quản lý lao động. Việc một người cụ thể có bị coi là người lao động do cơ quan có thẩm quyền xác định theo thực tế.",
        "nguon": [
          [
            "Bộ luật Lao động, văn bản hợp nhất 18/VBHN-VPQH (Công báo)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ],
          [
            "Bộ luật Dân sự 91/2015/QH13 (Công báo)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-91-2015-qh13-18397.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNCN: phân loại thu nhập",
        "cite": "Luật Thuế TNCN 109/2025/QH15 · Điều 3 khoản 1, khoản 2 điểm b; Điều 29 (hiệu lực 01/07/2026; kinh doanh và tiền công áp dụng từ kỳ tính thuế 2026)",
        "chk": "goc",
        "body": "Thu nhập từ kinh doanh gồm hoạt động sản xuất, kinh doanh hàng hóa, dịch vụ; đại lý, môi giới, hợp tác kinh doanh với tổ chức; kinh doanh thương mại điện tử, nền tảng số. Thu nhập từ tiền lương, tiền công gồm cả ‘tiền thù lao, các khoản lợi ích bằng tiền hoặc không bằng tiền dưới mọi hình thức’. Hai nhóm tính thuế khác nhau: kinh doanh theo Điều 7, tiền công theo biểu lũy tiến Điều 8 và 9. Luật có hiệu lực 01/07/2026 nhưng hai nhóm này áp dụng từ kỳ tính thuế năm 2026.",
        "quote": "“b) Tiền thù lao, các khoản lợi ích bằng tiền hoặc không bằng tiền dưới mọi hình thức;”",
        "ghi": "Luật Thuế TNCN 04/2007/QH12 (đã sửa nhiều lần) hết hiệu lực khi Luật 109 có hiệu lực (riêng kinh doanh, tiền công của cá nhân cư trú: từ kỳ tính thuế 2026), theo Điều 29 khoản 3.",
        "nguon": [
          [
            "Luật Thuế thu nhập cá nhân 109/2025/QH15 (Công báo số 37)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-109-2025-qh15-468671.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNCN: phân loại thu nhập",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 7; Điều 8 khoản 2 điểm c (hiệu lực 01/07/2026)",
        "chk": "goc",
        "body": "Thu nhập từ kinh doanh gồm hoạt động sản xuất, kinh doanh hàng hóa dịch vụ theo pháp luật; đại lý (kể cả đại lý bảo hiểm, xổ số, đa cấp); môi giới; hợp tác kinh doanh với tổ chức, doanh nghiệp; thương mại điện tử, nền tảng số. Riêng tiền thù lao nhận được từ cung cấp dịch vụ của cá nhân không đăng ký kinh doanh, không đăng ký thuế cho hoạt động kinh doanh (dù có hay không có giấy phép, chứng chỉ hành nghề) thuộc thu nhập từ tiền lương, tiền công.",
        "quote": "“c) Tiền thù lao nhận được từ cung cấp dịch vụ của cá nhân không đăng ký kinh doanh, không đăng ký thuế cho hoạt động kinh doanh, kể cả có hay không có giấy phép hoặc chứng chỉ hành nghề;”",
        "nguon": [
          [
            "Nghị định 253/2026/NĐ-CP hướng dẫn Luật Thuế TNCN (Công báo số 402)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNCN: khấu trừ khi trả cho cá nhân không có hợp đồng lao động",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 50 khoản 2 (hiệu lực 01/07/2026, thay Nghị định 65/2013/NĐ-CP)",
        "chk": "goc",
        "tone": "warn",
        "body": "Tổ chức, cá nhân trả tiền lương, tiền công, tiền thù lao, tiền chi khác cho cá nhân cư trú không ký hợp đồng (hoặc ký hợp đồng lao động dưới 03 tháng), mức chi từ 05 triệu đồng mỗi lần trở lên, phải khấu trừ 10% trên thu nhập trước khi trả và nộp thuế. Dưới 05 triệu đồng mỗi lần thì khấu trừ 10% khi cá nhân yêu cầu. Cá nhân ước tính thu nhập sau giảm trừ gia cảnh chưa đến mức nộp thuế thì làm cam kết (theo mẫu của văn bản hướng dẫn quản lý thuế) để bên trả tạm chưa khấu trừ; hết năm bên trả vẫn lập danh sách nộp cơ quan thuế.",
        "quote": "“Tổ chức, cá nhân trả tiền lương, tiền công, tiền thù lao, tiền chi khác cho cá nhân cư trú không ký hợp đồng hoặc ký hợp đồng lao động dưới 03 tháng (bao gồm cả trường hợp trả tiền lương, thu nhập khác cho người lao động đã chấm dứt hợp đồng lao động) mà mức chi trả thu nhập từ 05 triệu đồng/lần trở lên thì phải khấu trừ thuế và nộp số thuế đã khấu trừ của cá nhân theo tỷ lệ 10% trên thu nhập trước khi trả thu nhập cho cá nhân.”",
        "ghi": "Điều 50 khoản 2 cũng áp dụng khi trả cho người đã chấm dứt hợp đồng lao động. AI chưa đọc văn bản cũ (Thông tư 111/2013/TT-BTC) nên không so ngưỡng cũ với ngưỡng 05 triệu đồng này.",
        "nguon": [
          [
            "Nghị định 253/2026/NĐ-CP hướng dẫn Luật Thuế TNCN (Công báo số 402)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNCN: cá nhân kinh doanh có bị khấu trừ không",
        "cite": "Nghị định 253/2026/NĐ-CP · Điều 67 khoản 1, 2, 4 điểm a, khoản 5",
        "chk": "goc",
        "body": "Thu nhập từ kinh doanh của cá nhân cư trú KHÔNG bị khấu trừ, khai thay, nộp thay, trừ bốn trường hợp: kinh doanh qua nền tảng thương mại điện tử có chức năng đặt hàng và thanh toán; hợp tác kinh doanh với tổ chức; làm đại lý bán đúng giá bảo hiểm, xổ số, đa cấp; môi giới ký hợp đồng với tổ chức. Trường hợp phải khấu trừ thì tỷ lệ theo thuế suất khoản 3 Điều 7 Luật trên doanh thu tính thuế phát sinh tại tổ chức. Nếu bên trả chưa khấu trừ hoặc thuộc diện không khấu trừ, cá nhân tự kê khai, nộp thuế.",
        "quote": "“a) Thu nhập từ kinh doanh của cá nhân cư trú, trừ thu nhập từ hoạt động kinh doanh thông qua chủ quản nền tảng thương mại điện tử, nền tảng số có chức năng đặt hàng trực tuyến và chức năng thanh toán, thu nhập từ hoạt động hợp tác kinh doanh với tổ chức, thu nhập từ hoạt động làm đại lý bán đúng giá đối với hoạt động bảo hiểm, xổ số, bán hàng đa cấp, thu nhập từ thực hiện … hoạt động môi giới ký hợp đồng với tổ chức;”",
        "nguon": [
          [
            "Nghị định 253/2026/NĐ-CP hướng dẫn Luật Thuế TNCN (Công báo số 402)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNCN: tỷ lệ theo ngành nghề",
        "cite": "Luật Thuế TNCN · Điều 7 khoản 3; Nghị định 253/2026/NĐ-CP · Điều 45 khoản 2 và Phụ lục",
        "chk": "xn",
        "body": "Cá nhân kinh doanh có doanh thu năm trên ngưỡng đến 03 tỷ đồng được chọn nộp theo thuế suất nhân doanh thu tính thuế (phần doanh thu vượt ngưỡng). Phụ lục Nghị định 253 xếp ‘dịch vụ môi giới, đấu giá và hoa hồng đại lý’ và dịch vụ ‘quảng cáo’ vào nhóm dịch vụ không bao thầu nguyên vật liệu: 2%. Luật Điều 7 khoản 3 điểm đ: ‘nội dung thông tin số về … quảng cáo số’: 5%. Hoạt động chưa liệt kê: 1% (điểm e).",
        "xn": "Văn bản không nói người sáng tạo nội dung, KOC, KOL, livestream thuộc ‘dịch vụ quảng cáo’ (2%), ‘quảng cáo số’ (5%), ‘môi giới’ (2%) hay nhóm khác. AI chưa kết luận được; cần hỏi cơ quan thuế hoặc tư vấn thuế khi ký hợp đồng. Phụ lục đọc từ bản chữ Công báo số 402.",
        "quote": "“đ) Hoạt động cung cấp sản phẩm và dịch vụ nội dung thông tin số về giải trí, trò chơi điện tử, phim số, ảnh số, nhạc số, quảng cáo số: thuế suất 5%;”",
        "nguon": [
          [
            "Luật Thuế thu nhập cá nhân 109/2025/QH15 (Công báo số 37)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-109-2025-qh15-468671.htm"
          ],
          [
            "Nghị định 253/2026/NĐ-CP hướng dẫn Luật Thuế TNCN (Công báo số 402)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNCN: ngưỡng doanh thu không phải nộp thuế",
        "cite": "Luật 109/2025 · Điều 7 khoản 1 (sửa bởi Luật 09/2026/QH16 Điều 1); Nghị định 68/2026/NĐ-CP · Điều 4 khoản 1 (sửa bởi Nghị định 141/2026/NĐ-CP Điều 1 khoản 1)",
        "chk": "goc",
        "tone": "warn",
        "body": "Luật 109 ghi mức 500 triệu đồng. Luật 09/2026/QH16 (thông qua 24/04/2026, các điều 1, 2, 3 hiệu lực từ 01/01/2026) đổi: cá nhân cư trú kinh doanh có doanh thu năm ‘từ mức quy định của Chính phủ trở xuống’ không phải nộp thuế TNCN. Nghị định 68/2026 đặt mức 500 triệu đồng; Nghị định 141/2026 (29/04/2026, hiệu lực 01/01/2026) đổi cụm ‘500 triệu đồng’ thành ‘01 tỷ đồng’ tại Điều 3, Điều 4 và các điều khác. Ngưỡng hiện hành: doanh thu năm 01 tỷ đồng trở xuống.",
        "quote": "“Sửa đổi cụm từ “500 triệu đồng” thành “01 tỷ đồng” tại Điều 3, Điều 4, khoản 1 Điều 8, Điều 9, Điều 10, khoản 3 Điều 11, khoản 1 và khoản 2 Điều 12, khoản 4 Điều 17, khoản 3 Điều 18 Nghị định số 68/2026/NĐ-CP.”",
        "ghi": "Chữ trích ở dòng sau (Nghị định 68) là bản gốc có số 500 triệu đồng; số 01 tỷ đồng lấy từ Nghị định 141 Điều 1 khoản 1. AI ghép hai văn bản bằng cách thay cụm từ theo đúng chỉ dẫn của Nghị định 141.",
        "nguon": [
          [
            "Luật 09/2026/QH16 sửa đổi Luật Thuế TNCN và các luật thuế (Công báo số 286)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-09-2026-qh16-469536.htm"
          ],
          [
            "Nghị định 141/2026/NĐ-CP sửa Nghị định 68/2026 và Nghị định 320/2025 (Công báo số 272)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-141-2026-nd-cp-469455/64634.htm"
          ],
          [
            "Nghị định 68/2026/NĐ-CP về chính sách thuế hộ kinh doanh, cá nhân kinh doanh (Công báo số 152)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-68-2026-nd-cp-469047.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNCN: cá nhân kinh doanh tự khai",
        "cite": "Nghị định 68/2026/NĐ-CP · Điều 4 khoản 2, 5; Điều 8 khoản 1, 4 (số ‘500 triệu’ đã đổi thành ‘01 tỷ’ theo Nghị định 141)",
        "chk": "goc",
        "body": "Cá nhân kinh doanh trên ngưỡng nộp thuế theo Điều 7 Luật. Doanh thu năm đến 03 tỷ đồng: nộp theo thuế suất nhân doanh thu tính thuế (có thể chọn tính theo thu nhập tính thuế); trên 03 tỷ đồng: bắt buộc tính theo thu nhập tính thuế nhân thuế suất. Từ ngưỡng trở xuống: thông báo doanh thu thực tế với cơ quan thuế chậm nhất ngày 31/01 năm sau; phát sinh vượt ngưỡng: khai thuế từ quý phát sinh. Khai bằng phương thức điện tử. Doanh thu tính cả phần đã bị tổ chức khấu trừ, khai thay.",
        "quote": "“Trường hợp hộ kinh doanh, cá nhân kinh doanh tự xác định có mức doanh thu năm từ hoạt động sản xuất, kinh doanh hàng hóa, dịch vụ từ 500 triệu đồng trở xuống thì hộ kinh doanh, cá nhân kinh doanh thông báo doanh thu thực tế phát sinh trong năm với cơ quan thuế chậm nhất là ngày 31 tháng 01 của năm dương lịch tiếp theo.”",
        "ghi": "Chữ trích là bản gốc Nghị định 68 (500 triệu đồng); Nghị định 141 Điều 1 khoản 1 đã đổi thành 01 tỷ đồng.",
        "nguon": [
          [
            "Nghị định 68/2026/NĐ-CP về chính sách thuế hộ kinh doanh, cá nhân kinh doanh (Công báo số 152)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-68-2026-nd-cp-469047.htm"
          ],
          [
            "Nghị định 141/2026/NĐ-CP sửa Nghị định 68/2026 và Nghị định 320/2025 (Công báo số 272)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-141-2026-nd-cp-469455/64634.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNCN: giảm thuế 2026 và 2027",
        "cite": "Nghị định 398/2026/NĐ-CP · Điều 2 khoản 1, 2, 4 điểm b, c; Điều 4 (hiệu lực 29/10/2026, áp dụng kỳ tính thuế 2026 và 2027)",
        "chk": "goc",
        "tone": "warn",
        "body": "Giảm 30% số thuế TNCN phải nộp của kỳ tính thuế 2026 và 2027 đối với thu nhập từ kinh doanh của cá nhân cư trú có doanh thu năm không quá 10 tỷ đồng, không phân biệt phương pháp tính thuế. Tổ chức, cá nhân khấu trừ, khai thay, nộp thay cho cá nhân kinh doanh, căn cứ doanh thu không quá 10 tỷ đồng thuộc phạm vi khấu trừ, giảm 30% số thuế phải khấu trừ, kê khai theo Mẫu số 02 nộp cùng tờ khai thuế TNCN của mình. Cả năm vượt 10 tỷ đồng thì không được giảm và nộp bổ sung theo Mẫu số 03.",
        "quote": "“b) Tổ chức, cá nhân thực hiện khấu trừ, khai thay, nộp thay thuế thu nhập cá nhân cho cá nhân kinh doanh, căn cứ doanh thu nếu không quá 10 tỷ đồng thuộc phạm vi khấu trừ, khai thay, nộp thay và quy định tại Điều này, tổ chức, cá nhân thực hiện giảm 30% số thuế thu nhập cá nhân phải khấu trừ, khai thay, nộp thay theo tháng, quý hoặc theo lần phát sinh, kê khai theo Mẫu số 02 tại Phụ lục kèm theo Nghị định này”",
        "ghi": "Bản Công báo số 576 (11/11/2026) có lớp chữ nên trích máy kiểm được; AI cũng xem ảnh trang 2 (đọc từ ảnh quét) và thấy khớp. Văn bản không nói bên khấu trừ biết doanh thu cả năm của cá nhân bằng cách nào; AI chưa tìm hướng dẫn. Cùng nghị định giảm 30% thuế TNDN cho doanh nghiệp doanh thu không quá 10 tỷ đồng (Điều 3).",
        "nguon": [
          [
            "Nghị định 398/2026/NĐ-CP giảm thuế TNCN, TNDN theo Nghị quyết 43/2026/QH16 (Công báo số 576)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-398-2026-nd-cp-470896.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNCN: cá nhân không cư trú",
        "cite": "Luật Thuế TNCN · Điều 20 khoản 3; Điều 21; Nghị định 253/2026/NĐ-CP · Điều 67 khoản 1",
        "chk": "goc",
        "body": "Cá nhân không cư trú nhận tiền công do làm việc tại Việt Nam: thuế 20% trên tổng số tiền nhận, không phân biệt nơi trả. Thu nhập từ kinh doanh: tính theo doanh thu nhân thuế suất, trong đó dịch vụ không bao thầu nguyên vật liệu 5%; sản phẩm, dịch vụ nội dung thông tin số về … quảng cáo 5%; kinh doanh khác 2%. Tổ chức, cá nhân trả thu nhập cho cá nhân không cư trú phải khấu trừ và nộp thuế trước khi chi trả.",
        "quote": "“Thuế thu nhập cá nhân đối với thu nhập từ tiền lương, tiền công của cá nhân không cư trú được xác định bằng tổng số tiền lương, tiền công mà cá nhân không … cư trú nhận được do thực hiện công việc tại Việt Nam nhân (x) với thuế suất 20%, không phân biệt nơi trả thu nhập.”",
        "nguon": [
          [
            "Luật Thuế thu nhập cá nhân 109/2025/QH15 (Công báo số 37)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-109-2025-qh15-468671.htm"
          ],
          [
            "Nghị định 253/2026/NĐ-CP hướng dẫn Luật Thuế TNCN (Công báo số 402)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "layer": "Chứng từ khấu trừ thuế TNCN",
        "cite": "Nghị định 254/2026/NĐ-CP · Điều 4 khoản 2; Điều 23 khoản 1; Điều 24 khoản 3; Điều 29 khoản 3 điểm a (hiệu lực 01/07/2026)",
        "chk": "goc",
        "body": "Khi khấu trừ TNCN phải lập chứng từ khấu trừ thuế điện tử giao cho người bị khấu trừ. Với cá nhân không ký hợp đồng lao động hoặc ký dưới 03 tháng: lập chứng từ cho mỗi lần khấu trừ, hoặc một chứng từ cho nhiều lần trong năm, khi cá nhân yêu cầu. Nội dung gồm tên, địa chỉ, mã số thuế bên trả; thông tin người nhận (mã số thuế hoặc số định danh); khoản thu nhập, thời điểm trả, thu nhập chịu thuế, số thuế đã khấu trừ; ngày lập; chữ ký (chữ ký số nếu là chứng từ điện tử). Gửi cơ quan thuế ngay trong ngày lập.",
        "quote": "“Đối với cá nhân không ký hợp đồng lao động hoặc ký hợp đồng lao động dưới 03 tháng thì tổ chức, cá nhân trả thu nhập lập chứng từ khấu trừ thuế cho mỗi lần khấu trừ thuế hoặc lập một chứng từ khấu trừ cho nhiều lần khấu trừ thuế trong một năm tính thuế khi cá nhân yêu cầu.”",
        "nguon": [
          [
            "Nghị định 254/2026/NĐ-CP về hóa đơn điện tử, chứng từ điện tử (Công báo số 402)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNDN: chi phí được trừ",
        "cite": "Luật Thuế TNDN 67/2025/QH15 (hợp nhất 113/VBHN-VPQH) · Điều 9 khoản 1, 2; Nghị định 320/2025/NĐ-CP (hợp nhất 19/VBHN-BTC) · Điều 9 khoản 1 điểm b, c",
        "chk": "goc",
        "body": "Khoản chi được trừ khi đủ ba điều kiện: chi thực tế phát sinh liên quan đến hoạt động sản xuất, kinh doanh; có đủ hóa đơn, chứng từ theo quy định; có chứng từ thanh toán không dùng tiền mặt đối với mua hàng hóa, dịch vụ và các khoản thanh toán khác từng lần từ 05 triệu đồng trở lên. Mua của một người bán nhiều lần trong cùng ngày, mỗi lần dưới 05 triệu đồng nhưng tổng từ 05 triệu đồng trở lên, cũng phải có chứng từ thanh toán không dùng tiền mặt. Khoản chi không đủ điều kiện thì không được trừ (Luật Điều 9 khoản 2 điểm a).",
        "quote": "“c) Khoản chi có chứng từ thanh toán không dùng tiền mặt đối với trường hợp mua hàng hoá, dịch vụ và các khoản thanh toán khác từng lần có giá trị từ 05 triệu đồng trở lên.”",
        "ghi": "AI thấy dự thảo Nghị định sửa Nghị định 320 (đăng tháng 08/2026, chưa số hiệu) có sửa điều kiện thanh toán không dùng tiền mặt tại khoản 1 Điều 9 (thêm ngoại lệ cho địa bàn khó khăn, dự kiến áp dụng từ kỳ tính thuế 2026). Đó chưa phải văn bản đã ban hành; AI chưa kiểm dự thảo đã được ký hay chưa.",
        "nguon": [
          [
            "Văn bản hợp nhất 113/VBHN-VPQH (Luật Thuế TNDN 67/2025/QH15, Công báo số 303)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-469596.htm"
          ],
          [
            "Văn bản hợp nhất 19/VBHN-BTC (Nghị định 320/2025/NĐ-CP, Công báo số 338)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-19-vbhn-btc-469710/65708.htm"
          ]
        ]
      },
      {
        "layer": "Thuế TNDN: hồ sơ của khoản chi trả cá nhân",
        "cite": "Thông tư 20/2026/TT-BTC · Điều 3 khoản 13 điểm a, c; Điều 10 (hiệu lực 12/03/2026, áp dụng từ kỳ tính thuế 2025); Nghị định 68/2026 · Điều 3 khoản 1",
        "chk": "xn",
        "body": "Mua hàng hóa, dịch vụ của cá nhân, hộ kinh doanh có doanh thu dưới ngưỡng doanh thu chịu thuế GTGT: hồ sơ gồm chứng từ chi trả tiền cho người bán (từ 05 triệu đồng trở lên trong ngày của từng hộ, cá nhân phải thanh toán không dùng tiền mặt) và bảng kê thu mua theo Mẫu số 02/TNDN do người đại diện theo pháp luật hoặc người được ủy quyền ký, chịu trách nhiệm. Mua từng lần từ 05 triệu đồng mà chưa thanh toán thì cần hợp đồng, biên bản bàn giao; khi trả phải có chứng từ không dùng tiền mặt.",
        "xn": "Thông tư 20 nói ‘ngưỡng doanh thu chịu thuế GTGT’ mà không nêu số; con số 01 tỷ đồng là AI nối từ Nghị định 68 Điều 3 khoản 1 (500 triệu đồng) và Nghị định 141 (đổi thành 01 tỷ). AI chưa tìm quy định riêng về hồ sơ khoản thù lao dịch vụ trả cho cá nhân không đăng ký kinh doanh (đã khấu trừ 10%); AI cho rằng cần hợp đồng, nghiệm thu, chứng từ khấu trừ và chứng từ thanh toán nhưng văn bản không nói thẳng.",
        "quote": "“hồ sơ gồm: Chứng từ chi trả tiền cho người bán theo quy định của pháp luật về kế toán, hóa đơn, chứng từ (đối với trường hợp giá trị mua hàng hóa, dịch vụ trong ngày của từng hộ, cá nhân từ 05 triệu đồng trở lên phải thanh toán không dùng tiền mặt); bảng kê thu mua hàng hóa, dịch vụ theo Mẫu số 02/TNDN”",
        "nguon": [
          [
            "Thông tư 20/2026/TT-BTC (Công báo số 179)",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-20-2026-tt-btc-469144.htm"
          ],
          [
            "Nghị định 68/2026/NĐ-CP về chính sách thuế hộ kinh doanh, cá nhân kinh doanh (Công báo số 152)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-68-2026-nd-cp-469047.htm"
          ],
          [
            "Nghị định 141/2026/NĐ-CP sửa Nghị định 68/2026 và Nghị định 320/2025 (Công báo số 272)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-141-2026-nd-cp-469455/64634.htm"
          ]
        ]
      },
      {
        "layer": "Hóa đơn khi mua dịch vụ từ cá nhân kinh doanh",
        "cite": "Nghị định 254/2026/NĐ-CP · Điều 4 khoản 1, Điều 7 khoản 1; Nghị định 68/2026 · Điều 8 khoản 5 (thay bởi Nghị định 141 Điều 1 khoản 2)",
        "chk": "goc",
        "body": "Cá nhân kinh doanh có doanh thu năm trên 01 tỷ đồng phải dùng hóa đơn điện tử có mã của cơ quan thuế hoặc hóa đơn từ máy tính tiền nối dữ liệu; từ 01 tỷ đồng trở xuống chỉ dùng khi đủ điều kiện và đăng ký. Cá nhân kinh doanh bán hàng hóa, dịch vụ thuộc trường hợp bên mua lập bảng kê thu mua theo pháp luật thuế TNDN thì không phải dùng hóa đơn điện tử (trừ khi đã đăng ký dùng). Khi doanh nghiệp xuất hàng dùng để khuyến mại, quảng cáo, hàng mẫu (ví dụ gửi hàng mẫu cho người sáng tạo nội dung) vẫn phải lập hóa đơn.",
        "quote": "“Hộ kinh doanh, cá nhân kinh doanh bán hàng hóa, dịch vụ thuộc trường hợp lập bảng kê thu mua hàng hóa, dịch vụ theo quy định pháp luật về thuế thu nhập doanh nghiệp trừ trường hợp đăng ký sử dụng hóa đơn điện tử.”",
        "nguon": [
          [
            "Nghị định 254/2026/NĐ-CP về hóa đơn điện tử, chứng từ điện tử (Công báo số 402)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ],
          [
            "Nghị định 141/2026/NĐ-CP sửa Nghị định 68/2026 và Nghị định 320/2025 (Công báo số 272)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-141-2026-nd-cp-469455/64634.htm"
          ],
          [
            "Nghị định 68/2026/NĐ-CP về chính sách thuế hộ kinh doanh, cá nhân kinh doanh (Công báo số 152)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-68-2026-nd-cp-469047.htm"
          ]
        ]
      },
      {
        "layer": "Quảng cáo qua người nổi tiếng, KOL",
        "cite": "Luật 75/2025/QH15 (sửa Luật Quảng cáo) · Điều 1 khoản 1 điểm c (Điều 2 khoản 8) và khoản 9 (Điều 15a mới)",
        "chk": "goc",
        "tone": "warn",
        "body": "Người chuyển tải sản phẩm quảng cáo là người trực tiếp quảng cáo, khuyến nghị, xác nhận sản phẩm, hàng hóa, dịch vụ trên mạng (hoặc quảng cáo bằng hình thức mặc, treo, gắn, dán, vẽ…). Người này phải tuân thủ pháp luật bảo vệ người tiêu dùng, thực hiện nghĩa vụ thuế khi có doanh thu từ dịch vụ quảng cáo, chịu trách nhiệm về nội dung quảng cáo. ‘Người có ảnh hưởng’ theo pháp luật bảo vệ quyền lợi người tiêu dùng còn phải xác minh người quảng cáo, kiểm tra tài liệu sản phẩm (chưa dùng hoặc chưa hiểu rõ thì không giới thiệu) và thông báo về việc quảng cáo ngay trước và trong khi quảng cáo.",
        "quote": "“a) Xác minh về độ tin cậy của người quảng cáo; kiểm tra tài liệu liên quan đến sản phẩm, hàng hóa, dịch vụ quảng cáo; trường hợp chưa sử dụng hoặc chưa hiểu rõ về sản phẩm, hàng hóa, dịch vụ thì không được giới thiệu về sản phẩm, hàng hóa, dịch vụ; … b) Thông báo về việc quảng cáo ngay trước và trong khi thực hiện hoạt động quảng cáo.”",
        "ghi": "AI chưa đọc Luật Bảo vệ quyền lợi người tiêu dùng nên chưa biết ai thuộc nhóm ‘người có ảnh hưởng’. AI chỉ đọc nội dung sửa đổi của Luật 75/2025, chưa đọc đầy đủ Luật Quảng cáo 16/2012/QH13.",
        "nguon": [
          [
            "Luật 75/2025/QH15 sửa đổi Luật Quảng cáo (Công báo số 967+968)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-75-2025-qh15-45566.htm"
          ]
        ]
      },
      {
        "layer": "Quảng cáo qua người nổi tiếng, KOL",
        "cite": "Luật 75/2025/QH15 · Điều 1 khoản 3 (Điều 6), khoản 16 (Điều 23 khoản 2 điểm a, đ; khoản 3 điểm a); Điều 2 (Luật Thương mại Điều 4 khoản 2); Điều 3 (hiệu lực 01/01/2026)",
        "chk": "goc",
        "body": "Hợp tác giữa các chủ thể quảng cáo phải thông qua hợp đồng quảng cáo. Quảng cáo trên mạng, kể cả mạng xã hội, phải có dấu hiệu nhận diện rõ ràng để phân biệt với nội dung không phải quảng cáo; người dùng mạng xã hội khi quảng cáo phải có dấu hiệu phân biệt nội dung quảng cáo hoặc được tài trợ. Người chuyển tải sản phẩm quảng cáo trên mạng phải đăng ký thuế, kê khai, nộp thuế đối với doanh thu từ dịch vụ quảng cáo. Quảng cáo thương mại thực hiện theo pháp luật về quảng cáo. Luật có hiệu lực 01/01/2026.",
        "quote": "“đ) Người sử dụng dịch vụ mạng xã hội khi thực hiện quảng cáo phải có dấu hiệu phân biệt nội dung quảng cáo hoặc được tài trợ với nội dung khác do mình cung cấp.”",
        "nguon": [
          [
            "Luật 75/2025/QH15 sửa đổi Luật Quảng cáo (Công báo số 967+968)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-75-2025-qh15-45566.htm"
          ]
        ]
      }
    ],
    "ct": [
      {
        "id": "phan-loai-nguoi-nhan",
        "text": "Trước khi trả tiền, lập hồ sơ phân loại từng người nhận: cư trú hay không cư trú; đã đăng ký kinh doanh và đăng ký thuế cho hoạt động kinh doanh hay chưa (bản sao giấy đăng ký kinh doanh hoặc thông báo mã số thuế kinh doanh); có ký hợp đồng lao động hay không và thời hạn bao lâu; giấy tờ định danh, mã số thuế cá nhân. Phân loại quyết định có khấu trừ 10% hay để cá nhân tự khai.",
        "cite": "Nghị định 253/2026 · Điều 7, Điều 8 khoản 2 điểm c, Điều 50 khoản 2, Điều 67 khoản 4"
      },
      {
        "id": "hop-dong-dich-vu-van-ban",
        "text": "Ký hợp đồng dịch vụ bằng văn bản trước khi làm việc: nêu công việc và kết quả bàn giao, thời hạn, địa điểm, thù lao và thời điểm trả, thù lao đã gồm hay chưa gồm thuế, quyền giảm tiền hoặc chấm dứt khi không đạt, giữ bí mật. Tránh điều khoản chấm công, giờ làm cố định, lương cố định hằng tháng, giám sát hằng ngày như với nhân viên.",
        "cite": "Bộ luật Dân sự Điều 513 đến 520; Bộ luật Lao động Điều 13 khoản 1"
      },
      {
        "id": "nghiem-thu-ban-giao",
        "text": "Lưu biên bản nghiệm thu hoặc bàn giao từng đợt kèm bằng chứng sản phẩm (đường dẫn bài đăng, ảnh chụp, video). Mua dịch vụ từng lần từ 05 triệu đồng mà chưa thanh toán đến lúc ghi nhận chi phí thì cần hợp đồng và biên bản bàn giao; khi trả phải có chứng từ thanh toán không dùng tiền mặt.",
        "cite": "Thông tư 20/2026/TT-BTC · Điều 3 khoản 13 điểm c"
      },
      {
        "id": "thanh-toan-khong-tien-mat",
        "text": "Trả qua ngân hàng (không tiền mặt) cho mọi lần từ 05 triệu đồng trở lên; cộng dồn các lần dưới 05 triệu đồng trong cùng một ngày cho cùng một người nhận; giữ sao kê hoặc ủy nhiệm chi làm chứng từ thanh toán.",
        "cite": "Nghị định 320/2025 (hợp nhất 19/VBHN-BTC) · Điều 9 khoản 1 điểm c, c1"
      },
      {
        "id": "khau-tru-10-phan-tram",
        "text": "Cá nhân cư trú không ký hợp đồng hoặc ký hợp đồng lao động dưới 03 tháng (điều khoản viết “không ký hợp đồng”; AI hiểu là không có hợp đồng lao động, như Điều 24 khoản 3 Nghị định 254; cần xác nhận với người ký hợp đồng dịch vụ), thù lao từ 05 triệu đồng mỗi lần: khấu trừ 10% trước khi trả, nộp vào ngân sách. Dưới 05 triệu đồng: chỉ khấu trừ khi cá nhân yêu cầu. Cá nhân có bản cam kết thu nhập chưa đến mức nộp thuế thì lưu bản cam kết (theo mẫu hướng dẫn quản lý thuế), tạm chưa khấu trừ, cuối năm lập danh sách nộp cơ quan thuế.",
        "cite": "Nghị định 253/2026 · Điều 50 khoản 2"
      },
      {
        "id": "chung-tu-khau-tru",
        "text": "Lập chứng từ khấu trừ thuế TNCN điện tử đủ nội dung (bên trả, người nhận, khoản thu nhập, thời điểm trả, thu nhập chịu thuế, số thuế đã khấu trừ, ngày lập, chữ ký số), giao cho người bị khấu trừ và gửi cơ quan thuế trong ngày lập. Với cá nhân không ký hợp đồng lao động (hoặc dưới 03 tháng): lập chứng từ cho mỗi lần khấu trừ; chỉ khi cá nhân yêu cầu mới lập một chứng từ cho nhiều lần khấu trừ trong năm.",
        "cite": "Nghị định 254/2026 · Điều 23 khoản 1, Điều 24 khoản 3, Điều 29 khoản 3"
      },
      {
        "id": "to-khai-thue-khau-tru",
        "text": "Kê khai số thuế đã khấu trừ vào tờ khai của bên trả thu nhập theo danh mục mẫu tại Phụ lục I Thông tư 89/2026/TT-BTC: mẫu 05/KK-TNCN dành cho tổ chức trả thu nhập từ tiền lương, tiền công; môi giới, đại lý bán đúng giá dùng mẫu 01/XSBHDCMG-CNKD; tổ chức khai thay cho cá nhân hợp tác kinh doanh dùng mẫu 01/TCKT. AI đọc từ ảnh quét Phụ lục I, chưa đọc thân Thông tư; việc mẫu 05/KK-TNCN áp dụng cho khoản thù lao là AI suy ra từ tên mẫu.",
        "cite": "Thông tư 89/2026/TT-BTC · Phụ lục I, mục 7 (đọc từ ảnh quét)"
      },
      {
        "id": "ca-nhan-kinh-doanh-tu-khai",
        "text": "Với cá nhân đã đăng ký kinh doanh: xác định khoản chi có thuộc bốn trường hợp phải khấu trừ (nền tảng thương mại điện tử có đặt hàng và thanh toán; hợp tác kinh doanh với tổ chức; đại lý bán đúng giá bảo hiểm, xổ số, đa cấp; môi giới ký hợp đồng với tổ chức) hay không. Nếu không thì không khấu trừ, cá nhân tự khai và nộp thuế; lưu hồ sơ xác định này.",
        "cite": "Nghị định 253/2026 · Điều 67 khoản 4 điểm a, khoản 5"
      },
      {
        "id": "hoa-don-bang-ke-thu-mua",
        "text": "Mua dịch vụ của cá nhân kinh doanh có doanh thu năm trên 01 tỷ đồng: yêu cầu hóa đơn điện tử. Cá nhân dưới ngưỡng, không có hóa đơn: lập bảng kê thu mua Mẫu số 02/TNDN (người đại diện theo pháp luật hoặc người được ủy quyền ký), lập theo thứ tự thời gian mua, tổng hợp hằng tháng, kèm chứng từ chi trả.",
        "cite": "Nghị định 68/2026 · Điều 8 khoản 5 (thay bởi Nghị định 141); Thông tư 20/2026 · Điều 3 khoản 13 điểm a và Mẫu số 02/TNDN"
      },
      {
        "id": "giam-30-khi-khau-tru",
        "text": "Nếu có khấu trừ cho cá nhân kinh doanh thuộc phạm vi khấu trừ và doanh thu không quá 10 tỷ đồng: giảm 30% số thuế phải khấu trừ, kê khai theo Mẫu số 02 (Phụ lục Nghị định 398) nộp cùng tờ khai thuế TNCN của bên khấu trừ; theo dõi nếu cả năm vượt 10 tỷ đồng để điều chỉnh theo Mẫu số 03.",
        "cite": "Nghị định 398/2026 · Điều 2 khoản 4 điểm b, c"
      },
      {
        "id": "hang-mau-va-quang-cao",
        "text": "Gửi hàng mẫu cho người sáng tạo nội dung: lập hóa đơn cho hàng dùng làm hàng mẫu, quảng cáo; ghi rõ trong hợp đồng hàng mẫu là thù lao hay chỉ để dùng thử. Nếu là thù lao thì giá trị hàng được quy đổi theo giá giao dịch thông thường trên thị trường để tính thu nhập chịu thuế. Hợp đồng quảng cáo yêu cầu người đăng gắn dấu hiệu nhận diện quảng cáo hoặc tài trợ, thông báo về việc quảng cáo ngay trước và trong khi thực hiện.",
        "cite": "Nghị định 254/2026 · Điều 4 khoản 1; Nghị định 253/2026 · Điều 17 khoản 2; Luật 75/2025 · Điều 15a, Điều 23"
      }
    ],
    "rr": [
      {
        "id": "hop-dong-bi-coi-la-lao-dong",
        "muc": "cao",
        "rui": "Hợp đồng dịch vụ nhưng thực tế người nhận việc làm theo giờ giấc, bị giám sát và nhận tiền cố định: có thể bị coi là hợp đồng lao động, kéo theo nghĩa vụ giao kết hợp đồng bằng văn bản và bảo hiểm xã hội.",
        "phat": "Nghị định 283/2026 (hiệu lực 10/09/2026, thay Nghị định 12/2022), Điều 15 khoản 1: giao kết hợp đồng lao động không bằng văn bản với người làm việc từ đủ 01 tháng trở lên: cá nhân phạt 2–5 triệu đồng (1–10 người), 5–10 triệu (11–50), 10–15 triệu (51–100), 15–20 triệu (101–300), 20–25 triệu (từ 301 người); tổ chức gấp 02 lần (Điều 7), tức 4–10 triệu đồng với 1–10 người (AI nhân đôi). Buộc giao kết văn bản. Điều 44: không đăng ký (hoặc đăng ký thiếu) người phải tham gia bảo hiểm xã hội sau 60 ngày, dưới 10 người: 6–12 triệu đồng (mức cá nhân), tổ chức gấp đôi; trốn đóng: 18–20% số tiền trốn, tối đa 75 triệu đồng (AI chưa chắc trần này có nhân đôi cho tổ chức theo Điều 7), truy nộp thêm 0,03%/ngày. Thời hiệu 01 năm.",
        "cite": "Bộ luật Lao động Điều 13; Nghị định 283/2026 · Điều 3 khoản 4, Điều 7 khoản 1, Điều 15 khoản 1, Điều 44",
        "chk": "xn",
        "xn": "Một hợp đồng dịch vụ cụ thể có bị coi là hợp đồng lao động hay không do cơ quan có thẩm quyền xác định theo thực tế; AI chưa tìm án lệ. Mức phạt tổ chức là AI nhân đôi theo Điều 7 khoản 1 (AI đã đối chiếu danh sách ngoại lệ ở khoản này, không thấy Điều 15 và Điều 44).",
        "nguon": [
          [
            "Nghị định 283/2026/NĐ-CP xử phạt vi phạm hành chính lao động, bảo hiểm xã hội (Công báo số 448)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ],
          [
            "Bộ luật Lao động, văn bản hợp nhất 18/VBHN-VPQH (Công báo)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ]
        ]
      },
      {
        "id": "khong-khau-tru-hoac-khau-tru-sai",
        "muc": "cao",
        "rui": "Trả thù lao cho cá nhân không ký hợp đồng (AI hiểu là không có hợp đồng lao động) mà không khấu trừ 10% (từ 05 triệu đồng mỗi lần), khấu trừ thiếu, nộp chậm hoặc không lập chứng từ.",
        "phat": "Luật Quản lý thuế (hợp nhất 162/2026) Điều 12 khoản 3: bên thuộc diện khấu trừ phải khấu trừ, khai và nộp số thuế đã khấu trừ. Nghị định 125/2020 (hợp nhất 27/2026, còn hiệu lực theo Nghị định 252/2026 Điều 74 khoản 4): bên khai, nộp thuế thay bị xử phạt như người nộp thuế (Điều 3). Khai sai dẫn đến thiếu thuế: phạt 20% số thuế thiếu (Điều 16). Nộp hồ sơ khai quá hạn 01–30 ngày: 2–5 triệu đồng (mức tổ chức, Điều 13 khoản 2, Điều 7 khoản 4). Trốn thuế: phạt 1 đến 3 lần số thuế trốn (Điều 7 khoản 1, Điều 17). Thời hiệu 02 năm với vi phạm thủ tục, 05 năm với khai sai và trốn thuế (Điều 8).",
        "cite": "Luật Quản lý thuế Điều 12 khoản 3; Nghị định 125/2020 (VBHN 27/2026) · Điều 3, 7, 8, 13, 16, 17",
        "chk": "xn",
        "xn": "Nghị định 125 không có điều riêng cho hành vi ‘không khấu trừ’; AI nối Điều 3 khoản 1 điểm a Nghị định 125 với Luật Quản lý thuế Điều 12 khoản 3 (bên khấu trừ phải khấu trừ, khai và nộp). Điều 14 Nghị định 68 chỉ điều chỉnh bên khai thay, khấu trừ thu nhập kinh doanh nên không áp trực tiếp cho thù lao tiền công. AI chưa đọc hết Điều 10 đến 19 để biết khung nào áp dụng cho từng tình huống, chưa đọc quy định tiền chậm nộp, và chưa kiểm có nghị định xử phạt mới thay Nghị định 125 sau ngày 27/08/2026.",
        "nguon": [
          [
            "Văn bản hợp nhất 162/2026/VBHN-LQ-VPQH (Luật Quản lý thuế 108/2025/QH15, Công báo 541-VBHN)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-162-2026-vbhn-lq-vpqh-470659/69080.htm"
          ],
          [
            "Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (Nghị định 125/2020/NĐ-CP) trên Cổng Chính phủ",
            "https://vanban.chinhphu.vn/?docid=219310&pageid=27160"
          ],
          [
            "Nghị định 252/2026/NĐ-CP hướng dẫn Luật Quản lý thuế (Công báo số 401)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-252-2026-nd-cp-469958.htm"
          ],
          [
            "Nghị định 68/2026/NĐ-CP về chính sách thuế hộ kinh doanh, cá nhân kinh doanh (Công báo số 152)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-68-2026-nd-cp-469047.htm"
          ]
        ]
      },
      {
        "id": "chi-phi-khong-duoc-tru",
        "muc": "vua",
        "rui": "Chi cho người sáng tạo nội dung, cộng tác viên bằng tiền mặt từ 05 triệu đồng mỗi lần, hoặc thiếu hợp đồng, nghiệm thu, chứng từ: khoản chi bị loại khi tính thuế TNDN.",
        "phat": "Khoản chi không đáp ứng đủ điều kiện (hóa đơn, chứng từ, thanh toán không dùng tiền mặt từ 05 triệu đồng) không được trừ (Luật Thuế TNDN Điều 9 khoản 2 điểm a): thuế TNDN phải nộp tăng, bị truy thu kèm tiền chậm nộp. Nếu khai sai dẫn đến thiếu thuế: phạt 20% số thuế thiếu (Nghị định 125 Điều 16 khoản 1). Mua dịch vụ từ 05 triệu đồng chưa trả lúc ghi nhận chi phí, sau đó trả bằng tiền mặt: phải kê khai điều chỉnh giảm chi phí (Nghị định 320 Điều 9 khoản 1 điểm c3).",
        "cite": "Luật Thuế TNDN Điều 9 khoản 2; Nghị định 320/2025 · Điều 9 khoản 1 điểm c3; Nghị định 125/2020 (VBHN 27/2026) · Điều 16",
        "chk": "xn",
        "xn": "Luật ghi khoản chi không đủ điều kiện thì không được trừ; việc phạt 20% là AI nối với Nghị định 125 Điều 16 khoản 1 điểm a (khai sai căn cứ tính thuế dẫn đến thiếu thuế). AI chưa kiểm khung phạt cụ thể cho từng tình huống và chưa đọc quy định tiền chậm nộp.",
        "nguon": [
          [
            "Văn bản hợp nhất 113/VBHN-VPQH (Luật Thuế TNDN 67/2025/QH15, Công báo số 303)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-469596.htm"
          ],
          [
            "Văn bản hợp nhất 19/VBHN-BTC (Nghị định 320/2025/NĐ-CP, Công báo số 338)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-19-vbhn-btc-469710/65708.htm"
          ],
          [
            "Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (Nghị định 125/2020/NĐ-CP) trên Cổng Chính phủ",
            "https://vanban.chinhphu.vn/?docid=219310&pageid=27160"
          ]
        ]
      },
      {
        "id": "quang-cao-qua-kol",
        "muc": "vua",
        "rui": "Người đăng quảng cáo không có dấu hiệu nhận diện quảng cáo, nội dung không trung thực, chưa kiểm tài liệu sản phẩm, hoặc không đăng ký thuế với doanh thu quảng cáo.",
        "phat": "Luật Quảng cáo (sửa bởi Luật 75/2025) Điều 11: vi phạm thì tùy tính chất, mức độ bị xử lý kỷ luật, xử phạt vi phạm hành chính hoặc truy cứu trách nhiệm hình sự; gây thiệt hại thì phải bồi thường. AI chưa đọc nghị định xử phạt vi phạm hành chính trong lĩnh vực quảng cáo hiện hành, nên không nêu số tiền phạt.",
        "cite": "Luật 75/2025 · Điều 1 khoản 6 (Điều 11), khoản 9 (Điều 15a), khoản 12 (Điều 19)",
        "chk": "xn",
        "xn": "AI chưa đọc nghị định xử phạt vi phạm hành chính lĩnh vực quảng cáo, chưa đọc Luật Bảo vệ quyền lợi người tiêu dùng (định nghĩa ‘người có ảnh hưởng’). Doanh nghiệp thuê người đăng có thuộc nhóm ‘người quảng cáo’ chịu trách nhiệm đến đâu cho nội dung do người đó đăng là điều AI chưa đọc thấy điều luật nói thẳng.",
        "nguon": [
          [
            "Luật 75/2025/QH15 sửa đổi Luật Quảng cáo (Công báo số 967+968)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-75-2025-qh15-45566.htm"
          ]
        ]
      },
      {
        "id": "hang-mau-khong-lap-hoa-don",
        "muc": "vua",
        "rui": "Gửi hàng mẫu, hàng khuyến mại cho người sáng tạo nội dung nhưng không lập hóa đơn.",
        "phat": "Nghị định 125/2020 (hợp nhất 27/2026) Điều 24 khoản 3: không lập hóa đơn đối với hàng dùng để khuyến mại, quảng cáo, hàng mẫu: cảnh cáo (01 số hóa đơn); 1–2 triệu đồng (từ 02 đến dưới 10 số); 2–10 triệu (từ 10 đến dưới 50 số); 10–30 triệu (từ 50 đến dưới 100 số); 30–50 triệu (từ 100 số trở lên). Buộc lập hóa đơn. Mức phạt ở Chương III (hóa đơn) là mức đối với tổ chức (Điều 7 khoản 4). Thời hiệu hóa đơn 02 năm (Điều 8 khoản 1).",
        "cite": "Nghị định 125/2020 (VBHN 27/2026) · Điều 7 khoản 4, Điều 8 khoản 1, Điều 24 khoản 3; Nghị định 254/2026 · Điều 4 khoản 1",
        "chk": "goc",
        "nguon": [
          [
            "Văn bản hợp nhất 27/2026/VBHN-NĐ-BTC (Nghị định 125/2020/NĐ-CP) trên Cổng Chính phủ",
            "https://vanban.chinhphu.vn/?docid=219310&pageid=27160"
          ],
          [
            "Nghị định 254/2026/NĐ-CP về hóa đơn điện tử, chứng từ điện tử (Công báo số 402)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ]
        ]
      },
      {
        "id": "phan-loai-sai-nguoi-nhan",
        "muc": "vua",
        "rui": "Phân loại sai người nhận: coi cá nhân kinh doanh là người nhận thù lao (khấu trừ nhầm) hoặc coi thù lao là thu nhập kinh doanh (bỏ sót khấu trừ).",
        "phat": "AI chưa đọc điều khoản nào quy riêng mức phạt cho việc phân loại sai. Hệ quả theo quy định: nếu bên trả không khấu trừ khoản thuộc diện phải khấu trừ, cá nhân vẫn phải tự kê khai, nộp (Nghị định 253 Điều 67 khoản 5) nhưng bên trả có thể bị xử lý như dòng về khấu trừ sai; cá nhân bị khấu trừ nhiều hơn số phải nộp được hoàn thuế (Nghị định 253 Điều 68 khoản 2).",
        "cite": "Nghị định 253/2026 · Điều 67 khoản 4, 5; Điều 68 khoản 2",
        "chk": "xn",
        "xn": "AI chưa tìm điều luật nói thẳng về khấu trừ nhầm hay phân loại sai; câu ‘bên trả có thể bị xử lý’ là suy ra từ dòng khấu trừ sai ở trên.",
        "nguon": [
          [
            "Nghị định 253/2026/NĐ-CP hướng dẫn Luật Thuế TNCN (Công báo số 402)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      }
    ],
    "ls": [
      {
        "ngay": "01/01/2017",
        "vb": "Bộ luật Dân sự 91/2015/QH13",
        "noi": "Có hiệu lực, thay Bộ luật Dân sự 2005. Hợp đồng dịch vụ quy định tại Điều 513 đến 521. AI không thấy văn bản sửa đổi được liệt kê trên trang Công báo của Bộ luật.",
        "chk": "goc",
        "nguon": [
          [
            "Bộ luật Dân sự 91/2015/QH13 (Công báo)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-91-2015-qh13-18397.htm"
          ]
        ]
      },
      {
        "ngay": "01/01/2021",
        "vb": "Bộ luật Lao động 45/2019/QH14",
        "noi": "Có hiệu lực: Điều 13 coi thỏa thuận mang tên khác nhưng có trả công, tiền lương, quản lý, điều hành, giám sát là hợp đồng lao động; Điều 14 đòi hợp đồng bằng văn bản. Bản hợp nhất 18/VBHN-VPQH (2026) gộp Luật 71/2025, 113/2025, 124/2025.",
        "chk": "goc",
        "nguon": [
          [
            "Bộ luật Lao động, văn bản hợp nhất 18/VBHN-VPQH (Công báo)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-18-vbhn-vpqh-468971.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2025",
        "vb": "Luật Bảo hiểm xã hội 41/2024/QH15",
        "noi": "Có hiệu lực: Điều 2 khoản 1 điểm a áp dụng bảo hiểm xã hội bắt buộc cho người làm việc theo hợp đồng lao động từ đủ 01 tháng, kể cả khi thỏa thuận bằng tên gọi khác nhưng có trả công, tiền lương, quản lý, điều hành, giám sát.",
        "chk": "goc",
        "nguon": [
          [
            "Luật Bảo hiểm xã hội 41/2024/QH15 (Công báo)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-41-2024-qh15-42576.htm"
          ]
        ]
      },
      {
        "ngay": "01/10/2025",
        "vb": "Luật Thuế TNDN 67/2025/QH15",
        "noi": "Có hiệu lực, áp dụng từ kỳ tính thuế TNDN năm 2025. Điều 9 khoản 1 điểm c đòi chứng từ thanh toán không dùng tiền mặt. Bản hợp nhất 113/VBHN-VPQH (20/05/2026) gộp sáu luật sửa đổi.",
        "chk": "goc",
        "nguon": [
          [
            "Văn bản hợp nhất 113/VBHN-VPQH (Luật Thuế TNDN 67/2025/QH15, Công báo số 303)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-113-vbhn-vpqh-469596.htm"
          ]
        ]
      },
      {
        "ngay": "15/12/2025",
        "vb": "Nghị định 320/2025/NĐ-CP",
        "noi": "Hướng dẫn Luật Thuế TNDN: hiệu lực từ ngày ký, áp dụng từ kỳ tính thuế 2025; điều kiện chứng từ thanh toán không dùng tiền mặt (Điều 9 khoản 1 điểm c) áp dụng từ ngày nghị định có hiệu lực. Bản hợp nhất 19/VBHN-BTC (04/06/2026) gộp Nghị định 141/2026 và Quyết định đính chính 517/QĐ-BTC.",
        "chk": "goc",
        "nguon": [
          [
            "Văn bản hợp nhất 19/VBHN-BTC (Nghị định 320/2025/NĐ-CP, Công báo số 338)",
            "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-19-vbhn-btc-469710/65708.htm"
          ]
        ]
      },
      {
        "ngay": "01/01/2026",
        "vb": "Luật 75/2025/QH15 (sửa Luật Quảng cáo)",
        "noi": "Có hiệu lực: người chuyển tải sản phẩm quảng cáo và người có ảnh hưởng có quyền, nghĩa vụ mới (Điều 15a); quảng cáo thương mại chuyển sang pháp luật về quảng cáo (sửa Luật Thương mại Điều 4 khoản 2).",
        "chk": "goc",
        "nguon": [
          [
            "Luật 75/2025/QH15 sửa đổi Luật Quảng cáo (Công báo số 967+968)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-75-2025-qh15-45566.htm"
          ]
        ]
      },
      {
        "ngay": "05/03/2026",
        "vb": "Nghị định 68/2026/NĐ-CP",
        "noi": "Chính sách thuế và quản lý thuế với hộ kinh doanh, cá nhân kinh doanh: hiệu lực từ ngày ký; ngưỡng không phải nộp thuế ban đầu 500 triệu đồng (sau nâng lên 01 tỷ đồng); hộ, cá nhân từng nộp thuế khoán chuyển sang kê khai từ 01/01/2026.",
        "chk": "goc",
        "nguon": [
          [
            "Nghị định 68/2026/NĐ-CP về chính sách thuế hộ kinh doanh, cá nhân kinh doanh (Công báo số 152)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-68-2026-nd-cp-469047.htm"
          ]
        ]
      },
      {
        "ngay": "12/03/2026",
        "vb": "Thông tư 20/2026/TT-BTC",
        "noi": "Hướng dẫn hồ sơ khoản chi TNDN (Điều 3 khoản 13: mua hàng hóa, dịch vụ của cá nhân, hộ kinh doanh dưới ngưỡng GTGT cần chứng từ chi trả và bảng kê Mẫu 02/TNDN); hiệu lực 12/03/2026, áp dụng từ kỳ tính thuế 2025.",
        "chk": "goc",
        "nguon": [
          [
            "Thông tư 20/2026/TT-BTC (Công báo số 179)",
            "https://congbao.chinhphu.vn/van-ban/thong-tu-so-20-2026-tt-btc-469144.htm"
          ]
        ]
      },
      {
        "ngay": "24/04/2026",
        "vb": "Luật 09/2026/QH16",
        "noi": "Quốc hội thông qua: sửa Điều 7 khoản 1 Luật Thuế TNCN, doanh thu năm không phải nộp thuế theo mức Chính phủ quy định. Các điều 1, 2, 3 hiệu lực từ 01/01/2026.",
        "chk": "goc",
        "nguon": [
          [
            "Luật 09/2026/QH16 sửa đổi Luật Thuế TNCN và các luật thuế (Công báo số 286)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-09-2026-qh16-469536.htm"
          ]
        ]
      },
      {
        "ngay": "29/04/2026",
        "vb": "Nghị định 141/2026/NĐ-CP",
        "noi": "Sửa Nghị định 68/2026: đổi ‘500 triệu đồng’ thành ‘01 tỷ đồng’ (ngưỡng thuế, thuế GTGT, hóa đơn điện tử); hiệu lực hồi tố từ 01/01/2026; đã nộp thuế theo mức cũ thì được xử lý số nộp thừa theo Điều 12 Nghị định 68.",
        "chk": "goc",
        "nguon": [
          [
            "Nghị định 141/2026/NĐ-CP sửa Nghị định 68/2026 và Nghị định 320/2025 (Công báo số 272)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-141-2026-nd-cp-469455/64634.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2026",
        "vb": "Luật Thuế TNCN 109/2025/QH15",
        "noi": "Có hiệu lực (kinh doanh và tiền công của cá nhân cư trú áp dụng từ kỳ tính thuế 2026); thay Luật 04/2007/QH12. Thù lao tính vào tiền công; kinh doanh gồm đại lý, môi giới, hợp tác kinh doanh với tổ chức.",
        "chk": "goc",
        "nguon": [
          [
            "Luật Thuế thu nhập cá nhân 109/2025/QH15 (Công báo số 37)",
            "https://congbao.chinhphu.vn/van-ban/luat-so-109-2025-qh15-468671.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2026",
        "vb": "Nghị định 253/2026/NĐ-CP",
        "noi": "Hướng dẫn Luật Thuế TNCN, thay Nghị định 65/2013. Điều 50 khoản 2: khấu trừ 10% khi trả từ 05 triệu đồng mỗi lần cho cá nhân cư trú không ký hợp đồng hoặc ký hợp đồng lao động dưới 03 tháng. Điều 67: thu nhập kinh doanh của cá nhân cư trú không bị khấu trừ, trừ bốn trường hợp.",
        "chk": "goc",
        "nguon": [
          [
            "Nghị định 253/2026/NĐ-CP hướng dẫn Luật Thuế TNCN (Công báo số 402)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm"
          ]
        ]
      },
      {
        "ngay": "01/07/2026",
        "vb": "Nghị định 254/2026/NĐ-CP",
        "noi": "Hóa đơn, chứng từ điện tử: chứng từ khấu trừ TNCN điện tử (Điều 24 khoản 3: với cá nhân không ký hợp đồng lao động hoặc dưới 03 tháng thì lập chứng từ cho mỗi lần khấu trừ, hoặc một chứng từ cho nhiều lần trong năm khi cá nhân yêu cầu); thay Nghị định 123/2020 và Nghị định 70/2025.",
        "chk": "goc",
        "nguon": [
          [
            "Nghị định 254/2026/NĐ-CP về hóa đơn điện tử, chứng từ điện tử (Công báo số 402)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-254-2026-nd-cp-469957.htm"
          ]
        ]
      },
      {
        "ngay": "10/09/2026",
        "vb": "Nghị định 283/2026/NĐ-CP",
        "noi": "Xử phạt vi phạm hành chính lao động, bảo hiểm xã hội, thay Nghị định 12/2022. Điều 15 khoản 1 phạt giao kết hợp đồng lao động không bằng văn bản; mức phạt tổ chức gấp 02 lần cá nhân (Điều 7).",
        "chk": "goc",
        "nguon": [
          [
            "Nghị định 283/2026/NĐ-CP xử phạt vi phạm hành chính lao động, bảo hiểm xã hội (Công báo số 448)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-283-2026-nd-cp-470103.htm"
          ]
        ]
      },
      {
        "ngay": "29/10/2026",
        "vb": "Nghị định 398/2026/NĐ-CP",
        "noi": "Giảm 30% thuế TNCN của cá nhân kinh doanh và 30% thuế TNDN của doanh nghiệp có doanh thu năm không quá 10 tỷ đồng, kỳ tính thuế 2026 và 2027; bên khấu trừ giảm 30% số thuế khấu trừ, kê Mẫu số 02. Đăng Công báo số 576 (11/11/2026).",
        "chk": "goc",
        "nguon": [
          [
            "Nghị định 398/2026/NĐ-CP giảm thuế TNCN, TNDN theo Nghị quyết 43/2026/QH16 (Công báo số 576)",
            "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-398-2026-nd-cp-470896.htm"
          ]
        ]
      }
    ]
  }
];


// Mỗi thẻ có viec: [{ id, text, note? }].
//  - id: mã ngắn của việc, KHÔNG ĐỔI khi sửa chữ và KHÔNG dùng lại cho việc khác. Người phụ trách, hạn, trạng thái được lưu thật
//    (lib/phapluat/maychu) theo khoá "<id thẻ>/<id việc>" — đổi hoặc dùng lại mã là gán nhầm người và hạn sang việc khác.
//  - note: true = ghi chú, không phải việc phải làm: không gán người, không đưa vào trang Việc cần làm.
//  Thêm việc mới = thêm mã MỚI. Bộ kiểm (npm run kiem-phapluat) báo đỏ khi mã trùng hoặc sai dạng.
export const NEWS = [
  { id: "nd-399-2026", level: "cao", area: "nhansu", loai: "Nghị định", so: "399/2026/NĐ-CP", co: "Chính phủ", ten: "Quy định mức lương tối thiểu đối với người lao động làm việc theo hợp đồng lao động", ban: "02/11/2026", hl: "01/01/2027",
    tomtat: "Lương tối thiểu vùng tăng từ 01/01/2027. Vùng I lên 5.700.000 đồng/tháng, tăng 390.000 đồng so với hiện nay.",
    noibat: [
      "Lương tối thiểu tháng: vùng I 5.700.000, vùng II 5.080.000, vùng III 4.450.000, vùng IV 4.040.000 đồng. Lương tối thiểu giờ: 27.400, 24.400, 21.400, 19.400 đồng. (Điều 3 khoản 1)",
      "Có hiệu lực từ 01/01/2027. Nghị định 293/2025/NĐ-CP hết hiệu lực từ ngày đó. (Điều 5 khoản 1, 2)",
      "Vùng tính theo nơi hoạt động của người sử dụng lao động. Chi nhánh ở địa bàn nào áp mức của địa bàn đó. (Điều 3 khoản 3)",
      "Lương trả theo tuần, ngày, sản phẩm hoặc khoán, khi quy đổi ra tháng hoặc giờ, không được thấp hơn mức tối thiểu. Lương tuần quy đổi tháng bằng lương tuần nhân 52 chia 12. (Điều 4 khoản 3)",
      "Phụ lục (đã đọc phần Hà Nội): vùng I gồm các phường liệt kê và nhiều xã như Thanh Trì, Thường Tín, Phú Xuyên, Thanh Oai, Bình Minh, Xuân Mai; vùng II là các xã, phường Hà Nội còn lại. Các tỉnh khác chia vùng theo từng xã, phường (có nơi vùng I, II, có nơi vùng III, IV)."
    ],
    khac: { intro: "So với Nghị định 293/2025/NĐ-CP đang áp dụng từ 01/01/2026 (đồng/tháng):", cot: ["Vùng", "Hiện nay", "Từ 01/01/2027", "Thay đổi"], bang: [
      ["Vùng I", "5.310.000", "5.700.000", "+390.000 (7,3%)"],
      ["Vùng II", "4.730.000", "5.080.000", "+350.000 (7,4%)"],
      ["Vùng III", "4.140.000", "4.450.000", "+310.000 (7,5%)"],
      ["Vùng IV", "3.700.000", "4.040.000", "+340.000 (9,2%)"]
    ], them: [
      "Điều 3 khoản 3 điểm c nay nêu thêm khu kinh tế đặc biệt, khu thương mại tự do và khu nông nghiệp ứng dụng công nghệ cao. Doanh nghiệp trong các khu này nằm trên nhiều địa bàn có mức khác nhau thì áp mức cao nhất. Bản cũ chỉ nêu khu công nghiệp, khu chế xuất, khu công nghệ cao và khu công nghệ số tập trung."
    ] },
    viec: [
      { id: "tra-vung", text: "Tra Phụ lục (10 trang, danh mục địa bàn theo từng xã, phường) để biết trụ sở, kho, chi nhánh của Cozy thuộc vùng nào. Ví dụ xã Thanh Oai, Hà Nội thuộc vùng I." },
      { id: "ra-bang-luong", text: "Rà bảng lương: ai đang trả bằng hoặc sát mức tối thiểu hiện nay, kể cả lương ngày, lương sản phẩm, lương khoán (quy đổi theo Điều 4)." },
      { id: "ra-hop-dong", text: "Trước 01/01/2027 rà hợp đồng lao động, thỏa ước và quy chế lương. Điều 5 khoản 3 yêu cầu người sử dụng lao động tự rà và điều chỉnh, không cắt các chế độ làm thêm giờ, làm đêm." },
      { id: "xem-khoan-gan-luong", text: "Chị Quỳnh và Dương Hà cùng xem các khoản gắn với lương tối thiểu. AI chưa đọc luật Bảo hiểm xã hội nên chưa nói được có liên quan hay không." }
    ],
    xn: ["AI mới đọc kỹ phần Hà Nội của Phụ lục. Các tỉnh khác cần tra theo địa chỉ cụ thể của từng đơn vị.", "Số liệu hiện nay lấy từ Công báo số 1591+1592 (19/11/2025), trang 44."],
    chuyen: ["Nghị định có hiệu lực từ 01/01/2027. Nghị định 293/2025/NĐ-CP hết hiệu lực kể từ ngày đó, nên mức cũ áp dụng đến hết 31/12/2026 và mức mới từ 01/01/2027. (Điều 5 khoản 1, 2)","Thỏa thuận có lợi hơn cho người lao động trong hợp đồng, thỏa ước vẫn được giữ, trừ khi các bên thỏa thuận khác. Ví dụ: trả cao hơn ít nhất 7% so với mức lương tối thiểu cho công việc đòi hỏi qua đào tạo nghề; cao hơn ít nhất 5% (nặng nhọc, độc hại, nguy hiểm) hoặc 7% (đặc biệt nặng nhọc, độc hại, nguy hiểm) so với công việc tương đương làm trong điều kiện bình thường. (Điều 5 khoản 3)","Địa bàn đổi tên hoặc chia thì tạm áp mức của địa bàn trước khi đổi tên hoặc chia, cho đến khi Chính phủ có quy định mới (Điều 3 khoản 3 điểm d). Địa bàn mới lập từ nhiều địa bàn có mức khác nhau thì áp mức cao nhất (điểm đ)."],
    phat: [{"muc":"cao","rui":"Trả lương thấp hơn mức tối thiểu vùng từ 01/01/2027 (kể cả lương ngày, sản phẩm, khoán khi quy đổi theo Điều 4 khoản 3), hoặc cắt giảm chế độ làm thêm giờ, làm đêm khi điều chỉnh lương (Điều 5 khoản 3).","phat":"Nghị định này không nêu mức xử phạt. Mức phạt vi phạm hành chính về tiền lương nằm ở nghị định xử phạt trong lĩnh vực lao động. AI chưa đọc văn bản đó nên chưa nêu số tiền.","cite":"Nghị định 399/2026/NĐ-CP · Điều 4, Điều 5 khoản 3","chk":"xn"}],
    trich: [{"cite":"Điều 3 khoản 3 điểm a, b (vùng theo nơi hoạt động)","quote":"a) Người sử dụng lao động hoạt động trên địa bàn thuộc vùng nào thì áp dụng mức lương tối thiểu quy định đối với địa bàn đó. b) Người sử dụng lao động có đơn vị, chi nhánh hoạt động trên các địa bàn có mức lương tối thiểu khác nhau thì đơn vị, chi nhánh hoạt động ở địa bàn nào, áp dụng mức lương tối thiểu quy định đối với địa bàn đó."},{"cite":"Điều 4 khoản 3 (quy đổi lương tuần, ngày, sản phẩm, khoán)","quote":"Đối với người lao động áp dụng hình thức trả lương theo tuần hoặc theo ngày hoặc theo sản phẩm hoặc lương khoán thì mức lương của các hình thức trả lương này nếu quy đổi theo tháng hoặc theo giờ không được thấp hơn mức lương tối thiểu tháng hoặc mức lương tối thiểu giờ."},{"cite":"Điều 5 khoản 1, 2 (hiệu lực, hết hiệu lực Nghị định 293/2025)","quote":"Nghị định này có hiệu lực thi hành từ ngày 01 tháng 01 năm 2027. 2. Nghị định số 293/2025/NĐ-CP ngày 10 tháng 11 năm 2025 của Chính phủ quy định mức lương tối thiểu đối với người lao động làm việc theo hợp đồng lao động hết hiệu lực kể từ ngày Nghị định này có hiệu lực thi hành."},{"cite":"Điều 5 khoản 3 (câu đầu: trách nhiệm rà soát)","quote":"Người sử dụng lao động có trách nhiệm tổ chức rà soát lại các thoả thuận trong hợp đồng lao động, thoả ước lao động tập thể và các quy chế, quy định của người sử dụng lao động để điều chỉnh, bổ sung cho phù hợp; không được xoá bỏ hoặc cắt giảm các chế độ tiền lương khi người lao động làm thêm giờ, làm việc vào ban đêm, chế độ bồi dưỡng bằng hiện vật và các chế độ khác theo quy định của pháp luật lao động."},{"cite":"Phụ lục · Thành phố Hà Nội, vùng I (đoạn có các phường nội thành)","quote":"Hoàng Mai, Vĩnh Hưng, Tương Mai, Định Công, Hoàng Liệt, Yên Sở, Thanh Xuân, Khương Đình, Phương Liệt, Cầu Giấy"},{"cite":"Phụ lục · Thành phố Hà Nội, vùng I (đoạn có xã Thanh Oai)","quote":"Chương Dương, Hồng Vân, Phú Xuyên, Thanh Oai, Bình Minh, Tam Hưng"},{"cite":"Phụ lục · Thành phố Hà Nội, vùng II","quote":"Sóc Sơn, Đa Phúc, Nội Bài, Trung Giã, Kim Anh, Ô Diên, Liên Minh. - Vùng II, gồm các xã, phường còn lại."}],
    src: [["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_6-signed.signed.pdf"], ["Phụ lục địa bàn (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/399_2026_nd-cp_02112026_7-signed.pdf"], ["Nghị định 293/2025 (bản cũ)", U.cb("nghi-dinh-so-293-2025-nd-cp-46568")]] },

  { id: "nd-398-2026", level: "cao", area: "thue", loai: "Nghị định", so: "398/2026/NĐ-CP", co: "Chính phủ", ten: "Quy định chi tiết Nghị quyết 43/2026/QH16 về giảm thuế thu nhập cá nhân, thuế thu nhập doanh nghiệp đối với cá nhân và doanh nghiệp", ban: "29/10/2026", hl: "29/10/2026",
    tomtat: "Giảm 30% thuế TNCN của cá nhân kinh doanh và 30% thuế TNDN của doanh nghiệp cho kỳ tính thuế 2026 và 2027, khi doanh thu năm không quá 10 tỷ đồng. Bên khấu trừ thuế TNCN khi trả tiền cho cá nhân kinh doanh cũng phải giảm 30% số thuế khấu trừ, theo điều kiện ở điểm b khoản 4 Điều 2. Với quy mô của Cozy, AI cho rằng phần giảm TNDN không áp dụng, nhưng phần khấu trừ khi trả cho cá nhân kinh doanh cần rà.",
    noibat: [
      "Điều 2: giảm 30% số thuế TNCN phải nộp của kỳ tính thuế 2026 và 2027 đối với thu nhập từ kinh doanh của cá nhân cư trú có doanh thu hằng năm 2026, 2027 không quá 10 tỷ đồng. Gồm cả cá nhân đăng ký thành lập hộ kinh doanh và người được các thành viên hộ gia đình ủy quyền làm đại diện hộ kinh doanh. Tính trên toàn bộ thu nhập từ sản xuất, kinh doanh, không phân biệt phương pháp tính thuế. (khoản 1, 2 Điều 2)",
      "Bên khấu trừ: tổ chức, cá nhân khấu trừ, khai thay, nộp thay thuế TNCN cho cá nhân kinh doanh, căn cứ doanh thu không quá 10 tỷ đồng thuộc phạm vi khấu trừ, khai thay, nộp thay và quy định tại Điều này, thì giảm 30% số thuế TNCN phải khấu trừ, khai thay, nộp thay (theo tháng, quý hoặc từng lần phát sinh), kê khai theo Mẫu số 02 và nộp cùng tờ khai thuế TNCN của bên khấu trừ. AI chưa rõ doanh thu ở đây là doanh thu cả năm của cá nhân hay doanh thu của từng khoản trả. (điểm b khoản 4 Điều 2)",
      "Doanh thu năm xác định theo Điều 4 và Điều 5 Nghị định 68/2026/NĐ-CP (đã được Nghị định 141/2026/NĐ-CP sửa). Cả năm vượt 10 tỷ đồng thì không được giảm, phải nộp bổ sung số thuế đã giảm và khai điều chỉnh theo Mẫu số 03. Số nộp bổ sung không tính tiền chậm nộp đến hạn nộp hồ sơ khai thuế của kỳ phát sinh doanh thu lũy kế trên 10 tỷ đồng. (khoản 3, điểm c khoản 4 Điều 2)",
      "Điều 3: doanh nghiệp, hợp tác xã, đơn vị sự nghiệp và tổ chức khác thành lập theo pháp luật Việt Nam có doanh thu hằng năm 2026, 2027 không quá 10 tỷ đồng được giảm 30% số thuế TNDN phải nộp của kỳ tính thuế 2026, 2027, tính trên số thuế sau khi đã trừ ưu đãi thuế. Doanh thu gồm bán hàng, cung cấp dịch vụ (không bao gồm các khoản giảm trừ doanh thu), hoạt động tài chính và thu nhập khác. Nếu có đơn vị phụ thuộc, địa điểm kinh doanh thì cộng cả doanh thu của các đơn vị đó trên báo cáo tài chính tổng hợp. (khoản 1, 2, 3 Điều 3)",
      "Doanh nghiệp thành lập theo Luật Doanh nghiệp, hình thành từ chia, tách sau ngày Nghị quyết 43/2026/QH16 có hiệu lực, mà tổng doanh thu hằng năm 2026, 2027 của các doanh nghiệp sau chia, tách trên 10 tỷ đồng thì không được giảm TNDN. (khoản 1 Điều 3)",
      "Kê khai TNDN: doanh nghiệp dự kiến doanh thu không quá 10 tỷ đồng thì tự xác định số thuế được giảm khi tạm nộp thuế hằng quý. Nếu cả năm doanh thu thực tế vượt 10 tỷ đồng thì kê khai, nộp thuế theo quy định, nộp đủ số thuế thiếu và xử lý tiền chậm nộp theo khoản 3 Điều 24 Nghị định 252/2026/NĐ-CP (khác cách ghi của TNCN). (khoản 4 Điều 3)",
      "Hiệu lực từ 29/10/2026, áp dụng cho kỳ tính thuế năm 2026 và năm 2027. (Điều 4)"
    ],
    khac: { intro: "Đây là văn bản hướng dẫn mới của Nghị quyết 43/2026/QH16 của Quốc hội, chưa có bản cũ để so. AI đã đọc đủ nghị định và phụ lục 3 mẫu biểu, chưa đọc Nghị quyết 43/2026/QH16.", them: [] },
    viec: [
      { id: "xac-nhan-doanh-thu", text: "Chị Quỳnh xác nhận doanh thu năm của Cozy. AI cho rằng vượt 10 tỷ đồng nên không được giảm thuế TNDN theo Điều 3." },
      { id: "ra-khoan-tra-ca-nhan", text: "Rà các khoản Cozy trả cho cá nhân kinh doanh có khấu trừ thuế TNCN (AI đoán ví dụ: cộng tác viên, người làm nội dung, đại lý cá nhân; phạm vi khấu trừ nằm ở Nghị định 68/2026 mà AI chưa đọc). Nếu doanh thu căn cứ để khấu trừ theo điểm b khoản 4 Điều 2 không quá 10 tỷ đồng thì giảm 30% số thuế khấu trừ và kê khai Mẫu số 02 kèm tờ khai thuế TNCN của Cozy." },
      { id: "hoi-cuc-thue-doanh-thu-10-ty", text: "Hỏi Cục Thuế hoặc chờ hướng dẫn của Bộ Tài chính: doanh thu 10 tỷ đồng của cá nhân tính theo cả năm hay theo từng khoản trả, và bên trả tiền xác định bằng cách nào (Điều 5 giao Bộ Tài chính hướng dẫn vướng mắc)." }
    ],
    xn: ["AI chưa đọc Nghị quyết 43/2026/QH16 và Nghị định 68/2026/NĐ-CP (chính sách thuế với hộ kinh doanh, cá nhân kinh doanh).", "AI chưa biết doanh thu năm của Cozy, và Cozy có khoản trả nào cho cá nhân kinh doanh có khấu trừ thuế hay không.", "Cách hiểu Cozy là bên khấu trừ ở điểm b khoản 4 Điều 2 là suy luận của AI, cần người có chuyên môn xác nhận.", "Bản PDF là ảnh quét, AI đọc bằng mắt cả 10 trang (5 trang thân và 5 trang phụ lục)."],
    chuyen: ["Nghị định có hiệu lực từ 29/10/2026 và áp dụng cho kỳ tính thuế năm 2026 và năm 2027. (Điều 4)","Thuế TNDN: doanh nghiệp dự kiến doanh thu không quá 10 tỷ đồng thì tự xác định số thuế được giảm khi tạm nộp thuế hằng quý. Cả năm vượt 10 tỷ đồng thì kê khai, nộp đủ số thuế thiếu và xử lý tiền chậm nộp theo khoản 3 Điều 24 Nghị định 252/2026/NĐ-CP. (khoản 4 Điều 3)","Thuế TNCN của cá nhân kinh doanh: cả năm vượt 10 tỷ đồng thì không được giảm, phải nộp bổ sung số thuế đã giảm và khai điều chỉnh theo Mẫu số 03. Số nộp bổ sung không tính tiền chậm nộp đến hạn nộp hồ sơ khai thuế của kỳ phát sinh doanh thu lũy kế trên 10 tỷ đồng. (khoản 3, điểm c khoản 4 Điều 2)"],
    phat: [{"muc":"vua","rui":"Tự giảm 30% thuế TNDN khi tạm nộp, rồi cả năm doanh thu vượt 10 tỷ đồng.","phat":"Phải kê khai, nộp đủ số thuế thiếu và bị xử lý tiền chậm nộp theo khoản 3 Điều 24 Nghị định 252/2026/NĐ-CP. AI chưa đọc Nghị định 252/2026 nên chưa nêu tỷ lệ tiền chậm nộp và chưa biết có bị xử phạt thêm hay không.","cite":"Nghị định 398/2026/NĐ-CP · khoản 4 Điều 3","chk":"xn"},{"muc":"vua","rui":"Bên khấu trừ giảm 30% thuế TNCN khấu trừ cho cá nhân kinh doanh, nhưng doanh thu của cá nhân đó hóa ra vượt 10 tỷ đồng.","phat":"Nghị định nêu cá nhân phải nộp bổ sung số thuế đã giảm và khai điều chỉnh Mẫu số 03; số nộp bổ sung không tính tiền chậm nộp đến hạn nộp hồ sơ khai thuế của kỳ phát sinh doanh thu lũy kế trên 10 tỷ đồng. AI chưa rõ trách nhiệm của bên khấu trừ nếu giảm sai, vì chưa đọc Nghị định 68/2026/NĐ-CP về khấu trừ.","cite":"Nghị định 398/2026/NĐ-CP · khoản 3 và điểm c khoản 4 Điều 2","chk":"xn"}],
    trichGhi: "Bản PDF là ảnh quét, chưa có lớp chữ để đối chiếu bằng máy nên chưa trích nguyên văn. Các ý ở trên AI đọc bằng mắt từ 10 trang ảnh.",
    src: [["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/398_2026_nd-cp_29102026-signed.signed.pdf"]] },

  { id: "cv-7888", level: "vua", area: "thue", loai: "Công văn", so: "7888/CT-QLNT", co: "Cục Thuế", ten: "Về thuế giá trị gia tăng (trả lời Thuế tỉnh Tuyên Quang)", ban: "21/10/2026", hl: "21/10/2026",
    tomtat: "Cục Thuế chỉ cách xác định hàng hóa có được giảm thuế GTGT theo Nghị định 174/2025 hay không: đối chiếu mã sản phẩm với danh mục loại trừ.",
    noibat: [
      "Người nộp thuế tự đối chiếu hàng hóa, dịch vụ mình bán với các nhóm không được giảm thuế ở khoản 1 Điều 1 và Phụ lục I, II của Nghị định 174/2025/NĐ-CP.",
      "Mã sản phẩm xác định theo Hệ thống ngành sản phẩm Việt Nam, ban hành kèm Quyết định 32/2026/QĐ-TTg ngày 29/06/2026. Phụ lục I của Nghị định 174/2025 lại ghi mã theo Hệ thống ngành sản phẩm Việt Nam ban hành kèm Quyết định 43/2018/QĐ-TTg (ghi chú cuối Phụ lục I). Phụ lục II liệt kê hàng hóa chịu thuế tiêu thụ đặc biệt bằng chữ, không có cột mã; riêng nước giải khát loại trừ theo hàm lượng đường trên 5g/100ml (phần II điểm k, áp dụng năm 2026). AI chưa đối chiếu hai bộ mã với nhau.",
      "Ví dụ trong công văn: mũi khoan xoay cầu có mã 259303 (dụng cụ cầm tay). Mã này không thuộc danh mục loại trừ nên được giảm thuế. Mã do Cục Thống kê xác nhận tại công văn 3043/CTK-CSCL ngày 13/10/2026."
    ],
    khac: { intro: "Công văn không đổi quy định. Đây là câu trả lời cho một doanh nghiệp cụ thể (Công ty TNHH một thành viên Cơ khí Hóa chất 13), cho thấy cách cơ quan thuế lập luận: lấy mã sản phẩm theo Quyết định 32/2026/QĐ-TTg làm căn cứ.", them: [] },
    viec: [
      { id: "lap-bang-ma-sp", text: "Nếu Cozy đang xuất hóa đơn 8% cho một số mặt hàng, lập bảng mã sản phẩm theo Quyết định 32/2026/QĐ-TTg cho từng mặt hàng và đối chiếu Phụ lục I, II của Nghị định 174/2025. Vì hai văn bản dùng hai bộ mã (Quyết định 43/2018 ở Phụ lục I, Quyết định 32/2026 ở công văn), cần kiểm mã trong Phụ lục I có tương ứng mã mới không, hoặc hỏi Cục Thuế. Với nước giải khát, Phụ lục II loại trừ theo hàm lượng đường trên 5g/100ml chứ không theo mã." },
      { id: "nho-han-31-12", text: "Nhớ rằng chính sách giảm thuế chỉ có hiệu lực đến hết 31/12/2026 (Nghị định 174/2025, Điều 2).", note: true }
    ],
    xn: ["Chưa đọc Phụ lục I, II nên chưa nói được mặt hàng nào của Cozy thuộc nhóm loại trừ.", "Chưa biết Cozy đang áp 8% cho những mặt hàng nào."],
    chuyen: ["Công văn trả lời một doanh nghiệp, không phải văn bản quy phạm, nên không có ngày hiệu lực hay quy định chuyển tiếp riêng.","Công văn lấy mã sản phẩm theo Quyết định 32/2026/QĐ-TTg, còn Phụ lục I Nghị định 174/2025 ghi mã theo Quyết định 43/2018/QĐ-TTg (ghi chú cuối Phụ lục I); Phụ lục II liệt kê bằng chữ, không có cột mã. Công văn không nói cách chuyển đổi giữa hai bộ mã.","Chính sách giảm thuế mà công văn dẫn có hiệu lực đến hết 31/12/2026 (Nghị định 174/2025, Điều 2), nên cách đối chiếu này chỉ cần cho hàng bán trong thời gian đó (AI suy ra)."],
    phat: [{"muc":"cao","rui":"Áp thuế suất 8% cho hàng thuộc nhóm không được giảm rồi khai thiếu thuế GTGT đầu ra.","phat":"Phạt 20% số tiền thuế khai thiếu khi khai sai căn cứ tính thuế mà nghiệp vụ đã được phản ánh đầy đủ trên sổ kế toán, hóa đơn, chứng từ hợp pháp; kèm buộc nộp đủ thuế thiếu và tiền chậm nộp. Mức này không nhân đôi cho tổ chức (Điều 5 khoản 5). Thời hiệu khai sai dẫn đến thiếu thuế là 05 năm (Điều 8 khoản 2 điểm b).","cite":"Nghị định 125/2020/NĐ-CP (27/2026/VBHN-NĐ-BTC) · Điều 16 khoản 1 điểm a, khoản 2; Điều 5 khoản 5; Điều 8 khoản 2 điểm b","chk":"xn","xn":"Công văn không nói về mức phạt. AI áp quy định phạt khai sai vào tình huống áp nhầm thuế suất; cần người có chuyên môn xác nhận.","nguon":[["Cổng TTĐT Chính phủ (VBHN 27/2026)","https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/27-vbhn-btc.signed.pdf"]]},{"muc":"vua","rui":"Đã lập hóa đơn sai thuế suất.","phat":"Người bán chọn điều chỉnh hoặc thay thế hóa đơn. Trước đó, nếu người mua là tổ chức kinh tế, tổ chức khác, hộ kinh doanh hoặc cá nhân kinh doanh thì hai bên phải lập văn bản thỏa thuận ghi rõ nội dung sai. Đây là cách xử lý hóa đơn, không phải mức phạt.","cite":"Thông tư 91/2026/TT-BTC · Điều 10 khoản 1 điểm b","chk":"goc"}],
    trich: [{"cite":"Công văn · nguyên tắc người nộp thuế tự đối chiếu","quote":"về nguyên tắc người nộp thuế đối chiếu hàng hóa, dịch vụ mà người nộp thuế sản xuất, kinh doanh với các nhóm hàng hóa, dịch vụ loại trừ không được giảm thuế tại khoản 1 Điều 1 Nghị định số 174/2025/NĐ-CP và Danh mục hàng hóa, dịch vụ không được giảm thuế tại Phụ lục I, II ban hành kèm theo Nghị định số 174/2025/NĐ-CP để thực hiện theo quy định."},{"cite":"Công văn · căn cứ mã sản phẩm","quote":"Căn cứ Quyết định số 32/2026/QĐ-TTg ngày 29/6/2026 của Thủ tướng Chính phủ về việc ban hành Hệ thống ngành sản phẩm Việt Nam."},{"cite":"Công văn · kết luận với mã 259303","quote":"mã sản phẩm 259303 không thuộc danh mục loại trừ này, do đó thuộc đối tượng được giảm thuế giá trị gia tăng."}],
    src: [["Bản gốc (PDF)", "https://gdt.gov.vn/wps/wcm/connect/e907326c-76fd-49ce-905e-918f5d578849/7888.pdf?MOD=AJPERES&CACHEID=ROOTWORKSPACEe907326c-76fd-49ce-905e-918f5d578849"], ["Trang trên gdt.gov.vn", "https://gdt.gov.vn/wps/portal?1dmy&page=Z6_CQKCVKV0009520IMEVDLA60O10&urile=wcm%3apath%3a%2Fgdt%2Bcontent%2Fsa_gdt%2Fsa_vanban%2Fvbhd%2Fvbhd_tct%2F10-2026%2F44f78181-4922-450f-9861-005e66ca6687"]] },

  { id: "nd-424-2026", level: "vua", area: "nhansu", loai: "Nghị định", so: "424/2026/NĐ-CP", co: "Chính phủ", ten: "Quy định mức đóng bảo hiểm xã hội bắt buộc vào Quỹ bảo hiểm tai nạn lao động, bệnh nghề nghiệp", ban: "27/11/2026", hl: "01/02/2027", themTay: "05/12/2026",
    tomtat: "Từ 01/02/2027 đến hết 31/12/2027, đơn vị đóng quỹ tai nạn lao động, bệnh nghề nghiệp 0,3% thay cho mức bình thường 0,5% hiện nay; từ 01/01/2028 đóng 0,5%. Tiền đóng tháng 01/2027 chưa đổi.",
    noibat: [
      "Từ 01/02/2027 đến hết 31/12/2027 đơn vị đóng 0,3% quỹ tiền lương làm căn cứ đóng BHXH vào quỹ tai nạn lao động, bệnh nghề nghiệp; từ 01/01/2028 đóng 0,5%. (Điều 3 khoản 1 điểm a, b)",
      "Áp cho người lao động ở các điểm a, b, c, d, đ, e, i, l khoản 1 và khoản 2 Điều 2 Luật BHXH 41/2024/QH15, trừ người giúp việc gia đình. Với doanh nghiệp, chủ yếu là người làm HĐLĐ không thời hạn hoặc từ đủ 01 tháng (kể cả thỏa thuận tên khác mà có trả công, trả lương và có quản lý, giám sát; kể cả làm không trọn thời gian mà lương tháng bằng hoặc cao hơn mức lương thấp nhất làm căn cứ đóng BHXH), người quản lý có hưởng lương và người nước ngoài thuộc diện BHXH bắt buộc. (Điều 3 khoản 1)",
      "Doanh nghiệp mới thành lập từ hợp tác xã hoặc chuyển đổi từ hộ kinh doanh, có 01 đến 10 người lao động thuộc diện BHXH bắt buộc, đóng 0% trong 12 tháng kể từ tháng thành lập hoặc chuyển đổi, nếu thành lập hoặc chuyển đổi từ 01/02/2027 đến hết 31/12/2030. Từ tháng có trên 10 người thì đóng 0,3% hoặc 0,5% theo thời điểm. Thời gian đóng này vẫn được tính hưởng chế độ. (Điều 3 khoản 1 điểm c, d, đ)",
      "Hiệu lực từ 01/02/2027. Nghị định 58/2020/NĐ-CP và khoản 2 Điều 43 Nghị định 158/2025/NĐ-CP hết hiệu lực từ ngày đó. (Điều 8)"
    ],
    khac: { intro: "So với quy định đang áp dụng đến hết 31/01/2027 (Điều 4 Nghị định 58/2020/NĐ-CP, đã được Nghị định 158/2025/NĐ-CP sửa):", cot: ["Thời gian", "Mức đơn vị đóng"], bang: [
      ["Đến hết 31/01/2027", "0,5% (mức bình thường)"],
      ["01/02/2027 đến 31/12/2027", "0,3%"],
      ["Từ 01/01/2028", "0,5%"]
    ], them: [
      "Hiện nay có mức thấp 0,3% cho doanh nghiệp ngành nghề nguy cơ cao đủ điều kiện và được quyết định, thời hạn 36 tháng (Điều 4, Điều 5, Điều 9 Nghị định 58/2020). Nghị định 424 thay Nghị định 58 và không có thủ tục xin mức thấp (AI hiểu là thủ tục này không còn); quyết định đã có thì dùng đến hết hạn (Điều 7 khoản 2).",
      "Mới: mức 0% trong 12 tháng cho một số doanh nghiệp mới từ hợp tác xã, hộ kinh doanh (Điều 3 khoản 1 điểm c). Điều 4 Nghị định 58/2020 không có mức này."
    ] },
    viec: [
      { id: "kiem-muc-dang-dong", text: "Hỏi người làm lương: Cozy đang đóng quỹ tai nạn lao động mức nào, có quyết định cho đóng 0,3% theo Nghị định 58/2020 còn hạn không, hạn đến tháng nào (Điều 7 khoản 2)." },
      { id: "doi-muc-tu-thang-02-2027", text: "Từ tiền đóng tháng 02/2027, đổi mức quỹ tai nạn lao động trong bảng lương và phần mềm thành 0,3%. Tiền đóng tháng 01/2027 vẫn theo quy định cũ (Điều 3, Điều 8)." },
      { id: "nhac-doi-lai-2028", text: "Ghi lịch đổi lại 0,5% từ tháng 01/2028. Nếu có quyết định cho đóng 0,3% theo Nghị định 58/2020 còn hạn sang 2028 thì giữ 0,3% đến hết hạn (Điều 3 khoản 1 điểm b, Điều 7 khoản 2).", note: true }
    ],
    xn: ["AI chưa biết Cozy đang đóng mức nào và có quyết định 0,3% theo Nghị định 58/2020 còn hạn hay không.", "Mức đang áp dụng lấy theo Điều 4 Nghị định 58/2020 đã được Nghị định 158/2025 sửa; AI chưa kiểm văn bản khác có sửa Điều 5, Điều 9 Nghị định 58/2020.", "Bản gốc Nghị định 424 là ảnh quét, AI đọc bằng mắt cả 5 trang."],
    chuyen: ["Hồ sơ đề nghị mức đóng thấp theo Nghị định 58/2020/NĐ-CP đã được tiếp nhận trước 01/02/2027 mà chưa giải quyết xong thì không xét tiếp; đơn vị đóng theo Điều 3 từ 01/02/2027. (Điều 7 khoản 1)","Đơn vị đã được quyết định đóng 0,3% theo Nghị định 58/2020 trước 01/02/2027 mà còn hạn thì đóng 0,3% đến hết hạn theo quyết định, sau đó đóng theo Điều 3. (Điều 7 khoản 2)","Đóng 03 tháng hoặc 06 tháng một lần mà kỳ đóng có thời gian trước và sau 01/02/2027 thì tính mức theo từng khoảng thời gian, theo Nghị định 58/2020 và Điều 3 Nghị định này. (Điều 7 khoản 3)","Hiệu lực từ 01/02/2027. Nghị định 58/2020/NĐ-CP và khoản 2 Điều 43 Nghị định 158/2025/NĐ-CP hết hiệu lực từ ngày đó. (Điều 8 khoản 1, 2)"],
    phat: [{"muc":"thap","rui":"Đóng sai mức: hạ xuống 0,3% ngay từ tiền đóng tháng 01/2027, hoặc vẫn đóng 0,3% trong năm 2028 khi không có quyết định còn hạn.","phat":"Nghị định không nêu mức phạt. Đóng thiếu có thể bị xử lý như chậm đóng BHXH bắt buộc theo Luật BHXH 2024 (AI suy ra; AI chưa đọc quy định xử phạt cho quỹ này).","cite":"Nghị định 424/2026/NĐ-CP · Điều 3 khoản 1, Điều 7 khoản 2, Điều 8","chk":"xn"}],
    trichGhi: "Bản PDF là ảnh quét, chưa có lớp chữ để đối chiếu bằng máy nên chưa trích nguyên văn. Các ý ở trên AI đọc bằng mắt từ 5 trang ảnh.",
    src: [["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/424_2026_ndcp_27112026-signed.signed.pdf"], ["vanban.chinhphu.vn", U.vb(220428)], ["Nghị định 58/2020 (bản cũ)", U.vb(200108)]] },

  { id: "nq-44-2026", level: "vua", area: "nhansu", loai: "Nghị quyết", so: "44/2026/NQ-CP", co: "Chính phủ", ten: "Về giải pháp tháo gỡ khó khăn trong triển khai hợp đồng lao động điện tử theo quy định tại Nghị định 337/2025/NĐ-CP", ban: "30/10/2026", hl: "30/10/2026",
    tomtat: "Nhà cung cấp phần mềm hợp đồng lao động điện tử chưa kết nối kịp Nền tảng quốc gia vẫn được cung cấp dịch vụ đến hết 31/12/2026, và hợp đồng ký trong thời gian đó có giá trị như hợp đồng giấy. Từ 01/01/2027 phải làm đúng Điều 6 Nghị định 337/2025. Chỉ liên quan Cozy nếu Cozy ký hợp đồng lao động điện tử.",
    noibat: [
      "Nhà cung cấp eContract đã cung cấp dịch vụ giao kết hợp đồng lao động điện tử trước 01/07/2026 nhưng đến 01/07/2026 chưa kết nối xong với Nền tảng hợp đồng lao động điện tử thì được tiếp tục cung cấp dịch vụ đến hết 31/12/2026. (điểm a khoản 1 Điều 1)",
      "Hợp đồng lao động điện tử ký trong thời gian chờ kết nối có giá trị như hợp đồng lao động bằng văn bản giấy, thực hiện theo pháp luật lao động và pháp luật giao dịch điện tử đến hết thời hạn của hợp đồng. (điểm b khoản 1 Điều 1)",
      "Mã định danh (ID) của hợp đồng loại này được cấp như với hợp đồng ký trước 01/07/2026, theo hướng dẫn của Bộ Nội vụ. (điểm c khoản 1 Điều 1)",
      "Từ 01/01/2027, việc giao kết hợp đồng lao động điện tử phải bảo đảm điều kiện, phương thức quy định tại Điều 6 Nghị định 337/2025/NĐ-CP. (điểm d khoản 1 Điều 1)",
      "Tạm dừng vận hành chính thức Nền tảng hợp đồng lao động điện tử cho đến khi có nhà cung cấp eContract bảo đảm điều kiện ở khoản 3 Điều 6 Nghị định 337/2025 và kết nối xong, nhưng chậm nhất 15/12/2026 Nền tảng phải vận hành chính thức. (khoản 2 Điều 1)",
      "Hiệu lực từ ngày ký (30/10/2026). Nội dung khoản 1 Điều 1 áp dụng từ 01/07/2026. (Điều 2)"
    ],
    khac: { intro: "Nghị quyết nới thời hạn chuyển tiếp cho nhà cung cấp phần mềm. Nghị quyết không nêu riêng nghĩa vụ mới cho người sử dụng lao động, nhưng từ 01/01/2027 việc giao kết hợp đồng lao động điện tử phải bảo đảm điều kiện, phương thức ở Điều 6 Nghị định 337/2025. AI chưa đọc Nghị định đó nên chưa nói được nội dung Điều 6.", them: [] },
    viec: [
      { id: "hoi-nhan-su-hdld-dien-tu", text: "Hỏi bộ phận nhân sự (Dương Hà): Cozy có ký hợp đồng lao động điện tử không, và qua phần mềm nào." },
      { id: "hoi-nha-cung-cap", text: "Nếu có: hỏi nhà cung cấp phần mềm đã kết nối Nền tảng quốc gia chưa. Hợp đồng ký đến hết 31/12/2026 trong thời gian chờ kết nối vẫn có giá trị như hợp đồng giấy. Từ 01/01/2027, việc ký hợp đồng lao động điện tử phải bảo đảm điều kiện, phương thức ở Điều 6 Nghị định 337/2025 (AI chưa đọc Điều 6 nên chưa biết có bắt buộc qua nhà cung cấp riêng hay không)." },
      { id: "chi-ky-giay", text: "Nếu Cozy chỉ ký hợp đồng giấy thì không phải làm gì.", note: true }
    ],
    xn: ["AI chưa biết Cozy có dùng hợp đồng lao động điện tử hay không.", "Chưa đọc Nghị định 337/2025/NĐ-CP."],
    chuyen: ["Nghị quyết có hiệu lực từ ngày ký 30/10/2026; nội dung khoản 1 Điều 1 áp dụng từ 01/07/2026. (Điều 2 khoản 1)","Chỉ áp dụng cho nhà cung cấp eContract đã cung cấp dịch vụ giao kết hợp đồng lao động điện tử trước 01/07/2026 mà đến 01/07/2026 chưa kết nối xong Nền tảng: được tiếp tục cung cấp dịch vụ đến hết 31/12/2026, và hợp đồng ký trong thời gian chờ có giá trị như hợp đồng giấy đến hết thời hạn của hợp đồng đó. (khoản 1 Điều 1, điểm a, b)","Từ 01/01/2027, việc giao kết hợp đồng lao động điện tử phải bảo đảm điều kiện, phương thức ở Điều 6 Nghị định 337/2025/NĐ-CP. (điểm d khoản 1 Điều 1)","Nền tảng hợp đồng lao động điện tử tạm dừng vận hành chính thức, chậm nhất 15/12/2026 phải vận hành chính thức. (khoản 2 Điều 1)"],
    phat: [{"muc":"vua","rui":"Từ 01/01/2027 ký hợp đồng lao động điện tử qua phần mềm không bảo đảm điều kiện, phương thức ở Điều 6 Nghị định 337/2025/NĐ-CP.","phat":"Nghị quyết không nêu mức phạt. Hậu quả về giá trị của hợp đồng và mức xử phạt (nếu có) nằm ở Nghị định 337/2025 và nghị định xử phạt về lao động. AI chưa đọc các văn bản đó nên chưa nêu.","cite":"Nghị quyết 44/2026/NQ-CP · điểm d khoản 1 Điều 1","chk":"xn"}],
    trich: [{"cite":"Điều 1 khoản 1 điểm a","quote":"Trong thời gian chờ kết nối eContract với Nền tảng hợp đồng lao động điện tử, Nhà cung cấp eContract được tiếp tục cung cấp dịch vụ giao kết hợp đồng lao động điện tử đến hết ngày 31 tháng 12 năm 2026."},{"cite":"Điều 1 khoản 1 điểm b","quote":"Hợp đồng lao động điện tử được giao kết trong thời gian chờ kết nối theo quy định tại điểm a khoản này có giá trị như hợp đồng lao động bằng văn bản giấy, được thực hiện theo quy định của pháp luật lao động và pháp luật giao dịch điện tử đến hết thời hạn của hợp đồng lao động điện tử."},{"cite":"Điều 1 khoản 1 điểm d","quote":"Từ ngày 01 tháng 01 năm 2027, việc giao kết hợp đồng lao động điện tử phải đảm bảo điều kiện, phương thức quy định tại Điều 6 Nghị định số 337/2025/NĐ-CP ngày 24 tháng 12 năm 2025 của Chính phủ."},{"cite":"Điều 2 khoản 1","quote":"Nghị quyết này có hiệu lực thi hành kể từ ngày ký ban hành. Các nội dung quy định tại khoản 1 Điều 1 Nghị quyết này được áp dụng từ ngày 01 tháng 7 năm 2026."}],
    src: [["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/44_2026_nq-cp_30102026_1-signed.signed.pdf"]] },

  { id: "tt-27-2026-bnv", level: "vua", area: "nhansu", loai: "Thông tư", so: "27/2026/TT-BNV", co: "Bộ Nội vụ", ten: "Ban hành Danh mục công việc có yêu cầu nghiêm ngặt về an toàn, vệ sinh lao động", ban: "20/10/2026", hl: "01/01/2027",
    tomtat: "Danh mục 31 nhóm công việc có yêu cầu nghiêm ngặt về an toàn, vệ sinh lao động, thay Thông tư 06/2020/TT-BLĐTBXH từ 01/01/2027. Người sử dụng lao động tự xác định công việc của mình thuộc danh mục để huấn luyện an toàn lao động. AI thấy có thể chạm lái xe ô tô kinh doanh, bốc xếp thủ công thường xuyên vật nặng từ 20 kg trở lên, vận hành máy thiết bị phải kiểm định và làm việc trong kho lạnh.",
    noibat: [
      "Điều 1: ban hành Danh mục theo khoản 6 Điều 14 Luật An toàn, vệ sinh lao động 2015. Áp dụng cho các đối tượng của Điều 2 luật đó, trừ người lao động Việt Nam đi làm việc ở nước ngoài theo hợp đồng. (khoản 1, 2 Điều 1)",
      "Người sử dụng lao động có trách nhiệm xác định các công việc có yêu cầu nghiêm ngặt tại đơn vị để huấn luyện an toàn, vệ sinh lao động cho người làm các công việc đó theo đúng quy định. (khoản 3 Điều 2)",
      "Hiệu lực từ 01/01/2027. Thông tư 06/2020/TT-BLĐTBXH hết hiệu lực từ ngày đó. (Điều 3)",
      "Phụ lục có 31 nhóm. Nhóm AI thấy có thể chạm đơn vị phân phối: số 14 (lái, sửa chữa, bảo dưỡng xe ô tô, trừ hộ gia đình không thuê lao động và xe không dùng cho kinh doanh), số 18 (bốc xếp thủ công thường xuyên vật nặng từ 20 kg trở lên), số 1 (vận hành, bảo dưỡng, kiểm tra máy, thiết bị thuộc danh mục phải kiểm định kỹ thuật an toàn lao động), số 12 (làm việc trong không gian hạn chế, trong đó có kho lạnh) và số 25 (trực tiếp vận hành sản xuất, chế biến bia, rượu, nước giải khát)."
    ],
    khac: { intro: "Thông tư thay danh mục cũ của Thông tư 06/2020/TT-BLĐTBXH. AI chưa so từng nhóm công việc mới với danh mục cũ.", them: [] },
    viec: [
      { id: "lap-ds-cong-viec-nghiem-ngat", text: "Nhờ nhân sự lập danh sách người làm các công việc trong Phụ lục (lái xe giao hàng, bốc xếp, vận hành xe nâng, kho lạnh nếu có) và kiểm tra đã được huấn luyện an toàn, vệ sinh lao động chưa." },
      { id: "moc-01-01-2027", text: "Mốc cần xong: 01/01/2027, khi thông tư có hiệu lực.", note: true }
    ],
    xn: ["AI chưa biết cơ cấu công việc thực tế của Cozy, và phần vận chuyển, bốc xếp có do đơn vị thuê ngoài làm hay không.", "Bản PDF trên trang nhà nước chưa điền số và ngày ở đầu trang. Số 27 và ngày 20/10/2026 lấy theo trang danh sách và dấu ký số.", "Chưa kiểm xe nâng có nằm trong danh mục máy, thiết bị phải kiểm định hay không (danh mục đó là văn bản khác)."],
    chuyen: ["Thông tư có hiệu lực từ 01/01/2027. Thông tư 06/2020/TT-BLĐTBXH (danh mục cũ) hết hiệu lực kể từ ngày đó. (Điều 3)","Trong phần thân thông tư (Điều 1 đến 3) AI không thấy quy định chuyển tiếp riêng cho người đang làm các công việc này. Thời hạn và nội dung huấn luyện nằm ở văn bản khác về an toàn, vệ sinh lao động mà AI chưa đọc."],
    phat: [{"muc":"vua","rui":"Không xác định công việc có yêu cầu nghiêm ngặt tại đơn vị, hoặc không huấn luyện an toàn, vệ sinh lao động cho người làm các công việc đó.","phat":"Thông tư không nêu mức phạt. Mức xử phạt nằm ở nghị định xử phạt về an toàn, vệ sinh lao động. AI chưa đọc văn bản đó nên chưa nêu số tiền.","cite":"Thông tư 27/2026/TT-BNV · khoản 3 Điều 2","chk":"xn"}],
    trich: [{"cite":"Điều 1 khoản 2 (đối tượng áp dụng)","quote":"Thông tư này áp dụng đối với các đối tượng quy định tại Điều 2 Luật An toàn, vệ sinh lao động, trừ đối tượng là người lao động Việt Nam đi làm việc tại nước ngoài theo hợp đồng."},{"cite":"Điều 2 khoản 3 (trách nhiệm của người sử dụng lao động)","quote":"Người sử dụng lao động có trách nhiệm xác định các công việc có yêu cầu nghiêm ngặt tại cơ quan, tổ chức, đơn vị để thực hiện việc huấn luyện an toàn, vệ sinh lao động cho người làm công việc có yêu cầu nghiêm ngặt an toàn, vệ sinh lao động theo đúng quy định của pháp luật."},{"cite":"Điều 3 khoản 1, 2 (hiệu lực, hết hiệu lực Thông tư 06/2020)","quote":"Thông tư này có hiệu lực kể từ ngày 01 tháng 01 năm 2027. 2. Thông tư số 06/2020/TT-BLĐTBXH ngày 20 tháng 8 năm 2020 của Bộ trưởng Bộ Lao động - Thương binh và Xã hội ban hành Danh mục công việc có yêu cầu nghiêm ngặt về an toàn, vệ sinh lao động hết hiệu lực kể từ ngày Thông tư này có hiệu lực."},{"cite":"Phụ lục · nhóm 14 (lái xe ô tô)","quote":"lái, sửa chữa, bảo dưỡng xe ô tô (trừ hộ gia đình không thuê lao động, xe không sử dụng cho mục đích kinh doanh)."},{"cite":"Phụ lục · nhóm 18 (bốc xếp thủ công)","quote":"bốc xếp thủ công thường xuyên vật nặng từ 20 kg trở lên (trừ hộ gia đình không thuê lao động)."}],
    src: [["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/10/27-bnv.signed.pdf"]] },

  { id: "nq-45-2026", level: "thap", area: "thue", loai: "Nghị quyết", so: "45/2026/NQ-CP", co: "Chính phủ", ten: "Ban hành quy định về thuế tiêu thụ đặc biệt đối với xăng", ban: "31/10/2026", hl: "01/11/2026",
    tomtat: "Thuế tiêu thụ đặc biệt với xăng các loại là 0% từ 01/11/2026 đến hết 31/03/2027.",
    noibat: [
      "Thuế suất thuế tiêu thụ đặc biệt đối với xăng các loại là 0%. (Điều 1)",
      "Có hiệu lực từ 01/11/2026 đến hết 31/03/2027. (Điều 2 khoản 1)",
      "Mức thuế xăng trước đó, quy định ở Điều 3 Nghị quyết 19/2026/QH16 và đã điều chỉnh bởi Nghị quyết 43/2026/NQ-CP, hết hiệu lực từ ngày nghị quyết này có hiệu lực. (Điều 2 khoản 2)",
      "Bộ Công Thương có thể đề xuất rút ngắn hoặc kéo dài thời gian hiệu lực. (Điều 2 khoản 3)"
    ],
    khac: { intro: "Mức 0% thay mức trước đó. AI chưa đọc nghị quyết cũ nên chưa nêu được mức cũ.", them: [] },
    viec: [
      { id: "khong-truc-tiep", text: "Không trực tiếp: Cozy không nộp thuế này. Chỉ có thể ảnh hưởng gián tiếp qua giá xăng, tức chi phí vận chuyển (AI suy ra, chưa kiểm).", note: true }
    ],
    xn: [],
    chuyen: ["Nghị quyết có hiệu lực từ 01/11/2026 đến hết 31/03/2027. (Điều 2 khoản 1)","Mức thuế xăng trước đó, quy định ở Điều 3 Nghị quyết 19/2026/QH16 và đã điều chỉnh bởi khoản 2 Điều 3 Nghị quyết 43/2026/NQ-CP, hết hiệu lực từ ngày nghị quyết này có hiệu lực. (Điều 2 khoản 2)","Bộ Công Thương có thể đề xuất rút ngắn hoặc kéo dài thời gian hiệu lực. (Điều 2 khoản 3)"],
    phat: [{"muc":"thap","rui":"Không có rủi ro đáng kể với doanh nghiệp không sản xuất hoặc nhập khẩu xăng.","phat":"Nghị quyết không nêu mức phạt và không đặt nghĩa vụ mới ngoài việc áp mức thuế suất 0%.","cite":"Nghị quyết 45/2026/NQ-CP · Điều 1, Điều 2","chk":"xn"}],
    trich: [{"cite":"Điều 1","quote":"Thuế suất thuế tiêu thụ đặc biệt đối với xăng các loại là 0%."},{"cite":"Điều 2 khoản 1","quote":"Nghị quyết này có hiệu lực thi hành kể từ ngày 01 tháng 11 năm 2026 đến hết ngày 31 tháng 3 năm 2027."}],
    src: [["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/45_2026_nq-cp_31102026-signed.signed.pdf"]] },

  { id: "cv-7839", level: "thap", area: "thue", loai: "Công văn", so: "7839/CT-QLNT", co: "Cục Thuế", ten: "Về chính sách thuế giá trị gia tăng (trả lời Thuế thành phố Quảng Ninh)", ban: "20/10/2026", hl: "20/10/2026",
    tomtat: "Doanh nghiệp chế xuất hưởng chính sách khu phi thuế quan từ thời điểm ghi trong giấy chứng nhận đầu tư. Không áp dụng nếu Cozy không phải doanh nghiệp chế xuất.",
    noibat: [
      "Doanh nghiệp chế xuất được hưởng chính sách thuế của khu phi thuế quan kể từ thời điểm mục tiêu đầu tư thành lập doanh nghiệp chế xuất ghi trong Giấy chứng nhận đăng ký đầu tư (hoặc bản điều chỉnh, hoặc Giấy xác nhận đăng ký doanh nghiệp chế xuất).",
      "Doanh nghiệp đang trong giai đoạn đầu tư mà chấm dứt dự án, chưa được xác nhận đủ điều kiện kiểm tra, giám sát hải quan thì không được hưởng chính sách này.",
      "Khi đó quan hệ mua bán với nhà cung cấp trong nội địa tính như giữa các doanh nghiệp nội địa. Nhà cung cấp điều chỉnh, thay thế hóa đơn điện tử đã lập theo Thông tư 91/2026/TT-BTC."
    ],
    khac: { intro: "Công văn trả lời một trường hợp cụ thể, không đổi quy định.", them: [] },
    viec: [
      { id: "khong-ap-dung", text: "Không áp dụng cho Cozy nếu Cozy không phải doanh nghiệp chế xuất.", note: true },
      { id: "luu-y-dieu-10-tt-91", text: "Chỉ lưu ý công văn viện dẫn Điều 10 Thông tư 91/2026/TT-BTC về xử lý hóa đơn điện tử đã lập, khi cần điều chỉnh hóa đơn.", note: true }
    ],
    xn: [],
    chuyen: ["Công văn trả lời một trường hợp cụ thể, không phải văn bản quy phạm, nên không có ngày hiệu lực hay quy định chuyển tiếp riêng.","Với doanh nghiệp đang đầu tư mà chấm dứt dự án, chưa được xác nhận đủ điều kiện kiểm tra, giám sát hải quan: quan hệ mua bán với nhà cung cấp nội địa tính như giữa các doanh nghiệp nội địa, nhà cung cấp điều chỉnh, thay thế hóa đơn điện tử đã lập trước đây theo Thông tư 91/2026/TT-BTC."],
    phat: [{"muc":"thap","rui":"Hóa đơn đã lập theo chính sách của khu phi thuế quan phải điều chỉnh, thay thế khi doanh nghiệp không được hưởng chính sách đó.","phat":"Công văn không nêu mức phạt; chỉ nói nhà cung cấp điều chỉnh, thay thế hóa đơn theo Điều 10 Thông tư 91/2026/TT-BTC. Mức phạt lập hóa đơn sai nằm ở Nghị định 125/2020 (bản hợp nhất 27/2026/VBHN-NĐ-BTC); AI chưa đối chiếu cho trường hợp này.","cite":"Công văn 7839/CT-QLNT · đoạn cuối căn cứ Thông tư 91/2026/TT-BTC","chk":"xn"}],
    trich: [{"cite":"Công văn · thời điểm hưởng chính sách khu phi thuế quan","quote":"Căn cứ các quy định nêu trên, doanh nghiệp chế xuất được hưởng chính sách thuế đối với khu phi thuế quan kể từ thời điểm mục tiêu đầu tư thành lập doanh nghiệp chế xuất được ghi tại Giấy chứng nhận đăng ký đầu tư, Giấy chứng nhận đăng ký đầu tư điều chỉnh hoặc Giấy xác nhận đăng ký doanh nghiệp chế xuất của cơ quan đăng ký đầu tư có thẩm quyền."},{"cite":"Công văn · xử lý hóa đơn khi không được hưởng","quote":"Quan hệ mua, bán hàng hóa, dịch vụ giữa doanh nghiệp với các nhà cung cấp trong nội địa khác được xác định theo quan hệ mua bán giữa các doanh nghiệp trong nội địa Việt Nam, nhà cung cấp trong nội địa thực hiện điều chỉnh, thay thế hóa đơn điện tử đã lập trước đây theo quy định tại Thông tư số 91/2026/TT-BTC."}],
    src: [["Bản gốc (PDF)", "https://gdt.gov.vn/wps/wcm/connect/493f57ab-4a32-4515-b896-f87ade9833c9/7839.pdf?MOD=AJPERES&CACHEID=ROOTWORKSPACE493f57ab-4a32-4515-b896-f87ade9833c9"], ["Trang trên gdt.gov.vn", "https://gdt.gov.vn/wps/portal?1dmy&page=Z6_CQKCVKV0009520IMEVDLA60O10&urile=wcm%3apath%3a%2Fgdt%2Bcontent%2Fsa_gdt%2Fsa_vanban%2Fvbhd%2Fvbhd_tct%2F10-2026%2F8f2b7ab0-a15e-4241-a017-a6c493e790c6"]] },

  { id: "cv-8332", level: "thap", area: "thue", loai: "Công văn", so: "8332/CT-QLNT", co: "Cục Thuế", ten: "Về thuế GTGT (trả lời Công ty cổ phần Mekong Delta Gourmet)", ban: "04/11/2026", hl: "04/11/2026",
    tomtat: "Nông sản chưa chế biến hoặc mới sơ chế thông thường, doanh nghiệp mua rồi bán cho doanh nghiệp khác từ 01/01/2026 thì không phải kê khai, tính nộp thuế GTGT nhưng vẫn được khấu trừ đầu vào. Chỉ liên quan Cozy nếu mua nguyên liệu nông sản sơ chế.",
    noibat: [
      "Công văn nêu các công đoạn làm sạch, gọt vỏ, bóc vỏ, cấp đông, bảo quản lạnh (công văn dẫn là đã quy định ở khoản 1 Điều 4 Nghị định 181/2025/NĐ-CP) là sơ chế thông thường. Công đoạn khác chưa liệt kê thì doanh nghiệp hỏi Bộ Nông nghiệp và Môi trường để xác định.",
      "Nông sản chưa chế biến thành sản phẩm khác hoặc chỉ qua sơ chế thông thường, doanh nghiệp mua vào rồi bán cho doanh nghiệp, hợp tác xã khác thì từ 01/01/2026 không phải kê khai, tính nộp thuế GTGT nhưng được khấu trừ thuế GTGT đầu vào.",
      "Căn cứ công văn dẫn: khoản 1 Điều 4 và khoản 3 Điều 19 Nghị định 181/2025, khoản 1b Điều 4 (do Nghị định 359/2025 bổ sung), điểm a khoản 1 Điều 1 Luật 149/2025/QH15 (sửa khoản 1 Điều 5 Luật GTGT)."
    ],
    khac: { intro: "Công văn trả lời một doanh nghiệp cụ thể, không đổi quy định. Quy tắc nó áp dụng có hiệu lực từ 01/01/2026 (Luật 149/2025/QH15 và Nghị định 359/2025/NĐ-CP, AI đã đọc cả hai).", them: [] },
    viec: [
      { id: "kiem-hoa-don-nong-san", text: "Chỉ cần xem nếu Cozy mua nông sản chưa chế biến hoặc mới sơ chế (ví dụ lá chè, trái cây tươi hoặc cấp đông) làm nguyên liệu: kiểm hóa đơn mua vào có ghi thuế GTGT hay không theo quy tắc này." }
    ],
    xn: ["AI chưa biết Cozy có mua nhóm nguyên liệu này hay không."],
    chuyen: ["Công văn trả lời một doanh nghiệp, không phải văn bản quy phạm, nên không có ngày hiệu lực hay quy định chuyển tiếp riêng.","Quy tắc công văn nêu áp dụng từ 01/01/2026: nông sản chưa chế biến thành sản phẩm khác hoặc chỉ qua sơ chế thông thường, doanh nghiệp bán cho doanh nghiệp, hợp tác xã khác thì không phải kê khai, tính nộp thuế GTGT nhưng được khấu trừ thuế GTGT đầu vào."],
    phat: [{"muc":"thap","rui":"Xác định sai công đoạn là sơ chế thông thường hay chế biến, dẫn đến kê khai, tính nộp thuế GTGT sai.","phat":"Công văn không nêu mức phạt. Công đoạn chưa được liệt kê thì doanh nghiệp hỏi Bộ Nông nghiệp và Môi trường để xác định. Mức phạt khai sai thuế xem Nghị định 125/2020 (27/2026/VBHN-NĐ-BTC); AI chưa đối chiếu cho trường hợp này.","cite":"Công văn 8332/CT-QLNT","chk":"xn"}],
    trich: [{"cite":"Công văn · các công đoạn sơ chế thông thường","quote":"Theo quy trình sản xuất do Công ty cung cấp: các công đoạn “làm sạch”, “gọt vỏ”, “bóc vỏ”, “cấp đông”, “bảo quản lạnh” đã được quy định tại khoản 1 Điều 4 Nghị định số 181/2025/NĐ-CP là sơ chế thông thường."},{"cite":"Công văn · không kê khai, tính nộp nhưng được khấu trừ","quote":"thì từ ngày 01/01/2026 nếu Công ty bán cho doanh nghiệp, hợp tác xã, liên hiệp hợp tác xã khác thì không phải kê khai, tính nộp thuế GTGT nhưng được khấu trừ thuế GTGT đầu vào."}],
    src: [["Bản gốc (PDF)", "https://gdt.gov.vn/wps/wcm/connect/99aee83d-d025-4058-a68a-9a632aec4fbc/8332.pdf?MOD=AJPERES&CACHEID=ROOTWORKSPACE99aee83d-d025-4058-a68a-9a632aec4fbc"], ["Trang trên gdt.gov.vn", "https://gdt.gov.vn/wps/portal?1dmy&page=Z6_CQKCVKV0009520IMEVDLA60O10&urile=wcm%3apath%3a%2Fgdt%2Bcontent%2Fsa_gdt%2Fsa_vanban%2Fvbhd%2Fvbhd_tct%2F11-2026%2F24f06591-d5f3-49bf-b796-a579bbff8aa3"]] },

  { id: "cv-7813", level: "thap", area: "thue", loai: "Công văn", so: "7813/CT-QLNT", co: "Cục Thuế", ten: "Về chính sách thuế và hóa đơn (trả lời Công ty cổ phần Giao nhận toàn cầu DHL Việt Nam)", ban: "16/10/2026", hl: "16/10/2026",
    tomtat: "Hàng hóa, dịch vụ không thuộc phạm vi điều chỉnh của Luật Thuế GTGT vẫn phải lập hóa đơn, ghi thuế suất “KTPVDC” và kê khai ở chỉ tiêu [34a] của Tờ khai 01/GTGT.",
    noibat: [
      "Người bán phải lập hóa đơn điện tử khi bán hàng hóa, cung cấp dịch vụ, trừ trường hợp không phải dùng hóa đơn điện tử theo quy định của Chính phủ. (khoản 5 Điều 26 Luật Quản lý thuế 108/2025/QH15 và khoản 1 Điều 4 Nghị định 254/2026/NĐ-CP)",
      "Hàng hóa, dịch vụ không thuộc phạm vi điều chỉnh của Luật Thuế GTGT: ô “thuế suất” trên hóa đơn ghi “KTPVDC” (số thứ tự 9 Phụ lục V kèm Quyết định 1233/QĐ-CT ngày 27/8/2026 của Cục trưởng Cục Thuế).",
      "Trên Tờ khai 01/GTGT ban hành kèm Thông tư 89/2026/TT-BTC, khoản này kê khai ở chỉ tiêu [34a]."
    ],
    khac: { intro: "Công văn trả lời một doanh nghiệp cụ thể, không đổi quy định. Nó cho thấy cách Cục Thuế đọc Nghị định 254/2026 và Thông tư 91/2026 khi lập hóa đơn, và nhắc tới Thông tư 89/2026/TT-BTC (nay đã có trong danh sách nền) và Quyết định 1233/QĐ-CT (AI chưa tìm bản gốc).", them: [] },
    viec: [
      { id: "kiem-ktpvdc", text: "Chỉ cần xem nếu Cozy có giao dịch không thuộc phạm vi GTGT: kiểm cách ghi thuế suất “KTPVDC” trên hóa đơn và chỉ tiêu [34a] trên tờ khai theo công văn này." }
    ],
    xn: ["AI chưa biết Cozy có giao dịch thuộc nhóm này hay không.", "Chưa tìm bản gốc Quyết định 1233/QĐ-CT."],
    chuyen: ["Công văn trả lời một doanh nghiệp, không phải văn bản quy phạm, nên không có ngày hiệu lực hay quy định chuyển tiếp riêng.","Nghị định 254/2026/NĐ-CP về hóa đơn, chứng từ có hiệu lực từ 01/07/2026 (Điều 43); Thông tư 91/2026/TT-BTC cũng có hiệu lực từ 01/07/2026 (Điều 25). Hóa đơn đã lập theo quy định cũ xem chủ đề Phí trưng bày, dòng “Thay đổi mới” về Nghị định 254/2026."],
    phat: [{"muc":"vua","rui":"Không ghi “KTPVDC” ở ô thuế suất cho hàng hóa, dịch vụ không thuộc phạm vi điều chỉnh của Luật Thuế GTGT, hoặc khai sai chỉ tiêu [34a] của Tờ khai 01/GTGT.","phat":"Công văn không nêu mức phạt. Mức phạt không lập hóa đơn hoặc lập hóa đơn sai nằm ở Nghị định 125/2020 (bản hợp nhất 27/2026/VBHN-NĐ-BTC), xem chủ đề Thưởng trưng bày, dòng “Giao hàng thưởng cho NPP mà không lập hóa đơn”. AI chưa đối chiếu hành vi ghi sai ô thuế suất.","cite":"Công văn 7813/CT-QLNT · mục 2 và 3","chk":"xn"}],
    trich: [{"cite":"Công văn trích Điều 4 khoản 1 Nghị định 254/2026/NĐ-CP (hóa đơn kể cả hàng khuyến mại, biếu, tặng)","quote":"Khi bán hàng hóa, cung cấp dịch vụ, người bán phải lập hóa đơn điện tử để giao cho người mua (bao gồm cả các trường hợp hàng hóa, dịch vụ dùng để khuyến mại, quảng cáo, hàng mẫu; hàng hóa, dịch vụ dùng để cho, biếu, tặng, trao đổi, trả thay lương cho người lao động và tiêu dùng nội bộ; xuất hàng hóa dưới các hình thức cho vay, cho mượn) và các trường hợp lập hóa đơn theo quy định của Bộ trưởng Bộ Tài chính, trừ các trường hợp không phải sử dụng hóa đơn điện tử theo quy định tại Điều 7 Nghị định này."},{"cite":"Công văn · kết luận ghi “KTPVDC”","quote":"Căn cứ quy định nêu trên, trường hợp hàng hóa, dịch vụ Công ty cung cấp không thuộc phạm vi điều chỉnh của Luật Thuế giá trị gia tăng thì tại nội dung “thuế suất” trên hóa đơn thể hiện “KTPVDC”."},{"cite":"Công văn · khai ở chỉ tiêu [34a]","quote":"Tại Tờ khai 01/GTGT ban hành kèm theo Thông tư số 89/2026/TT-BTC thì “Hàng hoá, dịch vụ bán ra không thuộc phạm vi điều chỉnh của pháp luật thuế giá trị gia tăng” được kê khai tại chỉ tiêu [34a]."}],
    src: [["Bản gốc (PDF)", "https://gdt.gov.vn/wps/wcm/connect/83ec90bf-459e-4407-9ab6-1a5ca5572013/7813.pdf?MOD=AJPERES&CACHEID=ROOTWORKSPACE83ec90bf-459e-4407-9ab6-1a5ca5572013"]] },

  { id: "tt-166-2026", level: "thap", area: "thue", loai: "Thông tư", so: "166/2026/TT-BTC", co: "Bộ Tài chính", ten: "Bãi bỏ một số thông tư liên tịch do Bộ trưởng Bộ Tài chính liên tịch ban hành liên quan đến lĩnh vực tài chính", ban: "02/11/2026", hl: "20/12/2026",
    tomtat: "Bãi bỏ toàn bộ 32 thông tư liên tịch cũ (2003 đến 2016) của Bộ Tài chính, phần lớn về kinh phí ngân sách, cơ chế một cửa, kiểm tra hàng nhập khẩu. AI chỉ đọc tiêu đề 32 thông tư và không thấy thông tư nào quy định thuế suất, kê khai thuế hoặc hóa đơn; chỉ có hai thông tư chạm thuế gián tiếp (cung cấp, trao đổi thông tin liên quan đến người nộp thuế, và hồ sơ xác định nghĩa vụ tài chính về đất đai).",
    noibat: [
      "Điều 1: bãi bỏ toàn bộ 32 thông tư liên tịch do Bộ trưởng Bộ Tài chính liên tịch ban hành, từ năm 2003 đến năm 2016.",
      "Hai thông tư có thể chạm kế toán, bảo hiểm: số 13/2005/TTLT-BTC-BLĐTBXH (tiêu chuẩn, bổ nhiệm, xếp lương kế toán trưởng, phụ trách kế toán trong tổ chức kinh doanh) và số 35/2009/TTLT-BTC-BCA (bảo hiểm bắt buộc trách nhiệm dân sự của chủ xe cơ giới). Hai thông tư chạm thuế gián tiếp: số 98/2010/TTLT-BTC-BNNPTNT-BYT (hướng dẫn thực hiện cung cấp, trao đổi thông tin liên quan đến người nộp thuế, quản lý nhà nước về hải quan, nông nghiệp và y tế) và số 88/2016/TTLT-BTC-BTNMT (quy định về hồ sơ và trình tự, thủ tục tiếp nhận, luân chuyển hồ sơ xác định nghĩa vụ tài chính về đất đai của người sử dụng đất). AI chỉ đọc tiêu đề hai thông tư này, chưa đọc nội dung nên chưa biết có đặt nghĩa vụ cho doanh nghiệp hay không.",
      "Điều 2: có hiệu lực từ ngày 20 tháng 12 năm 2026 (ngày và tháng điền tay trên bản quét)."
    ],
    khac: { intro: "Thông tư chỉ bãi bỏ văn bản, không đặt quy định mới.", them: [] },
    viec: [
      { id: "khong-lam-gi", text: "Không phải làm gì cụ thể. Nếu quy chế nội bộ còn dẫn chiếu Thông tư liên tịch 13/2005 (kế toán trưởng) hoặc 35/2009 (bảo hiểm xe cơ giới) thì cập nhật căn cứ.", note: true }
    ],
    xn: ["AI đọc bằng ảnh quét cả 5 trang. Ngày hiệu lực 20/12/2026 là chữ viết tay trên bản quét."],
    chuyen: ["Điều 2: thông tư có hiệu lực từ ngày 20/12/2026 (ngày và tháng điền tay trên bản quét).","Trong 5 trang đã đọc bằng ảnh quét, AI không thấy quy định chuyển tiếp riêng. Thông tư chỉ liệt kê 32 thông tư liên tịch bị bãi bỏ."],
    phat: [{"muc":"thap","rui":"Không có.","phat":"Thông tư chỉ bãi bỏ văn bản cũ, không đặt nghĩa vụ mới nên không có mức phạt.","cite":"Thông tư 166/2026/TT-BTC · Điều 1, Điều 2","chk":"xn"}],
    trichGhi: "Bản PDF là ảnh quét, chưa có lớp chữ để đối chiếu bằng máy nên chưa trích nguyên văn.",
    src: [["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/166-btc.signed.pdf"]] },

  { id: "tt-158-2026", level: "thap", area: "thue", loai: "Thông tư", so: "158/2026/TT-BTC", co: "Bộ Tài chính", ten: "Bãi bỏ một số văn bản quy phạm pháp luật thuộc thẩm quyền của Bộ trưởng Bộ Tài chính", ban: "28/10/2026", hl: "15/12/2026",
    tomtat: "Bãi bỏ toàn bộ 54 thông tư và 02 quyết định cũ (2003 đến 2025), phần lớn của Bộ Tài chính (4 thông tư là của Bộ Kế hoạch và Đầu tư), chủ yếu về kinh phí ngân sách, chương trình hỗ trợ và bảo hiểm. AI chỉ đọc tiêu đề từng mục và không thấy mục nào về hóa đơn hay chế độ kế toán doanh nghiệp. Có hai mục gần với thuế: Thông tư 140/2012 (chính sách thuế tháo gỡ khó khăn năm 2012) và Thông tư 74/2022 (kê khai các khoản phí, lệ phí).",
    noibat: [
      "Điều 1: bãi bỏ toàn bộ 54 thông tư và 02 quyết định, từ Thông tư 76/2003/TT-BTC đến Quyết định 16/2007/QĐ-BTC. Bốn thông tư là của Bộ Kế hoạch và Đầu tư (số 02/2017, 08/2018, 09/2019, 16/2023).",
      "Có thể chạm doanh nghiệp: Thông tư 186/2013/TT-BTC (xử phạt vi phạm hành chính về phí, lệ phí), Thông tư 74/2022/TT-BTC (hình thức, thời hạn thu, nộp, kê khai các khoản phí, lệ phí thuộc thẩm quyền quy định của Bộ Tài chính), Thông tư 04/2021/TT-BTC (bảo hiểm bắt buộc trách nhiệm dân sự của chủ xe cơ giới) và Thông tư 140/2012/TT-BTC (chính sách thuế tháo gỡ khó khăn theo Nghị quyết 29/2012/QH13).",
      "Điều 2: có hiệu lực từ ngày 15 tháng 12 năm 2026 (ngày và tháng điền tay trên bản quét)."
    ],
    khac: { intro: "Thông tư chỉ bãi bỏ văn bản, không đặt quy định mới.", them: [] },
    viec: [
      { id: "khong-lam-gi", text: "Không phải làm gì cụ thể. Nếu quy chế nội bộ còn dẫn chiếu các thông tư trên (ví dụ bảo hiểm xe cơ giới, phí, lệ phí) thì cập nhật căn cứ.", note: true }
    ],
    xn: ["AI đọc bằng ảnh quét cả 7 trang. Ngày hiệu lực 15/12/2026 là chữ viết tay trên bản quét.", "AI chỉ đọc tiêu đề các văn bản bị bãi bỏ, chưa đọc nội dung từng văn bản, và không kiểm từng văn bản còn hiệu lực hay đã hết hiệu lực trước đó."],
    chuyen: ["Điều 2: thông tư có hiệu lực từ ngày 15/12/2026 (ngày và tháng điền tay trên bản quét).","Trong 7 trang đã đọc bằng ảnh quét, AI không thấy quy định chuyển tiếp riêng. Thông tư chỉ liệt kê 54 thông tư và 02 quyết định bị bãi bỏ."],
    phat: [{"muc":"thap","rui":"Không có.","phat":"Thông tư chỉ bãi bỏ văn bản cũ, không đặt nghĩa vụ mới nên không có mức phạt.","cite":"Thông tư 158/2026/TT-BTC · Điều 1, Điều 2","chk":"xn"}],
    trichGhi: "Bản PDF là ảnh quét, chưa có lớp chữ để đối chiếu bằng máy nên chưa trích nguyên văn.",
    src: [["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/10/158-btc.signed.pdf"]] },

  { id: "nq-353-2026", level: "chua", area: "thue", loai: "Nghị quyết", so: "353/NQ-CP", co: "Chính phủ", ten: "Nghị quyết phiên họp Chính phủ thường kỳ tháng 10 năm 2026", ban: "06/11/2026", hl: "",
    tomtat: "File PDF 33 trang là ảnh quét nên AI chưa đọc được. Đây là nghị quyết chung của phiên họp, chưa biết có nhắc chính sách thuế hay lao động hay không.",
    noibat: ["Trích yếu: nghị quyết phiên họp Chính phủ thường kỳ tháng 10 năm 2026.", "Bản ảnh quét như thế này cần nhận dạng chữ (OCR) hoặc người đọc."],
    khac: { intro: "", them: [] },
    viec: [
      { id: "doc-muc-tai-chinh-lao-dong", text: "Chưa có việc cụ thể. Người có thể đọc các mục về tài chính, thuế, lao động của nghị quyết (33 trang) để xem có chính sách nào liên quan Cozy không." }
    ],
    xn: ["Chưa đọc được nội dung, chưa kết luận mức liên quan."],
    chuyen: ["Chưa đọc được nội dung (33 trang ảnh quét) nên chưa nêu quy định chuyển tiếp."],
    phat: [{"muc":"chua","rui":"Chưa đọc được nên chưa biết.","phat":"Chưa đọc được nội dung nên chưa nêu rủi ro hay mức phạt.","cite":"Nghị quyết 353/NQ-CP","chk":"xn"}],
    trichGhi: "Bản PDF là ảnh quét 33 trang, chưa có lớp chữ nên chưa trích nguyên văn.",
    src: [["Bản gốc (PDF)", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/11/353_nq-cp_06112026-signed.signed.pdf"]] }
];

/* Văn bản AI xếp "không liên quan" theo tiêu đề; vài công văn đã mở ra đọc nhanh thì ghi (đã mở đọc). */
export const SKIPPED = [
  "11231/VPCP-CN · Tháo gỡ khó khăn tại Dự án Cảng hàng không quốc tế Long Thành giai đoạn 1",
  "2101/QĐ-TTg · Bãi bỏ Quyết định 970/QĐ-TTg về dịch vụ sự nghiệp công lĩnh vực tài chính",
  "81/2026/TT-BXD · Dán nhãn năng lượng đối với vật liệu xây dựng",
  "71/CĐ-TTg · Tăng cường quản lý, hạch toán, theo dõi tài sản công",
  "62/2026/VBHN-NĐ-BTC · Cho vay lại vốn vay ODA, vay ưu đãi nước ngoài",
  "2089/QĐ-TTg · Kế hoạch về phát triển công nghiệp hàng hải quốc gia",
  "909/BC-BTC · Báo cáo chương trình mục tiêu quốc gia tháng 10/2026",
  "908/BC-BTC · Báo cáo giải ngân vốn đầu tư công 10 tháng năm 2026",
  "111/2026/VBHN-TT-BNNMT · Quy chuẩn vật thể kiểm dịch thực vật nhập khẩu",
  "110/2026/VBHN-TT-BNNMT · Phân tích nguy cơ dịch hại đối với vật thể kiểm dịch thực vật",
  "51/2026/QĐ-TTg · Mạng lưới thông báo và hỏi đáp về hàng rào kỹ thuật trong thương mại",
  "27/2026/TT-BVHTTDL · Sửa đổi các thông tư lĩnh vực văn hóa và gia đình",
  "11151/VPCP-PL · Báo cáo tổng rà soát văn bản quy phạm pháp luật của Văn phòng Chính phủ",
  "2087/QĐ-TTg · Sửa đổi kế hoạch kỷ niệm 80 năm Ngày Thương binh - Liệt sĩ",
  "2086/QĐ-TTg · Phê chuẩn Phó Chủ tịch UBND tỉnh Lâm Đồng",
  "2085/QĐ-TTg · Đề án chấm điểm công tác cải cách thủ tục hành chính",
  "2084/QĐ-TTg · Kế hoạch thi hành luật sửa đổi 09 luật về quân sự, quốc phòng",
  "2082/QĐ-TTg · Chiến lược phát triển ngành giấy đến năm 2030",
  "2081/QĐ-TTg · Chuyển giao Trường Trung cấp nghề Vạn Ninh về Bộ Công an",
  "567/TB-VPCP · Kết luận của Phó Thủ tướng với các tỉnh Trung du và miền núi phía Bắc",
  "564/TB-VPCP · Kết luận về trường phổ thông nội trú liên cấp",
  "109/2026/VBHN-TT-BNNMT · Danh mục vật thể thuộc diện kiểm dịch thực vật",
  "108/2026/VBHN-TT-BNNMT · Kiểm dịch thực vật nội địa",
  "107/2026/VBHN-TT-BNNMT · Quy chuẩn trồng, chăm sóc cao su kiến thiết cơ bản",
  "106/2026/VBHN-TT-BNNMT · Định mức xây dựng cơ sở dữ liệu nền địa lý",
  "105/2026/VBHN-TT-BNNMT · Đo trọng lực chi tiết",
  "104/2026/VBHN-TT-BNNMT · Thu nhận dữ liệu ảnh số từ tàu bay không người lái",
  "103/2026/VBHN-TT-BNNMT · Bộ bản đồ chuẩn biên giới quốc gia",
  "102/2026/VBHN-TT-BNNMT · Bản đồ địa hình đáy biển tỷ lệ 1:100.000",
  "101/2026/VBHN-TT-BNNMT · Quy chuẩn lĩnh vực thức ăn chăn nuôi",
  "50/2026/QĐ-TTg · Tín dụng đối với học sinh, sinh viên",
  "12/2026/VBHN-NĐ-BNV · Chế độ với thanh niên xung phong cơ sở ở miền Nam 1965 - 1975",
  "45/2026/TT-BYT · Thực hành tốt sản xuất thuốc",
  "44/2026/TT-BYT · Thuốc phải thử tương đương sinh học",
  "562/TB-VPCP · Kết luận về sắp xếp cơ sở giáo dục đại học và giáo dục nghề nghiệp",
  "165/2026/TT-BTC · Báo cáo, công bố thông tin trên thị trường tài sản mã hóa",
  "163/2026/TT-BTC · Phí, lệ phí trong lĩnh vực ngoại giao ở nước ngoài (ghi chú: phí, lệ phí tại cơ quan đại diện Việt Nam ở nước ngoài, không liên quan)",
  "70/2026/TT-BCT · Định mức kiểm toán năng lượng (ghi chú: kiểm toán năng lượng, không phải kiểm toán tài chính; chỉ liên quan nhà máy dùng nhiều năng lượng)",
  "65/2026/TT-BKHCN · Thanh tra, giám sát an toàn bức xạ và hạt nhân",
  "64/2026/TT-BKHCN · Quản lý chất lượng dịch vụ viễn thông",
  "49/2026/TT-BNNMT · Kiểm soát giết mổ và kiểm tra vệ sinh thú y",
  "42/2026/TT-BYT · Tiếp nhận thông tin và quy trình cấp cứu ngoại viện",
  "93/2026/TT-BGDĐT · Chuẩn nghề nghiệp, bổ nhiệm, xếp lương nhà giáo",
  "92/2026/TT-BGDĐT · Công nhận chứng chỉ trong hệ thống giáo dục quốc dân",
  "68/2026/TT-BCT · Tỷ lệ hao hụt xăng dầu",
  "49/2026/QĐ-TTg · Dự án đầu tư dùng công nghệ lạc hậu, gây ô nhiễm",
  "26/2026/TT-BVHTTDL · Bộ chỉ tiêu thống kê công nghiệp văn hóa",
  "361/NQ-CP · Sửa đổi Chương trình hành động của Chính phủ (Nghị quyết 328/NQ-CP)",
  "52/2026/QĐ-TTg · Xử lý nhiễu có hại giữa đài vô tuyến điện kinh tế - xã hội và quốc phòng, an ninh",
  "2154/QĐ-TTg · Đề án nâng cao hiệu quả thiết chế văn hóa, thể thao, không gian công cộng",
  "358/NQ-CP · Chương trình hành động thực hiện Nghị quyết 27-NQ/TW về phát triển các vùng",
  "82/2026/TT-BXD · Công bố vùng nước cảng biển tỉnh Quảng Ngãi",
  "73/CĐ-TTg · Ứng phó mưa lớn, lũ, sạt lở đất khu vực Trung Bộ",
  "2138/QĐ-TTg · Quy trình vận hành liên hồ chứa sông Vu Gia - Thu Bồn",
  "2137/QĐ-TTg · Quy trình vận hành liên hồ chứa sông Trà Khúc",
  "2136/QĐ-TTg · Quy trình vận hành liên hồ chứa sông Ba",
  "2131/QĐ-TTg · Quy trình vận hành liên hồ chứa sông Kôn - Hà Thanh",
  "2129/QĐ-TTg · Kế hoạch phòng, chống thiên tai quốc gia 2026 - 2030",
  "576/TB-VPCP · Kết luận về kết nối Cảng hàng không quốc tế Gia Bình, đường sắt đô thị",
  "574/TB-VPCP · Ý kiến chỉ đạo tại Hội nghị khoa học, công nghệ, đổi mới sáng tạo và chuyển đổi số",
  "402/2026/NĐ-CP · Sửa đổi Nghị định 114/2018 về quản lý an toàn đập, hồ chứa nước",
  "351/NQ-CP · Hồ sơ Đề án điều chỉnh địa giới giữa Hà Nội và Phú Thọ",
  "65/2026/VBHN-NĐ-BTC · Xử phạt vi phạm hành chính trong kinh doanh bảo hiểm",
  "51/2026/TT-BNNMT · Phân cấp quản lý, sử dụng tài sản công của Bộ Nông nghiệp và Môi trường",
  "30/2026/VBHN-TT-BKHCN · Lập dự toán, quản lý, quyết toán chi ngân sách cho khoa học, công nghệ",
  "11281/VPCP-CN · Chiến lược phát triển dịch vụ vận tải và chuyển đổi năng lượng xanh trong giao thông vận tải",
  "11272/VPCP-CN · Đẩy nhanh tiến độ Dự án Cảng hàng không quốc tế Long Thành giai đoạn 1",
  "2116/QĐ-TTg · Định hướng phát triển đô thị thông minh quốc gia 2026 - 2030",
  "2110/QĐ-TTg · Kỷ luật hành chính một Thứ trưởng Bộ Y tế",
  "572/TB-VPCP · Kết luận làm việc với Cần Thơ, Vĩnh Long, Đồng Tháp về mục tiêu tăng trưởng",
  "72/CĐ-TTg · Vụ cháy nhà tạm trường THCS Kim Liên, Hà Nội",
  "64/2026/VBHN-NĐ-BTC · Bảo hiểm bắt buộc trách nhiệm dân sự chủ xe cơ giới, bảo hiểm cháy nổ, bảo hiểm xây dựng (chưa mở đọc, ngoài hai mảng Thuế và Nhân sự: xe giao hàng và kho có thể thuộc diện bảo hiểm bắt buộc)",
  "63/2026/VBHN-NĐ-BTC · Giao nhiệm vụ, đặt hàng, đấu thầu sản phẩm dịch vụ công",
  "20/2026/VBHN-TT-BVHTTDL · Chi tiết một số điều của Luật Du lịch",
  "3228/QĐ-BTC · Tiếp tục có hiệu lực Thông tư 01/2017/TT-BTC về chế độ tài chính với Công ty Quản lý tài sản của các tổ chức tín dụng Việt Nam",
  "401/2026/NĐ-CP · Xử phạt vi phạm hành chính trong lĩnh vực công nghiệp công nghệ số",
  "400/2026/NĐ-CP · Chế độ nghỉ dưỡng, chăm sóc, hỗ trợ tang lễ với sĩ quan Công an nhân dân nghỉ hưu",
  "178/2026/TT-BQP · Tổ chức, hoạt động của Hội thẩm quân nhân và Đoàn Hội thẩm quân nhân Tòa án quân sự",
  "112/2026/VBHN-NĐ-BNNMT · Giảm nhẹ phát thải khí nhà kính và bảo vệ tầng ô-dôn (đã mở đọc, ngoài hai mảng Thuế và Nhân sự: có ngưỡng kiểm kê khí nhà kính và quy định về thiết bị lạnh công suất lớn, xem nếu nhà máy hoặc đội xe lớn)",
  "8012/CT-QLNT · Cục Thuế: thủ tục hành chính mã 1.115132",
  "7955/CT-PC · Cục Thuế: trả lời phản ánh, kiến nghị của độc giả",
  "7944/CT-QLNT · Cục Thuế: tiền sử dụng đất",
  "7942/CT-PC · Cục Thuế: tham gia ý kiến dự thảo văn bản hành chính thuế (ghi chú: công văn xin ý kiến pháp lý về dự thảo văn bản hành chính thuế, nội bộ ngành thuế; chưa mở đọc)",
  "7943/CT-QLNT · Cục Thuế: thuế tài nguyên (đã mở đọc: trả lời một công ty khai thác tài nguyên về sản lượng tính thuế tài nguyên, không liên quan)",
  "7916/CT-QLNT · Cục Thuế: chính sách tiền thuê đất",
  "8482/CT-QLNT · Cục Thuế: chính sách tiền thuê đất",
  "8472/CT-QLNT · Cục Thuế: thuế TNCN, lệ phí trước bạ khi chuyển nhượng bất động sản (đã mở đọc: tổng hợp quy định thuế TNCN và lệ phí trước bạ khi chuyển nhượng bất động sản, gửi các Thuế tỉnh, không liên quan; có dẫn Nghị định 253/2026/NĐ-CP và Thông tư 87/2026/TT-BTC về thuế TNCN hiệu lực 01/07/2026, chưa đưa vào danh sách nền)",
  "8341/CT-QLNT · Cục Thuế: ưu đãi thuế TNDN của một công ty (đã mở đọc)",
  "8340/CT-QLNT · Cục Thuế: ưu đãi thuế TNDN của một công ty (đã mở đọc)",
  "8293/CT-QLNT · Cục Thuế: tiền sử dụng đất",
  "7815/CT-QLNT · Cục Thuế: quản lý thu, nộp khoản thu khác",
  "7683/CT-QLNT · Cục Thuế: chính sách tiền thuê đất",
  "7643/CT-QLNT · Cục Thuế: tiền thuê đất",
  "7639/CT-QLNT · Cục Thuế: trả lời kiến nghị về thuế hộ kinh doanh (đã mở đọc)",
  "7634/CT-QLNT · Cục Thuế: dịch vụ logistics quốc tế thực hiện ở nước ngoài, GTGT và hóa đơn (đã mở đọc)",
  "7611/CT-QLNT · Cục Thuế: tiền sử dụng đất",
  "7610/CT-QLNT · Cục Thuế: tiền thuê đất",
  "7556/CT-PC · Cục Thuế: trả lời phản ánh, kiến nghị của độc giả (bản ảnh quét, chưa đọc)",
  // Thêm 11/11 sau kiểm chéo: văn bản 12/10 đến 31/10 trên Cổng Chính phủ chưa quét lần đầu, và 3003/QĐ-BTC chỉ có trên trang Cục Thuế.
  "66/2026/TT-BKHCN · Sửa đổi, bổ sung một số điều của Thông tư số 11/2015/TT-BKHCN ngày 26 tháng 6 năm 2015 của Bộ trưởng Bộ Khoa học và Công nghệ (đã mở trang 2: xử phạt về sở hữu công nghiệp, tạm giữ tên miền, dành cho pháp chế)",
  "69/2026/TT-BCT · Sửa đổi, bổ sung một số điều của Thông tư số 14/2024/TT-BCT ngày 15 tháng 8 năm 2024 của Bộ trưởng Bộ Công Thương quy định chế độ báo cáo định kỳ về cụm công nghiệp,…",
  "57/2026/TT-NHNN · Quy định về trình tự, thủ tục giám sát hoạt động phòng, chống rửa tiền trong lĩnh vực tiền tệ, hoạt động ngân hàng",
  "561/TB-VPCP · Kết luận của Phó Thủ tướng Thường trực Phạm Gia Túc Chủ tịch Hội đồng thẩm định tại Phiên họp Hội đồng thẩm định Quy hoạch khoáng sản nhóm I thời kỳ 2021-2030, tầm…",
  "47/2026/TT-BNNMT · Quy định chi tiết một số điều của pháp luật về đa dạng sinh học và pháp luật về bảo vệ môi trường",
  "38/CT-TTg · Về tổ chức Phong trào “Toàn dân xây dựng nền quốc phòng vững mạnh, hiện đại\"",
  "2079/QĐ-TTg · Về việc bổ nhiệm giữ chức Thứ trưởng Bộ Y tế",
  "2075/QĐ-TTg · Về việc điều động, bổ nhiệm giữ chức Thứ trưởng Bộ Nông nghiệp và Môi trường",
  "2071/QĐ-TTg · Ban hành Kế hoạch triển khai thực hiện Chỉ thị số 14-CT/TW ngày 22 tháng 9 năm 2026 của Ban Bí thư tăng cường sự lãnh đạo của Đảng đối với công tác người khuyết tật…",
  "2070/QĐ-TTg · Về việc ban hành Quy chế làm việc của Hội đồng Thi đua - Khen thưởng Trung ương",
  "162/2026/TT-BTC · Thông tư số 162/2026/TT-BTC ngày 30/10/2026 của Bộ Tài chính ban hành biểu mẫu thực hiện thủ tục đăng ký tổ hợp tác, hợp tác xã, liên hiệp hợp tác xã, biểu mẫu đăng…",
  "118/2026/VBHN-TT-NHNN · Quy định về tiêu hủy tiền của Ngân hàng Nhà nước Việt Nam",
  "11079/VPCP-CN · điều tra, xử lý sự cố chuyến bay VN34 tại Cộng hòa Liên bang Đức",
  "11074/VPCP-NN · tổ chức Diễn đàn kinh tế hợp tác, hợp tác xã năm 2026",
  "11066/VPCP-CN · rà soát xử lý bất cập trong hoạt động thu phí điện tử đường bộ (đã mở: giao Bộ Xây dựng rà soát thu phí điện tử đường bộ, chưa đổi quy định cho doanh nghiệp)",
  "79/2026/TT-BXD · Hướng dẫn tiêu chí cụ thể phân loại; tiêu chí, điều kiện thành lập, tổ chức lại, giải thể các đơn vị sự nghiệp công lập thuộc ngành, lĩnh vực xây dựng",
  "61/2026/VBHN-NĐ-BTC · Quy định chi tiết thi hành một số điều của Luật Kinh doanh bảo hiểm",
  "46/2026/TT-BNNMT · Quy định Kiến trúc dữ liệu, Khung quản trị, quản lý dữ liệu và Từ điển dữ liệu lĩnh vực giảm nghèo",
  "2069/QĐ-TTg · Phê duyệt Chương trình “Hàng Việt vì người Việt” giai đoạn 2026 - 2030 (đã mở 2 trang đầu: chương trình xúc tiến hàng Việt có bộ nhận diện hàng Việt, tham khảo cho bộ phận kinh doanh, không phải nghĩa vụ kế toán)",
  "161/2026/TT-BTC · Hướng dẫn mẫu biểu báo cáo về cho vay lại vốn vay ODA, vay ưu đãi nước ngoài của Chính phủ",
  "160/2026/TT-BTC · Hướng dẫn việc lập dự toán, quản lý, sử dụng và quyết toán kinh phí bảo đảm cho công tác dẫn độ, công tác chuyển giao người đang chấp hành án phạt tù, công tác tương…",
  "2062/QĐ-TTg · Về việc đưa Công trình thủy lợi đập, hồ chứa nước Ngàn Trươi, tỉnh Hà Tĩnh vào Danh mục công trình quan trọng liên quan đến an ninh quốc gia",
  "2061/QĐ-TTg · Phân công cơ quan chủ trì soạn thảo và thời hạn trình các dự án luật, pháp lệnh, nghị quyết trong Chương trình lập pháp năm 2027",
  "173/2026/TT-BQP · Sửa đổi, bổ sung một số điều của các Thông tư của Bộ trưởng Bộ Quốc phòng về tính tuổi quân; tuyển chọn, tuyển dụng quân nhân chuyên nghiệp, công nhân và viên chức…",
  "159/2026/TT-BTC · Quy định danh mục và thời hạn định kỳ chuyển đổi vị trí công tác đối với công chức, viên chức không giữ chức vụ lãnh đạo, quản lý trực tiếp tiếp xúc và giải quyết…",
  "117/2026/VBHN-NĐ-NHNN · Về quản lý hoạt động kinh doanh vàng",
  "11000/VPCP-CN · phương án đầu tư mở rộng các đoạn tuyến cao tốc Bắc – Nam phía Đông theo phương thức đối tác công tư",
  "78/2026/TT-BXD · Ban hành “Sửa đổi 1:2026 QCVN 72:2025/BGTVT Quy chuẩn kỹ thuật quốc gia về phân cấp và đóng phương tiện thủy nội địa”",
  "63/2026/TT-BKHCN · Công bố chi tiết Danh mục sản phẩm công nghệ số đã qua sử dụng cấm nhập khẩu kèm theo mã số hàng hóa (mã HS)",
  "60/2026/VBHN-NĐ-BTC · Quy định về xử phạt vi phạm hành chính trong lĩnh vực kế hoạch và đầu tư (chưa mở đọc: bản ảnh quét 50 trang)",
  "59/2026/VBHN-NĐ-BTC · Về cơ chế, chính sách hợp tác công tư trong lĩnh vực phát triển khoa học, công nghệ, đổi mới sáng tạo và chuyển đổi số",
  "557/TB-VPCP · Kết luận của Phó Thủ tướng Chính phủ Nguyễn Văn Thắng tại cuộc họp về các kịch bản điều hành giá xăng dầu và điện",
  "554/TB-VPCP · Kết luận của Phó Thủ tướng Chính phủ Lê Tiến Châu tại buổi làm việc với Ban Thường vụ Tỉnh ủy Nghệ An",
  "553/TB-VPCP · Kết luận của Phó Thủ tướng Chính phủ Lê Tiến Châu tại buổi làm việc với tỉnh Quảng Trị",
  "2059/QĐ-TTg · Ban hành Kế hoạch triển khai thi hành Pháp lệnh số 05/2026/UBTVQH16 sửa đổi, bổ sung một số điều của Pháp lệnh Ưu đãi người có công với cách mạng",
  "2058/QĐ-TTg · Về việc chuyển giao Vườn quốc gia Cát Tiên - đơn vị sự nghiệp công lập thuộc Cục Lâm nghiệp và Kiểm lâm, Bộ Nông nghiệp và Môi trường về Ủy ban nhân dân thành phố…",
  "2054/QĐ-TTg · Phê duyệt Kế hoạch cơ cấu lại vốn nhà nước tại doanh nghiệp giai đoạn 2026 - 2030 đối với doanh nghiệp quy định tại khoản 1 Điều 5 Quyết định số 40/2026/QĐ-TTg ngày…",
  "17212/BTC-ĐTPT · thực hiện chế độ báo cáo nhanh theo tuần tình hình phân bổ và giải ngân vốn đầu tư công nguồn ngân sách nhà nước năm 2026 - lũy kế đến hết ngày 22/10/2026",
  "10933/VPCP-CN · điều phối, hỗ trợ nguồn vật liệu xây dựng thông thường giữa các tỉnh, thành phố phục vụ các công trình trọng điểm quốc gia",
  "10927/VPCP-QHĐP · nghiên cứu tiếp thu, giải quyết các kiến nghị của Ủy ban Thường vụ Quốc hội",
  "9/2026/VBHN-NĐ-BTP · Quy định chi tiết một số điều của Luật Đấu giá tài sản số 01/2016/QH14 được sửa đổi, bổ sung một số điều theo Luật số 37/2024/QH15",
  "397/2026/NĐ-CP · Sửa đổi, bổ sung một số điều của Nghị định số 101/2022/NĐ-CP ngày 08 tháng 12 năm 2022 của Chính phủ quy định về điều kiện đầu tư kinh doanh quân trang, quân dụng, vũ…",
  "396/2026/NĐ-CP · Sửa đổi, bổ sung một số điều của Nghị định số 06/2022/NĐ-CP ngày 07 tháng 01 năm 2022 của Chính phủ quy định giảm nhẹ phát thải khí nhà kính và bảo vệ tầng ô-dôn,…",
  "2047/QĐ-TTg · Phê duyệt danh sách thành viên Ban Chỉ đạo quốc gia về tìm kiếm, quy tập và xác định danh tính hài cốt liệt sĩ",
  "15/2026/TT-VKSTC · Hướng dẫn một số điều của Luật Giám định tư pháp trong ngành Kiểm sát nhân dân",
  "136/2026/VBHN-TT-BCT · Ban hành Quy chuẩn kỹ thuật quốc gia đối với sản phẩm khăn giấy và giấy vệ sinh",
  "10/2026/VBHN-TT-BTP · Quy định chi tiết và hướng dẫn thi hành một số điều của Nghị định số 77/2008/NĐ-CP ngày 16 tháng 7 năm 2008 của Chính phủ về tư vấn pháp luật",
  "10852/VPCP-KGVX · cơ chế chuyển tiếp đối với ứng viên thuộc Đề án “Đào tạo, bồi dưỡng nhân lực văn hóa nghệ thuật ở nước ngoài đến năm 2030” và xây dựng Đề án cho giai đoạn tiếp theo",
  "10851/VPCP-KGVX · tổ chức Chương trình nghệ thuật đặc biệt chào mừng Ngày Văn hóa Việt Nam năm 2026",
  "10832/VPCP-QHĐP · kiến nghị của cử tri và Nhân dân gửi đến Kỳ họp thứ 2, Quốc hội Khóa XVI",
  "91/2026/TT-BGDĐT · Ban hành Chương trình bồi dưỡng nghiệp vụ sư phạm cho người có nguyện vọng trở thành giáo viên cơ sở giáo dục phổ thông",
  "395/2026/NĐ-CP · Quy định về hoạt động và quản lý cơ sở trợ giúp xã hội",
  "394/2026/NĐ-CP · Quy định một số nội dung đặc thù về cơ chế quản lý tài chính đối với doanh nghiệp kinh doanh xổ số",
  "336/NQ-CP · Ban hành Chương trình hành động của Chính phủ thực hiện Kết luận số 105-KL/TW, ngày 15 tháng 10 năm 2026 của Ban Chấp hành Trung ương Đảng khóa XIV về thu hút và…",
  "28/2026/TT-BNV · Hướng dẫn xác định, lập danh sách đối tượng tham gia bảo hiểm y tế thuộc phạm vi quản lý nhà nước của Bộ Nội vụ (ghi chú: nhóm đối tượng bảo hiểm y tế do Bộ Nội vụ quản lý, không phải người lao động doanh nghiệp; chưa mở đọc)",
  "2034/QĐ-TTg · Ban hành Kế hoạch thực hiện Kết luận số 107-KL/TW ngày 17 tháng 10 năm 2026 của Bộ Chính trị về hoàn thiện hệ thống vị trí việc làm trong hệ thống chính trị gắn với…",
  "2033/QĐ-TTg · Phê duyệt Chiến lược quốc gia về phát triển trẻ em giai đoạn 2026 - 2035 và tầm nhìn đến năm 2045",
  "166/QĐ-BCĐ · Ban hành Kế hoạch hoạt động của Ban Chỉ đạo rà soát, hoàn thiện hệ thống vị trí việc làm gắn với xây dựng đội ngũ cán bộ và quản lý biên chế thuộc phạm vi quản lý của…",
  "165/QĐ-BCĐ · Ban hành Quy chế tổ chức và hoạt động của Ban Chỉ đạo rà soát, hoàn thiện hệ thống vị trí việc làm gắn với xây dựng đội ngũ cán bộ và quản lý biên chế thuộc phạm vi…",
  "116/2026/VBHN-TT-NHNN · Quy định về thu thập, khai thác, chia sẻ thông tin, báo cáo của Hệ thống thông tin phục vụ công tác giám sát hoạt động quỹ tín dụng nhân dân và tổ chức tài chính vi mô",
  "90/2026/TT-BGDĐT · Quy định tiêu chuẩn, điều kiện, chế độ làm việc, bổ nhiệm và xếp lương đối với nhân sự hỗ trợ giáo dục đại học",
  "545/TB-VPCP · Kết luận của Phó Thủ tướng Thường trực Phạm Gia Túc tại Phiên họp Ủy ban quốc gia về an ninh hàng không và tạo thuận lợi hàng không (Phiên họp lần thứ nhất)",
  "543/TB-VPCP · Kết luận của Phó Thủ tướng Chính phủ Nguyễn Văn Thắng tại buổi làm việc với Lãnh đạo thành phố Quảng Ninh",
  "29/2026/VBHN-TT-BKHCN · Hướng dẫn thực hiện một số điều của Nghị định số 295/2025/NĐ-CP ngày 15 tháng 11 năm 2025 của Chính phủ quy định chi tiết thi hành Luật Viễn thông về hoạt động viễn…",
  "2031/QĐ-TTg · Phê chuẩn kết quả bãi nhiệm chức vụ Phó Chủ tịch Ủy ban nhân dân tỉnh Phú Thọ nhiệm kỳ 2026 - 2031",
  "2030/QĐ-TTg · Về việc kiện toàn thành viên Ủy ban Quốc gia về người cao tuổi Việt Nam",
  "2029/QĐ-TTg · Về việc chuyển giao Khu Liên hợp thể thao quốc gia",
  "127/2026/QĐ-UBND · Quy định về cải tạo, chỉnh trang đối với các khu vực đô thị không bảo đảm hạ tầng giao thông hoặc nguồn nước phục vụ chữa cháy theo quy định của pháp luật, quy chuẩn…",
  "10790/VPCP-CN · tập trung triển khai ngay các giải pháp bảo đảm cung ứng điện giai đoạn 2027 – 2030",
  "8/2026/VBHN-TT-BTP · Hướng dẫn một số điều và biện pháp thi hành Luật Luật sư, Nghị định quy định chi tiết một số điều và biện pháp thi hành Luật Luật sư",
  "28/2026/VBHN-QĐ-BKHCN · Về mã định danh điện tử của các cơ quan, tổ chức phục vụ kết nối, chia sẻ dữ liệu với các bộ, ngành, địa phương",
  "2019/QĐ-TTg · Về việc thành lập Hội đồng thẩm định Quy hoạch khoáng sản nhóm I thời kỳ 2021 - 2030, tầm nhìn đến năm 2050",
  "2018/QĐ-TTg · Phê duyệt điều chỉnh Quy hoạch lâm nghiệp thời kỳ 2021 - 2030, tầm nhìn đến năm 2050",
  "2016/QĐ-TTg · Phê duyệt Quy hoạch chung thành phố Đà Nẵng đến năm 2050, tầm nhìn đến năm 2075",
  "135/VBHN-TT-BCT · Quy định về tạm ứng cho Quỹ bình ổn giá xăng dầu từ nguồn ngân sách nhà nước, trích lập Quỹ bình ổn giá xăng dầu và hoàn trả tạm ứng ngân sách nhà nước",
  "10747/VPCP-CN · hoàn thiện dự thảo Nghị định thay thế Nghị định số 83/2014/NĐ-CP của Chính phủ về kinh doanh xăng dầu và các nghị định sửa đổi, bổ sung Nghị định số 83/2014/NĐ-CP",
  "10744/VPCP-CN · điều phối, hỗ trợ nguồn vật liệu xây dựng thông thường giữa các tỉnh, thành phố phục vụ các công trình trọng điểm quốc gia",
  "99/2026/VBHN-TT-BNNMT · Quy định hồ sơ nghiệp vụ kiểm dịch thực vật",
  "98/2026/VBHN-TT-BNNMT · Quy định trang phục, phù hiệu, cấp hiệu, biển hiệu và thẻ công chức kiểm dịch thực vật",
  "67/2026/TT-BCT · Sửa đổi, bổ sung một số điều của Thông tư số 19/2026/TT-BCT ngày 03 tháng 4 năm 2026 của Bộ trưởng Bộ Công Thương quy định về tạm ứng cho Quỹ bình ổn giá xăng dầu từ…",
  "62/2026/TT-BKHCN · Hướng dẫn xác định vị trí việc làm về chuyển đổi số được hưởng mức hỗ trợ theo quy định tại Nghị định số 179/2025/NĐ-CP ngày 01 tháng 7 năm 2025 của Chính phủ quy…",
  "393/2026/NĐ-CP · Quy định về người lao động nước ngoài làm việc tại Việt Nam (đã mở trang đầu: giấy phép lao động cho người nước ngoài, xem nếu Cozy có lao động nước ngoài)",
  "392/2026/NĐ-CP · Sửa đổi, bổ sung các Nghị định có liên quan đến thủ tục hành chính, điều kiện đầu tư kinh doanh trong lĩnh vực an ninh, trật tự",
  "391/2026/NĐ-CP · Quy định xử phạt vi phạm hành chính trong lĩnh vực kinh doanh đặt cược và trò chơi có thưởng",
  "3829/QĐ-UBND · Bãi bỏ các văn bản quy phạm pháp luật do Ủy ban nhân dân tỉnh (trước sắp xếp) ban hành",
  "37/CT-TTg · Về tăng cường phòng, chống gian lận thi cử, kiểm tra, đánh giá trong giáo dục và đào tạo",
  "2008/QĐ-TTg · Thay đổi thành viên Đoàn đàm phán Chính phủ về kinh tế và thương mại quốc tế",
  "16767/BTC-ĐTPT · thực hiện chế độ báo cáo nhanh theo tuần tình hình phân bổ và giải ngân vốn đầu tư công nguồn ngân sách nhà nước năm 2026 - lũy kế đến hết ngày 15/10/2026",
  "157/2026/TT-BTC · Quy định chế độ báo cáo thống kê phục vụ biên soạn chỉ tiêu thống kê quốc gia, GDP và GRDP",
  "156/2026/TT-BTC · Quy định mức thu, giảm, chế độ thu, nộp phí khai thác và sử dụng thông tin trong Cơ sở dữ liệu tổng hợp quốc gia",
  "100/2026/VBHN-TT-BNNMT · Ban hành Danh mục đối tượng kiểm dịch thực vật của nước Cộng hòa xã hội chủ nghĩa Việt Nam",
  "97/2026/VBHN-TT-BNNMT · Ban hành Quy chuẩn kỹ thuật quốc gia lĩnh vực Thú y",
  "96/2026/VBHN-TT-BNNMT · Ban hành định mức kinh tế - kỹ thuật kiểm tra, nghiệm thu sản phẩm ứng dụng công nghệ thông tin tài nguyên và môi trường",
  "56/VBHN-TT-BTC · Hướng dẫn quản lý tài chính nhà nước đối với nguồn viện trợ không hoàn lại của nước ngoài thuộc nguồn thu ngân sách nhà nước",
  "56/2026/TT-NHNN · Sửa đổi, bổ sung một số điều của Thông tư số 34/2025/TT-NHNN hướng dẫn một số điều của Nghị định số 24/2012/NĐ-CP ngày 03 tháng 4 năm 2012 của Chính phủ về quản lý…",
  "535/TB-VPCP · Kết luận của Thủ tướng Chính phủ Lê Minh Hưng tại Chương trình đối thoại với thanh niên năm 2026",
  "3003/QĐ-BTC · Công bố thủ tục hành chính bị bãi bỏ trong lĩnh vực dịch vụ tài chính thuộc phạm vi chức năng quản lý của Bộ Tài chính",
  "2005/QĐ-TTg · Về việc thành lập Ban Chỉ đạo rà soát, hoàn thiện hệ thống vị trí việc làm gắn với xây dựng đội ngũ cán bộ và quản lý biên chế thuộc phạm vi quản lý của Chính phủ",
  "132/2026/QĐ-UBND · Bãi bỏ Quyết định số 74/2025/QĐ-UBND ngày 19 tháng 8 năm 2025 của Ủy ban nhân dân tỉnh Ninh Bình ban hành Quy định chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức…",
  "10667/VPCP-KGVX · quản lý chất lượng thuốc cổ truyền",
  "27/2026/VBHN-TT-BKHCN · Quy hoạch băng tần 880-915 MHz và 925-960 MHz cho hệ thống thông tin di động mặt đất công cộng IMT của Việt Nam",
  "2001/QĐ-TTg · Ban hành Kế hoạch triển khai thi hành Luật sửa đổi, bổ sung một số điều của Luật Người lao động Việt Nam đi làm việc ở nước ngoài theo hợp đồng (ghi chú: người lao động Việt Nam đi làm việc ở nước ngoài, không liên quan nếu Cozy không đưa lao động đi nước ngoài)",
  "89/2026/TT-BGDĐT · Sửa đổi, bổ sung một số điều của Quy định đánh giá học sinh tiểu học ban hành kèm theo Thông tư số 27/2020/TT-BGDĐT ngày 04 tháng 9 năm 2020 và Quy định về đánh giá…",
  "88/2026/TT-BGDĐT · Sửa đổi, bổ sung một số điều của Quy chế thi chọn học sinh giỏi cấp quốc gia ban hành kèm theo Thông tư số 17/2023/TT-BGDĐT ngày 10 tháng 10 năm 2023 được sửa đổi, bổ…",
  "530/TB-VPCP · Kết luận của Thủ tướng Chính phủ Lê Minh Hưng tại Hội nghị triển khai thực hiện Chương trình mục tiêu quốc gia phát triển văn hóa - xã hội, nông thôn, dân tộc miền…",
  "3914/QĐ-BNNMT · Bãi bỏ một số Thông tư của Bộ trưởng Bộ Nông nghiệp và Môi trường trong lĩnh vực địa chất và khoáng sản",
  "390/2026/NĐ-CP · Sửa đổi, bổ sung một số điều của Nghị định số 24/2012/NĐ-CP ngày 03 tháng 4 năm 2012 của Chính phủ về quản lý hoạt động kinh doanh vàng được sửa đổi, bổ sung bởi Nghị…",
  "1998/QĐ-TTg · Về việc thành lập Hội đồng cấp Nhà nước xét tặng danh hiệu “Nghệ nhân nhân dân”, “Nghệ nhân ưu tú” trong lĩnh vực di sản văn hóa phi vật thể lần thứ Tư",
  "1996/QĐ-TTg · Thành lập Ban Tổ chức Hội nghị Cấp cao Hợp tác Cam-pu-chia - Lào - Mi-an-ma - Việt Nam lần thứ 12 (CLMV 12) và Hội nghị Cấp cao Chiến lược hợp tác kinh tế Ây-oa-đy -…",
  "155/2026/TT-BTC · Quy định tiêu chí phân loại, điều kiện thành lập, tổ chức lại, giải thể đơn vị sự nghiệp công lập thuộc lĩnh vực tài chính",
  "115/2026/VBHN-TT-NHNN · Hướng dẫn về quản lý ngoại hối đối với đầu tư ra nước ngoài trong hoạt động dầu khí",
  "10610/VPCP-PL · hoàn thiện dự thảo Báo cáo của Chính phủ về đánh giá tình hình thi hành Nghị quyết số 206/2025/QH15",
  "03/2026/VBHN-QĐ-UBND · Ban hành Quy chế xét tặng giải thưởng Cố đô về khoa học, công nghệ và đổi mới sáng tạo thành phố Huế",
  "02/2026/VBHN-QĐ-UBND · Ban hành quy định quản lý xây dựng và phát triển cơ sở hạ tầng viễn thông trên địa bàn thành phố Huế",
  "01/2026/VBHN-QĐ-UBND · Ban hành quy trình rà soát đối tượng, quy định đối tượng ưu tiên thực hiện Dự án 1, Dự án 2 Chương trình mục tiêu quốc gia phát triển kinh tế - xã hội vùng đồng bào…",
  "70/CĐ-TTg · Về việc tăng cường các biện pháp quản lý, điều hành giá trong những tháng cuối năm 2026, góp phần kiểm soát lạm phát theo mục tiêu đề ra (đã mở: công điện chỉ đạo quản lý giá, khuyến khích khuyến mại cuối năm, không đặt nghĩa vụ mới)",
  "61/2026/TT-BKHCN · Quy định cấu trúc, bố cục, yêu cầu kỹ thuật cho cổng thông tin điện tử và trang thông tin điện tử",
  "528/TB-VPCP · Kết luận của Phó Thủ tướng Chính phủ Nguyễn Văn Thắng, Trưởng Ban Chỉ đạo điều hành giá tại cuộc họp Ban Chỉ đạo điều hành giá về kết quả công tác quản lý, điều hành…",
  "2965/QĐ-BTC · Về việc công bố 04 Thông tư của Bộ trưởng Bộ Tài chính tiếp tục có hiệu lực (đã mở đọc: 2 thông tư về công ty mua bán nợ DATC, 2 thông tư về xử lý nợ khi doanh nghiệp nhà nước tái cơ cấu, chuyển đổi sở hữu; không liên quan nếu Cozy là doanh nghiệp tư nhân)",
  "26/2026/TT-BNV · Quy định về tạo lập dữ liệu và quản lý, sử dụng cơ sở dữ liệu về người có công với cách mạng",
  "1989/QĐ-TTg · Về việc sửa đổi, bổ sung một số điều của Quyết định số 460/QĐ-TTg ngày 14 tháng 4 năm 2022 của Thủ tướng Chính phủ phê duyệt Chiến lược nợ công đến năm 2030",
  "16437/BTC-ĐTPT · thực hiện chế độ báo cáo nhanh theo tuần tình hình phân bổ và giải ngân vốn đầu tư công nguồn ngân sách nhà nước năm 2026 - lũy kế đến hết ngày 08/10/2026",
  "154/2026/TT-BTC · Sửa đổi, bổ sung một số điều của Thông tư số 80/2019/TT-BTC ngày 15 tháng 11 năm 2019 của Bộ trưởng Bộ Tài chính hướng dẫn thủ tục hải quan, quản lý thuế, phí và lệ… (ghi chú: thủ tục hải quan, thuế, phí đối với hàng thương mại biên giới theo Nghị định 14/2018, không liên quan nếu Cozy không buôn bán qua biên giới)",
  "60/2026/VBHN-NĐ-BQP · Quy định chi tiết một số điều của Luật Biên giới quốc gia",
  "389/2026/NĐ-CP · Quy định về xử phạt vi phạm hành chính trong lĩnh vực kinh doanh xổ số",
  "114/2026/VBHN-TT-NHNN · Quy định các giới hạn, tỷ lệ bảo đảm an toàn trong hoạt động của ngân hàng, chi nhánh ngân hàng nước ngoài",
  "95/2026/VBHN-TT-BNNMT · Hướng dẫn tiêu chí xác định vùng sản xuất trồng trọt tập trung đủ điều kiện an toàn thực phẩm (ghi chú: tiêu chí vùng trồng trọt tập trung đủ điều kiện an toàn thực phẩm của ngành nông nghiệp, không phải cơ sở sản xuất đồ uống)",
  "60/2026/TT-BKHCN · Quy định về yêu cầu, tính năng kỹ thuật của Hệ thống thông tin giải quyết thủ tục hành chính, hướng dẫn việc đo lường, thống kê, đánh giá chất lượng của Hệ thống…",
  "524/TB-VPCP · Kết luận của Phó Thủ tướng Chính phủ Phạm Thị Thanh Trà tại Hội nghị trực tuyến toàn quốc quán triệt triển khai Ngày Văn hóa Việt Nam gắn với Ngày hội Đại đoàn kết…",
  "523/TB-VPCP · Kết luận của Phó Thủ tướng Chính phủ tại cuộc họp về tiến độ sắp xếp các cơ sở giáo dục mầm non, giáo dục phổ thông; tình hình, tiến độ triển khai xây dựng và vận…",
  "388/2026/NĐ-CP · Sửa đổi, bổ sung một số điều của Nghị định số 112/2017/NĐ-CP ngày 06 tháng 10 năm 2017 của Chính phủ quy định về chế độ, chính sách đối với thanh niên xung phong cơ…",
  "1978/QĐ-TTg · Về việc ban hành Danh mục bí mật nhà nước của Quốc hội, cơ quan của Quốc hội, Văn phòng Quốc hội và Đoàn đại biểu Quốc hội",
  "1976/QĐ-TTg · Phê duyệt Chiến lược quốc gia phát triển nền y học cổ truyền Việt Nam đến năm 2030, tầm nhìn đến năm 2045",
  "1970/QĐ-TTg · Về việc thành lập Ban Chỉ đạo Đề án xây dựng Nghị quyết thay thế Nghị quyết số 39-NQ/TW ngày 15 tháng 01 năm 2019 của Bộ Chính trị về nâng cao hiệu quả quản lý, khai…",
  "1969/QĐ-TTg · Phê duyệt “Đề án thí điểm triển khai dịch vụ công qua mạng bưu chính công cộng tại thành phố Hà Nội, thành phố Huế và tỉnh Gia Lai\"",
  "113/2026/VBHN-TT-NHNN · Quy định về hoạt động tư vấn của tổ chức tín dụng, chi nhánh ngân hàng nước ngoài",
  "94/2026/VBHN-TT-BNNMT · Ban hành Quy định kỹ thuật và Định mức kinh tế - kỹ thuật về công tác thu nhận, lưu trữ, bảo quản và cung cấp thông tin, dữ liệu tài nguyên và môi trường",
  "93/2026/VBHN-TT-BNNMT · Ban hành Quy trình và Định mức kinh tế - kỹ thuật xây dựng cơ sở dữ liệu tài nguyên và môi trường",
  "92/2026/VBHN-TT-BNNMT · Quy định thẩm định, kiểm tra và nghiệm thu dự án ứng dụng công nghệ thông tin tài nguyên và môi trường",
  "55/2026/VBHN-NĐ-BTC · Quy định về xử phạt vi phạm hành chính trong lĩnh vực thống kê",
  "55/2026/TT-NHNN · Sửa đổi, bổ sung một số điều của Thông tư số 18/2025/TT-NHNN quy định về thu thập, khai thác, chia sẻ thông tin, báo cáo của Hệ thống thông tin phục vụ công tác giám…",
  "54/2026/VBHN-TT-BTC · Quy định thủ tục hải quan đối với thư, gói kiện hàng hóa xuất khẩu, nhập khẩu gửi qua dịch vụ bưu chính của doanh nghiệp được chỉ định",
  "522/TB-VPCP · Kết luận của Phó Thủ tướng Chính phủ Lê Tiến Châu tại cuộc họp về tình hình, tiến độ thực hiện tổng rà soát hệ thống văn bản quy phạm pháp luật",
  "41/2026/TT-BYT · Hướng dẫn tổ chức diễn đàn trẻ em",
  "387/2026/NĐ-CP · Quy định nội dung, cơ chế, chính sách thực hiện Chương trình mục tiêu quốc gia phát triển văn hóa - xã hội, nông thôn, dân tộc và miền núi giai đoạn 2026 - 2035",
  "386/2026/NĐ-CP · Quy định cơ chế đột phá phát triển cho hoạt động sáng tạo, khai thác dữ liệu quốc gia; hoạt động sáng tạo, khai thác dữ liệu tại Trung tâm Sáng tạo, khai thác dữ liệu…",
  "36/CT-TTg · Về việc tăng cường công tác thi hành án dân sự trong tình hình mới",
  "325/NQ-CP · Về việc miễn thị thực cho công dân nước Cộng hòa nhân dân Trung Hoa mang hộ chiếu phổ thông có giá trị của nước Cộng hòa nhân dân Trung Hoa đi du lịch theo đoàn đến…",
  "1966/QĐ-TTg · Về việc thành lập Ban Chỉ đạo Trung ương thực hiện Chương trình mục tiêu quốc gia phát triển văn hóa - xã hội, nông thôn, dân tộc và miền núi giai đoạn 2026- 2035",
  "1965/QĐ-TTg · Phê duyệt Đề án “Hệ thống học liệu số quốc gia đối với giáo dục phổ thông\"",
  "1964/QĐ-TTg · Về việc ban hành Chỉ số bảo đảm an ninh mạng",
  "153/2026/TT-BTC · Hướng dẫn về chế độ tài chính đối với chương trình, dự án tài chính vi mô của tổ chức chính trị - xã hội, tổ chức phi chính phủ",
  "112/2026/VBHN-TT-NHNN · Hướng dẫn giao dịch ngoại tệ giữa Ngân hàng Nhà nước Việt Nam và tổ chức tín dụng được phép hoạt động ngoại hối",
  "536/TB-VPCP · Kết luận của Phó Thủ tướng Chính phủ Phạm Thị Thanh Trà tại Phiên họp thứ Nhất của Ban Chỉ đạo rà soát, hoàn thiện hệ thống vị trí việc làm gắn với xây dựng đội ngũ cán bộ…"
];


// Gắn mảng và nhãn cho các mốc (dùng ở KPI đầu màn Đang hiệu lực).
MOC[0].area = "thue"; MOC[0].nhan = "Hết hạn";
MOC[1].area = "nhansu"; MOC[1].nhan = "Bắt đầu áp dụng";
MOC[2].area = "thue"; MOC[2].nhan = "Bắt đầu áp dụng";

export const MUC = { cao: ["m-do", "Mức cao"], vua: ["m-cam", "Mức vừa"], thap: ["m-tt", "Mức thấp"], chua: ["m-vang", "Chưa đọc được"] };
