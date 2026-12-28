# bakk3r.com

An interactive workspace built with Astro and Three.js. Use Node.js 24 and run `npm ci`, then `npm run dev`. Run `npm run build` to generate the static site and `npm run preview` to check it locally.

The Macintosh opens Work. Project content lives in `src/case-studies.json`. The room, notebook and record player live in `src/world`. Artwork variants are generated at build time by `src/pages/textures/[name].webp.ts`.

Production uses the main branch and the root domain redirects to www.bakk3r.com.
