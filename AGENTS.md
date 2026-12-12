# john-taylor-site

The website of Tailor AI Consulting, John Taylor's AI consulting business ("tailor", not Taylor; the
business name since 2026-12-08, DBA filing in progress). It exists so Stripe (and clients) have a public site to check.
Live at https://tailoraiconsulting.com (also https://tailoraiconsulting.pages.dev). Everything is on John's personal
accounts, kept apart from Westrom work (moved 2026-12-08): the repo is GitHub `johntayloriv02-coder/john-taylor-site`,
the site is the Cloudflare Pages project `tailoraiconsulting`, and the domain is registered and its DNS kept in the same
Cloudflare account (`tailoraiconsulting.com` and `www` are CNAMEs to `tailoraiconsulting.pages.dev`, proxied). The old
Render copy (service "johntaylor-AI Consulting", Westrom Group team) and `render.yaml` were deleted 2026-12-08. The repo is PUBLIC: never commit a secret or anything private.

## How it is built

- Plain static files, no framework. A push to `main` publishes: `.github/workflows/publish.yml` uploads the tracked
  files a browser needs to Cloudflare Pages with wrangler (repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`).
  `.github/`, `research/`, `tools/`, `AGENTS.md`, `CHANGELOG.md`, `.gitignore` and `payments.json` stay off the live
  site (since 2026-12-11); a new file that is not for visitors has to be added to that list in the workflow. Nothing is
  built there, so commit the rebuilt pages. Response headers live in `_headers`. Pages drops `.html` and adds the
  trailing slash itself (`/about` answers with a redirect to `/about/`).
- Git here pushes as the personal account: `.git/config` sets a repo-local credential helper that hands git
  `gh auth token --user johntayloriv02-coder`. Never `gh auth switch`; the work account stays the default.
- Do not edit the `.html` files by hand. They are written by two small scripts so the header and footer match:
  - `node tools/build-pages.mjs` writes `index.html`, `pricing/`, `about/`, `policies/`, `pay/`, `thanks/` and `realestate/`.
  - `node tools/build-intake.mjs` writes `intake/`.
- Every page links the stylesheet, the scripts and John's photo by an address with a fingerprint on the end
  (`styles.css?v=737c517d`, `ver()` in `tools/build-pages.mjs`). The live site lets browsers keep those files for
  four hours but never the pages, so without it a returning visitor gets a new page with the old stylesheet
  (2026-12-11: the photo drew over the words on John's screen). **After changing `styles.css`, `site.js`, `home.js`,
  `intro.js` or a photo, run `node tools/build-pages.mjs` and commit the pages too**, or visitors keep the old file.
- **After a push, look at the live page in a real browser** (John, 2026-12-11), without a made-up `?v=` on the
  address: a check that skips the browser's kept copies does not see what a returning visitor sees.
- `styles.css` is the one stylesheet. `site.js` runs on every page: the gliding scroll
  (`vendor/lenis.min.js`, kept in the repo, no outside script), menu jumps, the "Back to top" button and the rising headings.
  `home.js` runs the home page only: the sideways services strip.
  The AI setup details open as a sheet over the home page (a `<dialog>` built from `setupSteps` in
  `tools/build-pages.mjs`; any button marked `data-open` opens it, `site.js` does the rest). It must only
  say what the pricing section and the common questions already promise.
  A button marked `data-ask="AI setup"` starts the visitor's message with "I am asking about AI setup." (`home.js`).
  From another page the same thing is a link to `/?ask=AI%20setup#contact` (`askLink` in the build script).
  The build also writes `404.html`, `robots.txt` and `sitemap.xml`, and each public page's search and sharing tags.
  The two typefaces are files in `vendor/fonts/` (no outside font service; the Privacy Policy relies on that).
  `intro.js` and `intro-scene.js` are the home page's entry animation (a fly-in over a line-drawn
  Main Street, then "I keep people in the people business."). It plays once per visit (John tried every refresh and
  preferred this), only for people arriving from outside the site, never for reduced-motion visitors; `vendor/three.module.min.js`
  loads only when it plays. `?intro=1` replays it; `?introAt=0.5` freezes it for screenshots.
- Preview: `python3 -m http.server 5190` in this folder, then http://localhost:5190.
  `?flat` lays the services strip out flat, for one long screenshot.
  `?p=0.5` parks the services strip halfway and `?at=pricing` opens at a section, for screenshots.

## Rules

- The name on the site is Tailor AI Consulting. John's own name stays in three places: the contact line, the
  Terms ("Tailor AI Consulting (John Taylor)", until the DBA is filed) and the real estate page (his licence name).
- **Prices are on the site; still no button that takes money from a stranger** (John, 2026-12-10, building in Jon
  Westrom's feedback; this replaces the 2026-12-08 "no prices" rule). Pricing has its own page, `/pricing/`, in the
  menu: a free one-hour consultation, the AI setup at a one-time $300 to $900 depending on how simple or complex it
  is, and three monthly plans for recurring work, topping out at $1,000 a month. The home page shows three
  figures and a link, and its main buttons all say "Book a free consultation". The figures live in `PRICES` and
  `PLANS` at the top of `tools/build-pages.mjs`; the common questions, the setup pop-up and the page descriptions
  read from them. The monthly plans are the "care tiers" model, one of three John was shown on 2026-12-10; ask
  him before changing the model. The exact price is still agreed in writing after the consultation, then an
  invoice or pay link from `tools/stripe.mjs`. No Buy button.
- **The top of the home page is John's layout** (2026-12-11): the stacked logo with "I keep people in the people
  business." small under it, inside a yellow outlined label with a row of stitching (it is the page's `h1`); the
  "Missed calls" sentence centred under that; then the "Book a free consultation" button in the middle of the
  screen, side to side and top to bottom, so a visitor arriving from a link finds it under the pointer
  (`.hero-top` in `styles.css` is as tall as half the screen less the header and half the button; on a short laptop
  screen the button lands a little below the middle). The old headline, "I find the work your business still does
  by hand, and build AI to do it.", is no longer on the page; it lives on in the page description and the share
  picture. The home page's top bar has no logo, because the label is the logo.
- **The home page sells the pain first**: right under the top section sits "The week I can give back", a pale
  green band holding a table of eight rows read across: what the owner says, what I build, what changes (`more`
  in `tools/build-pages.mjs`). History, all 2026-12-11: it replaced the rows of pictures that Jon Westrom's
  feedback had led to; a first version listed fourteen pains and John found it hard to follow, so he picked this
  table from three mock-ups ("less is more"). Do not add rows or bring the pictures back unless he asks. The band
  ends with "I only take a handful of these calls each week, so book yours now." and a "Book a free consultation"
  button; John may give a real number of calls to put there.
- **Name the things I build** (John, 2026-12-11): dashboards, route planners, quotes, invoicing, websites, product
  shots, promo videos, ads; the table carries them. The services strip stays at two panels, AI setup and Custom
  jobs: a third, Marketing, was built and John had it taken off the same day. The Terms still list the services
  without marketing; their wording is John's, so ask him before adding it.
- **Team language** (John, 2026-12-11): he expects to pay other people out of the business to help build, as
  contractors, never W-2 employees. The site says so without claiming a staff: "my team" means specialists he
  chooses and briefs, he stays the one point of contact and answers for the work ("You deal with me", About, and
  the question "Is it only you?"). Do not write "we", "our staff" or "employees", and do not count or name people.
- Refunds: a full refund if the client is not satisfied (John's rule, 2026-12-08). The Refund policy, the pricing
  section, the pop-up and the common questions all say so; keep them in step.
- Button labels: the main yellow buttons say "Book a free consultation" (they open the message form with the
  message started); the menu's button says "Free consult" at every width (one label, short enough for a 320-pixel
  phone); the plain contact links in the footer and the policies say "Send me a message". Buttons about one
  thing say "Ask about ...". All of the message-starting ones carry `data-ask`. Do not repeat a sentence across
  one page (a 2026-12-10 review counted "Send me a message" five times on the home page).
- The message form has an optional "When suits you for the free hour?" box: that is the booking route. No
  calendar service, no new accounts (2026-12-10). `/intake/` is John's private notes, never a client form.
- Every page carries share tags (`og:image`, `twitter:card` summary_large_image) pointing at `og.png`, 1200 by 630,
  drawn by `node tools/build-og.mjs` (needs chromium) from the logo and the headline. Run it again when either changes.
- The header must not scroll sideways at 320, 360, 390, 768, 1024 or 1280 pixels wide. Below 900 the logo sits
  above the menu. At 400 and under the menu drops "How it works" so the other links stay a readable size.
- Content stops growing at 1440 pixels wide and stays centred (`--m` in `styles.css`; `--edge` is the plain screen
  margin). The yellow bands and the sliding services strip still run edge to edge.
- "Back to top" shows only while the visitor scrolls back up (`site.js`), so it never covers what they are reading.
- John's phone number is not on the site yet: `PHONE` at the top of `tools/build-pages.mjs` is empty, and filling it
  in shows it (contact line, About, the business details search engines read).
- John's photo is `img/john.jpg` (taller than wide, 4 by 5, 1280 by 1600; added 2026-12-11, a Higgsfield headshot
  made from a wedding photo). It shows on About and in the home page's "You deal with me" section, through the
  `photo` helper in `tools/build-pages.mjs`. Browsers are handed two smaller copies first, `img/john-560.webp` and
  `img/john-960.webp`. To change the photo, replace the file, make the two copies again
  (`magick new.png -resize 960x1200 -quality 80 img/john-960.webp`, and `560x700` for the other) and rebuild; without the file About shows a dashed box marked "Photo of John goes here"
  (`PHOTO_PATH` in `tools/build-pages.mjs`). `PHOTO=/some/file.jpg node tools/build-pages.mjs` previews another one.
- The entry animation runs at 1.5 times its written speed (`SPEED` in `intro.js`); John likes it but it ran long.
  Keep the line "I keep people in the people business." (John, 2026-12-08).
- The home page and menu are AI consulting only. Stripe checks that the site matches what is charged for.
- No portfolio and no employer: John chose a plain consulting site (2026-12-04). The examples in the
  services strip are invented and the page says so. Do not add client names, Westrom tools or screenshots.
- Keep Terms of Service, Privacy Policy and Refund & Cancellation Policy (on `policies/`, linked in every footer).
  Their wording is John's; do not rewrite it without asking.
- Design (John picked it from three options): a bottle-green field, cream type, one pale yellow used for
  the pricing band and the main buttons. The pricing band is pale green too, no longer yellow (John, 2026-12-11; About's values band is still yellow). Not all one green (John, 2026-12-11): "The week I can give back" is a pale green
  band with dark type (`--sage`) and "How it works" sits on a lighter green (`--green-mid`). Newsreader (headings, prices) and Hanken Grotesk (body).
  The paragraph under a page's headline and the one beside each section heading are also Newsreader, larger and
  in full cream (John, 2026-12-11, picked from three mock-ups; he also looked at three other body typefaces and
  kept Hanken Grotesk). The short detail lines stay Hanken Grotesk in `--fg-body`; labels and captions use the
  dimmer `--fg-2`.
  Motion is one small vocabulary used on every page, nothing else: the services section pins and slides
  sideways on the home page; big headings rise once; row rules draw in from the left; the yellow band
  opens from the margins; big numerals and prices drift slightly; the pinned services strip fades out at both
  edges so a panel sliding in never looks cut off; pages cross-fade while the name and
  menu stay put. Phones and reduced-motion visitors get the plain page. Menu links cross-fade straight
  to their section so the strip never plays in fast-forward. Section spacing follows screen height so a
  section fits one screen. No all-caps small labels, no arrows on buttons, no monospace prices.

## Message form

The contact section can show a message form instead of John's email address. It posts to Formspree,
which forwards to his inbox. It is on since 2026-12-04; the Formspree form ID is in `FORM_ID` at the
top of `tools/build-pages.mjs` (the ID is safe to be public); with it empty the pages show the
email address instead. `FORM_ID=x node tools/build-pages.mjs` previews the form; rebuild without it before committing.

## Taking payment

- `pay/` only says how paying works: John emails an invoice or pay link for the agreed amount. Until 2026-12-10 it
  held one button for a fixed $1,000 AI setup; the setup is now priced per client, so the button is gone. The old
  $1,000 payment link still exists in Stripe and in `payments.json` (`tools/stripe.mjs` reads that file); nothing
  on the site points at it. No page links to `pay/` and search engines are told to skip it.
- `tools/stripe.mjs` (reads `STRIPE_SECRET_KEY` from the gitignored `.env`; the key is LIVE):
  `check`, `setup`, `link "What it is" 2500` (a one-payment link for a custom piece) and
  `invoice client@email "Client name" "What it is" 2500` (a draft invoice; nothing is sent), `invoices` (the
  last ten and where each stands) and `send in_...` (emails a draft to the client, due in 14 days).
  The usual order: `invoice`, John looks at the draft, John says send, `send`.
  Never charge, send an invoice or change a price without John saying so.

## The private intake page (`/intake/`)

- John's private notes: the interview guide for new clients, notes from an AI consulting course video and
  a guide to what Stripe can do (`private/intake.md`, `video-notes.md`, `stripe-guide.md`). A static site has no real login, so the text is encrypted on
  this computer and only the scrambled copy is published; the page asks for a passphrase to open it.
- The readable text is `private/intake.md` and the passphrase is `private/passphrase.txt`. `private/` is
  gitignored and exists only on John's computer. Never commit it, never print the passphrase.
- To change the interview: edit `private/intake.md`, run `node tools/build-intake.mjs`, push.

## The real estate page (`/realestate/`)

- John is a Texas sales agent sponsored by Westrom Group Company. Any page about that is an advertisement
  under Texas rules, and the broker (Jon Westrom) is responsible for it.
- It is HELD BACK: `realestate/` is gitignored and `REAL_ESTATE_LIVE` in `tools/build-pages.mjs` is false.
  To publish after Jon approves: remove `realestate/` from `.gitignore`, set the flag to true (this adds
  the two required Texas Real Estate Commission links to every footer, home page included), rebuild, push.
- Never in the menu. Keep the broker's name at least half the size of John's name, keep both TREC links
  with their exact wording, no titles, rankings, listings or claims without the broker's approval.

Each push adds an entry to `CHANGELOG.md`.

## The digital business card (`/card/`)

- John's card is a page on this site, https://tailoraiconsulting.com/card/ (John, 2026-12-09: he dropped Blinq
  because he wants a card an agent builds and updates; no card service offers that at a one-person price).
  `tools/build-pages.mjs` writes the page and its contact file `card/john-taylor.vcf`. To change a detail,
  change it there, rebuild, push. No page links to the card and search engines are told to skip it.
- The QR code (`card/qr.svg`) only holds the page's address, so it stays the same when details change; printed
  copies keep working. Never move the page.
- `CARD_PHONE` is the number on the card and in the contact file only. `PHONE` (the rest of the site) is still
  empty; fill it only when John says the number should be on the whole site.
- The card uses the logo, no photo of John (his choice). The contact file carries the square logo as its picture
  (`card/contact-photo.jpg`). Not done: Apple Wallet (needs a $99 a year developer account) and Google Wallet.

## The logo (`research/logos/`)

- **The logo is the dart** (John, 2026-12-09, picked from five options): TAILOR in capitals with a tailor's dart
  standing where the A goes, a yellow dot at its point. **It is stacked** (John, 2026-12-11, picked from four
  Higgsfield sketches and then redrawn in the script): AI CONSULTING sits under the name in spaced capitals, and the
  dart is the typeface's own A with its crossbar out and a broken fold line down the middle. Every page's top bar carries it, except the home page, whose top section shows it large (the link's spoken name
  is "Tailor AI Consulting, home"), and the browser tab and phone home screen use its first two letters.
- Draw or change a logo in `research/logos/build.mjs` and run it with node; never edit its output by hand. Its
  output is the option files and `options.html` beside it (all five options are kept), plus the chosen logo for
  the site: `tools/logo.html` (read by `tools/build-pages.mjs`, so run that next) and `favicon.svg`.
  After the icon changes, take the two picture copies again:
  `rsvg-convert -w 180 -h 180 -b '#0F4A3A' research/logos/tailor-5-dart-icon.svg -o apple-touch-icon.png`, and
  `favicon.ico` from 16, 32 and 48 pixel `rsvg-convert` pictures of `favicon.svg` joined with `magick`.
- The words are the site's two typefaces turned into outlines, so no logo file needs a font. Only when a
  logo's wording, weight or spacing changes: add it to `WORDS` in `outline.py` and run that (it needs
  `pip install fonttools brotli uharfbuzz` in a throwaway virtual environment), which rewrites `type.json`.
- After the icon changes, also take the card's contact picture again:
  `rsvg-convert -w 320 -h 320 -b '#0F4A3A' research/logos/tailor-5-dart-icon.svg -o c.png`, then
  `magick c.png -quality 90 card/contact-photo.jpg`, and run `node tools/build-og.mjs` for the share picture.
- Higgsfield can sketch logo directions, but its pictures are never the logo: letters come out wrong and there is
  no clean file. A picked sketch is redrawn in `build.mjs`.
- `research/` is in the repo but the publish workflow leaves it off the live site.
- A logo has to carry both halves of the brief (John, 2026-12-08): the tailor idea and the catchphrase
  "I keep people in the people business."
