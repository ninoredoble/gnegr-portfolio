---
title: Tao Po
summary: When an app is down, the orders sent to it can get lost. Tao Po saves each one and keeps knocking until the app answers.
excerpt: Close the shop, send it an order, and watch the couriers knock until you open the gate. Behind the puppets is a real webhook delivery service in Go and PostgreSQL.
kind: systems
page: true
role: Design and code
period: "2026"
stack: [Go, PostgreSQL, TypeScript, Three.js, Docker]
status: "Live. The free server sleeps, so the first knock can take a minute"
live: https://ninoredoble.github.io/tao-po/
repo: https://github.com/ninoredoble/tao-po
cover:
  src: ../../assets/work/tao-po/knock.jpg
  alt: "A tarsier, a carabao and a dog, all felt puppets, hold numbered orders over a closed green gate painted Tao Po. The tarsier calls out. A cat sleeps beside a sign that says your app is closed."
thumb: ../../assets/work/tao-po/knock.jpg
shots:
  - src: ../../assets/work/tao-po/going-in.jpg
    after: 2
    alt: "The gate is open, the cat is awake, and the tarsier walks in with order 8016. The timeline shows two closed knocks, then one let in."
    caption: Open the gate and the orders go in, in the order they came.
    wide: true
  - src: ../../assets/work/tao-po/proof.jpg
    after: 3
    alt: "Two lists side by side. Tao Po's notebook shows order 8016 took four knocks, with the time and answer of each. The shop's notebook lists the same three orders."
    caption: The sender and the shop keep separate records, so you can check one against the other.
    wide: true
---

## The idea

"Tao po!" is what you call at someone's gate until somebody opens. Apps do the same when they send each other messages, called webhooks. If the receiving app is down, a message sent once is gone.

Tao Po holds the message and tries again. You can close the practice shop, send it orders, and see every try at its real time.

## How it works

- **Saved first.** The sender hears "accepted" only after the message is in PostgreSQL.
- **In order.** Each app has its own line. One closed app holds up its own messages and nobody else's.
- **A crash loses nothing.** A worker borrows a message for a short time. If the worker dies, the message goes back in line.
- **Repeats can be spotted.** If the connection drops before the answer arrives, the message is sent again with the same ID, so the receiver can skip it. A button on the page makes this happen.
- **Signed.** Every message follows the Standard Webhooks scheme, so the receiver can check who sent it.
- **Hard to misuse.** People choose where messages go, so the service refuses private network addresses and checks again at the moment it connects.

## The test I trust most

A script kills the server without warning, about once a second, while messages are being sent. In one run it died 15 times. All 53 accepted messages arrived in order, and one came twice, with the same ID.

## Limits

It runs on free plans. The server sleeps after 15 quiet minutes and doesn't knock until someone wakes it. For a business that depends on its orders, it would need a server that stays on.

## Where it came from

It replaces my earlier webhook study, which simulated signing and retries in the browser with no server.
