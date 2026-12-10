// Draws og.png, the 1200 by 630 picture shown when any page is shared (Facebook, LinkedIn, texts, X).
// It is the logo, the headline and the catchphrase, in the site's own colours and typefaces.
// Run after the logo or the headline changes: node tools/build-og.mjs (needs chromium). Commit og.png.
import { writeFileSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root = new URL('../', import.meta.url);
const logo = readFileSync(new URL('logo.html', import.meta.url), 'utf8').trim();
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: 'Newsreader'; font-weight: 300 500; src: url(vendor/fonts/newsreader-latin.woff2) format('woff2'); }
@font-face { font-family: 'Hanken Grotesk'; font-weight: 400 600; src: url(vendor/fonts/hanken-grotesk-latin.woff2) format('woff2'); }
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
:root { --yellow: #EEDD8E; --fg-2: rgb(246 238 219 / .78); }
body { box-sizing: border-box; padding: 72px 80px; background: #0F4A3A; color: #F6EEDB; display: flex; flex-direction: column; justify-content: space-between; }
.logo { height: 44px; width: auto; display: block; align-self: flex-start; }
h1 { margin: 0; font: 400 66px/1.08 'Newsreader', serif; letter-spacing: -.015em; max-width: 15em; }
p { margin: 0; display: flex; justify-content: space-between; align-items: center; font: 400 26px/1 'Hanken Grotesk', sans-serif; color: rgb(246 238 219 / .78); }
b { font-weight: 500; color: #0F4A3A; background: #EEDD8E; padding: 14px 26px; border-radius: 999px; }
</style>
${logo}
<h1>I find the work your business still does by hand, and build AI to do&nbsp;it.</h1>
<p>I keep people in the people business. <b>Free first hour</b></p>`;
const tmp = new URL('og-source.html', root);
writeFileSync(tmp, html);
try {
  execFileSync('chromium', ['--headless=new', '--hide-scrollbars', '--window-size=1200,630', '--virtual-time-budget=3000',
    '--screenshot=' + new URL('og.png', root).pathname, tmp.href], { stdio: 'ignore' });
} finally { rmSync(tmp); }
console.log('wrote og.png');
