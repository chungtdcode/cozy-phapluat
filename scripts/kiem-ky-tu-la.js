#!/usr/bin/env node
/**
 * Quét mã nguồn tìm KÝ TỰ ĐIỀU KHIỂN lạc — thứ vô hình trong terminal và trong
 * hầu hết trình soạn thảo, nên nhìn code vẫn thấy đúng mà chạy thì sai.
 *
 * Vì sao cần: sinh code qua here-doc của shell rất dễ bị nuốt một dấu gạch
 * chéo. `/kho\b/` thành `/kho` + ký tự BACKSPACE (0x08) — regex không còn khớp
 * gì, mà `sed`, `cat`, `grep` đều in ra y như bản đúng. Lỗi đó đã lọt lên
 * production một lần: hộp thoại cảnh báo bắn nhầm vào đúng địa chỉ nó phải
 * bỏ qua.
 *
 * Chạy:  node scripts/kiem-ky-tu-la.js
 * Trả mã 1 nếu thấy — dùng được trong CI.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const BO_QUA = new Set(['node_modules', '.next', '.git', 'public', 'worker-mac']);
const DUOI = /\.(js|jsx|ts|tsx|json|css|md)$/;

// Cho phép: tab (9), xuống dòng (10), về đầu dòng (13).
const XAU = (m) => (m < 9 || (m > 13 && m < 32) || m === 127);
const TEN = { 0: 'NUL', 7: 'BEL', 8: 'BACKSPACE', 11: 'VTAB', 12: 'FORMFEED', 27: 'ESC', 127: 'DEL' };

function* diFile(thuMuc) {
  for (const m of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    if (BO_QUA.has(m.name) || m.name.startsWith('.')) continue;
    const p = path.join(thuMuc, m.name);
    if (m.isDirectory()) yield* diFile(p);
    else if (DUOI.test(m.name)) yield p;
  }
}

let thay = 0;
for (const f of diFile(GOC)) {
  const noi = fs.readFileSync(f, 'utf8');
  const dong = noi.split('\n');
  dong.forEach((d, i) => {
    for (let j = 0; j < d.length; j++) {
      const m = d.charCodeAt(j);
      if (!XAU(m)) continue;
      thay++;
      const ten = TEN[m] || `0x${m.toString(16).padStart(2, '0')}`;
      console.error(`${path.relative(GOC, f)}:${i + 1}:${j + 1}  ký tự ${ten}`);
      console.error(`   ${d.slice(Math.max(0, j - 34), j)}◀HERE▶${d.slice(j + 1, j + 34)}`);
    }
  });
}

if (thay) {
  console.error(`\n🔴 ${thay} ký tự điều khiển lạc trong mã nguồn.`);
  console.error('   Gần như luôn do here-doc của shell nuốt dấu gạch chéo khi sinh code.');
  console.error('   Sửa bằng trình soạn thảo, đừng sửa lại bằng here-doc.');
  process.exit(1);
}
console.log('🟢 Không có ký tự điều khiển lạc.');
