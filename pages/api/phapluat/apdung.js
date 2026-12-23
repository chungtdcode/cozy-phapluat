// GET /api/phapluat/apdung — "Áp dụng cho ECO": với từng văn bản và chủ đề, AI ghi áp dụng cho ECO thế nào và việc cần làm theo từng hệ thống (xem lib/phapluat/maychu/apDung.mjs).
// NỘI BỘ (nhắc hệ thống, quy trình của ECO): đăng nhập + quyền tab ⚖️ Pháp luật (cổng chung cong()). Nằm ở kho tệp Google riêng tư, KHÔNG BigQuery, KHÔNG trong dữ liệu tĩnh của tab.
// Chưa bật nơi lưu / chưa nạp → { ok:true, coApDung:false }: giao diện không vẽ khối "Áp dụng cho ECO".
import { readFileSync } from 'node:fs';
import { cong } from '../../../lib/phapluat/maychu/cong.mjs';
import { layKho } from '../../../lib/phapluat/maychu/kho.mjs';
import { xuLyApDung, DUONG_AP_DUNG } from '../../../lib/phapluat/maychu/apDung.mjs';
import { traLoi } from '../../../lib/phapluat/maychu/loi.mjs';

export const config = { api: { bodyParser: { sizeLimit: '8kb' } }, maxDuration: 30 };

export default async function handler(req, res) {
  const g = await cong(req, res, 'GET');
  if (!g) return;
  try {
    // Chỉ để thử giao diện ở máy dev (PHAPLUAT_KHO=nho): nạp từ một tệp cục bộ. Production không bao giờ đọc biến này.
    const dau = process.env.NODE_ENV !== 'production' && process.env.PHAPLUAT_APDUNG_FILE ? JSON.parse(readFileSync(process.env.PHAPLUAT_APDUNG_FILE, 'utf8')) : null;
    const kho = await layKho(process.env, undefined, DUONG_AP_DUNG, dau);
    const { status, json } = await xuLyApDung({ kho });
    return res.status(status).json(json);
  } catch (e) { return traLoi(res, e, 'phapluat/apdung'); }
}
