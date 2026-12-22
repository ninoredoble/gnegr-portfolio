---
title: Where the rain goes
summary: Why Cagayan de Oro floods when it rains in the mountains, shown on the real shape of the land.
excerpt: Tap the mountain and follow a drop of rain down to the city. Or watch a model of the night of Tropical Storm Sendong, and read a page that remembers the people it took.
kind: study
page: true
role: Design and code
period: "2026"
stack: [Rust, WebAssembly, Python, TypeScript, Three.js]
status: "Live. A model checked against published flood studies, not a flood warning"
live: https://ninoredoble.github.io/cagayan-basin-corridor/
repo: https://github.com/ninoredoble/cagayan-basin-corridor
cover:
  src: ../../assets/work/basin/opening.jpg
  alt: "The river basin as a solid block of land on orange. A blue line runs 97 km from Mt. Kalatungan, down through the valleys, toward Cagayan de Oro."
thumb: ../../assets/work/basin/opening.jpg
shots:
  - src: ../../assets/work/basin/sendong.jpg
    after: 2
    alt: "The same land at night. Every river is swollen and pale blue, meeting at Cagayan de Oro, with the clock at 12:50 am on December 17, 2011."
    caption: A model of the night of Sendong, at the moment the river peaks.
    wide: true
  - src: ../../assets/work/basin/remember.jpg
    after: 4
    alt: "A dark page titled Remember Sendong, with a field of 1,268 small lights and 181 empty rings."
    caption: One light for each person who died. The empty rings are people who were still missing.
    wide: true
---

## The idea

In December 2011, Sendong flooded Cagayan de Oro while people slept. Most of that water fell far from the city, in the mountains of Bukidnon. A map doesn't make that obvious. A drop of rain running downhill does.

## How it works

- **The land.** A Python program takes satellite heights, works out which way every spot drains, and keeps only what ends up in the city.
- **The water.** Rust, compiled to WebAssembly, moves a storm through about 255,000 pieces of land in the visitor's own browser. There is no server.
- **The picture.** Three.js draws the land and widens each river as it fills.

## Is it right?

The longest path to the sea comes out at 97 km, the same as in JICA's 2014 flood study. The flood peaks at Pelaez Bridge at 12:30 am, inside the midnight to 1 am window in the official report.

The peak itself is too high: about 6,400 cubic metres a second against JICA's 4,925. Most of the extra comes from one branch, the Bubunawan, and the page says so.

## Remembering

The replay leads to a page for the people who died, with photos from those days, the memorial wall in Gaston Park, and the mango tree that saved more than 50 people.
