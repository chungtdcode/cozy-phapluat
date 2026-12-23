// ⚠ VỎ CHẠY THỬ — không đồng bộ sang web Cozy. Web thật gắn tab bằng pages/index.js của nó: `tab === 'phapluat' ? <PhapLuatPanel role={me.role} />`.
// Ở đây chỉ dựng một khung trống rồi gắn đúng vỏ tab (PhapLuatPanel) vào, để Dev xem và thử tab trên máy mình.
import PhapLuatPanel from '../lib/phapluat/PhapLuatPanel';

export default function ChayThu() {
  return (
    <div className="app">
      <main>
        <div className="topbar">
          <h1>⚖️ Pháp luật <small style={{ fontWeight: 400, color: 'var(--mut)', fontSize: 12 }}>(bản chạy thử, không phải web Cozy)</small></h1>
        </div>
        <PhapLuatPanel role="admin" />
      </main>
    </div>
  );
}
