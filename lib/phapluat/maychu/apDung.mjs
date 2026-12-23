// Tab ⚖️ Pháp luật — "Áp dụng cho ECO": với MỖI văn bản trong "Cập nhật mới" và MỖI chủ đề, AI ghi văn bản đó áp dụng cho ECO trực tiếp, gián tiếp, không, hay chưa rõ,
// vì sao, dựa vào dòng nào của Hồ sơ ECO, và việc cần làm trên từng hệ thống (DMS, ASIA, hóa đơn, hạch toán, kê khai, hợp đồng, nhân sự).
//
// NỘI BỘ: câu chữ nhắc hệ thống, quy trình, con số của ECO (hồ sơ ECO), nên TUYỆT ĐỐI KHÔNG nằm trong dữ liệu tĩnh (lib/phapluat/duLieu.mjs; tệp đó và mọi tệp JS của tab tải được
// KHÔNG cần đăng nhập). Nằm trong MỘT tệp JSON ở kho tệp Google riêng tư (phapluat/ap-dung-eco.json, cùng bucket với Hồ sơ ECO), chỉ ra khỏi máy chủ qua
// GET /api/phapluat/apdung (đăng nhập + quyền tab). Nội dung do script scripts/phapluat-nap-ap-dung-eco.mjs nạp từ một tệp JSON NGOÀI git; chị Quỳnh sửa Hồ sơ ECO thì chấm lại đúng
// những mục có `dua_tren` trỏ tới dòng hồ sơ đã đổi.
//
// THUẦN với `kho` truyền vào (cùng giao diện doc()/ghi() của khoGcs.mjs / khoBoNho.mjs), bộ kiểm gọi thẳng được.
import { chuSach } from './quetBaoCao.mjs';

export const DUONG_AP_DUNG = 'phapluat/ap-dung-eco.json';
export const PHIEN_AP_DUNG = 1;
export const TOI_DA_MUC_AD = 60; // số văn bản + chủ đề
export const TOI_DA_LY = 6;
export const TOI_DA_DUA_TREN = 8;
export const TOI_DA_XN_AD = 5;
export const TOI_DA_HD = 8;

/** Mức áp dụng cho ECO. chua_ro = còn phụ thuộc một dòng Hồ sơ ECO chưa được xác nhận (trung thực hơn là đoán trực tiếp hay gián tiếp). */
export const MUC_AP_DUNG = ['truc_tiep', 'gian_tiep', 'khong', 'chua_ro'];
/** Hệ thống / bộ phận việc rơi vào. Tên lạ → 'Khác'. */
export const HE_THONG = ['DMS', 'ASIA', 'Hóa đơn', 'Hạch toán', 'Kê khai', 'Hợp đồng', 'Nhân sự', 'Khác'];

const ID_OK = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DUA_TREN_OK = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/;
const ngayDay = (x) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(`${x}T00:00:00Z`)) && new Date(`${x}T00:00:00Z`).toISOString().startsWith(x) ? x : '');
const mangChu = (x, toiDaMuc, toiDaDai) => (Array.isArray(x) ? x.map((s) => chuSach(s, toiDaDai)).filter(Boolean).slice(0, toiDaMuc) : []);

function viecSach(h) {
  if (!h || typeof h !== 'object') return null;
  const text = chuSach(h.text, 700);
  if (!text) return null;
  const he = typeof h.he === 'string' && HE_THONG.includes(h.he) ? h.he : 'Khác';
  return { he, text, xn: chuSach(h.xn, 400) };
}

function mucSach(m, daCo) {
  if (!m || typeof m !== 'object' || typeof m.id !== 'string' || !ID_OK.test(m.id) || m.id.length > 40 || daCo.has(m.id)) return null;
  if (typeof m.ap !== 'string' || !MUC_AP_DUNG.includes(m.ap)) return null;
  const tom = chuSach(m.tom, 500);
  if (!tom) return null;
  daCo.add(m.id);
  const duaTren = [];
  for (const x of Array.isArray(m.dua_tren) ? m.dua_tren : []) {
    if (typeof x === 'string' && x.length <= 80 && DUA_TREN_OK.test(x) && !duaTren.includes(x)) duaTren.push(x);
    if (duaTren.length >= TOI_DA_DUA_TREN) break;
  }
  return {
    id: m.id,
    ap: m.ap,
    tom,
    ly: mangChu(m.ly, TOI_DA_LY, 600),
    dua_tren: duaTren,
    xn: mangChu(m.xn, TOI_DA_XN_AD, 500),
    hd: (Array.isArray(m.hd) ? m.hd : []).slice(0, TOI_DA_HD).map(viecSach).filter(Boolean),
  };
}

/** Tệp thô (đã JSON.parse) → { ok: true, ap_dung } | { ok: false, ly_do }. Mọi chữ được làm sạch và cắt độ dài; trường lạ bị bỏ; mục sai dạng/trùng id bị bỏ; số mục có trần. */
export function lamSachApDung(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, ly_do: 'Tệp không phải một đối tượng.' };
  if (raw.v !== PHIEN_AP_DUNG) return { ok: false, ly_do: 'Tệp có phiên bản lạ.' };
  const daCo = new Set();
  const muc = (Array.isArray(raw.muc) ? raw.muc : []).slice(0, TOI_DA_MUC_AD).map((m) => mucSach(m, daCo)).filter(Boolean);
  if (!muc.length) return { ok: false, ly_do: 'Không có mục nào dùng được.' };
  return { ok: true, ap_dung: { v: PHIEN_AP_DUNG, capNhat: ngayDay(raw.capNhat), ghi: chuSach(raw.ghi, 600), muc } };
}

/**
 * Kiểm CHÉO (dùng ở script nạp, không dùng ở route): mọi `id` phải là id THẬT của một văn bản "Cập nhật mới" hoặc chủ đề; mọi `dua_tren` phải trỏ tới một phần (hoặc "phần/mục") có THẬT
 * trong Hồ sơ ECO; mức `truc_tiep`/`gian_tiep` (kết luận "có áp dụng") phải có ít nhất một `dua_tren` (tránh kết luận không có căn cứ trong hồ sơ); mức khác `khong` phải có ít nhất một dòng hd hoặc xn;
 * mức `chua_ro` phải nói rõ cần xác nhận gì (xn) nhưng KHÔNG bắt buộc dua_tren (văn bản chưa đọc được thì không có dòng hồ sơ nào để trỏ tới).
 * @param {{muc: Array}} apDung đã làm sạch
 * @param {Set<string>} idVanBan  id NEWS + THEMES
 * @param {{phan: Array}} hoSo    đã làm sạch (lamSachHoSo(...).ho_so)
 * @returns {string[]} danh sách lỗi (rỗng = tốt)
 */
export function kiemCheoApDung(apDung, idVanBan, hoSo) {
  const loi = [];
  const phanMuc = new Set();
  for (const p of hoSo.phan) { phanMuc.add(p.id); for (const m of p.muc) if (m.id) phanMuc.add(`${p.id}/${m.id}`); }
  for (const m of apDung.muc) {
    if (!idVanBan.has(m.id)) loi.push(`${m.id}: không phải id của văn bản hay chủ đề nào trong tab`);
    for (const d of m.dua_tren) if (!phanMuc.has(d)) loi.push(`${m.id}: dua_tren "${d}" không có trong Hồ sơ ECO`);
    if ((m.ap === 'truc_tiep' || m.ap === 'gian_tiep') && !m.dua_tren.length) loi.push(`${m.id}: mức ${m.ap} mà không có dua_tren`);
    if (m.ap !== 'khong' && !m.hd.length && !m.xn.length) loi.push(`${m.id}: mức ${m.ap} mà không có việc theo hệ thống và không có chỗ cần xác nhận`);
    if (m.ap === 'chua_ro' && !m.xn.length) loi.push(`${m.id}: mức chua_ro mà không nói cần xác nhận gì`);
  }
  return loi;
}

/**
 * Chỗ chữ hoặc danh sách bị CẮT khi làm sạch (vượt độ dài hay số lượng tối đa). Dùng ở script nạp: người soạn phải rút gọn, không để cắt cụt giữa câu rồi đăng lên.
 * @param {object} raw tệp thô (đã JSON.parse)  @param {{muc: Array}} apDung bản đã làm sạch
 * @returns {string[]} ví dụ ["nd-399-2026: tom", "cv-7888: hd[2].text", "cv-7888: ly còn 7 ý, chỉ giữ 6"]
 */
export function chuBiCat(raw, apDung) {
  const cat = [];
  const goc = (x) => chuSach(x, 100000);
  const rawMuc = Array.isArray(raw && raw.muc) ? raw.muc : [];
  const ds = (arr) => (Array.isArray(arr) ? arr.map(goc).filter(Boolean) : []);
  for (const m of apDung.muc) {
    const r = rawMuc.find((x) => x && x.id === m.id);
    if (!r) continue;
    if (goc(r.tom) !== m.tom) cat.push(`${m.id}: tom`);
    for (const [ten, tro] of [['ly', m.ly], ['xn', m.xn]]) {
      const g = ds(r[ten]);
      if (g.length > tro.length) cat.push(`${m.id}: ${ten} còn ${g.length} ý, chỉ giữ ${tro.length}`);
      g.slice(0, tro.length).forEach((s, i) => { if (s !== tro[i]) cat.push(`${m.id}: ${ten}[${i}]`); });
    }
    const hd = (Array.isArray(r.hd) ? r.hd : []).filter((h) => h && typeof h === 'object' && goc(h.text));
    if (hd.length > m.hd.length) cat.push(`${m.id}: hd còn ${hd.length} việc, chỉ giữ ${m.hd.length}`);
    hd.slice(0, m.hd.length).forEach((h, i) => {
      if (goc(h.text) !== m.hd[i].text) cat.push(`${m.id}: hd[${i}].text`);
      if (goc(h.xn) !== m.hd[i].xn) cat.push(`${m.id}: hd[${i}].xn`);
    });
    const dt = (Array.isArray(r.dua_tren) ? r.dua_tren : []).filter((x) => typeof x === 'string' && x.length <= 80 && DUA_TREN_OK.test(x));
    if (new Set(dt).size > m.dua_tren.length) cat.push(`${m.id}: dua_tren còn ${new Set(dt).size}, chỉ giữ ${m.dua_tren.length}`);
  }
  if (goc(raw && raw.ghi) !== apDung.ghi) cat.push('ghi');
  return cat;
}

/**
 * GET → { ok: true, coApDung: false, ly_do: 'chua_bat' | 'chua_co' | 'khong_doc_duoc' | 'loi_dinh_dang' }  (giao diện KHÔNG vẽ khối "Áp dụng cho ECO")
 *     | { ok: true, coApDung: true, ap_dung }
 * Mọi lỗi của kho tệp chỉ vào log máy chủ; người dùng chỉ thấy câu chung (không rò tên bucket, đường dẫn, khoá).
 * @param {{kho: null | {doc: Function}}} yc
 */
export async function xuLyApDung({ kho }) {
  if (!kho) return { status: 200, json: { ok: true, coApDung: false, ly_do: 'chua_bat' } };
  let d;
  try { d = await kho.doc(); } catch (e) {
    console.error('phapluat/apdung: đọc kho tệp hỏng', String((e && e.message) || e).slice(0, 200));
    return { status: 200, json: { ok: true, coApDung: false, ly_do: 'khong_doc_duoc' } };
  }
  if (!d || d.doc === null || d.doc === undefined) return { status: 200, json: { ok: true, coApDung: false, ly_do: 'chua_co' } };
  let r;
  try { r = lamSachApDung(d.doc); } catch (e) { console.error('phapluat/apdung: làm sạch ném lỗi', String((e && e.message) || e).slice(0, 150)); r = { ok: false, ly_do: 'làm sạch ném lỗi' }; }
  if (!r.ok) {
    console.error('phapluat/apdung: tệp không dùng được:', r.ly_do);
    return { status: 200, json: { ok: true, coApDung: false, ly_do: 'loi_dinh_dang' } };
  }
  return { status: 200, json: { ok: true, coApDung: true, ap_dung: r.ap_dung } };
}
