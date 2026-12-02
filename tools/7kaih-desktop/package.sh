#!/bin/bash
# Packs Unity desktop builds of 7KAIH'ABA into downloadable files:
#   7KAIHABA-1.0-mac.dmg   (the .app, with a shortcut to Applications)
#   7KAIHABA-1.0-win.exe   (one file that unpacks and starts the game)
#
# Usage: ./package.sh <unity-out-dir> <destination-dir>
#   <unity-out-dir> holds mac/7KAIHABA.app and win/7KAIHABA.exe (+ its files),
#   made with Unity's -buildOSXUniversalPlayer and -buildWindows64Player.
# Needs Go, Python 3 and the macOS tools hdiutil, codesign and sips.
set -euo pipefail
cd "$(dirname "$0")"

OUT="$1"
DEST="$2"
VERSION=1.0
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$DEST"

# --- Mac: rename to the real game name, sign ad hoc, wrap in a disk image.
APP="$WORK/dmg/7KAIH'ABA.app"
mkdir -p "$WORK/dmg"
cp -R "$OUT/mac/7KAIHABA.app" "$APP"
# Unity leaves the template's ID for desktop builds; use the Android app's ID.
plutil -replace CFBundleIdentifier -string com.ezra.tujuhkebiasaan "$APP/Contents/Info.plist"
codesign --force --deep --sign - "$APP"
ln -s /Applications "$WORK/dmg/Applications"
hdiutil create -volname "7KAIH'ABA" -srcfolder "$WORK/dmg" -ov -format UDZO \
  "$DEST/7KAIHABA-$VERSION-mac.dmg" >/dev/null

# --- Windows: zip the game folder (without Unity's debug folders) into the launcher.
(cd "$OUT/win" && zip -qr -9 "$WORK/game.zip" . -x '*_DoNotShip*' -x '*_ButDontShipItWithYourGame*' -x '.DS_Store')
cp "$WORK/game.zip" windows/game.zip

# Game icon for the .exe, taken from the Mac build.
sips -s format png -Z 512 "$OUT/mac/7KAIHABA.app/Contents/Resources/PlayerIcon.icns" --out "$WORK/icon.png" >/dev/null
python3 ../sagi-worship-windows/make-syso.py "$WORK/icon.png" windows/rsrc_windows_amd64.syso >/dev/null

(cd windows && GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath \
  -ldflags "-H windowsgui -s -w" -o "$DEST/7KAIHABA-$VERSION-win.exe" .)
rm -f windows/game.zip windows/rsrc_windows_amd64.syso

ls -lh "$DEST"
