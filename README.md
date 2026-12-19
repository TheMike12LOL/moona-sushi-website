# Moona Sushi — website

One-page React site for Moona Sushi, Via di Fontana Candida 24, 00132 Roma.
Research, sources and uncertainties: `../RESEARCH.md`.

## Run / build
```bash
npm install --ignore-scripts
npm run dev      # local development
npm run build    # production build into dist/
```
`docs/` is a copy of the production build, ready for GitHub Pages.
Rebuild and re-copy after any change: `npm run build && rm -rf docs && cp -r dist docs`.

## Design direction
Moonlit but warm, not dark-neon: ivory paper, ink-brown text, one copper accent,
a solid pale-gold moon disc and an arch-cropped hero photo echoing the real room
(starry ceiling, arches, luminous crystals, booths). Fraunces + Archivo.
Real photos of the restaurant only, all landscape 3/2 focal crops.
Motion: Lenis smooth scroll + GSAP ScrollTrigger masked reveals, subtle photo
parallax, a slow menu marquee and a drifting moon disc — all disabled under
`prefers-reduced-motion`. Live open/closed status (Europe/Rome), interactive
menu tabs, swipeable dish gallery, reservation form that composes a WhatsApp
message with live preview, fix-it errors and a thank-you state, custom 404
(`#404` view + `public/404.html`), sticky mobile call/book bar.

## Buyer rationale
954 Google reviews at 4.8 and a destination dining room, yet no own website:
searches land on directories, Just Eat or a booking-app page. This site captures
reservations and menu searches directly for Fontana Candida / Finocchio /
Borghesiana and gives couples and family events a page worth sharing.

## Before launch (owner)
- Confirm WhatsApp is active on 344 656 3819 (assumed; it is a mobile number).
- Add the real menu with prices and all-you-can-eat terms: no verifiable price
  list was public, so none is shown.
- Confirm/replace photos with originals; add email, Instagram, P.IVA and legal
  details if wanted.
- Analytics: none installed, no IDs invented. To add the owner's analytics,
  paste their official snippet into `index.html` before `</head>` and update the
  privacy/cookie note in the footer first.
- Point `robots.txt` / `sitemap.xml` at the final domain (currently relative).
