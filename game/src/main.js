// main.js — game state, input, timer, scoring and rendering for Twin Lanterns.
import { LEVELS } from './scenes.js';
import {
  setSoundEnabled, soundEnabled, playFound, playMiss, playHint, playTick, playWin, playLose,
} from './audio.js';

const $ = (id) => document.getElementById(id);
const wraps = [...document.querySelectorAll('.canvas-wrap')];
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  levelScore: 0,
  combo: 1,
  bestCombo: 1,
  mistakes: 0,
  hints: 3,
  timeLeft: 0,
  playing: false,
  paused: false,
  hintIndex: -1,
  missMarks: [],
  floaters: [],
  crosshair: { side: 0, x: 320, y: 240, visible: false },
  completed: new Set(),
  stars: {},
  lastTickSecond: -1,
};

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().diffs.length - state.found.size; }

function svgFor(side) {
  const lv = level();
  let overlay = '';
  lv.diffs.forEach((d, i) => {
    if (!state.found.has(i)) return;
    overlay += `<circle class="marker-ring" cx="${d.x}" cy="${d.y}" r="${d.r + 7}"/>
      <circle class="marker pop" cx="${d.x}" cy="${d.y}" r="${d.r}"/>
      <circle cx="${d.x + d.r * 0.72}" cy="${d.y - d.r * 0.72}" r="11" fill="#2ee6c8"/>
      <text x="${d.x + d.r * 0.72}" y="${d.y - d.r * 0.72 + 5}" text-anchor="middle"
        font-family="Avenir Next,Segoe UI,sans-serif" font-size="14" font-weight="900" fill="#06352c">✓</text>`;
  });
  if (state.hintIndex >= 0 && !state.found.has(state.hintIndex)) {
    const d = lv.diffs[state.hintIndex];
    overlay += `<circle class="hint-ring" cx="${d.x}" cy="${d.y}" r="${d.r + 16}"/>`;
  }
  for (const m of state.missMarks) {
    if (m.side !== side) continue;
    overlay += `<g class="miss-x"><line x1="${m.x - 13}" y1="${m.y - 13}" x2="${m.x + 13}" y2="${m.y + 13}"/>
      <line x1="${m.x + 13}" y1="${m.y - 13}" x2="${m.x - 13}" y2="${m.y + 13}"/></g>`;
  }
  for (const f of state.floaters) {
    if (f.side !== side) continue;
    overlay += `<text class="float-score" x="${f.x}" y="${f.y}" text-anchor="middle">+${f.points}</text>`;
  }
  if (state.crosshair.visible && state.crosshair.side === side) {
    const { x, y } = state.crosshair;
    overlay += `<g class="crosshair"><circle cx="${x}" cy="${y}" r="17" fill="none"/>
      <line x1="${x - 25}" y1="${y}" x2="${x - 8}" y2="${y}"/><line x1="${x + 8}" y1="${y}" x2="${x + 25}" y2="${y}"/>
      <line x1="${x}" y1="${y - 25}" x2="${x}" y2="${y - 8}"/><line x1="${x}" y1="${y + 8}" x2="${x}" y2="${y + 25}"/></g>`;
  }
  return `<svg viewBox="0 0 640 480" role="img" aria-label="${lv.title}, ${side ? 'twin' : 'original'} picture">
    ${lv.draw(side === 1, side ? 'b' : 'a')}${overlay}</svg>`;
}

function render() {
  const lv = level();
  wraps[0].innerHTML = svgFor(0);
  wraps[1].innerHTML = svgFor(1);
  document.querySelectorAll('.scene-name').forEach((el) => { el.textContent = lv.title; });
  $('hud-level').textContent = `${state.levelIndex + 1} / ${LEVELS.length}`;
  $('hud-remaining').textContent = remaining();
  $('hud-score').textContent = state.score.toLocaleString('en-US');
  $('hud-combo').textContent = `×${state.combo}`;
  $('hud-mistakes').textContent = '♥'.repeat(Math.max(0, 3 - state.mistakes)) + '♡'.repeat(Math.min(3, state.mistakes));
  $('hint-count').textContent = state.hints;
  $('btn-hint').disabled = state.hints <= 0 || !state.playing;
  const pct = Math.max(0, (state.timeLeft / lv.seconds) * 100);
  $('timer-bar').style.width = `${pct}%`;
  $('timer-wrap').classList.toggle('low', state.timeLeft <= 20 && state.playing);
  const t = Math.max(0, Math.ceil(state.timeLeft));
  $('timer-text').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  $('pips').innerHTML = lv.diffs.map((_, i) =>
    `<span class="pip${state.found.has(i) ? ' found' : ''}"></span>`).join('');
  $('level-strip').innerHTML = LEVELS.map((l, i) => `
    <button type="button" class="level-chip${i === state.levelIndex ? ' active' : ''}" data-level="${i}">
      <span class="num">${i + 1}</span> ${l.title}
      <span class="diff">${l.tag} · ${l.diffs.length} diffs</span>
      ${state.completed.has(i) ? `<span class="done">${'★'.repeat(state.stars[i] || 1)}</span>` : ''}
    </button>`).join('');
  document.querySelectorAll('.level-chip').forEach((chip) => {
    chip.addEventListener('click', () => startLevel(Number(chip.dataset.level)));
  });
}

function say(text, kind = '') {
  const el = $('message');
  el.textContent = text;
  el.className = kind;
}

function startLevel(index, keepScore = true) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.found = new Set();
  state.combo = 1;
  state.bestCombo = 1;
  state.mistakes = 0;
  state.hints = 3;
  state.levelScore = 0;
  state.timeLeft = level().seconds;
  state.playing = true;
  state.paused = false;
  state.hintIndex = -1;
  state.missMarks = [];
  state.floaters = [];
  state.lastTickSecond = -1;
  if (!keepScore) state.score = 0;
  $('overlay').hidden = true;
  $('btn-pause').textContent = 'Pause';
  say(`${level().title}: find all ${level().diffs.length} differences before the lanterns dim.`);
  render();
}

function finishLevel(won) {
  state.playing = false;
  const lv = level();
  let stars = 0;
  if (won) {
    const timeBonus = Math.round(state.timeLeft) * 5;
    const flawless = state.mistakes === 0 ? 250 : 0;
    state.score += timeBonus + flawless;
    state.levelScore += timeBonus + flawless;
    stars = 1 + (state.mistakes <= 1 ? 1 : 0) + (state.timeLeft > lv.seconds * 0.3 ? 1 : 0);
    state.completed.add(state.levelIndex);
    state.stars[state.levelIndex] = Math.max(state.stars[state.levelIndex] || 0, stars);
    playWin();
  } else {
    playLose();
  }
  const last = state.levelIndex === LEVELS.length - 1;
  $('card-kicker').textContent = won ? (last ? 'All scenes solved' : 'Level complete') : 'Time up';
  $('card-title').textContent = won
    ? (last ? 'Master of the twin lanterns!' : 'Every difference accounted for')
    : `${remaining()} difference${remaining() === 1 ? '' : 's'} slipped away`;
  $('card-stars').innerHTML = [1, 2, 3].map((i) =>
    `<span class="${i <= stars ? '' : 'off'}">★</span>`).join('');
  $('card-body').textContent = won
    ? (last
      ? `You cleared all four scenes. Total score ${state.score.toLocaleString('en-US')} — replay any scene to chase a flawless run.`
      : `“${lv.title}” is solved with ${Math.ceil(state.timeLeft)}s to spare${state.mistakes === 0 ? ' and not one wrong click' : ''}. The next scene hides its tricks deeper.`)
    : `The lanterns dimmed on “${lv.title}”. The unfound spots stay hidden — replay it, or try another scene.`;
  $('card-stats').innerHTML = `
    <div><label>Found</label><strong>${state.found.size} / ${lv.diffs.length}</strong></div>
    <div><label>Level score</label><strong>${state.levelScore.toLocaleString('en-US')}</strong></div>
    <div><label>Best combo</label><strong>×${state.bestCombo}</strong></div>
    <div><label>Total</label><strong>${state.score.toLocaleString('en-US')}</strong></div>`;
  $('btn-next').textContent = last ? 'Play again from scene 1' : 'Next scene →';
  $('btn-next').style.display = won || !last ? '' : 'none';
  $('overlay').hidden = false;
  render();
}

function guess(side, x, y) {
  if (!state.playing || state.paused) return;
  const lv = level();
  let best = -1, bestDist = Infinity;
  lv.diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 10 && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    const d = lv.diffs[best];
    const precision = bestDist < d.r * 0.45 ? 50 : 0;
    const points = 100 * state.combo + precision;
    state.found.add(best);
    state.score += points;
    state.levelScore += points;
    state.floaters.push({ side, x: d.x, y: d.y - d.r - 8, points });
    setTimeout(() => { state.floaters = state.floaters.filter((f) => f.points !== points || f.x !== d.x); render(); }, 1050);
    playFound(state.combo);
    state.combo = Math.min(9, state.combo + 1);
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    if (state.hintIndex === best) state.hintIndex = -1;
    say(remaining() === 0 ? 'That was the last one!' :
      `${d.label}. ${remaining()} to go${precision ? ' — dead centre, +50 precision' : ''}.`, 'good');
    render();
    if (remaining() === 0) setTimeout(() => finishLevel(true), 650);
    return;
  }
  state.mistakes += 1;
  state.combo = 1;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  const mark = { side, x, y };
  state.missMarks.push(mark);
  setTimeout(() => { state.missMarks = state.missMarks.filter((m) => m !== mark); render(); }, 900);
  playMiss();
  wraps[side].classList.remove('shake');
  void wraps[side].offsetWidth;
  wraps[side].classList.add('shake');
  say(state.mistakes >= 3
    ? 'Three wrong clicks — the combo resets and 5 seconds burn away each time.'
    : 'No difference there. −5 seconds, combo reset.', 'bad');
  render();
  if (state.timeLeft <= 0) finishLevel(false);
}

function useHint() {
  if (!state.playing || state.paused || state.hints <= 0) return;
  const open = level().diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return;
  state.hints -= 1;
  state.hintIndex = open[Math.floor(Math.random() * open.length)];
  state.score = Math.max(0, state.score - 40);
  playHint();
  say('The gold ring circles one hiding spot — for a few seconds. (−40 pts)');
  render();
  const shown = state.hintIndex;
  setTimeout(() => { if (state.hintIndex === shown) { state.hintIndex = -1; render(); } }, 3200);
}

function togglePause() {
  if (!state.playing) return;
  state.paused = !state.paused;
  $('btn-pause').textContent = state.paused ? 'Resume' : 'Pause';
  say(state.paused ? 'Paused. The lanterns wait for you.' : 'Back to the hunt!');
  wraps.forEach((w) => { w.style.filter = state.paused ? 'blur(7px) saturate(.6)' : ''; });
}

function pointFromEvent(event, wrap) {
  const rect = wrap.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 640,
    y: ((event.clientY - rect.top) / rect.height) * 480,
  };
}

wraps.forEach((wrap, side) => {
  wrap.addEventListener('pointerdown', (event) => {
    const p = pointFromEvent(event, wrap);
    state.crosshair = { side, x: p.x, y: p.y, visible: false };
    guess(side, p.x, p.y);
  });
  wrap.addEventListener('focus', () => {
    state.crosshair.side = side;
    state.crosshair.visible = true;
    render();
  });
  wrap.addEventListener('blur', () => { state.crosshair.visible = false; render(); });
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { useHint(); return; }
  if (key === 'p') { togglePause(); return; }
  if (['1', '2', '3', '4'].includes(key)) { startLevel(Number(key) - 1); return; }
  const step = event.shiftKey ? 42 : 16;
  const ch = state.crosshair;
  if (key.startsWith('arrow')) {
    event.preventDefault();
    ch.visible = true;
    if (key === 'arrowleft') ch.x = Math.max(8, ch.x - step);
    if (key === 'arrowright') ch.x = Math.min(632, ch.x + step);
    if (key === 'arrowup') ch.y = Math.max(8, ch.y - step);
    if (key === 'arrowdown') ch.y = Math.min(472, ch.y + step);
    wraps[ch.side].focus({ preventScroll: true });
    render();
  } else if (key === 'enter' && ch.visible) {
    event.preventDefault();
    guess(ch.side, ch.x, ch.y);
  } else if (key === 'tab') {
    ch.side = ch.side === 0 ? 1 : 0;
  }
});

$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', togglePause);
$('btn-sound').addEventListener('click', () => {
  setSoundEnabled(!soundEnabled());
  $('btn-sound').textContent = soundEnabled() ? 'Sound on' : 'Sound off';
  $('btn-sound').setAttribute('aria-pressed', String(soundEnabled()));
});
$('btn-again').addEventListener('click', () => startLevel(state.levelIndex));
$('btn-next').addEventListener('click', () =>
  startLevel(state.levelIndex === LEVELS.length - 1 ? 0 : state.levelIndex + 1));

let lastFrame = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.playing && !state.paused && !shotMode) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) {
      state.lastTickSecond = sec;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      render();
      finishLevel(false);
    } else if (Math.abs(state.timeLeft * 4 - Math.round(state.timeLeft * 4)) < dt * 4) {
      render();
    }
  }
  requestAnimationFrame(loop);
}

/* Deterministic poses for the entry screenshots: ?shot=cover|harbor|hint|bookshop */
function applyShotPose() {
  if (shotMode === 'cover') {
    startLevel(0, false);
    [0, 1, 2].forEach((i) => state.found.add(i));
    state.score = 1450; state.combo = 4; state.bestCombo = 4; state.timeLeft = 104;
    say('Three found — the moon, a lantern, a balloon. 4 differences still hide in the market.', 'good');
  } else if (shotMode === 'harbor') {
    startLevel(1, false);
    [0, 1, 3, 4].forEach((i) => state.found.add(i));
    state.score = 2380; state.combo = 5; state.bestCombo = 5; state.timeLeft = 88; state.mistakes = 1;
    say('Dawn patrol: gull, lighthouse, pennant and the dock cat found. Keep scanning the water.', 'good');
  } else if (shotMode === 'hint') {
    startLevel(2, false);
    [0, 2, 4, 6].forEach((i) => state.found.add(i));
    state.score = 3120; state.combo = 3; state.bestCombo = 6; state.timeLeft = 61; state.hints = 2;
    state.hintIndex = 5;
    say('The gold ring circles one hiding spot — a path lamp that went dark.', 'good');
  } else if (shotMode === 'bookshop') {
    startLevel(3, false);
    [1, 3, 4, 5, 7].forEach((i) => state.found.add(i));
    state.score = 4710; state.combo = 6; state.bestCombo = 7; state.timeLeft = 54; state.mistakes = 1;
    state.completed = new Set([0, 1, 2]);
    state.stars = { 0: 3, 1: 3, 2: 2 };
    say('Expert lane: the renamed shop, window cat, clock, umbrella and lamp found. 4 remain in the rain.', 'good');
  } else {
    startLevel(0, false);
    return;
  }
  render();
}

applyShotPose();
requestAnimationFrame(loop);
