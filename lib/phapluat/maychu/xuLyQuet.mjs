// Tab ⚖️ Pháp luật — "Văn bản mới từ máy quét": bộ xử lý của GET /api/phapluat/quet. CHỈ ĐỌC báo cáo mà máy Mac Mini (worker-mac/quet-phap-luat.mjs) ghi ra kho tệp Google
// mỗi sáng (phapluat/quet/ket-qua.json + nhịp nhip-may/may_quet_phap_luat.json). KHÔNG chạm BigQuery. THUẦN với `db` truyền vào, bộ kiểm gọi thẳng được.
//
// GET → { ok: true, coBaoCao: false, ly_do: 'chua_co' | 'khong_doc_duoc' | 'loi_dinh_dang', lan_chay }        (không có báo cáo dùng được: giao diện KHÔNG vẽ gì)
//     | { ok: true, coBaoCao: true, bao_cao, cap_nhat, tuoi_gio, qua_han, lan_chay, lan_chay_loi }             (có báo cáo)
// `tuoi_gio` tính theo mốc `updated` của GCS (đồng hồ máy chủ Google): đồng hồ Mac lệch vài chục phút thì tab vẫn báo đúng. Quá GIO_QUA_HAN giờ ⇒ `qua_han`.
// `lan_chay` = nhịp máy ghi mỗi lượt: lượt gần nhất LỖI mà báo cáo còn là của lượt trước → `lan_chay_loi` để thẻ nói "đang hiện kết quả lần trước".
// Chữ lỗi của nhịp (có thể chứa đường dẫn trên máy) chỉ gửi cho Admin; lỗi đọc kho tệp chỉ ghi vào log máy chủ, người dùng thấy câu chung.
import { lamSachBaoCaoQuet, chuSach, GIO_QUA_HAN, KHOA_NHIP } from './quetBaoCao.mjs';

const iso = (x) => { const t = typeof x === 'string' ? Date.parse(x) : NaN; return Number.isFinite(t) ? new Date(t).toISOString() : null; };

/** Nhịp máy → { trang_thai: 'ok'|'loi', luc, ghi_chu, tuoi_phut, cap_nhat } hoặc null. `cap_nhat` = mốc GCS ghi tệp nhịp. */
function lanChayTuNhip(nhip, laAdmin) {
  if (!nhip || typeof nhip !== 'object') return null;
  return {
    trang_thai: nhip.trang_thai === 'loi' ? 'loi' : 'ok',
    luc: iso(nhip.luc),
    ghi_chu: laAdmin ? chuSach(nhip.ghi_chu, 200) : '',
    tuoi_phut: Number.isFinite(Number(nhip.tuoi_phut)) ? Math.max(0, Math.round(Number(nhip.tuoi_phut))) : null,
    cap_nhat: iso(nhip.cap_nhat),
  };
}

/**
 * @param {{acc:{email:string,role:string}}} yc
 * @param {{docQuet:()=>Promise<{noi_dung:string,cap_nhat:string}|null>, docNhipMay:(k:string)=>Promise<object|null>}} db
 * @param {number} [bay] mốc "bây giờ" (mili giây) — chỉ để test
 */
export async function xuLyQuet({ acc }, db, bay = Date.now()) {
  const laAdmin = !!(acc && acc.role === 'admin');

  let nhip = null;
  try { nhip = await db.docNhipMay(KHOA_NHIP); } catch (e) { console.error('phapluat/quet: đọc nhịp máy hỏng', String((e && e.message) || e).slice(0, 150)); }
  const lanChay = lanChayTuNhip(nhip, laAdmin);

  let tep = null;
  try { tep = await db.docQuet(); } catch (e) {
    console.error('phapluat/quet: đọc báo cáo hỏng', String((e && e.message) || e).slice(0, 200));
    return { status: 200, json: { ok: true, coBaoCao: false, ly_do: 'khong_doc_duoc', lan_chay: lanChay } };
  }
  if (!tep) return { status: 200, json: { ok: true, coBaoCao: false, ly_do: 'chua_co', lan_chay: lanChay } };

  let raw;
  try { raw = JSON.parse(String(tep.noi_dung)); } catch { return { status: 200, json: { ok: true, coBaoCao: false, ly_do: 'loi_dinh_dang', lan_chay: lanChay } }; }
  // Báo cáo do tệp trong kho tệp quyết định (ai có quyền ghi kho đều sửa được): mọi lỗi bất ngờ khi làm sạch là "sai định dạng", KHÔNG được làm route trả 500.
  let r;
  try { r = lamSachBaoCaoQuet(raw); } catch (e) { console.error('phapluat/quet: làm sạch báo cáo ném lỗi', String((e && e.message) || e).slice(0, 150)); r = { ok: false, ly_do: 'làm sạch ném lỗi' }; }
  if (!r.ok) {
    console.error('phapluat/quet: báo cáo không dùng được:', r.ly_do);
    return { status: 200, json: { ok: true, coBaoCao: false, ly_do: 'loi_dinh_dang', lan_chay: lanChay } };
  }

  const capNhat = Date.parse(tep.cap_nhat);
  const tuoiPhut = Number.isFinite(capNhat) ? Math.max(0, Math.round((bay - capNhat) / 60000)) : null;
  const tuoiGio = tuoiPhut == null ? null : Math.round((tuoiPhut / 60) * 10) / 10;
  // Nhịp báo "loi" mà MỚI HƠN (hoặc cùng lúc với) báo cáo, cùng đồng hồ GCS → lượt gần nhất hỏng, báo cáo đang hiện là của lượt trước. So bằng MILI GIÂY (máy ghi báo cáo
  // rồi vài giây sau ghi nhịp "loi" thì hai tuổi làm tròn phút bằng nhau). Thiếu mốc mili giây thì lùi về so tuổi phút, và coi "bằng nhau" là nhịp mới hơn.
  let lanChayLoi = false;
  if (lanChay && lanChay.trang_thai === 'loi') {
    const tNhip = lanChay.cap_nhat ? Date.parse(lanChay.cap_nhat) : NaN;
    if (Number.isFinite(tNhip) && Number.isFinite(capNhat)) lanChayLoi = tNhip >= capNhat;
    else if (lanChay.tuoi_phut != null) lanChayLoi = tuoiPhut == null || lanChay.tuoi_phut <= tuoiPhut;
    // Nguồn trong báo cáo ĐÃ báo lỗi: khung "Nguồn lỗi" lo việc đó rồi, đừng báo thêm một khung "lượt gần nhất lỗi" nói cùng một lý do.
    if (r.bao_cao.nguon[0] && r.bao_cao.nguon[0].tt === 'loi') lanChayLoi = false;
  }
  return {
    status: 200,
    json: {
      ok: true,
      coBaoCao: true,
      bao_cao: r.bao_cao,
      cap_nhat: iso(tep.cap_nhat),
      tuoi_gio: tuoiGio,
      qua_han: tuoiGio == null || tuoiGio > GIO_QUA_HAN,
      lan_chay: lanChay,
      lan_chay_loi: lanChayLoi,
    },
  };
}
