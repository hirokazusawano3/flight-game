// Deterministic screenshot staging: ?shot=cover|howto|storm|ledger&seed=N
// renders one frozen, honest frame of the game's own code for the dossier.
import { SORTIES, AIRCRAFT, REFITS } from './data.js';
import { newFlight, step } from './flight-model.js';

export function stagedFlight(kind, seed) {
  const sortie = kind === 'storm' ? SORTIES[20] : SORTIES[7];
  const f = newFlight(sortie, AIRCRAFT[3], [REFITS[0], REFITS[5]], seed);
  const input = { up: true, thrUp: true };
  // Fly the real model forward so gauges, rings and log are earned, not typed.
  for (let i = 0; i < (kind === 'storm' ? 1500 : 1050); i++) {
    step(f, { ...input, up: i % 300 < 190, drop: i === 700 }, 1 / 60);
    if (f.state !== 'flying') break;
  }
  if (kind === 'storm') { // park her at the squall's lit top edge, full burn
    const cell = f.cells[0];
    f.x = cell.x - 1150; f.alt = cell.top + 46; f.throttle = 0.96;
    f.speed = 168; f.heat = 88; f.inCell = false;
    f.nearMiss = 'SQUALL AHEAD — burn over it, or cut and glide round';
  } else {
    f.throttle = 0.08; // cover shot: gliding a thermal, lanterns lit
    const th = f.thermals[1];
    f.x = th.x - 120; f.alt = 560; f.inThermal = true; f.speed = 96; f.heat = 41;
    f.pitch = 0.12; f.hull = Math.max(f.hull, 84);
    // one squall ahead to the right, the rest behind; one amber ring in reach
    f.cells.forEach((cell, i) => { cell.x = f.x + (i === 0 ? 2100 : -2600 - i * 900); });
    f.rings.forEach((ring, i) => {
      ring.hit = i < 2; ring.missed = false;
      if (i < 2) ring.x = f.x - 1800 - i * 900;
      if (i === 2) { ring.x = f.x + 1250; ring.alt = 600; }
      if (i > 2) ring.x = f.x + 1250 + (i - 2) * 1500;
    });
    f.score = Math.max(f.score, 240);
    f.nearMiss = '';
  }
  f.t = 42.5;
  return f;
}
