// Pauses loops nobody can see: anything marked data-rest holds still while it's off the screen.
const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('resting', !e.isIntersecting)), { rootMargin: '80px' });
document.querySelectorAll('[data-rest]').forEach((el) => io.observe(el));
export {};
