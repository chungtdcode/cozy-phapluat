// Bộ kiểm tab ⚖️ Pháp luật (bản tĩnh): chạy `node lib/phapluat/test.mjs` hoặc `npm run kiem-phapluat`.
// Soát SỐ LIỆU TĨNH chứ không soát nội dung pháp lý: id không trùng, mảng/nhóm có thật, ngày hợp lệ, mọi link là https tới
// trang nhà nước đã kiểm, mọi thẻ Cập nhật mới có nguồn + việc cần làm, mọi mốc có mảng; tệp nguồn sạch ký tự vô hình.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { AREAS, GROUPS, DOCS, MOC, THEMES, NEWS, SKIPPED, MUC, NGAY_LAY, QUET, TU_KHOA_GIU } from './duLieu.mjs';

let sai = 0; let dat = 0;
const ok = (dieuKien, ten) => { if (dieuKien) { dat += 1; } else { sai += 1; console.error(`  ✗ ${ten}`); } };
const trung = (ds) => ds.filter((x, i) => ds.indexOf(x) !== i);
const NGAY = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const MA_VIEC = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ngayHopLe = (s) => { const m = NGAY.exec(s || ''); if (!m) return false; const d = new Date(`${m[3]}-${m[2]}-${m[1]}T00:00:00Z`); return d.getUTCDate() === +m[1] && d.getUTCMonth() + 1 === +m[2]; };
// vbpl.vn = Cơ sở dữ liệu quốc gia về pháp luật (Bộ Tư pháp): nguồn có CHỮ của văn bản hợp nhất mà bản ở Cổng Chính phủ chỉ là ảnh quét (VBHN 27/2026).
const HOST = new Set(['vanban.chinhphu.vn', 'congbao.chinhphu.vn', 'gdt.gov.vn', 'datafiles.chinhphu.vn', 'vbpl.vn']);
const linkTot = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && HOST.has(x.hostname); } catch { return false; } };

console.log('kiem-phapluat');
ok(Object.keys(AREAS).sort().join() === 'nhansu,thue', 'AREAS gồm đúng thue + nhansu');
ok(ngayHopLe(NGAY_LAY), 'NGAY_LAY là ngày hợp lệ');
ok(QUET.tong === QUET.vanban.n + QUET.congvanThue.n, 'QUET.tong = vanban + congvanThue');
// Thẻ thêm tay ngoài đợt quét mang themTay (ngày thêm): không tính vào số quét. KHÔNG sửa QUET cho khớp, vì như thế là nhận một đợt quét chưa chạy.
ok(QUET.tong === NEWS.filter((n) => !n.themTay).length + SKIPPED.length, 'số văn bản quét = AI giữ (không tính thẻ thêm tay) + AI loại');
ok(NEWS.every((n) => n.themTay === undefined || ngayHopLe(n.themTay)), 'themTay (nếu có) là ngày hợp lệ');
for (const k of ['vanban', 'congvanThue']) {
  ok(Number.isInteger(QUET[k].n) && ngayHopLe(QUET[k].tu) && ngayHopLe(QUET[k].den), `QUET.${k}: n nguyên, từ/đến là ngày hợp lệ`);
}
ok(ngayHopLe(QUET.lanCuoi), 'QUET.lanCuoi là ngày hợp lệ (lần quét gần nhất)');
ok(typeof QUET.lanToi === 'string' && QUET.lanToi.length > 0, 'QUET.lanToi có chữ (lần quét tới, kể cả "chưa có lịch")');
ok(Array.isArray(QUET.nguon) && QUET.nguon.length >= 6, 'QUET.nguon liệt kê các nguồn quét');
for (const n of QUET.nguon || []) {
  ok(n.ten && n.ghi && ['ok', 'dung', 'loi', 'chua'].includes(n.tt), `nguồn ${n.ten}: có tên, ghi chú, tình trạng hợp lệ`);
}
ok(trung(QUET.nguon.map((n) => n.ten)).length === 0, 'QUET.nguon: tên nguồn không trùng');
// Bộ từ khóa bắt buộc giữ lại: chữ thường, không trùng, và mỗi dòng AI loại có từ khóa trong tiêu đề phải có ghi chú đã xét (xem dưới).
ok(Array.isArray(TU_KHOA_GIU) && TU_KHOA_GIU.length > 0 && TU_KHOA_GIU.every((k) => k === k.toLowerCase() && k.trim() === k), 'TU_KHOA_GIU: chữ thường, không dư khoảng trắng');
ok(trung(TU_KHOA_GIU).length === 0, 'TU_KHOA_GIU: không trùng');
const DA_XET = /\((đã mở|chưa mở|đã đọc|ghi chú|ngoài hai mảng)/i;
for (const s of SKIPPED) {
  const goc = s.split(' · ').slice(1).join(' · ');
  const tieu = goc.replace(/\([^)]*\)/g, ' ').replace(/Cục Thuế/gi, 'CT').toLowerCase();
  const khop = TU_KHOA_GIU.filter((k) => tieu.includes(k));
  ok(!khop.length || DA_XET.test(goc), `AI loại ${s.split(' · ')[0]}: tiêu đề có từ khóa bắt buộc giữ (${khop.join(', ')}) nên phải có ghi chú đã mở đọc hoặc đã xét`);
}

ok(trung(DOCS.map((d) => d.id)).length === 0, 'DOCS: id không trùng');
ok(trung(NEWS.map((n) => n.id)).length === 0, 'NEWS: id không trùng');
ok(trung(THEMES.map((t) => t.id)).length === 0, 'THEMES: id không trùng');
ok(trung(SKIPPED).length === 0, 'SKIPPED: không dòng trùng');
ok(DOCS.every((d) => /^[a-z0-9-]+$/.test(d.id)), 'DOCS: id chỉ chữ thường/số/gạch (dùng được trên URL)');
ok(NEWS.every((n) => /^[a-z0-9-]+$/.test(n.id)), 'NEWS: id chỉ chữ thường/số/gạch');

for (const d of DOCS) {
  ok(AREAS[d.area], `${d.so}: mảng ${d.area} có thật`);
  ok((GROUPS[d.area] || []).some((g) => g.id === d.g), `${d.so}: nhóm ${d.g} thuộc mảng ${d.area}`);
  ok(ngayHopLe(d.ban), `${d.so}: ngày ban hành ${d.ban}`);
  ok(!d.hl || ngayHopLe(d.hl), `${d.so}: ngày hiệu lực ${d.hl}`);
  ok(!d.cuoi || ngayHopLe(d.cuoi), `${d.so}: ngày hết hạn ${d.cuoi}`);
  ok(['hl', 'sap', 'het'].includes(d.tt), `${d.so}: tt hợp lệ`);
  ok(['du', 'chua'].includes(d.sd), `${d.so}: sd (đã đọc đủ / còn văn bản sửa đổi chưa đọc) hợp lệ`);
  ok((d.tt === 'het') === (d.g === 'het'), `${d.so}: nhóm "het" khớp tình trạng hết hiệu lực`);
  ok(d.tt !== 'het' || (ngayHopLe(d.het) && d.ghi), `${d.so}: văn bản hết hiệu lực phải có ngày hết hiệu lực + ghi chú căn cứ`);
  ok(Array.isArray(d.nguon) && d.nguon.length > 0 && d.nguon.every((l) => linkTot(l[1])), `${d.so}: mọi link nguồn là https tới trang nhà nước đã kiểm`);
  ok(!d.ghi || ['warn', 'info'].includes(d.gk), `${d.so}: có ghi chú thì phải có gk warn/info`);
}
for (const a of Object.keys(GROUPS)) for (const g of GROUPS[a]) ok(DOCS.some((d) => d.area === a && d.g === g.id), `nhóm ${a}/${g.id} có ít nhất 1 văn bản`);

// Nội dung chính (nd): vài ý quan trọng của CHÍNH văn bản, hiện ngay dưới tiêu đề ở bảng Đang hiệu lực (chị Quỳnh xin 28/11: vào bản gốc mà có tóm tắt ngắn cạnh đó).
// Tệp này ai cũng tải được không cần đăng nhập ⇒ cấm dữ kiện nội bộ của ECO. Soát CẤU TRÚC ở đây; từng quote/số liệu đã được kiểm máy với bản gốc trước khi chèn (docs/cozy-phapluat/tom-tat).
const CITE_CUOI = /\((?:[^()]*(?:Điều|Phụ lục|Mục|Chương|Biểu thuế|Mẫu|trang)[^()]*)\)\.$/;
for (const d of DOCS) {
  if (d.nd === undefined) continue;
  const ds = Array.isArray(d.nd) ? d.nd : [];
  ok(Array.isArray(d.nd) && ds.length >= 3 && ds.length <= 5, `${d.so}: nd có 3 đến 5 ý`);
  ok(ds.every((y) => typeof y === 'string' && y.length >= 50 && y.length <= 210), `${d.so}: mỗi ý nd dài 50 đến 210 ký tự`);
  ok(ds.every((y) => typeof y === 'string' && CITE_CUOI.test(y)), `${d.so}: mỗi ý nd kết thúc bằng ngoặc trích dẫn (Điều ...) rồi dấu chấm`);
  ok(trung(ds).length === 0, `${d.so}: các ý nd không trùng nhau`);
  ok(ds.every((y) => typeof y === 'string' && y === y.trim() && !/\s{2}|[—…]|[\u{1F300}-\u{1FAFF}]|[*_#`]/u.test(y)), `${d.so}: nd không thừa khoảng trắng, không ký tự — … emoji markdown`);
  ok(ds.every((y) => typeof y === 'string' && !/\b(ECO|Cozy|NPP)\b|Quỳnh|Dương Hà|chị Loan/.test(y)), `${d.so}: nd không nhắc dữ kiện nội bộ của ECO (tệp tĩnh ai cũng tải được)`);
  ok(ds.every((y) => typeof y === 'string' && !(/phạt/i.test(y) && /\d[\d.]*\s*(triệu|đồng)/.test(y))), `${d.so}: nd không nêu số tiền phạt (số tiền phạt chỉ ở dòng rủi ro đã đối chiếu nghị định xử phạt)`);
}
{
  const can = DOCS.filter((d) => d.area === 'thue' && d.tt !== 'het');
  ok(can.length >= 20 && can.every((d) => Array.isArray(d.nd) && d.nd.length >= 3), `mọi văn bản Thuế đang hiệu lực (${can.length}) đều có Nội dung chính (thiếu: ${can.filter((d) => !Array.isArray(d.nd) || d.nd.length < 3).map((d) => d.so).join(', ') || 'không'})`);
  // Nhân sự (05/12): >= 4 vì Nghị định 293/2025 sẽ chuyển sang hết hiệu lực từ 01/01/2027.
  const ns = DOCS.filter((d) => d.area === 'nhansu' && d.tt !== 'het');
  ok(ns.length >= 4 && ns.every((d) => Array.isArray(d.nd) && d.nd.length >= 3), `mọi văn bản Nhân sự đang hoặc sắp hiệu lực (${ns.length}) đều có Nội dung chính (thiếu: ${ns.filter((d) => !Array.isArray(d.nd) || d.nd.length < 3).map((d) => d.so).join(', ') || 'không'})`);
  // Hai khoá nd: trùng nhau trong MỘT đối tượng JS không báo lỗi (cái sau thắng) nên khối cũ nằm im trong tệp: đếm thẳng trên chữ nguồn.
  const dl = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'duLieu.mjs'), 'utf8');
  const soKhoiNd = (dl.match(/\n\s+nd: \[/g) || []).length;
  const soVanBanCoNd = DOCS.filter((d) => d.nd !== undefined).length;
  ok(soKhoiNd === soVanBanCoNd, `mỗi văn bản chỉ có MỘT khối nd: trong duLieu.mjs (đếm được ${soKhoiNd} khối cho ${soVanBanCoNd} văn bản)`);
}

for (const n of NEWS) {
  ok(AREAS[n.area], `${n.so}: mảng`);
  ok(MUC[n.level], `${n.so}: mức ${n.level} hợp lệ`);
  ok(ngayHopLe(n.ban), `${n.so}: ngày ban hành`);
  ok(!n.hl || ngayHopLe(n.hl), `${n.so}: ngày hiệu lực`);
  ok(n.noibat && n.noibat.length > 0 && n.viec && n.viec.length > 0, `${n.so}: có điểm nổi bật + việc cần làm`);
  // Mỗi việc là { id, text, note? }: id là khoá của dữ liệu ĐÃ LƯU (người phụ trách, hạn, trạng thái) nên phải đúng dạng, không trùng trong thẻ.
  ok(n.viec.every((v) => v && typeof v.id === 'string' && MA_VIEC.test(v.id) && v.id.length <= 40 && typeof v.text === 'string' && v.text.trim() && (v.note === undefined || v.note === true)), `${n.so}: mỗi việc có { id dạng slug ≤ 40, text, note chỉ là true }`);
  ok(trung(n.viec.map((v) => v.id)).length === 0, `${n.so}: mã việc không trùng trong thẻ`);
  ok(n.viec.every((v) => `${n.id}/${v.id}`.length <= 80), `${n.so}: khoá "<thẻ>/<việc>" ≤ 80 ký tự`);
  ok(Array.isArray(n.src) && n.src.length > 0 && n.src.every((l) => linkTot(l[1])), `${n.so}: link bản gốc là https tới trang nhà nước`);
  if (n.khac && n.khac.bang) ok(n.khac.bang.every((r) => r.length === n.khac.cot.length), `${n.so}: bảng "khác gì bản cũ" đủ cột`);
  // Ba phần pháp lý công khai của phiếu (góp ý chị Quỳnh): quy định chuyển tiếp, rủi ro và mức phạt, trích nguyên văn (hoặc lý do chưa trích).
  const chu = (x, toiDa) => typeof x === 'string' && x.trim() && x.length <= toiDa;
  ok(Array.isArray(n.chuyen) && n.chuyen.length > 0 && n.chuyen.every((x) => chu(x, 900)) && trung(n.chuyen).length === 0, `${n.so}: có quy định chuyển tiếp (1 đến n ý, mỗi ý ≤ 900 ký tự, không trùng)`);
  ok(Array.isArray(n.phat) && n.phat.length > 0 && n.phat.every((r) => r && MUC[r.muc] && chu(r.rui, 500) && chu(r.phat, 900) && chu(r.cite, 300) && ['goc', 'xn'].includes(r.chk)
    && (r.xn === undefined || chu(r.xn, 500)) && (r.nguon === undefined || (Array.isArray(r.nguon) && r.nguon.length > 0 && r.nguon.every((l) => linkTot(l[1]))))), `${n.so}: có rủi ro và mức phạt đúng dạng (mức, rủi ro, hậu quả, căn cứ, chk goc/xn, link nguồn nhà nước)`);
  ok(trung(n.phat.map((r) => r.rui)).length === 0, `${n.so}: rủi ro không trùng trong thẻ`);
  ok(n.phat.every((r) => r.chk !== 'xn' || r.xn || /AI chưa|AI áp|không nêu|không đặt|không có|Chưa đọc|chưa đọc/.test(r.phat)), `${n.so}: dòng chưa đối chiếu bản gốc phải nói rõ chưa đọc hoặc cần xác nhận gì`);
  ok(!n.phat.some((r) => /\d[\d.]*\s*(triệu|đồng)/.test(r.phat) && !r.cite.includes('Nghị định 125')), `${n.so}: số tiền phạt (triệu, đồng) chỉ xuất hiện khi dòng dẫn Nghị định 125/2020 (nghị định xử phạt đã đối chiếu), còn lại chỉ ghi "chưa đọc"`);
  const coTrich = Array.isArray(n.trich) && n.trich.length > 0;
  ok(coTrich !== Boolean(n.trichGhi), `${n.so}: có trích nguyên văn HOẶC có trichGhi giải thích vì sao chưa trích, không cả hai, không thiếu cả hai`);
  if (coTrich) ok(n.trich.every((t) => t && chu(t.cite, 200) && chu(t.quote, 1100) && Object.keys(t).sort().join() === 'cite,quote') && trung(n.trich.map((t) => t.cite)).length === 0, `${n.so}: mỗi đoạn trích chỉ có cite + quote (không lộ tên tệp nguồn), không trùng cite`);
  else ok(chu(n.trichGhi, 300) && /ảnh quét|chưa đọc|chưa có lớp chữ/.test(n.trichGhi), `${n.so}: trichGhi nói rõ lý do (bản ảnh quét)`);
  // dữ liệu tĩnh ai cũng tải được: ba phần này chỉ nói về văn bản, không nhắc hệ thống hay số liệu nội bộ của doanh nghiệp
  const chuaCong = JSON.stringify([n.chuyen, n.phat, n.trich || [], n.trichGhi || '']);
  ok(!/ECO|DMS|ASIA|AsiaInvoice|NPP|Hồ sơ ECO|dua_tren/.test(chuaCong.replace(/Thưởng trưng bày|Giao hàng thưởng cho NPP mà không lập hóa đơn|Phí trưng bày/g, '')), `${n.so}: ba phần pháp lý công khai không nhắc ECO, hệ thống phần mềm hay số liệu nội bộ`);
}
ok(NEWS.some((n) => n.level === 'cao'), 'có ít nhất 1 thẻ mức cao (KPI "Mức cao")');

for (const t of THEMES) {
  ok(t.id.startsWith('cd-'), `${t.id}: id bắt đầu bằng cd-`);
  ok(trung(t.rows.map((r) => r.cite)).length === 0, `${t.id}: căn cứ (cite) không trùng — dùng làm key`);
  for (const r of t.rows) {
    ok(['goc', 'xn'].includes(r.chk), `${t.id} / ${r.cite}: chk goc|xn`);
    ok(r.chk !== 'xn' || r.xn, `${t.id} / ${r.cite}: dòng "Cần xác nhận" phải nói rõ chỗ chưa chắc`);
    ok((r.nguon || []).every((l) => linkTot(l[1])), `${t.id} / ${r.cite}: link nguồn`);
  }
  // Trang tổng hợp 5 phần (góp ý chị Quỳnh, điểm 3): ct (checklist chứng từ) + rr (rủi ro và mức phạt) + ls (lịch sử thay đổi) đi cùng nhau; xl (cách xếp loại) tuỳ chọn.
  // Phần "ECO áp dụng thế nào" KHÔNG có trường ở đây: nó dùng hồ sơ nội bộ nên chỉ đi qua API có đăng nhập (dữ liệu tĩnh này ai cũng tải được).
  const nam = ['ct', 'rr', 'ls'].filter((k) => t[k] !== undefined);
  ok(nam.length === 0 || nam.length === 3, `${t.id}: ct, rr, ls phải có đủ cả ba hoặc không có cái nào (trang 5 phần)`);
  const ngayKhoa = (s) => { const m = NGAY.exec(s || ''); return m ? `${m[3]}${m[2]}${m[1]}` : ''; };
  const chkOk = (x, ten) => {
    ok(['goc', 'xn'].includes(x.chk), `${ten}: chk goc|xn`);
    ok(x.chk !== 'xn' || (typeof x.xn === 'string' && x.xn.trim()), `${ten}: dòng "Cần xác nhận" phải nói rõ chỗ chưa chắc`);
    ok((x.nguon || []).every((l) => linkTot(l[1])), `${ten}: link nguồn`);
    ok(x.chk !== 'goc' || (x.nguon || []).length > 0, `${ten}: dòng đã đối chiếu bản gốc phải có link bản gốc`);
  };
  if (t.xl !== undefined) {
    ok(Array.isArray(t.xl.cot) && t.xl.cot.length >= 2 && t.xl.cot.every((c) => typeof c === 'string' && c.trim()), `${t.id}: xl.cot là danh sách cột có chữ`);
    ok(Array.isArray(t.xl.bang) && t.xl.bang.length >= 2, `${t.id}: xl.bang có ít nhất 2 cách xếp loại`);
    ok(t.xl.bang.every((r) => Array.isArray(r) && r.length === t.xl.cot.length && r.every((c) => typeof c === 'string' && c.trim())), `${t.id}: xl.bang: mỗi dòng đủ cột, ô nào cũng có chữ`);
    ok(trung(t.xl.bang.map((r) => r[0])).length === 0, `${t.id}: xl.bang: tên cách xếp loại (cột đầu) không trùng, dùng làm key`);
    ok(typeof t.xl.xn === 'string' && t.xl.xn.trim(), `${t.id}: xl phải có ghi chú xn (cách xếp loại là AI suy ra từ nhiều văn bản, cần người xác nhận)`);
  }
  if (nam.length === 3) {
    ok(Array.isArray(t.ct) && t.ct.length > 0 && t.ct.every((c) => c && MA_VIEC.test(c.id || '') && typeof c.text === 'string' && c.text.trim() && (c.cite === undefined || (typeof c.cite === 'string' && c.cite.trim()))), `${t.id}: ct: mỗi mục có id dạng slug, text; cite (nếu có) là chữ`);
    ok(trung(t.ct.map((c) => c.id)).length === 0, `${t.id}: ct: id không trùng`);
    ok(Array.isArray(t.rr) && t.rr.length > 0, `${t.id}: rr không rỗng`);
    ok(trung(t.rr.map((r) => r.id)).length === 0, `${t.id}: rr: id không trùng`);
    for (const r of t.rr) {
      const ten = `${t.id} / rủi ro ${r.id}`;
      ok(MA_VIEC.test(r.id || '') && ['cao', 'vua', 'thap'].includes(r.muc), `${ten}: id slug, mức cao|vua|thap`);
      ok(typeof r.rui === 'string' && r.rui.trim() && typeof r.phat === 'string' && r.phat.trim() && typeof r.cite === 'string' && r.cite.trim(), `${ten}: có rui, phat, cite`);
      chkOk(r, ten);
    }
    ok(Array.isArray(t.ls) && t.ls.length > 0, `${t.id}: ls không rỗng`);
    ok(trung(t.ls.map((x) => `${x.ngay}-${x.vb}`)).length === 0, `${t.id}: ls: (ngày, văn bản) không trùng, dùng làm key`);
    ok(t.ls.every((x, i, a) => i === 0 || ngayKhoa(a[i - 1].ngay) <= ngayKhoa(x.ngay)), `${t.id}: ls xếp theo thứ tự thời gian (cũ đến mới)`);
    for (const x of t.ls) {
      const ten = `${t.id} / lịch sử ${x.ngay} ${x.vb}`;
      ok(ngayHopLe(x.ngay) && typeof x.vb === 'string' && x.vb.trim() && typeof x.noi === 'string' && x.noi.trim(), `${ten}: ngày hợp lệ, có vb và noi`);
      chkOk(x, ten);
    }
  }
}

// Cả 5 chủ đề đều là trang 5 phần (3 chủ đề cũ đã đổi sang cùng khuôn với hai chủ đề Trưng bày): không còn chủ đề chỉ có bảng quy định.
ok(THEMES.length >= 5 && THEMES.every((t) => Array.isArray(t.ct) && Array.isArray(t.rr) && Array.isArray(t.ls)), `mọi chủ đề (${THEMES.map((t) => t.id).join(', ')}) đều có ct, rr, ls: trang 5 phần`);
// Mảng của chủ đề: không ghi area là Thuế (chủ đề viết trước khi có mảng Nhân sự); chủ đề mảng Nhân sự ghi area: "nhansu".
ok(THEMES.every((t) => t.area === undefined || ['thue', 'nhansu'].includes(t.area)), 'mọi chủ đề có mảng hợp lệ (không ghi area = thue; area chỉ là thue hoặc nhansu)');
ok(['cd-khuyen-mai', 'cd-chiet-khau', 'cd-bieu-tang', 'cd-thuong-trung-bay', 'cd-phi-trung-bay'].every((id) => THEMES.some((t) => t.id === id && (!t.area || t.area === 'thue'))), 'năm chủ đề Thuế vẫn thuộc mảng Thuế');
ok(['cd-luong-toi-thieu', 'cd-tncn-tien-luong', 'cd-hop-dong-dich-vu'].every((id) => THEMES.some((t) => t.id === id && t.area === 'nhansu')) && THEMES.filter((t) => t.area === 'nhansu').length === 3, 'ba chủ đề Nhân sự (lương tối thiểu vùng, TNCN từ tiền lương, hợp đồng dịch vụ) đều ghi area: "nhansu"');
ok(THEMES.filter((t) => t.area === 'nhansu').every((t) => t.id.startsWith('cd-') && Array.isArray(t.rows) && t.rows.length >= 8 && t.ct.length >= 5 && t.rr.length >= 4 && t.ls.length >= 5), 'chủ đề Nhân sự đủ cỡ: rows ≥ 8, ct ≥ 5, rr ≥ 4, ls ≥ 5');
// Dòng rủi ro nói số tiền phạt (triệu, đồng) chỉ khi dẫn nghị định xử phạt đã đối chiếu (Nghị định 125/2020, 98/2020) hoặc luật nêu rõ; không tự nêu số tiền ở chỗ khác.
for (const t of THEMES) for (const r of t.rr || []) {
  if (/\d[\d.]*\s*(triệu|đồng)/.test(r.phat)) ok(/Nghị định 125\/2020|Nghị định 98\/2020|Nghị định 283\/2026|Luật Xử lý vi phạm|Luật Thương mại|Nghị định 81|Nghị định 320|Nghị định 181/.test(`${r.phat} ${r.cite}`), `${t.id} / ${r.id}: số tiền trong mức phạt phải đi kèm căn cứ văn bản xử phạt hoặc luật`);
}

for (const m of MOC) {
  ok(/^\d{4}-\d{2}-\d{2}$/.test(m.iso) && !Number.isNaN(Date.parse(m.iso)), `mốc ${m.title}: ngày iso`);
  ok(AREAS[m.area] && m.nhan, `mốc ${m.title}: có mảng + nhãn`);
  ok(linkTot(m.src[1]), `mốc ${m.title}: link`);
}

// Chữ giao diện không dùng giọng "em" (người đọc là kế toán Cozy, không phải Sếp): mọi câu của AI viết là "AI …".
const nguon = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'duLieu.mjs'), 'utf8');
// Tiêu đề văn bản có chữ "em" đúng nghĩa (trẻ em, anh em, chị em, em bé, con em) không phải giọng "em": bỏ ra trước khi soát.
const nguonSach = nguon.replace(/(trẻ|anh|chị|con) em/gi, '$1_em').replace(/em bé/gi, 'em_bé');
const em = nguonSach.match(/(^|[\s,.("“])[Ee]m[\s,.)]/m);
ok(!em, 'duLieu.mjs không dùng giọng "em"' + (em ? ' (gặp: ' + em[0].trim() + ')' : ''));

// Vệ sinh nguồn: không ký tự vô hình / điều khoản thô (Write/Edit từng làm dính NBSP, ZWSP). So theo MÃ ký tự, không viết
// dấu thoát u trong tệp (công cụ ghi tệp giải mã chúng thành ký tự thật).
const VO_HINH = new Set([0xA0, 0x2028, 0x2029, 0xFEFF, 0x7F, 0xAD, 0x61C, 0x180E]);
// Vô hình, ĐỔI CHIỀU CHỮ (kiểu tấn công "Trojan Source" làm mã đọc khác mã chạy) và cách ly chiều chữ.
const DAI_VO_HINH = [[0x200B, 0x200F], [0x202A, 0x202E], [0x2060, 0x2064], [0x2066, 0x2069]];
const xauKiTu = (t) => { for (const ch of t) { const c = ch.codePointAt(0); if (VO_HINH.has(c) || DAI_VO_HINH.some(([a, b]) => c >= a && c <= b)) return c; if ((c < 32 && c !== 9 && c !== 10 && c !== 13)) return c; } return 0; };
const thuMuc = dirname(fileURLToPath(import.meta.url));
for (const [tm, f] of [thuMuc, join(thuMuc, 'maychu')].flatMap((d) => readdirSync(d).filter((x) => /\.(m?js)$/.test(x)).map((x) => [d, x]))) {
  const c = xauKiTu(readFileSync(join(tm, f), "utf8"));
  ok(c === 0, (tm === thuMuc ? '' : 'maychu/') + f + ": không ký tự vô hình / điều khiển thô" + (c ? " (mã " + c.toString(16) + ")" : ""));
}

// Sổ mã việc: mã ĐÃ DÙNG phải còn đúng nghĩa. Đổi tên, xoá, lật việc thành ghi chú, hoán đổi hay DÙNG LẠI mã cho việc khác đều làm trạng thái đã lưu
// (người phụ trách, hạn) gắn nhầm hoặc thành mồ côi. Việc mới → thêm một dòng vào SO_MA (loại + 24 ký tự đầu của chữ). Bỏ hẳn một việc → chuyển mã sang
// DA_BO kèm lý do; mã trong DA_BO không được xuất hiện lại. Sửa chữ phần ĐẦU của việc → cập nhật 24 ký tự đầu ở đây (cố ý: đổi nghĩa thì đổi mã).
const SO_MA = {
  "nd-399-2026/tra-vung": ["viec", "Tra Phụ lục (10 trang, d"],
  "nd-399-2026/ra-bang-luong": ["viec", "Rà bảng lương: ai đang t"],
  "nd-399-2026/ra-hop-dong": ["viec", "Trước 01/01/2027 rà hợp "],
  "nd-399-2026/xem-khoan-gan-luong": ["viec", "Chị Quỳnh và Dương Hà cù"],
  "nd-424-2026/kiem-muc-dang-dong": ["viec", "Hỏi người làm lương: Coz"],
  "nd-424-2026/doi-muc-tu-thang-02-2027": ["viec", "Từ tiền đóng tháng 02/20"],
  "nd-424-2026/nhac-doi-lai-2028": ["ghichu", "Ghi lịch đổi lại 0,5% từ"],
  "nd-398-2026/xac-nhan-doanh-thu": ["viec", "Chị Quỳnh xác nhận doanh"],
  "nd-398-2026/ra-khoan-tra-ca-nhan": ["viec", "Rà các khoản Cozy trả ch"],
  "nd-398-2026/hoi-cuc-thue-doanh-thu-10-ty": ["viec", "Hỏi Cục Thuế hoặc chờ hư"],
  "cv-7888/lap-bang-ma-sp": ["viec", "Nếu Cozy đang xuất hóa đ"],
  "cv-7888/nho-han-31-12": ["ghichu", "Nhớ rằng chính sách giảm"],
  "nq-44-2026/hoi-nhan-su-hdld-dien-tu": ["viec", "Hỏi bộ phận nhân sự (Dươ"],
  "nq-44-2026/hoi-nha-cung-cap": ["viec", "Nếu có: hỏi nhà cung cấp"],
  "nq-44-2026/chi-ky-giay": ["ghichu", "Nếu Cozy chỉ ký hợp đồng"],
  "tt-27-2026-bnv/lap-ds-cong-viec-nghiem-ngat": ["viec", "Nhờ nhân sự lập danh sác"],
  "tt-27-2026-bnv/moc-01-01-2027": ["ghichu", "Mốc cần xong: 01/01/2027"],
  "nq-45-2026/khong-truc-tiep": ["ghichu", "Không trực tiếp: Cozy kh"],
  "cv-7839/khong-ap-dung": ["ghichu", "Không áp dụng cho Cozy n"],
  "cv-7839/luu-y-dieu-10-tt-91": ["ghichu", "Chỉ lưu ý công văn viện "],
  "cv-8332/kiem-hoa-don-nong-san": ["viec", "Chỉ cần xem nếu Cozy mua"],
  "cv-7813/kiem-ktpvdc": ["viec", "Chỉ cần xem nếu Cozy có "],
  "tt-166-2026/khong-lam-gi": ["ghichu", "Không phải làm gì cụ thể"],
  "tt-158-2026/khong-lam-gi": ["ghichu", "Không phải làm gì cụ thể"],
  "nq-353-2026/doc-muc-tai-chinh-lao-dong": ["viec", "Chưa có việc cụ thể. Ngư"],
};
const DA_BO = {};
{
  const hien = {};
  for (const n of NEWS) for (const v of n.viec) hien[`${n.id}/${v.id}`] = [v.note ? 'ghichu' : 'viec', v.text.slice(0, 24)];
  for (const [k, [loai, dau]] of Object.entries(SO_MA)) {
    ok(hien[k] !== undefined, `sổ mã: ${k} còn trong dữ liệu (đổi tên hoặc xoá thì chuyển mã sang DA_BO kèm lý do)`);
    ok(hien[k] === undefined || (hien[k][0] === loai && hien[k][1] === dau), `sổ mã: ${k} vẫn là "${loai}" bắt đầu bằng "${dau}" (đổi nghĩa, hoán đổi hay dùng lại mã là gán nhầm người)`);
  }
  for (const k of Object.keys(hien)) ok(SO_MA[k] !== undefined, `sổ mã: ${k} là mã MỚI, thêm vào SO_MA`);
  for (const k of Object.keys(DA_BO)) ok(hien[k] === undefined && SO_MA[k] === undefined, `sổ mã: ${k} đã bỏ (${DA_BO[k]}), không được dùng lại`);
}

// scripts/ và pages/api: scripts/kiem-ky-tu-la.js không quét .mjs nên tệp lệnh thử GCS phải được soát ở đây; route .js đã được nó quét, soát lại cho chắc.
const goc = join(thuMuc, '..', '..');
// 3 tệp lệnh vận hành (nạp vào kho thật) CHỈ có trên web Cozy, repo cozy-phapluat không chứa: có đủ 3 thì soát cả 3; không có tệp nào thì chỉ soát 6 route; có lẻ 1–2 tệp là LỖI.
const tepLenh = ['phapluat-thu-gcs-that.mjs', 'phapluat-nap-ho-so-eco.mjs', 'phapluat-nap-ap-dung-eco.mjs'].map((x) => join(goc, 'scripts', x)).filter((f) => existsSync(f));
const lenhVaRoute = [...tepLenh, ...readdirSync(join(goc, 'pages', 'api', 'phapluat')).map((x) => join(goc, 'pages', 'api', 'phapluat', x))];
ok(lenhVaRoute.length === (tepLenh.length === 0 ? 6 : 9), `có ${tepLenh.length === 0 ? 'KHÔNG tệp lệnh nào (repo cozy-phapluat)' : '3 tệp lệnh (thử GCS, nạp Hồ sơ ECO, nạp Áp dụng cho ECO)'} + 6 route (trangthai, viec, duyet, quet, hoso, apdung) để soát ký tự lạ (${lenhVaRoute.length})`);
for (const f of lenhVaRoute) {
  const c = xauKiTu(readFileSync(f, "utf8"));
  ok(c === 0, f.slice(goc.length + 1).replace(/\\/g, '/') + ": không ký tự vô hình / điều khiển thô" + (c ? " (mã " + c.toString(16) + ")" : ""));
}

console.log(`${dat} đạt, ${sai} sai`);
if (sai) process.exit(1);
