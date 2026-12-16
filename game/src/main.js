// Twin Lanterns — a spot-the-difference game. Two near-identical hand-drawn
// pictures sit side by side; find the seven details that differ in each of
// three scenes (cat cafe, starlit harbor, sakura garden). Click either
// picture to mark a difference, or steer the magnifier with the arrow keys
// and press Enter. Hints cost points, wrong clicks cost points, finishing
// under par earns a time bonus. All art is canvas vector code in scenes.js;
// all sound is synthesized with WebAudio. No network, no assets.
'use strict';

const W = 1600, H = 900;                 // logical stage, letterboxed to fit
const PW = 720, PH = 680;                // one picture panel
const PANELS = [ { x: 56, y: 140 }, { x: 824, y: 140 } ];
const GOLD = '#f5c86b', CREAM = '#fff4e0', INK = '#241631';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');         // screenshot staging, e.g. ?shot=2

const game = {
  screen: 'title',          // title | play | complete | alldone
  level: 0,
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  score: 0,
  totalScore: 0,
  elapsed: 0,               // seconds on this level
  paused: false,
  muted: false,
  hintAt: -1,               // diff index currently ringed by a hint
  hintUntil: 0,
  toast: '',
  toastUntil: 0,
  shake: 0,
  wrongMarks: [],           // {panel,x,y,until}
  particles: [],            // sparkles on a find
  floaters: [],             // rising "+100" labels
  cursor: { panel: 0, x: 360, y: 340, show: false },
  buttons: [],
  startedAt: 0,
  lastTick: 0,
  levelScore: 0,
  stars: 0,
};

function level() { return LEVELS[game.level]; }
function remaining() { return level().diffs.length - game.found.size; }
function now() { return performance.now() / 1000; }
function fmtTime(s) {
  s = Math.max(0, Math.floor(s));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function say(msg) { statusEl.textContent = msg; }
function toast(msg, secs) { game.toast = msg; game.toastUntil = now() + (secs || 2.2); }

// ---------- synthesized sound (WebAudio, no files) ----------
let audioCtx = null;
function audio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function tone(freq, dur, type, gain, delay, slideTo) {
  if (game.muted) return;
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
const sfx = {
  click() { tone(660, 0.08, 'triangle', 0.06); },
  found(n) { // rising pentatonic chime as the set fills
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5];
    const base = scale[Math.min(n, scale.length - 1)];
    tone(base, 0.35, 'sine', 0.14);
    tone(base * 1.5, 0.4, 'sine', 0.08, 0.07);
    tone(base * 2, 0.5, 'triangle', 0.05, 0.14);
  },
  wrong() { tone(196, 0.22, 'sawtooth', 0.05, 0, 147); },
  hint() { tone(1174.7, 0.3, 'sine', 0.08); tone(1568, 0.4, 'sine', 0.06, 0.1); },
  win() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.55, 'triangle', 0.11, i * 0.11)); },
  deal() { tone(392, 0.12, 'triangle', 0.07); tone(587.33, 0.16, 'triangle', 0.07, 0.08); },
};

// ---------- flow ----------
function startLevel(i) {
  game.level = i;
  game.found = new Set();
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.score = 0;
  game.elapsed = 0;
  game.paused = false;
  game.hintAt = -1;
  game.wrongMarks = [];
  game.particles = [];
  game.floaters = [];
  game.screen = 'play';
  game.startedAt = now();
  game.lastTick = now();
  toast(level().name + ' — find ' + level().diffs.length + ' differences', 2.6);
  say(level().name + '. ' + remaining() + ' differences to find.');
  sfx.deal();
}
function finishLevel() {
  const bonus = Math.max(0, Math.round((level().par - game.elapsed) * 2));
  game.levelScore = game.score + bonus;
  game.totalScore += game.levelScore;
  game.stars = 1 + (game.mistakes <= 2 ? 1 : 0) + (game.hintsUsed === 0 && game.mistakes <= 1 ? 1 : 0);
  game.screen = game.level >= LEVELS.length - 1 ? 'alldone' : 'complete';
  sfx.win();
  say('Level complete in ' + fmtTime(game.elapsed) + '. Score ' + game.levelScore + '.');
}
function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + (i % 5) * 0.35;
    const sp = 60 + (i % 7) * 26;
    game.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 46,
      born: now(), life: 0.85, r: 2.5 + (i % 4),
      color: ['#f5c86b', '#ff9d8a', '#8fe3d4', '#fff4e0'][i % 4],
    });
  }
}
function markAt(panel, x, y) {
  if (game.screen !== 'play' || game.paused) return;
  const diffs = level().diffs;
  for (let i = 0; i < diffs.length; i++) {
    if (game.found.has(i)) continue;
    const d = diffs[i];
    if (Math.hypot(x - d.x, y - d.y) <= d.r) {
      game.found.add(i);
      game.score += 100;
      game.hintAt = -1;
      for (const p of PANELS) burst(p.x + d.x, p.y + d.y);
      game.floaters.push({ x: PANELS[panel].x + d.x, y: PANELS[panel].y + d.y - 30, text: '+100', born: now() });
      sfx.found(game.found.size - 1);
      toast('Found: ' + d.label + '  ·  ' + remaining() + ' left', 1.8);
      say('Found ' + d.label + '. ' + remaining() + ' differences left.');
      if (remaining() === 0) setTimeout(finishLevel, 650);
      return;
    }
  }
  // a miss: red ripple, small shake, point penalty, and it counts as a mistake
  game.mistakes++;
  game.score = Math.max(0, game.score - 25);
  game.shake = now();
  game.wrongMarks.push({ panel, x, y, until: now() + 0.9 });
  game.floaters.push({ x: PANELS[panel].x + x, y: PANELS[panel].y + y - 24, text: '-25', born: now(), bad: true });
  sfx.wrong();
  say('Not a difference. ' + remaining() + ' still to find.');
}
function useHint() {
  if (game.screen !== 'play' || game.paused || game.hintsLeft <= 0) return;
  const open = level().diffs.map((d, i) => i).filter(i => !game.found.has(i));
  if (!open.length) return;
  game.hintAt = open[0];
  game.hintUntil = now() + 2.4;
  game.hintsLeft--;
  game.hintsUsed++;
  game.score = Math.max(0, game.score - 50);
  sfx.hint();
  toast('Hint: look inside the pulsing ring (-50)', 2.2);
}

// ---------- input ----------
function toStage(ev) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (ev.clientX - r.left - ox) / scale, y: (ev.clientY - r.top - oy) / scale };
}
canvas.addEventListener('pointerdown', ev => {
  audio();
  const p = toStage(ev);
  for (const b of game.buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      sfx.click(); b.action(); return;
    }
  }
  if (game.screen !== 'play' || game.paused) return;
  for (let i = 0; i < 2; i++) {
    const pn = PANELS[i];
    if (p.x >= pn.x && p.x <= pn.x + PW && p.y >= pn.y && p.y <= pn.y + PH) {
      game.cursor.panel = i; game.cursor.x = p.x - pn.x; game.cursor.y = p.y - pn.y;
      markAt(i, p.x - pn.x, p.y - pn.y);
      return;
    }
  }
});
window.addEventListener('keydown', ev => {
  const k = ev.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) ev.preventDefault();
  audio();
  if (game.screen === 'title' && (k === 'Enter' || k === ' ')) { startLevel(0); return; }
  if ((game.screen === 'complete' || game.screen === 'alldone') && k === 'Enter') {
    if (game.screen === 'complete') startLevel(game.level + 1); else { game.totalScore = 0; startLevel(0); }
    return;
  }
  if (k === 'm' || k === 'M') { game.muted = !game.muted; toast(game.muted ? 'Sound off' : 'Sound on', 1.2); return; }
  if (game.screen !== 'play') return;
  const step = ev.shiftKey ? 42 : 16;
  const cur = game.cursor;
  if (k.startsWith('Arrow')) {
    cur.show = true;
    if (k === 'ArrowLeft') cur.x -= step;
    if (k === 'ArrowRight') cur.x += step;
    if (k === 'ArrowUp') cur.y -= step;
    if (k === 'ArrowDown') cur.y += step;
    cur.x = Math.max(8, Math.min(PW - 8, cur.x));
    cur.y = Math.max(8, Math.min(PH - 8, cur.y));
  } else if (k === 'Tab') {
    ev.preventDefault(); cur.show = true; cur.panel = 1 - cur.panel;
  } else if (k === 'Enter' || k === ' ') {
    cur.show = true; markAt(cur.panel, cur.x, cur.y);
  } else if (k === 'h' || k === 'H') useHint();
  else if (k === 'p' || k === 'P' || k === 'Escape') { game.paused = !game.paused; game.lastTick = now(); }
  else if (k === 'r' || k === 'R') startLevel(game.level);
  else if (k >= '1' && k <= '3') startLevel(Number(k) - 1);
});
function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// ---------- drawing ----------
function rrPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = (weight || 600) + ' ' + size + 'px "Avenir Next", "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function button(x, y, w, h, label, action, opts) {
  const o = opts || {};
  game.buttons.push({ x, y, w, h, action });
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  rrPath(x, y, w, h, h / 2);
  ctx.fillStyle = o.primary ? GOLD : 'rgba(255,244,224,.13)';
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = o.primary ? '#ffe1a3' : 'rgba(245,200,107,.55)';
  ctx.lineWidth = 1.6; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, o.size || 21, o.primary ? INK : CREAM, 'center', 700);
  ctx.restore();
}
function backdrop(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241631'); g.addColorStop(0.55, '#1c1229'); g.addColorStop(1, '#150d20');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // drifting lantern bokeh behind everything
  for (let i = 0; i < 42; i++) {
    const bx = (i * 397) % W, by = (i * 263) % H;
    const tw = 0.5 + 0.5 * Math.sin(t * 0.7 + i * 1.7);
    ctx.beginPath();
    ctx.arc(bx, by, 2 + (i % 4), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245,200,107,' + (0.05 + tw * 0.10).toFixed(3) + ')';
    ctx.fill();
  }
}
function drawPanel(i, t) {
  const pn = PANELS[i];
  const shakeAge = now() - game.shake;
  const dx = shakeAge < 0.3 ? Math.sin(shakeAge * 70) * 5 * (1 - shakeAge / 0.3) : 0;
  ctx.save();
  ctx.translate(dx, 0);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
  rrPath(pn.x - 5, pn.y - 5, PW + 10, PH + 10, 22);
  ctx.fillStyle = '#2e1e40'; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.save();
  rrPath(pn.x, pn.y, PW, PH, 18); ctx.clip();
  ctx.translate(pn.x, pn.y);
  level().draw(ctx, i, t);
  ctx.restore();
  rrPath(pn.x, pn.y, PW, PH, 18);
  ctx.strokeStyle = 'rgba(245,200,107,.65)'; ctx.lineWidth = 2.4; ctx.stroke();
  // found markers on both pictures
  for (const idx of game.found) {
    const d = level().diffs[idx];
    const cx = pn.x + d.x, cy = pn.y + d.y;
    ctx.beginPath(); ctx.arc(cx, cy, d.r * 0.82, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(36,22,49,.55)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, d.r * 0.82, 0, Math.PI * 2);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, d.r * 0.82 + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,244,224,.75)'; ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 7]); ctx.stroke(); ctx.setLineDash([]);
    // check badge
    const bx = cx + d.r * 0.62, by = cy - d.r * 0.62;
    ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#3fae8a'; ctx.fill();
    ctx.strokeStyle = CREAM; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 6, by + 0.5); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 6.5, by - 5);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
  }
  // hint ring (left picture only, so the eye still does the work)
  if (i === 0 && game.hintAt >= 0 && now() < game.hintUntil && !game.found.has(game.hintAt)) {
    const d = level().diffs[game.hintAt];
    const pulse = 1 + Math.sin(now() * 7) * 0.10;
    ctx.beginPath(); ctx.arc(pn.x + d.x, pn.y + d.y, d.r * 1.25 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#8fe3d4'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
  }
  // wrong-click ripples
  for (const wm of game.wrongMarks) {
    if (wm.panel !== i || now() > wm.until) continue;
    const age = 1 - (wm.until - now()) / 0.9;
    ctx.beginPath(); ctx.arc(pn.x + wm.x, pn.y + wm.y, 12 + age * 26, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,107,107,' + (1 - age).toFixed(2) + ')'; ctx.lineWidth = 3.4; ctx.stroke();
    const s = 9;
    ctx.beginPath();
    ctx.moveTo(pn.x + wm.x - s, pn.y + wm.y - s); ctx.lineTo(pn.x + wm.x + s, pn.y + wm.y + s);
    ctx.moveTo(pn.x + wm.x + s, pn.y + wm.y - s); ctx.lineTo(pn.x + wm.x - s, pn.y + wm.y + s);
    ctx.strokeStyle = 'rgba(255,107,107,' + (1 - age).toFixed(2) + ')'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
  }
  // keyboard magnifier
  if (game.cursor.show && game.cursor.panel === i && game.screen === 'play') {
    const cx = pn.x + game.cursor.x, cy = pn.y + game.cursor.y;
    ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,244,224,.10)'; ctx.fill();
    ctx.strokeStyle = CREAM; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 21, cy + 21); ctx.lineTo(cx + 42, cy + 42);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy); ctx.lineTo(cx + 9, cy);
    ctx.moveTo(cx, cy - 9); ctx.lineTo(cx, cy + 9);
    ctx.strokeStyle = 'rgba(255,244,224,.9)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // picture label chip
  rrPath(pn.x + 14, pn.y + 14, 92, 32, 16);
  ctx.fillStyle = 'rgba(36,22,49,.72)'; ctx.fill();
  text(i === 0 ? 'PICTURE A' : 'PICTURE B', pn.x + 60, pn.y + 31, 15, GOLD, 'center', 800);
  ctx.restore();
}
function drawHud(t) {
  // lantern mark + title
  ctx.save();
  ctx.translate(66, 58);
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 21, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ff8a6b'; ctx.fill();
  ctx.strokeStyle = 'rgba(36,22,49,.5)'; ctx.lineWidth = 1.6;
  for (const off of [-10, -5, 0, 5, 10]) {
    ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(off) + 2, 21, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = GOLD; ctx.fillRect(-8, -26, 16, 6); ctx.fillRect(-8, 20, 16, 6);
  ctx.restore();
  text('Twin Lanterns', 98, 50, 34, CREAM, 'left', 800);
  text('SPOT THE DIFFERENCE', 100, 80, 15, GOLD, 'left', 700);
  // remaining counter pill, center stage
  const left = remaining();
  rrPath(W / 2 - 215, 24, 430, 78, 39);
  ctx.fillStyle = 'rgba(255,244,224,.10)'; ctx.fill();
  ctx.strokeStyle = 'rgba(245,200,107,.6)'; ctx.lineWidth = 1.8; ctx.stroke();
  text(left === 0 ? 'All found!' : left + (left === 1 ? ' difference left' : ' differences left'),
    W / 2, 52, 30, CREAM, 'center', 800);
  const total = level().diffs.length;
  for (let i = 0; i < total; i++) {
    const dx = W / 2 + (i - (total - 1) / 2) * 30;
    ctx.beginPath(); ctx.arc(dx, 86, 7, 0, Math.PI * 2);
    if (i < game.found.size) { ctx.fillStyle = GOLD; ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(255,244,224,.55)'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  // stats right
  text(fmtTime(game.elapsed), W - 470, 48, 32, CREAM, 'center', 800);
  text('TIME', W - 470, 80, 14, GOLD, 'center', 700);
  text(String(game.score), W - 360, 48, 32, CREAM, 'center', 800);
  text('SCORE', W - 360, 80, 14, GOLD, 'center', 700);
  text(String(game.mistakes), W - 258, 48, 32, game.mistakes ? '#ff9d8a' : CREAM, 'center', 800);
  text('MISSES', W - 258, 80, 14, GOLD, 'center', 700);
  button(W - 196, 28, 140, 44, 'Hint × ' + game.hintsLeft, useHint, { size: 20 });
  button(W - 196, 80, 64, 36, game.paused ? '▶' : '❚❚', () => { game.paused = !game.paused; game.lastTick = now(); }, { size: 17 });
  button(W - 120, 80, 64, 36, game.muted ? 'Muted' : 'Sound', () => { game.muted = !game.muted; }, { size: 15 });
  // bottom bar: level name + controls
  text(level().sub + '  ·  ' + level().name, 56, 862, 23, CREAM, 'left', 700);
  text('Click either picture  ·  Arrows + Enter = magnifier  ·  H hint  ·  P pause  ·  R restart',
    W - 56, 862, 18, 'rgba(255,244,224,.72)', 'right', 600);
  // toast
  if (game.toast && now() < game.toastUntil) {
    const fade = Math.min(1, (game.toastUntil - now()) / 0.4);
    ctx.save(); ctx.globalAlpha = fade;
    ctx.font = '700 22px "Avenir Next", "Segoe UI", system-ui, sans-serif';
    const tw = ctx.measureText(game.toast).width + 52;
    rrPath(W / 2 - tw / 2, 830 - 58, tw, 46, 23);
    ctx.fillStyle = 'rgba(36,22,49,.88)'; ctx.fill();
    ctx.strokeStyle = 'rgba(245,200,107,.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(game.toast, W / 2, 830 - 34, 22, CREAM, 'center', 700);
    ctx.restore();
  }
}
function drawParticles() {
  const tNow = now();
  game.particles = game.particles.filter(p => tNow - p.born < p.life);
  for (const p of game.particles) {
    const age = tNow - p.born, k = age / p.life;
    const x = p.x + p.vx * age, y = p.y + p.vy * age + 130 * age * age;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(age * 5);
    ctx.globalAlpha = 1 - k;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.r * 2); ctx.quadraticCurveTo(0, 0, p.r * 2, 0);
    ctx.quadraticCurveTo(0, 0, 0, p.r * 2); ctx.quadraticCurveTo(0, 0, -p.r * 2, 0);
    ctx.quadraticCurveTo(0, 0, 0, -p.r * 2);
    ctx.fill();
    ctx.restore();
  }
  game.floaters = game.floaters.filter(f => tNow - f.born < 1.1);
  for (const f of game.floaters) {
    const age = tNow - f.born;
    ctx.save(); ctx.globalAlpha = 1 - age / 1.1;
    text(f.text, f.x, f.y - age * 52, 27, f.bad ? '#ff9d8a' : GOLD, 'center', 800);
    ctx.restore();
  }
}
function drawTitle(t) {
  backdrop(t);
  text('Twin Lanterns', W / 2, 108, 84, CREAM, 'center', 800);
  text('S P O T   T H E   D I F F E R E N C E', W / 2, 162, 24, GOLD, 'center', 700);
  text('Two pictures, seven secrets each. Find every detail that changed.',
    W / 2, 202, 24, 'rgba(255,244,224,.85)', 'center', 600);
  // preview pair, level 1 both variants
  for (let i = 0; i < 2; i++) {
    const x = W / 2 - 560 + i * 580, y = 238, s = 0.75;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    rrPath(x - 5, y - 5, PW * s + 10, PH * s + 10, 20);
    ctx.fillStyle = '#2e1e40'; ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    rrPath(x, y, PW * s, PH * s, 16); ctx.clip();
    ctx.translate(x, y); ctx.scale(s, s);
    LEVELS[0].draw(ctx, i, t);
    ctx.restore();
    rrPath(x, y, PW * s, PH * s, 16);
    ctx.strokeStyle = 'rgba(245,200,107,.65)'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  button(W / 2 - 150, 778, 300, 62, '▶  Start finding', () => { game.totalScore = 0; startLevel(0); }, { primary: true, size: 26 });
  LEVELS.forEach((lv, i) => {
    button(W / 2 - 330 + i * 230, 856, 210, 38, (i + 1) + ' · ' + lv.name.replace('The ', ''),
      () => { game.totalScore = 0; startLevel(i); }, { size: 16 });
  });
}
function starShape(x, y, r, filled) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
  if (filled) { ctx.fillStyle = GOLD; ctx.fill(); }
  ctx.strokeStyle = 'rgba(245,200,107,.8)'; ctx.lineWidth = 2; ctx.stroke();
}
function drawComplete(t) {
  backdrop(t);
  for (let i = 0; i < 2; i++) drawPanel(i, t);
  ctx.fillStyle = 'rgba(21,13,32,.62)'; ctx.fillRect(0, 0, W, H);
  const cw = 620, ch = 470, cx = W / 2 - cw / 2, cy = H / 2 - ch / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 12;
  rrPath(cx, cy, cw, ch, 30);
  ctx.fillStyle = '#2e1e40'; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(245,200,107,.75)'; ctx.lineWidth = 2.4; ctx.stroke();
  const all = game.screen === 'alldone';
  text(all ? 'Every lantern lit!' : 'Scene complete!', W / 2, cy + 66, 46, CREAM, 'center', 800);
  text(level().name, W / 2, cy + 112, 23, GOLD, 'center', 700);
  for (let i = 0; i < 3; i++) starShape(W / 2 + (i - 1) * 86, cy + 172, 34, i < game.stars);
  const rows = [
    ['Time', fmtTime(game.elapsed) + '  (par ' + fmtTime(level().par) + ')'],
    ['Misses', String(game.mistakes)],
    ['Hints used', String(game.hintsUsed)],
    ['Scene score', String(game.levelScore)],
  ];
  if (all) rows.push(['Total score', String(game.totalScore)]);
  rows.forEach((r, i) => {
    text(r[0], cx + 110, cy + 238 + i * 40, 22, 'rgba(255,244,224,.75)', 'left', 600);
    text(r[1], cx + cw - 110, cy + 238 + i * 40, 22, CREAM, 'right', 800);
  });
  const by = cy + ch - 76;
  if (all) {
    button(W / 2 - 260, by, 240, 54, 'Play again', () => { game.totalScore = 0; startLevel(0); }, { primary: true, size: 23 });
    button(W / 2 + 20, by, 240, 54, 'Menu', () => { game.screen = 'title'; }, { size: 23 });
  } else {
    button(W / 2 - 260, by, 240, 54, 'Next scene ▶', () => startLevel(game.level + 1), { primary: true, size: 23 });
    button(W / 2 + 20, by, 240, 54, 'Replay', () => startLevel(game.level), { size: 23 });
  }
  ctx.restore();
}
function drawPaused() {
  ctx.fillStyle = 'rgba(21,13,32,.66)'; ctx.fillRect(0, 0, W, H);
  text('Paused', W / 2, H / 2 - 30, 58, CREAM, 'center', 800);
  text('Press P to keep looking', W / 2, H / 2 + 26, 24, GOLD, 'center', 600);
  button(W / 2 - 130, H / 2 + 64, 260, 56, 'Resume', () => { game.paused = false; game.lastTick = now(); }, { primary: true, size: 24 });
}

// ---------- screenshot staging: deterministic mid-game states ----------
// ?shot=1..4 freezes a scene with some differences already ringed, several
// still hiding, and the remaining counter on show — the states screenshots/
// are taken from. Normal play never passes this parameter.
function stageShot(n) {
  const stages = {
    1: { level: 0, found: [0, 2, 5], elapsed: 74, score: 300, mistakes: 1, hintsLeft: 2, toast: 'Found: ' },
    2: { level: 1, found: [0, 2, 5], elapsed: 96, score: 275, mistakes: 1, hintsLeft: 3 },
    3: { level: 2, found: [1, 3, 4], elapsed: 88, score: 300, mistakes: 0, hintsLeft: 2 },
    4: { level: 0, found: [1, 3, 4, 6], elapsed: 121, score: 350, mistakes: 2, hintsLeft: 1, hint: true },
  };
  const s = stages[n] || stages[1];
  game.level = s.level;
  game.found = new Set(s.found);
  game.elapsed = s.elapsed;
  game.score = s.score;
  game.mistakes = s.mistakes;
  game.hintsLeft = s.hintsLeft;
  game.screen = 'play';
  if (s.hint) {
    const open = level().diffs.map((d, i) => i).filter(i => !game.found.has(i));
    game.hintAt = open[0];
    game.hintUntil = now() + 9999;
    game.toast = 'Hint: look inside the pulsing ring (-50)';
    game.toastUntil = now() + 9999;
  } else {
    const last = level().diffs[s.found[s.found.length - 1]];
    game.toast = 'Found: ' + last.label + '  ·  ' + remaining() + ' left';
    game.toastUntil = now() + 9999;
  }
}
if (SHOT) stageShot(Number(SHOT));

// ---------- main loop ----------
function frame() {
  const tNow = now();
  if (game.screen === 'play' && !game.paused && !SHOT) {
    game.elapsed += Math.min(0.1, tNow - game.lastTick);
  }
  game.lastTick = tNow;
  const t = SHOT ? 2.4 : tNow;
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#150d20';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  game.buttons = [];
  if (game.screen === 'title') {
    drawTitle(t);
  } else if (game.screen === 'complete' || game.screen === 'alldone') {
    drawComplete(t);
  } else {
    backdrop(t);
    drawPanel(0, t);
    drawPanel(1, t);
    drawHud(t);
    drawParticles();
    if (game.paused) drawPaused();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
