// GET /api/phapluat/hoso — "Hồ sơ ECO": dữ kiện NỘI BỘ về doanh nghiệp dùng cho phân tích pháp luật (xem lib/phapluat/maychu/hoSo.mjs).
// Đăng nhập + quyền tab ⚖️ Pháp luật (cổng chung cong()). Hồ sơ nằm ở kho tệp Google riêng tư, KHÔNG BigQuery, KHÔNG trong dữ liệu tĩnh của tab.
// Chưa bật nơi lưu / chưa nạp hồ sơ → { ok:true, coHoSo:false }: giao diện không vẽ nút Hồ sơ ECO.
import { readFileSync } from 'node:fs';
import { cong } from '../../../lib/phapluat/maychu/cong.mjs';
import { layKho } from '../../../lib/phapluat/maychu/kho.mjs';
import { xuLyHoSo, DUONG_HO_SO } from '../../../lib/phapluat/maychu/hoSo.mjs';
import { traLoi } from '../../../lib/phapluat/maychu/loi.mjs';

export const config = { api: { bodyParser: { sizeLimit: '8kb' } }, maxDuration: 30 };

export default async function handler(req, res) {
  const g = await cong(req, res, 'GET');
  if (!g) return;
  try {
    // Chỉ để thử giao diện ở máy dev (PHAPLUAT_KHO=nho): nạp hồ sơ từ một tệp cục bộ. Production không bao giờ đọc biến này.
    const dau = process.env.NODE_ENV !== 'production' && process.env.PHAPLUAT_HOSO_FILE ? JSON.parse(readFileSync(process.env.PHAPLUAT_HOSO_FILE, 'utf8')) : null;
    const kho = await layKho(process.env, undefined, DUONG_HO_SO, dau);
    const { status, json } = await xuLyHoSo({ kho });
    return res.status(status).json(json);
  } catch (e) { return traLoi(res, e, 'phapluat/hoso'); }
}
