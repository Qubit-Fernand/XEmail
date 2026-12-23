#!/bin/bash
# Always stage in a fresh directory outside cloud-synced source trees.
set -euo pipefail
cd "$(dirname "$0")/.."
[[ "$(uname -s)" == Darwin ]] || { echo 'Requires macOS' >&2; exit 1; }
export MACOSX_DEPLOYMENT_TARGET=14.5
OUT="${1:-$(mktemp -d /tmp/xemail-build.XXXXXXXX)}"
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd -P)"
APP="$OUT/XEmail.app"
ZIP="$OUT/XEmail-AppleMail-arm64.zip"
if [[ -e "$APP" || -e "$ZIP" ]]; then
  echo "Choose a fresh output directory: $OUT" >&2
  exit 1
fi
echo "Building in $OUT"
C="$APP/Contents"
R="$C/Resources"
L="$R/python/lib/python3.12"
PY_VERSION=3.12.13
uv python install "$PY_VERSION" --no-bin
P="$(uv python find --managed-python "$PY_VERSION")"
# Host tools run natively. Only the ARM64 distribution goes in the app.
TARGET="cpython-$PY_VERSION-macos-aarch64-none"
uv python install --install-dir "$OUT/target-python" --no-bin "$TARGET"
PREFIX="$OUT/target-python/$TARGET"
mkdir -p "$C/MacOS" "$R/app" "$L" "$C/Frameworks"
cp "$PREFIX/lib/libpython3.12.dylib" "$C/Frameworks/"
install_name_tool -id '@executable_path/../Frameworks/libpython3.12.dylib' "$C/Frameworks/libpython3.12.dylib"
rsync -a --exclude='__pycache__' --exclude=site-packages --exclude='_tkinter*' "$PREFIX/lib/python3.12/" "$L/"
# Never sign a hardlink into the shared uv cache.
# proxy-tools is a pure Python sdist. Require wheels for all native libraries.
uv pip install --python "$P" --link-mode copy --target "$L/site-packages" \
  --python-platform aarch64-apple-darwin --only-binary :all: --no-binary proxy-tools \
  -r mac/requirements.lock
find "$L" "$C/Frameworks" -type f \( -name '*.dylib' -o -name '*.so' \) -exec codesign --force --sign - --timestamp=none {} +
clang -arch arm64 -mmacosx-version-min=14.5 -O2 -I"$PREFIX/include/python3.12" \
  mac/launcher.c "$C/Frameworks/libpython3.12.dylib" -o "$C/MacOS/XEmail"
# Only ship tracked runtime sources. Exclude local accounts, overrides and tests.
git archive --format=tar HEAD app web desktop docs README.md LICENSE requirements.txt | tar -xf - -C "$R/app"
git rev-parse --short=12 HEAD > "$R/app/VERSION"
sips -s format png -Z 1024 "$R/app/web/logo.svg" --out "$OUT/icon.png" >/dev/null
uv run --no-project --python "$P" --with "$(grep '^pillow==' mac/requirements.lock)" \
  python -B - "$C" "$OUT/icon.png" <<'PY'
import pathlib, plistlib, sys, time
from PIL import Image
contents = pathlib.Path(sys.argv[1])
resources = contents / "Resources"
info = dict(
    CFBundleName="XEmail", CFBundleDisplayName="XEmail",
    CFBundleIdentifier="com.xemail.app", CFBundleVersion=str(int(time.time())),
    CFBundleShortVersionString="1.0.0", CFBundleExecutable="XEmail",
    CFBundlePackageType="APPL", CFBundleIconFile="XEmail",
    LSMinimumSystemVersion="14.5", NSHighResolutionCapable=True,
    NSRequiresAquaSystemAppearance=False, CFBundleDevelopmentRegion="zh_CN",
    CFBundleLocalizations=["zh_CN", "en"],
)
(contents / "Info.plist").write_bytes(plistlib.dumps(info))
icon = Image.open(sys.argv[2]).convert("RGBA")
icon.resize((64,64), Image.Resampling.LANCZOS).save(resources / 'app/web/tray_icon.png')
canvas = Image.new("RGBA", (1024,1024))
canvas.alpha_composite(icon.resize((830,830), Image.Resampling.LANCZOS), (97,97))
canvas.save(resources / 'XEmail.icns', format='ICNS')
PY
codesign --force --sign - --timestamp=none "$APP"
codesign --verify --deep --strict --verbose=2 "$APP"
ditto -c -k --sequesterRsrc --keepParent "$APP" "$ZIP"
echo "App: $APP"
echo "ZIP: $ZIP"
