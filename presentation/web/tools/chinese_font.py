"""Writes the font of the Chinese version: vendor/fonts/zcool-kuaile.woff2 with only the characters that the slides use, and zcool-kuaile.txt with this list.

The Chinese characters come from js/lang-cn.js, the names from js/engine.js. Run it again after a new translation; tools/check_deck.mjs
says when characters are missing. The complete font (ZCOOL KuaiLe, 1.5 MB) is not in the repository:
https://github.com/google/fonts/tree/main/ofl/zcoolkuaile
Needs fonttools and brotli. Run: python3 tools/chinese_font.py ZCOOLKuaiLe-Regular.ttf
"""
import sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

WEB = Path(__file__).resolve().parent.parent
FONTS = WEB / 'vendor' / 'fonts'

text = ''.join((WEB / 'js' / name).read_text(encoding='utf-8') for name in ('lang-cn.js', 'engine.js'))
chars = ''.join(sorted({c for c in text if '\u3000' <= c <= '\u9fff' or '\uff00' <= c <= '\uffef'}))
font = TTFont(sys.argv[1])
missing = [c for c in chars if ord(c) not in font.getBestCmap()]
if missing:
    sys.exit('The font has no ' + ' '.join(missing))
cut = subset.Subsetter(subset.Options(layout_features=[], flavor='woff2', hinting=False))
cut.populate(text=chars)
cut.subset(font)
font.flavor = 'woff2'
font.save(FONTS / 'zcool-kuaile.woff2')
(FONTS / 'zcool-kuaile.txt').write_text(chars + '\n', encoding='utf-8')
print(len(chars), 'characters,', (FONTS / 'zcool-kuaile.woff2').stat().st_size, 'bytes')
