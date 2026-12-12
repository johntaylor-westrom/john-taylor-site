# Changelog

## 2026-12-11: More pain points, a Marketing service and lighter greens

John asked for more ways for a visitor to see how AI helps, and for the page not to be all one green.

- "Where the week goes" and its pictures are gone. In its place, on a pale green band, "The week I can give back":
  a table of eight rows read across (what the owner says, what I build, what changes), picked by John from three
  mock-ups. It ends with a "Book a free consultation" button and a line saying only a handful of calls are taken
  each week.
- The services strip keeps its two panels. Custom jobs now lists dashboards, route planners, quotes and invoices,
  and automations.
- Team language: "You deal with me", About and a new question, "Is it only you?", say that specialists from
  John's team step in when a job needs more hands, and that he stays the one point of contact.
- "How it works" sits on a lighter green, and the pricing band is pale green instead of yellow.

## 2026-12-11: A centred top section with the logo in a label

John's layout for the top of the home page: the big headline is gone. In its place the stacked logo, with "I keep
people in the people business." small under it, sits in a yellow outlined label; the "Missed calls" sentence is
centred under it; and the "Book a free consultation" button sits in the middle of the screen, so a visitor arriving
from a link finds it under the pointer. "See what it costs" moved under the button. The home page's top bar no longer
repeats the logo. The entry animation now centres its line where the label appears and draws its horizon on the rule
that closes the section. The old headline stays in the page description and the share picture.

## 2026-12-11: Intro paragraphs in the heading typeface

John found the small paragraphs plain. The paragraph under each page's headline and the one beside each section
heading ("Where the week goes", "What it costs", "Monthly plans", the services intro) are now set in Newsreader,
larger and in full cream, so they read as part of the headline. The short detail lines keep Hanken Grotesk and are
a little brighter (`--fg-body`). Picked from three mock-ups; three other body typefaces were tried and dropped.

## 2026-12-11: Section intros line up with their headings

The short paragraph beside "Where the week goes", "What it costs" and "Monthly plans" sat level with the bottom of
the heading and read as off-centre. It now sits level with the heading's middle.

## 2026-12-11: The stacked logo

John picked the stacked sketch from four Higgsfield takes on the logo. Redrawn in `research/logos/build.mjs`:
AI CONSULTING sits under TAILOR in spaced capitals, and the dart is now the typeface's own A with its crossbar
out (thin leg, thick leg, feet) and the pattern's fold line down the middle. The top bar, browser-tab icon, phone
icon, card contact picture and share picture all use it.

## 2026-12-11: Returning visitors got the old stylesheet

After the push above, the home page drew John's photo over the words for anyone who had visited in the last four
hours: the live site lets browsers keep `styles.css` that long, so the new page arrived with the old stylesheet.
Every page now links the stylesheet, scripts and photo by an address that changes when the file does
(`styles.css?v=...`), so a page and its files always arrive together.

## 2026-12-11: Fuller pages and quick fixes

From the five-reviewer critique (steps 1 and 2 of the list John approved).

- Big screens: content now stops at 1440 pixels and stays centred instead of stretching.
- About: John's photo is about twice the size, in its own column, with all the words beside it; on a phone it fills
  the column. The values text is larger.
- Home: the top section is shorter on tall screens so "Where the week goes" shows under it, and its buttons sit
  under the paragraph. The extra "Not sure whether AI would help?" strip under "How it works" is gone.
- Pain pictures: no more doubled line under the paper drawings; on a phone they take less room.
- The photo's backdrop is warmed to the site's cream, and browsers get smaller copies (18 KB and 46 KB, was 218 KB).
- "Back to top" shows only while scrolling back up. The contact button no longer stretches. Keyboard focus follows
  menu jumps. The phone menu drops "How it works" at 400 pixels and under so the rest stays readable.
- Pricing: "a month" stays beside each plan's price so the three columns line up.
- The live site no longer serves the build tools, `AGENTS.md`, `CHANGELOG.md`, `.gitignore` or `payments.json`.
- Shorter search titles and descriptions. "Recognise" is now "Recognize". "$300, $600 or $1,000" reads correctly.

## 2026-12-11: John's photo

- `img/john.jpg` (1280 by 1600) now shows on About and in the home page's "You deal with me" section; the
  dashed placeholder is gone. It is a headshot made with Higgsfield (Seedream 5.5) from one of John's wedding
  photos: boutonniere removed, plain backdrop, colored from a second photo. John picked it from four versions.

## 2026-12-10: Fixes from a review of the live site

- The menu button says "Free consult" at every width and starts the message; the header no longer scrolls sideways
  at 320 or 768 pixels wide (checked at 320, 360, 390, 768, 1024 and 1280).
- The message form asks, optionally, when suits the visitor for the free hour. How it works step 1 is "You book the
  free hour".
- About: room for John's photo (a marked placeholder until `img/john.jpg` exists), a few lines on living and working
  in Tarrant County, and a lede that no longer reads like a beginner's.
- Repeated lines cut (the form note, About's and Pricing's contact lines); "illustration, not client work" became
  "An example week: the names and numbers are made up".
- Every page has a share picture (`og.png`, 1200 by 630) and large-card share tags.
- The pinned services strip fades out at its edges, so the next panel no longer looks cut off.
- The Terms list the services the site offers (AI setup, custom tools, automations, websites, ongoing support);
  they named marketing, which is not offered.

## 2026-12-10: Jon Westrom's feedback

After a study of five small-business AI consulting sites and of what owners say slows them down.

- New section under the headline, "Where the week goes": four pains in an owner's words (missed calls, estimates at
  night, chasing invoices, not knowing where to start), each with a picture of today and a picture of it fixed.
- Pricing has its own page, in the menu: a free one-hour consultation, the AI setup at a one-time $300 to $900
  with what moves the price, and three monthly plans (Keep it running $300, Keep improving $600, Everything looked
  after $1,000). The home page shows three figures and a link to it. The common questions and the AI setup pop-up
  say the same, and one new question answers "Is there a large fee up front?".
- The pay page no longer has a $1,000 button; it says a client pays from the invoice or pay link John emails.
- New section "You deal with me, start to finish": who John is, three promises, and room for his photo.
- The main buttons say "Book a free consultation" and start the message for the visitor.

## 2026-12-09: John's digital business card

- New page `/card/`: John's name, phone, email and website, a "Save my contact" button that hands over a contact
  file, a share button on phones, and a QR code that opens the page. Nothing links to it; John shows or sends it.

## 2026-12-09: The logo

- The site has a logo: TAILOR in capitals with a tailor's dart for its A (the wedge sewn into cloth so it fits a
  body), a yellow dot at its point. It is in the top bar of every page and is the browser-tab and phone icon.
- The five options John chose from are kept in `research/logos/` (not published on the site).

## 2026-12-08: Moved to John's personal accounts

- The repo moved from the work GitHub account to `johntayloriv02-coder`, and the site from Render (Westrom Group team)
  to the Cloudflare Pages project `tailoraiconsulting`; `tailoraiconsulting.com` and `www` now point there.
- A GitHub workflow publishes on every push to `main`; `_headers` keeps the long cache on the font files.

## 2026-12-08: Message first, no prices, and the review fixes

After a click-through review by four reviewers (phone visitor, desktop buyer, designer, competitor research).

- No prices and no Buy button on the site. "Send me a message" is the way in; the pricing section now says how
  pricing works: one fixed price per job, in writing, and a full refund if not satisfied. The pay page stays for
  clients John sends there, but nothing links to it.
- Refund policy: a full refund if the client is not satisfied (John's rule). The Privacy Policy now says the
  message form is delivered by Formspree.
- John's name opens the About page, and his email address is under the form, on About and in the footer.
- Examples a tradesman would recognise: estimates from job notes, texting back a missed call, chasing unpaid invoices.
- Buttons: one wording, "Send me a message"; "Ask about AI setup" and "Ask about a custom job" are the yellow
  buttons in their panels and start the message for the visitor. The big "AI setup" name is no longer a hidden button.
- Search: a sitemap, a robots file, a proper not-found page, sharing tags, business details for search engines,
  and "Dallas-Fort Worth" in the home page title.
- "Back to top" is a quiet green pill and is gone on phones, where it covered text.
- Keyboard: tabbing into the sideways strip brings the panel into view; form boxes show a clear outline when selected.
- Layout: the four steps no longer squeeze between 900 and 1150 wide; panel content rests on the bottom line on
  tall screens; the pop-up keeps its button in view on short screens.
- The form says a reply comes within one business day, and a failed send shows the email address.
- Fonts are served by the site itself instead of Google (one fewer outside service, faster first paint).
- The entry animation runs half as fast again: about four seconds instead of six.
- `tools/stripe.mjs` gained `invoices` and `send`.

## 2026-12-08: The Send message button is visible again

- The yellow "Send message" button on the contact form had lost its fill earlier the same day (a style added for
  the new pop-up buttons cleared it), leaving green text on green. Its fill is back. Found by a click-through review.

## 2026-12-08: The services strip is two panels

- The sideways strip now holds two panels instead of four: AI setup and Custom jobs. Custom jobs lists custom tools,
  automations and websites as the common kinds, with one line each, and invites anything else.
- The drawn dashboard, timeline and phone examples are gone with their panels. The heading reads "Two kinds of work".

## 2026-12-08: Tailor AI Consulting, its own address, and the AI setup details

- The site is now Tailor AI Consulting, at https://tailoraiconsulting.com (the old Render address still works).
  The name in the header, the page titles, the footer and the browser tab icon changed. John's own name stays on the
  contact line and in the Terms, which now read "Tailor AI Consulting (John Taylor)".
- AI setup now opens a details sheet: the five steps, what the $1,000 does not cover, and what happens after the
  30 days. It opens from the big "AI setup" name, from a button under it, and from a button beside "Buy AI setup".
  It closes with the Close button, the Escape key or a click outside it. Wording is taken from the pricing row and
  the common questions; nothing new is promised.
- New pay links made by `tools/stripe.mjs` send buyers back to the new address. The existing $1,000 link is unchanged.

## 2026-12-07: Back to top button

- Every page has a "Back to top" button in the bottom right corner once you are half a screen down.
  It cross-fades straight to the top, the way the menu links do, so the services strip and the other
  scroll effects do not replay on the way up (John: the scroll is "cool but long").
- The services strip's progress line stops short of the button, and the footer has a little more room
  under its last line so the button never covers a footer link.

## 2026-12-04: private notes page reorganised

- `/intake/` now has three tabs (Interview guide, Video notes, Stripe guide), a section list that stays
  in view, and a notes box under every interview question (kept in the browser only).
- "Remember it on this device" on the passphrase box.

## 2026-12-04: message form

- The contact section is now a message form (Formspree forwards to John's inbox). His email address
  is off every public page; the two policy lines that named it now link to the form (John, 2026-12-04:
  "take my personal email out").
- Each service panel has its own "Ask about ..." button; the footer has a message link.
- Entry animation back to once per visit; the slogan is in the footer only.

## 2026-12-04: slogan, new service examples, message buttons

- The entry animation now plays on every refresh. "I keep people in the people business." is on the
  home page and in every footer.
- AI setup and Custom tools have new examples (where AI fits; a small dashboard).
- Removed the "paid per deliverable ... it is yours" line and the ownership claims in the FAQ and About.
- More buttons: "Send a message" in the menu, "Send me a message" in the hero and after the steps.

## 2026-12-04: entry animation

- The home page opens with a short fly-in over a small-town Main Street and the line
  "I keep people in the people business.", then hands off to the page. Once per visit, skippable.

## 2026-12-04: fit to the screen, smooth scrolling everywhere

- Sections now fit one screen (spacing follows screen height); text columns line up across pages.
- Off-white warmed to a light cream.
- Smooth scrolling on every page (`site.js`), pages cross-fade, and four small scroll effects.
- Fixed the services strip running into its labels on smaller laptops.

## 2026-12-04: About page

- Added `/about/` and an About link in the menu: why John does this ("keep people in the people
  business") and his four values (service, efficiency, honesty, integrity), from his own words.

## 2026-12-04: green design, pay page, common questions

- New design John picked from three: green field, cream serif type, yellow pricing band. The services
  section slides sideways as you scroll; scrolling glides; menu links cross-fade to their section.
- Home page is now services, how a job goes, pricing, common questions, contact. The Services page is gone.
- Added `/pay/` (one button to Stripe for the $1,000 AI setup) and `/thanks/`, plus `tools/stripe.mjs`.
- The private page now also holds the course video notes and the Stripe guide.

## 2026-12-04: new design, more pages, private intake page

- New dark design (graphite and amber) with a glow that follows the pointer.
- Split into pages: home, Services, Policies. Policy wording unchanged.
- Added `/intake/`: John's client interview guide, encrypted so only he can open it.
- Built a real estate page (`/realestate/`), not published yet: it waits for the broker's approval.
- Pages are now written by `tools/build-pages.mjs` and `tools/build-intake.mjs`.

## 2026-12-04
- First version of the site: services, how a job goes, about, pricing, contact, and the
  terms, privacy and refund policies. Published on Render's free plan.
