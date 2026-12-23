// POST /api/phapluat/viec { the, viec, nguoi?, han?, tt? } — giao người, đặt hạn, đổi trạng thái MỘT việc trong phiếu phân tích.
// Chỉ nhận việc có thật trong dữ liệu tĩnh (không tạo khoá mới). Logic ở lib/phapluat/maychu/xuLy.mjs.
import { cong } from '../../../lib/phapluat/maychu/cong.mjs';
import { layKho } from '../../../lib/phapluat/maychu/kho.mjs';
import { xuLyViec } from '../../../lib/phapluat/maychu/xuLy.mjs';
import { traLoi } from '../../../lib/phapluat/maychu/loi.mjs';

export const config = { api: { bodyParser: { sizeLimit: '8kb' } }, maxDuration: 30 };

export default async function handler(req, res) {
  const g = await cong(req, res, 'POST');
  if (!g) return;
  try {
    const kho = await layKho();
    if (!kho) return res.status(503).json({ error: 'Chưa bật lưu cho tab Pháp luật. Bạn báo quản trị.', chua_bat: true });
    const { status, json } = await xuLyViec({ kho, ai: g.ai, body: req.body });
    return res.status(status).json(json);
  } catch (e) { return traLoi(res, e, 'phapluat/viec'); }
}
