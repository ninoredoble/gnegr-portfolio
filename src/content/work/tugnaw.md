---
title: Tugnaw
summary: Zip up a jacket from Cagayan de Oro to the top of Mt. Kitanglad and see how cold it gets.
excerpt: Heading up a mountain at 5 am? Pull the zipper to see the temperature, what to wear, and whether to expect rain. Live forecasts for towns and peaks across the Philippines.
kind: study
page: true
role: Design and code
period: "2026"
stack: [Flutter, Dart, Android, Open-Meteo API]
status: "Live in the browser. A model forecast, not a reading from the summit"
live: https://ninoredoble.github.io/tugnaw/
repo: https://github.com/ninoredoble/tugnaw
cover:
  src: ../../assets/work/tugnaw/summit.jpg
  alt: "A man in a pink puffer jacket zipped to the chin, with a beanie on. It reads 8 degrees at Mt. Kitanglad summit, tomorrow at 5 am: jacket, beanie, gloves."
thumb: ../../assets/work/tugnaw/summit.jpg
screens:
  - src: ../../assets/work/tugnaw/low.jpg
    alt: "The jacket open and the man sweating: Cagayan de Oro at noon, no jacket needed."
  - src: ../../assets/work/tugnaw/halfway.jpg
    alt: "The jacket half zipped: Dahilayan at 5 am, bring a jacket."
  - src: ../../assets/work/tugnaw/high.jpg
    alt: "The jacket closed and a beanie on: Mt. Kitanglad summit at 5 am, jacket, beanie, gloves."
---

## The idea

A weather app tells you about the town you're in. If you're driving up to Dahilayan for sunrise, what you need to know is how much colder it will be up there, and what to pack.

So the zipper is the mountain. Cagayan de Oro is at the bottom, at 9 metres. Mt. Kitanglad is at the collar, at 2,899.

## How it works

- **The forecast.** One request to Open-Meteo brings hourly weather for every place on the zipper. I send each place's height with it, because forecast grids flatten mountain peaks.
- **In between.** Stop the zipper between two places and the app estimates from the nearest ones above and below.
- **The advice.** It goes by the feels-like temperature, with the rules in one small tested file.
- **No signal.** The last forecast stays on the device and shows how old it is.
- **The drawing.** The person and the jacket are drawn in code. The quilting is painted once and clipped as the zip moves, which keeps dragging smooth.

The same Flutter code runs on Android and in the browser. I tested the Android build on an emulator.

## What it can't tell you

An exposed summit in the wind can be colder than any model says. The app says so, and sends climbers to PAGASA and their guide.

## Where it came from

It replaces ClimaPocket, my earlier study of the same idea, which used sample data.
