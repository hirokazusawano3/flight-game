// The dilemma, as physics: every second you choose. Burn fuel to climb and
// punch through the squall, or cut the throttle and glide the thermals —
// free altitude, but the wind owns your heading and the light is fading.
// Fuel, engine heat, lift and drift are one coupled system, not four meters.

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function newFlight(sortie, aircraft, refits, seed) {
  const r = rng(seed);
  const rings = [];
  for (let i = 0; i < sortie.rings; i++) {
    rings.push({ x: 900 + i * 1400 + r() * 500, alt: 260 + r() * 620, hit: false, missed: false });
  }
  const thermals = Array.from({ length: 7 }, (_, i) => ({ x: 600 + i * 1500 + r() * 700, strength: 0.7 + r() * 0.9 }));
  const cells = Array.from({ length: sortie.front.cells + 2 }, (_, i) => ({
    x: 1600 + i * 1900 + r() * 800, width: 520 + r() * 480, top: 520 + r() * 420,
  }));
  const bonus = { tank: 0, glide: 0, storm: 0, cargo: 0, climb: 0, speed: 0, heat: 0 };
  for (const f of refits) bonus[f.stat] += f.amt;
  return {
    sortie, aircraft, bonus, t: 0, x: 0, alt: 420, speed: 118, heading: 87,
    throttle: 0.55, pitch: 0, bank: 0, fuel: aircraft.tank + bonus.tank,
    heat: 32, hull: 100, cargoLeft: Math.min(aircraft.cargo + bonus.cargo, 3),
    rings, thermals, cells, runwayX: 900 + sortie.rings * 1400 + 1600,
    log: [], score: 0, state: 'flying', landed: null, glideTime: 0, burnTime: 0,
    nearMiss: '', diverted: false,
  };
}

// input: {left,right,up,down,thrUp,thrDown,drop,land}
export function step(f, input, dt) {
  if (f.state !== 'flying') return f;
  f.t += dt;
  const a = f.aircraft;
  if (input.thrUp) f.throttle = Math.min(1, f.throttle + dt * 0.55);
  if (input.thrDown) f.throttle = Math.max(0, f.throttle - dt * 0.55);
  const wantPitch = (input.up ? 1 : 0) - (input.down ? 1 : 0);
  f.pitch += (wantPitch - f.pitch) * Math.min(1, dt * 3.2);
  const wantBank = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  f.bank += (wantBank - f.bank) * Math.min(1, dt * 2.6);
  f.heading = (f.heading + f.bank * dt * 14 + 360) % 360;

  const gliding = f.throttle < 0.12;
  if (gliding) f.glideTime += dt; else f.burnTime += dt;

  // Thrust vs drag vs gravity: climbing costs speed, diving buys it back.
  const thrust = f.throttle * 46 * (a.climb + f.bonus.climb);
  const target = (62 + f.throttle * 96) * (a.speed + f.bonus.speed) - f.pitch * 34;
  f.speed += (target - f.speed) * Math.min(1, dt * 0.7);
  f.speed = Math.max(38, Math.min(215, f.speed));

  // Thermals: free lift, but only while gliding slow enough to stay in them.
  let lift = 0;
  for (const th of f.thermals) {
    const d = Math.abs(f.x - th.x);
    if (d < 260) lift = Math.max(lift, th.strength * (1 - d / 260) * (gliding ? 1 : 0.35));
  }
  f.inThermal = lift > 0.25;

  // Squall cells: downdraft + hull wear + wind shove, unless you climbed over.
  let sink = 0, inCell = false;
  for (const c of f.cells) {
    if (Math.abs(f.x - c.x) < c.width / 2 && f.alt < c.top) {
      inCell = true;
      sink = 20 * (1 - f.bonus.storm * 0.5);
      f.hull -= dt * 1.15 * (1 - f.bonus.storm * 0.6);
      f.heading = (f.heading + Math.sin(f.t * 2.1) * dt * 9 + 360) % 360;
    }
  }
  f.inCell = inCell;

  const stall = f.speed < 58 ? (58 - f.speed) * 1.6 : 0;
  const climbRate = f.pitch * thrust * 0.62 + (f.pitch < 0 ? f.pitch * 44 : 0)
    + lift * 34 * (a.glide + f.bonus.glide)
    - (gliding ? 7.5 / (a.glide + f.bonus.glide) : 0) - sink - stall;
  f.alt += climbRate * dt;
  f.climbRate = climbRate;
  f.x += f.speed * dt * 2.35 * (1 - Math.abs(f.bank) * 0.18);

  // Fuel and heat: full throttle is fast and hot; heat past 100 cooks the engine.
  f.fuel = Math.max(0, f.fuel - dt * (0.14 + f.throttle * f.throttle * 1.45));
  const heatTarget = 30 + f.throttle * 78 - (f.inCell ? 18 : 0) - f.bonus.heat * 22;
  f.heat += (heatTarget - f.heat) * Math.min(1, dt * 0.35);
  if (f.heat > 100) { f.hull -= dt * 3.5; f.nearMiss = 'ENGINE COOKING — throttle back or dive to cool'; }
  if (f.fuel <= 0) { f.throttle = 0; f.nearMiss = 'TANK DRY — you are a glider now'; }

  // Rings: thread them for score; the cargo drop is judged at the ring line.
  for (const ring of f.rings) {
    if (!ring.hit && !ring.missed && f.x > ring.x) {
      const dy = Math.abs(f.alt - ring.alt);
      if (dy < 95) {
        ring.hit = true;
        const pts = dy < 32 ? 150 : 90;
        f.score += pts;
        f.log.push(`Ring threaded ${dy < 32 ? 'dead centre' : 'clean'} +${pts}`);
        f.nearMiss = dy < 32 ? 'DEAD CENTRE +' + pts : 'RING +' + pts;
      } else {
        ring.missed = true;
        f.nearMiss = dy < 170 ? `NEAR MISS — ${Math.round(dy - 95)} m off the ring` : 'Ring missed';
        f.log.push(`Ring missed by ${Math.round(dy)} m`);
      }
    }
  }

  if (input.drop && f.cargoLeft > 0 && !f.dropCooldown) {
    f.cargoLeft--; f.dropCooldown = 1.2;
    const near = f.rings.find(rg => Math.abs(rg.x - f.x) < 420);
    const pts = near ? 200 : 40;
    f.score += pts;
    f.log.push(`Cargo away — ${f.sortie.cargo} ${near ? 'on the mark' : 'wide'} +${pts}`);
    f.nearMiss = near ? `CARGO ON THE MARK +${pts}` : 'Cargo away, wide of the mark';
    f.lastDrop = { x: f.x, alt: f.alt, t: f.t };
  }
  if (f.dropCooldown) f.dropCooldown = Math.max(0, f.dropCooldown - dt);

  // Approach callout: the strip is a decision too — descend now or overshoot.
  if (Math.abs(f.x - f.runwayX) < 1900 && f.alt > 130 && f.state === 'flying') {
    f.nearMiss = 'STRIP AHEAD — descend, throttle back, wings level';
  }
  // Landing: over the strip, low, slow, wings level — graded, never binary.
  const overStrip = Math.abs(f.x - f.runwayX) < 760;
  if (overStrip && f.alt <= 34) return land(f, 'strip');
  if (f.alt <= 0) return land(f, overStrip ? 'strip' : 'sea');
  if (f.hull <= 0) { f.state = 'down'; f.landed = { grade: 'F', note: 'The squall took her. The lanterns wash up by morning.' }; }
  if (f.x > f.runwayX + 2600 && !f.diverted) {
    f.diverted = true;
    f.nearMiss = 'OVERSHOT — divert: turn back (bank hard) or ditch gentle';
    f.log.push('Overshot the strip — divert decision');
  }
  return f;
}

function land(f, where) {
  f.alt = Math.max(0, f.alt);
  const sink = Math.abs(Math.min(0, f.climbRate || 0));
  let grade, note, pts;
  if (where === 'sea') { grade = 'D'; note = 'Ditched in the lagoon. Cargo floats, pride does not.'; pts = 30; }
  else if (f.speed < 78 && sink < 9 && Math.abs(f.bank) < 0.35) { grade = 'S'; note = 'Greased it. The tower applauds with both lanterns.'; pts = 400; }
  else if (f.speed < 98 && sink < 16) { grade = 'A'; note = 'Firm, honest arrival. Tea is served.'; pts = 300; }
  else if (f.speed < 125 && sink < 26) { grade = 'B'; note = 'Bounced once. The cargo forgives you.'; pts = 180; }
  else { grade = 'C'; note = 'Arrived in several instalments. Mechanics sigh.'; pts = 80; }
  const fuelBonus = Math.round(f.fuel * 2);
  const glideBonus = Math.round(f.glideTime * 4);
  f.score += pts + fuelBonus + glideBonus;
  f.state = 'landed';
  f.landed = { grade, note, pts, fuelBonus, glideBonus, where };
  f.log.push(`Landed ${grade} +${pts}, fuel bonus +${fuelBonus}, glide bonus +${glideBonus}`);
  return f;
}

export function summary(f) {
  return {
    score: f.score, rings: f.rings.filter(r => r.hit).length, ringsTotal: f.rings.length,
    fuelLeft: Math.round(f.fuel), glideTime: Math.round(f.glideTime), burnTime: Math.round(f.burnTime),
    hull: Math.max(0, Math.round(f.hull)), grade: f.landed?.grade ?? '—',
  };
}
