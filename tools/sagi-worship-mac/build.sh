#!/bin/bash
# Builds "SAGI WORSHIP.app" for Mac (Intel and Apple Silicon) and packs it
# into assets/apps/SAGI-WORSHIP.dmg, the file behind the portfolio's
# "Unduh Aplikasi" button. Needs Xcode or the Command Line Tools.
set -euo pipefail
cd "$(dirname "$0")"

BUILD=build
APP="$BUILD/SAGI WORSHIP.app"
DMG=../../assets/apps/SAGI-WORSHIP.dmg

rm -rf "$BUILD"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" "$(dirname "$DMG")"

# One program that runs on both kinds of Mac.
for arch in arm64 x86_64; do
  xcrun swiftc -O -swift-version 5 -target "$arch-apple-macos12.0" main.swift -o "$BUILD/SagiWorship-$arch"
done
lipo -create "$BUILD/SagiWorship-arm64" "$BUILD/SagiWorship-x86_64" -output "$APP/Contents/MacOS/SagiWorship"
cp Info.plist "$APP/Contents/Info.plist"
printf 'APPL????' > "$APP/Contents/PkgInfo"

# App icon from the SAGI WORSHIP logo.
xcrun swiftc -O make-icon.swift -o "$BUILD/make-icon"
"$BUILD/make-icon" ../icon-512.png "$BUILD/AppIcon.iconset"
iconutil -c icns "$BUILD/AppIcon.iconset" -o "$APP/Contents/Resources/AppIcon.icns"

# Ad-hoc signature (required to run on Apple Silicon). Not notarized.
codesign --force --sign - "$APP"

# Disk image with the app and a shortcut to Applications for drag-to-install.
mkdir -p "$BUILD/dmg"
cp -R "$APP" "$BUILD/dmg/"
ln -s /Applications "$BUILD/dmg/Applications"
hdiutil create -volname "SAGI WORSHIP" -srcfolder "$BUILD/dmg" -ov -format UDZO "$DMG" >/dev/null

echo "Built $APP and $DMG"
