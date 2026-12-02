#!/usr/bin/env bash
# Master the two delivery files from the Remotion render (run from the studio folder):
#   bash src/episodes/jangan-telepon/master_jt.sh
# 1. <slug>-tanpa-audio.mp4: picture only, for adding the song from the Reels / TikTok music library
# 2. <slug>-dengan-suara.mp4: the quiet diegetic layer (room tone, wind, phone, keys, clockwork, switch), two-pass
#    loudnorm to -18 LUFS integrated with a -1.5 dBTP ceiling (inside the -19..-13 window; low because it sits under
#    the song), the ambience easing down 7 dB from the tree lights on (the ending takes away), a 0.6 s fade at the very end.
#    The video stream is copied untouched in both.
set -euo pipefail
SLUG=jangan-telepon
OD=out/$SLUG
RAW=$OD/$SLUG-raw.mp4
I=-18; TP=-1.5; LRA=11
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$RAW")
FADE_ST=$(python3 -c "print(round($DUR - 0.6, 3))")
EASE_ST=$(python3 -c "print(round($DUR - 6.6, 3))")
PRE="volume='if(gt(t,$EASE_ST),1-0.55*min(1,(t-$EASE_ST)/3.5),1)':eval=frame,afade=t=out:st=$FADE_ST:d=0.6"
ffmpeg -v error -y -i "$RAW" -map 0:v -c:v copy -an -movflags +faststart "$OD/$SLUG-tanpa-audio.mp4"
J=$(ffmpeg -hide_banner -nostats -i "$RAW" -af "$PRE,loudnorm=I=$I:TP=$TP:LRA=$LRA:print_format=json" -f null - 2>&1 | python3 -c "import sys,json; t=sys.stdin.read(); print(json.dumps(json.loads(t[t.rfind('{'):t.rfind('}')+1])))")
read MI MTP MLRA MTH OFF < <(python3 -c "import json,sys; m=json.loads(sys.argv[1]); print(m['input_i'], m['input_tp'], m['input_lra'], m['input_thresh'], m['target_offset'])" "$J")
ffmpeg -v error -y -i "$RAW" -map 0:v -map 0:a -c:v copy \
  -af "$PRE,loudnorm=I=$I:TP=$TP:LRA=$LRA:measured_I=$MI:measured_TP=$MTP:measured_LRA=$MLRA:measured_thresh=$MTH:offset=$OFF:linear=true" \
  -ar 48000 -c:a aac -b:a 256k -movflags +faststart "$OD/$SLUG-dengan-suara.mp4"
echo "written: $OD/$SLUG-tanpa-audio.mp4 $OD/$SLUG-dengan-suara.mp4"
