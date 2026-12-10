#!/usr/bin/env bash
set -euo pipefail

export APPIUM_HOME="${HOME}/.appium"
mkdir -p "${APPIUM_HOME}" "automation/mobile/Test Results/Logs"

echo "Verifying emulator readiness..."
adb wait-for-device
for i in $(seq 1 60); do
  BOOT_STATE="$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)"
  if [ "${BOOT_STATE}" = "1" ]; then
    echo "Emulator boot completed!"
    break
  fi
  sleep 2
done

echo "Installing Android Debug APK..."
adb install -r frontend/android/app/build/outputs/apk/debug/app-debug.apk

echo "Installing Appium 2 and UiAutomator2 driver (APPIUM_HOME=${APPIUM_HOME})..."
npm install -g appium@2
if ! appium driver list --installed 2>&1 | grep -qi "uiautomator2"; then
  appium driver install uiautomator2
fi
appium driver list --installed

echo "Starting Appium 2 server..."
nohup appium --address 127.0.0.1 --port 4723 --allow-insecure chromedriver_autodownload > /tmp/appium.log 2>&1 &

echo "Verifying Appium health..."
READY=0
for i in $(seq 1 30); do
  if curl -sf http://127.0.0.1:4723/status | grep -q "ready"; then
    echo "Appium server is ready!"
    READY=1
    break
  fi
  sleep 1
done

if [ "${READY}" -ne 1 ]; then
  echo "Appium failed to start. Logs:"
  cat /tmp/appium.log || true
  exit 1
fi

echo "Running 510 Appium E2E Test Cases..."
TEST_EXIT=0
mvn -B -f automation/mobile/pom.xml test > /tmp/mvn_test.log 2>&1 || TEST_EXIT=$?

cat /tmp/mvn_test.log || true
cp /tmp/mvn_test.log "automation/mobile/Test Results/Logs/mvn_test.log" || true
cp /tmp/appium.log "automation/mobile/Test Results/Logs/appium_server.log" || true
cp -r automation/mobile/target/surefire-reports "automation/mobile/Test Results/Logs/" 2>/dev/null || true
adb logcat -d > "automation/mobile/Test Results/Logs/device_logcat.log" || true
exit "${TEST_EXIT}"
