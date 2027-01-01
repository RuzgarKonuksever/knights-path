/* online/duel/cats.js: the two cats argue before the fight */

/* ---------- the cats argue: no words, only cats ---------- */
/* the rival's cat has another fur, always the same one for the same name */
const DL_FURS = [
  { o: '#7d8388', d: '#565c62', l: '#a3a9ad', w: '#e4e4de', wD: '#b0b2ae', nose: '#c08f8a', eye: '#e0bb52', pupil: '#17181a', inner: '#cfa49c' },
  { o: '#4a4753', d: '#312f39', l: '#6b6877', w: '#e8e3da', wD: '#a5a097', nose: '#9a7674', eye: '#e8c84e', pupil: '#121116', inner: '#a88582' },
  { o: '#e0d3ba', d: '#b5a585', l: '#f4ecdb', w: '#fffaf0', wD: '#cfc4ae', nose: '#d09a90', eye: '#7fb4d4', pupil: '#1c1c20', inner: '#e2b4a8' },
  { o: '#80604a', d: '#5a4031', l: '#a48264', w: '#e6d8c0', wD: '#b7a78d', nose: '#b9817a', eye: '#a8c86a', pupil: '#1b1512', inner: '#cb9c8c' }
];
const DL_MEET = 0.78, DL_BOLT = 3.08;   // nose to nose; both run off
/* who does what, when (s): hiss and yowl in turns, then both at once, five quick slaps, a long stare */
const DL_CUES = [[0.8, 'hiss', 0], [1.36, 'yowl', 1], [1.98, 'yowl', 0], [2.04, 'hiss', 1], [2.5, 'slap', 0], [2.6, 'slap', 1], [2.7, 'slap', 0], [2.8, 'slap', 1], [DL_BOLT, 'bolt', 0]];
const DL_CRY = [[[0.8, 1.32], [1.98, 2.44]], [[1.36, 1.94], [2.04, 2.44]]];   // whose mouth is open when
const dlFur = (key) => DL_FURS[[...key].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7) % DL_FURS.length];
function dlCats(two) {   // the left one and the right one: { fur, gear }
  return { type: 'cats', x: WORLD_W / 2, y: GROUND, w: 1, h: 1, phased: true, fly: true, flash: 0, hpShow: 0, anim: 0, t: 0, cue: 0, marks: [], update: dlCatsStep, draw: dlCatsDraw,
    cats: two.map((k, i) => Object.assign(k, { side: i ? 1 : -1, x: WORLD_W / 2 + (i ? DL_GAP - 20 : 20 - DL_GAP), y: GROUND, puff: 0, lean: 0, open: 0, paw: 0, shut: 0 })) };
}
const dlCrying = (i, t) => DL_CRY[i].some((q) => t >= q[0] && t < q[1]);
function dlCatsStep(e, dt) {
  if (G.phase === 'intro') return; const t = (e.t += dt), D = G.duel || G.watch, soft = 1 - Math.exp(-dt * 15);
  D.zoom = approach(D.zoom, t > 0.12 && t < DL_BOLT && G.phase === 'cats' ? 1 : 0, dt * (G.phase === 'cats' ? 1.9 : 3.2));
  while (e.cue < DL_CUES.length && t >= DL_CUES[e.cue][0]) {
    const [at, what, i] = DL_CUES[e.cue++], k = e.cats[i], late = t - at > 0.3; if (late && what !== 'bolt') continue;
    if (what === 'slap') { k.paw = 1; const o = e.cats[1 - i]; sfx('flap'); sfx('type'); part({ kind: 'star', x: o.x + o.side * -13, y: GROUND - rand(14, 20), life: 0.2, size: 3, color: '#fff0c0' }); }
    else if (what === 'bolt') { sfx('meow', true); for (const c2 of e.cats) dust(c2.x, GROUND, 5); }
    else { sfx(what, i); e.marks.push({ i, t: 0, life: what === 'yowl' ? 0.62 : 0.54, kind: what }); }
  }
  for (const k of e.cats) {
    const i = k.side < 0 ? 0 : 1, me = dlCrying(i, t), him = dlCrying(1 - i, t), stand = WORLD_W / 2 + k.side * 16, go = t - DL_BOLT;
    if (t < DL_MEET) k.x = approach(k.x, stand, 165 * dt);
    else if (go > 0.2) { k.x += k.side * 300 * dt; k.y = GROUND; } else if (go > 0) k.y = GROUND - Math.sin(go / 0.2 * Math.PI) * 13;
    k.puff += ((t > DL_MEET - 0.1 && go < 0.2 ? (me ? 1.15 : go > 0 ? 1.3 : 0.85) : 0) - k.puff) * soft;
    k.lean += ((t < DL_MEET || go > 0 ? 0 : me ? 1 : him ? -0.9 : t > 2.88 ? 1.1 : 0.2) - k.lean) * soft;
    k.open += ((me ? 1 : 0) - k.open) * soft * 1.4; k.paw = Math.max(0, k.paw - dt * 9); k.shut = i === 0 && t > 2.95 && t < 3.02 ? 1 : 0;   // the left one blinks first
  }
  for (const m of e.marks) m.t += dt; e.marks = e.marks.filter((m) => m.t < m.life);
  if (t > 5.5) e.gone = true;
}
function dlCatsDraw(c, e) {
  const t = e.t, i0 = t < DL_MEET || t > DL_BOLT + 0.2;
  for (const k of e.cats) { if (i0) { const out = t > DL_MEET; drawCat(c, { x: k.x, y: k.y, face: out ? k.side : -k.side, state: 'run', anim: e.t * (out ? 1.35 : 0.8), t, gear: k.gear, fur: k.fur }); } else dlArch(c, k, t); }
  for (const m of e.marks) dlMark(c, e.cats[m.i], m);
}
/* a cat that means it: up on stiff legs, a round back with every hair on end, a tail like a bottle brush, ears flat, teeth */
function dlArch(ctx, k, t) {
  const Q = k.fur, p = clamp(k.puff, 0, 1.4), yell = k.open > 0.5, sh = yell ? Math.round(Math.sin(t * 70) * 0.6) : 0, L = Math.round(k.lean * 3), up = Math.round(p * 5), hx = 9 + L, hy = -10 - Math.round(p * 2) + (k.lean < -0.4 ? 1 : 0) + (yell ? 1 : 0);
  shadowAt(ctx, k.x, 10); spr(ctx, k.x + sh, k.y, -k.side);
  const tw = Math.sin(t * 9 + k.side) * 1.6;   // the tail first: it stands behind him
  for (let i = 0; i < 15; i++) { const u = i / 14, w = 1 + p * 1.7 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.12)), x = -7 - Math.sin(u * 2.1) * 3.2 + tw * u * u, r = i % 2 ? 0.7 * p : 0; rect(Math.round(x - w - r), -8 - up * 0.4 - i, Math.round(w * 2 + 1 + r * 2), 1, i > 11 ? Q.d : i % 4 === 1 ? Q.l : Q.o); }
  line(-5 + L * 0.2, -5, -6, -1, Q.d, 2); line(4 + L * 0.5, -5, 3, -1, Q.d, 2);   // the far legs
  poly([-8, -5, -8, -9, -6, -11 - up * 0.7, -2, -12 - up, 2 + L * 0.4, -11.4 - up * 0.9, 6 + L * 0.7, -9 - up * 0.3, 8 + L * 0.8, -6, 6 + L * 0.6, -4, 2 + L * 0.3, -5 - up * 0.35, -3, -5 - up * 0.35, -6, -3], Q.o);
  if (p > 0.3) for (let i = 0; i < 8; i++) { const u = i / 7, x = -7 + u * 13 + L * 0.5 * u, y = -10 - Math.sin(Math.PI * (0.16 + u * 0.72)) * (2.4 + up); dot(Math.round(x), Math.round(y) - (i % 2 ? 1 : 0), i % 2 ? Q.d : Q.o); if (i % 2 && p > 0.9) dot(Math.round(x), Math.round(y) - 2, Q.d); }   // hair on end
  line(-5, -9 - up * 0.8, -5, -6, Q.d); line(-2, -11 - up, -2, -8 - up * 0.4, Q.d); line(1 + L * 0.3, -10 - up * 0.9, 1 + L * 0.3, -7 - up * 0.3, Q.d); line(-4, -5 - up * 0.35, 3, -5 - up * 0.35, Q.w);
  line(-7, -5, -7, 0, Q.o, 2); dot(-6, 0, Q.w); dot(-7, 0, Q.w);
  if (k.paw > 0.05) { const a = -0.9 + (1 - k.paw) * 1.5, fx = 6 + L, fy = -6; line(fx, fy, fx + Math.cos(a) * 9, fy + Math.sin(a) * 8, Q.o, 2); disc(fx + Math.cos(a) * 9.5, fy + Math.sin(a) * 8.5, 1.6, Q.w); } else { line(6 + L * 0.6, -5, 6, 0, Q.o, 2); dot(6, 0, Q.w); dot(7, 0, Q.w); }
  disc(hx, hy, 4, Q.o); dot(hx - 4, hy + 2, Q.o); dot(hx - 3, hy + 3, Q.l); dot(hx + 1, hy - 4, Q.d); dot(hx - 1, hy - 4, Q.d);
  const flat = k.lean < -0.3 || yell ? 1 : 0; poly(flat ? [hx - 3, hy - 3, hx - 7, hy - 4, hx - 3, hy] : [hx - 3, hy - 2, hx - 5, hy - 7, hx, hy - 3], Q.o); poly(flat ? [hx - 1, hy - 3, hx - 4, hy - 6, hx + 2, hy - 3] : [hx, hy - 3, hx + 1, hy - 7, hx + 3, hy - 2], Q.d); dot(flat ? hx - 5 : hx - 3, flat ? hy - 3 : hy - 4, Q.inner);
  if (k.shut) line(hx, hy - 1, hx + 2, hy - 1, Q.pupil); else { line(hx, hy - 2, hx + 2, hy - 1, Q.d); rect(hx, hy - 1, 3, 1, Q.eye); dot(hx + 2, hy - 1, Q.pupil); if (!yell) dot(hx + 1, hy, Q.eye); }
  if (yell) { rect(hx + 1, hy + 1, 4, 3, '#7a1f22'); rect(hx + 2, hy + 3, 3, 1, '#c4605c'); dot(hx + 1, hy + 1, '#fffaf0'); dot(hx + 4, hy + 1, '#fffaf0'); dot(hx + 2, hy + 4, '#fffaf0'); dot(hx + 4, hy, Q.nose); rect(hx, hy + 4, 4, 1, Q.w); } else { rect(hx + 1, hy + 1, 3, 2, Q.w); dot(hx + 4, hy + 1, Q.nose); line(hx + 1, hy + 3, hx + 3, hy + 3, Q.d); }
  line(hx - 1, hy + 2, hx - 4, hy + 1, Q.wD); line(hx - 1, hy + 3, hx - 4, hy + 4, Q.wD);
  if (k.gear !== 'none') catGear(k.gear, hx - 4, hy + 3, hx, hy - 4);
}
const DL_KNOT = [[0, 3, 2, 0, 4, 3, 1, 4, 3, 1, 6, 0, 7, 3, 4, 5, 6, 5, 8, 2], [1, 1, 3, 4, 5, 0, 2, 2, 5, 5, 7, 2, 4, 1, 6, 4, 8, 4, 7, 0]];
function dlMark(ctx, k, m) {   // what cats say: an angry tangle over the head, and a hiss or a yowl out of the mouth
  const u = m.t / m.life, pop = u < 0.12 ? u / 0.12 : 1, s = -k.side, f = Math.floor(m.t * 14) % 2, x = k.x + s * (9 + k.lean * 3), y = GROUND - 12 - k.puff * 2;
  spr(ctx, x - s * 4, y - 13 - pop * 5, s);
  if (m.kind === 'yowl') { const q = DL_KNOT[f], col = u > 0.8 ? '#c9a58a' : '#f0d9a8'; for (let i = 0; i < q.length - 2; i += 2) line(q[i], q[i + 1] - 3, q[i + 2], q[i + 3] - 3, i % 4 ? col : '#e0705e'); }
  else { const c1 = '#e0604e'; line(0, 0, 2, 0, c1); line(2, -2, 2, 0, c1); line(4, -2, 4, 0, c1); line(4, 0, 6, 0, c1); line(0, 2, 2, 2, c1); line(2, 2, 2, 4, c1); line(4, 2, 6, 2, c1); line(4, 2, 4, 4, c1); }   // the vein of a cat that has had enough
  spr(ctx, x + s * 5, y, s); const r = 4 + ((m.t * 34) % 8);
  if (m.kind === 'hiss') for (const a of [-1.15, -0.8, -0.45, -0.1]) line(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r + 3), Math.sin(a) * (r + 3), '#f6efdc');
  else for (const q of [0, 5]) { const w = ((m.t * 30 + q) % 10) + 2; for (const a of [-1.3, -1, -0.7, -0.4, -0.1]) dot(Math.round(Math.cos(a) * w), Math.round(Math.sin(a) * w), '#f6efdc'); }
}
