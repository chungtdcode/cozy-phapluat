// Chọn nơi lưu trạng thái tab ⚖️ Pháp luật theo biến môi trường. Mặc định KHÔNG có nơi lưu → route trả "chưa bật" và giao diện chạy
// chế độ chỉ đọc như bản tĩnh (nên gộp PR trước khi cấu hình xong vẫn an toàn).
//   PHAPLUAT_KHO=gcs  + PHAPLUAT_GCS_BUCKET=<tên bucket>  [+ PHAPLUAT_GCS_DUONG=<đường tệp>, mặc định phapluat/trang-thai.json]
//       Khoá dịch vụ: cùng GCP_SA_KEY như lib/bq.js (Vercel) hoặc GOOGLE_APPLICATION_CREDENTIALS (local). Cần quyền tạo/ghi/đọc đối tượng
//       trong bucket đó (Storage Object Admin trên bucket là đủ).
//       Chỉ chạy ở môi trường PRODUCTION của Vercel: nơi nào VERCEL_ENV có mà khác 'production' (bản xem thử của PR khác) thì tab chạy chỉ đọc,
//       kẻo bản xem thử ghi vào tệp THẬT. PHAPLUAT_CHO_PHEP_MOI_TRUONG=1 để cố ý bỏ chốt (ví dụ thử trên một bucket thử riêng).
//   PHAPLUAT_KHO=nho  — bộ nhớ, CHỈ khi NODE_ENV !== 'production' (thử giao diện local không cần GCS). Trên Vercel nhánh này chết.
//       Thêm PHAPLUAT_NHO_TRE_MS=<ms> để giả lập độ trễ mạng khi thử giao diện.
import { taoKhoBoNho } from './khoBoNho.mjs';
import { taoKhoGcs } from './khoGcs.mjs';

export const DUONG_MAC_DINH = 'phapluat/trang-thai.json';
const BUCKET_OK = /^[a-z0-9][a-z0-9._-]{1,220}[a-z0-9]$/;
const DUONG_OK = /^[A-Za-z0-9._/-]{1,200}$/;

/**
 * PHAPLUAT_NHO_TRE_MS → số mili giây (0..5000), không phải số thì 0. Giả lập độ trễ mạng của GCS cho kho bộ nhớ khi thử giao diện ở dev: kho bộ
 * nhớ không trễ nên các cửa sổ chạy đua của giao diện không bao giờ lộ ra.
 */
export function treNhoMs(env = process.env) {
  return Math.min(Math.max(Number(env.PHAPLUAT_NHO_TRE_MS) || 0, 0), 5000);
}

/**
 * Tuỳ chọn dựng Storage từ biến môi trường. Giống lib/htkd/gcsAnh.mjs: trên Vercel khoá nằm trong GCP_SA_KEY (JSON string); local dùng
 * GOOGLE_APPLICATION_CREDENTIALS (không cần tuỳ chọn gì). JSON hỏng thì NÉM (cấu hình sai phải thấy ngay, không im lặng chạy không khoá).
 */
export function tuyChonStorage(env = process.env) {
  const opts = {};
  if (env.GCP_SA_KEY) {
    const c = JSON.parse(env.GCP_SA_KEY);
    opts.projectId = c.project_id;
    opts.credentials = { client_email: c.client_email, private_key: c.private_key };
  }
  return opts;
}

async function taoStorageThat(env) {
  const { Storage } = await import('@google-cloud/storage');
  return new Storage(tuyChonStorage(env));
}

const khoGcsDaTao = new Map(); // khoá "bucket/đường dẫn" → kho; mỗi tệp một kho (trạng thái việc, hồ sơ ECO…), cùng bucket và cùng khoá dịch vụ
let daBaoCauHinhSai = false;
let daBaoMoiTruong = false;

/**
 * @param {object} [env]
 * @param {Function} [taoStorage]
 * @param {string} [duongRieng] đường dẫn TỆP khác tệp trạng thái (ví dụ 'phapluat/ho-so-eco.json'); mặc định là tệp trạng thái việc/duyệt
 * @param {object|null} [dauNho] chỉ cho kho bộ nhớ (dev): nội dung ban đầu
 * @returns {Promise<null | {doc: Function, ghi: Function}>} null = chưa bật lưu (chưa cấu hình, hoặc cấu hình sai — có ghi log một lần).
 */
export async function layKho(env = process.env, taoStorage = taoStorageThat, duongRieng = '', dauNho = null) {
  const loai = String(env.PHAPLUAT_KHO || '').trim();
  if (loai === 'nho') {
    if (env.NODE_ENV === 'production') return null;
    // Giữ một bản cho cả tiến trình dev (globalThis sống qua lần nạp lại module của next dev); mỗi tệp một bản.
    const gk = duongRieng ? `__phapluatKhoNho:${duongRieng}` : '__phapluatKhoNho';
    globalThis[gk] ||= taoKhoBoNho(dauNho, { treMs: treNhoMs(env) });
    return globalThis[gk];
  }
  if (loai === 'gcs') {
    if (env.VERCEL_ENV && env.VERCEL_ENV !== 'production' && env.PHAPLUAT_CHO_PHEP_MOI_TRUONG !== '1') {
      if (!daBaoMoiTruong) {
        daBaoMoiTruong = true;
        console.error(`[phapluat] PHAPLUAT_KHO=gcs nhưng VERCEL_ENV=${String(env.VERCEL_ENV).slice(0, 20)}: chỉ production được ghi vào tệp thật — tab chạy chế độ chỉ đọc`); // eslint-disable-line no-console
      }
      return null;
    }
    const bucket = String(env.PHAPLUAT_GCS_BUCKET || '').trim();
    const duong = String(duongRieng || env.PHAPLUAT_GCS_DUONG || DUONG_MAC_DINH).trim();
    if (!BUCKET_OK.test(bucket) || !DUONG_OK.test(duong)) {
      if (!daBaoCauHinhSai) {
        daBaoCauHinhSai = true;
        console.error('[phapluat] PHAPLUAT_KHO=gcs nhưng PHAPLUAT_GCS_BUCKET hoặc PHAPLUAT_GCS_DUONG thiếu/sai dạng — tab chạy chế độ chỉ đọc'); // eslint-disable-line no-console
      }
      return null;
    }
    const khoa = `${bucket}/${duong}`;
    if (!khoGcsDaTao.has(khoa)) khoGcsDaTao.set(khoa, taoKhoGcs({ storage: await taoStorage(env), bucket, duong }));
    return khoGcsDaTao.get(khoa);
  }
  return null;
}
