"""Writes the font of the Chinese version: vendor/fonts/zcool-kuaile.woff2 with only the characters that the slides use, and zcool-kuaile.txt with this list.

The Chinese characters come from js/lang-cn.js, the names from js/engine.js. Run it again after a new translation; tools/check_deck.mjs
says when characters are missing. The complete font (ZCOOL KuaiLe, 1.5 MB) is not in the repository:
https://github.com/google/fonts/tree/main/ofl/zcoolkuaile
The font has one weight, and it is so heavy that the gaps in 集 or 重 close on a slide. So every outline is drawn THIN units (of 1000)
further inside; the width of the characters stays. css/gb.css uses the file for bold text too, otherwise the browser makes it bolder.
Needs fonttools, brotli and skia-pathops. Run: python3 tools/chinese_font.py ZCOOLKuaiLe-Regular.ttf
"""
import sys
from pathlib import Path
import pathops
from fontTools import subset
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

WEB = Path(__file__).resolve().parent.parent
FONTS = WEB / 'vendor' / 'fonts'
THIN = 4


def thinner(font):
    glyphs, outlines, widths = font.getGlyphSet(), font['glyf'], font['hmtx']
    for name in font.getGlyphOrder():
        if not outlines[name].numberOfContours:
            continue
        shape = pathops.Path()
        glyphs[name].draw(shape.getPen(glyphSet=glyphs))
        shape.simplify(fix_winding=True)
        edge = pathops.Path(shape)
        edge.stroke(2 * THIN, pathops.LineCap.BUTT_CAP, pathops.LineJoin.MITER_JOIN, 4)
        inside = pathops.op(shape, edge, pathops.PathOp.DIFFERENCE)
        inside.convertConicsToQuads()
        inside.simplify(fix_winding=True)
        pen = TTGlyphPen(None)
        inside.draw(Cu2QuPen(pen, 1.0))
        outlines[name] = pen.glyph()
        outlines[name].recalcBounds(outlines)
        widths[name] = (widths[name][0], outlines[name].xMin)


text = ''.join((WEB / 'js' / name).read_text(encoding='utf-8') for name in ('lang-cn.js', 'engine.js'))
chars = ''.join(sorted({c for c in text if '\u3000' <= c <= '\u9fff' or '\uff00' <= c <= '\uffef'}))
font = TTFont(sys.argv[1])
missing = [c for c in chars if ord(c) not in font.getBestCmap()]
if missing:
    sys.exit('The font has no ' + ' '.join(missing))
cut = subset.Subsetter(subset.Options(layout_features=[], flavor='woff2', hinting=False))
cut.populate(text=chars)
cut.subset(font)
thinner(font)
font.flavor = 'woff2'
font.save(FONTS / 'zcool-kuaile.woff2')
(FONTS / 'zcool-kuaile.txt').write_text(chars + '\n', encoding='utf-8')
print(len(chars), 'characters,', (FONTS / 'zcool-kuaile.woff2').stat().st_size, 'bytes')
