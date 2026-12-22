---
title: Brownout
summary: Keep an island city lit from 3 pm to midnight. A small game about how power really flows, with real physics under a painted toy city.
kind: study
featured: 3
page: true
role: Design and code
period: "2026"
stack: [TypeScript, Three.js, Web Audio, Vite, GitHub Actions]
status: Live and playable in the browser
live: https://ninoredoble.github.io/brownout/
repo: https://github.com/ninoredoble/brownout
cover:
  src: ../../assets/work/brownout/opening.jpg
  alt: "Brownout's opening screen: an island city at dusk with every window lit, under a big painted sign."
thumb: ../../assets/work/brownout/opening.jpg
shots:
  - src: ../../assets/work/brownout/heat.jpg
    after: 1
    alt: "5:30 pm on the island. One power line glows amber and a yellow note says it is too hot."
    caption: 5:30 pm. One line is carrying too much, so it glows and sags, as real lines do.
  - src: ../../assets/work/brownout/dark.jpg
    after: 2
    alt: "6:48 pm. Three lines have burnt out and every neighbourhood but the school is dark."
    caption: 6:48 pm, if you do nothing. Three lines are gone and so is the hospital.
  - src: ../../assets/work/brownout/lit.jpg
    after: 2
    alt: "9 pm. The whole city is lit after one line was cut."
    caption: 9 pm, after the one perfect move. Every home is lit.
    wide: true
---

## The idea

After an internship at an electric utility, I wanted to show the part of the job nobody sees: when the lights stay on, somebody made a decision. A diagram doesn't make you feel that. A city going dark does.

So the city is the whole interface. There's no dashboard. The windows are the score, the page takes its colour from the hour, and the residents complain in a group chat.

## The trick

If you do nothing, a line overheats around 6 pm, burns out, and pushes its load onto the next one until the hospital is dark. You can switch a neighbourhood off to save the rest. But there is a better answer: cut one healthy line, and every home stays lit.

That sounds wrong, and it's real. Electricity takes every path at once, so a line in the wrong place can drag power through a part of the grid that has no room for it.

## Making it true

- **The physics came first.** Every line's flow is solved again at each step, and the rules have no drawing code, so a whole evening runs inside a test.
- **The evening was searched for, not guessed.** I ran thousands of random line ratings and kept a set where doing nothing fails, resting a neighbourhood costs you, and exactly one cut wins. A test keeps it that way.
- **Slow motion when it matters.** Time drops to a quarter speed when a line runs hot, so you're thinking, not racing.

## What testing caught

At the size of an iPhone with its browser bars showing, the winning switch was hidden behind a neighbourhood's sign. Nobody on that phone could have found the answer. Switches now slide along their lines to a clear spot, and I check that on ten screen sizes.

Everything works from a keyboard, and burn-outs are announced to screen readers.

## What's invented

The island, its people and its numbers. Nothing in it comes from the utility I worked at. Voltage, frequency and losses are left out.
