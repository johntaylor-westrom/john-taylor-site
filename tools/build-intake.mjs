// Builds /intake/: John's private interview guide. The text is encrypted here with the passphrase in
// private/passphrase.txt, and only the scrambled copy is published. The readable source stays in
// private/ (never committed; this repo is public).
// Run: node tools/build-intake.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';
import { page } from './build-pages.mjs';
const root = new URL('../', import.meta.url);
// One private page, three notes, each split into sections at its "## " headings. The scoring sheet in
// the interview keeps its table; tables in the other notes are flattened to plain lines.
const read = (f) => existsSync(new URL('private/' + f, root)) ? readFileSync(new URL('private/' + f, root), 'utf8') : '';
const flatten = (t) => t.split('\n').filter(l => !/^\|[\s|:-]+\|$/.test(l)).map(l => l.startsWith('|') ? '- ' + l.split('|').slice(1, -1).map(c => c.trim()).filter(Boolean).join(': ') : l).join('\n');
const docs = [['interview', 'Interview guide', read('intake.md')], ['video', 'Video notes', flatten(read('video-notes.md'))], ['stripe', 'Stripe guide', flatten(read('stripe-guide.md'))]].filter(d => d[2]);
const pass = readFileSync(new URL('private/passphrase.txt', root), 'utf8').trim();

// Just enough Markdown for these notes. In the interview guide every numbered question gets a notes box.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/(^|[\s(])(https:\/\/[^\s)<]+)/g, '$1<a href="$2">$2</a>');
function render(md, answers, id) {
  let html = '', list = null, table = false, q = 0;
  const close = () => { if (list) { html += `</${list}>`; list = null; } if (table) { html += '</tbody></table></div>'; table = false; } };
  for (const line of md.split('\n')) {
    let m;
    if ((m = line.match(/^#{3,} (.+)/))) { close(); html += `<h4>${inline(m[1])}</h4>`; }
    else if ((m = line.match(/^\d+\. (.+)/))) { if (list !== 'ol') { close(); html += '<ol>'; list = 'ol'; } q++;
      html += `<li>${inline(m[1])}${answers ? `<textarea class="ans" data-q="${id}-${q}" rows="1" aria-label="Notes for question ${q}" placeholder="Notes"></textarea>` : ''}</li>`; }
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
  return html;
}
let nav = '', body = '';
docs.forEach(([key, title, md], d) => {
  const parts = md.replace(/^# .*$/m, '').split(/^## /m);
  const sections = [['Start here', parts[0]]].concat(parts.slice(1).map(p => { const n = p.indexOf('\n'); return [p.slice(0, n).trim(), p.slice(n)]; })).filter(([, t]) => t.trim());
  nav += `<div class="notes-list" data-doc="${key}"${d ? ' hidden' : ''}>${sections.map(([t], i) => `<a href="#${key}-${i}">${inline(t)}</a>`).join('')}</div>`;
  body += `<article class="prose" data-doc="${key}"${d ? ' hidden' : ''}><h2>${title}</h2>${key === 'interview' ? '<p class="notes-tools"><button type="button" data-do="copy">Copy my notes</button><button type="button" data-do="clear">Start a new interview</button><span role="status"></span></p>' : ''}${sections.map(([t, text], i) => `<section id="${key}-${i}"><h3>${inline(t)}</h3>${render(text, key === 'interview', key + '-' + i)}</section>`).join('')}</article>`;
});
const html = `<div class="notes"><nav class="notes-nav" aria-label="Private notes"><div class="notes-tabs">${docs.map(([key, title], d) => `<button type="button" data-doc="${key}"${d ? '' : ' aria-current="true"'}>${title}</button>`).join('')}</div>${nav}</nav><div class="notes-body">${body}</div></div>`;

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
          <label class="gate-keep"><input id="keep" type="checkbox"> Remember it on this device</label>
          <p id="gate-error" role="alert" hidden>That passphrase did not open the page. Check it and try again.</p>
        </form>
      </div>
    </section>
    <section class="band" id="vault" hidden><div id="vault-body"></div></section>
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
        try { sessionStorage.setItem('intake-pass', pass); if (document.getElementById('keep').checked) localStorage.setItem('intake-pass', pass); } catch {}
        wire(document.getElementById('vault-body'));
      }
      // Tabs, the section list, and the notes boxes (kept in this browser only, never sent anywhere).
      function wire(v) {
        const show = (doc) => { v.querySelectorAll('[data-doc]').forEach((el) => { if (el.tagName === 'BUTTON') { if (el.dataset.doc === doc) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); } else el.hidden = el.dataset.doc !== doc; }); };
        const go = (top) => { if (window.site) site.glide(top); else scrollTo({ top, behavior: 'smooth' }); };
        v.querySelectorAll('.notes-tabs button').forEach((b) => b.addEventListener('click', () => { show(b.dataset.doc); go(v.getBoundingClientRect().top + scrollY - 16); }));
        const links = [...v.querySelectorAll('.notes-list a')];
        links.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); go(document.getElementById(a.hash.slice(1)).getBoundingClientRect().top + scrollY - 20); }));
        const spy = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) links.forEach((a) => { if (a.hash === '#' + en.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }), { rootMargin: '-15% 0px -75% 0px' });
        v.querySelectorAll('section[id]').forEach((s) => spy.observe(s));
        let notes = {}; try { notes = JSON.parse(localStorage.getItem('intake-notes') || '{}'); } catch {}
        const boxes = [...v.querySelectorAll('.ans')], said = v.querySelector('.notes-tools span');
        boxes.forEach((t) => { t.value = notes[t.dataset.q] || ''; t.addEventListener('input', () => { notes[t.dataset.q] = t.value; try { localStorage.setItem('intake-notes', JSON.stringify(notes)); } catch {} }); });
        v.querySelector('[data-do=copy]').addEventListener('click', () => {
          const text = boxes.filter((t) => t.value.trim()).map((t) => t.parentNode.firstChild.textContent.trim() + '\\n' + t.value.trim()).join('\\n\\n');
          navigator.clipboard.writeText(text).then(() => { said.textContent = text ? 'Copied.' : 'Nothing written yet.'; });
        });
        v.querySelector('[data-do=clear]').addEventListener('click', () => {
          if (!confirm('Clear every notes box? Copy your notes first if you need them.')) return;
          notes = {}; boxes.forEach((t) => { t.value = ''; }); try { localStorage.removeItem('intake-notes'); } catch {} said.textContent = 'Cleared.';
        });
      }
      form.addEventListener('submit', (e) => { e.preventDefault(); err.hidden = true;
        open(document.getElementById('pass').value.trim().toLowerCase()).catch(() => { err.hidden = false; }); });
      let saved = null; try { saved = sessionStorage.getItem('intake-pass') || localStorage.getItem('intake-pass'); } catch {}
      if (saved) open(saved).catch(() => {});
    })();
    </script>`;
writeFileSync(new URL('intake/index.html', root), page({ path: 'intake/', title: 'Private | Tailor AI Consulting', desc: 'Private page.', robots: 'noindex, nofollow', nav: false, main }));
console.log('built intake:', html.length, 'characters of text, encrypted');
