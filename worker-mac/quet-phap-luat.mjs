#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// Cozy — MÁY QUÉT VĂN BẢN PHÁP LUẬT MỚI (tab ⚖️ Pháp luật). Chạy trên Mac Mini MỖI SÁNG, một lượt rồi thoát
// (launchd gọi 07:45, xem cai-dat-quet-phap-luat.sh; canh link chạy 07:30 nên hai máy không trùng giờ).
// KHÔNG dùng AI, KHÔNG BigQuery: chỉ curl + node → 0đ. Chỉ ĐỌC trang công khai của Bộ Tư pháp, không ghi gì lên đó.
//
// NGUỒN: vbpl.vn = Cơ sở dữ liệu quốc gia về văn bản pháp luật (Bộ Tư pháp). Mỗi sáng máy:
//   1. tải chỉ mục sitemap.xml (kiểm còn sitemap/1.xml), rồi sitemap/1.xml (các văn bản có ngày sửa MỚI NHẤT; nếu mục cũ nhất của tệp
//      vẫn mới hơn mốc lần trước thì đọc thêm tệp 2, rồi 3: "chốt chặn");
//   2. so với trạng thái "đã thấy" trên Mac → văn bản MỚI (mã chưa thấy) hoặc ĐỔI (ngày sửa khác);
//   3. mở trang từng văn bản mới/đổi (tối đa 40 trang mỗi lượt, ưu tiên tiêu đề có từ khoá, rồi mới nhất), đọc khối dữ liệu `initialDoc`
//      nhúng trong trang (số hiệu, trích yếu, ngày ban hành, hiệu lực, tình trạng hiệu lực do Bộ Tư pháp xếp...);
//   4. lọc "liên quan" theo bộ từ khoá TU_KHOA (CHÉP NGUYÊN từ TU_KHOA_GIU của lib/phapluat/duLieu.mjs; bộ kiểm đối chiếu chống lệch),
//      so trên TIÊU ĐỀ THẬT của trang và ghi lại từ khoá nào khớp;
//   5. ghi báo cáo lên kho tệp Google, tab Pháp luật đọc ra.
// Chưa làm (cố ý, nói thẳng): KHÔNG có công văn của Cục Thuế (nguồn này chỉ là trang của Bộ Tư pháp); KHÔNG có quan hệ "văn bản nào sửa văn bản
// nào" (nằm trong API nội bộ của trang, mà robots.txt cấm /api/); không đọc toàn văn; không phải API chính thức nên trang đổi cấu trúc thì máy báo
// "nguồn lỗi" chứ không đoán.
//
// KẾT QUẢ ghi vào kho tệp Google (bucket baocaosanv2-htkd-giay-to, bucket có luật tự xoá tệp sau 3 ngày — tệp ghi đè mỗi sáng nên không bị xoá):
//   phapluat/quet/ket-qua.json        báo cáo cho web (lược đồ `v:1`, xem dungBaoCao)
//   nhip-may/may_quet_phap_luat.json  nhịp "máy còn sống" (cùng khuôn các worker khác)
// Trạng thái "đã thấy" nằm trên Mac (~/cozy-quet-phap-luat/trang-thai.json), chỉ ghi SAU khi tải báo cáo lên thành công: tải hỏng thì lần sau
// thấy lại đúng các mục đó, không mất.
//
// LẦN ĐẦU là MỐC: ghi nhận hiện trạng, KHÔNG báo cả nghìn mục "mới". Để thẻ trên tab không trống, báo cáo lần đầu có thêm `ganDay` = văn bản khớp
// từ khoá có ngày sửa trong 7 ngày gần nhất (cờ `lanDau`).
//
// LỊCH SỰ VÀ AN TOÀN (robots.txt của vbpl.vn kiểm 11/11/2026: `Allow: /`, `Disallow: /api/`, `Disallow: /Pages/`):
//   · KHAI TÊN THẬT bằng User-Agent `CozyPhapLuatBot/1.0 (...)`, không giả trình duyệt. Mỗi sáng ≤ 1 lượt; nghỉ 20 giây giữa hai yêu cầu (3 yêu cầu
//     mỗi phút; luật cứng không bao giờ dưới 3 giây); tối đa 40 trang văn bản mỗi lượt; xin nén gzip để nhẹ cho máy chủ của họ;
//   · danh sách đường dẫn CỐ ĐỊNH trong mã: chỉ /sitemap.xml, /sitemap/<số>.xml, /van-ban/chi-tiet/<mã>; KHÔNG BAO GIỜ gọi /api/ hay /Pages/
//     (mọi địa chỉ, kể cả địa chỉ chuyển hướng, đi qua diaChiDuocPhep trước khi gọi). Chỉ đọc tệp sitemap con 1..12 ("Trung ương");
//   · tối đa 8 MB mỗi tệp sitemap, 3 MB mỗi trang (cả byte trên dây lẫn sau giải nén gzip: không có bom nén); có hạn giờ; mỗi yêu cầu thử lại tối
//     đa MỘT lần (nghỉ 30 giây) khi mất mạng/hết giờ/lỗi 5xx. Gặp 401/403/429: DỪNG NGAY, ghi lỗi, không thử lại dồn dập;
//   · không bao giờ bỏ qua kiểm chứng chứng chỉ bảo mật (không -k); không theo chuyển hướng ra ngoài danh sách; không cookie;
//   · chữ lấy từ trang được làm sạch (bỏ ký tự điều khiển/vô hình, cắt độ dài); chỉ giữ link bắt đầu bằng https://vbpl.vn/van-ban/chi-tiet/;
//   · nguồn LỖI (không tải được, sitemap hỏng, trang đổi cấu trúc, bị chặn) luôn ghi `tt:'loi'` kèm lý do trong báo cáo và KHÔNG làm hỏng trạng
//     thái đã thấy; không bao giờ im lặng coi là "không có gì mới";
//   · chống hai lượt chạy chồng nhau (khoá thư mục), có hạn giờ cho từng lần tải lên kho tệp và cho cả lượt (45 phút).
//
// Dùng:   node quet-phap-luat.mjs                    (chạy thật: ghi GCS + nhịp + trạng thái)
//         node quet-phap-luat.mjs --ra=ket-qua.json  (thử: ghi tệp cục bộ, KHÔNG đụng GCS, KHÔNG đổi trạng thái đã thấy)
//         node quet-phap-luat.mjs --toi-da-trang=3 --ra=x.json  (thử nhẹ: chỉ đọc tối đa 3 trang; BẮT BUỘC kèm --ra)
//         node quet-phap-luat.mjs --thu-kho          (thử ghi + xoá một tệp nhỏ ở kho tệp, dùng ở bộ cài; sai thì thoát mã 1)
// Mã thoát: 0 = xong, nguồn đọc được · 3 = xong và đã báo cáo, nhưng nguồn LỖI (bộ cài không được báo ✅) · 1 = lỗi không lường trước / tải lên hỏng · 2 = sai tham số.
// Biến môi trường: QUET_PHAP_LUAT_THU_MUC (mặc định ~/cozy-quet-phap-luat), COZY_SA (mặc định ~/cozy-live/sa.json).
// ─────────────────────────────────────────────────────────────────────────────
import { spawn } from 'node:child_process';
import { lookup } from 'node:dns/promises';
import { existsSync, realpathSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, writeFile, rename, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const BUCKET = process.env.GCS_BUCKET_GIAY_TO || 'baocaosanv2-htkd-giay-to';
export const TEP_KET_QUA = 'phapluat/quet/ket-qua.json';
export const TEP_NHIP = 'nhip-may/may_quet_phap_luat.json';
export const GOC = 'https://vbpl.vn';
export const UA = 'CozyPhapLuatBot/1.0 (cong cu noi bo doc van ban moi, doc it, theo robots.txt)';
export const TEN_NGUON = 'vbpl.vn (Cơ sở dữ liệu quốc gia về văn bản pháp luật, Bộ Tư pháp)';
export const MA_NGUON = 'vbpl';

/* ═══════════════ hằng số (mọi con số ở một chỗ để bộ kiểm soát) ═══════════════ */
export const GIAN_CACH_MS = 20_000; // nghỉ giữa hai yêu cầu: 3 yêu cầu mỗi phút. Luật cứng: KHÔNG BAO GIỜ dưới 3 giây.
export const GIAN_CACH_TOI_THIEU_MS = 3_000;
export const THU_LAI_SAU_MS = 30_000; // thử lại MỘT lần sau 30 giây
export const TOI_DA_TRANG = 40; // trang văn bản mỗi lượt
export const TOI_DA_TEP_SITEMAP = 3; // tệp sitemap con đọc mỗi lượt (chốt chặn)
export const TOI_DA_YEU_CAU = 100; // lưới an toàn: 1 chỉ mục + 3 sitemap + 40 trang = 44, còn dư cho thử lại/chuyển hướng; quá là lỗi lập trình hoặc ngày trục trặc nặng
export const TOI_DA_BYTE_SITEMAP = 8_000_000;
export const TOI_DA_BYTE_TRANG = 3_000_000;
const TOI_DA_CHUYEN_HUONG = 2;
const NGAY_MS = 24 * 3600e3;
const NGAY_GIU_DA_THAY = 120; // trạng thái chỉ nhớ văn bản có ngày sửa trong 120 ngày
const NGAY_GAN_DAY = 7; // lần đầu: văn bản khớp từ khoá có ngày sửa trong 7 ngày gần nhất
const NGAY_AN_TOAN = 2; // mỗi lượt đọc lùi thêm 2 ngày so với lần chạy trước (ngày sửa chỉ có ngày, bản ghi có thể hiện muộn)
const NGAY_GIU_LICH_SU = 30;
const NGAY_GIU_GAN_DAY = 14;
const NGAY_GIU_CHO = 14;
const TOI_DA_DA_THAY = 12000;
const TOI_DA_LICH_SU = 200;
const TOI_DA_MOI_BAO_CAO = 60;
const TOI_DA_KHAC = 60;
const TOI_DA_CHO = 300;
const TOI_DA_LAN_THU = 4; // một trang hỏng quá ngần này lượt thì bỏ khỏi hàng đợi
export const GIO_GIUA_HAI_LUOT = 20; // lượt THẬT chạy lại sớm hơn ngần này giờ (RunAtLoad khi đăng nhập/khởi động lại) thì bỏ qua
const NGUONG_HANG_LOAT = 150; // từ ngần này văn bản đổi CÙNG MỘT NGÀY trở lên coi là "cập nhật hàng loạt" (ngày thường chưa quá ~40)
const TOI_THIEU_MUC = 100; // sitemap/1.xml thật có 5.000 mục; ít hơn 100 là tệp hỏng/cụt
const TOI_DA_MUC_THO = 40_000;
const NGUONG_SLUG_DAI = 850; // slug thật dài tới ~900 ký tự; từ ngần này coi là có thể bị cắt, không dám bỏ qua
const NGAY_CHAY_QUA_HAN_MS = 45 * 60e3; // chó canh: một lượt không được quá 45 phút
const MEM_HET_GIO_MS = 35 * 60e3; // sau 35 phút thì thôi mở thêm trang, phần còn lại để mai
const TOI_DA_DOI_TUONG = 1_500_000; // initialDoc thật chỉ ~2 KB
const TOI_DA_DU_LIEU_NHUNG = 8_000_000;
const TOI_DA_BAO_CAO_BYTE = 900_000; // web từ chối tệp > 1 MB: để dư

/* ═══════════════ chữ, ngày ═══════════════ */
export const boDau = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
export const boDauHoa = (s) => boDau(s).toLowerCase().replace(/\s+/g, ' ').trim();

// Ký tự "trống" KHÔNG thuộc nhóm định dạng (Cf) nhưng vẫn vô hình: Hangul filler, braille trống, nối chữ kết hợp, ngăn cách Mông Cổ. Dựng bằng mã
// (công cụ ghi tệp từng ăn mất chuỗi thoát u).
const KY_TU_TRONG = new RegExp(`[${[0x3164, 0xffa0, 0x115f, 0x1160, 0x2800, 0x034f, 0x180e].map((c) => String.fromCharCode(c)).join('')}]`, 'g');

/** Chữ lấy từ trang → chữ sạch cho báo cáo: ký tự điều khiển và ngắt dòng thành khoảng trắng, ký tự vô hình/đảo chiều bỏ hẳn, chồng quá 3 dấu lên một chữ thì cắt, gọn khoảng trắng, cắt độ dài. */
export function lamSachChu(s, toiDa = 200) {
  if (typeof s !== 'string') return '';
  return s
    .replace(/\p{Cf}/gu, '')
    .replace(KY_TU_TRONG, '')
    .replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, ' ')
    .replace(/(\p{M}{3})\p{M}+/gu, '$1')
    .replace(/\s+/g, ' ').trim().slice(0, toiDa);
}

/** Chữ lỗi của MÁY (ví dụ lỗi tệp của hệ điều hành) có thể kèm đường dẫn trên máy: thay bằng "<đường dẫn>" trước khi đưa vào nhịp gửi lên kho tệp. Chỉ đổi đường dẫn đứng đầu từ hoặc sau dấu nháy/ngoặc, nên "sitemap/1.xml" giữ nguyên. */
export const boDuongDan = (s) => String(s == null ? '' : s).replace(/(^|[\s'"(])((?:[A-Za-z]:)?[\\/][^\s'"`,;)]+)/g, '$1<đường dẫn>');

export const laNgay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);
/** Ngày theo giờ Việt Nam (YYYY-MM-DD) của một mốc ISO. */
export const ngayVN = (iso) => new Date(Date.parse(iso) + 7 * 3600e3).toISOString().slice(0, 10);
export const truNgay = (ngay, n) => new Date(Date.parse(`${ngay}T00:00:00Z`) - n * NGAY_MS).toISOString().slice(0, 10);
const soNgayLech = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / NGAY_MS);
const laIso = (s) => typeof s === 'string' && s.length <= 40 && !Number.isNaN(Date.parse(s));
const ngayTuChuoi = (x) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}/.test(x) && laNgay(x.slice(0, 10)) ? x.slice(0, 10) : null);
const ngayHienThi = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
const rutGon = (s, n = 90) => { const t = String(s ?? ''); return t.length <= n ? t : `${t.slice(0, n - 1)}…`; };

/* ═══════════════ từ khoá (CHÉP NGUYÊN TU_KHOA_GIU; bộ kiểm đối chiếu với lib/phapluat/duLieu.mjs) ═══════════════ */
export const TU_KHOA = Object.freeze([
  'thuế', 'hóa đơn', 'chứng từ', 'kế toán', 'kiểm toán', 'lệ phí',
  'khuyến mại', 'xúc tiến thương mại', 'chiết khấu', 'quảng cáo', 'thương mại điện tử',
  'tiền lương', 'lương tối thiểu', 'bảo hiểm xã hội', 'bảo hiểm y tế', 'bảo hiểm thất nghiệp', 'thai sản', 'lao động',
  'an toàn thực phẩm', 'nhãn hàng hóa', 'ghi nhãn', 'bao bì', 'tái chế', 'đồ uống', 'nước giải khát',
]);

// Dấu thanh tiếng Việt (huyền, sắc, ngã, hỏi, nặng). Dấu mũ/móc/trăng (â ê ô ă ơ ư) và đ KHÔNG nằm đây: chúng đổi nghĩa chữ (thuế ≠ thuê).
const DAU_THANH = new Set([0x300, 0x301, 0x303, 0x309, 0x323]);
const LA_CHU = /[\p{L}\p{M}\p{N}]/u;

/**
 * Chuẩn hoá để so từ khoá CÓ DẤU: hạ chữ, tách dấu (NFD), rồi dời dấu thanh về CUỐI từ. Nhờ vậy "hóa" và "hoá" (hai cách đặt dấu) thành một,
 * trong khi "thuế" (có dấu sắc) và "thuê" (không dấu thanh) vẫn KHÁC nhau. Cả từ khoá lẫn tiêu đề đi qua đúng hàm này nên so sánh nhất quán.
 */
export function chuanHoaCoDau(s) {
  const d = String(s ?? '').normalize('NFD').toLowerCase();
  let ra = ''; let tu = ''; let thanh = '';
  for (const ch of d) {
    if (DAU_THANH.has(ch.codePointAt(0))) { thanh = ch; continue; }
    if (LA_CHU.test(ch)) { tu += ch; continue; }
    ra += tu + thanh + ch; tu = ''; thanh = '';
  }
  return ra + tu + thanh;
}

const thoatRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const dungRe = (kw) => new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${thoatRe(kw).replace(/ /g, '\\s+')}(?![\\p{L}\\p{M}\\p{N}])`, 'u');
const RE_CO_DAU = TU_KHOA.map((k) => [k, dungRe(chuanHoaCoDau(k))]);
const RE_KHONG_DAU = TU_KHOA.map((k) => [k, dungRe(boDauHoa(k))]);
const SLUG_TU_KHOA = TU_KHOA.map((k) => [k, boDauHoa(k).replace(/ /g, '-')]);

/**
 * Tiêu đề THẬT → các từ khoá (đúng chữ trong TU_KHOA) có mặt. Không phân biệt hoa thường; "hóa/hoá" như nhau; "thuế" KHÔNG khớp "thuê" (thuê nhà,
 * thuê đất). Riêng tiêu đề viết hoàn toàn không dấu (hiếm) thì so không dấu. Từ khoá phải là trọn từ ("thuếxyz" không khớp).
 */
export function khopTuKhoa(tieuDe) {
  const t = lamSachChu(tieuDe, 4000);
  if (!t) return [];
  const coDau = /[\p{M}đĐ]/u.test(t.normalize('NFD'));
  const c = coDau ? chuanHoaCoDau(t) : boDauHoa(t);
  return (coDau ? RE_CO_DAU : RE_KHONG_DAU).filter(([, re]) => re.test(c)).map(([k]) => k);
}

/** Slug (tiêu đề không dấu, nối bằng gạch) → các từ khoá có mặt. Dùng để chọn TRANG NÀO mở trước; kết luận cuối cùng vẫn là khopTuKhoa trên tiêu đề thật. */
export function khopSlug(slug) {
  const s = `-${String(slug ?? '').toLowerCase()}-`;
  return SLUG_TU_KHOA.filter(([, t]) => s.includes(`-${t}-`)).map(([k]) => k);
}

/* ═══════════════ danh sách đường dẫn được phép ═══════════════ */
const RE_CHI_TIET = /^\/van-ban\/chi-tiet\/([A-Za-z0-9_-]{1,1200})$/;
const RE_SITEMAP_CON = /^\/sitemap\/(\d{1,3})\.xml$/;
const RE_CAM = /\/(api|pages)(\/|$)/i; // robots.txt: Disallow: /api/ và /Pages/ — chốt chặn thứ hai, đứng TRƯỚC danh sách được phép

/**
 * Địa chỉ này máy có được phép gọi không? Cùng nguồn với `goc` (https://vbpl.vn), không tên đăng nhập, không tham số, không #neo, và đường dẫn
 * là một trong: /sitemap.xml · /sitemap/<số từ 1 đến 12>.xml (Trung ương; 0 là trang tĩnh, 13..36 là địa phương: không đọc) ·
 * /van-ban/chi-tiet/<một đoạn gồm chữ/số/gạch>. Mọi thứ khác (kể cả /api/..., /Pages/..., gạch chéo lồng, %2f, "..") đều bị từ chối.
 * `goc` chỉ để bộ kiểm trỏ vào máy chủ cục bộ; chạy thật luôn là GOC.
 */
export function diaChiDuocPhep(url, goc = GOC) {
  let x; let g;
  try { x = new URL(String(url)); g = new URL(goc); } catch { return false; }
  if (x.origin !== g.origin || x.username || x.password || x.search || x.hash) return false;
  if (RE_CAM.test(x.pathname)) return false;
  const con = RE_SITEMAP_CON.exec(x.pathname);
  return x.pathname === '/sitemap.xml' || (!!con && Number(con[1]) >= 1 && Number(con[1]) <= 12) || RE_CHI_TIET.test(x.pathname);
}

/* ═══════════════ sitemap ═══════════════ */
const giaiMaXml = (s) => String(s).replace(/&(amp|lt|gt|quot|apos);/g, (m, g) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[g]));

/** Nội dung thẻ <ten>…</ten> đầu tiên trong [tu, den) (tìm bằng indexOf: tuyến tính, không biểu thức chính quy lồng nhau). */
function layThe(s, ten, tu = 0, den = s.length) {
  const a = s.indexOf(`<${ten}>`, tu);
  if (a === -1 || a >= den) return null;
  const b = s.indexOf(`</${ten}>`, a);
  if (b === -1 || b >= den) return null;
  return { gt: s.slice(a + ten.length + 2, b), sau: b + ten.length + 3 };
}

/** Chỉ mục sitemap.xml → { ok, soTep: Set<số tệp con 1..12>, loi }. Phải có sitemap/1.xml. Địa chỉ ngoài danh sách được phép bị bỏ. */
export function docChiMuc(xml, goc = GOC) {
  const s = String(xml ?? '');
  if (!s.trim()) return { ok: false, loi: 'Chỉ mục sitemap rỗng' };
  if (!s.includes('<sitemapindex')) return { ok: false, loi: 'Chỉ mục sitemap không đúng định dạng (không thấy <sitemapindex>)' };
  const soTep = new Set();
  let pos = 0;
  for (let i = 0; i < 500; i += 1) {
    const l = layThe(s, 'loc', pos);
    if (!l) break;
    pos = l.sau;
    const url = giaiMaXml(l.gt.trim());
    if (!diaChiDuocPhep(url, goc)) continue;
    const m = RE_SITEMAP_CON.exec(new URL(url).pathname);
    if (m && Number(m[1]) >= 1 && Number(m[1]) <= 12) soTep.add(Number(m[1])); // 0 = trang tĩnh, 13..36 = địa phương: không đọc
  }
  if (!soTep.has(1)) return { ok: false, loi: 'Chỉ mục sitemap không còn sitemap/1.xml (cấu trúc đổi)' };
  return { ok: true, soTep };
}

/** Một <url> của sitemap → { id, slug, lastmod, url } hoặc null. id = phần sau dấu "--" cuối cùng của đoạn cuối đường dẫn. */
function mucTuLoc(loc, lastmod, goc) {
  const url = giaiMaXml(loc);
  if (!diaChiDuocPhep(url, goc)) return null;
  const x = new URL(url);
  const m = RE_CHI_TIET.exec(x.pathname);
  if (!m) return null;
  const doan = m[1];
  const k = doan.lastIndexOf('--');
  if (k < 1) return null;
  const slug = doan.slice(0, k);
  const id = doan.slice(k + 2);
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(id)) return null;
  const ngay = ngayTuChuoi(lastmod);
  if (!ngay) return null;
  return { id, slug, lastmod: ngay, url: x.href };
}

/**
 * Tệp sitemap con → { ok, muc: [{ id, slug, lastmod, url }], soTho, boQua, loi }. Hỏng/cụt/rỗng/quá ít mục/quá nhiều mục không đọc được → ok:false kèm lý do rõ.
 * Trùng mã thì giữ ngày sửa mới nhất.
 */
export function docSitemap(xml, goc = GOC, toiThieu = TOI_THIEU_MUC) {
  const s = String(xml ?? '');
  if (!s.trim()) return { ok: false, loi: 'Tệp sitemap rỗng' };
  if (!s.includes('<urlset')) return { ok: false, loi: 'Tệp sitemap không đúng định dạng (không thấy <urlset>)' };
  if (!s.includes('</urlset>')) return { ok: false, loi: 'Tệp sitemap bị cắt giữa chừng (không thấy </urlset>)' };
  const theoMa = new Map();
  let soTho = 0; let boQua = 0; let pos = 0;
  while (soTho < TOI_DA_MUC_THO) {
    const a = s.indexOf('<url>', pos);
    if (a === -1) break;
    const b = s.indexOf('</url>', a);
    if (b === -1) break;
    pos = b + 6;
    soTho += 1;
    const khoi = s.slice(a, b); // tìm thẻ con CHỈ trong khối <url> này: tìm trên cả tệp thì một tệp ác ý toàn <url></url> rỗng làm máy quét lại tới cuối tệp mỗi lần (bình phương)
    const loc = layThe(khoi, 'loc');
    const lm = layThe(khoi, 'lastmod');
    const m = loc && lm ? mucTuLoc(loc.gt.trim(), lm.gt.trim(), goc) : null;
    if (!m) { boQua += 1; continue; }
    const cu = theoMa.get(m.id);
    if (!cu || m.lastmod > cu.lastmod) theoMa.set(m.id, m);
  }
  const muc = [...theoMa.values()];
  if (!soTho) return { ok: false, loi: 'Tệp sitemap không có mục nào' };
  if (muc.length < toiThieu) return { ok: false, loi: `Tệp sitemap bất thường: chỉ ${muc.length} mục đọc được (trong ${soTho} mục)` };
  if (boQua > 0.2 * soTho) return { ok: false, loi: `Cấu trúc sitemap đổi: ${boQua}/${soTho} mục không đọc được` };
  return { ok: true, muc, soTho, boQua };
}

/* ═══════════════ trang văn bản: khối dữ liệu nhúng của Next.js ═══════════════ */
/**
 * Gộp các chuỗi trong self.__next_f.push([n,"…"]) (đã giải thoát JSON). Duyệt tuyến tính bằng indexOf, tính dấu thoát; kiểu push khác ([2,null])
 * và chuỗi hỏng bị bỏ qua.
 */
export function docDuLieuNhung(html) {
  const s = String(html ?? '');
  const MOC = 'self.__next_f.push([';
  const mang = [];
  let tong = 0; let pos = 0;
  while (tong < TOI_DA_DU_LIEU_NHUNG) {
    const a = s.indexOf(MOC, pos);
    if (a === -1) break;
    const i = a + MOC.length;
    let j = i;
    while (j < s.length && s.charCodeAt(j) >= 48 && s.charCodeAt(j) <= 57) j += 1;
    if (j === i || s[j] !== ',' || s[j + 1] !== '"') { pos = i; continue; }
    const batDau = j + 2;
    let k = batDau;
    for (;;) {
      const q = s.indexOf('"', k);
      if (q === -1) { k = -1; break; }
      let dem = 0;
      while (s[q - 1 - dem] === '\\') dem += 1; // dấu nháy sau số lẻ dấu gạch ngược là nháy thoát
      if (dem % 2 === 0) { k = q; break; }
      k = q + 1;
    }
    if (k === -1) break;
    pos = k + 1;
    try { const chu = JSON.parse(`"${s.slice(batDau, k)}"`); mang.push(chu); tong += chu.length; } catch { /* lần push hỏng: bỏ */ }
  }
  return mang.join('');
}

/** Cắt đối tượng JSON bắt đầu tại dl[batDau] === '{' bằng đếm ngoặc, có tính chuỗi và dấu thoát. null nếu không đóng hoặc quá TOI_DA_DOI_TUONG. */
function catDoiTuong(dl, batDau) {
  if (dl[batDau] !== '{') return null;
  let sau = 0; let trong = false; let thoat = false;
  const het = Math.min(dl.length, batDau + TOI_DA_DOI_TUONG);
  for (let k = batDau; k < het; k += 1) {
    const c = dl.charCodeAt(k);
    if (trong) { if (thoat) thoat = false; else if (c === 92) thoat = true; else if (c === 34) trong = false; continue; }
    if (c === 34) trong = true;
    else if (c === 123) sau += 1;
    else if (c === 125) { sau -= 1; if (sau === 0) return dl.slice(batDau, k + 1); }
  }
  return null;
}

/** Trang HTML của một văn bản → đối tượng `initialDoc` (hoặc null: trang đổi cấu trúc / không phải trang văn bản). */
export function docInitialDoc(html) {
  const dl = docDuLieuNhung(html);
  const MOC = '"initialDoc":';
  let pos = 0;
  for (let lan = 0; lan < 5; lan += 1) {
    const i = dl.indexOf(MOC, pos);
    if (i === -1) return null;
    pos = i + MOC.length;
    let j = pos;
    while (j < dl.length && (dl[j] === ' ' || dl[j] === '\n')) j += 1;
    const chuoi = catDoiTuong(dl, j);
    if (!chuoi) continue;
    try {
      const o = JSON.parse(chuoi);
      if (o && typeof o === 'object' && !Array.isArray(o) && (typeof o.title === 'string' || typeof o.docNum === 'string')) return o;
    } catch { /* thử chỗ khác */ }
  }
  return null;
}

/**
 * `initialDoc` + thông tin từ sitemap → { rec, tieuDe } hoặc null (không có cả tiêu đề lẫn số hiệu). `rec` là bản ghi đưa vào báo cáo (đã làm sạch,
 * link dựng lại từ mã chứ không lấy từ trang); `tieuDe` là tiêu đề đầy đủ để lọc từ khoá.
 */
export function banGhiTuTrang(o, muc) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const tieuDe = lamSachChu(o.title, 2000);
  const so = lamSachChu(o.docNum, 60);
  if (!tieuDe && !so) return null;
  const tt = o.effStatus && typeof o.effStatus === 'object' ? o.effStatus : null;
  const ten = tt ? lamSachChu(tt.name, 60) : '';
  const ky = Array.isArray(o.documentIssues) && o.documentIssues[0] && typeof o.documentIssues[0] === 'object' ? o.documentIssues[0] : null;
  const nguoiKy = ky ? lamSachChu(`${lamSachChu(ky.personName, 60)}${ky.jobTitleName ? ` (${lamSachChu(ky.jobTitleName, 60)})` : ''}`, 120) : '';
  const rec = {
    id: muc.id,
    so,
    ten: tieuDe.slice(0, 500),
    loai: lamSachChu(o.docType && o.docType.name, 60),
    coQuan: lamSachChu(o.agencyName || (o.organization && o.organization.name), 120),
    ban: ngayTuChuoi(o.issueDate),
    hl: ngayTuChuoi(o.effFrom),
    het: ngayTuChuoi(o.effTo),
    tinhTrang: ten ? { ten, ma: lamSachChu(tt.code, 20).replace(/[^A-Za-z0-9_-]/g, '') } : null,
    capNhat: ngayTuChuoi(o.updatedDate),
    lastmod: muc.lastmod,
    url: muc.url,
    ky: nguoiKy,
  };
  return { rec, tieuDe };
}

/* ═══════════════ lệnh curl, chuyển hướng, nhịp độ ═══════════════ */
// Dấu tách các trường trong kết quả -w của curl: ký tự 0x1F không thể nằm trong URL.
const TACH = String.fromCharCode(31);
const MA_CHUNG_CHI = new Set([35, 51, 58, 59, 60, 77, 83, 90, 91]);
/** Mã thoát curl → 'chung_chi' | 'het_gio' | 'mang' | 'qua_lon' | 'khac'. */
export function phanLoaiLoiCurl(rc) {
  if (MA_CHUNG_CHI.has(rc)) return 'chung_chi';
  if (rc === 28) return 'het_gio';
  if ([6, 7, 52, 56, 18, 55, 92].includes(rc)) return 'mang';
  if (rc === 63) return 'qua_lon';
  return 'khac';
}

/**
 * Dòng lệnh curl cho MỘT yêu cầu: KHÔNG shell (mảng tham số), KHÔNG -L (chuyển hướng do máy tự theo, có kiểm tra), KHÔNG --compressed (tự giải nén
 * có TRẦN), KHÔNG -k (luôn kiểm chứng chỉ), không cookie. Chỉ https (trừ khi `goc` là máy chủ cục bộ của bộ kiểm). Có User-Agent khai tên thật.
 */
export function dungLenhCurl({ url, tep, loai = 'trang', goc = GOC }) {
  const sitemap = loai === 'sitemap';
  return ['-sS', '--proto', new URL(goc).protocol === 'https:' ? '=https' : '=http,https',
    '-m', sitemap ? '120' : '60', '--connect-timeout', '20', '--max-filesize', String(sitemap ? TOI_DA_BYTE_SITEMAP : TOI_DA_BYTE_TRANG),
    '-A', UA, '-H', 'Accept-Encoding: gzip', '-H', 'Accept-Language: vi,en;q=0.8', '-o', tep,
    '-w', ['%{http_code}', '%{url_effective}', '%{size_download}', '%{content_type}', '%{time_total}', '%{redirect_url}'].join(TACH),
    url];
}

/** Kết quả -w của curl → { http, urlCuoi, kich, loai, giay, chuyenTu }. */
export function docKetQuaCurl(stdout) {
  const p = String(stdout || '').trim().split(TACH);
  if (p.length < 6) return { http: 0, urlCuoi: '', kich: 0, loai: '', giay: 0, chuyenTu: '' };
  return { http: Number(p[0]) || 0, urlCuoi: p[1], kich: Number(p[2]) || 0, loai: p[3], giay: Number(p[4]) || 0, chuyenTu: p[5] };
}

export const DUONG_CURL = process.platform === 'darwin' && existsSync('/usr/bin/curl') ? '/usr/bin/curl' : 'curl';

export function spawnCurl(args) {
  return new Promise((resolve) => {
    // `-q` PHẢI là tham số đầu: bỏ qua ~/.curlrc (một dòng `insecure` ở đó sẽ lặng lẽ tắt kiểm chứng chứng chỉ). Trên macOS gọi thẳng /usr/bin/curl, không tìm theo PATH.
    const c = spawn(DUONG_CURL, ['-q', ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
    let ra = ''; let loi = '';
    c.stdout.on('data', (d) => { ra += d; });
    c.stderr.on('data', (d) => { loi += d; });
    c.on('error', (e) => resolve({ rc: 127, stdout: ra, stderr: String(e.message || e) }));
    c.on('close', (rc) => resolve({ rc: rc ?? 1, stdout: ra, stderr: loi }));
  });
}

const LY_DO_CURL = {
  chung_chi: 'Chứng chỉ bảo mật của vbpl.vn không hợp lệ, máy từ chối đọc (máy không bao giờ bỏ qua kiểm chứng chỉ)',
  het_gio: 'vbpl.vn không trả lời kịp (quá hạn giờ)',
  mang: 'Không kết nối được tới vbpl.vn (tên miền hoặc mạng)',
  qua_lon: 'Tệp tải về lớn bất thường, máy bỏ qua',
};

/**
 * Người tải: gom mọi yêu cầu tới vbpl.vn vào MỘT chỗ để nhịp độ, danh sách được phép, trần byte và thử lại được giữ chặt ở đây.
 *   tai(url, loai) → { ok, http, text, loiKieu, lyDo, dung }   (loai: 'sitemap' | 'trang'; dung = true khi bị chặn 401/403/429: nơi gọi PHẢI dừng cả lượt)
 * `chay`, `doc`, `xoa`, `kichThuoc`, `nghi`, `bay` truyền được để bộ kiểm không cần mạng / đồng hồ thật.
 */
export function taoNguoiTai({
  chay = spawnCurl, thuMuc, goc = GOC, doc = readFile, xoa = (p) => rm(p, { force: true }), kichThuoc = async (p) => (await stat(p)).size,
  nghi = (ms) => new Promise((r) => setTimeout(r, ms)), bay = () => Date.now(), gianCach = GIAN_CACH_MS, thuLaiSau = THU_LAI_SAU_MS,
  hetGio = () => false, log = () => {}, toiDaYeuCau = TOI_DA_YEU_CAU, giaiNen = gunzipSync,
} = {}) {
  const tep = path.join(thuMuc || os.tmpdir(), '_tam-quet.bin');
  const nhipToiThieu = Math.max(GIAN_CACH_TOI_THIEU_MS, gianCach); // luật cứng: KHÔNG BAO GIỜ dưới 3 giây, dù ai truyền vào bao nhiêu
  let hetYeuCauLuc = null;
  let soYeuCau = 0;

  const hong = (loiKieu, lyDo, them = {}) => ({ ok: false, http: 0, text: null, loiKieu, lyDo, dung: false, thuLai: false, ...them });

  async function mot(url, loai) {
    let hien = url;
    for (let chang = 0; chang <= TOI_DA_CHUYEN_HUONG; chang += 1) {
      // Lý do này đi vào báo cáo và hiện trên tab: KHÔNG kèm địa chỉ (có thể là chữ do trang ngoài điều khiển khi địa chỉ chuyển hướng); chi tiết chỉ ghi vào nhật ký máy.
      if (!diaChiDuocPhep(hien, goc)) { console.error(`[quet-phap-luat] từ chối địa chỉ ngoài danh sách: ${rutGon(hien, 120)}`); return hong('cam', 'Địa chỉ (hoặc nơi chuyển hướng) nằm ngoài danh sách được phép nên máy từ chối gọi'); }
      if (soYeuCau >= toiDaYeuCau) return hong('tran', `Đã đủ ${toiDaYeuCau} yêu cầu trong một lượt, máy dừng`);
      if (hetYeuCauLuc !== null) {
        const doiMs = Math.min(hetYeuCauLuc + nhipToiThieu - bay(), nhipToiThieu); // trần = đúng một nhịp: đồng hồ máy bị chỉnh lùi thì không đợi hàng giờ
        if (doiMs > 0) await nghi(doiMs);
      }
      soYeuCau += 1;
      const chuan = new URL(hien).href; // gọi đúng địa chỉ đã kiểm (đã chuẩn hoá dấu chấm, chữ hoa tên máy)
      log(`  GET ${rutGon(chuan.replace(goc, ''), 100)}`);
      const r = await chay(dungLenhCurl({ url: chuan, tep, loai, goc }));
      hetYeuCauLuc = bay();
      if (r.rc !== 0) {
        const k = phanLoaiLoiCurl(r.rc);
        return hong(k, LY_DO_CURL[k] || `Máy không mở được trang (mã lỗi curl ${r.rc})`, { thuLai: k === 'mang' || k === 'het_gio' });
      }
      const w = docKetQuaCurl(r.stdout);
      if (w.http >= 300 && w.http < 400) {
        if (!w.chuyenTu) return hong('chuyen_huong', `vbpl.vn trả mã ${w.http} nhưng không nói chuyển tới đâu`);
        hien = w.chuyenTu;
        continue;
      }
      if (w.http === 401 || w.http === 403 || w.http === 429) {
        return hong('chan', `vbpl.vn trả mã ${w.http} (${w.http === 429 ? 'giới hạn tốc độ' : 'từ chối truy cập'}), máy dừng ngay và không thử lại dồn dập`, { http: w.http, dung: true });
      }
      if (w.http === 404 || w.http === 410) return hong('khong_co', `vbpl.vn trả mã ${w.http}, không có trang này`, { http: w.http });
      if (w.http >= 500) return hong('http', `vbpl.vn trả mã ${w.http}, máy chủ của họ đang lỗi`, { http: w.http, thuLai: true });
      if (w.http < 200 || w.http >= 300) return hong('http', w.http ? `vbpl.vn trả mã ${w.http}` : 'vbpl.vn không trả mã nào', { http: w.http });
      // 2xx: đọc thân, kiểm cỡ (lần hai sau --max-filesize: có máy chủ gửi chunked không báo độ dài), giải nén gzip có TRẦN
      const tran = loai === 'sitemap' ? TOI_DA_BYTE_SITEMAP : TOI_DA_BYTE_TRANG;
      let kich = -1;
      try { kich = await kichThuoc(tep); } catch { /* không đo được: bước đọc tự báo lỗi */ }
      if (kich > tran + 1024) return hong('qua_lon', LY_DO_CURL.qua_lon, { http: w.http });
      let buf = null;
      try { buf = await doc(tep); } catch { buf = null; }
      if (!buf) return hong('doc_hong', 'Máy tải được trang nhưng không đọc được tệp đã tải', { http: w.http });
      if (buf.length > 2 && buf[0] === 0x1f && buf[1] === 0x8b) {
        try { buf = giaiNen(buf, { maxOutputLength: tran }); } catch (e) {
          return e && e.code === 'ERR_BUFFER_TOO_LARGE' ? hong('qua_lon', LY_DO_CURL.qua_lon, { http: w.http }) : hong('doc_hong', 'Không giải nén được gzip', { http: w.http });
        }
      }
      if (buf.length > tran) return hong('qua_lon', LY_DO_CURL.qua_lon, { http: w.http });
      return { ok: true, http: w.http, text: new TextDecoder('utf-8').decode(buf), loiKieu: '', lyDo: '', dung: false, thuLai: false };
    }
    return hong('chuyen_huong', `vbpl.vn chuyển hướng quá ${TOI_DA_CHUYEN_HUONG} lần`);
  }

  return {
    get soYeuCau() { return soYeuCau; },
    async tai(url, loai = 'trang') {
      let kq = await mot(url, loai);
      try {
        if (!kq.ok && kq.thuLai && !hetGio()) {
          await nghi(thuLaiSau); // tối đa MỘT lần thử lại
          kq = await mot(url, loai);
        }
      } finally { await Promise.resolve(xoa(tep)).catch(() => {}); }
      return kq;
    },
  };
}

/* ═══════════════ trạng thái "đã thấy" trên Mac ═══════════════ */
export const trangThaiRong = () => ({ v: 1, lanChay: null, daThay: {}, cho: {}, lichSu: [], ganDay: null, hongTu: null });

const RE_MA = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/;
const RE_SLUG = /^[A-Za-z0-9_-]{1,1200}$/;
const dungUrl = (slug, id, goc = GOC) => `${goc}/van-ban/chi-tiet/${slug}--${id}`;

/** Bản ghi (đã đọc từ tệp trạng thái hoặc từ trang) → bản ghi sạch cùng dạng báo cáo, hoặc null. Dùng cả khi nạp lại trạng thái (tệp có thể bị sửa tay). */
function lamSachBanGhi(r, goc = GOC) {
  if (!r || typeof r !== 'object' || !RE_MA.test(String(r.id || ''))) return null;
  if (typeof r.url !== 'string' || !diaChiDuocPhep(r.url, goc)) return null;
  const tt = r.tinhTrang && typeof r.tinhTrang === 'object' ? { ten: lamSachChu(r.tinhTrang.ten, 60), ma: lamSachChu(r.tinhTrang.ma, 20).replace(/[^A-Za-z0-9_-]/g, '') } : null;
  const ten = lamSachChu(r.ten, 500);
  if (!ten && !lamSachChu(r.so, 60)) return null;
  return {
    id: r.id, so: lamSachChu(r.so, 60), ten, loai: lamSachChu(r.loai, 60), coQuan: lamSachChu(r.coQuan, 120),
    ban: ngayTuChuoi(r.ban), hl: ngayTuChuoi(r.hl), het: ngayTuChuoi(r.het), tinhTrang: tt && tt.ten ? tt : null, capNhat: ngayTuChuoi(r.capNhat),
    lastmod: ngayTuChuoi(r.lastmod), url: new URL(r.url).href, ky: lamSachChu(r.ky, 120),
    khoa: Array.isArray(r.khoa) ? r.khoa.map((k) => lamSachChu(k, 40)).filter((k) => TU_KHOA.includes(k)).slice(0, 8) : [],
    cd: r.cd === 'doi' || r.cd === 'gan' ? r.cd : 'moi', thay: laIso(r.thay) ? new Date(r.thay).toISOString() : null,
  };
}

/** Chuỗi JSON trạng thái trên Mac → trạng thái hợp lệ; hỏng/lạ thì RỖNG (coi như lần đầu, không báo "mới"). Từng trường được kiểm lại. */
export function docTrangThai(chuoi, goc = GOC) {
  try {
    const o = JSON.parse(String(chuoi));
    if (!o || typeof o !== 'object' || o.v !== 1 || !laIso(o.lanChay) || !o.daThay || typeof o.daThay !== 'object' || Array.isArray(o.daThay)) return trangThaiRong();
    const daThay = {};
    for (const [id, lm] of Object.entries(o.daThay)) if (RE_MA.test(id) && laNgay(lm)) daThay[id] = lm;
    const cho = {};
    for (const [id, c] of Object.entries(o.cho && typeof o.cho === 'object' && !Array.isArray(o.cho) ? o.cho : {})) {
      if (RE_MA.test(id) && c && typeof c === 'object' && typeof c.slug === 'string' && RE_SLUG.test(c.slug) && laNgay(c.lm)) {
        cho[id] = { slug: c.slug, lm: c.lm, n: Math.min(TOI_DA_LAN_THU, Math.max(0, Math.trunc(Number(c.n)) || 0)), tu: laNgay(c.tu) ? c.tu : c.lm, cd: c.cd === 'doi' || c.cd === 'gan' ? c.cd : 'moi' };
      }
    }
    const lichSu = (Array.isArray(o.lichSu) ? o.lichSu : []).map((r) => lamSachBanGhi(r, goc)).filter(Boolean).slice(0, TOI_DA_LICH_SU);
    let ganDay = null;
    if (o.ganDay && typeof o.ganDay === 'object' && laIso(o.ganDay.luc)) {
      ganDay = { luc: new Date(o.ganDay.luc).toISOString(), muc: (Array.isArray(o.ganDay.muc) ? o.ganDay.muc : []).map((r) => lamSachBanGhi(r, goc)).filter(Boolean).slice(0, TOI_DA_MOI_BAO_CAO) };
    }
    return { v: 1, lanChay: new Date(o.lanChay).toISOString(), daThay, cho, lichSu, ganDay, hongTu: laIso(o.hongTu) ? new Date(o.hongTu).toISOString() : null };
  } catch { return trangThaiRong(); }
}

/* ═══════════════ báo cáo cho web ═══════════════ */
const sapTheoMoi = (a, b) => String(b.thay || '').localeCompare(String(a.thay || '')) || String(b.lastmod || '').localeCompare(String(a.lastmod || '')) || String(a.id).localeCompare(String(b.id));

/**
 * Báo cáo cho web (lược đồ v:1, chỉ THÊM trường mới nên web cũ vẫn đọc được). `moi` = lịch sử văn bản KHỚP TỪ KHOÁ máy thấy trong 30 ngày gần nhất (mới nhất trước,
 * tối đa 60) nên một báo cáo lỗi vẫn mang kết quả các lần trước; `khac` = văn bản đổi hôm nay nhưng không khớp từ khoá (tối đa 60); `ganDay` = văn bản khớp có
 * ngày sửa trong 7 ngày trước lần quét đầu (chỉ có trong 14 ngày đầu); `lanDau` = máy mới ghi mốc.
 */
export function dungBaoCao({ luc, lanDau, nguon, lichSu = [], khac = [], ganDay = [] }) {
  const moi = lichSu.slice().sort(sapTheoMoi).slice(0, TOI_DA_MOI_BAO_CAO);
  const idMoi = new Set(moi.map((m) => m.id));
  return {
    v: 1,
    chay: luc,
    lanDau: !!lanDau,
    nguon: [nguon],
    moi,
    khac: khac.slice(0, TOI_DA_KHAC),
    // Một văn bản đã có trong `moi` (bản mới hơn) thì không hiện lại ở `ganDay` (bản cũ hơn của chính nó).
    ganDay: ganDay.filter((g) => !idMoi.has(g.id)).slice(0, TOI_DA_MOI_BAO_CAO),
  };
}

/** Chuỗi JSON của báo cáo, bảo đảm KHÔNG vượt `toiDa` byte (web từ chối tệp > 1 MB): vượt thì bỏ dần `khac`, `ganDay`, rồi mục cuối của `moi`. */
export function thuGonBaoCao(baoCao, toiDa = TOI_DA_BAO_CAO_BYTE) {
  let b = baoCao;
  let chuoi = JSON.stringify(b);
  if (Buffer.byteLength(chuoi) <= toiDa) return { baoCao: b, chuoi, catBot: 0 };
  b = { ...baoCao, moi: [...baoCao.moi], khac: [], ganDay: [...baoCao.ganDay] };
  chuoi = JSON.stringify(b);
  while (Buffer.byteLength(chuoi) > toiDa && (b.ganDay.length > 0 || b.moi.length > 0)) {
    if (b.ganDay.length > 0) b.ganDay.length = Math.max(0, b.ganDay.length - 5); else b.moi.length = Math.max(0, b.moi.length - 5);
    chuoi = JSON.stringify(b);
  }
  return { baoCao: b, chuoi, catBot: baoCao.khac.length + baoCao.ganDay.length - b.ganDay.length + baoCao.moi.length - b.moi.length };
}

/* ═══════════════ một lượt quét ═══════════════ */
/** Thứ tự mở trang: tiêu đề (slug) khớp từ khoá trước, rồi slug dài bất thường (có thể bị cắt, không dám bỏ qua), rồi còn lại; trong cùng nhóm mới nhất trước. */
export function xepUuTien(ungVien) {
  const uu = (u) => (khopSlug(u.slug).length ? 0 : u.slug.length >= NGUONG_SLUG_DAI ? 1 : 2);
  return ungVien.map((u) => ({ ...u, uu: uu(u) })).sort((a, b) => a.uu - b.uu || (a.lastmod < b.lastmod ? 1 : a.lastmod > b.lastmod ? -1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

const dem = (n, dv) => `${n} ${dv}`;

/**
 * MỘT lượt quét (không đụng đĩa hay kho tệp): chỉ mục → sitemap → so sánh → mở trang → báo cáo + trạng thái mới + cờ loi (nguồn lỗi).
 * Nguồn lỗi KHÔNG làm hỏng trạng thái đã thấy: lỗi ở sitemap thì trạng thái giữ nguyên; lỗi giữa chừng khi mở trang thì mục chưa đọc được xếp vào hàng đợi `cho`.
 */
export async function quetMotLuot({
  trangThai = trangThaiRong(), nguoiTai, bay = () => new Date(), goc = GOC, toiDaTrang = TOI_DA_TRANG, toiThieuMuc = TOI_THIEU_MUC, hetGio = () => false, log = () => {},
}) {
  const luc = bay().toISOString();
  const homNay = ngayVN(luc);
  const cu = trangThai;
  const lanDau = !cu.lanChay || Object.keys(cu.daThay).length === 0;
  const ganDayCon = cu.ganDay && Date.parse(cu.ganDay.luc) >= Date.parse(luc) - NGAY_GIU_GAN_DAY * NGAY_MS ? cu.ganDay : null;
  const nguon = {
    ma: MA_NGUON, ten: TEN_NGUON, tt: 'ok', ghi: '', soMuc: 0, soDoi: 0, soDoc: 0, soKhop: 0, soKhac: 0, soCho: 0, soTep: 0, canhBao: [], hongNgayLien: 0,
  };

  const thatBaiSitemap = (lyDo) => {
    nguon.tt = 'loi';
    nguon.loi = lamSachChu(lyDo, 300);
    nguon.ghi = 'Không đọc được sitemap của vbpl.vn nên lượt này chưa so được gì. Báo cáo giữ kết quả các lần trước; máy thử lại sáng mai.';
    const tt = { ...cu, hongTu: cu.hongTu || luc };
    nguon.hongNgayLien = soNgayLech(ngayVN(tt.hongTu), homNay) + 1;
    log(`  LỖI sitemap: ${nguon.loi}`);
    return {
      baoCao: dungBaoCao({ luc, lanDau, nguon, lichSu: cu.lichSu, ganDay: ganDayCon ? ganDayCon.muc : [] }),
      trangThai: tt, loi: true, lyDoLoi: nguon.loi, soYeuCau: nguoiTai.soYeuCau,
    };
  };

  // 1. chỉ mục
  const ci = await nguoiTai.tai(`${goc}/sitemap.xml`, 'sitemap');
  if (!ci.ok) return thatBaiSitemap(ci.lyDo);
  const chiMuc = docChiMuc(ci.text, goc);
  if (!chiMuc.ok) return thatBaiSitemap(chiMuc.loi);

  // 2. các tệp sitemap con: tệp 1 có ngày sửa MỚI NHẤT; chốt chặn: mục cũ nhất của tệp vừa đọc vẫn mới hơn mốc thì đọc tiếp tệp sau
  const moc = lanDau ? truNgay(homNay, NGAY_GAN_DAY) : truNgay(ngayVN(cu.lanChay), NGAY_AN_TOAN);
  const theoMa = new Map();
  let chamMoc = false; let cuNhat = '';
  for (let n = 1; n <= TOI_DA_TEP_SITEMAP; n += 1) {
    if (!chiMuc.soTep.has(n)) { nguon.canhBao.push(`Chỉ mục sitemap không có sitemap/${n}.xml nên chưa đọc được tới mốc ${ngayHienThi(moc)}`); break; }
    const t = await nguoiTai.tai(`${goc}/sitemap/${n}.xml`, 'sitemap');
    if (!t.ok) return thatBaiSitemap(`sitemap/${n}.xml: ${t.lyDo}`);
    const d = docSitemap(t.text, goc, toiThieuMuc);
    if (!d.ok) return thatBaiSitemap(`sitemap/${n}.xml: ${d.loi}`);
    nguon.soTep += 1;
    cuNhat = d.muc.reduce((a, m) => (m.lastmod < a ? m.lastmod : a), '9999-12-31');
    for (const m of d.muc) { const x = theoMa.get(m.id); if (!x || m.lastmod > x.lastmod) theoMa.set(m.id, m); }
    if (cuNhat < moc) { chamMoc = true; break; }
  }
  if (!chamMoc && !nguon.canhBao.length) nguon.canhBao.push(`Đã đọc ${TOI_DA_TEP_SITEMAP} tệp sitemap mà mục cũ nhất (${ngayHienThi(cuNhat)}) vẫn mới hơn mốc ${ngayHienThi(moc)}: có thể còn văn bản chưa thấy`);
  const muc = [...theoMa.values()];
  nguon.soMuc = muc.length;

  // 3. so sánh với trạng thái: MỚI (mã chưa thấy) hoặc ĐỔI (ngày sửa khác), chỉ xét mục có ngày sửa từ mốc trở đi
  const ungVien = [];
  for (const m of muc) {
    if (m.lastmod < moc) continue;
    const truoc = cu.daThay[m.id];
    if (lanDau) ungVien.push({ ...m, cd: 'gan', n: 0 });
    else if (truoc === undefined) ungVien.push({ ...m, cd: 'moi', n: 0 });
    else if (truoc !== m.lastmod) ungVien.push({ ...m, cd: 'doi', n: 0 });
  }
  // Ngày có quá nhiều văn bản đổi cùng lúc (vd 08/05/2026: gần 4.000 văn bản) là cập nhật hàng loạt, không phải sửa từng văn bản: ghi nhận nhưng không mở từng trang.
  const theoNgay = new Map();
  for (const u of ungVien) theoNgay.set(u.lastmod, (theoNgay.get(u.lastmod) || 0) + 1);
  const ngayHangLoat = [...theoNgay].filter(([, n]) => n >= NGUONG_HANG_LOAT).map(([d]) => d).sort();
  for (const d of ngayHangLoat) nguon.canhBao.push(`Ngày ${ngayHienThi(d)} có ${theoNgay.get(d)} văn bản đổi cùng lúc (cập nhật hàng loạt): máy chỉ mở văn bản MỚI có tiêu đề khớp từ khoá, các văn bản chỉ bị sửa lại thì ghi nhận chứ không mở`);
  // Ngày hàng loạt: bỏ các văn bản chỉ bị "sửa lại" (đã thấy từ trước), nhưng GIỮ văn bản MỚI (mã chưa thấy) có tiêu đề khớp từ khoá, kẻo một văn bản thật đăng cùng ngày bị lọt mất.
  const thuong = ungVien.filter((u) => !ngayHangLoat.includes(u.lastmod) || (u.cd === 'moi' && khopSlug(u.slug).length > 0));
  nguon.soDoi = thuong.length;

  // hàng đợi đọc lại từ lượt trước (hết lượt thử, quá hạn, hay đã trùng với mục sitemap thì bỏ/gộp)
  const cuaMa = new Map(thuong.map((u) => [u.id, u]));
  for (const [id, c] of Object.entries(cu.cho)) {
    if (c.tu < truNgay(homNay, NGAY_GIU_CHO)) continue;
    const u = cuaMa.get(id);
    if (u) { u.n = c.n; continue; }
    thuong.push({ id, slug: c.slug, lastmod: c.lm, url: dungUrl(c.slug, id, goc), cd: c.cd, n: c.n, tuCho: true });
  }
  let ke = xepUuTien(thuong);
  if (lanDau) ke = ke.filter((u) => u.uu <= 1); // lần đầu chỉ dựng `ganDay`: không mở trang không khớp
  const ke40 = ke.slice(0, toiDaTrang);
  const conLai = ke.slice(toiDaTrang);

  // 4. mở trang
  const khop = []; const khac = []; const thatBai = []; let soKhongCo = 0; let bichan = null; let soKhacTong = 0; let hetYeuCau = false;
  const chuaDoc = [...conLai];
  for (let i = 0; i < ke40.length; i += 1) {
    const u = ke40[i];
    if (bichan || hetYeuCau || hetGio()) { chuaDoc.push(u); continue; }
    const r = await nguoiTai.tai(u.url, 'trang');
    if (r.dung) { bichan = r; chuaDoc.push(u); continue; }
    if (r.loiKieu === 'tran') { hetYeuCau = true; chuaDoc.push(u); continue; } // đủ hạn mức yêu cầu của lượt: KHÔNG phải trang hỏng, không tính lần thử
    if (!r.ok) {
      if (r.loiKieu === 'khong_co') { soKhongCo += 1; continue; }
      thatBai.push({ u, lyDo: r.lyDo, kieu: 'mang' });
      continue;
    }
    const o = docInitialDoc(r.text);
    const bg = o ? banGhiTuTrang(o, u) : null;
    if (!bg) { thatBai.push({ u, lyDo: 'Trang không còn khối dữ liệu văn bản (initialDoc): trang có thể đã đổi cấu trúc', kieu: 'cau_truc' }); continue; }
    nguon.soDoc += 1;
    const tuKhoa = khopTuKhoa(bg.tieuDe);
    if (tuKhoa.length) khop.push({ ...bg.rec, khoa: tuKhoa, cd: u.cd, thay: luc });
    else { soKhacTong += 1; khac.push({ so: bg.rec.so, ten: (bg.rec.ten || bg.rec.so).slice(0, 300), url: bg.rec.url, lastmod: bg.rec.lastmod }); } // web cắt `ten` ở 300 và bỏ mục không có tên: robot ghi đúng như vậy để hai phía đếm khớp
  }
  nguon.soKhop = khop.length;
  nguon.soKhac = soKhacTong;
  const soBoQua = ke.filter((u) => u.uu === 2).length - ke40.filter((u) => u.uu === 2).length;
  const tinhKhacBoQua = lanDau ? 0 : soBoQua;

  // 5. nguồn lỗi? (bị chặn, hoặc ít nhất một nửa số trang đáng lẽ đọc được mà không đọc được)
  const thu = nguon.soDoc + thatBai.length;
  const soCauTruc = thatBai.filter((x) => x.kieu === 'cau_truc').length;
  if (bichan) {
    nguon.tt = 'loi';
    nguon.loi = bichan.lyDo;
  } else if (thatBai.length > 0 && thatBai.length >= 0.5 * thu && (soCauTruc > 0 || thatBai.length >= 3 || (nguon.soDoc === 0 && thatBai.length >= 2))) {
    // Lỗi MẠNG/5xx lẻ (1 trang, hoặc 2 trang mà vẫn đọc được trang khác) chỉ là cảnh báo: không làm cả nguồn đỏ nhiều ngày liền. Trang mở được mà thiếu initialDoc (dấu hiệu ĐỔI CẤU TRÚC) vẫn tính theo một nửa như cũ.
    const cauTruc = thatBai.filter((x) => x.kieu === 'cau_truc').length;
    nguon.tt = 'loi';
    nguon.loi = cauTruc >= thatBai.length / 2
      ? `Trang văn bản của vbpl.vn có thể đã đổi cấu trúc: không thấy dữ liệu văn bản ở ${cauTruc}/${thu} trang đã mở. Máy giữ kết quả các lần trước và thử lại sáng mai.`
      : `Không mở được ${thatBai.length}/${thu} trang văn bản của vbpl.vn (${rutGon(thatBai[0].lyDo, 120)}). Máy giữ kết quả các lần trước và thử lại sáng mai.`;
  } else if (thatBai.length > 0) {
    nguon.canhBao.push(`${dem(thatBai.length, 'trang')} chưa mở được (${rutGon(thatBai[0].lyDo, 100)}), máy thử lại sáng mai`);
  }
  if (soKhongCo) nguon.canhBao.push(`${dem(soKhongCo, 'trang')} không còn trên vbpl.vn (mã 404/410), máy bỏ qua`);
  if (hetYeuCau) nguon.canhBao.push(`Đã đủ ${TOI_DA_YEU_CAU} yêu cầu trong một lượt, phần còn lại để sáng mai`);

  // 6. trạng thái mới
  const batDauCuaSo = truNgay(homNay, NGAY_GIU_DA_THAY);
  const daThay = {};
  for (const [id, lm] of Object.entries(cu.daThay)) if (lm >= batDauCuaSo) daThay[id] = lm;
  for (const m of muc) if (m.lastmod >= batDauCuaSo) daThay[m.id] = m.lastmod;
  const khoaDaThay = Object.keys(daThay);
  if (khoaDaThay.length > TOI_DA_DA_THAY) {
    for (const id of khoaDaThay.sort((a, b) => (daThay[a] < daThay[b] ? 1 : daThay[a] > daThay[b] ? -1 : 0)).slice(TOI_DA_DA_THAY)) delete daThay[id];
  }
  // hàng đợi: mục (khớp slug hoặc slug dài) chưa mở được vì hết hạn mức / bị chặn / hết giờ; và mục mở hỏng chưa quá số lượt thử
  const cho = {};
  const xepCho = (u, n) => { cho[u.id] = { slug: u.slug, lm: u.lastmod, n, tu: u.tuCho && cu.cho[u.id] ? cu.cho[u.id].tu : homNay, cd: u.cd }; };
  for (const u of chuaDoc) if (u.uu <= 1) xepCho(u, u.n);
  let boCuoc = 0;
  for (const x of thatBai) { if (x.u.n + 1 >= TOI_DA_LAN_THU) boCuoc += 1; else xepCho(x.u, x.u.n + 1); }
  if (boCuoc) nguon.canhBao.push(`${dem(boCuoc, 'trang')} hỏng quá ${TOI_DA_LAN_THU} lượt liền nên máy bỏ khỏi hàng đợi`);
  const dsCho = Object.entries(cho);
  if (dsCho.length > TOI_DA_CHO) {
    for (const [id] of dsCho.sort((a, b) => (a[1].lm < b[1].lm ? 1 : a[1].lm > b[1].lm ? -1 : 0)).slice(TOI_DA_CHO)) delete cho[id];
    nguon.canhBao.push(`Hàng đợi đọc lại quá ${TOI_DA_CHO} trang, máy bỏ bớt phần cũ nhất`);
  }
  nguon.soCho = Object.keys(cho).length;

  // lịch sử văn bản khớp (30 ngày), trùng mã thì bản mới thay bản cũ
  const hanLichSu = Date.parse(luc) - NGAY_GIU_LICH_SU * NGAY_MS;
  const moiTheoMa = new Map(cu.lichSu.filter((r) => r.thay && Date.parse(r.thay) >= hanLichSu).map((r) => [r.id, r]));
  const khopMoi = khop.filter((r) => r.cd !== 'gan');
  for (const r of khopMoi) moiTheoMa.set(r.id, r);
  const lichSu = [...moiTheoMa.values()].sort(sapTheoMoi).slice(0, TOI_DA_LICH_SU);
  // `ganDay`: lần đầu = các văn bản khớp đọc được ngay lượt đó; các lượt sau giữ nguyên 14 ngày, cộng thêm phần "gần đây" mà lượt đầu chưa kịp mở (quá hạn mức 40 trang) nay mới đọc xong
  const ganMoi = khop.filter((r) => r.cd === 'gan');
  const ganDayMoi = lanDau || ganMoi.length
    ? { luc: !lanDau && ganDayCon ? ganDayCon.luc : luc, muc: [...(!lanDau && ganDayCon ? ganDayCon.muc : []), ...ganMoi].sort(sapTheoMoi).slice(0, TOI_DA_MOI_BAO_CAO) }
    : ganDayCon;

  const tt = { v: 1, lanChay: luc, daThay, cho, lichSu, ganDay: ganDayMoi, hongTu: nguon.tt === 'loi' ? (cu.hongTu || luc) : null };
  nguon.hongNgayLien = tt.hongTu ? soNgayLech(ngayVN(tt.hongTu), homNay) + 1 : 0;

  // 7. chữ tóm tắt cho người đọc
  const tomTat = [];
  if (lanDau) {
    tomTat.push(`Lần quét đầu: máy ghi mốc ${Object.keys(daThay).length} văn bản (ngày sửa trong ${NGAY_GIU_DA_THAY} ngày gần nhất), chưa báo "mới"`);
    tomTat.push(`đã mở ${dem(nguon.soDoc, 'trang')} của văn bản sửa trong ${NGAY_GAN_DAY} ngày gần nhất mà tiêu đề có thể khớp từ khoá, để thẻ trên tab có sẵn vài văn bản`);
  } else {
    tomTat.push(`Đã đọc ${nguon.soMuc} mục sitemap (${nguon.soTep} tệp), ${nguon.soDoi} văn bản mới hoặc đổi từ ngày ${ngayHienThi(moc)}`);
    tomTat.push(`mở ${dem(nguon.soDoc, 'trang')}, ${nguon.soKhop} khớp từ khoá`);
    if (tinhKhacBoQua > 0) tomTat.push(`${dem(tinhKhacBoQua, 'văn bản')} không có từ khoá trong tiêu đề, vượt hạn mức ${toiDaTrang} trang mỗi lượt nên máy chưa mở`);
  }
  if (nguon.soCho) tomTat.push(`${dem(nguon.soCho, 'trang')} chờ mở ở lượt sau`);
  nguon.ghi = `${tomTat.join('; ')}.`;
  nguon.canhBao = nguon.canhBao.map((c) => lamSachChu(c, 300)).slice(0, 8);

  log(`  ${nguon.tt} · mục sitemap=${nguon.soMuc} · đổi=${nguon.soDoi} · trang đọc=${nguon.soDoc} · khớp=${nguon.soKhop} · không khớp=${nguon.soKhac} · chờ=${nguon.soCho}${lanDau ? ' [mốc đầu]' : ''}`);
  return {
    baoCao: dungBaoCao({ luc, lanDau, nguon, lichSu, khac: khac.sort((a, b) => (a.lastmod < b.lastmod ? 1 : a.lastmod > b.lastmod ? -1 : 0)).map(({ so, ten, url }) => ({ so, ten, url })), ganDay: ganDayMoi ? ganDayMoi.muc : [] }),
    trangThai: tt, loi: nguon.tt === 'loi', lyDoLoi: nguon.loi || '', soYeuCau: nguoiTai.soYeuCau,
  };
}

/* ═══════════════ phần CHẠY THẬT (kho tệp, tệp trạng thái, dòng lệnh) ═══════════════ */
let _gcs = null;
async function gcs() {
  if (_gcs) return _gcs;
  const { Storage } = await import('@google-cloud/storage');
  const khoa = process.env.COZY_SA || path.join(os.homedir(), 'cozy-live', 'sa.json');
  const c = JSON.parse(await readFile(khoa, 'utf8'));
  _gcs = new Storage({ projectId: c.project_id || 'baocaosanv2', keyFilename: khoa });
  return _gcs;
}

/** Chờ `p` tối đa `ms`; quá hạn thì ném lỗi `lyDo`. Hẹn giờ được dọn ngay khi xong. */
async function voiHanGio(p, ms, lyDo) {
  let t;
  try {
    return await Promise.race([p, new Promise((_, tu) => { t = setTimeout(() => tu(new Error(lyDo)), ms); })]);
  } finally { clearTimeout(t); }
}

/** Ghi một tệp JSON lên kho tệp, thử lại 3 lần (mạng chớp không được làm mất báo cáo), mỗi lần có hạn giờ (kết nối nửa chết không được treo cả lượt). */
export async function taiLenGcs(duongDan, chuoi, { khach = gcs, nghi = (ms) => new Promise((r) => setTimeout(r, ms)), hanMoiLan = 60_000 } = {}) {
  let loi;
  for (let i = 0; i < 3; i += 1) {
    try {
      const s = await khach();
      await voiHanGio(
        s.bucket(BUCKET).file(duongDan).save(chuoi, { contentType: 'application/json', resumable: false }),
        hanMoiLan, `kho tệp không trả lời sau ${Math.round(hanMoiLan / 1000)} giây`,
      );
      return;
    } catch (e) { loi = e; await nghi(2000 * (i + 1)); }
  }
  throw loi;
}

/** Thử ghi rồi xoá một tệp nhỏ ở kho tệp (bộ cài dùng): bắt thiếu thư viện, khoá sai, thiếu quyền ghi, mất mạng TRƯỚC khi đăng ký hẹn giờ. */
export async function thuKho({ khach = gcs, han = 60_000 } = {}) {
  await voiHanGio(
    (async () => {
      const s = await khach();
      const f = s.bucket(BUCKET).file('phapluat/quet/_thu-ghi.json');
      await f.save('{"thu":true}', { contentType: 'application/json', resumable: false });
      await f.delete();
    })(),
    han, `kho tệp không trả lời sau ${Math.round(han / 1000)} giây`,
  );
}

/** Đợi có mạng (phân giải được tên máy chủ kho tệp) tối đa `toiDaMs`: lượt chạy lúc khởi động có thể chạy trước khi mạng lên. true = có mạng. */
export async function choMang({ tra = (h) => lookup(h), toiDaMs = 120_000, buoc = 10_000, nghi = (ms) => new Promise((r) => setTimeout(r, ms)), bay = Date.now } = {}) {
  const han = bay() + toiDaMs;
  for (;;) {
    try { await tra('storage.googleapis.com'); return true; } catch { /* chưa có mạng */ }
    if (bay() >= han) return false;
    await nghi(buoc);
  }
}

/** Khoá thư mục (mkdir nguyên tử): hai lượt chạy chồng nhau dẫm lên tệp tạm. Khoá quá 60 phút là khoá chết → chiếm lại. null = lượt khác đang chạy. */
export async function layKhoa(thuMuc, bay = Date.now()) {
  const khoa = path.join(thuMuc, 'khoa');
  try {
    await mkdir(khoa);
  } catch (e) {
    if (!e || e.code !== 'EEXIST') throw e;
    let tuoi = 0;
    try { tuoi = bay - (await stat(khoa)).mtimeMs; } catch { /* khoá vừa được nhả */ }
    if (tuoi <= 60 * 60e3) return null;
    // Hai lượt cùng thấy khoá chết có thể đua nhau xoá/tạo lại: bất kỳ lỗi nào ở đây nghĩa là lượt khác đã chiếm khoá trước, bỏ qua lượt này.
    try { await rm(khoa, { recursive: true, force: true }); await mkdir(khoa); } catch { return null; }
  }
  await writeFile(path.join(khoa, 'pid'), `${process.pid} ${new Date(bay).toISOString()}`, 'utf8').catch(() => {});
  return khoa;
}

/** Dọn thư mục tạm `tam-*` còn sót của lượt chạy bị giết giữa chừng (quá 6 giờ). Không bao giờ đụng tệp khác. */
export async function donTamCu(thuMuc, bay = Date.now()) {
  let ds = [];
  try { ds = await readdir(thuMuc); } catch { return 0; }
  let n = 0;
  for (const f of ds) {
    if (!/^tam-/.test(f)) continue;
    try {
      const p = path.join(thuMuc, f);
      if (bay - (await stat(p)).mtimeMs > 6 * 3600e3) { await rm(p, { recursive: true, force: true }); n += 1; }
    } catch { /* thôi */ }
  }
  return n;
}

function thamSo(argv) {
  const o = { ra: '', thuKho: false, toiDaTrang: null, sai: '' };
  for (const a of argv) {
    if (a.startsWith('--ra=')) { o.ra = a.slice(5); if (!o.ra) o.sai = '--ra= phải kèm đường dẫn tệp (để trống sẽ bị coi là chạy thật)'; }
    else if (a === '--thu-kho') o.thuKho = true;
    else if (a.startsWith('--toi-da-trang=')) {
      const n = Number(a.slice(15));
      if (Number.isInteger(n) && n >= 1 && n <= TOI_DA_TRANG) o.toiDaTrang = n; else o.sai = `--toi-da-trang phải là số nguyên từ 1 đến ${TOI_DA_TRANG}`;
    } else o.sai = `tham số lạ: ${rutGon(a, 40)}`;
  }
  return o;
}

/**
 * Một lượt chạy. `ngoai` chỉ để bộ kiểm thay nơi tải lên / thư mục / đồng hồ / máy chủ (chạy thật không truyền gì).
 * --ra=tệp là chạy THỬ: không tải gì lên kho tệp và KHÔNG đổi trạng thái "đã thấy" (thử bao nhiêu lần cũng không làm mất mục mới của lần chạy thật).
 */
export async function main(argv = [], ngoai = {}) {
  const o = thamSo(argv);
  const thuMuc = ngoai.thuMuc || process.env.QUET_PHAP_LUAT_THU_MUC || path.join(os.homedir(), 'cozy-quet-phap-luat');
  const duongTT = path.join(thuMuc, 'trang-thai.json');
  const taiLen = ngoai.taiLen || taiLenGcs;
  const gio = () => new Date().toLocaleTimeString('vi-VN', { hour12: false });
  const log = (s) => console.log(`[quet-phap-luat ${gio()}] ${s}`);
  if (o.sai) { console.error(`[quet-phap-luat ${gio()}] ${o.sai}`); return 2; }
  if (o.toiDaTrang && !o.ra) {
    console.error(`[quet-phap-luat ${gio()}] --toi-da-trang chỉ dùng kèm --ra=tệp (chạy thử): đọc ít trang hơn rồi tải lên kho tệp sẽ làm báo cáo thiếu.`);
    return 2;
  }
  if (o.thuKho) {
    try { await thuKho({ khach: ngoai.khach || gcs }); log('thử kho tệp: ghi rồi xoá một tệp nhỏ OK'); return 0; } catch (e) {
      console.error(`[quet-phap-luat ${gio()}] THỬ KHO TỆP HỎNG: ${String((e && e.message) || e).slice(0, 200)}`);
      return 1;
    }
  }
  let khoa = null; let tam = null;
  try {
    await mkdir(thuMuc, { recursive: true });
    if (!o.ra) {
      khoa = await layKhoa(thuMuc);
      if (!khoa) { log('lượt khác đang chạy (khoá thư mục), bỏ qua lượt này'); return 0; }
      if (!ngoai.taiLen) await gcs(); // nạp thư viện kho tệp + khoá ngay đầu lượt: thiếu module / sa.json sai thì hỏng NGAY, không phải sau vài phút đi mở trang
      if (!ngoai.boQuaChoMang && !(await choMang())) log('cảnh báo: chưa thấy mạng sau 2 phút, vẫn chạy');
      await donTamCu(thuMuc);
    }
    tam = await mkdtemp(path.join(thuMuc, 'tam-'));
    let trangThai = trangThaiRong();
    try { trangThai = docTrangThai(await readFile(duongTT, 'utf8'), ngoai.goc || GOC); } catch { /* chưa có tệp: lần đầu */ }
    const bay = ngoai.bay ? () => new Date(ngoai.bay()) : () => new Date();
    // launchd chạy thêm một lượt mỗi lần đăng nhập/khởi động lại (RunAtLoad, để bù lượt 7:45 bị lỡ khi máy tắt): vừa chạy xong chưa đủ GIO_GIUA_HAI_LUOT giờ thì BỎ QUA,
    // giữ đúng cam kết "mỗi sáng một lượt" với vbpl.vn và không ghi đè báo cáo bằng một lượt không có gì mới. QUET_PHAP_LUAT_EP=1 để chạy ép bằng tay.
    if (!o.ra && !process.env.QUET_PHAP_LUAT_EP && trangThai.lanChay) {
      const gio_ = (bay().getTime() - Date.parse(trangThai.lanChay)) / 3600e3;
      if (gio_ >= 0 && gio_ < GIO_GIUA_HAI_LUOT) { log(`lượt trước chạy cách đây ${Math.round(gio_ * 10) / 10} giờ (< ${GIO_GIUA_HAI_LUOT}): bỏ qua lượt này (đặt QUET_PHAP_LUAT_EP=1 để chạy ép)`); return 0; }
    }
    const batDau = Date.now();
    const hetGio = () => Date.now() - batDau > MEM_HET_GIO_MS;
    const goc = ngoai.goc || GOC;
    log(`bắt đầu${trangThai.lanChay ? '' : ' (lần đầu: ghi mốc)'}`);
    const nguoiTai = ngoai.nguoiTai || taoNguoiTai({ thuMuc: tam, goc, chay: ngoai.chay, nghi: ngoai.nghi, hetGio, log });
    const kq = await quetMotLuot({ trangThai, nguoiTai, bay, goc, toiDaTrang: o.toiDaTrang || TOI_DA_TRANG, toiThieuMuc: ngoai.toiThieuMuc || TOI_THIEU_MUC, hetGio, log });
    const ng = kq.baoCao.nguon[0];
    log(`đọc xong: ${kq.soYeuCau} yêu cầu tới vbpl.vn trong ${Math.round((Date.now() - batDau) / 1000)} giây`);
    if (o.ra) {
      await writeFile(o.ra, JSON.stringify(kq.baoCao), 'utf8');
      log(`đã ghi báo cáo ra ${o.ra} (chạy thử: không đụng kho tệp, không đổi trạng thái đã thấy) — ${kq.loi ? `NGUỒN LỖI: ${kq.lyDoLoi}` : 'nguồn đọc được'}`);
      return kq.loi ? 3 : 0;
    }
    const { chuoi, catBot } = thuGonBaoCao(kq.baoCao);
    if (catBot) log(`cảnh báo: báo cáo quá lớn, đã cắt bớt ${catBot} mục cho vừa ${TOI_DA_BAO_CAO_BYTE} byte`);
    await taiLen(TEP_KET_QUA, chuoi);
    log(`đã tải báo cáo lên kho tệp: ${ng.tt === 'ok' ? 'nguồn đọc được' : 'NGUỒN LỖI'}, ${ng.soKhop} văn bản khớp từ khoá lượt này, ${kq.baoCao.moi.length} trong lịch sử`);
    // Nhịp "máy còn sống" chỉ là phụ: hỏng thì ghi cảnh báo, không chặn việc lưu trạng thái.
    try {
      await taiLen(TEP_NHIP, JSON.stringify({ luc: kq.baoCao.chay, trang_thai: kq.loi ? 'loi' : 'ok', ghi_chu: boDuongDan(kq.loi ? lamSachChu(kq.lyDoLoi, 200) : lamSachChu(ng.ghi, 200)) }));
    } catch (e) { log(`cảnh báo: chưa ghi được nhịp máy (${String((e && e.message) || e).slice(0, 80)})`); }
    // Chỉ ghi trạng thái SAU khi báo cáo đã ra đích: tải hỏng thì lần sau vẫn thấy đúng các mục đó.
    // Lỗi ngay lần đầu (chưa học được gì: chưa có giờ chạy) thì KHÔNG ghi: lần sau vẫn là lần đầu, ghi mốc.
    if (kq.trangThai.lanChay) {
      const tamTT = `${duongTT}.${process.pid}.tam`;
      await writeFile(tamTT, JSON.stringify(kq.trangThai), 'utf8');
      await rename(tamTT, duongTT);
    }
    return kq.loi ? 3 : 0;
  } catch (e) {
    const msg = String((e && e.message) || e).slice(0, 200);
    console.error(`[quet-phap-luat ${gio()}] LỖI: ${msg}`);
    if (!o.ra) await taiLen(TEP_NHIP, JSON.stringify({ luc: new Date().toISOString(), trang_thai: 'loi', ghi_chu: boDuongDan(lamSachChu(msg, 200)) })).catch(() => {});
    return 1;
  } finally {
    if (tam) await rm(tam, { recursive: true, force: true }).catch(() => {});
    if (khoa) await rm(khoa, { recursive: true, force: true }).catch(() => {});
  }
}

/**
 * Tệp này được gọi TRỰC TIẾP (node quet-phap-luat.mjs) hay chỉ được nhập (bộ kiểm)? So ĐƯỜNG DẪN THẬT, không so chuỗi thô: trên macOS /tmp là liên kết
 * tượng trưng tới /private/tmp nên so chuỗi làm máy thoát mã 0 mà KHÔNG chạy gì.
 */
export function laChayTrucTiep(duongTepNay = fileURLToPath(import.meta.url), argv1 = process.argv[1]) {
  if (!argv1) return false;
  const that = (p) => { try { return realpathSync.native(p); } catch { return path.resolve(p); } };
  return that(duongTepNay).toLowerCase() === that(path.resolve(argv1)).toLowerCase();
}
if (laChayTrucTiep()) {
  // Chó canh giờ: kho tệp nửa chết có thể treo cả tiến trình, mà launchd KHÔNG chạy lượt mới khi lượt cũ còn sống (các sáng sau bị bỏ qua im lặng).
  const hen = setTimeout(async () => {
    console.error('[quet-phap-luat] một lượt chạy quá 45 phút, dừng cưỡng bức');
    try {
      await Promise.race([
        taiLenGcs(TEP_NHIP, JSON.stringify({ luc: new Date().toISOString(), trang_thai: 'loi', ghi_chu: 'lượt chạy quá 45 phút, đã dừng cưỡng bức' }), { hanMoiLan: 10_000 }),
        new Promise((r) => setTimeout(r, 15_000)),
      ]);
    } catch { /* kho tệp chính là chỗ treo: thôi */ }
    process.exit(2);
  }, NGAY_CHAY_QUA_HAN_MS);
  if (hen.unref) hen.unref();
  main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(`[quet-phap-luat] LỖI không bắt được: ${String((e && e.stack) || e).slice(0, 400)}`); process.exit(1); });
}
