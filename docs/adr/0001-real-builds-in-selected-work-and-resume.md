# Keep only real builds in Selected Work and the resume

_Partly superseded by [ADR 0003](0003-five-studies-one-flagship.md)._

Simulated browser studies (such as the webhook signing simulator and the grid mimic board) are useful for learning and explaining ideas, but featuring them beside Kivora and CEPALCO dilutes credibility on both the portfolio home page and the resume. We keep **Selected Work** to four real builds — Kivora, CEPALCO, BuyNaBay, and this portfolio — and move the studies to **The Lab** while keeping their URLs live via `page: true`. `How I ship` remains a linked **Process Page** instead of occupying a **Selected Work** slot.

On the resume, **Experience** is strictly real organizations (MixCortex/Kivora and CEPALCO), while **Projects** holds BuyNaBay (capstone) and this portfolio. Kivora is not duplicated across Experience and Projects; direct App Store and demo links sit under its Experience entry instead.

## Considered Options

- Keep `Webhook signing` and `Grid mesh` in `Selected Work` and resume `Projects`: rejected because sample-data studies read weaker than shipped systems.
- Keep `BuyNaBay` inside `Experience` and list `How I ship` or studies in `Projects`: rejected because a capstone is more honestly framed as a project, and doing so frees the Experience section for workplace roles.
