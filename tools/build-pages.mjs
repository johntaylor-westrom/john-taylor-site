// Builds every public page from one shared header and footer, so they never drift apart.
// Run: node tools/build-pages.mjs
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

// A file's address with a short fingerprint of its contents on the end (styles.css?v=1a2b3c4d). The live
// site lets browsers keep the stylesheet, scripts and pictures for four hours but never the pages, so
// without this a returning visitor gets a new page with the old stylesheet (2026-12-11: the photo drew
// over the words). A changed file gets a new address, so page and file always arrive as a pair.
// This only works if the pages are rebuilt after any such file changes.
const ver = (file) => `${file}?v=${createHash('sha1').update(readFileSync(new URL('../' + file, import.meta.url))).digest('hex').slice(0, 8)}`;
const root = new URL('../', import.meta.url);
const SITE = 'https://tailoraiconsulting.com';
// The logo in the top bar, drawn by research/logos/build.mjs (change it there, never here).
const LOGO = readFileSync(new URL('logo.html', import.meta.url), 'utf8').trim();
const EMAIL = 'john.taylor.iv02@gmail.com';
// John's business phone, digits only (for example '8175550142'). While it is empty no page shows a number.
const PHONE = '';
// A photo of John, as a path from the site root, taller than wide (4 by 5). Drop it at img/john.jpg and rebuild:
// it then shows on About and in the home page's "You deal with me" section. Until then About shows a marked
// placeholder and the home page shows none.
const PHOTO_PATH = 'img/john.jpg';
const PHOTO = process.env.PHOTO || (existsSync(new URL('../' + PHOTO_PATH, import.meta.url)) ? PHOTO_PATH : '');
// John's picture, wherever it shows. The big JPEG is the fallback; browsers that can take the two
// smaller WebP copies (img/john-560.webp, img/john-960.webp), which is nearly all of them. A preview
// picture (PHOTO=...) has no smaller copies, so it is used as it is. The <picture> box is cream and
// the photo is multiplied onto it (styles.css), which warms the studio backdrop to the site's paper.
const PHOTO_SMALL = PHOTO === PHOTO_PATH && existsSync(new URL('../img/john-560.webp', import.meta.url)) && existsSync(new URL('../img/john-960.webp', import.meta.url));
const photo = (up, cls, alt, sizes, lazy) => `<picture class="${cls}">${PHOTO_SMALL ? `
        <source type="image/webp" srcset="${up}${ver('img/john-560.webp')} 560w, ${up}${ver('img/john-960.webp')} 960w" sizes="${sizes}">` : ''}
        <img src="${up}${PHOTO === PHOTO_PATH ? ver(PHOTO) : PHOTO}" alt="${alt}" width="640" height="800"${lazy ? ' loading="lazy"' : ''}>
      </picture>`;
// The prices (John, 2026-12-10, from Jon Westrom's feedback: a free first hour, a one-time AI setup priced by how
// simple or complex it is, then monthly plans for recurring work, so nobody fears a large upfront fee). Whole
// dollars. Change a figure here and the pricing page, the home page, the common questions and the pop-up follow.
const PRICES = { setup: [300, 900] };
// The monthly plans, smallest first: [name, dollars a month, who it suits, what is in it].
const PLANS = [
  ['Keep it running', 300, 'For when the setup is doing its job and you want it to stay that way.',
    ['I watch everything I set up and fix what breaks', 'Small changes as your prices, hours or staff change', 'Your questions answered within one business day', 'A short note each month: what ran and what I fixed']],
  ['Keep improving', 600, 'For when you want a little more of the week back every month.',
    ['Everything in Keep it running', 'One new time saver built each month', 'A 30-minute call each month to choose the next one', 'Your team shown how to use each new piece']],
  ['Everything looked after', 1000, 'For when you would rather hand the whole lot to one person.',
    ['Everything in Keep improving', 'Two new time savers each month instead of one', 'Your website kept up to date', 'First in line when something needs fixing']],
];
const planLow = PLANS[0][1], planTop = PLANS[PLANS.length - 1][1];
const planList = PLANS.map((p) => '$' + p[1].toLocaleString('en-US')).join(', ').replace(/, (?=\S*$)/, ' or ');
const usd = (n) => '$' + n.toLocaleString('en-US');
const range = ([a, b]) => `${usd(a)}&ndash;${usd(b)}`;
const span = ([a, b]) => `${usd(a)} to ${usd(b)}`;
const BOOK = 'Book a free consultation';
// A link to the message form that starts the visitor's message (home.js reads ?ask=).
const askLink = (up, what) => `${up}?ask=${encodeURIComponent(what)}#contact`;
const bookAsk = 'data-ask="the free one-hour consultation"';
// The number on John's digital business card (/card/) and in its contact file only. He gave it for the card
// (2026-12-09); the rest of the site still shows no number until PHONE above is filled in.
const CARD_PHONE = '8174708258';
const phoneText = PHONE ? `${PHONE.slice(0, 3)} ${PHONE.slice(3, 6)} ${PHONE.slice(6)}` : '';
// The plain ways to reach John, shown under the form and on About.
const reach = (up) => `<p class="contact-place">John Taylor, Tailor AI Consulting, Dallas&ndash;Fort Worth, Texas<br><a href="mailto:${EMAIL}">${EMAIL}</a>${PHONE ? ` &nbsp; <a href="tel:+1${PHONE}">${phoneText}</a>` : ''}</p>`;
// The message form posts to Formspree, which forwards to John's inbox. The form ID is safe to be
// public. While it is empty the pages show the email address instead. FORM_ID=x in the environment
// previews the form locally.
const FORM_ID = process.env.FORM_ID || 'xkjbwady';
const contactBody = FORM_ID ? `<form class="msg" action="https://formspree.io/f/${FORM_ID}" method="post">
      <p class="msg-field"><label for="msg-name">Your name</label><input id="msg-name" name="name" autocomplete="name" required></p>
      <p class="msg-field"><label for="msg-email">Your email, so I can reply</label><input id="msg-email" name="email" type="email" autocomplete="email" required></p>
      <p class="msg-field msg-wide"><label for="msg-when">When suits you for the free hour? <span>Optional, for example weekday mornings, by phone</span></label><input id="msg-when" name="when"></p>
      <p class="msg-field msg-wide"><label for="msg-text">What is slowing you down?</label><textarea id="msg-text" name="message" rows="4" required></textarea></p>
      <p class="msg-trap" aria-hidden="true"><label>Leave this empty <input name="_gotcha" tabindex="-1" autocomplete="off"></label></p>
      <div class="msg-foot">
        <button class="btn btn-yellow" type="submit">Send message</button>
        <p class="msg-note" role="status" data-email="${EMAIL}">Name, email and a line or two about your week is all I need. I reply within one business day with a time for the call.</p>
      </div>
    </form>
    <p class="msg-done" tabindex="-1" hidden>Message sent. Thank you. I will reply by email within one business day.</p>
    ${reach()}` : `<div class="contact-foot">
      <a class="mail" href="mailto:${EMAIL}">${EMAIL}</a>
      <div class="contact-meta">
        <p>A few sentences is plenty. I will tell you whether I can help.</p>
        <p>John Taylor, Tailor AI Consulting, Dallas&ndash;Fort Worth, Texas</p>
      </div>
    </div>`;
const aboutContact = FORM_ID ? `<div class="contact-foot"><a class="btn btn-yellow" href="${askLink('../', 'the free one-hour consultation')}">${BOOK}</a>
      <div class="contact-meta"><p>One hour by phone or video, free, with nothing to sign. I reply within one business day.</p></div></div>
    ${reach()}` : contactBody;
// Both typefaces are kept in vendor/fonts and served by the site itself (the @font-face rules are in styles.css).
const fonts = (up) => `<link rel="preload" href="${up}vendor/fonts/newsreader-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${up}vendor/fonts/hanken-grotesk-latin.woff2" as="font" type="font/woff2" crossorigin>`;

// Real estate: set to true only after Jon Westrom (sponsoring broker) has approved the page.
// While false, the page is built for review but no public page carries real estate links.
const REAL_ESTATE_LIVE = false;
const IABS = 'https://westromgroup.com/wp-content/uploads/2026/07/information_about_brokerage_services__buyer_tenant____1_26.pdf';
const CPN = 'https://www.trec.texas.gov/sites/default/files/pdf-forms/CN%201-5.pdf';
const trecLinks = `<a href="${IABS}">Texas Real Estate Commission Information About Brokerage Services</a>
        <a href="${CPN}">Texas Real Estate Commission Consumer Protection Notice</a>`;

// Every page, before first paint: display headings start hidden so they can rise (site.js shows them).
// If site.js never arrives, they are shown after 3 seconds. Visitors who ask for less motion are skipped.
const motionScript = `<script>
  (function () {
    var root = document.documentElement;
    root.classList.add('js');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    root.classList.add('rise-on');
    setTimeout(function () { if (!window.site) root.classList.remove('rise-on'); }, 3000);
  })();
</script>`;

// The picture shown when a page is shared (og.png, 1200 by 630, drawn by tools/build-og.mjs).
const OG_ALT = 'Tailor AI Consulting: I find the work your business still does by hand, and build AI to do it.';
export function page({ path, title, desc, current, main, robots, nav = true, head = '', tail = '', up = path === '' ? '' : '../' }) {
  const url = SITE + '/' + path;
  const a = (hash, label) => `<a href="${up}#${hash}">${label}</a>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">${robots ? `\n<meta name="robots" content="${robots}">` : ''}
${robots ? '' : `
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Tailor AI Consulting">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">`}
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${OG_ALT}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${SITE}/og.png">
<meta name="twitter:image:alt" content="${OG_ALT}">
<meta name="theme-color" content="#0F4A3A">
<link rel="icon" href="${up}favicon.ico" sizes="32x32">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
${fonts(up)}
<style>@view-transition { navigation: auto; } @media (prefers-reduced-motion: reduce) { @view-transition { navigation: none; } }</style>
${motionScript}${head}
<link rel="stylesheet" href="${up}${ver('styles.css')}">
</head>
<body id="top">
<a class="skip" href="#main">Skip to content</a>

<header class="site-head">
  <a class="name" href="${up || './'}" aria-label="Tailor AI Consulting, home">${LOGO}</a>${nav ? `
  <nav class="nav" aria-label="Main">
    ${a('services', 'Services')}
    ${a('how', 'How it works')}
    <a href="${up}pricing/"${current === 'pricing' ? ' aria-current="page"' : ''}>Pricing</a>
    <a href="${up}about/"${current === 'about' ? ' aria-current="page"' : ''}>About</a>
    <a class="nav-cta" href="${up ? askLink(up, 'the free one-hour consultation') : '#contact'}" ${bookAsk}>Free consult</a>
  </nav>` : ''}
</header>

<main id="main">
${main}</main>

<footer class="site-foot">
  <p class="slogan">I keep people in the people business.</p>
  <ul>
    <li><a href="${up}policies/#terms">Terms of Service</a></li>
    <li><a href="${up}policies/#privacy">Privacy Policy</a></li>
    <li><a href="${up}policies/#refunds">Refund &amp; Cancellation Policy</a></li>${REAL_ESTATE_LIVE || current === 'realestate' ? '\n    <li>' + trecLinks.replace('</a>\n', '</a></li>\n    <li>') + '</li>' : ''}
  </ul>
  <p>&copy; 2026 Tailor AI Consulting, Dallas&ndash;Fort Worth, Texas. <a href="${up}#contact">Send me a message</a> or email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
</footer>
<a class="to-top" href="#top">Back to top</a>
<script src="${up}${ver('vendor/lenis.min.js')}"></script>
<script src="${up}${ver('site.js')}"></script>${tail}
</body>
</html>
`;
}
const write = (rel, html) => { mkdirSync(new URL(rel.replace(/[^/]*$/, ''), root), { recursive: true }); writeFileSync(new URL(rel, root), html); };

// ---- Home
// Decided before first paint: does the services strip pin and move sideways? (Wide screens only,
// and never for visitors who ask for less motion.)
const pinScript = `<script>
  // Decide before first paint whether the services strip pins and moves sideways.
  (function () {
    var root = document.documentElement;
    var flat = /[?&]flat\\b/.test(location.search);
    var mq = matchMedia('(min-width: 1150px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)');
    function set() { root.classList.toggle('pin', mq.matches && !flat); }
    set();
    mq.addEventListener('change', function () { set(); window.dispatchEvent(new Event('pinchange')); });
  })();
</script>`;
const introScript = `<script>
  // The arrival shot (intro.js): once per browser session, only when someone arrives from outside
  // the site, never with a #hash, never for visitors who ask for less motion.
  // ?intro=1 plays it again; ?introAt=0.5 freezes it there for screenshots.
  (function () {
    var q = new URLSearchParams(location.search), force = q.get('intro') === '1' || q.has('introAt');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!force) {
      if (location.hash || q.has('p') || q.has('at')) return;
      try { if (sessionStorage.getItem('intro')) return; sessionStorage.setItem('intro', '1'); } catch (e) { return; }
      if (document.referrer.indexOf(location.origin + '/') === 0) return;
    }
    // Always open at the top, even if the browser remembers a scroll position.
    try { history.scrollRestoration = 'manual'; } catch (e) {}
    scrollTo(0, 0);
    document.documentElement.classList.add('intro-on');
    var s = document.createElement('script'); s.type = 'module'; s.src = '${ver('intro.js')}'; document.head.appendChild(s);
  })();
</script>`;
// ---- The AI setup details: a sheet that opens over the home page (site.js, buttons marked data-open).
// It says nothing the pricing section and the common questions do not already promise, only in more detail.
const setupSteps = [
  ['I learn how your week runs', 'We talk through how the work gets done today, in your own words. You do not need to know anything about AI.'],
  ['I choose the tools', 'I work out which AI tools are worth paying for in your business, and tell you what each one costs before you buy anything.'],
  ['I set them up', 'On your computers and phones, where your people already work.'],
  ['I show you and your team', 'A walkthrough, so everyone knows how to use what is there.'],
  ['I adjust for 30 days', 'I stay on call for 30 days after setup and change whatever does not fit.'],
];
const setupDetail = `  <dialog class="sheet" id="setup-detail" aria-labelledby="setup-detail-h" data-lenis-prevent>
    <div class="sheet-in">
      <div class="sheet-head">
        <h2 id="setup-detail-h">AI setup, step by step</h2>
        <button class="btn btn-line sheet-close" type="button" data-close>Close</button>
      </div>
      <p class="sheet-lede">A one-time job at one fixed price, agreed before I start, to get the right AI tools working in your business, with you and your team knowing how to use them.</p>
      <ol class="sheet-steps">
${setupSteps.map(([h, t], i) => `        <li><span aria-hidden="true">${i + 1}</span><div><h3>${h}</h3><p>${t}</p></div></li>`).join('\n')}
      </ol>
      <div class="sheet-notes">
        <div>
          <h3>What the price does not cover</h3>
          <p>Subscriptions to the tools themselves. You pay those directly to the companies that make them. Custom tools, automations and websites are separate pieces, each quoted on its own.</p>
        </div>
        <div>
          <h3>After the 30 days</h3>
          <p>Everything I set up keeps working. If you would like me to stay on, a monthly plan runs from ${usd(planLow)} to ${usd(planTop)} a month. There is no contract to get out of.</p>
        </div>
      </div>
      <div class="sheet-foot">
        <p class="sheet-price">Usually ${span(PRICES.setup)}, one time, depending on how simple or complex your setup is. I write the exact price down after the free consultation. If you are not satisfied, you get a full refund.</p>
        <a class="btn btn-green" href="#contact" data-close data-ask="AI setup">Ask about AI setup</a>
      </div>
    </div>
  </dialog>`;
// What search engines read about the business (schema.org). Only facts that are on the page.
const schema = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ProfessionalService',
  name: 'Tailor AI Consulting', url: SITE + '/', email: EMAIL, ...(PHONE ? { telephone: '+1' + PHONE } : {}),
  description: 'AI setup, custom tools, automations, websites and marketing for small businesses in Dallas\u2013Fort Worth.',
  founder: { '@type': 'Person', name: 'John Taylor' },
  areaServed: { '@type': 'Place', name: 'Dallas\u2013Fort Worth, Texas' },
  address: { '@type': 'PostalAddress', addressRegion: 'TX', addressCountry: 'US' } })}</script>`;
const faqs = [
  ['Do I need to know anything about AI?', 'No. You tell me how the work gets done today, in your own words. I choose the tools, set them up and show you and your team how to use them.'],
  ['What does the AI setup cover?', 'Choosing the right AI tools for your work, setting them up on your computers and phones, a walkthrough for you and your team, and 30 days of adjustments afterwards. Subscriptions to the tools themselves are paid by you, directly to the companies that make them. I will tell you what those cost before you buy anything.'],
  ['What happens after the 30 days?', `Everything I set up keeps working. If you would like me to stay on, a monthly plan runs from ${usd(planLow)} to ${usd(planTop)} a month. There is no contract to get out of.`],
  ['What if AI would not actually help my business?', 'Then I will say so in the free consultation, and we stop there. Not every problem is an AI problem.'],
  ['Is the consultation really free?', 'Yes. One hour, by phone or video, with nothing to sign and no card asked for. You keep the list of what I would fix whether or not you hire me.'],
  ['What does it cost?', `The first hour is free. The AI setup is a one-time ${span(PRICES.setup)}, depending on how simple or complex yours is. If you want me to stay on, a monthly plan is ${planList} a month. After the consultation I write down the exact price, and you see it before anything starts or anything is charged.`],
  ['Is there a large fee up front?', `No. The setup is a few hundred dollars, paid once, and ${usd(planTop)} a month is the most a monthly plan costs. You can stop a monthly plan before any billing date.`],
  ['What if I am not satisfied?', 'Tell me, and I refund what you paid in full.'],
  ['How do I pay?', 'By card, on Stripe\u2019s secure page. Once we have agreed the scope and price in writing, I email you an invoice or a pay link.'],
];
// ---- Where the week goes: one row per pain, in the owner's words, with a picture of today and a picture of
// it fixed (Jon Westrom's feedback, 2026-12-10: show the pain in pictures and a few words, then picture the
// solution). The pictures are drawn in HTML and styled in styles.css (.pic); every name, number and amount in
// them is invented, and the section says so.
const phone = (cls, inner) => `<div class="ph ${cls}"><span class="ph-ear"></span>${inner}</div>`;
const pains = [
  { say: 'The phone rings while you are on a job.', fix: 'A text goes back within a minute, so the caller does not try the next name on the list.',
    nowAlt: 'A phone showing three missed calls and a voicemail.', thenAlt: 'A phone showing a text sent automatically one minute after a missed call, and the customer replying.',
    now: phone('', `<p class="ph-time">2:31</p>
              <p class="ph-note"><b>Missed call</b><span>(817) 555-0142</span><i>2:14 PM</i></p>
              <p class="ph-note"><b>Missed call</b><span>(817) 555-0142</span><i>2:19 PM</i></p>
              <p class="ph-note"><b>Missed call</b><span>(682) 555-0177</span><i>2:31 PM</i></p>`),
    then: phone('lit', `<p class="ph-who">(817) 555-0142</p>
              <p class="ph-meta">Missed call, 2:14 PM</p>
              <p class="bub out">Sorry I missed you, I am on a job. What do you need?</p>
              <p class="ph-meta right">Sent for you, 2:15 PM</p>
              <p class="bub in">Water heater is leaking. Can you come today?</p>`) },
  { say: 'Estimates get written at the kitchen table at night.', fix: 'Your job notes become a finished estimate. You check it and send it before you leave the driveway.',
    nowAlt: 'A pile of handwritten job notes under a clock that reads ten past ten at night.', thenAlt: 'A finished estimate with three lines and a total, drafted from the job notes.',
    now: `<div class="pile"><div class="paper"></div><div class="paper"></div><div class="paper"><p class="paper-h">Job notes, Tuesday</p><i></i><i></i><i></i><i></i><i></i></div></div>
              <div class="clock"><span class="clock-face"></span><b>10:10 PM</b></div>`,
    then: `<div class="paper lit"><p class="paper-h">Estimate</p>
              <p class="line"><span>Replace 40 gallon water heater</span><span>$1,450</span></p>
              <p class="line"><span>New shutoff valve</span><span>$85</span></p>
              <p class="line"><span>Haul away old unit</span><span>$75</span></p>
              <p class="line total"><span>Total</span><span>$1,610</span></p>
              <p class="tag">Drafted from your job notes</p></div>` },
  { say: 'You did the work. Now you are chasing the money.', fix: 'Polite reminders go out on their own until the invoice is paid. You never have to make the awkward call.',
    nowAlt: 'An invoice stamped 47 days late.', thenAlt: 'The same invoice with two reminders sent automatically and marked paid on day 12.',
    now: `<div class="paper"><p class="paper-h">Invoice 1042</p>
              <p class="line"><span>Due</span><span>October 3</span></p>
              <p class="line total"><span>Amount</span><span>$1,850</span></p>
              <p class="stamp">47 days late</p></div>`,
    then: `<div class="paper lit"><p class="paper-h">Invoice 1042</p>
              <p class="line"><span>Day 3</span><span>Reminder sent</span></p>
              <p class="line"><span>Day 10</span><span>Reminder sent</span></p>
              <p class="line paid"><span>Day 12</span><span>Paid, $1,850</span></p></div>` },
  { say: 'Half the morning goes to working out who drives where.', fix: 'A route planner puts the day&rsquo;s stops in the best order, so nobody zigzags across town.',
    nowAlt: 'Five stops joined by a line that crosses itself, marked 71 miles.', thenAlt: 'The same five stops listed in driving order, marked 44 miles.',
    now: `<div class="zig"><svg viewBox="0 0 190 130" fill="none"><path d="M18 22 L168 104 L44 110 L150 20 L92 66"/><circle cx="18" cy="22" r="5"/><circle cx="168" cy="104" r="5"/><circle cx="44" cy="110" r="5"/><circle cx="150" cy="20" r="5"/><circle cx="92" cy="66" r="5"/></svg><b>71 miles</b></div>`,
    then: `<div class="paper lit"><p class="paper-h">Tuesday&rsquo;s route</p>
              <ol class="plan"><li>Oak Street</li><li>Camp Bowie</li><li>Hulen</li><li>Bryant Irvin</li><li>Benbrook</li></ol>
              <p class="tag">44 miles, in the best order</p></div>` },
  { say: 'Nobody knows where a job stands without calling around.', fix: 'A dashboard shows every job, who has it and what it is waiting on. Everyone looks at the same screen.',
    nowAlt: 'A phone full of messages asking whether jobs are done, who has the keys and whether a part came in.', thenAlt: 'A board listing three jobs, each with its status: done, on site, waiting on a part.',
    now: phone('', `<p class="ph-who">Crew chat</p>
              <p class="bub in">Is the Miller job done?</p>
              <p class="bub in">Who has the keys to Oak Street?</p>
              <p class="bub in">Did the part come in?</p>
              <p class="bub in">Anyone??</p>`),
    then: `<div class="paper lit"><p class="paper-h">Today&rsquo;s jobs</p>
              <p class="line"><span>Miller, water heater</span><span>Done</span></p>
              <p class="line"><span>Oak Street, repipe</span><span>On site</span></p>
              <p class="line"><span>Chen, disposal</span><span>Waiting on part</span></p>
              <p class="tag">One board, on every phone</p></div>` },
  { say: 'Everyone says to use AI. Nobody says where to start.', fix: 'One hour with me, free, and you leave with a short written plan: what to fix first, and what it costs.',
    nowAlt: 'Four loose questions: Which AI? Is it safe? What does it cost? Who sets it up?', thenAlt: 'A one-page plan listing three things to fix in order, with a fixed price in writing.',
    now: `<div class="asks"><span>Which AI?</span><span>Is it safe?</span><span>What does it cost?</span><span>Who sets it up?</span></div>`,
    then: `<div class="paper lit"><p class="paper-h">Your plan</p>
              <ol class="plan"><li>Text back every missed call</li><li>Draft estimates from job notes</li><li>Send invoice reminders</li></ol>
              <p class="tag">Fixed price, in writing</p></div>` },
];
const painRows = pains.map((p) => `      <article class="pain">
        <div class="pain-text">
          <h3>${p.say}</h3>
          <p>${p.fix}</p>
        </div>
        <figure class="pic">
          <figcaption>Today</figcaption>
          <div class="scene" role="img" aria-label="${p.nowAlt}"><div class="scene-in" aria-hidden="true">
              ${p.now}
          </div></div>
        </figure>
        <figure class="pic pic-then">
          <figcaption>With it set up</figcaption>
          <div class="scene" role="img" aria-label="${p.thenAlt}"><div class="scene-in" aria-hidden="true">
              ${p.then}
          </div></div>
        </figure>
      </article>`).join('\n');
// ---- More of the week: further pains in words only, on the pale green band (John, 2026-12-11: more pain points,
// and name the things I build: dashboards, route planners, quotes, invoicing, websites, pictures, videos, ads).
const more = [
  ['New enquiries go cold before anyone calls back.', 'Lead follow-up', 'Every enquiry gets an answer in minutes and a nudge until it books.'],
  ['Customers forget their appointments.', 'Reminders', 'A text the day before, and an easy way to move the time.'],
  ['Happy customers never get round to a review.', 'Review requests', 'They are asked the day the job closes, with the link in hand.'],
  ['The same five questions, answered all day.', 'An assistant', 'It answers from your own prices and hours, and hands the rest to you.'],
  ['Your website looks ten years old on a phone.', 'Websites', 'Fast, clear about what you do, with one tap to call.'],
  ['Your photos do not do the work justice.', 'Product shots', 'Clean, studio-style pictures made from a phone photo.'],
  ['You know you should post videos. Who has the time?', 'Brand and promo videos', 'Short videos for your site and social pages, without a film crew.'],
  ['You pay for ads and cannot tell which ones work.', 'Ads', 'Written, designed and tested against each other, so the money follows the winner.'],
];
const moreRows = more.map(([say, what, fix]) => `      <li><h3>${say}</h3><p><b>${what}.</b> ${fix}</p></li>`).join('\n');
// ---- What it costs. The home page carries three figures and a link; the pricing page carries the detail.
const refundPromise = (up) => `<div class="promise">
      <p>If you are not satisfied with the work, tell me and I refund what you paid in full.</p>
      <a class="btn btn-line" href="${up}policies/#refunds">Read the refund policy</a>
    </div>`;

write('index.html', page({ path: '', title: 'Tailor AI Consulting | Small business AI, Dallas\u2013Fort Worth', current: '', head: '\n' + pinScript + '\n' + introScript + '\n' + schema,
  desc: `I find the work your business still does by hand, and build AI to do it. First hour free. AI setup from ${usd(PRICES.setup[0])}, monthly plans from ${usd(planLow)}. Dallas–Fort Worth.`,
  tail: `\n<script src="${ver('home.js')}"></script>`,
  main: `  <section class="hero" aria-labelledby="hero-h">
    <div class="hero-top">
      <h1 id="hero-h"><span class="sr-only">Tailor AI Consulting. </span>${LOGO}<span class="hero-slogan">I keep people in the people business.</span></h1>
      <p>Missed calls, late-night paperwork, invoices nobody chases. Tell me what slows your week down. The first hour is free, and jobs start at a few hundred dollars.</p>
    </div>
    <a class="btn btn-yellow hero-cta" href="#contact" ${bookAsk}>${BOOK}</a>
    <a class="quiet hero-under" href="pricing/">See what it costs</a>
  </section>

  <section class="week" id="week" aria-labelledby="week-h">
    <div class="week-head">
      <h2 class="h2" id="week-h">Where the week goes</h2>
      <p>Six things I hear from nearly every owner, and what each looks like once it is fixed. An example week: the names and numbers are made up.</p>
    </div>
    <div class="week-rows">
${painRows}
    </div>
    <div class="statement">
      <p>Recognize one of these? That is where we would start.</p>
      <a class="btn btn-yellow" href="#contact" ${bookAsk}>${BOOK}</a>
    </div>
  </section>

  <section class="more" id="more" aria-labelledby="more-h">
    <div class="more-head">
      <h2 class="h2" id="more-h">More of the week I can give back</h2>
      <p>Eight more I hear often, and what I build for each. If yours is not here, ask: most of my work starts as one owner&rsquo;s complaint.</p>
    </div>
    <ul class="more-list">
${moreRows}
    </ul>
  </section>

  <section class="svc" id="services" aria-labelledby="svc-h">
    <div class="svc-stage">
      <div class="svc-track">
        <div class="svc-intro">
          <h2 class="h2" id="svc-h">Three kinds of work, each priced on its own.</h2>
          <p>Start with the one that would save you the most time. Each is a separate piece, quoted before I begin, so you see it working before you add the next.</p>
        </div>

        <article class="svc-panel" id="ai-setup" aria-labelledby="ai-setup-h">
          <h3 class="svc-name" id="ai-setup-h">AI setup</h3>
          <div class="svc-body">
            <div class="svc-text">
              <p>I start by looking at how your week runs and working out which AI tools are worth paying for. Then I set them up and show your team how to use them.</p>
              <div class="actions">
                <a class="btn btn-yellow" href="#contact" data-ask="AI setup">Ask about AI setup</a>
                <button class="btn btn-ghost" type="button" data-open="setup-detail" aria-haspopup="dialog">See what the setup includes</button>
              </div>
            </div>
            <table class="ex-table ex-fit">
              <caption>Where AI fits in an example week</caption>
              <thead class="vh"><tr><th scope="col">Task</th><th scope="col">Verdict</th></tr></thead>
              <tbody>
                <tr><td>Writing estimates from job notes</td><td class="late">Good fit</td></tr>
                <tr><td>Texting back a missed call</td><td class="late">Good fit</td></tr>
                <tr><td>Chasing unpaid invoices</td><td class="late">Good fit</td></tr>
                <tr><td>Talking with your customers</td><td>Stays with you</td></tr>
              </tbody>
            </table>
          </div>
        </article>

        <article class="svc-panel" id="custom-jobs" aria-labelledby="custom-jobs-h">
          <h3 class="svc-name" id="custom-jobs-h">Custom jobs</h3>
          <div class="svc-body">
            <div class="svc-text">
              <p>Tools built around how your business runs. These four come up most; if yours is something else, ask.</p>
              <a class="btn btn-yellow" href="#contact" data-ask="a custom job">Ask about a custom job</a>
            </div>
            <dl class="ex-jobs">
              <div><dt>Dashboards</dt><dd>Every job, who has it and what it is waiting on, on one screen.</dd></div>
              <div><dt>Route planners</dt><dd>The day&rsquo;s stops in the best driving order.</dd></div>
              <div><dt>Quotes and invoices</dt><dd>Priced from your job notes, sent the same day, chased until paid.</dd></div>
              <div><dt>Automations</dt><dd>A request comes in and the customer has a reply in a minute.</dd></div>
            </dl>
          </div>
        </article>

        <article class="svc-panel" id="marketing" aria-labelledby="marketing-h">
          <h3 class="svc-name" id="marketing-h">Marketing</h3>
          <div class="svc-body">
            <div class="svc-text">
              <p>Getting found, and looking as good as your work is. Made with AI, so it takes days and costs far less than an agency.</p>
              <a class="btn btn-yellow" href="#contact" data-ask="marketing">Ask about marketing</a>
            </div>
            <dl class="ex-jobs">
              <div><dt>Websites</dt><dd>Fast on a phone, with one tap to call you.</dd></div>
              <div><dt>Product shots</dt><dd>Studio-style pictures of what you sell, from a phone photo.</dd></div>
              <div><dt>Videos</dt><dd>Brand and promo videos for your site and social pages.</dd></div>
              <div><dt>Ads</dt><dd>Several versions run side by side; the budget goes to the one that works.</dd></div>
            </dl>
          </div>
        </article>
      </div>

      <nav class="svc-index" aria-label="Services">
        <a href="#ai-setup" aria-current="true">AI setup</a>
        <a href="#custom-jobs">Custom jobs</a>
        <a href="#marketing">Marketing</a>
      </nav>
      <div class="svc-progress" aria-hidden="true"><span></span></div>
    </div>
  </section>

  <section class="how" id="how" aria-labelledby="how-h">
    <h2 class="h2" id="how-h">How it works</h2>
    <ol class="steps">
      <li class="step">
        <span class="step-n" aria-hidden="true">1</span>
        <h3>You book the free hour</h3>
        <p>${FORM_ID ? 'Use the form below' : 'Email me'} and tell me what is slowing you down. A few sentences is plenty.</p>
      </li>
      <li class="step">
        <span class="step-n" aria-hidden="true">2</span>
        <h3>We talk for an hour, free</h3>
        <p>We work out whether AI would even add value for you. If it will not, I will say so.</p>
      </li>
      <li class="step">
        <span class="step-n" aria-hidden="true">3</span>
        <h3>We agree on a plan</h3>
        <p>I write down what I will build, the timeline and the price of each piece. Nothing starts, and nothing is charged, until you agree.</p>
      </li>
      <li class="step">
        <span class="step-n" aria-hidden="true">4</span>
        <h3>I build it and set it up</h3>
        <p>I set it up where your people work, and I show them how to use it.</p>
      </li>
    </ol>
  </section>

  <section class="pricing" id="pricing" aria-labelledby="pricing-h">
    <div class="pricing-head">
      <h2 class="h2" id="pricing-h">What it costs</h2>
      <p>The first hour is free. There is no large fee up front, and I write the exact price down before anything starts.</p>
    </div>
    <div class="costs">
      <p class="figure figure-range">Free<span>the first hour, by phone or video</span></p>
      <p class="figure figure-range">${range(PRICES.setup)}<span>one time, for your AI setup</span></p>
      <p class="figure figure-range">${usd(planLow)}&ndash;${usd(planTop)}<span>a month, if you want me to stay on</span></p>
    </div>
    <div class="costs-foot">
      <a class="btn btn-green" href="#contact" ${bookAsk}>${BOOK}</a>
      <a class="btn btn-line" href="pricing/">See what each price covers</a>
    </div>
  </section>

  <section class="who" id="about" aria-labelledby="who-h">
    <h2 class="h2" id="who-h">You deal with me, start to finish.</h2>
    <div class="who-body${PHOTO ? ' has-photo' : ''}">${PHOTO ? `
      ${photo('', 'who-photo', 'John Taylor', '(max-width: 760px) 280px, 420px', true)}` : ''}
      <div class="who-text">
        <p class="about-lede">I&rsquo;m John Taylor. Tailor AI Consulting is my own business, here in Dallas&ndash;Fort Worth. When you write, I answer. When something needs fixing, I fix it.</p>
        <p>Most businesses run on relationships, yet a good part of every week goes to retyping, copying, chasing and reminding. I use AI to take that work back, so you and your people have more time for customers.</p>
        <dl class="vows">
          <div><dt>A plain answer</dt><dd>If AI will not help your business, I say so in the free hour and we stop there.</dd></div>
          <div><dt>A written price</dt><dd>You see what I will do and what it costs before anything starts.</dd></div>
          <div><dt>Your money back</dt><dd>If you are not satisfied, I refund what you paid in full.</dd></div>
        </dl>
        <a class="quiet" href="about/">More about me</a>
      </div>
    </div>
  </section>

  <section class="faq" id="questions" aria-labelledby="faq-h">
    <h2 class="h2" id="faq-h">Common questions</h2>
    <div class="faq-list">
${faqs.map(([q, a]) => `      <details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
    </div>
  </section>

  <section class="contact" id="contact" aria-labelledby="contact-h">
    <h2 class="h2" id="contact-h">${FORM_ID ? 'Tell' : 'Email'} me what is eating your week.</h2>
    ${contactBody}
  </section>

${setupDetail}
` }));

// ---- About: why John does this, in his own words (2026-12-04), and his four values.
const values = [
  ['Service', 'The work starts from what you need, not from what I would like to sell.'],
  ['Efficiency', 'A repetitive or unnecessary task should not cost a person their hours. I look for the shortest route to getting that time back.'],
  ['Honesty', 'If AI will not help, I will say so. You get a plain answer and a fixed price before anything starts.'],
  ['Integrity', 'I do what I wrote down, for the price I wrote down.'],
];
write('about/index.html', page({ path: 'about/', title: 'About | Tailor AI Consulting', current: 'about',
  desc: 'John Taylor of Tailor AI Consulting uses AI to take back time from repetitive tasks, so people have more time for people.',
  main: `  <section class="page about">
    <h1>I want to keep people in the people business.</h1>
    <div class="about-body">
      ${PHOTO ? photo('../', 'about-photo', 'John Taylor, founder of Tailor AI Consulting', '(max-width: 760px) calc(100vw - 40px), 480px') : `<div class="about-photo photo-todo" role="img" aria-label="Placeholder for a photo of John Taylor">Photo of John goes here<br>(${PHOTO_PATH})</div>`}
      <div class="about-text">
        <p class="about-lede">I&rsquo;m John Taylor, and Tailor AI Consulting is my business. I build AI tools that do real work every week, and I set them up so they keep running.</p>
        <p>I live and work in Tarrant County. Most of my week is spent out in the field around Fort Worth, in homes and on job sites with owners, crews and the office staff who keep it all moving. That is where I saw how much of a small business&rsquo;s week goes to phone tag, paperwork and chasing. I have since built AI tools that plan my field days, draft the paperwork and keep track of the jobs, and now I do the same for other businesses.</p>
        <p>Most businesses run on relationships: with customers, with staff, with the people at home. Yet a good part of every week goes to work that has nothing to do with any of them. Retyping, copying, chasing, reminding.</p>
        <p>My aim is to free people from the repetitive and the unnecessary, so they have more time and attention for meaningful relationships, at work and outside it.</p>
        <p>AI does the repeating. People get to spend more time with people.</p>
      </div>
    </div>
  </section>
  <section class="values" aria-labelledby="values-h">
    <h2 class="h2" id="values-h">What I work by</h2>
    <dl>
${values.map(([v, t]) => `      <div><dt>${v}</dt><dd>${t}</dd></div>`).join('\n')}
    </dl>
  </section>
  <section class="contact" aria-labelledby="contact-h">
    <h2 class="h2" id="contact-h">Tell me where your week goes.</h2>
    ${aboutContact}
  </section>
` }));

// ---- Pricing: its own page (John, 2026-12-10). The free hour, the one-time AI setup and what moves its price,
// the monthly plans side by side, custom jobs, the refund, and the questions about money.
const costFaqs = faqs.filter(([q]) => /free|cost|fee|satisfied|pay\?|30 days/.test(q));
write('pricing/index.html', page({ path: 'pricing/', title: 'Pricing | Tailor AI Consulting', current: 'pricing',
  desc: `First hour free. AI setup is a one-time ${span(PRICES.setup)}. Monthly plans are ${planList} a month, no contract, with a full refund if you are not satisfied.`,
  main: `  <section class="page">
    <h1>A free hour first. Then only what you choose.</h1>
    <p class="lede">You pay once for the setup. After that a monthly plan is there if you want me to stay on, and you can stop it before any billing date. There is no large fee up front and no contract.</p>
  </section>
  <section class="pricing" aria-labelledby="start-h">
    <h2 class="h2" id="start-h">Where everyone starts</h2>
    <div class="prices">
      <div class="price">
        <p class="figure">Free<span>the first hour</span></p>
        <div class="price-text">
          <h3>A one-hour consultation</h3>
          <p>We talk through how your week runs, by phone or video. You leave with a short written list of what I would fix first and what each piece would cost. It is yours to keep whether or not you hire me.</p>
          <a class="btn btn-green" href="${askLink('../', 'the free one-hour consultation')}">${BOOK}</a>
        </div>
      </div>
      <div class="price">
        <p class="figure figure-range">${range(PRICES.setup)}<span>one time</span></p>
        <div class="price-text">
          <h3>AI setup</h3>
          <p>I work out which AI tools are worth paying for in your business, set them up on your computers and phones, show you and your team how to use them, and adjust whatever does not fit for 30 days. You get one exact price, in writing, before I start.</p>
          <dl class="sway">
            <div><dt>Nearer ${usd(PRICES.setup[0])}</dt><dd>One or two people, one or two tools, and nothing that has to be built.</dd></div>
            <div><dt>Nearer ${usd(PRICES.setup[1])}</dt><dd>A team to show, several tools, and a piece made to fit how you work, such as a text back for missed calls.</dd></div>
          </dl>
          <p class="fine">Subscriptions to the tools themselves are paid by you, directly to the companies that make them. I tell you what those cost before you buy anything.</p>
        </div>
      </div>
    </div>
  </section>
  <section class="tiers" aria-labelledby="tiers-h">
    <div class="week-head">
      <h2 class="h2" id="tiers-h">Monthly plans</h2>
      <p>For after the setup, if you want me to stay on. Everything I set up keeps working without one. Move up, move down or stop before any billing date.</p>
    </div>
    <div class="tier-row">
${PLANS.map(([name, price, who, items]) => `      <article class="tier">
        <h3>${name}</h3>
        <p class="tier-price">${usd(price)}<span>a month</span></p>
        <p class="tier-who">${who}</p>
        <ul>
${items.map((t) => `          <li>${t}</li>`).join('\n')}
        </ul>
        <a class="btn btn-ghost" href="${askLink('../', `the ${name} plan`)}">Ask about this plan</a>
      </article>`).join('\n')}
    </div>
    <div class="statement">
      <p>Custom tools, automations and websites that fall outside a plan are quoted one at a time, in writing, before I start.</p>
      <a class="btn btn-yellow" href="${askLink('../', 'a custom job')}">Ask about a custom job</a>
    </div>
  </section>
  <section class="pricing" aria-label="Refunds">
    ${refundPromise('../')}
  </section>
  <section class="faq" aria-labelledby="faq-h">
    <h2 class="h2" id="faq-h">Questions about money</h2>
    <div class="faq-list">
${costFaqs.map(([q, a]) => `      <details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
    </div>
  </section>
  <section class="contact" aria-labelledby="contact-h">
    <h2 class="h2" id="contact-h">Start with the free hour.</h2>
    <div class="contact-foot"><a class="btn btn-yellow" href="${askLink('../', 'the free one-hour consultation')}">${BOOK}</a>
      <div class="contact-meta"><p>I reply within one business day to set a time for the call.</p></div></div>
    ${reach()}
  </section>
` }));

// ---- Policies. John's wording. Changed 2026-12-08 on his word: the business name, the refund rule (a full
// refund if not satisfied), and one sentence saying who delivers the message form. 2026-12-10: the Terms' list of
// services matches the services the site offers (it named marketing, which is not offered).
write('policies/index.html', page({ path: 'policies/', title: 'Policies | Tailor AI Consulting', current: '',
  desc: 'Terms of Service, Privacy Policy and Refund and Cancellation Policy for Tailor AI Consulting.',
  main: `    <section class="page"><div>
      <h1>Policies</h1>
      <p>The terms I work under, how I handle your information, and how refunds and cancellations work.</p>
    </div></section>
    <section class="band"><div class="prose">
      <h2 id="terms">Terms of Service</h2>
      <p>AI setup, custom tool, automation, website, and ongoing support services are provided by Tailor AI Consulting (John Taylor) based on a written scope and quote agreed to by you before work begins. Once payment is received in full, you own the custom deliverables created specifically for your project, excluding any pre-existing tools or third-party platforms. Services are provided on a best-effort basis, and you are responsible for maintaining any third-party accounts, subscriptions, or content you supply.</p>
      <h2 id="privacy">Privacy Policy</h2>
      <p>This website does not use tracking cookies, advertising pixels, or third-party analytics. Messages sent through the form on this site are delivered to me by Formspree. If you contact Tailor AI Consulting by email or through the form, your name, email address, and project details are used only to respond to your inquiry, deliver requested services, and handle invoicing. Your information is never sold or shared with third parties except as needed to process payments or comply with the law. To request updates or deletion of your contact information, ${FORM_ID ? '<a href="../#contact">send me a message</a>' : `email <a href="mailto:${EMAIL}">${EMAIL}</a>`}.</p>
      <h2 id="refunds">Refund &amp; Cancellation Policy</h2>
      <p>If you are not satisfied with the work, ${FORM_ID ? '<a href="../#contact">send me a message</a>' : `contact <a href="mailto:${EMAIL}">${EMAIL}</a>`} and I will refund what you paid in full. Monthly plans can be canceled anytime before the next billing date by sending a message or an email, and you will not be billed for future months.</p>
    </div></section>` }));

// ---- Pay (not in the menu, not linked from any page). It once held one button for a fixed $1,000 AI setup; since
// 2026-12-10 the setup is priced per client, so the page only says how paying works. Each client pays from the
// invoice or pay link John emails them (tools/stripe.mjs).
write('pay/index.html', page({ path: 'pay/', title: 'Pay | Tailor AI Consulting', current: '', robots: 'noindex', nav: false, desc: 'How to pay Tailor AI Consulting.',
  main: `    <section class="page"><div>
      <h1>Paying for your work</h1>
      <p>Once we have agreed the scope and the price in writing, I email you an invoice or a pay link for exactly that amount. Open it and pay by card on Stripe&rsquo;s secure page. It takes about a minute, and a receipt is emailed to you.</p>
      <p class="aside">If you are not satisfied, you get a <a href="../policies/#refunds">full refund</a>. Lost the email, or have a question first? ${FORM_ID ? '<a href="../#contact">Send me a message</a>' : `<a href="mailto:${EMAIL}">Email me</a>`}.</p>
    </div></section>` }));
write('thanks/index.html', page({ path: 'thanks/', title: 'Thank you | Tailor AI Consulting', current: '', robots: 'noindex', nav: false, desc: 'Payment received.',
  main: `    <section class="page"><div>
      <h1>Payment received. Thank you.</h1>
      <p>Stripe has emailed your receipt. I will be in touch within one business day about next steps. If anything looks wrong, ${FORM_ID ? '<a href="../#contact">send me a message</a>' : `<a href="mailto:${EMAIL}">email me</a>`}.</p>
      <p style="margin-top:32px"><a class="btn btn-yellow" href="../">Back to the site</a></p>
    </div></section>` }));

// ---- Real estate (not in any menu, held back). Texas advertising rules: the broker's name must be at
// least half the size of the largest contact information, and both TREC links must be easy to see.
write('realestate/index.html', page({ path: 'realestate/', title: 'John Taylor, Sales Agent | Westrom Group Company', current: 'realestate', nav: false, robots: 'noindex',
  desc: 'John Taylor is a licensed Texas real estate sales agent sponsored by Westrom Group Company.',
  main: `    <section class="page"><div>
      <h1 class="agent">John Taylor <span>Sales agent</span></h1>
      <p class="broker">Westrom Group Company</p>
      <p>I am a licensed Texas real estate sales agent. My sponsoring broker is Westrom Group Company.</p>
    </div></section>
    <section class="band"><div class="prose">
      <h2>Real estate help in the Fort Worth area</h2>
      <p>If you are thinking about buying, selling or leasing a home, email me and tell me what you are looking for. I will reply with the next step.</p>
      <p><a href="mailto:${EMAIL}">${EMAIL}</a></p>
      <h2>Required notices</h2>
      <ul class="notices">
        <li><a href="${IABS}">Texas Real Estate Commission Information About Brokerage Services</a></li>
        <li><a href="${CPN}">Texas Real Estate Commission Consumer Protection Notice</a></li>
      </ul>
      <p>All real estate services are provided through Westrom Group Company, a licensed Texas real estate broker.</p>
    </div></section>` }));
// ---- Not found (Render serves 404.html for any address that does not exist). Paths start at the root,
// because this page can appear at any depth.
// John's digital business card: one page he shows or sends, a contact file it hands over, and a QR code that
// opens it. The QR code only holds the page's address, so it never changes when the details do
// (card/qr.svg, made once: qrencode -t SVG -l M -m 2 --foreground=0B3A2D --background=F6EEDB).
const cardPhone = `${CARD_PHONE.slice(0, 3)} ${CARD_PHONE.slice(3, 6)} ${CARD_PHONE.slice(6)}`;
const fold = (line) => line.match(/.{1,74}/g).join('\r\n ');
writeFileSync(new URL('card/john-taylor.vcf', root), [
  'BEGIN:VCARD', 'VERSION:3.0', 'N:Taylor;John;;;', 'FN:John Taylor', 'ORG:Tailor AI Consulting',
  `TEL;TYPE=CELL,VOICE:+1${CARD_PHONE}`, `EMAIL;TYPE=INTERNET,WORK:${EMAIL}`, `URL:${SITE}`,
  'ADR;TYPE=WORK:;;;Dallas-Fort Worth;TX;;USA', 'NOTE:AI consulting for small businesses. I keep people in the people business.',
  fold(`PHOTO;ENCODING=b;TYPE=JPEG:${readFileSync(new URL('card/contact-photo.jpg', root)).toString('base64')}`),
  'END:VCARD', ''].join('\r\n'));
const qr = readFileSync(new URL('card/qr.svg', root), 'utf8').replace(/^[\s\S]*?<svg /, '<svg role="img" aria-label="QR code that opens this card" ').replace(/ width="[^"]*" height="[^"]*"/, '');
write('card/index.html', page({ path: 'card/', title: 'John Taylor | Tailor AI Consulting', current: '', robots: 'noindex', nav: false, desc: 'John Taylor, Tailor AI Consulting: phone, email and website.',
  main: `    <section class="page card"><div>
      <h1>John Taylor</h1>
      <p>Tailor AI Consulting. AI for small businesses in Dallas&ndash;Fort Worth.</p>
      <div class="card-body">
        <div>
          <div class="card-acts">
            <a class="btn btn-yellow" href="john-taylor.vcf">Save my contact</a>
            <button class="btn btn-line" type="button" data-share hidden>Share this card</button>
          </div>
          <dl class="card-rows">
            <div><dt>Call or text</dt><dd><a href="tel:+1${CARD_PHONE}">${cardPhone}</a></dd></div>
            <div><dt>Email</dt><dd><a href="mailto:${EMAIL}">${EMAIL}</a></dd></div>
            <div><dt>Website</dt><dd><a href="../">tailoraiconsulting.com</a></dd></div>
          </dl>
        </div>
        <figure class="card-qr">${qr}<figcaption>Point a phone camera at this to open the card.</figcaption></figure>
      </div>
    </div></section>`,
  tail: `<script>
  (function () {
    var b = document.querySelector('[data-share]');
    if (!b || !navigator.share) return;
    b.hidden = false;
    b.addEventListener('click', function () { navigator.share({ title: 'John Taylor, Tailor AI Consulting', url: '${SITE}/card/' }).catch(function () {}); });
  })();
  </script>` }));

write('404.html', page({ path: '404.html', up: '/', title: 'Page not found | Tailor AI Consulting', current: '', robots: 'noindex', desc: 'That page does not exist.',
  main: `    <section class="page"><div>
      <h1>That page is not here.</h1>
      <p>The address may be mistyped, or the page may have moved.</p>
      <p style="margin-top:32px"><a class="btn btn-yellow" href="/">Go to the home page</a></p>
    </div></section>` }));
// ---- For search engines: what to read, and the four public pages.
writeFileSync(new URL('robots.txt', root), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'pricing/', 'about/', 'policies/'].map(p => `  <url><loc>${SITE}/${p}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log('built home, pricing, about, policies, pay, thanks, realestate, card, 404, robots.txt, sitemap.xml');
