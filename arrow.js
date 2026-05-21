// ═══════════════════════════════════════════════
//  ARROW TARGET  —  arrow.js
// ═══════════════════════════════════════════════

// ── SOUND ENGINE (Web Audio API — no files needed) ──────────────────────────
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new AudioCtx();
  return audioCtx;
}

function playBowDraw() {
  const ctx = getAudioCtx();
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain); gain.connect(ctx.destination);
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(80, t);
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.4);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.12, t + 0.05);
  gain.gain.linearRampToValueAtTime(0.06, t + 0.4);
  gain.gain.linearRampToValueAtTime(0, t + 0.5);
  osc.start(t); osc.stop(t + 0.5);
}

function playRelease() {
  const ctx = getAudioCtx();
  const t = ctx.currentTime;
  // Twang
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain); gain.connect(ctx.destination);
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(320, t);
  osc.frequency.exponentialRampToValueAtTime(80, t + 0.3);
  gain.gain.setValueAtTime(0.25, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
  osc.start(t); osc.stop(t + 0.35);
  // Whoosh
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  const bpf = ctx.createBiquadFilter();
  const gn  = ctx.createGain();
  src.buffer = buf;
  bpf.type = 'bandpass'; bpf.frequency.value = 1800; bpf.Q.value = 0.5;
  src.connect(bpf); bpf.connect(gn); gn.connect(ctx.destination);
  gn.gain.setValueAtTime(0.18, t + 0.05);
  gn.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  src.start(t + 0.05); src.stop(t + 0.35);
}

function playHit(bullseye) {
  const ctx = getAudioCtx();
  const t = ctx.currentTime;
  // Thud
  const osc1 = ctx.createOscillator();
  const g1   = ctx.createGain();
  osc1.connect(g1); g1.connect(ctx.destination);
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(bullseye ? 300 : 200, t);
  osc1.frequency.exponentialRampToValueAtTime(bullseye ? 120 : 80, t + 0.15);
  g1.gain.setValueAtTime(0.4, t);
  g1.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
  osc1.start(t); osc1.stop(t + 0.2);
  if (bullseye) {
    // Extra ding for bullseye
    const osc2 = ctx.createOscillator();
    const g2   = ctx.createGain();
    osc2.connect(g2); g2.connect(ctx.destination);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, t + 0.05);
    osc2.frequency.setValueAtTime(1100, t + 0.1);
    g2.gain.setValueAtTime(0, t);
    g2.gain.linearRampToValueAtTime(0.18, t + 0.07);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc2.start(t + 0.05); osc2.stop(t + 0.4);
  }
}

function playMiss() {
  const ctx = getAudioCtx();
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain); gain.connect(ctx.destination);
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(220, t);
  osc.frequency.exponentialRampToValueAtTime(60, t + 0.5);
  gain.gain.setValueAtTime(0.2, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
  osc.start(t); osc.stop(t + 0.6);
}

function playLevelUp() {
  const ctx = getAudioCtx();
  const t = ctx.currentTime;
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => {
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.value = freq;
    const st = t + i * 0.12;
    gain.gain.setValueAtTime(0, st);
    gain.gain.linearRampToValueAtTime(0.22, st + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, st + 0.25);
    osc.start(st); osc.stop(st + 0.3);
  });
}

// ── STATE ───────────────────────────────────────────────────────────────────
const LIVES = 3;

const state = {
  screen: 'menu',
  difficulty: 'easy',
  score: 0,
  lives: LIVES,
  level: 1,
  arrowsShot: 0,
  arrowsHit: 0,
  paused: false,
  bestScore: +localStorage.getItem('at_best')   || 0,
  gamesPlayed: +localStorage.getItem('at_games') || 0,
  targetDir: 1,
  targetY: 249.5,
  targetAnimFrame: null,
  canShoot: true,
};

// ── DOM REFS ─────────────────────────────────────────────────────────────────
const screenEls = {
  menu:     document.getElementById('menu-screen'),
  howto:    document.getElementById('howto-screen'),
  pause:    document.getElementById('pause-screen'),
  gameover: document.getElementById('gameover-screen'),
};
const gameSvg   = document.getElementById('game-svg');
const hudEl     = document.getElementById('hud');
const targetEl  = document.getElementById('target');
const arrowsEl  = document.getElementById('arrows');
const svgEl     = document.getElementById('game-svg');

// hit-detection geometry (updated as target moves)
const targetCenter  = { x: 900, y: 249.5 };
const lineSegment   = { x1: 875, y1: 280, x2: 925, y2: 220 };

// bow state
const pivot      = { x: 100, y: 250 };
const svgCursor  = svgEl.createSVGPoint();
let   randomAngle = 0;

// ── SCREEN MANAGER ───────────────────────────────────────────────────────────
function showScreen(name) {
  Object.values(screenEls).forEach(s => s.classList.add('hidden'));
  hudEl.classList.add('hidden');
  gameSvg.classList.add('hidden');

  if (name === 'game') {
    gameSvg.classList.remove('hidden');
    hudEl.classList.remove('hidden');
  } else if (screenEls[name]) {
    screenEls[name].classList.remove('hidden');
    if (name === 'pause') {
      gameSvg.classList.remove('hidden'); // keep field visible behind pause
      hudEl.classList.remove('hidden');
    }
  }
  state.screen = name;
}

// ── INIT UI VALUES ────────────────────────────────────────────────────────────
document.getElementById('menu-best').textContent   = state.bestScore;
document.getElementById('menu-played').textContent = state.gamesPlayed;
document.getElementById('hud-best').textContent    = state.bestScore;

// ── BUTTON WIRING ─────────────────────────────────────────────────────────────
document.querySelectorAll('.diff-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.difficulty = btn.dataset.diff;
  });
});

document.getElementById('play-btn').addEventListener('click',      startGame);
document.getElementById('howto-btn').addEventListener('click',     () => showScreen('howto'));
document.getElementById('howto-back').addEventListener('click',    () => showScreen('menu'));
document.getElementById('pause-btn').addEventListener('click',     pauseGame);
document.getElementById('resume-btn').addEventListener('click',    resumeGame);
document.getElementById('quit-btn').addEventListener('click',      endGame);
document.getElementById('playagain-btn').addEventListener('click', startGame);
document.getElementById('mainmenu-btn').addEventListener('click',  () => showScreen('menu'));

// ── GAME START ────────────────────────────────────────────────────────────────
function startGame() {
  state.score       = 0;
  state.lives       = LIVES;
  state.level       = 1;
  state.arrowsShot  = 0;
  state.arrowsHit   = 0;
  state.paused      = false;
  state.canShoot    = true;
  state.targetY     = 249.5;
  state.targetDir   = 1;

  // reset SVG text labels
  TweenMax.set(['.miss','.bullseye','.hit'], { autoAlpha: 0 });
  arrowsEl.innerHTML = '';

  updateHud();
  updateHearts();
  resetTargetPos();
  showScreen('game');
  startTargetMovement();
}

// ── HUD ───────────────────────────────────────────────────────────────────────
function updateHud() {
  document.getElementById('hud-score').textContent = state.score;
  document.getElementById('hud-level').textContent = state.level;
  document.getElementById('hud-best').textContent  = Math.max(state.bestScore, state.score);
}

function updateHearts() {
  document.querySelectorAll('#hud-hearts .heart').forEach((h, i) => {
    h.classList.toggle('lost', i >= state.lives);
  });
}

// ── TARGET MOVEMENT ───────────────────────────────────────────────────────────
function resetTargetPos() {
  state.targetY = 249.5;
  updateTargetTransform();
}

function updateTargetTransform() {
  const dy = state.targetY - 249.5;
  targetEl.setAttribute('transform', `translate(0,${dy})`);
  lineSegment.y1  = 280 + dy;
  lineSegment.y2  = 220 + dy;
  targetCenter.y  = 249.5 + dy;
}

function startTargetMovement() {
  cancelAnimationFrame(state.targetAnimFrame);
  const baseSpeeds = { easy: 0.045, normal: 0.09, hard: 0.15 };
  const speed = baseSpeeds[state.difficulty] + (state.level - 1) * 0.012;
  let lastTime = null;

  function tick(ts) {
    if (!lastTime) lastTime = ts;
    const dt = ts - lastTime;
    lastTime = ts;
    if (!state.paused && state.screen === 'game') {
      state.targetY += state.targetDir * speed * dt;
      if (state.targetY > 330) { state.targetY = 330; state.targetDir = -1; }
      if (state.targetY < 70)  { state.targetY = 70;  state.targetDir =  1; }
      updateTargetTransform();
    }
    state.targetAnimFrame = requestAnimationFrame(tick);
  }
  state.targetAnimFrame = requestAnimationFrame(tick);
}

// ── BOW / AIM / SHOOT ─────────────────────────────────────────────────────────
aim({ clientX: 320, clientY: 300 }); // initial bow angle

window.addEventListener('mousedown', onMouseDown);

function onMouseDown(e) {
  if (state.screen !== 'game' || state.paused || !state.canShoot) return;
  getAudioCtx(); // unlock audio on first interaction
  randomAngle = (Math.random() * Math.PI * 0.03) - 0.015;
  TweenMax.to('.arrow-angle use', 0.3, { opacity: 1 });
  window.addEventListener('mousemove', aim);
  window.addEventListener('mouseup', loose);
  aim(e);
  playBowDraw();
}

function aim(e) {
  if (state.screen !== 'game') return;
  const point = getMouseSVG(e);
  point.x = Math.min(point.x, pivot.x - 7);
  point.y = Math.max(point.y, pivot.y + 7);
  const dx = point.x - pivot.x;
  const dy = point.y - pivot.y;
  const angle    = Math.atan2(dy, dx) + randomAngle;
  const bowAngle = angle - Math.PI;
  const distance = Math.min(Math.sqrt(dx*dx + dy*dy), 50);
  const scale    = Math.min(Math.max(distance / 30, 1), 2);

  TweenMax.to('#bow', 0.3, { scaleX: scale, rotation: bowAngle + 'rad', transformOrigin: 'right center' });
  TweenMax.to('.arrow-angle', 0.3, { rotation: bowAngle + 'rad', svgOrigin: '100 250' });
  TweenMax.to('.arrow-angle use', 0.3, { x: -distance });
  TweenMax.to('#bow polyline', 0.3, {
    attr: { points: '88,200 ' + Math.min(pivot.x - (1/scale)*distance, 88) + ',250 88,300' }
  });

  const radius   = distance * 9;
  const offset   = { x: Math.cos(bowAngle)*radius, y: Math.sin(bowAngle)*radius };
  const arcWidth = offset.x * 3;
  TweenMax.to('#arc', 0.3, {
    attr: { d: `M100,250c${offset.x},${offset.y},${arcWidth-offset.x},${offset.y+50},${arcWidth},50` },
    autoAlpha: distance / 60
  });
}

function loose() {
  window.removeEventListener('mousemove', aim);
  window.removeEventListener('mouseup', loose);
  if (state.screen !== 'game' || state.paused) return;

  state.arrowsShot++;
  state.canShoot = false;
  playRelease();

  TweenMax.to('#bow', 0.4, { scaleX: 1, transformOrigin: 'right center', ease: Elastic.easeOut });
  TweenMax.to('#bow polyline', 0.4, { attr: { points: '88,200 88,250 88,300' }, ease: Elastic.easeOut });

  // Create flying arrow
  const flyArrow = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  flyArrow.setAttributeNS('http://www.w3.org/1999/xlink', 'href', '#arrow');
  arrowsEl.innerHTML = '';
  arrowsEl.appendChild(flyArrow);

  const path = MorphSVGPlugin.pathDataToBezier('#arc');
  TweenMax.to([flyArrow], 0.5, {
    force3D: true,
    bezier: { type: 'cubic', values: path, autoRotate: ['x','y','rotation'] },
    onUpdate: hitTest,
    onUpdateParams: ['{self}', flyArrow],
    onComplete: onArrowMiss,
    onCompleteParams: [flyArrow],
    ease: Linear.easeNone
  });

  TweenMax.to('#arc', 0.3, { opacity: 0 });
  TweenMax.set('.arrow-angle use', { opacity: 0 });
}

// ── HIT TEST ──────────────────────────────────────────────────────────────────
function hitTest(tween, flyArrow) {
  const arrow     = tween.target[0];
  const transform = arrow._gsTransform;
  const radians   = transform.rotation * Math.PI / 180;
  const seg = {
    x1: transform.x,
    y1: transform.y,
    x2: Math.cos(radians)*60 + transform.x,
    y2: Math.sin(radians)*60 + transform.y,
  };

  const ix = getIntersection(seg, lineSegment);
  if (ix && ix.segment1 && ix.segment2) {
    tween.pause();

    const dx   = ix.x - targetCenter.x;
    const dy   = ix.y - targetCenter.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    const isBullseye = dist < 7;
    const pts  = isBullseye ? 10 : 5;

    state.score += pts;
    state.arrowsHit++;
    updateHud();
    playHit(isBullseye);

    // Show popup label then remove arrow
    showPopupLabel(isBullseye ? 'BULLSEYE!' : 'HIT!', isBullseye ? 'bullseye' : 'hit');
    showScoreFlash(pts, isBullseye);

    // Fade out the stuck arrow after a short pause, then allow next shot
    setTimeout(() => {
      TweenMax.to(flyArrow, 0.4, {
        opacity: 0,
        onComplete: () => {
          if (flyArrow.parentNode) flyArrow.parentNode.removeChild(flyArrow);
        }
      });
    }, 400);

    setTimeout(() => {
      state.canShoot = true;
      checkLevelUp();
    }, 700);
  }
}

// ── MISS ─────────────────────────────────────────────────────────────────────
function onArrowMiss(flyArrow) {
  // Remove the arrow that flew past
  if (flyArrow && flyArrow.parentNode) flyArrow.parentNode.removeChild(flyArrow);

  playMiss();
  showPopupLabel('MISS!', 'miss');

  state.lives--;
  updateHearts();

  hudEl.classList.add('shake');
  setTimeout(() => hudEl.classList.remove('shake'), 450);

  if (state.lives <= 0) {
    setTimeout(endGame, 1400);
  } else {
    setTimeout(() => { state.canShoot = true; }, 900);
  }
}

// ── LEVEL UP ──────────────────────────────────────────────────────────────────
function checkLevelUp() {
  const thresholds = { easy: 50, normal: 40, hard: 30 };
  const newLevel   = Math.floor(state.score / thresholds[state.difficulty]) + 1;
  if (newLevel > state.level) {
    state.level = newLevel;
    updateHud();
    playLevelUp();
    showLevelUpBanner();
    cancelAnimationFrame(state.targetAnimFrame);
    startTargetMovement();
  }
}

function showLevelUpBanner() {
  const el = document.createElement('div');
  el.className    = 'level-up-banner';
  el.textContent  = `LEVEL ${state.level}`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1900);
}

// ── GAME OVER ─────────────────────────────────────────────────────────────────
function endGame() {
  cancelAnimationFrame(state.targetAnimFrame);
  window.removeEventListener('mousemove', aim);
  window.removeEventListener('mouseup', loose);
  arrowsEl.innerHTML = '';
  state.canShoot = false;

  state.gamesPlayed++;
  localStorage.setItem('at_games', state.gamesPlayed);

  const isNewBest = state.score > state.bestScore;
  if (isNewBest) {
    state.bestScore = state.score;
    localStorage.setItem('at_best', state.bestScore);
  }

  document.getElementById('menu-best').textContent   = state.bestScore;
  document.getElementById('menu-played').textContent = state.gamesPlayed;
  document.getElementById('go-score').textContent    = state.score;
  document.getElementById('go-level').textContent    = state.level;
  document.getElementById('go-arrows').textContent   = state.arrowsShot;
  const acc = state.arrowsShot > 0
    ? Math.round((state.arrowsHit / state.arrowsShot) * 100) : 0;
  document.getElementById('go-acc').textContent    = acc + '%';
  document.getElementById('go-newbest').textContent = isNewBest ? '🏆 NEW BEST SCORE!' : '';

  showScreen('gameover');
}

// ── PAUSE / RESUME ────────────────────────────────────────────────────────────
function pauseGame() {
  state.paused = true;
  document.getElementById('pause-score-val').textContent = state.score;
  showScreen('pause');
}

function resumeGame() {
  state.paused = false;
  showScreen('game');
}

// ── POPUP LABEL ───────────────────────────────────────────────────────────────
function showPopupLabel(text, type) {
  // Remove any existing popups
  document.querySelectorAll('.popup-label').forEach(el => el.remove());

  const el = document.createElement('div');
  el.className   = `popup-label ${type}`;
  el.textContent = text;
  // Roughly center-screen, with slight random offset
  el.style.left  = (35 + Math.random() * 20) + '%';
  el.style.top   = (30 + Math.random() * 20) + '%';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1900);
}

// ── SCORE FLASH ───────────────────────────────────────────────────────────────
function showScoreFlash(pts, bullseye) {
  const el = document.createElement('div');
  el.className   = 'score-flash';
  el.textContent = '+' + pts;
  el.style.color = bullseye ? '#F4531C' : '#88ce02';
  el.style.left  = (55 + Math.random() * 25) + '%';
  el.style.top   = (20 + Math.random() * 25) + '%';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

// ── HELPERS ───────────────────────────────────────────────────────────────────
function getMouseSVG(e) {
  svgCursor.x = e.clientX;
  svgCursor.y = e.clientY;
  return svgCursor.matrixTransform(svgEl.getScreenCTM().inverse());
}

function getIntersection(s1, s2) {
  const dx1 = s1.x2 - s1.x1, dy1 = s1.y2 - s1.y1;
  const dx2 = s2.x2 - s2.x1, dy2 = s2.y2 - s2.y1;
  const cx  = s1.x1 - s2.x1, cy  = s1.y1 - s2.y1;
  const den = dy2*dx1 - dx2*dy1;
  if (den === 0) return null;
  const ua = (dx2*cy - dy2*cx) / den;
  const ub = (dx1*cy - dy1*cx) / den;
  return {
    x: s1.x1 + ua*dx1,
    y: s1.y1 + ua*dy1,
    segment1: ua >= 0 && ua <= 1,
    segment2: ub >= 0 && ub <= 1,
  };
}

// ── BOOT ─────────────────────────────────────────────────────────────────────
showScreen('menu');
