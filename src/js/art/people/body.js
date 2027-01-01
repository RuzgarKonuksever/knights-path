/* art/people/body.js: legs, arms, cape, chest, helmet, quiver */

/* ---------- body parts ---------- */
/* where the parts of the knight that was drawn last are in the buffer, for what lives on the special armours [x, y, ...]:
   0 top of the helmet, 1 its back, 2 near and 3 far shoulder, 4 near elbow, 5 near hand, 6 far hand, 7 hip, 8 near knee, 9 near foot, 10 far knee, 11 far foot */
const BODY = new Float64Array(24);
function limb(i, x, y) { tp(x, y); BODY[i * 2] = PX_; BODY[i * 2 + 1] = PY_; }
function legDraw(hx, hy, fx, fy, K, far) {
  const k = ik(hx, hy, fx, fy - 2, 10, 8.6, 1), L = K.leg, bc = far ? K.boot[1] : K.boot[0];
  line(hx, hy, k[0], k[1], far ? L[1] : L[0], 3);
  line(k[0], k[1], k[2], k[3], far ? L[2] : L[1], 3);
  if (K.steel && !far) dot(k[0] + 0.5, k[1] - 0.5, K.steel[0]);
  if (K.plate) { limb(far ? 10 : 8, k[0], k[1]); limb(far ? 11 : 9, k[2] + 1, k[3]); if (!far) plateLeg(K, hx, hy, k); }
  const ax = Math.round(k[2]), ay = Math.round(k[3]);
  rect(ax - 1, ay - 1, 4, 3, bc); rect(ax + 3, ay, 1, 2, bc);
}
function armDraw(sx, sy, hx, hy, K, far) {
  const e = ik(sx, sy, hx, hy, 6, 6.5, -1), S = K.steel, A = K.arm || K.coat;
  const cU = S ? S[far ? 2 : 1] : A[far ? 1 : 0], cF = S ? S[far ? 3 : 2] : A[1];
  line(sx, sy, e[0], e[1], cU, 3); line(e[0], e[1], e[2], e[3], cF, 2);
  rect(Math.round(e[2]) - 1, Math.round(e[3]) - 1, 2, 2, K.glove);
  if (!far && S) { oval(sx, sy - 0.5, 3, 2.2, S[0]); line(sx - 2, sy + 1, sx + 2, sy + 1, S[2]); }
  if (K.plate) { limb(far ? 3 : 2, sx, sy - 1); limb(far ? 6 : 5, e[2], e[3]); if (!far) { limb(4, e[0], e[1]); plateArm(K, sx, sy, e); } }
}
function capeDraw(K, shY, hipY, ln, f) {
  const C = K.cape, w = Math.sin(T * 5.5) * Math.min(1, f), hem = hipY + (K.capeL || 12), bx = -6 - f * 9, by = hem - 2 - f * 5 + w * 1.5;
  poly([1 + ln, shY, -3 + ln, shY + 1, -6 - f * 3, hipY - 2, bx, by, -2 - f * 4, hem - f * 2, 0, hipY + 4], C[0]);
  line(-3 + ln, shY + 3, bx + 1, by - 1, C[1]); line(-1 + ln, shY + 4, -3 - f * 4, hem - f * 2 - 1, C[1]);
  line(-3 + ln, shY + 1, -6 - f * 3, hipY - 2, C[2]); if (K.cloth) capeLife(K.cloth, [-3 + ln, shY + 1, -6 - f * 3, hipY - 2, bx, by], [1 + ln, shY, 0, hipY + 4, -2 - f * 4, hem - f * 2]);
}
function torsoDraw(K, shY, hipY, ln) {
  const C = K.coat, S = K.steel, sk = K.long ? 11 : 7;
  poly([-4 + ln, shY, 5 + ln, shY, 4, hipY, -4, hipY], S ? S[1] : C[1]);
  if (S) line(-4 + ln, shY + 1, -4, hipY - 1, S[2]);
  poly([-4, hipY - 1, 5, hipY - 1, 6, hipY + sk - 1, 3, hipY + sk, 1, hipY + sk - 3, -1, hipY + sk, -5, hipY + sk - 1], C[0]);
  poly([-4, hipY - 1, -1, hipY - 1, -1, hipY + sk, -5, hipY + sk - 1], C[1]);
  line(-5, hipY + sk - 1, -1, hipY + sk, K.trim); line(3, hipY + sk, 6, hipY + sk - 1, K.trim);
  poly([-3 + ln, shY + 2, 4 + ln, shY + 2, 4, hipY, -3, hipY], C[0]);
  poly([-3 + ln, shY + 2, -1 + ln, shY + 2, -1, hipY, -3, hipY], C[1]);
  line(3 + ln, shY + 3, 3, hipY - 1, C[2]);
  rect(-3 + ln, shY + 2, 7, 1, K.trim);
  if (K.emblem && !plateSign(K, ln, shY)) { rect(1 + ln, shY + 4, 1, 5, K.trim); rect(ln, shY + 5, 3, 1, K.trim); }
  rect(-4, hipY - 1, 9, 2, K.belt); dot(2, hipY - 1, K.trim);
}
function headDraw(K, P, hx, shY) {
  const hy = shY, S = K.steel;
  if (K.helm === 'great' || K.helm === 'horned') {
    rect(hx - 3, hy - 2, 7, 3, S[2]);
    rect(hx - 4, hy - 11, 9, 9, S[1]); rect(hx - 3, hy - 12, 7, 1, S[1]);
    rect(hx - 4, hy - 11, 2, 9, S[2]); rect(hx - 2, hy - 12, 4, 1, S[0]); rect(hx - 1, hy - 11, 2, 2, S[0]);
    rect(hx + 4, hy - 10, 1, 8, S[2]); rect(hx - 4, hy - 3, 9, 1, S[2]);
    rect(hx, hy - 8, 5, 1, '#141517');
    if (K.eye) { dot(hx + 3, hy - 8, K.eye); dot(hx + 2, hy - 8, K.eyeD || '#7a2a20'); }
    dot(hx + 3, hy - 5, '#141517'); dot(hx + 3, hy - 4, S[3]);
    if (K.helm === 'horned') {
      const h = K.horn;
      line(hx - 2, hy - 11, hx - 6, hy - 14, h[1], 2); line(hx - 6, hy - 14, hx - 5, hy - 18, h[1]);
      line(hx + 2, hy - 11, hx + 5, hy - 15, h[0], 2); line(hx + 5, hy - 15, hx + 4, hy - 19, h[0]);
    }
    if (K.plume) {
      const f = clamp(P.cape || 0, 0, 1.6), w = Math.round(Math.sin(T * 7) * f);
      poly([hx - 1, hy - 12, hx + 1, hy - 13, hx - 4 - f * 3, hy - 10 + w, hx - 7 - f * 4, hy - 6 + w, hx - 4, hy - 9], K.plume[0]);
      line(hx - 1, hy - 12, hx - 6 - f * 4, hy - 7 + w, K.plume[1]);
    }
    if (K.plate) { limb(0, hx, hy - 12); limb(1, hx - 4, hy - 7); plateHelm(K, hx, hy); }
  } else if (K.helm === 'kettle') {
    const M = K.mail;
    rect(hx - 3, hy - 9, 7, 9, M[1]); rect(hx - 3, hy - 9, 2, 9, M[2]);
    rect(hx, hy - 8, 4, 6, K.skin[0]); rect(hx, hy - 8, 1, 6, K.skin[1]);
    dot(hx + 2, hy - 7, '#1d1a17'); rect(hx + 1, hy - 3, 3, 2, K.beard); dot(hx + 4, hy - 5, K.skin[1]);
    rect(hx - 4, hy - 12, 8, 3, S[1]); rect(hx - 3, hy - 13, 6, 1, S[1]); rect(hx - 2, hy - 13, 3, 1, S[0]); rect(hx - 4, hy - 12, 2, 3, S[2]);
    rect(hx - 6, hy - 9, 12, 1, S[2]); rect(hx - 6, hy - 10, 12, 1, S[0]);
  } else if (K.helm === 'goblin') {   // bog goblin: big head, a long ear, hooked nose, yellow eyes, a rag cap
    const Sk = K.skin;
    rect(hx - 3, hy - 9, 8, 9, Sk[0]); rect(hx - 3, hy - 9, 2, 9, Sk[1]); dot(hx + 4, hy - 9, Sk[1]);
    poly([hx - 2, hy - 7, hx - 9, hy - 11, hx - 7, hy - 8, hx - 2, hy - 4], Sk[0]); line(hx - 3, hy - 6, hx - 8, hy - 10, Sk[1]);
    poly([hx + 4, hy - 6, hx + 8, hy - 3, hx + 4, hy - 3], Sk[2]); dot(hx + 7, hy - 3, Sk[1]);
    rect(hx + 1, hy - 7, 2, 1, K.eye); dot(hx + 2, hy - 7, '#2a2008');
    rect(hx + 1, hy - 2, 4, 1, '#2a1c14'); dot(hx + 2, hy - 1, '#e8e0c8'); dot(hx + 4, hy - 1, '#e8e0c8');
    rect(hx - 4, hy - 11, 8, 3, K.hood[0]); rect(hx - 4, hy - 11, 3, 3, K.hood[1]); poly([hx - 4, hy - 11, hx - 8, hy - 9, hx - 4, hy - 9], K.hood[1]);
  } else {
    const Hd = K.hood, deep = K.helm === 'cowl';
    poly([hx - 4, hy + 1, hx - 7, hy - 5, hx - 4, hy - 10, hx + 1, hy - 12, hx + 4, hy - 9, hx + 5, hy - 4, hx + 4, hy + 1], Hd[0]);
    poly([hx - 4, hy + 1, hx - 7, hy - 5, hx - 4, hy - 10, hx - 2, hy - 11, hx - 2, hy + 1], Hd[1]);
    line(hx - 3, hy - 10, hx + 1, hy - 12, Hd[2]);
    rect(hx + 1, hy - 9, 3, 7, deep ? '#221e1b' : K.skin[1]);
    if (!deep) { rect(hx + 2, hy - 8, 2, 3, K.skin[0]); dot(hx + 3, hy - 7, '#1b1714'); rect(hx + 1, hy - 4, 4, 3, K.mask); }
    else { dot(hx + 2, hy - 7, K.eye || '#bdb39c'); dot(hx + 3, hy - 7, K.eye2 || '#8f8673'); }
    dot(hx + 4, hy - 9, Hd[2]);
  }
  if (K.crown) {   // the Shadow King's crown on top of the helm
    const C = K.crown; rect(hx - 4, hy - 14, 9, 2, C[0]); rect(hx - 4, hy - 13, 9, 1, C[1]);
    for (const px of [-4, -1, 2, 4]) rect(hx + px, hy - 16, 1, 2, C[0]);
    dot(hx, hy - 14, C[2]); dot(hx + 3, hy - 14, C[2]); dot(hx - 1, hy - 17, C[0]);
  }
}
const QUIVER = { quiver: ['#5a4330', '#3f2f22'] };
function quiverDraw(K, shY, hipY) {
  line(-6, shY - 1, -3, hipY - 2, K.quiver[0], 3); line(-5, shY, -2, hipY - 2, K.quiver[1]);
  dot(-7, shY - 3, '#d8d0bb'); dot(-5, shY - 4, '#8a3b33'); dot(-6, shY - 2, '#9a7f5a');
}
