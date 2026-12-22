---
title: This portfolio
summary: The site you are reading, built as a fast static portfolio with a single-source HTML/PDF resume and an automated fact gate.
kind: systems
featured: 4
role: Solo. Design, code and copy
period: "2026"
stack: [Astro, React, TypeScript, CSS, GitHub Actions, GitHub Pages]
status: Live at ninoredoble.is-a.dev
live: https://ninoredoble.is-a.dev/
repo: https://github.com/ninoredoble/gnegr-portfolio
cover:
  src: ../../assets/work/portfolio/thumb.jpg
  alt: "Niño Redoble over the paper-cut Mindanao landscape hero with river, palms, vinta, bamboo arch and Philippine eagle."
thumb: ../../assets/work/portfolio/thumb.jpg
---

## Why I built it this way

Most portfolios rot because the resume PDF is a separate file, claims drift away from the code, and heavy pages load slowly on phones. I rebuilt mine around three rules so it stays honest and easy to keep current.

## Decisions worth keeping

**One resume source.** `/resume/`, `/resume.pdf`, the legacy filename `RESUME - REDOBLE.pdf`, and the footer hover preview image are all generated from `src/data/resume.ts` during the build using headless Chrome. The build fails if the PDF spills past one A4 page.

**A fact gate in CI.** Before deploying, `scripts/check-confirm.mjs` scans every content file and refuses to build if an unverified double-bracket `confirm` marker is still present. Every claim maps back to a source repo or document.

**Lighter images by default.** Astro converts uploaded assets at build time into AVIF, WebP and fallback JPG. Across the 34 pictures in the build with a JPG fallback, AVIF totals 3.66 MB versus 10.39 MB for JPG, every size counted (65% smaller).

**Custom Mindanao scene without blocking the page.** The home hero adapts the MIT-licensed Kirigami template with a Philippine eagle, coconut palms, a vinta and a bamboo arko. It fades in once it is fully drawn, and the page scrolls normally instead of hijacking the wheel.

**One landscape all the way down.** A script cuts the hero's own pieces into the river, hills and fields below it and on the other pages, so they share its shapes and colours. They ship as plain SVG images, and anything that moves stops when it is off the screen.

## What I'd improve next

Every page still ships React and Motion for the dock, and the home page uses them for the paper notes too. Replacing those two pieces with plain CSS and a little JavaScript would remove most of the client JavaScript outside the hero.

[How I ship →](/work/how-i-ship/)
