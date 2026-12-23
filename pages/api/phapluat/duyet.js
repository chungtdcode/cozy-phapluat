// POST /api/phapluat/duyet { the, duyet: true|false } — duyệt hoặc bỏ duyệt MỘT phiếu phân tích. Tên người duyệt lấy từ phiên đăng nhập
// (không nhận từ giao diện), ngày theo giờ Việt Nam, kèm dấu vân tay nội dung phiếu lúc duyệt. Logic ở lib/phapluat/maychu/xuLy.mjs.
import { cong } from '../../../lib/phapluat/maychu/cong.mjs';
import { layKho } from '../../../lib/phapluat/maychu/kho.mjs';
import { xuLyDuyet } from '../../../lib/phapluat/maychu/xuLy.mjs';
import { traLoi } from '../../../lib/phapluat/maychu/loi.mjs';

export const config = { api: { bodyParser: { sizeLimit: '8kb' } }, maxDuration: 30 };

export default async function handler(req, res) {
  const g = await cong(req, res, 'POST');
  if (!g) return;
  try {
    const kho = await layKho();
    if (!kho) return res.status(503).json({ error: 'Chưa bật lưu cho tab Pháp luật. Bạn báo quản trị.', chua_bat: true });
    const { status, json } = await xuLyDuyet({ kho, ai: g.ai, body: req.body });
    return res.status(status).json(json);
  } catch (e) { return traLoi(res, e, 'phapluat/duyet'); }
}
