'use strict';
/* The Shuffling Rooms — ui.js
   Auto-starts straight into a live puzzle (no title screen): Café Lumen,
   7 lies hiding, timer running. Renders both pictures on canvas, handles
   mouse + keyboard marking, the shuffle animation, hints, zoom lens,
   synthesized sound, campaign stars and endless mode. */
window.SR = window.SR || {};
const $ = (id) => document.getElementById(id);
const els = {};
['room-name', 'room-sub', 'room-map', 'found-count', 'found-pips', 'left-count',
 'timer', 'score', 'streak', 'hints', 'mistakes', 'banner', 'versus-left',
 'pic-left', 'pic-right', 'overlay', 'overlay-stars', 'overlay-title',
 'overlay-body', 'overlay-auto', 'best-score'].forEach((id) => { els[id] = $(id); });

/* ---------- persistence: stars per room, best score, progress ---------- */
const SAVE_KEY = 'shuffling-rooms-v1';
let save = { stars: {}, nextVariant: {}, best: 0, muted: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { /* fresh */ }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } }

/* ---------- synthesized sound, no assets ---------- */
let audioCtx = null;
function tone(freq, dur, type, gain, when, slideTo) {
  if (save.muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t = audioCtx.currentTime + (when || 0);
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch (e) { /* sound is optional */ }
}
const sfx = {
  found(streak) { const base = 523 * Math.pow(1.059, Math.min(streak, 8)); tone(base, 0.16, 'sine', 0.14); tone(base * 1.5, 0.22, 'sine', 0.12, 0.07); },
  wrong() { tone(196, 0.22, 'sawtooth', 0.07, 0, 130); },
  shuffle() { tone(300, 0.4, 'triangle', 0.1, 0, 880); tone(880, 0.35, 'triangle', 0.08, 0.12, 300); },
  hint() { tone(1046, 0.3, 'sine', 0.1); tone(1568, 0.34, 'sine', 0.08, 0.1); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.13, i * 0.13)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, i * 0.18)); },
  click() { tone(740, 0.06, 'sine', 0.06); }
};

/* ---------- game state ---------- */
const G = {
  mode: 'campaign', roomIdx: 0, variant: 0, puzzle: null,
  score: 0, streak: 0, mistakes: 0, hintsLeft: 3, hintsUsed: 0,
  timeLeft: 181, paused: false, over: false, shotMode: false,
  shuffleAnim: null, particles: [], wrongMarks: [],
  hintDiff: null, hintUntil: 0, revealUntil: 0,
  reticle: { x: SR.W / 2, y: SR.H / 2, show: false },
  mouse: { x: -99, y: -99, side: 'left' }, zoom: false,
  autoAdvanceAt: 0, lastTick: 0, bannerTimer: 0
};
const foundCount = () => G.puzzle.diffs.filter((d) => d.found).length;
const leftCount = () => G.puzzle.diffs.length - foundCount();

function banner(text, cls) {
  els.banner.textContent = text;
  els.banner.className = cls || '';
  clearTimeout(G.bannerTimer);
  if (cls) G.bannerTimer = setTimeout(() => { els.banner.className = ''; }, 2600);
}
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}
function updateHud() {
  const found = foundCount(), total = G.puzzle.diffs.length, left = total - found;
  els['found-count'].textContent = found + '/' + total;
  els['found-pips'].innerHTML = G.puzzle.diffs.map((d) =>
    d.found ? '●' : '<span class="pip-off">●</span>').join('');
  els['left-count'].textContent = left === 0 ? 'ALL FOUND!' : left + ' LEFT';
  els['versus-left'].textContent = left;
  els.timer.textContent = fmtTime(G.timeLeft);
  els.timer.className = 'hud-value' + (G.timeLeft <= 30 && !G.over ? ' low' : '');
  els.score.textContent = G.score.toLocaleString('en-US');
  els.streak.textContent = '×' + (1 + Math.min(G.streak, 8));
  els.hints.textContent = G.hintsLeft;
  els.mistakes.textContent = G.mistakes;
  els['best-score'].textContent = save.best ? 'Best room score: ' + save.best.toLocaleString('en-US') : '';
  $('btn-hint').disabled = G.hintsLeft <= 0 || G.over || left === 0;
}
function buildRoomMap() {
  els['room-map'].innerHTML = '';
  SR.ROOMS.forEach((room, i) => {
    const stars = save.stars[i] || 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'room-chip' + (i === G.roomIdx && G.mode === 'campaign' ? ' current' : '') + (stars ? ' done' : '');
    btn.title = room.name + ' — kept by ' + room.keeper + ' (key ' + ((i + 1) % 10) + ')';
    btn.innerHTML = '<span class="chip-num">ROOM ' + (i + 1) + '</span>' +
      '<span class="chip-name">' + room.short + '</span>' +
      '<span class="chip-stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</span>';
    btn.addEventListener('click', () => { sfx.click(); startLevel(i, save.nextVariant[i] || 0, 'campaign'); });
    els['room-map'].appendChild(btn);
  });
}

/* ---------- starting a puzzle (campaign, endless, or a screenshot) ---------- */
function startLevel(roomIdx, variant, mode, diffCount) {
  G.mode = mode || 'campaign';
  G.roomIdx = roomIdx; G.variant = variant;
  G.puzzle = SR.makePuzzle(roomIdx, variant, diffCount);
  G.score = 0; G.streak = 0; G.mistakes = 0;
  G.hintsLeft = 3; G.hintsUsed = 0;
  G.timeLeft = SR.timeFor(G.puzzle.diffs.length);
  G.paused = false; G.over = false;
  G.shuffleAnim = null; G.particles = []; G.wrongMarks = [];
  G.hintDiff = null; G.autoAdvanceAt = 0;
  els.overlay.hidden = true;
  const room = SR.ROOMS[roomIdx];
  els['room-name'].textContent = room.name;
  els['room-sub'].textContent = G.mode === 'endless'
    ? 'Endless · seed ' + variant + ' · kept by ' + room.keeper
    : 'Room ' + (roomIdx + 1) + ' of 10 · Puzzle ' + (variant * 10 + roomIdx + 1) +
      ' of 540 · ' + room.keeper;
  banner(room.name + ': ' + G.puzzle.diffs.length + ' lies are hiding. ' +
    'Click either picture — a wrong click shuffles two objects in both!');
  buildRoomMap();
  updateHud();
}
function nextLevel() {
  if (G.mode === 'endless') {
    startLevel(Math.floor(Math.random() * SR.ROOM_COUNT),
      Math.floor(Math.random() * 100000), 'endless', 10);
    return;
  }
  let room = G.roomIdx + 1, variant = G.variant;
  if (room >= SR.ROOM_COUNT) { room = 0; variant = (variant + 1) % SR.VARIANTS_PER_ROOM; }
  startLevel(room, variant, 'campaign');
}

/* ---------- marking a difference — or triggering the shuffle ---------- */
function markAt(x, y) {
  if (G.over || G.paused || G.shuffleAnim) return;
  const hit = G.puzzle.diffs.find((d) => !d.found &&
    SR.diffSpots(G.puzzle, d).some(([sx, sy]) => Math.hypot(sx - x, sy - y) <= d.r));
  if (hit) {
    hit.found = true;
    G.streak++;
    const pts = SR.scoreFind(G.streak - 1);
    G.score += pts;
    sfx.found(G.streak);
    for (const [sx, sy] of SR.diffSpots(G.puzzle, hit)) burst(sx, sy);
    const left = leftCount();
    banner('Found! ' + hit.desc + ' +' + pts + (left ? ' — ' + left + ' still hiding.' : ''), 'good');
    updateHud();
    if (left === 0) finishLevel(true);
    return;
  }
  const already = G.puzzle.diffs.some((d) => d.found &&
    SR.diffSpots(G.puzzle, d).some(([sx, sy]) => Math.hypot(sx - x, sy - y) <= d.r));
  if (already) { banner('Already found — that ring is yours. Keep hunting.'); return; }
  /* Wrong: the room shuffles. Two innocent objects trade places in BOTH
     pictures, the clock loses 5 seconds and the streak dies. */
  G.mistakes++; G.streak = 0;
  G.timeLeft = Math.max(0, G.timeLeft - 5);
  G.score = Math.max(0, G.score - 40);
  G.wrongMarks.push({ x, y, until: performance.now() + 700 });
  const pair = SR.shufflePair(G.puzzle, Math.random);
  sfx.wrong();
  if (pair) {
    G.shuffleAnim = { pair, t0: performance.now() };
    sfx.shuffle();
    banner('Wrong! The room shuffled — the ' + pair.a.kind + ' and the ' + pair.b.kind +
      ' swapped places in BOTH pictures. −5s', 'shuffle');
  } else {
    banner('Wrong! −5s, streak lost.', 'bad');
  }
  updateHud();
  if (G.timeLeft <= 0) finishLevel(false);
}
function burst(x, y) {
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 2.2;
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.8,
      life: 1, hue: [45, 130, 200, 330][i % 4] });
  }
}
function useHint() {
  if (G.over || G.paused || G.hintsLeft <= 0) return;
  const hiding = G.puzzle.diffs.filter((d) => !d.found);
  if (!hiding.length) return;
  G.hintsLeft--; G.hintsUsed++;
  G.score = Math.max(0, G.score - 150);
  G.hintDiff = hiding[Math.floor(Math.random() * hiding.length)];
  G.hintUntil = performance.now() + 2400;
  sfx.hint();
  banner('Hint: watch the pulsing ring — one lie hides inside it. −150', '');
  updateHud();
}
function finishLevel(won) {
  G.over = true;
  const found = foundCount(), total = G.puzzle.diffs.length;
  let stars = 0, bonus = 0;
  if (won) {
    bonus = Math.ceil(G.timeLeft) * 4;
    G.score += bonus;
    stars = SR.starsFor(G.mistakes, G.timeLeft, G.hintsUsed);
    if (G.mode === 'campaign') {
      save.stars[G.roomIdx] = Math.max(save.stars[G.roomIdx] || 0, stars);
      save.nextVariant[G.roomIdx] = (G.variant + 1) % SR.VARIANTS_PER_ROOM;
    }
    sfx.win();
  } else {
    G.revealUntil = performance.now() + 6000;
    sfx.lose();
  }
  if (G.score > save.best) save.best = G.score;
  persist();
  els['overlay-stars'].innerHTML = won
    ? '★'.repeat(stars) + '<span class="star-off">' + '★'.repeat(3 - stars) + '</span>'
    : '<span class="star-off">★★★</span>';
  els['overlay-title'].textContent = won
    ? SR.ROOMS[G.roomIdx].name + ' solved!'
    : 'Time! The room keeps its secrets.';
  els['overlay-body'].innerHTML = won
    ? 'All ' + total + ' lies found with ' + fmtTime(G.timeLeft) + ' to spare (time bonus +' +
      bonus + ').<br>Score <b>' + G.score.toLocaleString('en-US') + '</b> · shuffles caused: ' +
      G.mistakes + ' · hints: ' + G.hintsUsed + '<br><i>' + SR.ROOMS[G.roomIdx].keeper +
      ' nods approvingly.</i>'
    : 'You found ' + found + ' of ' + total + '. The pulsing rings show what was hiding.<br>' +
      'Score <b>' + G.score.toLocaleString('en-US') + '</b> · shuffles caused: ' + G.mistakes;
  $('btn-overlay-next').textContent = won ? 'Next puzzle ▶' : 'Try another room ▶';
  els.overlay.hidden = false;
  G.autoAdvanceAt = G.shotMode ? 0 : performance.now() + 6000;
  buildRoomMap();
  updateHud();
}

/* ---------- rendering both pictures ---------- */
const offscreens = { left: document.createElement('canvas'), right: document.createElement('canvas') };
for (const side of ['left', 'right']) { offscreens[side].width = 1120; offscreens[side].height = 840; }

function animPos(obj, now) {
  const anim = G.shuffleAnim;
  if (!anim || (obj !== anim.pair.a && obj !== anim.pair.b)) return [obj.x, obj.y];
  const t = Math.min(1, (now - anim.t0) / 650);
  const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const p = anim.pair;
  const from = obj === p.a ? [p.ax, p.ay] : [p.bx, p.by];
  const to = obj === p.a ? [p.bx, p.by] : [p.ax, p.ay];
  const lift = Math.sin(t * Math.PI) * 34;
  return [from[0] + (to[0] - from[0]) * ease, from[1] + (to[1] - from[1]) * ease - lift];
}
function drawPicture(side, now) {
  const off = offscreens[side], ctx = off.getContext('2d');
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  const puzzle = G.puzzle;
  puzzle.room.paint(ctx, SR.rng(SR.hashSeed(puzzle.roomIdx, 991)));
  const drawables = [];
  for (const obj of puzzle.objects) {
    const shown = side === 'left' ? obj : SR.changedObject(puzzle, obj);
    if (!shown) continue;
    const [x, y] = animPos(obj, now);
    const dx = shown.x - obj.x, dy = shown.y - obj.y;
    drawables.push({ obj: shown, x: x + dx, y: y + dy });
  }
  if (side === 'right') for (const a of puzzle.added) drawables.push({ obj: a, x: a.x, y: a.y });
  drawables.sort((p, q) => p.y - q.y);
  for (const d of drawables) SR.paintObject(ctx, d.obj, d.x, d.y);

  /* found rings on BOTH pictures */
  for (const diff of puzzle.diffs) {
    if (!diff.found) continue;
    for (const [sx, sy] of SR.diffSpots(puzzle, diff)) {
      ctx.strokeStyle = '#1e9e57'; ctx.lineWidth = 4;
      circ(ctx, sx, sy, diff.r * 0.82); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,248,234,0.9)'; ctx.lineWidth = 1.8;
      circ(ctx, sx, sy, diff.r * 0.82 + 3.4); ctx.stroke();
      ctx.fillStyle = '#1e9e57'; circ(ctx, sx + diff.r * 0.58, sy - diff.r * 0.58, 9); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      seg(ctx, sx + diff.r * 0.58 - 4, sy - diff.r * 0.58, sx + diff.r * 0.58 - 1, sy - diff.r * 0.58 + 3.4); ctx.stroke();
      seg(ctx, sx + diff.r * 0.58 - 1, sy - diff.r * 0.58 + 3.4, sx + diff.r * 0.58 + 4.6, sy - diff.r * 0.58 - 3.6); ctx.stroke();
    }
  }
  /* hint / reveal pulse */
  const pulsing = [];
  if (G.hintDiff && now < G.hintUntil) pulsing.push(G.hintDiff);
  if (now < G.revealUntil) pulsing.push(...puzzle.diffs.filter((d) => !d.found));
  for (const diff of pulsing) {
    for (const [sx, sy] of SR.diffSpots(puzzle, diff)) {
      const r = diff.r * (1.05 + 0.22 * Math.sin(now / 160));
      ctx.strokeStyle = 'rgba(192,57,43,0.95)'; ctx.lineWidth = 4;
      ctx.setLineDash([9, 7]); circ(ctx, sx, sy, r); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  /* wrong-click X marks */
  G.wrongMarks = G.wrongMarks.filter((m) => m.until > now);
  for (const m of G.wrongMarks) {
    ctx.strokeStyle = 'rgba(192,57,43,0.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    seg(ctx, m.x - 13, m.y - 13, m.x + 13, m.y + 13); ctx.stroke();
    seg(ctx, m.x + 13, m.y - 13, m.x - 13, m.y + 13); ctx.stroke();
  }
  /* celebration particles */
  for (const p of G.particles) {
    ctx.fillStyle = 'hsla(' + p.hue + ',85%,55%,' + Math.max(0, p.life) + ')';
    circ(ctx, p.x, p.y, 3.2 * p.life + 0.6); ctx.fill();
  }
  /* keyboard reticle, mirrored on both pictures */
  if (G.reticle.show && !G.over) {
    const { x, y } = G.reticle;
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2.6;
    circ(ctx, x, y, 17); ctx.stroke();
    seg(ctx, x - 25, y, x - 9, y); ctx.stroke(); seg(ctx, x + 9, y, x + 25, y); ctx.stroke();
    seg(ctx, x, y - 25, x, y - 9); ctx.stroke(); seg(ctx, x, y + 9, x, y + 25); ctx.stroke();
  }
  if (G.paused) {
    ctx.fillStyle = 'rgba(30,20,10,0.55)'; ctx.fillRect(0, 0, SR.W, SR.H);
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 40px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Paused', SR.W / 2, SR.H / 2);
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Press P or the Pause button to keep hunting', SR.W / 2, SR.H / 2 + 34);
  }
  /* blit to the visible canvas, then the zoom lens on top */
  const view = els[side === 'left' ? 'pic-left' : 'pic-right'];
  const vctx = view.getContext('2d');
  vctx.setTransform(1, 0, 0, 1, 0, 0);
  vctx.drawImage(off, 0, 0);
  if (G.zoom && G.mouse.side === side && G.mouse.x >= 0) {
    const mx = G.mouse.x * 2, my = G.mouse.y * 2, R = 150, zoom = 2.1;
    vctx.save();
    vctx.beginPath(); vctx.arc(mx, my, R, 0, Math.PI * 2); vctx.clip();
    vctx.drawImage(off, mx - R / zoom, my - R / zoom, 2 * R / zoom, 2 * R / zoom,
      mx - R, my - R, 2 * R, 2 * R);
    vctx.restore();
    vctx.strokeStyle = '#c9962e'; vctx.lineWidth = 7;
    vctx.beginPath(); vctx.arc(mx, my, R, 0, Math.PI * 2); vctx.stroke();
    vctx.strokeStyle = '#5d4037'; vctx.lineWidth = 2;
    vctx.beginPath(); vctx.arc(mx, my, R + 4, 0, Math.PI * 2); vctx.stroke();
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  if (!G.puzzle) return;
  if (G.shuffleAnim && now - G.shuffleAnim.t0 >= 650) {
    SR.applyShuffle(G.shuffleAnim.pair);
    G.shuffleAnim = null;
  }
  for (const p of G.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.life -= 0.022; }
  G.particles = G.particles.filter((p) => p.life > 0);
  if (!G.paused && !G.over && !G.shotMode && G.lastTick) {
    G.timeLeft -= (now - G.lastTick) / 1000;
    if (G.timeLeft <= 0) { G.timeLeft = 0; updateHud(); finishLevel(false); }
    else if (Math.ceil(G.timeLeft) !== Math.ceil(G.timeLeft + (now - G.lastTick) / 1000)) updateHud();
  }
  G.lastTick = now;
  if (G.autoAdvanceAt && now >= G.autoAdvanceAt) {
    G.autoAdvanceAt = 0;
    els['overlay-auto'].textContent = '';
    nextLevel();
  } else if (G.autoAdvanceAt) {
    els['overlay-auto'].textContent = 'Next puzzle in ' +
      Math.ceil((G.autoAdvanceAt - now) / 1000) + 's — or press Next / Replay.';
  }
  drawPicture('left', now);
  drawPicture('right', now);
}

/* ---------- input: mouse, touch, keyboard ---------- */
function canvasPos(evt, canvas) {
  const rect = canvas.getBoundingClientRect();
  return [(evt.clientX - rect.left) / rect.width * SR.W,
          (evt.clientY - rect.top) / rect.height * SR.H];
}
for (const [id, side] of [['pic-left', 'left'], ['pic-right', 'right']]) {
  const canvas = els[id];
  canvas.addEventListener('pointerdown', (evt) => {
    const [x, y] = canvasPos(evt, canvas);
    G.reticle.x = x; G.reticle.y = y;
    markAt(x, y);
  });
  canvas.addEventListener('pointermove', (evt) => {
    const [x, y] = canvasPos(evt, canvas);
    G.mouse = { x, y, side };
  });
  canvas.addEventListener('pointerleave', () => { G.mouse.x = -99; });
}
function togglePause() {
  if (G.over) return;
  G.paused = !G.paused;
  $('btn-pause').innerHTML = G.paused ? '▶ Resume' : '❚❚ Pause';
  $('btn-pause').classList.toggle('on', G.paused);
}
function toggleZoom() {
  G.zoom = !G.zoom;
  $('btn-zoom').classList.toggle('on', G.zoom);
  banner(G.zoom ? 'Zoom lens on — it follows your mouse over either picture.'
                : 'Zoom lens off.');
}
function toggleMute() {
  save.muted = !save.muted; persist();
  $('btn-mute').innerHTML = save.muted ? '🔇 Muted' : '🔊 Sound';
  $('btn-mute').classList.toggle('on', save.muted);
  if (!save.muted) sfx.click();
}
$('btn-hint').addEventListener('click', useHint);
$('btn-zoom').addEventListener('click', toggleZoom);
$('btn-pause').addEventListener('click', togglePause);
$('btn-mute').addEventListener('click', toggleMute);
$('btn-restart').addEventListener('click', () => { sfx.click(); startLevel(G.roomIdx, G.variant, G.mode, G.puzzle.diffs.length); });
$('btn-endless').addEventListener('click', () => {
  sfx.click();
  startLevel(Math.floor(Math.random() * SR.ROOM_COUNT),
    Math.floor(Math.random() * 100000), 'endless', 10);
});
$('btn-overlay-next').addEventListener('click', () => { sfx.click(); nextLevel(); });
$('btn-overlay-replay').addEventListener('click', () => {
  sfx.click(); startLevel(G.roomIdx, G.variant, G.mode, G.puzzle.diffs.length);
});
els.overlay.addEventListener('pointerenter', () => { G.autoAdvanceAt = 0; els['overlay-auto'].textContent = ''; });

document.addEventListener('keydown', (evt) => {
  const key = evt.key.toLowerCase();
  const step = evt.shiftKey ? 26 : 11;
  if (key.startsWith('arrow')) {
    evt.preventDefault();
    G.reticle.show = true;
    if (key === 'arrowleft') G.reticle.x = Math.max(8, G.reticle.x - step);
    if (key === 'arrowright') G.reticle.x = Math.min(SR.W - 8, G.reticle.x + step);
    if (key === 'arrowup') G.reticle.y = Math.max(8, G.reticle.y - step);
    if (key === 'arrowdown') G.reticle.y = Math.min(SR.H - 8, G.reticle.y + step);
  } else if (key === 'enter' || key === ' ') {
    evt.preventDefault();
    G.reticle.show = true;
    markAt(G.reticle.x, G.reticle.y);
  } else if (key === 'h') useHint();
  else if (key === 'z') toggleZoom();
  else if (key === 'p') togglePause();
  else if (key === 'm') toggleMute();
  else if (key === 'r') startLevel(G.roomIdx, G.variant, G.mode, G.puzzle.diffs.length);
  else if (key === 'n') nextLevel();
  else if (/^[0-9]$/.test(key)) {
    const room = (parseInt(key, 10) + 9) % 10;
    startLevel(room, save.nextVariant[room] || 0, 'campaign');
  }
});

/* ---------- screenshot staging (?shot=1..4) ----------
   Real mid-game states: some lies ringed, several still hiding, the
   counter shouting how many remain. Default load needs no parameter. */
const SHOTS = {
  1: { room: 0, variant: 0, diffs: 7, prefound: 3, score: 1250, streak: 3, time: 142, hints: 2, mistakes: 1,
       msg: 'Found! A plant appeared from nowhere. +150 — 4 still hiding, and a wrong click shuffles the room!' },
  2: { room: 1, variant: 20, diffs: 8, prefound: 4, score: 1875, streak: 4, time: 118, hints: 2, mistakes: 1,
       msg: 'Found! The wheel grew stripes. +175 — 4 still hiding somewhere around the harbour.' },
  3: { room: 2, variant: 5, diffs: 7, prefound: 2, score: 640, streak: 2, time: 154, hints: 2, mistakes: 0,
       hint: true, zoomAt: [322, 322], /* lens over telescope, lantern and egg */
       msg: 'Hint: watch the pulsing ring — one lie hides inside it. Zoom lens on. −150' },
  4: { room: 5, variant: 33, diffs: 9, prefound: 5, score: 2640, streak: 0, time: 96, hints: 1, mistakes: 2,
       msg: 'Wrong! The room shuffled — the cat and the barrel swapped places in BOTH pictures. −5s' }
};
function stageShot(n) {
  const cfg = SHOTS[n];
  if (!cfg) return false;
  G.shotMode = true;
  startLevel(cfg.room, cfg.variant, 'campaign', cfg.diffs);
  const order = G.puzzle.diffs.map((d, i) => i)
    .sort((a, b) => (a * 37 % 11) - (b * 37 % 11));
  order.slice(0, cfg.prefound).forEach((i) => { G.puzzle.diffs[i].found = true; });
  G.score = cfg.score; G.streak = cfg.streak; G.timeLeft = cfg.time;
  G.hintsLeft = cfg.hints; G.mistakes = cfg.mistakes;
  if (cfg.hint) {
    G.hintDiff = G.puzzle.diffs.find((d) => !d.found);
    G.hintUntil = performance.now() + 60000;
    G.zoom = true; $('btn-zoom').classList.add('on');
    G.mouse = { x: cfg.zoomAt[0], y: cfg.zoomAt[1], side: 'right' };
  }
  banner(cfg.msg, n === 4 ? 'shuffle' : 'good');
  updateHud();
  return true;
}

/* ---------- auto-start: straight into gameplay ---------- */
if (save.muted) { $('btn-mute').innerHTML = '🔇 Muted'; $('btn-mute').classList.add('on'); }
const shotParam = new URLSearchParams(location.search).get('shot');
if (!stageShot(parseInt(shotParam, 10))) startLevel(0, save.nextVariant[0] || 0, 'campaign');
requestAnimationFrame(frame);
