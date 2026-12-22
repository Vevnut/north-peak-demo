# North Peak Stays: homepage design concept

A static, single-page redesign of [staynorthpeak.com](https://staynorthpeak.com), built as a demo for the property owner.
Live preview: https://north-peak-demo.vercel.app (hidden from search engines until the real domain points here).

## How it deploys

The Vercel project `north-peak-demo` (team **bradleys-boat-care**) is connected to this repo:
pushing to `main` deploys to production automatically. There is no build step; Vercel serves the files as-is.

Commits must be authored by the Vercel team owner's git identity (already set in this repo's local git config),
or the Vercel team will block the deployment.

## What's here

| Path | What it is |
|---|---|
| `index.html` | The whole page: HTML, CSS and JavaScript |
| `homes/*.html` | One page per home (`/homes/<name>`), **built** from `properties.js`: don't edit by hand |
| `guide.js` | **The local guide**: every spot, its photo, credit and category; the homepage tabs and the guide pages both use it |
| `guide/*.html` | One page per guide category (`/guide/<slug>`), **built** from `guide.js` |
| `site.js` | Rules shared by every page: approvals, booking buttons, badges |
| `scripts/build-homes.mjs` | Builds the home pages (and `sitemap.xml` once the real domain is set) |
| `properties.js` | **The one place each home is described**: details, status, booking link, photos |
| `scripts/check-properties.mjs` | Checks `properties.js` before you push |
| `img/logo-*.png` | Transparent logo files cut from the original logo |
| `img/homes/` | Renderings split out of each upcoming home's collage |
| `img/site/` | Hero, guide and construction photos and the favicon, converted from the old site's PNGs to sized JPEGs |
| `img/guide/` | Local guide photos (Wikimedia Commons, credited on the page) and ski area logos |
| `vercel.json` | Tells search engines not to index the demo; redirects old Lodgify page addresses |
| `robots.txt` | Tells search engines not to crawl the demo |

Mountain View A-Frame photos (and the few other `.jpg` photos in `index.html`) still load from the current Lodgify site and should be self-hosted before going live.

## Adding or updating a home

Everything about a home lives in `properties.js`. The homepage builds the Stay menu, the Our Homes tab and
panel, the footer list and the photo gallery from it, and `scripts/build-homes.mjs` builds the home's own page
(`/homes/<name>`, from its name), so nothing in `index.html` needs to change.

1. Put the photos in `img/homes/` (for example `img/homes/lakeside-1.jpg`, `-2.jpg`, ...). The first one is the cover.
2. Copy an existing entry in `properties.js`, give it a new `id`, and fill in the details and `photos.files`.
   Use `kind: "rendering"` until real photos exist; the gallery then labels them as renderings.
3. Set its `status`:
   - `"upcoming"`: shows "Coming soon" (or `opening.label` once `opening.approved` is `true`). Never shows a booking button.
   - `"text"`: open, booked by text message.
   - `"bookable"`: open, booked online. Needs `booking.url`, the home's Airbnb listing address (`https://www.airbnb.com/rooms/...`).
   - `"hidden"`: kept in the file but not shown.
4. Run `node scripts/build-homes.mjs`, then `node scripts/check-properties.mjs`, and fix anything it reports.
   Renaming a home changes its page address; add a redirect from the old one in `vercel.json`.
   A home booked more than one way (for example the whole home or a smaller 3-bedroom stay, each its own
   Airbnb listing) gets an `options` list instead of `booking`: each option has its own size, short text
   and `booking` link. The home page and homepage show the options side by side with a button each,
   and the date search lists every option that has a link. An option without a link yet falls back to Text to Book /
   Contact Us. Both A-frames work this way. The owner's two listings per house are linked on Airbnb, so booking one blocks the other.
5. Push to a branch, open the Vercel preview, and check the home both normally and with `?as=live` added to the address.

### Approvals

Booking links, the texting number and opening dates each carry `approved: true/false`. On the launched site
(`NP_SITE.liveHosts`) only approved ones show: an unapproved booking link falls back to Text to Book (if texting is
approved) or Contact Us, and an unapproved opening date shows as "Coming soon". Previews show everything so the demo
stays complete; adding `?as=live` to a preview address shows exactly what the launched site will show.

`node scripts/check-properties.mjs --launch` fails until every item it lists is approved and `liveHosts` is set.

### Date search

The Check-in / Check-out / Guests bar under the hero sends the chosen dates and guest count to a bookable home's
`booking.url` (as `check_in`, `check_out` and `adults`, which the Airbnb listing fills in). It uses only `"bookable"` homes
whose link may show (approved, or any on previews), caps guests at that home's `sleeps`, and is hidden when there are none.
With two or more such homes it adds a Home picker automatically.

## Search engines

The site's address is `https://www.staynorthpeak.com` (`staynorthpeak.com` redirects to it in Vercel's domain
settings). It is set in `index.html`'s canonical link, `og:url`, `og:image` and schema; `node scripts/build-homes.mjs`
copies it into every page and writes `sitemap.xml`. `NP_SITE.liveHosts` lists both hostnames.

Only the real domain is indexable: `vercel.json` sends `X-Robots-Tag: noindex` to every other address (the
vercel.app URL and previews) through its `missing` host list, so keep that list in step with `liveHosts`. The old
Lodgify addresses (`/en/...`) redirect permanently to the matching new pages.

After the domain points here: add it to Google Search Console and Bing Webmaster Tools, submit
`https://www.staynorthpeak.com/sitemap.xml`, and update the Google Business Profile's website link.

### Photos

All photos are served from this site; none load from Lodgify. Home photos live in `img/homes/`, each with a 640px
copy of the same name in `img/homes/thumbs/` for grids and thumbnail rows (`check-properties` fails if one is
missing). Keep photos about 1600px wide.

### Ratings

A home with a `rating` in `properties.js` (score, count and its Airbnb reviews link) shows it under its name on the
homepage and its own page, and the Reviews heading adds the counts up. Copy the numbers from the Airbnb listing now
and then; they don't update themselves.

### Contact form and waitlist

The homepage has a contact form ("Send us a message"), and each upcoming home has an "Email me when it opens"
waitlist, on the homepage and on its own page. Both send to `NP_SITE.forms.endpoint` in `properties.js`: the address
of a form service set up with the owner's email (for example Formspree; free plans cover a small site). Until that is
set, previews show the forms but don't send anything, and the launched site hides them. Set `approved: true` once the
owner has tested it. A hidden field catches simple spam bots.

### Privacy policy

`/privacy` is built by `scripts/build-homes.mjs` (its text is in that script). It describes exactly what the site
does today: the contact form, the waitlist, Airbnb booking, Vercel hosting, and Google fonts and maps. If you add
analytics, a newsletter or anything else that collects data, update it, then the date in `NP_SITE.privacy`.
The owner should read it before launch; set `NP_SITE.privacy.approved` to `true` once they have.

### Icons, 404 page and analytics

- `site.webmanifest` and `img/site/apple-touch-icon.png`, `icon-192.png`, `icon-512.png` give phones the North Peak
  emblem when someone adds the site to their home screen.
- `404.html` (built by `scripts/build-homes.mjs`) is what Vercel shows for any address that doesn't exist.
- Every page loads Vercel Web Analytics (`/_vercel/insights/script.js`): cookie-free page-view counts, switched on in
  the Vercel project's Analytics tab. The privacy policy mentions it. If it's ever switched off, remove the script tags.

### Local guide pages

`guide.js` holds the local guide. The homepage's Local guide tabs and a page per category built from it
(`/guide/<slug>`: ski mountains, winter activities, family fun, restaurants) all read it, so a spot is edited once.

The homepage shows it by season: `NP_SEASONS` sets each season's months, intro and large spot, and a spot's `seasons`
says when it is open (leave it out for all year). The picker opens on the current season by itself, so nothing needs
hiding or switching through the year. A spot without a photo shows an icon (`"icon"`: `snow`, `peak`, or a fork and
knife). A category with `"hidden": true` is left off the homepage and gets no page.

Each page has its own title and description for search, the spots with photos and credits, a suggested day (`plan`), a map
(drawn by `scripts/guide-map.mjs` from each spot's `at`), a comparison table for ski areas (`stats`), links to the other guides and
the homes. To add a spot, copy one in `guide.js` (a Wikimedia photo needs its `credit`), then run
`node scripts/build-homes.mjs` and `node scripts/check-properties.mjs`.
