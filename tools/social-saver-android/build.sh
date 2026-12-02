#!/bin/bash
# Builds SocialSaver-1.0-android.apk into assets/apps/ without Gradle, using
# the Android SDK and Java that come with Unity's Android module, and signs it
# with this Mac's Android debug key (~/.android/debug.keystore).
set -euo pipefail
cd "$(dirname "$0")"

ANDROID=/Applications/Unity/Hub/Editor/6000.2.7f2/PlaybackEngines/AndroidPlayer
TOOLS="$ANDROID/SDK/build-tools/34.0.0"
PLATFORM="$ANDROID/SDK/platforms/android-34/android.jar"
export JAVA_HOME="$ANDROID/OpenJDK"
export PATH="$JAVA_HOME/bin:$PATH"

APK=../../assets/apps/SocialSaver-1.0-android.apk
BUILD=build
rm -rf "$BUILD"
mkdir -p "$BUILD/res" "$BUILD/classes" "$BUILD/dex" "$(dirname "$APK")"

# Launcher icon at every density, plus the strings and theme.
cp -R res/. "$BUILD/res/"
xcrun swiftc -O make-icon.swift -o "$BUILD/make-icon"
"$BUILD/make-icon" "$BUILD/res"

# Resources and manifest -> base APK.
"$TOOLS/aapt2" compile --dir "$BUILD/res" -o "$BUILD/res.zip"
"$TOOLS/aapt2" link -o "$BUILD/base.apk" -I "$PLATFORM" --manifest AndroidManifest.xml \
  --min-sdk-version 24 --target-sdk-version 34 --version-code 1 --version-name 1.0 "$BUILD/res.zip"

# Java -> DEX, added to the APK.
javac -source 8 -target 8 -Xlint:-options -bootclasspath "$PLATFORM" -d "$BUILD/classes" \
  $(find src -name '*.java')
"$TOOLS/d8" --release --min-api 24 --lib "$PLATFORM" --output "$BUILD/dex" $(find "$BUILD/classes" -name '*.class')
(cd "$BUILD/dex" && zip -q ../base.apk classes.dex)

# Align and sign.
"$TOOLS/zipalign" -p -f 4 "$BUILD/base.apk" "$BUILD/aligned.apk"
"$TOOLS/apksigner" sign --ks "$HOME/.android/debug.keystore" --ks-pass pass:android \
  --key-pass pass:android --ks-key-alias androiddebugkey --v4-signing-enabled false \
  --out "$APK" "$BUILD/aligned.apk"
"$TOOLS/apksigner" verify "$APK"

echo "Built $APK"
