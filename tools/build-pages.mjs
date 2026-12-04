// Builds the public pages from one shared header and footer, so they never drift apart.
// Run: node tools/build-pages.mjs   (writes index.html, services/, policies/)
import { writeFileSync, readFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const EMAIL = 'john.taylor.iv02@gmail.com';
const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Geist:wght@400;500;600&display=swap" rel="stylesheet">';
// Real estate: set to true only after Jon Westrom (sponsoring broker) has approved the page.
// While false, the page is built for review but the home page footer carries no real estate links.
const REAL_ESTATE_LIVE = false;
const IABS = 'https://westromgroup.com/wp-content/uploads/2026/07/information_about_brokerage_services__buyer_tenant____1_26.pdf';
const CPN = 'https://www.trec.texas.gov/sites/default/files/pdf-forms/CN%201-5.pdf';
const trecLinks = `<a href="${IABS}">Texas Real Estate Commission Information About Brokerage Services</a>
        <a href="${CPN}">Texas Real Estate Commission Consumer Protection Notice</a>`;
const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export function page({ path, title, desc, current, main, robots, nav = true }) {
  const up = path === '' ? '' : '../';
  const link = (href, label, key) => `<a href="${up}${href}"${current === key ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${desc}">${robots ? `\n  <meta name="robots" content="${robots}">` : ''}
  ${FONTS}
  <link rel="stylesheet" href="${up}styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to main content</a>
  <header class="top">
    <div class="wrap top-row">
      <a class="name" href="${up || './'}"><i></i>John Taylor <span>AI Consulting</span></a>
      ${nav ? `<nav aria-label="Primary">
        ${link('services/', 'Services', 'services')}
        ${link('#how', 'How it works', 'how')}
        ${link('#pricing', 'Pricing', 'pricing')}
        ${link('#contact', 'Contact', 'contact')}
      </nav>` : ''}
    </div>
  </header>
  <main id="main">
${main}
  </main>
  <footer class="foot">
    <div class="wrap foot-row">
      <nav aria-label="Policies">
        <a href="${up}policies/#terms">Terms of Service</a>
        <a href="${up}policies/#privacy">Privacy Policy</a>
        <a href="${up}policies/#refunds">Refund &amp; Cancellation Policy</a>
        <a href="mailto:${EMAIL}">${EMAIL}</a>${REAL_ESTATE_LIVE || current === 'realestate' ? '\n        ' + trecLinks : ''}
      </nav>
      <p>&copy; 2026 John Taylor, Dallas–Fort Worth, Texas</p>
    </div>
  </footer>
  <script src="${up}site.js" defer></script>
</body>
</html>
`;
}

const services = [
  { id: 'ai-setup', name: 'AI setup', icon: '<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="3"/>',
    short: 'Select, configure and secure the right AI tools for your daily work, devices and team workflows.',
    more: ['Choosing which AI tools are worth paying for, and which are not', 'Setting them up on your computers and phones, with sensible privacy settings', 'Showing you and your team how to use them for the work you already do'] },
  { id: 'custom-projects', name: 'Custom projects', icon: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    short: 'Focused one-off builds tailored to a specific bottleneck, data workflow or internal process.',
    more: ['One problem, one fixed scope, one fee', 'Cleaning up and connecting data that lives in too many places', 'Replacing a slow manual process with something that runs itself'] },
  { id: 'websites', name: 'Website building', icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
    short: 'Fast, mobile-friendly websites designed for clarity, search visibility and straightforward upkeep.',
    more: ['A clean site that says what you do and how to reach you', 'Built to load quickly and read well on a phone', 'Set up so you are not locked into an expensive platform'] },
  { id: 'custom-software', name: 'Custom software', icon: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    short: 'Purpose-built web apps, internal dashboards and utilities shaped around how your business operates.',
    more: ['Dashboards that pull your numbers into one place', 'Small web apps for the job your off-the-shelf software does badly', 'Tools your staff can open in a browser, with nothing to install'] },
  { id: 'automations', name: 'Automations', icon: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    short: 'Connect forms, email, spreadsheets and scheduling tools to cut out repetitive manual entry.',
    more: ['A form submission that fills the spreadsheet and sends the reply', 'Reminders and follow-ups that go out on time without anyone remembering', 'Reports that build themselves on a schedule'] },
  { id: 'marketing', name: 'AI-powered marketing', icon: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
    short: 'Practical systems for local visibility, content drafting, lead follow-up and campaign support.',
    more: ['Getting found locally: your business listing, reviews and search basics', 'Drafting posts, emails and ads faster, in your own voice', 'Making sure every new lead gets a prompt follow-up'] },
];

const steps = `<ol class="steps">
          <li><strong>You email me</strong>the problem you want solved.</li>
          <li><strong>I send a written scope</strong>with the timeline and fee, before any work begins.</li>
          <li><strong>I build it</strong>and show you the result.</li>
          <li><strong>You pay, and it is yours</strong>Custom work belongs to you once it is paid in full.</li>
        </ol>`;
const contact = `<section id="contact" class="band" aria-labelledby="contact-heading">
      <div class="wrap">
        <h2 id="contact-heading">Contact</h2>
        <p class="lede">Email me to discuss a project, ask about monthly plans, or request support for an existing service.</p>
        <a class="email" href="mailto:${EMAIL}">${EMAIL}</a>
        <p class="who">John Taylor, Dallas–Fort Worth, Texas</p>
      </div>
    </section>`;

// ---- Home
writeFileSync(new URL('index.html', root), page({ path: '', title: 'John Taylor | AI Consulting in Dallas–Fort Worth', current: '',
  desc: 'John Taylor, AI consulting in Dallas–Fort Worth, Texas. AI setup, custom software, websites, automations and marketing for small businesses and individuals.',
  main: `    <section class="hero" aria-labelledby="hero-heading">
      <div class="wrap">
        <h1 id="hero-heading"><span>AI that does</span><span>the busywork</span><span>for you.</span></h1>
        <p class="hero-sub">AI tools, custom software and automations for small businesses and individuals. Built for real work, without extra complexity.</p>
        <div class="cta-row">
          <a class="btn" href="#contact">Contact for a quote</a>
          <a class="btn btn-quiet" href="services/">See the services</a>
          <p class="where">Based in Dallas–Fort Worth, Texas</p>
        </div>
      </div>
    </section>

    <section id="services" class="band" aria-labelledby="services-heading">
      <div class="wrap">
        <h2 id="services-heading">Services</h2>
        <div class="grid three">
${services.map(s => `          <a class="panel" href="services/#${s.id}">${icon(s.icon)}<h3>${s.name}</h3><p>${s.short}</p></a>`).join('\n')}
        </div>
      </div>
    </section>

    <section id="how" class="band" aria-labelledby="how-heading">
      <div class="wrap">
        <h2 id="how-heading">How a job goes</h2>
        ${steps}
      </div>
    </section>

    <section class="band" aria-label="About and pricing">
      <div class="wrap pair">
        <div id="about">
          <h2 class="h2">About</h2>
          <p>I am based in Dallas–Fort Worth, Texas, and I help small businesses and individuals put AI to work in ways that are practical, reliable and easy to maintain.</p>
          <p>Every engagement starts with the actual problem you want solved: saving time on routine admin, launching a clean website, automating follow-ups, or building custom software that fits your day-to-day operations.</p>
        </div>
        <aside id="pricing" class="panel pricing" aria-labelledby="pricing-heading">
          <h2 id="pricing-heading" class="h2">Pricing</h2>
          <p class="lead">Project-based and monthly plans. Contact me for a quote.</p>
          <p>Every project or monthly support plan includes a clear written scope, timeline and fee before any work begins or payment is collected.</p>
        </aside>
      </div>
    </section>

    ${contact}` }));

// ---- Services
writeFileSync(new URL('services/index.html', root), page({ path: 'services/', title: 'Services | John Taylor, AI Consulting', current: 'services',
  desc: 'What John Taylor builds for small businesses and individuals in Dallas–Fort Worth: AI setup, custom projects, websites, custom software, automations and AI-powered marketing.',
  main: `    <section class="page-head hero-lite" aria-labelledby="page-heading">
      <div class="wrap">
        <h1 id="page-heading">Services</h1>
        <p>Six kinds of work, all quoted in writing before anything starts. Not sure which one fits? Email me the problem and I will tell you.</p>
      </div>
    </section>
    <section class="band" aria-label="Service list">
      <div class="wrap grid">
${services.map(s => `        <article id="${s.id}" class="panel prose">${icon(s.icon)}<h3>${s.name}</h3><p>${s.short}</p><ul>${s.more.map(m => `<li>${m}</li>`).join('')}</ul></article>`).join('\n')}
      </div>
    </section>
    <section id="how" class="band" aria-labelledby="how-heading">
      <div class="wrap">
        <h2 id="how-heading">How a job goes</h2>
        ${steps}
      </div>
    </section>
    <section id="pricing" class="band" aria-labelledby="pricing-heading">
      <div class="wrap">
        <h2 id="pricing-heading">Pricing</h2>
        <p class="lede">Project-based and monthly plans. Contact me for a quote. Every project or monthly support plan includes a clear written scope, timeline and fee before any work begins or payment is collected.</p>
      </div>
    </section>
    ${contact}` }).replace('href="../#how"', 'href="#how"').replace('href="../#pricing"', 'href="#pricing"').replace('href="../#contact"', 'href="#contact"'));

// ---- Policies (wording unchanged from the first version of the site)
writeFileSync(new URL('policies/index.html', root), page({ path: 'policies/', title: 'Policies | John Taylor, AI Consulting', current: '',
  desc: 'Terms of Service, Privacy Policy and Refund and Cancellation Policy for John Taylor, AI Consulting.',
  main: `    <section class="page-head" aria-labelledby="page-heading">
      <div class="wrap">
        <h1 id="page-heading">Policies</h1>
        <p>The terms I work under, how I handle your information, and how refunds and cancellations work.</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap prose">
        <h2 id="terms">Terms of Service</h2>
        <p>Consulting, software, website, automation, and marketing services are provided by John Taylor based on a written scope and quote agreed to by you before work begins. Once payment is received in full, you own the custom deliverables created specifically for your project, excluding any pre-existing tools or third-party platforms. Services are provided on a best-effort basis, and you are responsible for maintaining any third-party accounts, subscriptions, or content you supply.</p>
        <h2 id="privacy">Privacy Policy</h2>
        <p>This website does not use tracking cookies, advertising pixels, or third-party analytics. If you contact John Taylor by email, your name, email address, and project details are used only to respond to your inquiry, deliver requested services, and handle invoicing. Your information is never sold or shared with third parties except as needed to process payments or comply with the law. To request updates or deletion of your contact information, email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
        <h2 id="refunds">Refund &amp; Cancellation Policy</h2>
        <p>Refunds are handled case by case. If a project is canceled before work is completed or there is an issue with a deliverable, contact <a href="mailto:${EMAIL}">${EMAIL}</a> so we can review what has been completed and resolve it fairly. Monthly plans can be canceled anytime before the next billing date by sending an email request, and you will not be billed for future months.</p>
      </div>
    </section>` }));
// ---- Real estate (not in any menu). Texas advertising rules: the broker's name must be at least half
// the size of the largest contact information, and both TREC links must be easy to see. Do not add
// titles, rankings, listings or claims here without the broker's approval.
writeFileSync(new URL('realestate/index.html', root), page({ path: 'realestate/', title: 'John Taylor, Sales Agent | Westrom Group Company', current: 'realestate', nav: false, robots: 'noindex',
  desc: 'John Taylor is a licensed Texas real estate sales agent sponsored by Westrom Group Company.',
  main: `    <section class="page-head" aria-labelledby="page-heading">
      <div class="wrap">
        <h1 id="page-heading" class="agent">John Taylor <span>Sales agent</span></h1>
        <p class="broker">Westrom Group Company</p>
        <p>I am a licensed Texas real estate sales agent. My sponsoring broker is Westrom Group Company.</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap prose">
        <h2>Real estate help in the Fort Worth area</h2>
        <p>If you are thinking about buying, selling or leasing a home, email me and tell me what you are looking for. I will reply with the next step.</p>
        <p><a href="mailto:${EMAIL}">${EMAIL}</a></p>
        <h2>Required notices</h2>
        <ul class="notices">
          <li><a href="${IABS}">Texas Real Estate Commission Information About Brokerage Services</a></li>
          <li><a href="${CPN}">Texas Real Estate Commission Consumer Protection Notice</a></li>
        </ul>
        <p>All real estate services are provided through Westrom Group Company, a licensed Texas real estate broker.</p>
      </div>
    </section>` }));
console.log('built home, services, policies, realestate');
