'use strict';
/* The Shuffling Rooms — engine.js
   The generator and the rules. A puzzle is (room, variant): 10 rooms x 54
   variants = 540 seeded campaign puzzles, plus endless seeded rooms.
   Each puzzle hides 7-10 differences drawn from the 9 ways a room can lie:
   remove, recolor, resize, move, turn, pattern, count, label, add.
   THE RULE: a wrong click shuffles two innocent objects in BOTH pictures. */
window.SR = window.SR || {};

/* Deterministic seeded RNG (mulberry32): same seed, same lying room. */
SR.rng = function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
SR.hashSeed = function hashSeed(roomIdx, variant) {
  return (Math.imul(roomIdx + 1, 2654435761) ^ Math.imul(variant + 7, 40503) ^ 0x9E3779B9) >>> 0;
};
function shuffled(list, rand) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
SR.LIE_KINDS = ['remove', 'recolor', 'resize', 'move', 'turn', 'pattern', 'count', 'label', 'add'];
SR.LIE_NAMES = {
  remove: 'vanished', recolor: 'changed colour', resize: 'changed size',
  move: 'moved', turn: 'turned around', pattern: 'grew stripes',
  count: 'changed number', label: 'changed its writing', add: 'appeared from nowhere'
};

function baseObjects(room) {
  return room.objects.map((t, i) => ({
    id: i, kind: t[0], x: t[1], y: t[2], s: t[3], c: t[4], c2: t[5],
    label: t[6] || '', n: t[7] || 1, flip: false, rot: 0, pat: false
  }));
}
function canLie(obj, lie) {
  if (lie === 'turn') return SR.FLAGS.flip.includes(obj.kind) || SR.FLAGS.rot.includes(obj.kind);
  if (lie === 'count') return (obj.n || 1) > 1 && SR.FLAGS.count.includes(obj.kind);
  if (lie === 'label') return SR.FLAGS.label.includes(obj.kind) && !!obj.label;
  return true; /* remove, recolor, resize, move, pattern work on anything */
}
function lieOverride(obj, lie, rand) {
  switch (lie) {
    case 'remove': return { removed: true };
    case 'recolor': {
      let c = SR.RECOLORS[Math.floor(rand() * SR.RECOLORS.length)];
      if (c === obj.c) c = SR.RECOLORS[(SR.RECOLORS.indexOf(c) + 5) % SR.RECOLORS.length];
      return { c };
    }
    case 'resize': return { s: obj.s * (rand() < 0.5 ? 1.52 : 0.6) };
    case 'move': {
      const ang = rand() * Math.PI * 2, dist = 52 + rand() * 26;
      return {
        dx: Math.max(34 - obj.x, Math.min(SR.W - 34 - obj.x, Math.cos(ang) * dist)),
        dy: Math.max(34 - obj.y, Math.min(SR.H - 34 - obj.y, Math.sin(ang) * dist))
      };
    }
    case 'turn':
      return SR.FLAGS.flip.includes(obj.kind) && rand() < 0.75
        ? { flip: true } : { rot: (rand() < 0.5 ? -1 : 1) * (0.5 + rand() * 0.35) };
    case 'pattern': return { pat: true };
    case 'count': return { n: obj.n >= 5 ? 2 : obj.n + 2 };
    case 'label': {
      const pool = SR.LABELS[obj.kind].filter((l) => l !== obj.label);
      return { label: pool[Math.floor(rand() * pool.length)] };
    }
    default: return {};
  }
}

/* Build one puzzle: choose spaced-apart objects, assign lie kinds in
   rotation so every puzzle mixes the 9 ways to lie, place at most one
   "added" object in genuinely empty space. */
SR.makePuzzle = function makePuzzle(roomIdx, variant, diffCount) {
  const room = SR.ROOMS[roomIdx];
  const rand = SR.rng(SR.hashSeed(roomIdx, variant));
  const objects = baseObjects(room);
  const want = diffCount || Math.min(10, 7 + Math.floor(variant / 14));
  const lies = shuffled(SR.LIE_KINDS, rand);
  const diffs = [];
  const overrides = {};   /* object id -> right-picture override */
  const added = [];       /* objects that exist only in the changed picture */
  const taken = [];       /* centres already used, for spacing */
  const farEnough = (x, y, d) => taken.every((p) => Math.hypot(p[0] - x, p[1] - y) >= d);

  /* Lie-first selection: walk the shuffled 9 lie kinds in rotation and
     find an object that can honestly tell that lie, so every puzzle mixes
     kinds instead of collapsing into recolours. */
  const usedIds = new Set();
  const placeObjectLie = (lie) => {
    const pool = shuffled(objects, rand).filter((o) =>
      !usedIds.has(o.id) && farEnough(o.x, o.y, 76) && canLie(o, lie));
    if (!pool.length) return false;
    const obj = pool[0];
    const over = lieOverride(obj, lie, rand);
    overrides[obj.id] = over;
    usedIds.add(obj.id);
    diffs.push({
      id: obj.id, lie, kind: obj.kind, found: false,
      r: Math.max(31, 25 * Math.max(obj.s, over.s || obj.s)),
      desc: 'The ' + obj.kind + ' ' + SR.LIE_NAMES[lie] + '.'
    });
    taken.push([obj.x, obj.y]);
    return true;
  };
  let lieIdx = 0;
  while (diffs.length < want - 1 && lieIdx < 40) {
    const lie = lies[lieIdx++ % lies.length];
    if (lie === 'add') continue;
    if (!placeObjectLie(lie)) {
      placeObjectLie(['recolor', 'remove', 'resize', 'pattern', 'move']
        .find((l) => objects.some((o) => !usedIds.has(o.id) && farEnough(o.x, o.y, 76) && canLie(o, l))) || 'recolor');
    }
  }
  /* The "add" lie: one extra object where the original has empty space.
     It takes the last slot; if no empty space exists, an object lie fills it. */
  if (diffs.length < want) {
    for (let tries = 0; tries < 90; tries++) {
      const x = 44 + rand() * (SR.W - 88), y = 44 + rand() * (SR.H - 88);
      if (!farEnough(x, y, 82)) continue;
      if (objects.some((o) => Math.hypot(o.x - x, o.y - y) < 58)) continue;
      const src = objects[Math.floor(rand() * objects.length)];
      const extra = {
        id: 'add' + added.length, kind: src.kind, x, y, s: src.s,
        c: SR.RECOLORS[Math.floor(rand() * SR.RECOLORS.length)], c2: src.c2,
        label: src.label, n: 1, flip: false, rot: 0, pat: false
      };
      added.push(extra);
      diffs.push({
        id: extra.id, lie: 'add', kind: extra.kind, found: false,
        r: Math.max(31, 25 * extra.s),
        desc: 'A ' + extra.kind + ' ' + SR.LIE_NAMES.add + '.'
      });
      taken.push([x, y]);
      break;
    }
  }
  while (diffs.length < want && lieIdx < 60) { /* no room to add: fill with object lies */
    const lie = lies[lieIdx++ % lies.length];
    if (lie !== 'add' && !placeObjectLie(lie)) placeObjectLie('recolor');
  }
  while (diffs.length > want) { /* trim extras, restoring the object */
    const d = diffs.pop();
    if (typeof d.id === 'number') delete overrides[d.id];
    else added.splice(added.findIndex((a) => a.id === d.id), 1);
  }
  return { roomIdx, variant, room, objects, overrides, added, diffs, rand };
};

/* Where a difference is, right now (objects move when the room shuffles).
   A "move" lie can be clicked at either its old or its new home. */
SR.diffSpots = function diffSpots(puzzle, diff) {
  if (typeof diff.id === 'string') {
    const a = puzzle.added.find((o) => o.id === diff.id);
    return a ? [[a.x, a.y]] : [];
  }
  const obj = puzzle.objects[diff.id];
  const over = puzzle.overrides[diff.id] || {};
  const spots = [[obj.x, obj.y]];
  if (over.dx || over.dy) spots.push([obj.x + (over.dx || 0), obj.y + (over.dy || 0)]);
  return spots;
};

/* The right-picture version of one object, or null if it vanished. */
SR.changedObject = function changedObject(puzzle, obj) {
  const over = puzzle.overrides[obj.id];
  if (!over) return obj;
  if (over.removed) return null;
  return Object.assign({}, obj, over, {
    x: obj.x + (over.dx || 0), y: obj.y + (over.dy || 0)
  });
};

/* THE RULE. A wrong click swaps two innocent objects — never a difference,
   never one already found — in both pictures at once. Returns the pair so
   the UI can animate them trading places. */
SR.shufflePair = function shufflePair(puzzle, rand) {
  const guilty = new Set(puzzle.diffs.map((d) => d.id));
  const innocent = puzzle.objects.filter((o) => !guilty.has(o.id));
  if (innocent.length < 2) return null;
  const a = innocent[Math.floor(rand() * innocent.length)];
  let b = innocent[Math.floor(rand() * innocent.length)];
  let guard = 0;
  while ((b === a || Math.hypot(a.x - b.x, a.y - b.y) < 90) && guard++ < 40) {
    b = innocent[Math.floor(rand() * innocent.length)];
  }
  if (b === a) return null;
  return { a, b, ax: a.x, ay: a.y, bx: b.x, by: b.y };
};
SR.applyShuffle = function applyShuffle(pair) {
  pair.a.x = pair.bx; pair.a.y = pair.by;
  pair.b.x = pair.ax; pair.b.y = pair.ay;
};

/* Scoring: fast, streaky, shuffle-free rooms earn the stars. */
SR.scoreFind = function scoreFind(streak) { return 100 + 25 * Math.min(streak, 8); };
SR.starsFor = function starsFor(mistakes, secondsLeft, hintsUsed) {
  if (mistakes === 0 && hintsUsed === 0 && secondsLeft >= 45) return 3;
  if (mistakes <= 2 && secondsLeft >= 20) return 2;
  return 1;
};
SR.timeFor = function timeFor(diffCount) { return 90 + diffCount * 13; }; /* 7 lies -> 3:01, 10 lies -> 3:40 */
