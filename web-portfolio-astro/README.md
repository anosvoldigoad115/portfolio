# putu@lab: portfolio

Terminal-themed personal portfolio. Data pipelines, homelab as code, and a home SOC lab. Measured, not claimed.

**Live:** https://putu-lab.vercel.app <!-- TODO: replace after deploy -->

## Tech stack

| Layer | Tool | Why |
| --- | --- | --- |
| Framework | [Astro](https://astro.build) 7 (static output) | Real HTML per page and per language, near-zero JS by default |
| Language | TypeScript (strict) | Content and client code are type-checked on every build |
| 3D | [three.js](https://threejs.org) | Network-graph background, lazy-loaded after the page is idle |
| Bundler | Vite (bundled with Astro) | Hashed, minified assets in `/_astro/` |
| SEO | `@astrojs/sitemap`, hreflang, JSON-LD | One URL per language, structured data for Person and CreativeWork |
| Fonts | JetBrains Mono (self-hosted woff2, SIL OFL) | No third-party font requests, works under strict CSP |
| Icons | Simple Icons (SVG, CC0) | Brand icons as CSS masks, so they follow the theme color |
| Hosting | GitHub Pages (Actions), Vercel, or Netlify | Configs for all three are included |

Wappalyzer and similar tools detect Astro through the `<meta name="generator">` tag Astro emits, and three.js / Vite through the bundled assets.

## Features

- Interactive terminal (`help`, `ls`, `cat <project>`, `skills`, `theme`, `lang`, `trace`, and a few hidden commands)
- Command palette (`Ctrl+K`), keyboard shortcut `/` to focus the terminal
- 6 themes: midnight (default), signal (red CRT), amber, green, ice, paper
- 4 languages with real URLs: `/` (EN), `/id/`, `/de/`, `/ru/`
- Case-study page per project (`/projects/<id>/`) with a "declassified" stamp
- `trace --self` panel: shows what any website can read from your browser. Computed locally, nothing is sent
- Live GitHub commit feed (public events API, cached 10 minutes)
- Respects `prefers-reduced-motion`; 3D background turns off on low-power / no-WebGL devices
- Print stylesheet, custom 404, `security.txt`, strict CSP (no inline scripts)

## Quick start

Requires Node.js 22.23.4 or newer (Astro 7 requirement).

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # type check + build to dist/
npm run preview   # serve dist/ locally
```

## Project structure

```
src/
  data/content.ts      <- ALL your content (profile, projects, skills, certs, timeline)
  data/types.ts        <- content types (the compiler tells you when something is missing)
  data/client.ts       <- the slice of content shipped to the browser
  i18n/ui.ts           <- UI strings per language + helpers
  layouts/Base.astro   <- <head>: SEO, OG, hreflang, JSON-LD
  components/*.astro   <- one file per section
  pages/[...lang]/     <- home + case studies, generated for every language
  pages/404.astro
  scripts/app.ts       <- terminal, palette, themes, effects wiring
  scripts/scene.ts     <- three.js background
  scripts/trace.ts     <- trace --self panel
  scripts/fx.ts        <- small visual effects
  styles/global.css    <- design tokens (themes) and all styles
public/                <- copied as-is: fonts, icons, og.png, cv.pdf, robots.txt, .well-known/
docs/ARCHITECTURE.md   <- how it works and how to change it (Indonesian)
DEPLOY.md              <- step-by-step deploy (Indonesian)
```

## Editing content

Almost everything lives in `src/data/content.ts`. Search for `TODO`. Only publish numbers you have actually measured.

## Performance

Lighthouse (mobile, local build): Performance 92, Accessibility 100, Best Practices 100, SEO 100. LCP about 0.8 s, about 285 KB transferred including fonts and three.js. Results on your hosting will differ; re-run Lighthouse after deploying.

## License

Code: MIT. Fonts: SIL Open Font License. Icons: Simple Icons (CC0). See `LICENSE`.
