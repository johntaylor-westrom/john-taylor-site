# Changelog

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
