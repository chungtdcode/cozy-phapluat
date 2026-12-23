// Kiểm và làm sạch dữ liệu người dùng gửi lên cho phần LƯU THẬT của tab ⚖️ Pháp luật. THUẦN: không import Next, GCS hay BigQuery,
// bộ kiểm (lib/phapluat/maychu/test.mjs) gọi thẳng được.
//
// Nguyên tắc: máy chủ CHỈ nhận việc và phiếu có thật trong dữ liệu tĩnh (duLieu.mjs) — người gọi không tạo được khoá mới nên tệp lưu
// không phình theo ý người gọi. Chữ tự do duy nhất là tên người phụ trách (≤ 60 ký tự, đã bỏ ký tự điều khiển và ký tự vô hình).
import { NEWS } from '../duLieu.mjs';

export const TRANG_THAI = ['chua', 'dang', 'xong', 'khong'];
export const TOI_DA_TEN = 60;
const NAM_THAP = 2020;
const NAM_CAO = 2100;
const BIET_VIEC = ['the', 'viec', 'nguoi', 'han', 'tt'];
const BIET_DUYET = ['the', 'duyet', 'hash'];
const HASH = /^[0-9a-f]{8}$/;

const co = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const laDoiTuong = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

// Dùng thuộc tính Unicode (không viết dấu thoát u trong tệp: công cụ ghi tệp giải mã chúng thành ký tự thật, xem scripts/kiem-ky-tu-la.js).
// Bỏ: điều khiển (Cc), định dạng / đổi chiều chữ / vô hình (Cf), nửa thay thế (Cs), dùng riêng (Co), chưa gán (Cn), tách dòng / đoạn (Zl, Zp).
const BO = /[\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Cn}\p{Zl}\p{Zp}]/u;
const KHOANG = /\p{Zs}/u;
const CO_CHU_SO = /[\p{L}\p{N}]/u;
// Trông như trống nhưng không thuộc các loại trên: chữ Hangul độn, ô chấm nổi trống, dấu nối chữ ghép, bộ chọn biến thể.
function tronGia(c) {
  return c === 0x115f || c === 0x1160 || c === 0x3164 || c === 0xffa0 || c === 0x2800 || c === 0x34f || c === 0x17b4 || c === 0x17b5
    || (c >= 0xfe00 && c <= 0xfe0f) || (c >= 0xe0100 && c <= 0xe01ef);
}

/**
 * Tên người phụ trách → chữ sạch: chuẩn NFC, tab / xuống dòng / mọi khoảng trắng Unicode thành một dấu cách, bỏ ký tự điều khiển + vô hình +
 * đổi chiều chữ + ký tự trông như trống, gộp khoảng trắng, cắt hai đầu. Không có chữ hay số nhìn thấy được thì coi như rỗng (= xoá tên).
 * Không phải chữ, hoặc dài bất thường (>400) → null (nơi gọi báo lỗi).
 */
export function lamSachTen(s) {
  if (typeof s !== 'string' || s.length > 400) return null;
  let r = '';
  for (const ch of s.normalize('NFC')) {
    const c = ch.codePointAt(0);
    if (c === 9 || c === 10 || c === 13 || KHOANG.test(ch)) r += ' ';
    else if (!BO.test(ch) && !tronGia(c)) r += ch;
  }
  r = r.replace(/\s+/g, ' ').trim();
  return CO_CHU_SO.test(r) ? r : '';
}

/** "YYYY-MM-DD" là ngày có thật trong lịch (không nhận 2026-02-30), năm 2020 đến 2100. */
export function ngayHopLe(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  if (y < NAM_THAP || y > NAM_CAO) return false;
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

/** Khoá lưu của một việc: "<id thẻ>/<id việc>". */
export const khoaViec = (the, viec) => `${the}/${viec}`;

/** Mọi việc THẬT (bỏ ghi chú note:true) của các thẻ → [{ the, viec, khoa }]. */
export function dsViecThat(news = NEWS) {
  const ds = [];
  for (const n of news) for (const v of n.viec) if (!v.note) ds.push({ the: n.id, viec: v.id, khoa: khoaViec(n.id, v.id) });
  return ds;
}

function khongBietKhoa(body, biet) {
  return Object.keys(body).filter((k) => !biet.includes(k));
}

/**
 * Thân POST /api/phapluat/viec → { the, viec, khoa, patch } hoặc { loi }. patch chỉ có các trường được gửi:
 * nguoi (chữ, '' = bỏ giao), han ('YYYY-MM-DD' hoặc '' = bỏ hạn), tt (chua|dang|xong|khong).
 */
export function kiemViec(body, news = NEWS) {
  if (!laDoiTuong(body)) return { loi: 'Dữ liệu gửi lên không đúng dạng.' };
  const la = khongBietKhoa(body, BIET_VIEC);
  if (la.length) return { loi: `Có trường không nhận: ${la.slice(0, 3).join(', ').slice(0, 60)}.` };
  const { the, viec } = body;
  if (typeof the !== 'string' || typeof viec !== 'string') return { loi: 'Thiếu mã phiếu hoặc mã việc.' };
  const n = news.find((x) => x.id === the);
  const v = n && n.viec.find((x) => x.id === viec);
  if (!v || v.note) return { loi: 'Không có việc này trong phiếu (hoặc đó chỉ là ghi chú).' };
  const patch = {};
  if (co(body, 'nguoi')) {
    const ten = lamSachTen(body.nguoi);
    if (ten === null) return { loi: 'Tên người phụ trách phải là chữ, không quá dài.' };
    if (ten.length > TOI_DA_TEN) return { loi: `Tên người phụ trách tối đa ${TOI_DA_TEN} ký tự.` };
    patch.nguoi = ten;
  }
  if (co(body, 'han')) {
    if (body.han !== '' && !ngayHopLe(body.han)) return { loi: 'Hạn phải là ngày có thật, dạng năm-tháng-ngày (ví dụ 2026-12-15).' };
    patch.han = body.han;
  }
  if (co(body, 'tt')) {
    if (!TRANG_THAI.includes(body.tt)) return { loi: 'Trạng thái không hợp lệ.' };
    patch.tt = body.tt;
  }
  if (!Object.keys(patch).length) return { loi: 'Không có gì để lưu.' };
  return { the, viec, khoa: khoaViec(the, viec), patch };
}

/**
 * Thân POST /api/phapluat/duyet → { the, duyet, hash? } hoặc { loi }. Duyệt (duyet:true) PHẢI kèm hash = dấu vân tay nội dung phiếu mà người duyệt
 * đang đọc (bam.mjs), để máy chủ biết họ duyệt đúng bản nào (xem xuLyDuyet); bỏ duyệt (duyet:false) không cần.
 */
export function kiemDuyet(body, news = NEWS) {
  if (!laDoiTuong(body)) return { loi: 'Dữ liệu gửi lên không đúng dạng.' };
  const la = khongBietKhoa(body, BIET_DUYET);
  if (la.length) return { loi: `Có trường không nhận: ${la.slice(0, 3).join(', ').slice(0, 60)}.` };
  if (typeof body.the !== 'string' || !news.some((x) => x.id === body.the)) return { loi: 'Không có phiếu này.' };
  if (typeof body.duyet !== 'boolean') return { loi: 'Thiếu lựa chọn duyệt hoặc bỏ duyệt.' };
  if (co(body, 'hash') && (typeof body.hash !== 'string' || !HASH.test(body.hash))) return { loi: 'Dấu vân tay nội dung phiếu sai dạng.' };
  if (body.duyet && !co(body, 'hash')) return { loi: 'Thiếu dấu vân tay nội dung phiếu. Bạn tải lại trang (Ctrl+F5) rồi duyệt lại.' };
  return body.duyet ? { the: body.the, duyet: true, hash: body.hash } : { the: body.the, duyet: false };
}
