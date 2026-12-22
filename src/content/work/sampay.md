---
title: Sampay
summary: Can I hang my laundry today? One answer from the live forecast, for any town in the Philippines.
excerpt: Each garment on the line is an hour of the day. I checked the rain rule against a year of airport weather reports, and the page tells you how often it's wrong.
kind: study
page: true
role: Design and code
period: "2026"
stack: [TypeScript, SVG, Open-Meteo API, Vite, GitHub Actions]
status: Live, with real weather
live: https://ninoredoble.github.io/sampay/
repo: https://github.com/ninoredoble/sampay
cover:
  src: ../../assets/work/sampay/opening.jpg
  alt: "Sampay on a computer, with example weather. A bedsheet on a clothesline says: Yes, until 2 pm. Clothes for 3 to 5 pm hang in the rain."
thumb: ../../assets/work/sampay/opening.jpg
shots:
  - src: ../../assets/work/sampay/rain.jpg
    after: 2
    alt: "Sampay on a rainy day, with example weather. The bedsheet says: No, not today."
    caption: A wet day, with example weather. The sheet says no and names the next good day.
    wide: true
---

## The idea

Weather apps give you numbers and leave the decision to you. Anyone who does laundry here has one question: can I hang it out or not?

So the page answers that. The answer is printed on a bedsheet, and the clothesline is the forecast. Each garment is an hour. Dry hours sway in the forecast wind, and wet ones drip.

## Making it accurate

- **Tested against real reports.** I compared a year of forecasts with what the airports in Manila, Cebu, Davao and Clark reported. When Sampay expected no rain over a few hours on the line, it rained 1 to 4 times in 100. Without checking, it's 14 in 100.
- **Rain percentages run high here.** When the forecast said 70 to 84%, it rained about 13 times in 100. So the answer also counts how many of five weather models agree.
- **It won't bluff.** Missing hours are never counted as dry. If the forecast is over an hour old and can't be refreshed, the page says it has no answer.

## What testing caught

In one mix of sun and showers, the page told you to take clothes in before they were dry. A test that runs thousands of weather patterns found it.

## What's still a guess

Drying times come from a heat balance of sun, warmth, humidity and wind. I haven't tested them against real laundry yet, and the page says so.
