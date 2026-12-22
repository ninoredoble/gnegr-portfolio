---
title: The Long Ride
summary: Practise for the LTO driver's exam on a motorcycle ride up the real Sayre Highway.
excerpt: Name the road sign and you ride faster. Miss it and you slow down. Reach Malaybalay before dark, on the real 80 km road from Cagayan de Oro.
kind: study
page: true
role: Design and code
period: "2026"
stack: [TypeScript, Three.js, GLSL, PostGIS, Python]
status: "Live. Practice questions with their sources, not the official exam"
live: https://ninoredoble.github.io/the-long-ride/
repo: https://github.com/ninoredoble/the-long-ride
cover:
  src: ../../assets/work/long-ride/opening.jpg
  alt: "A rider in a yellow jacket on a highway between cornfields, with green mountains ahead and a green road sign that reads: Pass your LTO exam on the road."
thumb: ../../assets/work/long-ride/opening.jpg
shots:
  - src: ../../assets/work/long-ride/sign.jpg
    after: 2
    alt: "A winding road sign with three possible answers. The same sign stands beside the road ahead of the rider."
    caption: The sign you're asked about also stands by the road ahead.
    wide: true
  - src: ../../assets/work/long-ride/arrival.jpg
    after: 3
    alt: "The rider in Malaybalay after dark, beside a list of the questions they missed and what each answer was."
    caption: The end of a ride with too many wrong answers. You can practise only the ones you missed.
    wide: true
---

## The idea

Exam reviewers are long lists of questions. Here, each answer moves you. A right one is worth 4 km at 50 km/h, and a wrong one 1.6 km at 20. Missed questions come back a little later, and the sun keeps going down.

## The questions

There are 26 road signs and 30 rules, each linked to where it comes from: the LTO Driver's Manual, LTO's teaching slides, or the law itself. Where sources disagreed, I left the question out.

The bike never goes over 50 km/h. LTO's table gives 50 for main national roads in the mountains, so a game that rewarded 80 would teach the wrong thing.

## How it works

- **The road.** PostGIS measures the highway from OpenStreetMap: 80.4 km, with a point every 16 metres.
- **The land.** A Python program packs real heights for the road and the mountains around it into a 290 KB file.
- **The picture.** Three.js with my own shaders: 22 flat inks, hard sun shadows, and four palettes from afternoon to night. The rider, jeepneys, houses and plants are all modelled in code.
- **The rules.** The ride itself has no drawing in it, so the tests play whole rides from start to finish.

The houses, trees and crops along the way are drawn in, not mapped.

## Where it came from

The first version was built on Kun Chen's open-source fly-with-me engine. This one is written from scratch.
