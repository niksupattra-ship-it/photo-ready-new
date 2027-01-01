#!/usr/bin/env bash

set -euo pipefail

package=com.idpromth.app
apk=$1
previous_apk=$2
ui_dump="$RUNNER_TEMP/idprom-launch.xml"

capture_ui() {
  adb shell uiautomator dump /sdcard/idprom-launch.xml >/dev/null &&
    adb shell cat /sdcard/idprom-launch.xml > "$ui_dump"
}

wait_for_ui() {
  local marker=$1
  for attempt in 1 2 3 4 5; do
    if capture_ui && grep -Fq "$marker" "$ui_dump"; then
      return
    fi
    sleep 3
  done
  adb shell dumpsys webviewupdate
  adb logcat -d -s chromium:W IdpromLaunch:W | tail -n 25
  cat "$ui_dump"
  return 1
}

wait_for_editor() {
  local retries=0
  for attempt in 1 2 3 4 5 6 7 8; do
    if capture_ui; then
      if grep -Fq 'เมนูสมาชิก' "$ui_dump"; then
        return
      fi
      if (( retries < 2 )) && grep -Fq 'id/retry_open_editor' "$ui_dump"; then
        tap_web_text 'ลองอีกครั้ง'
        retries=$((retries + 1))
      fi
    fi
    sleep 4
  done
  wait_for_ui 'เมนูสมาชิก'
}

tap_web_text() {
  local marker=$1
  local coordinates
  for attempt in 1 2 3 4; do
    if capture_ui && coordinates=$(python3 - "$ui_dump" "$marker" <<'PY'
import re
import sys
from xml.etree import ElementTree

root = ElementTree.parse(sys.argv[1])
label = sys.argv[2]
nodes = sorted(root.iter("node"), key=lambda node: node.get("clickable") != "true")
for node in nodes:
    if not any(label in node.get(name, "") for name in ("text", "content-desc")):
        continue
    left, top, right, bottom = map(int, re.findall(r"\d+", node.get("bounds", "")))
    if right > left and bottom > top:
        print((left + right) // 2, (top + bottom) // 2)
        sys.exit(0)
sys.exit(1)
PY
    ); then
      adb shell input tap $coordinates
      return
    fi
    local dimensions width height
    dimensions=$(adb shell wm size | tail -n 1 | awk '{print $NF}' | tr -d '\r')
    IFS=x read -r width height <<< "$dimensions"
    adb shell input swipe "$((width / 2))" "$((height * 4 / 5))" "$((width / 2))" "$((height / 3))" 360
  done
  cat "$ui_dump"
  return 1
}

adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
if [[ -f "$previous_apk" ]]; then
  adb install "$previous_apk"
fi

adb install -r "$apk"
adb shell dumpsys webviewupdate
sdk=$(adb shell getprop ro.build.version.sdk | tr -d '\r')
launcher=$(adb shell cmd package resolve-activity --brief \
  -a android.intent.action.MAIN -c android.intent.category.LAUNCHER "$package" | tail -n 1 | tr -d '\r')
[[ "$launcher" == "$package/"* ]]

for flags in 0x10200000 0x20080000; do
  adb shell am force-stop "$package"
  start_time=$(adb shell 'date "+%m-%d %H:%M:%S.000"' | tr -d '\r')
  start_log=$(adb shell am start -W -a android.intent.action.MAIN \
    -c android.intent.category.LAUNCHER -f "$flags" -n "$launcher")
  printf '%s\n' "$start_log"
  [[ "$start_log" == *'Status: ok'* ]]
  if [[ "$sdk" == 26 ]]; then
    wait_for_ui 'id/editor_container'
    grep -Eq 'id/editor_page|อัปเดต Android System WebView' "$ui_dump"
  else
    wait_for_editor
    grep -Fq 'android.webkit.WebView' "$ui_dump"
  fi
  grep -Fq "package=\"$package\"" "$ui_dump"
  crash_log=$(adb logcat -b crash -d -T "$start_time")
  if [[ "$crash_log" == *"Process: $package,"* ]]; then
    printf '%s\n' "$crash_log"
    exit 1
  fi
done

if [[ -f "$previous_apk" ]]; then
  wait_for_editor
  adb exec-out screencap -p > "$RUNNER_TEMP/idprom-alpha-in-app.png"
  tap_web_text 'เมนูสมาชิก'
  wait_for_ui 'เข้าสู่ระบบ'
  tap_web_text 'เข้าสู่ระบบ'
  wait_for_ui 'รหัสผ่าน'
  printf '%s\n' 'The upgraded app displayed the sign-in form inside its editor.'

  adb shell am force-stop "$package"
  adb shell am start -W -n "$launcher"
  wait_for_editor
  tap_web_text 'ทดลองใช้ฟรี'
  wait_for_ui 'อัปโหลดรูปของคุณ'
  tap_web_text 'อัปโหลดรูป'
  wait_for_ui 'documentsui'
  adb shell input keyevent KEYCODE_BACK
  wait_for_ui 'อัปโหลดรูปของคุณ'
  printf '%s\n' 'Android opened the photo picker and returned to the editor.'
fi
