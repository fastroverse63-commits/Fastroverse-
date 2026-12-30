#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
AND="$ROOT/android"
SDK="/opt/android-sdk"
BT="$SDK/build-tools/35.0.0"
PLATFORM="$SDK/platforms/android-35/android.jar"
BUILD="$AND/build"
OUT_APK="$ROOT/releases/OG-Animation.apk"

rm -rf "$BUILD"
mkdir -p "$BUILD/gen" "$BUILD/obj" "$BUILD/dex" "$BUILD/assets/www" "$BUILD/res_compiled" \
  "$AND/res/mipmap-hdpi" "$AND/res/mipmap-xhdpi" "$AND/res/mipmap-xxhdpi" "$AND/res/mipmap-xxxhdpi" \
  "$ROOT/releases"

# 1. Generate crisp geometric OG Animation PNG launcher icons (pure Python stdlib)
python3 - "$AND/res" <<'PY'
import os, struct, zlib, sys

base = sys.argv[1]
def make_png(path, size):
    bg = (16, 19, 25, 255)
    amber = (245, 158, 11, 255)
    amber_soft = (70, 48, 18, 255)
    cyan = (56, 189, 248, 255)
    cx = cy = size / 2.0
    r = size * 0.34
    rows = []
    for y in range(size):
        row = bytearray()
        for x in range(size):
            # Rounded square mask
            nx = abs(x - cx) / (size * 0.48)
            ny = abs(y - cy) / (size * 0.48)
            corner = max(0.0, nx - 0.56)**2 + max(0.0, ny - 0.56)**2
            if corner > 0.22**2 or nx > 1.0 or ny > 1.0:
                row.extend((0, 0, 0, 0))
                continue
            dx = x - cx
            dy = y - cy
            # Hexagon SDF for isometric 3D cube
            ax, ay = abs(dx), abs(dy)
            hex_d = max(ax * 0.866025 + ay * 0.5, ay)
            col = bg
            if abs(dx) <= size * 0.06 and abs(dy) <= size * 0.06 and (dx*dx + dy*dy) <= (size*0.06)**2:
                col = cyan
            elif hex_d < r * 0.92:
                # Inner cube edges
                edge_v = abs(dx) < size * 0.025 and dy < 0
                edge_l = abs(dy - dx * 0.58) < size * 0.025 and dx <= 0
                edge_r = abs(dy + dx * 0.58) < size * 0.025 and dx >= 0
                if edge_v or edge_l or edge_r:
                    col = amber
                elif hex_d > r * 0.78:
                    col = amber
                else:
                    col = amber_soft
            elif hex_d < r * 1.04:
                col = amber
            row.extend(col)
        rows.append(b'\x00' + bytes(row))
    raw = b''.join(rows)
    def chunk(tag, data):
        return struct.pack('!I', len(data)) + tag + data + struct.pack('!I', zlib.crc32(tag + data) & 0xffffffff)
    ihdr = struct.pack('!IIBBBBB', size, size, 8, 6, 0, 0, 0)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(png)

for folder, sz in [('mipmap-hdpi', 72), ('mipmap-xhdpi', 96), ('mipmap-xxhdpi', 144), ('mipmap-xxxhdpi', 192)]:
    make_png(os.path.join(base, folder, 'ic_launcher.png'), sz)
print("Generated launcher icons")
PY

# 2. Bundle offline 3D studio HTML inside APK assets
cp "$ROOT/releases/OG-Animation-Standalone.html" "$BUILD/assets/www/index.html"

# 3. Compile Android resources with aapt2
"$BT/aapt2" compile --dir "$AND/res" -o "$BUILD/res_compiled/res.zip"
"$BT/aapt2" link \
  -I "$PLATFORM" \
  --manifest "$AND/AndroidManifest.xml" \
  --java "$BUILD/gen" \
  -A "$BUILD/assets" \
  -o "$BUILD/unsigned.apk" \
  "$BUILD/res_compiled/res.zip"

# 4. Compile Java sources
javac --release 11 -cp "$PLATFORM" -d "$BUILD/obj" \
  "$BUILD/gen/com/oganimation/studio/R.java" \
  "$AND/src/com/oganimation/studio/MainActivity.java"

# 5. Convert bytecode to DEX via d8
"$BT/d8" --lib "$PLATFORM" --output "$BUILD/dex" \
  $(find "$BUILD/obj" -name '*.class')

# 6. Inject classes.dex into APK
(cd "$BUILD/dex" && zip -uj "$BUILD/unsigned.apk" classes.dex)

# 7. Align APK
"$BT/zipalign" -f -p 4 "$BUILD/unsigned.apk" "$BUILD/aligned.apk"

# 8. Generate signing keystore (if missing) & sign APK
KS="$BUILD/og_debug.keystore"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -v \
    -keystore "$KS" \
    -storepass android -keypass android \
    -alias oganim \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=OG Animation Studio, OU=3D AI, O=OG Studio, L=India, C=IN" >/dev/null 2>&1
fi

"$BT/apksigner" sign \
  --ks "$KS" --ks-pass pass:android --key-pass pass:android --ks-key-alias oganim \
  --out "$OUT_APK" "$BUILD/aligned.apk"

"$BT/apksigner" verify "$OUT_APK"
rm -rf "$BUILD"
ls -lh "$OUT_APK"
