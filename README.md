# Joenvyme — Portfolio

Personal one-page portfolio of **Joey Montani** (Joenvyme), creative developer & digital creator — visuals, software and digital art at the crossroads of design, code and AI.

Dark, "negative" identity: near-black background, light type, a giant centered wordmark with the 3D avatar layered on top so the name reads behind the head.

## Stack

- [Next.js 14](https://nextjs.org/) (App Router)
- [Tailwind CSS](https://tailwindcss.com/)
- Three.js and GSAP for the scroll sequence, with a static version for reduced motion and devices without WebGL 2
- Syne, Space Mono and Inter for interface text. Sedgwick Ave Display provides the white graffiti lettering via `next/font`.

## Sections

- **Hero** — wordmark, 3D avatar, graffiti lettering and typewriter name
- **Journey** — a winding particle tunnel, printed fabric and extruded Syne lettering
- **Identity** — manifesto, skills marquee, stats
- **Work** — selected projects, filtered by Digital art, SaaS and Fun
- **Digital art and press** — AR collaborations, exhibition credits and coverage
- **Talks and workshops** — event recaps and training
- **References** — testimonials
- **Contact** — email & links

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
```

The cloth simulation is precomputed so it can play forwards and backwards as the visitor scrolls. Run `node scripts/bake-cloth.mjs` to rebuild `public/veil.bin` after changing the physics or the letter outlines. Three.js interpolates the poses and lights the mesh in the browser.

## Featured work

- [Renderz](https://www.renderz.ch/) — AI photoreal renders for architects
- [Aloy](https://aloy-law.com/) — conceptual AI legal counsel
- [OpenGlossa](https://openglossa.ch/) — Swiss legal translation, source-anchored
- [OpenPrivacy](https://www.openprivacy.ch/) — local-first document anonymization
- [Aptiq](https://aptiq.ch/) — immersive 3D / VR / AR studio
- [DuoPop](https://myduopop.com/) — personalised stickers
- [Sorana](https://sorana.ch/) — AI workspace for architects
- [Admin-Zen](https://www.admin-zen.ch/) — Swiss tax preparation
- [L’islam en histoires](https://les-petites-lanternes.vercel.app/) — illustrated children’s books
