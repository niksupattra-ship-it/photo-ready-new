#!/usr/bin/env bash

set -euo pipefail

package=com.idpromth.app
apk=$1

adb install "$apk"
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
launcher=$(adb shell cmd package resolve-activity --brief \
  -a android.intent.action.MAIN -c android.intent.category.LAUNCHER "$package" | tail -n 1 | tr -d '\r')
[[ "$launcher" == "$package/"* ]]

for flags in 0x10200000 0x20080000; do
  adb shell am force-stop "$package"
  adb logcat -b crash -c
  adb shell am start -W -a android.intent.action.MAIN \
    -c android.intent.category.LAUNCHER -f "$flags" -n "$launcher"
  sleep 5
  crash_log=$(adb logcat -b crash -d)
  if [[ "$crash_log" == *"Process: $package,"* ]]; then
    printf '%s\n' "$crash_log"
    exit 1
  fi
  adb shell dumpsys activity activities | tail -n 45
done
