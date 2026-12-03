#!/usr/bin/env python3
"""Anti-slop check: count the tells that make a film, a script or a UI read as made by default.

python3 slopcheck.py PATH [PATH ...] [--lang id|en] [--voice] [--strict] [--json]

PATH   an episode folder (src/episodes/<slug>) or its episode.json: script, title, shot notes, sound plan, *.tsx;
       a prose file (.md .txt): a brief, video-model prompts, a posting caption (--voice: treat it as narration);
       a subtitle file (.srt), read as narration;
       a code file or folder (.tsx .ts .jsx .js .mjs .css .scss .html .vue .svelte): the UI and frame-code tells.
Levels FAIL: a tell with almost no good use.  WARN: look at it; it may be meant.
Exit   1 on any FAIL (on any WARN too with --strict), else 0.
Allow  a deliberate one with a `slop-ok` comment on its line, or in episode.json:
       "slop_ok": {"<text or category>": "<why>"}; allowed findings are counted and their reasons printed.
The lists, and what to write instead: references/anti-slop.md. A clean run is not a pass of the craft bar.
"""
import argparse, colorsys, json, pathlib, re, sys

F, W = 'FAIL', 'WARN'
CODE_EXT = {'.tsx', '.ts', '.jsx', '.js', '.mjs', '.css', '.scss', '.html', '.vue', '.svelte'}
PROSE_EXT = {'.md', '.txt'}
SKIP_DIRS = {'node_modules', '.git', 'out', 'dist', 'build', 'library', 'public', '.next', '.cache', 'coverage'}
EMOJI = re.compile('[\U0001F300-\U0001FAFF✨⚡⭐❤‼⁉]')

# ------------------------------------------------------------------ phrase rules: (level, category, pattern, hint)
HINT = {
    'opener': 'open on the conflict itself, with a concrete object (anti-slop.md 3)',
    'pivot': 'cut the announcement and play the twist',
    'not-x-but-y': 'say Y',
    'inflated': 'name the number, object or action that would earn the word',
    'feeling': 'show the change instead of naming it',
    'moral': 'end on the turn or a question; the viewer finds the moral',
    'bait': 'ask a question only this film can ask, with its own noun',
    'generic-question': "put the film's own noun in the question",
    'register': 'spoken Indonesian: a plain verb, ini/itu, one pronoun',
    'clickbait': 'one line in the film\'s own voice that names its object',
    'metaphor': "the first picture of an idea; find it in this story's world (anti-slop.md 4)",
    'prompt-slop': 'describe the physical: medium, light source, materials, action (anti-slop.md 7)',
    'name': "'you', or a name with a reason (age, region, era)",
}

SCRIPT_RULES = [
    # English
    (F, 'opener', r"\bimagine (a world|if|this|that|being|having)\b"),
    (F, 'opener', r"\bpicture this\b|\bimagine the possibilities\b"),
    (F, 'opener', r"\b(have you )?ever (wondered|thought about|asked yourself)\b"),
    (F, 'opener', r"\bdid you know\b"),
    (F, 'opener', r"\bin (today'?s|this|a|our) (fast-paced|ever-changing|ever-evolving|digital|modern) (world|age|era)\b"),
    (F, 'opener', r"\bin a world where\b"),
    (F, 'opener', r"\blet'?s (dive|jump|get) (in|into|started)\b"),
    (F, 'opener', r"\b(hey|hi|hello),? (guys|everyone|everybody|friends)\b"),
    (F, 'opener', r"\bwelcome (back )?to (my|our|the) (channel|video)\b"),
    (F, 'opener', r"\bwait for it\b"),
    (W, 'pivot', r"\bbut here'?s the (catch|twist|thing|kicker)\b"),
    (W, 'pivot', r"\bhere'?s the (thing|kicker)\b"),
    (W, 'pivot', r"\bplot twist\b"),
    (W, 'pivot', r"\blittle did (he|she|they|we|i|you) know\b"),
    (W, 'pivot', r"\bbut wait\b"),
    (W, 'pivot', r"\bspoiler( alert)?\b"),
    (W, 'not-x-but-y', r"\b(it'?s|this is|that'?s|is|was|isn'?t|wasn'?t) not (just|only|merely|simply|really) (about )?[^.?!]{1,40}?(,|;|-|—|–)\s*(it'?s|but|this is)\b"),
    (W, 'not-x-but-y', r"\bnot (just|only|merely) [^.?!]{1,40}? but\b"),
    (W, 'not-x-but-y', r"\bmore than just\b"),
    (W, 'inflated', r"\bgame[- ]?changers?\b|\bunlock(s|ed|ing)? (the |your )?(secret|power|potential|full)\b|\bthe power of\b"
                    r"|\btestament to\b|\btapestry\b|\bdelve\b|\brealm of\b|\belevate[sd]?\b|\bseamless(ly)?\b"
                    r"|\brevolutionary\b|\bcutting-edge\b|\bgroundbreaking\b|\bmind-?blowing\b|\bincredible\b"
                    r"|\bunbelievable\b|\bembark(s|ed|ing)? on\b|\bever-evolving\b|\bat the end of the day\b"
                    r"|\btransformative\b|\bharness(es|ed|ing)? the\b|\bpivotal\b|\bbustling\b|\bwhimsical\b"
                    r"|\benchanting\b|\bnestled\b|\ba symphony of\b|\bjourney\b"),
    (W, 'feeling', r"\b(and )?(that|this) (changed|changes) everything\b|\bnever (be|been|was) the same( again)?\b"
                   r"|\blet that sink in\b|\bmind\s*(=|equals)?\s*blown\b|\bonly time will tell\b"
                   r"|\bthe rest is history\b|\bthe possibilities are endless\b"),
    (W, 'moral', r"\b(the )?(lesson|moral)( of the story)?( here)?\s*(\?|:|is\b)|\bin the end,? (it'?s|life is) (all )?about\b"),
    (F, 'bait', r"\b(like|subscribe|follow)\s*(and|&|,)\s*(subscribe|share|follow|comment)\b"
                r"|\b(smash|hit) (that|the) (like|subscribe|follow|bell)( button)?\b"
                r"|\b(comment|let me know|tell me|drop it) (below|down below|in the comments)\b|\bfollow for (more|part)\b"
                r"|\b(watch|stay|stick around) (till|until|to) the end\b|\bdon'?t forget to (like|subscribe|follow|share)\b"
                r"|\bshare (this|it) with (a friend|someone)\b"),
    (W, 'generic-question', r"\bwhat would you do\b|\bwhat do you think\b|\bwould you (do it|try it)\?"),
    # Bahasa Indonesia
    (F, 'opener', r"\bbayangkan (jika|kalau|apabila|kamu|anda|sebuah|dunia|saja)\b"),
    (F, 'opener', r"\bpernah(kah)? (kamu|anda|kalian) (bertanya|berpikir|membayangkan|kepikiran|penasaran)\b"),
    (F, 'opener', r"\btahukah (kamu|anda|kalian)\b"),
    (W, 'opener', r"\b(kamu|anda|kalian) tahu (nggak|gak|tidak|enggak)\b"),
    (F, 'opener', r"\bdi (era|zaman|jaman) (digital|modern|serba|sekarang|globalisasi|teknologi)\b"),
    (F, 'opener', r"\bdi dunia yang (serba|terus)\b|\bseiring (dengan )?(perkembangan|berkembangnya|berjalannya)\b"),
    (F, 'opener', r"\btidak dapat dipungkiri\b|\bsebagaimana (yang )?(kita )?ketahui\b"),
    (F, 'opener', r"\bmari kita (bahas|simak|lihat|kupas|telusuri|mulai|cari tahu)\b|\byuk,? (simak|kita bahas|cari tahu|lihat|kita lihat)\b"),
    (F, 'opener', r"\b(halo|hai|hallo),? (semuanya|guys|teman-teman|sobat|gaes)\b|\bselamat datang (kembali )?di (channel|video)\b"),
    (F, 'opener', r"\btunggu sampai (akhir|habis)\b"),
    (W, 'pivot', r"\btapi,? tunggu (dulu|sebentar)\b|\bnamun,? (ada )?(satu )?hal yang\b|\bsiapa sangka\b"
                 r"|\bternyata oh ternyata\b|\btapi (inilah|ini dia) (masalahnya|yang menarik|faktanya)\b|\bfaktanya\b"
                 r"|\byang mengejutkan(nya)?\b|\bdi luar dugaan\b"),
    (W, 'not-x-but-y', r"\bbukan (hanya|sekadar|sekedar|cuma|cuman) [^.?!]{1,40}?(melainkan|tetapi|tapi|namun)\b"
                       r"|\blebih dari (sekadar|sekedar)\b|\btidak hanya [^.?!]{1,40}? tetapi juga\b"),
    (W, 'inflated', r"\bluar biasa\b|\bmenakjubkan\b|\bmemukau\b|\brevolusioner\b|\binovatif\b|\bmutakhir\b"
                    r"|\btak tertandingi\b|\bspektakuler\b|\bmemegang peran(an)? (yang )?(sangat )?(penting|krusial)\b"
                    r"|\bmemainkan peran\b|\bkrusial\b|\bmengubah (segalanya|permainan)\b|\bsebuah perjalanan\b"
                    r"|\bkunci (sukses|utama|keberhasilan)\b|\bmembuka (pintu|potensi)\b|\bnext level\b"
                    r"|\bsebuah pengingat\b|\bmenjadi bukti nyata\b"),
    (W, 'feeling', r"\b(hidup(nya|mu|ku)?|semuanya|dunia(nya)?) (berubah|tak akan sama|tidak akan pernah sama)( selamanya| lagi)?\b"
                   r"|\bberubah selamanya\b|\brenungkan (itu|hal ini)\b|\bsisanya (adalah )?sejarah\b"),
    (W, 'moral', r"\b(pelajaran|pesan moral|hikmah)(nya)?( dari (cerita|kisah) ini)?\s*(\?|:|adalah\b)|\bpada akhirnya\b"
                 r"|\bkesimpulannya\b|\bsemoga bermanfaat\b"),
    (F, 'bait', r"\bjangan lupa (like|subscribe|follow|share|komen|komentar|tonton)\b|\btulis(kan)? (jawaban(mu)? )?di kolom komentar\b"
                r"|\bkomen(tar)?(in)? (di bawah|di kolom)\b|\b(follow|ikuti) (untuk|buat) (part|bagian|konten|video)\b"
                r"|\b(tonton|simak|lihat) sampai (habis|akhir|selesai)\b|\b(share|bagikan) (ke|kepada) (teman|temanmu)\b"),
    (W, 'generic-question', r"\b(kalau|jika|bagaimana dengan) (kamu|anda|kalian),? (apa yang )?(akan )?(kamu |anda |kalian )?(lakukan|pilih)\b"
                            r"|\bmenurut (kamu|anda|kalian) bagaimana\b"),
]
ID_REGISTER = [
    (W, 'register', r"\bhal tersebut\b|\bmerupakan\b|\badapun\b|\byang mana\b|\bdimana\b|\boleh karena itu\b"
                    r"|\b(perlu|penting untuk) (dicatat|diketahui|diingat)( bahwa)?\b|\bdengan kata lain\b|\bpada dasarnya\b"
                    r"|\bmelakukan (pengecekan|analisis|analisa|perjalanan|pembelian|pengamatan|penelitian|perubahan)\b"
                    r"|\bini adalah (penting|sangat)\b"),
]
NAME_RULES = [
    (W, 'name', r"\b(Alex|Sam|Max|Lily|Emma|Sarah|Jake|Mia)\b"),
    (W, 'name', r"\b(Budi|Andi|Siti|Rina|Ani|Dimas|Rudi)\b"),
]
METAPHOR_RULES = [
    (W, 'metaphor', r"\blight ?bulbs? (above|over|on top of|appears? (above|over)|pops? (up )?(above|over)) ?(his|her|their|the|a|its)? heads?\b"
                    r"|\b(bola )?lampu (menyala |muncul )?di atas kepala"),
    (W, 'metaphor', r"\bgears? (turning |spinning )?(in|inside) (his |her |their |the |a )?(brain|head)s?\b|\bbrain with gears\b"
                    r"|\broda gigi (berputar )?(di|dalam) (otak|kepala)"),
    (W, 'metaphor', r"\brocket (launch(es|ing)?|taking off|blasting off)\b|\broket (meluncur|lepas landas)\b"),
    (W, 'metaphor', r"\b(arrow|graph|chart|line)s? (going|shooting|pointing|trending) up\b|\bupward arrow\b"
                    r"|\b(panah|grafik) (naik|menanjak|ke atas)\b"),
    (W, 'metaphor', r"\b(money|cash|coins|dollar bills) (raining|falling from the sky|flying everywhere)\b|\braining money\b"
                    r"|\bdollar signs? (in|for) (his |her |their |the )?eyes\b|\bhujan (uang|duit)\b"
                    r"|\buang (berhamburan|beterbangan|berjatuhan dari langit)\b"),
    (W, 'metaphor', r"\bpuzzle pieces?\b|\bkepingan puzzle\b|\bhandshake\b|\b(berjabat|jabat) tangan\b"),
    (W, 'metaphor', r"\b(spinning|rotating|glowing) globe\b|\b(globe|bola dunia) berputar\b"),
    (W, 'metaphor', r"\bquestion marks? (above|over|around|floating) (his |her |their |the |a )?heads?\b"
                    r"|\btanda tanya (di atas|di sekitar|melayang)"),
    (W, 'metaphor', r"\b(glowing|neon) (brain|circuits?|circuit board)\b|\bholograms?\b|\bbinary code\b|\bblue particles\b"
                    r"|\b(otak|sirkuit) (bercahaya|menyala)\b"),
    (W, 'metaphor', r"\bchess (piece|pieces|board)\b|\bbidak catur\b|\bhourglass\b|\bjam pasir\b"
                    r"|\brain (on|against|down) (the |a )?window\b|\bhujan di (jendela|kaca)\b|\bmagnifying glass\b|\bkaca pembesar\b"),
]
CLICKBAIT_RULES = [
    (W, 'clickbait', r"\byou won'?t believe\b|\b(insane|shocking|jaw-?dropping|gone wrong)\b|\bwajib (tonton|nonton)\b"
                     r"|\bauto merinding\b|\bbikin (merinding|melongo|kaget)\b|\bfakta mengejutkan\b|\b100% (works|ampuh|berhasil)\b"),
]
PROMPT_SLOP = re.compile(
    r"\b(cinematic|epic|stunning|breathtaking|masterpiece|hyper-?realistic|ultra-?(detailed|realistic|hd)|award-?winning"
    r"|trending on artstation|unreal engine|octane render|8k|highly detailed|best quality|dramatic lighting"
    r"|volumetric lighting|golden hour)\b", re.I)
NEGATION = re.compile(r"\b(no|not|never|avoid|without|negative|don'?t|do not|jangan|tanpa|bukan)\b", re.I)
GENERIC_TAGS = re.compile(r"#(fyp\w*|foryou\w*|viral\w*|trending\w*|xyzbca|explore\w*)\b", re.I)
PLACEHOLDERS = re.compile(r"Replace this with the first line|And this with the last one|Any number said in the script"
                          r"|how it was worked out|a primary source URL")

ID_WORDS = set('yang dan di ini itu dengan untuk tidak ada dari akan sudah bisa karena kamu aku nggak tapi kalau '
               'mau sama juga lagi saja'.split())
EN_WORDS = set('the and of to is you it that in for with your this what can are was be on'.split())


def compile_rules(rules, flags=re.I):
    return [(lvl, cat, re.compile(p, flags)) for lvl, cat, p in rules]


C_SCRIPT, C_ID = compile_rules(SCRIPT_RULES), compile_rules(ID_REGISTER)
C_NAMES, C_METAPHOR = compile_rules(NAME_RULES, 0), compile_rules(METAPHOR_RULES)
C_CLICK = compile_rules(CLICKBAIT_RULES)


def detect_lang(text):
    ws = re.findall(r"[a-zA-Z']+", text.lower())
    return 'id' if sum(w in ID_WORDS for w in ws) > sum(w in EN_WORDS for w in ws) else 'en'


class Report:
    def __init__(self):
        self.items, self.allowed = [], []

    def add(self, level, path, line, cat, text, hint, src_line=''):
        if 'slop-ok' in src_line:
            self.allowed.append((path, cat, text, 'slop-ok on the line'))
            return
        self.items.append({'level': level, 'file': str(path), 'line': line, 'category': cat, 'text': text.strip(),
                           'hint': hint})


def run_rules(rep, rules, text, path, line, src_line=None):
    for lvl, cat, rx in rules:
        for m in rx.finditer(text):
            rep.add(lvl, path, line, cat, m.group(0), HINT[cat], src_line if src_line is not None else text)


def sentences(text):
    return [s.strip() for s in re.split(r'(?<=[.!?…])\s+|\.{3}\s*', text) if s.strip()]


# ------------------------------------------------------------------ narration
def check_voice(rep, path, lines, lang, names=True, spoken=True):
    """lines: [(line_no, text, src_line)] of narration, in order. spoken=False for subtitles: figures, capitals and
    dashes are allowed on screen."""
    whole = ' '.join(t for _, t, _ in lines)
    for n, t, src in lines:
        run_rules(rep, C_SCRIPT + C_CLICK + C_METAPHOR + (C_NAMES if names else []), t, path, n, src)
        if lang == 'id':
            run_rules(rep, C_ID, t, path, n, src)
        for m in (re.finditer(r'—|–| - |;', t) if spoken else ()):
            rep.add(W, path, n, 'voice-punctuation', m.group(0),
                    'written punctuation; TTS reads it unevenly: a full stop or "..."', src)
        for m in EMOJI.finditer(t):
            rep.add(F, path, n, 'voice-punctuation', m.group(0), 'never in the voice text', src)
        for m in (re.finditer(r'\b[A-Z]{4,}\b', t) if spoken else ()):
            rep.add(W, path, n, 'voice-caps', m.group(0),
                    'a cloud voice can drop a capitalised word: quotes in plain case for emphasis', src)
        for m in (re.finditer(r'\d+', t) if spoken else ()):
            rep.add(W, path, n, 'voice-digits', m.group(0), 'spell it as spoken in the voice text; figures are for the screen', src)
        for m in PLACEHOLDERS.finditer(t):
            rep.add(F, path, n, 'placeholder', m.group(0), 'the scaffold text is still here', src)
        for s in sentences(t):
            k = len(s.split())
            if k > 14:
                rep.add(W, path, n, 'long-sentence', s[:60] + ('...' if len(s) > 60 else ''),
                        f'{k} words: 3-9 words, one idea each (story-and-script.md 5)', src)
    if lines:
        first = sentences(lines[0][1])
        if first and len(first[0].split()) > 9:
            rep.add(W, path, lines[0][0], 'hook', first[0][:60],
                    f'the hook is {len(first[0].split())} words: 9 or fewer, a concrete object, number or danger', lines[0][2])
    bangs = whole.count('!')
    if bangs > max(1, len(sentences(whole)) // 4):
        rep.add(W, path, lines[0][0] if lines else 0, 'voice-punctuation', f'{bangs} exclamation marks',
                'excitement comes from the picture and the read, not the punctuation')
    if lang == 'id':
        if re.search(r'\bAnda\b', whole) and re.search(r'\b(kamu|kau|lo|lu|gue|kalian)\b', whole, re.I):
            rep.add(W, path, lines[0][0] if lines else 0, 'register', 'Anda + kamu',
                    'one pronoun for the viewer: kamu for shorts, Anda only for a formal brand film')
        k = len(re.findall(r'\btersebut\b', whole, re.I))
        if k > 1:
            rep.add(W, path, lines[0][0] if lines else 0, 'register', f'"tersebut" x{k}', 'ini/itu, or just the noun')


# ------------------------------------------------------------------ prose: briefs, prompts, captions
def check_prose(rep, path, text, lang):
    tags = re.findall(r'(?<![\w&])#\w+', text)
    for n, line in enumerate(text.splitlines(), 1):
        run_rules(rep, C_SCRIPT + C_CLICK + C_METAPHOR, line, path, n)
        if lang == 'id':
            run_rules(rep, C_ID, line, path, n)
        for m in PROMPT_SLOP.finditer(line):
            if not (re.search(r'negative', line, re.I) or NEGATION.search(line[max(0, m.start() - 40):m.start()])):
                rep.add(W, path, n, 'prompt-slop', m.group(0), HINT['prompt-slop'], line)
        for m in GENERIC_TAGS.finditer(line):
            rep.add(W, path, n, 'clickbait', m.group(0), 'a hashtag that says nothing about the film', line)
        if len(EMOJI.findall(line)) > 3:
            rep.add(W, path, n, 'clickbait', ''.join(EMOJI.findall(line)), 'an emoji wall: one line in plain words', line)
        for m in PLACEHOLDERS.finditer(line):
            rep.add(F, path, n, 'placeholder', m.group(0), 'the scaffold text is still here', line)
    if len(tags) > 5:
        rep.add(W, path, 0, 'clickbait', f'{len(tags)} hashtags', '3-5 specific ones at most')


# ------------------------------------------------------------------ episode.json
def line_of(raw, s):
    for key in (json.dumps(s, ensure_ascii=False)[1:-1], json.dumps(s)[1:-1]):
        i = raw.find(key)
        if i >= 0:
            return raw.count('\n', 0, i) + 1, raw.splitlines()[raw.count('\n', 0, i)]
    return 0, ''


def check_episode(rep, path, lang_arg):
    raw = path.read_text(encoding='utf-8')
    ep = json.loads(raw)
    script = [b.get('text', '') for b in ep.get('script', []) if isinstance(b, dict)]
    lang = lang_arg or ep.get('lang') or detect_lang(' '.join(script))
    lines = []
    for t in script:
        if t:
            n, src = line_of(raw, t)
            lines.append((n, t, src))
    check_voice(rep, path, lines, lang)
    for t in ep.get('title') or []:
        n, src = line_of(raw, t)
        run_rules(rep, C_CLICK, t, path, n, src)
    for s in ep.get('shots', []):
        note = s.get('note', '') if isinstance(s, dict) else ''
        if note:
            n, src = line_of(raw, note)
            run_rules(rep, C_METAPHOR, note, path, n, src)
    for item in ep.get('science', []):
        for v in (item.values() if isinstance(item, dict) else []):
            if isinstance(v, str) and PLACEHOLDERS.search(v):
                n, src = line_of(raw, v)
                rep.add(F, path, n, 'placeholder', v[:40], 'the scaffold text is still here', src)
    check_sound(rep, path, raw, ep)
    return ep.get('slop_ok') or {}


def check_sound(rep, path, raw, ep):
    snd = ep.get('sound') or {}
    clips = snd.get('clips') or {}

    def desc(name):
        v = clips.get(name)
        if isinstance(v, list) and v:
            return f'{name} {v[0]}'
        if isinstance(v, dict):
            return f"{name} {v.get('prompt', '')} {v.get('file', '')}"
        return str(name)

    events = [e for e in snd.get('events') or [] if isinstance(e, list) and len(e) > 1]
    names = [e[1] for e in events]
    names += [r.get('clip') for r in snd.get('repeats') or [] if isinstance(r, dict) and r.get('clip')]
    n0 = next((i + 1 for i, l in enumerate(raw.splitlines()) if '"sound"' in l), 0)

    def count(rx):
        return [n for n in names if re.search(rx, desc(n), re.I)]

    # A whoosh on every cut: with a planned timeline, count the whooshes that land within 3 frames of a cut.
    whoosh = r'whoosh|swoosh|swish|woosh|\btransition\b|\bsweep\b'
    tl_path = path.parent / 'timeline.json'
    try:
        segs = json.loads(tl_path.read_text(encoding='utf-8')).get('segments', []) if tl_path.exists() else []
    except (ValueError, AttributeError):
        segs = []
    if segs:
        fps = ep.get('fps', 30)
        cuts = sorted({s['a'] for s in segs[1:]})
        first = {}
        for s in segs:
            first.setdefault(s['shot'], s['a'])

        def frame(cue):  # f:N, s:X and <shot>+N cues; word cues need words.json and are skipped
            cue = str(cue)
            try:
                if cue.startswith('f:'):
                    return round(float(cue[2:]))
                if cue.startswith('s:'):
                    return round(float(cue[2:]) * fps)
                shot, _, off = cue.partition('+')
                return first[shot] + round(float(off or 0)) if shot in first else None
            except ValueError:
                return None

        on_cut = [e[1] for e in events if re.search(whoosh, desc(e[1]), re.I)
                  and (lambda f: f is not None and any(abs(f - c) <= 3 for c in cuts))(frame(e[0]))]
        if len(on_cut) >= 4 and len(on_cut) >= 0.5 * len(cuts):
            rep.add(W, path, n0, 'sound', f'{len(on_cut)} whooshes on {len(cuts)} cuts',
                    'a cut that is only an edit stays silent; keep whooshes with a cause in the picture')
    else:
        cuts = max(0, len(ep.get('edit') or []) - 1)
        wh = count(whoosh)
        if len(wh) >= 4 and len(wh) >= 0.8 * max(cuts, 1):
            rep.add(W, path, n0, 'sound', f'{len(wh)} whooshes for {cuts} cut' + ('' if cuts == 1 else 's'),
                    'a cut that is only an edit stays silent; keep whooshes with a cause in the picture')
    rs = count(r'\briser\b|build-?up|rising (into|tension|tone|sweep|pitch)|\bupsweep\b|\bwhoosh rising\b')
    if len(rs) > 1:
        rep.add(W, path, n0, 'sound', f'{len(rs)} risers ({", ".join(sorted(set(rs)))})', 'one riser per film; a second halves both')
    bm = count(r'\bboom\b|\bimpact\b|\bbraam\b|\bsting\b')
    if len(bm) > 2:
        rep.add(W, path, n0, 'sound', f'{len(bm)} booms or impacts ({", ".join(sorted(set(bm)))})',
                'one impact for the big reveal; the rest are real contacts')
    for n in sorted(set(count(r'vine boom|record scratch|air ?horn|awkward crickets|crickets after|laugh track|canned laugh|sitcom laugh|\bbruh\b|sad trombone'))):
        rep.add(W, path, line_of(raw, n)[0] or n0, 'sound', n, 'a meme sound standing in for a joke: land it in the picture')
    music = (snd.get('music') or {}).get('clip') if isinstance(snd.get('music'), dict) else None
    for name in {music, 'music'} - {None}:
        v = clips.get(name)
        prompt = v[0] if isinstance(v, list) and v else (v.get('prompt') if isinstance(v, dict) else None)
        if not prompt:
            continue
        ln = line_of(raw, prompt)
        if not re.search(r'\d+\s*bpm', prompt, re.I):
            rep.add(W, path, ln[0], 'music', name, 'a music prompt with no tempo: a plan in numbers (sound-and-music.md 7)', ln[1])
        m = re.search(r'corporate|ukulele|uplifting|inspiring|lo-?fi|epic (trailer|cinematic)|motivational', prompt, re.I)
        if m:
            rep.add(W, path, ln[0], 'music', m.group(0), 'the stock bed: genre, tempo, mode and sections for this film', ln[1])


# ------------------------------------------------------------------ code
def strip_comments(src, ext):
    def blank(m):
        return re.sub(r'[^\n]', ' ', m.group(0))
    src = re.sub(r'/\*.*?\*/', blank, src, flags=re.S)
    if ext in ('.html', '.vue', '.svelte'):
        src = re.sub(r'<!--.*?-->', blank, src, flags=re.S)
    if ext not in ('.css', '.html'):
        src = re.sub(r'(?<![:\'"\\/])//[^\n]*', blank, src)
    return src


def hue_sat(hex_):
    h = hex_.lstrip('#')
    if len(h) in (3, 4):
        h = ''.join(c * 2 for c in h[:3])
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    hh, ll, ss = colorsys.rgb_to_hls(r, g, b)
    return hh * 360, ss, ll


def saturated(hexes):
    return [(h, s) for h, s, l in map(hue_sat, hexes) if s > 0.35 and 0.15 < l < 0.9]


CODE_RULES = [
    (F, 'ui', r"\btransition-all\b|\btransition(-property)?\s*:\s*['\"]?all\b",
     'name the properties: transition-colors, transition-[transform,opacity]'),
    (W, 'ui', r"\banimate-(pulse|ping|bounce)\b|\banimation(-name)?\s*:\s*['\"]?\s*(pulse|ping|bounce|float|shimmer|glow|breathe)\b",
     'a loop only on something that is live'),
    (W, 'ui', r"\bhover:scale-\d+|whileHover=\{\{[^}]*scale|:hover[^{]*\{[^}]*scale\(",
     'hover: a quick colour or surface change; press: scale 0.97-0.98'),
    (W, 'ui', r"\bbg-clip-text\b|background-clip\s*:\s*text|backgroundClip\s*:\s*['\"]text|WebkitBackgroundClip",
     'gradient text: one solid colour'),
    (W, 'ui', r"\bfrom-(purple|violet|indigo|fuchsia)-\d+\b.*\b(via|to)-(blue|sky|cyan|indigo|violet|pink)-\d+"
              r"|\bfrom-(blue|sky|cyan)-\d+\b.*\b(via|to)-(purple|violet|fuchsia|pink)-\d+",
     'the purple-to-blue gradient: one named colour, one light'),
    (W, 'ui', r"\bshadow-(purple|violet|indigo|blue|cyan|fuchsia|pink|emerald|sky)-\d+|drop-shadow-\[0_0_",
     'a coloured glow: a shadow is dark and falls away from the light'),
    (W, 'linear', r"\bEasing\.linear\b|\b(ease|easing|timingFunction|transitionTimingFunction)\s*:\s*['\"]linear['\"]"
                  r"|\bease-linear\b|cubic-bezier\(\s*0\s*,\s*0\s*,\s*1\s*,\s*1\s*\)"
                  r"|\b(transition|animation)(-timing-function)?\s*:[^;{}\n]*\blinear\b",
     'movement needs an ease (motion-principles.md 5); linear only for spins, drifts and progress'),
]
C_CODE = [(lvl, cat, re.compile(p), hint) for lvl, cat, p, hint in CODE_RULES]
FRAME_RX = re.compile(r"\bMath\.random\s*\(|\bDate\.now\s*\(|\bnew Date\s*\(|\bperformance\.now\s*\(")
FRAME_HINTS = re.compile(r"from ['\"]remotion['\"]|engine['\"]|__renderAt|useCurrentFrame|ShotProps")


def check_code(rep, path):
    src = path.read_text(encoding='utf-8', errors='replace')
    ext = path.suffix.lower()
    code = strip_comments(src, ext)
    orig, lines = src.splitlines(), code.splitlines()
    frame = bool(FRAME_HINTS.search(src))
    for n, line in enumerate(lines, 1):
        o = orig[n - 1] if n - 1 < len(orig) else ''
        for lvl, cat, rx, hint in C_CODE:
            m = rx.search(line)
            if m and not (cat == 'linear' and re.search(r'spin|rotat|marquee|loader|progress|ticker|scroll|drift', o, re.I)):
                rep.add(lvl, path, n, cat, m.group(0)[:50], hint, o)
        for g in re.finditer(r'(linear|radial|conic)-gradient\(([^)]*)\)', line):
            sat = saturated(re.findall(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b', g.group(2)))
            if any(250 <= h <= 300 for h, _ in sat) and any(185 <= h < 250 for h, _ in sat):
                rep.add(W, path, n, 'ui', g.group(0)[:50], 'the purple-to-blue gradient: one named colour, one light', o)
        for g in re.finditer(r'(box-?shadow|text-?shadow|drop-shadow|boxShadow|textShadow)[^;\n]*', line, re.I):
            blur = [int(x) for x in re.findall(r'(\d+)px', g.group(0))]
            col = saturated(re.findall(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b', g.group(0)))
            if blur and max(blur) >= 16 and col:
                rep.add(W, path, n, 'ui', g.group(0)[:50], 'a coloured glow: one named light, effects with a cause', o)
        if (re.search(r'\buppercase\b', line) and re.search(r'\btracking-(wide|wider|widest|\[)', line)) or \
           (re.search(r"textTransform\s*:\s*['\"]uppercase", line) and 'letterSpacing' in line):
            rep.add(W, path, n, 'ui', 'uppercase + tracking', 'uppercase tracked labels: sentence case', o)
        for m in EMOJI.finditer(line):
            rep.add(W, path, n, 'ui', m.group(0), 'emoji as an icon: draw it, or use the icon set', o)
        if frame:
            for m in FRAME_RX.finditer(line):
                rep.add(F, path, n, 'determinism', m.group(0),
                        'frames are pure functions of time (law 8): rnd(seed, i), the frame number', o)
    if ext in ('.css', '.scss'):
        for b in re.finditer(r'\{[^{}]*\}', code):
            if re.search(r'text-transform\s*:\s*uppercase', b.group(0)) and re.search(r'letter-spacing\s*:\s*0?\.[1-9]|letter-spacing\s*:\s*[1-9]', b.group(0)):
                n = code.count('\n', 0, b.start()) + 1
                rep.add(W, path, n, 'ui', 'uppercase + letter-spacing', 'uppercase tracked labels: sentence case', orig[n - 1] if n - 1 < len(orig) else '')
    calls = []
    for m in re.finditer(r'\binterpolate\s*\(', code):
        depth, i = 0, m.end() - 1
        while i < len(code):
            depth += {'(': 1, ')': -1}.get(code[i], 0)
            if depth == 0:
                break
            i += 1
        if 'easing' not in code[m.start():i]:
            calls.append(code.count('\n', 0, m.start()) + 1)
    calls = [c for c in calls if 'slop-ok' not in orig[c - 1]]
    if calls:
        rep.add(W, path, calls[0], 'linear', f'{len(calls)} interpolate() without easing (lines {", ".join(map(str, calls[:8]))}'
                + (' ...)' if len(calls) > 8 else ')'), 'linear by default: fine for opacity, colour or a drift; movement needs an ease')


# ------------------------------------------------------------------ srt
def srt_lines(text):
    out = []
    for n, line in enumerate(text.splitlines(), 1):
        s = line.strip()
        if s and not s.isdigit() and '-->' not in s:
            out.append((n, s, line))
    return out


# ------------------------------------------------------------------ main
def targets(paths):
    for p in paths:
        p = pathlib.Path(p)
        if p.is_dir():
            if (p / 'episode.json').exists():
                yield 'episode', p / 'episode.json'
            for q in sorted(p.rglob('*')):
                if any(part in SKIP_DIRS for part in q.relative_to(p).parts):
                    continue
                if q.name == 'episode.json' and q.parent != p:
                    yield 'episode', q
                elif q.is_file() and q.suffix.lower() in CODE_EXT:
                    yield 'code', q
        elif p.name == 'episode.json':
            yield 'episode', p
            for q in sorted(p.parent.glob('*.tsx')):
                yield 'code', q
        elif p.suffix.lower() == '.srt':
            yield 'srt', p
        elif p.suffix.lower() in CODE_EXT:
            yield 'code', p
        elif p.exists():
            yield 'prose', p
        else:
            raise SystemExit(f'No such file or folder: {p}')


def main():
    ap = argparse.ArgumentParser(description='Count anti-slop tells (references/anti-slop.md).')
    ap.add_argument('paths', nargs='+')
    ap.add_argument('--lang', choices=['id', 'en'], help='language of the script (default: episode lang, or detected)')
    ap.add_argument('--voice', action='store_true', help='treat prose files as narration (voice checks too)')
    ap.add_argument('--strict', action='store_true', help='warnings fail too')
    ap.add_argument('--json', action='store_true', help='print the findings as JSON')
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding='utf-8')
    rep, allow, files = Report(), {}, []
    for kind, p in targets(a.paths):
        files.append(p)
        if kind == 'episode':
            allow.update(check_episode(rep, p, a.lang))
        elif kind == 'code':
            check_code(rep, p)
        else:
            text = p.read_text(encoding='utf-8', errors='replace')
            lang = a.lang or detect_lang(text)
            if kind == 'srt':
                check_voice(rep, p, srt_lines(text), lang, names=False, spoken=False)
            elif a.voice:
                check_voice(rep, p, [(n, l, l) for n, l in enumerate(text.splitlines(), 1) if l.strip()], lang)
            else:
                check_prose(rep, p, text, lang)
    kept = []
    for f in rep.items:
        key = next((k for k in allow if k.lower() == f['category'] or k.lower() in f['text'].lower()), None)
        if key:
            rep.allowed.append((f['file'], f['category'], f['text'], allow[key]))
        else:
            kept.append(f)
    nf, nw = sum(f['level'] == F for f in kept), sum(f['level'] == W for f in kept)
    if a.json:
        print(json.dumps({'findings': kept, 'allowed': [dict(zip(('file', 'category', 'text', 'why'), x)) for x in rep.allowed]},
                         indent=1, ensure_ascii=False))
    else:
        last = None
        for f in sorted(kept, key=lambda f: (f['file'], f['line'], f['level'])):
            if f['file'] != last:
                print(f['file'])
                last = f['file']
            print(f"  {f['level']}  {f['line'] or '-':>4}  {f['category']:<17} \"{f['text']}\"  -> {f['hint']}")
        note = ''
        if rep.allowed:
            whys = sorted({f'"{t}": {why}' for _, _, t, why in rep.allowed})
            note = f' ({len(rep.allowed)} allowed: ' + '; '.join(whys[:4]) + (' ...' if len(whys) > 4 else '') + ')'
        if kept:
            print(f'slopcheck: {nf} FAIL, {nw} WARN in {len(files)} file(s){note}')
        else:
            print(f'slopcheck: clean, {len(files)} file(s){note}. Still read it aloud and run the swap test (anti-slop.md 1).')
    sys.exit(1 if nf or (a.strict and nw) else 0)


if __name__ == '__main__':
    main()
