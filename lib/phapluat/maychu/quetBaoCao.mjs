// Tab ⚖️ Pháp luật — "Văn bản mới từ máy quét": phần THUẦN, kiểm + làm sạch báo cáo mà máy Mac Mini ghi ra kho tệp (worker-mac/quet-phap-luat.mjs, lược đồ v:1)
// trước khi đưa cho trình duyệt. Không nhập gì, không đụng mạng / DB → bộ kiểm gọi thẳng được.
//
// Vì sao phải làm sạch dù chỉ máy nhà ghi: tiêu đề, số hiệu, cơ quan, người ký trong báo cáo là CHỮ LẤY TỪ TRANG CỦA NGƯỜI KHÁC (vbpl.vn), còn tệp ở kho tệp thì ai có
// khoá cũng sửa được. Nên mọi trường đều kiểm kiểu, cắt độ dài, bỏ ký tự điều khiển / vô hình / đảo chiều chữ; đường link CHỈ nhận https://vbpl.vn/van-ban/chi-tiet/<mã>
// (không javascript:, không tên miền khác). Trường lạ bị bỏ, không chuyển tiếp. Tệp tĩnh của tab tải được không cần đăng nhập, nên KHÔNG đưa gì của báo cáo vào duLieu.mjs.

export const PHIEN_BAO_CAO = 1;
export const GIO_QUA_HAN = 30; // máy quét mỗi sáng một lần: quá 30 giờ chưa có báo cáo mới = đã lỡ ít nhất một lượt
export const DUONG_BAO_CAO = 'phapluat/quet/ket-qua.json';
export const KHOA_NHIP = 'may_quet_phap_luat';
export const TOI_DA_MUC = 60;

const TT_NGUON = new Set(['ok', 'loi', 'chua']);
const CD = new Set(['moi', 'doi', 'gan']);

// Ký tự "trống" KHÔNG thuộc nhóm định dạng (Hangul filler, braille trống, CGJ, ngăn cách nguyên âm Mông Cổ…): trang xấu dùng chúng để đệm / giấu chữ.
// Dựng từ mã chứ không viết thẳng vào tệp (công cụ ghi tệp từng ăn mất chuỗi thoát u).
const KY_TU_TRONG = new RegExp(`[${[0x3164, 0xffa0, 0x115f, 0x1160, 0x2800, 0x034f, 0x180e].map((c) => String.fromCharCode(c)).join('')}]`, 'g');

/** Chữ lạ → chữ sạch: bỏ ký tự định dạng vô hình / đảo chiều / ký tự trống, điều khiển và ngắt dòng thành khoảng trắng, chồng quá 3 dấu lên một chữ thì cắt, gọn khoảng trắng, cắt độ dài. */
export const chuSach = (x, toiDa) => (typeof x === 'string'
  ? x.replace(/\p{Cf}/gu, '').replace(KY_TU_TRONG, '').replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, ' ').replace(/(\p{M}{3})\p{M}+/gu, '$1').replace(/\s+/g, ' ').trim().slice(0, toiDa)
  : '');
// Chỉ nhận số hoặc chuỗi: một đối tượng có toString/valueOf bẩn (báo cáo độc) làm Number() NÉM lỗi và route trả 500.
const soNguyen = (x, toiDa = 1_000_000) => { if (typeof x !== 'number' && typeof x !== 'string') return 0; const n = Number(x); return Number.isFinite(n) ? Math.min(toiDa, Math.max(0, Math.trunc(n))) : 0; };
const ngayIso = (x) => { const t = typeof x === 'string' ? Date.parse(x) : NaN; return Number.isFinite(t) ? new Date(t).toISOString() : null; };
const ngayDay = (x) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}/.test(x) && !Number.isNaN(Date.parse(`${x.slice(0, 10)}T00:00:00Z`)) && new Date(`${x.slice(0, 10)}T00:00:00Z`).toISOString().startsWith(x.slice(0, 10)) ? x.slice(0, 10) : null);
const mangChu = (x, toiDaMuc, toiDaDai) => (Array.isArray(x) ? x.map((s) => chuSach(s, toiDaDai)).filter(Boolean).slice(0, toiDaMuc) : []);

/** Chỉ https://vbpl.vn/van-ban/chi-tiet/<mã gồm chữ/số/gạch>, không tên đăng nhập, không cổng, không tham số, không #neo, tối đa 1300 ký tự. Không hợp lệ → '' (mục bị bỏ). */
export function urlVbpl(x) {
  if (typeof x !== 'string' || x.length > 1300) return '';
  try {
    const u = new URL(x.trim());
    if (u.protocol !== 'https:' || u.hostname !== 'vbpl.vn' || u.port || u.username || u.password || u.search || u.hash) return '';
    return /^\/van-ban\/chi-tiet\/[A-Za-z0-9_-]{1,1200}$/.test(u.pathname) ? u.href : '';
  } catch { return ''; }
}

function nguonMuc(x) {
  if (!x || typeof x !== 'object') return null;
  const ma = typeof x.ma === 'string' ? x.ma : ''; // KHÔNG cắt ngắn rồi mới kiểm: mã dài là mã sai, bỏ cả nguồn chứ không đổi tên nó
  if (!/^[a-z0-9_-]{1,12}$/.test(ma)) return null;
  return {
    ma,
    ten: chuSach(x.ten, 140),
    tt: TT_NGUON.has(x.tt) ? x.tt : 'loi', // lạ → báo LỖI (an toàn: không bao giờ tự nâng thành "ok")
    ghi: chuSach(x.ghi, 500),
    loi: chuSach(x.loi, 400),
    canhBao: mangChu(x.canhBao, 8, 300),
    soMuc: soNguyen(x.soMuc), soDoi: soNguyen(x.soDoi), soDoc: soNguyen(x.soDoc), soKhop: soNguyen(x.soKhop), soKhac: soNguyen(x.soKhac), soCho: soNguyen(x.soCho), soTep: soNguyen(x.soTep, 100),
    hongNgayLien: soNguyen(x.hongNgayLien, 100000),
  };
}

function banGhi(x) {
  if (!x || typeof x !== 'object') return null;
  const url = urlVbpl(x.url);
  const ten = chuSach(x.ten, 500);
  const so = chuSach(x.so, 60);
  if (!url || (!ten && !so)) return null; // mục không có link bấm được hoặc không có tên thì không đáng hiện
  const tt = x.tinhTrang && typeof x.tinhTrang === 'object' ? { ten: chuSach(x.tinhTrang.ten, 60), ma: chuSach(x.tinhTrang.ma, 20).replace(/[^A-Za-z0-9_-]/g, '') } : null;
  return {
    id: typeof x.id === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(x.id) ? x.id : '',
    so, ten, loai: chuSach(x.loai, 60), coQuan: chuSach(x.coQuan, 120),
    ban: ngayDay(x.ban), hl: ngayDay(x.hl), het: ngayDay(x.het),
    tinhTrang: tt && tt.ten ? tt : null,
    capNhat: ngayDay(x.capNhat), lastmod: ngayDay(x.lastmod),
    url, ky: chuSach(x.ky, 120), khoa: mangChu(x.khoa, 8, 40), cd: CD.has(x.cd) ? x.cd : 'moi', thay: ngayIso(x.thay),
  };
}

const dsBanGhi = (x) => (Array.isArray(x) ? x : []).slice(0, TOI_DA_MUC + 20).map(banGhi).filter(Boolean).slice(0, TOI_DA_MUC);

function mucKhac(x) {
  if (!x || typeof x !== 'object') return null;
  const url = urlVbpl(x.url);
  const ten = chuSach(x.ten, 300);
  return url && ten ? { so: chuSach(x.so, 60), ten, url } : null;
}

/** Báo cáo thô (đã JSON.parse) → { ok: true, bao_cao } | { ok: false, ly_do }. Mọi trường được TÍNH LẠI từ dữ liệu đã làm sạch. */
export function lamSachBaoCaoQuet(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, ly_do: 'Báo cáo không phải một đối tượng.' };
  if (raw.v !== PHIEN_BAO_CAO) return { ok: false, ly_do: `Báo cáo có phiên bản lạ (${chuSach(typeof raw.v === 'string' || typeof raw.v === 'number' ? String(raw.v) : '', 12) || 'không có'}), cần cập nhật web hoặc máy.` };
  const nguon = (Array.isArray(raw.nguon) ? raw.nguon : []).slice(0, 5).map(nguonMuc).filter(Boolean);
  if (!nguon.length) return { ok: false, ly_do: 'Báo cáo không có nguồn nào.' };
  return {
    ok: true,
    bao_cao: {
      v: PHIEN_BAO_CAO,
      chay: ngayIso(raw.chay),
      lanDau: raw.lanDau === true,
      nguon,
      moi: dsBanGhi(raw.moi),
      ganDay: dsBanGhi(raw.ganDay),
      khac: (Array.isArray(raw.khac) ? raw.khac : []).slice(0, TOI_DA_MUC + 20).map(mucKhac).filter(Boolean).slice(0, TOI_DA_MUC),
    },
  };
}
