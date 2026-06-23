# Stanford Phi Psi Endowment Deck

A Slidev pitch deck for Phi Kappa Psi, California Beta (Stanford) — raising a $250K
Stanford Management Company endowment from alumni. Deployed on Vercel, password-gated.

**Live:** https://phi-psi-endowment.vercel.app (viewer password: `calbeta`)

## Working on this deck

```bash
npm install
npm run dev          # Slidev dev server with hot reload — use this to preview edits
npm run slides:build # production build -> dist/ (what Vercel serves)
```

- **All slide content lives in `slides.md`.** Each slide is a `---`-separated block of
  inline HTML/CSS (not plain Markdown bullets — this deck is design-heavy).
- **Images:** put files in `public/` and reference them with CSS
  `background-image:url(/file.jpg)`. Do NOT use `<img src="/file.jpg">` — Slidev v52
  rejects public-asset imports at build time.
- **Global UI** (dot-nav, view analytics, fullscreen) is in `global-top.vue`.
- **Always verify visually** after edits: run `npm run dev` and look at the slide
  before committing. There are no automated tests.

## Design system (Stanford official identity)

See `style.css` (CSS variables in `:root`). Per identity.stanford.edu:

- **Type:** `Source Sans 3` everywhere (sans-serif). No serif, no Playfair.
- **Palette:** Cardinal `#8C1515` (primary), Black `#2E2D29` (text), Cool Grey
  `#53565A` (secondary), white, grey tints (`#D5D5D4` hairlines). **No gold.**
- Headings cardinal; body grey/black; cardinal panels use white text.
- No reveal/entrance animations (deliberately removed — they broke the PDF export).
- No photo drop-shadows (Chromium's PDF renderer turns them into gray boxes).

## Copy rule (IMPORTANT)

Keep the deck's wording **verbatim** from the source draft — including capitalization and
punctuation (e.g. write "Student-run Business", and "$2,000,000" not "$2.0M"). Redesign
layout/format/visuals freely, but do **not** paraphrase, tighten, or reword slide copy
unless the user explicitly authorizes it for a specific slide.

Treat **layout and wording as separate permissions**: if a layout would read better with
shorter text, change the layout to fit the words — or ask first. (Learned the hard way:
reworded copy on several slides had to be reverted; only explicitly-approved slides may
have their text changed.)

## Password gate

`middleware.js` is a Vercel edge middleware that gates the whole site behind a password
(`calbeta`), setting cookie `phipsi_auth`. The gate page's HTML/CSS is inline in that file.

## Downloadable PDF

A "Download PDF" button is in the Slidev nav menu (headmatter `download:` in `slides.md`),
pointing at the static `public/phi-psi-endowment.pdf`.

**Regenerate it after content changes** (photos are high-res; the script caps them so the
PDF stays small):

```bash
npm i --no-save playwright-chromium sharp   # heavy deps, intentionally NOT in package.json
npm run pdf                                  # scripts/export-pdf.mjs: optimize images + slidev export
```

Keeping playwright/sharp out of `package.json` keeps Vercel builds fast. `.github/workflows/pdf.yml`
automates this on push (regenerates + commits the PDF) once the repo is on GitHub.

## Deploy

Vercel serves `dist/` (`vercel.json` runs `npm run slides:build`). If the Vercel project is
Git-connected, every push to `main` auto-deploys and PRs get preview URLs. Otherwise deploy
manually with `npx vercel deploy --prod`.
