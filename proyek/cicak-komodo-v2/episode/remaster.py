"""Re-master the audio of cicak-komodo-v2 after master.py, keeping its dynamics.

master.py asks loudnorm for a linear gain, but this mix's peaks (the BUK) sit ~21 dB above its loudness, more than the
12.5 dB that -14 LUFS / -1.5 dBTP allow, so loudnorm falls back to its dynamic mode. That squeezes the film to ~2 LU of
range and lifts the deliberate silence after the impact. Here: one fixed gain to -14 LUFS, a 4x-oversampled peak limiter
at -1.5 dBTP for the few peaks above it, and the audio cut to the video's exact length (so the loop has no tail).
The video stream is copied untouched.

    python3 src/episodes/cicak-komodo-v2/remaster.py out/cicak-komodo-v2
"""
import json, re, subprocess, sys

D = sys.argv[1].rstrip('/')
RAW, OUT = f'{D}/cicak-komodo-v2-raw.mp4', f'{D}/cicak-komodo-v2-final.mp4'
TARGET, CEIL = -14.0, -1.5


def measure(args, pre=''):
    af = (pre + ',' if pre else '') + 'ebur128=peak=true'
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *args, '-af', af, '-f', 'null', '-'], capture_output=True, text=True)
    s = r.stderr[r.stderr.rfind('Summary:'):]
    return float(re.search(r'I:\s+(-?[\d.]+) LUFS', s).group(1)), float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', s).group(1)), float(re.search(r'LRA:\s+(-?[\d.]+) LU', s).group(1))


probe = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames,r_frame_rate', '-of', 'json', RAW], capture_output=True, text=True).stdout)['streams'][0]
num, den = map(int, probe['r_frame_rate'].split('/'))
dur = int(probe['nb_frames']) * den / num
i0, tp0, lra0 = measure(['-i', RAW])
lim = 10 ** ((CEIL - 0.3) / 20)


def chain(g):
    return f'volume={g:.2f}dB,aresample=192000,alimiter=limit={lim:.4f}:attack=5:release=80:asc=1:level=false,aresample=48000'


g = TARGET - i0
for _ in range(3):
    i1, tp1, lra1 = measure(['-i', RAW, '-t', f'{dur:.4f}'], chain(g))
    if abs(i1 - TARGET) < 0.15:
        break
    g += TARGET - i1
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', RAW, '-t', f'{dur:.4f}', '-map', '0:v', '-map', '0:a', '-c:v', 'copy', '-af', chain(g), '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', OUT], check=True)
i2, tp2, lra2 = measure(['-i', OUT])
a = float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', OUT], capture_output=True, text=True).stdout)
print(json.dumps({'raw': {'lufs': i0, 'true_peak': tp0, 'lra': lra0}, 'gain_db': round(g, 2), 'final': {'lufs': i2, 'true_peak': tp2, 'lra': lra2}, 'video_s': round(dur, 3), 'audio_s': round(a, 3)}, indent=1))
