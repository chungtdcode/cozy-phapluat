// ⚠ VỎ CHẠY THỬ — không đồng bộ sang web Cozy. Web thật có _app.js riêng (đăng nhập, các tab khác).
// Thứ tự CSS giống web thật: nền chung trước, CSS của tab sau.
import '../styles/host-base.css';
import '../styles/phapluat.css';

export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />;
}
