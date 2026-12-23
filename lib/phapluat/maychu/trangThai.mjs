// Tài liệu trạng thái của tab ⚖️ Pháp luật: người phụ trách / hạn / trạng thái từng việc, và dấu duyệt từng phiếu. THUẦN (không chạm
// mạng): mọi hàm nhận tài liệu cũ, trả tài liệu mới, không sửa tại chỗ. Nơi lưu (GCS, bộ nhớ…) chỉ cần đọc/ghi CẢ tài liệu, xem xuLy.mjs.
//
// Dạng tài liệu (lưu nguyên một tệp JSON, vài chục KB):
//   { v: 1,
//     viec:  { "<id thẻ>/<id việc>": { nguoi?, han?, tt?, luc, boi, boiTen } },     // không có khoá = chưa giao, không hạn, chưa làm
//     phieu: { "<id thẻ>": { duyet?: { ten, email, ngay, luc, hash }, ls?: [ { luc, boi, loai: 'duyet'|'bo-duyet', ten, ngay, hash } ] } },
//     nhatKy: [ { luc, boi, loai: 'viec'|'duyet'|'bo-duyet', khoa, truoc, sau } ] } // nối thêm, giữ 500 dòng mới nhất
//
// Hai lớp dấu vết, vì nhật ký chung bị cắt ở 500 dòng (ai đổi trạng thái việc khoảng 500 lần là đẩy được dòng cũ ra khỏi nhật ký):
//  - nhatKy: mọi lần ghi, 500 dòng mới nhất — để tra "ai đổi gì" gần đây;
//  - phieu[...].ls: lịch sử DUYỆT / BỎ DUYỆT của từng phiếu, 20 lần gần nhất, giữ riêng nên không bị việc sửa trạng thái đẩy mất (duyệt hiếm).
import { TRANG_THAI, TOI_DA_TEN, ngayHopLe } from './kiemTra.mjs';

export const TOI_DA_NHAT_KY = 500;
export const TOI_DA_LS = 20;
const MA_KHOA = /^[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MA_THE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HASH = /^[0-9a-f]{8}$/;

const co = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const laDoiTuong = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const chuoi = (x, toiDa) => (typeof x === 'string' ? x.slice(0, toiDa) : undefined);

export const docRong = () => ({ v: 1, viec: {}, phieu: {}, nhatKy: [] });

/** Ngày hôm nay theo giờ Việt Nam (UTC+7) dạng YYYY-MM-DD — "ngày duyệt" phải là ngày của người dùng, không phải ngày UTC. */
export function ngayVN(bay) {
  return new Date(bay.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

/**
 * Nội dung đọc từ nơi lưu → tài liệu sạch. KHÔNG tin tệp: chỉ giữ trường đã biết đúng dạng, bỏ khoá lạ (kể cả __proto__), cắt độ dài.
 * Tệp hỏng hẳn (không phải JSON) thì nơi lưu đã NÉM lỗi từ trước; JSON sai dạng hoặc phiên bản mới hơn thì hàm này NÉM — không biến tệp hỏng thành
 * tài liệu rỗng rồi ghi đè lên nó. null/undefined (chưa có tệp) mới là tài liệu rỗng.
 */
export function chuanHoaDoc(tho) {
  const d = docRong();
  if (tho === null || tho === undefined) return d; // chưa có tệp
  // JSON đúng cú pháp nhưng SAI DẠNG ([], "x", 5), hoặc thuộc phiên bản MỚI HƠN (bản mã mới ghi trong lúc triển khai / rollback): NÉM,
  // đừng coi là rỗng rồi ghi đè lên nó (mất dữ liệu, hoặc bản mã cũ xoá trường của bản mới).
  if (!laDoiTuong(tho)) throw new Error('Tài liệu trạng thái Pháp luật sai dạng (không phải đối tượng)');
  if (typeof tho.v === 'number' && tho.v > 1) throw new Error(`Tài liệu trạng thái Pháp luật thuộc phiên bản mới hơn (v${tho.v}); bản mã này không ghi đè`);
  if (laDoiTuong(tho.viec)) {
    for (const k of Object.keys(tho.viec)) {
      const x = tho.viec[k];
      if (!MA_KHOA.test(k) || !laDoiTuong(x)) continue;
      const o = {};
      if (typeof x.nguoi === 'string' && x.nguoi.length <= TOI_DA_TEN && x.nguoi) o.nguoi = x.nguoi;
      if (ngayHopLe(x.han)) o.han = x.han;
      if (TRANG_THAI.includes(x.tt) && x.tt !== 'chua') o.tt = x.tt;
      const luc = chuoi(x.luc, 40); if (luc) o.luc = luc;
      const boi = chuoi(x.boi, 120); if (boi) o.boi = boi;
      const boiTen = chuoi(x.boiTen, TOI_DA_TEN); if (boiTen) o.boiTen = boiTen;
      d.viec[k] = o;
    }
  }
  if (laDoiTuong(tho.phieu)) {
    for (const k of Object.keys(tho.phieu)) {
      const x = tho.phieu[k];
      if (!MA_THE.test(k) || !laDoiTuong(x)) continue;
      const o = {};
      const y = x.duyet;
      if (laDoiTuong(y) && typeof y.ten === 'string' && y.ten && y.ten.length <= TOI_DA_TEN && ngayHopLe(y.ngay) && HASH.test(String(y.hash))) {
        o.duyet = { ten: y.ten, email: chuoi(y.email, 120) || '', ngay: y.ngay, luc: chuoi(y.luc, 40) || '', hash: y.hash };
      }
      if (Array.isArray(x.ls)) {
        const ls = x.ls.filter(laDoiTuong).slice(-TOI_DA_LS);
        if (ls.length) o.ls = ls;
      }
      if (o.duyet || o.ls) d.phieu[k] = o;
    }
  }
  if (Array.isArray(tho.nhatKy)) d.nhatKy = tho.nhatKy.filter(laDoiTuong).slice(-TOI_DA_NHAT_KY);
  return d;
}

const themNhatKy = (ds, dong) => [...ds, dong].slice(-TOI_DA_NHAT_KY);
const themLs = (ds, dong) => [...(ds || []), dong].slice(-TOI_DA_LS);

/** Một việc như giao diện cần thấy (không lộ email). */
export function hinhViec(x) {
  const o = {};
  if (x && x.nguoi) o.nguoi = x.nguoi;
  if (x && x.han) o.han = x.han;
  if (x && x.tt) o.tt = x.tt;
  if (x && x.luc) o.luc = x.luc;
  if (x && x.boiTen) o.boiTen = x.boiTen;
  return o;
}
const hinhDuyet = (d) => ({ ten: d.ten, ngay: d.ngay, hash: d.hash });

/**
 * Áp một lần sửa việc. kq = kết quả kiemViec ({ khoa, patch }). Trả { thayDoi, doc, trang }. Giá trị mặc định (nguoi '', han '', tt 'chua')
 * nghĩa là XOÁ trường đó khỏi tài liệu; không có gì khác đi so với hiện tại thì thayDoi=false (không ghi, không vào nhật ký).
 */
export function apDungViec(doc, kq, ai, bay) {
  const cu = doc.viec[kq.khoa] || {};
  const moi = { ...cu };
  const truoc = {};
  const sau = {};
  for (const k of ['nguoi', 'han', 'tt']) {
    if (!co(kq.patch, k)) continue;
    const gt = kq.patch[k];
    const macDinh = k === 'tt' ? 'chua' : '';
    const hienTai = cu[k] === undefined ? macDinh : cu[k];
    if (gt === hienTai) continue;
    truoc[k] = hienTai;
    sau[k] = gt;
    if (gt === macDinh) delete moi[k]; else moi[k] = gt;
  }
  if (!Object.keys(sau).length) return { thayDoi: false, doc, trang: hinhViec(cu) };
  const luc = bay.toISOString();
  moi.luc = luc; moi.boi = ai.email; moi.boiTen = ai.ten;
  return {
    thayDoi: true,
    trang: hinhViec(moi),
    doc: {
      ...doc,
      viec: { ...doc.viec, [kq.khoa]: moi },
      nhatKy: themNhatKy(doc.nhatKy, { luc, boi: ai.email, loai: 'viec', khoa: kq.khoa, truoc, sau }),
    },
  };
}

/**
 * Áp một lần duyệt / bỏ duyệt phiếu. hash = dấu vân tay nội dung phiếu HIỆN TẠI (máy chủ tự tính từ dữ liệu của mình, không tin giao diện).
 * Duyệt lại đúng nội dung đã duyệt là không đổi gì; duyệt khi nội dung đã đổi so với lần duyệt trước thì ghi đè bằng lần duyệt mới.
 * Mỗi lần duyệt / bỏ duyệt (có đổi) vào cả nhật ký chung LẪN lịch sử riêng của phiếu (ls, 20 lần gần nhất, không bị việc sửa trạng thái đẩy mất).
 * Sau khi bỏ duyệt, phiếu vẫn giữ mục { ls } (không còn duyet) — giao diện không thấy (chieuRa chỉ lấy duyet).
 */
export function apDungDuyet(doc, { the, duyet }, ai, bay, hash) {
  const cuPhieu = doc.phieu[the] || {};
  const hienCo = cuPhieu.duyet ? cuPhieu.duyet : null;
  const luc = bay.toISOString();
  if (duyet) {
    if (hienCo && hienCo.hash === hash) return { thayDoi: false, doc, duyet: hinhDuyet(hienCo) };
    const moi = { ten: ai.ten, email: ai.email, ngay: ngayVN(bay), luc, hash };
    const ls = themLs(cuPhieu.ls, { luc, boi: ai.email, loai: 'duyet', ten: ai.ten, ngay: moi.ngay, hash });
    return {
      thayDoi: true,
      duyet: hinhDuyet(moi),
      doc: {
        ...doc,
        phieu: { ...doc.phieu, [the]: { ...cuPhieu, duyet: moi, ls } },
        nhatKy: themNhatKy(doc.nhatKy, {
          luc, boi: ai.email, loai: 'duyet', khoa: the,
          truoc: hienCo ? { ten: hienCo.ten, ngay: hienCo.ngay, hash: hienCo.hash } : null,
          sau: { ten: moi.ten, ngay: moi.ngay, hash },
        }),
      },
    };
  }
  if (!hienCo) return { thayDoi: false, doc, duyet: null };
  const { duyet: bo, ...conLai } = cuPhieu;
  const ls = themLs(cuPhieu.ls, { luc, boi: ai.email, loai: 'bo-duyet', ten: bo.ten, ngay: bo.ngay, hash: bo.hash, boiTen: ai.ten });
  return {
    thayDoi: true,
    duyet: null,
    doc: {
      ...doc,
      phieu: { ...doc.phieu, [the]: { ...conLai, ls } },
      nhatKy: themNhatKy(doc.nhatKy, {
        luc, boi: ai.email, loai: 'bo-duyet', khoa: the,
        truoc: { ten: bo.ten, ngay: bo.ngay, hash: bo.hash }, sau: null,
      }),
    },
  };
}

/**
 * Tài liệu → phần giao diện được thấy: CHỈ khoá còn tồn tại trong dữ liệu tĩnh (việc/phiếu đã bỏ khỏi duLieu.mjs không hiện, nhưng vẫn
 * nằm trong tệp, đưa lại thì dữ liệu cũ quay về), không nhật ký, không lịch sử duyệt, không email.
 */
export function chieuRa(doc, news) {
  const viec = {};
  const phieu = {};
  for (const n of news) {
    for (const v of n.viec) {
      if (v.note) continue;
      const k = `${n.id}/${v.id}`;
      if (co(doc.viec, k)) viec[k] = hinhViec(doc.viec[k]);
    }
    if (co(doc.phieu, n.id) && doc.phieu[n.id].duyet) phieu[n.id] = { duyet: hinhDuyet(doc.phieu[n.id].duyet) };
  }
  return { viec, phieu };
}
