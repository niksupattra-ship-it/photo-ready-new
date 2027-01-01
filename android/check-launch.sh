#!/usr/bin/env bash

set -euo pipefail

package=com.idpromth.app
apk=$1
alpha_one_apk=$2

adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
if [[ -f "$alpha_one_apk" ]]; then
  adb install "$alpha_one_apk"
  start_time=$(adb shell 'date "+%m-%d %H:%M:%S.000"' | tr -d '\r')
  adb shell am start -W -a android.intent.action.MAIN -c android.intent.category.LAUNCHER \
    -n "$package/com.google.androidbrowserhelper.trusted.LauncherActivity"
  sleep 5
  printf '%s\n' 'Crash log with Alpha 1 installed:'
  adb logcat -b crash -d -T "$start_time"
  adb shell am force-stop "$package"
fi

adb install -r "$apk"
launcher=$(adb shell cmd package resolve-activity --brief \
  -a android.intent.action.MAIN -c android.intent.category.LAUNCHER "$package" | tail -n 1 | tr -d '\r')
[[ "$launcher" == "$package/"* ]]

editor_routed=false
for flags in 0x10200000 0x20080000; do
  adb shell am force-stop "$package"
  start_time=$(adb shell 'date "+%m-%d %H:%M:%S.000"' | tr -d '\r')
  start_log=$(adb shell am start -W -a android.intent.action.MAIN \
    -c android.intent.category.LAUNCHER -f "$flags" -n "$launcher")
  printf '%s\n' "$start_log"
  [[ "$start_log" == *'Status: ok'* ]]
  sleep 5
  crash_log=$(adb logcat -b crash -d -T "$start_time")
  if [[ "$crash_log" == *"Process: $package,"* ]]; then
    printf '%s\n' "$crash_log"
    exit 1
  fi

  launch_log=$(adb logcat -d -T "$start_time" -s ActivityTaskManager:I ActivityManager:I IdpromLaunch:W)
  if [[ "$launch_log" == *'act=android.intent.action.VIEW dat=https://idpromth.com'* &&
        "$launch_log" != *'No browser could open the editor'* ]]; then
    editor_routed=true
    printf '%s\n' 'The editor was handed to an Android browser.'
  elif [[ "$editor_routed" == true && "$start_log" == *'its current task has been brought to the front'* &&
          "$start_log" == *'Activity: android/com.android.internal.app.ResolverActivity'* ]]; then
    printf '%s\n' 'Android brought the existing browser chooser back to the foreground.'
  else
    adb shell uiautomator dump /sdcard/idprom-launch.xml
    adb shell cat /sdcard/idprom-launch.xml | tr '\r' '\n' > "$RUNNER_TEMP/idprom-launch.xml"
    if ! grep -Fq "$package:id/browser_unavailable_message" "$RUNNER_TEMP/idprom-launch.xml"; then
      printf '%s\n' "$launch_log"
      exit 1
    fi
    printf '%s\n' 'The app displayed the retry screen when a browser was unavailable.'
  fi
done
