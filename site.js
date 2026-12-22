/* North Peak Stays: rules shared by the homepage and the home pages.
 * Reads properties.js (load that first) and decides what each home shows: which button,
 * which badge, and whether pending owner approvals may show on this address.
 */
window.NP = (function(){
  var SITE = window.NP_SITE || {};
  var HOMES = (window.NP_PROPERTIES || []).filter(function(p){ return p.status !== 'hidden'; });
  var liveHost = (SITE.liveHosts || []).indexOf(location.hostname) > -1;
  // On the launched site only owner-approved links and dates show. Previews also show pending
  // ones so the demo stays complete; add ?as=live to a preview address to see the launch rules.
  var LIVE = liveHost || new URLSearchParams(location.search).get('as') === 'live';
  function ok(x){ return !!x && (x.approved === true || !LIVE); }
  var TEXT = SITE.text || {}, textOk = !!TEXT.number && ok(TEXT);
  var textNo = (TEXT.number || '').replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');   // shown in full: sms links do nothing on many computers
  function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // keeps words like "A-frame" on one line (escapes first)
  function keep(v){ return esc(v).replace(/\bA-frames?\b/gi, function(m){ return '<span class="nw">' + m + '</span>'; }); }
  // our own home photos have a 640px copy in img/homes/thumbs/ for grids and thumbnail rows
  function sized(u, w){
    if (/\/\/l\.icdbcdn\.com\//.test(u)) return u + '?w=' + w;
    if (w <= 640 && /^img\/homes\/[^/]+\.jpg$/.test(u)) return u.replace('img/homes/', 'img/homes/thumbs/');
    return u;
  }
  function plural(n, word){ return n + ' ' + word + (n === 1 ? '' : 's'); }
  function words(n){ return ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] || String(n); }
  function isOpen(p){ return p.status === 'bookable' || p.status === 'text'; }
  // the home's own page, made by scripts/build-homes.mjs from its name
  function slug(p){ return p.name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function pageUrl(p){ return '/homes/' + slug(p); }
  /* ---------- contact form and waitlist ---------- */
  var FORMS = SITE.forms || {};
  // previews always show the forms (without sending unless an endpoint is set); the launched site
  // shows them only once the owner has approved an endpoint
  var formsShow = FORMS.endpoint ? ok(FORMS) : !LIVE;
  function waitlistHtml(p){
    if (!formsShow || isOpen(p)) return '';
    return '<form class="np-form waitlist" data-form="waitlist" novalidate>' +
      '<input type="hidden" name="form" value="Waitlist"><input type="hidden" name="home" value="' + esc(p.name) + '">' +
      '<label>Email me when it opens <input type="email" name="email" autocomplete="email" placeholder="you@example.com" required></label>' +
      '<button class="btn btn-line" type="submit">Notify me</button>' +
      '<label class="trap" aria-hidden="true">Leave empty <input name="_gotcha" tabindex="-1" autocomplete="off"></label>' +
      '<p class="form-note">One email when bookings open. We never share your address. <a href="/privacy' + location.search + '">Privacy policy</a></p>' +
      '<p class="form-status" role="status" aria-live="polite"></p></form>';
  }
  function wireForm(f){
    var status = f.querySelector('.form-status'), btn = f.querySelector('[type=submit]');
    function say(msg, bad){ status.textContent = msg; status.classList.toggle('bad', !!bad); }
    f.addEventListener('submit', function(e){
      e.preventDefault();
      if (!f.checkValidity()){ f.reportValidity(); return; }
      var trap = f.querySelector('[name=_gotcha]');
      var done = f.dataset.form === 'waitlist' ? "You're on the list. We'll email you when it opens." : "Thanks! Your message is on its way, and we'll reply by email.";
      if (trap && trap.value){ f.reset(); say(done); return; }   // a bot filled the hidden field
      if (!FORMS.endpoint){ say('This is a design preview, so nothing was sent. On the launched site this goes straight to North Peak Stays.'); return; }
      btn.disabled = true; say('Sending…');
      fetch(FORMS.endpoint, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
        .then(function(r){ if (!r.ok) throw new Error(r.status); f.reset(); say(done); })
        .catch(function(){ say("Sorry, that didn't send. Please try again" + (textOk ? ', or text us at ' + textNo : '') + '.', true); })
        .then(function(){ btn.disabled = false; });
    });
  }
  // what the main button does, from the home's status and what the owner has approved;
  // plan = where "Contact Us" goes on this page (the contact form when it shows)
  // a home booked more than one way (properties.js "options"), or null
  function options(p){ return p.options && p.options.length ? p.options : null; }
  // o = one of the home's options (its own booking link); without o, the home's main (first) option
  function action(p, plan, o){
    plan = plan || (formsShow ? '#ask' : '#plan');
    var bk = (o || (options(p) || [p])[0]).booking;
    if (p.status === 'bookable' && bk && bk.url && ok(bk)) return { label: 'Book on Airbnb', href: bk.url, primary: true, online: true };
    if (isOpen(p) && textOk) return { label: 'Text to Book', href: 'sms:' + TEXT.number, primary: true };
    if (isOpen(p)) return { label: 'Contact Us', href: plan, primary: true };
    if (p.textAboutDates && textOk) return { label: 'Text ' + textNo + ' about dates', href: 'sms:' + TEXT.number, primary: false };
    return null;
  }
  function badge(p, act){
    if (!isOpen(p)) return '<span class="badge">' + esc(p.opening && ok(p.opening) ? p.opening.label : 'Coming soon') + '</span>';
    var online = act && act.online;
    if (options(p)) online = options(p).some(function(o){ var a = action(p, null, o); return a && a.online; });
    return '<span class="badge live">' + (online ? 'Now booking' : 'Open now') + '</span>';
  }
  // a size across the home's options: "3 or 5" for two, "3–9" for more; just the number without options
  function span(p, k){
    var o = options(p);
    if (!o) return p[k];
    var v = o.map(function(x){ return x[k]; }).filter(function(n, i, a){ return n && a.indexOf(n) === i; }).sort(function(a, b){ return a - b; });
    return v.length < 2 ? v[0] : v.length === 2 ? v[0] + ' or ' + v[1] : v[0] + '–' + v[v.length - 1];
  }
  function count(p, k, word){ var v = span(p, k); return v + ' ' + word + (v === 1 ? '' : 's'); }
  // the ways to book a home with options, side by side, each with its own button (plan as in action)
  function optionsHtml(p, plan){
    var o = options(p);
    if (!o) return '';
    return '<ul class="stay-opts">' + o.map(function(x){
      var a = action(p, plan, x);
      return '<li class="stay-opt"><strong class="stay-opt-name">' + esc(x.name) + '</strong><span class="stay-opt-meta">' + meta(x).split(' · ').map(function(s){ return '<span class="nw">' + esc(s) + '</span>'; }).join(' · ') + '</span>' +
        (x.text ? '<p>' + keep(x.text) + '</p>' : '') +
        (a ? '<a class="btn ' + (a.online ? 'btn-gold' : 'btn-line') + '" href="' + esc(a.href) + '" aria-label="' + esc(a.label + ': ' + x.name + ', ' + p.name) + '">' + esc(a.label) + '</a>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  // the direct alternative beside a home's Airbnb buttons
  function textLink(p){
    return textOk && options(p) && options(p).some(function(o){ var a = action(p, null, o); return a && a.online; })
      ? '<a class="link" href="sms:' + esc(TEXT.number) + '">Text ' + esc(textNo) + ' to book direct</a>' : '';
  }
  function meta(p){
    var m = [];
    if (options(p)) return 'Sleeps up to ' + p.sleeps + ' · ' + count(p, 'bedrooms', 'bedroom');   // each option lists its own size
    if (p.sleeps) m.push('Sleeps ' + p.sleeps);
    m.push(plural(p.bedrooms, 'bedroom'));
    if (p.beds) m.push(count(p, 'beds', 'bed'));
    m.push(count(p, 'baths', 'bath'));
    if (p.sqft) m.push(p.sqft.toLocaleString('en-US') + ' sq ft');
    return m.join(' · ');
  }
  // the home's Airbnb rating (properties.js "rating"), linked to its reviews
  function ratingHtml(p){
    var r = p.rating;
    if (!r || !r.score || !r.count) return '';
    return '<a class="rating" href="' + esc(r.url) + '" target="_blank" rel="noopener"><span class="star" aria-hidden="true">★</span> ' + esc(r.score) + ' <span>· ' + plural(r.count, 'Airbnb review') + '</span></a>';
  }
  /* ---------- local guide (guide.js) ---------- */
  // categories marked hidden (out of season) are left off the homepage and get no page
  var GUIDE = (window.NP_GUIDE || []).filter(function(c){ return !c.hidden; });
  var I_FORK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10M16 3c-2 1.5-2.5 4-2.5 7h2.5v11"/></svg>';
  var I_SNOW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5M3.6 10.4l3.6-1.4-.6-3.8M20.4 13.6l-3.6 1.4.6 3.8M3.6 13.6l3.6 1.4-.6 3.8M20.4 10.4l-3.6-1.4.6-3.8"/></svg>';
  var I_PEAK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 20L9 6l4.5 8.5L16 10l6 10zM6.8 10.4l2.2 1.8 2-1.8"/></svg>';
  var I_TUBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="10" r="7"/><circle cx="12" cy="10" r="2.6"/><path d="M12 3v4.4M12 12.6V17M5 10h4.4M14.6 10H19M2 21h20"/></svg>';
  var I_PAW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><ellipse cx="5" cy="11" rx="1.8" ry="2.4"/><ellipse cx="9.3" cy="6.4" rx="1.8" ry="2.6"/><ellipse cx="14.7" cy="6.4" rx="1.8" ry="2.6"/><ellipse cx="19" cy="11" rx="1.8" ry="2.4"/><path d="M12 11.5c-2.6 0-5 3-5 5.4 0 1.7 1.3 2.6 2.7 2.4 1-.2 1.5-.5 2.3-.5s1.3.3 2.3.5c1.400.2 2.700-.7 2.700-2.400 0-2.400-2.400-5.400-5-5.400z"/></svg>';
  var ICONS = { snow: I_SNOW, peak: I_PEAK, tube: I_TUBE, paw: I_PAW };
  function spotIcon(s){ return ICONS[s.icon] || I_FORK; }
  function guideUrl(c){ return '/guide/' + c.slug; }
  // a spot is open all year unless it lists its seasons
  function inSeason(s, id){ return !s.seasons || s.seasons.indexOf(id) > -1; }
  function spotId(s){ return s.name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  // photo card: drive time on the photo, the whole card opens the spot's link; base = '' on the
  // homepage, '/' on the guide pages (so image paths work there), which also say when it's open
  function cardHtml(s, cls, base){
    var w = s.where.split(' · '), time = w.shift();
    return '<li class="xc ' + cls + '"' + (base ? ' id="' + spotId(s) + '"' : '') + '><div class="xc-img' + (s.photo ? '' : ' no-photo') + (s.logo ? ' has-logo' : '') + '">' +
      (s.photo ? '<img src="' + esc(base + s.photo) + '" alt="' + esc(s.photoAlt) + '" loading="lazy">' : spotIcon(s)) +
      (s.logo ? '<img class="xc-logo" src="' + esc(base + s.logo) + '" alt="" loading="lazy">' : '') +
      '<span class="xc-time">' + esc(time) + '</span></div><div class="xc-body"><h3>' + esc(s.name) + '</h3>' +
      '<div class="xc-meta">' + esc(w.concat(s.tag, base ? (s.seasons || ['all year']).join(', ') : []).join(' · ')) + '</div><p>' + esc(s.text) + '</p>' +
      '<a href="' + esc(s.link.href) + '" target="_blank" rel="noopener" aria-label="' + esc(s.link.label + ': ' + s.name) + '">' + esc(s.link.label) + '</a></div></li>';
  }
  // the first spot large, four beside it, the rest below ("extra"); fewer than four are widened to
  // fill the space, and a single one left over gets a full row
  function gridHtml(list, cls, base){
    var beside = list.length - 1;
    return '<ul class="xgrid ' + cls + '">' + list.map(function(s, i){
      return cardHtml(s, i === 0 ? 'feat' : i > 4 ? 'extra' + (beside % 4 === 1 && i === beside ? ' full' : '') : beside < 3 || (beside === 3 && i === 1) ? 'wide' : '', base);
    }).join('') + '</ul>';
  }
  function creditHtml(s){
    var c = s.credit;
    return '<li>' + esc(c.place) + ': ' + esc(c.author) + ', <a href="' + esc(c.source) + '" target="_blank" rel="noopener">' + esc(c.license) + '</a></li>';
  }
  /* ---------- full-screen photo viewer (homepage galleries and home pages) ---------- */
  var lb = null, lbImg, lbStrip, cur = { g: null, i: 0 }, lastFocus = null, loadToken = 0;
  var reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function buildLb(){
  lb = document.createElement('div');
  lb.className = 'lb'; lb.id = 'lb'; lb.hidden = true;
  lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo gallery');
  lb.innerHTML =
    '<div class="lb-top"><div class="lb-title" id="lbTitle"></div><span class="lb-tag" id="lbTag"></span>' +
    '<button class="lb-btn" id="lbClose" type="button" aria-label="Close gallery"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<div class="lb-stage" id="lbStage"><img class="lb-img" id="lbImg" alt="">' +
    '<button class="lb-btn lb-nav prev" id="lbPrev" type="button" aria-label="Previous photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<button class="lb-btn lb-nav next" id="lbNext" type="button" aria-label="Next photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg></button></div>' +
    '<div class="lb-cap" aria-live="polite"><div class="lb-label" id="lbLabel"></div><div class="lb-count" id="lbCount"></div></div>' +
    '<div class="lb-strip" id="lbStrip"></div>';
  document.body.appendChild(lb);
  lbImg = document.getElementById('lbImg'); lbStrip = document.getElementById('lbStrip');

  bindLb();
  }
  function openLightbox(g, i){
    if (!lb) buildLb();
    cur.g = g; lastFocus = document.activeElement;
    document.getElementById('lbTitle').textContent = g.title;
    document.getElementById('lbTag').textContent = g.tag;
    lbStrip.innerHTML = g.items.map(function(it, j){
      return '<button type="button" data-j="' + j + '" aria-label="Photo ' + (j + 1) + (it.label ? ': ' + esc(it.label.replace(' · ', ', ')) : '') + '"><img src="' + it.thumb + '" alt="" loading="lazy"></button>';
    }).join('');
    lbImg.removeAttribute('src');
    lb.hidden = false; document.body.style.overflow = 'hidden';
    requestAnimationFrame(function(){ lb.classList.add('open'); });
    showLb(i, true);
    document.getElementById('lbClose').focus();
  }
  function closeLb(){
    lb.classList.remove('open'); document.body.style.overflow = '';
    setTimeout(function(){ lb.hidden = true; }, 350);
    if (lastFocus) lastFocus.focus();
  }
  function showLb(i, instant){
    var g = cur.g, n = g.items.length;
    cur.i = (i + n) % n;
    var it = g.items[cur.i], token = ++loadToken;
    var parts = (it.label || '').split(' · ');
    document.getElementById('lbLabel').innerHTML = it.label ? esc(parts[0]) + (parts[1] ? '<small>' + esc(parts.slice(1).join(' · ')) + '</small>' : '') : '';
    document.getElementById('lbCount').textContent = (cur.i + 1) + ' / ' + n;
    lbStrip.querySelectorAll('button').forEach(function(b, j){
      var on = j === cur.i; b.classList.toggle('on', on);
      if (on) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce || instant ? 'auto' : 'smooth' });
    });
    if (!instant) lbImg.classList.add('fading');
    var pre = new Image(); pre.src = it.full;
    (pre.decode ? pre.decode() : Promise.resolve()).catch(function(){}).then(function(){
      if (token !== loadToken) return;               // a newer photo was requested meanwhile
      lbImg.src = it.full;
      lbImg.alt = g.title + (it.label ? (g.tag ? ' rendering' : '') + ': ' + it.label : (g.tag ? ' rendering ' : ', photo ') + (cur.i + 1) + ' of ' + n);
      lbImg.classList.remove('fading');
    });
    [cur.i + 1, cur.i - 1].forEach(function(j){ new Image().src = g.items[(j + n) % n].full; });  // preload neighbours
  }
  function bindLb(){
  document.getElementById('lbClose').addEventListener('click', closeLb);
  document.getElementById('lbPrev').addEventListener('click', function(){ showLb(cur.i - 1); });
  document.getElementById('lbNext').addEventListener('click', function(){ showLb(cur.i + 1); });
  lbStrip.addEventListener('click', function(e){ var b = e.target.closest('[data-j]'); if (b) showLb(+b.dataset.j); });
  document.getElementById('lbStage').addEventListener('click', function(e){ if (e.target.id === 'lbStage') closeLb(); });
  lb.addEventListener('keydown', function(e){
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowRight') showLb(cur.i + 1);
    else if (e.key === 'ArrowLeft') showLb(cur.i - 1);
    else if (e.key === 'Tab'){                         // keep focus inside the viewer
      var f = [].slice.call(lb.querySelectorAll('button')), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    }
  });
  var sx = null;                                       // swipe left/right on touch screens
  lbImg.addEventListener('pointerdown', function(e){ sx = e.clientX; });
  lbImg.addEventListener('pointerup', function(e){
    if (sx === null) return; var dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 45) showLb(cur.i + (dx < 0 ? 1 : -1));
  });
  }
  return { SITE: SITE, HOMES: HOMES, liveHost: liveHost, LIVE: LIVE, ok: ok, TEXT: TEXT, textOk: textOk,
    esc: esc, keep: keep, sized: sized, plural: plural, words: words, isOpen: isOpen, slug: slug, pageUrl: pageUrl,
    action: action, badge: badge, meta: meta, options: options, span: span, optionsHtml: optionsHtml, textLink: textLink, ratingHtml: ratingHtml, formsShow: formsShow, waitlistHtml: waitlistHtml, wireForm: wireForm, openLightbox: openLightbox,
    GUIDE: GUIDE, SEASONS: window.NP_SEASONS || [], inSeason: inSeason, spotId: spotId, gridHtml: gridHtml, guideUrl: guideUrl, creditHtml: creditHtml };
})();
