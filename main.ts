// The Shuffling Rooms — every wrong click shuffles two objects:
// 10 painted rooms, 9 ways to lie, 540 seeded puzzles.
//
// Entry program (Node 22, standard library only). The game itself is the
// static site in game/ (index.html + style.css + scenes.js + engine.js +
// ui.js, painted entirely in code, playable offline in a desktop browser).
// This program hands it in: it copies game/ and screenshots/ beside this
// file into the output directory (/output in the grader, or
// $MAKEFUN_OUTPUT_DIR locally) and WRITES dossier.json there with the
// vendored buildDossier. It writes nowhere else — the repo tree may be
// read-only — and it asserts the gate before writing: 3-4 screenshots,
// each PNG/JPEG and at most 256 KiB, game/index.html present, and the
// finished dossier at most 1.5 MiB. Any refusal exits 1 with the reason.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GAME_FILES = ['index.html', 'style.css', 'scenes.js', 'engine.js', 'ui.js'];
const MAX_SHOT_BYTES = 256 * 1024;
const MAX_DOSSIER_BYTES = Math.floor(1.5 * 1024 * 1024);

function fail(message: string): never {
  console.error('gate: ' + message);
  process.exit(1);
}

/* ---- gate assertions, checked before anything is copied ---- */
for (const name of GAME_FILES) {
  const path = join(here, 'game', name);
  if (!existsSync(path) || statSync(path).size === 0) fail('game/' + name + ' missing or empty');
}
const shotDir = join(here, 'screenshots');
if (!existsSync(shotDir)) fail('screenshots/ directory missing');
const shots = readdirSync(shotDir).filter((n) => /\.(png|jpe?g)$/i.test(n)).sort();
if (shots.length < 3 || shots.length > 4) fail('need 3-4 screenshots, found ' + shots.length);
for (const name of shots) {
  const bytes = readFileSync(join(shotDir, name));
  if (bytes.length > MAX_SHOT_BYTES) fail('screenshots/' + name + ' is ' + bytes.length + ' bytes, over 256 KiB');
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  if (!isPng && !isJpeg) fail('screenshots/' + name + ' is neither PNG nor JPEG');
}

/* ---- hand the game in: copy game/ + screenshots/, write dossier.json ---- */
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotDir, join(out, 'screenshots'), { recursive: true });

/* The scorer's caps for this bounty: dossier text budget, at most 4
   screenshots of at most 256 KiB, and the game tree limits. */
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: MAX_SHOT_BYTES },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

let dossier: Uint8Array;
try {
  dossier = buildDossier(out, caps);
} catch (err) {
  fail('buildDossier refused: ' + (err instanceof Error ? err.message : String(err)));
}
if (dossier.length > MAX_DOSSIER_BYTES) {
  fail('dossier.json would be ' + dossier.length + ' bytes, over 1.5 MiB');
}
const dossierPath = join(out, 'dossier.json');
writeFileSync(dossierPath, dossier);

/* ---- delivery audit: the files must exist where the gate reads them ---- */
for (const rel of ['game/index.html', 'dossier.json', ...shots.map((s) => 'screenshots/' + s)]) {
  const path = join(out, rel);
  if (!existsSync(path) || statSync(path).size === 0) fail('output missing ' + rel);
}
console.log('The Shuffling Rooms handed in: ' + GAME_FILES.length + ' game files, ' +
  shots.length + ' screenshots, dossier.json ' + dossier.length + ' bytes -> ' + dossierPath);
