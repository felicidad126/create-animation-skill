"""Writes the "sound" section of episode.json from the film's own clock (the same numbers as story.ts), so every
buzz, tap and tick lands on the frame its picture happens. Run from the studio folder, then sfx.py:

    python src/episodes/jangan-telepon/sound_plan.py && python <engine>/scripts/sfx.py jangan-telepon

The film is meant to have the song added in the app (Reels / TikTok music library), so this is a quiet diegetic
layer under it: room tone, wind at the window, the phone, the keys, the carousel's clockwork, the switch.
"""
import json, math, pathlib

EP = pathlib.Path(__file__).with_name('episode.json')
B = 30 * 60 / 112
b = lambda n: round(n * B)
CUT = {'S1': b(0), 'S2': b(4), 'S3': b(9), 'S4': b(12), 'S6': b(16), 'S7': b(20), 'S8': b(24), 'S9': b(28),
       'S8b': b(30), 'S10': b(36), 'S11': b(40), 'S12': b(44), 'S13': b(50), 'END': b(60)}
EV = {'decline': CUT['S8'] + 12, 'typeA': CUT['S8'] + 23, 'typeB': CUT['S8b'] + 4, 'send': CUT['S8b'] + 50,
      'down': CUT['S10'] + 26, 'lastBuzz': CUT['S10'] + 40, 'touch': CUT['S11'] + 20, 'treeOn': CUT['S12'] + 30}
ORDER = ['S1', 'S2', 'S3', 'S4', 'S6', 'S7', 'S8', 'S9', 'S8b', 'S10', 'S11', 'S12', 'S13']


def shot_at(f):
    cur = 'S1'
    for k in ORDER:
        if f >= CUT[k]:
            cur = k
    return cur


events = []
# the phone ringing: one buzz per ring, louder when the phone is close to camera
RING = 2 * B
ring_gain = {'S1': 0.85, 'S2': 0.5, 'S3': 0.5, 'S4': 0.28, 'S6': 0.45, 'S7': 0.75, 'S8': 0.8}
k = 0
while k * RING < EV['decline'] - 6:
    f = round(k * RING)
    events.append([f'f:{f}', 'buzz', ring_gain[shot_at(f)], 'onset', f'f:{EV["decline"]}'])
    k += 1
events.append([f'f:{EV["decline"]}', 'tap', 0.5])
# typing: a soft tap per key, alternating weight; then send
PER = 1.5
taps = [math.ceil(EV['typeA'] + i * PER) for i in range(len('Merry Christmas.'))] + [math.ceil(EV['typeB'] + i * PER) for i in range(len(" Please don't call."))]
for i, f in enumerate(taps):
    events.append([f'f:{f}', 'tap', 0.22 if i % 2 else 0.3])
events.append([f'f:{EV["send"]}', 'tap', 0.5])
events.append([f'f:{EV["send"] + 1}', 'send', 0.28])
# face down on the boards; one more muffled buzz that nobody answers
events.append([f'f:{EV["down"]}', 'knock', 0.7])
events.append([f'f:{EV["lastBuzz"]}', 'buzz_down', 0.55])
# the carousel's clockwork: a tick every sixteenth of a turn, so it slows down with the turn itself after the touch
OMEGA = 2 * math.pi / 160
STOP = 24


def angle(f):
    if f < EV['touch']:
        return OMEGA * f
    p = min(1, (f - EV['touch']) / STOP)
    return OMEGA * EV['touch'] + OMEGA * STOP * (p - p * p / 2)


tick_gain = {'S2': 0.14, 'S4': 0.32, 'S6': 0.1, 'S11': 0.32}
step = 2 * math.pi / 16
last = 0
for f in range(1, EV['touch'] + STOP + 1):
    n = int(angle(f) / step)
    if n > last:
        last = n
        events.append([f'f:{f}', 'tick', tick_gain.get(shot_at(f), 0.05)])
events.append([f'f:{EV["touch"]}', 'knock', 0.3])
# the switch, and the tree lighting up
events.append([f'f:{EV["treeOn"]}', 'switch', 0.6])
events.append([f'f:{EV["treeOn"] + 3}', 'sparkle', 0.26])

ep = json.loads(EP.read_text())
ep['sound'] = {
    'clips': {
        'room': {'file': 'library/sfx/jt_room.wav'},
        'wind': {'file': 'library/sfx/jt_wind.wav'},
        'buzz': {'file': 'library/sfx/jt_buzz.wav'},
        'buzz_down': {'file': 'library/sfx/jt_buzz_down.wav'},
        'tap': {'file': 'library/sfx/jt_tap.wav'},
        'knock': {'file': 'library/sfx/jt_knock.wav'},
        'tick': {'file': 'library/sfx/jt_tick.wav'},
        'send': {'file': 'library/sfx/pop-99ba70e6.mp3'},
        'switch': {'file': 'library/sfx/switch_off-9588c15a.mp3'},
        'sparkle': {'file': 'library/sfx/sparkle-595dbfb7.mp3'},
    },
    'events': events,
    'beds': [['f:0', 'room', 0.9, f'f:{CUT["END"]}'], ['f:0', 'wind', 0.75, f'f:{CUT["END"]}']],
    'levels': {'sfx_lu': 1.5, 'music_lu': -11},
}
EP.write_text(json.dumps(ep, indent=1, ensure_ascii=False))
print(f'{len(events)} events, {sum(1 for e in events if e[1] == "buzz")} rings, {sum(1 for e in events if e[1] == "tick")} ticks')
