// LANTERN LINE — input, screens, career. The model lives in flight-model.js,
// the dusk in render.js, the archipelago in data.js.
import { SORTIES, AIRCRAFT, REFITS, MODES } from './data.js';
import { newFlight, step, summary } from './flight-model.js';
import { W, H, drawFlight, drawTitle, drawHowto, drawLedger, drawDebrief } from './render.js';
import { ensureAudio, audioFrame, chime, toggleMute } from './audio.js';
import { stagedFlight } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const c = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

let screen = 'title', modeSel = 0, sortieIdx = 0, paused = false;
let career = { flown: 0, best: 0, sLandings: 0, rings: 0 };
try { career = { ...career, ...JSON.parse(localStorage.getItem('lanternline') || '{}') }; } catch {}
let f = stagedFlight('cover', seed);
const keys = {};
let mouse = null;

function startSortie() {
  const mode = MODES[modeSel].id;
  const idx = mode === 'daily' ? (new Date().getDate() * 7) % SORTIES.length
    : mode === 'storm' ? 18 + (sortieIdx % 6) : sortieIdx % SORTIES.length;
  const aircraft = AIRCRAFT[sortieIdx % AIRCRAFT.length];
  const refits = REFITS.slice(0, Math.min(6, sortieIdx));
  f = newFlight(SORTIES[idx], aircraft, refits, seed * 31 + sortieIdx * 101 + idx);
  if (mode === 'free') { f.cargoLeft = 0; f.fuel *= 2; }
  screen = 'flight'; paused = false;
  status.textContent = `Sortie ${f.sortie.n}: ${f.sortie.title}. Burn or glide.`;
}

addEventListener('keydown', e => {
  ensureAudio();
  const k = e.key.toLowerCase();
  keys[k] = true;
  if ([' ', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
  if (k === 'm') status.textContent = toggleMute() ? 'Muted' : 'Sound on';
  if (screen === 'title') {
    if (k >= '1' && k <= '4') modeSel = Number(k) - 1;
    if (k === 'enter') startSortie();
    if (k === '?') screen = 'howto';
    if (k === 'l') screen = 'ledger';
  } else if (screen === 'howto' || screen === 'ledger') {
    if (k === 'escape' || k === 'enter') screen = 'title';
  } else if (screen === 'flight') {
    if (k === 'p') paused = !paused;
    if (k === '?') screen = 'howto';
    if (k === 'l') screen = 'ledger';
    if (k === 'escape') screen = 'title';
  } else if (screen === 'debrief') {
    if (k === 'enter') { sortieIdx++; startSortie(); }
    if (k === 'escape') screen = 'title';
  }
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('pointerdown', e => { ensureAudio(); mouse = { x: e.offsetX, y: e.offsetY }; if (screen === 'title') startSortie(); });
canvas.addEventListener('pointermove', e => { if (mouse) mouse = { x: e.offsetX, y: e.offsetY }; });
addEventListener('pointerup', () => { mouse = null; });

function input() {
  const i = {
    left: keys.a || keys.arrowleft, right: keys.d || keys.arrowright,
    up: keys.w || keys.arrowup, down: keys.s || keys.arrowdown,
    thrUp: keys.shift || keys.r, thrDown: keys.control || keys.f,
    drop: keys[' '],
  };
  if (mouse && screen === 'flight') {
    const r = canvas.getBoundingClientRect();
    const mx = mouse.x / r.width, my = mouse.y / r.height;
    i.left ||= mx < 0.38; i.right ||= mx > 0.62; i.up ||= my < 0.4; i.down ||= my > 0.62;
  }
  return i;
}

let last = performance.now(), lastRingCount = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (shot) { // frozen dossier frame, drawn once per rAF for the capture
    const sf = stagedFlight(shot === 'storm' ? 'storm' : 'cover', seed);
    if (shot === 'howto') drawHowto(c, sf);
    else if (shot === 'ledger') drawLedger(c, sf, { flown: 17, best: 2840, sLandings: 5, rings: 63 });
    else drawFlight(c, sf);
    requestAnimationFrame(frame); return;
  }
  if (screen === 'flight' && !paused) {
    step(f, input(), dt);
    const hits = f.rings.filter(r => r.hit).length;
    if (hits > lastRingCount) chime(true);
    lastRingCount = hits;
    if (f.state !== 'flying') {
      const s = summary(f);
      career.flown++; career.best = Math.max(career.best, s.score);
      career.rings += s.rings; if (s.grade === 'S') career.sLandings++;
      try { localStorage.setItem('lanternline', JSON.stringify(career)); } catch {}
      screen = 'debrief';
      status.textContent = `Landed grade ${s.grade}, score ${s.score}.`;
    }
  } else if (screen === 'title') {
    f.t += dt; // the title dusk breathes behind the menu
  }
  audioFrame(f);
  if (screen === 'title') drawTitle(c, f, modeSel);
  else if (screen === 'howto') drawHowto(c, f);
  else if (screen === 'ledger') drawLedger(c, f, career);
  else if (screen === 'debrief') drawDebrief(c, f, summary(f));
  else {
    drawFlight(c, f);
    if (paused) {
      c.fillStyle = 'rgba(16,21,42,.7)'; c.fillRect(0, 300, W, 90);
      c.fillStyle = '#ffb347'; c.font = '700 34px Georgia, serif'; c.textAlign = 'center';
      c.fillText('PAUSED — P to fly on', W / 2, 356);
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
