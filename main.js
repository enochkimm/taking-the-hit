// taking the hit, scroll stuff

const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (rm) document.documentElement.classList.add('rm');

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);

// how far we are through a tall scene, 0 to 1
function progress(el) {
  const r = el.getBoundingClientRect();
  return clamp(-r.top / (r.height - window.innerHeight));
}

const hero = document.querySelector('.scene--hero');
const crowd = hero.querySelector('.crowd');
const ropes = hero.querySelector('.ropes');
const words = hero.querySelector('.hero__words');
const glove = hero.querySelector('.glove');
const hint = hero.querySelector('.hero__hint');
const wipe = hero.querySelector('.hero__wipe');

const posterScene = document.querySelector('.scene--poster');
const red = posterScene.querySelector('.stage__red');
const poster = posterScene.querySelector('.poster');
const caps = [...posterScene.querySelectorAll('.caption')];
const marks = [...posterScene.querySelectorAll('.mark')];

const bigs = [...document.querySelectorAll('.takeover')];

function frame() {
  const y = window.scrollY;

  // hero: crowd slow, ropes faster, glove punches toward you
  const hp = progress(hero);
  crowd.style.transform = `translateY(${-y * 0.2}px)`;
  ropes.style.transform = `translateY(${-y * 0.5}px)`;
  words.style.opacity = 1 - clamp((hp - 0.35) / 0.25);
  words.style.transform = `translateY(${-hp * 40}vh)`;
  hint.style.opacity = 1 - clamp(hp * 6);
  const g = ease(clamp(hp / 0.85));
  glove.style.transform = `translate(${-g * 34}vw, ${g * 20}vh) scale(${1 + g * 7}) rotate(${-12 + g * 12}deg)`;
  wipe.style.opacity = clamp((hp - 0.32) / 0.22);

  // poster: red fades to arena, poster tilts in and pins
  const pp = progress(posterScene);
  red.style.opacity = 1 - clamp(pp / 0.1);
  const t = ease(clamp(pp / 0.2));
  poster.style.transform = `translateY(${(1 - t) * 80}vh) rotate(${-12 * (1 - t)}deg)`;

  // captions fly past one at a time, each one drops its mark on the poster
  const start = 0.22, span = 0.18;
  caps.forEach((c, i) => {
    const a = start + i * span;
    const lt = clamp((pp - a) / span);
    const on = pp >= a && pp < a + span;
    c.style.opacity = on ? Math.min(1, lt * 6, (1 - lt) * 6) : 0;
    c.style.transform = `translateY(${(0.5 - lt) * 70}vh)`;
  });
  marks.forEach((m) => {
    const i = +m.dataset.mark;
    m.classList.toggle('is-on', pp >= start + i * span + span * 0.45);
  });

  // round titles: the big outlined word and the number slide opposite ways
  bigs.forEach((b) => {
    const r = b.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const p = clamp(1 - r.bottom / (window.innerHeight + r.height));
    const [w, n] = b.querySelectorAll('.takeover__big span');
    w.style.transform = `translateX(${(0.5 - p) * 24}vw)`;
    n.style.transform = `translateX(${(p - 0.5) * 30}vw)`;
  });
}

if (!rm) {
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { frame(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', frame);
  frame();
}

// round counter + dock
const card = document.querySelector('.round-card');
const num = document.getElementById('roundNum');
const dock = document.querySelector('.dock');
const dockLinks = [...dock.querySelectorAll('a[href^="#r"]')];

function setRound(r) {
  num.textContent = r;
  dockLinks.forEach((a) => {
    if (a.getAttribute('href') === '#r' + r) a.setAttribute('aria-current', 'step');
    else a.removeAttribute('aria-current');
  });
}

const roundWatch = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) setRound(e.target.dataset.round); });
}, { rootMargin: '-50% 0px -50% 0px' });
document.querySelectorAll('.round').forEach((s) => roundWatch.observe(s));

// counter shows from round 1 until sources, turns red over red bands
const intro = document.querySelector('.read--intro');
const sources = document.getElementById('sources');
function chrome() {
  const vh = window.innerHeight;
  const started = intro.getBoundingClientRect().top < vh * 0.5;
  const ended = sources.getBoundingClientRect().top < vh * 0.5;
  const inRounds = document.getElementById('r1').getBoundingClientRect().top < vh * 0.5;
  card.classList.toggle('is-on', inRounds && !ended);
  dock.classList.toggle('is-on', started && !ended);
  const overRed = bigs.some((b) => {
    const r = b.getBoundingClientRect();
    return r.top < 60 && r.bottom > 60;
  });
  card.classList.toggle('is-red', overRed);
}
window.addEventListener('scroll', () => requestAnimationFrame(chrome), { passive: true });
chrome();

// cte dot grids. red = had cte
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
