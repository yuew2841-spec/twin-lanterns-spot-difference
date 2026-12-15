// Procedural picture painting for Twin Lanterns.
// Every scene is drawn twice: variant 0 is the original, variant 1 is the
// twin with a handful of details quietly altered. A seeded scatter keeps
// stars, speckles and ripples identical on both sides, so the only things
// that differ are the intended differences.
import { PANEL_W as W, PANEL_H as H } from './levels.js';

// Deterministic scatter: same seed, same layout, on both panels.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x0, y0, x1, y1, stroke, width = 2) {
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = 'round'; c.stroke();
}
function glow(c, x, y, r, rgba) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
function stars(c, seed, count, ymax, alpha = 0.9) {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * W, y = rand() * ymax, r = 0.7 + rand() * 1.5;
    circle(c, x, y, r, `rgba(255,248,225,${alpha * (0.35 + rand() * 0.65)})`);
  }
}
function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 34 * s, 13 * s, fill);
  ellipse(c, x - 24 * s, y + 4 * s, 24 * s, 10 * s, fill);
  ellipse(c, x + 26 * s, y + 4 * s, 26 * s, 11 * s, fill);
  ellipse(c, x + 2 * s, y - 8 * s, 24 * s, 12 * s, fill);
}
function lantern(c, x, y, r, body, t, phase = 0) {
  const flick = 0.85 + 0.15 * Math.sin(t * 3 + phase);
  glow(c, x, y, r * 3.1, `rgba(255,190,90,${0.34 * flick})`);
  ellipse(c, x, y, r * 0.82, r, body);
  c.strokeStyle = 'rgba(90,30,20,0.35)'; c.lineWidth = 1.2;
  for (const k of [-0.5, 0, 0.5]) {
    c.beginPath(); c.ellipse(x, y, Math.max(2, r * 0.82 * Math.abs(k) + 2), r, 0, 0, Math.PI * 2); c.stroke();
  }
  rrect(c, x - r * 0.34, y - r - 4, r * 0.68, 6, 2, '#5a3423');
  rrect(c, x - r * 0.34, y + r - 2, r * 0.68, 6, 2, '#5a3423');
  line(c, x, y + r + 4, x, y + r + 16, '#c94f3d', 2.5);
  circle(c, x, y + r + 18, 3, '#e8b64c');
  ellipse(c, x - r * 0.3, y - r * 0.35, r * 0.22, r * 0.34, 'rgba(255,255,240,0.5)');
}
function pine(c, x, y, s, dark, snow) {
  rrect(c, x - 3 * s, y - 14 * s, 6 * s, 16 * s, 2, '#4a3220');
  for (let i = 0; i < 3; i++) {
    const wdt = (30 - i * 7) * s, top = y - (58 - i * 17) * s, bot = y - (16 + i * 15) * s;
    poly(c, [[x - wdt, bot], [x + wdt, bot], [x, top]], dark);
    if (snow) poly(c, [[x - wdt * 0.55, bot - 9 * s], [x + wdt * 0.55, bot - 9 * s], [x, top]], snow);
  }
}
function windowLit(c, x, y, w, h, lit = true) {
  rrect(c, x - 2, y - 2, w + 4, h + 4, 3, 'rgba(40,26,30,0.55)');
  rrect(c, x, y, w, h, 2, lit ? '#ffd98a' : '#2c3448');
  if (lit) glow(c, x + w / 2, y + h / 2, w * 1.5, 'rgba(255,205,110,0.30)');
  line(c, x + w / 2, y, x + w / 2, y + h, 'rgba(70,45,35,0.7)', 1.6);
  line(c, x, y + h / 2, x + w, y + h / 2, 'rgba(70,45,35,0.7)', 1.6);
}
function house(c, x, y, w, h, wall, roof) {
  rrect(c, x, y, w, h, 4, wall);
  poly(c, [[x - 8, y + 4], [x + w + 8, y + 4], [x + w / 2, y - h * 0.52]], roof);
  poly(c, [[x - 8, y + 4], [x + w / 2, y - h * 0.52], [x + w / 2, y + 4]], 'rgba(255,255,255,0.10)');
}

/* ------------------------------------------------------------------ */
/* Level 1 — Harbor Dusk                                               */
/* ------------------------------------------------------------------ */
function harbor(c, twin, t) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#2e3a6e'], [0.42, '#8a5a8e'], [0.62, '#e8845f'], [0.72, '#f7b267']]);
  c.fillRect(0, 0, W, H);
  stars(c, 11, 46, 150, 0.75);
  cloud(c, 96, 62, 1, 'rgba(255,205,180,0.35)');
  cloud(c, 300, 40, 0.8, 'rgba(255,190,190,0.28)');
  cloud(c, 492, 150, 0.7, 'rgba(255,180,160,0.25)');
  // Sun (difference: swollen on the twin)
  const sunR = twin ? 44 : 30;
  glow(c, 438, 92, sunR * 3.4, 'rgba(255,180,90,0.55)');
  circle(c, 438, 92, sunR, grad(c, 438, 92 - sunR, 438, 92 + sunR, [[0, '#ffe9a8'], [1, '#ff9e57']]));
  // Gulls (difference: one extra on the twin)
  const gulls = [[250, 84], [282, 58], [352, 96], [150, 110]];
  if (twin) gulls.push([318, 66]);
  c.strokeStyle = 'rgba(35,30,60,0.85)'; c.lineWidth = 2.4; c.lineCap = 'round';
  for (const [gx, gy] of gulls) {
    const flap = Math.sin(t * 4 + gx) * 3;
    c.beginPath();
    c.moveTo(gx - 11, gy + flap); c.quadraticCurveTo(gx - 4, gy - 6, gx, gy);
    c.quadraticCurveTo(gx + 4, gy - 6, gx + 11, gy + flap);
    c.stroke();
  }
  // Far headland
  poly(c, [[0, 268], [120, 216], [250, 252], [380, 224], [560, 262], [560, 300], [0, 300]], '#4a4470');
  // Sea
  c.fillStyle = grad(c, 0, 288, 0, H, [[0, '#c96f63'], [0.25, '#7a5a86'], [1, '#2c3a66']]);
  c.fillRect(0, 288, W, H - 288);
  const rand = rng(23);
  for (let i = 0; i < 70; i++) {
    const x = rand() * W, y = 296 + rand() * 126, len = 8 + rand() * 26;
    const nearSun = Math.max(0, 1 - Math.abs(x - 438) / 190);
    line(c, x, y, x + len, y, `rgba(255,${190 + nearSun * 50},140,${0.14 + nearSun * 0.4})`, 2);
  }
  // Quay
  poly(c, [[0, 300], [400, 300], [430, 344], [0, 352]], '#5d4a52');
  poly(c, [[0, 300], [400, 300], [404, 312], [0, 314]], '#7a5f60');
  // Houses along the quay
  house(c, 34, 214, 104, 88, '#e8b48c', '#8e4a52');
  house(c, 150, 228, 88, 74, '#d98e7a', '#6e4460');
  house(c, 316, 222, 96, 80, '#e6c39a', '#96505a');
  // Chimney with smoke (difference: gone on the twin)
  if (!twin) {
    rrect(c, 84, 158, 16, 34, 2, '#9a5a52');
    rrect(c, 80, 152, 24, 9, 3, '#7c454c');
    for (let i = 0; i < 4; i++) {
      const sy = 142 - i * 15, sx = 92 + Math.sin(t * 1.4 + i) * 4 + i * 5;
      circle(c, sx, sy, 6 + i * 2.6, `rgba(240,230,235,${0.5 - i * 0.1})`);
    }
  }
  windowLit(c, 56, 238, 20, 26); windowLit(c, 98, 238, 20, 26);
  windowLit(c, 172, 250, 18, 24); windowLit(c, 204, 250, 18, 24, false);
  rrect(c, 76, 272, 22, 30, 8, '#6e3f46');
  // Cafe awning (difference: colour)
  const awn = twin ? '#3f8e8a' : '#c94f5e';
  for (let i = 0; i < 6; i++) {
    poly(c, [[322 + i * 14, 232], [336 + i * 14, 232], [340 + i * 14, 252], [318 + i * 14, 252]],
      i % 2 ? '#f3e3c8' : awn);
  }
  windowLit(c, 336, 260, 24, 28); windowLit(c, 376, 260, 20, 28);
  // String lights over the quay
  c.strokeStyle = 'rgba(30,25,50,0.8)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(20, 196); c.quadraticCurveTo(220, 238, 420, 200); c.stroke();
  for (let i = 0; i <= 10; i++) {
    const k = i / 10, x = 20 + 400 * k, y = 196 + 40 * 2 * k * (1 - k) + 4 * k;
    const cols = ['#ffd98a', '#ff9e7a', '#9adbc8', '#ffb3c8'];
    glow(c, x, y + 6, 13, 'rgba(255,205,120,0.4)');
    circle(c, x, y + 6, 4, cols[i % 4]);
  }
  // Lighthouse on the point (difference: lamp dark on the twin)
  poly(c, [[452, 302], [536, 302], [560, 344], [440, 344]], '#4c3f55');
  for (let i = 0; i < 4; i++) {
    const y = 252 - i * 26, wdt = 30 - i * 3;
    poly(c, [[494 - wdt / 2, y], [494 + wdt / 2, y], [494 + (wdt - 3) / 2, y - 26], [494 - (wdt - 3) / 2, y - 26]],
      i % 2 ? '#e8e0d8' : '#c94f5e');
  }
  rrect(c, 478, 128, 32, 24, 3, '#3a3350');
  if (!twin) {
    glow(c, 494, 140, 52, 'rgba(255,225,150,0.65)');
    circle(c, 494, 140, 9, '#fff3c4');
    poly(c, [[494, 140], [380, 104], [384, 132]], 'rgba(255,235,170,0.20)');
  } else {
    circle(c, 494, 140, 9, '#232a42');
  }
  poly(c, [[474, 128], [514, 128], [494, 108]], '#8e4a52');
  windowLit(c, 487, 196, 14, 18);
  // Fishing boat (difference: sail colour)
  const bob = Math.sin(t * 1.6) * 2.5;
  ellipse(c, 176, 356 + bob, 62, 9, 'rgba(20,25,55,0.35)');
  poly(c, [[118, 332 + bob], [238, 332 + bob], [216, 356 + bob], [140, 356 + bob]], '#7c4a3a');
  poly(c, [[118, 332 + bob], [238, 332 + bob], [232, 342 + bob], [126, 342 + bob]], '#a86850');
  line(c, 176, 332 + bob, 176, 252 + bob, '#4a3226', 4);
  poly(c, [[182, 258 + bob], [182, 326 + bob], [228, 326 + bob]], twin ? '#3f8e8a' : '#d9574f');
  poly(c, [[170, 266 + bob], [170, 326 + bob], [132, 326 + bob]], '#f3e3c8');
  poly(c, [[176, 252 + bob], [198, 258 + bob], [176, 266 + bob]], '#e8b64c');
  lantern(c, 226, 316 + bob, 9, '#e86a4f', t, 2);
  // Small rowboat + crates + barrels
  poly(c, [[300, 368], [372, 368], [356, 386], [314, 386]], '#5d6e8a');
  line(c, 322, 368, 306, 350, '#4a3226', 3);
  rrect(c, 40, 316, 30, 26, 3, '#9a7248'); rrect(c, 74, 322, 26, 20, 3, '#86603c');
  line(c, 40, 329, 70, 329, '#6e4e2e', 2); line(c, 55, 316, 55, 342, '#6e4e2e', 2);
  ellipse(c, 262, 330, 13, 16, '#8a5a40'); ellipse(c, 262, 316, 13, 5, '#a8744e');
  // Foreground vignette water sparkle
  glow(c, 438, 330, 90, 'rgba(255,170,100,0.22)');
}

/* ------------------------------------------------------------------ */
/* Level 2 — Lantern Night Market                                      */
/* ------------------------------------------------------------------ */
function market(c, twin, t) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#191d3d'], [0.55, '#33264f'], [1, '#4a2c4a']]);
  c.fillRect(0, 0, W, H);
  stars(c, 31, 90, 190);
  circle(c, 516, 44, 17, '#f5ead0'); circle(c, 508, 38, 15, '#1d2145');
  // Rooftop silhouettes
  poly(c, [[0, 190], [90, 150], [190, 190], [190, 430], [0, 430]], '#241c3a');
  poly(c, [[360, 200], [470, 152], [560, 196], [560, 430], [360, 430]], '#201936');
  poly(c, [[150, 216], [280, 176], [410, 216], [410, 430], [150, 430]], '#2b2144');
  const rand = rng(41);
  for (let i = 0; i < 26; i++) {
    const x = 16 + rand() * 528, y = 200 + rand() * 90;
    if (rand() > 0.35) rrect(c, x, y, 11, 15, 2, `rgba(255,${190 + rand() * 40},120,${0.5 + rand() * 0.5})`);
  }
  // Ground
  c.fillStyle = grad(c, 0, 356, 0, H, [[0, '#3d2c46'], [1, '#241a30']]);
  c.fillRect(0, 356, W, H - 356);
  for (let i = 0; i < 8; i++) ellipse(c, 40 + i * 70, 392 + (i % 2) * 22, 30, 7, 'rgba(255,190,130,0.10)');
  // Lantern strings
  const strings = [
    { x0: -10, y0: 60, x1: 300, y1: 44, sag: 52, n: 7 },
    { x0: 250, y0: 40, x1: 570, y1: 74, sag: 56, n: 7 },
    { x0: 30, y0: 150, x1: 530, y1: 132, sag: 44, n: 9 },
  ];
  const cols = ['#e85447', '#f2a541', '#e87a9a', '#f7d154', '#7ac8a9'];
  strings.forEach((s, si) => {
    c.strokeStyle = 'rgba(10,8,25,0.9)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(s.x0, s.y0);
    c.quadraticCurveTo((s.x0 + s.x1) / 2, Math.max(s.y0, s.y1) + s.sag, s.x1, s.y1); c.stroke();
    for (let i = 0; i < s.n; i++) {
      const k = (i + 0.5) / s.n;
      const x = (1 - k) * (1 - k) * s.x0 + 2 * (1 - k) * k * ((s.x0 + s.x1) / 2) + k * k * s.x1;
      const y = (1 - k) * (1 - k) * s.y0 + 2 * (1 - k) * k * (Math.max(s.y0, s.y1) + s.sag) + k * k * s.y1;
      // Difference: one lantern missing from the top-right string on the twin.
      if (twin && si === 1 && i === 3) continue;
      lantern(c, x, y + 16, 13, cols[(i + si * 2) % cols.length], t, i * 1.3 + si);
    }
  });
  // Great lantern (difference: red -> gold)
  line(c, 104, 30, 104, 62, '#0e0c22', 3);
  lantern(c, 104, 104, 40, twin ? '#f2b33d' : '#d93b30', t, 0.5);
  circle(c, 104, 104, 13, 'rgba(255,240,200,0.85)');
  // Noodle sign (difference: emblem star -> moon)
  line(c, 300, 104, 300, 122, '#0e0c22', 3);
  rrect(c, 272, 122, 56, 56, 10, '#7c2d3e');
  rrect(c, 277, 127, 46, 46, 8, '#f3e3c8');
  glow(c, 300, 150, 44, 'rgba(255,200,120,0.35)');
  if (!twin) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8 : 18;
      const px = 300 + Math.cos(a) * r, py = 150 + Math.sin(a) * r;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fillStyle = '#d93b30'; c.fill();
  } else {
    circle(c, 300, 150, 17, '#31559e');
    circle(c, 308, 144, 14, '#f3e3c8');
  }
  // Roof cat (difference: gone on the twin)
  if (!twin) {
    ellipse(c, 466, 176, 20, 11, '#141126');
    circle(c, 484, 166, 10, '#141126');
    poly(c, [[477, 160], [479, 148], [485, 157]], '#141126');
    poly(c, [[486, 157], [492, 148], [493, 160]], '#141126');
    c.strokeStyle = '#141126'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(448, 178); c.quadraticCurveTo(432, 168, 438, 150); c.stroke();
    circle(c, 481, 165, 1.8, '#ffd98a'); circle(c, 488, 165, 1.8, '#ffd98a');
  }
  // Left stall with steamer stack (difference: one basket missing)
  rrect(c, 36, 286, 120, 12, 4, '#6e4630');
  rrect(c, 44, 298, 10, 62, 3, '#54341f'); rrect(c, 138, 298, 10, 62, 3, '#54341f');
  poly(c, [[26, 286], [166, 286], [146, 252], [46, 252]], '#a63d4a');
  for (let i = 0; i < 5; i++) poly(c, [[46 + i * 20, 252], [56 + i * 20, 252], [62 + i * 20, 286], [38 + i * 20, 286]], i % 2 ? '#f3e3c8' : '#a63d4a');
  const baskets = twin ? 2 : 3;
  for (let i = 0; i < baskets; i++) {
    ellipse(c, 84, 282 - i * 17, 30, 10, '#c99a5e');
    rrect(c, 54, 272 - i * 17, 60, 12, 5, '#b98a52');
    ellipse(c, 84, 272 - i * 17, 30, 9, '#e0b878');
  }
  for (let i = 0; i < 3; i++) {
    const sx = 70 + i * 14, sy = 246 - baskets * 8 - ((t * 14 + i * 9) % 26);
    circle(c, sx, sy, 6 + i * 2, 'rgba(245,240,255,0.30)');
  }
  lantern(c, 140, 268, 11, '#f2a541', t, 3);
  // Centre stall (difference: awning colour)
  rrect(c, 196, 300, 168, 12, 4, '#6e4630');
  rrect(c, 206, 312, 10, 52, 3, '#54341f'); rrect(c, 344, 312, 10, 52, 3, '#54341f');
  const awn = twin ? '#3f7e9e' : '#7a4a9e';
  for (let i = 0; i < 7; i++) {
    poly(c, [[188 + i * 26, 262], [214 + i * 26, 262], [220 + i * 26, 244], [182 + i * 26, 244]], i % 2 ? '#f3e3c8' : awn);
    circle(c, 201 + i * 26, 264, 7, i % 2 ? '#f3e3c8' : awn);
  }
  // Goods: jars, fruit piles, hanging charms
  const jarCols = ['#c96f4a', '#7ac8a9', '#e8b64c', '#b45a7a', '#6a8ec9'];
  jarCols.forEach((col, i) => {
    const x = 222 + i * 30;
    ellipse(c, x, 288, 12, 13, col); rrect(c, x - 6, 270, 12, 7, 2, '#54341f');
    ellipse(c, x - 4, 282, 3.5, 6, 'rgba(255,255,255,0.45)');
  });
  for (let i = 0; i < 6; i++) circle(c, 232 + (i % 3) * 15, 330 - Math.floor(i / 3) * 13, 8, i % 2 ? '#e85447' : '#f2a541');
  for (let i = 0; i < 6; i++) circle(c, 306 + (i % 3) * 15, 330 - Math.floor(i / 3) * 13, 8, i % 2 ? '#a8c256' : '#e87a9a');
  // Right stall: silk bolts + lantern pole
  rrect(c, 404, 300, 128, 12, 4, '#6e4630');
  rrect(c, 412, 312, 10, 52, 3, '#54341f'); rrect(c, 514, 312, 10, 52, 3, '#54341f');
  poly(c, [[394, 262], [542, 262], [520, 232], [416, 232]], '#31559e');
  for (let i = 0; i < 5; i++) poly(c, [[416 + i * 21, 232], [427 + i * 21, 232], [437 + i * 21, 262], [408 + i * 21, 262]], i % 2 ? '#f3e3c8' : '#31559e');
  const silks = ['#e85447', '#f2a541', '#7ac8a9', '#b45a9e'];
  silks.forEach((col, i) => {
    const x = 428 + i * 26;
    rrect(c, x, 268, 16, 32, 4, col);
    ellipse(c, x + 8, 268, 8, 4, '#f3e3c8');
  });
  lantern(c, 520, 282, 12, '#e87a9a', t, 5);
  // Shoppers as soft silhouettes
  const person = (x, y, s, col) => {
    circle(c, x, y - 34 * s, 8 * s, '#e8b48c');
    poly(c, [[x - 11 * s, y], [x + 11 * s, y], [x + 7 * s, y - 27 * s], [x - 7 * s, y - 27 * s]], col);
  };
  person(178, 392, 1, '#31559e'); person(386, 398, 1.1, '#a63d4a'); person(96, 404, 0.9, '#3f7e6e');
  glow(c, 280, 330, 190, 'rgba(255,170,90,0.12)');
}

/* ------------------------------------------------------------------ */
/* Level 3 — Snowpeak Camp                                             */
/* ------------------------------------------------------------------ */
function snow(c, twin, t) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#101c3d'], [0.5, '#27406e'], [0.78, '#5a7aa8']]);
  c.fillRect(0, 0, W, H);
  stars(c, 53, 130, 250);
  // Moon (difference: crescent -> full)
  glow(c, 476, 68, 62, 'rgba(230,240,255,0.4)');
  circle(c, 476, 68, 26, '#f2ecd8');
  if (!twin) circle(c, 462, 58, 23, '#16264c');
  circle(c, 486, 78, 5, 'rgba(190,185,165,0.6)'); circle(c, 470, 84, 3.5, 'rgba(190,185,165,0.5)');
  // Aurora ribbons
  for (let band = 0; band < 2; band++) {
    c.beginPath();
    for (let x = 0; x <= W; x += 14) {
      const y = 56 + band * 30 + Math.sin(x / 90 + t * 0.35 + band * 2) * 16 + x * 0.05;
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    for (let x = W; x >= 0; x -= 14) {
      const y = 96 + band * 30 + Math.sin(x / 90 + t * 0.35 + band * 2) * 16 + x * 0.05;
      c.lineTo(x, y);
    }
    c.closePath();
    c.fillStyle = band ? 'rgba(120,220,200,0.10)' : 'rgba(110,255,190,0.16)';
    c.fill();
  }
  // Peaks
  poly(c, [[-20, 300], [112, 108], [250, 300]], '#3d5480');
  poly(c, [[112, 108], [250, 300], [150, 300]], '#2e4266');
  poly(c, [[84, 150], [112, 108], [142, 152], [126, 142], [112, 156], [98, 140]], '#eef4fb');
  poly(c, [[210, 300], [360, 140], [510, 300]], '#465f8c');
  poly(c, [[360, 140], [510, 300], [410, 300]], '#354c74');
  poly(c, [[330, 178], [360, 140], [392, 180], [374, 168], [360, 184], [345, 166]], '#eef4fb');
  poly(c, [[430, 300], [520, 196], [580, 300]], '#3d5480');
  // Summit flag (difference: colour)
  line(c, 112, 108, 112, 84, '#20263c', 3);
  poly(c, [[112, 84], [140, 91], [112, 100]], twin ? '#3f8e8a' : '#e85447');
  // Snowfield
  c.fillStyle = grad(c, 0, 288, 0, H, [[0, '#dfeaf6'], [1, '#aec6e2']]);
  c.beginPath(); c.moveTo(0, 300);
  c.quadraticCurveTo(160, 282, 320, 298); c.quadraticCurveTo(460, 312, 560, 296);
  c.lineTo(560, H); c.lineTo(0, H); c.closePath(); c.fill();
  const rand = rng(67);
  for (let i = 0; i < 90; i++) {
    circle(c, rand() * W, 306 + rand() * 118, 1 + rand() * 1.6, 'rgba(255,255,255,0.75)');
  }
  // Pine forest fringe
  pine(c, 36, 330, 1.15, '#1e3d3a', '#dfeaf6');
  pine(c, 70, 344, 0.9, '#24504a', '#dfeaf6');
  pine(c, 520, 336, 1.05, '#1e3d3a', '#dfeaf6');
  pine(c, 486, 322, 0.8, '#24504a', '#dfeaf6');
  // Difference: an extra pine on the twin
  if (twin) pine(c, 316, 292, 1.0, '#1e3d3a', '#dfeaf6');
  else pine(c, 316, 292, 0.55, '#2a5a52', '#dfeaf6');
  // Tent (difference: colour)
  ellipse(c, 164, 348, 86, 13, 'rgba(90,120,170,0.4)');
  const tent = twin ? '#3a6ea8' : '#e07a3a';
  poly(c, [[92, 344], [236, 344], [164, 258]], tent);
  poly(c, [[164, 258], [236, 344], [196, 344]], 'rgba(0,0,0,0.16)');
  poly(c, [[164, 258], [196, 344], [132, 344]], '#f7c873');
  glow(c, 164, 318, 40, 'rgba(255,190,100,0.5)');
  poly(c, [[164, 292], [182, 344], [146, 344]], '#8a5a2e');
  line(c, 164, 258, 164, 240, '#20263c', 3);
  poly(c, [[164, 240], [186, 246], [164, 254]], '#e85447');
  line(c, 92, 344, 66, 362, '#5a6a86', 2); line(c, 236, 344, 262, 362, '#5a6a86', 2);
  // Campfire (difference: flame shrank on the twin)
  ellipse(c, 272, 368, 44, 10, 'rgba(90,120,170,0.45)');
  glow(c, 272, 348, twin ? 34 : 58, 'rgba(255,160,70,0.55)');
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    circle(c, 272 + Math.cos(a) * 30, 362 + Math.sin(a) * 7, 7, '#6a748c');
  }
  line(c, 248, 362, 296, 352, '#5a3d22', 7); line(c, 296, 362, 248, 352, '#6e4a2a', 7);
  const fh = twin ? 26 : 46, fw = twin ? 13 : 20;
  const flick = Math.sin(t * 9) * 3;
  poly(c, [[272 - fw, 358], [272 + fw, 358], [272 + flick, 358 - fh]], '#e86a2e');
  poly(c, [[272 - fw * 0.62, 358], [272 + fw * 0.62, 358], [272 - flick * 0.6, 358 - fh * 0.72]], '#f7a83d');
  poly(c, [[272 - fw * 0.32, 358], [272 + fw * 0.32, 358], [272, 358 - fh * 0.45]], '#ffe9a8');
  for (let i = 0; i < 5; i++) {
    const sy = 340 - ((t * 22 + i * 13) % 44);
    circle(c, 272 + Math.sin(t * 2 + i * 2) * 7, sy, 2.2, 'rgba(255,200,120,0.85)');
  }
  // Log seats + mugs
  rrect(c, 216, 376, 52, 13, 6, '#6e4a2a'); rrect(c, 284, 376, 52, 13, 6, '#6e4a2a');
  circle(c, 242, 382, 5, '#c9a06a'); circle(c, 310, 382, 5, '#c9a06a');
  // Snowman (difference: scarf missing on the twin)
  ellipse(c, 414, 362, 42, 9, 'rgba(90,120,170,0.4)');
  circle(c, 414, 338, 30, '#f4f8fc'); circle(c, 414, 296, 22, '#f8fbfe'); circle(c, 414, 264, 16, '#ffffff');
  circle(c, 408, 260, 2.4, '#20263c'); circle(c, 420, 260, 2.4, '#20263c');
  poly(c, [[414, 264], [438, 269], [414, 272]], '#e87a2e');
  circle(c, 414, 292, 3, '#20263c'); circle(c, 414, 306, 3, '#20263c'); circle(c, 414, 334, 3.4, '#20263c');
  line(c, 394, 296, 362, 272, '#5a3d22', 4); line(c, 434, 296, 464, 276, '#5a3d22', 4);
  rrect(c, 396, 240, 36, 8, 3, '#31559e'); rrect(c, 402, 218, 24, 24, 3, '#3a6ea8');
  if (!twin) {
    rrect(c, 394, 276, 40, 11, 5, '#d93b30');
    rrect(c, 424, 284, 12, 30, 4, '#c03228');
    line(c, 424, 296, 436, 296, '#f3e3c8', 3); line(c, 424, 306, 436, 306, '#f3e3c8', 3);
  }
  // Sled + lantern post
  poly(c, [[470, 386], [536, 386], [526, 372], [482, 372]], '#a63d4a');
  line(c, 466, 392, 540, 392, '#6e4a2a', 4);
  line(c, 52, 392, 52, 330, '#3a3f55', 4);
  lantern(c, 52, 318, 13, '#f2a541', t, 1);
  // Falling snow
  const snowRand = rng(71);
  for (let i = 0; i < 70; i++) {
    const x = (snowRand() * W + t * 12) % W;
    const y = (snowRand() * H + t * 26) % H;
    circle(c, x, y, 1.4 + snowRand() * 1.8, 'rgba(255,255,255,0.8)');
  }
}

/* ------------------------------------------------------------------ */
/* Level 4 — Autumn Garden                                             */
/* ------------------------------------------------------------------ */
function garden(c, twin, t) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#7ec8e8'], [0.5, '#bfe3ee'], [0.72, '#f7e3b8']]);
  c.fillRect(0, 0, W, H);
  glow(c, 66, 56, 70, 'rgba(255,230,160,0.7)');
  circle(c, 66, 56, 26, '#fff0b8');
  cloud(c, 210, 58, 0.95, 'rgba(255,255,255,0.9)');
  cloud(c, 470, 108, 0.75, 'rgba(255,255,255,0.8)');
  cloud(c, 340, 36, 0.65, 'rgba(255,255,255,0.75)');
  // Kite (difference: drifted sideways on the twin)
  const kx = twin ? 404 : 352, ky = 76;
  line(c, kx, ky + 22, 300, 240, 'rgba(90,70,60,0.65)', 1.6);
  poly(c, [[kx, ky - 26], [kx + 22, ky], [kx, ky + 30], [kx - 22, ky]], '#e85447');
  poly(c, [[kx, ky - 26], [kx + 22, ky], [kx, ky]], '#f2a541');
  poly(c, [[kx, ky], [kx, ky + 30], [kx - 22, ky]], '#7ac8a9');
  for (let i = 0; i < 3; i++) {
    const bx = kx - 14 - i * 16, by = ky + 40 + i * 20 + Math.sin(t * 3 + i) * 3;
    poly(c, [[bx, by], [bx + 12, by + 5], [bx, by + 10]], ['#e85447', '#f2a541', '#31559e'][i]);
  }
  // Distant hills + cottage
  poly(c, [[0, 252], [150, 196], [320, 244], [470, 204], [560, 240], [560, 300], [0, 300]], '#8ab87a');
  house(c, 428, 196, 76, 54, '#f3e3c8', '#a63d4a');
  windowLit(c, 446, 216, 16, 20, false); windowLit(c, 472, 216, 16, 20, false);
  rrect(c, 458, 228, 18, 22, 7, '#7c4a3a');
  // Lawn
  c.fillStyle = grad(c, 0, 268, 0, H, [[0, '#9cc46e'], [1, '#6e9e4e']]);
  c.beginPath(); c.moveTo(0, 278);
  c.quadraticCurveTo(200, 258, 380, 276); c.quadraticCurveTo(490, 286, 560, 274);
  c.lineTo(560, H); c.lineTo(0, H); c.closePath(); c.fill();
  const rand = rng(83);
  for (let i = 0; i < 130; i++) {
    const x = rand() * W, y = 286 + rand() * 138;
    line(c, x, y, x + 2, y - 6, `rgba(60,110,50,${0.35 + rand() * 0.4})`, 1.6);
  }
  // Winding path
  poly(c, [[250, 430], [300, 430], [330, 340], [352, 282], [330, 278], [300, 336]], '#e3cf9f');
  for (let i = 0; i < 6; i++) ellipse(c, 292 + i * 7, 414 - i * 24, 17 - i, 6, 'rgba(190,165,115,0.8)');
  // Big maple (difference: one branch cluster crimson on the twin)
  poly(c, [[104, 330], [122, 330], [116, 238], [110, 238]], '#6e4a2e');
  line(c, 113, 252, 66, 206, '#6e4a2e', 7); line(c, 114, 244, 168, 200, '#6e4a2e', 7);
  const blobs = [
    [70, 176, 44, '#e8842e'], [128, 148, 52, '#f2a541'], [182, 182, 42, '#e87a2e'],
    [104, 206, 40, '#d96a2e'], [156, 214, 36, '#f2b33d'],
  ];
  for (const [x, y, r, col] of blobs) circle(c, x, y, r, col);
  circle(c, 118, 128, 30, twin ? '#c22e3a' : '#f7c873');
  const leafRand = rng(89);
  for (let i = 0; i < 60; i++) {
    const a = leafRand() * Math.PI * 2, d = leafRand() * 78;
    circle(c, 126 + Math.cos(a) * d, 180 + Math.sin(a) * d * 0.72, 3 + leafRand() * 4,
      ['#f7c873', '#e8842e', '#d96a2e', '#f2a541'][i % 4]);
  }
  // Falling leaves
  for (let i = 0; i < 16; i++) {
    const lx = 60 + ((i * 67 + t * 18) % 440);
    const ly = 150 + ((i * 43 + t * 24) % 250);
    ellipse(c, lx, ly, 5, 3, ['#e8842e', '#f2a541', '#d9574f'][i % 3], t + i);
  }
  // Fence + garden lantern (difference: dark on the twin)
  for (let i = 0; i < 7; i++) {
    const x = 372 + i * 28;
    rrect(c, x, 252, 9, 44, 3, '#a87c52');
    poly(c, [[x, 252], [x + 9, 252], [x + 4.5, 242]], '#a87c52');
  }
  rrect(c, 366, 264, 196, 7, 3, '#966e46'); rrect(c, 366, 282, 196, 7, 3, '#966e46');
  line(c, 492, 296, 492, 232, '#4a3a2c', 5);
  poly(c, [[472, 196], [512, 196], [492, 176]], '#5a4632');
  rrect(c, 476, 196, 32, 38, 4, '#4a3a2c');
  if (!twin) {
    glow(c, 492, 215, 46, 'rgba(255,205,110,0.6)');
    rrect(c, 481, 201, 22, 28, 3, '#ffd98a');
  } else {
    rrect(c, 481, 201, 22, 28, 3, '#39435a');
  }
  // Bench (difference: cushion colour)
  ellipse(c, 196, 330, 62, 9, 'rgba(60,90,45,0.4)');
  rrect(c, 140, 262, 112, 10, 4, '#8a5f3a'); rrect(c, 140, 278, 112, 10, 4, '#8a5f3a');
  rrect(c, 146, 252, 8, 66, 3, '#6e4a2a'); rrect(c, 238, 252, 8, 66, 3, '#6e4a2a');
  rrect(c, 136, 298, 120, 12, 5, '#96683e');
  rrect(c, 168, 284, 56, 17, 8, twin ? '#3f8e8a' : '#c94f6e');
  rrect(c, 146, 310, 9, 22, 3, '#5a3d22'); rrect(c, 238, 310, 9, 22, 3, '#5a3d22');
  // Picnic blanket + basket
  poly(c, [[250, 392], [356, 392], [374, 424], [236, 424]], '#d9574f');
  for (let i = 0; i < 4; i++) line(c, 262 + i * 28, 392, 252 + i * 32, 424, 'rgba(255,240,220,0.75)', 5);
  rrect(c, 292, 368, 44, 26, 5, '#b98a52');
  c.beginPath(); c.arc(314, 368, 20, Math.PI, 0); c.strokeStyle = '#966e46'; c.lineWidth = 5; c.stroke();
  circle(c, 272, 384, 9, '#e85447'); circle(c, 348, 388, 9, '#f2a541');
  // Pond with ducks (difference: one duck gone on the twin)
  ellipse(c, 420, 356, 104, 40, '#7ab8d9');
  ellipse(c, 420, 350, 92, 33, '#93cbe8');
  for (let i = 0; i < 12; i++) {
    const x = 348 + rand() * 150, y = 332 + rand() * 44;
    line(c, x, y, x + 16, y, 'rgba(255,255,255,0.55)', 2);
  }
  const duck = (x, y, s) => {
    ellipse(c, x, y, 17 * s, 11 * s, '#f7f2e2');
    circle(c, x + 14 * s, y - 9 * s, 8 * s, '#f7f2e2');
    poly(c, [[x + 20 * s, y - 10 * s], [x + 30 * s, y - 7 * s], [x + 20 * s, y - 4 * s]], '#f2a541');
    circle(c, x + 16 * s, y - 11 * s, 1.8 * s, '#2c2c34');
    ellipse(c, x - 3 * s, y - 2 * s, 9 * s, 6 * s, '#e8dfc8');
    ellipse(c, x, y + 10 * s, 20 * s, 4 * s, 'rgba(255,255,255,0.5)');
  };
  duck(386, 344, 1);
  if (!twin) duck(452, 362, 0.85);
  // Reeds + lily pads
  for (const rx of [330, 344, 508, 522]) {
    line(c, rx, 372, rx - 4, 330, '#4e7e42', 3.5);
    ellipse(c, rx - 4, 326, 4, 10, '#8a5f3a');
  }
  ellipse(c, 472, 336, 15, 6, '#5a9e52'); ellipse(c, 362, 368, 13, 5, '#5a9e52');
  circle(c, 472, 332, 5, '#f2a8c0');
  // Pumpkins (difference: one missing on the twin)
  const pumpkin = (x, y, r) => {
    ellipse(c, x, y, r, r * 0.82, '#e87a2e');
    ellipse(c, x, y, r * 0.55, r * 0.82, '#f08a3a');
    rrect(c, x - 3, y - r * 0.82 - 8, 6, 10, 2, '#4e7e42');
  };
  pumpkin(66, 362, 24); pumpkin(122, 372, 19);
  if (!twin) pumpkin(96, 340, 16);
  // Mushrooms (difference: an extra one sprouts on the twin)
  const mushroom = (x, y, s) => {
    rrect(c, x - 5 * s, y - 14 * s, 10 * s, 15 * s, 4, '#f3e8d8');
    c.beginPath(); c.arc(x, y - 12 * s, 15 * s, Math.PI, 0); c.closePath();
    c.fillStyle = '#d94f43'; c.fill();
    circle(c, x - 6 * s, y - 19 * s, 3 * s, '#fff4e0');
    circle(c, x + 5 * s, y - 23 * s, 2.4 * s, '#fff4e0');
  };
  mushroom(508, 398, 1);
  if (twin) mushroom(172, 392, 0.95);
  // Flower beds
  const flowerRand = rng(97);
  for (let i = 0; i < 42; i++) {
    const x = 16 + flowerRand() * 528, y = 330 + flowerRand() * 92;
    if (x > 316 && x < 530 && y > 316 && y < 400) continue;
    circle(c, x, y, 3.2, ['#e87a9a', '#f7d154', '#ffffff', '#b48ad9'][i % 4]);
    circle(c, x, y, 1.3, '#e8842e');
  }
}

const PAINTERS = { harbor, market, snow, garden };

export function drawScene(ctx, levelId, twin, t) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  PAINTERS[levelId](ctx, twin, t);
  ctx.restore();
}
