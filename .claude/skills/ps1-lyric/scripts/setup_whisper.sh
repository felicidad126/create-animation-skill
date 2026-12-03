#!/usr/bin/env bash
# Pasang faster-whisper di virtualenv tersendiri. Pemakaian: setup_whisper.sh <folder-venv>
# Model (small.en, medium.en) diunduh otomatis dari Hugging Face saat transcribe.py pertama kali dijalankan.
set -euo pipefail
VENV="${1:?folder venv, misalnya ./fw}"
[ -x "$VENV/bin/python" ] || python3 -m venv "$VENV"
"$VENV/bin/pip" install -q --disable-pip-version-check faster-whisper
"$VENV/bin/python" -c "import faster_whisper; print('faster-whisper', faster_whisper.__version__, 'siap')"
