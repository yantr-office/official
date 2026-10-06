# Yantr — Marketing Site

Production marketing website for **Yantr** (India-based software, IT, AI, Cloud & SaaS company). Single-page scrolling site with anchor navigation, built on Next.js 16 + Tailwind CSS v4, with a React Three Fiber "growth lattice" hero.

## Stack

- **Next.js 16** (App Router, Turbopack) + **TypeScript**
- **Tailwind CSS v4** — Atlassian-style brand tokens (white / blue / black)
- **React Three Fiber + drei + three** — animated, pointer-reactive 3D hero (lazy-loaded)
- **Framer Motion** — scroll reveals & reduced-motion handling
- **next/font** — self-hosted Space Grotesk, Inter, JetBrains Mono

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

> Note: another dev server may already be running on port 3000 — if so, use `npm run dev -p 3001`.

## Commands

```bash
npm run dev        # dev server (Turbopack)
npm run build      # production build + type check
npm start          # serve production build
npm run lint       # ESLint (Next 16 removed `next lint`; this uses eslint directly)
```

## Project structure

```
src/
  app/
    layout.tsx             # fonts, global metadata, OG tags
    page.tsx               # section composition (MotionConfig wrapper)
    globals.css            # Tailwind v4 theme + custom utilities
    opengraph-image.tsx    # generated social share image
    icon.svg               # favicon (lattice mark)
  components/
    three/LatticeCanvas.tsx  # the 3D hero scene (code-split chunk)
    Hero3D.tsx               # lazy wrapper, mobile degrade
    StaticLattice.tsx        # lightweight SVG fallback (mobile/loading)
    Navbar / Hero / About / Services / Approach / CtaBand / Contact / Footer
    Reveal.tsx / SectionHeading.tsx / Logo.tsx / Decorative.tsx / SmoothAnchors.tsx
  lib/site.ts            # all content: services, pillars, contact, nav
  lib/smooth.ts          # async rAF-based smooth scrolling helpers
```

## Brand notes

- Palette (Atlassian-style): `#FFFFFF` page, `#F4F5F7` surface, `#0052CC` blue, `#0065FF` bright blue, `#172B4D` dark navy text.
- The contact form is **front-end only** — it simulates an async send. Wire `handleSubmit` in `src/components/Contact.tsx` to a real endpoint when ready.
- Company site — no individual owner names are shown anywhere.
- Company has no clients yet, so there are deliberately **no** testimonials, logos, or case-study sections.

## TODO before launch

- Replace `metadataBase` in `src/app/layout.tsx` with the real production domain.
- Wire the contact form to a backend / form service.
