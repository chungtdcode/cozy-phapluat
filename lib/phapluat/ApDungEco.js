// Tab ⚖️ Pháp luật — khối "Áp dụng cho ECO" trong phiếu phân tích (Cập nhật mới) và phần 2 của trang chủ đề: văn bản này áp dụng cho ECO trực tiếp, gián tiếp, không, hay chưa rõ; vì sao;
// dựa vào dòng nào của Hồ sơ ECO; việc cần làm theo từng hệ thống (DMS, ASIA, hóa đơn, hạch toán, kê khai, hợp đồng, nhân sự). NỘI BỘ: nằm trong gói tải lười của tab nên CHỈ nhập react,
// TUYỆT ĐỐI không nhập mã máy chủ và KHÔNG chứa nội dung: tệp tĩnh của tab tải được không cần đăng nhập, nội dung chỉ đến từ /api/phapluat/apdung (có đăng nhập + quyền tab) sau khi tab mở.
// Chưa có dữ liệu (chưa bật nơi lưu / chưa nạp / lỗi / văn bản này chưa có mục) thì KHÔNG vẽ gì: phiếu và trang chủ đề y hệt trước đây. Mọi chữ đã được máy chủ làm sạch; ở đây chỉ vẽ thành chữ.
import { Fragment, useCallback, useEffect, useState } from 'react';

// Cửa hậu dev (lib/guard.js): chỉ khi chạy local với NEXT_PUBLIC_DEV_BYPASS=1; trên production biến này không có và máy chủ cũng bỏ qua header.
const DEV = process.env.NEXT_PUBLIC_DEV_BYPASS === '1';

/** Gọi /api/phapluat/apdung một lần khi tab mở. st = { tai: 'dang' | 'xong', j: phản hồi hợp lệ | null }. Mọi lỗi (401, 403, 404, 5xx, mất mạng) → j null: không vẽ gì. */
export function useApDung() {
  const [st, setSt] = useState({ tai: 'dang', j: null });
  const tai = useCallback(async () => {
    try {
      const r = await fetch('/api/phapluat/apdung', { credentials: 'same-origin', headers: DEV ? { 'x-dev': '1' } : {} });
      let j = null;
      try { j = await r.json(); } catch { /* thân không phải JSON */ }
      setSt({ tai: 'xong', j: r.ok && j && j.ok === true ? j : null });
    } catch { setSt({ tai: 'xong', j: null }); }
  }, []);
  useEffect(() => { tai(); }, [tai]);
  return st;
}

export const coApDung = (st) => !!(st && st.j && st.j.coApDung === true && st.j.ap_dung && Array.isArray(st.j.ap_dung.muc));
/** Mục áp dụng của một văn bản hoặc chủ đề (theo id), hoặc null. */
export const timApDung = (st, id) => (coApDung(st) ? st.j.ap_dung.muc.find((m) => m.id === id) || null : null);

export const MUC_AP = {
  truc_tiep: ['m-do', 'Áp dụng trực tiếp'],
  gian_tiep: ['m-cam', 'Áp dụng gián tiếp'],
  khong: ['m-tt', 'Không áp dụng'],
  chua_ro: ['m-vang', 'Chưa rõ, cần xác nhận'],
};

/** "phan-id/muc-id" → "Tên phần › Nhãn mục" từ Hồ sơ ECO đã tải; không tra được thì bỏ (không hiện mã thô). */
function nhanHoSo(hs, ref) {
  if (!hs || !hs.j || !hs.j.ho_so || !Array.isArray(hs.j.ho_so.phan)) return '';
  const [pid, mid] = String(ref).split('/');
  const p = hs.j.ho_so.phan.find((x) => x.id === pid);
  if (!p) return '';
  if (!mid) return p.ten;
  const m = p.muc.find((x) => x.id === mid);
  return m ? `${p.ten} › ${m.nhan}` : p.ten;
}

/**
 * Khối "Áp dụng cho ECO" (phần VẼ thuần: bộ kiểm dựng được mọi trạng thái).
 * ad = kết quả useApDung(); hs = kết quả useHoSo() (để dịch dua_tren thành tên dòng hồ sơ, có hay không đều được); id = id văn bản/chủ đề;
 * tieuDe = chữ tiêu đề (mặc định "Áp dụng cho ECO"; trang chủ đề dùng "2. ECO áp dụng thế nào").
 */
export function KhoiApDungEco({ ad, hs, id, tieuDe = 'Áp dụng cho ECO' }) {
  const m = timApDung(ad, id);
  if (!m) return null;
  const mp = MUC_AP[m.ap];
  const dua = m.dua_tren.map((r) => nhanHoSo(hs, r)).filter(Boolean);
  return (
    <div className="card pl-eco" data-ap={m.ap}>
      <h3>{tieuDe} <span className={`pl-muc ${mp[0]}`}>{mp[1]}</span> <small>· nội bộ, AI viết từ Hồ sơ ECO, chờ chị Quỳnh duyệt</small></h3>
      <p className="pl-doan">{m.tom}</p>
      {m.ly.length > 0 && <ul className="pl-ds">{m.ly.map((x, i) => <li key={`ly-${i}`}>{x}</li>)}</ul>}
      {dua.length > 0 && <p className="pl-phu">Dựa vào Hồ sơ ECO: {dua.join(' · ')}.</p>}
      {m.hd.length > 0 && (
        <>
          <h4 className="pl-con">Việc cần làm theo hệ thống</h4>
          <dl className="pl-kv pl-hs">
            {m.hd.map((h, i) => (
              <Fragment key={`hd-${i}`}>
                <dt>{h.he}</dt>
                <dd>
                  {h.text}
                  {h.xn && <span className="pl-phu c-cam"><b>Cần xác nhận.</b> {h.xn}</span>}
                </dd>
              </Fragment>
            ))}
          </dl>
        </>
      )}
      {m.xn.length > 0 && <div className="warnbox"><b>Cần chị Quỳnh xác nhận</b><ul className="pl-ds">{m.xn.map((x, i) => <li key={`xn-${i}`}>{x}</li>)}</ul></div>}
    </div>
  );
}
