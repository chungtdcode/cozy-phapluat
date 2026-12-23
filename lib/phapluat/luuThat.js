// Phần LƯU THẬT của tab ⚖️ Pháp luật, phía giao diện: người phụ trách, hạn, trạng thái từng việc, dấu duyệt từng phiếu, màn "Việc cần làm".
// Nằm trong gói tải lười của tab. TUYỆT ĐỐI không import mã máy chủ (lib/phapluat/maychu, GCS, guard): tệp tĩnh của tab tải được
// không cần đăng nhập, mọi thứ import ở đây đều thành công khai (bộ kiểm lib/phapluat/maychu/test.mjs soát điều này).
// Chỉ nói chuyện với máy chủ qua fetch tới /api/phapluat/*. Chưa bật lưu (ts.bat = false) → mọi ô chỉ đọc, y như bản tĩnh.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NEWS, MUC, AREAS } from './duLieu.mjs';
import { bamThe } from './bam.mjs';

export const TT_VIEC = [['chua', 'Chưa làm'], ['dang', 'Đang làm'], ['xong', 'Xong'], ['khong', 'Không áp dụng']];
export const TT_TEN = Object.fromEntries(TT_VIEC);
const MO = ['chua', 'dang']; // đang mở = chưa xong, còn phải làm

/** Mọi việc thật (bỏ ghi chú) của các thẻ, theo thứ tự trong dữ liệu. */
export const VIEC_THAT = NEWS.flatMap((n) => n.viec.filter((v) => !v.note).map((v) => ({ n, v, khoa: `${n.id}/${v.id}` })));

const BAM = new Map();
function bamCuaThe(n) {
  let h = BAM.get(n.id);
  if (h === undefined) { h = bamThe(n); BAM.set(n.id, h); }
  return h;
}

export function docNhan(iso) { const p = String(iso).split('-'); return `${p[2]}/${p[1]}/${p[0]}`; }
function gioNhan(luc) {
  const d = new Date(luc);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function homNay() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
const soNgay = (iso, goc) => Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${goc}T00:00:00Z`)) / 86400000);

/** Hạn còn mấy ngày (âm = quá hạn); null nếu không có hạn hoặc việc đã xong / không áp dụng. */
export function conNgayHan(han, tt, goc) {
  if (!han || !MO.includes(tt || 'chua')) return null;
  return soNgay(han, goc);
}

// Cửa hậu dev (lib/guard.js): chỉ khi chạy local với NEXT_PUBLIC_DEV_BYPASS=1; trên production biến này không có và máy chủ cũng bỏ qua header.
const DEV = process.env.NEXT_PUBLIC_DEV_BYPASS === '1';

async function goiApi(url, thuTuc) {
  let r;
  try {
    r = await fetch(url, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json', ...(DEV ? { 'x-dev': '1' } : {}) }, ...thuTuc });
  } catch {
    throw new Error('Không kết nối được máy chủ. Bạn kiểm tra mạng rồi thử lại.');
  }
  let j = null;
  try { j = await r.json(); } catch { /* thân không phải JSON */ }
  if (!r.ok) throw new Error((j && j.error) || `Lỗi ${r.status}`);
  return j;
}

// Áp lần sửa lên bản trong bộ nhớ NGAY khi người dùng bấm (hiện tức thì); máy chủ trả bản chính thức sau đó. Giá trị mặc định = bỏ trường.
function tronViec(cu, patch) {
  const m = { ...(cu || {}) };
  for (const k of ['nguoi', 'han', 'tt']) {
    if (!Object.prototype.hasOwnProperty.call(patch, k)) continue;
    if (patch[k] === '' || (k === 'tt' && patch[k] === 'chua')) delete m[k]; else m[k] = patch[k];
  }
  return m;
}

/**
 * Trạng thái đã lưu của cả tab. ts.bat=false khi máy chủ chưa cấu hình nơi lưu (hoặc không đọc được) → giao diện chỉ đọc.
 * Sửa cùng MỘT việc đi tuần tự (hàng đợi theo khoá) để phản hồi về đúng thứ tự; việc khác nhau chạy song song.
 * Chạy đua đã tính tới:
 *  - lần ĐỌC phát trước một lần ghi mà về sau lần ghi đó thì bỏ (doi): nó mang dữ liệu cũ, đè lên sẽ làm ô nhảy về giá trị cũ;
 *  - một lần sửa hỏng rồi lần sửa sau của CÙNG việc thành công: lỗi vẫn được báo (coLoi), ô về bản máy chủ;
 *  - lần ghi hỏng khi việc khác đang ghi: chưa đọc lại ngay (kẻo đè lên lần ghi kia), đọc lại khi hết lần ghi nào đang bay (canTai).
 */
export function useTrangThai() {
  const [st, setSt] = useState({ tai: 'dang', bat: false, viec: {}, phieu: {}, loi: '' });
  const [luu, setLuu] = useState({}); // khoá → { dang?, xong?, loi? }
  const hang = useRef({});
  const cho = useRef({}); // khoá → số lần sửa đang chờ phản hồi
  const coLoi = useRef({}); // khoá → lỗi của lần sửa hỏng ĐẦU TIÊN trong đợt đang chờ (hiện khi cả đợt xong)
  const dangGhi = useRef(0); // số lần ghi (mọi khoá) đang bay
  const doi = useRef(0); // tăng mỗi lần BẮT ĐẦU một lần ghi
  const canTai = useRef(false); // có lần ghi hỏng chưa đọc lại
  const lanTai = useRef(0);
  const daHuy = useRef(false);

  const tai = useCallback(async (yenLang) => {
    if (!yenLang) setSt((s) => ({ ...s, tai: 'dang', loi: '' }));
    const dau = doi.current;
    try {
      const j = await goiApi('/api/phapluat/trangthai');
      if (daHuy.current || dangGhi.current > 0 || doi.current !== dau) return;
      lanTai.current = Date.now();
      setSt({ tai: 'xong', bat: !!j.bat, viec: j.viec || {}, phieu: j.phieu || {}, loi: '' });
    } catch (e) {
      if (daHuy.current) return;
      setSt((s) => (yenLang && s.tai === 'xong' ? s : { ...s, tai: 'loi', bat: false, loi: e.message }));
    }
  }, []);

  useEffect(() => {
    daHuy.current = false;
    tai(false);
    // Mở lại tab sau một lúc (hoặc quay lại cửa sổ) thì đọc lại, để thấy việc người khác vừa sửa.
    const khiHien = () => { if (document.visibilityState === 'visible' && Date.now() - lanTai.current > 60000) tai(true); };
    document.addEventListener('visibilitychange', khiHien);
    return () => { daHuy.current = true; document.removeEventListener('visibilitychange', khiHien); };
  }, [tai]);

  // Gọi MỖI lần một lần ghi kết thúc (thành công hay hỏng).
  const ketThuc = useCallback(() => {
    dangGhi.current -= 1;
    if (dangGhi.current === 0 && canTai.current) { canTai.current = false; tai(true); }
  }, [tai]);

  const ghiViec = useCallback((the, viec, patch) => {
    const khoa = `${the}/${viec}`;
    dangGhi.current += 1;
    doi.current += 1;
    cho.current[khoa] = (cho.current[khoa] || 0) + 1;
    setLuu((l) => ({ ...l, [khoa]: { dang: true } }));
    setSt((s) => ({ ...s, viec: { ...s.viec, [khoa]: tronViec(s.viec[khoa], patch) } }));
    const xong = (hang.current[khoa] || Promise.resolve()).then(async () => {
      let loi = '';
      let trang = null;
      try {
        trang = (await goiApi('/api/phapluat/viec', { method: 'POST', body: JSON.stringify({ the, viec, ...patch }) })).trang;
      } catch (e) {
        loi = e.message || 'Không lưu được.';
      }
      cho.current[khoa] -= 1;
      if (loi) { canTai.current = true; if (!coLoi.current[khoa]) coLoi.current[khoa] = loi; }
      // Còn lần sửa khác của chính việc này đang chờ thì chưa đè bằng bản máy chủ (kẻo ô nhảy về giá trị cũ rồi mới nhảy lại).
      if (cho.current[khoa] === 0) {
        const l = coLoi.current[khoa];
        delete coLoi.current[khoa];
        if (trang) setSt((s) => ({ ...s, viec: { ...s.viec, [khoa]: trang } }));
        setLuu((x) => ({ ...x, [khoa]: l ? { loi: l } : { xong: true } }));
      }
      ketThuc();
    });
    hang.current[khoa] = xong;
    return xong;
  }, [ketThuc]);

  // hash: dấu vân tay nội dung phiếu MÀ NGƯỜI DUYỆT ĐANG THẤY (bamCuaThe). Máy chủ so với bản của nó; lệch (phiếu vừa được sửa lúc tab này còn
  // mở bản cũ) thì từ chối 409, để dấu duyệt không phủ lên chữ người duyệt chưa đọc.
  const duyet = useCallback(async (the, duyetHay, hash) => {
    dangGhi.current += 1;
    doi.current += 1;
    setLuu((l) => ({ ...l, [the]: { dang: true } }));
    let loi = '';
    try {
      const j = await goiApi('/api/phapluat/duyet', { method: 'POST', body: JSON.stringify(duyetHay ? { the, duyet: true, hash } : { the, duyet: false }) });
      setSt((s) => {
        const phieu = { ...s.phieu };
        if (j.duyet) phieu[the] = { duyet: j.duyet }; else delete phieu[the];
        return { ...s, phieu };
      });
    } catch (e) {
      loi = e.message || 'Không lưu được.';
      canTai.current = true;
    }
    setLuu((l) => ({ ...l, [the]: loi ? { loi } : { xong: true } }));
    ketThuc();
  }, [ketThuc]);

  const taiLai = useCallback(() => tai(false), [tai]);
  return { ...st, luu, ghiViec, duyet, taiLai };
}

/** Tên đã dùng (để gợi ý khi gõ ô Người phụ trách). */
export function tenDaDung(ts) {
  return [...new Set(Object.values(ts.viec).map((x) => x.nguoi).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi'));
}

/** Tiến độ một phiếu: số việc thật, số việc đã xử lý (xong hoặc không áp dụng), dấu duyệt. */
export function tienDo(n, ts) {
  const ds = n.viec.filter((v) => !v.note);
  const xuLy = ds.filter((v) => { const t = (ts.viec[`${n.id}/${v.id}`] || {}).tt; return t === 'xong' || t === 'khong'; }).length;
  const d = ts.phieu[n.id] && ts.phieu[n.id].duyet;
  return { tong: ds.length, xuLy, duyet: d ? { ten: d.ten, ngay: d.ngay, lech: d.hash !== bamCuaThe(n) } : null };
}

// Ô ngày hợp lệ để LƯU: dạng YYYY-MM-DD, năm 2020 đến 2100 (cùng luật với máy chủ). Gõ tay năm từng số cho ra 0002, 0020, 0202 trước khi tới 2026.
const hanOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number(s.slice(0, 4)) >= 2020 && Number(s.slice(0, 4)) <= 2100;

/**
 * Ba ô giao việc: người phụ trách, hạn, trạng thái — dùng chung trong ngăn phân tích và trong màn Việc cần làm.
 * Chỉ lưu khi người dùng THẬT SỰ sửa ô đó (cờ ban*): so với bản máy chủ lúc rời ô sẽ ghi đè lên việc người khác vừa đổi nếu mình chỉ đứng
 * trong ô mà không gõ gì. Ô ngày lưu sau khi đứng yên 0,7 giây (hoặc rời ô / Enter); chọn từ lịch thì một lần là xong.
 */
export function DieuKhien({ the, v, ts, gon }) {
  const khoa = `${the}/${v.id}`;
  const x = ts.viec[khoa] || {};
  const l = ts.luu[khoa] || {};
  const [nguoi, setNguoi] = useState(x.nguoi || '');
  const [han, setHan] = useState(x.han || '');
  const oTen = useRef(null);
  const oHan = useRef(null);
  const banTen = useRef(false); // đã gõ vào ô tên, chưa lưu
  const banHan = useRef(false); // đã sửa ô ngày, chưa lưu
  const hanGo = useRef(''); // ngày đang gõ dở
  const nguoiGo = useRef(''); // tên đang gõ dở
  const hen = useRef(null);
  const may = useRef({ nguoi: '', han: '' }); // bản máy chủ mới nhất, cho các hàm chạy trễ
  may.current = { nguoi: x.nguoi || '', han: x.han || '' };
  // Đồng bộ ô với bản máy chủ, TRỪ khi người dùng đang đứng trong ô đó (kẻo phản hồi của lần lưu trước đè chữ đang gõ); rời ô thì đồng bộ bù.
  useEffect(() => { if (document.activeElement !== oTen.current) setNguoi(x.nguoi || ''); }, [x.nguoi]);
  useEffect(() => { if (document.activeElement !== oHan.current) setHan(x.han || ''); }, [x.han]);
  // Đóng ngăn (Esc, bấm nền) hoặc đổi màn khi còn chữ / ngày CHƯA lưu: lưu nốt thay vì mất (React không bắn onBlur khi gỡ ô khỏi trang).
  // ts.ghiViec là hàm ổn định giữa các lần vẽ nên bản của lần vẽ đầu vẫn gọi được; the và v.id không đổi trong đời một hàng.
  useEffect(() => () => {
    clearTimeout(hen.current);
    if (banTen.current) {
      const t = nguoiGo.current.trim();
      if (t !== may.current.nguoi) ts.ghiViec(the, v.id, { nguoi: t });
    }
    if (banHan.current) {
      const s = hanGo.current;
      if (s === '' ? !!may.current.han : (hanOk(s) && s !== may.current.han)) ts.ghiViec(the, v.id, { han: s });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tt = x.tt || 'chua';
  const nhan = v.text.length > 60 ? `${v.text.slice(0, 60)}…` : v.text;

  const doiTen = (e) => { banTen.current = true; nguoiGo.current = e.target.value; setNguoi(e.target.value); };
  const chotTen = () => {
    if (!banTen.current) { setNguoi(may.current.nguoi); return; }
    banTen.current = false;
    const t = nguoi.trim();
    setNguoi(t);
    if (t !== may.current.nguoi) ts.ghiViec(the, v.id, { nguoi: t });
  };

  const luuHan = (s) => { if (s !== may.current.han) ts.ghiViec(the, v.id, { han: s }); };
  const doiHan = (e) => {
    const s = e.target.value;
    banHan.current = true;
    hanGo.current = s;
    setHan(s);
    clearTimeout(hen.current);
    if (hanOk(s)) hen.current = setTimeout(() => { banHan.current = false; luuHan(s); }, 700);
  };
  const roiHan = () => {
    clearTimeout(hen.current);
    if (!banHan.current) { setHan(may.current.han); return; }
    banHan.current = false;
    const s = hanGo.current;
    if (s === '') { if (may.current.han) ts.ghiViec(the, v.id, { han: '' }); } // xoá hạn: chỉ khi rời ô (trình duyệt cũng báo '' lúc đang sửa dở từng phần ngày)
    else if (hanOk(s)) luuHan(s);
    else setHan(may.current.han); // ngày dở dang không hợp lệ: bỏ, về bản đã lưu
  };

  const thongBao = l.dang ? 'Đang lưu…' : l.loi ? l.loi : x.luc ? `Cập nhật ${x.boiTen ? `bởi ${x.boiTen}, ` : ''}${gioNhan(x.luc)}` : '';
  const phim = (e) => { if (e.key === 'Enter') e.currentTarget.blur(); };
  return (
    <div className={`pl-viec-dk${gon ? ' gon' : ''}`}>
      <label><span>Người phụ trách</span>
        <input ref={oTen} type="text" list="pl-ds-nguoi" value={nguoi} maxLength={60} placeholder="Chưa giao" aria-label={`Người phụ trách: ${nhan}`}
          onChange={doiTen} onBlur={chotTen} onKeyDown={phim} />
      </label>
      <label><span>Hạn</span>
        <input ref={oHan} type="date" value={han} min="2020-01-01" max="2100-12-31" aria-label={`Hạn: ${nhan}`} onChange={doiHan} onBlur={roiHan} onKeyDown={phim} />
      </label>
      <label><span>Trạng thái</span>
        <select value={tt} className={`pl-tt-${tt}`} aria-label={`Trạng thái: ${nhan}`} onChange={(e) => ts.ghiViec(the, v.id, { tt: e.target.value })}>
          {TT_VIEC.map(([k, ten]) => <option key={k} value={k}>{ten}</option>)}
        </select>
      </label>
      {!gon && <span className={`pl-viec-ghi${l.loi ? ' loi' : ''}`} role={l.loi ? 'alert' : undefined}>{thongBao}</span>}
      {gon && l.loi && <span className="pl-viec-ghi loi" role="alert">{l.loi}</span>}
    </div>
  );
}

/**
 * Khối "Cozy cần làm". Chưa bật lưu: Y HỆT bản tĩnh cũ (một danh sách đánh số gồm cả ghi chú). Đã bật lưu: việc thật có ô giao việc,
 * ghi chú tách riêng chỉ để đọc.
 */
export function DanhSachViec({ n, ts }) {
  if (!ts.bat) {
    return (
      <div className="card"><h3>Cozy cần làm <small>· gợi ý</small></h3>
        {ts.tai === 'loi' && <p className="note c-cam">Không đọc được phần đã lưu ({ts.loi}). Đang hiện bản chỉ đọc. <button type="button" className="pl-nut nho" onClick={ts.taiLai}>Thử lại</button></p>}
        <ol className="pl-ds">{n.viec.map((v) => <li key={v.id}>{v.text}</li>)}</ol>
      </div>
    );
  }
  const viecs = n.viec.filter((v) => !v.note);
  const ghiChu = n.viec.filter((v) => v.note);
  return (
    <div className="card"><h3>Cozy cần làm <small>· gợi ý, giao người và hạn ngay bên dưới từng việc</small></h3>
      {viecs.length > 0 && (
        <ol className="pl-ds pl-viecs">
          {viecs.map((v) => (
            <li key={v.id}>
              <div>{v.text}</div>
              <DieuKhien the={n.id} v={v} ts={ts} />
            </li>
          ))}
        </ol>
      )}
      {ghiChu.length > 0 && (
        <ul className="pl-ds pl-ghichu">
          {ghiChu.map((v) => <li key={v.id}><span className="pill pl-nt pl-xam">Ghi chú</span> {v.text}</li>)}
        </ul>
      )}
      {viecs.length === 0 && ghiChu.length === 0 && <p className="c-mut">Không có việc.</p>}
    </div>
  );
}

/** Khối Duyệt của ngăn phân tích: tên người duyệt, ngày duyệt, và cảnh báo khi phiếu đã đổi sau lần duyệt. */
export function KhoiDuyet({ n, ts }) {
  const [hoiBo, setHoiBo] = useState(false);
  const d = ts.phieu[n.id] && ts.phieu[n.id].duyet;
  const l = ts.luu[n.id] || {};
  const lech = !!d && d.hash !== bamCuaThe(n);
  if (!ts.bat) return null; // chưa bật lưu: không hiện khối Duyệt (chưa dùng được), phiếu vẫn đọc bình thường
  return (
    <div className="card pl-duyet"><h3>Duyệt</h3>
      {!d && <p className="pl-doan">Chưa ai duyệt phiếu này. Bấm Duyệt để ghi tên bạn và ngày hôm nay.</p>}
      {d && !lech && <p className="pl-doan"><span className="pill ok pl-nt">Đã duyệt</span> <b>{d.ten}</b>, ngày {docNhan(d.ngay)}.</p>}
      {d && lech && (
        <div className="warnbox"><b>Đã duyệt nhưng nội dung phiếu đã đổi sau đó.</b> {d.ten} duyệt ngày {docNhan(d.ngay)}, từ đó chữ của phiếu đã được sửa. Bạn xem lại phiếu rồi bấm Duyệt lại.</div>
      )}
      <div className="pl-duyet-nut">
        {(!d || lech) && <button type="button" className="pl-nut on" disabled={!!l.dang} onClick={() => ts.duyet(n.id, true, bamCuaThe(n))}>{lech ? 'Duyệt lại' : 'Duyệt phiếu này'}</button>}
        {d && !hoiBo && <button type="button" className="pl-nut" disabled={!!l.dang} onClick={() => setHoiBo(true)}>Bỏ duyệt</button>}
        {d && hoiBo && (
          <>
            <span className="pl-doan">Bỏ dấu duyệt của {d.ten}?</span>
            <button type="button" className="pl-nut on" disabled={!!l.dang} onClick={() => { setHoiBo(false); ts.duyet(n.id, false); }}>Bỏ duyệt</button>
            <button type="button" className="pl-nut" onClick={() => setHoiBo(false)}>Giữ lại</button>
          </>
        )}
        {l.dang && <span className="pl-viec-ghi">Đang lưu…</span>}
      </div>
      {l.loi && <p className="note c-cam" role="alert">{l.loi}</p>}
    </div>
  );
}

/** Ô "Tiến độ" ở bảng Cập nhật mới (chỉ vẽ khi đã bật lưu, xem PhapLuatTab). */
export function TienDo({ n, ts }) {
  if (!ts.bat) return <span className="c-mut">–</span>;
  const t = tienDo(n, ts);
  return (
    <>
      <span className="pl-phu">{t.tong > 0 ? `${t.xuLy}/${t.tong} việc đã xử lý` : 'Không có việc'}</span>
      {t.duyet
        ? <span className={`pill pl-nt ${t.duyet.lech ? 'pl-vang' : 'ok'}`} title={`${t.duyet.ten}, ${docNhan(t.duyet.ngay)}`}>{t.duyet.lech ? 'Duyệt lại' : 'Đã duyệt'}</span>
        : <span className="pill pl-nt pl-xam">Chưa duyệt</span>}
    </>
  );
}

const LOC_HAN = [['all', 'Mọi hạn'], ['qua', 'Quá hạn'], ['7', 'Trong 7 ngày'], ['30', 'Trong 30 ngày'], ['khong', 'Chưa đặt hạn']];
const LOC_TT = [['mo', 'Chưa xong'], ['all', 'Mọi trạng thái'], ...TT_VIEC];
const THU_TU_MUC = Object.keys(MUC);

/** Màn "Việc cần làm": mọi việc của mọi phiếu phân tích, lọc theo người phụ trách, hạn, trạng thái. */
export function ManViecCanLam({ ts, mo }) {
  const [ai, setAi] = useState('all');
  const [han, setHan] = useState('all');
  const [tt, setTt] = useState('mo');
  const [mang, setMang] = useState('all');
  const goc = homNay();
  const hang = useMemo(() => VIEC_THAT.map((r) => {
    const x = ts.viec[r.khoa] || {};
    return { ...r, x, tt: x.tt || 'chua', con: conNgayHan(x.han, x.tt, goc) };
  }), [ts.viec, goc]);
  const viecMo = hang.filter((r) => MO.includes(r.tt));
  const kpi = {
    mo: viecMo.length,
    qua: viecMo.filter((r) => r.con !== null && r.con < 0).length,
    chuaGiao: viecMo.filter((r) => !r.x.nguoi).length,
    xong: hang.filter((r) => r.tt === 'xong').length,
  };
  const ten = tenDaDung(ts);
  // Đang lọc theo một người mà tên đó biến mất (đổi hoặc xoá tên ở việc cuối của người ấy): <select> sẽ hiện "Mọi người" còn bộ lọc vẫn giữ tên cũ
  // làm bảng trống. Tên không còn thì quay về "Mọi người".
  const aiDung = ai === 'all' || ai === '__chua' || ten.includes(ai) ? ai : 'all';
  useEffect(() => { if (ai !== aiDung) setAi(aiDung); }, [ai, aiDung]);
  const hien = hang.filter((r) => {
    if (mang !== 'all' && r.n.area !== mang) return false;
    if (tt === 'mo' ? !MO.includes(r.tt) : (tt !== 'all' && r.tt !== tt)) return false;
    if (aiDung === '__chua' ? !!r.x.nguoi : (aiDung !== 'all' && r.x.nguoi !== aiDung)) return false;
    if (han === 'qua') return r.con !== null && r.con < 0;
    if (han === '7') return r.con !== null && r.con >= 0 && r.con <= 7;
    if (han === '30') return r.con !== null && r.con >= 0 && r.con <= 30;
    if (han === 'khong') return !r.x.han;
    return true;
  }).sort((a, b) => ((a.x.han || '9999') < (b.x.han || '9999') ? -1 : (a.x.han || '9999') > (b.x.han || '9999') ? 1 : 0)
    || THU_TU_MUC.indexOf(a.n.level) - THU_TU_MUC.indexOf(b.n.level));
  return (
    <>
      <div className="kpis">
        <div className="kpi"><div className="lb">Chưa xong</div><div className="v">{kpi.mo}</div><div className="sub">chưa làm hoặc đang làm, trên {VIEC_THAT.length} việc của {NEWS.length} phiếu</div></div>
        <div className={`kpi${kpi.qua ? ' bad' : ''}`}><div className="lb">Quá hạn</div><div className="v">{kpi.qua}</div><div className="sub">việc chưa xong mà hạn đã qua</div></div>
        <div className={`kpi${kpi.chuaGiao ? ' warn' : ''}`}><div className="lb">Chưa giao người</div><div className="v">{kpi.chuaGiao}</div><div className="sub">việc chưa xong mà chưa có người phụ trách</div></div>
        <div className="kpi"><div className="lb">Đã xong</div><div className="v">{kpi.xong}</div><div className="sub">không tính việc “Không áp dụng”</div></div>
      </div>
      {!ts.bat && ts.tai !== 'dang' && (
        <div className="warnbox" role="status">
          {ts.tai === 'loi'
            ? <>Không đọc được phần đã lưu ({ts.loi}). Danh sách bên dưới chỉ để đọc. <button type="button" className="pl-nut nho" onClick={ts.taiLai}>Thử lại</button></>
            : <>Chưa bật lưu trên web này nên chưa giao người, đặt hạn hay đổi trạng thái được. Danh sách bên dưới là các việc AI gợi ý, tất cả đang “Chưa làm”.</>}
        </div>
      )}
      <div className="card">
        <h3>Việc cần làm <small>· gom từ mọi phiếu phân tích, bấm tên phiếu để xem lại căn cứ</small></h3>
        <div className="pl-loc">
          <label>Người phụ trách
            <select value={aiDung} onChange={(e) => setAi(e.target.value)}>
              <option value="all">Mọi người</option><option value="__chua">Chưa giao</option>
              {ten.map((t) => <option key={t} value={t}>{t}</option>)}
            </select></label>
          <label>Hạn
            <select value={han} onChange={(e) => setHan(e.target.value)}>{LOC_HAN.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
          <label>Trạng thái
            <select value={tt} onChange={(e) => setTt(e.target.value)}>{LOC_TT.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
          <label>Mảng
            <select value={mang} onChange={(e) => setMang(e.target.value)}>
              <option value="all">Cả hai mảng</option>{Object.keys(AREAS).map((k) => <option key={k} value={k}>{AREAS[k]}</option>)}
            </select></label>
          <span className="pl-dem">Hiện {hien.length}/{hang.length}</span>
        </div>
        <div className="tw">
          <table>
            <thead><tr><th>Phiếu</th><th>Việc</th><th>Người phụ trách, hạn, trạng thái</th><th>Hạn còn</th></tr></thead>
            <tbody>
              {hien.length === 0 && <tr><td colSpan={4} className="c-mut">Không có việc khớp bộ lọc.</td></tr>}
              {hien.map((r) => (
                <tr key={r.khoa}>
                  <td>
                    <button type="button" className="pl-nut nho pl-ma" onClick={() => mo(r.n.id)}>{r.n.so}</button>
                    <span className="pl-phu"><span className={`pl-muc ${MUC[r.n.level][0]}`}>{MUC[r.n.level][1]}</span> {AREAS[r.n.area]}</span>
                  </td>
                  <td className="dai rong">{r.v.text}</td>
                  <td>{ts.bat ? <DieuKhien the={r.n.id} v={r.v} ts={ts} gon /> : <span className="c-mut">Chưa giao · chưa làm</span>}</td>
                  <td className="n">
                    {r.con === null ? <span className="c-mut">–</span>
                      : r.con < 0 ? <b className="c-cam">Quá {-r.con} ngày</b>
                        : r.con === 0 ? <b className="c-cam">Hôm nay</b> : <>{r.con} ngày</>}
                    {r.x.han && <span className="pl-phu">{docNhan(r.x.han)}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">Mỗi dòng là một việc AI gợi ý trong phiếu phân tích. Người phụ trách, hạn, trạng thái do bạn và đồng nghiệp điền, được lưu lại cho mọi người cùng thấy. “Không áp dụng” dùng khi việc không liên quan Cozy. Việc đã xong hoặc không áp dụng không tính vào Quá hạn.</p>
      </div>
    </>
  );
}

/** Số việc chưa xong, hiện trên nút màn Việc cần làm. Chưa đọc được trạng thái thì đếm tất cả việc thật. */
export function demViecMo(ts) {
  return VIEC_THAT.filter((r) => MO.includes((ts.viec[r.khoa] || {}).tt || 'chua')).length;
}
