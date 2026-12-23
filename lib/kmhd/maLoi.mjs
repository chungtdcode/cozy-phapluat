// Mã lỗi 6 ký tự của tab kmhd — MỘT cách sinh cho cả máy chủ (maychu/loi.mjs), giao diện (ui/index.js) và vỏ
// KmhdPanel (RaoLoi). Không import gì: KmhdPanel nằm trong gói đầu của trang "/", kéo thêm module nào ở đây là
// phình First Load JS (tiêu chí ≤ M0 + 3 KB, Bước 4).
//
// Bỏ 0/O và 1/I/L cho dễ đọc qua điện thoại: người dùng đọc mã này cho quản trị để tìm dòng log máy chủ.
// Soát Bước 6 (C9): trước đây có 3 cách sinh, RaoLoi dùng Math.random().toString(36) nên ra cả 0/O/1/I/L.
export const KY_TU_MA_LOI = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function maLoi() {
  const a = new Uint8Array(6);
  try {
    globalThis.crypto.getRandomValues(a);
  } catch {
    for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
  }
  return [...a].map((x) => KY_TU_MA_LOI[x % KY_TU_MA_LOI.length]).join('');
}
