---
title: This portfolio
summary: The site you are reading, built as a fast static portfolio with a single-source HTML/PDF resume and an automated fact gate.
kind: systems
featured: 3
role: Solo. Design, code and copy
period: "2026"
stack: [Astro, React, TypeScript, CSS, GitHub Actions, GitHub Pages]
status: Live at ninoredoble.is-a.dev
live: https://ninoredoble.is-a.dev/
repo: https://github.com/ninoredoble/gnegr-portfolio
cover:
  src: ../../assets/work/portfolio/thumb.jpg
  alt: "Niño Redoble over the paper-cut Mindanao landscape hero with river, palms, vinta and Philippine eagle."
thumb: ../../assets/work/portfolio/thumb.jpg
---

## Why I built it this way

Most portfolios rot because the resume PDF is a separate file, claims drift away from the code, and heavy pages load slowly on phones. I rebuilt mine around three rules so it stays honest and easy to keep current.

## Decisions worth keeping

**One resume source.** `/resume/`, `/resume.pdf`, the legacy filename `RESUME - REDOBLE.pdf`, and the footer hover preview image are all generated from `src/data/resume.ts` during the build using headless Chrome. The build fails if the PDF spills past one A4 page.

**A fact gate in CI.** Before deploying, `scripts/check-confirm.mjs` scans every content file and refuses to build if an unverified double-bracket `confirm` marker is still present. Every claim maps back to a source repo or document.

**Lighter images by default.** Astro converts uploaded assets at build time into AVIF, WebP and fallback JPG. Across the 22 matched image sets in the build, AVIF totals 1.24 MB versus 3.63 MB for JPG (66% smaller).

**Custom Mindanao scene without blocking the page.** The home hero adapts the MIT-licensed Kirigami template with Philippine eagle, coconut palm and vinta layers, unfolds on load, and folds back on scroll instead of hijacking the wheel.

## What I'd improve next

The home page still ships React, Motion and GSAP for two small interactive pieces (`PaperNotes` and `ScrollReveal`). Replacing them with lighter vanilla CSS or IntersectionObserver code would trim most of that client JavaScript.

[How I ship →](/work/how-i-ship/)
