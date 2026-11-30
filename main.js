// parallax for the hero. each layer moves at its own speed
const layers = [
  { el: document.querySelector('.layer--crowd'), speed: 0.15 },
  { el: document.querySelector('.layer--ropes'), speed: 0.35 },
  { el: document.querySelector('.layer--glove'), speed: -0.9 }, // glove comes at you
];

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function moveLayers() {
  const y = window.scrollY;
  const heroH = document.querySelector('.hero').offsetHeight;
  if (y > heroH) return;

  layers.forEach(({ el, speed }) => {
    if (el === layers[2].el) {
      // glove gets bigger + moves left like it's swinging in
      const p = Math.min(y / (heroH * 0.5), 1);
      el.style.transform = `translate(${-p * 30}vw, ${-p * 10}vh) scale(${1 + p * 1.6}) rotate(${-p * 12}deg)`;
    } else {
      el.style.transform = `translateY(${-y * speed}px)`;
    }
  });
}

if (!reduceMotion) {
  window.addEventListener('scroll', () => requestAnimationFrame(moveLayers), { passive: true });
  moveLayers();
}

// round counter, updates when a section is in the middle of the screen
const card = document.querySelector('.round-card');
const num = document.getElementById('roundNum');

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const r = e.target.dataset.round;
    num.textContent = r;
    card.classList.toggle('is-on', r !== '–');
  });
}, { rootMargin: '-45% 0px -45% 0px' });

document.querySelectorAll('[data-round]').forEach((s) => io.observe(s));

// hide the counter again once you hit the sources
new IntersectionObserver(([e]) => {
  if (e.isIntersecting) card.classList.remove('is-on');
}, { rootMargin: '-45% 0px -45% 0px' }).observe(document.querySelector('.sources'));

// dot grids for the CTE placeholder. red = had CTE
document.querySelectorAll('.dotgrid').forEach((g) => {
  const total = +g.dataset.total;
  const hit = +g.dataset.hit;
  const dots = document.createElement('div');
  dots.className = 'dotgrid__dots';
  for (let i = 0; i < total; i++) {
    const d = document.createElement('span');
    if (i < hit) d.className = 'hit';
    dots.appendChild(d);
  }
  g.appendChild(dots);
});
