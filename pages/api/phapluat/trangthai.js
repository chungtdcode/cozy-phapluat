// GET /api/phapluat/trangthai — người phụ trách, hạn, trạng thái từng việc và dấu duyệt từng phiếu đã lưu của tab ⚖️ Pháp luật.
// Chưa cấu hình nơi lưu (PHAPLUAT_KHO) → { ok:true, bat:false }: giao diện chạy chế độ chỉ đọc như bản tĩnh.
// Logic ở lib/phapluat/maychu/xuLy.mjs; nơi lưu ở kho.mjs.
import { cong } from '../../../lib/phapluat/maychu/cong.mjs';
import { layKho } from '../../../lib/phapluat/maychu/kho.mjs';
import { xuLyDoc } from '../../../lib/phapluat/maychu/xuLy.mjs';
import { traLoi } from '../../../lib/phapluat/maychu/loi.mjs';

export const config = { api: { bodyParser: { sizeLimit: '8kb' } }, maxDuration: 30 };

export default async function handler(req, res) {
  const g = await cong(req, res, 'GET');
  if (!g) return;
  try {
    const kho = await layKho();
    if (!kho) return res.status(200).json({ ok: true, bat: false, ly_do: 'chua-cau-hinh' });
    const { status, json } = await xuLyDoc({ kho });
    return res.status(status).json(json);
  } catch (e) { return traLoi(res, e, 'phapluat/trangthai'); }
}
