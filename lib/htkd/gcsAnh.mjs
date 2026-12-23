// ⚠ HÀNG GIẢ — chỉ để chạy thử tab Pháp luật trên máy Dev. KHÔNG đồng bộ sang web Cozy.
// Web thật đọc kho tệp Google (GCS) ở đây. Bản chạy thử KHÔNG nối mạng, KHÔNG cần khoá nào: đọc tệp mẫu trong thư mục dev-data/ nếu có.
// Muốn thử thẻ «Văn bản mới từ máy quét»: chép một báo cáo mẫu vào dev-data/phapluat/quet/ket-qua.json (xem dev-data/README.md).
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const GOC = resolve(process.cwd(), 'dev-data');

/** Giống bản thật: { noi_dung, cap_nhat } hoặc null khi chưa có tệp. Chặn đường dẫn trèo ra ngoài dev-data/. */
export async function docTepGcs(duongDan, toiDaByte = 1_000_000) {
  const tep = resolve(GOC, ...String(duongDan).split('/'));
  if (tep !== GOC && !tep.startsWith(GOC + sep)) return null;
  try {
    const s = await stat(tep);
    if (s.size > toiDaByte) throw new Error(`Tệp ${duongDan} lớn bất thường (${s.size} byte)`);
    return { noi_dung: await readFile(tep, 'utf8'), cap_nhat: s.mtime.toISOString() };
  } catch (e) {
    if (e && e.code === 'ENOENT') return null;
    throw e;
  }
}

/** Bản thật trả nhịp «máy còn sống»; bản chạy thử luôn null (chưa có nhịp). */
export async function docNhipMay() {
  return null;
}
