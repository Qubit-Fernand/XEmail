#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
EXE="${1:?Provide the path to the app bundle}/Contents/MacOS/XEmail"
export XEMAIL_APP_DIR="$(mktemp -d "$PWD/build/test-XXXXXXXX")"
export HOME="$XEMAIL_APP_DIR" CFFIXED_USER_HOME="$XEMAIL_APP_DIR" XEMAIL_DATA_DIR="$XEMAIL_APP_DIR/data" XEMAIL_PORT=18974
if [[ -n "${XEMAIL_TEST_PYTHON:-}" ]]; then
  cd "$1/Contents/Resources/app"
  EXE="$XEMAIL_TEST_PYTHON"
fi
exec env -i PYTHONDONTWRITEBYTECODE=1 HOME="$HOME" CFFIXED_USER_HOME="$HOME" PATH="/usr/bin:/bin" XEMAIL_APP_DIR="$XEMAIL_APP_DIR" XEMAIL_DATA_DIR="$XEMAIL_DATA_DIR" XEMAIL_PORT="$XEMAIL_PORT" "$EXE" -m uvicorn app.main:app --host 127.0.0.1 --port "$XEMAIL_PORT"
