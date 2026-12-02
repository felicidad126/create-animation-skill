# Ledger: Akhirnya Dia Cerita

Review rounds (gate e of `quality-gates.md`). Each critic is a fresh subagent that saw none of the build; the
critic cannot hear, so sound findings are measurements.

## Round 1 · critic 1 · file 58fdfb99c742 (sha256 prefix) · verdict: one more pass

Scores: Point 4, First second 4, Drawing 3, Style 3, Motion 3, Seams 3, Pacing 4, Sound 4 (measured), Finish 2.

| # | Problem (time) | Fix | Before | After | Status |
|---|---|---|---|---|---|
| 1 | S18 looks like a broken render: rotated window plate with bare borders, empty bottom third, nearly frozen for 3.4 s (P0, 41.0–44.5 s) | rebuilt in the cabin from the passenger seat (as S14), seated, phone at the near ear, 12 % push, breath and head drop | plate x 40–1030, dead air 1231–1334 | full-frame cabin | to check in round 2 |
| 2 | He leaves the car during the call: full-length, feet on a ground line (P1, S18 and S20) | S18 seated behind the door line; S20 behind the steering wheel's rim with the dashboard below | feet visible | wheel rim and door cover him from the chest down | to check |
| 3 | "Aku nggak baik." held 3.38 s, across the cut, over his chin (P1, 45.5–48.9 s) | own subtitle timing in `index.tsx`: a line leaves 0.5 s after its last word or at the next cut; `subs.py` writes the matching .srt; S21 cut moved to 48.8 s so Laras starts in S21 | up 45.51–48.89 s | up 45.51–46.85 s | to check |
| 4 | Mouth flaps like speech over the silent breath (P1, 44.8–45.5 s) | open mouth held steady (3 % drift), tremble at breath rate (about 5.5 Hz), not frame-to-frame | shape change every 3–4 frames | to check | to check |
| 5 | Drop 2 plays 2.5 s after the send, during the nod, so the colleague seems to cause it (P2) | drain moved to S8 +6 frames (1.4 s after the send), under the palms-on-eyes | 17.9 s | 16.7 s | to check |
| 6 | Loudest moment is not the payoff (P2) | beeps and power-downs lowered (titit 0.4→0.25, pdown3 0.5→0.4, pdown4 0.6→0.45, slam 0.85→0.7), Arga's voice +2.5 dB, Laras −1 dB | −8.0 LUFS momentary at 23.7 s | to measure | to check |
| 7 | Red "1%" for 6 frames during the death (P2, 31.2 s) | the number jumps 10 → 0 | 6 frames of 1 % | none | to check |
| 8 | Phone swings to frame-right, then appears frame-left after the cut (P2, 41.0 s) | S18 now holds it at the near ear, which is frame-right | flip | same side | to check |
| 9 | Halos behind every battery; rim glow on every figure (P2) | battery halo removed; cold rim glow 0.25 → 0.1 | | | to check |
| 10 | Passing colleague reads as a ghost (P2, 17.0–17.9 s) | blur 10 → 3, full opacity | | | to check |
| 11 | The meeting woman smiles; nurse, colleague and Laras share one template (P2) | colleague: headscarf, tired face; nurse: headscarf | | | to check |
| 12 | Closing line 27 px into the right zone; "Menghilang yang / bikin sakit." splits the phrase (P2) | 74 px type, "Menghilang / yang bikin sakit."; opening line set the same size and height | x 126–956 | x ≈ 156–924 | to check |
| 13 | Call buttons inside the bottom UI zone (P2, 37.5–39 s) | buttons moved up, phone raised | 84 % of height | about 72 % | to check |
| 14 | Battery labels in the wides about 20 px tall (P2) | battery 66 → 88 wide in S12, S15, S22 | | | to check |
| 15 | Static holds: lock screen 12.9–14.5 s, ending 56.9–59.4 s, plus S1 tail, S7, S9, S10, S16, S19–S21 (P2, motionscan) | pushes of 9–13 % per shot, a new message buzzing in on S16, head and look changes, the pull-out keeps moving to the end | 16 dead-air ranges | to scan | to check |
| 16 | The bill vanishes as his hand drops (P2, 5.6 s) | the folded bill shrinks into his hand at the pocket | | | to check |
| 17 | Music bed drops out during the walk, then returns faintly (P2, 24.5–31 s) | not changed: it is the score's last chords falling apart before the cut to silence | | | left open |
| 18 | Dual mono, rain has no width (P2) | not changed: the studio's mix is mono | | | left open |

Rounds used: 1 of 3. Statuses below were judged by critic 2 on the next file, not by the builder.

## Round 2 · critic 2 · file 089575ea426f (sha256 prefix) · verdict: one more pass

Round-1 items as critic 2 found them on this file: fixed 2, 3, 4, 7, 10, 12, 14 (and 8 at its cut); partly 1, 5, 9, 11,
13, 15, 16; still there 6; 17 and 18 confirmed left open. No P0 or P1. Scores: Point 5, First second 4, Drawing 3,
Style 3, Motion 3, Seams 3, Pacing 4, Sound 4 (measured), Finish 4.

| # | Problem (time) | Fix | Before | After | Status |
|---|---|---|---|---|---|
| R1-1 / 2-2 | S18 and S21: the lower 38–45 % is a flat black slab; both scan near-still (P2) | S18 door with armrest, speaker grille and warm spill; S21 seat back with stitching and the phone's light; lamp light through the wet glass sliding over both shots | dead air 41.0–44.5, 50.7–52.9 | to scan | to check |
| 2-1 | Phone continuity in the call: left ear in S18, none in S19, right ear in S20, none in S21 (P2) | phone at his left ear in every call shot (S19 and S20 frame-right; S21 at the back of the head, seen from behind-left) | | | to check |
| 2-3 | Third hand in S20, two mittens under the wheel (P2) | the rig's arms hang straight and the dashboard rises to cover them | hands at y≈1840 | covered from y 1700 | to check |
| 2-4 | He vanishes into the car in one frame (P2, 26.33 s) | he sits down behind the open door over 9 frames before the door shuts | 1-frame vanish | 9-frame sit | to check |
| R1-6 / 2-5 | Payoff not the loudest; desk buzz −8.7 LUFS loudest; in-car rain nearly inaudible in the silence; S15 buzzes as loud as dialogue (P2, measured) | desk buzz 0.55→0.3, ringtone 0.42→0.3, soft buzzes 0.3→0.15; rain on the roof 0.6→0.8 (S13–S15) and 0.75 (S16–S17), 0.42 under the dialogue; Arga's "Aku nggak baik" +1.5 dB more; the warm chord doubled with its own clip | buzz −8.7, chord −10.3, line −10.4 LUFS momentary | to measure | to check |
| 2-6 | "Laras" header in S4 inside the top zone (P2) | phone 25 px lower, push centred on the messages | header y 244–282 | to check | to check |
| 2-7 | The nurse's role is unclear; could be taken for Laras (P2) | nurse's cap over the headscarf and a name badge | | | to check |
| 2-8 | "Ayah..." up only 0.63 s, split at the cut (P2) | the S21→S22 cut moves to 53.0 s | 52.27–52.90 | 52.27–53.00 | to check |
| 2-9 | Expression jump at the 2.0 s cut (P2) | S1 keeps the tired face through to the cut | | | to check |
| 2-10 | Departing cars fade out like ghosts (P2, S15) | they drive off the top of the frame with headlight streaks, no fade | | | to check |
| R1-9 | Even halos round every figure (P2) | warm rim glow 0.3 → 0.1 (cold was already 0.1) | | | to check |
| R1-16 | Bill turns translucent through his hand (P2) | it goes behind his hand and shrinks into the pocket | | | to check |
| R1-5 | Colleague still enters during drop 2 (P2) | colleague walks in after the drain ends | enters f509 | enters f518 | to check |
| (own) | On the ECU the heavy upper lids read as stern brows (found by the builder on a 2x crop) | sad faces get lids that droop toward the outside; brows a little closer to the eyes | stern read | sad read | fixed, f1380 looked at |

Rounds used: 2 of 3.

## Round 3 · critic 3 · file 8e38ae981af9 (sha256 prefix) · verdict: one more pass (last round)

Earlier items as critic 3 found them on this file: fixed R1-1/2-2 (scan flags explained by camera creep and acting),
2-3, 2-4, 2-6 (in S4), 2-7, 2-8, 2-9, 2-10, R1-11, R1-15, R1-16, R1-5, and the sad-lid fix; partly 2-1, R1-6/2-5,
R1-9, R1-13; R1-17 and R1-18 confirmed open. Scores: Point 5, First second 4, Drawing 3, Style 3, Motion 4, Seams 4,
Pacing 4, Sound 4 (measured), Finish 3. Average 3.8.

| # | Problem (time) | Fix | Before | After | Status |
|---|---|---|---|---|---|
| 3-1 | The closing fade never finishes; text still 25 % at the last frame (P1, 59.53–60.0 s) | fade 59.33–59.87 s, black to the end | last frame mean luma 16 | black | builder check on the final file |
| 3-2 | The .srt sidecar did not match the burned-in subtitles (P2) | re-mastering had overwritten it; `subs.py` runs after the last master | gapless, orphan cues | matches the screen | builder check |
| 3-3 | Wedding ring on both hands (P2, 51.0 s) | ring only on his left hand (the one that holds the phone) | two rings | one | not re-reviewed |
| 3-5 | The 3/4 ear reads as a smudge on his cheek (P2) | ear drawn only near profile, at full strength | | | not re-reviewed |
| 3-6 | S15 cars drive up over the building (P2) | they turn out of their bays and leave along the lane | | | not re-reviewed |
| 3-7 | Chat header enters the top zone at the end of S10 and S13 (P2) | pushes centred on the messages | avatar top 234–245 px | | not re-reviewed |
| R1-13 | Call button 39–59 px inside the bottom zone (P2) | buttons and phone raised | | | not re-reviewed |
| R1-9 | Cold halo on the cold close-ups (P2) | cold glow 0.1 → 0.04 | | | not re-reviewed |
| 3-8 | Audio 60.1 s against 60.0 s video (P2) | final file cut to 60.0 s | 3 frames over | | builder check |

Rounds used: 3 of 3. No fourth critic round (gate e).

**Left open** (for the person):
- **P2 · the loudest moment is Laras's "Kamu di mana?"**, not Arga's line (measured). Arga's "Aku nggak baik" is kept
  quiet and broken, as the script asks ("pelan, pecah"); the warm chord at 47.3 s is the second loudest moment. Worth
  one listen.
- **P2 · in S21 the phone reads as at the other ear**: the camera is behind him on the other side; the phone is drawn
  over the back of his head.
- **P2 · his hair model looks different from the left and the right profile.**
- **P2 · the music bed thins out during the walk to the car (24.5–31 s)**: the score's last chords falling apart before
  the silence; it may read as a gap.
- **P2 · mono mix**: the studio mixes in mono; the rain has no stereo width.
- **Taste · the round-head studio style** caps Drawing and Style at about 3: mitten hands, circle-plus-cap profiles.
- **Not verified by anyone: the mix has not been listened to.** All sound checks are measurements.
