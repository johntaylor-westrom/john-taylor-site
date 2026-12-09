// Builds every public page from one shared header and footer, so they never drift apart.
// Run: node tools/build-pages.mjs
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const EMAIL = 'john.taylor.iv02@gmail.com';
// The message form posts to Formspree, which forwards to John's inbox. The form ID is safe to be
// public. While it is empty the pages show the email address instead. FORM_ID=x in the environment
// previews the form locally.
const FORM_ID = process.env.FORM_ID || 'xkjbwady';
const contactBody = FORM_ID ? `<form class="msg" action="https://formspree.io/f/${FORM_ID}" method="post">
      <p class="msg-field"><label for="msg-name">Your name</label><input id="msg-name" name="name" autocomplete="name" required></p>
      <p class="msg-field"><label for="msg-email">Your email, so I can reply</label><input id="msg-email" name="email" type="email" autocomplete="email" required></p>
      <p class="msg-field msg-wide"><label for="msg-text">What is slowing you down?</label><textarea id="msg-text" name="message" rows="4" required></textarea></p>
      <p class="msg-trap" aria-hidden="true"><label>Leave this empty <input name="_gotcha" tabindex="-1" autocomplete="off"></label></p>
      <div class="msg-foot">
        <button class="btn btn-yellow" type="submit">Send message</button>
        <p class="msg-note" role="status">A few sentences is plenty. I will reply by email.</p>
      </div>
    </form>
    <p class="msg-done" tabindex="-1" hidden>Message sent. Thank you. I will reply by email.</p>
    <p class="contact-place">John Taylor, Tailor AI Consulting, Dallas&ndash;Fort Worth, Texas</p>` : `<div class="contact-foot">
      <a class="mail" href="mailto:${EMAIL}">${EMAIL}</a>
      <div class="contact-meta">
        <p>A few sentences is plenty. I will tell you whether I can help.</p>
        <p>John Taylor, Tailor AI Consulting, Dallas&ndash;Fort Worth, Texas</p>
      </div>
    </div>`;
const aboutContact = FORM_ID ? `<div class="contact-foot"><a class="btn btn-yellow" href="../#contact">Send me a message</a>
      <div class="contact-meta"><p>A few sentences is plenty. I will tell you whether I can help.</p></div></div>` : contactBody;
const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..600&family=Newsreader:ital,opsz,wght@0,6..72,300..600;1,6..72,300..500&display=swap" rel="stylesheet">';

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

export function page({ path, title, desc, current, main, robots, nav = true, head = '', tail = '' }) {
  const up = path === '' ? '' : '../';
  const a = (hash, label) => `<a href="${up}#${hash}">${label}</a>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">${robots ? `\n<meta name="robots" content="${robots}">` : ''}
<meta name="theme-color" content="#0F4A3A">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230F4A3A'/%3E%3Ctext x='16' y='23' text-anchor='middle' font-family='Georgia,serif' font-size='20' fill='%23EEDD8E'%3ET%3C/text%3E%3C/svg%3E">
${FONTS}
<style>@view-transition { navigation: auto; } @media (prefers-reduced-motion: reduce) { @view-transition { navigation: none; } }</style>
${motionScript}${head}
<link rel="stylesheet" href="${up}styles.css">
</head>
<body id="top">
<a class="skip" href="#main">Skip to content</a>

<header class="site-head">
  <a class="name" href="${up || './'}">Tailor AI Consulting</a>${nav ? `
  <nav class="nav" aria-label="Main">
    ${a('services', 'Services')}
    ${a('how', 'How it works')}
    ${a('pricing', 'Pricing')}
    <a href="${up}about/"${current === 'about' ? ' aria-current="page"' : ''}>About</a>
    <a class="nav-cta" href="${up}#contact"><span class="wide">Send a message</span><span class="narrow">Contact</span></a>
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
  <p>&copy; 2026 Tailor AI Consulting, Dallas&ndash;Fort Worth, Texas. <a href="${up}#contact">Send me a message and let&rsquo;s chat.</a></p>
</footer>
<a class="to-top" href="#top">Back to top</a>
<script src="${up}vendor/lenis.min.js"></script>
<script src="${up}site.js"></script>${tail}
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
    var s = document.createElement('script'); s.type = 'module'; s.src = 'intro.js'; document.head.appendChild(s);
  })();
</script>`;
const pay = JSON.parse(readFileSync(new URL('payments.json', root), 'utf8')).standard;
// ---- The AI setup details: a sheet that opens over the home page (site.js, buttons marked data-open).
// It says nothing the pricing row and the common questions do not already promise, only in more detail.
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
      <p class="sheet-lede">One fixed price to get the right AI tools working in your business, with you and your team knowing how to use them.</p>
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
          <p>Everything I set up keeps working. If you would like me to stay on, I can quote a monthly plan. There is no contract to get out of.</p>
        </div>
      </div>
      <div class="sheet-foot">
        <p class="sheet-price"><b>$${pay.dollars.toLocaleString('en-US')}</b> One payment, by card.</p>
        <div class="actions">
          <a class="btn btn-green" href="pay/">Buy AI setup</a>
          <a class="btn btn-line" href="#contact" data-close>Ask a question first</a>
        </div>
      </div>
    </div>
  </dialog>`;
const faqs = [
  ['Do I need to know anything about AI?', 'No. You tell me how the work gets done today, in your own words. I choose the tools, set them up and show you and your team how to use them.'],
  ['What does the $1,000 setup cover?', 'Choosing the right AI tools for your work, setting them up on your computers and phones, a walkthrough for you and your team, and 30 days of adjustments afterwards. Subscriptions to the tools themselves are paid by you, directly to the companies that make them. I will tell you what those cost before you buy anything.'],
  ['What happens after the 30 days?', 'Everything I set up keeps working. If you would like me to stay on, I can quote a monthly plan. There is no contract to get out of.'],
  ['What if AI would not actually help my business?', 'Then I will say so on the call, and we stop there. Not every problem is an AI problem.'],
  ['How do I pay?', 'By card, on Stripe\u2019s secure page. For custom work I send a pay link for each piece once we have agreed the scope and price in writing.'],
];
write('index.html', page({ path: '', title: 'Tailor AI Consulting | AI for small businesses', current: '', head: '\n' + pinScript + '\n' + introScript,
  desc: 'I find the work your business still does by hand, and build AI to do it. AI setup, custom tools, automations and websites, priced per piece. Dallas–Fort Worth.',
  tail: '\n<script src="home.js"></script>',
  main: `  <section class="hero" aria-labelledby="hero-h">
    <h1 id="hero-h">I find the work your business still does by hand, and build AI to do&nbsp;it.</h1>
    <div class="hero-foot">
      <p>Tell me what slows your week down, and I will say plainly whether AI would help, quote a fixed price, and build it where your people already work.</p>
      <div class="hero-actions">
        <a class="btn btn-yellow" href="#contact">Send me a message</a>
        <a class="quiet" href="#pricing">See prices</a>
      </div>
    </div>
  </section>

  <section class="svc" id="services" aria-labelledby="svc-h">
    <div class="svc-stage">
      <div class="svc-track">
        <div class="svc-intro">
          <h2 class="h2" id="svc-h">Four kinds of work, each priced on its own.</h2>
          <p>Start with the one that would save you the most time. Each is a separate piece, quoted before I begin, so you see it working before you add the next.</p>
          <p class="note">The examples beside each one are illustrations, not client work.</p>
        </div>

        <article class="svc-panel" id="ai-setup" aria-labelledby="ai-setup-h">
          <h3 class="svc-name" id="ai-setup-h"><button class="svc-open" type="button" data-open="setup-detail" aria-haspopup="dialog">AI setup</button></h3>
          <div class="svc-body">
            <div class="svc-text">
              <p>I start by looking at how your week runs and working out which AI tools are worth paying for. Then I set them up and show your team how to use them.</p>
              <div class="actions">
                <button class="btn btn-ghost" type="button" data-open="setup-detail" aria-haspopup="dialog">See what the setup includes</button>
                <a class="btn btn-ghost" href="#contact">Ask about AI setup</a>
              </div>
            </div>
            <table class="ex-table ex-fit">
              <caption>Where AI fits in a week</caption>
              <thead class="vh"><tr><th scope="col">Task</th><th scope="col">Verdict</th></tr></thead>
              <tbody>
                <tr><td>Writing quotes and estimates</td><td class="late">Good fit</td></tr>
                <tr><td>Answering the same questions</td><td class="late">Good fit</td></tr>
                <tr><td>Sorting the inbox</td><td class="late">Good fit</td></tr>
                <tr><td>Talking with your customers</td><td>Stays with you</td></tr>
              </tbody>
            </table>
          </div>
        </article>

        <article class="svc-panel" id="custom-tools" aria-labelledby="custom-tools-h">
          <h3 class="svc-name" id="custom-tools-h">Custom tools</h3>
          <div class="svc-body">
            <div class="svc-text">
              <p>Small software for the job your off-the-shelf program does badly: a dashboard, a planner, a tracker your staff opens in a browser.</p>
              <a class="btn btn-ghost" href="#contact">Ask about custom tools</a>
            </div>
            <div class="ex-app" role="img" aria-label="A simple dashboard in a browser window: 12 open jobs, 3 due today, 2 waiting on parts, and a bar showing how busy each weekday is.">
              <p class="ex-app-bar"><span></span>Your business, today</p>
              <div class="ex-app-stats">
                <p><b>12</b>Open jobs</p>
                <p><b class="late">3</b>Due today</p>
                <p><b>2</b>Waiting on parts</p>
              </div>
              <div class="ex-app-week">
                <i style="--h:.45">Mon</i><i style="--h:.8">Tue</i><i style="--h:1" class="now">Wed</i><i style="--h:.6">Thu</i><i style="--h:.3">Fri</i>
              </div>
            </div>
          </div>
        </article>

        <article class="svc-panel" id="automations" aria-labelledby="automations-h">
          <h3 class="svc-name" id="automations-h">Automations</h3>
          <div class="svc-body">
            <div class="svc-text">
              <p>A form comes in, the spreadsheet fills itself and the reply goes out. Reminders and follow-ups leave on time without anyone remembering.</p>
              <a class="btn btn-ghost" href="#contact">Ask about automations</a>
            </div>
            <div>
            <ol class="ex-times">
              <li><time>9:02</time><span>A request arrives through your website</span></li>
              <li><time>9:02</time><span>It is added to your spreadsheet</span></li>
              <li><time>9:02</time><span>The customer has your reply</span></li>
            </ol>
            <p class="ex-note">Two days later, the follow-up goes out on its own.</p>
            </div>
          </div>
        </article>

        <article class="svc-panel" id="websites" aria-labelledby="websites-h">
          <h3 class="svc-name" id="websites-h">Websites</h3>
          <div class="svc-body">
            <div class="svc-text">
              <p>A site that loads fast on a phone, says what you do and how to reach you, and does not lock you into an expensive platform.</p>
              <a class="btn btn-ghost" href="#contact">Ask about websites</a>
            </div>
            <div class="ex-phone" role="img" aria-label="A phone showing a simple business website: the business name, what it does, and buttons to call or get directions.">
              <b>Garza Remodeling</b>
              <i>Kitchens and baths in Fort&nbsp;Worth. Free estimates within the week.</i>
              <span class="pill">Call 817 555 0142</span>
              <span class="pill">Directions</span>
              <small>Open today, 7 to 5</small>
            </div>
          </div>
        </article>
      </div>

      <nav class="svc-index" aria-label="Services">
        <a href="#ai-setup" aria-current="true">AI setup</a>
        <a href="#custom-tools">Custom tools</a>
        <a href="#automations">Automations</a>
        <a href="#websites">Websites</a>
      </nav>
      <div class="svc-progress" aria-hidden="true"><span></span></div>
    </div>
  </section>

  <section class="how" id="how" aria-labelledby="how-h">
    <h2 class="h2" id="how-h">How a job goes</h2>
    <ol class="steps">
      <li class="step">
        <span class="step-n" aria-hidden="true">1</span>
        <h3>${FORM_ID ? 'You send me a message' : 'You email me'}</h3>
        <p>Tell me what is slowing you down. A few sentences is plenty.</p>
      </li>
      <li class="step">
        <span class="step-n" aria-hidden="true">2</span>
        <h3>We have a short call</h3>
        <p>We work out whether consulting would even add value for you. If it will not, I will say so.</p>
      </li>
      <li class="step">
        <span class="step-n" aria-hidden="true">3</span>
        <h3>We agree on a plan</h3>
        <p>I write down what I will build, the timeline and the price of each piece. Nothing starts until you agree.</p>
      </li>
      <li class="step">
        <span class="step-n" aria-hidden="true">4</span>
        <h3>I build it and set it up</h3>
        <p>I set it up where your people work, and I show them how to use it.</p>
      </li>
    </ol>
    <div class="statement">
      <p>Not sure whether AI would help? Ask. A few sentences is plenty.</p>
      <a class="btn btn-yellow" href="#contact">Send me a message</a>
    </div>
  </section>

  <section class="pricing" id="pricing" aria-labelledby="pricing-h">
    <h2 class="h2" id="pricing-h">What it costs</h2>
    <div class="prices">
      <div class="price">
        <p class="figure">$1,000</p>
        <div class="price-text">
          <h3>AI setup with 30 days of maintenance</h3>
          <p>I choose and set up the right AI tools for your work, show you and your team how to use them, and stay on call for 30 days to adjust what does not fit.</p>
          <div class="actions">
            <a class="btn btn-green" href="pay/">Buy AI setup</a>
            <button class="btn btn-line" type="button" data-open="setup-detail" aria-haspopup="dialog">See what the setup includes</button>
          </div>
        </div>
      </div>
      <div class="price">
        <p class="figure">By quote</p>
        <div class="price-text">
          <h3>Custom projects and monthly plans</h3>
          <p>A fixed price for each piece, agreed in writing with the scope and timeline before any work begins or payment is collected.</p>
          <a class="btn btn-line" href="#contact">Ask for a quote</a>
        </div>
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
      <p class="about-lede">I enjoy working with AI, and I keep learning it. What I love most is finding the places where it can take time back from menial tasks.</p>
      <div>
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

// ---- Policies (wording unchanged from the first version of the site, except the business name, 2026-12-08)
write('policies/index.html', page({ path: 'policies/', title: 'Policies | Tailor AI Consulting', current: '',
  desc: 'Terms of Service, Privacy Policy and Refund and Cancellation Policy for Tailor AI Consulting.',
  main: `    <section class="page"><div>
      <h1>Policies</h1>
      <p>The terms I work under, how I handle your information, and how refunds and cancellations work.</p>
    </div></section>
    <section class="band"><div class="prose">
      <h2 id="terms">Terms of Service</h2>
      <p>Consulting, software, website, automation, and marketing services are provided by Tailor AI Consulting (John Taylor) based on a written scope and quote agreed to by you before work begins. Once payment is received in full, you own the custom deliverables created specifically for your project, excluding any pre-existing tools or third-party platforms. Services are provided on a best-effort basis, and you are responsible for maintaining any third-party accounts, subscriptions, or content you supply.</p>
      <h2 id="privacy">Privacy Policy</h2>
      <p>This website does not use tracking cookies, advertising pixels, or third-party analytics. If you contact Tailor AI Consulting by email, your name, email address, and project details are used only to respond to your inquiry, deliver requested services, and handle invoicing. Your information is never sold or shared with third parties except as needed to process payments or comply with the law. To request updates or deletion of your contact information, ${FORM_ID ? '<a href="../#contact">send me a message</a>' : `email <a href="mailto:${EMAIL}">${EMAIL}</a>`}.</p>
      <h2 id="refunds">Refund &amp; Cancellation Policy</h2>
      <p>Refunds are handled case by case. If a project is canceled before work is completed or there is an issue with a deliverable, ${FORM_ID ? '<a href="../#contact">send me a message</a>' : `contact <a href="mailto:${EMAIL}">${EMAIL}</a>`} so we can review what has been completed and resolve it fairly. Monthly plans can be canceled anytime before the next billing date by sending an email request, and you will not be billed for future months.</p>
    </div></section>` }));

// ---- Pay (not in the menu; John sends the link). The button goes to Stripe's own secure page.
write('pay/index.html', page({ path: 'pay/', title: 'Pay | Tailor AI Consulting', current: '', robots: 'noindex', nav: false, desc: 'Pay Tailor AI Consulting for AI setup with 30 days of maintenance.',
  main: `    <section class="page"><div>
      <h1>Pay for your AI setup</h1>
      <p>One payment. It takes about a minute.</p>
      <div class="pay">
        <p class="figure">$${pay.dollars.toLocaleString('en-US')}</p>
        <div>
        <h2>${pay.name}</h2>
        <ul><li>The right AI tools chosen and set up for your work</li><li>A walkthrough for you and your team</li><li>30 days of adjustments and support</li></ul>
        <a class="btn btn-yellow" href="${pay.url}">Pay $${pay.dollars.toLocaleString('en-US')}</a>
        <small>You pay by card on Stripe's secure page. A receipt is emailed to you.</small>
        </div>
      </div>
      <p class="aside">Paying for a custom project? Use the link in the email I sent you. Lost it, or have a question first? ${FORM_ID ? '<a href="../#contact">Send me a message</a>' : `<a href="mailto:${EMAIL}">Email me</a>`}.</p>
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
console.log('built home, about, policies, pay, thanks, realestate');
