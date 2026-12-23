// Chạy: node worker-mac/test-quet-phap-luat.mjs
// Kiểm MÁY QUÉT VĂN BẢN PHÁP LUẬT MỚI (quet-phap-luat.mjs): từ khoá (có dấu, hóa/hoá, thuế ≠ thuê, đối chiếu TU_KHOA_GIU của tab), danh sách đường dẫn được phép
// (KHÔNG /api/ /Pages/), chỉ mục + sitemap (hỏng/cụt/rỗng/hostile), đọc initialDoc từ self.__next_f.push (nháy kép thoát, tiếng Việt, ký tự lạ, tách nhiều lần push),
// nhịp độ (đồng hồ giả: nghỉ ≥ 3 giây), thử lại, 401/403/429 dừng ngay, trần byte + bom gzip, trạng thái (lần đầu = mốc, lần hai thấy mới và đổi, chốt chặn sang tệp 2,
// cập nhật hàng loạt, trần 40 trang + hàng đợi), nguồn lỗi KHÔNG làm hỏng trạng thái, trạng thái chỉ ghi SAU khi tải lên thành công, và TÍCH HỢP với curl THẬT
// cùng máy chủ HTTP cục bộ (UA, gzip, chuyển hướng, 403, trang quá lớn). Mẫu thật cắt gọn ở worker-mac/mau-quet-phap-luat/ (vài chục KB). Không cần mạng ngoài / kho tệp thật.
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync, symlinkSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import http from 'node:http';
import zlib from 'node:zlib';
import { tmpdir } from 'node:os';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as qm from './quet-phap-luat.mjs';
import { TU_KHOA_GIU } from '../lib/phapluat/duLieu.mjs';

const {
  GOC, UA, TU_KHOA, GIAN_CACH_MS, GIAN_CACH_TOI_THIEU_MS, TOI_DA_TRANG, TOI_DA_TEP_SITEMAP, TOI_DA_YEU_CAU, TOI_DA_BYTE_SITEMAP, TOI_DA_BYTE_TRANG,
  boDau, lamSachChu, laNgay, ngayVN, truNgay, chuanHoaCoDau, khopTuKhoa, khopSlug, diaChiDuocPhep, docChiMuc, docSitemap, docDuLieuNhung, docInitialDoc, banGhiTuTrang,
  phanLoaiLoiCurl, dungLenhCurl, docKetQuaCurl, taoNguoiTai, trangThaiRong, docTrangThai, xepUuTien, quetMotLuot, dungBaoCao, thuGonBaoCao, taiLenGcs, thuKho, choMang, layKhoa, main,
  TEP_KET_QUA, TEP_NHIP, boDuongDan, DUONG_CURL, GIO_GIUA_HAI_LUOT,
} = qm;

let so = 0; let hong = 0; let boQua = 0;
const ok = (ten, dieuKien, chiTiet = '') => {
  so += 1;
  if (dieuKien) console.log(`  ✓ ${ten}`);
  else { hong += 1; console.log(`  ✗ HỎNG  ${ten}${chiTiet ? `\n      ${typeof chiTiet === 'string' ? chiTiet : JSON.stringify(chiTiet)}`.slice(0, 900) : ''}`); }
};
const bo = (ten, lyDo) => { boQua += 1; console.log(`  ↷ BỎ QUA  ${ten} (${lyDo})`); };
const dong = (s) => console.log(`\n${s}`);
const J = (x) => JSON.stringify(x);
const TMP = mkdtempSync(join(tmpdir(), 'quet-pl-'));
process.on('exit', () => { try { rmSync(TMP, { recursive: true, force: true }); } catch { /* thôi */ } });
const AQUI = dirname(fileURLToPath(import.meta.url));
const MAU = join(AQUI, 'mau-quet-phap-luat');
const docMau = (f) => readFileSync(join(MAU, f), 'utf8');
// Ký tự vô hình dựng bằng mã, không viết thẳng vào tệp (công cụ ghi tệp từng ăn mất chuỗi thoát u)
const ZW = String.fromCharCode(0x200b); const BIDI = String.fromCharCode(0x202e); const BOM = String.fromCharCode(0xfeff); const SHY = String.fromCharCode(0xad);
const LS = String.fromCharCode(0x2028); const BEL = String.fromCharCode(7); const NBSP = String.fromCharCode(0xa0); const NUL = String.fromCharCode(0);
const HANGUL = String.fromCharCode(0x3164); const BRAILLE = String.fromCharCode(0x2800); const DAU_HUYEN = String.fromCharCode(0x0300);
const TACH = String.fromCharCode(31);
const fmt = (http_, url, chuyen = '', kich = 10, loai = 'text/html', giay = 0.1) => [http_, url, kich, loai, giay, chuyen].join(TACH);
const lang = async (f) => { const g = console.log; const e = console.error; console.log = () => {}; console.error = () => {}; try { return await f(); } finally { console.log = g; console.error = e; } };
const moiThuMuc = (ten) => { const d = join(TMP, ten); mkdirSync(d, { recursive: true }); return d; };

/* ═══ dựng dữ liệu giả ═══ */
const mucXml = (m) => `  <url><loc>${GOC}/van-ban/chi-tiet/${m.slug}--${m.id}</loc><lastmod>${m.lm}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><xhtml:link rel="alternate" hreflang="vi" href="${GOC}/van-ban/chi-tiet/${m.slug}--${m.id}"/></url>`;
const sitemapXml = (ds) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${ds.map(mucXml).join('\n')}\n</urlset>\n`;
const chiMucXml = (ns = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], goc = GOC) => `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <!-- Trung ương -->\n${ns.map((n) => `  <sitemap><loc>${goc}/sitemap/${n}.xml</loc></sitemap>`).join('\n')}\n</sitemapindex>\n`;
const docGia = (o = {}) => ({
  id: 'x1', docType: { id: 'a', name: 'Thông tư', code: 'TT', parentCode: 'VBQPPL', parentName: null }, docGroup: 'VBQPPL', docNum: '18/2026/TT-BTC',
  title: 'Thông tư số 18/2026/TT-BTC quy định về hồ sơ, thủ tục quản lý thuế', applicationNote: null, issueDate: '2026-10-01T00:00:00', effFrom: '2026-11-15T00:00:00', effTo: null, publicDate: null,
  effStatus: { id: 'e', name: 'Còn hiệu lực', code: 'CHL', parentCode: null, parentName: null }, status: 'Publish', updatedDate: '2026-11-09T10:11:12', agencyName: 'Bộ Tài chính',
  organization: { id: 'o', code: 'BTC', name: 'Bộ Tài chính', shortName: 'BTC' }, documentIssues: [{ personName: 'Nguyễn Văn A', jobTitleName: 'Thứ trưởng', orderIndex: 1 }],
  documentContent: { id: 'x1', title: null, content: '$2b' }, ...o,
});
/** Trang HTML đúng dạng Next.js: các lần self.__next_f.push([1,"…"]) (chuỗi JSON thoát), initialDoc nằm giữa luồng, có thể bị tách qua `chia` lần push. */
function trangGia(doc, { chia = 1 } = {}) {
  const payload = `d:{"params":{"slug":"x--1"},"initialDoc":${J(doc)},"locale":"vi"}\n`;
  const buoc = Math.ceil(payload.length / chia);
  const lan = [`<script>self.__next_f.push([1,${J('1:HL["/_next/static/css/a.css","style"]\n')}])</script>`];
  for (let i = 0; i < payload.length; i += buoc) lan.push(`<script>self.__next_f.push([1,${J(payload.slice(i, i + buoc))}])</script>`);
  lan.push('<script>self.__next_f.push([2,null])</script>', `<script>self.__next_f.push([1,${J('c:null\n')}])</script>`);
  return `<!DOCTYPE html><html lang="vi"><head><meta charSet="utf-8"/><title>${doc.docNum || 'Văn bản'}</title></head><body><script>self.__next_f=self.__next_f||[]</script>${lan.join('')}</body></html>`;
}
const trangKhongDuLieu = '<!DOCTYPE html><html><head><title>Lỗi</title></head><body><script>self.__next_f.push([1,"0:[\\"$\\",\\"div\\",null,{\\"children\\":\\"Có lỗi xảy ra\\"}]\\n"])</script></body></html>';

/** Người tải giả cho quetMotLuot: bản đồ địa chỉ → HTML/XML (chuỗi) hoặc kết quả đầy đủ; mọi lần gọi được ghi lại. */
function nguoiTaiGia(banDo) {
  const nhatKy = [];
  const o = {
    nhatKy,
    soYeuCau: 0,
    async tai(url, loai) {
      o.soYeuCau += 1; nhatKy.push(url);
      const r = typeof banDo === 'function' ? banDo(url, loai, nhatKy.length) : banDo[url];
      if (r === undefined || r === null) return { ok: false, http: 404, text: null, loiKieu: 'khong_co', lyDo: 'vbpl.vn trả mã 404, không có trang này', dung: false };
      return typeof r === 'string' ? { ok: true, http: 200, text: r, loiKieu: '', lyDo: '', dung: false } : r;
    },
  };
  return o;
}
const loiTai = (loiKieu, lyDo, them = {}) => ({ ok: false, http: 0, text: null, loiKieu, lyDo, dung: false, ...them });
const CHAN_429 = loiTai('chan', 'vbpl.vn trả mã 429 (giới hạn tốc độ), máy dừng ngay và không thử lại dồn dập', { http: 429, dung: true });
const CHAN_403 = loiTai('chan', 'vbpl.vn trả mã 403 (từ chối truy cập), máy dừng ngay và không thử lại dồn dập', { http: 403, dung: true });
const urlMuc = (m) => `${GOC}/van-ban/chi-tiet/${m.slug}--${m.id}`;
const M = (id, slug, lm) => ({ id, slug, lm });
/** Thế giới giả: chiMuc, tep (số → danh sách mục), trang (id → doc | HTML | kết quả lỗi). */
const NEO_CU = M('neo-cu', 'quyet-dinh-neo-cu-khong-lien-quan', '2026-01-02'); // mục RẤT CŨ cuối tệp 1: như sitemap thật (tệp 1 kéo dài tới nhiều tháng trước) nên chốt chặn dừng ở tệp 1
function theGioi({ tep: tepGoc = {}, trang = {}, chiMuc = chiMucXml(), chiMucLoi = null, tepLoi = {}, neo = false } = {}) {
  const tep = neo && tepGoc[1] ? { ...tepGoc, 1: [...tepGoc[1], NEO_CU] } : tepGoc;
  const tapMa = new Map();
  for (const ds of Object.values(tep)) for (const m of ds) tapMa.set(urlMuc(m), m);
  const dsTep = {};
  for (const [n, ds] of Object.entries(tep)) dsTep[`${GOC}/sitemap/${n}.xml`] = tepLoi[n] ?? sitemapXml(ds);
  // trang dựng khi được hỏi tới (thế giới có hàng chục nghìn mục mà chỉ vài chục trang bị mở)
  return nguoiTaiGia((url) => {
    if (url === `${GOC}/sitemap.xml`) return chiMucLoi ?? chiMuc;
    if (url in dsTep) return dsTep[url];
    const m = tapMa.get(url);
    if (!m) return undefined;
    const t = trang[m.id];
    if (t === undefined) return trangGia(docGia({ id: m.id, title: `Quyết định số ${m.id} về giao thông đường bộ`, docNum: `${m.id}/QĐ` }));
    return typeof t === 'string' ? t : (t.ok === false ? t : trangGia(t));
  });
}
const doc1 = (id, title, o = {}) => docGia({ id, title, docNum: `${id}/2026`, ...o });
const BAY1 = new Date('2026-11-11T00:45:00.000Z'); // 07:45 giờ Việt Nam
const BAY2 = new Date('2026-11-12T00:45:00.000Z');
const BAY3 = new Date('2026-11-13T00:45:00.000Z');
const chay = (nt, tt, bay, them = {}) => quetMotLuot({ trangThai: tt, nguoiTai: nt, bay: () => bay, toiThieuMuc: 3, ...them });
const rpt = (kq) => kq.baoCao;
const nguonCua = (kq) => kq.baoCao.nguon[0];

/* ═══ 1. Chữ ═══ */
dong('1. lamSachChu: ký tự điều khiển, vô hình, đảo chiều, chồng dấu, độ dài');
{
  ok('boDau: bỏ dấu tiếng Việt kể cả đ/Đ', boDau('Thế hệ mới Đồ uống') === 'The he moi Do uong');
  ok('ký tự điều khiển + ngắt dòng → khoảng trắng; vô hình (rộng 0, đảo chiều, BOM, gạch nối mềm) bỏ hẳn, không chèn khoảng trắng giữa chữ',
    lamSachChu(`Thuế${ZW}giá${SHY} trị${BEL}gia${LS}tăng${BIDI} ${BOM}hóa`) === 'Thuếgiá trị gia tăng hóa', lamSachChu(`Thuế${ZW}giá${SHY} trị${BEL}gia${LS}tăng${BIDI} ${BOM}hóa`));
  ok('NUL, NBSP, tab, xuống dòng → một khoảng trắng gọn; null/undefined/số/đối tượng → rỗng, không ném lỗi', lamSachChu(`a${NUL}b${NBSP}${NBSP}c\t\nd`) === 'a b c d' && lamSachChu(null) === '' && lamSachChu(undefined) === '' && lamSachChu(5) === '' && lamSachChu({}) === '');
  ok('ký tự "trống" không thuộc nhóm định dạng (Hangul filler, braille trống) bỏ hẳn', lamSachChu(`Danh${HANGUL}${BRAILLE} sách`) === 'Danh sách');
  ok('chồng 40 dấu lên một chữ ("tower") bị cắt còn 3; cắt đúng độ dài', [...lamSachChu(`t${DAU_HUYEN.repeat(40)}`)].length === 4 && lamSachChu('x'.repeat(900), 200).length === 200);
  ok('tiếng Việt dựng sẵn và dạng NFD giữ nguyên chữ', lamSachChu('Thế hệ mới Phú Thọ') === 'Thế hệ mới Phú Thọ' && lamSachChu('Thế hệ mới'.normalize('NFD')).normalize('NFC') === 'Thế hệ mới');
  ok('laNgay / ngayVN / truNgay: ngày hợp lệ, giờ Việt Nam (UTC+7), trừ ngày qua tháng/năm', laNgay('2026-11-11') && !laNgay('2026-02-30') && !laNgay('2026-11-1') && !laNgay('x') && !laNgay(null)
    && ngayVN('2026-11-11T20:00:00.000Z') === '2026-11-12' && ngayVN('2026-11-11T16:59:00.000Z') === '2026-11-11' && truNgay('2026-03-01', 2) === '2026-02-27' && truNgay('2026-01-02', 5) === '2025-12-28');
}

/* ═══ 2. Từ khoá ═══ */
dong('2. Từ khoá: đối chiếu TU_KHOA_GIU của tab, khớp trên TIÊU ĐỀ CÓ DẤU, hóa/hoá, thuế ≠ thuê, trọn từ, ghi lại từ khoá nào khớp');
{
  ok('TU_KHOA của máy = TU_KHOA_GIU của tab (lib/phapluat/duLieu.mjs): cùng danh sách, cùng thứ tự — sửa một bên mà quên bên kia là đỏ',
    J(TU_KHOA) === J(TU_KHOA_GIU.map((k) => k.normalize('NFC'))) && TU_KHOA.length === TU_KHOA_GIU.length && TU_KHOA.length >= 25, [TU_KHOA.length, TU_KHOA_GIU.length]);
  ok('mọi từ khoá của máy là chữ dựng sẵn (NFC), chữ thường, không dư khoảng trắng, không trùng', TU_KHOA.every((k) => k === k.normalize('NFC') && k === k.toLowerCase() && k.trim() === k) && new Set(TU_KHOA).size === TU_KHOA.length);
  ok('mỗi từ khoá tự khớp CHÍNH NÓ khi đứng một mình trong tiêu đề, cả dạng hoa, cả dạng NFD', TU_KHOA.every((k) => khopTuKhoa(`Về ${k}`).includes(k) && khopTuKhoa(k.toUpperCase()).includes(k) && khopTuKhoa(k.normalize('NFD')).includes(k)), TU_KHOA.filter((k) => !khopTuKhoa(k).includes(k)));
  const K = khopTuKhoa;
  ok('tiêu đề thật có dấu: "Luật Thuế giá trị gia tăng" → ["thuế"]; "…về thuế, hóa đơn" → thứ tự trong bộ từ khoá', J(K('Nghị định số 181/2025/NĐ-CP Quy định chi tiết thi hành một số điều của Luật Thuế giá trị gia tăng')) === J(['thuế']) && J(K('Văn bản hợp nhất Nghị định về xử phạt vi phạm hành chính về thuế, hóa đơn')) === J(['thuế', 'hóa đơn']));
  ok('hóa/hoá (hai cách đặt dấu) là MỘT: "hoá đơn", "hóa đơn", "HÓA ĐƠN", "nhãn hàng hoá" đều khớp', J(K('Nghị định về hoá đơn, chứng từ')) === J(['hóa đơn', 'chứng từ']) && K('HÓA ĐƠN ĐIỆN TỬ').includes('hóa đơn') && K('Ghi nhãn hàng hoá bao gói sẵn').includes('nhãn hàng hóa'));
  ok('thuế ≠ thuê: "cho thuê đất", "thuê nhà ở", "thuê bao" KHÔNG khớp; "thuế" khớp', K('Cho thuê đất công').length === 0 && K('Thuê nhà ở xã hội').length === 0 && K('Dịch vụ thuê bao viễn thông').length === 0 && K('Thuế đất').includes('thuế'));
  ok('không phân biệt hoa thường, kể cả chữ có dấu ("LAO ĐỘNG", "Lao Động", "lao động")', K('BỘ LUẬT LAO ĐỘNG').includes('lao động') && K('Bộ Luật Lao Động').includes('lao động') && K('bộ luật lao động').includes('lao động'));
  ok('dạng NFD (dấu tách rời) cho cùng kết quả như dạng dựng sẵn', J(K('Nghị định về thuế, hóa đơn'.normalize('NFD'))) === J(K('Nghị định về thuế, hóa đơn')));
  ok('trọn từ: "thuếxyz", "xthuế", "athuế" không khớp; dấu câu, ngoặc, gạch chéo quanh từ vẫn khớp', K('thuếxyz').length === 0 && K('xthuế').length === 0 && K('Phí và (thuế)').includes('thuế') && K('thuế/phí').includes('thuế') && K('Lao-động').length === 0);
  ok('trọn từ ở phía SAU với từ khoá kết thúc KHÔNG dấu thanh ("hóa đơn", "tiền lương"): "hóa đơnxyz", "tiền lươngs" không khớp; "hóa đơn-điện tử", "tiền lương, phụ cấp" khớp', K('Nghị định hóa đơnxyz').length === 0 && K('Quy định tiền lươngs').length === 0 && K('hóa đơn-điện tử').includes('hóa đơn') && K('Về tiền lương, phụ cấp').includes('tiền lương') && K('Bảng tiền lương').includes('tiền lương'));
  ok('khoảng trắng lạ trong từ khoá ghép (hai dấu cách, NBSP, xuống dòng) vẫn khớp',K(`bảo  hiểm${NBSP}xã\nhội`).includes('bảo hiểm xã hội'));
  ok('từ khoá ghép dài: "bảo hiểm xã hội" chỉ khớp đúng nó, không khớp "bảo hiểm y tế"; hai từ khoá trong cùng tiêu đề đều được ghi', J(K('Luật Bảo hiểm xã hội')) === J(['bảo hiểm xã hội']) && J(K('Bảo hiểm y tế và bảo hiểm thất nghiệp')) === J(['bảo hiểm y tế', 'bảo hiểm thất nghiệp']));
  ok('tiêu đề viết HOÀN TOÀN không dấu (hiếm) so không dấu: "thue gia tri gia tang", "an toan thuc pham" khớp; tiêu đề có dấu ở chỗ khác mà từ khoá không dấu ("Quyết định về thue") thì KHÔNG khớp',
    K('Thong tu ve thue gia tri gia tang').includes('thuế') && K('Luat an toan thuc pham').includes('an toàn thực phẩm') && K('Quyết định về thue').length === 0);
  ok('tiêu đề bằng tiếng Anh hoặc không liên quan → không khớp; rỗng/null/số → [], không ném lỗi', K('Circular 25/2021/TT-BTC').length === 0 && K('Quyết định về xây dựng đường bộ').length === 0 && K('').length === 0 && K(null).length === 0 && K(undefined).length === 0 && K(5).length === 0);
  ok('ký tự lạ trong tiêu đề (điều khiển, vô hình) không chặn khớp', K(`Luật${ZW} Thuế${BEL} giá trị gia tăng`).includes('thuế'));
  ok('gọi nhiều lần liên tiếp cho cùng kết quả (cờ của biểu thức chính quy không giữ trạng thái)', J(K('Thuế, hóa đơn')) === J(K('Thuế, hóa đơn')) && J(K('Thuế, hóa đơn')) === J(K('Thuế, hóa đơn')));
  ok('chuanHoaCoDau: dấu thanh dời về cuối từ, GIỮ dấu mũ/móc/trăng và đ ("thuế" ≠ "thuê", "đồ" ≠ "do")', chuanHoaCoDau('hóa') === chuanHoaCoDau('hoá') && chuanHoaCoDau('thuế') !== chuanHoaCoDau('thuê') && chuanHoaCoDau('đồ') !== chuanHoaCoDau('do') && chuanHoaCoDau('tiền') !== chuanHoaCoDau('tiên'));
  const S = khopSlug;
  ok('khopSlug (chọn trang nào mở trước): khớp theo từng đoạn gạch nối, không dấu; "quan-ly-thue" ✓, "thue-dat" ✓ (slug không phân biệt được thuế/thuê, trang mở ra sẽ chốt lại), "thuexyz" ✗, "an-toan-thuc-pham" ✓, rỗng ✗',
    J(S('thong-tu-quan-ly-thue-doi-voi-ho')) === J(['thuế']) && S('cho-thue-dat').includes('thuế') && S('thuexyz').length === 0 && S('luat-an-toan-thuc-pham').includes('an toàn thực phẩm') && S('').length === 0 && S(null).length === 0);
  ok('khopSlug: "do-uong", "nuoc-giai-khat", "ke-toan", "hoa-don" (đ → d)', S('san-xuat-do-uong').includes('đồ uống') && S('nuoc-giai-khat-co-ga').includes('nước giải khát') && S('che-do-ke-toan').includes('kế toán') && S('hoa-don-dien-tu').includes('hóa đơn'));
}

/* ═══ 3. Danh sách đường dẫn được phép ═══ */
dong('3. diaChiDuocPhep: chỉ /sitemap.xml, /sitemap/1..12.xml, /van-ban/chi-tiet/<mã> trên https://vbpl.vn — KHÔNG BAO GIỜ /api/ hay /Pages/');
{
  const P = (u) => diaChiDuocPhep(u);
  ok('được phép: chỉ mục, sitemap con 1..12, trang chi tiết (UUID, số, mã lạ vbpqta_11147)', ['https://vbpl.vn/sitemap.xml', 'https://vbpl.vn/sitemap/1.xml', 'https://vbpl.vn/sitemap/12.xml', 'https://vbpl.vn/van-ban/chi-tiet/nghi-dinh-so-181-2025--187347',
    'https://vbpl.vn/van-ban/chi-tiet/x--5b9dc850-aa87-11f1-bce9-3116fe8dfcfc', 'https://vbpl.vn/van-ban/chi-tiet/circular-25-2021-tt-btc--vbpqta_11147'].every(P));
  const CAM = ['https://vbpl.vn/api/van-ban', 'https://vbpl.vn/api/', 'https://vbpl.vn/Pages/Home.aspx', 'https://vbpl.vn/pages/x', 'https://vbpl.vn/API/x', 'https://vbpl.vn/van-ban/chi-tiet/../api/x', 'https://vbpl.vn/van-ban/chi-tiet/../../api/x',
    'https://vbpl.vn/van-ban/chi-tiet/a%2Fapi%2Fx--1', 'https://vbpl.vn/van-ban/chi-tiet/a/b--1', 'https://vbpl.vn/van-ban/chi-tiet/', 'https://vbpl.vn/van-ban/chi-tiet', 'https://vbpl.vn/en/van-ban/chi-tiet/a--1',
    'https://vbpl.vn/sitemap/0.xml', 'https://vbpl.vn/sitemap/13.xml', 'https://vbpl.vn/sitemap/36.xml', 'https://vbpl.vn/sitemap/1.xml/x', 'https://vbpl.vn/robots.txt', 'https://vbpl.vn/', 'https://vbpl.vn/van-ban',
    'https://vbpl.vn/sitemap.xml?x=1', 'https://vbpl.vn/van-ban/chi-tiet/a--1#neo', 'https://nguoi:matkhau@vbpl.vn/sitemap.xml', 'http://vbpl.vn/sitemap.xml', 'https://www.vbpl.vn/sitemap.xml', 'https://vbpl.vn.evil.example/sitemap.xml',
    'https://evil.example/van-ban/chi-tiet/a--1', 'https://vbpl.vn:8443/sitemap.xml', 'ftp://vbpl.vn/sitemap.xml', 'file:///etc/passwd', 'javascript:alert(1)', '', null, undefined, 5, 'không phải url'];
  ok('BỊ TỪ CHỐI: /api/…, /Pages/… (mọi cách viết hoa), "..", %2f, gạch chéo lồng, /en/, sitemap 0 và 13..36, robots.txt, trang gốc, tham số, #neo, tên đăng nhập, http, www, tên miền giả, cổng lạ, ftp/file/javascript, rác', CAM.every((u) => !P(u)), CAM.filter(P));
  ok('đường dẫn dài tới 1200 ký tự thì được, 1201 thì không (chặn địa chỉ phình)', P(`https://vbpl.vn/van-ban/chi-tiet/${'a'.repeat(1200)}`) && !P(`https://vbpl.vn/van-ban/chi-tiet/${'a'.repeat(1201)}`));
  ok('trỏ `goc` sang máy chủ cục bộ (CHỈ bộ kiểm làm vậy) thì cũng chỉ nhận đúng nguồn đó và đúng các đường dẫn trên', diaChiDuocPhep('http://127.0.0.1:9/sitemap.xml', 'http://127.0.0.1:9') && !diaChiDuocPhep('http://127.0.0.1:9/api/x', 'http://127.0.0.1:9') && !diaChiDuocPhep('https://vbpl.vn/sitemap.xml', 'http://127.0.0.1:9'));
}

/* ═══ 4. Chỉ mục sitemap ═══ */
dong('4. docChiMuc: đọc chỉ mục thật, bỏ tệp ngoài danh sách (0, 13..36), lỗi rõ khi hỏng/rỗng/mất sitemap/1.xml');
{
  const thuc = docChiMuc(docMau('chi-muc.xml'));
  ok('chỉ mục THẬT (37 tệp con): nhận đúng 1..12 ("Trung ương"), bỏ 0 (trang tĩnh) và 13..36 (địa phương)', thuc.ok && J([...thuc.soTep].sort((a, b) => a - b)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), thuc);
  ok('chỉ mục không còn sitemap/1.xml → LỖI nói rõ (cấu trúc đổi)', !docChiMuc(chiMucXml([2, 3])).ok && /sitemap\/1\.xml/.test(docChiMuc(chiMucXml([2, 3])).loi));
  ok('rỗng / HTML / JSON / null → lỗi có lý do, không ném', ['', '   ', '<html><body>Bảo trì</body></html>', '{"sitemap":[1]}', null, undefined].every((x) => { const r = docChiMuc(x); return !r.ok && r.loi.length > 10; }));
  ok('địa chỉ ngoài danh sách trong chỉ mục (tên miền khác, /api/, http) bị bỏ, không làm hỏng việc đọc các địa chỉ tốt',
    docChiMuc(`<sitemapindex><sitemap><loc>https://evil.example/sitemap/1.xml</loc></sitemap><sitemap><loc>https://vbpl.vn/api/sitemap/1.xml</loc></sitemap><sitemap><loc>https://vbpl.vn/sitemap/2.xml</loc></sitemap><sitemap><loc>https://vbpl.vn/sitemap/1.xml</loc></sitemap></sitemapindex>`).soTep.size === 2);
}

/* ═══ 5. Sitemap con ═══ */
dong('5. docSitemap: mẫu thật cắt gọn (53 mục), mã UUID/số/lạ, trùng mã, cụt/rỗng/hostile ⇒ lỗi rõ');
{
  const t = docMau('sitemap-cat.xml');
  const d = docSitemap(t, GOC, 5);
  ok('mẫu THẬT: 53 mục, không mục nào bị bỏ, mỗi mục có id, slug, lastmod dạng YYYY-MM-DD, link bắt đầu bằng https://vbpl.vn/van-ban/chi-tiet/', d.ok && d.muc.length === 53 && d.boQua === 0 && d.muc.every((m) => m.id && m.slug && /^\d{4}-\d{2}-\d{2}$/.test(m.lastmod) && m.url.startsWith('https://vbpl.vn/van-ban/chi-tiet/')), d.loi);
  ok('thứ tự thật: ngày sửa mới nhất nằm đầu tệp (2026-11-10) và ngày cuối là 2026-05-08', d.muc[0].lastmod === '2026-11-10' && d.muc[d.muc.length - 1].lastmod === '2026-05-08');
  ok('id tách đúng từ dấu "--" CUỐI CÙNG: mã số (178326) và UUID (25f863d0-…) và slug không dính id', d.muc[0].id === '178326' && d.muc[0].slug.startsWith('nghi-dinh-so-155-2025') && !d.muc[0].slug.includes('178326') && d.muc.some((m) => /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(m.id)), d.muc.slice(0, 3).map((m) => m.id));
  ok('mặc định (chưa hạ ngưỡng) 53 mục là QUÁ ÍT so với tệp thật 5.000 → lỗi "bất thường" (tệp cụt/hỏng không được coi là bình thường)', !docSitemap(t).ok && /bất thường/.test(docSitemap(t).loi));
  const loc = (u, lm = '2026-11-10') => `<url><loc>${u}</loc><lastmod>${lm}</lastmod></url>`;
  const bao = (...x) => `<?xml version="1.0"?><urlset>${x.join('')}</urlset>`;
  const tot = (n) => Array.from({ length: n }, (_, i) => loc(`https://vbpl.vn/van-ban/chi-tiet/van-ban-so-${i}--${1000 + i}`));
  ok('mã lạ kiểu thật "circular-25-2021-tt-btc--vbpqta_11147" và "…--hhtquyetdinh_228" được nhận', docSitemap(bao(...tot(5), loc('https://vbpl.vn/van-ban/chi-tiet/circular-25-2021-tt-btc--vbpqta_11147'), loc('https://vbpl.vn/van-ban/chi-tiet/ve-viec-cong-bo-ket-qua--hhtquyetdinh_228')), GOC, 3).muc.filter((m) => /_/.test(m.id)).length === 2);
  ok('trùng mã: giữ ngày sửa mới nhất', J(docSitemap(bao(...tot(4), loc('https://vbpl.vn/van-ban/chi-tiet/a--7', '2026-10-01'), loc('https://vbpl.vn/van-ban/chi-tiet/a--7', '2026-11-05')), GOC, 3).muc.filter((m) => m.id === '7').map((m) => m.lastmod)) === J(['2026-11-05']));
  const dayGio = docSitemap(bao(...tot(20), loc('https://vbpl.vn/van-ban/chi-tiet/b--8', '2026-11-10T03:00:00+07:00'), loc('https://vbpl.vn/van-ban/chi-tiet/c--9', 'hôm qua'), '<url><loc>https://vbpl.vn/van-ban/chi-tiet/d--10</loc></url>'), GOC, 3);
  ok('lastmod dạng đầy đủ giờ (2026-11-10T03:00:00+07:00) lấy phần ngày; lastmod hỏng/thiếu → mục bị bỏ, đếm vào boQua', dayGio.ok && dayGio.boQua === 2 && dayGio.muc.find((m) => m.id === '8').lastmod === '2026-11-10', dayGio);
  const hostile = bao(...tot(40), loc('https://vbpl.vn/api/van-ban/a--1'), loc('https://vbpl.vn/Pages/Home--2'), loc('https://evil.example/van-ban/chi-tiet/a--3'), loc('https://vbpl.vn/van-ban/chi-tiet/..%2fapi%2fx--4'), loc('https://vbpl.vn/van-ban/chi-tiet/a--5?x=1'), loc('http://vbpl.vn/van-ban/chi-tiet/a--6'));
  const dh = docSitemap(hostile, GOC, 3);
  ok('mục HOSTILE (/api/, /Pages/, tên miền khác, %2f, tham số, http) bị bỏ ngay lúc đọc, chỉ còn 40 mục tốt', dh.ok && dh.muc.length === 40 && dh.boQua === 6 && dh.muc.every((m) => diaChiDuocPhep(m.url)), [dh.muc.length, dh.boQua, dh.loi]);
  ok('mã không hợp lệ (slug rỗng, mã dài 90 ký tự, không có "--") bị bỏ', docSitemap(bao(...tot(20), loc('https://vbpl.vn/van-ban/chi-tiet/--7'), loc(`https://vbpl.vn/van-ban/chi-tiet/a--${'9'.repeat(90)}`), loc('https://vbpl.vn/van-ban/chi-tiet/khong-co-ma')), GOC, 3).boQua === 3);
  ok('entity &amp; trong <loc> được giải mã rồi mới kiểm (địa chỉ có & bị từ chối vì có tham số)', docSitemap(bao(...tot(20), loc('https://vbpl.vn/van-ban/chi-tiet/a--7?x=1&amp;y=2')), GOC, 3).boQua === 1);
  const loiXml = (x, re) => { const r = docSitemap(x, GOC, 3); return !r.ok && re.test(r.loi); };
  ok('rỗng → lỗi "rỗng"; không phải sitemap (HTML bảo trì, JSON) → lỗi "không đúng định dạng"; null/undefined không ném', loiXml('', /rỗng/) && loiXml('<html><body>Bảo trì</body></html>', /không đúng định dạng/) && loiXml('{"a":1}', /không đúng định dạng/) && loiXml(null, /rỗng/) && loiXml(undefined, /rỗng/));
  ok('tệp bị CẮT GIỮA CHỪNG (không có </urlset>) → lỗi "bị cắt giữa chừng", không coi phần đọc được là đủ', loiXml(`<?xml version="1.0"?><urlset>${tot(10).join('')}`, /cắt giữa chừng/));
  ok('<urlset> không có <url> nào → lỗi "không có mục nào"', loiXml('<urlset></urlset>', /không có mục nào/));
  ok('quá ít mục tốt (dưới ngưỡng) → lỗi "bất thường"; hơn 20% mục không đọc được → lỗi "cấu trúc đổi"', loiXml(bao(...tot(2)), /bất thường/) && loiXml(bao(...tot(10), ...Array.from({ length: 4 }, (_, i) => loc(`https://vbpl.vn/khac/${i}`))), /Cấu trúc sitemap đổi/));
  const t0 = Date.now();
  const lon = docSitemap(bao(...Array.from({ length: 30000 }, (_, i) => loc(`https://vbpl.vn/van-ban/chi-tiet/van-ban-so-${i}--${i}`))), GOC, 3);
  ok('30.000 mục (6 lần thật) đọc xong dưới 3 giây', lon.ok && lon.muc.length === 30000 && Date.now() - t0 < 3000, `${Date.now() - t0}ms`);
  const t1 = Date.now();
  const ac = docSitemap(`<urlset>${'<url><loc>'.repeat(300000)}</urlset>`, GOC, 3);
  ok('đầu vào ác ý (300.000 thẻ <url><loc> không đóng) không làm treo (< 3 giây) và báo lỗi', !ac.ok && Date.now() - t1 < 3000, `${Date.now() - t1}ms`);
}

/* ═══ 6. Trang văn bản: initialDoc ═══ */
dong('6. docInitialDoc / banGhiTuTrang: mẫu THẬT, nháy kép thoát, tiếng Việt, ký tự lạ, tách nhiều lần push, trang đổi cấu trúc');
{
  const vb = docInitialDoc(docMau('trang-vbhn-27-2026.html'));
  const nd = docInitialDoc(docMau('trang-nd-181-2025.html'));
  ok('trang THẬT (VBHN 27/2026): đọc được initialDoc; số hiệu, loại, ngày, tình trạng null', vb && vb.docNum === '27/2026/VBHN-NĐ-BTC' && vb.docType.name === 'Văn bản hợp nhất' && vb.issueDate === '2026-08-27T00:00:00' && vb.effStatus === null, vb && vb.docNum);
  ok('trang THẬT (NĐ 181/2025): effStatus {name: "Hết hiệu lực một phần", code: HHL1P}, effFrom 2025-07-01, người ký', nd && nd.effStatus.code === 'HHL1P' && nd.effStatus.name === 'Hết hiệu lực một phần' && nd.effFrom === '2025-07-01T00:00:00' && nd.documentIssues[0].personName === 'Hồ Đức Phớc');
  const muc = { id: '187347', slug: 'nghi-dinh-so-181', lastmod: '2026-04-17', url: 'https://vbpl.vn/van-ban/chi-tiet/nghi-dinh-so-181--187347' };
  const b = banGhiTuTrang(nd, muc);
  ok('bản ghi từ trang thật: số hiệu, tiêu đề, loại, cơ quan, ban hành, hiệu lực, hết hạn null, tình trạng {ten, ma}, cập nhật, người ký; link lấy từ sitemap (không lấy từ trang)',
    b && b.rec.so === '181/2025/NĐ-CP' && /Luật Thuế giá trị gia tăng/.test(b.rec.ten) && b.rec.loai === 'Nghị định' && b.rec.coQuan === 'Chính phủ' && b.rec.ban === '2025-07-01' && b.rec.hl === '2025-07-01' && b.rec.het === null
    && b.rec.tinhTrang.ten === 'Hết hiệu lực một phần' && b.rec.tinhTrang.ma === 'HHL1P' && b.rec.capNhat === '2026-04-17' && b.rec.ky === 'Hồ Đức Phớc (Phó Thủ tướng Chính phủ)' && b.rec.url === muc.url && b.rec.id === '187347', b && b.rec);
  ok('tình trạng "Còn hiệu lực" (CHL) và effStatus null đều đọc đúng', banGhiTuTrang(docGia(), muc).rec.tinhTrang.ma === 'CHL' && banGhiTuTrang(docGia({ effStatus: null }), muc).rec.tinhTrang === null);

  const T = (doc, opt) => docInitialDoc(trangGia(doc, opt));
  ok('đọc từ trang dựng đúng khuôn Next.js (một lần push)', T(docGia()).docNum === '18/2026/TT-BTC');
  const tach = docGia({ title: 'Nghị định "mới" số 5 của Chính phủ về hóa đơn, chứng từ — Thuế' });
  ok('initialDoc bị TÁCH qua 2, 3, 7 lần push (ranh giới rơi giữa đối tượng) vẫn đọc đủ', [2, 3, 7].every((n) => T(tach, { chia: n }).title === tach.title));
  const kho = docGia({ title: 'Luật "Thuế" \\ đường dẫn C:\\x\\y {ngoặc} [mảng] "initialDoc": {giả}', applicationNote: `Dấu } và { trong chuỗi; xuống dòng\nvà tab\t; Unicode: ế ệ ữ 😀 ${BIDI}`, docNum: '1/2026/"QH"' });
  const doc2 = T(kho, { chia: 5 });
  ok('nháy kép thoát, dấu gạch ngược, ngoặc nhọn/vuông trong chuỗi, chuỗi giả "initialDoc": nằm trong tiêu đề, xuống dòng, tab, biểu tượng, ký tự đảo chiều → đọc nguyên văn', doc2 && doc2.title === kho.title && doc2.applicationNote === kho.applicationNote && doc2.docNum === kho.docNum, doc2 && doc2.title);
  const le = docGia({ title: 'Dấu nháy lẻ " rồi { ngoặc mở không đóng và \\ gạch ngược cuối \\', applicationNote: 'x"y{z' });
  const dle = T(le, { chia: 3 });
  ok('nháy kép LẺ (một dấu " trong tiêu đề) rồi ngoặc nhọn mở, gạch ngược ở cuối chuỗi: bộ cắt đối tượng tính đúng dấu thoát nên không lạc khỏi chuỗi', dle && dle.title === le.title && dle.applicationNote === le.applicationNote, dle && dle.title);
  const giaTruoc = trangGia(docGia({ title: 'Bài viết nhắc tới "initialDoc":{"title":"GIẢ"} trong nội dung' }), { chia: 1 }).replace('d:{"params"', 'd:{"ghiChu":"khong co","initialDoc":null,"params"');
  ok('"initialDoc": đầu tiên là null / không phải đối tượng thì thử chỗ kế tiếp (không dừng ở chỗ giả)', docInitialDoc(giaTruoc) && docInitialDoc(giaTruoc).docNum === '18/2026/TT-BTC', docInitialDoc(giaTruoc));
  ok('kiểu push khác ([2,null]) và chuỗi giữa các lần push không làm hỏng việc gộp', docDuLieuNhung('<script>self.__next_f.push([2,null])</script><script>self.__next_f.push([1,"ab\\"c"])</script><script>self.__next_f.push([1,"def"])</script>') === 'ab"cdef');
  ok('trang đổi cấu trúc: không có initialDoc / không có push nào / rỗng / null / HTML thường → null, không ném', [trangKhongDuLieu, '<html><body>Hello</body></html>', '', null, undefined, '<script>self.__next_f.push([1,"không đóng chuỗi', 'self.__next_f.push(['].every((x) => docInitialDoc(x) === null));
  const trangTho = (payload) => `<html><body><script>self.__next_f.push([1,${J(payload)}])</script></body></html>`;
  ok('initialDoc cụt (JSON không đóng ngoặc) hoặc JSON hỏng (dấu phẩy thừa) → null, không ném', docInitialDoc(trangTho('d:{"initialDoc":{"title":"Thuế","docNum":"1"')) === null
    && docInitialDoc(trangTho('d:{"initialDoc":{"title":"Thuế", }}')) === null && docInitialDoc(trangTho('d:{"initialDoc":{"title":"Thuế","docNum":"1"}}')).docNum === '1');
  ok('đối tượng không có title lẫn docNum (không phải trang văn bản) → null', docInitialDoc(`<script>self.__next_f.push([1,${J('d:{"initialDoc":{"id":"1","status":"Publish"}}')}])</script>`) === null);
  const lon = docGia({ applicationNote: 'x'.repeat(1_600_000) });
  ok('initialDoc phình quá 1,5 MB → bỏ (null), không giữ cả trang trong bộ nhớ', docInitialDoc(trangGia(lon)) === null);
  const t0 = Date.now();
  const ac = docInitialDoc(`<script>${'self.__next_f.push([1,"'.repeat(50000)}`);
  ok('đầu vào ác ý (50.000 lần "push" không đóng chuỗi) xong dưới 3 giây', ac === null && Date.now() - t0 < 3000, `${Date.now() - t0}ms`);
  // làm sạch
  const ban = banGhiTuTrang(docGia({ title: `Thông tư${ZW} số${BEL} 5 ${BIDI}về thuế${DAU_HUYEN.repeat(30)}`, docNum: ` 5/2026${NUL}/TT `, agencyName: `Bộ${LS} Tài chính`, documentIssues: [{ personName: `Lê${BEL} Văn`, jobTitleName: 'Thứ trưởng' }] }), muc).rec;
  ok('LÀM SẠCH: ký tự điều khiển/vô hình/đảo chiều/chồng dấu bị bỏ ở số hiệu, tiêu đề, cơ quan, người ký', ban.so === '5/2026 /TT' && !/[\p{Cc}\p{Cf}]/u.test(ban.ten + ban.coQuan + ban.ky) && ban.coQuan === 'Bộ Tài chính' && ban.ky === 'Lê Văn (Thứ trưởng)' && [...ban.ten].length < 40, ban);
  ok('trường quá dài bị cắt: tiêu đề 500, số hiệu 60, cơ quan 120; ngày lạ ("hôm nay", 20261301, số) → null', (() => { const r = banGhiTuTrang(docGia({ title: 'T'.repeat(3000), docNum: 'S'.repeat(300), agencyName: 'C'.repeat(500), issueDate: 'hôm nay', effFrom: '2026-13-01T00:00:00', effTo: 5, updatedDate: null }), muc).rec; return r.ten.length === 500 && r.so.length === 60 && r.coQuan.length === 120 && r.ban === null && r.hl === null && r.het === null && r.capNhat === null; })());
  ok('đối tượng thiếu cả tiêu đề lẫn số hiệu / không phải đối tượng → null', banGhiTuTrang({}, muc) === null && banGhiTuTrang(null, muc) === null && banGhiTuTrang([], muc) === null && banGhiTuTrang('x', muc) === null);
  ok('mã tình trạng lạ bị lọc chỉ còn chữ/số/gạch; tên tình trạng rỗng → null', banGhiTuTrang(docGia({ effStatus: { name: 'Hết hiệu lực', code: 'H<b>HL' } }), muc).rec.tinhTrang.ma === 'HbHL' && banGhiTuTrang(docGia({ effStatus: { name: '', code: 'X' } }), muc).rec.tinhTrang === null);
}

/* ═══ 7. Lệnh curl ═══ */
dong('7. dungLenhCurl / docKetQuaCurl: User-Agent khai tên thật, không shell, không -L/-k/--compressed, https, trần byte, gzip xin có kiểm soát');
{
  const a = dungLenhCurl({ url: 'https://vbpl.vn/sitemap.xml', tep: '/tmp/t', loai: 'sitemap' });
  const b = dungLenhCurl({ url: 'https://vbpl.vn/van-ban/chi-tiet/a--1', tep: '/tmp/t', loai: 'trang' });
  const hdr = (x) => x.filter((v, i) => x[i - 1] === '-H');
  ok('UA = đúng chuỗi "CozyPhapLuatBot/1.0 (cong cu noi bo doc van ban moi, doc it, theo robots.txt)", không giả trình duyệt', UA === 'CozyPhapLuatBot/1.0 (cong cu noi bo doc van ban moi, doc it, theo robots.txt)' && a[a.indexOf('-A') + 1] === UA && b[b.indexOf('-A') + 1] === UA && !/Mozilla/i.test(a.join(' ')));
  ok('URL là phần tử CUỐI (mảng tham số, không qua shell: khoảng trắng, &, ; không tách lệnh)', dungLenhCurl({ url: 'https://vbpl.vn/a b?c=1&d=2;rm -rf /', tep: 't' }).at(-1) === 'https://vbpl.vn/a b?c=1&d=2;rm -rf /');
  ok('KHÔNG -k / --insecure (luôn kiểm chứng chỉ), KHÔNG -L / --location / --max-redirs (chuyển hướng do máy tự theo từng chặng), KHÔNG --compressed, KHÔNG cookie (-b/-c)', ![...a, ...b].some((x) => ['-k', '--insecure', '-L', '--location', '--max-redirs', '--compressed', '-b', '-c', '--cookie'].includes(x)));
  ok('--proto =https (chỉ https; ftp/gopher/file bị curl từ chối)', a[a.indexOf('--proto') + 1] === '=https' && b[b.indexOf('--proto') + 1] === '=https' && dungLenhCurl({ url: 'http://127.0.0.1:1/', tep: 't', goc: 'http://127.0.0.1:1' })[2] === '=http,https');
  ok('trần byte trên dây: sitemap 8.000.000, trang 3.000.000; hạn giờ 120 giây (sitemap) / 60 giây (trang); kết nối 20 giây', a[a.indexOf('--max-filesize') + 1] === '8000000' && b[b.indexOf('--max-filesize') + 1] === '3000000' && TOI_DA_BYTE_SITEMAP === 8_000_000 && TOI_DA_BYTE_TRANG === 3_000_000
    && a[a.indexOf('-m') + 1] === '120' && b[b.indexOf('-m') + 1] === '60' && a[a.indexOf('--connect-timeout') + 1] === '20');
  ok('xin gzip BẰNG TAY (Accept-Encoding: gzip) để nhẹ cho máy chủ của họ; máy tự giải nén có trần', hdr(a).includes('Accept-Encoding: gzip') && hdr(b).includes('Accept-Encoding: gzip'));
  const w = a[a.indexOf('-w') + 1];
  ok('định dạng -w: 6 trường tách bằng 0x1F, có redirect_url; docKetQuaCurl đọc kể cả URL có "|" và Location; hỏng/thiếu → 0', w.split(TACH).length === 6 && /redirect_url/.test(w)
    && J(docKetQuaCurl(fmt(302, 'https://x/a|b', 'https://y/z', 1234, 'text/html', 0.5))) === J({ http: 302, urlCuoi: 'https://x/a|b', kich: 1234, loai: 'text/html', giay: 0.5, chuyenTu: 'https://y/z' }) && docKetQuaCurl('').http === 0 && docKetQuaCurl('abc').urlCuoi === '');
  ok('phân loại mã thoát curl: 60/35/51/58/59 → chung_chi · 28 → het_gio · 6/7/52/56 → mang · 63 → qua_lon · khác → khac', [60, 35, 51, 58, 59].every((c) => phanLoaiLoiCurl(c) === 'chung_chi') && phanLoaiLoiCurl(28) === 'het_gio' && [6, 7, 52, 56].every((c) => phanLoaiLoiCurl(c) === 'mang') && phanLoaiLoiCurl(63) === 'qua_lon' && phanLoaiLoiCurl(1) === 'khac');
}

/* ═══ 8. Người tải (curl giả, đồng hồ giả) ═══ */
dong('8. taoNguoiTai: NHỊP ĐỘ (nghỉ ≥ 3 giây, đồng hồ giả), thử lại đúng MỘT lần, 401/403/429 dừng ngay, chuyển hướng chỉ trong danh sách, trần byte, bom gzip, trần số yêu cầu');
{
  const dongHo = () => { let t = 1_000_000; return { bay: () => t, nghi: async (ms) => { t += ms; }, troi: (ms) => { t += ms; } }; };
  const dungNguoi = (kb, them = {}) => {
    const dh = dongHo(); const nk = []; const nghiDa = []; const xoaDa = [];
    const body = them.body || Buffer.from('<html>xin chào</html>');
    const chayGia = async (args) => { const url = args[args.length - 1]; nk.push({ args, url, batDau: dh.bay() }); dh.troi(300); nk[nk.length - 1].ketThuc = dh.bay(); const i = nk.length - 1; const p = typeof kb === 'function' ? kb(url, i, args) : kb[Math.min(i, kb.length - 1)]; return p; };
    const nt = taoNguoiTai({ chay: chayGia, thuMuc: TMP, doc: async () => body, kichThuoc: async () => (them.kich ?? body.length), xoa: async (p) => { xoaDa.push(p); }, nghi: async (ms) => { nghiDa.push(ms); await dh.nghi(ms); }, bay: dh.bay, ...them.tuyChon });
    return { nt, nk, nghiDa, xoaDa, dh };
  };
  const R = (rc, stdout = '') => ({ rc, stdout, stderr: '' });
  const OK = (url, http_ = 200) => R(0, fmt(http_, url));
  const U = (n) => `${GOC}/van-ban/chi-tiet/a--${n}`;

  {
    const { nt, nk } = dungNguoi((url) => OK(url));
    for (let i = 1; i <= 6; i += 1) await nt.tai(U(i), 'trang');
    const khoang = nk.slice(1).map((c, i) => c.batDau - nk[i].ketThuc);
    ok(`NHỊP ĐỘ: giữa MỌI cặp yêu cầu liên tiếp (đo từ lúc xong yêu cầu trước tới lúc bắt đầu yêu cầu sau, đồng hồ giả) nghỉ ≥ ${GIAN_CACH_MS / 1000} giây, và không bao giờ dưới 3 giây`, khoang.length === 5 && khoang.every((k) => k >= GIAN_CACH_MS && k >= 3000) && GIAN_CACH_MS >= 3000 && GIAN_CACH_TOI_THIEU_MS === 3000, khoang);
    ok('yêu cầu đầu tiên không phải chờ; số yêu cầu đếm đúng', nk[0].batDau === 1_000_000 && nt.soYeuCau === 6);
  }
  {
    const { nt, nk } = dungNguoi((url) => OK(url), { tuyChon: { gianCach: 10 } });
    for (let i = 1; i <= 4; i += 1) await nt.tai(U(i), 'trang');
    const khoang = nk.slice(1).map((c, i) => c.batDau - nk[i].ketThuc);
    ok('LUẬT CỨNG 3 giây: dù ai truyền gianCach = 10 ms thì máy vẫn nghỉ ≥ 3 giây giữa hai yêu cầu', khoang.every((k) => k >= 3000), khoang);
    const b2 = dungNguoi((url) => OK(url), { tuyChon: { gianCach: 0 } });
    await b2.nt.tai(U(1)); await b2.nt.tai(U(2));
    ok('gianCach = 0 cũng bị nâng lên 3 giây', b2.nk[1].batDau - b2.nk[0].ketThuc >= 3000);
  }
  {
    const { nt, nk, nghiDa, xoaDa } = dungNguoi((url) => OK(url));
    const r = await nt.tai(U(1), 'trang');
    ok('thành công: ok, http 200, text đã giải mã UTF-8; tệp tạm được dọn; không thử lại', r.ok && r.http === 200 && r.text === '<html>xin chào</html>' && nk.length === 1 && nghiDa.length === 0 && xoaDa.length === 1);
    ok('mọi lệnh curl đều mang UA đúng chuỗi và đúng địa chỉ đã kiểm', nk.every((c) => c.args[c.args.indexOf('-A') + 1] === UA && c.url === U(1)));
  }
  {
    const a1 = dungNguoi([R(28), OK(U(1))]);
    const r = await a1.nt.tai(U(1), 'trang');
    ok('hết giờ (28) một lần rồi được → THỬ LẠI đúng 1 lần sau 30 giây; kết quả cuối ok', r.ok && a1.nk.length === 2 && J(a1.nghiDa) === J([30000]), [a1.nk.length, a1.nghiDa]);
    const a2 = dungNguoi([R(6)]);
    const r2 = await a2.nt.tai(U(1), 'trang');
    ok('mất mạng liên tục → tổng cộng 2 lần gọi (1 lần thử lại, KHÔNG dồn dập), báo loi kiểu "mang" có lý do', !r2.ok && r2.loiKieu === 'mang' && a2.nk.length === 2 && /kết nối/.test(r2.lyDo), [a2.nk.length, r2]);
    const a3 = dungNguoi([R(0, fmt(503, U(1))), OK(U(1))]);
    const r3 = await a3.nt.tai(U(1), 'trang');
    ok('503 thoáng qua rồi 200 → thử lại một lần, ok; 500 liên tục → 2 lần gọi rồi báo lỗi máy chủ của họ', r3.ok && a3.nk.length === 2 && (await dungNguoi([R(0, fmt(500, U(1)))]).nt.tai(U(1))).lyDo.includes('máy chủ'));
    const a4 = dungNguoi([R(60)]);
    const r4 = await a4.nt.tai(U(1), 'trang');
    ok('lỗi chứng chỉ bảo mật (60) → KHÔNG thử lại, KHÔNG bỏ qua kiểm chứng chỉ (không có -k trong lần nào), lý do nói rõ', !r4.ok && r4.loiKieu === 'chung_chi' && a4.nk.length === 1 && /chứng chỉ/.test(r4.lyDo) && !a4.nk.some((c) => c.args.includes('-k')));
    const a5 = dungNguoi([R(28)], { tuyChon: { hetGio: () => true } });
    ok('đã hết giờ cả lượt thì không thử lại', (await a5.nt.tai(U(1), 'trang')).loiKieu === 'het_gio' && a5.nk.length === 1);
  }
  {
    for (const ma of [403, 429, 401]) {
      const x = dungNguoi([R(0, fmt(ma, U(1)))]);
      const r = await x.nt.tai(U(1), 'trang');
      ok(`${ma} → DỪNG NGAY: dung = true, đúng 1 lần gọi, KHÔNG thử lại (không nghỉ thử lại), lý do nêu mã`, !r.ok && r.dung === true && x.nk.length === 1 && x.nghiDa.length === 0 && r.lyDo.includes(String(ma)), r);
    }
    const x404 = dungNguoi([R(0, fmt(404, U(1)))]); const r404 = await x404.nt.tai(U(1));
    ok('404 / 410 → loiKieu "khong_co", KHÔNG thử lại, không phải lệnh dừng', !r404.ok && r404.loiKieu === 'khong_co' && !r404.dung && x404.nk.length === 1 && (await dungNguoi([R(0, fmt(410, U(1)))]).nt.tai(U(1))).loiKieu === 'khong_co');
    const x400 = dungNguoi([R(0, fmt(400, U(1)))]); const r400 = await x400.nt.tai(U(1));
    ok('400 và mã lạ → báo lỗi, không thử lại', !r400.ok && x400.nk.length === 1 && /400/.test(r400.lyDo));
  }
  {
    const x = dungNguoi((url, i) => (i === 0 ? R(0, fmt(301, U(1), U(2))) : OK(url)));
    const r = await x.nt.tai(U(1), 'trang');
    ok('chuyển hướng tới địa chỉ TRONG danh sách → theo, và nghỉ ≥ 3 giây trước chặng kế', r.ok && x.nk.length === 2 && x.nk[1].url === U(2) && x.nk[1].batDau - x.nk[0].ketThuc >= 3000);
    for (const dich of ['https://vbpl.vn/api/van-ban', 'https://vbpl.vn/Pages/x.aspx', 'https://evil.example/van-ban/chi-tiet/a--1', 'http://vbpl.vn/van-ban/chi-tiet/a--1', 'ftp://vbpl.vn/x', 'file:///etc/passwd', 'https://vbpl.vn/van-ban/chi-tiet/a--1?x=1']) {
      const y = dungNguoi((url, i) => (i === 0 ? R(0, fmt(302, U(1), dich)) : OK(url)));
      const ry = await y.nt.tai(U(1), 'trang');
      ok(`chuyển hướng tới ${dich} → TỪ CHỐI, không gọi chặng đó (chỉ 1 lần gọi)`, !ry.ok && ry.loiKieu === 'cam' && y.nk.length === 1, [ry.loiKieu, y.nk.length]);
    }
    const z = dungNguoi((url) => R(0, fmt(302, url, U(3))));
    const rz = await z.nt.tai(U(1), 'trang');
    ok('chuyển hướng vòng/vô tận → dừng sau 3 lần gọi (1 + 2 chặng), báo lỗi', !rz.ok && rz.loiKieu === 'chuyen_huong' && z.nk.length === 3, [z.nk.length, rz.loiKieu]);
    const z2 = dungNguoi([R(0, fmt(302, U(1), ''))]);
    ok('mã 3xx mà không có Location → lỗi rõ, không đi đâu', !(await z2.nt.tai(U(1))).ok && z2.nk.length === 1);
  }
  {
    const cam = dungNguoi((url) => OK(url));
    const r1 = await cam.nt.tai('https://vbpl.vn/api/x', 'trang');
    const r2 = await cam.nt.tai('https://vbpl.vn/Pages/Home.aspx', 'trang');
    const r3 = await cam.nt.tai('https://vbpl.vn/van-ban/chi-tiet/../api/x', 'trang');
    ok('tai() với địa chỉ /api/, /Pages/, ".." → từ chối TRƯỚC khi gọi curl (không có lệnh curl nào), loiKieu "cam"', [r1, r2, r3].every((r) => !r.ok && r.loiKieu === 'cam') && cam.nk.length === 0);
    const w = dungNguoi((url) => OK(url), { tuyChon: { goc: 'http://127.0.0.1:9' } });
    ok('đã trỏ goc sang máy chủ cục bộ thì địa chỉ vbpl.vn thật bị từ chối (không có đường thoát ra ngoài)', (await w.nt.tai('https://vbpl.vn/sitemap.xml')).loiKieu === 'cam' && w.nk.length === 0);
  }
  {
    const lon1 = dungNguoi((url) => OK(url), { kich: TOI_DA_BYTE_TRANG + 5000 });
    ok('trang lớn hơn trần 3 MB (đo sau tải, lớp kiểm thứ hai sau --max-filesize) → qua_lon, không đọc vào bộ nhớ', (await lon1.nt.tai(U(1), 'trang')).loiKieu === 'qua_lon');
    const lon2 = dungNguoi((url) => OK(url), { kich: 9_000_000 });
    ok('sitemap 9 MB (trần 8 MB) → qua_lon; trang 4 MB nhưng là sitemap (trần 8 MB) → được', (await lon2.nt.tai(`${GOC}/sitemap/1.xml`, 'sitemap')).loiKieu === 'qua_lon' && (await dungNguoi((url) => OK(url), { kich: 4_000_000 }).nt.tai(`${GOC}/sitemap/1.xml`, 'sitemap')).ok);
    ok('curl báo 63 (--max-filesize) → qua_lon, không thử lại', (await dungNguoi([R(63)]).nt.tai(U(1))).loiKieu === 'qua_lon');
    const gz = zlib.gzipSync(Buffer.from('<html>trang nén gzip tiếng Việt: thuế</html>'));
    const rgz = await dungNguoi((url) => OK(url), { body: gz }).nt.tai(U(1), 'trang');
    ok('máy chủ gửi gzip (đã xin) → máy tự giải nén đúng, tiếng Việt nguyên vẹn', rgz.ok && rgz.text === '<html>trang nén gzip tiếng Việt: thuế</html>');
    const viec = [];
    const spy = (buf, o) => { viec.push(o.maxOutputLength); return zlib.gunzipSync(buf, o); };
    await dungNguoi((url) => OK(url), { body: gz, tuyChon: { giaiNen: spy } }).nt.tai(U(1), 'trang');
    await dungNguoi((url) => OK(url), { body: gz, tuyChon: { giaiNen: spy } }).nt.tai(`${GOC}/sitemap/1.xml`, 'sitemap');
    ok('TRẦN giải nén gzip được truyền đúng cho bộ giải nén: 3.000.000 với trang, 8.000.000 với sitemap (không phụ thuộc kiểm cỡ lần hai)', J(viec) === J([TOI_DA_BYTE_TRANG, TOI_DA_BYTE_SITEMAP]), viec);
    const bom = zlib.gzipSync(Buffer.alloc(TOI_DA_BYTE_TRANG + 1_000_000, 0x20));
    const rb = await dungNguoi((url) => OK(url), { body: bom }).nt.tai(U(1), 'trang');
    ok(`BOM NÉN: gzip ${Math.round(bom.length / 1024)} KB bung ra > 3 MB → qua_lon, không bung hết`, !rb.ok && rb.loiKieu === 'qua_lon', rb.loiKieu);
    const hong = await dungNguoi((url) => OK(url), { body: Buffer.from([0x1f, 0x8b, 1, 2, 3, 4, 5]) }).nt.tai(U(1), 'trang');
    ok('gzip hỏng (đúng chữ ký, nội dung rác) → lỗi rõ, không ném', !hong.ok && hong.loiKieu === 'doc_hong');
    const khongDoc = await dungNguoi((url) => OK(url), { body: null, tuyChon: { doc: async () => { throw new Error('mất tệp'); } } }).nt.tai(U(1));
    ok('không đọc được tệp đã tải → lỗi rõ, không ném', !khongDoc.ok && khongDoc.loiKieu === 'doc_hong');
  }
  {
    const x = dungNguoi((url) => OK(url), { tuyChon: { toiDaYeuCau: 5 } });
    const kq = []; for (let i = 0; i < 8; i += 1) kq.push(await x.nt.tai(U(i), 'trang'));
    ok('TRẦN SỐ YÊU CẦU (lưới an toàn chống vòng lặp): sau 5 yêu cầu máy từ chối gọi tiếp, báo "tran"', x.nk.length === 5 && kq.slice(5).every((r) => r.loiKieu === 'tran') && TOI_DA_YEU_CAU === 100 && TOI_DA_YEU_CAU >= 1 + TOI_DA_TEP_SITEMAP + TOI_DA_TRANG);
  }
}

/* ═══ 9. Lần đầu là mốc; lần hai thấy mới và đổi; lần ba không đổi ═══ */
dong('9. quetMotLuot: ngày 1 = MỐC (không báo "mới", có ganDay), ngày 2 thấy MỚI và ĐỔI, ngày 3 không đổi vẫn giữ lịch sử, trang không khớp vào "khac"');
const E = {
  k1: M('k1', 'thong-tu-huong-dan-ve-thue-gia-tri-gia-tang', '2026-11-10'),
  k2: M('k2', 'nghi-dinh-ve-lao-dong-tien-luong', '2026-11-09'),
  k3: M('k3', 'quyet-dinh-ve-giao-thong-van-tai', '2026-11-08'),
  k4: M('k4', 'quyet-dinh-ve-xay-dung-cong-trinh', '2026-10-01'),
  k5: M('k5', 'thong-tu-ve-thue-dat-cong', '2026-11-10'),
};
const TRANG1 = { k1: doc1('k1', 'Thông tư hướng dẫn về thuế giá trị gia tăng'), k2: doc1('k2', 'Nghị định về lao động, tiền lương'), k5: doc1('k5', 'Thông tư về thuê đất công') };
let tt1; let tt2;
{
  const w1 = theGioi({ tep: { 1: Object.values(E) }, trang: TRANG1 });
  const r1 = await chay(w1, trangThaiRong(), BAY1);
  const n1 = nguonCua(r1);
  tt1 = r1.trangThai;
  ok('ngày 1: nguồn ok, lanDau = true, KHÔNG có mục "mới" nào (chỉ ghi mốc)', !r1.loi && n1.tt === 'ok' && rpt(r1).lanDau === true && rpt(r1).moi.length === 0, [r1.loi, n1.tt, rpt(r1).moi.length]);
  ok('ngày 1: `ganDay` = văn bản khớp từ khoá có ngày sửa trong 7 ngày gần nhất (k1 thuế; k2 tiền lương + lao động), kèm từ khoá nào khớp, cờ cd "gan"', J(rpt(r1).ganDay.map((g) => g.id).sort()) === J(['k1', 'k2']) && J(rpt(r1).ganDay.find((g) => g.id === 'k1').khoa) === J(['thuế']) && J(rpt(r1).ganDay.find((g) => g.id === 'k2').khoa) === J(['tiền lương', 'lao động']) && rpt(r1).ganDay.every((g) => g.cd === 'gan'), rpt(r1).ganDay);
  ok('ngày 1: trang khớp slug nhưng tiêu đề thật là "thuê đất" → KHÔNG vào danh sách khớp mà vào `khac`; trang không khớp slug không bị mở', rpt(r1).khac.length === 1 && rpt(r1).khac[0].so === 'k5/2026' && !w1.nhatKy.includes(urlMuc(E.k3)) && !w1.nhatKy.includes(urlMuc(E.k4)));
  ok('ngày 1: đúng thứ tự mở trang (khớp slug trước, mới nhất trước, cùng ngày theo mã): chỉ mục, sitemap/1, k1, k5, k2 — và chỉ vậy', J(w1.nhatKy) === J([`${GOC}/sitemap.xml`, `${GOC}/sitemap/1.xml`, urlMuc(E.k1), urlMuc(E.k5), urlMuc(E.k2)]), w1.nhatKy.map((u) => u.replace(GOC, '')));
  ok('ngày 1: số liệu nguồn (soMuc 5, soDoi 4, soDoc 3, soKhop 2, soKhac 1) và chữ tóm tắt nói rõ "lần quét đầu … ghi mốc"', n1.soMuc === 5 && n1.soDoi === 4 && n1.soDoc === 3 && n1.soKhop === 2 && n1.soKhac === 1 && /Lần quét đầu/.test(n1.ghi) && /ghi mốc/.test(n1.ghi), n1);
  ok('ngày 1: trạng thái mới ghi mốc TẤT CẢ 5 mục (kể cả mục không mở trang) và giờ chạy; chưa có hàng đợi', J(Object.keys(tt1.daThay).sort()) === J(['k1', 'k2', 'k3', 'k4', 'k5']) && tt1.lanChay === BAY1.toISOString() && Object.keys(tt1.cho).length === 0 && tt1.hongTu === null && tt1.v === 1);
  ok('trạng thái đi qua JSON rồi docTrangThai vẫn nguyên (khoá lưu được ra đĩa)', J(docTrangThai(J(tt1)).daThay) === J(tt1.daThay) && docTrangThai(J(tt1)).ganDay.muc.length === 2 && docTrangThai(J(tt1)).lanChay === tt1.lanChay);

  // ngày 2
  const E2 = { ...E, k1: M('k1', E.k1.slug, '2026-11-12'), k6: M('k6', 'nghi-dinh-ve-hoa-don-dien-tu', '2026-11-12'), k7: M('k7', 'quyet-dinh-ve-duong-bo', '2026-11-12') };
  const TRANG2 = { ...TRANG1, k1: doc1('k1', 'Thông tư hướng dẫn về thuế giá trị gia tăng (sửa đổi)'), k6: doc1('k6', 'Nghị định về hóa đơn điện tử') };
  const w2 = theGioi({ tep: { 1: Object.values(E2) }, trang: TRANG2 });
  const r2 = await chay(w2, docTrangThai(J(tt1)), BAY2);
  const n2 = nguonCua(r2);
  tt2 = r2.trangThai;
  ok('ngày 2: thấy ĐÚNG 3 mục: k1 ĐỔI (ngày sửa khác), k6 và k7 MỚI (mã chưa thấy); k2, k3, k5 không đổi nên không phải ứng viên', n2.soDoi === 3 && !r2.loi && rpt(r2).lanDau === false, n2);
  const cd = (id) => (rpt(r2).moi.find((m) => m.id === id) || {}).cd;
  ok('ngày 2: `moi` có k6 (cd "moi", khớp "hóa đơn") và k1 (cd "doi", khớp "thuế"); thay = giờ chạy; k7 (không khớp) vào `khac`', J(rpt(r2).moi.map((m) => m.id).sort()) === J(['k1', 'k6']) && cd('k6') === 'moi' && cd('k1') === 'doi' && rpt(r2).moi.every((m) => m.thay === BAY2.toISOString())
    && J(rpt(r2).moi.find((m) => m.id === 'k6').khoa) === J(['hóa đơn']) && rpt(r2).khac.length === 1 && rpt(r2).khac[0].so === 'k7/QĐ', [rpt(r2).moi.map((m) => [m.id, m.cd, m.thay, m.khoa]), rpt(r2).khac]);
  ok('ngày 2: mở đúng 3 trang theo thứ tự k1, k6 (khớp slug), k7; KHÔNG mở lại k2/k3/k5', J(w2.nhatKy.slice(2)) === J([urlMuc(E2.k1), urlMuc(E2.k6), urlMuc(E2.k7)]), w2.nhatKy.slice(2).map((u) => u.replace(GOC, '')));
  ok('ngày 2: bản ghi đủ trường theo lược đồ (id, so, ten, loai, coQuan, ban, hl, het, tinhTrang {ten, ma}, capNhat, lastmod, url, khoa, cd, thay)',
    (() => { const m = rpt(r2).moi.find((x) => x.id === 'k6'); return m.so === 'k6/2026' && m.ten === 'Nghị định về hóa đơn điện tử' && m.loai === 'Thông tư' && m.coQuan === 'Bộ Tài chính' && m.ban === '2026-10-01' && m.hl === '2026-11-15' && m.het === null && m.tinhTrang.ma === 'CHL' && m.tinhTrang.ten === 'Còn hiệu lực' && m.capNhat === '2026-11-09' && m.lastmod === '2026-11-12' && m.url === urlMuc(E2.k6); })());
  ok('ngày 2: `ganDay` của lần đầu còn được giữ trong báo cáo (14 ngày) nhưng KHÔNG tính là mục mới, và văn bản đã có trong `moi` (k1) KHÔNG hiện lại ở `ganDay`', J(rpt(r2).ganDay.map((g) => g.id).sort()) === J(['k2']) && rpt(r2).moi.every((m) => m.cd !== 'gan'), rpt(r2).ganDay.map((g) => g.id));

  // ngày 3: không đổi
  const w3 = theGioi({ tep: { 1: Object.values(E2) }, trang: TRANG2 });
  const r3 = await chay(w3, docTrangThai(J(tt2)), BAY3);
  ok('ngày 3 (sitemap không đổi): chỉ 2 yêu cầu (chỉ mục + sitemap/1), 0 trang mở, nhưng báo cáo VẪN mang lịch sử k1, k6 (30 ngày) và `khac` rỗng', w3.nhatKy.length === 2 && nguonCua(r3).soDoi === 0 && nguonCua(r3).soDoc === 0 && J(rpt(r3).moi.map((m) => m.id).sort()) === J(['k1', 'k6']) && rpt(r3).khac.length === 0, [w3.nhatKy.length, rpt(r3).moi.length]);
  ok('lịch sử sắp mới nhất trước và có thể hết hạn: sau 31 ngày bản ghi k1/k6 rơi khỏi báo cáo', rpt(await chay(theGioi({ tep: { 1: Object.values(E2) }, trang: TRANG2 }), docTrangThai(J({ ...tt2, lanChay: '2026-12-12T00:45:00.000Z' })), new Date('2026-12-13T00:45:00.000Z'))).moi.length === 0);
  const E4 = { ...E2, k6: M('k6', 'nghi-dinh-ve-hoa-don-dien-tu', '2026-11-13') };
  const r4 = await chay(theGioi({ tep: { 1: Object.values(E4) }, trang: { ...TRANG2, k6: doc1('k6', 'Nghị định về hóa đơn điện tử (đã sửa)') } }), docTrangThai(J(tt2)), BAY3);
  ok('k6 sửa tiếp → đúng MỘT bản ghi k6 trong lịch sử, là bản mới (cd "doi", tiêu đề mới)', rpt(r4).moi.filter((m) => m.id === 'k6').length === 1 && rpt(r4).moi.find((m) => m.id === 'k6').cd === 'doi' && /đã sửa/.test(rpt(r4).moi.find((m) => m.id === 'k6').ten));
}

/* ═══ 10. Chốt chặn sang tệp 2, 3 ═══ */
dong('10. Chốt chặn: tệp 1 còn mục mới hơn mốc lần trước thì đọc tệp 2, rồi 3 (tối đa 3); chạm mốc thì dừng; chỉ mục thiếu tệp thì báo');
{
  const ttVoi = (o = {}) => ({ ...trangThaiRong(), lanChay: BAY1.toISOString(), daThay: { z0: '2026-11-01' }, ...o }); // mốc đọc = 2026-11-09
  const F = (id, lm) => M(id, `quyet-dinh-so-${id}`, lm);
  const chay2 = (w, tt, them = {}) => chay(w, tt, BAY2, { toiThieuMuc: 2, ...them });
  // A: chạm mốc ngay ở tệp 1
  const wA = theGioi({ tep: { 1: [F('a1', '2026-11-12'), F('a2', '2026-11-10'), F('a3', '2026-10-01')], 2: [F('a4', '2026-09-01'), F('a5', '2026-08-01')] } });
  const rA = await chay2(wA, ttVoi());
  ok('A: mục cũ nhất của tệp 1 (10/01) cũ hơn mốc (11/09) → CHỈ đọc tệp 1, không đụng tệp 2', !wA.nhatKy.includes(`${GOC}/sitemap/2.xml`) && nguonCua(rA).soTep === 1 && nguonCua(rA).soDoi === 2 && nguonCua(rA).canhBao.length === 0, [nguonCua(rA).soTep, nguonCua(rA).canhBao]);
  // B: sang tệp 2 rồi tệp 3
  const wB = theGioi({ tep: { 1: [F('b1', '2026-11-12'), F('b2', '2026-11-11'), F('b3', '2026-11-11')], 2: [F('b4', '2026-11-10'), F('b5', '2026-11-09')], 3: [F('b6', '2026-11-08'), F('b7', '2026-11-01')] } });
  const rB = await chay2(wB, ttVoi());
  ok('B: tệp 1 toàn mục mới hơn mốc → đọc tệp 2; mục cũ nhất của tệp 2 BẰNG mốc (11/09) → đọc tiếp tệp 3 (so >=, không bỏ sót ngày biên); tệp 3 có mục cũ hơn mốc → dừng', J(wB.nhatKy.slice(0, 4)) === J([`${GOC}/sitemap.xml`, `${GOC}/sitemap/1.xml`, `${GOC}/sitemap/2.xml`, `${GOC}/sitemap/3.xml`]) && nguonCua(rB).soTep === 3 && nguonCua(rB).soMuc === 7, wB.nhatKy.map((u) => u.replace(GOC, '')));
  ok('B: ứng viên lấy từ cả 3 tệp (b1…b5 = 5 mục có ngày sửa từ mốc trở đi), b6 b7 (cũ hơn mốc) chỉ được ghi nhận, không phải ứng viên; không có cảnh báo "chưa đọc hết"', nguonCua(rB).soDoi === 5 && !rB.trangThai.cho.b6 && rB.trangThai.daThay.b6 === '2026-11-08' && rB.trangThai.daThay.b7 === '2026-11-01' && !nguonCua(rB).canhBao.some((c) => /còn văn bản chưa thấy/.test(c)), nguonCua(rB));
  // C: tất cả 3 tệp đều mới hơn mốc: dừng ở 3 tệp, có cảnh báo
  const wC = theGioi({ tep: { 1: [F('c1', '2026-11-12'), F('c2', '2026-11-12')], 2: [F('c3', '2026-11-11'), F('c4', '2026-11-11')], 3: [F('c5', '2026-11-10'), F('c6', '2026-11-10')], 4: [F('c7', '2026-11-10'), F('c8', '2026-11-10')] } });
  const rC = await chay2(wC, ttVoi());
  ok('C: cả 3 tệp đều mới hơn mốc → máy dừng ở TỆP 3 (không đọc tệp 4 dù chỉ mục có), và CẢNH BÁO rõ "còn văn bản chưa thấy" (không im lặng)', nguonCua(rC).soTep === TOI_DA_TEP_SITEMAP && !wC.nhatKy.includes(`${GOC}/sitemap/4.xml`) && nguonCua(rC).canhBao.some((c) => /còn văn bản chưa thấy/.test(c)), nguonCua(rC).canhBao);
  // D: chỉ mục thiếu tệp 2
  const wD = theGioi({ tep: { 1: [F('d1', '2026-11-12'), F('d2', '2026-11-12')] }, chiMuc: chiMucXml([1, 3, 4]) });
  const rD = await chay2(wD, ttVoi());
  ok('D: tệp 1 toàn mục mới nhưng chỉ mục KHÔNG có sitemap/2.xml → đọc 1 tệp và báo cảnh báo nêu rõ thiếu tệp 2 (không gọi địa chỉ không có trong chỉ mục)', !wD.nhatKy.includes(`${GOC}/sitemap/2.xml`) && nguonCua(rD).soTep === 1 && nguonCua(rD).canhBao.some((c) => /sitemap\/2\.xml/.test(c)), nguonCua(rD).canhBao);
  // E: lần đầu chạm mốc 7 ngày
  const wE = theGioi({ tep: { 1: [F('e1', '2026-11-10'), F('e2', '2026-05-08')], 2: [F('e3', '2026-05-08')] } });
  await chay(wE, trangThaiRong(), BAY1, { toiThieuMuc: 2 });
  ok('E: lần đầu (mốc 7 ngày: 11/04) mục cũ nhất của tệp 1 là 05/08 → chỉ đọc tệp 1', !wE.nhatKy.includes(`${GOC}/sitemap/2.xml`));
  // F: tệp 2 hỏng sau khi tệp 1 tốt → nguồn lỗi, trạng thái giữ nguyên
  const wF = theGioi({ tep: { 1: [F('f1', '2026-11-12'), F('f2', '2026-11-12')], 2: [F('f3', '2026-11-10'), F('f4', '2026-11-09')] }, tepLoi: { 2: '<html>Bảo trì</html>' } });
  const truocF = ttVoi();
  const rF = await chay2(wF, truocF);
  ok('F: tệp 2 hỏng sau khi tệp 1 tốt → NGUỒN LỖI nói rõ "sitemap/2.xml", trạng thái KHÔNG tiến (không đánh dấu f1, f2 là đã thấy khi chưa đọc hết khoảng ngày)', rF.loi && nguonCua(rF).tt === 'loi' && /sitemap\/2\.xml/.test(nguonCua(rF).loi) && J(rF.trangThai.daThay) === J(truocF.daThay) && rF.trangThai.lanChay === truocF.lanChay, nguonCua(rF).loi);
}

/* ═══ 11. Cập nhật hàng loạt ═══ */
dong('11. Cập nhật hàng loạt (vd 08/05/2026: gần 4.000 văn bản cùng một ngày): ghi nhận nhưng không mở từng trang, không báo lại hôm sau');
{
  const hangLoat = Array.from({ length: 200 }, (_, i) => M(`h${i}`, `quy-dinh-ve-thue-so-${i}`, '2026-11-11'));
  // 200 văn bản ĐÃ THẤY từ trước (ngày sửa cũ hơn) rồi bị sửa lại cùng một ngày = cập nhật hàng loạt thật
  const ttVoi = { ...trangThaiRong(), lanChay: BAY1.toISOString(), daThay: { z0: '2026-11-01', ...Object.fromEntries(hangLoat.map((m) => [m.id, '2026-10-01'])) } };
  const thuong = M('t1', 'nghi-dinh-ve-bao-hiem-xa-hoi', '2026-11-12');
  const w = theGioi({ neo: true, tep: { 1: [...hangLoat, thuong] }, trang: { t1: doc1('t1', 'Nghị định về bảo hiểm xã hội') } });
  const r = await chay(w, ttVoi, BAY2);
  ok('200 văn bản đổi cùng một ngày (≥ 150) bị coi là cập nhật hàng loạt: KHÔNG mở trang nào trong số đó; chỉ mở văn bản thường t1; cảnh báo nói rõ ngày và số lượng', w.nhatKy.length === 3 && w.nhatKy[2] === urlMuc(thuong) && nguonCua(r).soDoi === 1 && nguonCua(r).canhBao.some((c) => /11\/11\/2026 có 200 văn bản đổi cùng lúc/.test(c)) && J(rpt(r).moi.map((m) => m.id)) === J(['t1']), [w.nhatKy.length, nguonCua(r).canhBao]);
  ok('cả 200 mục vẫn được GHI NHẬN là đã thấy (hôm sau không báo lại), không vào hàng đợi', Object.keys(r.trangThai.daThay).length === 202 && Object.keys(r.trangThai.cho).length === 0);
  const r2 = await chay(theGioi({ neo: true, tep: { 1: [...hangLoat, thuong] }, trang: {} }), docTrangThai(J(r.trangThai)), BAY3);
  ok('hôm sau, sitemap y nguyên → 0 ứng viên', nguonCua(r2).soDoi === 0);
  const w150 = theGioi({ neo: true, tep: { 1: hangLoat.slice(0, 150) } });
  const r150 = await chay(w150, ttVoi, BAY2);
  ok('ĐÚNG 150 văn bản cùng ngày (ngưỡng) đã là cập nhật hàng loạt: không mở trang nào, có cảnh báo; 149 thì chưa', w150.nhatKy.length === 2 && nguonCua(r150).canhBao.some((c) => /có 150 văn bản đổi cùng lúc/.test(c)), [w150.nhatKy.length, nguonCua(r150).canhBao]);
  const w149 = theGioi({ neo: true, tep: { 1: hangLoat.slice(0, 149) } });
  const r149 = await chay(w149, ttVoi, BAY2);
  ok('149 văn bản cùng ngày (< 150) vẫn là sửa từng văn bản bình thường (mở trang theo hạn mức)', nguonCua(r149).soDoi === 149 && nguonCua(r149).canhBao.every((c) => !/cùng lúc/.test(c)));
  // Ngày hàng loạt KHÔNG được nuốt văn bản thật đăng cùng ngày: văn bản MỚI (mã chưa thấy) khớp từ khoá vẫn được mở; văn bản mới không khớp thì không.
  const moiCungNgay = M('n1', 'nghi-dinh-ve-thue-gia-tri-gia-tang-moi', '2026-11-11');
  const moiKhongKhop = M('n2', 'quyet-dinh-ve-dieu-dong-can-bo', '2026-11-11');
  const wN = theGioi({ neo: true, tep: { 1: [...hangLoat, moiCungNgay, moiKhongKhop] }, trang: { n1: doc1('n1', 'Nghị định về thuế giá trị gia tăng mới') } });
  const rN = await chay(wN, ttVoi, BAY2);
  ok('ngày hàng loạt: văn bản MỚI khớp từ khoá (n1) vẫn được mở và vào `moi`; 200 văn bản chỉ sửa lại và văn bản mới không khớp (n2) thì không mở', wN.nhatKy.length === 3 && wN.nhatKy[2] === urlMuc(moiCungNgay) && J(rpt(rN).moi.map((m) => m.id)) === J(['n1']), [wN.nhatKy.length, rpt(rN).moi.map((m) => m.id)]);
}

/* ═══ 12. Hạn mức 40 trang và hàng đợi ═══ */
dong('12. Hạn mức 40 trang mỗi lượt: văn bản khớp từ khoá chưa mở được xếp hàng đợi, các lượt sau mở tiếp (không mất), trang không khớp vượt hạn mức thì bỏ');
{
  ok('hằng số: tối đa 40 trang văn bản mỗi lượt, 3 tệp sitemap', TOI_DA_TRANG === 40 && TOI_DA_TEP_SITEMAP === 3);
  const ttVoi = { ...trangThaiRong(), lanChay: BAY1.toISOString(), daThay: { z0: '2026-11-01' } };
  const ds = Array.from({ length: 100 }, (_, i) => M(`m${i}`, `nghi-dinh-ve-thue-so-${i}`, '2026-11-12'));
  const trang = Object.fromEntries(ds.map((m) => [m.id, doc1(m.id, `Nghị định về thuế số ${m.id}`)]));
  const w = theGioi({ neo: true, tep: { 1: ds }, trang });
  const r = await chay(w, ttVoi, BAY2);
  ok('100 văn bản khớp slug mới trong một ngày → chỉ mở ĐÚNG 40 trang (không hơn), 60 xếp hàng đợi, nguồn vẫn ok', w.nhatKy.length === 2 + 40 && nguonCua(r).soDoc === 40 && Object.keys(r.trangThai.cho).length === 60 && nguonCua(r).soCho === 60 && nguonCua(r).tt === 'ok' && /chờ mở ở lượt sau/.test(nguonCua(r).ghi), [w.nhatKy.length, nguonCua(r).soCho]);
  ok('cả 100 mục vẫn được ghi nhận trong daThay (không bị báo lại như "mới" hôm sau)', Object.keys(r.trangThai.daThay).length === 101);
  const w2 = theGioi({ neo: true, tep: { 1: ds }, trang });
  const r2 = await chay(w2, docTrangThai(J(r.trangThai)), BAY3);
  const trang2 = w2.nhatKy.slice(2);
  ok('lượt sau (sitemap y nguyên): mở 40 trang TRONG HÀNG ĐỢI (không mở lại 40 trang đã đọc), còn 20 chờ', trang2.length === 40 && new Set(trang2).size === 40 && trang2.every((u) => !r.baoCao.moi.some((m) => m.url === u)) && nguonCua(r2).soCho === 20, [trang2.length, nguonCua(r2).soCho]);
  const w3 = theGioi({ neo: true, tep: { 1: ds }, trang });
  const r3 = await chay(w3, docTrangThai(J(r2.trangThai)), new Date('2026-11-14T00:45:00.000Z'));
  const ids = new Set(r3.trangThai.lichSu.map((m) => m.id));
  ok('lượt thứ ba: mở nốt 20 trang, hàng đợi rỗng; sau ba lượt cả 100 văn bản đều có trong lịch sử, không trùng, không sót; báo cáo cắt còn 60 mục mới nhất', w3.nhatKy.length === 2 + 20 && Object.keys(r3.trangThai.cho).length === 0 && ids.size === 100 && rpt(r3).moi.length === 60, [w3.nhatKy.length, ids.size, rpt(r3).moi.length]);
  // trang không khớp vượt hạn mức: bỏ, không xếp hàng đợi
  const kh = Array.from({ length: 60 }, (_, i) => M(`n${i}`, `quyet-dinh-ve-duong-bo-so-${i}`, '2026-11-12'));
  const wk = theGioi({ neo: true, tep: { 1: kh } });
  const rk = await chay(wk, ttVoi, BAY2);
  ok('60 văn bản KHÔNG khớp từ khoá: mở 40 (để có danh sách `khac` tên thật), 20 còn lại KHÔNG xếp hàng đợi và được nói rõ "chưa mở"; `khac` tối đa 60 mục có số hiệu + tên + link', wk.nhatKy.length === 42 && Object.keys(rk.trangThai.cho).length === 0 && rpt(rk).khac.length === 40 && nguonCua(rk).soKhac === 40 && /không có từ khoá trong tiêu đề, vượt hạn mức 40 trang/.test(nguonCua(rk).ghi) && rpt(rk).khac.every((k) => k.so && k.ten && k.url.startsWith('https://vbpl.vn/van-ban/chi-tiet/')), nguonCua(rk).ghi);
  const wx = theGioi({ neo: true, tep: { 1: ds.slice(0, 3) }, trang });
  const rx = await chay(wx, ttVoi, BAY2, { toiDaTrang: 1 });
  ok('toiDaTrang = 1: mở 1 trang, 2 trang xếp hàng đợi', wx.nhatKy.length === 3 && Object.keys(rx.trangThai.cho).length === 2);
  const wy = theGioi({ neo: true, tep: { 1: ds.slice(0, 5) }, trang });
  const ry = await chay(wy, ttVoi, BAY2, { hetGio: () => wy.nhatKy.length >= 3 });
  ok('hết giờ cả lượt (35 phút): thôi mở thêm trang, phần còn lại vào hàng đợi, KHÔNG báo nguồn lỗi', wy.nhatKy.length === 3 && ry.loi === false && Object.keys(ry.trangThai.cho).length === 4, [wy.nhatKy.length, Object.keys(ry.trangThai.cho).length]);
}

/* ═══ 13. Bị chặn (401/403/429) ═══ */
dong('13. 403/429: DỪNG NGAY (không thử lại, không mở thêm trang), ghi nguồn lỗi, phần chưa mở xếp hàng đợi, hôm sau mở tiếp');
{
  const ttVoi = { ...trangThaiRong(), lanChay: BAY1.toISOString(), daThay: { z0: '2026-11-01' } };
  const ds = Array.from({ length: 6 }, (_, i) => M(`p${i}`, `nghi-dinh-ve-thue-so-${i}`, '2026-11-12'));
  const trang = Object.fromEntries(ds.map((m) => [m.id, doc1(m.id, `Nghị định về thuế số ${m.id}`)]));
  for (const [ten, chan, ma] of [['429', CHAN_429, '429'], ['403', CHAN_403, '403']]) {
    let dem = 0;
    const w = nguoiTaiGia((url) => {
      if (url.includes('/van-ban/chi-tiet/')) { dem += 1; if (dem === 3) return chan; const id = url.split('--').pop(); return trangGia(trang[id]); }
      if (url.endsWith('/sitemap.xml')) return chiMucXml();
      return sitemapXml([...ds, NEO_CU]);
    });
    const r = await chay(w, ttVoi, BAY2);
    ok(`${ten} ở trang thứ 3: máy DỪNG NGAY — đúng 3 lần mở trang (2 tốt + 1 bị chặn), không mở trang 4, 5, 6 và không thử lại`, w.nhatKy.filter((u) => u.includes('/chi-tiet/')).length === 3, w.nhatKy.map((u) => u.replace(GOC, '')));
    ok(`${ten}: nguồn tt "loi", lý do nêu mã ${ma}; hai văn bản đã đọc vẫn nằm trong báo cáo; trạng thái KHÔNG hỏng`, r.loi && nguonCua(r).tt === 'loi' && nguonCua(r).loi.includes(ma) && rpt(r).moi.length === 2 && Object.keys(r.trangThai.daThay).length === 7, nguonCua(r).loi);
    ok(`${ten}: trang bị chặn + 3 trang chưa mở = 4 mục xếp hàng đợi (chưa tính lần thử hỏng); hongTu được đặt; hongNgayLien = 1`, Object.keys(r.trangThai.cho).length === 4 && Object.values(r.trangThai.cho).every((c) => c.n === 0) && r.trangThai.hongTu === BAY2.toISOString() && nguonCua(r).hongNgayLien === 1);
    if (ten === '429') {
      const w2 = theGioi({ neo: true, tep: { 1: ds }, trang });
      const r2 = await chay(w2, docTrangThai(J(r.trangThai)), BAY3);
      ok('hôm sau hết bị chặn: mở nốt đúng 4 trang trong hàng đợi, nguồn ok, hongTu xoá, lịch sử đủ 6', !r2.loi && nguonCua(r2).soDoc === 4 && r2.trangThai.hongTu === null && nguonCua(r2).hongNgayLien === 0 && r2.trangThai.lichSu.length === 6 && Object.keys(r2.trangThai.cho).length === 0, nguonCua(r2));
    }
  }
  const wi = nguoiTaiGia(() => CHAN_403);
  const ri = await chay(wi, ttVoi, BAY2);
  ok('403 ngay ở chỉ mục: đúng 1 yêu cầu, nguồn lỗi nêu mã 403, trạng thái giữ nguyên', wi.nhatKy.length === 1 && ri.loi && /403/.test(nguonCua(ri).loi) && J(ri.trangThai.daThay) === J(ttVoi.daThay));
}

/* ═══ 14. Trang đổi cấu trúc ═══ */
dong('14. Trang đổi cấu trúc / không mở được: từ một nửa số trang trở lên → NGUỒN LỖI nói rõ; ít hơn → cảnh báo; mục hỏng được thử lại, quá 4 lượt thì bỏ');
{
  const ttVoi = { ...trangThaiRong(), lanChay: BAY1.toISOString(), daThay: { z0: '2026-11-01' } };
  const mk = (n) => Array.from({ length: n }, (_, i) => M(`s${i}`, `nghi-dinh-ve-thue-so-${i}`, '2026-11-12'));
  const trangTot = (ds) => Object.fromEntries(ds.map((m) => [m.id, doc1(m.id, `Nghị định về thuế số ${m.id}`)]));
  const ds = mk(10);
  const hong6 = { ...trangTot(ds), ...Object.fromEntries(ds.slice(0, 6).map((m) => [m.id, trangKhongDuLieu])) };
  const r = await chay(theGioi({ neo: true, tep: { 1: ds }, trang: hong6 }), ttVoi, BAY2);
  ok('6/10 trang không còn initialDoc → nguồn "loi", lý do nói rõ "đổi cấu trúc … 6/10"; 4 trang tốt vẫn vào báo cáo', r.loi && /đổi cấu trúc/.test(nguonCua(r).loi) && /6\/10/.test(nguonCua(r).loi) && rpt(r).moi.length === 4, nguonCua(r).loi);
  ok('6 trang hỏng KHÔNG mất: nằm trong hàng đợi với số lần thử 1; trạng thái vẫn ghi nhận cả 10 mục', Object.keys(r.trangThai.cho).length === 6 && Object.values(r.trangThai.cho).every((c) => c.n === 1) && Object.keys(r.trangThai.daThay).length === 11);
  const r2 = await chay(theGioi({ neo: true, tep: { 1: ds }, trang: trangTot(ds) }), docTrangThai(J(r.trangThai)), BAY3);
  ok('hôm sau trang chạy lại bình thường → 6 trang trong hàng đợi được mở và xử lý, nguồn ok, đủ 10 mục trong lịch sử', !r2.loi && nguonCua(r2).soDoc === 6 && r2.trangThai.lichSu.length === 10 && Object.keys(r2.trangThai.cho).length === 0, nguonCua(r2));
  const hong1 = { ...trangTot(ds), s0: trangKhongDuLieu };
  const r3 = await chay(theGioi({ neo: true, tep: { 1: ds }, trang: hong1 }), ttVoi, BAY2);
  ok('1/10 trang hỏng → nguồn VẪN ok nhưng có cảnh báo nêu số trang chưa mở', !r3.loi && nguonCua(r3).canhBao.some((c) => /1 trang chưa mở được/.test(c)) && Object.keys(r3.trangThai.cho).length === 1);
  const r4 = await chay(theGioi({ neo: true, tep: { 1: mk(1) }, trang: { s0: trangKhongDuLieu } }), ttVoi, BAY2, { toiThieuMuc: 2 });
  ok('chỉ có 1 trang và trang đó không còn initialDoc → nguồn lỗi (100% số trang đáng đọc được đều hỏng, không đợi ngày đông việc mới biết)', r4.loi && /đổi cấu trúc/.test(nguonCua(r4).loi));
  // Lỗi MẠNG lẻ: 1 trang duy nhất trả 502, hoặc 2/3 trang hỏng nhưng vẫn đọc được 1 trang → chỉ cảnh báo (không làm nguồn đỏ nhiều ngày liền); 3/3 hoặc 2/2 thì là lỗi thật.
  const loi502 = loiTai('http', 'vbpl.vn trả mã 502', { http: 502 });
  const rL1 = await chay(theGioi({ neo: true, tep: { 1: mk(1) }, trang: { s0: loi502 } }), ttVoi, BAY2, { toiThieuMuc: 2 });
  ok('1 trang duy nhất trả 502 → KHÔNG phải nguồn lỗi (chỉ cảnh báo, trang xếp hàng đợi thử lại hôm sau)', !rL1.loi && nguonCua(rL1).canhBao.some((c) => /1 trang chưa mở được/.test(c)) && Object.keys(rL1.trangThai.cho).length === 1, nguonCua(rL1));
  const d3 = mk(3);
  const rL2 = await chay(theGioi({ neo: true, tep: { 1: d3 }, trang: { s0: loi502, s1: loi502, s2: doc1('s2', 'Nghị định về thuế số s2') } }), ttVoi, BAY2);
  ok('2/3 trang lỗi 502 nhưng đọc được 1 trang → vẫn chỉ cảnh báo (cần ít nhất 3 trang hỏng, hoặc 2 trang hỏng mà không đọc được trang nào, mới là nguồn lỗi)', !rL2.loi && nguonCua(rL2).soDoc === 1, nguonCua(rL2));
  const rL3 = await chay(theGioi({ neo: true, tep: { 1: d3 }, trang: { s0: loi502, s1: loi502, s2: loi502 } }), ttVoi, BAY2);
  ok('3/3 trang lỗi 502 → nguồn lỗi', rL3.loi && /Không mở được 3\/3/.test(nguonCua(rL3).loi), nguonCua(rL3).loi);
  const mang = { ...trangTot(ds), ...Object.fromEntries(ds.slice(0, 7).map((m) => [m.id, loiTai('http', 'vbpl.vn trả mã 500, máy chủ của họ đang lỗi', { http: 500 })])) };
  const r5 = await chay(theGioi({ neo: true, tep: { 1: ds }, trang: mang }), ttVoi, BAY2);
  ok('7/10 trang lỗi 500 → nguồn lỗi nêu "Không mở được 7/10 trang" và nguyên nhân đầu tiên (không nhầm là đổi cấu trúc)', r5.loi && /Không mở được 7\/10/.test(nguonCua(r5).loi) && /500/.test(nguonCua(r5).loi) && !/đổi cấu trúc/.test(nguonCua(r5).loi), nguonCua(r5).loi);
  const r6 = await chay(theGioi({ neo: true, tep: { 1: ds }, trang: Object.fromEntries(ds.map((m) => [m.id, loiTai('khong_co', 'vbpl.vn trả mã 404', { http: 404 })])) }), ttVoi, BAY2);
  ok('mọi trang 404 (văn bản đã bị gỡ) → KHÔNG phải nguồn lỗi, không xếp hàng đợi, có cảnh báo "không còn trên vbpl.vn"', !r6.loi && Object.keys(r6.trangThai.cho).length === 0 && nguonCua(r6).canhBao.some((c) => /không còn trên vbpl\.vn/.test(c)));
  // quá 4 lượt thì bỏ
  let tt = ttVoi; const mot = mk(1);
  const dauVao = [];
  for (let i = 0; i < 4; i += 1) {
    const kq = await chay(theGioi({ neo: true, tep: { 1: mot }, trang: { s0: loiTai('http', 'vbpl.vn trả mã 502', { http: 502 }) } }), docTrangThai(J(tt)), new Date(`2026-11-${12 + i}T00:45:00.000Z`), { toiThieuMuc: 2 });
    tt = kq.trangThai; dauVao.push(Object.values(kq.trangThai.cho).map((c) => c.n).join(''));
  }
  ok('một trang hỏng 4 lượt liền: số lần thử 1, 2, 3 rồi bị BỎ khỏi hàng đợi kèm cảnh báo (không chiếm chỗ mãi mãi)', J(dauVao) === J(['1', '2', '3', '']) && Object.keys(tt.cho).length === 0, dauVao);
}

/* ═══ 15. Sitemap lỗi không làm hỏng trạng thái ═══ */
dong('15. Sitemap lỗi (chặn, mất mạng, rác, rỗng, cụt): NGUỒN LỖI có lý do, trạng thái đã thấy giữ nguyên, báo cáo vẫn mang lịch sử, hongNgayLien tăng, hồi phục thì xoá');
{
  const truoc = docTrangThai(J(tt2)); // trạng thái thật của ngày 2: có daThay, lịch sử k1/k6, ganDay
  const KB = [
    ['index bị chặn 403', () => CHAN_403, /403/],
    ['index mất mạng', () => loiTai('mang', 'Không kết nối được tới vbpl.vn (tên miền hoặc mạng)'), /kết nối/],
    ['index là trang HTML bảo trì', (u) => (u.endsWith('/sitemap.xml') ? '<html><body>Hệ thống đang bảo trì</body></html>' : null), /không đúng định dạng/],
    ['index mất sitemap/1.xml', (u) => (u.endsWith('/sitemap.xml') ? chiMucXml([2, 3]) : null), /sitemap\/1\.xml/],
    ['sitemap/1.xml rỗng', (u) => (u.endsWith('/sitemap.xml') ? chiMucXml() : ''), /rỗng/],
    ['sitemap/1.xml là rác', (u) => (u.endsWith('/sitemap.xml') ? chiMucXml() : '{"loi":"x"}'), /không đúng định dạng/],
    ['sitemap/1.xml bị cắt giữa chừng', (u) => (u.endsWith('/sitemap.xml') ? chiMucXml() : `<?xml version="1.0"?><urlset>${Object.values(E).map(mucXml).join('')}`), /cắt giữa chừng/],
    ['sitemap/1.xml quá ít mục', (u) => (u.endsWith('/sitemap.xml') ? chiMucXml() : sitemapXml([E.k1])), /bất thường/],
    ['sitemap/1.xml quá lớn', (u) => (u.endsWith('/sitemap.xml') ? chiMucXml() : loiTai('qua_lon', 'Tệp tải về lớn bất thường, máy bỏ qua')), /lớn bất thường/],
    ['sitemap/1.xml hết giờ', (u) => (u.endsWith('/sitemap.xml') ? chiMucXml() : loiTai('het_gio', 'vbpl.vn không trả lời kịp (quá hạn giờ)')), /quá hạn giờ/],
  ];
  for (const [ten, f, re] of KB) {
    const w = nguoiTaiGia(f);
    const r = await chay(w, truoc, BAY3, { toiThieuMuc: 3 });
    const n = nguonCua(r);
    ok(`${ten}: tt "loi", lý do rõ, trạng thái đã thấy GIỮ NGUYÊN (daThay, hàng đợi, lịch sử, giờ chạy), báo cáo vẫn mang lịch sử`, r.loi && n.tt === 'loi' && re.test(n.loi) && J(r.trangThai.daThay) === J(truoc.daThay) && J(r.trangThai.cho) === J(truoc.cho) && J(r.trangThai.lichSu) === J(truoc.lichSu)
      && r.trangThai.lanChay === truoc.lanChay && rpt(r).moi.length === truoc.lichSu.length && n.ghi.length > 20, [n.loi, n.tt]);
  }
  const a = await chay(nguoiTaiGia(() => CHAN_403), truoc, BAY3);
  const b = await chay(nguoiTaiGia(() => CHAN_403), a.trangThai, new Date('2026-11-14T00:45:00.000Z'));
  ok('lỗi liên tiếp: hongTu giữ ngày lỗi ĐẦU, hongNgayLien 1 rồi 2 (thẻ nói "lỗi N ngày liền")', a.trangThai.hongTu === BAY3.toISOString() && nguonCua(a).hongNgayLien === 1 && b.trangThai.hongTu === BAY3.toISOString() && nguonCua(b).hongNgayLien === 2);
  const sau = await chay(theGioi({ tep: { 1: Object.values(E) }, trang: TRANG1 }), b.trangThai, new Date('2026-11-14T00:45:00.000Z'));
  ok('hôm sau sitemap hồi phục: nguồn ok, hongTu và hongNgayLien về 0', !sau.loi && sau.trangThai.hongTu === null && nguonCua(sau).hongNgayLien === 0);
  const dau = await chay(nguoiTaiGia(() => CHAN_403), trangThaiRong(), BAY1);
  ok('lỗi ngay LẦN ĐẦU (chưa có mốc): báo cáo lỗi lanDau = true, không có mục nào, trạng thái KHÔNG bị coi là đã có mốc (lần sau vẫn là lần đầu)', dau.loi && rpt(dau).lanDau === true && rpt(dau).moi.length === 0 && Object.keys(dau.trangThai.daThay).length === 0 && !dau.trangThai.lanChay);
}

/* ═══ 16. Trạng thái trên Mac ═══ */
dong('16. docTrangThai / cửa sổ 120 ngày: tệp hỏng → coi như lần đầu; phần tử bẩn bị lọc; mục cũ hơn mốc không bao giờ thành "mới"; trần 12.000 mục');
{
  const tot = { ...trangThaiRong(), lanChay: BAY1.toISOString(), daThay: { a1: '2026-11-01' } };
  for (const [ten, x] of [['rỗng', ''], ['không phải JSON', '{x'], ['null', 'null'], ['mảng', '[]'], ['số', '5'], ['phiên bản lạ', J({ ...tot, v: 2 })], ['thiếu lanChay', J({ ...tot, lanChay: null })], ['lanChay không phải ngày', J({ ...tot, lanChay: 'hôm qua' })], ['daThay là mảng', J({ ...tot, daThay: [] })], ['undefined', undefined]]) {
    const t = docTrangThai(x);
    ok(`tệp trạng thái ${ten} → trạng thái RỖNG (lần sau là lần đầu, ghi mốc, không báo cả nghìn mục "mới")`, J(t) === J(trangThaiRong()));
  }
  const ban = docTrangThai(J({
    v: 1, lanChay: BAY1.toISOString(),
    daThay: { ok1: '2026-11-01', '': '2026-11-01', '-bad': '2026-11-01', ok2: 'hôm qua', ['x'.repeat(100)]: '2026-11-01', 'a/b': '2026-11-01' },
    cho: { c1: { slug: 'thue-so-1', lm: '2026-11-10', n: 2, tu: '2026-11-10', cd: 'doi' }, c2: { slug: 'co/gach-cheo', lm: '2026-11-10' }, c3: { slug: 'ok', lm: 'sai' }, c4: 'x', c5: { slug: 'ok-5', lm: '2026-11-10', n: 99, cd: 'la' } },
    lichSu: [{ id: 'h1', so: 'S', ten: 'Tên', url: 'https://vbpl.vn/van-ban/chi-tiet/a--h1', khoa: ['thuế', 'tự bịa'], cd: 'moi', thay: BAY1.toISOString(), lastmod: '2026-11-10' },
      { id: 'h2', so: 'S', ten: 'Tên', url: 'https://evil.example/van-ban/chi-tiet/a--h2', khoa: [], cd: 'moi', thay: BAY1.toISOString() },
      { id: 'h3', so: 'S', ten: 'Tên', url: 'https://vbpl.vn/api/x', khoa: [] },
      { id: 'h4', so: '', ten: '', url: 'https://vbpl.vn/van-ban/chi-tiet/a--h4' }, null, 'x', { id: 'h5', so: 'S', ten: `Tên${ZW} dài ${'x'.repeat(900)}`, url: 'https://vbpl.vn/van-ban/chi-tiet/a--h5', khoa: ['lao động'], cd: 'la', thay: 'không phải giờ' }],
    ganDay: { luc: BAY1.toISOString(), muc: [{ id: 'g1', so: 'S', ten: 'T', url: 'https://vbpl.vn/van-ban/chi-tiet/a--g1', khoa: ['thuế'], cd: 'gan' }, { id: 'g2', url: 'javascript:alert(1)', ten: 'x' }] },
    hongTu: 'xxx',
  }));
  ok('daThay: chỉ giữ mã hợp lệ có ngày hợp lệ (bỏ mã rỗng, bắt đầu bằng gạch, dài 100, có "/", ngày hỏng)', J(Object.keys(ban.daThay)) === J(['ok1']));
  ok('hàng đợi: giữ c1 và c5 (số lần thử kẹp tối đa 4, cd lạ → "moi"); bỏ slug có "/", ngày hỏng, không phải đối tượng', J(Object.keys(ban.cho).sort()) === J(['c1', 'c5']) && ban.cho.c1.n === 2 && ban.cho.c1.cd === 'doi' && ban.cho.c5.n === 4 && ban.cho.c5.cd === 'moi');
  ok('lịch sử: bỏ bản ghi có link ngoài vbpl.vn / /api/ / không tên; từ khoá lạ bị lọc; chữ dài bị cắt; ký tự vô hình bỏ; thay hỏng → null; cd lạ → "moi"', J(ban.lichSu.map((m) => m.id)) === J(['h1', 'h5']) && J(ban.lichSu[0].khoa) === J(['thuế']) && ban.lichSu[1].ten.length === 500 && !ban.lichSu[1].ten.includes(ZW) && ban.lichSu[1].thay === null && ban.lichSu[1].cd === 'moi', ban.lichSu.map((m) => m.id));
  ok('ganDay: bỏ mục có link javascript:; hongTu hỏng → null', ban.ganDay.muc.length === 1 && ban.ganDay.muc[0].id === 'g1' && ban.hongTu === null);

  // cửa sổ 120 ngày và mục cũ không thành "mới"
  const cu = Array.from({ length: 3000 }, (_, i) => M(`o${i}`, `quyet-dinh-cu-${i}`, i % 2 ? '2026-05-08' : '2026-07-20'));
  const gan = [M('g1', 'quyet-dinh-moi', '2026-11-12'), M('g2', 'quyet-dinh-hom-nay', '2026-11-12')];
  const w = theGioi({ tep: { 1: [...gan, ...cu] } });
  const r = await chay(w, { ...trangThaiRong(), lanChay: BAY1.toISOString(), daThay: { z0: '2026-11-01' } }, BAY2);
  ok('3.000 mục cũ (ngày sửa 05/08 hoặc 07/20) CHƯA từng thấy không bao giờ thành "mới" (chỉ mục từ mốc 11/09 trở đi mới là ứng viên): đúng 2 ứng viên', nguonCua(r).soDoi === 2, nguonCua(r).soDoi);
  const dt = Object.keys(r.trangThai.daThay);
  ok('daThay chỉ giữ mục trong 120 ngày (07/20 giữ được, 05/08 cũ hơn 120 ngày bị bỏ), nên tệp trạng thái không phình vì bulk cũ', dt.includes('o0') && !dt.includes('o1') && dt.includes('g1') && dt.length === 1 + 1500 + 2, dt.length);
  const nhieu = Array.from({ length: 13000 }, (_, i) => M(`q${i}`, `quyet-dinh-q-${i}`, `2026-10-${String(1 + (i % 28)).padStart(2, '0')}`));
  const rn = await chay(theGioi({ tep: { 1: nhieu } }), { ...trangThaiRong(), lanChay: BAY1.toISOString(), daThay: { z0: '2026-11-01' } }, BAY2);
  ok('13.000 mục trong cửa sổ → trạng thái chỉ giữ 12.000 mục NGÀY SỬA MỚI NHẤT (trần chống phình tệp); mục mới nhất (z0, 11/01) còn, mục sửa ngày 10/01 bị loại trước', Object.keys(rn.trangThai.daThay).length === 12000 && rn.trangThai.daThay.z0 === '2026-11-01' && !Object.values(rn.trangThai.daThay).includes('2026-10-01') && !Object.values(rn.trangThai.daThay).includes('2026-10-02') && Object.values(rn.trangThai.daThay).includes('2026-10-28'), Object.keys(rn.trangThai.daThay).length);
  ok('kích thước tệp trạng thái ở trần vẫn dưới 2 MB', Buffer.byteLength(J(rn.trangThai)) < 2_000_000, Buffer.byteLength(J(rn.trangThai)));
}

/* ═══ 17. Báo cáo ═══ */
dong('17. dungBaoCao / thuGonBaoCao: lược đồ v:1, sắp mới nhất, cắt đúng, luôn dưới 900 KB');
{
  const nguon = { ma: 'vbpl', ten: 'x', tt: 'ok', ghi: 'g', soMuc: 1, soDoi: 0, soDoc: 0 };
  const bg = (i, thay) => ({ id: `r${i}`, so: `S${i}`, ten: 'T'.repeat(500), loai: 'L', coQuan: 'C', ban: '2026-01-01', hl: null, het: null, tinhTrang: null, capNhat: null, lastmod: '2026-11-10', url: `https://vbpl.vn/van-ban/chi-tiet/${'a'.repeat(900)}--r${i}`, ky: 'K', khoa: ['thuế'], cd: 'moi', thay });
  const lichSu = Array.from({ length: 150 }, (_, i) => bg(i, new Date(Date.parse('2026-11-01T00:00:00Z') + i * 3600e3).toISOString()));
  const b = dungBaoCao({ luc: BAY1.toISOString(), lanDau: false, nguon, lichSu, khac: Array.from({ length: 100 }, (_, i) => ({ so: `K${i}`, ten: 'x', url: 'https://vbpl.vn/van-ban/chi-tiet/a--1' })), ganDay: lichSu.slice(0, 80) });
  ok('lược đồ: v, chay, lanDau, nguon (1 phần tử), moi, khac, ganDay — đúng tên và kiểu', b.v === 1 && b.chay === BAY1.toISOString() && b.lanDau === false && b.nguon.length === 1 && Array.isArray(b.moi) && Array.isArray(b.khac) && Array.isArray(b.ganDay));
  ok('`moi` sắp mới nhất trước và cắt 60; `khac` cắt 60; `ganDay` cắt 60', b.moi.length === 60 && b.moi[0].id === 'r149' && b.moi[59].id === 'r90' && b.khac.length === 60 && b.ganDay.length === 60);
  ok('nguồn có đủ trường theo lược đồ: ma, ten, tt, ghi, soMuc, soDoi, soDoc (+ loi khi lỗi)', ['ma', 'ten', 'tt', 'ghi', 'soMuc', 'soDoi', 'soDoc'].every((k) => k in b.nguon[0]));
  const s0 = thuGonBaoCao(b);
  const to = Buffer.byteLength(s0.chuoi);
  ok(`báo cáo xấu nhất (60 + 60 + 60 mục, tiêu đề 500 ký tự, link 900 ký tự) = ${Math.round(to / 1024)} KB, dưới trần 900 KB nên giữ nguyên`, to < 900_000 && s0.catBot === 0 && s0.baoCao === b);
  const s1 = thuGonBaoCao(b, 100_000);
  ok('vượt trần (ép 100 KB): bỏ `khac` trước, rồi ganDay, rồi mục cuối của `moi`; không sửa bản gốc; JSON hợp lệ và đúng trần', Buffer.byteLength(s1.chuoi) <= 100_000 && s1.baoCao.khac.length === 0 && JSON.parse(s1.chuoi).v === 1 && b.khac.length === 60 && s1.catBot > 0);
  const s2 = thuGonBaoCao(b, 10_000);
  ok('ép 10 KB: cắt tới khi vừa, không ném lỗi', Buffer.byteLength(s2.chuoi) <= 10_000 && JSON.parse(s2.chuoi).v === 1);
}

/* ═══ 18. Không bao giờ /api/ hay /Pages/ trong mọi yêu cầu ═══ */
dong('18. Cả một lượt chạy qua tầng người tải THẬT (curl giả): mọi yêu cầu nằm trong danh sách được phép, có đúng UA, không /api/ /Pages/, ngay cả khi sitemap chứa địa chỉ độc');
{
  const dh = { t: 5_000_000 };
  const lenh = [];
  const ds = Array.from({ length: 20 }, (_, i) => M(`v${i}`, `nghi-dinh-ve-thue-so-${i}`, '2026-11-12'));
  const trangCua = (url) => { const m = ds.find((x) => urlMuc(x) === url); return m ? trangGia(doc1(m.id, `Nghị định về thuế số ${m.id}`)) : ''; };
  const doc_doc = { cur: '' };
  const hostile = [
    `<url><loc>${GOC}/api/van-ban/1</loc><lastmod>2026-11-12</lastmod></url>`, `<url><loc>${GOC}/Pages/Chi-tiet--2</loc><lastmod>2026-11-12</lastmod></url>`,
    `<url><loc>${GOC}/van-ban/chi-tiet/..%2fapi%2fx--3</loc><lastmod>2026-11-12</lastmod></url>`, `<url><loc>https://evil.example/van-ban/chi-tiet/a--4</loc><lastmod>2026-11-12</lastmod></url>`,
  ].join('');
  const smBan = `<?xml version="1.0"?><urlset>${[...ds, NEO_CU].map(mucXml).join('')}${hostile}</urlset>`;
  const chayGia = async (args) => {
    const url = args[args.length - 1];
    lenh.push(args); dh.t += 100;
    doc_doc.cur = url.endsWith('/sitemap.xml') ? chiMucXml() : url.endsWith('/sitemap/1.xml') ? smBan : trangCua(url);
    return { rc: 0, stdout: fmt(200, url), stderr: '' };
  };
  const nt = taoNguoiTai({ chay: chayGia, thuMuc: TMP, doc: async () => Buffer.from(doc_doc.cur), kichThuoc: async () => doc_doc.cur.length, xoa: async () => {}, nghi: async (ms) => { dh.t += ms; }, bay: () => dh.t });
  const r = await quetMotLuot({ trangThai: { ...trangThaiRong(), lanChay: BAY1.toISOString(), daThay: { z0: '2026-11-01' } }, nguoiTai: nt, bay: () => BAY2, toiThieuMuc: 3 });
  const urls = lenh.map((a) => a[a.length - 1]);
  ok('lượt chạy xong, nguồn ok, 20 văn bản thật được đọc, 4 mục độc bị bỏ ngay từ lúc đọc sitemap', !r.loi && nguonCua(r).soDoc === 20 && nguonCua(r).soKhop === 20, nguonCua(r));
  ok(`MỌI yêu cầu (${urls.length}) qua diaChiDuocPhep; không yêu cầu nào chứa /api hay /Pages (không phân biệt hoa thường), không đi đâu ngoài https://vbpl.vn`, urls.length === 22 && urls.every((u) => diaChiDuocPhep(u)) && !urls.some((u) => /\/api|\/pages/i.test(u)) && urls.every((u) => u.startsWith('https://vbpl.vn/')), urls.filter((u) => !diaChiDuocPhep(u)));
  ok('MỌI lệnh curl mang đúng User-Agent khai tên thật, Accept-Encoding gzip, --proto =https, không -k/-L/--compressed', lenh.every((a) => a[a.indexOf('-A') + 1] === UA && a.includes('Accept-Encoding: gzip') && a[a.indexOf('--proto') + 1] === '=https' && !a.some((x) => ['-k', '-L', '--compressed', '--insecure'].includes(x))));
  ok('chỉ đọc tệp sitemap con số 1 (không 0, không 13..36, không robots.txt)', urls.filter((u) => u.includes('/sitemap')).map((u) => u.replace(GOC, '')).join() === '/sitemap.xml,/sitemap/1.xml');
}

/* ═══ 19. main(): kho tệp giả, thư mục thật ═══ */
dong('19. main(): trạng thái chỉ ghi SAU khi tải lên thành công, nguồn lỗi vẫn báo cáo (mã 3), --ra không đụng gì, khoá chống chạy chồng, đối số, sập giữa chừng');
{
  const ghi = (them = {}) => {
    const taiDa = [];
    return { taiDa, ngoai: { boQuaChoMang: true, nghi: async () => {}, toiThieuMuc: 3, bay: () => BAY1.getTime(), taiLen: async (p, nd) => { taiDa.push({ p, nd, coTrangThai: them.thuMuc ? existsSync(join(them.thuMuc, 'trang-thai.json')) : null }); }, ...them } };
  };
  const doTT = (d) => JSON.parse(readFileSync(join(d, 'trang-thai.json'), 'utf8'));
  const sachSe = (d) => readdirSync(d).every((f) => f === 'trang-thai.json');

  // 1. lượt thường ngày 1
  const d1 = moiThuMuc('m1'); const w1 = theGioi({ tep: { 1: Object.values(E) }, trang: TRANG1 }); const g1 = ghi({ thuMuc: d1, nguoiTai: w1 });
  const c1 = await lang(() => main([], g1.ngoai));
  ok('lượt thường: mã 0; tải lên đúng 2 tệp theo thứ tự: báo cáo phapluat/quet/ket-qua.json rồi nhịp nhip-may/may_quet_phap_luat.json', c1 === 0 && J(g1.taiDa.map((x) => x.p)) === J([TEP_KET_QUA, TEP_NHIP]) && TEP_KET_QUA === 'phapluat/quet/ket-qua.json' && TEP_NHIP === 'nhip-may/may_quet_phap_luat.json', g1.taiDa.map((x) => x.p));
  ok('TRẠNG THÁI CHỈ GHI SAU KHI TẢI LÊN: lúc báo cáo và nhịp được tải lên, tệp trang-thai.json CHƯA tồn tại; xong lượt thì có, đúng 5 mục đã thấy', g1.taiDa.every((x) => x.coTrangThai === false) && doTT(d1).v === 1 && Object.keys(doTT(d1).daThay).length === 5 && sachSe(d1), g1.taiDa.map((x) => x.coTrangThai));
  const rp1 = JSON.parse(g1.taiDa[0].nd); const nh1 = JSON.parse(g1.taiDa[1].nd);
  ok('báo cáo tải lên hợp lệ v:1, chay = giờ chạy, lanDau; nhịp {luc, trang_thai "ok", ghi_chu}', rp1.v === 1 && rp1.chay === BAY1.toISOString() && rp1.lanDau === true && nh1.trang_thai === 'ok' && nh1.luc === rp1.chay && typeof nh1.ghi_chu === 'string' && nh1.ghi_chu.length > 5);
  // ngày 2 qua tệp trạng thái thật trên đĩa
  const E2 = { ...E, k6: M('k6', 'nghi-dinh-ve-hoa-don-dien-tu', '2026-11-12') };
  const w2 = theGioi({ tep: { 1: Object.values(E2) }, trang: { ...TRANG1, k6: doc1('k6', 'Nghị định về hóa đơn điện tử') } });
  const g2 = ghi({ thuMuc: d1, nguoiTai: w2, bay: () => BAY2.getTime() });
  const c2 = await lang(() => main([], g2.ngoai));
  const rp2 = JSON.parse(g2.taiDa[0].nd);
  ok('ngày 2 đọc lại trạng thái ĐÃ LƯU trên đĩa: thấy đúng mục mới k6 (không báo lại 5 mục cũ), lanDau false', c2 === 0 && rp2.lanDau === false && J(rp2.moi.map((m) => m.id)) === J(['k6']) && w2.nhatKy.length === 3, [c2, rp2.moi.map((m) => m.id), w2.nhatKy.length]);

  // 2. tải lên hỏng
  const d2 = moiThuMuc('m2'); const g3 = ghi({ thuMuc: d2, nguoiTai: theGioi({ tep: { 1: Object.values(E) }, trang: TRANG1 }), taiLen: async (p, nd) => { g3.taiDa.push({ p, nd }); throw new Error('kho sập'); } });
  const c3 = await lang(() => main([], g3.ngoai));
  ok('TẢI BÁO CÁO LÊN HỎNG → mã 1, KHÔNG ghi trạng thái (lần sau thấy lại đúng các mục đó), cố ghi nhịp "loi" nói rõ lý do, nhả khoá và dọn thư mục tạm', c3 === 1 && !existsSync(join(d2, 'trang-thai.json')) && g3.taiDa[0].p === TEP_KET_QUA && g3.taiDa.some((x) => x.p === TEP_NHIP && JSON.parse(x.nd).trang_thai === 'loi' && /kho sập/.test(JSON.parse(x.nd).ghi_chu)) && readdirSync(d2).length === 0, readdirSync(d2));
  // nhịp hỏng không chặn lưu trạng thái
  const d3 = moiThuMuc('m3'); const g4 = ghi({ thuMuc: d3, nguoiTai: theGioi({ tep: { 1: Object.values(E) }, trang: TRANG1 }), taiLen: async (p, nd) => { g4.taiDa.push({ p, nd }); if (p === TEP_NHIP) throw new Error('nhịp hỏng'); } });
  const c4 = await lang(() => main([], g4.ngoai));
  ok('chỉ nhịp "còn sống" hỏng (báo cáo đã lên) → vẫn lưu trạng thái, mã 0 (nhịp chỉ là phụ)', c4 === 0 && existsSync(join(d3, 'trang-thai.json')));

  // 3. nguồn lỗi: vẫn tải báo cáo lỗi + nhịp "loi", mã 3
  const d4 = moiThuMuc('m4'); const g5 = ghi({ thuMuc: d4, nguoiTai: nguoiTaiGia(() => CHAN_403) });
  const c5 = await lang(() => main([], g5.ngoai));
  const rp5 = JSON.parse(g5.taiDa[0].nd); const nh5 = JSON.parse(g5.taiDa[1].nd);
  ok('NGUỒN LỖI (403 ở chỉ mục): mã thoát 3 (bộ cài không được báo ✅), VẪN tải báo cáo lỗi (nguon[0].tt "loi" + lý do) và nhịp trang_thai "loi" kèm lý do — không im lặng', c5 === 3 && rp5.nguon[0].tt === 'loi' && /403/.test(rp5.nguon[0].loi) && nh5.trang_thai === 'loi' && /403/.test(nh5.ghi_chu), [c5, rp5.nguon[0].tt]);
  ok('nguồn lỗi ngay lần đầu (chưa học được gì) → KHÔNG ghi tệp trạng thái (lần sau vẫn là lần đầu)', !existsSync(join(d4, 'trang-thai.json')));
  // nguồn lỗi khi đã có trạng thái: trạng thái cũ giữ nguyên trên đĩa
  const truocDia = JSON.stringify(doTT(d1));
  const g6 = ghi({ thuMuc: d1, nguoiTai: nguoiTaiGia(() => CHAN_429), bay: () => BAY3.getTime() });
  const c6 = await lang(() => main([], g6.ngoai));
  const sauDia = doTT(d1);
  ok('nguồn lỗi khi đã có mốc: mã 3; trên đĩa daThay / hàng đợi / lịch sử GIỮ NGUYÊN, chỉ thêm hongTu', c6 === 3 && J(sauDia.daThay) === J(JSON.parse(truocDia).daThay) && J(sauDia.lichSu) === J(JSON.parse(truocDia).lichSu) && sauDia.hongTu === BAY3.toISOString(), sauDia.hongTu);

  // 4. --ra
  const d5 = moiThuMuc('m5'); const ra5 = join(TMP, 'ra5.json'); const g7 = ghi({ thuMuc: d5, nguoiTai: theGioi({ tep: { 1: Object.values(E) }, trang: TRANG1 }) });
  const c7 = await lang(() => main([`--ra=${ra5}`], g7.ngoai));
  ok('--ra=tệp: ghi báo cáo ra tệp (JSON v:1), KHÔNG tải gì lên kho tệp, KHÔNG ghi trạng thái, KHÔNG tạo khoá', c7 === 0 && JSON.parse(readFileSync(ra5, 'utf8')).v === 1 && g7.taiDa.length === 0 && !existsSync(join(d5, 'trang-thai.json')) && readdirSync(d5).length === 0);
  const ra5b = join(TMP, 'ra5b.json');
  const c7b = await lang(() => main([`--ra=${ra5b}`], ghi({ thuMuc: moiThuMuc('m5b'), nguoiTai: nguoiTaiGia(() => CHAN_403) }).ngoai));
  ok('--ra khi nguồn lỗi: mã 3 và tệp ghi ra vẫn có lý do lỗi', c7b === 3 && JSON.parse(readFileSync(ra5b, 'utf8')).nguon[0].tt === 'loi');
  // --ra dùng trạng thái có sẵn nhưng không đổi nó
  const d5c = moiThuMuc('m5c'); writeFileSync(join(d5c, 'trang-thai.json'), JSON.stringify(doTT(d1)));
  const truocC = readFileSync(join(d5c, 'trang-thai.json'), 'utf8');
  await lang(() => main([`--ra=${join(TMP, 'ra5c.json')}`], ghi({ thuMuc: d5c, nguoiTai: theGioi({ tep: { 1: Object.values(E2) }, trang: { ...TRANG1, k6: doc1('k6', 'Nghị định về hóa đơn điện tử') } }), bay: () => BAY3.getTime() }).ngoai));
  ok('--ra khi đã có trạng thái: đọc để so (thử đúng như chạy thật) nhưng KHÔNG đổi tệp trạng thái dù chạy bao nhiêu lần', readFileSync(join(d5c, 'trang-thai.json'), 'utf8') === truocC);
  // --toi-da-trang
  const wt = theGioi({ neo: true, tep: { 1: Array.from({ length: 10 }, (_, i) => M(`w${i}`, `nghi-dinh-ve-thue-so-${i}`, '2026-11-10')) } });
  const ct = await lang(() => main(['--toi-da-trang=2', `--ra=${join(TMP, 'ra-t.json')}`], ghi({ thuMuc: moiThuMuc('m-t'), nguoiTai: wt }).ngoai));
  ok('--toi-da-trang=2 --ra: mở tối đa 2 trang (thử nhẹ), phần còn lại vào hàng đợi trong báo cáo', ct === 0 && wt.nhatKy.length === 4 && JSON.parse(readFileSync(join(TMP, 'ra-t.json'), 'utf8')).nguon[0].soCho === 8);

  // 5. đối số
  const dA = moiThuMuc('m-arg');
  const gA = ghi({ thuMuc: dA, nguoiTai: nguoiTaiGia(() => null) });
  const KQ = [];
  for (const a of [['--toi-da-trang=3'], ['--toi-da-trang=0', '--ra=x'], ['--toi-da-trang=41', '--ra=x'], ['--toi-da-trang=abc', '--ra=x'], ['--bay'], ['--chi=a', '--ra=x'], ['loi'], ['--ra=']]) KQ.push(await lang(() => main(a, gA.ngoai)));
  ok('đối số sai → mã 2, không chạm mạng, không tạo gì: --toi-da-trang không kèm --ra; ngoài 1..40; không phải số; tham số lạ; --ra= để trống (không được coi là chạy thật)', KQ.every((c) => c === 2) && gA.taiDa.length === 0 && readdirSync(dA).length === 0 && gA.ngoai.nguoiTai.nhatKy.length === 0, KQ);

  // 6. chốt chống chạy lại (launchd RunAtLoad chạy thêm mỗi lần đăng nhập/khởi động lại): lượt thật vừa xong < 20 giờ thì bỏ qua
  const ttG = { ...trangThaiRong(), lanChay: BAY1.toISOString(), daThay: { z0: '2026-11-01' } };
  const moiG = (ten, hoiGio, them = {}) => { const d = moiThuMuc(ten); writeFileSync(join(d, 'trang-thai.json'), JSON.stringify(ttG)); return ghi({ thuMuc: d, nguoiTai: theGioi({ tep: { 1: Object.values(E) }, trang: TRANG1 }), bay: () => BAY1.getTime() + hoiGio * 3600e3, ...them }); };
  const gG = moiG('m-gac3', 3);
  const cG = await lang(() => main([], gG.ngoai));
  ok(`lượt thật chạy lại sau 3 giờ (< ${GIO_GIUA_HAI_LUOT}) → bỏ qua: mã 0, KHÔNG chạm mạng, KHÔNG tải gì lên kho tệp, trạng thái trên đĩa giữ nguyên`, GIO_GIUA_HAI_LUOT === 20 && cG === 0 && gG.ngoai.nguoiTai.nhatKy.length === 0 && gG.taiDa.length === 0, [cG, gG.ngoai.nguoiTai.nhatKy.length, gG.taiDa.length]);
  const gG21 = moiG('m-gac21', 21);
  const cG21 = await lang(() => main([], gG21.ngoai));
  ok('sau 21 giờ (≥ 20) → chạy thật bình thường: tải đúng 2 tệp lên kho tệp', cG21 === 0 && gG21.taiDa.length === 2, [cG21, gG21.taiDa.length]);
  process.env.QUET_PHAP_LUAT_EP = '1';
  const gGep = moiG('m-gac-ep', 3);
  const cGep = await lang(() => main([], gGep.ngoai)); delete process.env.QUET_PHAP_LUAT_EP;
  ok('QUET_PHAP_LUAT_EP=1 → chạy ép dù mới chạy 3 giờ trước', cGep === 0 && gGep.taiDa.length === 2, [cGep, gGep.taiDa.length]);
  const gGra = moiG('m-gac-ra', 3);
  const cGra = await lang(() => main([`--ra=${join(TMP, 'ra-gac.json')}`], gGra.ngoai));
  ok('--ra (chạy thử) KHÔNG bị chốt chặn: vẫn đọc và ghi tệp dù mới chạy 3 giờ trước', cGra === 0 && existsSync(join(TMP, 'ra-gac.json')) && gGra.ngoai.nguoiTai.nhatKy.length > 0);

  // 7. nhịp "loi" KHÔNG mang đường dẫn trên máy lên kho tệp (web chỉ cho Admin xem, nhưng tệp nằm trong kho dùng chung)
  const dDuong = moiThuMuc('m-duong'); const gDuong = ghi({ thuMuc: dDuong, nguoiTai: theGioi({ tep: { 1: Object.values(E) }, trang: TRANG1 }), taiLen: async (p, nd) => { gDuong.taiDa.push({ p, nd }); throw new Error("ENOTDIR: not a directory, mkdir '/Users/chung/cozy-quet-phap-luat/log' và C:\\Users\\Minh\\x"); } });
  await lang(() => main([], gDuong.ngoai));
  const nhipDuong = gDuong.taiDa.find((x) => x.p === TEP_NHIP);
  ok('lỗi tệp của hệ điều hành kèm đường dẫn → nhịp "loi" ghi "<đường dẫn>", không còn /Users hay C:\\', !!nhipDuong && /<đường dẫn>/.test(JSON.parse(nhipDuong.nd).ghi_chu) && !/\/Users|C:\\/.test(JSON.parse(nhipDuong.nd).ghi_chu), nhipDuong && JSON.parse(nhipDuong.nd).ghi_chu);

  // 6. khoá
  const dK = moiThuMuc('m-khoa'); mkdirSync(join(dK, 'khoa'));
  const gK = ghi({ thuMuc: dK, nguoiTai: theGioi({ tep: { 1: Object.values(E) }, trang: TRANG1 }) });
  const cK = await lang(() => main([], gK.ngoai));
  ok('lượt khác đang chạy (thư mục khoa còn mới) → bỏ qua lượt này, mã 0, không tải gì, không đụng trạng thái, KHÔNG xoá khoá của lượt kia', cK === 0 && gK.taiDa.length === 0 && !existsSync(join(dK, 'trang-thai.json')) && existsSync(join(dK, 'khoa')) && gK.ngoai.nguoiTai.nhatKy.length === 0);
  const cu = new Date(Date.now() - 90 * 60e3); (await import('node:fs')).utimesSync(join(dK, 'khoa'), cu, cu);
  const cK2 = await lang(() => main([], gK.ngoai));
  ok('khoá chết (quá 60 phút) → chiếm lại và chạy bình thường; xong nhả khoá', cK2 === 0 && gK.taiDa.length === 2 && !existsSync(join(dK, 'khoa')));
  const dP = moiThuMuc('m-hai'); const mkP = () => { const w = theGioi({ tep: { 1: Object.values(E) }, trang: TRANG1 }); const t = w.tai; w.tai = async (...a) => { await new Promise((r) => setTimeout(r, 60)); return t.apply(w, a); }; return w; };
  const gP = ghi({ thuMuc: dP, nguoiTai: mkP() }); const gP2 = ghi({ thuMuc: dP, nguoiTai: mkP() });
  const [p1, p2] = await lang(() => Promise.all([main([], gP.ngoai), main([], gP2.ngoai)]));
  ok('HAI lượt chạy cùng lúc cùng thư mục → đúng MỘT lượt chạy thật (tải 2 tệp), lượt kia thoát 0 vì thấy khoá', [p1, p2].every((c) => c === 0) && gP.taiDa.length + gP2.taiDa.length === 2, [p1, p2, gP.taiDa.length, gP2.taiDa.length]);

  // 7. sập giữa chừng
  const dS = moiThuMuc('m-sap'); const gS = ghi({ thuMuc: dS, nguoiTai: { soYeuCau: 0, async tai() { throw new Error('boom bất ngờ'); } } });
  const cS = await lang(() => main([], gS.ngoai));
  ok('sập bất ngờ giữa lượt (ngoại lệ) → mã 1, ghi nhịp "loi" kèm lý do, KHÔNG tải báo cáo, KHÔNG ghi trạng thái, nhả khoá, dọn thư mục tạm', cS === 1 && gS.taiDa.length === 1 && gS.taiDa[0].p === TEP_NHIP && /boom/.test(JSON.parse(gS.taiDa[0].nd).ghi_chu) && readdirSync(dS).length === 0, readdirSync(dS));

  // 8. trạng thái hỏng trên đĩa
  const dH = moiThuMuc('m-hong'); writeFileSync(join(dH, 'trang-thai.json'), '{"v":1,"lanChay":"hỏng","daThay":');
  const gH = ghi({ thuMuc: dH, nguoiTai: theGioi({ tep: { 1: Object.values(E) }, trang: TRANG1 }) });
  const cH = await lang(() => main([], gH.ngoai));
  ok('tệp trạng thái trên đĩa hỏng (cụt giữa chừng) → coi như lần đầu (ghi mốc, không báo cả nghìn mục), ghi lại tệp hợp lệ', cH === 0 && JSON.parse(gH.taiDa[0].nd).lanDau === true && doTT(dH).v === 1 && Object.keys(doTT(dH).daThay).length === 5);

  // 9. --thu-kho
  const sk = []; const khachOk = async () => ({ bucket: () => ({ file: (p) => ({ save: async () => { sk.push(['save', p]); }, delete: async () => { sk.push(['delete', p]); } }) }) });
  const dT = moiThuMuc('m-thu-kho');
  const t1 = await lang(() => main(['--thu-kho'], { khach: khachOk, thuMuc: dT }));
  const t2 = await lang(() => main(['--thu-kho'], { khach: async () => { throw new Error('thiếu quyền ghi'); }, thuMuc: dT }));
  ok('--thu-kho: ghi rồi xoá tệp thử phapluat/quet/_thu-ghi.json → mã 0; thiếu quyền → mã 1; không tạo khoá / trạng thái / thư mục tạm', t1 === 0 && J(sk) === J([['save', 'phapluat/quet/_thu-ghi.json'], ['delete', 'phapluat/quet/_thu-ghi.json']]) && t2 === 1 && readdirSync(dT).length === 0);
  // 10. tiện ích kho tệp
  {
    const lan = []; let n = 0;
    const khach = async () => ({ bucket: (b) => ({ file: (p) => ({ save: async (nd, o) => { lan.push([b, p, o.contentType]); n += 1; if (n < 3) throw new Error('mạng chớp'); } }) }) });
    await taiLenGcs('x/y.json', '{}', { khach, nghi: async () => {} });
    ok('taiLenGcs: thử lại tới 3 lần khi mạng chớp, ghi đúng bucket baocaosanv2-htkd-giay-to, JSON', lan.length === 3 && lan[0][0] === 'baocaosanv2-htkd-giay-to' && lan[0][2] === 'application/json');
    let sap = null; try { await taiLenGcs('x', '{}', { khach: async () => { throw new Error('mãi lỗi'); }, nghi: async () => {} }); } catch (e) { sap = e; }
    ok('taiLenGcs: lỗi cả 3 lần → ném lỗi (để nơi gọi KHÔNG lưu trạng thái)', sap && /mãi lỗi/.test(sap.message));
    let treo = null; try { await taiLenGcs('x', '{}', { khach: async () => ({ bucket: () => ({ file: () => ({ save: () => new Promise(() => {}) }) }) }), nghi: async () => {}, hanMoiLan: 30 }); } catch (e) { treo = e; }
    ok('taiLenGcs: kho tệp treo → có hạn giờ mỗi lần, ném lỗi "không trả lời" chứ không treo cả lượt', treo && /không trả lời/.test(treo.message));
    let dn = 0; const okMang = await choMang({ tra: async () => { dn += 1; if (dn < 3) throw new Error('chưa có mạng'); }, nghi: async () => {}, toiDaMs: 1e9 });
    ok('choMang: đợi có mạng rồi đi tiếp; hết hạn thì trả false', okMang === true && dn === 3 && (await choMang({ tra: async () => { throw new Error('x'); }, nghi: async () => {}, toiDaMs: 0 })) === false);
    const kh = await layKhoa(moiThuMuc('khoa-tu-do'));
    ok('layKhoa: lần đầu lấy được, lần hai (khi còn khoá) trả null', !!kh && (await layKhoa(join(kh, '..'))) === null);
  }
}

/* ═══ 20. TÍCH HỢP: curl THẬT + máy chủ HTTP cục bộ ═══ */
dong('20. Tích hợp với curl thật và máy chủ cục bộ: UA, gzip, chuyển hướng, 403, 404, 500, trang quá lớn, bom gzip, không /api/ — cả lượt chạy bằng main()');
{
  const curlCo = spawnSync('curl', ['--version'], { encoding: 'utf8' });
  if (curlCo.status !== 0) bo('toàn bộ mục tích hợp', 'máy này không có lệnh curl');
  else {
    const nhatKy = [];
    const che = { sitemap: null, chanSo: 0, soTrang: 0 };
    const chuaVao = new Map();
    let goc = '';
    const sitemapDoc = () => docMau('sitemap-cat.xml').split('https://vbpl.vn').join(goc);
    const tuMau = docSitemap(docMau('sitemap-cat.xml'), GOC, 5).muc;
    const idCua = (tienTo) => tuMau.find((m) => m.slug.startsWith(tienTo)).id;
    const ID_VB = idCua('thong-tu-so-18-2026-tt-btc'); const ID_ND = idCua('nghi-dinh-so-398-2026-nd-cp');
    const trangTheoUrl = (p) => {
      const m = /\/van-ban\/chi-tiet\/(.+)--([^/]+)$/.exec(p);
      if (!m) return null;
      if (m[2] === ID_VB) return docMau('trang-vbhn-27-2026.html');
      if (m[2] === ID_ND) return docMau('trang-nd-181-2025.html');
      const kw = khopSlug(m[1]);
      return trangGia(docGia({ id: m[2], title: kw.length ? `Văn bản về ${kw.join(', ')}` : `Quyết định số ${m[2]} về giao thông`, docNum: `${m[2]}/2026` }));
    };
    const may = http.createServer((req, res) => {
      nhatKy.push({ url: req.url, ua: req.headers['user-agent'], enc: req.headers['accept-encoding'], cookie: req.headers.cookie });
      const gui = (ma, body, kieu = 'text/html; charset=utf-8') => {
        const buf = Buffer.isBuffer(body) ? body : Buffer.from(body, 'utf8');
        if (/gzip/.test(req.headers['accept-encoding'] || '') && !che.khongNen && buf.length > 200) { res.writeHead(ma, { 'Content-Type': kieu, 'Content-Encoding': 'gzip' }); res.end(zlib.gzipSync(buf)); } else { res.writeHead(ma, { 'Content-Type': kieu }); res.end(buf); }
      };
      const u = req.url;
      if (u === '/sitemap.xml') return gui(200, chiMucXml([0, 1, 2, 3], goc), 'application/xml');
      if (u === '/sitemap/1.xml') return gui(200, che.sitemap ? che.sitemap(sitemapDoc()) : sitemapDoc(), 'application/xml');
      if (u === '/sitemap/9.xml') { const b = Buffer.alloc(9_000_000, 0x20); res.writeHead(200, { 'Content-Type': 'application/xml', 'Content-Length': b.length }); return res.end(b); }
      if (u === '/van-ban/chi-tiet/bom--b1') { res.writeHead(200, { 'Content-Type': 'text/html', 'Content-Encoding': 'gzip' }); return res.end(zlib.gzipSync(Buffer.alloc(20_000_000, 0x20))); }
      if (u === '/van-ban/chi-tiet/to--t1') { res.writeHead(200, { 'Content-Type': 'text/html' }); const manh = Buffer.alloc(1_000_000, 0x20); let i = 0; const ghiTiep = () => { if (i++ >= 4) return res.end(); if (res.write(manh)) ghiTiep(); else res.once('drain', ghiTiep); }; return ghiTiep(); }
      if (u === '/van-ban/chi-tiet/chuyen--c1') { res.writeHead(302, { Location: `${goc}/van-ban/chi-tiet/dich--c2` }); return res.end(); }
      if (u === '/van-ban/chi-tiet/dich--c2') return gui(200, trangGia(docGia({ id: 'c2', title: 'Luật Thuế đích chuyển hướng' })));
      if (u === '/van-ban/chi-tiet/ra-api--c3') { res.writeHead(302, { Location: `${goc}/api/van-ban/leak` }); return res.end(); }
      if (u === '/van-ban/chi-tiet/ra-ngoai--c4') { res.writeHead(302, { Location: 'https://evil.example/van-ban/chi-tiet/x--1' }); return res.end(); }
      if (u === '/van-ban/chi-tiet/het--h404') { res.writeHead(404); return res.end('Không có'); }
      if (u === '/van-ban/chi-tiet/hong--h500') { res.writeHead(500); return res.end('Lỗi'); }
      if (u === '/van-ban/chi-tiet/cam--h403') { res.writeHead(403); return res.end('Cấm'); }
      if (u === '/van-ban/chi-tiet/gioi-han--h429') { res.writeHead(429, { 'Retry-After': '60' }); return res.end('Chậm lại'); }
      if (u.startsWith('/van-ban/chi-tiet/')) {
        che.soTrang += 1;
        if (che.chanSo && che.soTrang === che.chanSo) { res.writeHead(403); return res.end('Cấm'); }
        const t = trangTheoUrl(u);
        return t ? gui(200, t) : (res.writeHead(404), res.end());
      }
      res.writeHead(404); return res.end();
    });
    await new Promise((r) => may.listen(0, '127.0.0.1', r));
    goc = `http://127.0.0.1:${may.address().port}`;
    const nghiKhong = async () => {};
    const U = (p) => `${goc}${p}`;
    try {
      // --- tầng người tải với curl thật ---
      const nt = taoNguoiTai({ thuMuc: moiThuMuc('ic-tai'), goc, nghi: nghiKhong });
      const rOk = await nt.tai(U('/van-ban/chi-tiet/dich--c2'), 'trang');
      ok('curl thật: trang bình thường → ok, http 200, giải nén gzip (đã xin), tiếng Việt nguyên vẹn', rOk.ok && rOk.http === 200 && /Luật Thuế đích chuyển hướng/.test(rOk.text), rOk);
      const k0 = nhatKy[nhatKy.length - 1];
      ok('máy chủ THẤY đúng User-Agent "CozyPhapLuatBot/1.0 (…)", Accept-Encoding gzip, KHÔNG có cookie', k0.ua === UA && /gzip/.test(k0.enc) && k0.cookie === undefined, k0);
      const dau = nhatKy.length;
      const rCh = await nt.tai(U('/van-ban/chi-tiet/chuyen--c1'), 'trang');
      ok('chuyển hướng 302 tới địa chỉ TRONG danh sách → theo, đọc được trang đích (2 yêu cầu)', rCh.ok && /đích chuyển hướng/.test(rCh.text) && nhatKy.length - dau === 2);
      const dau2 = nhatKy.length;
      const rApi = await nt.tai(U('/van-ban/chi-tiet/ra-api--c3'), 'trang');
      ok('chuyển hướng 302 tới /api/… → TỪ CHỐI: máy chủ chỉ thấy 1 yêu cầu, KHÔNG BAO GIỜ thấy /api/', !rApi.ok && rApi.loiKieu === 'cam' && nhatKy.length - dau2 === 1 && !nhatKy.some((k) => /^\/api/i.test(k.url)), nhatKy.slice(dau2).map((k) => k.url));
      const rNgoai = await nt.tai(U('/van-ban/chi-tiet/ra-ngoai--c4'), 'trang');
      ok('chuyển hướng ra tên miền khác → từ chối, không đi', !rNgoai.ok && rNgoai.loiKieu === 'cam');
      const r404 = await nt.tai(U('/van-ban/chi-tiet/het--h404'), 'trang');
      ok('404 → khong_co, không thử lại (1 yêu cầu)', !r404.ok && r404.loiKieu === 'khong_co' && nhatKy.filter((k) => k.url.endsWith('h404')).length === 1);
      const r500 = await nt.tai(U('/van-ban/chi-tiet/hong--h500'), 'trang');
      ok('500 → thử lại ĐÚNG MỘT lần (đúng 2 yêu cầu tới máy chủ), rồi báo lỗi máy chủ', !r500.ok && r500.http === 500 && nhatKy.filter((k) => k.url.endsWith('h500')).length === 2);
      const r403 = await nt.tai(U('/van-ban/chi-tiet/cam--h403'), 'trang');
      const r429 = await nt.tai(U('/van-ban/chi-tiet/gioi-han--h429'), 'trang');
      ok('403 và 429 → dung = true, đúng 1 yêu cầu mỗi trang (không thử lại dồn dập)', r403.dung && r429.dung && nhatKy.filter((k) => k.url.endsWith('h403')).length === 1 && nhatKy.filter((k) => k.url.endsWith('h429')).length === 1);
      const rTo = await nt.tai(U('/van-ban/chi-tiet/to--t1'), 'trang');
      ok('trang 4 MB gửi kiểu chunked (không báo độ dài) vượt trần 3 MB → qua_lon', !rTo.ok && rTo.loiKieu === 'qua_lon', rTo.loiKieu);
      const rBom = await nt.tai(U('/van-ban/chi-tiet/bom--b1'), 'trang');
      ok('BOM GZIP: máy chủ gửi gzip vài chục KB bung ra 20 MB → qua_lon (giải nén có trần, không ngốn bộ nhớ)', !rBom.ok && rBom.loiKieu === 'qua_lon', rBom.loiKieu);
      const rSm = await nt.tai(U('/sitemap/9.xml'), 'sitemap');
      ok('tệp sitemap 9 MB (trần 8 MB, có Content-Length) → qua_lon', !rSm.ok && rSm.loiKieu === 'qua_lon', rSm.loiKieu);
      const dCam = nhatKy.length;
      const rCam = await nt.tai(U('/api/van-ban'), 'trang');
      ok('gọi thẳng /api/ → từ chối trước khi curl chạy: máy chủ không thấy yêu cầu nào', !rCam.ok && rCam.loiKieu === 'cam' && nhatKy.length === dCam);
      ok('MỌI yêu cầu máy chủ đã thấy đều mang đúng UA và không có /api/ /Pages/', nhatKy.every((k) => k.ua === UA) && !nhatKy.some((k) => /^\/(api|pages)/i.test(k.url)));
      const ntDong = taoNguoiTai({ thuMuc: moiThuMuc('ic-dong'), goc: 'http://127.0.0.1:1', nghi: nghiKhong });
      const rDong = await ntDong.tai('http://127.0.0.1:1/sitemap.xml', 'sitemap');
      ok('cổng đóng (mất mạng) → loiKieu "mang" sau 2 lần thử, lý do rõ', !rDong.ok && rDong.loiKieu === 'mang' && ntDong.soYeuCau === 2 && /kết nối/.test(rDong.lyDo), [ntDong.soYeuCau, rDong]);

      // --- cả lượt bằng main() ---
      nhatKy.length = 0; che.soTrang = 0;
      const dI = moiThuMuc('ic-main');
      const taiDa = [];
      const base = { thuMuc: dI, goc, nghi: nghiKhong, boQuaChoMang: true, toiThieuMuc: 5, bay: () => BAY1.getTime(), taiLen: async (p, nd) => { taiDa.push({ p, nd }); } };
      const code1 = await lang(() => main([], base));
      const bc1 = JSON.parse(taiDa[0].nd);
      ok('main() thật ngày 1 (curl thật → máy chủ cục bộ): mã 0, báo cáo lanDau, nguồn ok, 53 mục sitemap', code1 === 0 && bc1.lanDau === true && bc1.nguon[0].tt === 'ok' && bc1.nguon[0].soMuc === 53, [code1, bc1.nguon[0]]);
      ok('ganDay = đúng 6 văn bản có tiêu đề khớp từ khoá trong 7 ngày gần nhất của mẫu thật; mỗi bản ghi có từ khoá khớp; không có mục "moi" (lần đầu chỉ ghi mốc)', bc1.ganDay.length === 6 && bc1.ganDay.every((g) => g.khoa.length > 0 && g.cd === 'gan' && g.url.startsWith(`${goc}/van-ban/chi-tiet/`)) && bc1.moi.length === 0, bc1.ganDay.map((g) => g.so));
      const so = (s) => bc1.ganDay.find((g) => g.so === s);
      ok('hai trang cắt từ trang THẬT đi qua curl + gzip + bộ đọc initialDoc: VBHN 27/2026 (thuế, hóa đơn) và NĐ 181/2025 (thuế, "Hết hiệu lực một phần" HHL1P)', so('27/2026/VBHN-NĐ-BTC') && J(so('27/2026/VBHN-NĐ-BTC').khoa) === J(['thuế', 'hóa đơn']) && so('181/2025/NĐ-CP') && so('181/2025/NĐ-CP').tinhTrang.ma === 'HHL1P', bc1.ganDay.map((g) => g.so));
      ok('luật đường dẫn: máy chủ chỉ thấy /sitemap.xml, /sitemap/1.xml và /van-ban/chi-tiet/…; mọi yêu cầu có UA đúng; gzip được xin; không cookie; không /api/ /Pages/', nhatKy.every((k) => k.ua === UA && /gzip/.test(k.enc) && k.cookie === undefined && (k.url === '/sitemap.xml' || k.url === '/sitemap/1.xml' || k.url.startsWith('/van-ban/chi-tiet/'))) && nhatKy.length === 2 + 6, nhatKy.map((k) => k.url.slice(0, 50)));
      ok('trạng thái chỉ ghi SAU khi tải lên; chỉ giữ mục trong cửa sổ 120 ngày (50 mục tháng 10–11; 3 mục ngày 05/08 cũ hơn 120 ngày bị bỏ ⇒ đúng 50)', existsSync(join(dI, 'trang-thai.json')) && Object.keys(JSON.parse(readFileSync(join(dI, 'trang-thai.json'), 'utf8')).daThay).length === 50, Object.keys(JSON.parse(readFileSync(join(dI, 'trang-thai.json'), 'utf8')).daThay).length);

      // ngày 2: sửa sitemap — một mục đổi ngày, một mục mới
      che.sitemap = (t) => {
        const them = `<url><loc>${goc}/van-ban/chi-tiet/nghi-dinh-ve-hoa-don-dien-tu-moi--zz9</loc><lastmod>2026-11-12</lastmod></url>`;
        return t.replace('</urlset>', `${them}</urlset>`).replace(`${ID_ND}</loc><lastmod>2026-11-04</lastmod>`, `${ID_ND}</loc><lastmod>2026-11-12</lastmod>`);
      };
      nhatKy.length = 0; taiDa.length = 0;
      const code2 = await lang(() => main([], { ...base, bay: () => BAY2.getTime() }));
      const bc2 = JSON.parse(taiDa[0].nd);
      ok('main() thật ngày 2: thấy mục ĐỔI ngày (NĐ 398/2026) và mục MỚI (hóa đơn điện tử) — cd "doi" và "moi"; chỉ mở 2 trang', code2 === 0 && bc2.lanDau === false && J(bc2.moi.map((m) => m.cd).sort()) === J(['doi', 'moi']) && nhatKy.filter((k) => k.url.startsWith('/van-ban/')).length === 2, [code2, bc2.moi.map((m) => [m.id, m.cd]), nhatKy.map((k) => k.url.slice(0, 60))]);
      che.sitemap = null;

      // 403 ở trang thứ ba của một lượt lần đầu → dừng ngay
      che.soTrang = 0; che.chanSo = 3; nhatKy.length = 0; taiDa.length = 0;
      const code3 = await lang(() => main([], { ...base, thuMuc: moiThuMuc('ic-403') }));
      const bc3 = JSON.parse(taiDa[0].nd);
      ok('máy chủ cục bộ chặn 403 ở trang thứ 3: máy DỪNG NGAY — đúng 3 yêu cầu trang (không đòi thêm trang 4…), mã 3, báo cáo lỗi nêu 403, nhịp "loi"', code3 === 3 && nhatKy.filter((k) => k.url.startsWith('/van-ban/')).length === 3 && bc3.nguon[0].tt === 'loi' && /403/.test(bc3.nguon[0].loi) && JSON.parse(taiDa[1].nd).trang_thai === 'loi', [code3, nhatKy.filter((k) => k.url.startsWith('/van-ban/')).length]);
      che.chanSo = 0;
      // sitemap rác từ máy chủ
      che.sitemap = () => '<html><body>Bảo trì</body></html>'; taiDa.length = 0;
      const code4 = await lang(() => main([], { ...base, thuMuc: moiThuMuc('ic-rac') }));
      ok('máy chủ trả trang HTML bảo trì thay cho sitemap → mã 3, báo cáo lỗi "không đúng định dạng", không mở trang nào', code4 === 3 && /không đúng định dạng/.test(JSON.parse(taiDa[0].nd).nguon[0].loi));
      che.sitemap = null;
    } finally { await new Promise((r) => may.close(r)); }
  }
}

/* ═══ 21. Vệ sinh mã nguồn, bộ cài, đối chiếu với canh link ═══ */
dong('21. Vệ sinh mã nguồn quet-phap-luat.mjs, bộ cài launchd 7:45 (không trùng 7:30 của canh link), package.json, chạy trực tiếp hay chỉ nhập');
{
  const tepRobot = join(AQUI, 'quet-phap-luat.mjs');
  const src = readFileSync(tepRobot, 'utf8');
  const la = [...src].filter((c) => { const cp = c.codePointAt(0); return (/\p{Cc}/u.test(c) && ![9, 10].includes(cp)) || /\p{Cf}/u.test(c) || cp === 0xfffd || (cp >= 0x300 && cp <= 0x36f) || cp === 0x2028 || cp === 0x2029 || cp === 0x3164 || cp === 0xffa0 || cp === 0x2800; });
  ok('không có ký tự điều khiển thô (trừ tab / xuống dòng), vô hình, lỗi U+FFFD, dấu kết hợp rời, ngắt dòng Unicode', la.length === 0, la.map((c) => c.codePointAt(0).toString(16)));
  ok('tệp dùng LF (worker-mac/.gitattributes ép *.mjs eol=lf; CRLF làm hỏng dòng #! trên Mac) và có dòng #!/usr/bin/env node', !src.includes('\r') && src.startsWith('#!/usr/bin/env node'));
  ok('không nhúng khoá / token nào', !/\b\d{8,}:[A-Za-z0-9_-]{30,}/.test(src) && !/sk-ant-[A-Za-z0-9]/.test(src) && !/-----BEGIN [A-Z ]*PRIVATE KEY/.test(src) && !/AIza[0-9A-Za-z_-]{30,}/.test(src));
  const nap = [...src.matchAll(/^import\s+(?:[^'"]+\s+from\s+)?['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  ok('chỉ nhập mô-đun có sẵn của node (node:…); thư viện kho tệp chỉ nạp khi cần (import() trong hàm) — chạy thử không cần cài gì; KHÔNG nhập gì từ lib/', nap.length > 0 && nap.every((x) => x.startsWith('node:')) && !/lib\/|\.\.\//.test(nap.join()), nap);
  ok('không eval / new Function; từ child_process chỉ nhập spawn; curl chạy bằng mảng tham số, không shell', !/\beval\s*\(/.test(src) && !/new Function\s*\(/.test(src) && /^import \{ spawn \} from 'node:child_process';$/m.test(src) && !/\bexecSync\s*\(|\bexecFile(Sync)?\s*\(|\bspawnSync\s*\(/.test(src) && /spawn\(DUONG_CURL, \['-q', \.\.\.args\]/.test(src) && /'\/usr\/bin\/curl'/.test(src) && !/shell:\s*true/.test(src));
  const code = src.split('\n').map((l) => { const i = l.indexOf(' // '); return i >= 0 ? l.slice(0, i) : l; }).filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
  const dongApi = code.split('\n').filter((l) => /\/api|pages/i.test(l));
  ok('"/api" và "pages" CHỈ xuất hiện ở đúng MỘT dòng mã: biểu thức cấm RE_CAM (còn lại là chú thích); không có chuỗi nào dựng đường dẫn /api/ hay /Pages/', dongApi.length === 1 && /RE_CAM = /.test(dongApi[0]), dongApi);
  ok('không có cờ bỏ kiểm chứng chỉ / theo chuyển hướng của curl / tự nén trong mã: -k, --insecure, -L, --location, --compressed, --max-redirs', !/'-k'|--insecure|'-L'|--location|--compressed|--max-redirs/.test(code));
  ok('không giả trình duyệt: không có "Mozilla" trong mã; UA là hằng số nêu đúng chuỗi khai tên thật', !/Mozilla/.test(code) && /export const UA = 'CozyPhapLuatBot\/1\.0 \(cong cu noi bo doc van ban moi, doc it, theo robots\.txt\)';/.test(src));
  ok('có chó canh giờ 45 phút ở lối vào (chỉ khi chạy trực tiếp), hạn giờ mỗi lần tải lên kho tệp, keyFilename; không còn credentials kiểu cũ', /quá 45 phút/.test(src) && /NGAY_CHAY_QUA_HAN_MS = 45 \* 60e3/.test(src) && /hanMoiLan/.test(src) && /keyFilename/.test(src) && !/credentials:\s*\{/.test(src));
  ok('hằng số lịch sự đúng cam kết: nghỉ ≥ 3 giây, 40 trang, 3 tệp sitemap, trần 8 MB / 3 MB, thử lại 1 lần sau 30 giây', GIAN_CACH_MS >= 3000 && TOI_DA_TRANG === 40 && TOI_DA_TEP_SITEMAP === 3 && TOI_DA_BYTE_SITEMAP === 8_000_000 && TOI_DA_BYTE_TRANG === 3_000_000 && qm.THU_LAI_SAU_MS === 30_000);

  // bộ cài
  const tepCai = join(AQUI, 'cai-dat-quet-phap-luat.sh');
  const sh = existsSync(tepCai) ? readFileSync(tepCai, 'utf8') : '';
  // Hai tệp anh em của canh link CHỈ có ở web Cozy (repo cozy-phapluat không có): thiếu thì phần đối chiếu cần chúng được bỏ qua (có báo), web Cozy vẫn kiểm đủ.
  const tepShCanh = join(AQUI, 'cai-dat-canh-link.sh');
  const shCanh = existsSync(tepShCanh) ? readFileSync(tepShCanh, 'utf8') : null;
  ok('bộ cài tồn tại, dùng LF, nhãn net.cozy.phapluat.quet, thư mục ~/cozy-quet-phap-luat, chép đúng 2 tệp, dùng chung khoá ~/cozy-live/sa.json', sh.length > 500 && !sh.includes('\r') && /NHAN="net\.cozy\.phapluat\.quet"/.test(sh) && /DICH="\$HOME\/cozy-quet-phap-luat"/.test(sh) && /cp quet-phap-luat\.mjs/.test(sh) && /package-quet-phap-luat\.json/.test(sh) && /cozy-live\/sa\.json/.test(sh));
  const gio = (s) => { const m = /<key>Hour<\/key><integer>(\d+)<\/integer><key>Minute<\/key><integer>(\d+)<\/integer>/.exec(s); return m ? [Number(m[1]), Number(m[2])] : null; };
  ok('hẹn giờ 07:45 mỗi sáng, KHÔNG trùng 07:30 của canh link; nhãn khác nhau', J(gio(sh)) === J([7, 45]) && (shCanh === null || J(gio(shCanh)) === J([7, 30])) && !/net\.cozy\.htkd\.canhlink/.test(sh));
  ok('bộ cài: chạy thử nhẹ không ghi gì (--ra, --toi-da-trang), thử ghi kho tệp (--thu-kho) TRƯỚC khi hẹn giờ, đợi lượt đầu xong và chỉ báo ✅ khi mã thoát 0 (mã 3 = nguồn lỗi KHÔNG được báo ✅)', /--toi-da-trang=\d/.test(sh) && /--ra=/.test(sh) && sh.indexOf('--thu-kho') < sh.indexOf('launchctl bootstrap') && /last exit code/.test(sh) && /"\$KQ" != "0"/.test(sh) && /NGUỒN LỖI|nguồn lỗi/i.test(sh));
  ok('bộ cài không chứa khoá / token', !/AIza[0-9A-Za-z_-]{30,}/.test(sh) && !/-----BEGIN/.test(sh));
  const bash = spawnSync('bash', ['-n', tepCai], { encoding: 'utf8' });
  if (bash.error) bo('bash -n cai-dat-quet-phap-luat.sh', 'máy này không có bash'); else ok('bộ cài qua bash -n (đúng cú pháp)', bash.status === 0, bash.stderr);
  const pk = JSON.parse(readFileSync(join(AQUI, 'package-quet-phap-luat.json'), 'utf8'));
  const tepPkCanh = join(AQUI, 'package-canh-link.json');
  const pkCanh = existsSync(tepPkCanh) ? JSON.parse(readFileSync(tepPkCanh, 'utf8')) : null;
  ok('package-quet-phap-luat.json: type module, private, chỉ phụ thuộc @google-cloud/storage cùng bản với canh link, có script chay + thu', pk.type === 'module' && pk.private === true && J(Object.keys(pk.dependencies)) === J(['@google-cloud/storage']) && (pkCanh === null || pk.dependencies['@google-cloud/storage'] === pkCanh.dependencies['@google-cloud/storage']) && /quet-phap-luat\.mjs/.test(pk.scripts.chay) && /--ra=/.test(pk.scripts.thu));
  const goc = JSON.parse(readFileSync(join(AQUI, '..', 'package.json'), 'utf8'));
  ok('package.json gốc có script kiem-quet-phap-luat chạy tệp kiểm này', /worker-mac\/test-quet-phap-luat\.mjs/.test(goc.scripts['kiem-quet-phap-luat'] || ''), goc.scripts['kiem-quet-phap-luat']);
  if (shCanh === null || pkCanh === null) bo('đối chiếu giờ hẹn 07:30 và bản thư viện với canh link', 'repo cozy-phapluat không có tệp của canh link; web Cozy kiểm đủ khi đồng bộ');

  // chạy trực tiếp
  ok('laChayTrucTiep: cùng đường dẫn → true; khác tệp / rỗng / không có → false; đường dẫn tương đối → true', qm.laChayTrucTiep(tepRobot, tepRobot) && !qm.laChayTrucTiep(tepRobot, tepRobot.replace('quet-phap-luat.mjs', 'test-quet-phap-luat.mjs')) && !qm.laChayTrucTiep(tepRobot, undefined) && !qm.laChayTrucTiep(tepRobot, '') && qm.laChayTrucTiep(tepRobot, relative(process.cwd(), tepRobot)));
  const env = { ...process.env, QUET_PHAP_LUAT_THU_MUC: join(TMP, 'truc-tiep-khong-tao') };
  const rT = spawnSync(process.execPath, [tepRobot, '--toi-da-trang=999'], { encoding: 'utf8', timeout: 30000, env });
  ok('chạy tiến trình thật bằng đường dẫn thường: thật sự CHẠY (in lỗi đối số), thoát mã 2, không tạo thư mục, không đụng mạng', rT.status === 2 && /--toi-da-trang phải là số nguyên/.test(rT.stderr) && !existsSync(env.QUET_PHAP_LUAT_THU_MUC), [rT.status, String(rT.stderr).slice(0, 100)]);
  const lk = join(TMP, 'lk-thu-muc');
  let coLk = true; try { symlinkSync(AQUI, lk, 'junction'); } catch { coLk = false; }
  if (!coLk) bo('chạy qua liên kết tượng trưng', 'máy này không tạo được liên kết thư mục');
  else {
    const rL = spawnSync(process.execPath, [join(lk, 'quet-phap-luat.mjs'), '--toi-da-trang=999'], { encoding: 'utf8', timeout: 30000, env });
    ok('chạy QUA liên kết tượng trưng (đúng ca /tmp → /private/tmp của macOS) → vẫn thật sự chạy, không "thoát 0 mà im lặng"', rL.status === 2 && /--toi-da-trang phải là số nguyên/.test(rL.stderr), [rL.status, String(rL.stderr).slice(0, 100)]);
  }
  const rN = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${J(pathToFileURL(tepRobot).href)}); console.log('xong-nhap')`], { encoding: 'utf8', timeout: 30000, env });
  ok('chỉ NHẬP mô-đun (như bộ kiểm) → KHÔNG tự chạy (không in gì của máy, không tạo thư mục)', rN.status === 0 && /xong-nhap/.test(rN.stdout) && !/quet-phap-luat/.test(rN.stdout + rN.stderr) && !existsSync(env.QUET_PHAP_LUAT_THU_MUC), [rN.status, rN.stdout.slice(0, 80)]);
}

/* ═══ 22. Các cạnh hiếm đã được rà ═══ */
dong('21b. Gia cố sau rà soát độc lập: bỏ đường dẫn máy khỏi chữ lỗi, curl bỏ qua ~/.curlrc (-q) và gọi /usr/bin/curl trên macOS');
{
  const BS = String.fromCharCode(92);
  ok('boDuongDan: thay đường dẫn kiểu unix và Windows bằng "<đường dẫn>"; "sitemap/1.xml", số liệu và chữ thường giữ nguyên', boDuongDan("mkdir '/Users/a/b c' và C:" + BS + 'Users' + BS + 'x ra') === "mkdir '<đường dẫn> c' và <đường dẫn> ra" && boDuongDan('sitemap/1.xml: HTTP 503') === 'sitemap/1.xml: HTTP 503' && boDuongDan(null) === '' && boDuongDan('không có gì') === 'không có gì');
  ok('DUONG_CURL: trên macOS là /usr/bin/curl (nếu có), nơi khác là "curl"', process.platform === 'darwin' ? DUONG_CURL === '/usr/bin/curl' || DUONG_CURL === 'curl' : DUONG_CURL === 'curl', DUONG_CURL);
  const lenh = dungLenhCurl({ url: GOC + '/sitemap.xml', tep: join(TMP, 'x.xml'), loai: 'sitemap' });
  ok('dungLenhCurl không chứa -q (spawnCurl chèn -q ĐẦU TIÊN, trước mọi tham số khác, kể cả khi tham số dựng sau này đổi)', !lenh.includes('-q'));
}

dong('22. Cạnh hiếm: tệp sitemap ác ý không làm treo, đồng hồ chỉnh lùi, đủ hạn mức yêu cầu, văn bản "gần đây" đọc muộn, thư mục tạm sót');
{
  const t0 = Date.now();
  const rong = docSitemap(`<urlset>${'<url></url>'.repeat(40000)}</urlset>`, GOC, 3);
  ok('40.000 khối <url></url> RỖNG (không <loc>) không làm treo (< 3 giây): tìm thẻ con chỉ trong từng khối, không quét lại tới cuối tệp mỗi lần', !rong.ok && Date.now() - t0 < 3000, `${Date.now() - t0}ms`);

  const dh = { t: 9_000_000 }; const nk = [];
  const nt = taoNguoiTai({ chay: async (args) => { nk.push(dh.t); dh.t += 100; return { rc: 0, stdout: fmt(200, args[args.length - 1]), stderr: '' }; }, thuMuc: TMP, doc: async () => Buffer.from('x'), kichThuoc: async () => 1, xoa: async () => {}, nghi: async (ms) => { nk.push(['nghi', ms]); dh.t += ms; }, bay: () => dh.t });
  await nt.tai(`${GOC}/van-ban/chi-tiet/a--1`); dh.t -= 3 * 3600e3; // đồng hồ máy bị chỉnh lùi 3 giờ giữa hai yêu cầu
  await nt.tai(`${GOC}/van-ban/chi-tiet/a--2`);
  const cho = nk.filter((x) => Array.isArray(x)).map((x) => x[1]);
  ok('đồng hồ máy bị chỉnh LÙI 3 giờ giữa hai yêu cầu: máy chỉ đợi tối đa MỘT nhịp (20 giây), không đợi 3 giờ (sẽ đụng chó canh 45 phút)', cho.length === 1 && cho[0] <= GIAN_CACH_MS && cho[0] >= 3000, cho);

  // đủ hạn mức yêu cầu của lượt: trang chưa mở KHÔNG bị tính là hỏng
  const ds = Array.from({ length: 10 }, (_, i) => M(`y${i}`, `nghi-dinh-ve-thue-so-${i}`, '2026-11-12'));
  const trang = Object.fromEntries(ds.map((m) => [m.id, doc1(m.id, `Nghị định về thuế số ${m.id}`)]));
  const w = theGioi({ neo: true, tep: { 1: ds }, trang });
  const dh2 = { t: 1_000_000 };
  const ntHan = taoNguoiTai({ chay: async (args) => { const u = args[args.length - 1]; const x = w.nhatKy; x.push(u); dh2.t += 10; return { rc: 0, stdout: fmt(200, u), stderr: '' }; }, thuMuc: TMP, doc: async () => Buffer.from('?'), kichThuoc: async () => 1, xoa: async () => {}, nghi: async (ms) => { dh2.t += ms; }, bay: () => dh2.t, toiDaYeuCau: 6 });
  // ntHan trả nội dung theo địa chỉ: dùng người tải bọc
  const boc = { get soYeuCau() { return ntHan.soYeuCau; }, async tai(url, loai) { const r = await ntHan.tai(url, loai); if (!r.ok) return r; const body = (await w.tai(url, loai)).text; return { ...r, text: body }; } };
  const rHan = await quetMotLuot({ trangThai: { ...trangThaiRong(), lanChay: BAY1.toISOString(), daThay: { z0: '2026-11-01' } }, nguoiTai: boc, bay: () => BAY2, toiThieuMuc: 3 });
  ok('đủ hạn mức yêu cầu (6): đọc được 4 trang (6 − chỉ mục − sitemap), 6 trang còn lại xếp hàng đợi với số lần thử 0 (không phải trang hỏng), nguồn ok, có cảnh báo "phần còn lại để sáng mai"',
    !rHan.loi && nguonCua(rHan).soDoc === 4 && Object.keys(rHan.trangThai.cho).length === 6 && Object.values(rHan.trangThai.cho).every((c) => c.n === 0) && nguonCua(rHan).canhBao.some((c) => /Đã đủ 6 yêu cầu|Đã đủ \d+ yêu cầu/.test(c)), [nguonCua(rHan).soDoc, Object.keys(rHan.trangThai.cho).length, nguonCua(rHan).canhBao]);

  // văn bản "gần đây" của lần đầu mà hạn mức 40 trang chưa kịp mở: lượt sau mở nốt và đưa vào ganDay (không vào "moi", không mất)
  const gan = Array.from({ length: 5 }, (_, i) => M(`g${i}`, `thong-tu-ve-thue-so-${i}`, '2026-11-10'));
  const tg = Object.fromEntries(gan.map((m) => [m.id, doc1(m.id, `Thông tư về thuế số ${m.id}`)]));
  const r1 = await chay(theGioi({ neo: true, tep: { 1: gan }, trang: tg }), trangThaiRong(), BAY1, { toiDaTrang: 2 });
  const r2 = await chay(theGioi({ neo: true, tep: { 1: gan }, trang: tg }), docTrangThai(J(r1.trangThai)), BAY2, { toiDaTrang: 10 });
  ok('lần đầu mở 2/5 văn bản gần đây (3 xếp hàng đợi); lượt sau mở nốt 3 và gộp vào `ganDay` (đủ 5), KHÔNG biến thành mục "mới", không mất', rpt(r1).ganDay.length === 2 && Object.keys(r1.trangThai.cho).length === 3 && rpt(r2).ganDay.length === 5 && rpt(r2).moi.length === 0 && Object.keys(r2.trangThai.cho).length === 0, [rpt(r1).ganDay.length, rpt(r2).ganDay.length, rpt(r2).moi.length]);

  // thư mục tạm sót
  const dT = moiThuMuc('don-tam');
  mkdirSync(join(dT, 'tam-cu')); mkdirSync(join(dT, 'tam-moi')); mkdirSync(join(dT, 'khac-cu')); writeFileSync(join(dT, 'trang-thai.json'), '{}');
  const rutCu = new Date(Date.now() - 8 * 3600e3); const fs2 = await import('node:fs');
  fs2.utimesSync(join(dT, 'tam-cu'), rutCu, rutCu); fs2.utimesSync(join(dT, 'khac-cu'), rutCu, rutCu);
  const nDon = await qm.donTamCu(dT);
  ok('donTamCu: chỉ xoá thư mục tam-* QUÁ 6 giờ; tam-* mới, thư mục tên khác và tệp trạng thái giữ nguyên', nDon === 1 && !existsSync(join(dT, 'tam-cu')) && existsSync(join(dT, 'tam-moi')) && existsSync(join(dT, 'khac-cu')) && existsSync(join(dT, 'trang-thai.json')) && (await qm.donTamCu(join(dT, 'khong-co'))) === 0);
}

console.log(`\n${hong ? '✗' : '✓'} ${so - hong}/${so} đạt${hong ? ` · ${hong} HỎNG` : ''}${boQua ? ` · ${boQua} bỏ qua` : ''}`);
process.exit(hong ? 1 : 0);
