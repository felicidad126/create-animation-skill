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

Open after this round: to be checked by critic 2. Rounds used: 1 of 3.
