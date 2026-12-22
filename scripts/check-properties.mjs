// Checks properties.js (the list of homes) before you push.
//
//   node scripts/check-properties.mjs           everyday check: errors fail, pending approvals are listed
//   node scripts/check-properties.mjs --launch  launch check: pending approvals also fail
//
// No dependencies; needs Node 18+.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import { stalePages } from './build-homes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const launch = process.argv.includes('--launch');
const errors = [];
const pending = [];

const sandbox = { window: {} };
vm.runInNewContext(readFileSync(path.join(root, 'properties.js'), 'utf8'), sandbox, { filename: 'properties.js' });
const site = sandbox.window.NP_SITE;
const homes = sandbox.window.NP_PROPERTIES;

if (!site) errors.push('NP_SITE is missing');
if (!Array.isArray(homes) || !homes.length) errors.push('NP_PROPERTIES must be a non-empty list');

const STATUSES = ['bookable', 'text', 'upcoming', 'hidden'];
const bookingHosts = (site && site.bookingHosts) || [];
const seen = new Set();

for (const [i, p] of (homes || []).entries()) {
  const who = p && p.id ? `"${p.id}"` : `home #${i + 1}`;
  const err = msg => errors.push(`${who}: ${msg}`);

  if (!p.id || !/^[a-z0-9-]+$/.test(p.id)) err('id must be lowercase letters, numbers and dashes');
  else if (seen.has(p.id)) err('id is used twice');
  seen.add(p.id);
  if (!p.name) err('name is missing');
  if (!STATUSES.includes(p.status)) err(`status must be one of ${STATUSES.join(', ')}`);
  for (const k of ['bedrooms', 'baths']) if (!Number.isInteger(p[k]) || p[k] < 1) err(`${k} must be a whole number`);
  for (const k of ['beds', 'sleeps', 'sqft']) if (p[k] != null && (!Number.isInteger(p[k]) || p[k] < 1)) err(`${k} must be a whole number or null`);
  if (!p.summary) err('summary is missing');

  const ph = p.photos;
  if (!ph || !['photo', 'rendering'].includes(ph.kind)) err('photos.kind must be "photo" or "rendering"');
  if (!ph || !Array.isArray(ph.files) || !ph.files.length) err('photos.files needs at least one image');
  if (ph && ph.top && !ph.top.every(n => Number.isInteger(n) && ph.files[n - 1] && (ph.labels || [])[n - 1])) err('photos.top must list numbers of photos that exist and have labels');
  if (ph && ph.labels && (!Array.isArray(ph.labels) || ph.labels.length !== ph.files.length)) err('photos.labels must have one label per photo');
  for (const f of (ph && ph.files) || []) {
    if (/^https?:/.test(f)) {
      if (!f.startsWith('https://')) err(`photo must use https: ${f}`);
    } else if (!existsSync(path.join(root, f))) err(`photo file not found: ${f}`);
    else if (/^img\/homes\/[^/]+\.jpg$/.test(f) && !existsSync(path.join(root, f.replace('img/homes/', 'img/homes/thumbs/')))) err(`no 640px thumbnail for ${f} in img/homes/thumbs/`);
  }

  const checkUrl = (url, field) => {
    let host = '';
    try { host = new URL(url).hostname; } catch { err(`${field} is not a valid URL: ${url}`); }
    if (host && !url.startsWith('https://')) err(`${field} must use https`);
    if (host && !bookingHosts.includes(host)) err(`${field} host ${host} is not in NP_SITE.bookingHosts`);
  };
  // a home booked more than one way: each option has its own size and booking link
  const opts = p.options;
  if (opts != null) {
    if (!Array.isArray(opts) || opts.length < 2) err('options must list at least two ways to book (or be left out)');
    if (p.booking) err('a home with options keeps its booking links in each option, not in booking');
    const ids = new Set();
    for (const [k, o] of (Array.isArray(opts) ? opts : []).entries()) {
      const at = `options[${k}]${o && o.id ? ` ("${o.id}")` : ''}`;
      if (!o.id || ids.has(o.id)) err(`${at}: id is missing or used twice`);
      ids.add(o.id);
      if (!o.name) err(`${at}: name is missing`);
      for (const f of ['bedrooms', 'baths', 'sleeps']) if (!Number.isInteger(o[f]) || o[f] < 1) err(`${at}: ${f} must be a whole number`);
      for (const f of ['bedrooms', 'baths', 'beds', 'sleeps']) if (Number.isInteger(o[f]) && Number.isInteger(p[f]) && o[f] > p[f]) err(`${at}: ${f} is larger than the home's own ${f} (the home lists its largest option)`);
      const url = o.booking && o.booking.url;
      if (url) checkUrl(url, `${at} booking.url`);
      if (p.status === 'bookable') {
        if (!url) pending.push(`${who}: no booking link yet for "${o.name}" (its button falls back to Text to Book / Contact Us)`);
        else if (o.booking.approved !== true) pending.push(`${who}: "${o.name}" booking link not yet approved by the owner`);
      }
    }
    if (p.status === 'bookable' && Array.isArray(opts) && !opts.some(o => o.booking && o.booking.url)) err('a "bookable" home needs a booking.url on at least one option');
  } else if (p.status === 'bookable') {
    const url = p.booking && p.booking.url;
    if (!url) err('a "bookable" home needs booking.url');
    else checkUrl(url, 'booking.url');
    if (p.booking && p.booking.approved !== true) pending.push(`${who}: booking link not yet approved by the owner`);
  }
  if (p.status === 'upcoming' && p.booking && p.booking.url) err('an "upcoming" home must not have a booking link');
  if (p.status === 'upcoming' && p.opening && p.opening.approved !== true) pending.push(`${who}: opening date "${p.opening.label}" not yet approved`);
}

const usesText = (homes || []).some(p => p.status === 'text' || p.textAboutDates || (p.status === 'bookable' && (p.options || [p]).some(o => !(o.booking && o.booking.url && o.booking.approved))));
if (usesText && !(site && site.text && site.text.approved === true)) pending.push('NP_SITE.text: texting number not yet approved for bookings');
if (!(site && site.privacy && site.privacy.approved === true)) pending.push('NP_SITE.privacy: privacy policy page not yet reviewed by the owner');
const forms = (site && site.forms) || {};
if (forms.endpoint && !/^https:\/\//.test(forms.endpoint)) errors.push('NP_SITE.forms.endpoint must start with https://');
if (!forms.endpoint) pending.push('NP_SITE.forms: no endpoint yet, so the contact form and waitlist are hidden on the launched site');
else if (forms.approved !== true) pending.push('NP_SITE.forms: endpoint not yet approved by the owner');
if (!site || !Array.isArray(site.liveHosts) || !site.liveHosts.length) pending.push('NP_SITE.liveHosts is empty (set it to the real domain on launch day)');

// the local guide: seasons must be real ones, and each season's large spot must exist, be open then and have a photo
vm.runInNewContext(readFileSync(path.join(root, 'guide.js'), 'utf8'), sandbox, { filename: 'guide.js' });
const seasons = sandbox.window.NP_SEASONS, spots = sandbox.window.NP_GUIDE.flatMap(c => c.spots);
if (seasons.flatMap(s => [...s.months]).sort((a, b) => a - b).join() !== '1,2,3,4,5,6,7,8,9,10,11,12') errors.push('guide.js: NP_SEASONS must cover each month once');
for (const s of spots) {
  for (const id of s.seasons || []) if (!seasons.some(x => x.id === id)) errors.push(`guide.js: "${s.name}" has an unknown season "${id}"`);
  if (s.photo && !existsSync(path.join(root, s.photo))) errors.push(`guide.js: photo file not found: ${s.photo}`);
}
for (const x of seasons) if (!spots.some(s => s.name === x.feature && s.photo && (!s.seasons || s.seasons.includes(x.id)))) errors.push(`guide.js: ${x.label}'s feature "${x.feature}" must be a spot open that season with a photo`);

// the page itself must not carry its own booking links: properties.js is the one place for them
// HTML comments (launch-day notes) are left out so they don't count as the real tags
const html = readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
if (/checkout\.lodgify\.com/.test(html)) errors.push('index.html has a hard-coded Lodgify checkout link; move it into properties.js');

// search engines: the demo is deliberately hidden; these are the switches to flip on launch day
if (/<meta name="robots" content="noindex/.test(html)) pending.push('SEO: index.html still has <meta name="robots" content="noindex"> (remove on launch day)');
// vercel.json may send noindex everywhere except the live domain (keeps vercel.app and previews out of search)
const liveHosts = (site && site.liveHosts) || [];
for (const h of JSON.parse(readFileSync(path.join(root, 'vercel.json'), 'utf8')).headers || []) {
  if (!h.headers.some(x => /noindex/i.test(x.value))) continue;
  const spared = (h.missing || []).filter(m => m.type === 'host').map(m => m.value);
  const hit = liveHosts.filter(d => !spared.includes(d));
  if (!liveHosts.length || hit.length) pending.push(`SEO: vercel.json sends X-Robots-Tag: noindex to ${liveHosts.length ? hit.join(', ') : 'every address'} (add the live domain to that header's "missing" hosts)`);
}
const robotsFile = path.join(root, 'robots.txt');
if (existsSync(robotsFile) && /^Disallow:\s*\/\s*$/m.test(readFileSync(robotsFile, 'utf8'))) pending.push('SEO: robots.txt still blocks everything (change to "Allow: /" on launch day)');
if (!/<link rel="canonical"/.test(html)) pending.push('SEO: index.html has no <link rel="canonical"> or og:url for the real domain');
if (/vercel\.app/.test(html)) pending.push('SEO: index.html share image / schema still point at the vercel.app demo address');
for (const m of html.matchAll(/https:\/\/[^"]*?vercel\.app\/([^"]+)"/g)) {
  if (!existsSync(path.join(root, m[1]))) errors.push(`index.html links a file that does not exist: ${m[1]}`);
}

// each home's page (homes/*.html) is built from properties.js and must match it
for (const f of stalePages()) errors.push(`${f} is out of date: run  node scripts/build-homes.mjs`);
if (!existsSync(path.join(root, 'sitemap.xml'))) pending.push('SEO: no sitemap.xml yet (build-homes writes it once index.html has its canonical link)');

const shown = (homes || []).filter(p => p.status !== 'hidden').length;
console.log(`Checked ${(homes || []).length} homes (${shown} shown).`);
if (pending.length) {
  console.log(`\n${launch ? 'Not ready for launch' : 'Waiting on the owner'} (${pending.length}):`);
  for (const m of pending) console.log('  - ' + m);
}
if (errors.length) {
  console.log(`\nErrors (${errors.length}):`);
  for (const m of errors) console.log('  - ' + m);
}
const failed = errors.length > 0 || (launch && pending.length > 0);
console.log(failed ? '\nFAILED' : '\nOK');
process.exit(failed ? 1 : 0);
