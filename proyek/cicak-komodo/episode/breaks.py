"""Subtitle line breaks for cicak-komodo, as in naskah-dan-storyboard.md §8. Run after voice_local.py (which rewrites
words.json). The engine starts a new subtitle line after a word whose punctuation holds an em dash once the line is
half full, and never shows the dash, so the hint is invisible:
    python3 breaks.py <studio>/src/episodes/cicak-komodo/words.json
"""
import json, sys

AFTER = [('cicak', 2), ('menempel', 1), ('kulitnya', 1)]  # (word, which occurrence)
path = sys.argv[1]
words = json.load(open(path, encoding='utf-8'))
for w in words:
    w['p'] = w.get('p', '').replace('—', '')
for word, nth in AFTER:
    hits = [w for w in words if w['w'] == word]
    hits[nth - 1]['p'] += '—'
json.dump(words, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('breaks after', ', '.join(f'{w}#{n}' for w, n in AFTER))
