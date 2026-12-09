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
  // on big screens the fighters and ropes sink and fade while the poster comes up over them.
  // on phones they just scroll off with the page
  const sink = small.matches ? 0 : 30;
  const fade = small.matches ? 1 : 1 - clamp((hp - 0.35) / 0.5);
  ropes.style.transform = `translateY(${e * sink}vh)`;
  ropes.style.opacity = fade;
  fighters.style.transform = `translateY(${e * sink * 1.2}vh)`;
  fighters.style.opacity = fade;
  hint.style.opacity = 1 - clamp(hp * 6);

  // poster tilts in and pins. small offset so there's no empty screen before it shows up
  const pp = progress(posterScene);
  const t = ease(clamp(pp / 0.2));
  // the poster is built at 340px wide, so on big screens it gets scaled up to fill the height
  const big = small.matches ? 1 : clamp(window.innerHeight * 0.74 / 510, 1, 1.6);
  poster.style.transform = `translateY(${(1 - t) * 30}vh) rotate(${-12 * (1 - t)}deg) scale(${big})`;

  // captions fly past one at a time, each one drops its mark on the poster
  const start = 0.22, span = 0.18;
  caps.forEach((c, i) => {
    const a = start + i * span;
    const lt = clamp((pp - a) / span);
    const on = pp >= a && pp < a + span;
    c.style.opacity = on ? Math.min(1, lt * 6, (1 - lt) * 6) : 0;
    c.style.transform = `translateY(${(0.5 - lt) * (small.matches ? 70 : 22)}vh)`;
  });
  marks.forEach((m) => {
    const i = +m.dataset.mark;
    m.classList.toggle('is-on', pp >= start + i * span + span * 0.45);
  });

  // round 1 and 2 titles: outlined word and number slide opposite ways
  bigs.forEach((b) => {
    const r = b.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    // word comes in from the left, number from the right, and they stop side by side
    const p = clamp(1 - r.bottom / (window.innerHeight + r.height));
    const gap = 1 - ease(clamp(p / 0.45));
    const [w, n] = b.querySelectorAll('.takeover__big span');
    w.style.transform = `translateX(${-gap * 22}vw)`;
    n.style.transform = `translateX(${gap * 40}vw)`;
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
// the dock hides when you scroll down so it doesn't sit on the text, and comes back when you scroll up
let lastY = window.scrollY;
function tuck() {
  const y = window.scrollY;
  if (Math.abs(y - lastY) > 8) dock.classList.toggle('is-tucked', y > lastY);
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
    d.style.setProperty('--i', i);
    dots.appendChild(d);
  }
  g.appendChild(dots);
});

// waffles: data-parts="47 us,18 uk" makes 100 squares, colored in order
document.querySelectorAll('.waffle').forEach((w) => {
  let i = 0;
  w.dataset.parts.split(',').forEach((part) => {
    const [n, key] = part.trim().split(' ');
    for (let k = 0; k < +n; k++) {
      const s = document.createElement('span');
      s.className = 'c-' + key;
      s.style.setProperty('--i', i++);
      w.appendChild(s);
    }
  });
});

// little people for the r5 memory icon arrays
const person = '<circle cx="6" cy="4" r="3.3"/><path d="M1 20 V12.5 a5 5 0 0 1 10 0 V20 z"/>';
document.querySelectorAll('.people').forEach((box) => {
  const total = +box.dataset.total, hit = +box.dataset.hit;
  for (let i = 0; i < total; i++) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 12 20');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = person;
    if (i < hit) svg.classList.add('hit');
    svg.style.setProperty('--i', i * 3);
    box.appendChild(svg);
  }
});

// hardy's record, one square per pro fight, grouped by result
const rec = document.querySelector('.record__boxes');
if (rec) {
  [['win', 24], ['ko', 3], ['nc', 1]].forEach(([key, n]) => {
    for (let k = 0; k < n; k++) {
      const s = document.createElement('span');
      s.className = 'c-' + key;
      s.style.setProperty('--i', rec.children.length);
      rec.appendChild(s);
    }
  });
}

// mini charts in the ending, drawn here so the numbers stay in one place
const svgEl = (tag, attrs) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
};
const miniDots = document.getElementById('miniDots');
if (miniDots) {
  // 20 per row: 2 of 20 is 1 in 10, 5 of 20 is 1 in 4
  [[2, 22], [5, 54]].forEach(([hit, y]) => {
    for (let i = 0; i < 20; i++) miniDots.appendChild(svgEl('circle', { cx: 3 + i * 6, cy: y, r: 2.4, class: i < hit ? 'hit' : 'no' }));
  });
}

// scroll reveal: the squares and dots fill in once when the chart shows up, so you see the count build
if (!rm && 'IntersectionObserver' in window) {
  const reveals = [...document.querySelectorAll('.reveal')];
  reveals.forEach((r) => r.classList.add('pre'));
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.remove('pre');
      seen.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -20% 0px' });
  reveals.forEach((r) => seen.observe(r));
}

// brain explainer: the four steps play in order the first time you see it,
// and pointing at a step dims the rest of the drawing
const explainer = document.querySelector('.explainer');
if (explainer) {
  const pick = (n) => { if (n) explainer.dataset.step = n; else delete explainer.dataset.step; };
  explainer.querySelectorAll('.explainer__steps li').forEach((li, i) => {
    li.addEventListener('mouseenter', () => pick(i + 1));
    li.addEventListener('mouseleave', () => pick(0));
    li.addEventListener('focus', () => pick(i + 1));
    li.addEventListener('blur', () => pick(0));
  });
  if (!rm && 'IntersectionObserver' in window) {
    explainer.classList.add('pre');
    const play = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      explainer.classList.remove('pre');
      play.disconnect();
    }, { threshold: 0.55 });
    play.observe(explainer.querySelector('.explainer__art'));
  }
}

// fighters carousel: img/fighters/1.webp up to this number
const FIGHTERS = 12;
(function loadFighters() {
  const box = document.querySelector('.fighters');
  const track = box.querySelector('.fighters__track');
  // two copies so the loop never jumps
  for (let copy = 0; copy < 2; copy++) {
    for (let n = 1; n <= FIGHTERS; n++) {
      const el = document.createElement('img');
      el.src = `img/fighters/${n}.webp`; el.alt = '';
      track.appendChild(el);
    }
  }
  box.classList.add('has-fighters');
})();

// present mode: press P (or open the page with #present at the end of the link). B hides the bar.
// it hides the fine print, makes the reading text bigger, and the arrow keys jump from stop to stop
const STOPS = [
  ['#top', 'Taking the Hit: what boxing does to the brain'],
  ['.scene--poster', '1,865 known ring deaths. For most fighters the damage builds slowly'],
  ['.intro', 'Five questions, one per round'],
  ['#r1 .explainer', 'Round 1: the brain turns late, and that twist does the damage'],
  ['#r2 .read', 'Round 2: deaths peaked in the 1920s and 30s, fell, then rose again'],
  ['#r3 .read', 'Round 3: 47% of known deaths happened in the United States'],
  ['#r4 .read', 'Round 4: 64% of pro deaths followed a knockout'],
  ['#r5 .read', 'Round 5: more fights went with lower test scores'],
  ['#r6 .read', 'Round 6: CTE showed up only in people who played contact sports'],
  ['#r7 .read', 'Round 7: no fair ranking exists. Boxers were knocked out more often than MMA fighters'],
  ['#r8 .read', 'Round 8: fighting less and ringside doctors explain the drop. Shorter title fights do not'],
  ['.ending', 'Less deadly than it was. Still adding up'],
  ['.recap', 'The five questions, answered'],
];
const bar = document.createElement('div');
bar.className = 'pbar';
bar.innerHTML = '<span class="pbar__n"></span><span class="pbar__t"></span>';
document.body.appendChild(bar);
let stop = 0;

function stopY(i) {
  const el = document.querySelector(STOPS[i][0]);
  const top = el.getBoundingClientRect().top + window.scrollY;
  if (i === 0) return 0;
  // the poster is a long pinned scene, so land near its end when every stamp is on
  if (el.classList.contains('scene--poster') && !rm) return top + (el.offsetHeight - window.innerHeight) * 0.9;
  return top - 72;
}
function showStop() {
  bar.querySelector('.pbar__n').textContent = (stop + 1) + ' / ' + STOPS.length;
  bar.querySelector('.pbar__t').textContent = STOPS[stop][1];
}
function go(i) {
  stop = Math.max(0, Math.min(STOPS.length - 1, i));
  window.scrollTo({ top: stopY(stop), behavior: rm ? 'auto' : 'smooth' });
  showStop();
}
// keeps the bar right when you scroll by hand between stops
function nearest() {
  let best = 0;
  for (let i = 0; i < STOPS.length; i++) if (stopY(i) <= window.scrollY + window.innerHeight * 0.4) best = i;
  return best;
}
function present(on) {
  document.body.classList.toggle('present', on);
  if (on) { stop = nearest(); showStop(); }
}
window.addEventListener('keydown', (ev) => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  if (ev.key === 'p' || ev.key === 'P') { present(!document.body.classList.contains('present')); return; }
  if (!document.body.classList.contains('present')) return;
  // B hides the bar if you'd rather present without it
  if (ev.key === 'b' || ev.key === 'B') { document.body.classList.toggle('nobar'); return; }
  if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); go(nearest() + 1); }
  if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); go(Math.max(0, stop - 1)); }
  if (ev.key === 'Escape') present(false);
});
let barTick = 0;
window.addEventListener('scroll', () => {
  if (!document.body.classList.contains('present')) return;
  clearTimeout(barTick);
  barTick = setTimeout(() => { stop = nearest(); showStop(); }, 150);
}, { passive: true });
if (location.hash === '#present') present(true);
