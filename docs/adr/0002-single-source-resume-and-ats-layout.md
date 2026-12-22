# Single-source resume with plain copy and linear PDF layout

`/resume/`, `/resume.pdf`, `RESUME - REDOBLE.pdf`, and `resume-preview.png` are all generated from `src/data/resume.ts` via headless Chrome print and screenshot scripts, with the build failing if the PDF exceeds one A4 page. This prevents drift between the web resume and downloaded copies without maintaining a separate Typst, Word, or Canva file.

Bullet markers must use native `list-style: disc` (`::marker`) inside a single-column flow rather than `position: relative` pseudo-elements: Chromium's PDF exporter places positioned elements in a separate layer after static headings, which silently moves every bullet below `Education` in extracted text and breaks ATS parsing. Copy stays plain English — 1–2 short lines per bullet, no stacked tech-list parentheticals, no raw commit counts, and only numbers that back a real outcome.

## Consequences

- Any resume wording change requires running `npm run build` and checking both the rendered PDF image and extracted PDF text order.
- The floating site dock (`.dock-outer`) must stay hidden in both `@media print` and `html.preview`.
