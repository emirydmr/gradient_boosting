"""Writes vendor/fonts/zilla-slab-digits-{400,700}.woff2: only the digits and the percent sign of Zilla Slab, all of one height.

Zilla Slab has these digits as the feature `lnum`, but only for Latin text. A browser reads "−152" or "22 → 7" as mathematics and then ignores
the feature. In these small files the even digits are the normal ones. Slides that need them are listed in css/gb.css.
Needs fonttools and brotli. Run: python3 tools/even_digits.py
"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

FONTS = Path(__file__).resolve().parent.parent / 'vendor' / 'fonts'
CHARS = '0123456789%'

for weight in (400, 700):
    font = TTFont(FONTS / f'zilla-slab-{weight}.woff2')
    gsub, even = font['GSUB'].table, {}
    for record in gsub.FeatureList.FeatureRecord:
        if record.FeatureTag == 'lnum':
            for index in record.Feature.LookupListIndex:
                for table in gsub.LookupList.Lookup[index].SubTable:
                    even.update(getattr(table, 'ExtSubTable', table).mapping)
    for table in font['cmap'].tables:
        if table.isUnicode():
            for char in CHARS:
                table.cmap[ord(char)] = even.get(table.cmap[ord(char)], table.cmap[ord(char)])   # tables may share one mapping
    options = subset.Options(layout_features=['kern'], flavor='woff2')
    cut = subset.Subsetter(options)
    cut.populate(text=CHARS)
    cut.subset(font)
    for record in font['name'].names:
        if record.nameID in (1, 3, 4, 6, 16):
            record.string = 'ZillaSlabDigits' if record.nameID == 6 else 'Zilla Slab Digits'
    font.flavor = 'woff2'
    out = FONTS / f'zilla-slab-digits-{weight}.woff2'
    font.save(out)
    print(out.name, out.stat().st_size, 'bytes')
