// Twin Lanterns — game flow, input and board rendering.
// The two pictures are painted by scenes.js; this file owns the state:
// which differences are found, the clock, hints, mistakes and screens.
import { LEVELS, PANEL_W, PANEL_H } from './levels.js';
import { drawScene } from './scenes.js';
import { sfx } from './audio.js';

const MARGIN = 16, GAP = 20, TOP = 18;
const PANEL_X = [MARGIN, MARGIN + PANEL_W + GAP];

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const el = (id) => document.getElementById(id);
const ui = {
  levelName: el('levelName'), counter: el('counter'), timer: el('timer'),
  hintBtn: el('hintBtn'), pauseBtn: el('pauseBtn'), restartBtn: el('restartBtn'),
  muteBtn: el('muteBtn'), menuBtn: el('menuBtn'), dots: el('dots'), message: el('message'),
  menu: el('menuOverlay'), complete: el('completeOverlay'), pause: el('pauseOverlay'),
  levelGrid: el('levelGrid'),
};

const state = {
  levelIndex: 0,
  screen: 'play', // play | menu | complete | paused
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  elapsed: 0,
  penalty: 0,
  startedAt: null,
  hintDiff: null,
  hintUntil: 0,
  wrongMark: null, // {side, x, y, until}
  shakeUntil: 0,
  lastFoundAt: {}, // diffId -> timestamp, for the pop animation
  cursor: { side: 0, x: 0.5, y: 0.5, visible: false },
  finishedStars: 0,
};

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().diffs.length - state.found.size;
const totalTime = () => state.elapsed + state.penalty;

/* ---------------- progress (localStorage, best effort) ---------------- */
function loadProgress() {
  try { return JSON.parse(localStorage.getItem('twin-lanterns-progress') || '{}'); }
  catch { return {}; }
}
function saveProgress(p) {
  try { localStorage.setItem('twin-lanterns-progress', JSON.stringify(p)); } catch { /* private mode */ }
}

/* ---------------- level flow ---------------- */
function startLevel(index, keepScreen = false) {
  state.levelIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.elapsed = 0;
  state.penalty = 0;
  state.startedAt = performance.now();
  state.hintDiff = null;
  state.wrongMark = null;
  state.lastFoundAt = {};
  state.cursor = { side: 0, x: 0.5, y: 0.5, visible: false };
  if (!keepScreen) state.screen = 'play';
  syncHud();
  say(`Find ${level().diffs.length} differences in ${level().name}.`);
}

function starsFor() {
  const t = totalTime();
  let stars = 3;
  if (t > level().par * 1.5 || state.mistakes >= 3 || state.hintsUsed >= 2) stars = 2;
  if (t > level().par * 2.6 || state.mistakes >= 6 || state.hintsUsed >= 3) stars = 1;
  return stars;
}

function finishLevel() {
  state.screen = 'complete';
  state.finishedStars = starsFor();
  const progress = loadProgress();
  const prev = progress[level().id] || { stars: 0, best: null };
  progress[level().id] = {
    stars: Math.max(prev.stars, state.finishedStars),
    best: prev.best === null ? Math.round(totalTime()) : Math.min(prev.best, Math.round(totalTime())),
  };
  saveProgress(progress);
  el('completeTitle').innerHTML = `${level().name} <span>complete!</span>`;
  el('completeStars').innerHTML = [1, 2, 3]
    .map((i) => (i <= state.finishedStars ? '&#9733;' : '<span class="dim">&#9733;</span>')).join('');
  el('statTime').textContent = fmtTime(totalTime());
  el('statMiss').textContent = String(state.mistakes);
  el('statHint').textContent = String(state.hintsUsed);
  el('nextBtn').textContent = state.levelIndex === LEVELS.length - 1 ? 'Back to first picture' : 'Next picture →';
  say(`All ${level().diffs.length} differences found in ${level().name}.`);
  sfx.complete();
  syncHud();
}

/* ---------------- guessing ---------------- */
function guess(side, nx, ny) {
  if (state.screen !== 'play') return 'ignored';
  const hit = level().diffs.find((d) => !state.found.has(d.id)
    && Math.hypot(d.x - nx, (d.y - ny) * (PANEL_H / PANEL_W)) < d.r);
  if (hit) {
    state.found.add(hit.id);
    state.lastFoundAt[hit.id] = performance.now();
    if (state.hintDiff === hit.id) state.hintDiff = null;
    sfx.found();
    say(`Found it — ${hit.label}. ${remaining()} to go.`);
    syncHud();
    if (remaining() === 0) setTimeout(finishLevel, 650);
    return 'found';
  }
  // Clicking an already-found difference is free.
  const already = level().diffs.find((d) => state.found.has(d.id)
    && Math.hypot(d.x - nx, (d.y - ny) * (PANEL_H / PANEL_W)) < d.r);
  if (already) { say('Already marked — keep looking.'); return 'already'; }
  state.mistakes += 1;
  state.penalty += 5;
  state.wrongMark = { side, x: nx, y: ny, until: performance.now() + 650 };
  state.shakeUntil = performance.now() + 320;
  sfx.wrong();
  say('Not there — +5 seconds. The twin keeps its secret a little longer.');
  syncHud();
  return 'wrong';
}

function useHint() {
  if (state.screen !== 'play' || state.hintsLeft <= 0 || remaining() === 0) return;
  const open = level().diffs.filter((d) => !state.found.has(d.id));
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hintDiff = pick.id;
  state.hintUntil = performance.now() + 2800;
  sfx.hint();
  say('A lantern glows near one difference…');
  syncHud();
}

/* ---------------- HUD ---------------- */
function fmtTime(sec) {
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function say(text) { ui.message.textContent = text; }

function syncHud() {
  const lv = level();
  ui.levelName.textContent = `${state.levelIndex + 1}. ${lv.name}`;
  ui.counter.innerHTML = `Found <b>${state.found.size}/${lv.diffs.length}</b> &middot; `
    + `<span class="remain">${remaining()} remaining</span>`;
  ui.timer.innerHTML = `&#9201; <b>${fmtTime(totalTime())}</b>`
    + (state.penalty ? ` <span style="color:#ff9a8a">(+${state.penalty}s)</span>` : '');
  ui.hintBtn.innerHTML = `&#128161; Hint &times;${state.hintsLeft}`;
  ui.hintBtn.disabled = state.hintsLeft <= 0 || state.screen !== 'play';
  ui.dots.innerHTML = lv.diffs
    .map((d) => `<div class="dot${state.found.has(d.id) ? ' on' : ''}">&#10003;</div>`).join('');
  ui.menu.classList.toggle('show', state.screen === 'menu');
  ui.complete.classList.toggle('show', state.screen === 'complete');
  ui.pause.classList.toggle('show', state.screen === 'paused');
  if (state.screen === 'menu') buildMenu();
}

function buildMenu() {
  const progress = loadProgress();
  ui.levelGrid.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const btn = document.createElement('button');
    btn.className = 'level-btn';
    const thumb = document.createElement('canvas');
    thumb.width = PANEL_W; thumb.height = PANEL_H;
    drawScene(thumb.getContext('2d'), lv.id, false, 1.2);
    const p = progress[lv.id];
    const stars = p ? '★'.repeat(p.stars) + '☆'.repeat(3 - p.stars) : '☆☆☆';
    const meta = `${lv.diffs.length} differences${p && p.best !== null ? ` · best ${fmtTime(p.best)}` : ''}`;
    btn.append(thumb);
    btn.insertAdjacentHTML('beforeend',
      `<span class="lname">${i + 1}. ${lv.name}</span><span class="lmeta">${meta}</span>`
      + `<span class="lstars">${stars}</span>`);
    btn.addEventListener('click', () => { sfx.click(); startLevel(i); });
    ui.levelGrid.append(btn);
  });
}

/* ---------------- board rendering ---------------- */
function panelOrigin(side, now) {
  let x = PANEL_X[side];
  if (now < state.shakeUntil && state.wrongMark && state.wrongMark.side === side) {
    x += Math.sin(now / 28) * 5;
  }
  return { x, y: TOP };
}

function drawMarker(cx, cy, r, pop) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(46,160,90,0.20)'; ctx.fill();
  ctx.lineWidth = 4.5; ctx.strokeStyle = '#39d97e'; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(0, 0, r + 4, 0, Math.PI * 2); ctx.stroke();
  // check badge
  ctx.beginPath(); ctx.arc(r * 0.72, -r * 0.72, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#2e9e5b'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#eafff0'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(r * 0.72 - 6, -r * 0.72);
  ctx.lineTo(r * 0.72 - 1.5, -r * 0.72 + 5);
  ctx.lineTo(r * 0.72 + 6.5, -r * 0.72 - 5.5);
  ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}

function drawBoard(now) {
  const t = now / 1000;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, '#2c2150'); bg.addColorStop(1, '#1c1438');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let side = 0; side < 2; side++) {
    const { x, y } = panelOrigin(side, now);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.beginPath(); ctx.roundRect(x, y, PANEL_W, PANEL_H, 14);
    ctx.fillStyle = '#000'; ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, PANEL_W, PANEL_H, 14); ctx.clip();
    ctx.translate(x, y);
    drawScene(ctx, level().id, side === 1, t);
    ctx.restore();

    ctx.beginPath(); ctx.roundRect(x, y, PANEL_W, PANEL_H, 14);
    ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,220,160,0.55)'; ctx.stroke();

    // panel tag
    const tag = side === 0 ? 'ORIGINAL' : 'TWIN';
    ctx.font = '700 13px "Segoe UI", Arial, sans-serif';
    const tw = ctx.measureText(tag).width + 22;
    ctx.beginPath(); ctx.roundRect(x + 12, y + 12, tw, 26, 13);
    ctx.fillStyle = 'rgba(20,14,40,0.72)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,210,140,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#ffd98a'; ctx.textBaseline = 'middle';
    ctx.fillText(tag, x + 23, y + 26);
  }

  // centre divider badge
  const midX = MARGIN + PANEL_W + GAP / 2, midY = TOP + PANEL_H / 2;
  ctx.beginPath(); ctx.arc(midX, midY, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#3d2c63'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,210,140,0.7)'; ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.font = '800 15px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('VS', midX, midY + 1);
  ctx.textAlign = 'left';

  // found markers on both panels
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    const age = (now - (state.lastFoundAt[d.id] || 0)) / 1000;
    const pop = age < 0.35 ? 0.6 + 0.55 * Math.sin((age / 0.35) * Math.PI * 0.72) : 1;
    const pulse = 1 + Math.sin(t * 2.6) * 0.045;
    for (let side = 0; side < 2; side++) {
      const { x, y } = panelOrigin(side, now);
      drawMarker(x + d.x * PANEL_W, y + d.y * PANEL_H, Math.max(30, d.r * PANEL_W * 0.92) * pulse, pop);
    }
  }

  // hint ring
  if (state.hintDiff && now < state.hintUntil) {
    const d = level().diffs.find((k) => k.id === state.hintDiff);
    if (d) {
      for (let side = 0; side < 2; side++) {
        const { x, y } = panelOrigin(side, now);
        const cx = x + d.x * PANEL_W, cy = y + d.y * PANEL_H;
        const r = 74 + Math.sin(t * 5) * 8;
        ctx.save();
        ctx.setLineDash([12, 9]); ctx.lineDashOffset = -t * 46;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.lineWidth = 4; ctx.strokeStyle = '#ffc93d'; ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
        ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,220,140,0.75)'; ctx.stroke();
        ctx.restore();
      }
    }
  } else if (state.hintDiff) {
    state.hintDiff = null;
  }

  // wrong-click cross
  if (state.wrongMark && now < state.wrongMark.until) {
    const { side, x: nx, y: ny } = state.wrongMark;
    const { x, y } = panelOrigin(side, now);
    const cx = x + nx * PANEL_W, cy = y + ny * PANEL_H, s = 17;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(200,40,50,0.25)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#ff5a5a'; ctx.stroke();
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx + s, cy + s);
    ctx.moveTo(cx + s, cy - s); ctx.lineTo(cx - s, cy + s);
    ctx.stroke();
    ctx.restore();
  }

  // keyboard cursor
  if (state.cursor.visible && state.screen === 'play') {
    const { x, y } = panelOrigin(state.cursor.side, now);
    const cx = x + state.cursor.x * PANEL_W, cy = y + state.cursor.y * PANEL_H;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2);
    ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(20,14,40,0.8)';
    ctx.beginPath(); ctx.arc(cx, cy, 24.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd154';
    ctx.beginPath(); ctx.arc(cx, cy, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

/* ---------------- clock loop ---------------- */
let lastTick = performance.now();
function frame(now) {
  const dt = (now - lastTick) / 1000;
  lastTick = now;
  if (state.screen === 'play') {
    state.elapsed += dt;
    ui.timer.innerHTML = `&#9201; <b>${fmtTime(totalTime())}</b>`
      + (state.penalty ? ` <span style="color:#ff9a8a">(+${state.penalty}s)</span>` : '');
  }
  drawBoard(now);
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */
function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (canvas.width / rect.width),
    y: (ev.clientY - rect.top) * (canvas.height / rect.height),
  };
}
canvas.addEventListener('pointerdown', (ev) => {
  const p = canvasPoint(ev);
  for (let side = 0; side < 2; side++) {
    const x0 = PANEL_X[side];
    if (p.x >= x0 && p.x <= x0 + PANEL_W && p.y >= TOP && p.y <= TOP + PANEL_H) {
      state.cursor = { side, x: (p.x - x0) / PANEL_W, y: (p.y - TOP) / PANEL_H, visible: false };
      guess(side, state.cursor.x, state.cursor.y);
      return;
    }
  }
});

function setScreen(screen) {
  state.screen = screen;
  syncHud();
}
ui.hintBtn.addEventListener('click', useHint);
ui.restartBtn.addEventListener('click', () => { sfx.click(); startLevel(state.levelIndex); });
ui.pauseBtn.addEventListener('click', () => { if (state.screen === 'play') setScreen('paused'); });
ui.menuBtn.addEventListener('click', () => { sfx.click(); setScreen('menu'); });
ui.muteBtn.addEventListener('click', () => {
  ui.muteBtn.innerHTML = sfx.toggleMute() ? '&#128263;' : '&#128266;';
});
el('resumeBtn').addEventListener('click', () => setScreen('play'));
el('pauseRestartBtn').addEventListener('click', () => startLevel(state.levelIndex));
el('pauseMenuBtn').addEventListener('click', () => setScreen('menu'));
el('againBtn').addEventListener('click', () => startLevel(state.levelIndex));
el('nextBtn').addEventListener('click', () => startLevel(state.levelIndex + 1));
el('completeMenuBtn').addEventListener('click', () => setScreen('menu'));

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key >= '1' && key <= '4') { startLevel(Number(key) - 1); return; }
  if (key === 'h') { useHint(); return; }
  if (key === 'r') { startLevel(state.levelIndex); return; }
  if (key === 'm') { ui.muteBtn.click(); return; }
  if (key === 'p' || key === 'escape') {
    if (state.screen === 'play') setScreen('paused');
    else if (state.screen === 'paused') setScreen('play');
    return;
  }
  if (state.screen !== 'play') return;
  const step = ev.shiftKey ? 0.09 : 0.028;
  const cur = state.cursor;
  if (key === 'arrowleft') { cur.x -= step; if (cur.x < 0 && cur.side === 1) { cur.side = 0; cur.x = 0.98; } }
  else if (key === 'arrowright') { cur.x += step; if (cur.x > 1 && cur.side === 0) { cur.side = 1; cur.x = 0.02; } }
  else if (key === 'arrowup') cur.y -= step * 1.3;
  else if (key === 'arrowdown') cur.y += step * 1.3;
  else if (key === 'enter' || key === ' ') {
    ev.preventDefault();
    guess(cur.side, cur.x, cur.y);
    return;
  } else return;
  ev.preventDefault();
  cur.x = Math.min(0.99, Math.max(0.01, cur.x));
  cur.y = Math.min(0.99, Math.max(0.01, cur.y));
  cur.visible = true;
});

/* ---------------- screenshot poses ---------------- */
function applyShot(shot) {
  const pose = (levelIndex, foundCount, elapsed, extra = {}) => {
    startLevel(levelIndex, true);
    state.screen = 'play';
    level().diffs.slice(0, foundCount).forEach((d) => {
      state.found.add(d.id);
      state.lastFoundAt[d.id] = performance.now() - 2000;
    });
    state.elapsed = elapsed;
    Object.assign(state, extra);
    syncHud();
  };
  if (shot === 'cover') {
    pose(0, 3, 42);
    say('Three found — three still hiding in the twin picture.');
  } else if (shot === 'play') {
    pose(1, 2, 58, { mistakes: 1, penalty: 5 });
    say('Found it — the noodle sign changed its emblem. 4 to go.');
  } else if (shot === 'hint') {
    pose(2, 1, 37, { hintsLeft: 2, hintsUsed: 1 });
    const open = level().diffs.find((d) => !state.found.has(d.id) && d.id === 'snowman');
    state.hintDiff = open.id;
    state.hintUntil = performance.now() + 60000;
    say('A lantern glows near one difference…');
    syncHud();
  } else if (shot === 'complete') {
    pose(3, 7, 84, { mistakes: 1, penalty: 5, hintsUsed: 1, hintsLeft: 2 });
    finishLevel();
  } else if (shot === 'menu') {
    startLevel(0, true);
    state.screen = 'menu';
    syncHud();
  }
}

/* ---------------- boot ---------------- */
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(shot);
else startLevel(0);
requestAnimationFrame(frame);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));

// Small handle for automated play-testing: read state, convert a panel
// position to client coordinates for synthetic clicks.
window.__game = {
  state,
  level,
  guess,
  useHint,
  startLevel,
  panelPoint(side, nx, ny) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + (PANEL_X[side] + nx * PANEL_W) * (rect.width / canvas.width),
      y: rect.top + (TOP + ny * PANEL_H) * (rect.height / canvas.height),
    };
  },
};
