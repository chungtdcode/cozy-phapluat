// Nơi lưu trên Google Cloud Storage: MỘT tệp JSON, ghi có điều kiện theo "generation" của chính GCS (ifGenerationMatch) — GCS tự
// từ chối (412) nếu giữa lúc đọc và lúc ghi đã có người ghi, nên không ai đè mất việc của ai. Không tốn một byte BigQuery nào (cùng
// ý với nhịp máy ở lib/htkd/gcsAnh.mjs, PR #394).
//
// THUẦN với `storage` truyền vào (Storage thật do kho.mjs dựng; bộ kiểm truyền bản giả có cùng bề mặt: bucket().file().getMetadata/
// download/save). Chỉ dùng đúng ba lệnh đó.
//
// Thứ tự đọc QUAN TRỌNG: lấy generation trước, rồi tải ĐÚNG generation đó. Tải nội dung trước rồi mới hỏi generation thì nếu có người
// ghi giữa hai lệnh ta sẽ cầm nội dung CŨ nhưng số generation MỚI, và lần ghi sau thắng điều kiện mà đè mất thay đổi của người kia.
import { XungDot } from './loi.mjs';

const BOM = 0xfeff;

export function taoKhoGcs({ storage, bucket, duong }) {
  const tep = (tuyChon) => storage.bucket(bucket).file(duong, tuyChon);
  return {
    /**
     * { doc: object, ver } | { doc: null, ver: 0 } (chưa có tệp). Tệp có nhưng không phải JSON, hoặc là JSON không phải đối tượng ([], null, "x", 5)
     * → NÉM (không coi là rỗng, kẻo bị ghi đè lên). Tệp bị ghi đè liên tục giữa hai lệnh đọc → ném XungDot (nơi gọi thử lại / báo "bấm lại").
     */
    async doc() {
      for (let lan = 0; lan < 3; lan += 1) {
        let gen;
        try {
          const [meta] = await tep().getMetadata();
          gen = String(meta.generation);
        } catch (e) {
          // 404 = chưa có TỆP. Riêng "bucket không tồn tại" (tên bucket gõ sai, chưa tạo) cũng là 404 nhưng KHÔNG phải chưa có tệp: NÉM, để GET báo lỗi
          // và giao diện về chỉ đọc thay vì báo "đã bật, chưa có gì" rồi mọi lần ghi hỏng. Khớp ĐÚNG câu của GCS, không khớp chữ "bucket" trơn
          // (câu "No such object: ten-bucket/..." cũng chứa chữ đó). Không dùng bucket.exists(): nó cần quyền storage.buckets.get mà Storage Object
          // Admin không có.
          if (e && e.code === 404 && !/specified bucket does not exist/i.test(String(e.message))) return { doc: null, ver: 0 };
          throw e;
        }
        let buf;
        try {
          [buf] = await tep({ generation: gen }).download();
        } catch (e) {
          if (e && e.code === 404) continue; // bị ghi đè hoặc xoá giữa hai lệnh: hỏi lại generation
          throw e;
        }
        let chu = buf.toString('utf8');
        if (chu.charCodeAt(0) === BOM) chu = chu.slice(1); // tệp tải lên tay qua Console đôi khi có BOM
        // Tệp rỗng (0 byte, ví dụ ai đó tạo chỗ giữ chỗ): chưa có dữ liệu nào để mất, coi là chưa có nội dung; lần ghi đầu thay nó theo ĐÚNG generation này.
        if (chu.trim() === '') return { doc: null, ver: gen };
        let doc;
        try { doc = JSON.parse(chu); } catch { throw new Error('Tệp trạng thái Pháp luật không phải JSON hợp lệ'); }
        if (doc === null || typeof doc !== 'object' || Array.isArray(doc)) throw new Error('Tệp trạng thái Pháp luật phải là một đối tượng JSON');
        return { doc, ver: gen };
      }
      throw new XungDot();
    },
    /** true = đã ghi. false = đã có người ghi trước (412), không ghi gì. ver 0 nghĩa là "chỉ ghi nếu tệp CHƯA tồn tại". */
    async ghi(doc, ver) {
      try {
        await tep().save(JSON.stringify(doc), {
          contentType: 'application/json',
          resumable: false,
          metadata: { cacheControl: 'no-store' },
          preconditionOpts: { ifGenerationMatch: ver },
        });
        return true;
      } catch (e) {
        if (e && e.code === 412) return false;
        throw e;
      }
    },
  };
}
