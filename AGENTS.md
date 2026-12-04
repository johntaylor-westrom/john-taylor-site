# john-taylor-site

John Taylor's one-page business website (AI consulting, Dallas-Fort Worth). It exists so
payment providers such as Stripe can see a real site with services, pricing, contact and
policies. It is separate from Westrom Group; nothing from Westrom goes in here.

- The whole site is `index.html`: plain HTML and CSS, no build step, no JavaScript.
- Preview: open `index.html` in a browser.
- Deploy: Render static site (free plan), set up from `render.yaml`. A push to `main` publishes.
- Keep the Terms, Privacy and Refund sections on the page; payment providers check for them.
- This repo is public. Never commit secrets or private data.
- Each push adds an entry to `CHANGELOG.md`, newest first.
