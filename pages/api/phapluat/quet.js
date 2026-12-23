// GET /api/phapluat/quet — báo cáo của máy quét văn bản pháp luật mới (worker-mac/quet-phap-luat.mjs, chạy trên Mac Mini mỗi sáng 7:45): văn bản mới hoặc mới sửa trên
// vbpl.vn (Bộ Tư pháp) có tiêu đề khớp bộ từ khoá của tab. CHỈ ĐỌC hai tệp ở kho tệp Google (cùng bucket và cùng cách đọc với canh link ở lib/htkd/gcsAnh.mjs), KHÔNG BigQuery.
// Chưa có báo cáo → { ok:true, coBaoCao:false }: giao diện không vẽ gì, tab y hệt trước khi có máy quét. Logic + làm sạch ở lib/phapluat/maychu/xuLyQuet.mjs và quetBaoCao.mjs.
// Cổng chung cong(): đăng nhập + tick tab ⚖️ Pháp luật + đúng phương thức + no-store; lỗi bất ngờ chỉ trả câu chung kèm mã (chữ gốc nằm trong log máy chủ).
import { cong } from '../../../lib/phapluat/maychu/cong.mjs';
import { xuLyQuet } from '../../../lib/phapluat/maychu/xuLyQuet.mjs';
import { DUONG_BAO_CAO } from '../../../lib/phapluat/maychu/quetBaoCao.mjs';
import { traLoi } from '../../../lib/phapluat/maychu/loi.mjs';
import { docTepGcs, docNhipMay } from '../../../lib/htkd/gcsAnh.mjs';

export const config = { api: { bodyParser: { sizeLimit: '8kb' } }, maxDuration: 30 };

const db = { docQuet: () => docTepGcs(DUONG_BAO_CAO, 1_000_000), docNhipMay };

export default async function handler(req, res) {
  const g = await cong(req, res, 'GET');
  if (!g) return;
  try {
    const { status, json } = await xuLyQuet({ acc: g.acc }, db);
    return res.status(status).json(json);
  } catch (e) { return traLoi(res, e, 'phapluat/quet'); }
}
