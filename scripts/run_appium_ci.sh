#!/usr/bin/env bash
set -euo pipefail

export APPIUM_HOME="${HOME}/.appium"
LOG_DIR="automation/mobile/Test Results/Logs"
mkdir -p "${APPIUM_HOME}" "${LOG_DIR}"

exec > >(tee -a "${LOG_DIR}/ci_runner.log") 2>&1

cleanup() {
  local rc=$?
  set +e
  [ -f /tmp/appium.log ] && cp /tmp/appium.log "${LOG_DIR}/appium_server.log" || true
  [ -f /tmp/mvn_test.log ] && cp /tmp/mvn_test.log "${LOG_DIR}/mvn_test.log" || true
  [ -d automation/mobile/target/surefire-reports ] && cp -r automation/mobile/target/surefire-reports "${LOG_DIR}/" 2>/dev/null || true
  adb logcat -d > "${LOG_DIR}/device_logcat.log" 2>&1 || true
  echo "[run_appium_ci.sh] Exiting with status ${rc}"
  exit "${rc}"
}
trap cleanup EXIT

echo "Environment: pwd=$(pwd), node=$(node -v 2>/dev/null || echo missing), apk=$(ls -la frontend/android/app/build/outputs/apk/debug/app-debug.apk 2>&1 || true)"

echo "Verifying emulator and package manager readiness..."
adb wait-for-device
for i in $(seq 1 60); do
  BOOT_STATE="$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)"
  PM_READY="$(adb shell pm path android 2>/dev/null | tr -d '\r' || true)"
  if [ "${BOOT_STATE}" = "1" ] && [ -n "${PM_READY}" ]; then
    echo "Emulator and PackageManager ready!"
    break
  fi
  sleep 2
done
adb devices

echo "Installing Android Debug APK..."
APK_INSTALLED=0
for attempt in 1 2 3; do
  if adb install -r -d frontend/android/app/build/outputs/apk/debug/app-debug.apk; then
    APK_INSTALLED=1
    break
  fi
  echo "adb install attempt ${attempt} failed, retrying in 3s..."
  sleep 3
done
if [ "${APK_INSTALLED}" -ne 1 ]; then
  echo "Failed to install debug APK"
  exit 1
fi

echo "Pre-warming app and WebView provider before Appium session..."
adb shell am start -W -n com.phytopharm.bridge/.MainActivity || true
sleep 5

echo "Installing Appium 2.19.0 and UiAutomator2 4.2.9 driver (APPIUM_HOME=${APPIUM_HOME})..."
npm install -g appium@2.19.0
appium --version
if ! appium driver list --installed 2>&1 | grep -qi "uiautomator2"; then
  appium driver install uiautomator2@4.2.9
fi
appium driver list --installed

echo "Starting Appium 2 server..."
nohup appium server --address 127.0.0.1 --port 4723 --allow-insecure=chromedriver_autodownload > /tmp/appium.log 2>&1 &

echo "Verifying Appium health..."
READY=0
for i in $(seq 1 30); do
  if curl -sf http://127.0.0.1:4723/status | grep -qi "ready"; then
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
exit "${TEST_EXIT}"
