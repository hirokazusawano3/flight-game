// LANTERN LINE renderer: one dusk, everywhere. Indigo sky, amber lanterns,
// teal sea — the same palette on the title, the HUD and the ledger.
import { COUNTS, SORTIES, AIRCRAFT, AIRFIELDS, FEATS, MODES } from './data.js';

export const W = 1280, H = 720;
const INK = '#141b33', PAPER = '#f6e8c8', AMBER = '#ffb347', TEAL = '#2e7f86';

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}
function text(c, s, x, y, size, color = PAPER, align = 'left', weight = 700) {
  c.fillStyle = color; c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.fillText(s, x, y);
}
function mono(c, s, x, y, size, color = PAPER, align = 'left') {
  c.fillStyle = color; c.font = `700 ${size}px ui-monospace, Menlo, monospace`;
  c.textAlign = align; c.fillText(s, x, y);
}

export function sky(c, t, storm = 0) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, storm > 0.5 ? '#232a4a' : '#2b3566');
  g.addColorStop(0.45, '#7a4a72'); g.addColorStop(0.72, '#e07a4e'); g.addColorStop(0.82, '#f2a65a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // stars up top, moon, drifting cloud bands
  c.fillStyle = 'rgba(255,244,214,.85)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173 + 41) % W, y = (i * 67) % 240;
    c.globalAlpha = 0.25 + ((i * 37) % 10) / 14; c.fillRect(x, y, 2, 2);
  }
  c.globalAlpha = 1;
  c.fillStyle = '#f8ecd0'; c.beginPath(); c.arc(1120, 104, 34, 0, 7); c.fill();
  c.fillStyle = 'rgba(43,53,102,.55)'; c.beginPath(); c.arc(1106, 94, 30, 0, 7); c.fill();
  for (let i = 0; i < 6; i++) {
    const x = ((i * 330 - t * (6 + i * 3)) % (W + 420) + W + 420) % (W + 420) - 210;
    const y = 90 + i * 52;
    c.fillStyle = `rgba(38,34,74,${0.32 + storm * 0.3})`;
    for (const [dx, dy, r] of [[0, 0, 46], [52, 8, 36], [-54, 10, 34], [10, -16, 32]]) {
      c.beginPath(); c.ellipse(x + dx, y + dy, r * 1.7, r * 0.52, 0, 0, 7); c.fill();
    }
  }
}

function seaAndIslands(c, f) {
  const horizon = 528;
  const g = c.createLinearGradient(0, horizon, 0, H);
  g.addColorStop(0, '#3d8b8f'); g.addColorStop(1, '#173d52');
  c.fillStyle = g; c.fillRect(0, horizon, W, H - horizon);
  // sun path glitter
  c.fillStyle = 'rgba(255,190,110,.5)';
  for (let i = 0; i < 46; i++) {
    const y = horizon + 6 + (i * 29) % 150, w = 14 + (i * 13) % 60;
    const x = 830 + Math.sin(i * 7.3 + f.t * 1.4) * 90 - w / 2;
    c.globalAlpha = 0.16 + ((i * 11) % 10) / 22; c.fillRect(x, y, w, 2.4);
  }
  c.globalAlpha = 1;
  // three parallax island layers, lantern dots on the near one
  const layers = [
    { par: 0.06, base: horizon + 4, h: 120, col: '#4a4470', seed: 3 },
    { par: 0.16, base: horizon + 26, h: 150, col: '#33355e', seed: 7 },
    { par: 0.38, base: horizon + 64, h: 120, col: '#1d2b47', seed: 11 },
  ];
  for (const L of layers) {
    c.fillStyle = L.col; c.beginPath(); c.moveTo(0, L.base);
    for (let x = 0; x <= W; x += 32) {
      const wx = x + f.x * L.par;
      const y = L.base - Math.max(0, Math.sin(wx * 0.004 + L.seed) * L.h + Math.sin(wx * 0.013 + L.seed * 2) * L.h * 0.36);
      c.lineTo(x, y);
    }
    c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  }
  for (let i = 0; i < 26; i++) {
    const x = ((i * 211 - f.x * 0.38) % (W + 80) + W + 80) % (W + 80) - 40;
    const y = horizon + 44 + (i * 37) % 60;
    const glow = c.createRadialGradient(x, y, 0, x, y, 13);
    glow.addColorStop(0, 'rgba(255,190,90,.95)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill();
  }
}

const sx = (f, wx) => 430 + (wx - f.x) * 0.32;
const sy = alt => 528 - alt * 0.42;

function worldObjects(c, f) {
  // thermals: rising amber spirals — the free road
  for (const th of f.thermals) {
    const x = sx(f, th.x); if (x < -160 || x > W + 160) continue;
    c.strokeStyle = 'rgba(255,196,96,.75)'; c.lineWidth = 3;
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      for (let y = 0; y <= 300; y += 14) {
        const px = x + Math.sin(y * 0.045 + f.t * 2.4 + k * 2.1) * (16 + y * 0.1);
        y === 0 ? c.moveTo(px, 528 - y) : c.lineTo(px, 528 - y);
      }
      c.globalAlpha = 0.28 + k * 0.2; c.stroke(); c.globalAlpha = 1;
    }
    mono(c, 'THERMAL', x, 552, 13, AMBER, 'center');
  }
  // squall cells: dark rain curtains with a lit top edge to climb over
  for (const cell of f.cells) {
    const x = sx(f, cell.x), w = cell.width * 0.32, top = sy(cell.top);
    if (x + w / 2 < -80 || x - w / 2 > W + 80) continue;
    const g = c.createLinearGradient(0, top, 0, 560);
    g.addColorStop(0, 'rgba(30,34,66,.92)'); g.addColorStop(1, 'rgba(30,34,66,.45)');
    c.fillStyle = g; rr(c, x - w / 2, top, w, 560 - top, 42); c.fill();
    c.strokeStyle = 'rgba(160,200,255,.5)'; c.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const rx = x - w / 2 + ((i * 53 + f.t * 260) % w);
      const ry = top + 24 + ((i * 97 + f.t * 420) % Math.max(40, 520 - top));
      c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 7, ry + 26); c.stroke();
    }
    c.strokeStyle = AMBER; c.lineWidth = 3; c.setLineDash([10, 8]);
    c.beginPath(); c.moveTo(x - w / 2, top); c.lineTo(x + w / 2, top); c.stroke(); c.setLineDash([]);
    mono(c, 'SQUALL — CLIMB OVER OR GLIDE ROUND', x, top - 14, 14, '#ffd9a0', 'center');
  }
  // rings
  for (const ring of f.rings) {
    const x = sx(f, ring.x), y = sy(ring.alt);
    if (x < -120 || x > W + 160) continue;
    const col = ring.hit ? '#8fe3a0' : ring.missed ? 'rgba(200,200,210,.4)' : AMBER;
    c.strokeStyle = col; c.lineWidth = 7;
    c.beginPath(); c.ellipse(x, y, 26, 42, 0, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(255,240,210,.85)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(x, y, 33, 50, 0, 0, 7); c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + f.t * 0.8;
      c.fillStyle = col; c.beginPath();
      c.arc(x + Math.cos(a) * 26, y + Math.sin(a) * 42, 4, 0, 7); c.fill();
    }
  }
  // runway on its island, lanterns both edges
  const rx = sx(f, f.runwayX);
  if (rx > -420 && rx < W + 420) {
    c.fillStyle = '#22304f';
    c.beginPath(); c.moveTo(rx - 330, 592); c.quadraticCurveTo(rx, 500, rx + 330, 592);
    c.lineTo(rx + 330, H); c.lineTo(rx - 330, H); c.closePath(); c.fill();
    c.fillStyle = '#3a4258'; c.beginPath();
    c.moveTo(rx - 190, 566); c.lineTo(rx + 190, 566); c.lineTo(rx + 250, 612); c.lineTo(rx - 250, 612);
    c.closePath(); c.fill();
    c.strokeStyle = PAPER; c.lineWidth = 3; c.setLineDash([22, 16]);
    c.beginPath(); c.moveTo(rx - 180, 589); c.lineTo(rx + 180, 589); c.stroke(); c.setLineDash([]);
    for (let i = -4; i <= 4; i++) {
      for (const dy of [560, 618]) {
        const x = rx + i * 52, glow = c.createRadialGradient(x, dy, 0, x, dy, 15);
        glow.addColorStop(0, 'rgba(255,196,96,1)'); glow.addColorStop(1, 'rgba(255,196,96,0)');
        c.fillStyle = glow; c.beginPath(); c.arc(x, dy, 15, 0, 7); c.fill();
      }
    }
    text(c, f.sortie.to.name.toUpperCase(), rx, 540, 21, PAPER, 'center');
    mono(c, 'LAND: LOW · SLOW · WINGS LEVEL', rx, 642, 13, AMBER, 'center');
  }
}

export function plane(c, f, x = 430, y = null) {
  const py = y ?? sy(f.alt);
  c.save(); c.translate(x, py); c.rotate(-f.pitch * 0.22 + f.bank * 0.1);
  const paint = f.aircraft.paint;
  // lantern cargo glow under the belly
  const glow = c.createRadialGradient(0, 26, 0, 0, 26, 66);
  glow.addColorStop(0, 'rgba(255,190,90,.55)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  c.fillStyle = glow; c.beginPath(); c.arc(0, 26, 66, 0, 7); c.fill();
  // far wing, tail, fuselage, near wing
  c.fillStyle = shade(paint, -42);
  c.beginPath(); c.moveTo(-6, -4); c.lineTo(-64, -34); c.lineTo(-46, -38); c.lineTo(16, -10); c.closePath(); c.fill();
  c.fillStyle = shade(paint, -18);
  c.beginPath(); c.moveTo(-92, 2); c.lineTo(-128, -30); c.lineTo(-112, -34); c.lineTo(-76, -6); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-96, 6); c.lineTo(-132, 16); c.lineTo(-128, 24); c.lineTo(-88, 14); c.closePath(); c.fill();
  const body = c.createLinearGradient(0, -20, 0, 24);
  body.addColorStop(0, shade(paint, 38)); body.addColorStop(0.55, paint); body.addColorStop(1, shade(paint, -46));
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(-104, 4); c.quadraticCurveTo(-40, -20, 34, -16);
  c.quadraticCurveTo(96, -12, 108, 2); c.quadraticCurveTo(96, 18, 30, 21);
  c.quadraticCurveTo(-52, 24, -104, 12); c.closePath(); c.fill();
  c.fillStyle = PAPER; c.fillRect(-104, 8, 196, 5);
  // cockpit + pilot scarf
  c.fillStyle = '#bfe6f2'; c.beginPath(); c.ellipse(30, -14, 24, 11, -0.12, 0, 7); c.fill();
  c.strokeStyle = '#26304f'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#8a5a3b'; c.beginPath(); c.arc(24, -16, 7, 0, 7); c.fill();
  c.strokeStyle = '#e8b34b'; c.lineWidth = 5; c.beginPath();
  c.moveTo(18, -12); c.quadraticCurveTo(-8, -20 + Math.sin(f.t * 9) * 4, -34, -12 + Math.sin(f.t * 9 + 1) * 6); c.stroke();
  // windows, lanterns in the rack
  c.fillStyle = '#ffe9b0';
  for (let i = 0; i < 4; i++) { rr(c, -58 + i * 22, -6, 13, 11, 4); c.fill(); }
  for (let i = 0; i < f.cargoLeft; i++) {
    const lx = -34 + i * 30, ly = 34 + Math.sin(f.t * 3 + i) * 3;
    c.strokeStyle = 'rgba(20,27,51,.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(lx, 20); c.lineTo(lx, ly - 12); c.stroke();
    c.fillStyle = i % 2 ? '#ff9d5c' : '#ffd166';
    c.beginPath(); c.ellipse(lx, ly, 13, 16, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(140,70,30,.65)'; c.lineWidth = 1.6;
    for (const dx of [-7, 0, 7]) { c.beginPath(); c.ellipse(lx + dx * 0.4, ly, 5, 16, 0, 0, 7); c.stroke(); }
  }
  // near wing + struts + floats
  c.fillStyle = shade(paint, 14);
  c.beginPath(); c.moveTo(2, 8); c.lineTo(-70, 44); c.lineTo(-44, 50); c.lineTo(34, 16); c.closePath(); c.fill();
  c.strokeStyle = '#26304f'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-30, 34); c.lineTo(-6, 12); c.moveTo(6, 26); c.lineTo(26, 10); c.stroke();
  c.fillStyle = '#33415e'; rr(c, -52, 52, 96, 11, 6); c.fill();
  // prop blur, faster with throttle
  const pa = f.t * (14 + f.throttle * 46);
  c.strokeStyle = 'rgba(240,240,255,.75)'; c.lineWidth = 5;
  for (const off of [0, Math.PI]) {
    c.beginPath(); c.moveTo(112, 2);
    c.lineTo(112 + Math.cos(pa + off) * 7, 2 + Math.sin(pa + off) * 42); c.stroke();
  }
  c.fillStyle = '#26304f'; c.beginPath(); c.arc(112, 2, 7, 0, 7); c.fill();
  c.restore();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const cl = v => Math.max(0, Math.min(255, v));
  return `rgb(${cl((n >> 16) + amt)},${cl(((n >> 8) & 255) + amt)},${cl((n & 255) + amt)})`;
}

function gauge(c, x, y, r, frac, label, value, danger) {
  c.fillStyle = '#1b2440'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 3; c.stroke();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  c.strokeStyle = danger ? '#ff6b5e' : AMBER; c.lineWidth = 6;
  c.beginPath(); c.arc(x, y, r - 9, a0, a0 + (a1 - a0) * Math.max(0, Math.min(1, frac))); c.stroke();
  const na = a0 + (a1 - a0) * Math.max(0, Math.min(1, frac));
  c.strokeStyle = PAPER; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(na) * (r - 14), y + Math.sin(na) * (r - 14)); c.stroke();
  mono(c, value, x, y + 16, 14, PAPER, 'center');
  mono(c, label, x, y - 2, 11, '#c9a45c', 'center');
}

export function hud(c, f) {
  // top strip: sortie, score, the dilemma in words
  c.fillStyle = 'rgba(16,21,42,.78)'; rr(c, 18, 16, 700, 64, 14); c.fill();
  text(c, `SORTIE ${f.sortie.n}/24 · ${f.sortie.title}`, 38, 44, 22);
  mono(c, `${f.sortie.from.name} → ${f.sortie.to.name} · cargo: ${f.sortie.cargo} · ${f.sortie.front.name}`, 38, 68, 14, '#ffd9a0');
  c.fillStyle = 'rgba(16,21,42,.78)'; rr(c, 1010, 16, 252, 64, 14); c.fill();
  mono(c, 'SCORE', 1032, 42, 13, '#c9a45c');
  text(c, String(f.score), 1242, 62, 34, PAPER, 'right');
  const mode = f.throttle < 0.12 ? (f.inThermal ? 'GLIDING THE THERMAL — free lift, wind owns you' : 'GLIDING — saving fuel, sinking slow')
    : f.throttle > 0.8 ? 'FULL BURN — fast and hot, tank draining' : 'CRUISING — burn or glide?';
  c.fillStyle = 'rgba(16,21,42,.72)'; rr(c, 330, 92, 620, 38, 19); c.fill();
  mono(c, mode, 640, 117, 16, f.inCell ? '#ff9d8a' : AMBER, 'center');
  if (f.nearMiss) {
    c.fillStyle = 'rgba(90,40,30,.85)'; rr(c, 390, 140, 500, 36, 18); c.fill();
    mono(c, f.nearMiss, 640, 164, 15, '#ffe2c4', 'center');
  }
  // instrument panel
  const py = 612;
  const g = c.createLinearGradient(0, py, 0, H);
  g.addColorStop(0, '#2a3358'); g.addColorStop(1, '#141b33');
  c.fillStyle = g; c.fillRect(0, py, W, H - py);
  c.fillStyle = '#c9a45c'; c.fillRect(0, py, W, 4);
  gauge(c, 86, py + 54, 42, f.speed / 220, 'SPEED', `${Math.round(f.speed)} kt`);
  gauge(c, 196, py + 54, 42, f.alt / 1100, 'ALT', `${Math.round(f.alt)} m`);
  gauge(c, 306, py + 54, 42, f.fuel / (f.aircraft.tank + f.bonus.tank), 'FUEL', `${Math.round(f.fuel)} L`, f.fuel < 14);
  gauge(c, 416, py + 54, 42, f.heat / 120, 'HEAT', `${Math.round(f.heat)}°`, f.heat > 96);
  gauge(c, 526, py + 54, 42, f.hull / 100, 'HULL', `${Math.max(0, Math.round(f.hull))}%`, f.hull < 40);
  // compass tape
  c.fillStyle = '#1b2440'; rr(c, 600, py + 16, 330, 44, 10); c.fill();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 2; c.stroke();
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  for (let i = -4; i <= 4; i++) {
    const deg = ((Math.round(f.heading / 45) + i) % 8 + 8) % 8;
    mono(c, dirs[deg], 765 + i * 38, py + 45, i === 0 ? 20 : 14, i === 0 ? AMBER : '#9fb2d8', 'center');
  }
  mono(c, `HDG ${String(Math.round(f.heading)).padStart(3, '0')}°`, 765, py + 82, 15, PAPER, 'center');
  // throttle lever + cargo + keys
  c.fillStyle = '#1b2440'; rr(c, 962, py + 14, 140, 62, 10); c.fill();
  mono(c, 'THROTTLE', 1032, py + 34, 12, '#c9a45c', 'center');
  c.fillStyle = '#0e1428'; rr(c, 982, py + 44, 100, 14, 7); c.fill();
  c.fillStyle = f.throttle < 0.12 ? TEAL : AMBER;
  rr(c, 982, py + 44, 100 * f.throttle, 14, 7); c.fill();
  mono(c, `CARGO ×${f.cargoLeft} · RINGS ${f.rings.filter(r => r.hit).length}/${f.rings.length}`, 1172, py + 34, 14, PAPER, 'center');
  mono(c, 'SPACE drop · ? help · L ledger', 1172, py + 58, 11.5, '#9fb2d8', 'center');
  mono(c, 'W/S pitch · A/D bank · SHIFT/CTRL throttle', 765, py + 100, 12.5, '#9fb2d8', 'center');
}

export function drawFlight(c, f) {
  sky(c, f.t, f.inCell ? 1 : 0.25);
  seaAndIslands(c, f);
  worldObjects(c, f);
  if (f.lastDrop && f.t - f.lastDrop.t < 2.4) {
    const dx = sx(f, f.lastDrop.x), dy = sy(f.lastDrop.alt) + (f.t - f.lastDrop.t) * 130;
    c.fillStyle = '#ffd166'; c.beginPath(); c.ellipse(dx, dy, 12, 15, 0, 0, 7); c.fill();
  }
  plane(c, f);
  if (f.inCell) { // rain streaks over everything
    c.strokeStyle = 'rgba(180,210,255,.45)'; c.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      const x = (i * 149 + f.t * 520) % W, y = (i * 211 + f.t * 760) % 620;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 9, y + 30); c.stroke();
    }
  }
  hud(c, f);
}

function panel(c, x, y, w, h) {
  c.fillStyle = 'rgba(18,23,46,.92)'; rr(c, x, y, w, h, 20); c.fill();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 2.5; c.stroke();
}

export function drawTitle(c, f, sel) {
  sky(c, f.t, 0.15); seaAndIslands(c, f); worldObjects(c, f); plane(c, f, 880, 300);
  panel(c, 56, 64, 640, 560);
  text(c, 'LANTERN LINE', 96, 140, 58, AMBER);
  text(c, 'burn for the squall, or glide the thermals home', 96, 178, 21, PAPER, 'left', 400);
  mono(c, `${COUNTS.sorties} sorties · ${COUNTS.airfields} island strips · ${COUNTS.aircraft} aircraft · ${COUNTS.refits} refits`, 96, 216, 16, '#ffd9a0');
  mono(c, `${COUNTS.fronts} weather fronts · ${COUNTS.cargo} cargo kinds · ${COUNTS.feats} feats · ${COUNTS.modes} modes`, 96, 240, 16, '#ffd9a0');
  MODES.forEach((m, i) => {
    const y = 292 + i * 62;
    if (i === sel) { c.fillStyle = 'rgba(255,179,71,.18)'; rr(c, 84, y - 32, 584, 54, 12); c.fill(); }
    text(c, `${i + 1}. ${m.name}`, 104, y, 23, i === sel ? AMBER : PAPER);
    mono(c, m.blurb, 104, y + 22, 13.5, '#b9c6e4');
  });
  mono(c, 'ENTER fly · ? how to play · L flight ledger · M mute', 96, 592, 15, AMBER);
}

export function drawHowto(c, f) {
  sky(c, f.t, 0.3); seaAndIslands(c, f);
  panel(c, 90, 42, 1100, 636);
  text(c, 'HOW TO FLY THE LANTERN LINE', 640, 104, 38, AMBER, 'center');
  const lines = [
    ['THE DILEMMA', 'Every second: BURN fuel to climb over the squall, or cut the throttle and GLIDE.'],
    ['', 'Gliding in an amber THERMAL is free lift — but slow, and the wind owns your heading.'],
    ['', 'Full throttle is fast and hot. Heat past 100° cooks the engine; fuel never comes back.'],
    ['FLY', 'W / S pitch · A / D bank and turn · SHIFT / CTRL throttle · mouse drag also steers.'],
    ['SCORE', 'Thread the lantern rings (dead centre pays most). SPACE drops cargo at a ring for +200.'],
    ['', 'Landing is graded S–D: low, slow, wings level over the lit strip. Fuel and glide time pay.'],
    ['WEATHER', 'Squall curtains sink and batter you below their dashed top. Climb over, glide round,'],
    ['', 'or punch through and pay hull. Overshoot the strip and you must divert or ditch.'],
    ['SEASON', `${COUNTS.sorties} sorties across ${COUNTS.airfields} strips, ${COUNTS.aircraft} aircraft, ${COUNTS.refits} refits, ${COUNTS.fronts} fronts,`],
    ['', `${COUNTS.cargo} cargo kinds, ${COUNTS.feats} feats, ${COUNTS.modes} modes — Campaign, Daily, Storm Season, Free Flight.`],
    ['KEYS', '1–4 mode · ENTER fly · P pause · ? this page · L ledger · M mute · ESC back'],
  ];
  lines.forEach(([k, v], i) => {
    const y = 158 + i * 40;
    if (k) mono(c, k, 150, y, 16, AMBER);
    text(c, v, 300, y, 20, PAPER, 'left', 400);
  });
  mono(c, 'ESC / ENTER — back to the strip', 640, 652, 15, AMBER, 'center');
}

export function drawLedger(c, f, career) {
  sky(c, f.t, 0.2); seaAndIslands(c, f);
  panel(c, 70, 40, 1140, 640);
  text(c, 'FLIGHT LEDGER', 640, 100, 40, AMBER, 'center');
  mono(c, 'every total below is counted live from the game data tables', 640, 130, 15, '#ffd9a0', 'center');
  const rows = [
    ['Sorties in the season', COUNTS.sorties], ['Island airfields', COUNTS.airfields],
    ['Aircraft in the hangar', COUNTS.aircraft], ['Refits on the shelf', COUNTS.refits],
    ['Weather fronts', COUNTS.fronts], ['Cargo kinds', COUNTS.cargo],
    ['Feats to earn', COUNTS.feats], ['Modes', COUNTS.modes],
    ['Lantern rings, season total', COUNTS.ringsTotal], ['Route kilometres', COUNTS.routeKm],
  ];
  rows.forEach(([k, v], i) => {
    const x = i < 5 ? 140 : 700, y = 190 + (i % 5) * 52;
    text(c, k, x, y, 20, PAPER, 'left', 400);
    text(c, String(v), x + 420, y, 26, AMBER, 'right');
  });
  mono(c, 'THE HANGAR', 140, 486, 15, AMBER);
  AIRCRAFT.forEach((a, i) => {
    mono(c, `${a.name} — ${a.role} · tank ${a.tank}L · cargo ${a.cargo}`, 140 + (i % 2) * 540, 516 + ((i / 2) | 0) * 30, 14.5, '#d8e2f5');
  });
  mono(c, `CAREER  sorties flown ${career.flown} · best score ${career.best} · S-landings ${career.sLandings} · rings ${career.rings}`, 640, 640, 16, PAPER, 'center');
  mono(c, 'ESC — back', 640, 666, 14, AMBER, 'center');
}

export function drawDebrief(c, f, s) {
  drawFlight(c, f);
  panel(c, 340, 120, 600, 430);
  text(c, `LANDED — GRADE ${s.grade}`, 640, 190, 40, AMBER, 'center');
  text(c, f.landed?.note ?? '', 640, 228, 19, PAPER, 'center', 400);
  const rows = [
    ['Score', s.score], ['Rings threaded', `${s.rings}/${s.ringsTotal}`],
    ['Fuel left', `${s.fuelLeft} L`], ['Time gliding / burning', `${s.glideTime}s / ${s.burnTime}s`],
    ['Hull', `${s.hull}%`],
  ];
  rows.forEach(([k, v], i) => {
    text(c, k, 420, 286 + i * 42, 20, PAPER, 'left', 400);
    text(c, String(v), 860, 286 + i * 42, 24, AMBER, 'right');
  });
  mono(c, 'ENTER — next sortie · ESC — title', 640, 522, 16, AMBER, 'center');
}
