#!/bin/bash
# Validate the actual extracted distribution in an empty, temporary profile.
set -euo pipefail
cd "$(dirname "$0")/.."
DIR="$(mktemp -d /tmp/xemail-verify.XXXXXXXX)"
echo "Checking in $DIR"
ditto -x -k "${1:?Provide the ZIP path}" "$DIR"
APP="$DIR/XEmail.app"
codesign --verify --deep --strict --verbose=2 "$APP"
lipo -verify_arch arm64 "$APP/Contents/MacOS/XEmail"
[[ ! -e "$APP/Contents/Resources/app/data" ]]
bash mac/serve.sh "$APP" >"$DIR/server.log" 2>&1 &
pid=$!
finish() {
  kill -TERM "$pid" 2>/dev/null || true
  wait "$pid" || true
}
trap finish EXIT
for attempt in {1..60}; do
  if grep -q "Uvicorn running" "$DIR/server.log"; then break; fi
  if ! kill -0 "$pid" 2>/dev/null; then break; fi
  sleep 0.5
done
if ! grep -q "Uvicorn running" "$DIR/server.log" || ! kill -0 "$pid" 2>/dev/null; then
  cat "$DIR/server.log"
  exit 1
fi
for path in health login appearance/appearance.css appearance/appearance.js appearance/mail.css appearance/mail.js; do
  curl -fsS --noproxy '*' --max-time 10 "http://127.0.0.1:18974/$path" -o "$DIR/response"
  test -s "$DIR/response"
done
if [[ "${2:-}" == "--ui" ]]; then
  node mac/test.cjs
fi
echo 'Archive and local server checks passed.'
