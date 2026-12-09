// Draws every logo option for Tailor AI Consulting and writes the .svg files and options.html beside this file.
// Run: node research/logos/build.mjs
// Every shape is written here by hand. The words are the site's own two typefaces turned into outlines by
// outline.py (type.json), so each .svg is one fixed drawing with no font to load. Change a logo here,
// never in the .svg or .html output.

import { readFileSync, writeFileSync } from 'node:fs';

const here = new URL('.', import.meta.url).pathname;
const TYPE = JSON.parse(readFileSync(`${here}type.json`, 'utf8'));

/* Colours: the site's own (styles.css). Gold is the site's yellow deepened until it shows on cream. */
const GREEN = '#0F4A3A'; const DEEP = '#0B3A2D'; const PAPER = '#F6EEDB'; const YELLOW = '#EEDD8E'; const GOLD = '#96700F';
/* The two colourings every option is drawn in: on the site's green, and on cream paper (invoices, letters). */
const onGreen = { fg: PAPER, accent: YELLOW, soft: 'rgb(246 238 219 / .78)', ground: GREEN, on: 'green' };
const onPaper = { fg: GREEN, accent: GOLD, soft: '#3d5f54', ground: PAPER, on: 'paper' };
const flip = (c) => (c.on === 'green' ? onPaper : onGreen);

const n = (v) => +v.toFixed(2);

/* ---- Words as outlines. `key` names a string in type.json; sizes are in drawing units. ---- */
const inkW = (key, size) => ((TYPE[key].box[2] - TYPE[key].box[0]) * size) / 1000;
/* A word with its ink starting at x (or centred on x, or ending at x), baseline at y. */
function word(key, { x = 0, y = 0, size, fill, anchor = 'start' }) {
  const t = TYPE[key]; const k = size / 1000; const [x0, , x1] = t.box;
  const ox = anchor === 'middle' ? x - ((x0 + x1) / 2) * k : anchor === 'end' ? x - x1 * k : x - x0 * k;
  return `<path transform="translate(${n(ox)} ${n(y)}) scale(${k})" fill="${fill}" d="${t.d}"/>`;
}
/* Some letters of a word, by position, each group in its own colour: [[indexes, fill], ...]. */
function letters(key, { x = 0, y = 0, size, groups }) {
  const t = TYPE[key]; const k = size / 1000;
  return `<g transform="translate(${n(x - t.box[0] * k)} ${n(y)}) scale(${k})">${groups.map(([ix, fill]) => `<path fill="${fill}" d="${ix.map((i) => t.glyphs[i].d).join('')}"/>`).join('')}</g>`;
}
/* A word set round a circle. Top: read left to right over the top, feet to the centre. Foot: read left to
   right under the bottom, heads to the centre. `r` is the radius of the baseline. */
function arcWord(key, { cx, cy, r, size, fill, foot = false }) {
  const t = TYPE[key]; const k = size / 1000; const mid = ((t.box[0] + t.box[2]) / 2) * k;
  return `<g fill="${fill}">${t.glyphs.filter((g) => g.d).map((g) => {
    const s = (g.x + g.adv / 2) * k - mid; const deg = (s / r) * (180 / Math.PI);
    return `<path transform="translate(${cx} ${cy}) rotate(${n(foot ? -deg : deg)}) translate(0 ${foot ? r : -r}) scale(${k}) translate(${n(-(g.x + g.adv / 2))} 0)" d="${g.d}"/>`;
  }).join('')}</g>`;
}

/* ------------------------------------------------------------------------------------
   1. The person in tailor. The name in the site's own serif, lower case. Two things are
   already in the word and the logo only points at them: the letters a and i, and the i
   itself, which is the plainest drawing of a person there is. The a and i take the yellow;
   the i's dot is redrawn rounder and lifted, a head on a body. */
const TL = TYPE['tailor-lc-dotless'];
const I_BOX = TL.glyphs[2].box; // the dotless i
function tailorWord(c, { x = 0, y = 0, size }) {
  const k = size / 1000; const ox = x - TL.box[0] * k;
  const cx = ox + ((I_BOX[0] + I_BOX[2]) / 2 - 4) * k; // the stem's own centre sits a hair left of the serif's
  return `${letters('tailor-lc-dotless', { x, y, size, groups: [[[0, 3, 4, 5], c.fg], [[1, 2], c.accent]] })}
<circle cx="${n(cx)}" cy="${n(y - 690 * k)}" r="${n(64 * k)}" fill="${c.accent}"/>`;
}
const tailorW = (size) => inkW('tailor-lc-dotless', size);

const o1 = {
  id: 'tailor-1-person', name: 'The person in tailor',
  idea: 'Nothing is added to the name. The letters a and i already sit in the middle of the word tailor, and a small i is already the plainest drawing of a person there is: a head on a body. So the a and i take the yellow, and the dot of the i is drawn a little rounder and lifted, a person standing in the middle of the AI. It says the catchphrase without a picture: the person stays in it.',
  type: 'Newsreader, the site’s heading typeface, at its large display cut. “AI Consulting” is Hanken Grotesk, the site’s body typeface. The dot is drawn.',
  barHeight: 34, phoneHeight: 30,
  lockup(c) {
    const size = 230; const w = tailorW(size);
    const subW = inkW('AI CONSULTING wide', 100);
    return { vb: [-50, -215, w + 100, 335], body: `${tailorWord(c, { size })}
${word('AI CONSULTING wide', { x: w / 2 + 2, y: 46, size: (100 * (w - 10)) / subW, fill: c.fg, anchor: 'middle' })}
${word('slogan', { x: w / 2, y: 96, size: 25, fill: c.soft, anchor: 'middle' })}` };
  },
  bar(c) {
    const size = 100; const w = tailorW(size);
    return { vb: [-2, -82, w + 22 + inkW('ai-consulting-sans', 40) + 4, 88], body: `${tailorWord(c, { size })}
${word('ai-consulting-sans', { x: w + 22, y: 0, size: 40, fill: c.soft })}` };
  },
  barPhone(c) {
    const size = 100; const w = tailorW(size);
    return { vb: [-2, -82, w + 4, 88], body: tailorWord(c, { size }) };
  },
  icon(c) {
    const t = TYPE['ai-lc-dotless']; const size = 56; const k = size / 1000; const w = inkW('ai-lc-dotless', size);
    const x = 32 - w / 2; const ib = t.glyphs[1].box; const cx = x - t.box[0] * k + ((ib[0] + ib[2]) / 2 - 4) * k;
    return { body: `<rect width="64" height="64" rx="14" fill="${c.ground}"/>
${word('ai-lc-dotless', { x, y: 49, size, fill: c.fg })}<circle cx="${n(cx)}" cy="${n(49 - 680 * k)}" r="${n(72 * k)}" fill="${c.accent}"/>` };
  },
};

/* ------------------------------------------------------------------------------------
   2. The pair. A keyhole buttonhole is a slit with a round eye at one end, worked all round
   in close stitches and closed with a bar tack: the mark of a hand-made jacket. Stood on its
   end it is a person. Two of them, side by side, are people. Drawn on a 100-unit height;
   the stitches are one heavy line broken into short dashes, so each dash is a stitch lying
   across the edge of the hole. `solid` (small sizes) leaves the stitches out. */
function buttonhole({ h = 100, colour, ground, solid = false, id }) {
  const R = 12.5; // the stitched ring round the eye, to the middle of the stitches
  const top = R + 6.5; const foot = h - 7; const half = 6.4; // slit: half the gap between the two rows of stitches
  const jx = half;
  const sw = 11; // the length of a stitch
  const legs = `M${-jx} ${foot}V${top}M${jx} ${foot}V${top}`;
  const tack = `<path d="M${-jx - 6.5} ${foot + 3}H${jx + 6.5}" stroke="${colour}" stroke-width="6" fill="none"/>`;
  const dash = solid ? '' : ' stroke-dasharray="2.1 0.62"';
  // The two rows of stitches down the slit, then the eye laid over their top with a hair of ground round it.
  return `<path d="${legs}" fill="none" stroke="${colour}" stroke-width="${sw}"${dash}/>${tack}
<circle cx="0" cy="${top}" r="${R + sw / 2 + 1.5}" fill="${ground}"/>
<circle cx="0" cy="${top}" r="${R}" fill="none" stroke="${colour}" stroke-width="${sw}"${dash}/>
<path d="M0 ${top}V${top + R + sw / 2 + 2}" stroke="${ground}" stroke-width="${n(2 * half - sw)}"/>`;
}
/* Two figures: the nearer one a little shorter and in the accent colour. Width 62, height 100. */
function pair(c, { solid = false } = {}) {
  return `<g transform="translate(19 0)">${buttonhole({ colour: c.fg, ground: c.ground, solid })}</g>
<g transform="translate(61 16)">${buttonhole({ h: 84, colour: c.accent, ground: c.ground, solid })}</g>`;
}

const o2 = {
  id: 'tailor-2-pair', name: 'The pair',
  idea: 'A keyhole buttonhole is the mark of a jacket made by hand: a slit with a round eye, worked all the way round in close stitches and closed with a short bar. Stood on its end it is a person. Two of them side by side are two people, which is the business: one person looking after another. Every stitch is drawn.',
  type: 'Newsreader for the name and the catchphrase. The two figures are drawn.',
  barHeight: 38, phoneHeight: 32,
  lockup(c) {
    const size = 74; const w = inkW('Tailor AI Consulting', size);
    return { vb: [-40, -40, 176 + w + 80, 222], body: `<g transform="scale(1.42)">${pair(c)}</g>
${word('Tailor AI Consulting', { x: 176, y: 80, size, fill: c.fg })}
${word('slogan', { x: 178, y: 126, size: 27, fill: c.soft })}` };
  },
  bar(c) {
    const size = 64; const w = inkW('Tailor AI Consulting', size);
    return { vb: [0, 0, 106 + w + 2, 100], body: `${pair(c, { solid: true })}
${word('Tailor AI Consulting', { x: 106, y: 70, size, fill: c.fg })}` };
  },
  icon(c) {
    return { body: `<rect width="64" height="64" rx="14" fill="${c.ground}"/><g transform="translate(14.4 10) scale(0.44)">${pair(c)}</g>` };
  },
  iconSmall(c) {
    return { body: `<rect width="64" height="64" rx="14" fill="${c.ground}"/><g transform="translate(12.8 8) scale(0.48)">${pair(c, { solid: true })}</g>` };
  },
};

/* ------------------------------------------------------------------------------------
   3. The label. A tailor sews one small woven label inside the jacket, out of sight, saying
   who made it and for whom. The logo is that label: one solid piece of cloth with the name
   on it, the two short ends cut with pinking shears (the zigzag that stops cloth fraying)
   and a line of running stitch holding it down. It is drawn in the opposite colours to
   whatever it sits on, as a cream label is on a green lining. */
function pinked(W, H, { tooth = 7, depth = 5 } = {}) {
  const count = Math.round(H / tooth); const t = H / count;
  let d = `M${depth} 0H${W - depth}`;
  for (let i = 0; i < count; i++) d += `L${W} ${n(i * t + t / 2)}L${W - depth} ${n((i + 1) * t)}`;
  d += `H${depth}`;
  for (let i = count - 1; i >= 0; i--) d += `L0 ${n(i * t + t / 2)}L${depth} ${n(i * t)}`;
  return `${d}Z`;
}
const stitchRule = (x, y, w, h, colour, sw = 1.5, dash = '7 4.5') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="none" stroke="${colour}" stroke-width="${sw}" stroke-dasharray="${dash}" stroke-linecap="round"/>`;

function label(c, { slogan = true } = {}) {
  const p = flip(c); // the cloth is c.fg; what is written on it uses the other colouring
  if (!slogan) { // the top bar: the cloth with the whole name on one line
    const size = 60; const w = inkW('Tailor AI Consulting', size); const W = w + 84; const H = 112;
    return { W, H, body: `<path d="${pinked(W, H)}" fill="${c.fg}"/>
${stitchRule(15, 10, W - 30, H - 20, p.fg, 1.8, '7 4.5')}
${word('Tailor AI Consulting', { x: W / 2, y: 74, size, fill: p.fg, anchor: 'middle' })}` };
  }
  const W = 560; const H = 216;
  const nameSize = 104; const nameY = 104;
  const sub = 15.5;
  return { W, H, body: `<path d="${pinked(W, H)}" fill="${c.fg}"/>
${stitchRule(17, 12, W - 34, H - 24, p.fg)}
${word('Tailor', { x: W / 2 - 4, y: nameY, size: nameSize, fill: p.fg, anchor: 'middle' })}
${word('AI CONSULTING', { x: W / 2, y: nameY + 30, size: sub, fill: p.fg, anchor: 'middle' })}
${slogan ? `<path d="M${W / 2 - 150} ${nameY + 50}H${W / 2 + 150}" stroke="${p.fg}" stroke-width="1" opacity=".45"/>
${word('slogan', { x: W / 2, y: nameY + 81, size: 22.5, fill: p.accent === YELLOW ? YELLOW : GOLD, anchor: 'middle' })}` : ''}` };
}
/* The label as a square, for the phone home screen and browser tab: the same cloth, the same
   stitch, the name on two lines. At tab size it is the cloth and its capital T. */
function labelSquare(c, { small = false } = {}) {
  const p = flip(c);
  if (small) return { body: `<rect width="64" height="64" rx="14" fill="${c.fg}"/>${word('T-bold', { x: 32, y: 48, size: 46, fill: p.fg, anchor: 'middle' })}` };
  return { body: `<rect width="64" height="64" rx="14" fill="${c.fg}"/>
${stitchRule(7, 7, 50, 50, p.fg, 0.9, '3.2 2.2').replace('rx="2"', 'rx="8.5"')}
${word('Tailor', { x: 31.7, y: 36.5, size: 15.5, fill: p.fg, anchor: 'middle' })}
${word('AI CONSULTING', { x: 32, y: 43.4, size: 2.9, fill: p.fg, anchor: 'middle' })}` };
}

const o3 = {
  id: 'tailor-3-label', name: 'The label',
  idea: 'A tailor sews one small woven label inside the jacket, out of sight, saying who made it. The logo is that label, one piece rather than a mark beside a name: a strip of cloth with its two short ends cut by pinking shears, the zigzag that stops cloth fraying, held down by a line of running stitch, with the catchphrase where a label names the person it was made for. It is always the opposite colour to what it sits on, the way a cream label sits on a green lining.',
  type: 'Newsreader for the name and the catchphrase, Hanken Grotesk capitals for “AI Consulting”. The cloth and stitching are drawn.',
  barHeight: 46, phoneHeight: 36,
  lockup(c) {
    const l = label(c);
    return { vb: [-40, -30, l.W + 80, l.H + 60], body: l.body };
  },
  bar(c) {
    const l = label(c, { slogan: false });
    return { vb: [0, 0, l.W, l.H], body: l.body };
  },
  icon: (c) => labelSquare(c),
  iconSmall: (c) => labelSquare(c, { small: true }),
};

/* ------------------------------------------------------------------------------------
   4. The fitting. To be measured for a suit you stand with your arms out. That stance is a
   capital T. The mark is a person standing for a fitting, cut out like a piece of cloth and
   stitched just inside its edge, which is how a pattern piece is drawn: the solid outside
   line is where it is cut, the broken inside line is where it is sewn. 100-unit square. */
function fitting(c, { stitched = true, weight = 1 } = {}) {
  const arm = 17 * weight; const body = 19 * weight; const y0 = 31; const x0 = 8; const x1 = 92; const foot = 98;
  const l = 50 - body / 2; const r = 50 + body / 2; const y1 = y0 + arm;
  const shape = `M${x0} ${y0}H${x1}V${y1}H${r}V${foot}H${l}V${y1}H${x0}Z`;
  const i = 4.2; // how far inside the edge the stitching runs
  const seam = `M${x0 + i} ${y0 + i}H${x1 - i}V${y1 - i}H${r - i}V${foot - i}H${l + i}V${y1 - i}H${x0 + i}Z`;
  return `<circle cx="50" cy="13.5" r="${n(10.5 * weight)}" fill="${c.accent}"/>
<path d="${shape}" fill="${c.fg}"/>${stitched ? `<path d="${seam}" fill="none" stroke="${c.ground}" stroke-width="1.3" stroke-dasharray="3.4 2.3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`;
}

const o4 = {
  id: 'tailor-4-fitting', name: 'The fitting',
  idea: 'To be measured for a suit you stand with your arms out, and that stance is a capital T. So the T of Tailor is a person standing for a fitting. It is cut out like a piece of cloth with a line of stitching just inside the edge, which is how a tailor’s pattern is drawn: the outside line is where the cloth is cut, the broken inside line is where it is sewn. The work is fitted to the person, and the person is the mark.',
  type: 'Newsreader for the name and the catchphrase. The figure is drawn.',
  barHeight: 38, phoneHeight: 32,
  lockup(c) {
    const size = 74; const w = inkW('Tailor AI Consulting', size);
    return { vb: [-40, -40, 200 + w + 80, 244], body: `<g transform="scale(1.64)">${fitting(c)}</g>
${word('Tailor AI Consulting', { x: 200, y: 98, size, fill: c.fg })}
${word('slogan', { x: 202, y: 144, size: 27, fill: c.soft })}` };
  },
  bar(c) {
    const size = 64; const w = inkW('Tailor AI Consulting', size);
    return { vb: [4, 0, 108 + w, 100], body: `${fitting(c, { stitched: false })}
${word('Tailor AI Consulting', { x: 110, y: 70, size, fill: c.fg })}` };
  },
  icon(c) {
    return { body: `<rect width="64" height="64" rx="14" fill="${c.ground}"/><g transform="translate(9.5 8.5) scale(0.45)">${fitting(c)}</g>` };
  },
  iconSmall(c) {
    return { body: `<rect width="64" height="64" rx="14" fill="${c.ground}"/><g transform="translate(8 7) scale(0.48)">${fitting(c, { stitched: false, weight: 1.12 })}</g>` };
  },
};

/* ------------------------------------------------------------------------------------
   5. The dart. A dart is the wedge a tailor folds and sews into flat cloth so that it curves
   round a body: the one mark on a pattern that exists only because a person will be inside.
   On the pattern it is two legs meeting at a point, a broken fold line down the middle and a
   drilled dot at the point. That is also a capital A. The name is in capitals with the dart
   standing where the A goes. Drawn on the capital height of the word, 100 units. */
function dart(c, { h = 100, w = 78, weight = 5.2, fold = true }) {
  const apex = 14; // the legs meet below the dot
  const run = w / 2; const rise = h - apex; const hw = (weight * Math.hypot(run, rise)) / rise; // a leg's width along the baseline
  const inner = apex + (hw * rise) / run; // where the two inside edges meet
  return `<path fill="${c.fg}" d="M0 ${h}L${run} ${apex}L${w} ${h}H${n(w - hw)}L${run} ${n(inner)}L${n(hw)} ${h}Z"/>
${fold ? `<path d="M${run} ${n(inner + 9)}V${h}" stroke="${c.fg}" stroke-width="${n(weight * 0.36)}" stroke-dasharray="${n(weight * 1.1)} ${n(weight * 0.8)}" fill="none"/>` : ''}
<circle cx="${run}" cy="7.4" r="7.4" fill="${c.accent}"/>`;
}
/* TAILOR in capitals with the dart for its A. The font's letters are placed one by one so the
   dart can be given the room a capital A takes. Returns markup and width; baseline at y=0. */
function dartWord(c, { size, fold = true }) {
  const t = TYPE.TAILOR; const k = size / 1000; const cap = 752 * k; const track = 90 * k;
  const g = t.glyphs; const dw = cap * 0.86;
  const T = g[0]; const afterT = (T.box[2] - T.box[0]) * k + track * 0.55; // T and A tuck together
  const rest = g[2].box[0]; const restX = afterT + dw + track * 0.8;
  const others = [2, 3, 4, 5].map((i) => g[i].d).join('');
  return {
    w: restX + (g[5].box[2] - rest) * k,
    body: `<path transform="translate(${n(-T.box[0] * k)} 0) scale(${k})" fill="${c.fg}" d="${T.d}"/>
<g transform="translate(${n(afterT)} ${n(-cap)}) scale(${n(cap / 100)})">${dart(c, { w: n((dw / cap) * 100), weight: 8.6, fold })}</g>
<path transform="translate(${n(restX - rest * k)} 0) scale(${k})" fill="${c.fg}" d="${others}"/>`,
  };
}

function dartPair(c, { size, fold, heavy = false }) {
  const key = heavy ? 'T-bold' : 'T'; const T = TYPE[key]; const k = size / 1000; const cap = 752 * k; const dw = cap * 0.86;
  const afterT = (T.box[2] - T.box[0]) * k + 4 * (size / 100);
  return { w: afterT + dw, body: `${word(key, { x: 0, y: 0, size, fill: c.fg })}
<g transform="translate(${n(afterT)} ${n(-cap)}) scale(${n(cap / 100)})">${dart(c, { w: n((dw / cap) * 100), weight: heavy ? 12 : 8.6, fold })}</g>` };
}

const o5 = {
  id: 'tailor-5-dart', name: 'The dart',
  idea: 'A dart is the wedge a tailor folds into flat cloth so that it curves round a body. It is the one mark on a pattern that is only there because a person will be inside. On the pattern it is drawn as two lines meeting at a point, a broken fold line down the middle and a dot at the point. That is also a capital A, and with its dot it is a figure standing. The name is in capitals with the dart where the A goes.',
  type: 'Newsreader capitals, spaced. “AI Consulting” is Hanken Grotesk. The dart is drawn.',
  barHeight: 30, phoneHeight: 26,
  lockup(c) {
    const m = dartWord(c, { size: 150 }); const subW = inkW('AI CONSULTING wide', 100);
    return { vb: [-50, -165, m.w + 100, 290], body: `${m.body}
${word('AI CONSULTING wide', { x: m.w / 2, y: 44, size: (100 * (m.w - 8)) / subW, fill: c.fg, anchor: 'middle' })}
${word('slogan', { x: m.w / 2, y: 92, size: 25, fill: c.soft, anchor: 'middle' })}` };
  },
  bar(c) {
    const m = dartWord(c, { size: 100, fold: false });
    return { vb: [-2, -80, m.w + 26 + inkW('ai-consulting-sans', 40) + 4, 86], body: `${m.body}
${word('ai-consulting-sans', { x: m.w + 26, y: 0, size: 40, fill: c.soft })}` };
  },
  barPhone(c) {
    const m = dartWord(c, { size: 100, fold: false });
    return { vb: [-2, -80, m.w + 4, 86], body: m.body };
  },
  icon(c) { // the first two letters, cut from the wordmark
    const m = dartPair(c, { size: 37, fold: true });
    return { body: `<rect width="64" height="64" rx="14" fill="${c.ground}"/><g transform="translate(${n(32 - m.w / 2)} 46.5)">${m.body}</g>` };
  },
  iconSmall(c) {
    const m = dartPair(c, { size: 40, fold: false, heavy: true });
    return { body: `<rect width="64" height="64" rx="14" fill="${c.ground}"/><g transform="translate(${n(32 - m.w / 2)} 47.5)">${m.body}</g>` };
  },
};

const OPTIONS = [o1, o2, o3, o4, o5];

/* ---- Files ---- */
function svgMarkup({ vb, defs = '', body }, { title, standalone = false, attrs = '' } = {}) {
  const head = standalone ? `<?xml version="1.0" encoding="UTF-8"?>\n` : '';
  return `${head}<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(n).join(' ')}" role="img"${attrs}>${title ? `<title>${title}</title>` : ''}${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
}
const iconDrawing = (opt, c, small) => ({ vb: [0, 0, 64, 64], ...(small && opt.iconSmall ? opt.iconSmall(c) : opt.icon(c)) });

for (const opt of OPTIONS) {
  const title = `Tailor AI Consulting: ${opt.name.toLowerCase()}`;
  writeFileSync(`${here}${opt.id}-on-green.svg`, svgMarkup(opt.lockup(onGreen), { title, standalone: true }));
  writeFileSync(`${here}${opt.id}-on-paper.svg`, svgMarkup(opt.lockup(onPaper), { title, standalone: true }));
  writeFileSync(`${here}${opt.id}-bar.svg`, svgMarkup(opt.bar(onGreen), { title: `${title}, for the top bar`, standalone: true }));
  writeFileSync(`${here}${opt.id}-icon.svg`, svgMarkup(iconDrawing(opt, onGreen, false), { title: `${title}, square`, standalone: true }));
  if (opt.iconSmall) writeFileSync(`${here}${opt.id}-icon-small.svg`, svgMarkup(iconDrawing(opt, onGreen, true), { title: `${title}, browser tab`, standalone: true }));
}

/* ---- The page ---- */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const NAV = ['Services', 'How it works', 'Pricing', 'About'];

function card(opt, i) {
  const lock = (c) => svgMarkup(opt.lockup(c), { title: `Tailor AI Consulting, ${opt.name.toLowerCase()}` });
  const bar = (h, phone) => svgMarkup(phone && opt.barPhone ? opt.barPhone(onGreen) : opt.bar(onGreen), { attrs: ` aria-hidden="true" style="height:${h}px"` });
  const icon = (px, small) => svgMarkup(iconDrawing(opt, onGreen, small), { attrs: ` aria-hidden="true" width="${px}" height="${px}"` });
  return `
    <article class="option${opt.id === 'tailor-5-dart' ? ' is-pick' : ''}" id="${opt.id}">
      <h2><span class="num">Option ${i + 1}</span> ${esc(opt.name)}${opt.id === 'tailor-5-dart' ? ' <span class="pick">Chosen</span>' : ''}</h2>
      <p class="idea">${esc(opt.idea)}</p>
      <div class="views">
        <figure class="view view-large" style="background:${GREEN}">
          <div class="stage">${lock(onGreen)}</div>
          <figcaption>Large, on the site’s green</figcaption>
        </figure>
        <figure class="view view-icons">
          <div class="icons">
            <div class="icon"><span class="tile tile-180">${icon(180, false)}</span><span>Phone home screen, 180 pixels</span></div>
            <div class="icon"><span class="tile tile-32">${icon(32, true)}</span><span>Browser tab, 32 pixels</span>
              <span class="tab"><span class="tile tile-16">${icon(16, true)}</span>Tailor AI Consulting</span><span>and at 16, as a tab shows it</span></div>
          </div>
        </figure>
        <figure class="view view-bar">
          <div class="bar">
            ${bar(opt.barHeight)}
            <span class="bar-nav">${NAV.map((t) => `<span>${t}</span>`).join('')}</span>
            <span class="bar-btn">Send me a message</span>
          </div>
          <figcaption>In the top bar of the site, ${opt.barHeight} pixels tall</figcaption>
        </figure>
        <figure class="view view-phone">
          <div class="bar bar-phone">
            ${bar(opt.phoneHeight, true)}
            <span class="bar-btn">Contact</span>
          </div>
          <figcaption>The same bar on a phone</figcaption>
        </figure>
        <figure class="view view-paper" style="background:${PAPER}">
          <div class="stage">${lock(onPaper)}</div>
          <figcaption>On cream paper: an invoice, a quote, a letter</figcaption>
        </figure>
      </div>
      <p class="type"><strong>Typeface:</strong> ${esc(opt.type)}</p>
    </article>`;
}

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Logo options: Tailor AI Consulting</title>
<style>
  @font-face { font-family: 'Hanken Grotesk'; font-weight: 400 600; src: url(../../vendor/fonts/hanken-grotesk-latin.woff2) format('woff2'); }
  :root { --ink: #1c2420; --muted: #5a645f; --line: rgb(28 36 32 / 0.14); --paper: #f3f1ec; --card: #ffffff; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--ink); font: 400 1rem/1.55 'Hanken Grotesk', system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
  .wrap { max-width: 1240px; margin: 0 auto; padding: 0 24px 72px; }
  h1, h2, p, figure { margin: 0; }
  .intro { padding: 56px 0 8px; max-width: 46rem; }
  h1 { font-size: clamp(1.75rem, 3.4vw, 2.5rem); font-weight: 600; letter-spacing: -0.03em; line-height: 1.12; }
  .intro p { margin-top: 14px; color: var(--muted); font-size: 1.0625rem; }
  .option { margin-top: 28px; padding: 28px; background: var(--card); border: 1px solid var(--line); border-radius: 10px; }
  .option.is-pick { border-color: var(--ink); box-shadow: 0 0 0 1px var(--ink); }
  .pick { font-size: 0.875rem; font-weight: 600; padding: 3px 10px; border-radius: 4px; background: var(--ink); color: #fff; margin-left: 10px; vertical-align: 2px; letter-spacing: 0; }
  h2 { font-size: 1.375rem; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2; }
  .num { font-weight: 400; color: var(--muted); margin-right: 6px; }
  .idea { margin-top: 10px; max-width: 52rem; }
  .type { margin-top: 18px; font-size: 0.9375rem; color: var(--muted); }
  .type strong { font-weight: 600; color: var(--ink); }
  .views { margin-top: 22px; display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 14px; }
  .view { min-width: 0; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; display: flex; flex-direction: column; background: #fff; }
  .view figcaption { margin-top: auto; padding: 8px 14px; font-size: 0.8125rem; color: var(--muted); background: #fff; border-top: 1px solid var(--line); }
  .stage { flex: 1; display: flex; align-items: center; justify-content: center; padding: 28px; min-height: 250px; }
  .stage > svg { display: block; width: 100%; height: auto; max-height: 300px; }
  .view-icons { background: var(--paper); }
  .icons { display: flex; align-items: center; justify-content: center; gap: 36px; padding: 28px 20px; flex: 1; flex-wrap: wrap; }
  .icon { display: flex; flex-direction: column; align-items: center; gap: 10px; font-size: 0.8125rem; color: var(--muted); text-align: center; }
  .tile { display: block; overflow: hidden; }
  .tile svg { display: block; }
  .tile-180 { width: 180px; height: 180px; border-radius: 40px; box-shadow: 0 10px 24px rgb(0 0 0 / 0.16); }
  .tile-32 { width: 32px; height: 32px; }
  .tile-16 { width: 16px; height: 16px; }
  .tab { display: inline-flex; align-items: center; gap: 8px; margin-top: 14px; padding: 7px 28px 7px 10px; background: #fff; border: 1px solid var(--line); border-bottom: 0; border-radius: 8px 8px 0 0; font-size: 0.75rem; color: var(--ink); }
  .view-bar { grid-column: 1 / -1; }
  .view-phone { max-width: 390px; align-self: start; }
  .view-paper .stage { min-height: 200px; }
  .view-paper .stage > svg { max-height: 190px; }
  .bar { display: flex; align-items: center; gap: 30px; height: 76px; padding: 0 28px; background: ${GREEN}; color: ${PAPER}; }
  .bar > svg:first-child { display: block; width: auto; flex: none; }
  .bar-nav { display: flex; gap: 28px; margin-left: auto; font-size: 0.9375rem; white-space: nowrap; overflow: hidden; }
  .bar-btn { flex: none; padding: 9px 18px; border-radius: 999px; background: ${YELLOW}; color: ${GREEN}; font-size: 0.9375rem; font-weight: 500; white-space: nowrap; }
  .bar-phone { height: 64px; padding: 0 16px; justify-content: space-between; }
  .notes { padding-top: 48px; max-width: 46rem; }
  .notes li { margin-top: 8px; }
  .notes ul { padding-left: 1.1em; margin: 12px 0 0; }
  @media (max-width: 900px) {
    .views { grid-template-columns: minmax(0, 1fr); }
    .bar-nav, .bar .bar-btn { display: none; }
    .bar-phone .bar-btn { display: block; }
  }
  @media (max-width: 520px) {
    .wrap { padding: 0 16px 56px; }
    .option { padding: 18px; }
    .stage { padding: 18px 12px; min-height: 0; }
  }
</style>
</head>
<body>
<main class="wrap">
  <section class="intro">
    <h1>Logo options for Tailor AI Consulting</h1>
    <p>Five ideas, each built from something a tailor really does and each with a person in it, because the catchphrase is “I keep people in the people business.” Every option is shown the ways it will be used: large on the site’s green, in the top bar, in that bar on a phone, as the small square a browser tab and a phone home screen use, and on cream paper for an invoice or a quote.</p>
  </section>
  ${OPTIONS.map(card).join('')}
  <section class="notes">
    <h2>Before one is used</h2>
    <ul>
      <li>Every logo here is a finished drawing. The words were turned from the site’s two typefaces into shapes, so the files look the same on any computer and need no font.</li>
      <li>Both typefaces, Newsreader and Hanken Grotesk, are open-licence and free to use in a logo.</li>
      <li>The green, cream and yellow are the site’s own. The gold on cream paper is that yellow deepened until it shows.</li>
    </ul>
  </section>
</main>
</body>
</html>
`;
writeFileSync(`${here}options.html`, page);
console.log(`wrote ${OPTIONS.length} options`);

/* ---- The chosen logo, written for the site ----
   John chose the dart (2026-12-09). tools/build-pages.mjs puts tools/logo.html in every page's top bar;
   it takes the page's own colours (the words follow the link's colour, the dot is the site's yellow).
   favicon.svg is the browser-tab square. After changing the logo, run tools/build-pages.mjs, and take
   apple-touch-icon.png and favicon.ico again (the two commands are in AGENTS.md). */
const CHOSEN = o5;
const onSite = { fg: 'currentColor', accent: 'var(--yellow)', soft: 'var(--fg-2)', ground: 'var(--green)', on: 'green' };
writeFileSync(`${here}../../tools/logo.html`, svgMarkup(CHOSEN.bar(onSite), { attrs: ' class="logo" aria-hidden="true" focusable="false"' }).replace(' role="img"', '') + '\n');
writeFileSync(`${here}../../favicon.svg`, svgMarkup(iconDrawing(CHOSEN, onGreen, true), { title: 'Tailor AI Consulting', standalone: true }));
console.log('on the site:', CHOSEN.id);
