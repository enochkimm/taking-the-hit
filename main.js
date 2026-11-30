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

const small = window.matchMedia('(max-width: 820px)');
const hero = document.querySelector('.scene--hero');
const words = hero.querySelector('.hero__words');
const ropes = hero.querySelector('.ropes');
const fighters = hero.querySelector('.fighters');
const hint = hero.querySelector('.hero__hint');

const posterScene = document.querySelector('.scene--poster');
const poster = posterScene.querySelector('.poster');
const caps = [...posterScene.querySelectorAll('.caption')];
const marks = [...posterScene.querySelectorAll('.mark')];

// only rounds 1 and 2 get the sliding title, so it doesn't get old
const bigs = [...document.querySelectorAll('.takeover--big')];
const bands = [...document.querySelectorAll('.takeover')];

function frame() {
  // hero: title lifts away, ropes and fighters sink, so the poster can rise up
  const hp = progress(hero);
  const e = ease(hp);
  words.style.transform = `translateY(${-e * 30}vh) scale(${1 - e * 0.25})`;
  words.style.opacity = 1 - clamp((hp - 0.25) / 0.45);
  // on phones the hero is short, so the fighters stay put and scroll off with the page instead of fading to an empty screen
  const sink = small.matches ? 0 : 45;
  ropes.style.transform = `translateY(${e * (small.matches ? 0 : 40)}vh)`;
  fighters.style.transform = `translateY(${e * sink}vh)`;
  fighters.style.opacity = small.matches ? 1 : 1 - clamp((hp - 0.3) / 0.5);
  hint.style.opacity = 1 - clamp(hp * 6);

  // poster tilts in and pins. small offset so there's no empty screen before it shows up
  const pp = progress(posterScene);
  const t = ease(clamp(pp / 0.2));
  poster.style.transform = `translateY(${(1 - t) * 30}vh) rotate(${-12 * (1 - t)}deg)`;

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

  // round 1 and 2 titles: outlined word and number slide opposite ways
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
const intro = document.querySelector('.intro');
const sources = document.getElementById('sources');
function chrome() {
  const vh = window.innerHeight;
  const started = intro.getBoundingClientRect().top < vh * 0.5;
  const ended = sources.getBoundingClientRect().top < vh * 0.5;
  const inRounds = document.getElementById('r1').getBoundingClientRect().top < vh * 0.5;
  card.classList.toggle('is-on', inRounds && !ended);
  dock.classList.toggle('is-on', started && !ended);
  const overRed = bands.some((b) => {
    const r = b.getBoundingClientRect();
    return r.top < 60 && r.bottom > 60;
  });
  card.classList.toggle('is-red', overRed);
}
// on phones the dock hides when you scroll down and comes back when you scroll up
const phone = window.matchMedia('(max-width: 820px)');
let lastY = window.scrollY;
function tuck() {
  const y = window.scrollY;
  if (phone.matches && Math.abs(y - lastY) > 8) dock.classList.toggle('is-tucked', y > lastY);
  if (!phone.matches) dock.classList.remove('is-tucked');
  lastY = y;
}
window.addEventListener('scroll', () => requestAnimationFrame(() => { chrome(); tuck(); }), { passive: true });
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

// fighters carousel: loads img/fighters/1.webp, 2.webp ... until one is missing
(function loadFighters() {
  const box = document.querySelector('.fighters');
  const track = box.querySelector('.fighters__track');
  const found = [];
  const tryOne = (n) => {
    const img = new Image();
    img.onload = () => { found.push(img.src); tryOne(n + 1); };
    img.onerror = () => {
      if (!found.length) return;
      // two copies so the loop never jumps
      [...found, ...found].forEach((src) => {
        const el = document.createElement('img');
        el.src = src; el.alt = '';
        track.appendChild(el);
      });
      box.classList.add('has-fighters');
    };
    img.src = `img/fighters/${n}.webp`;
  };
  tryOne(1);
})();
