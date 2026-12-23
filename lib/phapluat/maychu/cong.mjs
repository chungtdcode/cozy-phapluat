// Cổng chung của MỌI route /api/phapluat/*. Ba tầng gác, cùng kiểu lib/kmhd/maychu/cong.mjs:
//   1. requireAccess (lib/guard.js): đã đăng nhập Google, tài khoản còn hiệu lực.
//   2. requireTab(acc, 'phapluat'): Admin đã tick tab ⚖️ Pháp luật cho email ở 👤 Thành viên.
//   3. Đúng phương thức; POST phải là JSON (415 nếu không) — thêm một lớp chống CSRF ngoài cookie phiên.
// Chưa phân vai riêng trong tab: ai có tab thì xem và ghi được (người phụ trách, hạn, trạng thái, duyệt) — gồm mọi admin và mọi tài khoản
// được tick tab. Mỗi lần ghi có email + tên + giờ trong nhật ký của tệp lưu, nhưng nhật ký chung chỉ giữ 500 dòng mới nhất; lịch sử duyệt /
// bỏ duyệt của từng phiếu (20 lần gần nhất) được giữ riêng nên không bị việc sửa trạng thái đẩy mất. Nếu sau này cần "chỉ Kế toán trưởng
// được duyệt" thì thêm tầng 4 Ở ĐÂY, không rải vào route.
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../pages/api/auth/[...nextauth]';
import { requireAccess, requireTab } from '../../guard.js';
import { chan415 } from './loi.mjs';
import { lamSachTen, TOI_DA_TEN } from './kiemTra.mjs';

export const TAB = 'phapluat';

/** Tên hiển thị của người đang đăng nhập: tên Google nếu có, không thì phần trước @ của email. Đã làm sạch, ≤ 60 ký tự. */
async function tenHienThi(req, res, acc) {
  const local = String(acc.email).split('@')[0];
  let ten = '';
  if (process.env.NODE_ENV !== 'production' && process.env.DEV_BYPASS === '1' && req.headers['x-dev'] === '1') {
    ten = acc.email === 'dev@local' ? 'Dev' : local; // cửa hậu dev (lib/guard.js) không có phiên thật
  } else {
    const s = await getServerSession(req, res, authOptions);
    ten = s && s.user && typeof s.user.name === 'string' ? s.user.name : '';
  }
  const sach = lamSachTen(ten) || lamSachTen(local) || 'Người dùng';
  return sach.slice(0, TOI_DA_TEN);
}

/**
 * @param {import('next').NextApiRequest} req
 * @param {import('next').NextApiResponse} res
 * @param {'GET'|'POST'} phuongThuc
 * @returns {Promise<null | {acc: object, ai: {email: string, ten: string}}>} null = đã trả lỗi.
 */
export async function cong(req, res, phuongThuc) {
  // no-store TRƯỚC mọi thứ: 401/403/405 cũng là JSON trả cho người dùng và không được nằm trong bộ nhớ đệm nào.
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== phuongThuc) {
    res.setHeader('Allow', phuongThuc);
    res.status(405).json({ error: 'Sai phương thức.' });
    return null;
  }
  const acc = await requireAccess(req, res);
  if (!acc) return null;
  if (!requireTab(acc, TAB, res)) return null;
  const c415 = chan415(req.method, req.headers['content-type']);
  if (c415) { res.status(c415.status).json(c415.json); return null; }
  return { acc, ai: { email: acc.email, ten: await tenHienThi(req, res, acc) } };
}
