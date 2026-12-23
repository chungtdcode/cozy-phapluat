#!/bin/bash
# Cài "MÁY QUÉT VĂN BẢN PHÁP LUẬT MỚI" (tab ⚖️ Pháp luật) lên Mac Mini — chạy MỖI SÁNG 7:45 bằng launchd (một lượt rồi thoát, không chạy nền 24/7).
# 7:45 để không trùng 7:30 của máy canh link cơ quan (cai-dat-canh-link.sh).
# Dùng: bash cai-dat-quet-phap-luat.sh     (chạy trong thư mục worker-mac, hoặc thư mục đã scp 3 file
#       quet-phap-luat.mjs, package-quet-phap-luat.json, cai-dat-quet-phap-luat.sh sang)
#
# Worker TỰ CHỨA, TÁCH RIÊNG các worker khác: thư mục ~/cozy-quet-phap-luat, launchd riêng, log riêng — cài/gỡ cái này không đụng cái nào.
# KHÔNG dùng AI, KHÔNG BigQuery: chỉ curl + node → 0đ. Key Google dùng chung ~/cozy-live/sa.json (chỉ ghi 2 tệp nhỏ ở kho tệp), không chép đi đâu.
# Máy chỉ ĐỌC trang công khai của vbpl.vn (Bộ Tư pháp), khai tên thật (User-Agent CozyPhapLuatBot), nghỉ 20 giây giữa hai yêu cầu, mỗi sáng một lượt.
# Các bước: ① chép ② cài thư viện ③ đọc THỬ nhẹ (không ghi gì) ③b thử ghi kho tệp (dừng ngay nếu thiếu quyền) ④ đăng ký launchd
#           ⑤ đợi lượt đầu xong, chỉ báo ✅ khi nó thoát mã 0 (mã 3 = đọc được báo cáo nhưng NGUỒN LỖI thì KHÔNG báo ✅).
set -e

DICH="$HOME/cozy-quet-phap-luat"
NHAN="net.cozy.phapluat.quet"
PLIST="$HOME/Library/LaunchAgents/$NHAN.plist"
SA="${COZY_SA:-$HOME/cozy-live/sa.json}"

echo "① Chép worker sang $DICH"
mkdir -p "$DICH/log"
# Bẫy 05/09 (worker Live): file bị ghi đè bằng trang "404: Not Found" mà không ai biết.
grep -qE '^(import|export) ' quet-phap-luat.mjs || { echo "⛔ quet-phap-luat.mjs không phải mã nguồn (có thể tải hỏng) — dừng."; exit 1; }
cp quet-phap-luat.mjs "$DICH/"
cp package-quet-phap-luat.json "$DICH/package.json"

if [ ! -f "$SA" ]; then
  echo "⛔ THIẾU key Google: $SA — chép key (cùng key worker Live đang dùng) vào đúng chỗ đó rồi chạy lại."
  exit 1
fi
command -v curl >/dev/null 2>&1 || { echo "⛔ Máy không có lệnh curl."; exit 1; }
NODE_BIN="$(command -v node || true)"
[ -n "$NODE_BIN" ] || { echo "⛔ Không thấy lệnh node. Cài Node.js rồi chạy lại."; exit 1; }

echo "② Cài thư viện (lần đầu 1-2 phút)"
cd "$DICH" && npm install --omit=dev --no-audit --no-fund --ignore-scripts

echo "③ Đọc THỬ nhẹ vbpl.vn (chỉ ĐỌC: chỉ mục, sitemap và tối đa 2 trang văn bản, khoảng 1-2 phút vì máy nghỉ 20 giây giữa hai yêu cầu; KHÔNG ghi gì lên kho tệp, KHÔNG đổi trạng thái đã thấy)"
set +e
COZY_SA="$SA" QUET_PHAP_LUAT_THU_MUC="$DICH" node quet-phap-luat.mjs --toi-da-trang=2 --ra="$DICH/log/thu.json"
THU=$?
set -e
if [ "$THU" = "3" ]; then
  echo "⛔ Đọc thử vbpl.vn BÁO NGUỒN LỖI (xem dòng 'NGUỒN LỖI' ở trên: bị chặn, mất mạng, hoặc trang đổi cấu trúc). CHƯA đăng ký hẹn giờ — xử lý rồi chạy lại bộ cài."
  exit 1
elif [ "$THU" != "0" ]; then
  echo "⛔ Đọc thử BỊ LỖI (mã thoát $THU). CHƯA đăng ký hẹn giờ — sửa rồi chạy lại bộ cài."
  exit 1
fi

echo "③b Thử GHI lên kho tệp Google (ghi rồi xoá một tệp nhỏ): bắt thiếu quyền ghi / key sai / mất mạng TRƯỚC khi đăng ký hẹn giờ"
COZY_SA="$SA" node quet-phap-luat.mjs --thu-kho || {
  echo "⛔ Không ghi được lên kho tệp Google (thiếu quyền ghi, key sai, hoặc mất mạng). CHƯA đăng ký hẹn giờ — sửa rồi chạy lại bộ cài."
  exit 1
}

echo "④ Đăng ký chạy mỗi sáng 7:45 (launchd) + chạy lượt đầu ngay (ghi mốc + báo cáo đầu lên kho tệp; lượt đầu mất khoảng 5-6 phút)"
mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PLIST" <<PLISTEOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$NHAN</string>
  <key>ProgramArguments</key>
  <array><string>$NODE_BIN</string><string>$DICH/quet-phap-luat.mjs</string></array>
  <key>WorkingDirectory</key><string>$DICH</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>COZY_SA</key><string>$SA</string>
    <key>PATH</key><string>$(dirname "$NODE_BIN"):/usr/bin:/bin:/usr/sbin:/sbin</string>
  </dict>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>7</integer><key>Minute</key><integer>45</integer></dict>
  <key>RunAtLoad</key><true/>
  <key>StandardOutPath</key><string>$DICH/log/quet-phap-luat.log</string>
  <key>StandardErrorPath</key><string>$DICH/log/quet-phap-luat.log</string>
</dict></plist>
PLISTEOF

launchctl bootout "gui/$(id -u)/$NHAN" 2>/dev/null || true
rm -rf "$DICH/khoa" # bootout vừa dừng lượt cũ (nếu đang chạy giữa chừng) mà không kịp nhả khoá: xoá để lượt đầu không tự bỏ qua
launchctl bootstrap "gui/$(id -u)" "$PLIST"

echo "⑤ Đợi lượt đầu chạy xong (tối đa 15 phút) để biết nó có chạy được không"
KQ=""
for _ in $(seq 1 300); do
  sleep 3
  INFO="$(launchctl print "gui/$(id -u)/$NHAN" 2>/dev/null || true)"
  echo "$INFO" | grep -q "state = running" && continue
  KQ="$(echo "$INFO" | sed -n 's/.*last exit code = \([0-9-][0-9-]*\).*/\1/p' | head -1)"
  [ -n "$KQ" ] && break
done
if [ -z "$KQ" ]; then
  echo "⚠️  Lượt đầu chưa xong sau 15 phút (máy chậm hoặc mạng yếu) nên CHƯA thể báo thành công. Xem nhật ký:  tail -f $DICH/log/quet-phap-luat.log"
  exit 1
elif [ "$KQ" = "3" ]; then
  echo "⚠️  Lượt đầu chạy xong nhưng NGUỒN LỖI (đã báo lên tab, chữ lỗi hiện đỏ trên thẻ). 20 dòng cuối nhật ký:"
  tail -20 "$DICH/log/quet-phap-luat.log" 2>/dev/null || true
  exit 1
elif [ "$KQ" != "0" ]; then
  echo "⛔ Lượt đầu BỊ LỖI (mã thoát $KQ). 20 dòng cuối nhật ký:"
  tail -20 "$DICH/log/quet-phap-luat.log" 2>/dev/null || true
  exit 1
elif tail -5 "$DICH/log/quet-phap-luat.log" 2>/dev/null | grep -q "bỏ qua lượt này"; then
  echo "⚠️  Lượt đầu tự bỏ qua vì thấy một lượt khác đang chạy (khoá thư mục) nên CHƯA có báo cáo mới. Đợi vài phút rồi chạy lại bộ cài."
  exit 1
fi

echo
echo "✅ XONG. Máy quét lúc 7:45 mỗi sáng (máy ngủ lúc đó thì quét khi thức dậy). Lượt đầu đã chạy xong (mã thoát 0): lần đầu chỉ GHI NHẬN hiện trạng, từ lần sau mới báo văn bản mới."
echo "   Kết quả hiện ở tab ⚖️ Pháp luật › 🆕 Cập nhật mới › thẻ 'Văn bản mới từ máy quét' (bấm ↻ Tải lại)."
echo "   Xem nhật ký :  tail -f $DICH/log/quet-phap-luat.log"
echo "   Quét ngay   :  cd $DICH && COZY_SA=$SA node quet-phap-luat.mjs"
echo "   Chạy thử (không ghi gì) :  cd $DICH && node quet-phap-luat.mjs --toi-da-trang=3 --ra=/tmp/quet-phap-luat-thu.json"
echo "   Tắt         :  launchctl bootout gui/\$(id -u)/$NHAN"
