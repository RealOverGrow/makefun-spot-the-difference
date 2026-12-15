'use strict';
/* The Shuffling Rooms — scenes.js
   Every picture is painted in code: 10 room backgrounds plus 52 kinds of
   objects (cups, cats, boats, telescopes...) placed from per-room tables.
   No images, no assets, no network. A picture is 560x420 logical units. */
window.SR = window.SR || {};
SR.W = 560; SR.H = 420;

/* ---------- small canvas helpers ---------- */
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function ell(ctx, x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); }
function tri(ctx, x1, y1, x2, y2, x3, y3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
}
function poly(ctx, pts) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}
function seg(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
/* Lighten/darken a #rrggbb colour by factor f (0..2). */
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return 'rgb(' + ch(n >> 16) + ',' + ch((n >> 8) & 255) + ',' + ch(n & 255) + ')';
}
function ink(ctx) { ctx.strokeStyle = 'rgba(43,33,24,0.55)'; ctx.lineWidth = 1.6; ctx.stroke(); }
SR.shade = shade;

/* ---------- object painters ----------
   Each painter draws one object centred on (0,0), roughly 40 units wide,
   in the object's main colour o.c with accent o.c2. The generator may flip,
   rotate, recolour, resize, stripe (o.pat) or relabel (o.label) any of them,
   and countable kinds draw o.n mini copies (the "count" lie). */
const PAINTERS = {
  cup(ctx, o) {
    ctx.fillStyle = shade(o.c, 0.8); ell(ctx, 0, 15, 17, 4.5); ctx.fill();
    ctx.fillStyle = o.c; poly(ctx, [[-13, -9], [13, -9], [10, 13], [-10, 13]]); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#5a3a22'; ell(ctx, 0, -9, 13, 3.6); ctx.fill();
    ctx.strokeStyle = shade(o.c, 0.75); ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(16, 2, 6.5, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = o.c2; circ(ctx, -3, 2, 3.4); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
    seg(ctx, -5, -16, -3, -21); ctx.stroke(); seg(ctx, 4, -16, 6, -21); ctx.stroke();
  },
  teapot(ctx, o) {
    ctx.fillStyle = o.c; ell(ctx, 0, 4, 19, 14); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 1.15); ell(ctx, 0, -9, 10, 4.5); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2; circ(ctx, 0, -14, 3.6); ctx.fill();
    ctx.fillStyle = shade(o.c, 0.85);
    poly(ctx, [[16, -2], [30, -12], [31, -6], [18, 5]]); ctx.fill(); ink(ctx);
    ctx.strokeStyle = shade(o.c, 0.7); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-19, 2, 8, 1.9, 4.4); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ell(ctx, -7, -1, 5, 8, 0.4); ctx.fill();
  },
  chair(ctx, o) {
    ctx.fillStyle = o.c;
    rr(ctx, -16, -23, 6, 32, 3); ctx.fill(); rr(ctx, 10, -23, 6, 32, 3); ctx.fill();
    rr(ctx, -16, -23, 32, 8, 3.4); ctx.fill();
    rr(ctx, -16, -10, 32, 6.4, 3); ctx.fill();
    ctx.fillStyle = o.c2; rr(ctx, -19, 6, 38, 8, 3.4); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 0.8);
    rr(ctx, -16, 13, 5.4, 12, 2.4); ctx.fill(); rr(ctx, 11, 13, 5.4, 12, 2.4); ctx.fill();
    ctx.fillStyle = shade(o.c2, 1.2); circ(ctx, 0, -19, 2.6); ctx.fill();
  },
  lamp(ctx, o) {
    ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 3.4; seg(ctx, 0, -2, 0, 20); ctx.stroke();
    ctx.fillStyle = '#4a3826'; ell(ctx, 0, 21, 12, 3.4); ctx.fill();
    const g = ctx.createRadialGradient(0, -12, 2, 0, -12, 30);
    g.addColorStop(0, 'rgba(255,224,150,0.85)'); g.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = g; circ(ctx, 0, -12, 30); ctx.fill();
    ctx.fillStyle = o.c; poly(ctx, [[-9, -24], [9, -24], [17, -4], [-17, -4]]); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2; rr(ctx, -17, -7, 34, 3.6, 1.8); ctx.fill();
  },
  plant(ctx, o) {
    ctx.fillStyle = o.c2; poly(ctx, [[-11, 4], [11, 4], [8, 21], [-8, 21]]); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c2, 1.15); rr(ctx, -12, 0, 24, 6, 2); ctx.fill();
    ctx.fillStyle = o.c;
    for (const [x, y, r, a] of [[-11, -8, 9, -0.7], [0, -16, 10, 0], [11, -8, 9, 0.7], [-6, -3, 7, -0.3], [7, -3, 7, 0.3]]) {
      ell(ctx, x, y, r * 0.55, r, a); ctx.fill();
    }
    ctx.fillStyle = shade(o.c, 1.25); circ(ctx, 0, -13, 3); ctx.fill();
  },
  book(ctx, o) {
    ctx.fillStyle = o.c; rr(ctx, -13, -18, 26, 36, 3); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 0.7); rr(ctx, -13, -18, 6, 36, 3); ctx.fill();
    ctx.fillStyle = '#fff6dd'; rr(ctx, -4, -12, 14, 15, 2); ctx.fill();
    ctx.fillStyle = o.c2; circ(ctx, 3, -4.5, 4); ctx.fill();
    ctx.fillStyle = '#fff6dd';
    ctx.font = 'bold 8.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(o.label || 'TALES', 3, 13);
  },
  clock(ctx, o) {
    ctx.fillStyle = o.c; circ(ctx, 0, 0, 19); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#fff8ea'; circ(ctx, 0, 0, 15.5); ctx.fill();
    ctx.fillStyle = '#2b2118';
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      circ(ctx, Math.sin(a) * 12.6, -Math.cos(a) * 12.6, i % 3 ? 0.9 : 1.7); ctx.fill();
    }
    ctx.strokeStyle = '#2b2118'; ctx.lineCap = 'round';
    ctx.lineWidth = 3; seg(ctx, 0, 0, 6, -7); ctx.stroke();
    ctx.lineWidth = 2.2; seg(ctx, 0, 0, -2, -11); ctx.stroke();
    ctx.fillStyle = o.c2; circ(ctx, 0, 0, 2.4); ctx.fill();
  },
  cat(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-13, 14); ctx.quadraticCurveTo(-26, 8, -22, -8); ctx.stroke();
    ctx.fillStyle = o.c; ell(ctx, 0, 8, 15, 12); ctx.fill(); ink(ctx);
    circ(ctx, 8, -8, 10.5); ctx.fill(); ink(ctx);
    tri(ctx, 0, -15, 2, -24, 8, -17); ctx.fill();
    tri(ctx, 11, -17, 17, -24, 18, -14); ctx.fill();
    ctx.fillStyle = o.c2;
    tri(ctx, 2.5, -17, 3.5, -21.5, 6.5, -17.5); ctx.fill();
    tri(ctx, 13, -17.5, 16, -21.5, 16.5, -16); ctx.fill();
    ctx.fillStyle = '#2b2118'; circ(ctx, 5, -9, 1.7); ctx.fill(); circ(ctx, 12, -9, 1.7); ctx.fill();
    ctx.fillStyle = '#e88ca0'; tri(ctx, 7.4, -5.4, 9.6, -5.4, 8.5, -3.6); ctx.fill();
    ctx.strokeStyle = 'rgba(43,33,24,0.6)'; ctx.lineWidth = 1.1;
    seg(ctx, 14, -5, 21, -6); ctx.stroke(); seg(ctx, 14, -3, 21, -1.6); ctx.stroke();
    ctx.fillStyle = shade(o.c, 1.2); ell(ctx, 6, 18, 9, 3.4); ctx.fill();
  },
  dog(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, 2); ctx.quadraticCurveTo(-26, -4, -24, -14); ctx.stroke();
    ctx.fillStyle = o.c; ell(ctx, -2, 6, 17, 11); ctx.fill(); ink(ctx);
    circ(ctx, 14, -6, 10); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 0.72); ell(ctx, 9, -9, 4.6, 9, 0.35); ctx.fill();
    ctx.fillStyle = shade(o.c, 1.18); ell(ctx, 20, -2, 7, 5); ctx.fill();
    ctx.fillStyle = '#2b2118'; circ(ctx, 26, -4, 2.4); ctx.fill(); circ(ctx, 15, -9, 1.8); ctx.fill();
    ctx.fillStyle = o.c2; rr(ctx, 5, 1, 13, 4.6, 2.3); ctx.fill();
    ctx.fillStyle = shade(o.c, 0.85);
    rr(ctx, -14, 13, 5.4, 10, 2.4); ctx.fill(); rr(ctx, 6, 13, 5.4, 10, 2.4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ell(ctx, -6, 3, 6, 4.4, -0.3); ctx.fill();
  },
  bird(ctx, o) {
    ctx.fillStyle = o.c; ell(ctx, 0, 4, 15, 11, -0.25); ctx.fill(); ink(ctx);
    circ(ctx, 12, -7, 8); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 0.75); ell(ctx, -3, 3, 10, 6, -0.5); ctx.fill();
    ctx.fillStyle = '#f2a03d'; tri(ctx, 19, -9, 29, -6, 19, -3.4); ctx.fill();
    ctx.fillStyle = '#2b2118'; circ(ctx, 14, -9, 1.8); ctx.fill();
    ctx.fillStyle = o.c2; tri(ctx, -13, 0, -27, -7, -24, 6); ctx.fill(); ink(ctx);
    ctx.fillStyle = 'rgba(255,248,234,0.85)'; ell(ctx, 5, 9, 8, 5.4, -0.3); ctx.fill();
    ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 1.8;
    seg(ctx, -2, 14, -2, 20); ctx.stroke(); seg(ctx, 5, 14, 5, 20); ctx.stroke();
  },
  fish(ctx, o) {
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.moveTo(-16, 0);
    ctx.quadraticCurveTo(-4, -13, 12, -6); ctx.quadraticCurveTo(20, 0, 12, 6);
    ctx.quadraticCurveTo(-4, 13, -16, 0); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2; tri(ctx, -14, 0, -26, -10, -26, 10); ctx.fill(); ink(ctx);
    tri(ctx, -2, -9, 5, -17, 9, -7); ctx.fill();
    ctx.fillStyle = '#fff'; circ(ctx, 11, -2.4, 3.2); ctx.fill();
    ctx.fillStyle = '#2b2118'; circ(ctx, 11.8, -2.4, 1.7); ctx.fill();
    ctx.strokeStyle = shade(o.c, 0.65); ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(5, 0, 7, -1, 1); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ell(ctx, -4, 4, 7, 3.4, 0.2); ctx.fill();
  },
  boat(ctx, o) {
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3; seg(ctx, 0, -26, 0, 8); ctx.stroke();
    ctx.fillStyle = '#fff6dd'; tri(ctx, 2, -25, 2, 4, 20, 4); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2; tri(ctx, -2, -20, -2, 4, -15, 4); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c; poly(ctx, [[-24, 8], [24, 8], [16, 20], [-16, 20]]); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 1.25); rr(ctx, -24, 6, 48, 4.4, 2); ctx.fill();
    ctx.fillStyle = '#e4572e'; tri(ctx, 0, -26, 11, -22.6, 0, -19.4); ctx.fill();
  },
  tree(ctx, o) {
    ctx.fillStyle = '#6d4a26'; poly(ctx, [[-4, 22], [4, 22], [2.4, 2], [-2.4, 2]]); ctx.fill();
    ctx.fillStyle = o.c;
    circ(ctx, 0, -12, 15); ctx.fill(); circ(ctx, -12, -2, 11); ctx.fill(); circ(ctx, 12, -2, 11); ctx.fill();
    ctx.fillStyle = shade(o.c, 1.22); circ(ctx, -5, -16, 7); ctx.fill();
    ctx.fillStyle = o.c2;
    for (const [x, y] of [[-9, -8], [6, -18], [11, -4], [-2, -2], [3, -10]]) { circ(ctx, x, y, 2.6); ctx.fill(); }
  },
  flower(ctx, o) {
    ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(2, 8, 0, -2); ctx.stroke();
    ctx.fillStyle = '#3f9e63'; ell(ctx, -7, 12, 7, 3.4, -0.6); ctx.fill(); ell(ctx, 7, 16, 7, 3.4, 0.6); ctx.fill();
    ctx.fillStyle = o.c;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ell(ctx, Math.cos(a) * 8.5, -11 + Math.sin(a) * 8.5, 6.4, 4.4, a); ctx.fill();
    }
    ctx.fillStyle = o.c2; circ(ctx, 0, -11, 5); ctx.fill(); ink(ctx);
  },
  mushroom(ctx, o) {
    ctx.fillStyle = '#f3e3c2'; poly(ctx, [[-6, 2], [6, 2], [8, 20], [-8, 20]]); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.arc(0, 3, 19, Math.PI, 0); ctx.quadraticCurveTo(0, 8, -19, 3); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#fff8ea';
    for (const [x, y, r] of [[-9, -7, 3.4], [2, -12, 4.2], [11, -5, 2.8], [-2, -4, 2.2]]) { circ(ctx, x, y, r); ctx.fill(); }
    ctx.fillStyle = o.c2; ell(ctx, 0, 20, 12, 2.8); ctx.fill();
  },
  telescope(ctx, o) {
    ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    seg(ctx, -2, 2, -13, 22); ctx.stroke(); seg(ctx, -2, 2, 4, 22); ctx.stroke(); seg(ctx, -2, 2, 14, 20); ctx.stroke();
    ctx.save(); ctx.translate(2, -6); ctx.rotate(-0.62);
    ctx.fillStyle = o.c; rr(ctx, -22, -6.5, 40, 13, 5); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2; rr(ctx, 12, -8, 9, 16, 3); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#bfe3f2'; ell(ctx, 20.5, 0, 2.6, 6.4); ctx.fill();
    ctx.fillStyle = shade(o.c, 0.7); rr(ctx, -26, -4, 6, 8, 2); ctx.fill();
    ctx.restore();
  },
  star(ctx, o) {
    ctx.fillStyle = o.c;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8 : 19;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2; circ(ctx, 0, 0, 4); ctx.fill();
  },
  moon(ctx, o) {
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.arc(0, 0, 18, Math.PI * 0.32, Math.PI * 1.68);
    ctx.quadraticCurveTo(14, 0, Math.cos(Math.PI * 0.32) * 18, Math.sin(Math.PI * 0.32) * 18);
    ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2; circ(ctx, -8, -7, 3); ctx.fill(); circ(ctx, -11, 5, 2.2); ctx.fill();
  },
  cake(ctx, o) {
    ctx.fillStyle = shade(o.c, 0.8); ell(ctx, 0, 18, 21, 4.6); ctx.fill();
    ctx.fillStyle = o.c; rr(ctx, -18, 2, 36, 15, 3); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#fff6dd'; rr(ctx, -14, -11, 28, 14, 3); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2;
    for (const x of [-14, -7, 0, 7, 14]) { circ(ctx, x, 3.4, 3.6); ctx.fill(); }
    ctx.strokeStyle = '#f2a03d'; ctx.lineWidth = 2.6; seg(ctx, 0, -11, 0, -19); ctx.stroke();
    ctx.fillStyle = '#ffd34d'; ell(ctx, 0, -22.4, 3, 4.6); ctx.fill();
    ctx.fillStyle = '#e4572e'; circ(ctx, -9, -13.4, 3); ctx.fill(); circ(ctx, 9, -13.4, 3); ctx.fill();
  },
  bread(ctx, o) {
    ctx.fillStyle = o.c; ell(ctx, 0, 4, 21, 13); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 1.18); ell(ctx, -3, -2, 15, 8, -0.12); ctx.fill();
    ctx.strokeStyle = shade(o.c, 0.68); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (const x of [-11, 0, 11]) { seg(ctx, x - 3.4, -7, x + 3.4, -1); ctx.stroke(); }
    ctx.fillStyle = o.c2; ell(ctx, 0, 16.4, 17, 3); ctx.fill();
  },
  umbrella(ctx, o) {
    ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 16);
    ctx.quadraticCurveTo(0, 23, 7, 21); ctx.stroke();
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.arc(0, 2, 23, Math.PI, 0);
    for (let i = 0; i < 4; i++) ctx.arc(17.25 - i * 11.5, 2, 5.75, 0, Math.PI, false);
    ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2;
    ctx.beginPath(); ctx.moveTo(0, -21); ctx.quadraticCurveTo(9, -10, 11.5, 2);
    ctx.quadraticCurveTo(5.75, -3, 0, 2); ctx.quadraticCurveTo(-5.75, -3, -11.5, 2);
    ctx.quadraticCurveTo(-9, -10, 0, -21); ctx.fill();
    ctx.fillStyle = '#4a3826'; circ(ctx, 0, -23, 2.6); ctx.fill();
  },
  ball(ctx, o) {
    ctx.fillStyle = o.c; circ(ctx, 0, 0, 18); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2;
    ctx.beginPath(); ctx.arc(0, 0, 18, -0.5, 0.9); ctx.quadraticCurveTo(2, 0, Math.cos(-0.5) * 18, Math.sin(-0.5) * 18); ctx.fill();
    ctx.strokeStyle = 'rgba(43,33,24,0.5)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, 0, 18, 2.4, 3.9); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ell(ctx, -7, -8, 5.4, 3.4, -0.6); ctx.fill();
  },
  hat(ctx, o) {
    ctx.fillStyle = o.c; ell(ctx, 0, 10, 24, 6.4); ctx.fill(); ink(ctx);
    ctx.beginPath(); ctx.moveTo(-13, 10); ctx.quadraticCurveTo(-12, -16, 0, -17);
    ctx.quadraticCurveTo(12, -16, 13, 10); ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2; rr(ctx, -13.4, 3, 26.8, 6, 2.6); ctx.fill();
    ctx.fillStyle = '#ffd34d'; circ(ctx, 8, 6, 3); ctx.fill();
  },
  bottle(ctx, o) {
    ctx.fillStyle = o.c;
    poly(ctx, [[-4, -20], [4, -20], [4, -9], [11, -1], [11, 19], [-11, 19], [-11, -1], [-4, -9]]);
    ctx.fill(); ink(ctx);
    ctx.fillStyle = '#c9962e'; rr(ctx, -4.6, -24, 9.2, 5, 1.6); ctx.fill();
    ctx.fillStyle = '#fff6dd'; rr(ctx, -8.4, 1, 16.8, 12, 2); ctx.fill();
    ctx.fillStyle = o.c2; ctx.font = 'bold 8px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(o.label || 'No.9', 0, 10.4);
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; rr(ctx, -8.6, -6, 3.6, 22, 1.8); ctx.fill();
  },
  candle(ctx, o) {
    const g = ctx.createRadialGradient(0, -16, 1, 0, -16, 24);
    g.addColorStop(0, 'rgba(255,205,90,0.8)'); g.addColorStop(1, 'rgba(255,205,90,0)');
    ctx.fillStyle = g; circ(ctx, 0, -16, 24); ctx.fill();
    ctx.fillStyle = o.c; rr(ctx, -8, -6, 16, 27, 3); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 1.18); ell(ctx, 0, -6, 8, 3); ctx.fill();
    ctx.fillStyle = o.c2; rr(ctx, -8, 8, 16, 4.6, 2); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ell(ctx, 0, -15, 3.6, 6.4); ctx.fill();
    ctx.fillStyle = '#f2822e'; ell(ctx, 0, -12.6, 1.9, 3.6); ctx.fill();
  },
  balloon(ctx, o) {
    ctx.strokeStyle = 'rgba(43,33,24,0.65)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 13); ctx.quadraticCurveTo(6, 20, -2, 27); ctx.stroke();
    ctx.fillStyle = o.c; ell(ctx, 0, -4, 15.5, 18); ctx.fill(); ink(ctx);
    tri(ctx, -3.4, 13, 3.4, 13, 0, 17.4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ell(ctx, -6, -12, 4.6, 7.4, 0.4); ctx.fill();
    ctx.fillStyle = o.c2; circ(ctx, 5, 2, 3.2); ctx.fill(); circ(ctx, -6, 6, 2.4); ctx.fill();
  },
  kite(ctx, o) {
    ctx.strokeStyle = 'rgba(43,33,24,0.6)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 16); ctx.quadraticCurveTo(-8, 24, -3, 31); ctx.stroke();
    ctx.fillStyle = o.c; poly(ctx, [[0, -22], [16, -2], [0, 17], [-16, -2]]); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2; poly(ctx, [[0, -22], [16, -2], [0, -2]]); ctx.fill();
    poly(ctx, [[0, 17], [-16, -2], [0, -2]]); ctx.fill();
    ctx.strokeStyle = 'rgba(43,33,24,0.45)'; seg(ctx, 0, -22, 0, 17); ctx.stroke(); seg(ctx, -16, -2, 16, -2); ctx.stroke();
  },
  shell(ctx, o) {
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.moveTo(0, 16);
    ctx.quadraticCurveTo(-22, 8, -17, -10); ctx.quadraticCurveTo(-8, -22, 4, -19);
    ctx.quadraticCurveTo(20, -14, 17, 2); ctx.quadraticCurveTo(12, 14, 0, 16); ctx.fill(); ink(ctx);
    ctx.strokeStyle = shade(o.c, 0.68); ctx.lineWidth = 2.2;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      seg(ctx, 0, 15, Math.sin(a) * 17, 15 - Math.cos(a) * 30); ctx.stroke();
    }
    ctx.fillStyle = o.c2; circ(ctx, 0, 14, 3.6); ctx.fill();
  },
  crab(ctx, o) {
    ctx.strokeStyle = shade(o.c, 0.8); ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      seg(ctx, s * 12, 6 + i * 3, s * (21 + i * 2), 12 + i * 4); ctx.stroke();
    }
    ctx.fillStyle = o.c; ell(ctx, 0, 4, 16, 11); ctx.fill(); ink(ctx);
    circ(ctx, -19, -8, 7.4); ctx.fill(); ink(ctx); circ(ctx, 19, -8, 7.4); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 0.72);
    tri(ctx, -19, -15, -13, -9, -20, -6); ctx.fill(); tri(ctx, 19, -15, 13, -9, 20, -6); ctx.fill();
    ctx.strokeStyle = shade(o.c, 0.8); ctx.lineWidth = 2.6;
    seg(ctx, -5, -5, -6, -13); ctx.stroke(); seg(ctx, 5, -5, 6, -13); ctx.stroke();
    ctx.fillStyle = '#2b2118'; circ(ctx, -6, -14.4, 2.6); ctx.fill(); circ(ctx, 6, -14.4, 2.6); ctx.fill();
    ctx.fillStyle = o.c2; ell(ctx, 0, 8, 8, 4); ctx.fill();
  },
  lantern(ctx, o) {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
    g.addColorStop(0, 'rgba(255,214,120,0.75)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g; circ(ctx, 0, 0, 30); ctx.fill();
    ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -19, 5, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#4a3826'; rr(ctx, -9, -16, 18, 4.6, 2); ctx.fill(); rr(ctx, -9, 13, 18, 4.6, 2); ctx.fill();
    ctx.fillStyle = o.c; rr(ctx, -12, -12, 24, 26, 7); ctx.fill(); ink(ctx);
    ctx.strokeStyle = shade(o.c, 0.62); ctx.lineWidth = 1.8;
    for (const x of [-6, 0, 6]) { seg(ctx, x, -12, x, 14); ctx.stroke(); }
    ctx.fillStyle = '#ffe9a8'; ell(ctx, 0, 1, 5, 7.4); ctx.fill();
    ctx.fillStyle = o.c2; tri(ctx, -4, 18, 4, 18, 0, 26); ctx.fill();
  },
  sign(ctx, o) {
    ctx.fillStyle = '#6d4a26'; rr(ctx, -3, 2, 6, 21, 2); ctx.fill();
    ctx.fillStyle = o.c; rr(ctx, -23, -17, 46, 24, 4); ctx.fill(); ink(ctx);
    ctx.strokeStyle = o.c2; ctx.lineWidth = 2; rr(ctx, -20, -14, 40, 18, 3); ctx.stroke();
    ctx.fillStyle = o.c2; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(o.label || 'OPEN', 0, -1.4);
    ctx.fillStyle = '#4a3826'; circ(ctx, -19, -13, 1.7); ctx.fill(); circ(ctx, 19, -13, 1.7); ctx.fill();
  },
  barrel(ctx, o) {
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.moveTo(-13, -18); ctx.quadraticCurveTo(-19, 0, -13, 18);
    ctx.lineTo(13, 18); ctx.quadraticCurveTo(19, 0, 13, -18); ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 1.16); ell(ctx, 0, -18, 13, 4); ctx.fill(); ink(ctx);
    ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 3.4;
    seg(ctx, -16.4, -9, 16.4, -9); ctx.stroke(); seg(ctx, -16.4, 9, 16.4, 9); ctx.stroke();
    ctx.strokeStyle = shade(o.c, 0.7); ctx.lineWidth = 1.8;
    seg(ctx, -6, -17, -7.6, 17); ctx.stroke(); seg(ctx, 6, -17, 7.6, 17); ctx.stroke();
    ctx.fillStyle = o.c2; circ(ctx, 0, 0, 3.4); ctx.fill();
  },
  crate(ctx, o) {
    ctx.fillStyle = o.c; rr(ctx, -18, -16, 36, 33, 2); ctx.fill(); ink(ctx);
    ctx.strokeStyle = shade(o.c, 0.66); ctx.lineWidth = 3;
    rr(ctx, -18, -16, 36, 33, 2); ctx.stroke();
    seg(ctx, -18, -16, 18, 17); ctx.stroke(); seg(ctx, 18, -16, -18, 17); ctx.stroke();
    ctx.fillStyle = o.c2; rr(ctx, -10, -6, 20, 11, 2); ctx.fill();
    ctx.fillStyle = '#2b2118'; ctx.font = 'bold 8px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(o.label || 'FRAGILE', 0, 2.6);
  },
  guitar(ctx, o) {
    ctx.save(); ctx.rotate(0.5);
    ctx.fillStyle = '#6d4a26'; rr(ctx, 8, -3.4, 26, 6.8, 3); ctx.fill();
    ctx.fillStyle = o.c; circ(ctx, -8, 6, 13.4); ctx.fill(); ink(ctx); circ(ctx, 2, -2, 10); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#2b2118'; circ(ctx, -3, 2, 5); ctx.fill();
    ctx.fillStyle = o.c2; rr(ctx, -14, 12, 13, 4, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,234,0.8)'; ctx.lineWidth = 1;
    seg(ctx, -12, 13, 33, -1.6); ctx.stroke(); seg(ctx, -12, 15, 33, 1.6); ctx.stroke();
    ctx.restore();
  },
  plate(ctx, o) {
    ctx.fillStyle = o.c; ell(ctx, 0, 6, 21, 8.4); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#fff8ea'; ell(ctx, 0, 4.6, 16, 6); ctx.fill();
    ctx.fillStyle = o.c2; ell(ctx, -4, 1, 8.4, 5.4); ctx.fill();
    ctx.fillStyle = shade(o.c2, 1.25); circ(ctx, 6, -1.4, 4.4); ctx.fill(); circ(ctx, -11, -0.6, 3.4); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
    seg(ctx, -3, -9, -1, -14); ctx.stroke(); seg(ctx, 5, -9, 7, -14); ctx.stroke();
  },
  key(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = 5; ctx.lineCap = 'round';
    circ(ctx, -12, 0, 9); ctx.stroke();
    seg(ctx, -4, 0, 20, 0); ctx.stroke();
    seg(ctx, 13, 0, 13, 9); ctx.stroke(); seg(ctx, 20, 0, 20, 12); ctx.stroke();
    ctx.fillStyle = o.c2; circ(ctx, -12, 0, 3.4); ctx.fill();
  },
  butterfly(ctx, o) {
    ctx.fillStyle = o.c;
    ell(ctx, -11, -8, 11, 7.4, -0.6); ctx.fill(); ink(ctx);
    ell(ctx, 11, -8, 11, 7.4, 0.6); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2;
    ell(ctx, -9, 7, 8.4, 5.8, 0.5); ctx.fill(); ell(ctx, 9, 7, 8.4, 5.8, -0.5); ctx.fill();
    ctx.fillStyle = 'rgba(255,248,234,0.9)';
    circ(ctx, -12, -9, 2.8); ctx.fill(); circ(ctx, 12, -9, 2.8); ctx.fill();
    ctx.fillStyle = '#2b2118'; ell(ctx, 0, 0, 3.2, 12); ctx.fill(); circ(ctx, 0, -13, 3.6); ctx.fill();
    ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -15); ctx.quadraticCurveTo(-8, -24, -12, -22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -15); ctx.quadraticCurveTo(8, -24, 12, -22); ctx.stroke();
  },
  apple(ctx, o) {
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(-16, -16, -15, 2); ctx.quadraticCurveTo(-14, 17, -5, 18);
    ctx.quadraticCurveTo(0, 15, 5, 18); ctx.quadraticCurveTo(14, 17, 15, 2);
    ctx.quadraticCurveTo(16, -16, 0, -8); ctx.fill(); ink(ctx);
    ctx.strokeStyle = '#6d4a26'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(1, -16, 5, -19); ctx.stroke();
    ctx.fillStyle = o.c2; ell(ctx, 10, -15, 7, 3.6, -0.5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ell(ctx, -7, -2, 3.6, 7, 0.3); ctx.fill();
  },
  lighthouse(ctx, o) {
    ctx.fillStyle = o.c; poly(ctx, [[-11, 22], [11, 22], [7.4, -12], [-7.4, -12]]); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2;
    poly(ctx, [[-9.6, 8], [9.6, 8], [8.6, -1], [-8.6, -1]]); ctx.fill();
    poly(ctx, [[-8, -8], [8, -8], [7.4, -12], [-7.4, -12]]); ctx.fill();
    ctx.fillStyle = '#2b2118'; rr(ctx, -3, 13, 6, 9, 2.6); ctx.fill();
    ctx.fillStyle = '#ffd34d'; rr(ctx, -6.4, -21, 12.8, 9.4, 2); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#2b2118'; tri(ctx, -9, -21, 9, -21, 0, -29); ctx.fill();
    const g = ctx.createRadialGradient(0, -16, 1, 0, -16, 26);
    g.addColorStop(0, 'rgba(255,220,120,0.65)'); g.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = g; circ(ctx, 0, -16, 26); ctx.fill();
  },
  train(ctx, o) {
    ctx.fillStyle = o.c; rr(ctx, -26, -12, 44, 22, 5); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 0.75); rr(ctx, -26, -17, 44, 7, 3.4); ctx.fill();
    ctx.fillStyle = '#bfe3f2';
    for (const x of [-20, -8, 4]) { rr(ctx, x, -8, 9, 9, 2); ctx.fill(); }
    ctx.fillStyle = o.c2; rr(ctx, 18, -6, 9, 16, 3); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#ffd34d'; circ(ctx, 24, 0, 2.8); ctx.fill();
    ctx.fillStyle = '#2b2118'; circ(ctx, -16, 14, 6); ctx.fill(); circ(ctx, 2, 14, 6); ctx.fill(); circ(ctx, 19, 14, 5); ctx.fill();
    ctx.fillStyle = '#8a7355'; circ(ctx, -16, 14, 2.4); ctx.fill(); circ(ctx, 2, 14, 2.4); ctx.fill();
  },
  anchor(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
    circ(ctx, 0, -16, 5.4); ctx.stroke();
    seg(ctx, 0, -11, 0, 17); ctx.stroke(); seg(ctx, -11, -4, 11, -4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 2, 16, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.fillStyle = o.c;
    tri(ctx, -17, 6, -10, 2, -11, 12); ctx.fill(); tri(ctx, 17, 6, 10, 2, 11, 12); ctx.fill();
    ctx.fillStyle = o.c2; circ(ctx, 0, -4, 3); ctx.fill();
  },
  bell(ctx, o) {
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.moveTo(-14, 12); ctx.quadraticCurveTo(-13, -12, 0, -15);
    ctx.quadraticCurveTo(13, -12, 14, 12); ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 1.2); ell(ctx, 0, 12.4, 15.4, 3.8); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2; circ(ctx, 0, 17.4, 4.4); ctx.fill();
    circ(ctx, 0, -18.4, 3.6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ell(ctx, -6, -4, 3.4, 8, 0.25); ctx.fill();
  },
  egg(ctx, o) {
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.moveTo(0, -19);
    ctx.quadraticCurveTo(13, -8, 13, 6); ctx.quadraticCurveTo(13, 18, 0, 18);
    ctx.quadraticCurveTo(-13, 18, -13, 6); ctx.quadraticCurveTo(-13, -8, 0, -19); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2;
    for (const [x, y, r] of [[-5, -4, 2.8], [5, 2, 3.4], [-3, 9, 2.4], [6, -10, 2]]) { circ(ctx, x, y, r); ctx.fill(); }
  },
  cheese(ctx, o) {
    ctx.fillStyle = o.c; poly(ctx, [[-22, 12], [22, 12], [22, -6], [-22, 4]]); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 1.16); poly(ctx, [[-22, 4], [22, -6], [10, -15], [-12, -8]]); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 0.72);
    circ(ctx, -9, 6, 4); ctx.fill(); circ(ctx, 8, 3, 3); ctx.fill(); circ(ctx, 15, 8.4, 2.4); ctx.fill();
    circ(ctx, 0, -7, 2.6); ctx.fill();
  },
  carrot(ctx, o) {
    ctx.save(); ctx.rotate(0.5);
    ctx.fillStyle = o.c; poly(ctx, [[-8, -8], [8, -8], [0, 24]]); ctx.fill(); ink(ctx);
    ctx.strokeStyle = shade(o.c, 0.7); ctx.lineWidth = 2;
    seg(ctx, -5.4, 0, 2, 0); ctx.stroke(); seg(ctx, -3.4, 8, 3.4, 8); ctx.stroke();
    ctx.fillStyle = o.c2;
    ell(ctx, -6, -15, 4, 9, -0.5); ctx.fill(); ell(ctx, 0, -17, 4, 10, 0); ctx.fill(); ell(ctx, 6, -15, 4, 9, 0.5); ctx.fill();
    ctx.restore();
  },
  pumpkin(ctx, o) {
    ctx.fillStyle = o.c; ell(ctx, 0, 4, 20, 15); ctx.fill(); ink(ctx);
    ctx.strokeStyle = shade(o.c, 0.7); ctx.lineWidth = 2;
    ell(ctx, 0, 4, 12, 14.6); ctx.stroke(); ell(ctx, 0, 4, 5, 14.8); ctx.stroke();
    ctx.fillStyle = o.c2; poly(ctx, [[-3, -9], [4, -9], [6, -19], [0, -17]]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ell(ctx, -10, -3, 4, 7, 0.3); ctx.fill();
  },
  gift(ctx, o) {
    ctx.fillStyle = o.c; rr(ctx, -16, -4, 32, 24, 2.6); ctx.fill(); ink(ctx);
    ctx.fillStyle = shade(o.c, 1.14); rr(ctx, -18, -13, 36, 10, 2.6); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2; rr(ctx, -3.4, -13, 6.8, 33, 2); ctx.fill();
    ell(ctx, -7, -17, 7, 4.2, -0.5); ctx.fill(); ell(ctx, 7, -17, 7, 4.2, 0.5); ctx.fill();
  },
  shoe(ctx, o) {
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.moveTo(-20, 12); ctx.lineTo(-20, -8);
    ctx.quadraticCurveTo(-8, -9, -2, 0); ctx.quadraticCurveTo(8, 6, 20, 7);
    ctx.quadraticCurveTo(24, 8, 23, 12); ctx.closePath(); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#fff8ea'; rr(ctx, -21, 11, 45, 5.4, 2.6); ctx.fill(); ink(ctx);
    ctx.strokeStyle = o.c2; ctx.lineWidth = 2.4;
    seg(ctx, -9, -3, -4, 1.4); ctx.stroke(); seg(ctx, -4, 0.4, 1, 4.6); ctx.stroke();
    ctx.fillStyle = o.c2; rr(ctx, -20, -12, 9, 6, 2.4); ctx.fill();
  },
  sun(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      seg(ctx, Math.cos(a) * 15, Math.sin(a) * 15, Math.cos(a) * 22, Math.sin(a) * 22); ctx.stroke();
    }
    ctx.fillStyle = o.c; circ(ctx, 0, 0, 14); ctx.fill(); ink(ctx);
    ctx.fillStyle = o.c2; circ(ctx, -4.6, -2, 1.9); ctx.fill(); circ(ctx, 4.6, -2, 1.9); ctx.fill();
    ctx.strokeStyle = o.c2; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 2, 6.4, 0.25, Math.PI - 0.25); ctx.stroke();
  },
  cloud(ctx, o) {
    ctx.fillStyle = o.c;
    circ(ctx, -12, 5, 10); ctx.fill(); circ(ctx, 0, -3, 14); ctx.fill(); circ(ctx, 13, 5, 10.4); ctx.fill();
    rr(ctx, -19, 2, 39, 11, 5.4); ctx.fill();
    ctx.fillStyle = shade(o.c, 0.88); ell(ctx, 2, 10, 15, 4); ctx.fill();
    ctx.fillStyle = o.c2; circ(ctx, -5, -1, 1.8); ctx.fill(); circ(ctx, 5, -1, 1.8); ctx.fill();
  },
  wheel(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineWidth = 5; circ(ctx, 0, 0, 16.4); ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      seg(ctx, 0, 0, Math.cos(a) * 15, Math.sin(a) * 15); ctx.stroke();
    }
    ctx.fillStyle = o.c2; circ(ctx, 0, 0, 5); ctx.fill(); ink(ctx);
  },
  snowman(ctx, o) {
    ctx.fillStyle = o.c; circ(ctx, 0, 11, 14); ctx.fill(); ink(ctx); circ(ctx, 0, -9, 10); ctx.fill(); ink(ctx);
    ctx.fillStyle = '#2b2118'; rr(ctx, -9, -23, 18, 4, 2); ctx.fill(); rr(ctx, -6, -32, 12, 10, 2); ctx.fill();
    ctx.fillStyle = '#f2822e'; tri(ctx, 1, -9, 13, -6.6, 1, -5.4); ctx.fill();
    ctx.fillStyle = '#2b2118'; circ(ctx, -3.6, -12, 1.7); ctx.fill(); circ(ctx, 3.6, -12, 1.7); ctx.fill();
    ctx.fillStyle = o.c2; rr(ctx, -8, -1.6, 16, 5, 2.4); ctx.fill(); rr(ctx, 4, 2, 5.4, 12, 2.4); ctx.fill();
    circ(ctx, 0, 9, 2); ctx.fill(); circ(ctx, 0, 15.4, 2); ctx.fill();
  },
};
SR.PAINTERS = PAINTERS;
SR.KINDS = Object.keys(PAINTERS);

/* Which lies each kind can tell. flip/rotate only where the silhouette is
   honestly asymmetric; label only where there is writing; count only where
   a cluster of small copies reads naturally. */
SR.FLAGS = {
  flip: 'cat dog bird fish boat teapot chair guitar shoe train crab telescope kite anchor key'.split(' '),
  rot: 'sign book clock umbrella key bottle hat star kite balloon candle lantern egg carrot guitar shoe'.split(' '),
  label: 'sign book bottle crate'.split(' '),
  count: 'star apple flower fish egg candle shell mushroom balloon book bell'.split(' ')
};
SR.RECOLORS = ['#c0392b', '#2471a3', '#229954', '#b7950b', '#7d3c98', '#ca6f1e',
  '#148f77', '#c2185b', '#5d6d7e', '#935116', '#1a5276', '#884ea0'];
SR.LABELS = {
  sign: ['OPEN', 'CLOSED', 'SALE', 'FRESH', 'NO. 9', 'PIER 4', 'HOTEL', 'BAKERY', 'MUSEUM', 'TICKETS'],
  book: ['TALES', 'ATLAS', 'POEMS', 'MAPS', 'SONGS', 'STARS', 'HERBS', 'VOYAGE'],
  bottle: ['No.9', 'No.4', 'ELIXIR', 'TONIC', 'CIDER', 'INK'],
  crate: ['FRAGILE', 'TEA', 'GLASS', 'BOOKS', 'FRUIT', 'TOOLS']
};

/* Paint one placed object, applying its current lie-state: position comes
   from the caller (so shuffles can animate), the rest from the object. */
SR.paintObject = function paintObject(ctx, o, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(43,33,24,0.20)';
  ell(ctx, 0, 21 * o.s, 17 * o.s, 4.2 * o.s); ctx.fill();
  ctx.rotate(o.rot || 0);
  ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
  const n = o.n || 1;
  if (n > 1) {
    const spots = [[-13, 6], [13, 6], [0, -9], [-14, -10], [14, -10], [0, 12]];
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.translate(spots[i][0], spots[i][1]);
      ctx.scale(0.62, 0.62);
      PAINTERS[o.kind](ctx, o);
      ctx.restore();
    }
  } else {
    PAINTERS[o.kind](ctx, o);
  }
  if (o.pat) { /* the pattern lie: bold stripes across the whole object */
    ctx.save();
    circ(ctx, 0, 0, 20); ctx.clip();
    ctx.fillStyle = 'rgba(255,248,234,0.88)';
    for (let i = -2; i <= 2; i++) { ctx.save(); ctx.rotate(0.6); ctx.fillRect(i * 11 - 2.6, -26, 5.2, 52); ctx.restore(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(43,33,24,0.35)'; ctx.lineWidth = 1.4;
    circ(ctx, 0, 0, 20); ctx.stroke();
  }
  ctx.restore();
};

/* ---------- room backgrounds ----------
   Painted identically in both pictures (same decor seed): the lies live
   only in the objects, never in the walls. */
function wallAndFloor(ctx, wallTop, wallBot, floor, floorY) {
  const g = ctx.createLinearGradient(0, 0, 0, floorY);
  g.addColorStop(0, wallTop); g.addColorStop(1, wallBot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, SR.W, floorY);
  ctx.fillStyle = floor; ctx.fillRect(0, floorY, SR.W, SR.H - floorY);
  ctx.strokeStyle = 'rgba(43,33,24,0.35)'; ctx.lineWidth = 3;
  seg(ctx, 0, floorY, SR.W, floorY); ctx.stroke();
  ctx.strokeStyle = 'rgba(43,33,24,0.16)'; ctx.lineWidth = 2;
  for (let x = 30; x < SR.W; x += 62) { seg(ctx, x, floorY + 4, x - 18, SR.H); ctx.stroke(); }
  seg(ctx, 0, floorY + 34, SR.W, floorY + 34); ctx.stroke();
}
function skyAndGround(ctx, skyTop, skyBot, ground, groundY) {
  const g = ctx.createLinearGradient(0, 0, 0, groundY);
  g.addColorStop(0, skyTop); g.addColorStop(1, skyBot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, SR.W, groundY);
  ctx.fillStyle = ground; ctx.fillRect(0, groundY, SR.W, SR.H - groundY);
}
function windowPane(ctx, x, y, w, h, sky, frame) {
  ctx.fillStyle = frame; rr(ctx, x - 6, y - 6, w + 12, h + 12, 8); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]);
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 4); ctx.fill();
  ctx.strokeStyle = frame; ctx.lineWidth = 5;
  seg(ctx, x + w / 2, y, x + w / 2, y + h); ctx.stroke();
  seg(ctx, x, y + h / 2, x + w, y + h / 2); ctx.stroke();
}
function shelf(ctx, x, y, w, wood) {
  ctx.fillStyle = wood; rr(ctx, x, y, w, 9, 3); ctx.fill();
  ctx.fillStyle = shade(wood, 0.72);
  tri(ctx, x + 8, y + 9, x + 20, y + 9, x + 8, y + 22); ctx.fill();
  tri(ctx, x + w - 8, y + 9, x + w - 20, y + 9, x + w - 8, y + 22); ctx.fill();
}
function bunting(ctx, y, colors, rng) {
  ctx.strokeStyle = 'rgba(43,33,24,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, y);
  ctx.quadraticCurveTo(SR.W / 2, y + 34, SR.W, y); ctx.stroke();
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11, x = t * SR.W;
    const yy = y + 2 * 34 * t * (1 - t) + 2;
    ctx.fillStyle = colors[i % colors.length];
    tri(ctx, x - 13, yy, x + 13, yy, x, yy + 24); ctx.fill();
  }
}
function speckles(ctx, rng, count, color, yMax, rMax) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    circ(ctx, rng() * SR.W, rng() * yMax, 0.8 + rng() * rMax); ctx.fill();
  }
}
SR.bg = { wallAndFloor, skyAndGround, windowPane, shelf, bunting, speckles, rr, circ, ell, tri, poly, seg };

/* ---------- the 10 painted rooms ----------
   objects: [kind, x, y, scale, colour, accent, label?, count?] — about
   thirty placed things per room for the generator to lie about. */
SR.ROOMS = [
{
  name: 'Café Lumen', short: 'Café', keeper: 'Marta the barista',
  paint(ctx, rng) {
    wallAndFloor(ctx, '#f2d8ae', '#e3b87e', '#9a6a3e', 318);
    windowPane(ctx, 372, 34, 150, 150, ['#a8d8f0', '#e8f4d8'], '#6d4a26');
    ctx.save(); rr(ctx, 372, 34, 150, 150, 4); ctx.clip();
    ctx.fillStyle = '#7fb069'; ell(ctx, 447, 196, 96, 34); ctx.fill();
    ctx.fillStyle = '#5da653'; ell(ctx, 392, 202, 60, 26); ctx.fill();
    ctx.fillStyle = '#fff3c4'; circ(ctx, 408, 66, 17); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#6d4a26'; ctx.lineWidth = 5;
    seg(ctx, 447, 34, 447, 184); ctx.stroke(); seg(ctx, 372, 109, 522, 109); ctx.stroke();
    shelf(ctx, 26, 118, 300, '#7a4e28'); shelf(ctx, 26, 212, 300, '#7a4e28');
    bunting(ctx, 8, ['#c0392b', '#f2a03d', '#2e7d4f', '#2471a3'], rng);
    ctx.fillStyle = 'rgba(160,60,40,0.5)'; ell(ctx, 280, 378, 215, 30); ctx.fill();
    ctx.fillStyle = 'rgba(255,243,214,0.55)'; ell(ctx, 280, 378, 160, 20); ctx.fill();
    speckles(ctx, rng, 40, 'rgba(122,78,40,0.25)', 300, 1.6);
  },
  objects: [
    ['sign', 92, 52, 1.15, '#5d4037', '#ffd34d', 'CAFÉ'], ['clock', 212, 54, 1.05, '#8a3324', '#c9962e'],
    ['lamp', 318, 58, 1.1, '#e8a13a', '#c0392b'], ['cat', 478, 252, 1.15, '#e08a3c', '#f2c49b'],
    ['cup', 62, 92, 1, '#c0392b', '#ffd34d'], ['teapot', 128, 90, 1.05, '#2471a3', '#f2a03d'],
    ['cup', 196, 92, 0.95, '#2e7d4f', '#fff6dd'], ['bottle', 258, 88, 1, '#7d3c98', '#ffd34d', 'No.9'],
    ['cake', 312, 90, 1, '#e88ca0', '#c0392b'], ['book', 58, 182, 1, '#884ea0', '#ffd34d', 'POEMS'],
    ['plant', 122, 184, 1.05, '#2e7d4f', '#c96f4a'], ['cup', 188, 186, 1, '#ca6f1e', '#2e7d4f'],
    ['plate', 252, 188, 1.05, '#2471a3', '#e8a13a'], ['bread', 314, 186, 1, '#d9a45b', '#a9713a'],
    ['chair', 74, 282, 1.25, '#7a4e28', '#c0392b'], ['chair', 196, 286, 1.25, '#7a4e28', '#2471a3'],
    ['dog', 330, 292, 1.2, '#b07a45', '#c0392b'], ['plant', 428, 316, 1.2, '#3f9e63', '#884ea0'],
    ['umbrella', 516, 300, 1.15, '#c2185b', '#ffd34d'], ['hat', 132, 352, 1.1, '#2471a3', '#f2a03d'],
    ['ball', 248, 356, 0.95, '#c0392b', '#fff6dd'], ['gift', 368, 356, 1.05, '#2e7d4f', '#ffd34d'],
    ['candle', 462, 356, 1, '#f3e3c2', '#c0392b'], ['butterfly', 300, 140, 0.95, '#e67e22', '#7d3c98'],
    ['bird', 404, 210, 0.95, '#3a86c8', '#f2a03d'], ['key', 152, 140, 0.95, '#c9962e', '#8a6420'],
    ['apple', 512, 120, 1, '#c0392b', '#2e7d4f', '', 3], ['flower', 40, 356, 1.05, '#e88ca0', '#ffd34d'],
    ['guitar', 540, 196, 1, '#c96f4a', '#5d4037'], ['egg', 92, 140, 0.9, '#f7e8c8', '#e88ca0']
  ]
},
{
  name: 'Harbour of Bells', short: 'Harbour', keeper: 'Old Tomas, bell-keeper',
  paint(ctx, rng) {
    skyAndGround(ctx, '#7ec3e8', '#d8f0f8', '#1f6f9e', 252);
    ctx.fillStyle = '#fff3c4'; circ(ctx, 66, 54, 26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ell(ctx, 190, 52, 46, 15); ctx.fill(); ell(ctx, 420, 40, 56, 16); ctx.fill();
    ctx.fillStyle = '#5b8c5a'; ell(ctx, 540, 252, 150, 44); ctx.fill();
    ctx.fillStyle = '#8a7355'; ctx.fillRect(0, 318, SR.W, 102);
    ctx.strokeStyle = 'rgba(43,33,24,0.35)'; ctx.lineWidth = 3;
    for (let x = 0; x <= SR.W; x += 56) { seg(ctx, x, 318, x, 420); ctx.stroke(); }
    seg(ctx, 0, 352, SR.W, 352); ctx.stroke(); seg(ctx, 0, 388, SR.W, 388); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x = rng() * SR.W, y = 262 + rng() * 48;
      ctx.beginPath(); ctx.arc(x, y, 9, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
    }
  },
  objects: [
    ['lighthouse', 492, 168, 1.5, '#e8e2d4', '#c0392b'], ['boat', 120, 216, 1.3, '#c0392b', '#2471a3'],
    ['boat', 300, 232, 1.05, '#2471a3', '#f2a03d'], ['sign', 70, 130, 1.1, '#5d4037', '#fff6dd', 'PIER 4'],
    ['bell', 196, 96, 1.15, '#c9962e', '#8a6420'], ['bird', 330, 74, 1, '#f4f6f7', '#f2a03d'],
    ['bird', 412, 116, 0.9, '#5d6d7e', '#ffd34d'], ['cloud', 268, 48, 1.05, '#ffffff', '#2b2118'],
    ['fish', 170, 282, 1.05, '#e67e22', '#c0392b', '', 3], ['fish', 420, 286, 1, '#3a86c8', '#ffd34d'],
    ['barrel', 62, 356, 1.2, '#9a6a3e', '#c0392b'], ['crate', 148, 360, 1.15, '#c9a35f', '#fff6dd', 'TEA'],
    ['anchor', 238, 356, 1.15, '#46586a', '#c9962e'], ['lantern', 322, 352, 1.1, '#e8a13a', '#c0392b'],
    ['cat', 404, 358, 1.1, '#5d6d7e', '#f2c49b'], ['shell', 486, 362, 1.05, '#f2c49b', '#e88ca0', '', 3],
    ['crab', 96, 300, 1, '#d35450', '#f2c49b'], ['wheel', 520, 300, 1.05, '#7a4e28', '#c9962e'],
    ['bottle', 36, 210, 0.95, '#148f77', '#fff6dd', 'TONIC'], ['hat', 232, 150, 1, '#f2d38a', '#c0392b'],
    ['kite', 150, 66, 1, '#e4572e', '#2471a3'], ['balloon', 462, 62, 1, '#c2185b', '#ffd34d'],
    ['key', 368, 168, 0.95, '#c9962e', '#8a6420'], ['umbrella', 540, 96, 0.95, '#2471a3', '#fff6dd'],
    ['dog', 286, 300, 0.95, '#8a5a33', '#2471a3'], ['star', 88, 40, 0.8, '#ffd34d', '#e8a13a'],
    ['cup', 196, 300, 0.9, '#fff6dd', '#c0392b'], ['book', 452, 226, 0.95, '#1a5276', '#ffd34d', 'MAPS'],
    ['plant', 516, 368, 1, '#2e7d4f', '#c96f4a'], ['egg', 352, 300, 0.85, '#f7e8c8', '#3a86c8']
  ]
},
{
  name: 'The Night Observatory', short: 'Observatory', keeper: 'Dr. Ines Vale',
  paint(ctx, rng) {
    skyAndGround(ctx, '#141c3a', '#2c3a6e', '#232038', 330);
    speckles(ctx, rng, 150, 'rgba(255,248,220,0.9)', 320, 1.7);
    ctx.fillStyle = '#f4ead0'; circ(ctx, 492, 58, 27); ctx.fill();
    ctx.fillStyle = '#1b2450'; circ(ctx, 478, 50, 23); ctx.fill();
    ctx.fillStyle = '#3a3464';
    ctx.beginPath(); ctx.arc(150, 330, 150, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#2c2750'; ctx.fillRect(20, 322, 260, 98);
    ctx.strokeStyle = 'rgba(240,199,94,0.5)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(150, 330, 150, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#171430'; rr(ctx, 128, 168, 46, 66, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,130,0.9)';
    rr(ctx, 58, 356, 26, 32, 4); ctx.fill(); rr(ctx, 196, 356, 26, 32, 4); ctx.fill();
    ctx.fillStyle = '#1d4a3a'; ell(ctx, 470, 420, 190, 66); ctx.fill();
  },
  objects: [
    ['telescope', 398, 300, 1.5, '#c9962e', '#7d3c98'], ['star', 84, 62, 1.1, '#ffd34d', '#fff3c4', '', 3],
    ['star', 240, 44, 0.95, '#f2a03d', '#ffd34d'], ['moon', 330, 92, 1.15, '#f4ead0', '#d9c49a'],
    ['cloud', 150, 110, 1, '#3d4a7a', '#ffd34d'], ['bird', 452, 140, 0.95, '#8e6cc8', '#ffd34d'],
    ['lantern', 330, 356, 1.15, '#e8a13a', '#c0392b'], ['cat', 452, 362, 1.1, '#3a3a4a', '#f2c49b'],
    ['book', 70, 262, 1.05, '#1a5276', '#ffd34d', 'STARS'], ['candle', 140, 268, 1, '#f3e3c2', '#7d3c98'],
    ['clock', 214, 262, 1, '#5d4037', '#ffd34d'], ['sign', 492, 224, 1.05, '#2c2750', '#ffd34d', 'MUSEUM'],
    ['plant', 60, 366, 1.1, '#2e7d4f', '#7d3c98'], ['cup', 150, 368, 0.95, '#7d3c98', '#ffd34d'],
    ['key', 238, 362, 1, '#c9962e', '#8a6420'], ['balloon', 540, 300, 1, '#2471a3', '#ffd34d'],
    ['hat', 300, 190, 1, '#2c3a6e', '#ffd34d'], ['bottle', 392, 190, 1, '#148f77', '#ffd34d', 'ELIXIR'],
    ['egg', 472, 300, 0.9, '#e8e2f4', '#8e6cc8'], ['butterfly', 268, 130, 0.95, '#8e6cc8', '#f2a03d'],
    ['tree', 36, 170, 1.2, '#1d4a3a', '#ffd34d'], ['mushroom', 522, 366, 1.05, '#7d3c98', '#2e7d4f'],
    ['gift', 310, 300, 0.95, '#c2185b', '#ffd34d'], ['wheel', 96, 150, 0.95, '#8a6420', '#c9962e'],
    ['bell', 196, 170, 1, '#c9962e', '#8a6420'], ['kite', 420, 52, 0.9, '#c0392b', '#ffd34d'],
    ['dog', 150, 318, 0.9, '#6a5a8a', '#ffd34d'], ['apple', 262, 308, 0.9, '#c0392b', '#2e7d4f'],
    ['shell', 540, 160, 0.9, '#d9c8f2', '#8e6cc8'], ['chair', 356, 250, 1.05, '#4a3a6e', '#c2185b']
  ]
},
{
  name: 'Grandma Rosa’s Garden', short: 'Garden', keeper: 'Grandma Rosa',
  paint(ctx, rng) {
    skyAndGround(ctx, '#8fd0f2', '#e6f7dc', '#5da653', 286);
    ctx.fillStyle = '#fff3c4'; circ(ctx, 508, 50, 27); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ell(ctx, 120, 48, 52, 16); ctx.fill(); ell(ctx, 320, 36, 44, 13); ctx.fill();
    ctx.fillStyle = '#f7ecd7'; rr(ctx, 216, 128, 128, 104, 6); ctx.fill();
    ctx.fillStyle = '#c0392b'; tri(ctx, 202, 132, 358, 132, 280, 76); ctx.fill();
    windowPane(ctx, 262, 156, 38, 44, ['#ffe9a8', '#ffd98a'], '#7a4e28');
    ctx.fillStyle = '#8a5a33'; rr(ctx, 0, 252, SR.W, 10, 3); ctx.fill();
    ctx.fillStyle = '#a9713a';
    for (let x = 14; x < SR.W; x += 46) { rr(ctx, x, 224, 12, 44, 4); ctx.fill(); }
    ctx.fillStyle = '#4c8a44'; ell(ctx, 90, 420, 200, 52); ctx.fill(); ell(ctx, 480, 424, 210, 58); ctx.fill();
    speckles(ctx, rng, 70, 'rgba(255,255,255,0.5)', 400, 1.5);
  },
  objects: [
    ['tree', 70, 168, 1.6, '#2e7d4f', '#c0392b'], ['tree', 486, 176, 1.4, '#3f9e63', '#f2a03d'],
    ['flower', 60, 330, 1.15, '#e4572e', '#ffd34d', '', 3], ['flower', 150, 356, 1.1, '#c2185b', '#fff6dd'],
    ['flower', 250, 338, 1.1, '#7d3c98', '#ffd34d'], ['flower', 356, 358, 1.1, '#f2a03d', '#c0392b', '', 3],
    ['flower', 462, 336, 1.1, '#3a86c8', '#ffd34d'], ['cat', 196, 292, 1.1, '#e8e2d4', '#e88ca0'],
    ['dog', 392, 296, 1.15, '#b07a45', '#2e7d4f'], ['bird', 150, 92, 1, '#e4572e', '#2b2118'],
    ['butterfly', 330, 108, 1.05, '#e88ca0', '#7d3c98'], ['butterfly', 452, 96, 0.9, '#3a86c8', '#f2a03d'],
    ['mushroom', 104, 282, 1.05, '#c0392b', '#2e7d4f'], ['apple', 288, 292, 0.95, '#c0392b', '#2e7d4f', '', 3],
    ['carrot', 318, 330, 1, '#e67e22', '#2e7d4f'], ['pumpkin', 512, 292, 1.1, '#e67e22', '#2e7d4f'],
    ['sign', 416, 212, 1, '#5d4037', '#fff6dd', 'ROSA’S'], ['hat', 96, 226, 1, '#f2d38a', '#c2185b'],
    ['ball', 210, 368, 0.95, '#2471a3', '#ffd34d'], ['kite', 238, 52, 1, '#c2185b', '#ffd34d'],
    ['cloud', 420, 140, 0.95, '#ffffff', '#2b2118'], ['sun', 40, 44, 0.95, '#ffd34d', '#8a6420'],
    ['egg', 140, 300, 0.9, '#f7e8c8', '#3a86c8', '', 3], ['plant', 30, 372, 1.1, '#2e7d4f', '#c96f4a'],
    ['chair', 522, 364, 1.1, '#7a4e28', '#e4572e'], ['cup', 300, 386, 0.9, '#c0392b', '#fff6dd'],
    ['bell', 372, 196, 0.95, '#c9962e', '#8a6420'], ['key', 180, 196, 0.9, '#c9962e', '#8a6420'],
    ['book', 448, 262, 0.95, '#2e7d4f', '#ffd34d', 'HERBS'], ['lantern', 24, 292, 0.95, '#e8a13a', '#c0392b']
  ]
},
{
  name: 'The Clockwork Library', short: 'Library', keeper: 'Brother Anselm',
  paint(ctx, rng) {
    wallAndFloor(ctx, '#6e5138', '#54392a', '#4a3220', 330);
    for (const x of [24, 196, 368]) {
      ctx.fillStyle = '#3d2a1a'; rr(ctx, x, 40, 168, 252, 6); ctx.fill();
      ctx.fillStyle = '#54392a';
      for (const y of [118, 192, 266]) ctx.fillRect(x + 8, y, 152, 9);
      const cols = ['#8a3324', '#1a5276', '#2e7d4f', '#7d3c98', '#b7950b', '#935116'];
      for (let row = 0; row < 3; row++) {
        let bx = x + 14;
        while (bx < x + 146) {
          const bw = 9 + rng() * 8, bh = 40 + rng() * 22;
          ctx.fillStyle = cols[Math.floor(rng() * cols.length)];
          rr(ctx, bx, 118 + row * 74 - bh, bw, bh, 2); ctx.fill();
          bx += bw + 3;
        }
      }
    }
    ctx.fillStyle = 'rgba(122,32,48,0.65)'; ell(ctx, 280, 384, 220, 30); ctx.fill();
    ctx.fillStyle = 'rgba(240,199,94,0.35)'; ell(ctx, 280, 384, 165, 20); ctx.fill();
  },
  objects: [
    ['clock', 280, 66, 1.3, '#8a6420', '#c0392b'], ['lamp', 96, 330, 1.25, '#2e7d4f', '#c9962e'],
    ['lamp', 470, 330, 1.25, '#7d3c98', '#c9962e'], ['cat', 280, 352, 1.2, '#3a3a4a', '#f2c49b'],
    ['book', 70, 84, 1.05, '#8a3324', '#ffd34d', 'ATLAS'], ['book', 150, 158, 1.05, '#1a5276', '#ffd34d', 'VOYAGE'],
    ['book', 420, 84, 1.05, '#2e7d4f', '#ffd34d', 'HERBS'], ['book', 486, 232, 1.05, '#7d3c98', '#ffd34d', 'POEMS'],
    ['candle', 238, 158, 1.05, '#f3e3c2', '#c0392b'], ['candle', 330, 232, 1, '#f3e3c2', '#2471a3', '', 3],
    ['key', 120, 232, 1, '#c9962e', '#8a6420'], ['bottle', 452, 158, 1, '#148f77', '#fff6dd', 'INK'],
    ['sign', 280, 140, 1.05, '#3d2a1a', '#ffd34d', 'SILENCE'], ['chair', 176, 352, 1.2, '#5d4037', '#8a3324'],
    ['chair', 392, 352, 1.2, '#5d4037', '#1a5276'], ['plant', 40, 368, 1.1, '#2e7d4f', '#8a3324'],
    ['cup', 214, 306, 0.95, '#fff6dd', '#8a3324'], ['teapot', 350, 306, 1, '#8a6420', '#c0392b'],
    ['hat', 516, 368, 1.05, '#3a3a4a', '#c9962e'], ['balloon', 40, 140, 0.95, '#c2185b', '#ffd34d'],
    ['egg', 512, 140, 0.9, '#e8e2f4', '#7d3c98'], ['wheel', 150, 306, 0.95, '#8a6420', '#c9962e'],
    ['bell', 420, 306, 1, '#c9962e', '#8a6420'], ['guitar', 66, 300, 1, '#935116', '#3d2a1a'],
    ['apple', 300, 386, 0.9, '#c0392b', '#2e7d4f'], ['gift', 470, 386, 0.95, '#7d3c98', '#ffd34d'],
    ['bird', 356, 66, 0.9, '#8e6cc8', '#ffd34d'], ['butterfly', 204, 66, 0.9, '#e88ca0', '#7d3c98'],
    ['crate', 96, 386, 1, '#a9713a', '#fff6dd', 'BOOKS'], ['star', 508, 60, 0.85, '#ffd34d', '#e8a13a']
  ]
},
{
  name: 'Spice Market at Dusk', short: 'Market', keeper: 'Yusuf of the Nine Stalls',
  paint(ctx, rng) {
    skyAndGround(ctx, '#f2a65a', '#f7d9a8', '#b98a5a', 318);
    ctx.fillStyle = '#ffdf9e'; circ(ctx, 70, 58, 30); ctx.fill();
    ctx.fillStyle = '#a9713a';
    rr(ctx, 18, 150, 150, 168, 6); ctx.fill(); rr(ctx, 392, 150, 150, 168, 6); ctx.fill();
    for (const [x, c1, c2] of [[6, '#c0392b', '#fff6dd'], [204, '#2471a3', '#fff6dd'], [392, '#2e7d4f', '#ffd34d']]) {
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? c1 : c2;
        poly(ctx, [[x + i * 28, 118], [x + i * 28 + 28, 118], [x + i * 28 + 34, 152], [x + i * 28 - 6, 152]]);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#8a5a33'; rr(ctx, 216, 190, 128, 128, 6); ctx.fill();
    bunting(ctx, 16, ['#c0392b', '#f2a03d', '#7d3c98', '#148f77'], rng);
    ctx.strokeStyle = 'rgba(90,58,34,0.4)'; ctx.lineWidth = 2.4;
    for (let y = 344; y < 420; y += 26) { seg(ctx, 0, y, SR.W, y); ctx.stroke(); }
  },
  objects: [
    ['sign', 280, 66, 1.2, '#5d4037', '#ffd34d', 'SALE'], ['lantern', 110, 84, 1.1, '#e4572e', '#ffd34d'],
    ['lantern', 452, 84, 1.1, '#7d3c98', '#ffd34d'], ['cat', 280, 356, 1.15, '#e08a3c', '#fff6dd'],
    ['crate', 70, 268, 1.15, '#c9a35f', '#fff6dd', 'FRUIT'], ['crate', 490, 268, 1.15, '#c9a35f', '#fff6dd', 'GLASS'],
    ['barrel', 150, 282, 1.15, '#9a6a3e', '#2471a3'], ['barrel', 412, 282, 1.15, '#9a6a3e', '#c0392b'],
    ['apple', 240, 250, 1, '#c0392b', '#2e7d4f', '', 5], ['pumpkin', 322, 256, 1.1, '#e67e22', '#2e7d4f'],
    ['carrot', 196, 330, 1.05, '#e67e22', '#2e7d4f'], ['cheese', 368, 330, 1.1, '#f2c94c', '#b7950b'],
    ['bottle', 96, 196, 1, '#c0392b', '#ffd34d', 'CIDER'], ['bottle', 464, 196, 1, '#148f77', '#ffd34d', 'No.4'],
    ['hat', 180, 196, 1.05, '#7d3c98', '#ffd34d'], ['umbrella', 384, 196, 1.05, '#c2185b', '#fff6dd'],
    ['bird', 350, 130, 0.95, '#3a86c8', '#f2a03d'], ['dog', 96, 356, 1.1, '#8a5a33', '#c0392b'],
    ['gift', 462, 356, 1.05, '#2471a3', '#ffd34d'], ['ball', 176, 380, 0.9, '#c2185b', '#fff6dd'],
    ['key', 280, 150, 0.95, '#c9962e', '#8a6420'], ['bell', 60, 140, 0.95, '#c9962e', '#8a6420'],
    ['book', 512, 140, 0.95, '#935116', '#ffd34d', 'SONGS'], ['plant', 24, 372, 1.05, '#2e7d4f', '#c96f4a'],
    ['cup', 330, 386, 0.9, '#2471a3', '#ffd34d'], ['egg', 232, 386, 0.9, '#f7e8c8', '#e88ca0', '', 3],
    ['flower', 520, 372, 1, '#e4572e', '#ffd34d'], ['guitar', 140, 140, 0.95, '#c96f4a', '#5d4037'],
    ['wheel', 424, 140, 0.9, '#7a4e28', '#c9962e'], ['butterfly', 210, 96, 0.9, '#e88ca0', '#7d3c98']
  ]
},
{
  name: 'The Midnight Bakery', short: 'Bakery', keeper: 'Piotr, who bakes at 3 a.m.',
  paint(ctx, rng) {
    wallAndFloor(ctx, '#f7e3c0', '#eecfa0', '#a9713a', 322);
    ctx.fillStyle = '#4a3220'; rr(ctx, 356, 40, 168, 190, 10); ctx.fill();
    ctx.fillStyle = '#2b2118'; rr(ctx, 374, 74, 132, 104, 8); ctx.fill();
    const g = ctx.createRadialGradient(440, 140, 6, 440, 140, 86);
    g.addColorStop(0, 'rgba(255,170,60,0.95)'); g.addColorStop(1, 'rgba(255,120,30,0.15)');
    ctx.fillStyle = g; rr(ctx, 374, 74, 132, 104, 8); ctx.fill();
    ctx.fillStyle = '#c9962e'; rr(ctx, 374, 56, 132, 8, 4); ctx.fill();
    shelf(ctx, 26, 120, 290, '#7a4e28'); shelf(ctx, 26, 214, 290, '#7a4e28');
    bunting(ctx, 10, ['#e88ca0', '#f2a03d', '#fff6dd', '#c0392b'], rng);
    ctx.fillStyle = 'rgba(200,120,80,0.45)'; ell(ctx, 270, 382, 215, 28); ctx.fill();
    speckles(ctx, rng, 36, 'rgba(160,110,60,0.3)', 300, 1.6);
  },
  objects: [
    ['sign', 92, 56, 1.15, '#5d4037', '#ffd34d', 'BAKERY'], ['clock', 212, 56, 1.05, '#c0392b', '#ffd34d'],
    ['cake', 66, 92, 1.1, '#e88ca0', '#c0392b'], ['bread', 140, 94, 1.1, '#d9a45b', '#a9713a'],
    ['cake', 214, 92, 1, '#7d3c98', '#ffd34d'], ['bread', 286, 94, 1.05, '#c98d45', '#8a5a33'],
    ['cup', 62, 186, 1, '#2471a3', '#fff6dd'], ['teapot', 130, 184, 1.05, '#c0392b', '#ffd34d'],
    ['plate', 200, 188, 1.05, '#2e7d4f', '#f2a03d'], ['bottle', 268, 182, 1, '#e8a13a', '#c0392b', 'No.9'],
    ['cat', 120, 290, 1.2, '#e8e2d4', '#e88ca0'], ['dog', 250, 296, 1.15, '#b07a45', '#c0392b'],
    ['chair', 356, 296, 1.2, '#7a4e28', '#e88ca0'], ['plant', 462, 300, 1.15, '#2e7d4f', '#c96f4a'],
    ['hat', 60, 360, 1.1, '#fff6dd', '#c0392b'], ['gift', 160, 362, 1.05, '#c2185b', '#ffd34d'],
    ['apple', 262, 362, 0.95, '#c0392b', '#2e7d4f', '', 3], ['candle', 362, 362, 1, '#f3e3c2', '#c0392b'],
    ['egg', 456, 364, 0.95, '#f7e8c8', '#e88ca0', '', 5], ['butterfly', 316, 140, 0.9, '#e88ca0', '#7d3c98'],
    ['bird', 36, 262, 0.9, '#e4572e', '#2b2118'], ['key', 180, 140, 0.9, '#c9962e', '#8a6420'],
    ['book', 516, 262, 1, '#935116', '#ffd34d', 'TALES'], ['cheese', 452, 262, 1, '#f2c94c', '#b7950b'],
    ['flower', 524, 362, 1.05, '#e4572e', '#ffd34d'], ['balloon', 330, 56, 0.95, '#c2185b', '#ffd34d'],
    ['lamp', 36, 150, 1, '#e8a13a', '#c0392b'], ['crate', 196, 262, 1, '#c9a35f', '#fff6dd', 'TEA'],
    ['mushroom', 300, 262, 0.95, '#c0392b', '#2e7d4f'], ['shoe', 92, 262, 0.95, '#c0392b', '#fff6dd']
  ]
},
{
  name: 'Platform Nine-and-a-Bit', short: 'Station', keeper: 'Conductor Wren',
  paint(ctx, rng) {
    skyAndGround(ctx, '#a8c8e0', '#e8eef2', '#7a7f85', 300);
    ctx.fillStyle = '#5d6d7e'; rr(ctx, 0, 44, SR.W, 26, 4); ctx.fill();
    ctx.fillStyle = '#46586a';
    for (let x = 30; x < SR.W; x += 92) ctx.fillRect(x, 70, 14, 150);
    ctx.fillStyle = '#3d4a56'; ctx.fillRect(0, 336, SR.W, 84);
    ctx.strokeStyle = '#c9ced4'; ctx.lineWidth = 5;
    seg(ctx, 0, 352, SR.W, 352); ctx.stroke(); seg(ctx, 0, 392, SR.W, 392); ctx.stroke();
    ctx.fillStyle = '#6d4a26';
    for (let x = 8; x < SR.W; x += 44) ctx.fillRect(x, 344, 26, 56);
    ctx.fillStyle = '#f2c94c'; ctx.fillRect(0, 300, SR.W, 10);
    speckles(ctx, rng, 30, 'rgba(255,255,255,0.35)', 200, 1.6);
  },
  objects: [
    ['train', 150, 250, 1.9, '#2471a3', '#c0392b'], ['train', 420, 256, 1.55, '#c0392b', '#f2c94c'],
    ['clock', 280, 112, 1.35, '#2b2118', '#c0392b'], ['sign', 96, 112, 1.15, '#1a5276', '#fff6dd', 'TICKETS'],
    ['sign', 468, 112, 1.15, '#5d4037', '#ffd34d', 'PIER 4'], ['lamp', 196, 118, 1.1, '#e8a13a', '#2b2118'],
    ['lamp', 372, 118, 1.1, '#e8a13a', '#2b2118'], ['cat', 70, 318, 1.05, '#e08a3c', '#fff6dd'],
    ['dog', 508, 318, 1.1, '#5d6d7e', '#c0392b'], ['crate', 180, 318, 1.05, '#c9a35f', '#fff6dd', 'TOOLS'],
    ['barrel', 262, 318, 1.05, '#9a6a3e', '#2471a3'], ['gift', 340, 318, 1, '#2e7d4f', '#ffd34d'],
    ['hat', 420, 318, 1.05, '#2b2118', '#c9962e'], ['umbrella', 36, 196, 1.05, '#c2185b', '#fff6dd'],
    ['bird', 528, 196, 0.95, '#5d6d7e', '#f2a03d'], ['book', 280, 196, 1, '#8a3324', '#ffd34d', 'ATLAS'],
    ['cup', 196, 196, 0.9, '#fff6dd', '#2471a3'], ['key', 364, 196, 0.95, '#c9962e', '#8a6420'],
    ['balloon', 120, 180, 0.95, '#e4572e', '#ffd34d'], ['bell', 448, 196, 1, '#c9962e', '#8a6420'],
    ['plant', 24, 366, 1, '#2e7d4f', '#5d6d7e'], ['shoe', 140, 380, 1, '#2471a3', '#fff6dd'],
    ['ball', 252, 384, 0.9, '#c0392b', '#fff6dd'], ['apple', 356, 382, 0.9, '#c0392b', '#2e7d4f'],
    ['guitar', 462, 380, 1, '#c96f4a', '#5d4037'], ['wheel', 540, 380, 0.95, '#46586a', '#c9962e'],
    ['egg', 84, 250, 0.85, '#f7e8c8', '#3a86c8'], ['butterfly', 316, 150, 0.85, '#e88ca0', '#7d3c98'],
    ['chair', 520, 262, 1, '#5d4037', '#2471a3'], ['lantern', 36, 262, 0.95, '#e8a13a', '#c0392b']
  ]
},
{
  name: 'Turtle Cove Beach', short: 'Beach', keeper: 'Captain June (retired)',
  paint(ctx, rng) {
    skyAndGround(ctx, '#6fc3e8', '#dff4fb', '#f2ddae', 262);
    ctx.fillStyle = '#1f8ab5'; ctx.fillRect(0, 196, SR.W, 72);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 20; i++) {
      const x = rng() * SR.W, y = 208 + rng() * 50;
      ctx.beginPath(); ctx.arc(x, y, 11, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
    }
    ctx.fillStyle = '#fff3c4'; circ(ctx, 512, 48, 27); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ell(ctx, 130, 46, 52, 15); ctx.fill();
    ctx.fillStyle = '#e8cf96'; ell(ctx, 90, 424, 210, 46); ctx.fill(); ell(ctx, 480, 428, 200, 50); ctx.fill();
    speckles(ctx, rng, 60, 'rgba(180,140,80,0.4)', 410, 1.6);
  },
  objects: [
    ['boat', 110, 176, 1.25, '#e4572e', '#2471a3'], ['boat', 386, 186, 1, '#2e7d4f', '#ffd34d'],
    ['lighthouse', 516, 150, 1.3, '#e8e2d4', '#2471a3'], ['umbrella', 150, 300, 1.5, '#c0392b', '#fff6dd'],
    ['umbrella', 420, 306, 1.35, '#2471a3', '#ffd34d'], ['crab', 262, 330, 1.1, '#d35450', '#f2c49b'],
    ['shell', 70, 366, 1.05, '#f2c49b', '#e88ca0', '', 3], ['shell', 330, 372, 1, '#e8d8f2', '#8e6cc8'],
    ['star', 196, 368, 0.95, '#f2a03d', '#ffd34d'], ['ball', 486, 366, 1.05, '#c2185b', '#fff6dd'],
    ['cat', 300, 292, 1, '#e8e2d4', '#e88ca0'], ['dog', 60, 292, 1.05, '#b07a45', '#2471a3'],
    ['bird', 240, 80, 1, '#f4f6f7', '#f2a03d'], ['bird', 340, 118, 0.9, '#5d6d7e', '#ffd34d'],
    ['fish', 200, 232, 1, '#e67e22', '#c0392b', '', 3], ['kite', 150, 110, 1.05, '#7d3c98', '#ffd34d'],
    ['hat', 262, 150, 1, '#f2d38a', '#c0392b'], ['sign', 452, 262, 1, '#5d4037', '#fff6dd', 'HOTEL'],
    ['tree', 36, 150, 1.35, '#2e7d4f', '#f2a03d'], ['anchor', 516, 300, 1.05, '#46586a', '#c9962e'],
    ['bottle', 120, 366, 0.95, '#148f77', '#fff6dd', 'TONIC'], ['book', 392, 366, 0.95, '#1a5276', '#ffd34d', 'VOYAGE'],
    ['cup', 240, 300, 0.9, '#fff6dd', '#c2185b'], ['egg', 470, 222, 0.85, '#f7e8c8', '#3a86c8'],
    ['cloud', 420, 52, 1, '#ffffff', '#2b2118'], ['sun', 52, 48, 0.95, '#ffd34d', '#8a6420'],
    ['wheel', 180, 262, 0.95, '#7a4e28', '#c9962e'], ['lantern', 536, 366, 0.95, '#e8a13a', '#c0392b'],
    ['butterfly', 306, 196, 0.9, '#e88ca0', '#7d3c98'], ['key', 96, 222, 0.9, '#c9962e', '#8a6420']
  ]
},
{
  name: 'The Tinker’s Workshop', short: 'Workshop', keeper: 'Old Fenwick, tinker',
  paint(ctx, rng) {
    wallAndFloor(ctx, '#8a7355', '#6e5a40', '#54392a', 326);
    ctx.fillStyle = '#4a3826'; rr(ctx, 30, 36, 210, 150, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(240,199,94,0.4)'; ctx.lineWidth = 2;
    for (let x = 52; x < 230; x += 26) for (let y = 58; y < 176; y += 26) { circ(ctx, x, y, 2.4); ctx.stroke(); }
    windowPane(ctx, 400, 36, 124, 124, ['#f7c98a', '#f2a65a'], '#4a3826');
    ctx.fillStyle = '#6d4a26'; rr(ctx, 20, 272, 520, 18, 4); ctx.fill();
    ctx.fillStyle = '#54392a'; rr(ctx, 44, 290, 18, 42, 3); ctx.fill(); rr(ctx, 498, 290, 18, 42, 3); ctx.fill();
    shelf(ctx, 268, 128, 104, '#5d4037'); shelf(ctx, 268, 208, 104, '#5d4037');
    speckles(ctx, rng, 34, 'rgba(43,33,24,0.3)', 300, 1.6);
  },
  objects: [
    ['wheel', 84, 92, 1.15, '#8a6420', '#c9962e'], ['key', 162, 92, 1.1, '#c9962e', '#8a6420'],
    ['bell', 84, 158, 1.05, '#c9962e', '#8a6420'], ['clock', 168, 156, 1.05, '#5d4037', '#ffd34d'],
    ['bottle', 296, 100, 1, '#148f77', '#ffd34d', 'ELIXIR'], ['bottle', 342, 100, 0.95, '#7d3c98', '#fff6dd', 'INK'],
    ['lamp', 320, 182, 1.1, '#e8a13a', '#c0392b'], ['cat', 462, 238, 1.15, '#5d6d7e', '#f2c49b'],
    ['sign', 462, 196, 1, '#4a3826', '#ffd34d', 'OPEN'], ['crate', 84, 240, 1.1, '#a9713a', '#fff6dd', 'TOOLS'],
    ['barrel', 176, 244, 1.1, '#9a6a3e', '#c0392b'], ['gift', 262, 244, 1.05, '#2471a3', '#ffd34d'],
    ['guitar', 352, 240, 1.1, '#c96f4a', '#5d4037'], ['hat', 70, 356, 1.1, '#5d4037', '#c9962e'],
    ['dog', 168, 360, 1.15, '#8a5a33', '#2e7d4f'], ['chair', 272, 360, 1.15, '#6d4a26', '#c0392b'],
    ['plant', 372, 362, 1.1, '#2e7d4f', '#c96f4a'], ['ball', 462, 364, 0.95, '#c0392b', '#fff6dd'],
    ['candle', 524, 356, 1, '#f3e3c2', '#2471a3'], ['book', 296, 262, 0.9, '#8a3324', '#ffd34d', 'MAPS'],
    ['cup', 120, 262, 0.9, '#fff6dd', '#8a3324'], ['egg', 210, 262, 0.85, '#e8e2f4', '#7d3c98'],
    ['star', 524, 92, 0.9, '#ffd34d', '#e8a13a'], ['butterfly', 262, 60, 0.9, '#e88ca0', '#7d3c98'],
    ['shoe', 420, 262, 0.95, '#5d4037', '#ffd34d'], ['anchor', 512, 262, 0.95, '#46586a', '#c9962e'],
    ['apple', 330, 386, 0.85, '#c0392b', '#2e7d4f'], ['lantern', 30, 356, 0.95, '#e8a13a', '#c0392b'],
    ['kite', 392, 110, 0.85, '#c2185b', '#ffd34d'], ['train', 140, 392, 0.95, '#2e7d4f', '#f2c94c']
  ]
}
];
SR.ROOM_COUNT = SR.ROOMS.length;          /* 10 painted rooms */
SR.VARIANTS_PER_ROOM = 54;                /* 54 seeded variants of each room */
SR.CAMPAIGN_PUZZLES = SR.ROOM_COUNT * SR.VARIANTS_PER_ROOM; /* 540 seeded campaign puzzles */
