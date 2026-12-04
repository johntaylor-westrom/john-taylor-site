// Builds /intake/: John's private interview guide. The text is encrypted here with the passphrase in
// private/passphrase.txt, and only the scrambled copy is published. The readable source stays in
// private/ (never committed; this repo is public).
// Run: node tools/build-intake.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';
import { page } from './build-pages.mjs';
const root = new URL('../', import.meta.url);
// One private page, several notes. The scoring sheet in the interview keeps its table; tables and
// links in the other notes are flattened to plain lines.
const read = (f) => existsSync(new URL('private/' + f, root)) ? readFileSync(new URL('private/' + f, root), 'utf8') : '';
const flatten = (t) => t.split('\n').filter(l => !/^\|[\s|:-]+\|$/.test(l)).map(l => l.startsWith('|') ? '- ' + l.split('|').slice(1, -1).map(c => c.trim()).filter(Boolean).join(': ') : l).join('\n');
const extra = [['Notes from the AI consultant video', 'video-notes.md'], ['What Stripe can do', 'stripe-guide.md']]
  .map(([t, f]) => [t, read(f)]).filter(([, body]) => body).map(([t, body]) => `\n\n---\n\n# ${t}\n\n` + flatten(body).replace(/^# .*$/m, ''));
const md = readFileSync(new URL('private/intake.md', root), 'utf8') + extra.join('');
const pass = readFileSync(new URL('private/passphrase.txt', root), 'utf8').trim();

// Just enough Markdown for this one document.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/(^|[\s(])(https:\/\/[^\s)<]+)/g, '$1<a href="$2">$2</a>');
let html = '', list = null, table = false;
const close = () => { if (list) { html += `</${list}>`; list = null; } if (table) { html += '</tbody></table></div>'; table = false; } };
for (const line of md.split('\n')) {
  let m;
  if ((m = line.match(/^(#{1,3}) (.+)/))) { close(); const n = Math.min(m[1].length + 1, 3); html += `<h${n}>${inline(m[2])}</h${n}>`; }
  else if ((m = line.match(/^\d+\. (.+)/))) { if (list !== 'ol') { close(); html += '<ol>'; list = 'ol'; } html += `<li>${inline(m[1])}</li>`; }
  else if ((m = line.match(/^- \[ \] (.+)/))) { if (list !== 'ul') { close(); html += '<ul class="checks">'; list = 'ul'; } html += `<li><label><input type="checkbox"> <span>${inline(m[1])}</span></label></li>`; }
  else if ((m = line.match(/^- (.+)/))) { if (list !== 'ul') { close(); html += '<ul>'; list = 'ul'; } html += `<li>${inline(m[1])}</li>`; }
  else if (line.startsWith('|')) {
    const cells = line.split('|').slice(1, -1).map(c => c.trim());
    if (cells.every(c => /^-+$/.test(c))) continue;
    if (!table) { close(); html += `<div class="sheet"><table><thead><tr>${cells.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>`; table = true;
      for (let r = 1; r <= 6; r++) html += `<tr>${cells.map((c, i) => i === 0 ? `<td>${r}</td>` : '<td contenteditable="true"></td>').join('')}</tr>`; }
  }
  else if (line.trim() === '' || line.trim() === '---') close();
  else { close(); html += `<p>${inline(line)}</p>`; }
}
close();

const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
const ITER = 600000;
const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(html)));
const b64 = (u) => Buffer.from(u).toString('base64');

const main = `    <section class="page" aria-labelledby="page-heading">
      <div>
        <h1 id="page-heading">Private page</h1>
        <p id="gate-note">This page is for John only. Enter the passphrase to open it.</p>
        <form id="gate" class="gate">
          <label for="pass">Passphrase</label>
          <div class="gate-row">
            <input id="pass" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required>
            <button class="btn btn-yellow" type="submit">Unlock</button>
          </div>
          <p id="gate-error" role="alert" hidden>That passphrase did not open the page. Check it and try again.</p>
        </form>
      </div>
    </section>
    <section class="band" id="vault" hidden><div class="prose" id="vault-body"></div></section>
    <script>
    (() => {
      const D = { s: '${b64(salt)}', i: '${b64(iv)}', n: ${ITER}, c: '${b64(ct)}' };
      const bytes = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
      const form = document.getElementById('gate'), err = document.getElementById('gate-error');
      async function open(pass) {
        const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
        const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bytes(D.s), iterations: D.n, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(D.i) }, key, bytes(D.c));
        document.getElementById('vault-body').innerHTML = new TextDecoder().decode(plain);
        document.getElementById('vault').hidden = false;
        form.hidden = true; document.getElementById('gate-note').hidden = true;
        document.getElementById('page-heading').textContent = 'Private notes';
        try { sessionStorage.setItem('intake-pass', pass); } catch {}
      }
      form.addEventListener('submit', (e) => { e.preventDefault(); err.hidden = true;
        open(document.getElementById('pass').value.trim().toLowerCase()).catch(() => { err.hidden = false; }); });
      let saved = null; try { saved = sessionStorage.getItem('intake-pass'); } catch {}
      if (saved) open(saved).catch(() => {});
    })();
    </script>`;
writeFileSync(new URL('intake/index.html', root), page({ path: 'intake/', title: 'Private | John Taylor', desc: 'Private page.', robots: 'noindex, nofollow', nav: false, main }));
console.log('built intake:', html.length, 'characters of text, encrypted');
