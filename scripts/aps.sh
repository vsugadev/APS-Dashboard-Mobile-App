#!/bin/bash
# APS Dashboard launcher for macOS.
# Usage: scripts/aps.sh [ios|android|web|phone|build-android|build-ios|build-ios-local|menu]

cd "$(dirname "$0")/.." || exit 1
PROJECT_DIR="$(pwd)"

bold() { printf "\033[1m%s\033[0m\n" "$1"; }
ok()   { printf "\033[32m✔ %s\033[0m\n" "$1"; }
warn() { printf "\033[33m! %s\033[0m\n" "$1"; }
fail() { printf "\033[31m✘ %s\033[0m\n" "$1"; echo; read -r -p "Press Return to close..."; exit 1; }

# Homebrew and Android SDK paths (Finder-launched shells don't load your profile)
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.nvm/versions/node/$(ls "$HOME/.nvm/versions/node" 2>/dev/null | tail -1)/bin:$PATH"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

check_node() {
  command -v node >/dev/null 2>&1 || fail "Node.js is not installed. Install the LTS version from https://nodejs.org and run this again."
  local major; major=$(node -p 'process.versions.node.split(".")[0]')
  [ "$major" -ge 20 ] || fail "Node.js $major is too old. Install Node 20 or newer from https://nodejs.org."
  ok "Node $(node -v)"
}

prepare() {
  bold "APS Dashboard: $PROJECT_DIR"
  check_node
  [ -f .npmrc ] || echo "legacy-peer-deps=true" > .npmrc
  [ -f .env ] || { cp .env.example .env; warn "Created .env from .env.example (demo data is on)"; }
  if [ ! -d node_modules ] || [ package.json -nt node_modules ] || [ ! -d node_modules/react-native-web ]; then
    bold "Installing packages (first run takes a few minutes)..."
    npm install --legacy-peer-deps || fail "npm install failed. See the messages above."
    touch node_modules
  fi
  ok "Packages ready"
}

use_xcode() {
  # Point at full Xcode even if xcode-select still points at Command Line Tools (no sudo needed)
  local x
  for x in /Applications/Xcode.app /Applications/Xcode*.app "$HOME/Applications/Xcode.app" "$HOME/Applications"/Xcode*.app; do
    [ -d "$x/Contents/Developer" ] && { export DEVELOPER_DIR="$x/Contents/Developer"; break; }
  done
  [ -n "$DEVELOPER_DIR" ] || fail "Xcode.app not found in Applications. Install Xcode from the Mac App Store, then run this again. (Currently selected: $(xcode-select -p 2>/dev/null || echo none))"
  xcodebuild -version >/dev/null 2>&1 || fail "Xcode is installed but not set up. Open Xcode once, accept the license and let it install components, then run this again."
  ok "$(xcodebuild -version | head -1) at ${DEVELOPER_DIR%/Contents/Developer}"
  xcodebuild -checkFirstLaunchStatus >/dev/null 2>&1 \
    || fail "Xcode needs its first-launch setup. Open Xcode and click Install when asked (or run: sudo xcodebuild -runFirstLaunch), then run this again."
  if ! xcrun simctl list devices available 2>/dev/null | grep -q "iPhone"; then
    bold "Downloading the iOS Simulator runtime (one time, several GB)..."
    xcodebuild -downloadPlatform iOS || fail "Could not download the iOS Simulator. In Xcode open Settings > Components and install iOS, then run this again."
  fi
  ok "iOS Simulator ready"
}

run_ios() {
  prepare
  use_xcode
  bold "Starting the iOS Simulator..."
  open -a Simulator 2>/dev/null
  npx expo start --ios
}

run_android() {
  prepare
  command -v adb >/dev/null 2>&1 && command -v emulator >/dev/null 2>&1 \
    || fail "Android SDK not found. Install Android Studio (https://developer.android.com/studio), open it, and create a virtual device in Device Manager."
  if ! adb devices | grep -qE "device$"; then
    local avd; avd=$(emulator -list-avds | head -1)
    [ -n "$avd" ] || fail "No Android virtual device. In Android Studio open Device Manager, create a device (e.g. Pixel 8), then run this again."
    bold "Starting Android emulator: $avd"
    nohup emulator -avd "$avd" >/dev/null 2>&1 &
    adb wait-for-device
    until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; do sleep 2; done
    ok "Emulator is ready"
  else
    ok "Android device/emulator connected"
  fi
  npx expo start --android
}

run_web() {
  prepare
  npx expo start --web
}

run_phone() {
  prepare
  bold "Install 'Expo Go' on your phone, then scan the QR code below."
  bold "iPhone: use the Camera app. Android: scan inside Expo Go."
  npx expo start --tunnel
}

build_android() {
  prepare
  bold "Building an installable Android APK in the cloud (EAS). Takes ~10-20 min."
  npx eas-cli@latest whoami >/dev/null 2>&1 || npx eas-cli@latest login || fail "Expo login failed."
  grep -q '"projectId"' app.json || npx eas-cli@latest init || fail "eas init failed."
  npx eas-cli@latest build -p android --profile preview
  bold "When it finishes, open the link above on an Android phone to download and install the APK."
}

build_ios() {
  prepare
  bold "Building the iOS app in the cloud (EAS). Needs an Apple Developer account."
  npx eas-cli@latest whoami >/dev/null 2>&1 || npx eas-cli@latest login || fail "Expo login failed."
  grep -q '"projectId"' app.json || npx eas-cli@latest init || fail "eas init failed."
  npx eas-cli@latest build -p ios --profile production && \
  npx eas-cli@latest submit -p ios --latest
  bold "When Apple finishes processing, install it on iPhones through TestFlight."
}

build_ios_local() {
  prepare
  use_xcode
  local udid
  udid=$(xcrun simctl list devices available | grep -E "iPhone" | grep -v "unavailable" | head -1 | grep -oE "[0-9A-F-]{36}")
  [ -n "$udid" ] || fail "No iPhone simulator found. In Xcode open Window > Devices and Simulators and add one."
  ok "Simulator: $(xcrun simctl list devices | grep "$udid" | sed 's/^ *//')"
  xcrun simctl boot "$udid" 2>/dev/null
  open -a Simulator

  # CocoaPods (needed for the native iOS project)
  if ! command -v pod >/dev/null 2>&1; then
    if command -v brew >/dev/null 2>&1; then
      bold "Installing CocoaPods with Homebrew..."
      brew install cocoapods || fail "CocoaPods install failed."
    else
      fail "CocoaPods is needed. Install Homebrew (https://brew.sh), then run: brew install cocoapods"
    fi
  fi
  ok "CocoaPods $(pod --version)"

  bold "Building the native iOS app with Xcode (first build takes 5-15 min)..."
  export CI=1
  npx expo run:ios --device "$udid" || fail "iOS build failed. See the messages above."
  ok "APS Dashboard is installed and running in the iOS Simulator."
  bold "Sign in with admin / demo (or vp, hm, teacher, student, parent)."
  read -r -p "Press Return to close (the app keeps running)..."
}

menu() {
  clear
  bold "APS Dashboard Mobile App"
  echo "  1) Run on iOS Simulator"
  echo "  2) Run on Android Emulator"
  echo "  3) Run in web browser"
  echo "  4) Run on my phone (Expo Go)"
  echo "  5) Build Android APK to install on phones"
  echo "  6) Build iOS app and send to TestFlight"
  echo "  7) Build iOS app locally with Xcode (Simulator)"
  echo "  q) Quit"
  read -r -p "Choose: " c
  case "$c" in
    1) run_ios ;; 2) run_android ;; 3) run_web ;; 4) run_phone ;;
    5) build_android ;; 6) build_ios ;; 7) build_ios_local ;; *) exit 0 ;;
  esac
}

case "${1:-menu}" in
  ios) run_ios ;;
  android) run_android ;;
  web) run_web ;;
  phone) run_phone ;;
  build-android) build_android ;;
  build-ios) build_ios ;;
  build-ios-local) build_ios_local ;;
  *) menu ;;
esac
