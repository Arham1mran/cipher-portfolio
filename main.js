// Runs the page. Four parts: 1 breaking the code, 2 moving between pages, 3 the panels, 4 every frame.
import { encrypt, decrypt } from './cipher.js';
import { tellStory } from './story.js';
import { play, soundOn, setSound } from './sounds.js';

const find = selector => document.querySelector(selector), wait = ms => new Promise(done => setTimeout(done, ms)), limit = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const body = document.body, root = document.documentElement, stage = find('#stage'), canvas = find('#view'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOCKED = ['#ff4654', '#7d0019'], OPEN = ['#58e6ff', '#0b3fb8'], ABOUT = ['#ffffff', '#93123f'];

// The 3D is extra. If this computer can't show it, everything else still works.
let scene = null; try { await document.fonts.load('700 58px "Spline Sans Mono"'); scene = (await import('./scene.js')).makeScene(canvas, 'lock', calm); } catch (problem) { console.info('No 3D here:', problem.message); }


// ---------- 1. BREAKING THE CODE ----------

const NAME = OWNER.toUpperCase(), KEY = 4 + Math.floor(Math.random() * 18), SECRET = encrypt(NAME, KEY);      // a new key on every visit
const h1 = find('h1'), ruler = find('#ruler'), real = find('#real'), coded = find('#coded'), ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
let locked = true, key = 0, slide = 0, slideGoal = 0, holding = false, holdX = 0, cell = 30, hitAt = 0, trying = false;

// The top row is the code. The bottom row is three alphabets long, so it never runs out while it slides.
const row = letters => [...letters].map(l => { const s = document.createElement('span'); s.textContent = l; return s; });
coded.append(...row(ABC)); real.append(...row(ABC + ABC + ABC)); [...coded.children].forEach(s => s.classList.toggle('used', SECRET.includes(s.textContent)));
function measure() { cell = Math.max(24, stage.clientWidth / 26); ruler.style.setProperty('--cell', cell + 'px'); coded.style.marginLeft = -13 * cell + 'px'; real.style.marginLeft = -39 * cell + 'px'; arrange(); }

function setKey(next) {      // try a key: decrypt the name with it and see what comes out
  next = ((next % 26) + 26) % 26; if (next === key && h1.textContent) return; key = next;
  h1.textContent = decrypt(SECRET, key); ruler.setAttribute('aria-valuenow', key); ruler.setAttribute('aria-valuetext', `Key ${key}: ${h1.textContent}`);
  play('key', key); scene?.glitch(.22); hitAt = h1.textContent === NAME ? performance.now() : 0;
}
const settle = () => { slideGoal = Math.round(slideGoal); setKey(slideGoal); };

ruler.addEventListener('pointerdown', event => { if (trying) return; holding = true; holdX = event.clientX; ruler.setPointerCapture(event.pointerId); });
ruler.addEventListener('pointermove', event => { if (!holding) return; slideGoal += (event.clientX - holdX) / cell; holdX = event.clientX; slide = slideGoal; setKey(Math.round(slideGoal)); });
for (const kind of ['pointerup', 'pointercancel']) ruler.addEventListener(kind, () => { if (holding) { holding = false; settle(); } });
const nudge = by => { if (!trying) { slideGoal = Math.round(slideGoal) + by; settle(); } };

// Brute force: a Caesar cipher only has 25 keys, so a computer can simply try them all.
find('#crack').onclick = async () => {
  if (trying) return; trying = true; find('#crack').disabled = true; const gap = calm ? 20 : 170;
  for (let k = 1; k <= 25 && locked; k++) { slideGoal = Math.floor(slideGoal / 26) * 26 + k; setKey(k); find('#hint').textContent = `Key ${k} gives ${h1.textContent}`; if (h1.textContent === NAME) break; await wait(gap); }
};

async function unlock() {
  if (!locked) return; locked = false; holding = false; trying = true; h1.classList.add('hit'); play('crack'); scene?.unlock(true); scene?.glitch(1.1);
  find('#proof').textContent = `You just broke a Caesar cipher. The key was ${KEY}.`;
  await wait(calm ? 0 : 520); find('#flash').classList.add('go'); scene?.blast(); body.classList.remove('locked'); if (stop === 0) { arrange(); paint(OPEN); find('#inside').inert = false; } find('#puzzle').inert = true;
}


// ---------- 2. MOVING BETWEEN PAGES ----------

// The stops: 0 is the start, then the projects, and the last one is About.
const END = PROJECTS.length + 1, file = find('#file'), about = find('#about'), start = find('#start'); let stop = 0, writing = 0;
function paint([glow, deep]) { root.style.setProperty('--glow', glow); root.style.setProperty('--deep', deep); scene?.color(glow); }

// Where the shape sits: x and y are parts of the screen, and the size is in pixels
function arrange() {
  const w = stage.clientWidth, h = stage.clientHeight, tall = w <= h; let x = .5, y, size;
  if (stop === 0) { const room = h - Math.min(w * (tall ? .31 : .29), h * (tall ? .34 : .4)) * .72 - (tall ? 266 : 246); y = Math.max(.27, (room / 2 + 26) / h) + (locked ? 0 : .03); size = Math.min(w * .8, Math.max(room * 1.02, h * .4)) * (locked ? 1 : .86); }
  else if (tall) { const box = stop === END ? about : file, room = h - box.offsetHeight - 150; y = (58 + room / 2) / h; size = Math.max(170, Math.min(w * .86, room * .9)); }
  else { x = stop === END ? .77 : .69; y = .48; size = Math.min(h * .84, w * .52); }
  scene?.place(x, y, size); stage.style.setProperty('--x', x * 100 + '%'); stage.style.setProperty('--y', y * 100 + '%');
}

// Words arrive in code and get decrypted in front of you, one key at a time. It is the same cipher as on the first page.
async function write(element, text) {
  const mine = ++writing; element.setAttribute('aria-label', text); if (calm) { element.textContent = text; return; }
  for (let k = 11; k >= 0; k--) { if (mine !== writing) return; element.textContent = encrypt(text, k); if (k) { play('letter'); await wait(62); } }
}

function go(to) {
  to = limit(to, 0, END); if (locked) unlock(); if (to === stop) return; const before = stop; stop = to; const project = PROJECTS[stop - 1];
  if (project) { find('#where').textContent = `File ${stop} of ${PROJECTS.length}, ${project.finished ? 'finished' : 'in progress'}`; find('#summary').textContent = project.summary; file.classList.remove('on'); void file.offsetWidth; write(find('#file h2'), project.title); }
  if (stop === END) write(find('#about h2'), `Made by ${OWNER}`);
  [[start, stop === 0], [file, !!project], [about, stop === END]].forEach(([box, on]) => { box.classList.toggle('on', on); box.inert = !on; }); find('#inside').inert = stop !== 0;
  scene?.become(project ? project.shape : stop ? 'fingerprint' : 'lock'); scene?.unlock(stop === 0); paint(project ? project.color : stop ? ABOUT : OPEN); arrange(); play('move', stop);
  find('#up').setAttribute('aria-disabled', stop === 0); find('#down').setAttribute('aria-disabled', stop === END);
}
find('#up').onclick = () => go(stop - 1); find('#down').onclick = find('#enter').onclick = () => go(stop + 1); find('#home').onclick = () => go(0); find('#skip').onclick = () => { go(END); setTimeout(() => about.focus({ preventScroll: true }), 700); };
find('#up').setAttribute('aria-disabled', true); start.classList.add('on');

const busy = () => find('#panel').open || find('#list').open;
addEventListener('keydown', event => {
  if (busy() || event.ctrlKey || event.altKey || event.metaKey) return; const by = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[event.key]; if (!by) return;
  event.preventDefault(); if (locked) nudge(by); else if (!event.repeat) go(stop + by);
});
// One swipe counts once, even though a touchpad keeps sending events after you let go.
let wheelAt = 0, steppedAt = 0, pushed = 0, used = false; const reading = event => about.scrollHeight > about.clientHeight + 2 && about.contains(event.target);
addEventListener('wheel', event => {
  if (event.ctrlKey || busy() || reading(event)) return; const now = performance.now(), amount = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (locked) { if (!trying) { slideGoal += limit(amount, -60, 60) / 90; setKey(Math.round(slideGoal)); wheelAt = now; } return; }
  if (now - wheelAt > 160 || Math.abs(amount) >= 100 && now - steppedAt > 650) { pushed = 0; used = false; } wheelAt = now; pushed += amount; if (!used && Math.abs(pushed) > 20) { used = true; steppedAt = now; go(stop + Math.sign(pushed)); }
}, { passive: true });
let touch = null; addEventListener('touchstart', event => { touch = event.touches.length === 1 && !locked && !busy() && !reading(event) ? event.touches[0] : null; }, { passive: true });
addEventListener('touchend', event => { if (!touch) return; const x = event.changedTouches[0].clientX - touch.clientX, y = event.changedTouches[0].clientY - touch.clientY; touch = null; if (Math.abs(y) > 45 && Math.abs(y) > Math.abs(x) * 1.4) go(stop - Math.sign(y)); }, { passive: true });

// the mouse pushes letters away, and dragging spins the shape
let dragX = null; addEventListener('pointermove', event => { if (event.pointerType === 'mouse') scene?.mouse(event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2); if (dragX !== null) { scene?.push((event.clientX - dragX) * -.05); dragX = event.clientX; } });
canvas.addEventListener('pointerdown', event => { dragX = event.clientX; canvas.setPointerCapture(event.pointerId); }); for (const kind of ['pointerup', 'pointercancel']) addEventListener(kind, () => { dragX = null; }); root.addEventListener('pointerleave', () => scene?.mouse(9, 9));


// ---------- 3. THE PANELS ----------

const make = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };
function openFile(i) {
  find('#panel-body').replaceChildren(...tellStory(PROJECTS[i])); find('#panel').showModal(); find('#panel').scrollTop = 0; play('paper', true); write(find('#panel-title'), PROJECTS[i].title);
}
find('#open').onclick = () => openFile(stop - 1);
find('#projects').onclick = () => {
  find('#list ol').replaceChildren(...PROJECTS.map((p, i) => { const row = make('li'), b = make('button'); b.type = 'button'; b.style.setProperty('--mine', p.color[0]); b.append(make('strong', p.title), make('em', p.finished ? 'Finished' : 'In progress'), make('span', p.summary)); b.onclick = () => { find('#list').close(); go(i + 1); }; row.append(b); return row; }));
  find('#list').showModal(); play('paper', true);
};
for (const box of document.querySelectorAll('dialog')) { box.querySelector('.close').onclick = () => box.close(); box.addEventListener('click', event => { if (event.target === box) box.close(); }); box.addEventListener('close', () => play('paper', false)); }
for (const b of document.querySelectorAll('button')) { b.addEventListener('click', () => play('press')); b.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') play('tick'); }); }
const showSound = () => find('#sound').setAttribute('aria-pressed', soundOn()); find('#sound').onclick = () => { setSound(!soundOn()); showSound(); }; showSound();


// ---------- 4. EVERY FRAME ----------

new ResizeObserver(measure).observe(stage); setKey(0); measure(); paint(LOCKED); body.classList.add('ready');
let last = performance.now(), time = 0, frames = 0, spent = 0, slowBefore = 0, steady = false;
function frame(now) {
  const ms = now - last, dt = Math.min(.05, Math.max(0, ms) / 1000); last = now; time += dt;
  if (locked) {
    if (!holding) { if (!trying && now - wheelAt > 180) slideGoal += (Math.round(slideGoal) - slideGoal) * Math.min(1, dt * 14); slide += (slideGoal - slide) * (calm ? 1 : 1 - Math.exp(-dt * 20)); }
    real.style.transform = `translateX(${(((slide + 13) % 26 + 26) % 26 - 13) * cell}px)`;
    if (hitAt && now - hitAt > 380) unlock();                                                             // the right key, held for a moment
  }
  // if 50 frames in a row are slow, draw fewer pixels. If that doesn't help, put them back
  if (scene && !steady && ms < 250) { spent += ms; if (++frames === 50) { const average = spent / 50; frames = spent = 0; if (slowBefore && average > slowBefore * .93) { scene.sharpness(Math.min(1, scene.sharp / .8)); steady = true; } else if (average > 19 && scene.sharp > .6) { slowBefore = average; scene.sharpness(scene.sharp * .8); } else slowBefore = 0; } }
  scene?.draw(dt, time); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if (scene) { await wait(900); for (const name of [...PROJECTS.map(p => p.shape), 'fingerprint']) { scene.prepare(name); await wait(60); } }      // make the other shapes early, so moving never waits
window.site = { go, setKey, KEY, scene, get stop() { return stop; }, get locked() { return locked; }, get key() { return key; } };      // handy in the browser console
