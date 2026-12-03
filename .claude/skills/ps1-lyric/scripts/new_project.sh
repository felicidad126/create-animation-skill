#!/usr/bin/env bash
# Salin template Remotion ke folder baru lalu pasang dependensinya. Pemakaian: new_project.sh <folder-tujuan>
set -euo pipefail
DEST="${1:?folder tujuan, misalnya ./lirik-lagu-saya}"
SRC="$(cd "$(dirname "$0")/../template" && pwd)"
if [ -e "$DEST" ] && [ -n "$(ls -A "$DEST" 2>/dev/null)" ]; then
  echo "Folder $DEST sudah ada dan tidak kosong; pilih folder lain." >&2
  exit 1
fi
mkdir -p "$DEST"
cp -r "$SRC/." "$DEST/"
cd "$DEST"
npm install --no-fund --no-audit --loglevel=error
echo "Siap: $DEST (ubah src/lagu.ts, taruh potongan audio di public/)"
