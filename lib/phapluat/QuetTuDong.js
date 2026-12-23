// Tab ⚖️ Pháp luật — thẻ "Văn bản mới từ máy quét" ở màn 🆕 Cập nhật mới. Nằm trong gói tải lười của tab: CHỈ nhập react, TUYỆT ĐỐI không nhập mã máy chủ
// (lib/phapluat/maychu, GCS, guard): tệp tĩnh của tab tải được không cần đăng nhập, bộ kiểm lib/phapluat/maychu/test.mjs soát điều này.
// Dữ liệu KHÔNG nằm trong tệp tĩnh: thẻ gọi /api/phapluat/quet (có đăng nhập + quyền tab) sau khi màn mở. Chưa có báo cáo (máy chưa cài, hoặc 404/401/403) thì
// thẻ KHÔNG vẽ gì: tab y hệt trước khi có máy quét. Mọi chữ lấy từ trang của Bộ Tư pháp đã được máy chủ làm sạch; ở đây chỉ vẽ thành chữ (React tự thoát ký tự),
// và đường link chỉ vẽ khi đúng https://vbpl.vn/van-ban/chi-tiet/.
import { useCallback, useEffect, useState } from 'react';

// Cửa hậu dev (lib/guard.js): chỉ khi chạy local với NEXT_PUBLIC_DEV_BYPASS=1; trên production biến này không có và máy chủ cũng bỏ qua header.
const DEV = process.env.NEXT_PUBLIC_DEV_BYPASS === '1';
// Cùng quy tắc chặt với urlVbpl ở phía máy chủ (quetBaoCao.mjs): đúng một đoạn mã gồm chữ/số/gạch sau /chi-tiet/, không "..", không tham số, không #neo.
const linkOk = (u) => typeof u === 'string' && /^https:\/\/vbpl\.vn\/van-ban\/chi-tiet\/[A-Za-z0-9_-]{1,1200}$/.test(u);

const ngay = (d) => (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}` : '');
function gioNhan(iso) {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function chuTuoi(gio) {
  if (gio == null || !Number.isFinite(gio)) return '';
  if (gio < 1) return 'vừa xong';
  if (gio < 36) return `${Math.round(gio)} giờ trước`;
  return `${Math.round(gio / 24)} ngày trước`;
}

// Màu "tình trạng theo Bộ Tư pháp": xanh = còn hiệu lực, vàng = hết hoặc ngưng MỘT PHẦN, xám = hết/ngưng toàn bộ/không còn phù hợp, xanh dương = chưa có hiệu lực.
function mauTinhTrang(ten) {
  const t = String(ten || '').normalize('NFC').toLowerCase();
  if (t.startsWith('còn hiệu lực')) return 'ok';
  if (t.includes('một phần')) return 'pl-vang';
  if (t.startsWith('chưa có hiệu lực')) return 'pl-tt';
  return 'pl-xam';
}

const NHAN_CD = { moi: ['pl-tt', 'Mới thấy'], doi: ['pl-vang', 'Có cập nhật'], gan: ['pl-xam', 'Cập nhật gần đây'] };
const STYLE_LOI = { background: 'var(--pl-do-nen)', borderColor: '#fecaca' };
const STYLE_CHU_LOI = { color: 'var(--pl-do-chu)' };
// Tiêu đề là link tới bản gốc (điện thoại: cột "Bản gốc" nằm ngoài màn hình, phải cuộn ngang), nhưng chữ vẫn đen đậm như mọi bảng khác của tab, chỉ gạch chân nhạt.
const STYLE_TIEU_DE = { color: 'inherit', textDecorationLine: 'underline', textDecorationColor: '#c9d6cf', textUnderlineOffset: '2px' };

function Lien({ url, chu = 'Mở trên vbpl.vn' }) {
  if (!linkOk(url)) return <span className="c-mut">–</span>;
  return <a className="pl-lnk" href={url} target="_blank" rel="noopener noreferrer">{chu}</a>;
}

function BangVanBan({ ds }) {
  return (
    <div className="tw">
      <table>
        <thead><tr><th>Số hiệu</th><th>Trích yếu</th><th>Ban hành</th><th>Hiệu lực</th><th>Tình trạng theo Bộ Tư pháp</th><th>Bản gốc</th></tr></thead>
        <tbody>
          {ds.map((m) => {
            const nhan = m.cd === 'gan' ? null : (NHAN_CD[m.cd] || NHAN_CD.moi); // văn bản "gần đây" của lần đầu: tiêu đề phần đã nói rõ, không dán nhãn từng dòng
            return (
              <tr key={m.id || m.url}>
                <td><span className="pl-ma">{m.so || '–'}</span><span className="pl-phu">{m.loai}</span></td>
                <td className="dai">
                  {linkOk(m.url)
                    ? <a href={m.url} target="_blank" rel="noopener noreferrer" style={STYLE_TIEU_DE} title="Mở bản gốc trên vbpl.vn"><b>{m.ten || m.so}</b></a>
                    : <b>{m.ten || m.so}</b>}
                  <span className="pl-phu">
                    {nhan && <span className={`pill pl-nt ${nhan[0]}`}>{nhan[1]}</span>}
                    {m.khoa.map((k) => <span key={k} className="pill pl-nt pl-xam" title="Từ khoá trong tiêu đề khớp bộ từ khoá của tab">{k}</span>)}
                  </span>
                  <span className="pl-phu">
                    {m.coQuan ? `${m.coQuan}. ` : ''}{m.capNhat || m.lastmod ? `Cập nhật trên vbpl.vn ${ngay(m.capNhat || m.lastmod)}.` : ''}{m.ky ? ` Người ký: ${m.ky}.` : ''}
                  </span>
                </td>
                <td>{ngay(m.ban) || '–'}</td>
                <td>
                  {m.hl ? <span>Từ {ngay(m.hl)}</span> : '–'}
                  {m.het && <span className="pl-phu c-cam">Đến hết {ngay(m.het)}</span>}
                </td>
                <td>{m.tinhTrang ? <span className={`pill pl-nt ${mauTinhTrang(m.tinhTrang.ten)}`}>{m.tinhTrang.ten}</span> : <span className="c-mut">Chưa có thông tin</span>}</td>
                <td><Lien url={m.url} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Vỏ lấy dữ liệu: gọi /api/phapluat/quet khi màn mở, giữ trạng thái, vẽ bằng QuetView. */
export default function QuetTuDong() {
  const [st, setSt] = useState({ tai: 'dang', j: null, loi: '' });
  const tai = useCallback(async () => {
    setSt((s) => ({ ...s, tai: s.j ? 'lai' : 'dang' }));
    try {
      const r = await fetch('/api/phapluat/quet', { credentials: 'same-origin', headers: DEV ? { 'x-dev': '1' } : {} });
      if (r.status === 404 || r.status === 401 || r.status === 403) { setSt({ tai: 'xong', j: null, loi: '' }); return; } // chưa triển khai hoặc không có quyền: không vẽ gì
      let j = null;
      try { j = await r.json(); } catch { /* thân không phải JSON */ }
      if (!r.ok) { setSt((s) => ({ tai: 'loi', j: s.j, loi: (j && j.error) || `Lỗi ${r.status}` })); return; }
      setSt({ tai: 'xong', j, loi: '' });
    } catch {
      setSt((s) => ({ tai: 'loi', j: s.j, loi: 'Không kết nối được máy chủ.' }));
    }
  }, []);
  useEffect(() => { tai(); }, [tai]);
  return <QuetView st={st} tai={tai} />;
}

/**
 * Phần VẼ thuần (không gọi mạng): st = { tai: 'dang' | 'lai' | 'loi' | 'xong', j: phản hồi của /api/phapluat/quet, loi }. Tách riêng để bộ kiểm dựng được mọi trạng thái.
 * Chưa có báo cáo → null (không vẽ gì).
 */
export function QuetView({ st, tai }) {
  if (st.tai === 'dang') return null;
  const j = st.j;
  // Tab phải y hệt hôm nay khi KHÔNG có báo cáo dùng được: máy chưa cài, kho tệp chưa trả lời (lỗi tạm, hoặc bản xem thử không có khoá kho tệp), hay API lỗi đều không vẽ gì
  // (người dùng tab không làm gì được với những dòng đó). Chỉ báo cáo CÓ mà sai định dạng mới hiện một dòng, vì đó là lỗi thật của máy hoặc của web cần người xem.
  if (st.tai === 'loi' && !(j && j.coBaoCao)) return null;
  if (!j || !j.ok) return null;
  if (!j.coBaoCao) {
    if (j.ly_do === 'loi_dinh_dang') {
      return <p className="note">Máy quét văn bản mới có báo cáo nhưng web không đọc được (báo cáo sai định dạng). Các phần khác của tab không bị ảnh hưởng.</p>;
    }
    return null;
  }

  const b = j.bao_cao;
  const ng = b.nguon[0];
  const nguonLoi = ng.tt === 'loi';
  const co = b.moi.length > 0;
  const coGan = b.ganDay.length > 0;
  const hienGan = b.lanDau || !co; // lần đầu (hoặc chưa có mục mới) thì hiện văn bản "gần đây" để thẻ không trống
  const lanQuet = gioNhan(b.chay);
  return (
    <div className="card" id="pl-quet-tu-dong">
      <h3>
        Văn bản mới từ máy quét{' '}
        <small>
          · {ng.ten || 'vbpl.vn'}{lanQuet ? ` · quét lần gần nhất ${lanQuet}` : ''}{j.tuoi_gio != null ? ` (${chuTuoi(j.tuoi_gio)})` : ''}
        </small>{' '}
        {nguonLoi
          ? <span className="pill pl-nt" style={{ background: 'var(--pl-do-nen)', color: 'var(--pl-do-chu)' }}>Nguồn lỗi</span>
          : <span className="pill ok pl-nt">Nguồn đọc được</span>}
        <button type="button" className="pl-nut nho" onClick={tai} disabled={st.tai === 'lai'}>{st.tai === 'lai' ? 'Đang tải…' : '↻ Tải lại'}</button>
      </h3>

      {nguonLoi && (
        <div className="warnbox" role="alert" style={STYLE_LOI}>
          <b style={STYLE_CHU_LOI}>Nguồn lỗi{ng.hongNgayLien > 1 ? ` (${ng.hongNgayLien} ngày liền)` : ''}.</b> {ng.loi || 'Máy không đọc được nguồn.'} Bảng dưới là kết quả các lần trước; không phải “không có gì mới”.
        </div>
      )}
      {j.qua_han && (
        <div className="warnbox" role="alert" style={nguonLoi ? undefined : STYLE_LOI}>
          <b>Báo cáo đã cũ{j.tuoi_gio != null ? ` (${chuTuoi(j.tuoi_gio)})` : ''}.</b> Máy quét chạy mỗi sáng một lần; quá 30 giờ chưa có báo cáo mới nghĩa là máy đang tắt hoặc bị lỗi, nên bảng dưới có thể thiếu văn bản mới.
          {j.lan_chay && j.lan_chay.trang_thai === 'loi' && j.lan_chay.ghi_chu ? ` Lượt chạy gần nhất báo lỗi: ${j.lan_chay.ghi_chu}.` : ''}
        </div>
      )}
      {!j.qua_han && j.lan_chay_loi && !nguonLoi && (
        <div className="warnbox" role="alert">
          <b>Lượt quét gần nhất bị lỗi</b>, bảng dưới là kết quả của lượt trước.{j.lan_chay && j.lan_chay.ghi_chu ? ` Lý do: ${j.lan_chay.ghi_chu}.` : ''}
        </div>
      )}
      {ng.canhBao.length > 0 && (
        <ul className="pl-ds pl-ghichu">
          {ng.canhBao.map((c, i) => <li key={`${i}-${c.slice(0, 24)}`}>⚠ {c}</li>)}
        </ul>
      )}

      {b.lanDau && !nguonLoi && (
        <p className="pl-doan">Lần quét đầu tiên{lanQuet ? ` (${lanQuet.slice(0, 5)})` : ''}: máy mới ghi mốc, chưa báo văn bản “mới”. Từ các lần sau, văn bản mới hoặc mới sửa có tiêu đề khớp từ khoá sẽ hiện ở đây.</p>
      )}
      {co && <BangVanBan ds={b.moi} />}
      {!co && !b.lanDau && !nguonLoi && <p className="pl-doan">Chưa có văn bản mới nào khớp từ khoá kể từ khi bật máy quét.</p>}
      {!co && hienGan && coGan && (
        <>
          <p className="pl-doan">Văn bản khớp từ khoá có cập nhật trong 7 ngày trước khi bật máy quét:</p>
          <BangVanBan ds={b.ganDay} />
        </>
      )}
      {co && coGan && (
        <details className="pl-loai">
          <summary>{b.ganDay.length} văn bản có sẵn lúc bật máy quét <small>khớp từ khoá, cập nhật trong 7 ngày trước đó</small></summary>
          <BangVanBan ds={b.ganDay} />
        </details>
      )}
      {b.khac.length > 0 && (
        <details className="pl-loai">
          <summary>Xem thêm {b.khac.length} văn bản đổi nhưng không khớp từ khoá <small>lượt quét này, máy không phân loại</small></summary>
          <div className="tw pl-cao">
            <table>
              <thead><tr><th>Số hiệu</th><th>Trích yếu</th><th>Bản gốc</th></tr></thead>
              <tbody>
                {b.khac.map((k) => (
                  <tr key={k.url}><td className="pl-ma">{k.so || '–'}</td><td className="dai">{k.ten}</td><td><Lien url={k.url} /></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
      <p className="note">
        Tình trạng hiệu lực do Bộ Tư pháp xếp, AI chưa đọc văn bản; bấm để xem bản gốc. Máy chỉ lọc theo từ khoá trong tiêu đề (cùng bộ từ khoá AI luôn giữ lại, xem phần Nguồn quét)
        và chỉ có trang của Bộ Tư pháp: không có công văn của Cục Thuế, không biết văn bản nào sửa văn bản nào.
      </p>
      {(ng.ghi || ng.soMuc > 0) && (
        <details className="pl-loai">
          <summary>Chi tiết lượt quét gần nhất <small>số liệu của máy</small></summary>
          <p className="note">
            {ng.ghi}
            {ng.soMuc > 0 ? ` Số liệu: ${ng.soMuc} mục sitemap, ${ng.soDoi} mới hoặc đổi, ${ng.soDoc} trang đã mở, ${ng.soKhop} khớp từ khoá, ${ng.soKhac} không khớp, ${ng.soCho} chờ mở lượt sau.` : ''}
          </p>
        </details>
      )}
    </div>
  );
}
