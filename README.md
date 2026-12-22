# ninoredoble.is-a.dev

My portfolio: selected work, a resume, and The Lab, a small set of interactive studies. The home page opens on a paper-cut Mindanao landscape that unfolds as it loads and folds away as you scroll.

## How it works

- Built with [Astro](https://astro.build/) as a static site, with small React islands for the interactive pieces.
- Each project is one Markdown file in `src/content/work/`.
- The resume has one source, `src/data/resume.ts`. The build turns it into the web page, the PDF and the preview image, and fails if the PDF runs past one page.
- `scripts/check-confirm.mjs` stops a deploy while any fact is still marked unconfirmed.
- Decisions are in `docs/adr/`, and the terms used across the site are in `GLOSSARY.md`.

## Develop

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check, build to dist/, and make the resume PDF (needs Chrome)
```

Every push to `main` deploys to GitHub Pages.

## Credits

The hero is adapted from [KIRIGAMI](https://www.openlanding.page/templates/kirigami) by Famanias (MIT). Fonts, tools and other credits are on the [colophon](https://ninoredoble.is-a.dev/colophon/).
