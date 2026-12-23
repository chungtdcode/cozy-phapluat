// Tab ⚖️ Pháp luật — "Hồ sơ ECO": dữ kiện NỘI BỘ về doanh nghiệp (pháp nhân, kênh bán, khuyến mại và trưng bày, sản phẩm và thuế suất, hệ thống phần mềm, nhân sự…)
// để AI chấm từng văn bản pháp luật là áp dụng trực tiếp, gián tiếp hay không áp dụng cho ECO, và để người đọc thấy tab đang dựa trên dữ kiện nào.
//
// TUYỆT ĐỐI KHÔNG nằm trong dữ liệu tĩnh (lib/phapluat/duLieu.mjs): tệp đó, cả mọi tệp JS của tab, tải được KHÔNG cần đăng nhập. Hồ sơ nằm trong MỘT tệp JSON ở kho tệp Google
// riêng tư (phapluat/ho-so-eco.json, cùng bucket với trạng thái việc/duyệt) và chỉ ra khỏi máy chủ qua GET /api/phapluat/hoso (đăng nhập + quyền tab ⚖️ Pháp luật).
// Bản đầu CHỈ ĐỌC: nội dung do script scripts/phapluat-nap-ho-so-eco.mjs nạp từ một tệp JSON nằm NGOÀI git (docs cục bộ), chị Quỳnh góp ý thì nạp lại.
//
// THUẦN với `kho` truyền vào (cùng giao diện doc()/ghi() của khoGcs.mjs / khoBoNho.mjs), bộ kiểm gọi thẳng được.
import { chuSach } from './quetBaoCao.mjs';

export const DUONG_HO_SO = 'phapluat/ho-so-eco.json';
export const PHIEN_HO_SO = 1;
export const TOI_DA_PHAN = 12;
export const TOI_DA_MUC = 30;
const ID_OK = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const ngayDay = (x) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(`${x}T00:00:00Z`)) && new Date(`${x}T00:00:00Z`).toISOString().startsWith(x) ? x : '');

// `id` của mục là TUỲ CHỌN (hồ sơ cũ không có): mục "Áp dụng cho ECO" (apDung.mjs) ghi `dua_tren: ["phan-id/muc-id"]` để biết khi chị Quỳnh sửa một dòng hồ sơ
// thì phải chấm lại những văn bản nào. Id sai dạng hoặc trùng trong cùng phần thì bị bỏ (mục vẫn giữ, chỉ mất id).
function mucSach(m, daId) {
  if (!m || typeof m !== 'object') return null;
  const nhan = chuSach(m.nhan, 100);
  const gt = chuSach(m.gt, 1200);
  if (!nhan || !gt) return null;
  let id = '';
  if (typeof m.id === 'string' && ID_OK.test(m.id) && m.id.length <= 40 && !daId.has(m.id)) { id = m.id; daId.add(id); }
  return { id, nhan, gt, nguon: chuSach(m.nguon, 100), xn: chuSach(m.xn, 600) };
}

function phanSach(p, daCo) {
  if (!p || typeof p !== 'object' || typeof p.id !== 'string' || !ID_OK.test(p.id) || p.id.length > 40 || daCo.has(p.id)) return null;
  const ten = chuSach(p.ten, 120);
  const daId = new Set();
  const muc = (Array.isArray(p.muc) ? p.muc : []).slice(0, TOI_DA_MUC).map((m) => mucSach(m, daId)).filter(Boolean);
  if (!ten || !muc.length) return null;
  daCo.add(p.id);
  return { id: p.id, ten, noiBo: p.noiBo === true, muc };
}

/** Hồ sơ thô (đã JSON.parse) → { ok: true, ho_so } | { ok: false, ly_do }. Mọi chữ được làm sạch và cắt độ dài; trường lạ bị bỏ; số phần, số mục có trần. */
export function lamSachHoSo(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, ly_do: 'Hồ sơ không phải một đối tượng.' };
  if (raw.v !== PHIEN_HO_SO) return { ok: false, ly_do: 'Hồ sơ có phiên bản lạ.' };
  const daCo = new Set();
  const phan = (Array.isArray(raw.phan) ? raw.phan : []).slice(0, TOI_DA_PHAN).map((p) => phanSach(p, daCo)).filter(Boolean);
  if (!phan.length) return { ok: false, ly_do: 'Hồ sơ không có phần nào dùng được.' };
  return { ok: true, ho_so: { v: PHIEN_HO_SO, tieuDe: chuSach(raw.tieuDe, 120), capNhat: ngayDay(raw.capNhat), ghi: chuSach(raw.ghi, 800), phan } };
}

/**
 * GET → { ok: true, coHoSo: false, ly_do: 'chua_bat' | 'chua_co' | 'khong_doc_duoc' | 'loi_dinh_dang' }  (giao diện KHÔNG vẽ nút Hồ sơ ECO)
 *     | { ok: true, coHoSo: true, ho_so }
 * Mọi lỗi của kho tệp chỉ vào log máy chủ; người dùng chỉ thấy câu chung (không rò tên bucket, đường dẫn, khoá).
 * @param {{kho: null | {doc: Function}}} yc
 */
export async function xuLyHoSo({ kho }) {
  if (!kho) return { status: 200, json: { ok: true, coHoSo: false, ly_do: 'chua_bat' } };
  let d;
  try { d = await kho.doc(); } catch (e) {
    console.error('phapluat/hoso: đọc kho tệp hỏng', String((e && e.message) || e).slice(0, 200));
    return { status: 200, json: { ok: true, coHoSo: false, ly_do: 'khong_doc_duoc' } };
  }
  if (!d || d.doc === null || d.doc === undefined) return { status: 200, json: { ok: true, coHoSo: false, ly_do: 'chua_co' } };
  let r;
  try { r = lamSachHoSo(d.doc); } catch (e) { console.error('phapluat/hoso: làm sạch ném lỗi', String((e && e.message) || e).slice(0, 150)); r = { ok: false, ly_do: 'làm sạch ném lỗi' }; }
  if (!r.ok) {
    console.error('phapluat/hoso: hồ sơ không dùng được:', r.ly_do);
    return { status: 200, json: { ok: true, coHoSo: false, ly_do: 'loi_dinh_dang' } };
  }
  return { status: 200, json: { ok: true, coHoSo: true, ho_so: r.ho_so } };
}
