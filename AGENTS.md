# john-taylor-site

John Taylor's AI consulting website. It exists so Stripe (and clients) have a public site to check.
Live at https://john-taylor-site.onrender.com. The repo is PUBLIC: never commit a secret or anything private.

## How it is built

- Plain static files, no framework. Render serves the folder as it is (`render.yaml`); a push to `main` publishes.
- Do not edit the `.html` files by hand. They are written by two small scripts so the header and footer match:
  - `node tools/build-pages.mjs` writes `index.html`, `services/`, `policies/` and `realestate/`.
  - `node tools/build-intake.mjs` writes `intake/`.
- `styles.css` is the one stylesheet. `site.js` only moves the glow under the pointer; every page works without it.
- Preview: `python3 -m http.server 5190` in this folder, then http://localhost:5190.

## Rules

- The home page and menu are AI consulting only. Stripe checks that the site matches what is charged for.
- Keep Terms of Service, Privacy Policy and Refund & Cancellation Policy (on `policies/`, linked in every footer).
  Their wording is John's; do not rewrite it without asking.
- Design: dark graphite, one amber accent, Archivo (condensed, headings) and Geist (body). One effect only:
  the glow that follows the pointer. No extra animation, no all-caps small labels, no arrows on buttons.

## The private intake page (`/intake/`)

- John's interview guide for new clients. A static site has no real login, so the text is encrypted on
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
