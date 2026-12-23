// ⚠ HÀNG GIẢ — chỉ để chạy thử tab Pháp luật trên máy Dev. KHÔNG đồng bộ sang web Cozy.
// Web thật có đăng nhập Google ở đây. Bản chạy thử không có đăng nhập: lib/phapluat/maychu/cong.mjs chỉ cần `authOptions` để import được.
export const authOptions = { providers: [], secret: 'chi-de-chay-thu-khong-dung-that' };

export default function handler(req, res) {
  res.status(404).json({ error: 'Bản chạy thử không có đăng nhập.' });
}
