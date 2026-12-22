// Builds one page per home (homes/<name>.html, served at /homes/<name>) from properties.js,
// a page per local guide category (guide/<slug>.html, from guide.js), the privacy policy (privacy.html),
// the 404 page, and sitemap.xml once index.html has its canonical link.
//
//   node scripts/build-homes.mjs          write the pages
//   node scripts/build-homes.mjs --check  only report pages that are out of date (used by check-properties)
//
// The pages reuse the homepage's styles (copied from index.html's <style> block) and follow its
// search-engine switches: while index.html says noindex, so do they; once it has a canonical link,
// they get one on the same domain. Re-run after changing properties.js or the homepage's styles.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import { mapSvg } from './guide-map.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function buildPages() {
  const sandbox = { window: {}, location: { hostname: '', search: '' }, URLSearchParams };
  vm.runInNewContext(readFileSync(path.join(root, 'properties.js'), 'utf8'), sandbox);
  vm.runInNewContext(readFileSync(path.join(root, 'guide.js'), 'utf8'), sandbox);
  vm.runInNewContext(readFileSync(path.join(root, 'site.js'), 'utf8'), sandbox);
  const NP = sandbox.window.NP;
  const index = readFileSync(path.join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
  const tags = index.replace(/<!--[\s\S]*?-->/g, '');   // launch-day notes in comments are not real tags

  const css = (index.match(/<style>([\s\S]*?)<\/style>/) || [])[1];
  if (!css) throw new Error('index.html has no <style> block');
  const themeScript = (index.match(/<script>\s*\/\* set the theme[\s\S]*?<\/script>/) || [''])[0];
  const fonts = (index.match(/<link href="https:\/\/fonts\.googleapis\.com\/css2[^>]*>/) || [''])[0];
  const noindex = /<meta name="robots" content="noindex/.test(tags);
  const canonical = (tags.match(/<link rel="canonical" href="(https:\/\/[^"/]+)\/?"/) || [])[1] || null;
  const shareOrigin = canonical || (tags.match(/<meta property="og:image" content="(https:\/\/[^"/]+)\//) || [])[1];

  const esc = NP.esc;
  const src = (u, w) => /^https?:/.test(u) ? NP.sized(u, w) : '/' + NP.sized(u, w);
  const abs = (u, w) => /^https?:/.test(u) ? NP.sized(u, w) : shareOrigin + '/' + u;
  const homes = NP.HOMES;
  const pages = {};

  for (const p of homes) {
    const slug = NP.slug(p), url = NP.pageUrl(p), rend = p.photos.kind === 'rendering';
    const open = NP.isOpen(p);
    const title = `${p.name} in Campton, NH | North Peak Stays`;
    const kind = /a-frame/i.test(p.name) ? 'A-frame' : /barn|cabin/i.test(p.name) ? 'cabin' : 'home';
    const desc = `${p.name}: a ${NP.options(p) ? NP.span(p, 'bedrooms').replace(' or ', '- or ') : p.bedrooms}-bedroom ${kind} vacation rental in Campton, NH, in the White Mountains${p.sleeps ? `, sleeping ${NP.options(p) ? 'up to ' : ''}${p.sleeps}` : ''}. ${(p.features || []).filter(f => !/sq ft/.test(f)).slice(0, 3).join(', ')}.${open ? '' : ' Opening soon.'}`;
    const cover = p.photos.files[0];
    const coverAlt = p.photos.coverAlt || p.name + (rend ? ' rendering' : '');
    const others = homes.filter(o => o !== p);
    const facts = [
      // a home with options: its range here, each option's exact size on its card
      p.sleeps && ['Sleeps', NP.options(p) ? 'Up to ' + p.sleeps : p.sleeps],
      ['Bedrooms', NP.span(p, 'bedrooms')],
      p.beds && !NP.options(p) && ['Beds', p.beds],
      ['Baths', NP.span(p, 'baths')],
      p.sqft && ['Sq ft', p.sqft.toLocaleString('en-US')],
    ].filter(Boolean);

    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Accommodation',
          name: p.name,
          description: p.summary,
          ...(shareOrigin ? { image: p.photos.files.slice(0, 6).map(f => abs(f, 1600)) } : {}),
          numberOfBedrooms: p.bedrooms,
          numberOfBathroomsTotal: p.baths,
          ...(p.sleeps ? { occupancy: { '@type': 'QuantitativeValue', maxValue: p.sleeps } } : {}),
          ...(p.sqft ? { floorSize: { '@type': 'QuantitativeValue', value: p.sqft, unitCode: 'FTK' } } : {}),
          amenityFeature: (p.features || []).filter(f => !/sq ft/.test(f)).map(f => ({ '@type': 'LocationFeatureSpecification', name: f, value: true })),
          address: { '@type': 'PostalAddress', addressLocality: 'Campton', addressRegion: 'NH', addressCountry: 'US' },
          containedInPlace: { '@type': 'LodgingBusiness', name: 'North Peak Stays' },
          ...(canonical ? { url: canonical + url } : {}),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'North Peak Stays', ...(canonical ? { item: canonical + '/' } : {}) },
            { '@type': 'ListItem', position: 2, name: p.name, ...(canonical ? { item: canonical + url } : {}) },
          ],
        },
      ],
    };

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Built by scripts/build-homes.mjs from properties.js. Edit those, not this file. -->
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ''}${canonical ? `<link rel="canonical" href="${canonical}${url}">\n<meta property="og:url" content="${canonical}${url}">\n` : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="North Peak Stays">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${shareOrigin ? `<meta property="og:image" content="${esc(abs(cover, 1600))}">\n` : ''}<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
</script>
<link rel="icon" href="/img/site/favicon.png">
<link rel="apple-touch-icon" href="/img/site/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#0f2435">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${fonts}
${themeScript}
<style>${css}
/* ---------- home pages ---------- */
.hp .nav::before{display:none}
.hp .nav::after{opacity:1}
.hp-links{display:flex;align-items:center;gap:clamp(16px,2.4vw,32px);list-style:none}
.hp-links a{color:#eef2f4;text-decoration:none;font:600 .72rem var(--sans);letter-spacing:.2em;text-transform:uppercase;white-space:nowrap}
.hp-links a:hover{color:var(--gold)}
.hp-links a.nav-cta{background:var(--gold);color:var(--navy-deep);padding:.75rem 1.5rem;border-radius:999px}
.hp-main{padding:124px 0 90px}
.crumbs{font-size:.78rem;color:var(--muted);margin-bottom:26px}
.crumbs a{color:inherit}
.hp-top{display:grid;grid-template-columns:1.35fr 1fr;gap:clamp(28px,4vw,64px);align-items:start}
.hp-lead{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.hp-lead a{display:block;border-radius:10px;overflow:hidden}
.hp-lead .hp-cover{grid-column:1/-1;border-radius:var(--r)}
.hp-lead a:not(.hp-cover){aspect-ratio:4/3;background:var(--sand)}
.hp-lead img{display:block;width:100%;height:100%;object-fit:cover;transition:filter .3s}
.hp-lead a:hover img{filter:brightness(1.1)}
@media (min-width:861px){.hp-lead.tall a:not(.hp-cover){grid-column:span 2}}
.hp-cover{position:relative;border-radius:var(--r);overflow:hidden;aspect-ratio:4/3;background:var(--sand)}
.hp-cover img{width:100%;height:100%;object-fit:cover}
.hp-cover .badge{position:absolute;left:18px;top:18px}
.hp-top h1{font-family:var(--serif);font-weight:500;font-size:clamp(2.4rem,4.4vw,3.6rem);line-height:1.02;color:var(--heading);margin:6px 0 16px}
.hp-top .meta{margin-bottom:20px}
.hp-top p{color:var(--muted);margin-bottom:22px}
.hp-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:1px;background:rgba(127,127,127,.2);border-radius:12px;overflow:hidden;margin:26px 0}
.hp-facts div{background:var(--surface);padding:14px 16px}
.hp-facts dt{font-size:.68rem;letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
.hp-facts dd{font-family:var(--serif);font-size:1.6rem;color:var(--heading)}
.hp-section{margin-top:80px}
.stay-h{font-family:var(--serif);font-weight:500;font-size:1.5rem;color:var(--heading);margin-top:30px;scroll-margin-top:110px}
.hp-top .stay-opts{margin-top:12px;grid-template-columns:1fr}
.hp-section h2{font-family:var(--serif);font-weight:500;font-size:clamp(1.9rem,3vw,2.5rem);color:var(--heading);margin-bottom:8px}
.hp-section .note{color:var(--muted);font-size:.9rem;margin-bottom:22px}
.hp-photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:26px 14px;list-style:none}
.hp-photos a{display:block;color:inherit;text-decoration:none}
.hp-cap{display:block;margin-top:10px;color:var(--heading);font:600 1rem/1.35 var(--sans)}
.hp-cap small{display:block;margin-top:2px;font-weight:400;font-size:.86rem;color:var(--muted)}
.hp-photos img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;background:var(--sand);transition:filter .3s}
.hp-photos a:hover img{filter:brightness(1.1)}
.hp-others{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:22px;list-style:none}
.hp-others a{display:block;text-decoration:none;color:inherit}
.hp-others .hp-cover{aspect-ratio:3/2;margin-bottom:12px}
.hp-others h3{font-family:var(--serif);font-weight:500;font-size:1.5rem;color:var(--heading)}
.hp-others span{font-size:.85rem;color:var(--muted)}
.hp-foot{border-top:1px solid rgba(127,127,127,.2);padding:36px 0;font-size:.85rem;color:var(--muted)}
.hp-foot .wrap{display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap}
.hp-foot a{color:inherit}
@media (max-width:860px){.hp-top{grid-template-columns:1fr}.hp-links li.opt{display:none}.hp-main{padding-top:110px}}
@media (max-width:520px){.hp .logo-word{display:none}.hp-photos{grid-template-columns:repeat(2,1fr);gap:22px 12px}.hp-cap{font-size:.92rem}.hp-cap small{font-size:.8rem}.hp-facts{grid-template-columns:repeat(2,1fr)}.hp-facts dd{font-size:1.35rem}}
@media (max-width:680px){.hp-section{margin-top:0;padding:56px 0 0}}
</style>
</head>
<body class="hp">
<header class="nav solid">
  <div class="wrap">
    <a href="/" class="logo" aria-label="North Peak Stays home"><img class="logo-emblem" src="/img/logo-emblem.png" alt="" width="295" height="256"><img class="logo-word" src="/img/logo-wordmark.png" alt="North Peak, New Hampshire" width="616" height="142"></a>
    <ul class="hp-links">
      <li class="opt"><a href="/#homes">All homes</a></li>
      <li class="opt"><a href="/#experiences">Experiences</a></li>
      <li class="opt"><a href="/#plan">Plan your stay</a></li>
      <li><a class="nav-cta" href="/#homes" data-book>Book Now</a></li>
    </ul>
  </div>
</header>

<main class="hp-main">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">North Peak Stays</a> › <a href="/#homes">Our homes</a> › <span aria-current="page">${esc(p.name)}</span></nav>
    <div class="hp-top">
      <div class="hp-lead${NP.options(p) ? ' tall' : ''}">
        <a class="hp-cover" href="${esc(src(cover, 2000))}" data-photo="1"><img src="${esc(src(cover, 1600))}" alt="${esc(coverAlt)}" fetchpriority="high"><span id="hpBadge">${open ? '<span class="badge live">Open now</span>' : '<span class="badge">Coming soon</span>'}</span></a>
${(p.photos.top || []).map(n => `        <a href="${esc(src(p.photos.files[n - 1], 2000))}" data-photo="${n}"><img src="${esc(src(p.photos.files[n - 1], 640))}" alt="${esc(`${p.name}${rend ? ' rendering' : ''}: ${((p.photos.labels || [])[n - 1] || '').replace(' · ', ', ')}`)}"></a>`).join('\n')}
      </div>
      <div>
        <div class="eyebrow">Campton, New Hampshire</div>
        <h1>${esc(p.name).replace(/-/g, "&#8209;")}</h1>
        <div class="meta">${esc(NP.meta(p))}</div>
${NP.ratingHtml(p) ? `        ${NP.ratingHtml(p)}
` : ''}        <p>${esc(p.summary).replace(/\bA-frames?\b/gi, m => `<span class="nw">${m}</span>`)}</p>
        <dl class="hp-facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
${NP.options(p) ? `        <h2 class="stay-h" id="stay">${NP.words(NP.options(p).length)} ways to stay</h2>
        <div id="hpOptions">${NP.optionsHtml(p, '/#plan')}</div>
` : ''}        <ul class="specs">${(p.features || []).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        <div class="actions" id="hpActions">${NP.options(p) ? '' : `<a class="btn btn-gold" href="/#plan">${open ? 'Contact Us' : 'Ask about opening dates'}</a>`}</div>
      </div>
    </div>

    <section class="hp-section" aria-labelledby="photos">
      <h2 id="photos">${rend ? 'Renderings' : 'Photos'}</h2>
      <p class="note">${rend ? 'Architect renderings of the finished home. Photos will be added once it opens.' : `${p.photos.files.length} photos of the ${esc(p.name)}.`}</p>
      <ul class="hp-photos">
${p.photos.files.map((f, i) => { const label = (p.photos.labels || [])[i] || ''; return `        <li><a href="${esc(src(f, 2000))}" data-label="${esc(label)}" target="_blank" rel="noopener"><img src="${esc(src(f, 640))}" alt="${esc(label ? `${p.name}${rend ? ' rendering' : ''}: ${label.replace(' · ', ', ')}` : i ? `${p.name} ${rend ? 'rendering' : 'photo'} ${i + 1}` : coverAlt)}" loading="lazy">${label ? `<span class="hp-cap">${label.split(' · ').map((t, k) => k ? `<small>${esc(t)}</small>` : esc(t)).join('')}</span>` : ''}</a></li>`; }).join('\n')}
      </ul>
    </section>

    <section class="hp-section" aria-labelledby="more">
      <h2 id="more">More homes at North Peak</h2>
      <p class="note">All in Campton, New Hampshire, in the White Mountains.</p>
      <ul class="hp-others">
${others.map(o => `        <li><a href="${NP.pageUrl(o)}"><div class="hp-cover"><img src="${esc(src(o.photos.files[0], 800))}" alt="${esc(o.photos.coverAlt || o.name)}" loading="lazy"></div><h3>${esc(o.name)}</h3><span>${esc(NP.meta(o))}</span></a></li>`).join('\n')}
      </ul>
    </section>
  </div>
</main>

<footer class="hp-foot">
  <div class="wrap">
    <span>© 2026 North Peak Stays · 151 Pinnacle Road, Campton, NH 03223</span>
    <span><a href="/">Home</a> · <a href="/#experiences">Experiences</a> · <a href="/#reviews">Reviews</a> · <a href="/#plan">Plan your stay</a> · <a href="/privacy">Privacy</a></span>
  </div>
</footer>

<script src="/properties.js"></script>
<script src="/site.js"></script>
<script>
(function(){
  /* the button and badge follow the same approval rules as the homepage (site.js) */
  var NP = window.NP, p = NP.HOMES.filter(function(h){ return NP.slug(h) === ${JSON.stringify(slug)}; })[0];
  var q = location.search;
  if (q) document.querySelectorAll('a[href^="/"]:not([href^="/img/"])').forEach(function(a){ var h = a.getAttribute('href'), i = h.indexOf('#'); a.setAttribute('href', i < 0 ? h + q : h.slice(0, i) + q + h.slice(i)); });
  if (!p) return;
  var act = NP.action(p, '/' + q + (NP.formsShow ? '#ask' : '#plan'));
  document.getElementById('hpBadge').innerHTML = NP.badge(p, act);
  var opts = document.getElementById('hpOptions');
  if (opts) opts.innerHTML = NP.optionsHtml(p, '/' + q + (NP.formsShow ? '#ask' : '#plan'));   // each option has its own button
  document.getElementById('hpActions').innerHTML = opts ? NP.textLink(p) : act ? '<a class="' + (act.primary ? 'btn btn-gold' : 'link') + '" href="' + NP.esc(act.href) + '">' + act.label + '</a>' : '';
  document.getElementById('hpActions').insertAdjacentHTML('afterend', NP.waitlistHtml(p));
  document.querySelectorAll('[data-form]').forEach(NP.wireForm);
  var links = [].slice.call(document.querySelectorAll('.hp-photos a'));
  var gallery = { title: p.name, tag: p.photos.kind === 'rendering' ? 'Renderings' : '',
    items: links.map(function(a){ return { full: a.href, thumb: a.querySelector('img').src, label: a.getAttribute('data-label') || '' }; }) };
  links.forEach(function(a, i){ a.addEventListener('click', function(e){ e.preventDefault(); NP.openLightbox(gallery, i); }); });
  document.querySelectorAll('[data-photo]').forEach(function(a){ a.addEventListener('click', function(e){ e.preventDefault(); NP.openLightbox(gallery, a.getAttribute('data-photo') - 1); }); });
  if (opts) document.querySelector('[data-book]').setAttribute('href', '#stay');
  else if (act && act.online) document.querySelector('[data-book]').setAttribute('href', act.href);
})();
</script>
<!-- Vercel Web Analytics: cookie-free page-view counts (enable it in the Vercel project's Analytics tab) -->
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
`;
    pages[`homes/${slug}.html`] = html;
  }

  // ---------- privacy policy (/privacy): same frame as a home page, its own head and content ----------
  const base = Object.values(pages)[0];
  const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('privacy template: ' + a); return [s.slice(0, i), s.slice(j)]; };
  const pv = NP.SITE.privacy || {};
  const airbnbPrivacy = 'https://www.airbnb.com/help/article/2855';
  let privacy = base;
  let [pre, post] = cut(privacy, '<title>', '<link rel="icon"');
  privacy = pre + `<title>Privacy Policy | North Peak Stays</title>
<meta name="description" content="How the North Peak Stays website handles the information you share through its contact form, waitlist and booking links.">
${noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ''}${canonical ? `<link rel="canonical" href="${canonical}/privacy">\n` : ''}` + post;
  [pre, post] = cut(privacy, '<main class="hp-main">', '</main>');
  privacy = pre + `<main class="hp-main">
  <div class="wrap legal-page">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">North Peak Stays</a> › <span aria-current="page">Privacy policy</span></nav>
    <h1>Privacy policy</h1>
    <p class="note">Last updated ${esc(pv.updated || '')}</p>
    <p>This page explains what information the North Peak Stays website collects, why, and what we do with it. North Peak Stays is based at 151 Pinnacle Road, Campton, NH 03223.</p>

    <h2>What we collect</h2>
    <ul>
      <li><strong>When you send us a message:</strong> your name and email, and if you choose to add them, your phone number, travel dates, the home you're asking about and your message.</li>
      <li><strong>When you join a waitlist:</strong> your email and the home you want to hear about.</li>
      <li><strong>Your theme choice:</strong> if you switch between light and dark, that choice is saved in your own browser. It is not sent to us.</li>
    </ul>
    <p>We don't use advertising or tracking cookies. We count visits to each page in a way that doesn't identify you (see Vercel Web Analytics below).</p>

    <h2>How we use it</h2>
    <p>We use your details only to reply to your message, or to send you one email when the home you asked about opens for booking. We don't add you to marketing lists, and we never sell or rent your information.</p>

    <h2>Booking</h2>
    <p>When you book online, you complete your reservation and payment on Airbnb. Airbnb handles those details under <a href="${airbnbPrivacy}" target="_blank" rel="noopener">its own privacy policy</a>, and we receive the reservation details we need to host your stay.</p>

    <h2>Services that help run this website</h2>
    <ul>
      <li><strong>A form delivery service</strong> passes messages and waitlist sign-ups from this website to our email.</li>
      <li><strong>Vercel</strong> hosts the website. Like any web host, it keeps basic technical logs, such as IP address and browser type, to keep the site running and secure.</li>
      <li><strong>Vercel Web Analytics</strong> counts page visits so we can see which pages are useful. It doesn't use cookies or identify you, and it doesn't follow you to other websites.</li>
      <li><strong>Google</strong> provides the website's fonts and map, so it receives your IP address when those load.</li>
      <li><strong>Airbnb</strong> handles online booking and payment.</li>
    </ul>
    <p>We share information with these services only so they can do these jobs.</p>

    <h2>How long we keep it</h2>
    <p>We keep messages for as long as we need them to answer you and look after your stay. We delete waitlist emails after we've sent the opening announcement, or sooner if you ask.</p>

    <h2>Your choices</h2>
    <p>You can ask us to show you, correct or delete the information you've sent us, and you can ask to leave a waitlist at any time. Contact us using the details below.</p>

    <h2>Children</h2>
    <p>This website is meant for adults planning a trip. We don't knowingly collect information from children under 13.</p>

    <h2>Changes</h2>
    <p>If we change how we handle information, we'll update this page and the date at the top.</p>

    <h2>Contact us</h2>
    <p>North Peak Stays, 151 Pinnacle Road, Campton, NH 03223. Phone or text <a href="tel:+16178160401">(617) 816-0401</a>.</p>
  </div>
` + post;
  [pre, post] = cut(privacy, '<script>\n(function(){\n  /* the button and badge', '</script>');
  privacy = pre + `<script>
(function(){
  var NP = window.NP;
  var q = location.search;
  if (q) document.querySelectorAll('a[href^="/"]:not([href^="/img/"])').forEach(function(a){ var h = a.getAttribute('href'), i = h.indexOf('#'); a.setAttribute('href', i < 0 ? h + q : h.slice(0, i) + q + h.slice(i)); });
})();
` + post;
  privacy = privacy.replace('</style>', `.legal-page{max-width:760px}
.legal-page h1{font-family:var(--serif);font-weight:500;font-size:clamp(2.4rem,4.4vw,3.4rem);color:var(--heading);margin:4px 0 6px}
.legal-page h2{font-family:var(--serif);font-weight:500;font-size:1.7rem;color:var(--heading);margin:38px 0 10px}
.legal-page p,.legal-page li{color:var(--ink);line-height:1.7}
.legal-page p+p,.legal-page ul+p,.legal-page p+ul{margin-top:12px}
.legal-page ul{padding-left:20px;display:grid;gap:8px}
.legal-page a{color:var(--heading)}
.legal-page .note{color:var(--muted);font-size:.9rem;margin-bottom:24px}
</style>`);
  pages['privacy.html'] = privacy;

  // ---------- 404 (Vercel serves 404.html for any address that doesn't exist) ----------
  let missing = privacy;
  [pre, post] = cut(missing, '<title>', '<link rel="icon"');
  missing = pre + '<title>Page not found | North Peak Stays</title>\n<meta name="robots" content="noindex">\n' + post;
  [pre, post] = cut(missing, '<main class="hp-main">', '</main>');
  missing = pre + `<main class="hp-main">
  <div class="wrap legal-page">
    <h1>We couldn't find that page</h1>
    <p>The page may have moved when the site was updated. These will get you where you're going:</p>
    <ul class="hp-others nf-homes">
${homes.map(o => `      <li><a href="${NP.pageUrl(o)}"><div class="hp-cover"><img src="${esc(src(o.photos.files[0], 800))}" alt="${esc(o.photos.coverAlt || o.name)}" loading="lazy"></div><h3>${esc(o.name)}</h3><span>${esc(NP.meta(o))}</span></a></li>`).join('\n')}
    </ul>
    <div class="actions nf-actions"><a class="btn btn-gold" href="/">Go to the homepage</a><a class="btn btn-line" href="/#plan">Plan your stay</a></div>
  </div>
` + post;
  missing = missing.replace('.legal-page{max-width:760px}', '.legal-page{max-width:760px}\n.nf-homes{margin:28px 0 34px}\n.legal-page .nf-homes{padding-left:0}');
  pages['404.html'] = missing;

  // ---------- local guide pages (/guide/<slug>), one per category in guide.js ----------
  const SCHEMA_TYPE = { ski: 'SkiResort', eat: 'Restaurant' };
  for (const c of NP.GUIDE) {
    const gurl = NP.guideUrl(c), others = NP.GUIDE.filter(o => o !== c);
    const credited = c.spots.filter(s => s.credit);
    const feature = c.spots.find(s => s.name === c.feature), spots = [feature, ...c.spots.filter(s => s !== feature && s.photo), ...c.spots.filter(s => s !== feature && !s.photo)];
    if (!feature) throw new Error(`guide.js: ${c.id}'s feature "${c.feature}" is not one of its spots`);
    const compared = c.spots.filter(s => s.stats);
    // {Name} in a plan links to that spot's card, on this page or another guide's
    const linked = t => esc(t).replace(/\{([^}]+)\}/g, (_, name) => {
      const g = NP.GUIDE.find(x => x.spots.some(s => esc(s.name) === name)), s = g && g.spots.find(x => esc(x.name) === name);
      if (!s) throw new Error(`guide.js: ${c.id}'s plan names an unknown spot "${name}"`);
      return `<a href="${g === c ? '' : NP.guideUrl(g)}#${NP.spotId(s)}">${name}</a>`;
    });
    const gschema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ItemList',
          name: c.heading,
          ...(canonical ? { url: canonical + gurl } : {}),
          itemListElement: c.spots.map((s, i) => ({ '@type': 'ListItem', position: i + 1,
            item: { '@type': SCHEMA_TYPE[c.id] || 'TouristAttraction', name: s.name, description: s.text, ...(s.link.href.includes('google.com/maps') ? {} : { url: s.link.href }) } })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'North Peak Stays', ...(canonical ? { item: canonical + '/' } : {}) },
            { '@type': 'ListItem', position: 2, name: c.heading, ...(canonical ? { item: canonical + gurl } : {}) },
          ],
        },
      ],
    };
    let page = privacy;
    [pre, post] = cut(page, '<title>', '<link rel="icon"');
    page = pre + `<title>${esc(c.heading)} | North Peak Stays</title>
<meta name="description" content="${esc(c.intro)}">
${noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ''}${canonical ? `<link rel="canonical" href="${canonical}${gurl}">\n<meta property="og:url" content="${canonical}${gurl}">\n` : ''}<meta property="og:type" content="article">
<meta property="og:site_name" content="North Peak Stays">
<meta property="og:title" content="${esc(c.heading)}">
<meta property="og:description" content="${esc(c.intro)}">
${shareOrigin && feature.photo ? `<meta property="og:image" content="${esc(abs(feature.photo, 1600))}">\n` : ''}<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">
${JSON.stringify(gschema, null, 2)}
</script>
` + post;
    [pre, post] = cut(page, '<main class="hp-main">', '</main>');
    page = pre + `<main class="hp-main">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">North Peak Stays</a> › <a href="/#experiences">Local guide</a> › <span aria-current="page">${esc(c.label)}</span></nav>
    <div class="gp-head">
      <div class="eyebrow">Local guide · ${esc(c.label)}</div>
      <h1>${esc(c.heading)}</h1>
      <p>${esc(c.intro)}</p>
    </div>
    ${NP.gridHtml(spots, 'all stack', '/')}
${compared.length ? `
    <section class="hp-section" aria-labelledby="compare">
      <h2 id="compare">How they compare</h2>
      <table class="gp-table">
        <thead><tr><th scope="col">Mountain</th><th scope="col">Drive</th><th scope="col">Vertical</th><th scope="col">Trails</th><th scope="col">Lifts</th><th scope="col">Best for</th></tr></thead>
        <tbody>
${compared.map(s => `          <tr><th scope="row"><a href="#${NP.spotId(s)}">${esc(s.name)}</a></th><td data-label="Drive">${esc(s.where.split(' · ')[0])}</td><td data-label="Vertical">${esc(s.stats.vertical)}</td><td data-label="Trails">${s.stats.trails}</td><td data-label="Lifts">${s.stats.lifts}</td><td data-label="Best for">${esc(s.stats.best)}</td></tr>`).join('\n')}
        </tbody>
      </table>
      <p class="guide-note">Figures from the resorts and Ski New Hampshire, December 2026.</p>
    </section>` : ''}

    <section class="hp-section gp-plan" aria-labelledby="plan">
      <h2 id="plan">${esc(c.plan.title)}</h2>
      <ol>
${c.plan.steps.map(([when, text]) => `        <li><strong>${esc(when)}</strong><p>${linked(text)}</p></li>`).join('\n')}
      </ol>
    </section>

    <section class="hp-section" aria-labelledby="map">
      <h2 id="map">Where everything is</h2>
      <div class="gp-map">
        <div>${mapSvg(spots, `Map of ${c.label.toLowerCase()} spots around North Peak in Campton, numbered as in the list`, esc)}<p class="gm-credit">Roads © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</p></div>
        <ol>
${spots.map(s => `          <li><a href="#${NP.spotId(s)}">${esc(s.name)}</a><span>${esc(s.where)}</span><a class="gp-dir" href="https://www.google.com/maps/dir/?api=1&amp;origin=151+Pinnacle+Road+Campton+NH+03223&amp;destination=${s.at.join(',')}" target="_blank" rel="noopener" aria-label="Directions to ${esc(s.name)}">Directions</a></li>`).join('\n')}
        </ol>
      </div>
      <p class="guide-note">Drive times are approximate from North Peak in good conditions. Hours and seasons change, so check before you go.</p>
    </section>

    <section class="hp-section" aria-labelledby="more-guides">
      <h2 id="more-guides">More of the local guide</h2>
      <ul class="gp-more">
${others.map(o => `        <li><a href="${NP.guideUrl(o)}"><span class="eyebrow">${esc(o.label)}</span>${esc(o.heading)}</a></li>`).join('\n')}
      </ul>
    </section>

    <section class="hp-section" aria-labelledby="stay">
      <h2 id="stay">Stay at North Peak</h2>
      <p class="note">Modern A-frames and barn cabins in Campton, with private hot tubs and mountain views.</p>
      <ul class="hp-others">
${homes.map(o => `        <li><a href="${NP.pageUrl(o)}"><div class="hp-cover"><img src="${esc(src(o.photos.files[0], 800))}" alt="${esc(o.photos.coverAlt || o.name)}" loading="lazy"></div><h3>${esc(o.name)}</h3><span>${esc(NP.meta(o))}</span></a></li>`).join('\n')}
      </ul>
    </section>
${credited.length || c.spots.some(s => s.logo) ? `
    <details class="credits gp-credits">
      <summary>Photo credits</summary>
      <ul>
${credited.map(s => '        ' + NP.creditHtml(s)).join('\n')}
        <li>Photos via Wikimedia Commons and Flickr, resized.${c.spots.some(s => s.logo) ? ' Ski area logos belong to their resorts and are shown to identify them.' : ''}</li>
      </ul>
    </details>` : ''}
  </div>
` + post;
    page = page.replace('.legal-page{max-width:760px}', `.legal-page{max-width:760px}
.gp-head{max-width:760px;margin-bottom:40px}
@media (min-width:681px){.hp-main .hp-section{padding:0;margin-top:96px}}
.gp-head h1{font-family:var(--serif);font-weight:500;font-size:clamp(2.4rem,4.6vw,3.8rem);line-height:1.04;text-wrap:balance;color:var(--heading);margin:8px 0 16px}
.gp-head p{color:var(--muted);font-size:1.05rem}
.gp-table{width:100%;border-collapse:collapse;margin-top:20px;font-size:.92rem;line-height:1.55}
.gp-table th,.gp-table td{text-align:left;vertical-align:top;padding:18px 20px 18px 0;border-top:1px solid var(--line)}
.gp-table thead th{border:0;padding-bottom:10px;font-size:.74rem;font-weight:600;color:var(--gold-ink)}
.gp-table tbody th{font:500 1.35rem/1.2 var(--serif);color:var(--heading)}
.gp-table td{color:var(--muted)}
.gp-table td:not(:last-child){white-space:nowrap}
.gp-table a,.gp-map ol a,.gp-plan a{color:var(--heading);text-decoration-color:var(--gold);text-underline-offset:4px}
.gp-plan ol{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:28px;margin-top:26px}
.gp-plan li{border-top:2px solid var(--gold);padding-top:16px}
.gp-plan strong{font:500 1.35rem/1.2 var(--serif);color:var(--heading)}
.gp-plan p{margin-top:6px;font-size:.92rem;line-height:1.65;color:var(--muted)}
.gp-map{display:grid;grid-template-columns:1.1fr 1fr;gap:40px 56px;align-items:start;margin-top:26px}
.gp-map ol{list-style:none;counter-reset:n}
.gp-map li{counter-increment:n;position:relative;padding:14px 0 14px 46px;border-top:1px solid var(--line);display:grid;grid-template-columns:1fr auto;gap:0 16px}
.gp-map li::before{content:counter(n);position:absolute;left:0;top:16px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--gold);color:var(--navy-deep);font:700 .82rem var(--sans)}
.gp-map li>a:first-child{font:500 1.25rem/1.3 var(--serif);text-decoration:none}
.gp-map li>span{grid-row:2;font-size:.82rem;color:var(--muted)}
.gp-map .gp-dir{grid-row:1/3;grid-column:2;align-self:center;font-size:.82rem;font-weight:600}
.gm{display:block;width:100%;height:auto;border-radius:var(--r);background:var(--sand)}
.gm-road,.gm-hwy{fill:none;stroke:var(--muted);stroke-width:2.5;stroke-linejoin:round;opacity:.45}
.gm-hwy{stroke-width:6}
.gm text{font:600 15px var(--sans);fill:var(--heading)}
.gm .gm-town{font-weight:500;fill:var(--muted)}
.gm-pin circle{fill:var(--gold);stroke:var(--sand);stroke-width:3}
.gm .gm-pin text{fill:var(--navy-deep);font-weight:700}
.gm-home path{fill:var(--heading)}
.gm-credit{margin-top:8px;font-size:.74rem;color:var(--muted)}
@media (max-width:860px){.gp-map{grid-template-columns:1fr}}
@media (max-width:680px){
  .gp-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .gp-table tr{display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;padding:20px 0;border-top:1px solid var(--line)}
  .gp-table tbody th,.gp-table td{display:block;border:0;padding:0}
  .gp-table tbody th,.gp-table td:last-child{grid-column:1/-1}
  .gp-table td:not(:last-child)::before{content:attr(data-label) ": ";font-weight:600;color:var(--gold-ink)}
  .gp-plan ol{grid-template-columns:1fr}
}
.gp-more{list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
.gp-more a{display:block;padding:20px 22px;border:1px solid var(--line);border-radius:12px;text-decoration:none;color:var(--heading);font-family:var(--serif);font-size:1.3rem;line-height:1.25}
.gp-more a:hover{border-color:var(--gold)}
.gp-more .eyebrow{display:block;margin-bottom:6px}
.gp-credits{margin-top:60px}`);
    pages['guide/' + c.slug + '.html'] = page;
  }

  if (canonical) {
    const urls = ['/', ...homes.map(p => NP.pageUrl(p)), ...NP.GUIDE.map(c => NP.guideUrl(c)), '/privacy'];
    pages['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${canonical}${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  }
  return pages;
}

// files on disk that no longer match what buildPages() would write (or should not exist)
export function stalePages() {
  const pages = buildPages(), out = [];
  for (const [f, html] of Object.entries(pages)) {
    const p = path.join(root, f);
    if (!existsSync(p) || readFileSync(p, 'utf8').replace(/\r\n/g, '\n') !== html) out.push(f);
  }
  for (const d of ['homes', 'guide']) {
    const dir = path.join(root, d);
    if (existsSync(dir)) for (const f of readdirSync(dir)) if (!pages[d + '/' + f]) out.push(d + '/' + f + ' (no longer built)');
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const s = stalePages();
    console.log(s.length ? 'Out of date:\n  ' + s.join('\n  ') : 'Home pages are up to date.');
    process.exit(s.length ? 1 : 0);
  }
  const pages = buildPages();
  for (const d of ['homes', 'guide']) {
    mkdirSync(path.join(root, d), { recursive: true });
    for (const f of readdirSync(path.join(root, d))) if (!pages[d + '/' + f]) unlinkSync(path.join(root, d, f));
  }
  if (!pages['sitemap.xml'] && existsSync(path.join(root, 'sitemap.xml'))) unlinkSync(path.join(root, 'sitemap.xml'));
  for (const [f, html] of Object.entries(pages)) writeFileSync(path.join(root, f), html);
  console.log('Wrote ' + Object.keys(pages).join(', '));
}
