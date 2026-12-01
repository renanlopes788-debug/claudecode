# ORBE — public website

Editorial website for ORBE: technical languages, automatic CV, company matching and a technical library for industrial piping and boilermaking professionals.

## Run locally

```bash
npm install && npm run dev
```

Open http://localhost:5173. Production build: `npm run build && npm run preview`.

## Stack

- React 18 + Vite 5, plain modern CSS (custom properties, no UI kit)
- GSAP 3 + ScrollTrigger for scroll animation, Lenis for smooth scroll
- Self-hosted variable fonts: Fraunces (display serif) and Inter Tight (text)
- Images: AVIF + WebP, responsive `srcset`, blurred placeholders, lazy loading

## Structure

```
src/
  i18n/            pt.js (default, PT-PT), en.js, fr.js: all site copy
  lib/             i18n context, motion (GSAP/Lenis), router, scroll reveals
  components/      Header, Hero, Intro, Portfolio (+ lightbox), Services,
                   CutCalculator, Differentiators, Contact, Footer,
                   Curtain (loader + page transitions), Cursor, Logo, Picture
  pages/           Home, Login (lazy-loaded at /entrar)
  styles/          tokens.css (design tokens), base.css, one file per section
scripts/build-images.mjs   downloads, colour-grades and encodes the photography
```

## Notes

- **Logo**: `src/components/Logo.jsx` is a vector redraw of the supplied mark. Swap in the official SVG there; every usage goes through that file.
- **Languages**: PT-PT is the default. The choice is remembered, and `?lang=en` or `?lang=fr` forces a language. To add a language, add a dictionary and one line to `LANGS` in `src/lib/i18n.jsx`.
- **Motion**: all animation is disabled under `prefers-reduced-motion`. The custom cursor only appears on devices with a fine pointer.
- **Forms** (contact, newsletter, login) validate client-side only. They are connected to the backend in the MVP phase.
- **Placeholders**: `contacto@orbe.pt`, social links and portfolio captions should be replaced with real data.
- **Images**: `npm run images` regenerates `public/img` (needs network access to Unsplash and Pexels, plus `curl`).
