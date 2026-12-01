# Notices and credits

`create-animation` merges the methods of eight open skills into one. What was taken from each, and under which terms:

| Source | License | What this skill uses |
|---|---|---|
| [kelano86/what-if-animation](https://github.com/kelano86/what-if-animation) (c) 2026 FreshStack | MIT | **Code, adapted:** `engines/remotion-studio/` (the Remotion studio, engine, sets, cast, props, sound library, example episodes `rewind` and `copy-paste`, and the scripts). Its MIT license is kept at `engines/remotion-studio/LICENSE`. Changes made here: 9:16 / 1:1 / 4:5 formats, plain subtitles (`captions.tsx`), fonts bundled locally, `REMOTION_BROWSER_EXECUTABLE` support, a shared pause-tightening function, file-based sound clips and voiceless films in `sfx.py` / `mixcheck.py`, aspect-aware `board.py`, and the new `new_episode.py` and `voice_local.py`. Also its seven-beat formula, look, sound and traps notes, merged into `references/`. |
| [deenukhan/stick-figure-shorts](https://github.com/deenukhan/stick-figure-shorts) | none stated (all rights reserved by default) | **Ideas only, in our own words:** the text rule (only plain subtitles, facts acted out), the moody one-light look, the word-timed cue method, levels and the QA list. No code, assets or passages were copied. |
| [CryptoYuyyy02/stickman-video-director](https://github.com/CryptoYuyyy02/stickman-video-director), based on kaomei/stickman-video-director | MIT | Methods translated from Chinese and condensed: the two engines (video model per scene vs code), the four-block prompt contract, scene splitting and tail-frame chaining, the viral five-beat, survival and dialogue-skit structures, pacing and subtitle-alignment rules, the 16-style catalogue and acceptance gates. |
| [heydamir/unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)) | CC BY 4.0 | Adapted (paraphrased) principles: where the richness goes (one bright element, quiet chrome), the motion pass for UI, the anti-slop tells and the template check, the "story video" morphing method. Attribution as the license requires: "unslop by @heydamir", CC BY 4.0, changes made (condensed and applied to animation). |
| [NiazMorshed2007/reanimate](https://github.com/NiazMorshed2007/reanimate) | MIT | The clone-a-reference workflow (fidelity levels, capture, motion spec, verify loop), condensed in `references/clone-reference-motion.md`; its scripts are fetched from upstream when needed, not bundled. |
| [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill) (c) 2025 LottieFiles | MIT | Motion theory condensed in `references/motion-principles.md`: three pillars and layers, personalities, duration and easing tables, Disney principles, choreography, emotion mapping, quality rules. |
| [alexgreensh/anidoodle](https://github.com/alexgreensh/anidoodle) by Alex Greenshpun | Apache-2.0 | Methods condensed (storytelling laws, craft bar, the 32-style catalogue, motion grammar, music-as-a-plan, fresh-critic review, working method) and a runbook for using its engine from upstream (`references/engine-canvas-anidoodle.md`). No anidoodle code is bundled. |
| [BetaVersionHQ/beta-version-blox-studio](https://github.com/BetaVersionHQ/beta-version-blox-studio) (c) 2026 Beta Version | MIT (code only) | A runbook for its Blender pipeline, fetched from upstream (`references/engine-blender-blocky-3d.md`). The Beta Version name and marks are its owner's trademarks and are not covered by the MIT grant; "Roblox" is a trademark of Roblox Corporation, and neither project is affiliated with it. |

Text-to-speech models used by `engines/remotion-studio/scripts/voice_hf.py` are not bundled: they download from
Hugging Face on first use, under their own licences. [openbmb/VoxCPM2](https://huggingface.co/openbmb/VoxCPM2)
(OpenBMB): Apache-2.0, commercial use allowed, through the `voxcpm` package (Apache-2.0).
[facebook/mms-tts-ind](https://huggingface.co/facebook/mms-tts-ind) and the other MMS-TTS voices (Meta): CC-BY-NC 4.0,
non-commercial use only. [grandhigh/Chatterbox-TTS-Indonesian](https://huggingface.co/grandhigh/Chatterbox-TTS-Indonesian):
Apache-2.0, fine-tuned from [ResembleAI/chatterbox](https://huggingface.co/ResembleAI/chatterbox) (MIT) on data under MIT,
CC BY 4.0 (Google FLEURS) and Apache-2.0, through the `chatterbox-tts` package (MIT), whose output carries Resemble
AI's inaudible Perth watermark. The script prints the licence of the model it used and records it in `out/<slug>/costs.json`.

Fonts in `engines/remotion-studio/studio/public/fonts/`: Bricolage Grotesque, Fragment Mono and Kalam, each under the
SIL Open Font License 1.1 (the `OFL-*.txt` files beside them).

Sound clips in `engines/remotion-studio/studio/library/sfx/` and the example episodes' audio ship with the
what-if-animation repository (generated with ElevenLabs by its authors). Check ElevenLabs' plan terms before
monetising anything you generate with it (its free plan has no commercial licence), and Remotion's licence (free for
individuals and companies of up to 3 people; a company licence above that).

Nothing in this skill claims that any channel, studio or creator made their work with these tools.
