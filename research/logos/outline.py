"""Turns the words in the logos into drawn outlines, so every .svg stands on its own with no font to load.
Reads the site's two typefaces from vendor/fonts, sets each string in `WORDS` (weight, optical size,
letter spacing) with HarfBuzz, and writes type.json for build.mjs: one outline per string, its width and
the box its ink fills, in units of 1000 to the font size. Needs: pip install fonttools brotli uharfbuzz.
Run: python research/logos/outline.py   (only after changing WORDS)"""
import io, json, os
import uharfbuzz as hb
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = {'serif': 'newsreader-latin.woff2', 'sans': 'hanken-grotesk-latin.woff2'}

# key: (font, text, weight, optical size or None, letter spacing in 1/1000 of the size)
WORDS = {
    'tailor-lc': ('serif', 'tailor', 420, 72, 0),
    'tailor-lc-dotless': ('serif', 'taılor', 420, 72, 0),
    'Tailor': ('serif', 'Tailor', 420, 72, 0),
    'TAILOR': ('serif', 'TAILOR', 400, 72, 90),
    'TAILOR-440-48': ('serif', 'TAILOR', 440, 48, 95),  # the chosen logo: a touch sturdier, so it holds at top-bar size
    'TA-560-40': ('serif', 'TA', 560, 40, 0),
    'TA-620-24': ('serif', 'TA', 620, 24, 0),
    'T': ('serif', 'T', 420, 72, 0),
    'T-bold': ('serif', 'T', 560, 40, 0),
    'ai-lc-dotless': ('serif', 'aı', 440, 72, 0),
    'Tailor AI Consulting': ('serif', 'Tailor AI Consulting', 420, 60, 0),
    'ai-consulting-sans': ('sans', 'AI Consulting', 500, None, 20),
    'AI CONSULTING': ('sans', 'AI CONSULTING', 550, None, 260),
    'AI CONSULTING wide': ('sans', 'AI CONSULTING', 430, None, 620),
    'TAILOR AI CONSULTING': ('sans', 'TAILOR AI CONSULTING', 600, None, 220),
    'TAILOR AI CONSULTING serif': ('serif', 'TAILOR AI CONSULTING', 440, 30, 140),
    'slogan': ('serif', 'I keep people in the people business.', 400, 24, 0),
    'SLOGAN': ('sans', 'I KEEP PEOPLE IN THE PEOPLE BUSINESS', 600, None, 200),
    'MADE TO MEASURE': ('sans', 'MADE TO MEASURE', 600, None, 240),
    'consulting-lc': ('sans', 'consulting', 450, None, 30),
    'AI': ('sans', 'AI', 600, None, 60),
}

def ttf_bytes(name):
    f = TTFont(os.path.join(HERE, '..', '..', 'vendor', 'fonts', name)); f.flavor = None
    b = io.BytesIO(); f.save(b); return b.getvalue()

faces = {k: hb.Face(ttf_bytes(v)) for k, v in FONTS.items()}

def outline(font_key, text, wght, opsz, track):
    font = hb.Font(faces[font_key]); upm = faces[font_key].upem; s = 1000 / upm
    font.set_variations({'wght': wght, **({'opsz': opsz} if opsz else {})})
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font, buf, {'kern': True, 'liga': False})
    x = 0; glyphs = []; box = [1e9, 1e9, -1e9, -1e9]
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        cmds = []; pts = []
        ox = x + pos.x_offset * s; oy = pos.y_offset * s
        P = lambda px, py: (round(ox + px * s, 2), round(-(oy + py * s), 2))
        def add(c, *xy):
            q = [P(*p) for p in xy]; pts.extend(q); cmds.append(c + ' '.join(f'{a} {b}' for a, b in q))
        font.draw_glyph(info.codepoint, _funcs(add, cmds))
        gb = [1e9, 1e9, -1e9, -1e9]
        for px, py in pts:  # control points bound the ink closely enough for these faces
            gb = [min(gb[0], px), min(gb[1], py), max(gb[2], px), max(gb[3], py)]
        if pts: box = [min(box[0], gb[0]), min(box[1], gb[1]), max(box[2], gb[2]), max(box[3], gb[3])]
        glyphs.append({'x': round(x, 2), 'adv': round(pos.x_advance * s, 2), 'box': gb if pts else None, 'd': ''.join(cmds)})
        x += pos.x_advance * s + track
    x -= track
    return {'d': ''.join(g['d'] for g in glyphs), 'w': round(x, 2), 'box': [round(v, 2) for v in box], 'glyphs': glyphs}

def _funcs(add, cmds):
    f = hb.DrawFuncs()
    f.set_move_to_func(lambda x, y, _: add('M', (x, y)))
    f.set_line_to_func(lambda x, y, _: add('L', (x, y)))
    f.set_quadratic_to_func(lambda cx, cy, x, y, _: add('Q', (cx, cy), (x, y)))
    f.set_cubic_to_func(lambda c1x, c1y, c2x, c2y, x, y, _: add('C', (c1x, c1y), (c2x, c2y), (x, y)))
    f.set_close_path_func(lambda _: cmds.append('Z'))
    return f

out = {k: outline(*v) for k, v in WORDS.items()}
json.dump(out, open(os.path.join(HERE, 'type.json'), 'w'), separators=(',', ':'))
print(len(out), 'strings', os.path.getsize(os.path.join(HERE, 'type.json')), 'bytes')
for g in out['tailor-lc-dotless']['glyphs'] + out['tailor-lc']['glyphs'][2:3]: print(g['x'], g['adv'], g['box'])
