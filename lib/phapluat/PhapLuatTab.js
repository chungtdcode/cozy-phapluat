// Tab ⚖️ Pháp luật — phần tải lười sau PhapLuatPanel.
// Hai mảng (Thuế, Nhân sự) × bốn màn: 📗 Đang hiệu lực · 🆕 Cập nhật mới · 🏷️ Theo chủ đề (chỉ mảng Thuế) · ✅ Việc cần làm (gộp cả hai mảng).
// Dữ liệu phân tích: lib/phapluat/duLieu.mjs (TĨNH, ai cũng tải được). Phần LƯU THẬT (người phụ trách, hạn, trạng thái việc; dấu duyệt phiếu)
// nằm ở lib/phapluat/luuThat.js, gọi /api/phapluat/* có đăng nhập; chưa bật lưu thì mọi ô chỉ đọc như bản tĩnh. Mẫu giao diện đã duyệt:
// AVA docs/cozy-phapluat/mockup-phapluat.html.
//
// Đường dẫn riêng: /?pl=<mảng>-<màn>[-<khoá>]#phapluat, ví dụ ?pl=nhansu-moi-nd-399-2026 mở ngăn phân tích Nghị định 399,
// ?pl=thue-vc mở màn Việc cần làm. (pages/index.js chỉ nhận hash trùng khít khoá tab, nên trạng thái con nằm ở QUERY như tab kmhd.)
import { useEffect, useMemo, useState } from 'react';
import { AREAS, GROUPS, DOCS, MOC, THEMES, NEWS, SKIPPED, MUC, NGAY_LAY, QUET, TU_KHOA_GIU } from './duLieu.mjs';
import { useTrangThai, tenDaDung, demViecMo, docNhan, DanhSachViec, KhoiDuyet, TienDo, ManViecCanLam } from './luuThat.js';
import QuetTuDong from './QuetTuDong.js';
import { useHoSo, coHoSo, demPhan, ManHoSoEco } from './HoSoEco.js';
import { useApDung, timApDung, KhoiApDungEco } from './ApDungEco.js';

const MAN = [['hl', '📗 Đang hiệu lực'], ['moi', '🆕 Cập nhật mới'], ['cd', '🏷️ Theo chủ đề'], ['vc', '✅ Việc cần làm'], ['eco', '🏢 Hồ sơ ECO']];

// Chủ đề thuộc một mảng (THEMES[].area; chủ đề viết trước khi có mảng Nhân sự không ghi area thì là Thuế). Mảng nào chưa có chủ đề thì nút "Theo chủ đề" không hiện.
const khuCuaChuDe = (t) => t.area || 'thue';
const chuDeCua = (a) => THEMES.filter((t) => khuCuaChuDe(t) === a);

function conNgay(iso) { return Math.ceil((new Date(`${iso}T00:00:00`) - new Date()) / 86400000); }

function docQuery() {
  if (typeof window === 'undefined') return {};
  const v = new URLSearchParams(window.location.search).get('pl') || '';
  const m = /^(thue|nhansu)-(hl|moi|cd|vc|eco)(?:-(.+))?$/.exec(v);
  if (!m) return {};
  return { area: m[1], man: m[2] === 'cd' && chuDeCua(m[1]).length === 0 ? 'hl' : m[2], key: m[3] || null };
}
function ghiQuery(area, man, key) {
  if (typeof window === 'undefined') return;
  const u = new URL(window.location.href);
  u.searchParams.set('pl', `${area}-${man}${key ? `-${key}` : ''}`);
  window.history.replaceState(null, '', u);
}

function Lnk({ ds }) {
  if (!ds || !ds.length) return <span className="c-mut">–</span>;
  return (
    <span className="pl-lnks">
      {ds.map((l) => <a key={l[1]} className="pl-lnk" href={l[1]} target="_blank" rel="noopener noreferrer">{l[0]}</a>)}
    </span>
  );
}

// Ba mức tình trạng theo góp ý của chị Quỳnh: hiệu lực đã đọc đủ văn bản sửa đổi / hiệu lực còn văn bản sửa đổi chưa đọc / hết hiệu lực.
const GIAI_NGHIA_CHUA = 'AI chưa đọc hết: còn văn bản sửa đổi chưa đọc, hoặc chưa đọc chính văn bản, hoặc chưa kiểm có văn bản sửa đổi hay chưa.';
function TinhTrang({ d }) {
  if (d.tt === 'het') {
    return (
      <>
        <span className="pill pl-nt pl-xam" title="Văn bản đã bị thay thế hoặc bãi bỏ">Hết hiệu lực</span>
        {d.het && <span className="pill pl-nt pl-xam">từ {d.het}</span>}
      </>
    );
  }
  const du = d.sd === 'du';
  return (
    <>
      {d.tt === 'sap' && <span className="pill pl-nt pl-tt">Sắp có hiệu lực</span>}
      <span className={`pill pl-nt ${du ? 'ok' : 'pl-vang'}`} title={du ? 'AI đã đọc các điều cần dùng và mọi văn bản sửa đổi mà AI biết.' : GIAI_NGHIA_CHUA}>
        {d.tt === 'sap' ? '' : 'Hiệu lực · '}{du ? 'đã đọc đủ văn bản sửa đổi' : 'còn văn bản sửa đổi chưa đọc'}
      </span>
      {d.cuoi && <span className="pill pl-nt pl-cam">Đến hết {d.cuoi}</span>}
    </>
  );
}

function ManHieuLuc({ area }) {
  const [q, setQ] = useState('');
  const [chiXn, setChiXn] = useState(false);
  const docs = DOCS.filter((d) => d.area === area);
  const conHl = docs.filter((d) => d.tt !== 'het').length;
  const het = docs.length - conHl;
  const xn = docs.filter((d) => d.tt !== 'het' && d.sd === 'chua').length;
  const moc = MOC.filter((m) => m.area === area);
  const nhom = GROUPS[area].map((g) => {
    const tat = docs.filter((d) => d.g === g.id);
    // Tìm theo cả chữ "Nội dung chính" (d.nd) để gõ một từ khoá như "hóa đơn", "thuế suất" ra đúng văn bản có nói tới.
    const hien = tat.filter((d) => (!chiXn || d.sd === 'chua') && (!q || `${d.so} ${d.ten} ${d.loai} ${(d.nd || []).join(' ')}`.toLowerCase().includes(q.toLowerCase())));
    return { g, hien };
  });
  const hien = nhom.reduce((s, n) => s + n.hien.length, 0);
  return (
    <>
      <div className="kpis">
        <div className="kpi"><div className="lb">Văn bản nền</div><div className="v">{conHl}</div>
          <div className="sub">đang hoặc sắp có hiệu lực{het ? `, thêm ${het} đã hết hiệu lực` : ''}. AI xếp từ ngày hiệu lực và các văn bản thay thế đã biết</div></div>
        <div className="kpi warn"><div className="lb">Còn văn bản sửa đổi chưa đọc</div><div className="v">{xn} <small>/ {conHl}</small></div>
          <div className="sub">AI chưa đọc hết văn bản sửa đổi, hoặc chưa kiểm có văn bản sửa đổi hay chưa</div></div>
        {moc.map((m) => {
          const d = conNgay(m.iso);
          const con = d > 0 ? `còn ${d} ngày` : d === 0 ? 'hôm nay' : `đã qua ${-d} ngày`;
          return (
            <a key={m.title} className="kpi warn pl-kpi-a" href={m.src[1]} target="_blank" rel="noopener noreferrer">
              <div className="lb">{m.nhan} · {docNhan(m.iso)}</div><div className="v">{con}</div>
              <div className="sub"><b>{m.title}</b>. {m.text}</div><span className="pl-mo">Mở bản gốc →</span>
            </a>
          );
        })}
      </div>
      <div className="card">
        <h3>Văn bản đang hiệu lực <small>· {AREAS[area]} · chia theo {area === 'thue' ? 'sắc thuế và nhóm' : 'nhóm chế độ'}</small></h3>
        <div className="pl-loc">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm số hiệu hoặc trích yếu…" aria-label="Tìm văn bản" />
          <label className="pl-loc-ghi"><input type="checkbox" checked={chiXn} onChange={(e) => setChiXn(e.target.checked)} /><span>Chỉ hiện văn bản còn chưa đọc đủ<span className="pl-phu">AI chưa đọc hết, hoặc chưa kiểm có văn bản sửa đổi: nên kiểm lại trước khi áp dụng</span></span></label>
          <span className="pl-dem">Hiện {hien}/{docs.length}</span>
        </div>
        <div className="tw">
          <table>
            <thead><tr><th>Số hiệu</th><th>Trích yếu và ghi chú của AI</th><th>Ban hành</th><th>Hiệu lực</th><th>Tình trạng</th><th>Bản gốc</th></tr></thead>
            <tbody>
              {hien === 0 && <tr><td colSpan={6} className="c-mut">Không có văn bản khớp.</td></tr>}
              {nhom.filter((n) => n.hien.length).map(({ g, hien: ds }) => [
                <tr key={`g-${g.id}`} className="pl-nhom"><td colSpan={6}>{g.name} <span className="pl-phu pl-in">{g.desc}</span></td></tr>,
                ...ds.map((d) => (
                  <tr key={d.id}>
                    <td><span className="pl-ma">{d.so}</span><span className="pl-phu">{d.loai}</span></td>
                    <td className="dai rong pl-tt-cot">
                      <b>{d.ten}</b>
                      {/* Nội dung chính: vài ý quan trọng của chính văn bản (chị Quỳnh: "vào văn bản gốc đồng thời xem phần tóm tắt ngắn gọn"). Chỉ nói về văn bản, KHÔNG nhắc dữ kiện của ECO (tệp tĩnh ai cũng tải được). */}
                      {d.nd && d.nd.length > 0 && (
                        <div className="pl-nd">
                          <span className="pl-nd-nhan">Nội dung chính</span>
                          <ul className="pl-ds">{d.nd.map((x) => <li key={x}>{x}</li>)}</ul>
                        </div>
                      )}
                      {d.ghi && <span className={`pl-phu ${d.gk === 'warn' ? 'c-cam' : 'c-tt'}`}>AI: {d.ghi}</span>}
                    </td>
                    <td>{d.ban}</td>
                    <td>{d.dong ? '–' : (d.hl || '–')}</td>
                    <td><TinhTrang d={d} /></td>
                    <td><Lnk ds={d.nguon} /></td>
                  </tr>
                )),
              ])}
            </tbody>
          </table>
        </div>
        <p className="note">Tình trạng do AI xếp, chờ Kế toán trưởng duyệt. Nút duyệt hiện có ở từng phiếu phân tích (màn Cập nhật mới), chưa có cho bảng này. Ba mức:
          <b> Hiệu lực · đã đọc đủ văn bản sửa đổi</b> (AI đã đọc các điều cần dùng và mọi văn bản sửa đổi AI biết);
          <b> Hiệu lực · còn văn bản sửa đổi chưa đọc</b> (AI chưa đọc hết, hoặc chưa kiểm có văn bản sửa đổi hay chưa);
          <b> Hết hiệu lực</b> (đã bị thay thế hoặc bãi bỏ, căn cứ ghi ở cột trích yếu).</p>
        {docs.some((d) => d.nd && d.nd.length > 0) && (
          <p className="note"><b>Nội dung chính</b> do AI tóm tắt từ bản gốc, chờ người duyệt. Tóm tắt theo văn bản như đã ban hành (dòng nào ghi chú theo văn bản hợp nhất thì theo bản hợp nhất), chưa tính các văn bản sửa đổi mà cột Tình trạng ghi là chưa đọc. Mỗi ý ghi Điều để tìm trong bản gốc; cần số liệu chính xác thì đọc bản gốc.</p>
        )}
        {area === 'nhansu' && <p className="note">Sẽ thêm khi chị Quỳnh và Dương Hà duyệt danh sách nền: khám sức khỏe, an toàn vệ sinh lao động, thai sản chi tiết, hợp đồng lao động.</p>}
      </div>
    </>
  );
}

// Ba phần pháp lý CÔNG KHAI của phiếu (góp ý của chị Quỳnh): quy định chuyển tiếp · rủi ro và mức phạt · trích nguyên văn. Chỉ nói về văn bản, KHÔNG nhắc dữ kiện của ECO
// (phần đó nằm ở khối "Áp dụng cho ECO", sau đăng nhập). Văn bản không có phần nào thì phần đó không vẽ.
function PhanPhieuPhapLy({ n }) {
  return (
    <>
      {n.chuyen && n.chuyen.length > 0 && (
        <div className="card"><h3>Quy định chuyển tiếp</h3><ul className="pl-ds">{n.chuyen.map((x) => <li key={x}>{x}</li>)}</ul></div>
      )}
      {n.phat && n.phat.length > 0 && (
        <div className="card"><h3>Rủi ro và mức phạt</h3>
          {/* Khối xếp dọc, không dùng bảng: ngăn phiếu chỉ rộng 700px (và vừa màn điện thoại), bảng nhiều cột làm cột mức phạt tràn ra ngoài tầm nhìn */}
          <ul className="pl-rr">
            {n.phat.map((r) => (
              <li key={r.rui}>
                <div className="pl-rr-dau">
                  <span className={`pl-muc ${MUC[r.muc][0]}`}>{MUC[r.muc][1]}</span>
                  {r.chk === 'goc' ? <span className="pill ok pl-nt">Đã đối chiếu bản gốc</span> : <span className="pill pl-vang pl-nt">Cần xác nhận</span>}
                </div>
                <p className="pl-doan"><b>{r.rui}</b></p>
                <p className="pl-doan">{r.phat}</p>
                <span className="pl-phu">Căn cứ: {r.cite}</span>
                {r.xn && <span className="pl-phu c-cam">{r.xn}</span>}
                {r.nguon && <span className="pl-phu"><Lnk ds={r.nguon} /></span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {((n.trich && n.trich.length > 0) || n.trichGhi) && (
        <div className="card"><h3>Trích nguyên văn {n.trich && n.trich.length > 0 && <small>· máy đã đối chiếu từng đoạn với bản gốc</small>}</h3>
          {n.trich && n.trich.map((t) => (
            <details key={t.cite}><summary>{t.cite}</summary><div className="pl-dg">“{t.quote}”</div></details>
          ))}
          {n.trichGhi && <p className="pl-cho">{n.trichGhi}</p>}
        </div>
      )}
    </>
  );
}

function NganPhanTich({ n, dong, ts, ad, hs }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') dong(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [dong]);
  const lv = MUC[n.level];
  const kh = n.khac;
  const laCV = n.loai === 'Công văn';
  return (
    <div className="pl-ngan-vo">
      <div className="pl-phu-nen" onClick={dong} aria-hidden="true" />
      <div className="pl-ngan" role="dialog" aria-modal="true" aria-label={`Phân tích ${n.so}`}>
        <div className="pl-ngan-dau">
          <h2>{n.so} <span className={`pl-muc ${lv[0]}`}>{lv[1]}</span></h2>
          <button type="button" className="pl-nut" onClick={dong} autoFocus>Đóng</button>
        </div>
        <div className="card"><h3>Văn bản</h3>
          <dl className="pl-kv">
            <dt>Trích yếu</dt><dd>{n.ten}</dd>
            <dt>Loại, cơ quan</dt><dd>{n.loai}, {n.co}</dd>
            <dt>Ban hành</dt><dd>{n.ban}</dd>
            {laCV
              ? (<><dt>Tính chất</dt><dd>Công văn trả lời doanh nghiệp khác, chỉ để tham khảo. Không phải văn bản quy phạm nên không có ngày hiệu lực.</dd></>)
              : (<><dt>Hiệu lực</dt><dd>{n.hl || '–'}</dd></>)}
            <dt>Bản gốc</dt><dd><Lnk ds={n.src} /></dd>
            {n.themTay && (<><dt>Ghi chú</dt><dd>Thêm tay ngày {n.themTay}, không thuộc đợt quét ngày {QUET.lanCuoi}.</dd></>)}
          </dl>
        </div>
        <div className="warnbox"><b>AI viết, cần người xác nhận.</b> Mỗi ý ghi điều khoản. Chỗ chưa chắc nằm ở mục “Cần người xác nhận”.</div>
        <KhoiApDungEco ad={ad} hs={hs} id={n.id} />
        <div className="card"><h3>Điểm nổi bật</h3><ul className="pl-ds">{n.noibat.map((x) => <li key={x}>{x}</li>)}</ul></div>
        {kh && (kh.intro || (kh.bang && kh.bang.length) || (kh.them && kh.them.length)) && (
          <div className="card"><h3>Khác gì bản cũ</h3>
            {kh.intro && <p className="pl-doan">{kh.intro}</p>}
            {kh.bang && kh.bang.length > 0 && (
              <div className="tw"><table>
                <thead><tr>{kh.cot.map((c, i) => <th key={c} className={i ? 'n' : ''}>{c}</th>)}</tr></thead>
                <tbody>{kh.bang.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={`${r[0]}-${c}`} className={i ? 'n' : ''}>{c}</td>)}</tr>)}</tbody>
              </table></div>
            )}
            {kh.them && kh.them.length > 0 && <ul className="pl-ds pl-cach">{kh.them.map((x) => <li key={x}>{x}</li>)}</ul>}
          </div>
        )}
        <PhanPhieuPhapLy n={n} />
        <DanhSachViec n={n} ts={ts} />
        {n.xn && n.xn.length > 0 && <div className="warnbox"><b>Cần người xác nhận</b><ul className="pl-ds">{n.xn.map((x) => <li key={x}>{x}</li>)}</ul></div>}
        <KhoiDuyet n={n} ts={ts} />
      </div>
    </div>
  );
}

const TT_NGUON = { ok: ['ok', 'Đã quét'], dung: ['pl-xam', 'Dùng để đối chiếu'], loi: ['pl-cam', 'Chưa quét được'], chua: ['pl-vang', 'Chưa quét'] };

// Lần quét gần nhất / tới, từng nguồn đang ở tình trạng nào, và bộ từ khóa AI luôn giữ lại (không loại chỉ vì tiêu đề).
function NguonQuet() {
  return (
    <div className="card">
      <h3>Nguồn quét <small>· lần quét gần nhất {QUET.lanCuoi} · lần quét tới: {QUET.lanToi}</small></h3>
      <div className="tw">
        <table>
          <thead><tr><th>Nguồn</th><th>Tình trạng</th><th>Ghi chú</th></tr></thead>
          <tbody>
            {QUET.nguon.map((n) => (
              <tr key={n.ten}>
                <td className="dai"><b>{n.ten}</b></td>
                <td><span className={`pill pl-nt ${TT_NGUON[n.tt][0]}`}>{TT_NGUON[n.tt][1]}</span></td>
                <td className="dai">{n.ghi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details className="pl-loai">
        <summary>Từ khóa AI luôn giữ lại <small>{TU_KHOA_GIU.length} từ, không loại văn bản chỉ vì tiêu đề</small></summary>
        <p className="note">Văn bản có một trong các từ này ở tiêu đề thì AI phải mở ra đọc, hoặc ghi rõ lý do xếp “không liên quan”. Cần thêm từ khóa thì báo để thêm.</p>
        <div className="pl-tukhoa">{TU_KHOA_GIU.map((k) => <span key={k} className="pill pl-nt pl-xam">{k}</span>)}</div>
      </details>
    </div>
  );
}

function ManMoi({ area, mo, moMang, ts }) {
  const [lv, setLv] = useState('all');
  const trongMang = NEWS.filter((n) => n.area === area);
  const dem = (k) => (k === 'all' ? trongMang.length : trongMang.filter((n) => n.level === k).length);
  const hien = trongMang.filter((n) => lv === 'all' || n.level === lv);
  const cao = NEWS.filter((n) => n.level === 'cao');
  const nChua = NEWS.filter((n) => n.level === 'chua').length;
  // Thẻ thêm tay (themTay) KHÔNG nằm trong đợt quét: không tính vào "AI giữ lại" để Giữ + Loại vẫn đúng bằng số văn bản quét.
  const tay = NEWS.filter((n) => n.themTay);
  const chip = ['all', ...Object.keys(MUC).filter((k) => dem(k) > 0)];
  return (
    <>
      <div className="kpis">
        <div className="kpi"><div className="lb">Văn bản quét</div><div className="v">{QUET.tong}</div>
          <div className="sub">{QUET.vanban.n} trên vanban.chinhphu.vn ({QUET.vanban.tu} đến {QUET.vanban.den}) và {QUET.congvanThue.n} công văn, văn bản chỉ có trên trang Cục Thuế ({QUET.congvanThue.tu} đến {QUET.congvanThue.den})</div></div>
        <div className="kpi"><div className="lb">AI giữ lại</div><div className="v">{NEWS.length - tay.length}</div>
          <div className="sub">Thuế và Nhân sự, đã đọc bản gốc{nChua ? ` (trừ ${nChua} bản ảnh quét chưa đọc được)` : ''}{tay.length ? `. Ngoài ra thêm tay, ngoài đợt quét: ${tay.map((n) => n.so).join(', ')}` : ''}</div></div>
        {/* Kế toán trưởng bấm vào ô này mà không có gì xảy ra: mỗi số văn bản là một nút mở thẳng phiếu phân tích, kể cả văn bản thuộc mảng kia (ô đếm cả hai mảng). */}
        <div className={`kpi${cao.length ? ' bad' : ''}`}><div className="lb">Mức cao</div><div className="v">{cao.length}</div>
          <div className="sub">{cao.length ? 'Bấm số văn bản để xem phân tích' : 'Chưa có văn bản nào'}</div>
          {cao.map((n) => (
            <button key={n.id} type="button" className="pl-so-bam" onClick={() => moMang(n.area, n.id)}>{n.so}<small>{AREAS[n.area]}</small></button>
          ))}
        </div>
        <div className="kpi"><div className="lb">AI loại</div><div className="v">{SKIPPED.length}</div>
          <div className="sub">Xếp theo tiêu đề, vài công văn đã mở ra đọc nhanh. Danh sách ở cuối trang</div></div>
      </div>
      <NguonQuet />
      <QuetTuDong />
      <div className="card">
        <h3>Văn bản mới cần xem <small>· {AREAS[area]} · bấm một dòng để xem phân tích</small></h3>
        <div className="lvstbar pl-chip-hang">
          {chip.map((k) => (
            <button key={k} type="button" className={`pl-nut nho${lv === k ? ' on' : ''}`} aria-pressed={lv === k} onClick={() => setLv(k)}>
              {k === 'all' ? 'Tất cả' : MUC[k][1]} <small>{dem(k)}</small>
            </button>
          ))}
        </div>
        <div className="tw">
          <table>
            <thead><tr><th>Mức</th><th>Số hiệu</th><th>Trích yếu và tóm tắt của AI</th><th>Cơ quan</th><th>Ngày</th>{ts.bat && <th>Tiến độ</th>}<th /></tr></thead>
            <tbody>
              {hien.length === 0 && <tr><td colSpan={ts.bat ? 7 : 6} className="c-mut">Không có văn bản ở mức này.</td></tr>}
              {hien.map((n) => (
                <tr key={n.id} className="pl-click" onClick={() => mo(n.id)}>
                  <td><span className={`pl-muc ${MUC[n.level][0]}`}>{MUC[n.level][1]}</span></td>
                  <td><span className="pl-ma">{n.so}</span><span className="pl-phu">{n.loai}</span></td>
                  <td className="dai"><b>{n.ten}</b><span className="pl-phu">AI: {n.tomtat}</span>{n.themTay && <span className="pl-phu c-tt">Thêm tay ngày {n.themTay}, ngoài đợt quét</span>}</td>
                  <td>{n.co}</td>
                  <td>
                    {n.loai === 'Công văn'
                      ? (<><span>Ban hành {n.ban}</span><span className="pl-phu c-tt">Trả lời doanh nghiệp khác, chỉ để tham khảo</span></>)
                      : <>Hiệu lực {n.hl || '–'}</>}
                  </td>
                  {ts.bat && <td><TienDo n={n} ts={ts} /></td>}
                  <td><button type="button" className="pl-nut nho" onClick={(e) => { e.stopPropagation(); mo(n.id); }}>Xem phân tích</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <details className="card pl-loai">
        <summary>{SKIPPED.length} văn bản AI loại <small>xếp theo tiêu đề, vài công văn đã mở ra đọc nhanh</small></summary>
        <div className="tw pl-cao">
          <table>
            <thead><tr><th>Số hiệu</th><th>Trích yếu</th></tr></thead>
            <tbody>{SKIPPED.map((s) => { const p = s.split(' · '); return <tr key={s}><td className="pl-ma">{p[0]}</td><td className="dai">{p.slice(1).join(' · ')}</td></tr>; })}</tbody>
          </table>
        </div>
      </details>
    </>
  );
}

// Chủ đề dạng đầy đủ (góp ý của chị Quỳnh, điểm 3): một TRANG TỔNG HỢP 5 phần. Chủ đề cũ (chỉ có bảng quy định) vẫn vẽ như trước.
//   1 Quy định hiện hành (bảng rows, thêm bảng xl "cách xếp loại" nếu có) · 2 ECO áp dụng thế nào · 3 Checklist chứng từ (ct) · 4 Rủi ro và mức phạt (rr) · 5 Lịch sử thay đổi (ls).
// Phần 2 dùng hồ sơ NỘI BỘ của ECO nên KHÔNG nằm trong dữ liệu tĩnh (tệp này ai cũng tải được, không cần đăng nhập): ở đây chỉ có ô báo, phần thật sẽ đi qua API có đăng nhập.
const laDayDu = (t) => Boolean(t.ct && t.rr && t.ls);

function BangXepLoai({ xl }) {
  return (
    <div className="pl-xl">
      <p className="pl-doan"><b>Cách xếp loại</b>{xl.intro ? `. ${xl.intro}` : ''}</p>
      <div className="tw">
        <table>
          <thead><tr>{xl.cot.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {xl.bang.map((r) => (
              <tr key={r[0]}>{r.map((c, i) => <td key={`${r[0]}-${i}`} className="dai">{i === 0 ? <b>{c}</b> : c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      {xl.xn && <span className="pl-phu c-cam">{xl.xn}</span>}
    </div>
  );
}

function ChuDeDayDu({ t, ad, hs }) {
  return (
    <>
      {timApDung(ad, t.id)
        ? <KhoiApDungEco ad={ad} hs={hs} id={t.id} tieuDe="2. ECO áp dụng thế nào" />
        : (
          <div className="card">
            <h3>2. ECO áp dụng thế nào <small>· dùng hồ sơ nội bộ, nằm sau đăng nhập</small></h3>
            <p className="pl-cho">Phần này chưa có trên bản hiện tại. Nó sẽ đối chiếu mục 1 với hồ sơ nội bộ của ECO (kênh bán, sản phẩm, cách xuất hóa đơn từng nghiệp vụ). Hồ sơ ấy không để trong dữ liệu tĩnh của tab vì tệp này ai cũng tải được, nên làm riêng sau đăng nhập.</p>
          </div>
        )}
      <div className="card">
        <h3>3. Checklist chứng từ <small>· AI lập từ quy định ở mục 1, chờ người xác nhận</small></h3>
        <ul className="pl-ds pl-ct">
          {t.ct.map((c) => (
            <li key={c.id}>
              {c.text}
              {c.cite && <span className="pl-phu">Căn cứ: {c.cite}</span>}
            </li>
          ))}
        </ul>
      </div>
      <div className="card">
        <h3>4. Rủi ro và mức phạt</h3>
        <div className="tw">
          <table>
            <thead><tr><th>Mức</th><th>Rủi ro</th><th>Hậu quả, mức phạt</th><th>Xác minh</th><th>Bản gốc</th></tr></thead>
            <tbody>
              {t.rr.map((r) => (
                <tr key={r.id}>
                  <td><span className={`pl-muc ${MUC[r.muc][0]}`}>{MUC[r.muc][1]}</span></td>
                  <td className="dai rong">{r.rui}</td>
                  <td className="dai rong">
                    {r.phat}
                    <span className="pl-phu">Căn cứ: {r.cite}</span>
                    {r.xn && <span className="pl-phu c-cam">{r.xn}</span>}
                  </td>
                  <td>{r.chk === 'goc' ? <span className="pill ok pl-nt">Đã đối chiếu bản gốc</span> : <span className="pill pl-vang pl-nt">Cần xác nhận</span>}</td>
                  <td><Lnk ds={r.nguon} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="card">
        <h3>5. Lịch sử thay đổi <small>· theo thứ tự thời gian</small></h3>
        <div className="tw">
          <table>
            <thead><tr><th>Ngày</th><th>Văn bản</th><th>Thay đổi gì</th><th>Xác minh</th><th>Bản gốc</th></tr></thead>
            <tbody>
              {t.ls.map((x) => (
                <tr key={`${x.ngay}-${x.vb}`}>
                  <td className="n">{x.ngay}</td>
                  <td className="dai"><span className="pl-ma">{x.vb}</span></td>
                  <td className="dai rong">
                    {x.noi}
                    {x.xn && <span className="pl-phu c-cam">{x.xn}</span>}
                  </td>
                  <td>{x.chk === 'goc' ? <span className="pill ok pl-nt">Đã đối chiếu bản gốc</span> : <span className="pill pl-vang pl-nt">Cần xác nhận</span>}</td>
                  <td><Lnk ds={x.nguon} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function ManChuDe({ area, khoa, chon, ad, hs }) {
  const ds = chuDeCua(area);
  const t = ds.find((x) => x.id === `cd-${khoa}`) || ds[0];
  const dayDu = laDayDu(t);
  return (
    <>
      <div className="card thanhchip pl-chude">
        <div className="lvstbar">
          {ds.map((x) => (
            <button key={x.id} type="button" className={`pl-nut${x.id === t.id ? ' on' : ''}`} aria-pressed={x.id === t.id} onClick={() => chon(x.id.slice(3))}>
              {x.name} <small>{x.rows.length}</small>
            </button>
          ))}
        </div>
      </div>
      <div className="card">
        <h3>{t.name} <small>· {t.intro}</small></h3>
        {dayDu && <p className="pl-doan"><b>1. Quy định hiện hành</b>, gộp từ nhiều văn bản. Mỗi dòng ghi lớp quy định, căn cứ và bản gốc.</p>}
        {t.xl && <BangXepLoai xl={t.xl} />}
        <div className="tw">
          <table>
            <thead><tr><th>Lớp</th><th>Căn cứ</th><th>Nội dung, AI tóm tắt</th><th>Xác minh</th><th>Bản gốc</th></tr></thead>
            <tbody>
              {t.rows.map((r) => (
                <tr key={r.cite} className={r.tone === 'warn' ? 'pl-canh' : ''}>
                  <td><span className={`pill pl-nt ${r.tone === 'warn' ? 'pl-cam' : 'pl-xam'}`}>{r.layer}</span></td>
                  <td className="dai"><span className="pl-ma">{r.cite}</span></td>
                  <td className="dai rong">
                    {r.body}
                    {r.quote && <details><summary>Xem nguyên văn</summary><div className="pl-dg">{r.quote}</div></details>}
                    {r.ghi && <span className="pl-phu c-tt">{r.ghi}</span>}
                    {r.xn && <span className="pl-phu c-cam">{r.xn}</span>}
                  </td>
                  <td>{r.chk === 'goc' ? <span className="pill ok pl-nt">Đã đối chiếu bản gốc</span> : <span className="pill pl-vang pl-nt">Cần xác nhận</span>}</td>
                  <td><Lnk ds={r.nguon} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">Một chủ đề rải qua nhiều văn bản và nhiều lớp quy định. Dòng nền cam là thay đổi mới hoặc câu hỏi còn mở.</p>
      </div>
      {dayDu && <ChuDeDayDu t={t} ad={ad} hs={hs} />}
    </>
  );
}

export default function PhapLuatTab() {
  const [area, setArea] = useState('thue');
  const [man, setMan] = useState('hl');
  const [khoa, setKhoa] = useState(null);
  const ts = useTrangThai();
  const hs = useHoSo(); // Hồ sơ ECO (NỘI BỘ, từ /api/phapluat/hoso); không có hồ sơ thì nút không hiện và tab y hệt trước
  const ad = useApDung(); // "Áp dụng cho ECO" từng văn bản/chủ đề (NỘI BỘ, từ /api/phapluat/apdung); không có thì không vẽ khối nào

  useEffect(() => {
    const q = docQuery();
    if (q.area) { setArea(q.area); setMan(q.man); setKhoa(q.key); }
  }, []);
  const di = (a, m, k) => { setArea(a); setMan(m); setKhoa(k || null); ghiQuery(a, m, k); };
  // Ngăn phân tích mở được trên cả màn Cập nhật mới lẫn màn Việc cần làm (bấm số hiệu ở bảng việc là xem lại căn cứ, không rời bảng việc).
  const tin = useMemo(() => NEWS.find((n) => n.id === khoa && (man === 'moi' || man === 'vc')), [khoa, man]);
  const dem = { hl: DOCS.filter((d) => d.area === area && d.tt !== 'het').length, moi: NEWS.filter((n) => n.area === area).length, cd: chuDeCua(area).length, vc: demViecMo(ts), eco: demPhan(hs) };
  // Chưa bật lưu (hoặc chưa đọc xong) thì tab y hệt bản tĩnh cũ: không hiện màn Việc cần làm, cột Tiến độ, khối Duyệt (chưa dùng được).
  // Mở thẳng bằng đường dẫn ?pl=…-vc thì màn vẫn hiện, kèm lời báo chưa bật lưu.
  const dsMan = MAN.filter((m) => (m[0] !== 'cd' || chuDeCua(area).length > 0) &&(m[0] !== 'vc' || ts.bat || man === 'vc') && (m[0] !== 'eco' || coHoSo(hs) || man === 'eco'));
  const tenGoiY = useMemo(() => tenDaDung(ts), [ts.viec]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <datalist id="pl-ds-nguoi">{tenGoiY.map((t) => <option key={t} value={t} />)}</datalist>
      <div className="card thanhchip pl-dau">
        <div className="lvstbar" role="group" aria-label="Chọn mảng và màn">
          <span className="seg" role="group" aria-label="Mảng">
            {Object.keys(AREAS).map((k) => (
              // Màn Việc cần làm và màn Hồ sơ ECO gộp cả hai mảng nên không có mảng nào "đang chọn"; bấm một mảng từ đó thì về bảng Đang hiệu lực của mảng ấy.
              <button key={k} type="button" className={k === area && man !== 'vc' && man !== 'eco' ? 'on' : ''} aria-pressed={k === area && man !== 'vc' && man !== 'eco'}
                onClick={() => di(k, (man === 'cd' && chuDeCua(k).length === 0) || man === 'vc' || man === 'eco' ? 'hl' : man, man === 'cd' && chuDeCua(k).length > 0 ? chuDeCua(k)[0].id.slice(3) : null)}>{AREAS[k]}</button>
            ))}
          </span>
          {dsMan.map(([k, ten]) => (
            <button key={k} type="button" className={`pl-nut${man === k ? ' on' : ''}`} aria-pressed={man === k} onClick={() => di(area, k, k === 'cd' && chuDeCua(area).length > 0 ? chuDeCua(area)[0].id.slice(3) : null)}>
              {ten} <small>{dem[k]}</small>
            </button>
          ))}
        </div>
        <div className="thanhchip-phai"><span className="badge">Dữ liệu lấy {NGAY_LAY}</span></div>
      </div>
      <p className="note pl-nguon">Số hiệu, ngày và điều khoản trích là bản thật từ vanban.chinhphu.vn, congbao.chinhphu.vn và gdt.gov.vn (Cục Thuế). Tình trạng “Đang hiệu lực” và phần phân tích do AI viết, chờ người duyệt. Dữ liệu chưa tự cập nhật.</p>
      {man === 'hl' && <ManHieuLuc area={area} />}
      {man === 'moi' && <ManMoi area={area} mo={(id) => di(area, 'moi', id)} moMang={(a, id) => di(a, 'moi', id)} ts={ts} />}
      {man === 'cd' && chuDeCua(area).length > 0 && <ManChuDe area={area} khoa={khoa} chon={(k) => di(area, 'cd', k)} ad={ad} hs={hs} />}
      {man === 'vc' && <ManViecCanLam ts={ts} mo={(id) => di(area, 'vc', id)} />}
      {man === 'eco' && <ManHoSoEco hs={hs} />}
      {tin && <NganPhanTich n={tin} dong={() => di(area, man, null)} ts={ts} ad={ad} hs={hs} />}
    </>
  );
}
