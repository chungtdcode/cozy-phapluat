// Vỏ mỏng của tab ⚖️ Pháp luật — file DUY NHẤT pages/index.js import.
// Nạp lười (next/dynamic) như lib/kmhd/KmhdPanel.js: pages/index.js import TĨNH mọi Panel, nên thứ gì Panel kéo theo
// đều vào gói đầu của trang "/". Phần phân tích là dữ liệu TĨNH (không đụng BigQuery); phần LƯU (người phụ trách, hạn, duyệt) chỉ gọi
// /api/phapluat/* sau khi tab đã mở, qua lib/phapluat/luuThat.js — chưa bật lưu ở máy chủ thì tab chạy chế độ chỉ đọc.
// RaoLoi: lỗi vẽ trong tab chỉ gỡ phần tab, menu và các tab khác vẫn bấm được.
import { Component } from 'react';
import dynamic from 'next/dynamic';

const PhapLuatTab = dynamic(() => import('./PhapLuatTab'), {
  ssr: false,
  loading: () => <div className="card pl-cho">Đang mở tab Pháp luật…</div>,
});

class RaoLoi extends Component {
  constructor(p) { super(p); this.state = { loi: false }; }
  static getDerivedStateFromError() { return { loi: true }; }
  componentDidCatch(e) { console.error('[phapluat giao diện]', e); } // eslint-disable-line no-console
  render() {
    if (!this.state.loi) return this.props.children;
    return (
      <div className="warnbox" role="alert">
        ⚠️ Tab Pháp luật gặp lỗi khi vẽ màn hình. Bạn bấm Thử lại; nếu lặp lại, tải lại trang (Ctrl+F5). Các tab khác vẫn dùng bình thường.{' '}
        <button type="button" className="pl-nut nho" onClick={() => this.setState({ loi: false })}>Thử lại</button>
      </div>
    );
  }
}

// pages/index.js truyền role={me.role} như mọi Panel khác; hiện chưa dùng (quyền ghi do máy chủ gác, xem lib/phapluat/maychu/cong.mjs).
export default function PhapLuatPanel() {
  return <div className="pl"><RaoLoi><PhapLuatTab /></RaoLoi></div>;
}
