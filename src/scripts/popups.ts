// Works every pop-up spread on the page: opens each once as it arrives, leans it with the
// pointer (and with the scroll on phones), and works its pull-tab. Only spreads on the screen
// do any work, and the loop stops as soon as nothing is moving.
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)');
const FINE = matchMedia('(hover: hover) and (pointer: fine)');

interface Stage {
  el: HTMLElement;
  book: HTMLElement;
  on: boolean;
  x: number;
  y: number;
  tx: number;
  ty: number;
}

const stages: Stage[] = [...document.querySelectorAll<HTMLElement>('[data-popup]')].map((el) => ({
  el,
  book: el.querySelector<HTMLElement>('.book')!,
  on: false,
  x: 0,
  y: 0,
  tx: 0,
  ty: 0,
}));

let raf = 0;
const lean = (s: Stage) => {
  s.book.style.transform = `rotateX(${(-15 + s.x).toFixed(2)}deg) rotateY(${s.y.toFixed(2)}deg)`;
};
const tick = () => {
  raf = 0;
  let moving = false;
  for (const s of stages) {
    if (!s.on) continue;
    const dx = s.tx - s.x;
    const dy = s.ty - s.y;
    if (Math.abs(dx) + Math.abs(dy) < 0.02) continue;
    s.x += dx * 0.12;
    s.y += dy * 0.12;
    lean(s);
    moving = true;
  }
  if (moving) raf = requestAnimationFrame(tick);
};
const wake = () => {
  if (!raf) raf = requestAnimationFrame(tick);
};

if (!REDUCE.matches) {
  const vh = () => innerHeight;
  for (const s of stages) if (s.el.getBoundingClientRect().top > vh() * 0.92) s.el.classList.add('shut');

  const open = new IntersectionObserver(
    (es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue;
        e.target.classList.remove('shut');
        open.unobserve(e.target);
      }
    },
    { threshold: 0.06, rootMargin: '0px 0px -12% 0px' },
  );
  const near = new IntersectionObserver((es) => {
    for (const e of es) {
      const s = stages.find((q) => q.el === e.target)!;
      s.on = e.isIntersecting;
      s.el.classList.toggle('on', s.on);
    }
    onScroll();
  });
  for (const s of stages) {
    open.observe(s.el);
    near.observe(s.el);
    if (FINE.matches) {
      s.el.addEventListener('pointermove', (e) => {
        const r = s.el.getBoundingClientRect();
        s.ty = ((e.clientX - r.left) / r.width - 0.5) * 13;
        s.tx = ((e.clientY - r.top) / r.height - 0.5) * 7;
        wake();
      });
      s.el.addEventListener('pointerleave', () => {
        s.ty = 0;
        s.tx = 0;
        wake();
      });
    }
  }
  // Without a mouse, the page's own movement tips the spread: you look down into it as it
  // leaves the top of the screen and across it as it comes in.
  const onScroll = () => {
    if (FINE.matches) return;
    for (const s of stages) {
      if (!s.on) continue;
      const r = s.el.getBoundingClientRect();
      const t = (r.top + r.height / 2) / vh() - 0.5;
      s.tx = Math.max(-1, Math.min(1, t)) * 9;
      s.ty = Math.max(-1, Math.min(1, t)) * -7;
    }
    wake();
  };
  addEventListener('scroll', onScroll, { passive: true });
} else {
  for (const s of stages) s.el.classList.add('on');
}

// Pull-tabs: one button, a few states, and the label always says what the next pull does.
for (const s of stages) {
  const btn = s.el.querySelector<HTMLButtonElement>('.pull');
  if (!btn) continue;
  const labels = btn.dataset.pull!.split('|');
  const steps = Number(s.el.dataset.steps);
  const text = btn.querySelector('span')!;
  btn.addEventListener('click', () => {
    const n = (Number(s.el.dataset.step) + 1) % steps;
    s.el.dataset.step = String(n);
    text.textContent = labels[n] ?? labels[0];
  });
}
export {};
