// Stripe helper. Runs on John's computer only; the key is read from .env (never committed).
//   node tools/stripe.mjs check                       test the key
//   node tools/stripe.mjs setup                       create the standard product and its pay link (safe to re-run)
//   node tools/stripe.mjs link "What it is" 2500      a pay link for one custom job ($2,500)
//   node tools/stripe.mjs invoice client@email "Client name" "What it is" 2500
//                                                     a DRAFT invoice; nothing is sent until John sends it
//   node tools/stripe.mjs invoices                    the last 10 invoices and where each one stands
//   node tools/stripe.mjs send in_123...              email a draft invoice to the client (only when John says so)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const key = (readFileSync(new URL('.env', root), 'utf8').match(/^STRIPE_SECRET_KEY=(.+)$/m) || [])[1]?.trim();
if (!key) { console.error('No STRIPE_SECRET_KEY in .env'); process.exit(1); }
const SITE = 'https://tailoraiconsulting.com';
const STANDARD = { tag: 'ai-setup-30', name: 'AI setup with 30 days of maintenance', cents: 100000,
  description: 'Selecting, configuring and securing the right AI tools for your work, with 30 days of support and adjustments after setup.' };

const flat = (o, p = '', out = new URLSearchParams()) => { for (const [k, v] of Object.entries(o)) { const n = p ? `${p}[${k}]` : k;
  if (v && typeof v === 'object') flat(v, n, out); else out.append(n, String(v)); } return out; };
async function api(method, path, body) {
  const r = await fetch(`https://api.stripe.com/v1/${path}`, { method, headers: { Authorization: `Bearer ${key}` }, body: body ? flat(body) : undefined });
  const d = await r.json(); if (d.error) throw new Error(`${path}: ${d.error.message}`); return d;
}
const dollars = (s) => { const n = Math.round(Number(String(s).replace(/[$,]/g, '')) * 100); if (!(n > 0)) throw new Error(`Bad amount: ${s}`); return n; };
const thanks = { type: 'redirect', redirect: { url: `${SITE}/thanks/` } };
const live = key.includes('_live_');
const [cmd, ...a] = process.argv.slice(2);

if (cmd === 'check') {
  const acct = await api('GET', 'account');
  console.log(`Key works. Mode: ${live ? 'LIVE' : 'test'}. Can take payments: ${acct.charges_enabled}.`);
} else if (cmd === 'setup') {
  // Listed, not searched: Stripe's search lags a few seconds behind, which once made a duplicate.
  const found = (await api('GET', 'products?active=true&limit=100')).data.find(p => p.metadata?.tag === STANDARD.tag);
  const product = found || await api('POST', 'products', { name: STANDARD.name, description: STANDARD.description, metadata: { tag: STANDARD.tag } });
  const prices = (await api('GET', `prices?product=${product.id}&active=true&limit=10`)).data;
  const price = prices.find(p => p.unit_amount === STANDARD.cents) || await api('POST', 'prices', { product: product.id, unit_amount: STANDARD.cents, currency: 'usd' });
  const file = new URL('payments.json', root);
  const saved = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  if (!saved.standard || saved.standard.price !== price.id || saved.live !== live) {
    const link = await api('POST', 'payment_links', { line_items: { 0: { price: price.id, quantity: 1 } }, after_completion: thanks, metadata: { tag: STANDARD.tag } });
    writeFileSync(file, JSON.stringify({ live, standard: { name: STANDARD.name, dollars: STANDARD.cents / 100, price: price.id, url: link.url } }, null, 2) + '\n');
    console.log(`${found ? 'Found' : 'Created'} the product; created its pay link: ${link.url}`);
  } else console.log(`Already set up: ${saved.standard.url}`);
} else if (cmd === 'link') {
  const [what, amount] = a; if (!what || !amount) throw new Error('Usage: link "What it is" 2500');
  const price = await api('POST', 'prices', { unit_amount: dollars(amount), currency: 'usd', product_data: { name: what } });
  const link = await api('POST', 'payment_links', { line_items: { 0: { price: price.id, quantity: 1 } }, after_completion: thanks, restrictions: { completed_sessions: { limit: 1 } } });
  console.log(`Pay link for "${what}" ($${dollars(amount) / 100}), good for one payment:\n${link.url}`);
} else if (cmd === 'invoice') {
  const [email, name, what, amount] = a; if (!email || !name || !what || !amount) throw new Error('Usage: invoice client@email "Client name" "What it is" 2500');
  const cust = (await api('GET', `customers?email=${encodeURIComponent(email)}&limit=1`)).data[0] || await api('POST', 'customers', { email, name });
  const inv = await api('POST', 'invoices', { customer: cust.id, collection_method: 'send_invoice', days_until_due: 14, auto_advance: false });
  await api('POST', 'invoiceitems', { customer: cust.id, invoice: inv.id, amount: dollars(amount), currency: 'usd', description: what });
  console.log(`Draft invoice made for ${name} ($${dollars(amount) / 100}). Nothing was sent.\nReview it here: https://dashboard.stripe.com/${live ? '' : 'test/'}invoices/${inv.id}\nTo email it to the client: node tools/stripe.mjs send ${inv.id}`);
} else if (cmd === 'invoices') {
  const list = (await api('GET', 'invoices?limit=10&expand[]=data.customer')).data;
  if (!list.length) console.log('No invoices yet.');
  for (const i of list) console.log(`${i.id}  ${i.status.padEnd(9)} $${((i.status === 'draft' ? i.amount_due : i.total) / 100).toFixed(2).padStart(9)}  ${i.customer?.name || i.customer_email || ''}  ${i.lines?.data?.[0]?.description || ''}`);
} else if (cmd === 'send') {
  // Emails the invoice to the client with a pay-by-card link. Only run when John has said to send it.
  const [id] = a; if (!/^in_/.test(id || '')) throw new Error('Usage: send in_123... (the id printed by "invoice" or "invoices")');
  const inv = await api('POST', `invoices/${id}/send`);
  console.log(`Sent to ${inv.customer_email} ($${inv.amount_due / 100}, due in 14 days). They pay here: ${inv.hosted_invoice_url}`);
} else console.log('Commands: check | setup | link "What it is" 2500 | invoice client@email "Client name" "What it is" 2500 | invoices | send in_123');
