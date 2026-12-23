// ⚠ HÀNG GIẢ — chỉ để chạy thử tab Pháp luật trên máy Dev. KHÔNG đồng bộ sang web Cozy.
// Web thật dùng lib/guard.js THẬT (đăng nhập Google + quyền từng tab do Admin cấp). Ở đây chỉ có "cửa hậu dev" giống bản thật:
// phải đủ cả ba điều kiện (không phải production, DEV_BYPASS=1, header x-dev: 1) mới qua; còn lại luôn trả 401.
export async function requireAccess(req, res) {
  if (process.env.NODE_ENV !== 'production' && process.env.DEV_BYPASS === '1' && req.headers['x-dev'] === '1') {
    // x-dev-nhu: đóng vai một email KHÔNG phải admin (vai viewer), để thử hàng rào quyền.
    const nhu = String(req.headers['x-dev-nhu'] || '').trim().toLowerCase();
    if (nhu) return { email: nhu, role: 'viewer', tabs: ['phapluat'], active: true };
    return { email: 'dev@local', role: 'admin', tabs: ['phapluat'], active: true };
  }
  res.status(401).json({ error: 'Chưa đăng nhập (bản chạy thử không có đăng nhập thật)' });
  return null;
}

export function requireTab(acc, tab, res) {
  if (!acc.tabs.includes(tab)) { res.status(403).json({ error: 'Không có quyền xem tab này' }); return false; }
  return true;
}
