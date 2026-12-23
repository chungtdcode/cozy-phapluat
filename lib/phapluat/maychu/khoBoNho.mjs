// Nơi lưu trong BỘ NHỚ — chỉ cho bộ kiểm và chạy local (PHAPLUAT_KHO=nho, nhánh này chết khi NODE_ENV=production, xem kho.mjs).
// Cùng giao diện với khoGcs.mjs: doc() / ghi(doc, ver). `ver` tăng 1 mỗi lần ghi; ghi với ver cũ → false, không ghi gì.
//
// treMs > 0 giả lập độ trễ mạng của GCS thật để thử các cửa sổ chạy đua (kho bộ nhớ không trễ nên chúng không bao giờ lộ ra):
//  - doc(): chụp trạng thái NGAY, trả về SAU treMs (lúc trả về dữ liệu có thể đã cũ, như đường mạng thật);
//  - ghi(): chờ treMs rồi so ver và ghi trong CÙNG một nhịp (không có await giữa so và ghi nên vẫn nguyên tử).
export function taoKhoBoNho(dau = null, { treMs = 0 } = {}) {
  let noiDung = dau === null ? null : JSON.stringify(dau);
  let ver = dau === null ? 0 : 1;
  const tre = () => (treMs > 0 ? new Promise((r) => setTimeout(r, treMs)) : null);
  return {
    async doc() {
      const chup = { doc: noiDung === null ? null : JSON.parse(noiDung), ver };
      const t = tre();
      if (t) await t;
      return chup;
    },
    async ghi(doc, verDoc) {
      const t = tre();
      if (t) await t;
      if (verDoc !== ver) return false;
      noiDung = JSON.stringify(doc);
      ver += 1;
      return true;
    },
  };
}
