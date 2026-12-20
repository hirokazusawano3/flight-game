// Lantern Line — hand-in program (Node 22, standard library only).
//
// The game itself is the static dusk under game/ (open game/index.html in a
// desktop browser and fly; it asks the network for nothing). This program
// hands it in: it copies game/ and screenshots/ from beside this file into
// the output directory and writes dossier.json there with the vendored
// make.fun library, so the dossier is byte for byte the one the gate
// rebuilds from the same files.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps for this bounty: at most 4 screenshots of 256 KiB, at
// most 993 entries and 48 MiB under game/, paths of at most 1000 bytes,
// and the dossier's source text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots')).filter((name) => !name.startsWith('.')).sort();
  if (shots.length !== 4) throw new Error(`expected 4 screenshots, found ${shots.length}: ${shots.join(', ')}`);
  // Each screenshot must also sit under the gate's 256 KiB cap on its own;
  // naming the heavy one here beats a refused dossier at the gate.
  for (const name of shots) {
    const size = statSync(join(out, 'screenshots', name)).size;
    if (size > caps.screenshots.max_bytes) {
      throw new Error(`screenshot ${name} is ${size} bytes, over the ${caps.screenshots.max_bytes} cap`);
    }
  }
  const bytes = statSync(join(out, 'dossier.json')).size;
  console.log(`main.ts: handed in dossier.json (${bytes} bytes) with ${shots.length} screenshots: ${shots.join(', ')}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: the dossier was refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
