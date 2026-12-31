#!/usr/bin/env bash
# Packs the latest Ultimate_Motion_Graphics_Kit into one versioned zip.
set -euo pipefail

VERSION=$(node -p "require('./src/config/kit.json').version")
NAME="atelier-aura-motion-kit-v$VERSION"
URL="${KIT_URL:-https://github.com/Atelieraura/Ultimate_Motion_Graphics_Kit/archive/refs/heads/main.zip}"
OUT="$PWD/public/downloads"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

curl -fsSL --retry 3 "$URL" -o "$TMP/repo.zip"
unzip -q "$TMP/repo.zip" -d "$TMP/repo"
mkdir -p "$OUT"
mv "$TMP"/repo/* "$TMP/$NAME"

# Unpack any inner zips so the download opens ready to use.
find "$TMP/$NAME" -type f -name '*.zip' -print0 | while IFS= read -r -d '' z; do
  unzip -q -o "$z" -d "${z%.zip}" && rm "$z"
done

rm -f "$OUT/$NAME.zip"
(cd "$TMP" && zip -qr "$OUT/$NAME.zip" "$NAME")
unzip -l "$OUT/$NAME.zip"
