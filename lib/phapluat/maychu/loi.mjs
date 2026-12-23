// Trả lời lỗi của mọi route /api/phapluat/* — THUẦN (không import Next/GCS). Cùng ý với lib/kmhd/maychu/loi.mjs: người dùng chỉ thấy
// một câu dễ hiểu + mã 6 ký tự; chữ gốc của lỗi (tên bucket, đường dẫn, thông báo thư viện) nằm trong log máy chủ, tìm lại bằng đúng mã đó.
import { maLoi } from '../../kmhd/maLoi.mjs';

export const loi = (status, error, them = {}) => ({ status, json: { error, ...them } });

/** Hai người ghi chen nhau quá số lần thử, hoặc tệp bị ghi đè liên tục giữa hai lệnh đọc: người dùng chỉ cần bấm lại. */
export class XungDot extends Error {
  constructor() { super('xung-dot'); this.name = 'XungDot'; }
}

/**
 * Lỗi bất kỳ → { status, json }. ghiLog thay được để bộ kiểm đọc lại log.
 * 429 / 503 của nơi lưu (GCS giới hạn khoảng MỘT lần ghi mỗi giây cho MỘT tên đối tượng; lỗi lọt qua phần tự thử lại của thư viện) → 503 "đang bận,
 * bấm lưu lại"; còn lại 500 kèm mã. Cả hai đều ghi chữ gốc vào log máy chủ, người dùng chỉ thấy câu chung + mã.
 */
export function phanHoiLoi(e, noi, ghiLog = console.error) {
  const ma = maLoi();
  ghiLog(`[phapluat ${ma}] ${noi}`, e);
  if (e && (e.code === 429 || e.code === 503)) return loi(503, `Nơi lưu đang bận. Bạn bấm lưu lại sau vài giây (mã ${ma}).`);
  return loi(500, `Lỗi máy chủ (mã ${ma}). Bạn thử lại; nếu lặp lại, gửi mã này cho quản trị.`);
}

/** Dùng trong route: `catch (e) { return traLoi(res, e, 'phapluat/viec'); }` */
export function traLoi(res, e, noi) {
  const { status, json } = phanHoiLoi(e, noi);
  return res.status(status).json(json);
}

/** POST mà Content-Type không phải JSON → 415 (thêm một lớp chống CSRF ngoài cookie phiên). Trả null nếu cho qua. */
export function chan415(method, contentType) {
  if (String(method || '').toUpperCase() !== 'POST') return null;
  const ct = String(contentType || '').split(';')[0].trim().toLowerCase();
  if (ct === 'application/json') return null;
  return loi(415, 'Máy chủ chỉ nhận dữ liệu JSON. Bạn tải lại trang (Ctrl+F5) rồi thử lại.');
}
