#!/usr/bin/env bash
# Salin template Remotion ke folder baru lalu pasang dependensinya. Pemakaian: new_project.sh <folder-tujuan>
set -euo pipefail
DEST="${1:?folder tujuan, misalnya ./lirik-lagu-saya}"
SRC="$(cd "$(dirname "$0")/../template" && pwd)"
if [ -e "$DEST" ] && [ -n "$(ls -A "$DEST" 2>/dev/null)" ]; then
  echo "Folder $DEST sudah ada dan tidak kosong; pilih folder lain." >&2
  exit 1
fi
for w in 400 700; do
  for s in latin latin-ext; do
    if [ ! -f "$SRC/public/fonts/jetbrains-mono-$s-$w-normal.woff2" ]; then
      echo "Font hilang: template/public/fonts/jetbrains-mono-$s-$w-normal.woff2; salin ulang skill ini." >&2
      exit 1
    fi
  done
done
mkdir -p "$DEST"
cp -r "$SRC/." "$DEST/"
# Ditulis di sini, bukan disimpan sebagai template/.gitignore, karena sinkronisasi skill bisa membuang file berawalan
# titik. Potongan lagu milik pengguna tidak boleh ikut ter-commit.
cat > "$DEST/.gitignore" <<'EOF'
node_modules
out
public/*.mp3
public/*.m4a
public/*.wav
EOF
cd "$DEST"
npm install --no-fund --no-audit --loglevel=error
echo "Siap: $DEST (ubah src/lagu.ts, taruh potongan audio di public/)"
