// Tab ⚖️ Pháp luật — màn "🏢 Hồ sơ ECO": dữ kiện NỘI BỘ về doanh nghiệp làm nền cho phân tích pháp luật. Nằm trong gói tải lười của tab: CHỈ nhập react, TUYỆT ĐỐI không nhập
// mã máy chủ (lib/phapluat/maychu, GCS, guard) và KHÔNG chứa nội dung hồ sơ: tệp tĩnh của tab tải được không cần đăng nhập, hồ sơ chỉ đến từ /api/phapluat/hoso (có đăng nhập + quyền tab)
// sau khi tab mở. Chưa có hồ sơ (chưa bật nơi lưu / chưa nạp / lỗi) thì nút Hồ sơ ECO không hiện: tab y hệt trước đây. Mọi chữ đã được máy chủ làm sạch; ở đây chỉ vẽ thành chữ.
import { Fragment, useCallback, useEffect, useState } from 'react';

// Cửa hậu dev (lib/guard.js): chỉ khi chạy local với NEXT_PUBLIC_DEV_BYPASS=1; trên production biến này không có và máy chủ cũng bỏ qua header.
const DEV = process.env.NEXT_PUBLIC_DEV_BYPASS === '1';

/** Gọi /api/phapluat/hoso một lần khi tab mở. st = { tai: 'dang' | 'xong', j: phản hồi hợp lệ | null }. Mọi lỗi (401, 403, 404, 5xx, mất mạng) → j null: không vẽ gì. */
export function useHoSo() {
  const [st, setSt] = useState({ tai: 'dang', j: null });
  const tai = useCallback(async () => {
    try {
      const r = await fetch('/api/phapluat/hoso', { credentials: 'same-origin', headers: DEV ? { 'x-dev': '1' } : {} });
      let j = null;
      try { j = await r.json(); } catch { /* thân không phải JSON */ }
      setSt({ tai: 'xong', j: r.ok && j && j.ok === true ? j : null });
    } catch { setSt({ tai: 'xong', j: null }); }
  }, []);
  useEffect(() => { tai(); }, [tai]);
  return st;
}

export const coHoSo = (st) => !!(st && st.j && st.j.coHoSo === true && st.j.ho_so && Array.isArray(st.j.ho_so.phan));
export const demPhan = (st) => (coHoSo(st) ? st.j.ho_so.phan.length : 0);
export const demXn = (st) => (coHoSo(st) ? st.j.ho_so.phan.reduce((s, p) => s + p.muc.filter((m) => m.xn).length, 0) : 0);

const ngay = (d) => (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}` : '');

/** Màn Hồ sơ ECO (phần VẼ thuần: bộ kiểm dựng được mọi trạng thái). */
export function ManHoSoEco({ hs }) {
  if (hs.tai === 'dang') return <p className="pl-cho">Đang tải Hồ sơ ECO…</p>;
  if (!coHoSo(hs)) {
    return <div className="card"><h3>Hồ sơ ECO</h3><p className="note">Chưa có Hồ sơ ECO (chưa nạp, hoặc chưa đọc được). Các màn khác của tab không bị ảnh hưởng.</p></div>;
  }
  const h = hs.j.ho_so;
  const nXn = demXn(hs);
  return (
    <>
      <div className="card">
        <h3>{h.tieuDe || 'Hồ sơ ECO'} <small>{h.capNhat ? `· cập nhật ${ngay(h.capNhat)}` : ''}{nXn ? ` · ${nXn} chỗ cần chị Quỳnh xác nhận` : ''}</small></h3>
        <div className="warnbox"><b>NỘI BỘ, không đưa ra ngoài.</b> {h.ghi}</div>
      </div>
      {h.phan.map((p) => (
        <div className="card" key={p.id}>
          <h3>
            {p.ten}{' '}
            {p.noiBo && <span className="pill pl-nt pl-xam" title="Thông tin nội bộ nhạy cảm: chỉ dùng để hiểu doanh nghiệp">Nhạy cảm</span>}
          </h3>
          <dl className="pl-kv pl-hs">
            {p.muc.map((m, i) => (
              <Fragment key={`${p.id}-${i}`}>
                <dt>{m.nhan}</dt>
                <dd>
                  {m.gt}
                  {m.nguon && <span className="pl-phu">Nguồn: {m.nguon}</span>}
                  {m.xn && <span className="pl-phu c-cam"><b>Cần xác nhận.</b> {m.xn}</span>}
                </dd>
              </Fragment>
            ))}
          </dl>
        </div>
      ))}
    </>
  );
}
