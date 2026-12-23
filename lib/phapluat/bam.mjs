// Dấu vân tay nội dung một thẻ phân tích — dùng CHUNG cho máy chủ (ghi lúc bấm Duyệt) và giao diện (so khi hiển thị).
// Thẻ đổi chữ SAU khi đã duyệt → dấu vân tay lệch → giao diện báo "đã duyệt nhưng nội dung đã đổi, cần duyệt lại"
// thay vì để một chữ ký cũ lặng lẽ phủ lên nội dung mới. THUẦN, không import gì: giao diện (gói tải lười của tab) được phép nạp tệp này.

/** FNV-1a 32 bit theo đơn vị mã UTF-16 → 8 ký tự hex. Không dùng để bảo mật, chỉ để phát hiện chữ đổi. */
export function bamChuoi(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** Dấu vân tay của cả thẻ NEWS (mọi trường người đọc thấy trong ngăn phân tích, gồm danh sách việc và nguồn). */
export function bamThe(the) {
  return bamChuoi(JSON.stringify(the));
}
