# KD Tour And Travel — Varanasi

Business identity:
- Business: KD Tour And Travel
- Contact person: Arvind Singh
- Address: UG PCF Plaza, Nadesar, Varanasi, Uttar Pradesh 221002
- Logo: typographic KD monogram (SVG, in `index.html`). No logo file was supplied.

## Run
It is a static site with no build step. Serve the folder with any static web server, for example:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works, but the hero video is more reliable over HTTP.

## Structure
```
index.html                 page markup + contact configuration (KD_CONFIG)
credits.html               public photo/film credits (required by CC BY / CC BY-SA licences)
ASSET-MANIFEST.md          source, author, licence and local path of every media asset
assets/css/site.css        all styles (palette, type, layout, responsive, motion states)
assets/js/site.js          behaviour: intro, header/menu, hero video, GSAP motion, booking
assets/vendor/             GSAP 3.13 + ScrollTrigger (self-hosted)
assets/img/destinations/   sightseeing + tour photos, 640/1200px, AVIF + WebP
assets/img/fleet/          one verified photo per vehicle, 560/960px, AVIF + WebP
assets/img/hero/           hero posters + CTA image
assets/video/              hero-ghats-1600.mp4 (desktop, 2.8 MB), hero-dawn-mobile.mp4 (portrait, 0.55 MB)
```

## ⚠️ Before going live

1. **Phone / WhatsApp number.** No number was supplied, and none has been invented. Edit `window.KD_CONFIG` near the top of `index.html`:
   ```js
   window.KD_CONFIG = { phone: "+91 XXXXXXXXXX", phoneDisplay: "+91 XXXXX XXXXX", whatsapp: "+91 XXXXXXXXXX" };
   ```
   This turns on every call button (`tel:`), the WhatsApp buttons, the floating WhatsApp button, the mobile action bar and the footer number. It also makes the booking form send enquiries via WhatsApp. Until it is set, WhatsApp buttons stay hidden, call buttons jump to the contact section, and the booking form shows the prepared enquiry with a "Copy details" button.
2. **Bharat Mata Mandir photograph.** The photo you supplied was not in the project folder. Save it as `assets/bharat-mata-mandir.webp`. Until then the card shows a branded green placeholder. If you only have a JPG, convert it with `cwebp -q 80 -resize 1200 0 photo.jpg -o assets/bharat-mata-mandir.webp`.
3. **Business claims carried over from the original page:** "Since 2010", "15+ years of experience", "24×7 assistance". Please confirm them.
4. **Fares** are unchanged from the original page. Please confirm they are current.
5. **Booking backend.** Enquiries go through WhatsApp only and are not stored.

## Motion & performance notes
- The intro plays once per browser session (about 1.7 s, pure CSS) and never blocks scrolling once it fades. It is skipped on repeat visits.
- The hero video loads only after the page `load` event, so the poster image is the LCP. Portrait phones get a separate vertical clip. Data-saver and `prefers-reduced-motion` users get the poster only.
- GSAP is progressive enhancement. If scripts fail, a 3.5 s safety net reveals all content. Reduced-motion users get no scroll animation.
- All images use `<picture>` with AVIF → WebP fallbacks, `srcset`/`sizes`, explicit dimensions (no layout shift) and lazy loading below the fold.

## Media
All media is self-hosted. Licences and attribution are listed in `ASSET-MANIFEST.md` and published on `credits.html`, which the footer links to. CC BY-SA images need that credit to stay visible, so keep the credits page linked.

Removed in this revision: images hotlinked from kashiayodhyatravels.in (another operator's website) and herzindagi.info (publisher-owned). Neither was licensed for reuse.
