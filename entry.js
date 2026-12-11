// Petit à Petit — a street-poster wall: crossing tapes, a spinning stamp,
// and sections as stickers you slap to open. No dish photo on the way in.

const DOODLE = {
  burgers: 'M8 27C9 14 19 9 32 9s23 5 24 18z|M7 34c5-4 9 4 14 0s9 4 14 0 9 4 14 0 6 1 8 0|M8 41h48|M9 47c0 6 4 8 10 8h26c6 0 10-2 10-8z|M24 18v1M33 15v1M41 19v1',
  sandwiches: 'M5 46C7 27 18 15 32 15s25 12 27 31z|M12 45c2-14 10-22 20-22s18 8 20 22|M20 38l3 3M31 31l2 4M42 37l-3 4M27 42h4',
  drinks: 'M16 20h32l-4 36H20z|M13 20h38|M34 20l5-14h10|M19 32c6 4 10-4 16 0s8 0 10 0',
  sweets: 'M17 36h30l-4 20H21z|M14 36c-4-8 4-13 9-11 0-9 18-9 18 0 5-2 13 3 9 11z|M32 15c0-5 3-7 7-8|M25 42l2 9M39 42l-2 9'
};
const COLOR = ['night', 'cream', 'accent', 'night'];

const doodle = (id) => `<svg class="doodle" viewBox="0 0 64 64" aria-hidden="true">${(DOODLE[id] || DOODLE.sweets).split('|').map((d) => `<path d="${d}" pathLength="1"/>`).join('')}</svg>`;

const star = (n, inner) => Array.from({ length: n * 2 }, (_, i) => {
  const r = i % 2 ? inner : 100;
  const a = (Math.PI * i) / n;
  return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
}).join(' ');
const BURST = star(18, 82);

export function lobby(x) {
  const tape = (text) => `<span dir="ltr">${`${text} ✦ `.repeat(6)}</span>`.repeat(2);
  return `
  <section class="lobby" data-theme="sun">
    <div class="tapes" aria-hidden="true">
      <p class="tape a">${tape('PETIT À PETIT')}</p>
      <p class="tape b">${tape(x.menu.categories.map((c) => c.name.fr.toUpperCase()).join(' ✦ '))}</p>
    </div>
    <div class="lock" data-par="10">
      <div class="medal" data-in style="--i:0">
        <svg class="ring" viewBox="0 0 200 200" aria-hidden="true">
          <path id="ring" d="M100 100m-84 0a84 84 0 1 1 168 0a84 84 0 1 1-168 0" fill="none"/>
          <text><textPath href="#ring" textLength="524" lengthAdjust="spacing">BURGERS • TACOS • WRAPS • PETIT À PETIT • </textPath></text>
        </svg>
        <span class="mascot"></span>
      </div>
      <h1 class="word" data-in style="--i:2"><span class="wordmark"></span><span class="sr">${x.esc(x.menu.brand.name)}</span></h1>
    </div>
    <p class="ask" data-in style="--i:4">${x.esc(x.t('pick'))}<svg viewBox="0 0 60 30" aria-hidden="true"><path d="M4 6c20-6 40 0 34 12-3 5-9 2-5-3 6-7 18 0 19 11M46 21l6 6 5-8" pathLength="1"/></svg></p>
    <nav class="tiles">
      ${x.menu.categories.map((c, n) => `
      <button type="button" class="tile" data-enter="${c.id}" data-color="${COLOR[n % 4]}" data-in style="--i:${5 + n}">
        <span class="face">${doodle(c.id)}<b>${x.esc(x.name(c))}</b><i>${x.pad(x.count(c.id))}</i></span>
      </button>`).join('')}
    </nav>
    <svg class="spark s1" viewBox="-100 -100 200 200" aria-hidden="true" data-par="26"><polygon points="${star(4, 26)}"/></svg>
    <svg class="spark s2" viewBox="-100 -100 200 200" aria-hidden="true" data-par="-18"><polygon points="${star(8, 52)}"/></svg>
  </section>`;
}

export function mount(el, x) {
  const moving = [...el.querySelectorAll('[data-par]')];
  // everything on the wall leans after the finger, each at its own depth
  const lean = (e) => {
    if (!x.animated()) return;
    const dx = e.clientX / innerWidth - 0.5;
    const dy = e.clientY / innerHeight - 0.5;
    moving.forEach((m) => { m.style.translate = `${dx * m.dataset.par}px ${dy * m.dataset.par}px`; });
  };
  el.addEventListener('pointermove', lean, { passive: true });
  el.addEventListener('pointerdown', lean, { passive: true });
  el.addEventListener('click', (e) => {
    const tile = e.target.closest('[data-enter]');
    if (!tile) return;
    const r = tile.getBoundingClientRect();
    x.enter(tile.dataset.enter, { x: e.clientX || r.left + r.width / 2, y: e.clientY || r.top + r.height / 2, color: tile.dataset.color });
  });
}

/** A blob of colour bursts from the sticker, shouts the section, and peels away. */
export function travel(id, from, jump, x) {
  if (document.querySelector('.veil')) return;
  const c = x.menu.categories.find((k) => k.id === id);
  const veil = document.createElement('div');
  veil.className = `veil v-${from.color}`;
  veil.innerHTML = `<i style="left:${from.x}px;top:${from.y}px"></i><b>${x.esc(x.name(c))}</b>`;
  document.body.append(veil);
  const [blob, word] = veil.children;
  const size = (2.3 * Math.hypot(innerWidth, innerHeight)) / 100;
  word.animate([{ transform: 'scale(.3) rotate(-18deg)', opacity: 0 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1 }], { duration: 330, delay: 150, fill: 'both', easing: 'cubic-bezier(.3,1.6,.5,1)' });
  blob.animate([{ transform: 'scale(0)' }, { transform: `scale(${size})` }], { duration: 400, fill: 'both', easing: 'cubic-bezier(.6,0,.4,1)' })
    .finished.then(() => new Promise((done) => setTimeout(done, 170)))
    .then(() => {
      jump();
      return veil.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-101%)' }], { duration: 430, fill: 'both', easing: 'cubic-bezier(.7,0,.2,1)' }).finished;
    })
    .finally(() => veil.remove());
}

export const decor = () => `<svg class="fx" viewBox="-104 -104 208 208" aria-hidden="true"><polygon points="${BURST}"/><circle r="66"/></svg>`;

export function backdrop(c, n, x) {
  const word = x.esc(x.name(c).toLocaleUpperCase(x.lang));
  return `
    <p class="shout one" data-depth="54">${word} ${word} ${word}</p>
    <p class="shout two" data-depth="-38">${word} ${word} ${word}</p>
    <i class="bit b1" data-depth="120" data-spin="90">✦</i><i class="bit b2" data-depth="75" data-spin="-60">★</i><i class="bit b3" data-depth="190" data-spin="140">✦</i>`;
}

/** Dishes are tossed past like cards: they turn in depth and the burst spins with the finger. */
export function pose(s, d, a, pitch) {
  s.plate.style.transform = `translate3d(${d * pitch}px,${a * -26}px,${-a * 240}px) rotateY(${-d * 40}deg) rotate(${d * 9}deg)`;
  s.plate.style.opacity = 1 - a * a;
  s.food.style.transform = `translate3d(${d * 34}px,0,0) rotate(${-d * 5}deg)`;
  s.fx.style.transform = `rotate(${d * 130}deg) scale(${1 - a * 0.55})`;
  if (s.badge) s.badge.style.transform = `rotate(${12 - d * 70}deg)`;
  s.info.style.transform = `translate3d(${d * pitch * 1.12}px,0,0)`;
  s.info.style.opacity = Math.max(0, 1 - a * 1.5);
}
