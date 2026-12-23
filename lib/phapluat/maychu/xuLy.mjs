// Xử lý của ba route /api/phapluat/* — THUẦN với `kho` truyền vào (giống cách lib/kmhd/maychu truyền `db`), bộ kiểm gọi thẳng được.
//
// `kho` chỉ cần hai hàm, đủ cho GCS (so khớp generation), bộ nhớ, hay bất kỳ nơi lưu nào có "ghi nếu chưa ai đổi":
//   kho.doc()          → Promise<{ doc: object|null, ver }>   doc null = chưa có gì (ver = 0). Có thể ném XungDot (tệp bị ghi đè liên tục).
//   kho.ghi(doc, ver)  → Promise<boolean>                      false = đã có người ghi trước (ver cũ), KHÔNG ghi gì
// Sửa nào cũng là "đọc cả tài liệu → áp ĐÚNG phần đổi lên bản mới nhất → ghi có điều kiện; trùng thì đọc lại làm lại" (tối đa 5 lần,
// chờ ngẫu nhiên ngắn giữa các lần để những người trùng nhau không thử lại đồng loạt), nên hai người sửa HAI việc khác nhau cùng lúc
// không đè nhau; hai người sửa CÙNG một trường thì người ghi sau thắng, nhật ký giữ cả hai.
//
// Ghi ĐÃ thành công mà phản hồi bị mất: thư viện GCS tự thử lại, lần thử lại gặp 412 (chính lần ghi đầu đã đổi generation) → kho báo false.
// Vòng lặp vẫn đúng: đọc lại, thấy thay đổi đã nằm đó, apDung* báo "không đổi gì" → không ghi lần hai, nhật ký không ghi đôi.
import { NEWS } from '../duLieu.mjs';
import { bamThe } from '../bam.mjs';
import { kiemViec, kiemDuyet } from './kiemTra.mjs';
import { chuanHoaDoc, apDungViec, apDungDuyet, chieuRa } from './trangThai.mjs';
import { XungDot } from './loi.mjs';

export { XungDot };
export const LAN_THU_TOI_DA = 5;

const nghi = (ms) => new Promise((r) => setTimeout(r, ms));

/** bien(doc) → { thayDoi, doc, ...phần thêm }. Không đổi gì thì không ghi. */
export async function suaDoc(kho, bien) {
  for (let lan = 0; lan < LAN_THU_TOI_DA; lan += 1) {
    if (lan > 0) await nghi(Math.floor(Math.random() * 30 * (lan + 1)));
    let doc;
    let ver;
    try {
      ({ doc, ver } = await kho.doc());
    } catch (e) {
      if (e instanceof XungDot) continue; // tệp bị ghi đè liên tục giữa hai lệnh đọc: tính là một lần thử
      throw e;
    }
    const kq = bien(chuanHoaDoc(doc));
    if (!kq.thayDoi) return kq;
    if (await kho.ghi(kq.doc, ver)) return kq;
  }
  throw new XungDot();
}

const loiTra = (status, error) => ({ status, json: { error } });
const CAU_XUNG_DOT = 'Nhiều người cùng lưu một lúc. Bạn bấm lưu lại giúp.';
const CAU_PHIEU_CU = 'Phiếu này vừa được cập nhật trên web, nội dung bạn đang xem là bản cũ. Bạn tải lại trang (Ctrl+F5), đọc lại rồi duyệt.';

function aiHopLe(ai) {
  return ai && typeof ai.email === 'string' && ai.email && typeof ai.ten === 'string' && ai.ten;
}

/** GET: những gì đã lưu, đã lọc theo dữ liệu tĩnh hiện hành. */
export async function xuLyDoc({ kho, news = NEWS }) {
  for (let lan = 0; lan < LAN_THU_TOI_DA; lan += 1) {
    try {
      const { doc } = await kho.doc();
      return { status: 200, json: { ok: true, bat: true, ...chieuRa(chuanHoaDoc(doc), news) } };
    } catch (e) {
      if (!(e instanceof XungDot)) throw e;
    }
  }
  return loiTra(503, 'Đang có nhiều người lưu cùng lúc. Bạn thử tải lại sau vài giây.');
}

/** POST viec: { the, viec, nguoi?, han?, tt? }. */
export async function xuLyViec({ kho, ai, body, bay = new Date(), news = NEWS }) {
  if (!aiHopLe(ai)) return loiTra(400, 'Không xác định được người dùng.');
  const kq = kiemViec(body, news);
  if (kq.loi) return loiTra(400, kq.loi);
  try {
    const r = await suaDoc(kho, (doc) => apDungViec(doc, kq, ai, bay));
    return { status: 200, json: { ok: true, khoa: kq.khoa, trang: r.trang } };
  } catch (e) {
    if (e instanceof XungDot) return loiTra(409, CAU_XUNG_DOT);
    throw e;
  }
}

/**
 * POST duyet: { the, duyet: true, hash } hoặc { the, duyet: false }. Dấu vân tay do MÁY CHỦ tính từ dữ liệu của mình; khi DUYỆT, hash giao diện
 * gửi lên (dấu vân tay của bản người duyệt đang đọc) phải khớp, lệch thì 409 — nếu không, tab mở trước một lần deploy sửa chữ phiếu sẽ đóng dấu
 * duyệt lên bản mới mà người duyệt chưa đọc.
 */
export async function xuLyDuyet({ kho, ai, body, bay = new Date(), news = NEWS }) {
  if (!aiHopLe(ai)) return loiTra(400, 'Không xác định được người dùng.');
  const kq = kiemDuyet(body, news);
  if (kq.loi) return loiTra(400, kq.loi);
  const hash = bamThe(news.find((x) => x.id === kq.the));
  if (kq.duyet && kq.hash !== hash) return loiTra(409, CAU_PHIEU_CU);
  try {
    const r = await suaDoc(kho, (doc) => apDungDuyet(doc, kq, ai, bay, hash));
    return { status: 200, json: { ok: true, the: kq.the, duyet: r.duyet } };
  } catch (e) {
    if (e instanceof XungDot) return loiTra(409, CAU_XUNG_DOT);
    throw e;
  }
}
