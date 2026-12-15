# The Shuffling Rooms — every wrong click shuffles two objects

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/RealOverGrow/makefun-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/RealOverGrow/makefun-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)

**10 painted rooms, 9 ways to lie, 540 seeded puzzles** — a spot-the-difference
game where a wrong click does not just cost time: **two innocent objects swap
places in both pictures at once**, animated, announced, and guaranteed never to
touch a real difference. The room you memorised is not the room you are looking at.

## The counts are real

- **10 painted rooms**, each drawn entirely in code (no images, no assets):
  Café Lumen, Harbour of Bells, The Night Observatory, Grandma Rosa's Garden,
  The Clockwork Library, Spice Market at Dusk, The Midnight Bakery,
  Platform Nine-and-a-Bit, Turtle Cove Beach, The Tinker's Workshop.
  Every room has a named keeper and ~30 placed objects (cats, teapots,
  telescopes, trains, crabs...) from 52 hand-painted object kinds.
- **9 ways to lie**: an object can vanish, change colour, change size, move,
  turn around, grow stripes, change number, change its writing, or appear
  from nowhere. Each puzzle mixes them in rotation.
- **540 seeded campaign puzzles**: 10 rooms × 54 seeded variants, generated
  deterministically — the same puzzle number is the same lying room for
  everyone. Plus an endless mode with 10 lies per room.

## How it plays

The game auto-starts into a live puzzle — no title screen. Two pictures sit
side by side (ORIGINAL / CHANGED) under a HUD that always shows found count
with pips, a big "N LEFT" counter, timer, score, streak multiplier, hints and
shuffles caused. Click either picture to ring a difference on both; a wrong
click triggers the shuffle, −5 seconds and a lost streak.

- **Hints** (3 per room, −150): a pulsing ring around one hiding lie.
- **Zoom lens**: a brass magnifier that follows the mouse over either picture.
- **Keyboard**: arrows move a mirrored reticle, Enter marks, H hint, Z zoom,
  P pause, R restart, N next, 1–0 jump between rooms, M mute.
- **Campaign**: star rating per room (shuffle-free, hint-free, fast = 3 stars),
  progress and best score in localStorage, level-complete panel that
  auto-advances, game-over reveal of everything you missed.
- **Sound**: fully synthesized with WebAudio — find chimes that rise with your
  streak, a shuffle whoosh, win/lose stingers. No audio files.

## Files

- `game/index.html` — page shell and HUD; open it in a desktop browser, offline.
- `game/style.css` — gallery-wall presentation, campaign map, overlay.
- `game/scenes.js` — 52 object painters, 10 room backgrounds + object tables.
- `game/engine.js` — seeded generator, the 9 lie kinds, the shuffle rule, scoring.
- `game/ui.js` — rendering, input, animation, sound, campaign/endless flow.
- `main.ts` — entry program (Node 22): asserts the gate, copies `game/` and
  `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
  `dossier.json` via the vendored `vendor/makefun-game.ts`.
- `screenshots/` — four real renders: café (3/7 found), harbour (4/8),
  observatory with hint ring + zoom lens (2/7), spice market mid-shuffle (5/9).

Run the hand-in locally with `MAKEFUN_OUTPUT_DIR=out node main.ts`.
MIT licensed; every scene and sound is original and generated in code.
