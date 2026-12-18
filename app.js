const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Terminal examples ----------
   A line is one of:
   - string                       a finished line ('' is a blank line)
   - {pre, type}                  `pre` markup, then `type` typed out character by character
   - {spin, ms, done?}            spinner for `ms`; then replaced by `done`, or removed if there is none
   - {add: string}                a finished line that flashes like a fresh diff line */
const examples = [
  ["aivenue — terminal", [
    {pre: '<b>❯</b> ', type: 'aivenue'},
    '',
    '<b>◆ Aivenue</b>  <small>~/projects/storefront</small>',
    '',
    {pre: '<b>›</b> ', type: 'Add tests for expired discount codes and run them.'},
    '',
    '<em>✓</em> Read    <small>src/discounts.ts</small>',
    '<em>✓</em> Edited  <small>tests/discounts.test.ts</small>  <em>+24</em>',
    {spin: 'Ran     <small>npm test</small>', ms: 1100, done: '<em>✓</em> Ran     <small>npm test</small>  ·  12 tests passed'},
    '<b>❯</b> '
  ]],
  ["discounts.ts — editor", [
    '<small>src / discounts.ts</small>',
    '',
    {pre: '<b>›</b> ', type: 'Reject expired discounts before applying them.'},
    '',
    '<small>  12 </small> export function applyDiscount(cart, code) {',
    {add: '<em>+ 13    if (code.expiresAt <= Date.now()) {</em>'},
    {add: '<em>+ 14      return cart;</em>'},
    {add: '<em>+ 15    }</em>'},
    '<small>  16 </small>   return reducePrice(cart, code.amount);',
    '<small>  17 </small> }'
  ]],
  ["review — CI/CD", [
    {pre: '<b>❯</b> ', type: 'git diff HEAD~1 | aivenue -p "Review this change"'},
    '',
    '<b>◆ Aivenue</b>  <small>Reviewing 2 files</small>',
    {spin: '<small>Reading the diff…</small>', ms: 1100},
    '<em>✓</em> Expired codes leave the cart total unchanged.',
    '<em>✓</em> Tests cover both valid and expired codes.',
    '',
    '<b>Suggestion</b>  Add a test for a code that expires',
    'exactly at checkout.',
    '<b>❯</b> '
  ]]
];

const buttons = document.querySelectorAll('.switch button');
const windowEl = document.querySelector('.window');
const demo = document.querySelector('#demo');
const titleEl = document.querySelector('#title');
const stateEl = document.querySelector('#state');
const AUTOPLAY_MS = 7000;          // idle time before the next example starts (set AUTOPLAY_MS = 0 to disable)
const SPINNER = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';

let current = 0, run = 0, autoTimer = 0, userTookControl = false, hovering = false, heroVisible = true;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function setState(busy) {
  windowEl.dataset.busy = busy;
  stateEl.textContent = busy ? 'working' : 'ready';
  demo.setAttribute('aria-busy', busy);
}

function addLine(html, extra = '') {
  const line = document.createElement('div');
  line.className = 'ln' + extra;
  line.innerHTML = html;
  demo.appendChild(line);
  return line;
}

async function play(index, instant) {
  const id = ++run;
  clearTimeout(autoTimer);
  current = index;
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  titleEl.textContent = examples[index][0];
  demo.textContent = '';
  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  setState(!instant);

  const alive = () => id === run;
  const pause = async ms => { if (!instant) await sleep(ms); return alive(); };

  for (const item of examples[index][1]) {
    if (typeof item === 'string' || item.add) {
      const html = item.add || item;
      const line = addLine(html || '', item.add && !instant ? ' add' : '');
      if (!instant) line.classList.add('fade');
      if (!await pause(html ? 330 : 160)) return;
    } else if (item.type) {
      const line = addLine(item.pre);
      const text = document.createTextNode('');
      line.append(text, cursor);
      windowEl.classList.add('typing');
      if (instant) text.data = item.type;
      else for (const ch of item.type) {
        text.data += ch;
        if (!await pause(ch === ' ' ? 46 : 22 + Math.random() * 40)) return;
      }
      windowEl.classList.remove('typing');
      if (!await pause(380)) return;
    } else if (item.spin) {
      if (instant) { if (item.done) addLine(item.done); continue; }
      const line = addLine('');
      line.classList.add('fade');
      for (let ms = 0, f = 0; ms < item.ms; ms += 80, f++) {
        line.innerHTML = `<b>${SPINNER[f % SPINNER.length]}</b> ${item.spin}`;
        if (!await pause(80)) return;
      }
      if (item.done) line.innerHTML = item.done; else line.remove();
      if (!await pause(260)) return;
    }
  }
  if (!alive()) return;
  demo.lastElementChild.appendChild(cursor);   // caret rests at the end, blinking
  setState(false);
  scheduleNext();
}

function scheduleNext() {
  clearTimeout(autoTimer);
  if (!AUTOPLAY_MS || userTookControl || reduced.matches) return;
  autoTimer = setTimeout(function next() {
    if (userTookControl) return;
    if (hovering || document.hidden || !heroVisible) { autoTimer = setTimeout(next, 1500); return; }
    play((current + 1) % examples.length);
  }, AUTOPLAY_MS);
}

buttons.forEach((button, i) => button.onclick = () => {
  userTookControl = true;           // once someone picks a tab, stop auto-rotating
  play(i, reduced.matches);
});
windowEl.addEventListener('pointerenter', () => hovering = true);
windowEl.addEventListener('pointerleave', () => hovering = false);
windowEl.addEventListener('focusin', () => hovering = true);
windowEl.addEventListener('focusout', () => hovering = false);

// Start once the hero entrance has settled.
setTimeout(() => play(0, reduced.matches), reduced.matches ? 0 : 650);

/* ---------- Pixel-art landscape ----------
   Drawn once at a low resolution (so ridges and trees share one pixel grid) into one
   offscreen canvas per layer, then composited every frame with a tiny per-column offset
   that travels along the ridges: a gentle heat-haze shimmer. Clouds drift, a few lights
   twinkle in the foreground. Everything snaps to whole pixels to keep the pixel-art look. */
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const PAD = 3, STEP = 4, FRAME = 1000 / 12;
const AMPLITUDE = [.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5];   // far layers calm, near layers livelier
let W = 0, H = 217, layers = [], clouds = null, ridges = [], sparkles = [];

function landscape() {
  const w = W = canvas.width = Math.ceil(canvas.clientWidth / 3);
  const h = canvas.height = H;
  ctx.imageSmoothingEnabled = false;
  let seed = 176;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const offscreen = height => Object.assign(document.createElement('canvas'), {width: w, height});

  // Clouds: wrap around the edges so they can drift forever.
  clouds = offscreen(h);
  let c = clouds.getContext('2d');
  c.fillStyle = '#ffffffab';
  for (let i = 0; i < 52; i++) {
    const x = random() * w, y = 30 + random() * 76;
    for (let j = 0; j < 6; j++) {
      const px = Math.round(x + random() * 22), py = Math.round(y + random() * 3), len = Math.floor(random() * 18);
      c.fillRect(px, py, len, 1);
      c.fillRect(px - w, py, len, 1);
    }
  }

  const colors = ['#ffd4df','#ffb3c6','#f784a2','#dc4d78','#a62452','#731637','#430f29'];
  ridges = [];
  layers = colors.map((color, layer) => {
    const canvasLayer = offscreen(h + PAD * 2);
    c = canvasLayer.getContext('2d');
    c.translate(0, PAD);
    const pixel = (x, y, width = 1, height = 1) => c.fillRect(Math.round(x), Math.round(y), width, height);
    const ridge = ridges[layer] = [];
    let noise = 0;
    c.fillStyle = color;
    for (let x = 0; x < w; x++) {
      const t = x / w;
      noise = noise * .91 + (random() - .5) * 3;
      const valley = Math.sin(t * Math.PI);
      const y = Math.round(50 + layer * 22 + valley * 65 + noise + 10 * Math.sin(t * 21 + layer * 4) + 5 * Math.sin(t * 49 + layer));
      ridge[x] = y;
      pixel(x, y, 1, h);
      if (layer < 4) {
        for (let j = 0; j < 6; j++) pixel(x, y - random() * 5);
      } else if (random() < .32) {
        const size = Math.round((layer - 3) * (2 + random() * 8));
        pixel(x, y - size, 1, size);
        for (let k = 2; k < size; k++) {
          const r = Math.floor(k * .21 * (.45 + random() * .7));
          pixel(x - r, y - size + k, 2 * r + 1);
        }
      }
    }
    return canvasLayer;
  });

  // Foreground twinkles (separate generator so the landscape itself never changes).
  let s = 9173;
  const rand = () => (s = s * 16807 % 2147483647) / 2147483647;
  sparkles = Array.from({length: Math.min(46, Math.round(w / 16))}, () => {
    const layer = 1 + Math.floor(rand() * 6), x = Math.floor(rand() * w);
    return {
      x, y: Math.min(h - 3, ridges[layer][x] + 4 + Math.floor(rand() * 16)),
      color: layer < 4 ? '#ffffff' : '#ffc6d6',
      big: rand() < .3, period: 2.5 + rand() * 4, phase: rand() * 6.28
    };
  });

  render(still() ? 0 : (performance.now() - t0) / 1000);
}

const still = () => reduced.matches;
const mix = (a, b, k) => Math.round(a + (b - a) * k);

function render(t) {
  if (!clouds) return;   // the first resize callback has not built the layers yet
  const w = W, h = H, calm = still();
  // Sky: the pink band breathes a little, drifting toward lilac and back.
  const k = calm ? 0 : (.5 + .5 * Math.sin(t * .35)) * .55;
  const sky = ctx.createLinearGradient(0, 0, 0, 145);
  sky.addColorStop(0, 'white');
  sky.addColorStop(.65 + (calm ? 0 : .03 * Math.sin(t * .5)), '#ffe9ee');
  sky.addColorStop(1, `rgb(255,${mix(181, 172, k)},${mix(187, 222, k)})`);
  ctx.globalAlpha = 1;
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const drift = calm ? 0 : Math.floor(t * 2.5) % w;
  ctx.drawImage(clouds, drift, 0);
  ctx.drawImage(clouds, drift - w, 0);

  layers.forEach((layer, l) => {
    for (let x = 0; x < w; x += STEP) {
      const sw = Math.min(STEP, w - x);
      const wave = calm ? 0 : (Math.sin(x * .05 + t * 1.1 + l * 1.9) + .5 * Math.sin(x * .017 - t * .6 + l)) / 1.5;
      const dy = Math.round(AMPLITUDE[l] * wave);
      ctx.drawImage(layer, x, 0, sw, layer.height, x, dy - PAD, sw, layer.height);
    }
  });

  if (calm) return;
  sparkles.forEach(p => {
    const a = Math.max(0, Math.sin(t * 6.283 / p.period + p.phase)) ** 2;
    const alpha = Math.round(a * 4) / 4;
    if (!alpha) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 1, 1);
    if (p.big && alpha > .5) { ctx.fillRect(p.x - 1, p.y, 3, 1); ctx.fillRect(p.x, p.y - 1, 1, 3); }
  });
  ctx.globalAlpha = 1;
}

let t0 = performance.now(), last = 0, raf = 0;
function frame(now) {
  raf = requestAnimationFrame(frame);
  if (now - last < FRAME) return;
  last = now;
  render((now - t0) / 1000);
}
function sync() {
  const should = !reduced.matches && heroVisible && !document.hidden;
  if (should && !raf) raf = requestAnimationFrame(frame);
  else if (!should && raf) { cancelAnimationFrame(raf); raf = 0; }
}
new ResizeObserver(landscape).observe(canvas);
new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; sync(); }).observe(document.querySelector('.hero'));
document.addEventListener('visibilitychange', sync);
reduced.addEventListener('change', () => { sync(); if (reduced.matches) { render(0); play(current, true); } });
sync();

/* ---------- Scroll reveal for the feature list ---------- */
if (!reduced.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in');
    reveal.unobserve(entry.target);
  }), {threshold: .15});
  document.querySelectorAll('#workflows h2, #workflows article').forEach(el => {
    el.classList.add('reveal');
    reveal.observe(el);
  });
}
