// Bộ kiểm phần LƯU THẬT của tab ⚖️ Pháp luật (máy chủ): chạy `node lib/phapluat/maychu/test.mjs` hoặc `npm run kiem-phapluat`.
// Không chạm mạng. Nơi lưu GCS được kiểm bằng bản giả CÙNG BỀ MẶT với thư viện thật (bucket().file().getMetadata/download/save, mã lỗi
// 404/412 trên thuộc tính code) — bản giả không thay được lần thử trên GCS thật (xem ghi chú PR), nó chỉ giữ cho logic so khớp generation
// không hỏng âm thầm.
import { readFileSync, existsSync, writeFileSync, unlinkSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';
import { NEWS } from '../duLieu.mjs';
import { bamThe, bamChuoi } from '../bam.mjs';
import { lamSachTen, ngayHopLe, kiemViec, kiemDuyet, dsViecThat, TRANG_THAI } from './kiemTra.mjs';
import { chuanHoaDoc, docRong, apDungViec, chieuRa, ngayVN, TOI_DA_NHAT_KY, TOI_DA_LS } from './trangThai.mjs';
import { suaDoc, xuLyDoc, xuLyViec, xuLyDuyet, XungDot, LAN_THU_TOI_DA } from './xuLy.mjs';
import { taoKhoBoNho } from './khoBoNho.mjs';
import { taoKhoGcs } from './khoGcs.mjs';
import { layKho, treNhoMs, tuyChonStorage } from './kho.mjs';
import { chan415, phanHoiLoi } from './loi.mjs';
import { lamSachBaoCaoQuet, urlVbpl, chuSach as chuSachQuet, GIO_QUA_HAN, DUONG_BAO_CAO, KHOA_NHIP, PHIEN_BAO_CAO, TOI_DA_MUC } from './quetBaoCao.mjs';
import { xuLyQuet } from './xuLyQuet.mjs';
import { lamSachHoSo, xuLyHoSo, DUONG_HO_SO, TOI_DA_PHAN as TOI_DA_PHAN_HS, TOI_DA_MUC as TOI_DA_MUC_HS } from './hoSo.mjs';
import { lamSachApDung, xuLyApDung, kiemCheoApDung, chuBiCat, DUONG_AP_DUNG, MUC_AP_DUNG, HE_THONG, TOI_DA_MUC_AD, TOI_DA_LY, TOI_DA_DUA_TREN, TOI_DA_XN_AD, TOI_DA_HD } from './apDung.mjs';
import * as may from '../../../worker-mac/quet-phap-luat.mjs';

let sai = 0; let dat = 0;
const ok = (dk, ten) => { if (dk) dat += 1; else { sai += 1; console.error(`  ✗ ${ten}`); } };
const J = (x) => JSON.stringify(x);
const AI = { email: 'quynh@cozy.test', ten: 'Quỳnh' };
const AI2 = { email: 'ha@cozy.test', ten: 'Hà' };
const BAY = new Date('2026-11-11T20:00:00.000Z'); // 03:00 ngày 12/11 giờ Việt Nam
const HASH = (id, news = NEWS) => bamThe(news.find((n) => n.id === id)); // dấu vân tay của phiếu NGƯỜI DUYỆT ĐANG ĐỌC (giao diện gửi lên)

console.log('kiem-phapluat (luu that, may chu)');

// ── lamSachTen / ngayHopLe ──────────────────────────────────────────────────────────────────────────────────────────────────────────
ok(lamSachTen('  Chị   Quỳnh ') === 'Chị Quỳnh', 'lamSachTen: cắt hai đầu, gộp khoảng trắng');
ok(lamSachTen(`A${String.fromCodePoint(0x200b)}B${String.fromCodePoint(0x202e)}C${String.fromCodePoint(0)}D`) === 'ABCD', 'lamSachTen: bỏ ký tự vô hình, đổi chiều chữ, NUL');
ok(lamSachTen(`Dương${String.fromCodePoint(0xa0)}Hà\tX\nY`) === 'Dương Hà X Y', 'lamSachTen: NBSP/tab/xuống dòng thành khoảng trắng');
ok(lamSachTen(`Cho${String.fromCodePoint(0x301)}`) === lamSachTen(`Ch${String.fromCodePoint(0xf3)}`), 'lamSachTen: chuẩn NFC (chữ ghép và chữ dựng sẵn thành một)');
ok(lamSachTen(5) === null && lamSachTen(null) === null && lamSachTen({}) === null, 'lamSachTen: không phải chữ → null');
ok(lamSachTen('x'.repeat(401)) === null, 'lamSachTen: dài bất thường (>400) → null, không duyệt từng ký tự');
ok(lamSachTen('   ') === '', 'lamSachTen: toàn khoảng trắng → rỗng (= bỏ giao)');
{
  // Phủ từng dải ký tự bị bỏ (trước đây chỉ thử 3 mã): điều khiển, vô hình, đổi chiều chữ, cách ly chiều chữ, thẻ, bộ chọn biến thể...
  const cp = (...a) => String.fromCodePoint(...a);
  ok(lamSachTen(cp(0x3164)) === '' && lamSachTen(`${cp(0x2800)}${cp(0x115f)}${cp(0x1160)}${cp(0xffa0)}`) === '', 'lamSachTen: tên chỉ gồm ký tự trông như trống (Hangul độn, ô chấm nổi trống) → rỗng');
  ok(lamSachTen(`A${cp(0xad)}B${cp(0x61c)}C${cp(0x2066)}D${cp(0xfe0f)}E${cp(0xe0041)}F${cp(0x2060)}G${cp(0x180e)}H${cp(0x7f)}I${cp(0x85)}J`) === 'ABCDEFGHIJ',
    'lamSachTen: bỏ gạch nối mềm, dấu chữ Ả Rập, cách ly chiều chữ, bộ chọn biến thể, ký tự thẻ, nối từ, DEL, điều khiển C1');
  ok(lamSachTen(`Hà${cp(0x34f)}`) === 'Hà' && lamSachTen(`${cp(0x301)}${cp(0x301)}`) === '', 'lamSachTen: dấu nối chữ ghép bị bỏ; toàn dấu phụ → rỗng');
  ok(lamSachTen('???') === '' && lamSachTen('--') === '' && lamSachTen('5') === '5' && lamSachTen('Ng. văn A') === 'Ng. văn A', 'lamSachTen: không có chữ/số nhìn thấy được thì rỗng; có chữ hoặc số thì giữ nguyên dấu câu');
  ok(lamSachTen(`A${cp(0x2003)}${cp(0x3000)}B`) === 'A B', 'lamSachTen: khoảng trắng Unicode (em space, khoảng trắng CJK) thành một dấu cách');
  ok(lamSachTen(`${cp(0xd800)}x`) === 'x', 'lamSachTen: nửa thay thế lẻ bị bỏ');
  ok(lamSachTen('Nguyễn Văn Á') === 'Nguyễn Văn Á' && lamSachTen('李 小龍') === '李 小龍', 'lamSachTen: tên tiếng Việt và chữ Hán nguyên vẹn');
}
for (const s of ['2026-12-15', '2020-01-01', '2100-12-31', '2028-02-29']) ok(ngayHopLe(s), `ngayHopLe ${s}`);
for (const s of ['2026-02-30', '2026-13-01', '2026-1-1', '2019-12-31', '2101-01-01', '2026-12-31T00:00', '15/12/2026', '', null, 20261215, '2027-02-29',
  'x2026-12-15', '2026-12-15 ', ' 2026-12-15', '2026-12-15\n', '2026-12-150']) {
  ok(!ngayHopLe(s), `ngayHopLe từ chối ${J(s)}`);
}

// ── Dấu vân tay (bam.mjs): đã LƯU lâu dài trong tệp, nên đổi thuật toán hoặc phạm vi băm là làm lệch mọi dấu duyệt đã có ──────────────────
ok(bamChuoi('') === '811c9dc5' && bamChuoi('a') === 'e40c292c' && bamChuoi('b') === 'e70c2de5' && bamChuoi('foobar') === 'bf9cf968', 'bamChuoi: đúng vector chuẩn FNV-1a 32 bit');
{
  const goc = NEWS[0];
  const h0 = bamThe(goc);
  ok(h0 === bamChuoi(JSON.stringify(goc)) && bamThe(JSON.parse(JSON.stringify(goc))) === h0, 'bamThe = bamChuoi(JSON.stringify(thẻ)), ổn định qua JSON');
  for (const k of Object.keys(goc)) {
    const gt = goc[k];
    const doi = { ...goc, [k]: typeof gt === 'string' ? `${gt}x` : Array.isArray(gt) ? [...gt, 'x'] : (gt && typeof gt === 'object') ? { ...gt, them: 'x' } : 'x' };
    ok(bamThe(doi) !== h0, `bamThe: sửa trường "${k}" làm đổi dấu vân tay (phạm vi băm phủ cả thẻ)`);
  }
  ok(NEWS.every((n, i) => NEWS.every((m, j) => i === j || bamThe(n) !== bamThe(m))), 'bamThe: 12 thẻ có 12 dấu vân tay khác nhau');
}

// ── Dữ liệu thật: mã việc, khoá, vòng đi-về ─────────────────────────────────────────────────────────────────────────────────────────
const THAT = dsViecThat();
ok(THAT.length >= 10, `có việc thật để giao (${THAT.length})`);
ok(new Set(THAT.map((x) => x.khoa)).size === THAT.length, 'mọi khoá "<thẻ>/<việc>" của việc thật là duy nhất');
ok(THAT.every((x) => !NEWS.find((n) => n.id === x.the).viec.find((v) => v.id === x.viec).note), 'dsViecThat không lẫn ghi chú');
{
  // Vòng đi-về với DỮ LIỆU THẬT: mỗi việc thật ghi được và đọc lại được. Bắt đúng lỗi "mã việc sai dạng nên chuanHoaDoc lặng lẽ bỏ".
  const kho = taoKhoBoNho();
  for (const x of THAT) {
    const r = await xuLyViec({ kho, ai: AI, body: { the: x.the, viec: x.viec, tt: 'dang' }, bay: BAY });
    ok(r.status === 200, `ghi được ${x.khoa}`);
  }
  const g = await xuLyDoc({ kho });
  ok(Object.keys(g.json.viec).length === THAT.length && THAT.every((x) => g.json.viec[x.khoa] && g.json.viec[x.khoa].tt === 'dang'), 'đọc lại đủ mọi việc thật vừa ghi');
  for (const n of NEWS) {
    const r = await xuLyDuyet({ kho, ai: AI, body: { the: n.id, duyet: true, hash: HASH(n.id) }, bay: BAY });
    ok(r.status === 200, `duyệt được ${n.id}`);
  }
  const g2 = await xuLyDoc({ kho });
  ok(NEWS.every((n) => g2.json.phieu[n.id] && g2.json.phieu[n.id].duyet.hash === bamThe(n)), 'đọc lại đủ dấu duyệt của mọi phiếu thật, đúng dấu vân tay');
}

// ── kiemViec / kiemDuyet ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const V1 = THAT[0];
const ghiChu = NEWS.flatMap((n) => n.viec.filter((v) => v.note).map((v) => ({ the: n.id, viec: v.id })))[0];
ok(kiemViec({ the: V1.the, viec: V1.viec, nguoi: ' Hà ', han: '2026-12-15', tt: 'xong' }).patch.nguoi === 'Hà', 'kiemViec: hợp lệ, tên được làm sạch');
ok(kiemViec({ the: V1.the, viec: V1.viec, nguoi: '', han: '' }).patch.han === '', 'kiemViec: nguoi/han rỗng được nhận (= xoá)');
for (const [ten, b] of [
  ['không phải đối tượng', 'x'], ['mảng', []], ['null', null],
  ['thiếu mã việc', { the: V1.the }], ['thẻ không có', { the: 'khong-co', viec: V1.viec, tt: 'xong' }],
  ['việc không có', { the: V1.the, viec: 'khong-co', tt: 'xong' }], ['việc là ghi chú', { ...ghiChu, tt: 'xong' }],
  ['không có gì để lưu', { the: V1.the, viec: V1.viec }],
  ['trường lạ', { the: V1.the, viec: V1.viec, tt: 'xong', admin: true }],
  ['trường __proto__', JSON.parse(`{"the":"${V1.the}","viec":"${V1.viec}","tt":"xong","__proto__":{"x":1}}`)],
  ['trạng thái lạ', { the: V1.the, viec: V1.viec, tt: 'huy' }], ['trạng thái kiểu số', { the: V1.the, viec: V1.viec, tt: 1 }],
  ['hạn sai ngày', { the: V1.the, viec: V1.viec, han: '2026-02-30' }], ['hạn kiểu số', { the: V1.the, viec: V1.viec, han: 20261215 }],
  ['tên quá 60', { the: V1.the, viec: V1.viec, nguoi: 'a'.repeat(61) }], ['tên là số', { the: V1.the, viec: V1.viec, nguoi: 7 }],
  ['mã là mảng', { the: [V1.the], viec: V1.viec, tt: 'xong' }],
]) ok(kiemViec(b).loi, `kiemViec từ chối: ${ten}`);
ok(kiemViec({ the: V1.the, viec: V1.viec, nguoi: 'a'.repeat(60) }).patch, 'kiemViec: tên đúng 60 ký tự được nhận');
ok(TRANG_THAI.every((t) => kiemViec({ the: V1.the, viec: V1.viec, tt: t }).patch.tt === t), 'kiemViec: nhận đủ 4 trạng thái');
ok(kiemDuyet({ the: V1.the, duyet: true, hash: HASH(V1.the) }).duyet === true && kiemDuyet({ the: V1.the, duyet: true, hash: HASH(V1.the) }).hash === HASH(V1.the), 'kiemDuyet: duyệt kèm dấu vân tay');
ok(kiemDuyet({ the: V1.the, duyet: false }).duyet === false, 'kiemDuyet: bỏ duyệt không cần dấu vân tay');
for (const b of [
  null, 'x', { the: V1.the }, { the: V1.the, duyet: 'true', hash: HASH(V1.the) }, { the: V1.the, duyet: 1, hash: HASH(V1.the) }, { the: 'khong-co', duyet: true, hash: 'abcdef01' },
  { the: V1.the, duyet: true, hash: HASH(V1.the), ten: 'Giả' },
  { the: V1.the, duyet: true }, // thiếu dấu vân tay: không biết người duyệt đang đọc bản nào
  { the: V1.the, duyet: true, hash: 'XYZ' }, { the: V1.the, duyet: true, hash: 12345678 }, { the: V1.the, duyet: true, hash: 'ABCDEF01' }, { the: V1.the, duyet: false, hash: 5 },
]) {
  ok(kiemDuyet(b).loi, `kiemDuyet từ chối ${J(b)}`);
}

// ── chuanHoaDoc: không tin tệp ──────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  const tho = JSON.parse(`{"v":1,"viec":{"__proto__":{"tt":"dang"},"a/b":{"tt":"evil","nguoi":"${'x'.repeat(61)}","han":"2026-02-30"},"nd-399-2026/tra-vung":{"tt":"dang","nguoi":"Hà","han":"2026-12-15","luc":"2026-11-12T00:00:00.000Z","boi":"x@y","boiTen":"Hà","la":1},"BAD KEY":{"tt":"dang"}},"phieu":{"nd-399-2026":{"duyet":{"ten":"Quỳnh","email":"q@y","ngay":"2026-11-12","luc":"x","hash":"abcdef01"}},"x":{"duyet":{"ten":"Q","ngay":"hom-nay","hash":"zz"}}},"nhatKy":[1,"x",{"a":1}]}`);
  const d = chuanHoaDoc(tho);
  ok(Object.keys(d.viec).sort().join() === 'a/b,nd-399-2026/tra-vung', `chuanHoaDoc: giữ khoá đúng dạng, bỏ __proto__ và khoá lạ (${Object.keys(d.viec)})`);
  ok(J(d.viec['a/b']) === '{}', 'chuanHoaDoc: trạng thái lạ, tên >60, ngày sai đều bị bỏ');
  ok(d.viec['nd-399-2026/tra-vung'].la === undefined && d.viec['nd-399-2026/tra-vung'].tt === 'dang', 'chuanHoaDoc: bỏ trường lạ, giữ trường biết');
  ok(Object.keys(d.phieu).join() === 'nd-399-2026', 'chuanHoaDoc: bỏ dấu duyệt sai ngày/hash');
  ok(d.nhatKy.length === 1, 'chuanHoaDoc: nhật ký chỉ giữ đối tượng');
  // Khoá __proto__ trong JSON là thuộc tính RIÊNG; nếu mã gán d.viec['__proto__'] = ... thì nguyên mẫu của d.viec bị đổi (tt 'dang' thành thừa hưởng).
  ok(d.viec.tt === undefined && Object.getPrototypeOf(d.viec) === Object.prototype && ({}).tt === undefined, 'chuanHoaDoc: khoá __proto__ không đổi nguyên mẫu, không ô nhiễm Object.prototype');
  // Chưa có tệp (null/undefined) → rỗng. JSON đúng cú pháp nhưng SAI DẠNG, hoặc thuộc phiên bản mới hơn → NÉM (không coi là rỗng rồi ghi đè).
  for (const x of [null, undefined]) ok(J(chuanHoaDoc(x)) === J(docRong()), `chuanHoaDoc(${J(x)}) → tài liệu rỗng (chưa có tệp)`);
  for (const x of [5, 'x', [], true]) {
    let nem = null;
    try { chuanHoaDoc(x); } catch (e) { nem = e; }
    ok(nem && /sai dạng/.test(nem.message), `chuanHoaDoc(${J(x)}) → NÉM (tệp sai dạng không bị coi là rỗng)`);
  }
  let nemMoi = null;
  try { chuanHoaDoc({ v: 2, viec: {}, phieu: {}, nhatKy: [] }); } catch (e) { nemMoi = e; }
  ok(nemMoi && /phiên bản mới hơn/.test(nemMoi.message), 'chuanHoaDoc: tài liệu v2 → NÉM (bản mã cũ không ghi đè bản mới khi triển khai/rollback)');
  ok(J(chuanHoaDoc({})) === J(docRong()) && J(chuanHoaDoc({ v: 1 })) === J(docRong()), 'chuanHoaDoc: {} và {v:1} → rỗng hợp lệ');
}

// ── xuLy trên bộ nhớ ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  const kho = taoKhoBoNho();
  let soGhi = 0;
  const ghiGoc = kho.ghi.bind(kho);
  kho.ghi = async (d, v) => { const r = await ghiGoc(d, v); if (r) soGhi += 1; return r; };

  const g0 = await xuLyDoc({ kho });
  ok(g0.status === 200 && g0.json.ok && g0.json.bat === true && J(g0.json.viec) === '{}' && J(g0.json.phieu) === '{}', 'đọc khi chưa có tệp → rỗng, bat:true');

  const r1 = await xuLyViec({ kho, ai: AI, body: { the: V1.the, viec: V1.viec, nguoi: '  Chị   Quỳnh ', han: '2026-12-15', tt: 'dang' }, bay: BAY });
  ok(r1.status === 200 && r1.json.trang.nguoi === 'Chị Quỳnh' && r1.json.trang.han === '2026-12-15' && r1.json.trang.tt === 'dang', 'ghi lần đầu: tạo tài liệu, trả trạng thái đã lưu');
  ok(r1.json.trang.luc === BAY.toISOString() && r1.json.trang.boiTen === 'Quỳnh', 'ghi: kèm giờ và tên người ghi');
  ok(!J(r1.json).includes(AI.email), 'phản hồi ghi KHÔNG lộ email');
  const r2 = await xuLyViec({ kho, ai: AI2, body: { the: V1.the, viec: V1.viec, tt: 'xong' }, bay: BAY });
  ok(r2.json.trang.nguoi === 'Chị Quỳnh' && r2.json.trang.han === '2026-12-15' && r2.json.trang.tt === 'xong' && r2.json.trang.boiTen === 'Hà', 'sửa một trường: các trường khác giữ nguyên, người ghi cập nhật');
  const truoc = soGhi;
  const r3 = await xuLyViec({ kho, ai: AI2, body: { the: V1.the, viec: V1.viec, tt: 'xong', nguoi: 'Chị Quỳnh' }, bay: BAY });
  ok(r3.status === 200 && soGhi === truoc, 'gửi lại đúng giá trị đang lưu → không ghi gì');
  const r4 = await xuLyViec({ kho, ai: AI, body: { the: V1.the, viec: V1.viec, nguoi: '', han: '', tt: 'chua' }, bay: BAY });
  ok(J(Object.keys(r4.json.trang).sort()) === J(['boiTen', 'luc']), 'đặt về mặc định (rỗng, rỗng, chua) → xoá hẳn các trường');
  const g1 = await xuLyDoc({ kho });
  ok(!J(g1.json).includes('email') && !J(g1.json).includes('nhatKy') && !J(g1.json).includes(AI.email), 'GET không lộ email hay nhật ký');

  // Việc lạ không ghi được, không đổi tệp
  const truoc2 = soGhi;
  for (const b of [{ the: 'khong-co', viec: 'x', tt: 'xong' }, { ...ghiChu, tt: 'xong' }, { the: V1.the, viec: V1.viec, tt: 'huy' }]) {
    const r = await xuLyViec({ kho, ai: AI, body: b, bay: BAY });
    ok(r.status === 400 && r.json.error, `việc không hợp lệ → 400 (${J(b).slice(0, 50)})`);
  }
  ok(soGhi === truoc2, 'yêu cầu không hợp lệ không ghi gì');
  ok((await xuLyViec({ kho, ai: null, body: { the: V1.the, viec: V1.viec, tt: 'xong' }, bay: BAY })).status === 400, 'không có người dùng → 400 (không ghi nặc danh)');
  ok((await xuLyViec({ kho, ai: { email: '', ten: 'X' }, body: { the: V1.the, viec: V1.viec, tt: 'xong' }, bay: BAY })).status === 400, 'email rỗng → 400');

  // Nhật ký: có dòng, bị chặn ở 500
  const { doc: tho } = await kho.doc();
  ok(tho.nhatKy.length === 3 && tho.nhatKy[0].loai === 'viec' && tho.nhatKy[0].boi === AI.email && tho.nhatKy[0].sau.tt === 'dang', `nhật ký ghi từng lần đổi thật (${tho.nhatKy.length} dòng)`);
  for (let i = 0; i < TOI_DA_NHAT_KY + 50; i += 1) {
    await xuLyViec({ kho, ai: AI, body: { the: V1.the, viec: V1.viec, tt: i % 2 ? 'dang' : 'xong' }, bay: BAY });
  }
  const { doc: tho2 } = await kho.doc();
  ok(tho2.nhatKy.length === TOI_DA_NHAT_KY, `nhật ký không vượt ${TOI_DA_NHAT_KY} dòng (${tho2.nhatKy.length})`);
  const cuoiCung = (TOI_DA_NHAT_KY + 49) % 2 ? 'dang' : 'xong';
  ok(tho2.nhatKy[tho2.nhatKy.length - 1].sau.tt === cuoiCung, 'nhật ký giữ dòng MỚI NHẤT khi cắt');
}

// ── Hai người sửa cùng lúc: so khớp phiên bản ───────────────────────────────────────────────────────────────────────────────────────────
{
  const kho = taoKhoBoNho();
  const V2 = THAT[1];
  // Giữa lúc người 1 đọc và ghi, người 2 chen vào ghi một việc KHÁC. Người 1 phải đọc lại và giữ cả hai.
  const ghiGoc = kho.ghi.bind(kho);
  let chen = true;
  kho.ghi = async (d, v) => {
    if (chen) { chen = false; await xuLyViec({ kho: { doc: kho.doc, ghi: ghiGoc }, ai: AI2, body: { the: V2.the, viec: V2.viec, nguoi: 'Hà' }, bay: BAY }); }
    return ghiGoc(d, v);
  };
  const r = await xuLyViec({ kho, ai: AI, body: { the: V1.the, viec: V1.viec, nguoi: 'Quỳnh' }, bay: BAY });
  const g = await xuLyDoc({ kho });
  ok(r.status === 200 && g.json.viec[V1.khoa].nguoi === 'Quỳnh' && g.json.viec[V2.khoa].nguoi === 'Hà', 'hai người sửa hai việc khác nhau cùng lúc: cả hai còn nguyên');

  // Cùng một trường: người ghi sau thắng, nhật ký giữ cả hai
  const kho2 = taoKhoBoNho();
  const ghi2 = kho2.ghi.bind(kho2);
  let chen2 = true;
  kho2.ghi = async (d, v) => {
    if (chen2) { chen2 = false; await xuLyViec({ kho: { doc: kho2.doc, ghi: ghi2 }, ai: AI2, body: { the: V1.the, viec: V1.viec, nguoi: 'Hà' }, bay: BAY }); }
    return ghi2(d, v);
  };
  await xuLyViec({ kho: kho2, ai: AI, body: { the: V1.the, viec: V1.viec, nguoi: 'Quỳnh' }, bay: BAY });
  const { doc } = await kho2.doc();
  ok(doc.viec[V1.khoa].nguoi === 'Quỳnh' && doc.nhatKy.length === 2 && doc.nhatKy[0].sau.nguoi === 'Hà', 'cùng một trường: người ghi sau thắng, nhật ký còn cả hai lần');

  // Luôn trùng: dừng sau đúng LAN_THU_TOI_DA lần, trả 409, không ghi gì
  const kho3 = taoKhoBoNho();
  let lan = 0;
  kho3.ghi = async () => { lan += 1; return false; };
  const r3 = await xuLyViec({ kho: kho3, ai: AI, body: { the: V1.the, viec: V1.viec, tt: 'dang' }, bay: BAY });
  ok(LAN_THU_TOI_DA >= 3 && LAN_THU_TOI_DA <= 8, `số lần thử lại có giới hạn hợp lý (${LAN_THU_TOI_DA})`);
  ok(r3.status === 409 && lan === LAN_THU_TOI_DA && /cùng lưu một lúc/.test(r3.json.error), `luôn trùng → 409 sau đúng ${LAN_THU_TOI_DA} lần thử (đã thử ${lan})`);
  let nem = null;
  try { await suaDoc(kho3, () => ({ thayDoi: true, doc: docRong() })); } catch (e) { nem = e; }
  ok(nem instanceof XungDot, 'suaDoc ném XungDot khi hết lần thử');
  // Lỗi khác (kho hỏng) KHÔNG bị nuốt thành 409
  const khoHong = { doc: async () => { throw new Error('GCS 503'); }, ghi: async () => true };
  let loiKhac = null;
  try { await xuLyViec({ kho: khoHong, ai: AI, body: { the: V1.the, viec: V1.viec, tt: 'dang' }, bay: BAY }); } catch (e) { loiKhac = e; }
  ok(loiKhac && /GCS 503/.test(loiKhac.message), 'lỗi của nơi lưu được ném lên cho route xử lý (không giả làm 409)');

  // Đọc tệp bị ghi đè liên tục (kho.doc ném XungDot): tính là một lần thử, thử lại; khỏi hẳn thì ghi bình thường
  const kho4 = taoKhoBoNho();
  const docGoc = kho4.doc.bind(kho4);
  let nemTiep = 2;
  kho4.doc = async () => { if (nemTiep > 0) { nemTiep -= 1; throw new XungDot(); } return docGoc(); };
  const r4 = await xuLyViec({ kho: kho4, ai: AI, body: { the: V1.the, viec: V1.viec, tt: 'dang' }, bay: BAY });
  ok(r4.status === 200 && nemTiep === 0, 'kho.doc ném XungDot hai lần rồi ổn → suaDoc thử lại và ghi được (không 500)');
  const kho5 = { doc: async () => { throw new XungDot(); }, ghi: async () => true };
  const r5 = await xuLyViec({ kho: kho5, ai: AI, body: { the: V1.the, viec: V1.viec, tt: 'dang' }, bay: BAY });
  ok(r5.status === 409, 'kho.doc luôn ném XungDot → ghi trả 409 (không phải 500)');
  const r6 = await xuLyDoc({ kho: kho5 });
  ok(r6.status === 503 && /thử tải lại/.test(r6.json.error), 'kho.doc luôn ném XungDot → đọc trả 503 kèm câu hướng dẫn (không phải 500)');
}

// ── Ghi ĐÃ thành công nhưng phản hồi bị mất ────────────────────────────────────────────────────────────────────────────────────────────
// Thư viện GCS tự thử lại khi mất phản hồi; lần thử lại gặp 412 vì CHÍNH lần ghi đầu đã đổi generation → kho báo false dù đã ghi.
// Phải đọc lại, thấy thay đổi đã nằm đó, KHÔNG ghi lần hai và nhật ký chỉ có đúng một dòng.
{
  const kho = taoKhoBoNho();
  const ghiGoc = kho.ghi.bind(kho);
  let lan = 0;
  kho.ghi = async (d, v) => { lan += 1; const r = await ghiGoc(d, v); return lan === 1 ? false : r; };
  const r = await xuLyViec({ kho, ai: AI, body: { the: V1.the, viec: V1.viec, tt: 'dang' }, bay: BAY });
  const { doc } = await kho.doc();
  ok(r.status === 200 && r.json.trang.tt === 'dang' && lan === 1 && doc.nhatKy.length === 1, `ghi đã thành công mà báo 412: trả 200, không ghi lần hai (ghi ${lan} lần), nhật ký 1 dòng (${doc.nhatKy.length})`);
  const kho2 = taoKhoBoNho();
  const ghi2 = kho2.ghi.bind(kho2);
  let lan2 = 0;
  kho2.ghi = async (d, v) => { lan2 += 1; const r2 = await ghi2(d, v); return lan2 === 1 ? false : r2; };
  const rd = await xuLyDuyet({ kho: kho2, ai: AI, body: { the: NEWS[0].id, duyet: true, hash: HASH(NEWS[0].id) }, bay: BAY });
  const { doc: doc2 } = await kho2.doc();
  ok(rd.status === 200 && rd.json.duyet && rd.json.duyet.ten === 'Quỳnh' && lan2 === 1 && doc2.nhatKy.length === 1, 'duyệt đã thành công mà báo 412: trả 200 kèm người duyệt, không duyệt lần hai, nhật ký 1 dòng');
}

// ── Duyệt ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  const kho = taoKhoBoNho();
  const N = NEWS[0];
  let soGhi = 0;
  const ghiGoc = kho.ghi.bind(kho);
  kho.ghi = async (d, v) => { const r = await ghiGoc(d, v); if (r) soGhi += 1; return r; };
  ok(ngayVN(BAY) === '2026-11-12', 'ngayVN: 20:00 UTC ngày 11 là ngày 12 theo giờ Việt Nam');
  ok(ngayVN(new Date('2026-11-11T16:59:59.000Z')) === '2026-11-11' && ngayVN(new Date('2026-11-11T17:00:00.000Z')) === '2026-11-12'
    && ngayVN(new Date('2026-11-11T00:00:00.000Z')) === '2026-11-11' && ngayVN(new Date('2026-12-31T17:00:00.000Z')) === '2027-01-01', 'ngayVN: ranh giới 17:00 UTC (= 00:00 giờ Việt Nam) và qua năm');
  const r = await xuLyDuyet({ kho, ai: AI, body: { the: N.id, duyet: true, hash: HASH(N.id) }, bay: BAY });
  ok(r.status === 200 && r.json.duyet.ten === 'Quỳnh' && r.json.duyet.ngay === '2026-11-12' && r.json.duyet.hash === bamThe(N), 'duyệt: tên từ phiên, ngày giờ VN, dấu vân tay');
  ok(!J(r.json).includes(AI.email), 'phản hồi duyệt không lộ email');
  const truoc = soGhi;
  const r2 = await xuLyDuyet({ kho, ai: AI2, body: { the: N.id, duyet: true, hash: HASH(N.id) }, bay: BAY });
  ok(r2.json.duyet.ten === 'Quỳnh' && soGhi === truoc, 'duyệt lại đúng nội dung đã duyệt → giữ nguyên người duyệt đầu, không ghi');
  // Nội dung phiếu đổi sau khi duyệt → duyệt lại ghi đè bằng dấu vân tay mới
  const newsDoi = NEWS.map((n) => (n.id === N.id ? { ...n, tomtat: `${n.tomtat} (đã sửa)` } : n));
  ok(bamThe(newsDoi[0]) !== bamThe(N), 'đổi chữ của phiếu → dấu vân tay đổi');
  // Tab còn mở BẢN CŨ (hash cũ) mà máy chủ đã chạy bản mới: không được đóng dấu duyệt lên chữ mới mà người duyệt chưa đọc
  const cu = await xuLyDuyet({ kho, ai: AI2, body: { the: N.id, duyet: true, hash: bamThe(N) }, bay: BAY, news: newsDoi });
  ok(cu.status === 409 && /bản cũ/.test(cu.json.error) && soGhi === truoc, 'duyệt khi tab đang đọc bản cũ (hash lệch máy chủ) → 409, không ghi gì');
  const r3 = await xuLyDuyet({ kho, ai: AI2, body: { the: N.id, duyet: true, hash: bamThe(newsDoi[0]) }, bay: BAY, news: newsDoi });
  ok(r3.json.duyet.ten === 'Hà' && r3.json.duyet.hash === bamThe(newsDoi[0]), 'duyệt sau khi nội dung đổi (hash khớp bản mới) → ghi đè người duyệt + dấu vân tay mới');
  const g = await xuLyDoc({ kho, news: newsDoi });
  ok(g.json.phieu[N.id].duyet.ten === 'Hà', 'đọc lại thấy lần duyệt mới nhất');
  const b1 = await xuLyDuyet({ kho, ai: AI, body: { the: N.id, duyet: false }, bay: BAY });
  ok(b1.json.duyet === null && J((await xuLyDoc({ kho })).json.phieu) === '{}', 'bỏ duyệt → xoá dấu duyệt (không cần dấu vân tay)');
  const truoc2 = soGhi;
  ok((await xuLyDuyet({ kho, ai: AI, body: { the: N.id, duyet: false }, bay: BAY })).json.duyet === null && soGhi === truoc2, 'bỏ duyệt khi chưa duyệt → không ghi');
  const { doc } = await kho.doc();
  ok(doc.nhatKy.map((x) => x.loai).join() === 'duyet,duyet,bo-duyet', `nhật ký duyệt: ${doc.nhatKy.map((x) => x.loai)}`);
  ok(doc.nhatKy[2].truoc && doc.nhatKy[2].truoc.ten === 'Hà', 'nhật ký bỏ duyệt ghi lại ai đã duyệt trước đó');
  for (const b of [{ the: 'khong-co', duyet: true, hash: 'abcdef01' }, { the: N.id, duyet: 'yes' }, { the: N.id, duyet: true, hash: HASH(N.id), ten: 'Giả mạo' }, { the: N.id, duyet: true }]) {
    ok((await xuLyDuyet({ kho, ai: AI, body: b, bay: BAY })).status === 400, `duyệt không hợp lệ → 400 (${J(b)})`);
  }
  // GET: phần phiếu không lộ email, giờ, lịch sử duyệt
  await xuLyDuyet({ kho, ai: AI, body: { the: N.id, duyet: true, hash: HASH(N.id) }, bay: BAY });
  const gl = await xuLyDoc({ kho });
  ok(gl.json.phieu[N.id] && gl.json.phieu[N.id].duyet.ten === 'Quỳnh' && J(Object.keys(gl.json.phieu[N.id].duyet).sort()) === J(['hash', 'ngay', 'ten']) && !/email|"luc"|"ls"|@/.test(J(gl.json.phieu)),
    'GET: phần phiếu chỉ có ten, ngay, hash — không lộ email, giờ hay lịch sử duyệt');
}

// ── Lịch sử duyệt riêng của phiếu: nhật ký chung bị cắt ở 500 dòng, dấu vết duyệt thì không ───────────────────────────────────────────────
{
  const kho = taoKhoBoNho();
  const N = NEWS[0];
  await xuLyDuyet({ kho, ai: AI, body: { the: N.id, duyet: true, hash: HASH(N.id) }, bay: BAY });
  await xuLyDuyet({ kho, ai: AI2, body: { the: N.id, duyet: false }, bay: BAY });
  // "Xả" nhật ký chung bằng cách đổi trạng thái một việc thật nhiều lần (ai có tab đều làm được)
  for (let i = 0; i < TOI_DA_NHAT_KY + 20; i += 1) await xuLyViec({ kho, ai: AI2, body: { the: V1.the, viec: V1.viec, tt: i % 2 ? 'dang' : 'xong' }, bay: BAY });
  const { doc } = await kho.doc();
  ok(doc.nhatKy.length === TOI_DA_NHAT_KY && !doc.nhatKy.some((x) => x.loai === 'duyet' || x.loai === 'bo-duyet'), 'sau khi xả: nhật ký chung đã đẩy dòng duyệt/bỏ duyệt ra ngoài (đúng như giới hạn 500 dòng)');
  const ls = doc.phieu[N.id] && doc.phieu[N.id].ls;
  ok(ls && ls.length === 2 && ls[0].loai === 'duyet' && ls[0].ten === 'Quỳnh' && ls[0].boi === AI.email && ls[1].loai === 'bo-duyet' && ls[1].ten === 'Quỳnh' && ls[1].boi === AI2.email && ls[1].boiTen === 'Hà',
    'lịch sử duyệt riêng của phiếu còn nguyên sau khi xả nhật ký chung: ai duyệt, ai gỡ dấu duyệt của ai');
  ok(doc.phieu[N.id].duyet === undefined, 'sau khi bỏ duyệt: phiếu giữ mục lịch sử nhưng không còn dấu duyệt');
  const g = await xuLyDoc({ kho });
  ok(J(g.json.phieu) === '{}', 'GET: phiếu đã bỏ duyệt không hiện dấu duyệt dù còn lịch sử');
  // Giới hạn TOI_DA_LS lần gần nhất, giữ dòng MỚI NHẤT
  for (let i = 0; i < 15; i += 1) {
    await xuLyDuyet({ kho, ai: AI, body: { the: N.id, duyet: true, hash: HASH(N.id) }, bay: BAY });
    await xuLyDuyet({ kho, ai: AI2, body: { the: N.id, duyet: false }, bay: BAY });
  }
  const { doc: doc2 } = await kho.doc();
  const ls2 = doc2.phieu[N.id].ls;
  ok(ls2.length === TOI_DA_LS && ls2[ls2.length - 1].loai === 'bo-duyet' && ls2[ls2.length - 2].loai === 'duyet', `lịch sử duyệt chặn ở ${TOI_DA_LS} lần gần nhất (${ls2.length}), giữ dòng mới nhất`);
  // Tệp đọc lại qua chuanHoaDoc vẫn giữ lịch sử (không lọc mất khi phiếu không còn dấu duyệt)
  ok(chuanHoaDoc(doc2).phieu[N.id].ls.length === TOI_DA_LS, 'chuanHoaDoc giữ lịch sử duyệt kể cả khi phiếu không còn dấu duyệt');
  const rac = chuanHoaDoc({ v: 1, phieu: { 'a-b': { ls: [1, 'x', { loai: 'duyet' }] }, 'c-d': { ls: [] }, 'e-f': { duyet: { ten: 'Q', ngay: 'sai', hash: 'zz' } } } });
  ok(J(Object.keys(rac.phieu)) === J(['a-b']) && rac.phieu['a-b'].ls.length === 1, 'chuanHoaDoc: lịch sử chỉ giữ đối tượng; phiếu không có gì hợp lệ thì bỏ');
}

// ── Khoá mồ côi: việc bỏ khỏi dữ liệu tĩnh không hiện, không mất ──────────────────────────────────────────────────────────────────────
{
  const kho = taoKhoBoNho({ v: 1, viec: { 'cu-da-bo/viec-cu': { nguoi: 'Hà', tt: 'dang' } }, phieu: {}, nhatKy: [] });
  const g = await xuLyDoc({ kho });
  ok(J(g.json.viec) === '{}', 'khoá mồ côi không hiện ra giao diện');
  await xuLyViec({ kho, ai: AI, body: { the: V1.the, viec: V1.viec, tt: 'dang' }, bay: BAY });
  const { doc } = await kho.doc();
  ok(doc.viec['cu-da-bo/viec-cu'] && doc.viec['cu-da-bo/viec-cu'].nguoi === 'Hà', 'ghi việc khác không xoá khoá mồ côi (đưa lại việc cũ thì dữ liệu quay về)');
  ok(J(chieuRa(docRong(), NEWS)) === '{"viec":{},"phieu":{}}', 'chieuRa(rỗng) → rỗng');
  ok(apDungViec(docRong(), { khoa: 'a/b', patch: { tt: 'chua' } }, AI, BAY).thayDoi === false, 'apDungViec: đặt mặc định lên chỗ chưa có → không đổi');
}

// ── Tài liệu sai dạng hoặc thuộc phiên bản mới hơn: KHÔNG đọc như rỗng, KHÔNG ghi đè ─────────────────────────────────────────────────────
{
  for (const [ten, dau, mau] of [['mảng', [], /sai dạng/], ['chuỗi', 'x', /sai dạng/], ['v2', { v: 2, viec: {}, phieu: {}, nhatKy: [] }, /phiên bản mới hơn/]]) {
    const kho = taoKhoBoNho(dau);
    let nemDoc = null; let nemViec = null;
    try { await xuLyDoc({ kho }); } catch (e) { nemDoc = e; }
    try { await xuLyViec({ kho, ai: AI, body: { the: V1.the, viec: V1.viec, tt: 'dang' }, bay: BAY }); } catch (e) { nemViec = e; }
    const sau = await kho.doc();
    ok(nemDoc && mau.test(nemDoc.message) && nemViec && mau.test(nemViec.message) && J(sau.doc) === J(dau), `tài liệu ${ten}: đọc và ghi đều NÉM, tệp giữ nguyên (không bị ghi đè)`);
  }
}

// ── Nơi lưu GCS (bản giả cùng bề mặt) ──────────────────────────────────────────────────────────────────────────────────────────────────
function taoStorageGia() {
  const tep = new Map();
  let gen = 1700000000000000;
  const loi = (code, msg) => Object.assign(new Error(msg || `gia ${code}`), { code });
  const s = {
    tep, hook: {}, goi: [],
    bucket(b) {
      return {
        file(ten, opts = {}) {
          const k = `${b}/${ten}`;
          return {
            // Câu 404 giống GCS thật: tệp không có → "No such object: <bucket>/<tệp>"; bucket không có → "The specified bucket does not exist."
            async getMetadata() {
              s.goi.push('getMetadata');
              if (s.hook.khongCoBucket) throw loi(404, 'The specified bucket does not exist.');
              const x = tep.get(k);
              if (!x) throw loi(404, `No such object: ${k}`);
              if (s.hook.sauMetadata) { const h = s.hook.sauMetadata; s.hook.sauMetadata = null; await h(); }
              return [{ generation: String(x.gen) }];
            },
            async download() {
              s.goi.push(`download${opts.generation ? ':gen' : ''}`);
              const x = tep.get(k);
              if (!x || (opts.generation && String(x.gen) !== String(opts.generation))) throw loi(404);
              if (s.hook.luonDoi && opts.generation) throw loi(404); // mô phỏng tệp bị ghi đè liên tục: generation vừa hỏi luôn đã cũ
              return [Buffer.from(x.buf)];
            },
            async save(data, o = {}) {
              s.goi.push('save');
              if (s.hook.loiGhi) throw s.hook.loiGhi;
              const x = tep.get(k);
              const dk = o.preconditionOpts && o.preconditionOpts.ifGenerationMatch;
              if (dk !== undefined && String(dk) !== String(x ? x.gen : 0)) throw loi(412);
              gen += 1;
              tep.set(k, { gen, buf: Buffer.from(data), o });
            },
          };
        },
      };
    },
  };
  return s;
}
{
  const st = taoStorageGia();
  const kho = taoKhoGcs({ storage: st, bucket: 'b', duong: 'p/t.json' });
  const d0 = await kho.doc();
  ok(d0.doc === null && d0.ver === 0, 'GCS: chưa có tệp → { doc:null, ver:0 }');
  ok(await kho.ghi({ v: 1, a: 1 }, 0) === true, 'GCS: ghi với ver 0 tạo tệp mới');
  ok(await kho.ghi({ v: 1, a: 2 }, 0) === false, 'GCS: ghi với ver 0 khi tệp đã có → false (412), không đè');
  const d1 = await kho.doc();
  ok(d1.doc.a === 1 && d1.ver !== 0, 'GCS: đọc lại thấy bản đầu, kèm generation');
  ok(st.goi.filter((x) => x === 'download:gen').length === 1 && !st.goi.includes('download'), 'GCS: tải ĐÚNG generation đã hỏi (không tải bản "mới nhất" trần)');
  ok(await kho.ghi({ v: 1, a: 3 }, d1.ver) === true, 'GCS: ghi với generation đúng thành công');
  ok(await kho.ghi({ v: 1, a: 4 }, d1.ver) === false, 'GCS: ghi với generation cũ → false');
  ok(JSON.parse([...st.tep.values()][0].buf.toString()).a === 3, 'GCS: bản bị từ chối không ghi đè lên tệp');
  const o = [...st.tep.values()][0].o;
  ok(o.contentType === 'application/json' && o.resumable === false && o.metadata.cacheControl === 'no-store', 'GCS: ghi JSON, một lượt (không resumable), no-store');

  // Có người ghi chen giữa getMetadata và download: tải đúng generation cũ bị 404 → hỏi lại, cuối cùng đọc bản mới
  st.hook.sauMetadata = async () => { await kho.ghi({ v: 1, a: 9 }, (await kho.doc()).ver); };
  const d2 = await kho.doc();
  ok(d2.doc.a === 9, 'GCS: tệp bị ghi chen giữa hai lệnh đọc → đọc lại và lấy bản mới, không lấy nội dung cũ kèm generation mới');

  // Tệp hỏng: NÉM, không coi là rỗng
  const st2 = taoStorageGia();
  st2.tep.set('b/p/t.json', { gen: 5, buf: Buffer.from('{hong') });
  const kho2 = taoKhoGcs({ storage: st2, bucket: 'b', duong: 'p/t.json' });
  let nem = null;
  try { await kho2.doc(); } catch (e) { nem = e; }
  ok(nem && /không phải JSON/.test(nem.message), 'GCS: tệp không phải JSON → ném lỗi (không ghi đè lên tệp hỏng)');
  // JSON đúng cú pháp nhưng KHÔNG phải đối tượng ([], null, "x", 5): coi là hỏng, không phải "chưa có tệp"
  for (const chu of ['[]', 'null', '"x"', '5', 'true']) {
    const stX = taoStorageGia();
    stX.tep.set('b/p/t.json', { gen: 7, buf: Buffer.from(chu) });
    let nemX = null;
    try { await taoKhoGcs({ storage: stX, bucket: 'b', duong: 'p/t.json' }).doc(); } catch (e) { nemX = e; }
    ok(nemX && /phải là một đối tượng JSON/.test(nemX.message), `GCS: tệp chứa ${chu} → ném lỗi (không bị coi là rỗng rồi ghi đè)`);
  }
  // BOM đầu tệp (tải lên tay qua Console) không làm hỏng việc đọc
  const stB = taoStorageGia();
  stB.tep.set('b/p/t.json', { gen: 8, buf: Buffer.from(String.fromCharCode(0xfeff) + '{"v":1,"a":1}') });
  const dB = await taoKhoGcs({ storage: stB, bucket: 'b', duong: 'p/t.json' }).doc();
  ok(dB.doc && dB.doc.a === 1, 'GCS: tệp có BOM đầu vẫn đọc được');
  // Bucket KHÔNG TỒN TẠI (gõ sai tên, chưa tạo) cũng là 404 nhưng không phải "chưa có tệp": NÉM để GET báo lỗi và giao diện về chỉ đọc
  const stK = taoStorageGia();
  stK.hook.khongCoBucket = true;
  const khoK = taoKhoGcs({ storage: stK, bucket: 'b', duong: 'p/t.json' });
  let nemK = null; let nemKDoc = null;
  try { await khoK.doc(); } catch (e) { nemK = e; }
  try { await xuLyDoc({ kho: khoK }); } catch (e) { nemKDoc = e; }
  ok(nemK && nemK.code === 404 && /specified bucket does not exist/.test(nemK.message) && nemKDoc, 'GCS: bucket không tồn tại → NÉM (không báo "đã bật, chưa có gì"), GET lan lỗi cho route trả 500 kèm mã');
  // Tên bucket có chữ "bucket" mà tệp chưa có thì vẫn là "chưa có tệp" (không khớp chữ trơn)
  const stT = taoStorageGia();
  const dT = await taoKhoGcs({ storage: stT, bucket: 'ten-bucket-rieng', duong: 'phapluat/trang-thai.json' }).doc();
  ok(dT.doc === null && dT.ver === 0, 'GCS: tệp chưa có trong bucket tên có chữ "bucket" vẫn là { doc:null, ver:0 }');
  // Tệp rỗng (0 byte / chỉ khoảng trắng): chưa có dữ liệu để mất → coi là chưa có nội dung; lần ghi đầu thay nó đúng generation
  for (const rong of ['', '  \n ']) {
    const stE = taoStorageGia();
    stE.tep.set('b/p/t.json', { gen: 11, buf: Buffer.from(rong) });
    const khoE = taoKhoGcs({ storage: stE, bucket: 'b', duong: 'p/t.json' });
    const dE = await khoE.doc();
    const gE = await xuLyDoc({ kho: khoE });
    const rE = await xuLyViec({ kho: khoE, ai: AI, body: { the: V1.the, viec: V1.viec, tt: 'dang' }, bay: BAY });
    const dE2 = await khoE.doc();
    ok(dE.doc === null && dE.ver === '11' && gE.status === 200 && rE.status === 200 && dE2.doc.viec[V1.khoa].tt === 'dang', `GCS: tệp ${J(rong)} → đọc như chưa có nội dung, ghi đầu tiên thay nó và đọc lại được`);
  }
  // Tệp bị ghi đè liên tục giữa hai lệnh đọc: sau 3 lần ném XungDot (không phải lỗi 500 thường)
  const stD = taoStorageGia();
  stD.tep.set('b/p/t.json', { gen: 9, buf: Buffer.from('{"v":1}') });
  stD.hook.luonDoi = true;
  const khoD = taoKhoGcs({ storage: stD, bucket: 'b', duong: 'p/t.json' });
  let nemD = null;
  try { await khoD.doc(); } catch (e) { nemD = e; }
  ok(nemD instanceof XungDot && stD.goi.filter((x) => x === 'getMetadata').length === 3, `GCS: đọc bị ghi đè liên tục → ném XungDot sau đúng 3 lần hỏi generation (đã hỏi ${stD.goi.filter((x) => x === 'getMetadata').length})`);
  const rD = await xuLyViec({ kho: khoD, ai: AI, body: { the: V1.the, viec: V1.viec, tt: 'dang' }, bay: BAY });
  const gD = await xuLyDoc({ kho: khoD });
  ok(rD.status === 409 && gD.status === 503, 'GCS: đọc luôn bị ghi đè → ghi trả 409, đọc trả 503 (không 500)');
  // Lỗi quyền (403) lan ra, không bị nuốt thành "chưa có tệp"
  const st3 = taoStorageGia();
  const kho3 = taoKhoGcs({ storage: { bucket: () => ({ file: () => ({ getMetadata: async () => { throw Object.assign(new Error('Forbidden'), { code: 403 }); } }) }) }, bucket: 'b', duong: 'x' });
  let nem3 = null;
  try { await kho3.doc(); } catch (e) { nem3 = e; }
  ok(nem3 && nem3.code === 403, 'GCS: lỗi quyền 403 lan ra, không giả làm "chưa có tệp"');
  st3.hook.loiGhi = Object.assign(new Error('Forbidden'), { code: 403 });
  const kho4 = taoKhoGcs({ storage: st3, bucket: 'b', duong: 'x' });
  let nem4 = null;
  try { await kho4.ghi({}, 0); } catch (e) { nem4 = e; }
  ok(nem4 && nem4.code === 403, 'GCS: lỗi ghi khác 412 lan ra, không giả làm xung đột');

  // Chạy cả xuLy trên kho GCS giả, hai người chen nhau
  const st5 = taoStorageGia();
  const kho5 = taoKhoGcs({ storage: st5, bucket: 'b', duong: 'p/t.json' });
  const V2 = THAT[1];
  st5.hook.sauMetadata = null;
  await xuLyViec({ kho: kho5, ai: AI, body: { the: V1.the, viec: V1.viec, nguoi: 'Quỳnh' }, bay: BAY }); // tạo tệp
  let chen = true;
  const ghiGoc = kho5.ghi.bind(kho5);
  const kho5b = { doc: kho5.doc, ghi: async (d, v) => { if (chen) { chen = false; await xuLyViec({ kho: { doc: kho5.doc, ghi: ghiGoc }, ai: AI2, body: { the: V2.the, viec: V2.viec, han: '2027-01-01' }, bay: BAY }); } return ghiGoc(d, v); } };
  const r = await xuLyViec({ kho: kho5b, ai: AI, body: { the: V1.the, viec: V1.viec, tt: 'dang' }, bay: BAY });
  const g = await xuLyDoc({ kho: kho5 });
  ok(r.status === 200 && g.json.viec[V1.khoa].tt === 'dang' && g.json.viec[V1.khoa].nguoi === 'Quỳnh' && g.json.viec[V2.khoa].han === '2027-01-01', 'xuLy trên GCS: người chen vào giữa không bị đè mất');
}

// ── Kho bộ nhớ có độ trễ (giả lập mạng) vẫn giữ đúng ngữ nghĩa so khớp phiên bản ────────────────────────────────────────────────────────
{
  const kho = taoKhoBoNho(null, { treMs: 15 });
  const viecs = [THAT[0], THAT[1], THAT[2], THAT[3]];
  const t0 = Date.now();
  const rs = await Promise.all(viecs.map((x, i) => xuLyViec({ kho, ai: { email: `u${i}@cozy.test`, ten: `Người ${i}` }, body: { the: x.the, viec: x.viec, nguoi: `Người ${i}` }, bay: BAY })));
  const g = await xuLyDoc({ kho });
  ok(Date.now() - t0 >= 15, 'kho có độ trễ: thao tác thật sự chờ');
  ok(rs.every((x) => x.status === 200 || x.status === 409) && viecs.every((x, i) => rs[i].status === 409 || (g.json.viec[x.khoa] && g.json.viec[x.khoa].nguoi === `Người ${i}`)),
    'kho có độ trễ, bốn người ghi song song: ai trả 200 thì dữ liệu còn đủ, không ai đè ai (409 = bấm lại)');
  ok(rs.some((x) => x.status === 200), `kho có độ trễ: ít nhất một người ghi được (${rs.map((x) => x.status)})`);
}

// ── Chọn nơi lưu theo môi trường ────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  let daTaoStorage = 0;
  const gia = async () => { daTaoStorage += 1; return taoStorageGia(); };
  const logGoc = console.error;
  const logBat = [];
  console.error = (...a) => logBat.push(a);
  ok(await layKho({}, gia) === null && daTaoStorage === 0, 'layKho: không cấu hình → null, không dựng Storage');
  ok(await layKho({ PHAPLUAT_KHO: 'gcs' }, gia) === null && daTaoStorage === 0, 'layKho: gcs mà thiếu bucket → null');
  ok(await layKho({ PHAPLUAT_KHO: 'gcs', PHAPLUAT_GCS_BUCKET: 'Bad Bucket!' }, gia) === null, 'layKho: tên bucket sai dạng → null');
  console.error = logGoc;
  ok(logBat.length === 1 && /thiếu\/sai dạng/.test(String(logBat[0][0])), `layKho: cấu hình sai được ghi log ĐÚNG một lần (${logBat.length})`);
  const k = await layKho({ PHAPLUAT_KHO: 'gcs', PHAPLUAT_GCS_BUCKET: 'bucket-ok' }, gia);
  ok(k && typeof k.doc === 'function' && typeof k.ghi === 'function' && daTaoStorage === 1, 'layKho: gcs + bucket đúng → có kho');
  ok(await layKho({ PHAPLUAT_KHO: 'gcs', PHAPLUAT_GCS_BUCKET: 'bucket-ok' }, gia) === k && daTaoStorage === 1, 'layKho: dùng lại kho đã dựng (không dựng Storage mỗi lượt gọi)');
  ok(await layKho({ PHAPLUAT_KHO: 'nho', NODE_ENV: 'production' }, gia) === null, 'layKho: bộ nhớ bị CHẶN khi NODE_ENV=production');
  ok(await layKho({ PHAPLUAT_KHO: 'nho', NODE_ENV: 'production', PHAPLUAT_NHO_TRE_MS: '300' }, gia) === null, 'layKho: bộ nhớ có độ trễ cũng bị chặn ở production');
  const n1 = await layKho({ PHAPLUAT_KHO: 'nho', NODE_ENV: 'development' }, gia);
  ok(n1 && await layKho({ PHAPLUAT_KHO: 'nho', NODE_ENV: 'development' }, gia) === n1, 'layKho: bộ nhớ ở dev, dùng chung một bản');
  ok(await layKho({ PHAPLUAT_KHO: 'bigquery' }, gia) === null, 'layKho: giá trị lạ → null');
  // Độ trễ giả lập (chỉ dev): PHAPLUAT_NHO_TRE_MS, kẹp 0..5000
  delete globalThis.__phapluatKhoNho;
  const nTre = await layKho({ PHAPLUAT_KHO: 'nho', NODE_ENV: 'development', PHAPLUAT_NHO_TRE_MS: '40' }, gia);
  const tA = Date.now();
  await nTre.doc();
  ok(Date.now() - tA >= 35, 'layKho: PHAPLUAT_NHO_TRE_MS=40 → kho bộ nhớ có độ trễ');
  ok(treNhoMs({ PHAPLUAT_NHO_TRE_MS: '999999' }) === 5000 && treNhoMs({ PHAPLUAT_NHO_TRE_MS: '-5' }) === 0 && treNhoMs({ PHAPLUAT_NHO_TRE_MS: 'abc' }) === 0
    && treNhoMs({ PHAPLUAT_NHO_TRE_MS: '40' }) === 40 && treNhoMs({}) === 0, 'treNhoMs: kẹp 0..5000, không phải số thì 0');
  delete globalThis.__phapluatKhoNho;

  // Chốt chặn môi trường: bản xem thử (VERCEL_ENV=preview/development) không được ghi vào tệp THẬT dù lỡ có biến PHAPLUAT_*
  const logGoc2 = console.error;
  const logBat2 = [];
  console.error = (...a) => logBat2.push(a);
  const truocTao = daTaoStorage;
  ok(await layKho({ PHAPLUAT_KHO: 'gcs', PHAPLUAT_GCS_BUCKET: 'bucket-xem-thu', VERCEL_ENV: 'preview' }, gia) === null && daTaoStorage === truocTao, 'layKho: VERCEL_ENV=preview → null, không dựng Storage (bản xem thử không ghi vào tệp thật)');
  ok(await layKho({ PHAPLUAT_KHO: 'gcs', PHAPLUAT_GCS_BUCKET: 'bucket-xem-thu', VERCEL_ENV: 'development' }, gia) === null, 'layKho: VERCEL_ENV=development → null');
  console.error = logGoc2;
  ok(logBat2.length === 1 && /VERCEL_ENV=preview/.test(String(logBat2[0][0])), `layKho: chặn môi trường được ghi log ĐÚNG một lần (${logBat2.length})`);
  const kProd = await layKho({ PHAPLUAT_KHO: 'gcs', PHAPLUAT_GCS_BUCKET: 'bucket-san-xuat', VERCEL_ENV: 'production' }, gia);
  ok(kProd && typeof kProd.doc === 'function', 'layKho: VERCEL_ENV=production → có kho');
  ok(await layKho({ PHAPLUAT_KHO: 'gcs', PHAPLUAT_GCS_BUCKET: 'bucket-chay-may', PHAPLUAT_GCS_DUONG: 'x/y.json' }, gia) !== null, 'layKho: không có VERCEL_ENV (chạy máy cá nhân) → có kho');
  ok(await layKho({ PHAPLUAT_KHO: 'gcs', PHAPLUAT_GCS_BUCKET: 'bucket-xem-thu', VERCEL_ENV: 'preview', PHAPLUAT_CHO_PHEP_MOI_TRUONG: '1' }, gia) !== null, 'layKho: PHAPLUAT_CHO_PHEP_MOI_TRUONG=1 cố ý bỏ chốt (ví dụ thử trên bucket thử riêng)');

  // Khoá dịch vụ: lấy đúng ba trường từ GCP_SA_KEY, hỏng thì NÉM
  ok(J(tuyChonStorage({})) === '{}', 'tuyChonStorage: không có GCP_SA_KEY → {} (dùng GOOGLE_APPLICATION_CREDENTIALS)');
  const khoaThu = tuyChonStorage({ GCP_SA_KEY: J({ project_id: 'p', client_email: 'a@p.iam.gserviceaccount.com', private_key: 'K', token_uri: 'x', type: 'service_account' }) });
  ok(khoaThu.projectId === 'p' && khoaThu.credentials.client_email === 'a@p.iam.gserviceaccount.com' && khoaThu.credentials.private_key === 'K'
    && J(Object.keys(khoaThu.credentials).sort()) === J(['client_email', 'private_key']), 'tuyChonStorage: lấy project_id, client_email, private_key từ GCP_SA_KEY (không chép trường thừa)');
  let nemKey = null;
  try { tuyChonStorage({ GCP_SA_KEY: '{hong' }); } catch (e) { nemKey = e; }
  ok(nemKey, 'tuyChonStorage: GCP_SA_KEY hỏng → NÉM (cấu hình sai phải thấy ngay)');
}

// ── loi.mjs ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  ok(chan415('POST', 'application/json; charset=utf-8') === null && chan415('GET', 'text/plain') === null, 'chan415: JSON và GET đi qua');
  ok(chan415('POST', 'text/plain').status === 415 && chan415('POST', undefined).status === 415 && chan415('POST', 'multipart/form-data').status === 415, 'chan415: POST không phải JSON → 415');
  const log = [];
  const p = phanHoiLoi(new Error('bucket-bi-mat/khoa-bi-mat'), 'phapluat/viec', (...a) => log.push(a));
  ok(p.status === 500 && !J(p.json).includes('bi-mat') && /mã [A-Z2-9]{6}/.test(p.json.error), 'phanHoiLoi: người dùng chỉ thấy câu chung + mã 6 ký tự, không lộ chữ gốc');
  ok(log.length === 1 && String(log[0][0]).includes('phapluat/viec') && /khoa-bi-mat/.test(String(log[0][1] && log[0][1].message)), 'phanHoiLoi: tên route + chữ gốc của lỗi nằm trong log máy chủ');
  const maLog = /\[phapluat ([A-Z2-9]{6})\]/.exec(String(log[0][0]));
  const maCau = /mã ([A-Z2-9]{6})/.exec(p.json.error);
  ok(maLog && maCau && maLog[1] === maCau[1], 'phanHoiLoi: mã trong log máy chủ khớp mã người dùng thấy (để quản trị tra log)');
  // Nơi lưu báo bận (GCS giới hạn khoảng 1 lần ghi/giây cho MỘT tên đối tượng): 429/503 → 503 "bấm lưu lại", không phải 500; vẫn không lộ chữ gốc, vẫn có mã + log
  const log2 = [];
  const ban = phanHoiLoi(Object.assign(new Error('rateLimitExceeded bucket-bi-mat'), { code: 429 }), 'phapluat/viec', (...a) => log2.push(a));
  ok(ban.status === 503 && /đang bận/.test(ban.json.error) && !J(ban.json).includes('bi-mat') && /mã [A-Z2-9]{6}/.test(ban.json.error) && log2.length === 1 && /rateLimitExceeded/.test(String(log2[0][1].message)),
    'phanHoiLoi: 429 của nơi lưu → 503 "đang bận, bấm lưu lại" kèm mã, chữ gốc chỉ nằm trong log');
  ok(phanHoiLoi(Object.assign(new Error('x'), { code: 503 }), 'a', () => {}).status === 503 && phanHoiLoi(Object.assign(new Error('x'), { code: 500 }), 'a', () => {}).status === 500
    && phanHoiLoi(Object.assign(new Error('x'), { code: 403 }), 'a', () => {}).status === 500 && phanHoiLoi(new Error('x'), 'a', () => {}).status === 500 && phanHoiLoi(null, 'a', () => {}).status === 500,
    'phanHoiLoi: chỉ 429 và 503 thành 503; 500, 403, lỗi thường, null vẫn là 500');
  ok(['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain'].every((c) => chan415('POST', c).status === 415) && chan415('post', 'application/json') === null, 'chan415: cả ba kiểu form đơn giản đều 415; method viết thường vẫn nhận ra');
}

// ── Chốt của cổng và hợp đồng giao diện ↔ máy chủ (đọc mã nguồn: không import được cong.mjs/route ngoài Next) ──────────────────────────────
{
  const goc = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..'); // thư mục gốc repo
  const congSrc = readFileSync(join(goc, 'lib', 'phapluat', 'maychu', 'cong.mjs'), 'utf8');
  ok(/TAB = 'phapluat'/.test(congSrc) && /requireAccess\(req, res\)/.test(congSrc) && /requireTab\(acc, TAB, res\)/.test(congSrc) && /req\.method !== phuongThuc/.test(congSrc) && /chan415\(req\.method/.test(congSrc),
    'cong.mjs: còn đủ bốn chốt (đăng nhập, quyền tab phapluat, đúng phương thức, JSON)');
  for (const [tep, pt] of [['trangthai', 'GET'], ['viec', 'POST'], ['duyet', 'POST']]) {
    const t = readFileSync(join(goc, 'pages', 'api', 'phapluat', `${tep}.js`), 'utf8');
    ok(new RegExp(`const g = await cong\\(req, res, '${pt}'\\);\\s*if \\(!g\\) return;`).test(t), `route ${tep}: qua cổng cong() đúng phương thức ${pt} trước khi làm gì`);
    ok(/await layKho\(\)/.test(t) && /traLoi\(res, e, 'phapluat\//.test(t), `route ${tep}: lấy kho từ layKho và trả lỗi qua traLoi (không lộ chữ gốc)`);
  }
  // Bốn trạng thái của giao diện (luuThat.js TT_VIEC) phải đúng bằng danh sách của máy chủ: lệch là giao diện gửi giá trị bị từ chối hoặc không hiện được.
  const luuSrc = readFileSync(join(goc, 'lib', 'phapluat', 'luuThat.js'), 'utf8');
  const kh = /TT_VIEC = \[(.*?)\];/s.exec(luuSrc);
  const tuGiaoDien = kh ? [...kh[1].matchAll(/\['(\w+)',/g)].map((x) => x[1]) : [];
  ok(J(tuGiaoDien) === J(TRANG_THAI), `giao diện (luuThat.js TT_VIEC) và máy chủ (TRANG_THAI) cùng các trạng thái, cùng thứ tự (${tuGiaoDien})`);
}

// ── Gói giao diện không được kéo mã máy chủ vào (tệp tĩnh của tab tải được không cần đăng nhập) ─────────────────────────────────────────
// Đi theo MỌI cách nạp tương đối (import, export ... from, import(), require) bắt đầu từ PhapLuatPanel.js — tệp DUY NHẤT pages/index.js nạp vào gói đầu —
// và chỉ cho phép hai gói ngoài: react và next/dynamic. Một tệp trung gian nạp mã máy chủ, hay đổi tên làm tệp biến mất, đều phải đỏ.
{
  const goc = join(dirname(fileURLToPath(import.meta.url)), '..'); // lib/phapluat
  const NGOAI_CHO_PHEP = new Set(['react', 'next/dynamic']);
  const thu = (p) => [p, `${p}.js`, `${p}.mjs`].find((x) => existsSync(x) && !x.endsWith('maychu'));
  const chua = ['PhapLuatPanel.js'];
  const daDi = new Set();
  while (chua.length) {
    const f = chua.pop();
    if (daDi.has(f)) continue;
    daDi.add(f);
    const p = join(goc, f);
    ok(existsSync(p), `gói giao diện: ${f} có thật`);
    if (!existsSync(p)) continue;
    const t = readFileSync(p, 'utf8');
    const nap = [
      ...[...t.matchAll(/(?:^|\n)\s*import\b[^'"]*?['"]([^'"\n]+)['"]/g)].map((m) => m[1]), // import tĩnh (có thể nhiều dòng)
      ...[...t.matchAll(/(?:^|\n)\s*export\b[^'"\n;]*?\bfrom\s*['"]([^'"\n]+)['"]/g)].map((m) => m[1]), // export ... from
      ...[...t.matchAll(/\bimport\(\s*['"]([^'"\n]+)['"]\s*\)/g)].map((m) => m[1]), // import() ở bất kỳ chỗ nào
      ...[...t.matchAll(/\brequire\(\s*['"]([^'"\n]+)['"]\s*\)/g)].map((m) => m[1]),
    ];
    for (const x of nap) {
      if (!x.startsWith('.')) { ok(NGOAI_CHO_PHEP.has(x), `${f}: gói ngoài "${x}" nằm trong danh sách cho phép (react, next/dynamic)`); continue; }
      const dich = thu(resolve(dirname(p), x));
      ok(!!dich, `${f}: nạp "${x}" tìm thấy tệp`);
      if (!dich) continue;
      const rel = relative(goc, dich).replace(/\\/g, '/');
      ok(!rel.startsWith('..') && !rel.includes('maychu'), `${f}: nạp "${x}" nằm trong lib/phapluat và không phải maychu`);
      chua.push(rel);
    }
  }
  ok(['PhapLuatPanel.js', 'PhapLuatTab.js', 'duLieu.mjs', 'luuThat.js', 'bam.mjs', 'QuetTuDong.js', 'HoSoEco.js', 'ApDungEco.js'].every((f) => daDi.has(f)) && daDi.size === 8, `gói giao diện: bao đóng đúng 8 tệp, gồm thẻ máy quét QuetTuDong.js, màn Hồ sơ ECO HoSoEco.js và khối Áp dụng cho ECO ApDungEco.js (${[...daDi].join(', ')})`);
}

// ── Máy quét văn bản pháp luật mới: báo cáo của máy → /api/phapluat/quet → thẻ "Văn bản mới từ máy quét" ───────────────────────────────────────
// Phía máy (worker-mac/quet-phap-luat.mjs) có bộ kiểm riêng (npm run kiem-quet-phap-luat); ở đây soát phía WEB: làm sạch báo cáo, bộ xử lý, hợp đồng máy ↔ web
// (báo cáo THẬT do robot dựng đi qua bộ làm sạch không rớt trường nào), cổng của route, và thẻ giao diện (dựng thật bằng react-dom/server khi máy có SWC của Next).
{
  const goc = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
  const ZW = String.fromCodePoint(0x200b); const BIDI = String.fromCodePoint(0x202e); const BEL = String.fromCodePoint(7); const DAU = String.fromCodePoint(0x300);
  const URL_OK = 'https://vbpl.vn/van-ban/chi-tiet/nghi-dinh-so-181-2025-nd-cp--187347';
  const banGhiMau = (o = {}) => ({ id: '187347', so: '181/2025/NĐ-CP', ten: 'Nghị định số 181/2025/NĐ-CP Quy định chi tiết thi hành một số điều của Luật Thuế giá trị gia tăng', loai: 'Nghị định', coQuan: 'Chính phủ', ban: '2025-07-01', hl: '2025-07-01', het: null,
    tinhTrang: { ten: 'Hết hiệu lực một phần', ma: 'HHL1P' }, capNhat: '2026-04-17', lastmod: '2026-11-10', url: URL_OK, ky: 'Hồ Đức Phớc (Phó Thủ tướng Chính phủ)', khoa: ['thuế'], cd: 'moi', thay: '2026-11-12T00:45:00.000Z', ...o });
  const nguonMau = (o = {}) => ({ ma: 'vbpl', ten: 'vbpl.vn (Cơ sở dữ liệu quốc gia về văn bản pháp luật, Bộ Tư pháp)', tt: 'ok', ghi: 'Đã đọc 5000 mục sitemap.', soMuc: 5000, soDoi: 12, soDoc: 9, soKhop: 2, soKhac: 7, soCho: 0, soTep: 1, canhBao: [], hongNgayLien: 0, ...o });
  const baoCaoMau = (o = {}) => ({ v: 1, chay: '2026-11-12T00:50:03.123Z', lanDau: false, nguon: [nguonMau()], moi: [banGhiMau()], khac: [{ so: '1/QĐ', ten: 'Quyết định không liên quan', url: URL_OK }], ganDay: [], ...o });
  const S = (x) => lamSachBaoCaoQuet(x);

  // 1. Làm sạch
  ok(PHIEN_BAO_CAO === 1 && DUONG_BAO_CAO === 'phapluat/quet/ket-qua.json' && KHOA_NHIP === 'may_quet_phap_luat' && GIO_QUA_HAN === 30, 'quet: hằng số khớp với máy (tệp báo cáo, khoá nhịp, 30 giờ)');
  const t = S(baoCaoMau());
  ok(t.ok && t.bao_cao.v === 1 && t.bao_cao.chay === '2026-11-12T00:50:03.123Z' && t.bao_cao.lanDau === false && t.bao_cao.nguon.length === 1 && t.bao_cao.moi.length === 1 && t.bao_cao.khac.length === 1, 'quet: báo cáo hợp lệ đi qua đủ trường');
  ok([null, [], 'x', 5, undefined].every((x) => { const k = S(x); return !k.ok && typeof k.ly_do === 'string' && k.ly_do.length > 5; }), 'quet: không phải đối tượng → từ chối với lý do');
  ok(!S({ ...baoCaoMau(), v: 2 }).ok && /phiên bản/.test(S({ ...baoCaoMau(), v: 2 }).ly_do) && !S({ nguon: [nguonMau()] }).ok, 'quet: phiên bản lạ / thiếu → từ chối, nêu phiên bản');
  ok(!S({ v: 1, nguon: [] }).ok && !S({ v: 1, nguon: [null, 5, 'x', { ma: '' }, { ma: 'MÃ DÀI QUÁ 12 KÝ TỰ' }] }).ok && !S({ v: 1 }).ok, 'quet: không có nguồn hợp lệ nào → từ chối');
  ok(['javascript:alert(1)', 'data:text/html,x', 'https://evil.example/van-ban/chi-tiet/a--1', 'http://vbpl.vn/van-ban/chi-tiet/a--1', 'https://vbpl.vn/api/van-ban', 'https://vbpl.vn/Pages/x', 'https://vbpl.vn/van-ban/chi-tiet/a/b--1',
    'https://vbpl.vn/van-ban/chi-tiet/a--1?x=1', 'https://vbpl.vn/van-ban/chi-tiet/a--1#neo', 'https://u:p@vbpl.vn/van-ban/chi-tiet/a--1', 'https://vbpl.vn:8443/van-ban/chi-tiet/a--1', 'https://www.vbpl.vn/van-ban/chi-tiet/a--1',
    'https://vbpl.vn.evil.example/van-ban/chi-tiet/a--1', `https://vbpl.vn/van-ban/chi-tiet/${'a'.repeat(1300)}`, 'https://vbpl.vn/van-ban/chi-tiet/', '', null, 5, {}].every((u) => urlVbpl(u) === '') && urlVbpl(URL_OK) === URL_OK && urlVbpl(` ${URL_OK} `) === URL_OK,
  'quet: link chỉ nhận đúng https://vbpl.vn/van-ban/chi-tiet/<mã> (không javascript:, tên miền khác, /api/, /Pages/, tham số, cổng, tên đăng nhập)');
  const moi = S(baoCaoMau({ moi: [banGhiMau({ url: 'javascript:alert(1)' }), banGhiMau({ ten: '', so: '' }), banGhiMau({ id: 'tot', url: 'https://vbpl.vn/van-ban/chi-tiet/b--2' }), null, 'x', 5] })).bao_cao.moi;
  ok(moi.length === 1 && moi[0].id === 'tot', 'quet: mục có link độc / không có tên / không phải đối tượng bị bỏ, mục tốt giữ');
  const ban = S(baoCaoMau({ moi: [banGhiMau({ ten: `Luật${ZW} Thuế${BEL} ${BIDI}giá trị${DAU.repeat(30)}`, so: ` 5/2026${BEL}/QH `, coQuan: 'C'.repeat(500), ky: 'K'.repeat(500), khoa: ['thuế', 5, '', null, ...Array(20).fill('lao động')], cd: 'la', thay: 'hôm qua',
    ban: 'hôm nay', hl: '2026-13-45', het: 5, capNhat: '2026-02-30', lastmod: '2026-11-10T03:00:00', tinhTrang: { ten: 'Hết<b>', ma: 'H<b>H' } })] })).bao_cao.moi[0];
  ok(!/[\p{Cc}\p{Cf}]/u.test(ban.ten + ban.so) && [...ban.ten].length < 40 && ban.so === '5/2026 /QH' && ban.coQuan.length === 120 && ban.ky.length === 120 && ban.khoa.length === 8 && ban.khoa[0] === 'thuế' && ban.cd === 'moi' && ban.thay === null
    && ban.ban === null && ban.hl === null && ban.het === null && ban.capNhat === null && ban.lastmod === '2026-11-10' && ban.tinhTrang.ma === 'HbH' && ban.tinhTrang.ten === 'Hết<b>', 'quet: chữ sạch (ký tự điều khiển/vô hình/đảo chiều/chồng dấu), cắt độ dài, ngày lạ → null, cd lạ → "moi", mã tình trạng chỉ chữ/số/gạch');
  const le = S(baoCaoMau({ nguon: [nguonMau({ tt: 'la', soMuc: -5, soDoi: 'abc', soDoc: 1e12, soKhop: NaN, hongNgayLien: Infinity, canhBao: ['a', 5, null, '', 'b'] })] })).bao_cao.nguon[0];
  ok(le.tt === 'loi' && le.soMuc === 0 && le.soDoi === 0 && le.soDoc === 1_000_000 && le.soKhop === 0 && le.hongNgayLien === 0 && J(le.canhBao) === J(['a', 'b']), 'quet: trạng thái nguồn lạ → "loi" (không bao giờ tự nâng thành "ok"); số âm/chữ/vô cực kẹp về 0…trần; cảnh báo chỉ nhận chữ');
  ok(S(baoCaoMau({ lanDau: 'true' })).bao_cao.lanDau === false && S(baoCaoMau({ lanDau: true })).bao_cao.lanDau === true, 'quet: cờ chỉ true thật mới là true');
  const nhieu = S(baoCaoMau({ moi: Array.from({ length: 200 }, (_, i) => banGhiMau({ id: `m${i}`, url: `https://vbpl.vn/van-ban/chi-tiet/a--m${i}` })), khac: Array.from({ length: 200 }, (_, i) => ({ so: `${i}`, ten: 'x', url: `https://vbpl.vn/van-ban/chi-tiet/a--k${i}` })), ganDay: Array.from({ length: 200 }, (_, i) => banGhiMau({ id: `g${i}`, url: `https://vbpl.vn/van-ban/chi-tiet/a--g${i}` })) })).bao_cao;
  ok(TOI_DA_MUC === 60 && nhieu.moi.length === 60 && nhieu.khac.length === 60 && nhieu.ganDay.length === 60, 'quet: mỗi danh sách tối đa 60 mục (tệp bị sửa thành hàng nghìn mục không làm phình trang)');
  const la = S({ ...baoCaoMau(), __proto__: { x: 1 }, html: '<script>alert(1)</script>', moi: [{ ...banGhiMau(), html: '<b>x</b>', onclick: 'alert(1)' }], nguon: [{ ...nguonMau(), script: 'x' }] }).bao_cao;
  ok(!('html' in la) && !('html' in la.moi[0]) && !('onclick' in la.moi[0]) && !('script' in la.nguon[0]), 'quet: trường lạ bị bỏ, không chuyển tiếp');
  ok(chuSachQuet(`a${String.fromCodePoint(0)}b`, 10) === 'a b' && chuSachQuet(`a${BEL}b`, 10) === 'a b' && chuSachQuet(5, 10) === '' && chuSachQuet(null, 10) === '', 'quet: chuSach đổi ký tự điều khiển thành khoảng trắng, không phải chữ → rỗng');

  // 2. Bộ xử lý
  const BAY = Date.parse('2026-11-12T03:00:00.000Z');
  const dbTot = (o = {}) => ({ docQuet: async () => ({ noi_dung: J(baoCaoMau()), cap_nhat: '2026-11-12T00:50:10.000Z' }), docNhipMay: async (k) => (k === KHOA_NHIP ? { luc: '2026-11-12T00:50:03.000Z', trang_thai: 'ok', ghi_chu: 'D:\\x\\y.log', tuoi_phut: 130, cap_nhat: '2026-11-12T00:50:12.000Z' } : null), ...o });
  const ADMIN = { email: 'a@cozy.test', role: 'admin' }; const NV = { email: 'b@cozy.test', role: 'viewer' };
  const x1 = await xuLyQuet({ acc: ADMIN }, dbTot(), BAY);
  ok(x1.status === 200 && x1.json.ok === true && x1.json.coBaoCao === true && x1.json.bao_cao.moi.length === 1 && x1.json.tuoi_gio === 2.2 && x1.json.qua_han === false && x1.json.lan_chay_loi === false && x1.json.cap_nhat === '2026-11-12T00:50:10.000Z', 'quet: có báo cáo → coBaoCao true, tuổi tính theo mốc GCS, chưa quá hạn');
  ok((await xuLyQuet({ acc: ADMIN }, dbTot(), BAY)).json.lan_chay.ghi_chu === 'D:\\x\\y.log' && (await xuLyQuet({ acc: NV }, dbTot(), BAY)).json.lan_chay.ghi_chu === '', 'quet: chữ ghi chú của nhịp (có thể chứa đường dẫn trên máy) chỉ gửi cho Admin');
  const qh = (gio) => xuLyQuet({ acc: ADMIN }, dbTot(), Date.parse('2026-11-12T00:50:10.000Z') + gio * 3600e3);
  ok((await qh(30)).json.qua_han === false && (await qh(30.2)).json.qua_han === true && (await qh(29)).json.qua_han === false && (await qh(60)).json.qua_han === true, 'quet: đúng 30 giờ chưa quá hạn, hơn 30 giờ là quá hạn');
  ok((await xuLyQuet({ acc: ADMIN }, dbTot({ docQuet: async () => ({ noi_dung: J(baoCaoMau()), cap_nhat: 'không phải giờ' }) }), BAY)).json.qua_han === true, 'quet: không đọc được mốc giờ của tệp → coi là quá hạn (an toàn)');
  const trong = (await xuLyQuet({ acc: ADMIN }, dbTot({ docQuet: async () => null }), BAY)).json;
  ok(trong.ok === true && trong.coBaoCao === false && trong.ly_do === 'chua_co' && !('bao_cao' in trong), 'quet: chưa có báo cáo → { ok: true, coBaoCao: false, ly_do: "chua_co" }');
  const logs = []; const gocLog = console.error; console.error = (...a) => logs.push(a.join(' '));
  const hong = (await xuLyQuet({ acc: NV }, dbTot({ docQuet: async () => { throw new Error('PHẢI-KHÔNG-RÒ: bucket baocaosanv2 quyền sai'); } }), BAY)).json;
  const rac = (await xuLyQuet({ acc: NV }, dbTot({ docQuet: async () => ({ noi_dung: '{không phải json', cap_nhat: '2026-11-12T00:50:10.000Z' }) }), BAY)).json;
  const saiBan = (await xuLyQuet({ acc: NV }, dbTot({ docQuet: async () => ({ noi_dung: J({ v: 9 }), cap_nhat: '2026-11-12T00:50:10.000Z' }) }), BAY)).json;
  const nhipHong = (await xuLyQuet({ acc: NV }, dbTot({ docNhipMay: async () => { throw new Error('nhịp sập'); } }), BAY)).json;
  console.error = gocLog;
  ok(hong.coBaoCao === false && hong.ly_do === 'khong_doc_duoc' && !J(hong).includes('PHẢI-KHÔNG-RÒ') && !J(hong).includes('baocaosanv2') && logs.some((l) => l.includes('PHẢI-KHÔNG-RÒ')), 'quet: đọc kho tệp hỏng → câu chung "khong_doc_duoc", KHÔNG rò chữ gốc ra phản hồi (chỉ nằm trong log máy chủ)');
  ok(rac.coBaoCao === false && rac.ly_do === 'loi_dinh_dang' && saiBan.coBaoCao === false && saiBan.ly_do === 'loi_dinh_dang', 'quet: tệp không phải JSON / sai phiên bản → "loi_dinh_dang", không ném');
  // Báo cáo ĐỘC (ai có quyền ghi kho tệp đều sửa được): số là đối tượng có toString = số, phiên bản là đối tượng → lúc trước Number()/String() NÉM và route trả 500. Phải ra "loi_dinh_dang" hoặc làm sạch về 0, KHÔNG ném.
  const doc = JSON.parse(J(baoCaoMau()));
  doc.nguon[0].soMuc = { toString: 1 }; doc.nguon[0].soDoi = { valueOf: 1 }; doc.nguon[0].hongNgayLien = [[1]];
  const docV = { ...JSON.parse(J(baoCaoMau())), v: { toString: 1 } };
  const logs2 = []; const goc2 = console.error; console.error = (...a) => logs2.push(a.join(' '));
  let doc1; let doc2; let ném = '';
  try { doc1 = (await xuLyQuet({ acc: NV }, dbTot({ docQuet: async () => ({ noi_dung: J(doc), cap_nhat: '2026-11-12T00:50:10.000Z' }) }), BAY)).json; doc2 = (await xuLyQuet({ acc: NV }, dbTot({ docQuet: async () => ({ noi_dung: J(docV), cap_nhat: '2026-11-12T00:50:10.000Z' }) }), BAY)).json; } catch (e) { ném = String(e && e.message); }
  console.error = goc2;
  ok(!ném && doc1 && doc1.coBaoCao === true && doc1.bao_cao.nguon[0].soMuc === 0 && doc1.bao_cao.nguon[0].soDoi === 0 && doc1.bao_cao.nguon[0].hongNgayLien === 0, `quet: số là đối tượng/mảng lồng (báo cáo độc) → làm sạch về 0, KHÔNG ném (route không trả 500) ${ném}`);
  ok(!ném && doc2 && doc2.coBaoCao === false && doc2.ly_do === 'loi_dinh_dang', `quet: phiên bản là đối tượng có toString bẩn → "loi_dinh_dang", không ném ${ném}`);
  // Nguồn trong báo cáo đã báo lỗi thì KHÔNG báo thêm "lượt gần nhất lỗi" (hai khung cùng một lý do)
  const bcLoi = baoCaoMau({ nguon: [nguonMau({ tt: 'loi', loi: 'vbpl.vn trả mã 403', hongNgayLien: 1 })] });
  const loiLoi = (await xuLyQuet({ acc: ADMIN }, dbTot({ docQuet: async () => ({ noi_dung: J(bcLoi), cap_nhat: '2026-11-12T00:50:10.000Z' }), docNhipMay: async (k) => (k === KHOA_NHIP ? { luc: '2026-11-12T00:50:13.000Z', trang_thai: 'loi', ghi_chu: 'vbpl.vn trả mã 403', tuoi_phut: 0, cap_nhat: '2026-11-12T00:50:13.000Z' } : null) }), BAY)).json;
  ok(loiLoi.coBaoCao === true && loiLoi.bao_cao.nguon[0].tt === 'loi' && loiLoi.lan_chay_loi === false, 'quet: nguồn trong báo cáo đã báo lỗi → lan_chay_loi false (không vẽ thêm khung "lượt gần nhất bị lỗi" lặp lý do)', loiLoi.lan_chay_loi);
  ok(nhipHong.coBaoCao === true && nhipHong.lan_chay === null && nhipHong.lan_chay_loi === false, 'quet: nhịp máy đọc hỏng không làm mất báo cáo');
  const nhipLoi = (cap) => dbTot({ docNhipMay: async () => ({ luc: '2026-11-12T00:55:00.000Z', trang_thai: 'loi', ghi_chu: 'kho sập', tuoi_phut: 10, cap_nhat: cap }) });
  ok((await xuLyQuet({ acc: ADMIN }, nhipLoi('2026-11-12T00:55:00.000Z'), BAY)).json.lan_chay_loi === true && (await xuLyQuet({ acc: ADMIN }, nhipLoi('2026-11-12T00:50:10.000Z'), BAY)).json.lan_chay_loi === true && (await xuLyQuet({ acc: ADMIN }, nhipLoi('2026-11-12T00:40:00.000Z'), BAY)).json.lan_chay_loi === false, 'quet: nhịp "loi" MỚI HƠN hoặc cùng lúc báo cáo (so bằng mili giây) → lan_chay_loi; nhịp lỗi cũ hơn báo cáo thì không');
  ok(!J(x1.json).includes('"html"') && x1.json.bao_cao.nguon[0].tt === 'ok', 'quet: phản hồi chỉ chứa dữ liệu đã làm sạch');

  // 3. Hợp đồng máy ↔ web: báo cáo THẬT do robot dựng, đi qua bộ làm sạch không rớt trường nào
  {
    const MAU = join(goc, 'worker-mac', 'mau-quet-phap-luat');
    const f = (n) => readFileSync(join(MAU, n), 'utf8');
    const traLoiOk = (text) => ({ ok: true, http: 200, text, loiKieu: '', lyDo: '', dung: false });
    const nguoiTai = (sitemap) => ({ soYeuCau: 0, async tai(url) { this.soYeuCau += 1; return url.endsWith('/sitemap.xml') ? traLoiOk(f('chi-muc.xml')) : url.endsWith('/sitemap/1.xml') ? traLoiOk(sitemap) : traLoiOk(url.includes('nghi-dinh-so-155') ? f('trang-nd-181-2025.html').split('Luật Thuế giá trị gia tăng').join('Luật Giao thông đường bộ') : f('trang-nd-181-2025.html')); } });
    const sm0 = f('sitemap-cat.xml');
    const r1 = await may.quetMotLuot({ trangThai: may.trangThaiRong(), nguoiTai: nguoiTai(sm0), bay: () => new Date('2026-11-11T00:45:00.000Z'), toiThieuMuc: 5 });
    const sm1 = sm0.replace('<lastmod>2026-11-10</lastmod>', '<lastmod>2026-11-12</lastmod>').replace('<lastmod>2026-11-10</lastmod>', '<lastmod>2026-11-12</lastmod>');
    const r2 = await may.quetMotLuot({ trangThai: may.docTrangThai(J(r1.trangThai)), nguoiTai: nguoiTai(sm1), bay: () => new Date('2026-11-12T00:45:00.000Z'), toiThieuMuc: 5 });
    const r3 = await may.quetMotLuot({ trangThai: may.docTrangThai(J(r2.trangThai)), nguoiTai: { soYeuCau: 0, async tai() { return { ok: false, http: 403, text: null, loiKieu: 'chan', lyDo: 'vbpl.vn trả mã 403 (từ chối truy cập), máy dừng ngay', dung: true }; } }, bay: () => new Date('2026-11-13T00:45:00.000Z'), toiThieuMuc: 5 });
    const KHOA_BG = ['id', 'so', 'ten', 'loai', 'coQuan', 'ban', 'hl', 'het', 'capNhat', 'lastmod', 'url', 'ky', 'cd', 'thay'];
    const doiChieu = (a, b) => KHOA_BG.every((k) => J(a[k]) === J(b[k])) && J(a.khoa) === J(b.khoa) && J(a.tinhTrang) === J(b.tinhTrang);
    const KHOA_NG = ['ma', 'ten', 'tt', 'ghi', 'soMuc', 'soDoi', 'soDoc', 'soKhop', 'soKhac', 'soCho', 'soTep', 'canhBao', 'hongNgayLien'];
    for (const [ten, kq] of [['lần đầu (ganDay)', r1], ['lần hai (mới + đổi + khác)', r2], ['lỗi 403 (lịch sử + nguồn lỗi)', r3]]) {
      const raw = JSON.parse(J(kq.baoCao)); const s = S(raw);
      ok(s.ok, `hợp đồng máy↔web (${ten}): báo cáo robot dựng đi qua bộ làm sạch`);
      if (!s.ok) continue;
      ok(['moi', 'ganDay'].every((d) => raw[d].length === s.bao_cao[d].length && raw[d].every((r, i) => doiChieu(r, s.bao_cao[d][i]))) && raw.khac.length === s.bao_cao.khac.length && raw.khac.every((r, i) => r.so === s.bao_cao.khac[i].so && r.ten === s.bao_cao.khac[i].ten && r.url === s.bao_cao.khac[i].url),
        `hợp đồng máy↔web (${ten}): mọi mục moi / ganDay / khac giữ NGUYÊN từng trường (id, so, ten, loai, coQuan, ban, hl, het, tinhTrang, capNhat, lastmod, url, ky, khoa, cd, thay)`);
      ok(KHOA_NG.every((k) => J(raw.nguon[0][k]) === J(s.bao_cao.nguon[0][k])) && (raw.nguon[0].loi || '') === s.bao_cao.nguon[0].loi && raw.lanDau === s.bao_cao.lanDau && raw.chay === s.bao_cao.chay, `hợp đồng máy↔web (${ten}): nguồn (ma, ten, tt, ghi, soMuc…, canhBao, loi), lanDau, chay giữ nguyên`);
    }
    ok(r2.baoCao.moi.length === 1 && r2.baoCao.moi[0].cd === 'doi' && r2.baoCao.khac.length === 1 && r2.baoCao.khac[0].ten.includes('Giao thông đường bộ'), 'hợp đồng: lượt hai có đúng 1 mục đổi khớp từ khoá và 1 mục đổi không khớp (khac) để đối chiếu');
    ok(r1.baoCao.ganDay.length === 6 && S(JSON.parse(J(r1.baoCao))).bao_cao.ganDay.some((g) => g.tinhTrang && g.tinhTrang.ma === 'HHL1P'), 'hợp đồng: 6 văn bản "gần đây" của mẫu thật tới được web, kèm tình trạng Bộ Tư pháp HHL1P');
    ok(r3.loi && S(JSON.parse(J(r3.baoCao))).bao_cao.nguon[0].tt === 'loi' && /403/.test(S(JSON.parse(J(r3.baoCao))).bao_cao.nguon[0].loi) && S(JSON.parse(J(r3.baoCao))).bao_cao.moi.length === r2.baoCao.moi.length, 'hợp đồng: báo cáo lỗi 403 tới được web với tt "loi" + lý do, VÀ vẫn mang lịch sử của lần trước');
    const qua = await xuLyQuet({ acc: ADMIN }, { docQuet: async () => ({ noi_dung: J(r2.baoCao), cap_nhat: '2026-11-12T00:50:10.000Z' }), docNhipMay: async () => null }, BAY);
    ok(qua.json.coBaoCao === true && qua.json.bao_cao.moi.length === r2.baoCao.moi.length && qua.json.bao_cao.khac.length === r2.baoCao.khac.length, 'hợp đồng: qua cả xuLyQuet vẫn đủ');
  }

  // 4. Route + cổng + tệp giao diện (đọc mã nguồn)
  {
    const route = readFileSync(join(goc, 'pages', 'api', 'phapluat', 'quet.js'), 'utf8');
    ok(/const g = await cong\(req, res, 'GET'\);\s*if \(!g\) return;/.test(route) && /await xuLyQuet\(\{ acc: g\.acc \}, db\)/.test(route) && /traLoi\(res, e, 'phapluat\/quet'\)/.test(route), 'quet route: qua cổng cong() đúng phương thức GET (đăng nhập + tab phapluat + no-store) trước khi làm gì, lỗi bất ngờ qua traLoi');
    ok(!/\be\.message\b/.test(route) && !/res\.status\(\d+\)\.json\(\{ error/.test(route) && ![...route.matchAll(/^import .*$/gm)].some((m) => /lib\/bq|htkd\/schema|bigquery/i.test(m[0])), 'quet route: không rò e.message, không tự trả chữ lỗi riêng, KHÔNG nhập BigQuery / schema');
    ok(/docTepGcs\(DUONG_BAO_CAO/.test(route) && /from '\.\.\/\.\.\/\.\.\/lib\/htkd\/gcsAnh\.mjs'/.test(route) && /docNhipMay/.test(route), 'quet route: đọc tệp báo cáo và nhịp từ kho tệp Google bằng đúng hàm của canh link (gcsAnh.mjs)');
    const maySrc = readFileSync(join(goc, 'worker-mac', 'quet-phap-luat.mjs'), 'utf8');
    ok(maySrc.includes(`'${DUONG_BAO_CAO}'`) && maySrc.includes(`'nhip-may/${KHOA_NHIP}.json'`), 'hợp đồng: tên tệp báo cáo và tệp nhịp ở web khớp với robot');
    const ui = readFileSync(join(goc, 'lib', 'phapluat', 'QuetTuDong.js'), 'utf8');
    const napUi = [...ui.matchAll(/^import\b[^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
    ok(J(napUi) === J(['react']), `quet giao diện: QuetTuDong.js chỉ nhập "react" (không mã máy chủ, không dữ liệu tĩnh) — nhập: ${napUi}`);
    ok(!/dangerouslySetInnerHTML|innerHTML|eval\(|new Function/.test(ui) && !/baocaosanv2|ket-qua\.json/i.test(ui) && /fetch\('\/api\/phapluat\/quet'/.test(ui) && /rel="noopener noreferrer"/.test(ui) && ui.includes('vbpl\\.vn\\/van-ban\\/chi-tiet\\/[A-Za-z0-9_-]{1,1200}$') && !ui.includes('startsWith(TIEN_TO)'), 'quet giao diện: không đặt HTML thô, không biết đường dẫn kho tệp, gọi /api/phapluat/quet, link mở tab mới có noopener, chỉ vẽ link khớp CHẶT quy tắc https://vbpl.vn/van-ban/chi-tiet/<mã> (không chỉ kiểm tiền tố)');
    ok(ui.includes('Tình trạng hiệu lực do Bộ Tư pháp xếp, AI chưa đọc văn bản; bấm để xem bản gốc'), 'quet giao diện: có câu nhắn bắt buộc "Tình trạng hiệu lực do Bộ Tư pháp xếp, AI chưa đọc văn bản; bấm để xem bản gốc"');
    const chuUi = ui.replace(/(trẻ|anh|chị|con) em/gi, '$1_em').replace(/em bé/gi, 'em_bé');
    ok(!/(^|[\s,.("“])[Ee]m[\s,.)]/m.test(chuUi), 'quet giao diện: chữ không dùng giọng "em" (người đọc là kế toán Cozy)');
    const tab = readFileSync(join(goc, 'lib', 'phapluat', 'PhapLuatTab.js'), 'utf8');
    ok((tab.match(/import QuetTuDong from '\.\/QuetTuDong\.js';/g) || []).length === 1 && (tab.match(/<QuetTuDong \/>/g) || []).length === 1 && tab.indexOf('<QuetTuDong />') > tab.indexOf('function ManMoi') && tab.indexOf('<QuetTuDong />') < tab.indexOf('function ManChuDe'), 'quet giao diện: PhapLuatTab.js chỉ thêm một dòng nhập và một chỗ gắn thẻ, nằm trong màn Cập nhật mới (ManMoi)');
    const tinh = readFileSync(join(goc, 'lib', 'phapluat', 'duLieu.mjs'), 'utf8');
    // Dữ liệu tĩnh chỉ được dẫn ĐÚNG MỘT văn bản trên vbpl.vn (bản hợp nhất 27/2026, nguồn có chữ của mức phạt hiện hành); mọi liên kết vbpl.vn khác (kể cả do máy quét sinh ra) bị chặn.
    const lkVbpl = tinh.match(/https:\/\/vbpl\.vn\/[^"'\s)]+/g) || [];
    ok(lkVbpl.every((u) => u.includes('/van-ban/chi-tiet/van-ban-hop-nhat-so-27-2026-vbhn-nd-btc-')) && !/quet\/ket-qua/.test(tinh), `quet: dữ liệu TĨNH (duLieu.mjs, ai cũng tải được) không chứa gì từ máy quét: chỉ được dẫn đúng bản hợp nhất 27/2026 trên vbpl.vn (${lkVbpl.length} liên kết)`);
  }

  // 5. Dựng thẻ giao diện thật bằng react-dom/server (cần SWC của Next; không có thì bỏ qua và nói rõ)
  {
    let dung = null; let lyDoBo = '';
    const tepTam = join(tmpdir(), `quet-view-${process.pid}.mjs`);
    try {
      const rq = createRequire(join(goc, 'package.json'));
      const swc = rq('next/dist/build/swc');
      const kq = await swc.transform(readFileSync(join(goc, 'lib', 'phapluat', 'QuetTuDong.js'), 'utf8'), { filename: 'QuetTuDong.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } }, target: 'es2020' }, module: { type: 'es6' }, sourceMaps: false });
      writeFileSync(tepTam, kq.code.replace(/from\s*(["'])(react(?:\/jsx-runtime)?)\1/g, (m, q, p) => `from ${J(pathToFileURL(rq.resolve(p)).href)}`), 'utf8');
      const mo = await import(pathToFileURL(tepTam).href);
      const React = rq('react'); const { renderToStaticMarkup } = rq('react-dom/server');
      dung = (st) => renderToStaticMarkup(React.createElement(mo.QuetView, { st, tai: () => {} }));
    } catch (e) { lyDoBo = String((e && e.message) || e).slice(0, 120); }
    finally { try { unlinkSync(tepTam); } catch { /* chưa tạo */ } }
    if (!dung) console.log(`  ↷ bỏ qua dựng thẻ giao diện QuetTuDong (${lyDoBo})`);
    else {
      const xong = (j) => dung({ tai: 'xong', j, loi: '' });
      const baoCao = (o = {}, ngoai = {}) => ({ ok: true, coBaoCao: true, bao_cao: S(baoCaoMau(o)).bao_cao, cap_nhat: '2026-11-12T00:50:10.000Z', tuoi_gio: 2.2, qua_han: false, lan_chay: null, lan_chay_loi: false, ...ngoai });
      ok(dung({ tai: 'dang', j: null, loi: '' }) === '' && xong(null) === '' && xong({ ok: true, coBaoCao: false, ly_do: 'chua_co' }) === '' && xong({ ok: false }) === '', 'quet thẻ: chưa tải xong / chưa có báo cáo / không có phản hồi → KHÔNG vẽ gì (tab y hệt hôm nay)');
      ok(/không đọc được \(báo cáo sai định dạng\)/.test(xong({ ok: true, coBaoCao: false, ly_do: 'loi_dinh_dang' })) && !/đã ghi báo cáo/.test(xong({ ok: true, coBaoCao: false, ly_do: 'loi_dinh_dang' })), 'quet thẻ: báo cáo CÓ nhưng sai định dạng → một dòng ghi chú nhỏ nói rõ (lỗi thật cần người xem), không khẳng định điều web không biết, không làm hỏng tab');
      ok(xong({ ok: true, coBaoCao: false, ly_do: 'khong_doc_duoc' }) === '' && dung({ tai: 'loi', j: null, loi: 'Lỗi 500' }) === '' && dung({ tai: 'loi', j: null, loi: 'Không kết nối được máy chủ.' }) === '', 'quet thẻ: kho tệp không trả lời (hoặc bản xem thử không có khoá kho tệp) / API lỗi / mất mạng → KHÔNG vẽ gì (tab y hệt hôm nay, người dùng tab không làm gì được với dòng đó)');
      const jLink = baoCao(); jLink.bao_cao.moi[0].url = 'https://vbpl.vn/van-ban/chi-tiet/../../x'; jLink.bao_cao.moi[0].ten = 'LINK-XAU';
      ok(!xong(jLink).includes('href="https://vbpl.vn/van-ban/chi-tiet/../../x"') && xong(jLink).includes('LINK-XAU'), 'quet thẻ: link có ".." (lọt qua kiểm tiền tố cũ, dù máy chủ đã chặn) KHÔNG được vẽ thành <a>; dòng văn bản vẫn hiện');
      const h = xong(baoCao());
      ok(h.includes('Văn bản mới từ máy quét') && h.includes('181/2025/NĐ-CP') && h.includes('Luật Thuế giá trị gia tăng') && h.includes('Hết hiệu lực một phần') && h.includes('01/07/2025') && h.includes('Mới thấy') && h.includes('>thuế<'), 'quet thẻ: bảng có số hiệu, trích yếu, ngày ban hành dạng dd/mm/yyyy, tình trạng theo Bộ Tư pháp, nhãn "Mới thấy", từ khoá khớp');
      ok(h.includes(`href="${URL_OK}"`) && h.includes('target="_blank"') && h.includes('rel="noopener noreferrer"') && h.includes('Tình trạng hiệu lực do Bộ Tư pháp xếp, AI chưa đọc văn bản; bấm để xem bản gốc'), 'quet thẻ: link bản gốc đúng, mở tab mới có noopener, có câu nhắn bắt buộc');
      ok(/class="pill pl-nt pl-vang">Hết hiệu lực một phần</.test(h) && /class="pill pl-nt ok">Còn hiệu lực</.test(xong(baoCao({ moi: [banGhiMau({ tinhTrang: { ten: 'Còn hiệu lực', ma: 'CHL' } })] }))) && /class="pill pl-nt pl-xam">Hết hiệu lực toàn bộ</.test(xong(baoCao({ moi: [banGhiMau({ tinhTrang: { ten: 'Hết hiệu lực toàn bộ', ma: 'HHL' } })] }))), 'quet thẻ: màu tình trạng — còn hiệu lực xanh, một phần vàng, toàn bộ xám');
      ok(xong(baoCao({ moi: [banGhiMau({ tinhTrang: null })] })).includes('Chưa có thông tin') && xong(baoCao({ moi: [banGhiMau({ cd: 'doi' })] })).includes('Có cập nhật'), 'quet thẻ: không có tình trạng → "Chưa có thông tin"; văn bản đổi → nhãn "Có cập nhật"');
      const hLoi = xong(baoCao({ nguon: [nguonMau({ tt: 'loi', loi: 'vbpl.vn trả mã 403 (từ chối truy cập), máy dừng ngay', hongNgayLien: 3 })] }));
      ok(hLoi.includes('Nguồn lỗi (3 ngày liền)') && hLoi.includes('vbpl.vn trả mã 403') && hLoi.includes('role="alert"') && hLoi.includes('var(--pl-do-nen)') && hLoi.includes('không phải “không có gì mới”') && hLoi.includes('181/2025/NĐ-CP'), 'quet thẻ: NGUỒN LỖI hiện đỏ kèm lý do, số ngày liền, nói rõ không phải "không có gì mới", vẫn hiện bảng các lần trước');
      ok(xong(baoCao({}, { qua_han: true, tuoi_gio: 52 })).includes('Báo cáo đã cũ') && xong(baoCao({}, { lan_chay_loi: true, lan_chay: { trang_thai: 'loi', ghi_chu: 'kho sập' } })).includes('Lượt quét gần nhất bị lỗi') && !xong(baoCao()).includes('Báo cáo đã cũ'), 'quet thẻ: báo cáo quá 30 giờ → cảnh báo "Báo cáo đã cũ"; lượt gần nhất lỗi → nói rõ đang hiện kết quả lượt trước; bình thường thì không có');
      const dau = xong(baoCao({ lanDau: true, moi: [], ganDay: [banGhiMau({ cd: 'gan', ten: 'Văn bản gần đây khớp từ khoá' })] }));
      ok(dau.includes('Lần quét đầu tiên') && dau.includes('chưa báo văn bản “mới”') && dau.includes('Văn bản gần đây khớp từ khoá') && !dau.includes('Mới thấy') && !dau.includes('Có cập nhật'), 'quet thẻ: lần đầu → nói rõ "máy mới ghi mốc, chưa báo mới" và hiện văn bản gần đây để thẻ không trống (không dán nhãn "Mới thấy" lên từng dòng)');
      const ct = xong(baoCao());
      ok(ct.includes('Chi tiết lượt quét gần nhất') && ct.includes('5000 mục sitemap') && ct.includes('<details'), 'quet thẻ: số liệu của máy gập vào "Chi tiết lượt quét gần nhất" (kế toán không phải đọc)');
      ok(ct.includes('Nguồn đọc được') && !ct.includes('Nguồn lỗi') && xong(baoCao({ nguon: [nguonMau({ tt: 'loi', loi: 'x' })] })).includes('>Nguồn lỗi<') && !xong(baoCao({ nguon: [nguonMau({ tt: 'loi', loi: 'x' })] })).includes('Nguồn đọc được'), 'quet thẻ: đầu thẻ nói rõ nguồn "đọc được" hay "lỗi" (nguồn lỗi còn có khung đỏ kèm lý do)');
      ok(xong(baoCao({ moi: [banGhiMau({ capNhat: '2026-11-10', lastmod: '2026-11-09' })] })).includes('Cập nhật trên vbpl.vn 10/11/2026') && xong(baoCao({ moi: [banGhiMau({ capNhat: null, lastmod: '2026-11-09' })] })).includes('Cập nhật trên vbpl.vn 09/11/2026'), 'quet thẻ: ngày cập nhật lấy theo trang (giờ Việt Nam), thiếu thì lùi về ngày trong sitemap (sitemap ghi ngày UTC nên có thể lệch một ngày)');
      const trongMuc = xong(baoCao({ moi: [], ganDay: [], khac: [] }));
      ok(trongMuc.includes('Chưa có văn bản mới nào khớp từ khoá') && !trongMuc.includes('<table'), 'quet thẻ: đã có mốc mà chưa có văn bản mới → nói rõ "chưa có", không vẽ bảng rỗng');
      const co2 = xong(baoCao({ moi: [banGhiMau()], ganDay: [banGhiMau({ id: 'g1', url: 'https://vbpl.vn/van-ban/chi-tiet/a--g1', ten: 'Có sẵn lúc bật', cd: 'gan' })] }));
      ok(co2.includes('<details') && co2.includes('1 văn bản có sẵn lúc bật máy quét'), 'quet thẻ: có mục mới thì văn bản "có sẵn lúc bật" gập vào <details>');
      const kh = xong(baoCao({ khac: [{ so: '1/QĐ', ten: 'Quyết định khác', url: URL_OK }, { so: '2/QĐ', ten: 'Quyết định nữa', url: 'https://vbpl.vn/van-ban/chi-tiet/b--2' }] }));
      ok(kh.includes('Xem thêm 2 văn bản đổi nhưng không khớp từ khoá') && kh.includes('<details') && kh.includes('Quyết định khác'), 'quet thẻ: "xem thêm N văn bản đổi nhưng không khớp từ khoá" gập lại');
      ok(xong(baoCao({ nguon: [nguonMau({ canhBao: ['Ngày 08/05/2026 có 3925 văn bản đổi cùng lúc'] })] })).includes('⚠ Ngày 08/05/2026 có 3925 văn bản đổi cùng lúc'), 'quet thẻ: cảnh báo của máy hiện ra');
      // chống XSS / link độc ngay cả khi dữ liệu lọt qua bộ làm sạch (phòng thủ lớp hai)
      const bay = { ok: true, coBaoCao: true, bao_cao: { v: 1, chay: '2026-11-12T00:50:03.123Z', lanDau: false, nguon: [{ ...nguonMau(), canhBao: [], loi: '' }], moi: [{ ...banGhiMau(), ten: '<img src=x onerror=alert(1)>', so: '<script>alert(1)</script>', url: 'javascript:alert(1)', khoa: ['"><b>'], tinhTrang: { ten: '<b>x</b>', ma: 'X' } }, { ...banGhiMau({ id: 'e2' }), url: 'https://evil.example/van-ban/chi-tiet/a--1' }], khac: [{ so: '1', ten: 'x', url: 'javascript:alert(1)' }], ganDay: [] }, cap_nhat: '2026-11-12T00:50:10.000Z', tuoi_gio: 1, qua_han: false, lan_chay: null, lan_chay_loi: false };
      const hx = xong(bay);
      ok(!hx.includes('<img') && !hx.includes('<script') && !hx.includes('<b>x') && hx.includes('&lt;img') && !/href="javascript:/.test(hx) && !hx.includes('href="https://evil.example'), 'quet thẻ: HTML trong tiêu đề/số hiệu/tên tình trạng bị thoát thành chữ; link javascript: và link ngoài vbpl.vn KHÔNG được vẽ thành <a href>');
      const chuHienThi = h.replace(/<[^>]*>/g, ' ');
      ok(!/(^|[\s,.("“])[Ee]m[\s,.)]/.test(chuHienThi.replace(/(trẻ|anh|chị|con) em/gi, '$1_em')), 'quet thẻ: chữ hiển thị không có giọng "em"');
    }
  }
}

// ═══ Hồ sơ ECO (NỘI BỘ): làm sạch, trạng thái, kho theo đường dẫn, không rò vào tệp tĩnh, giao diện ═══
{
  const gocRepo = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
  const ZW = String.fromCharCode(0x200b); const BIDI = String.fromCharCode(0x202e); const NUL = String.fromCharCode(0);
  const hs = (o = {}) => ({ v: 1, tieuDe: 'Hồ sơ thử', capNhat: '2026-11-17', ghi: 'Ghi chú thử', phan: [
    { id: 'phap-nhan', ten: 'Pháp nhân', noiBo: false, muc: [{ nhan: 'Tên', gt: 'Công ty thử', nguon: 'DNA', xn: '' }, { nhan: 'Hệ thống', gt: 'DMS', xn: 'Cần xác nhận cách xuất hóa đơn' }] },
    { id: 'nhan-su', ten: 'Nhân sự', noiBo: true, muc: [{ nhan: 'Quy mô', gt: '400 người' }] }], ...o });

  const s1 = lamSachHoSo(hs());
  ok(s1.ok && s1.ho_so.phan.length === 2 && s1.ho_so.phan[1].noiBo === true && s1.ho_so.phan[0].noiBo === false && s1.ho_so.capNhat === '2026-11-17' && s1.ho_so.phan[0].muc[1].xn === 'Cần xác nhận cách xuất hóa đơn' && s1.ho_so.phan[0].muc[0].xn === '', 'hồ sơ: bản hợp lệ qua bộ làm sạch, đủ phần, cờ nhạy cảm, ngày, nhãn cần xác nhận');
  ok(!lamSachHoSo(null).ok && !lamSachHoSo([]).ok && !lamSachHoSo('x').ok && !lamSachHoSo(hs({ v: 2 })).ok && !lamSachHoSo(hs({ phan: [] })).ok && !lamSachHoSo(hs({ phan: 'x' })).ok, 'hồ sơ: không phải đối tượng / sai phiên bản / không có phần → không dùng được');
  const hx = lamSachHoSo(hs({ phan: [{ id: 'Bad Id', ten: 'x', muc: [{ nhan: 'a', gt: 'b' }] }, { id: 'tot', ten: 'Tốt', muc: [{ nhan: 'a', gt: 'b' }, { nhan: '', gt: 'thiếu nhãn' }, { nhan: 'thiếu nội dung', gt: '' }, null, 5] }, { id: 'tot', ten: 'Trùng id', muc: [{ nhan: 'a', gt: 'b' }] }, { id: 'rong', ten: 'Rỗng', muc: [] }] }));
  ok(hx.ok && hx.ho_so.phan.length === 1 && hx.ho_so.phan[0].id === 'tot' && hx.ho_so.phan[0].muc.length === 1, 'hồ sơ: phần id sai dạng / trùng id / không có mục bị bỏ; mục thiếu nhãn hoặc nội dung (hoặc không phải đối tượng) bị bỏ');
  const nhieu = Array.from({ length: 50 }, (_, i) => ({ nhan: `n${i}`, gt: 'g' }));
  const hc = lamSachHoSo(hs({ phan: Array.from({ length: 20 }, (_, i) => ({ id: `p${i}`, ten: 'P', muc: nhieu })) }));
  ok(hc.ok && hc.ho_so.phan.length === TOI_DA_PHAN_HS && hc.ho_so.phan.every((p) => p.muc.length === TOI_DA_MUC_HS), 'hồ sơ: trần số phần và số mục');
  const dai = lamSachHoSo(hs({ phan: [{ id: 'a', ten: 'T'.repeat(500), muc: [{ nhan: 'N'.repeat(500), gt: 'G'.repeat(5000), nguon: 'S'.repeat(500), xn: 'X'.repeat(5000) }] }], ghi: 'g'.repeat(5000), tieuDe: 't'.repeat(500) }));
  const dm = dai.ho_so.phan[0];
  ok(dai.ok && dm.ten.length === 120 && dm.muc[0].nhan.length === 100 && dm.muc[0].gt.length === 1200 && dm.muc[0].nguon.length === 100 && dm.muc[0].xn.length === 600 && dai.ho_so.ghi.length === 800 && dai.ho_so.tieuDe.length === 120, 'hồ sơ: mọi chữ bị cắt đúng độ dài');
  const bay = lamSachHoSo(hs({ capNhat: '31/02/2026', phan: [{ id: 'a', ten: `Ti${ZW}êu${BIDI} đề\n`, extra: 'bỏ', muc: [{ nhan: `Nh${ZW}ãn`, gt: `<img src=x onerror=alert(1)> chữ${NUL} thật`, la: 'bỏ' }] }], truongLa: 1 }));
  ok(bay.ok && bay.ho_so.capNhat === '' && bay.ho_so.phan[0].ten === 'Tiêu đề' && bay.ho_so.phan[0].muc[0].nhan === 'Nhãn' && bay.ho_so.phan[0].muc[0].gt.includes('chữ thật') && J(Object.keys(bay.ho_so).sort()) === J(['capNhat', 'ghi', 'phan', 'tieuDe', 'v']) && J(Object.keys(bay.ho_so.phan[0]).sort()) === J(['id', 'muc', 'noiBo', 'ten']) && J(Object.keys(bay.ho_so.phan[0].muc[0]).sort()) === J(['gt', 'id', 'nguon', 'nhan', 'xn']), 'hồ sơ: ký tự vô hình/điều khiển bị bỏ, ngày không có thật → rỗng, trường lạ bị bỏ');
  // id của MỤC (tuỳ chọn): đúng dạng và không trùng trong phần thì giữ; sai dạng/trùng thì mục vẫn giữ, chỉ mất id (để "Áp dụng cho ECO" trỏ dua_tren được vào từng dòng)
  const hid = lamSachHoSo(hs({ phan: [{ id: 'a', ten: 'T', muc: [{ id: 'thue-suat', nhan: 'a', gt: 'b' }, { id: 'thue-suat', nhan: 'trùng', gt: 'b' }, { id: 'Sai Id', nhan: 'sai', gt: 'b' }, { id: 'x'.repeat(41), nhan: 'dài', gt: 'b' }, { nhan: 'không id', gt: 'b' }] }] }));
  ok(hid.ok && J(hid.ho_so.phan[0].muc.map((m) => m.id)) === J(['thue-suat', '', '', '', '']) && hid.ho_so.phan[0].muc.length === 5, 'hồ sơ: id của mục tuỳ chọn: đúng dạng và không trùng thì giữ; sai dạng, quá dài, trùng → mục vẫn giữ nhưng id rỗng');
  let nem = '';
  try { lamSachHoSo(hs({ phan: [{ id: 'a', ten: { toString: 1 }, muc: [{ nhan: { valueOf: 1 }, gt: { toString: 1 } }] }] })); } catch (e) { nem = String(e && e.message); }
  ok(!nem, `hồ sơ: chữ là đối tượng có toString bẩn → KHÔNG ném (${nem})`);

  const khoGia = (doc, ném) => ({ doc: async () => { if (ném) throw ném; return { doc, ver: 1 }; } });
  const logHs = []; const gocLogHs = console.error; console.error = (...a) => logHs.push(a.join(' '));
  const x0 = (await xuLyHoSo({ kho: null })).json;
  const x1 = (await xuLyHoSo({ kho: khoGia(null) })).json;
  const x2 = (await xuLyHoSo({ kho: khoGia(null, new Error('PHẢI-KHÔNG-RÒ: bucket baocaosanv2 quyền sai')) })).json;
  const x3 = (await xuLyHoSo({ kho: khoGia({ v: 2 }) })).json;
  const x4 = (await xuLyHoSo({ kho: khoGia(hs()) })).json;
  const x5 = (await xuLyHoSo({ kho: khoGia('không phải đối tượng') })).json;
  console.error = gocLogHs;
  ok(x0.ok && x0.coHoSo === false && x0.ly_do === 'chua_bat' && x1.coHoSo === false && x1.ly_do === 'chua_co' && x3.ly_do === 'loi_dinh_dang' && x5.ly_do === 'loi_dinh_dang', 'hồ sơ: chưa bật nơi lưu / chưa nạp / sai phiên bản / không phải đối tượng → coHoSo false kèm lý do');
  ok(x2.coHoSo === false && x2.ly_do === 'khong_doc_duoc' && !J(x2).includes('PHẢI-KHÔNG-RÒ') && !J(x2).includes('baocaosanv2') && logHs.some((l) => l.includes('PHẢI-KHÔNG-RÒ')), 'hồ sơ: đọc kho tệp hỏng → câu chung, KHÔNG rò chữ gốc ra phản hồi (chỉ nằm trong log máy chủ)');
  ok(x4.coHoSo === true && x4.ho_so.phan.length === 2 && x4.ho_so.phan[0].muc[1].xn === 'Cần xác nhận cách xuất hóa đơn', 'hồ sơ: có hồ sơ hợp lệ → coHoSo true, nội dung đã làm sạch');

  // kho theo đường dẫn: mỗi tệp một kho, cùng bucket; kho bộ nhớ (dev) cũng mỗi tệp một bản và nhận nội dung ban đầu
  let dung = 0; const giaHs = async () => { dung += 1; return { bucket: () => ({ file: () => ({}) }) }; };
  const envG = { PHAPLUAT_KHO: 'gcs', PHAPLUAT_GCS_BUCKET: 'bucket-hs-thu' };
  const kA = await layKho(envG, giaHs); const kB = await layKho(envG, giaHs, DUONG_HO_SO); const kB2 = await layKho(envG, giaHs, DUONG_HO_SO);
  ok(kA && kB && kA !== kB && kB2 === kB && DUONG_HO_SO === 'phapluat/ho-so-eco.json', 'hồ sơ: layKho theo đường dẫn tệp: tệp trạng thái và tệp hồ sơ là hai kho khác nhau, gọi lại cùng đường dẫn thì dùng lại');
  const nh1 = await layKho({ PHAPLUAT_KHO: 'nho', NODE_ENV: 'development' }, giaHs, DUONG_HO_SO, { x: 1 });
  const nh2 = await layKho({ PHAPLUAT_KHO: 'nho', NODE_ENV: 'development' }, giaHs, DUONG_HO_SO, { x: 2 });
  const nhTt = await layKho({ PHAPLUAT_KHO: 'nho', NODE_ENV: 'development' }, giaHs);
  ok(nh1 === nh2 && (await nh1.doc()).doc.x === 1 && nhTt !== nh1 && await layKho({ PHAPLUAT_KHO: 'nho', NODE_ENV: 'production' }, giaHs, DUONG_HO_SO, { x: 1 }) === null, 'hồ sơ: kho bộ nhớ (dev) mỗi tệp một bản, nhận nội dung ban đầu lần đầu, bị chặn ở production');

  // route + giao diện + vỏ tab + tệp tĩnh
  const route = readFileSync(join(gocRepo, 'pages', 'api', 'phapluat', 'hoso.js'), 'utf8');
  ok(/cong\(req, res, 'GET'\)/.test(route) && /layKho\(process\.env, undefined, DUONG_HO_SO, dau\)/.test(route) && /xuLyHoSo/.test(route) && /NODE_ENV !== 'production'/.test(route) && !/from\s+['"][^'"]*(\/bq|bigquery)/i.test(route), 'hồ sơ: route chỉ GET qua cổng chung, đọc kho tệp (không BigQuery), biến thử bằng tệp cục bộ chỉ ngoài production');
  const ui = readFileSync(join(gocRepo, 'lib', 'phapluat', 'HoSoEco.js'), 'utf8');
  const napUi = [...ui.matchAll(/^import\b[^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  ok(J(napUi) === J(['react']) && !/dangerouslySetInnerHTML|innerHTML|eval\(|new Function/.test(ui) && !/baocaosanv2|ho-so-eco\.json|0101341616/.test(ui) && /fetch\('\/api\/phapluat\/hoso'/.test(ui), `hồ sơ: HoSoEco.js chỉ nhập "react" (nhập: ${napUi}), không HTML thô, không biết đường dẫn kho tệp, không chứa nội dung hồ sơ`);
  const tab = readFileSync(join(gocRepo, 'lib', 'phapluat', 'PhapLuatTab.js'), 'utf8');
  ok(/import \{ useHoSo, coHoSo, demPhan, ManHoSoEco \} from '\.\/HoSoEco\.js';/.test(tab) && /m\[0\] !== 'eco' \|\| coHoSo\(hs\) \|\| man === 'eco'/.test(tab) && /man === 'eco' && <ManHoSoEco hs=\{hs\} \/>/.test(tab), 'hồ sơ: vỏ tab chỉ hiện nút Hồ sơ ECO khi có hồ sơ (hoặc mở thẳng bằng đường dẫn) và vẽ ManHoSoEco');
  const tinh = readFileSync(join(gocRepo, 'lib', 'phapluat', 'duLieu.mjs'), 'utf8');
  // Danh sách dấu hiệu nội bộ THẬT nằm ở lib/phapluat/maychu/noi-bo-cam.json và CHỈ có trên web Cozy (chính danh sách này là thông tin nội bộ của khách nên không
  // đưa vào repo cozy-phapluat, .gitignore chặn). Repo cozy-phapluat dùng noi-bo-cam.mau.json (dấu hiệu về cấu trúc, không nhạy cảm); khi đồng bộ sang web Cozy,
  // bộ kiểm này chạy lại với danh sách thật.
  const dirKiemNoiBo = dirname(fileURLToPath(import.meta.url));
  const tepNoiBo = join(dirKiemNoiBo, existsSync(join(dirKiemNoiBo, 'noi-bo-cam.json')) ? 'noi-bo-cam.json' : 'noi-bo-cam.mau.json');
  const DAU_HIEU_NOI_BO = JSON.parse(readFileSync(tepNoiBo, 'utf8'));
  ok(Array.isArray(DAU_HIEU_NOI_BO) && DAU_HIEU_NOI_BO.length >= 3 && DAU_HIEU_NOI_BO.every((k) => typeof k === 'string' && k.length >= 4), 'hồ sơ: danh sách dấu hiệu nội bộ đọc được (≥ 3 mục chữ, mỗi mục ≥ 4 ký tự)');
  ok(DAU_HIEU_NOI_BO.every((k) => !tinh.includes(k)), `hồ sơ: dữ liệu TĨNH (duLieu.mjs, ai cũng tải được) không chứa dữ kiện nội bộ của Hồ sơ ECO (${DAU_HIEU_NOI_BO.filter((k) => tinh.includes(k)).join(', ')})`);

  // dựng giao diện thật (cần SWC của Next; không có thì bỏ qua và nói rõ)
  {
    let dungHs = null; let lyDoHs = '';
    const tepHs = join(tmpdir(), `hs-view-${process.pid}.mjs`);
    try {
      const rq = createRequire(join(gocRepo, 'package.json'));
      const swc = rq('next/dist/build/swc');
      const kq = await swc.transform(ui, { filename: 'HoSoEco.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } }, target: 'es2020' }, module: { type: 'es6' }, sourceMaps: false });
      writeFileSync(tepHs, kq.code.replace(/from\s*(["'])(react(?:\/jsx-runtime)?)\1/g, (m, q, p) => `from ${J(pathToFileURL(rq.resolve(p)).href)}`), 'utf8');
      const mo = await import(pathToFileURL(tepHs).href);
      const React = rq('react'); const { renderToStaticMarkup } = rq('react-dom/server');
      dungHs = (st) => renderToStaticMarkup(React.createElement(mo.ManHoSoEco, { hs: st }));
    } catch (e) { lyDoHs = String((e && e.message) || e).slice(0, 120); }
    finally { try { unlinkSync(tepHs); } catch { /* chưa tạo */ } }
    if (!dungHs) console.log(`  ↷ bỏ qua dựng giao diện HoSoEco (${lyDoHs})`);
    else {
      const coH = (ho) => ({ tai: 'xong', j: { ok: true, coHoSo: true, ho_so: lamSachHoSo(ho).ho_so } });
      ok(dungHs({ tai: 'dang', j: null }).includes('Đang tải') && dungHs({ tai: 'xong', j: null }).includes('Chưa có Hồ sơ ECO') && dungHs({ tai: 'xong', j: { ok: true, coHoSo: false, ly_do: 'chua_co' } }).includes('Chưa có Hồ sơ ECO'), 'hồ sơ giao diện: đang tải / chưa có hồ sơ → câu báo ngắn, không hỏng');
      const h = dungHs(coH(hs()));
      ok(h.includes('NỘI BỘ, không đưa ra ngoài') && h.includes('Pháp nhân') && h.includes('Nhân sự') && h.includes('Công ty thử') && h.includes('Cần xác nhận.') && h.includes('Cần xác nhận cách xuất hóa đơn') && h.includes('Nhạy cảm') && h.includes('cập nhật 17/11/2026') && h.includes('1 chỗ cần chị Quỳnh xác nhận') && h.includes('Nguồn: DNA'), 'hồ sơ giao diện: đủ cảnh báo nội bộ, các phần, nhãn Nhạy cảm, ngày cập nhật, số chỗ cần xác nhận, nguồn');
      const hxss = dungHs(coH(hs({ phan: [{ id: 'a', ten: 'T', muc: [{ nhan: '<script>x</script>', gt: '<img src=x onerror=alert(1)>', xn: '<b>đậm</b>' }] }] })));
      ok(!hxss.includes('<img') && !hxss.includes('<script') && !hxss.includes('<b>đậm') && hxss.includes('&lt;img'), 'hồ sơ giao diện: HTML trong chữ bị thoát, không thành thẻ');
      ok(!/(^|[\s,.("“])[Ee]m[\s,.)]/.test(h.replace(/<[^>]*>/g, ' ').replace(/(trẻ|anh|chị|con) em/gi, '$1_em')), 'hồ sơ giao diện: chữ cố định không dùng giọng "em"');
    }
  }
}

// ═══ "Áp dụng cho ECO" (NỘI BỘ): làm sạch, trạng thái, kiểm chéo với Hồ sơ ECO và id văn bản, không rò vào tệp tĩnh, giao diện ═══
{
  const gocRepo = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
  const ZW = String.fromCharCode(0x200b); const NUL = String.fromCharCode(0);
  const mu = (o = {}) => ({ id: 'nd-399-2026', ap: 'truc_tiep', tom: 'Lương tối thiểu vùng tăng từ 01/01/2027.', ly: ['Có người làm việc ở Thanh Oai.'], dua_tren: ['nhan-su/dia-diem'], xn: ['Chị Hà xác nhận địa chỉ làm việc.'], hd: [{ he: 'Nhân sự', text: 'Rà bảng lương.', xn: 'Chưa biết ai sát mức tối thiểu.' }, { he: 'ASIA', text: 'Cập nhật bảng lương.' }], ...o });
  const ad = (muc = [mu()], o = {}) => ({ v: 1, capNhat: '2026-11-17', ghi: 'Ghi thử', muc, ...o });

  const a1 = lamSachApDung(ad());
  ok(a1.ok && a1.ap_dung.muc.length === 1 && a1.ap_dung.muc[0].ap === 'truc_tiep' && a1.ap_dung.muc[0].hd.length === 2 && a1.ap_dung.muc[0].hd[0].he === 'Nhân sự' && a1.ap_dung.muc[0].hd[1].xn === '' && a1.ap_dung.capNhat === '2026-11-17' && a1.ap_dung.muc[0].dua_tren[0] === 'nhan-su/dia-diem', 'áp dụng: bản hợp lệ qua bộ làm sạch, đủ mức, lý do, căn cứ hồ sơ, việc theo hệ thống');
  ok(!lamSachApDung(null).ok && !lamSachApDung([]).ok && !lamSachApDung('x').ok && !lamSachApDung(ad([mu()], { v: 2 })).ok && !lamSachApDung(ad([])).ok && !lamSachApDung(ad('x')).ok, 'áp dụng: không phải đối tượng / sai phiên bản / không có mục → không dùng được');
  ok(J(MUC_AP_DUNG) === J(['truc_tiep', 'gian_tiep', 'khong', 'chua_ro']) && HE_THONG.includes('DMS') && HE_THONG.includes('ASIA') && HE_THONG.includes('Hóa đơn') && HE_THONG.includes('Hạch toán') && HE_THONG.includes('Kê khai') && HE_THONG.includes('Hợp đồng') && HE_THONG.includes('Khác'), 'áp dụng: bốn mức và các hệ thống chị Quỳnh nêu (DMS, ASIA, hóa đơn, hạch toán, kê khai, hợp đồng) có đủ');
  const sai1 = lamSachApDung(ad([mu({ ap: 'rat_cao' }), mu({ id: 'Bad Id' }), mu({ id: 'x'.repeat(41) }), mu({ id: 'kha', tom: '' }), mu({ id: 'kha', tom: `  ${ZW} ` }), mu({ id: 'tot' }), mu({ id: 'tot', tom: 'trùng id' }), null, 5, mu({ id: 5 })]));
  ok(sai1.ok && sai1.ap_dung.muc.length === 1 && sai1.ap_dung.muc[0].id === 'tot', 'áp dụng: mức lạ / id sai dạng / id quá dài / thiếu tóm tắt / id trùng / không phải đối tượng → mục bị bỏ, chỉ còn mục tốt');
  const nhieu = lamSachApDung(ad(Array.from({ length: 90 }, (_, i) => mu({ id: `vb-${i}` }))));
  ok(nhieu.ok && nhieu.ap_dung.muc.length === TOI_DA_MUC_AD, `áp dụng: trần số mục (${TOI_DA_MUC_AD})`);
  const day = lamSachApDung(ad([mu({
    tom: 'T'.repeat(2000), ly: Array.from({ length: 20 }, () => 'L'.repeat(2000)), xn: Array.from({ length: 20 }, () => 'X'.repeat(2000)),
    dua_tren: Array.from({ length: 20 }, (_, i) => `phan-${i}`), hd: Array.from({ length: 20 }, () => ({ he: 'DMS', text: 'H'.repeat(3000), xn: 'Y'.repeat(3000) })),
  })], { ghi: 'g'.repeat(3000) }));
  const dm = day.ap_dung.muc[0];
  ok(day.ok && dm.tom.length === 500 && dm.ly.length === TOI_DA_LY && dm.ly.every((x) => x.length === 600) && dm.xn.length === TOI_DA_XN_AD && dm.xn.every((x) => x.length === 500) && dm.dua_tren.length === TOI_DA_DUA_TREN && dm.hd.length === TOI_DA_HD && dm.hd.every((h) => h.text.length === 700 && h.xn.length === 400) && day.ap_dung.ghi.length === 600, 'áp dụng: mọi chữ và mọi danh sách bị cắt đúng độ dài, đúng số lượng');
  // chữ bị cắt: script nạp dùng chuBiCat để DỪNG thay vì đăng câu cụt
  const cc = (o) => { const t = ad([mu(o)]); return chuBiCat(t, lamSachApDung(t).ap_dung); };
  ok(cc({}).length === 0 && cc({ tom: '  Tóm   tắt  \n thường ' }).length === 0, 'chữ bị cắt: bản vừa độ dài (kể cả thừa khoảng trắng) → không báo gì');
  ok(J(cc({ tom: 'T'.repeat(600) })) === J(['nd-399-2026: tom']) && J(cc({ ly: ['ngắn', 'L'.repeat(700)] })) === J(['nd-399-2026: ly[1]']) && J(cc({ xn: ['X'.repeat(600)] })) === J(['nd-399-2026: xn[0]']), 'chữ bị cắt: tóm tắt / ý lý do / chỗ cần xác nhận dài quá trần → báo đúng chỗ');
  ok(J(cc({ hd: [{ he: 'DMS', text: 'H'.repeat(800), xn: 'Y'.repeat(500) }] })) === J(['nd-399-2026: hd[0].text', 'nd-399-2026: hd[0].xn']), 'chữ bị cắt: việc theo hệ thống dài quá trần (chữ và chỗ cần xác nhận) → báo đúng chỗ');
  ok(cc({ ly: Array.from({ length: 8 }, (_, i) => `ý ${i}`) }).some((l) => l.includes('ly còn 8 ý, chỉ giữ 6')) && cc({ hd: Array.from({ length: 10 }, (_, i) => ({ he: 'DMS', text: `việc ${i}` })) }).some((l) => l.includes('hd còn 10 việc, chỉ giữ 8')) && cc({ dua_tren: Array.from({ length: 10 }, (_, i) => `phan-${i}`) }).some((l) => l.includes('dua_tren còn 10, chỉ giữ 8')), 'chữ bị cắt: quá nhiều ý / việc / căn cứ so với trần số lượng → báo');
  ok(chuBiCat({ ...ad(), ghi: 'g'.repeat(700) }, lamSachApDung({ ...ad(), ghi: 'g'.repeat(700) }).ap_dung).includes('ghi'), 'chữ bị cắt: ghi chú chung dài quá trần → báo');

  const dt = lamSachApDung(ad([mu({ dua_tren: ['phan-a', 'phan-a', 'phan-a/muc-b', 'Sai Dang', 'a/b/c', 'a//b', '/x', 'x'.repeat(81), 7, null, '../etc'] })]));
  ok(J(dt.ap_dung.muc[0].dua_tren) === J(['phan-a', 'phan-a/muc-b']), 'áp dụng: dua_tren chỉ nhận "phần" hoặc "phần/mục" đúng dạng, bỏ trùng, bỏ đường dẫn lạ');
  const hl = lamSachApDung(ad([mu({ hd: [{ he: 'Máy chủ thần', text: 'Việc lạ hệ.' }, { he: 'Hóa đơn', text: '' }, { text: 'Không ghi hệ.' }, null, 'x', { he: 'DMS', text: 'Tốt.', la: 'bỏ' }] })]));
  ok(J(hl.ap_dung.muc[0].hd.map((h) => `${h.he}:${h.text}`)) === J(['Khác:Việc lạ hệ.', 'Khác:Không ghi hệ.', 'DMS:Tốt.']) && J(Object.keys(hl.ap_dung.muc[0].hd[2]).sort()) === J(['he', 'text', 'xn']), 'áp dụng: hệ thống lạ → "Khác"; việc không có chữ bị bỏ; trường lạ bị bỏ');
  const bay = lamSachApDung(ad([mu({ tom: `<img src=x onerror=alert(1)> Tóm${ZW} tắt${NUL} thật`, extra: 'bỏ', ly: [`Ý${ZW} một`, '', '   ', 5, null] })], { truongLa: 1, capNhat: '31/02/2026' }));
  ok(bay.ok && bay.ap_dung.muc[0].tom.includes('Tóm tắt thật') && !bay.ap_dung.muc[0].tom.includes(ZW) && J(bay.ap_dung.muc[0].ly) === J(['Ý một']) && bay.ap_dung.capNhat === '' && J(Object.keys(bay.ap_dung).sort()) === J(['capNhat', 'ghi', 'muc', 'v']) && J(Object.keys(bay.ap_dung.muc[0]).sort()) === J(['ap', 'dua_tren', 'hd', 'id', 'ly', 'tom', 'xn']), 'áp dụng: ký tự vô hình/điều khiển bị bỏ, ngày không có thật → rỗng, trường lạ bị bỏ, chữ không phải chuỗi bị bỏ');
  let nem = '';
  try { lamSachApDung(ad([mu({ tom: { toString: 1 }, ly: [{ valueOf: 1 }], hd: [{ he: { toString: 1 }, text: { valueOf: 1 } }] }), mu({ id: { toString: 1 } })])); lamSachApDung({ v: 1, muc: { length: 3 } }); } catch (e) { nem = String(e && e.message); }
  ok(!nem, `áp dụng: chữ là đối tượng có toString bẩn / "muc" không phải mảng → KHÔNG ném (${nem})`);

  const khoGia = (doc, ném) => ({ doc: async () => { if (ném) throw ném; return { doc, ver: 1 }; } });
  const logAd = []; const gocLogAd = console.error; console.error = (...x) => logAd.push(x.join(' '));
  const y0 = (await xuLyApDung({ kho: null })).json;
  const y1 = (await xuLyApDung({ kho: khoGia(null) })).json;
  const y2 = (await xuLyApDung({ kho: khoGia(null, new Error('PHẢI-KHÔNG-RÒ: bucket baocaosanv2 quyền sai')) })).json;
  const y3 = (await xuLyApDung({ kho: khoGia({ v: 2 }) })).json;
  const y4 = (await xuLyApDung({ kho: khoGia(ad()) })).json;
  const y5 = (await xuLyApDung({ kho: khoGia('không phải đối tượng') })).json;
  console.error = gocLogAd;
  ok(y0.ok && y0.coApDung === false && y0.ly_do === 'chua_bat' && y1.coApDung === false && y1.ly_do === 'chua_co' && y3.ly_do === 'loi_dinh_dang' && y5.ly_do === 'loi_dinh_dang', 'áp dụng: chưa bật nơi lưu / chưa nạp / sai phiên bản / không phải đối tượng → coApDung false kèm lý do');
  ok(y2.coApDung === false && y2.ly_do === 'khong_doc_duoc' && !J(y2).includes('PHẢI-KHÔNG-RÒ') && !J(y2).includes('baocaosanv2') && logAd.some((l) => l.includes('PHẢI-KHÔNG-RÒ')), 'áp dụng: đọc kho tệp hỏng → câu chung, KHÔNG rò chữ gốc ra phản hồi (chỉ nằm trong log máy chủ)');
  ok(y4.coApDung === true && y4.ap_dung.muc.length === 1 && y4.ap_dung.muc[0].hd[0].he === 'Nhân sự', 'áp dụng: có tệp hợp lệ → coApDung true, nội dung đã làm sạch');

  // kiểm chéo (dùng ở script nạp): id văn bản thật, dua_tren có thật trong hồ sơ, mức nào cũng phải có căn cứ
  const hoSoMau = lamSachHoSo({ v: 1, phan: [{ id: 'nhan-su', ten: 'Nhân sự', muc: [{ id: 'dia-diem', nhan: 'Địa điểm', gt: 'x' }, { nhan: 'Không id', gt: 'y' }] }, { id: 'kenh-ban', ten: 'Kênh', muc: [{ nhan: 'NPP', gt: 'z' }] }] }).ho_so;
  const idVb = new Set(['nd-399-2026', 'cv-7888', 'cd-phi-trung-bay']);
  const kc = (muc) => kiemCheoApDung(lamSachApDung(ad(muc)).ap_dung, idVb, hoSoMau);
  ok(kc([mu()]).length === 0 && kc([mu({ dua_tren: ['kenh-ban'] })]).length === 0, 'kiểm chéo: mục hợp lệ (căn cứ là "phần/mục" hoặc cả "phần") → không lỗi');
  ok(kc([mu({ id: 'vb-khong-co' })]).some((l) => l.includes('vb-khong-co') && l.includes('không phải id')), 'kiểm chéo: id không phải văn bản hay chủ đề nào của tab → báo lỗi');
  ok(kc([mu({ dua_tren: ['nhan-su/dong-ma-tui-che'] })]).some((l) => l.includes('không có trong Hồ sơ ECO')) && kc([mu({ dua_tren: ['phan-la'] })]).some((l) => l.includes('không có trong Hồ sơ ECO')) && kc([mu({ dua_tren: ['nhan-su/khong-id'] })]).length === 1, 'kiểm chéo: dua_tren trỏ tới phần hoặc mục KHÔNG có trong Hồ sơ ECO → báo lỗi (kể cả mục chưa có id)');
  ok(kc([mu({ dua_tren: [] })]).some((l) => l.includes('không có dua_tren')) && kc([mu({ ap: 'gian_tiep', dua_tren: [] })]).some((l) => l.includes('không có dua_tren')) && kc([mu({ ap: 'khong', dua_tren: [], hd: [], xn: [] })]).length === 0 && kc([mu({ ap: 'chua_ro', dua_tren: [] })]).length === 0, 'kiểm chéo: kết luận "có áp dụng" (trực tiếp/gián tiếp) mà không có căn cứ hồ sơ → lỗi; mức "không" được trống; "chưa rõ" (ví dụ văn bản chưa đọc được) không bắt buộc căn cứ');
  ok(kc([mu({ hd: [], xn: [] })]).some((l) => l.includes('không có việc theo hệ thống')) && kc([mu({ ap: 'chua_ro', xn: [] })]).some((l) => l.includes('chua_ro mà không nói cần xác nhận')) && kc([mu({ ap: 'chua_ro', hd: [] })]).length === 0, 'kiểm chéo: mức có áp dụng mà không có việc cũng không có chỗ xác nhận → lỗi; chua_ro bắt buộc nói cần xác nhận gì');

  // kho theo đường dẫn: tệp áp dụng là kho thứ ba, cùng bucket
  const giaAd = async () => ({ bucket: () => ({ file: () => ({}) }) });
  const envG = { PHAPLUAT_KHO: 'gcs', PHAPLUAT_GCS_BUCKET: 'bucket-ad-thu' };
  const kTt = await layKho(envG, giaAd); const kHs = await layKho(envG, giaAd, DUONG_HO_SO); const kAd = await layKho(envG, giaAd, DUONG_AP_DUNG); const kAd2 = await layKho(envG, giaAd, DUONG_AP_DUNG);
  ok(kTt && kHs && kAd && kAd !== kHs && kAd !== kTt && kAd2 === kAd && DUONG_AP_DUNG === 'phapluat/ap-dung-eco.json', 'áp dụng: layKho theo đường dẫn: trạng thái, hồ sơ, áp dụng là ba kho khác nhau, gọi lại cùng đường dẫn thì dùng lại');

  // route + giao diện + vỏ tab + tệp tĩnh + script nạp
  const route = readFileSync(join(gocRepo, 'pages', 'api', 'phapluat', 'apdung.js'), 'utf8');
  ok(/cong\(req, res, 'GET'\)/.test(route) && /layKho\(process\.env, undefined, DUONG_AP_DUNG, dau\)/.test(route) && /xuLyApDung/.test(route) && /NODE_ENV !== 'production'/.test(route) && !/from\s+['"][^'"]*(\/bq|bigquery)/i.test(route), 'áp dụng: route chỉ GET qua cổng chung, đọc kho tệp (không BigQuery), biến thử bằng tệp cục bộ chỉ ngoài production');
  const ui = readFileSync(join(gocRepo, 'lib', 'phapluat', 'ApDungEco.js'), 'utf8');
  const napUi = [...ui.matchAll(/^import\b[^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
  ok(J(napUi) === J(['react']) && !/dangerouslySetInnerHTML|innerHTML|eval\(|new Function/.test(ui) && !/baocaosanv2|ap-dung-eco\.json|0101341616/.test(ui) && /fetch\('\/api\/phapluat\/apdung'/.test(ui), `áp dụng: ApDungEco.js chỉ nhập "react" (nhập: ${napUi}), không HTML thô, không biết đường dẫn kho tệp, không chứa nội dung`);
  const tab = readFileSync(join(gocRepo, 'lib', 'phapluat', 'PhapLuatTab.js'), 'utf8');
  ok(/import \{ useApDung, timApDung, KhoiApDungEco \} from '\.\/ApDungEco\.js';/.test(tab) && /<KhoiApDungEco ad=\{ad\} hs=\{hs\} id=\{n\.id\} \/>/.test(tab) && /timApDung\(ad, t\.id\)/.test(tab) && /tieuDe="2\. ECO áp dụng thế nào"/.test(tab) && /const ad = useApDung\(\)/.test(tab), 'áp dụng: vỏ tab gọi useApDung một lần, vẽ khối trong phiếu và thay phần 2 của trang chủ đề khi có mục (không có thì giữ ô báo cũ)');
  // chủ đề theo mảng: mảng nào chưa có chủ đề thì không có nút "Theo chủ đề"; đổi mảng giữ màn chủ đề và về chủ đề đầu của mảng mới; chủ đề không ghi area là Thuế
  ok(/const khuCuaChuDe = \(t\) => t\.area \|\| 'thue';/.test(tab) && /const chuDeCua = \(a\) => THEMES\.filter\(\(t\) => khuCuaChuDe\(t\) === a\);/.test(tab)
    && /\(m\[0\] !== 'cd' \|\| chuDeCua\(area\)\.length > 0\)/.test(tab) && /cd: chuDeCua\(area\)\.length/.test(tab)
    && /<ManChuDe area=\{area\} khoa=\{khoa\}/.test(tab) && /const ds = chuDeCua\(area\);/.test(tab) && /chuDeCua\(k\)\[0\]\.id\.slice\(3\)/.test(tab) && /man: m\[2\] === 'cd' && chuDeCua\(m\[1\]\)\.length === 0 \? 'hl' : m\[2\]/.test(tab),
  'chủ đề theo mảng: vỏ tab lọc chủ đề theo mảng, ẩn nút khi mảng chưa có chủ đề, đổi mảng về chủ đề đầu của mảng mới, đường dẫn trực tiếp chỉ mở màn chủ đề khi mảng có chủ đề');
  // ba phần pháp lý công khai của phiếu: vỏ tab phải vẽ chúng (chuyển tiếp, rủi ro và mức phạt, trích nguyên văn), chữ trích có dấu nháy, không HTML thô
  ok(/<PhanPhieuPhapLy n=\{n\} \/>/.test(tab) && /<h3>Quy định chuyển tiếp<\/h3>/.test(tab) && /<h3>Rủi ro và mức phạt<\/h3>/.test(tab) && /<h3>Trích nguyên văn /.test(tab) && /n\.chuyen\.map/.test(tab) && /n\.phat\.map/.test(tab) && /n\.trich\.map/.test(tab) && /“\{t\.quote\}”/.test(tab) && /\{n\.trichGhi && <p className="pl-cho">\{n\.trichGhi\}<\/p>\}/.test(tab), 'phiếu: vỏ tab vẽ quy định chuyển tiếp, rủi ro và mức phạt, trích nguyên văn (có dấu nháy) và lý do chưa trích');
  // Nội dung chính (tóm tắt ngắn của văn bản, chị Quỳnh xin 28/11): bảng Đang hiệu lực vẽ d.nd ngay dưới tiêu đề (chữ thường, không HTML thô), tìm kiếm quét cả chữ tóm tắt, và có lời nhắc đây là AI tóm tắt, chờ duyệt, chưa tính văn bản sửa đổi chưa đọc
  ok(/\{d\.nd && d\.nd\.length > 0 && \(/.test(tab) && /<span className="pl-nd-nhan">Nội dung chính<\/span>/.test(tab) && /d\.nd\.map\(\(x\) => <li key=\{x\}>\{x\}<\/li>\)/.test(tab)
    && /\$\{\(d\.nd \|\| \[\]\)\.join\(' '\)\}/.test(tab) && /docs\.some\(\(d\) => d\.nd && d\.nd\.length > 0\)/.test(tab) && /do AI tóm tắt từ bản gốc, chờ người duyệt/.test(tab) && /chưa tính các văn bản sửa đổi mà cột Tình trạng ghi là chưa đọc/.test(tab) && !/dangerouslySetInnerHTML/.test(tab),
  'nội dung chính: vỏ tab vẽ d.nd dưới tiêu đề (không HTML thô), tìm theo cả chữ tóm tắt, có lời nhắc AI tóm tắt chờ duyệt và chưa tính văn bản sửa đổi chưa đọc');
  // Ô "Mức cao" đếm CẢ HAI mảng: mỗi số văn bản là một nút mở phiếu ĐÚNG mảng của nó (moMang), không phải mảng đang xem; ô lọc "chưa đọc đủ" có dòng giải nghĩa.
  ok(/moMang=\{\(a, id\) => di\(a, 'moi', id\)\}/.test(tab) && /function ManMoi\(\{ area, mo, moMang, ts \}\)/.test(tab)
    && /\{cao\.map\(\(n\) => \(\s*<button key=\{n\.id\} type="button" className="pl-so-bam" onClick=\{\(\) => moMang\(n\.area, n\.id\)\}>\{n\.so\}<small>\{AREAS\[n\.area\]\}<\/small><\/button>/.test(tab),
  'mức cao: mỗi số văn bản trong ô là một nút mở phiếu phân tích đúng mảng của văn bản đó');
  ok(/Chỉ hiện văn bản còn chưa đọc đủ<span className="pl-phu">[^<]*chưa kiểm có văn bản sửa đổi[^<]*<\/span>/.test(tab), 'đang hiệu lực: ô lọc «chưa đọc đủ» có dòng giải nghĩa ngay dưới nhãn');
  // Thẻ thêm tay ngoài đợt quét (05/12): ô "AI giữ lại" không đếm nó, ô, dòng bảng và phiếu đều nói là thêm tay; phiếu chỉ ghi "máy đã đối chiếu" khi thật có đoạn trích.
  ok(/\{NEWS\.length - tay\.length\}/.test(tab) && /Ngoài ra thêm tay, ngoài đợt quét: /.test(tab) && /\{n\.themTay && <span className="pl-phu c-tt">Thêm tay ngày \{n\.themTay\}, ngoài đợt quét<\/span>\}/.test(tab)
    && /<dt>Ghi chú<\/dt><dd>Thêm tay ngày \{n\.themTay\}, không thuộc đợt quét ngày \{QUET\.lanCuoi\}\.<\/dd>/.test(tab),
  'thêm tay: ô AI giữ lại không đếm thẻ thêm tay; ô, dòng bảng và phiếu đều ghi rõ là thêm tay ngoài đợt quét');
  ok(/<h3>Trích nguyên văn \{n\.trich && n\.trich\.length > 0 && <small>· máy đã đối chiếu từng đoạn với bản gốc<\/small>\}<\/h3>/.test(tab), 'phiếu: chỉ ghi «máy đã đối chiếu» khi có đoạn trích thật (bản ảnh quét thì không)');
  const tinh = readFileSync(join(gocRepo, 'lib', 'phapluat', 'duLieu.mjs'), 'utf8');
  ok(['ap-dung-eco', 'ap_dung', 'dua_tren', 'truc_tiep', 'gian_tiep', 'apdung'].every((k) => !tinh.includes(k)), `áp dụng: dữ liệu TĨNH (duLieu.mjs, ai cũng tải được) không chứa trường hay đường dẫn của "Áp dụng cho ECO" (${['ap-dung-eco', 'ap_dung', 'dua_tren', 'truc_tiep', 'gian_tiep', 'apdung'].filter((k) => tinh.includes(k)).join(', ')})`);
  // Tệp lệnh vận hành (nạp Hồ sơ / Áp dụng ECO vào kho thật) CHỈ có trên web Cozy: repo cozy-phapluat không chứa nên bỏ qua phần soát nội dung chúng (có báo); web Cozy soát đủ khi đồng bộ.
  const tepNap = join(gocRepo, 'scripts', 'phapluat-nap-ap-dung-eco.mjs');
  const nap = existsSync(tepNap) ? readFileSync(tepNap, 'utf8') : null;
  if (nap === null) console.log('  ↷ bỏ qua soát tệp lệnh nạp Áp dụng cho ECO (repo cozy-phapluat không có tệp lệnh vận hành)');
  if (nap !== null) ok(/const THAT = co === '--that'/.test(nap) && /kiemCheoApDung\(a, idVanBan, rh\.ho_so\)/.test(nap) && /const cat = chuBiCat\(raw, a\);\s*if \(cat\.length\) \{[\s\S]*?process\.exit\(3\)/.test(nap) && /NEWS\.map\(\(n\) => n\.id\)/.test(nap) && /THEMES\.map\(\(t\) => t\.id\)/.test(nap) && /if \(loi\.length\) \{[\s\S]*?process\.exit\(3\)/.test(nap) && /if \(!THAT\) \{[^}]*process\.exit\(0\)/.test(nap) && nap.indexOf('if (!THAT)') < nap.indexOf('new Storage') && /kho\.ghi\(a, truoc\.ver\)/.test(nap), 'áp dụng: script nạp mặc định chỉ chạy thử (thoát TRƯỚC khi dựng kết nối GCS), kiểm chéo với id thật và Hồ sơ ECO, ghi có điều kiện theo generation rồi đọc lại');

  // dựng giao diện thật (cần SWC của Next; không có thì bỏ qua và nói rõ)
  {
    let dung = null; let lyDo = '';
    const tep = join(tmpdir(), `ad-view-${process.pid}.mjs`);
    try {
      const rq = createRequire(join(gocRepo, 'package.json'));
      const swc = rq('next/dist/build/swc');
      const kq = await swc.transform(ui, { filename: 'ApDungEco.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } }, target: 'es2020' }, module: { type: 'es6' }, sourceMaps: false });
      writeFileSync(tep, kq.code.replace(/from\s*(["'])(react(?:\/jsx-runtime)?)\1/g, (m, q, p) => `from ${J(pathToFileURL(rq.resolve(p)).href)}`), 'utf8');
      const mo = await import(pathToFileURL(tep).href);
      const React = rq('react'); const { renderToStaticMarkup } = rq('react-dom/server');
      dung = (props) => renderToStaticMarkup(React.createElement(mo.KhoiApDungEco, props));
    } catch (e) { lyDo = String((e && e.message) || e).slice(0, 120); }
    finally { try { unlinkSync(tep); } catch { /* chưa tạo */ } }
    if (!dung) console.log(`  ↷ bỏ qua dựng giao diện ApDungEco (${lyDo})`);
    else {
      const co = (muc) => ({ tai: 'xong', j: { ok: true, coApDung: true, ap_dung: lamSachApDung(ad(muc)).ap_dung } });
      const hsView = { tai: 'xong', j: { ok: true, coHoSo: true, ho_so: hoSoMau } };
      ok(dung({ ad: { tai: 'dang', j: null }, hs: hsView, id: 'nd-399-2026' }) === '' && dung({ ad: { tai: 'xong', j: null }, hs: hsView, id: 'nd-399-2026' }) === '' && dung({ ad: { tai: 'xong', j: { ok: true, coApDung: false, ly_do: 'chua_co' } }, hs: hsView, id: 'nd-399-2026' }) === '' && dung({ ad: co([mu()]), hs: hsView, id: 'cv-khac' }) === '', 'áp dụng giao diện: đang tải / không có dữ liệu / chưa nạp / văn bản này chưa có mục → KHÔNG vẽ gì (phiếu y hệt trước)');
      const h = dung({ ad: co([mu()]), hs: hsView, id: 'nd-399-2026' });
      ok(h.includes('Áp dụng cho ECO') && h.includes('Áp dụng trực tiếp') && h.includes('Lương tối thiểu vùng tăng') && h.includes('Có người làm việc ở Thanh Oai.') && h.includes('Dựa vào Hồ sơ ECO: Nhân sự › Địa điểm.') && h.includes('Việc cần làm theo hệ thống') && h.includes('<dt>Nhân sự</dt>') && h.includes('<dt>ASIA</dt>') && h.includes('Rà bảng lương.') && h.includes('Chưa biết ai sát mức tối thiểu.') && h.includes('Chị Hà xác nhận địa chỉ làm việc.') && h.includes('data-ap="truc_tiep"') && h.includes('m-do'), 'áp dụng giao diện: đủ mức, tóm tắt, lý do, căn cứ hồ sơ (dịch thành tên phần › mục), việc theo hệ thống, chỗ cần xác nhận');
      const hTd = dung({ ad: co([mu({ id: 'cd-phi-trung-bay' })]), hs: hsView, id: 'cd-phi-trung-bay', tieuDe: '2. ECO áp dụng thế nào' });
      ok(hTd.includes('2. ECO áp dụng thế nào') && !hTd.includes('>Áp dụng cho ECO<'), 'áp dụng giao diện: trang chủ đề dùng tiêu đề "2. ECO áp dụng thế nào"');
      const hMuc = (ap) => dung({ ad: co([mu({ ap, hd: [], xn: ['x'] })]), hs: hsView, id: 'nd-399-2026' });
      ok(hMuc('gian_tiep').includes('Áp dụng gián tiếp') && hMuc('khong').includes('Không áp dụng') && hMuc('chua_ro').includes('Chưa rõ, cần xác nhận') && !hMuc('khong').includes('Việc cần làm theo hệ thống'), 'áp dụng giao diện: bốn mức có nhãn riêng; không có việc thì không vẽ tiêu đề "Việc cần làm theo hệ thống"');
      const hKo = dung({ ad: co([mu({ dua_tren: ['nhan-su/dia-diem', 'phan-la-hoan-toan'] })]), hs: { tai: 'xong', j: null }, id: 'nd-399-2026' });
      ok(!hKo.includes('Dựa vào Hồ sơ ECO') && !hKo.includes('phan-la-hoan-toan') && dung({ ad: co([mu({ dua_tren: ['nhan-su/dia-diem', 'phan-la-hoan-toan'] })]), hs: hsView, id: 'nd-399-2026' }).includes('Dựa vào Hồ sơ ECO: Nhân sự › Địa điểm.'), 'áp dụng giao diện: dòng "Dựa vào" chỉ hiện tên tra được từ Hồ sơ ECO (chưa tải được hồ sơ hoặc mã lạ thì bỏ, không lộ mã thô)');
      const hx = dung({ ad: co([mu({ tom: '<img src=x onerror=alert(1)>', ly: ['<script>x</script>'], xn: ['<b>đậm</b>'] })]), hs: hsView, id: 'nd-399-2026' });
      ok(!hx.includes('<img') && !hx.includes('<script') && !hx.includes('<b>đậm') && hx.includes('&lt;img'), 'áp dụng giao diện: HTML trong chữ bị thoát, không thành thẻ');
      ok(!/(^|[\s,.("“])[Ee]m[\s,.)]/.test(h.replace(/<[^>]*>/g, ' ').replace(/(trẻ|anh|chị|con) em/gi, '$1_em')), 'áp dụng giao diện: chữ cố định không dùng giọng "em"');
    }
  }
}

console.log(`${dat} đạt, ${sai} sai`);
if (sai) process.exit(1);
