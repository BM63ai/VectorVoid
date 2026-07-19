const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const waveEl = document.getElementById("wave");
const livesEl = document.getElementById("lives");
const shieldEl = document.getElementById("shield");
const bombEl = document.getElementById("bomb");
const hyperEl = document.getElementById("hyper");
const bestEl = document.getElementById("best");
const statusLine = document.getElementById("statusLine");
const banner = document.getElementById("banner");
const bannerTitle = document.getElementById("bannerTitle");
const bannerMessage = document.getElementById("bannerMessage");
const logoImage = document.getElementById("logoImage");
const startButton = document.getElementById("startButton");
const pauseButton = document.getElementById("pauseButton");
const restartButton = document.getElementById("restartButton");
const hyperButton = document.getElementById("hyperButton");
const soundButton = document.getElementById("soundButton");
const difficultySelect = document.getElementById("difficultySelect");
const difficultyRadios = Array.from(document.querySelectorAll('input[name="difficulty"]'));
const attractGameplay = document.getElementById("attractGameplay");
const attractInfo = document.getElementById("attractInfo");
const difficultyInfo = document.getElementById("difficultyInfo");
const preStartBest = document.getElementById("preStartBest");
const highScoresList = document.getElementById("highScoresList");
const scoreEntry = document.getElementById("scoreEntry");
const initialsInput = document.getElementById("initialsInput");
const saveScoreButton = document.getElementById("saveScoreButton");
const levelEntry = document.getElementById("levelEntry");
const levelInput = document.getElementById("levelInput");
const startLevelButton = document.getElementById("startLevelButton");
const soundPrompt = document.getElementById("soundPrompt");
const soundOnButton = document.getElementById("soundOnButton");
const soundOffButton = document.getElementById("soundOffButton");

const W = 1600;
const H = 800;
const TAU = Math.PI * 2;
const SHIP_RADIUS = 14;
const SHIP_DRAW = 0.82;
const SPEED_CAP_LEVEL = 26;
const RESPAWN_INVULNERABLE_SECONDS = 1.5;
const RESPAWN_BLOCKED_CLEARANCE = 100;
const RESPAWN_BLOCKED_HOLD_SECONDS = 0.25;
const SHIELD_SECONDS = 2;
const SHIELDS_PER_LEVEL = 3;
const SMART_BOMBS_PER_LEVEL = 1;
const WAVE_SPAWN_DELAY = 0.5;
const HIGH_SCORE_KEY = "vectorVoidHighScores";
const DEFAULT_SCORES = [
  { initials: "AAA", score: 10000 },
  { initials: "BBB", score: 5000 },
  { initials: "CCC", score: 2500 }
];
const SHAPE_TYPES = [
  { shape: "square", sides: 4, color: "#39a7ff", label: "squares" },
  { shape: "triangle", sides: 3, color: "#68ffa6", label: "triangles" },
  { shape: "pentagon", sides: 5, color: "#ff4b6c", label: "pentagons" },
  { shape: "hexagon", sides: 6, color: "#ffd65a", label: "hexagons" },
  { shape: "heptagon", sides: 7, color: "#b86cff", label: "heptagons" },
  { shape: "octagon", sides: 8, color: "#35f2ff", label: "octagons" },
  { shape: "rhombus", color: "#ff9f3d", label: "rhombus", points: [[-0.62, -0.78], [0.92, -0.78], [0.62, 0.78], [-0.92, 0.78]] }
];
const BONUS_COLORS = ["#39a7ff", "#68ffa6", "#ffd65a", "#b86cff", "#35f2ff", "#ff9f3d", "#ffffff"];
const BONUS_PINK = "#ff4bce";
const MUTATION_COLORS = ["#39a7ff", "#68ffa6", "#ff4b6c", "#ffd65a", "#b86cff", "#35f2ff", "#ff9f3d", "#ff4bce", "#ffffff"];
const SOLID_STAR_COLORS = ["#39a7ff", "#68ffa6", "#ff4b6c", "#ffd65a", "#b86cff", "#35f2ff", "#ff9f3d", "#ff4bce", "#ffffff"];
const SMART_BOMB_COLORS = ["#39e8ff", "#ff4bce", "#ffd65a", "#68ffa6", "#ffffff"];
const BONUS_INTRO_SECONDS = 5;
const BONUS_PLAY_SECONDS = 30;
const BONUS_END_SECONDS = 5;
const BLACKOUT_SECONDS = 30;
const BLACKOUT_INITIAL_SHAPES = 6;
const BLACKOUT_REINFORCEMENT_SHAPES = 3;
const KITE_LEVEL_SECONDS = 30;
const KITE_LEVEL_RESPAWN_SECONDS = 3;
const KITE_LEVEL_MED_RESPAWN_SECONDS = 5;
const KITE_LEVEL_HARD_RESPAWN_SECONDS = 6;
const KITE_LEVEL_END_SECONDS = 5;
const KITE_LEVEL_SPEED_MULTIPLIER = 1.2;
const KITE_LEVEL_RED_SCORE = 1500;
const KITE_LEVEL_COMPLETION_BONUS = 3000;
const KITE_LEVEL_SURVIVAL_BONUS = 7500;
const THEME_VOLUME = 0.75;
const DIFFICULTIES = {
  easy: {
    label: "Easy",
    startWave: 1,
    extraStep: 10000,
    extraCap: Infinity,
    saucers: "large",
    kiteFirstDelay: null,
    kiteCooldownEarly: 20,
    kiteCooldownLate: 15,
    kiteStartDisplayLevel: 3,
    kiteSpeedBoost: 1.22,
    kiteHoming: "normal",
    kiteCounts: [
      { score: 20000, count: 6 },
      { score: 10000, count: 4 },
      { score: 0, count: 2 }
    ],
    kiteLevelCounts: [
      { level: 9, count: 6 },
      { level: 6, count: 4 },
      { level: 3, count: 2 }
    ]
  },
  med: {
    label: "Med",
    startWave: 3,
    extraStep: 15000,
    extraCap: 500000,
    saucers: "both",
    kiteFirstDelay: 20,
    kiteCooldownEarly: 15,
    kiteCooldownLate: 15,
    kiteStartDisplayLevel: 2,
    kiteSpeedBoost: 1.38,
    kiteHoming: "normal",
    kiteCounts: [
      { score: 25000, count: 8 },
      { score: 10000, count: 6 },
      { score: 0, count: 4 }
    ],
    kiteLevelCounts: [
      { level: 9, count: 8 },
      { level: 5, count: 6 },
      { level: 2, count: 4 }
    ]
  },
  hard: {
    label: "Hard",
    startWave: 5,
    extraStep: 20000,
    extraCap: 300000,
    saucers: "both",
    kiteFirstDelay: 20,
    kiteCooldownEarly: 15,
    kiteCooldownLate: 15,
    kiteStartDisplayLevel: 1,
    kiteSpeedBoost: 1.3,
    kiteHoming: "proximity",
    kiteCounts: [
      { score: 10000, count: 8 },
      { score: 0, count: 6 }
    ],
    kiteLevelCounts: [
      { level: 6, count: 8 },
      { level: 1, count: 6 }
    ]
  }
};
const SOUND_FILES = {
  fire: "assets/sounds/Fire.wav",
  explosion: "assets/sounds/Explosion.wav",
  ufoFire: "assets/sounds/Alien Ship Fire.wav",
  extraLife: "assets/sounds/Extra Life.wav",
  levelStart: "assets/sounds/New Level Start.wav",
  kitesAppear: "assets/sounds/Kites Appear.wav",
  hyperspace: "assets/sounds/Hyperspace.wav",
  shield: "assets/sounds/Ship Shield.wav",
  smartBomb: "assets/sounds/Smart Bomb.wav",
  starHit: "assets/sounds/Star Hit.wav",
  shipThrust: "assets/sounds/Ship Thrust.wav",
  spaceCraft: "assets/sounds/Space Craft.wav",
  theme: "assets/sounds/Theme Tune.wav",
  died: "assets/sounds/Died.wav"
};

let dpr = 1;
let scale = 1;
let ox = 0;
let oy = 0;
let running = false;
let paused = false;
let lastTime = 0;
let rafId = 0;
let attractRafId = 0;
let lastAttractTime = 0;
let keys = {};
let padState = { buttons: [], connected: false, name: "" };
let pointer = { x: W / 2, y: H / 2, down: false, active: false };
let audioCtx = null;
let masterGain = null;
let audioEnabled = false;
let soundBank = {};
let shipThrustAudio = null;
let spaceCraftAudio = null;
let themeAudio = null;
let shipThrustLoopActive = false;
let shipThrustFadeFrame = 0;
let spaceCraftLoopActive = false;
let spaceCraftLoopAudios = [];
let spaceCraftLoopIndex = 0;
let spaceCraftLoopTimer = 0;
let highScores = readStoredHighScores();
let pendingHighScore = null;
let difficulty = DIFFICULTIES[localStorage.getItem("vectorVoidDifficulty") || "easy"] || DIFFICULTIES.easy;
let attractMode = "gameplay";
let attractTimer = 0;
let inputLockedToKeyboard = false;
if (difficultySelect) difficultySelect.value = localStorage.getItem("vectorVoidDifficulty") || "easy";
for (const radio of difficultyRadios) radio.checked = radio.value === difficultySelect.value;
let state = null;
state = newState();

function newState() {
  const mode = difficulty;
  return {
    score: 0,
    best: highScores[0]?.score || 0,
    wave: mode.startWave,
    displayLevel: 1,
    lives: 3,
    mode: "ready",
    modeTime: 0,
    message: "Rotate, thrust, fire, and clear the void.",
    messageTime: 5,
    shake: 0,
    flash: 0,
    nextUfo: 12,
    ship: freshShip(),
    bullets: [],
    asteroids: [],
    particles: [],
    stars: buildStars(),
    ufos: [],
    kites: [],
    kiteCooldown: Infinity,
    hyperCooldown: 0,
    shieldCharges: SHIELDS_PER_LEVEL,
    shieldTime: 0,
    smartBombs: SMART_BOMBS_PER_LEVEL,
    smartBombPulse: 0,
    smartBombX: W / 2,
    smartBombY: H / 2,
    bonusNotice: "",
    bonusNoticeTime: 0,
    gameOverNoticeTime: 0,
    extraLifeAt: mode.extraStep,
    bonusWave: false,
    bonusTimer: 0,
    bonusScore: 0,
    bonusPinkSpawned: false,
    bonusEndTimer: 0,
    specialLevel: null,
    blackoutTimer: 0,
    blackoutDied: false,
    blackoutReinforcementsPending: false,
    kiteLevelTimer: 0,
    kiteBonusScore: 0,
    kiteLevelDied: false,
    redKiteSpawned: false,
    pendingWave: null,
    resumeMode: "playing"
  };
}

function freshShip(x = null, y = null) {
  const p = x == null || y == null ? safeShipPosition() : { x, y };
  return {
    x: p.x,
    y: p.y,
    vx: 0,
    vy: 0,
    a: -Math.PI / 2,
    fire: 0,
    inv: RESPAWN_INVULNERABLE_SECONDS,
    thrust: 0,
    dead: false
  };
}

function safeShipPosition() {
  const candidates = [
    { x: W / 2, y: H / 2 },
    { x: W * 0.28, y: H * 0.5 },
    { x: W * 0.72, y: H * 0.5 },
    { x: W * 0.5, y: H * 0.28 },
    { x: W * 0.5, y: H * 0.72 }
  ];
  let best = candidates[0];
  let bestClearance = shipClearance(best.x, best.y);
  for (const c of candidates) {
    const clearance = shipClearance(c.x, c.y);
    if (clearance > bestClearance) {
      best = c;
      bestClearance = clearance;
    }
    if (clearance >= 170) return c;
  }
  for (let i = 0; i < 90; i += 1) {
    const c = { x: rand(90, W - 90), y: rand(105, H - 105) };
    const clearance = shipClearance(c.x, c.y);
    if (clearance > bestClearance) {
      best = c;
      bestClearance = clearance;
    }
    if (clearance >= 170) return c;
  }
  return best;
}

function shipClearance(x, y) {
  if (!state) return Infinity;
  let clearance = Infinity;
  for (const o of [...state.asteroids, ...state.kites, ...state.ufos]) {
    clearance = Math.min(clearance, distWrap(x, y, o.x, o.y) - (o.r || 0));
  }
  return clearance;
}

function shipSpawnBlocked() {
  return shipClearance(state.ship.x, state.ship.y) < RESPAWN_BLOCKED_CLEARANCE;
}

function resize() {
  const rect = canvas.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  scale = Math.min(rect.width / W, rect.height / H);
  ox = (rect.width - W * scale) / 2;
  oy = (rect.height - H * scale) / 2;
}

function startGame(startLevel = null) {
  ensureAudio();
  setThemeLoop(false);
  cancelAnimationFrame(rafId);
  cancelAnimationFrame(attractRafId);
  hideScoreEntry();
  hideLevelEntry(false);
  clearGameOverNotice();
  difficulty = DIFFICULTIES[difficultySelect.value] || DIFFICULTIES.easy;
  localStorage.setItem("vectorVoidDifficulty", difficultySelect.value);
  inputLockedToKeyboard = true;
  state = newState();
  if (Number.isFinite(startLevel) && startLevel > 0) {
    state.wave = startLevel;
    state.displayLevel = startLevel;
  }
  state.flash = 0;
  state.shake = 0;
  running = true;
  paused = false;
  setBannerText("", "");
  startButton.textContent = "Start";
  banner.classList.add("hidden");
  hideSoundPrompt();
  pauseButton.textContent = "Pause";
  spawnWave();
  updateHud();
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);
}

function startLevelTest() {
  showLevelEntry();
}

function showLevelEntry() {
  if (running || pendingHighScore != null) return;
  setBannerText("", "");
  levelEntry.classList.remove("hidden");
  document.querySelector(".difficulty-picker")?.classList.add("hidden");
  startButton.classList.add("hidden");
  const suggestedLevel = Math.max(1, Math.min(99, Number.parseInt(state?.displayLevel || 10, 10) || 10));
  levelInput.value = String(suggestedLevel);
  startLevelButton.disabled = false;
  setTimeout(() => {
    levelInput.focus();
    levelInput.select();
  }, 0);
}

function hideLevelEntry(restoreControls = true) {
  levelEntry.classList.add("hidden");
  startLevelButton.disabled = false;
  if (!restoreControls) return;
  setBannerText("", "");
  document.querySelector(".difficulty-picker")?.classList.remove("hidden");
  startButton.classList.remove("hidden");
}

function submitLevelEntry() {
  const level = Number.parseInt(levelInput.value, 10);
  if (!Number.isFinite(level) || level < 1 || level > 99) {
    say("Enter a level from 1 to 99");
    levelInput.focus();
    levelInput.select();
    return;
  }
  hideLevelEntry(false);
  startGame(level);
  say(`Level ${level} test`);
}

function returnToMenu() {
  running = false;
  paused = false;
  setShipThrustLoop(false);
  setSpaceCraftLoop(false);
  setThemeLoop(true);
  cancelAnimationFrame(rafId);
  hideScoreEntry();
  hideLevelEntry(false);
  clearGameOverNotice();
  state = newState();
  banner.classList.remove("hidden");
  setBannerText("", "");
  startButton.textContent = "Start";
  pauseButton.textContent = "Pause";
  updateHud();
  draw();
  startAttractLoop();
}

function startAttractLoop() {
  setThemeLoop(true);
  cancelAnimationFrame(attractRafId);
  lastAttractTime = performance.now();
  attractRafId = requestAnimationFrame(attractLoop);
}

function attractLoop(time) {
  if (running) return;
  const dt = Math.min(0.033, (time - lastAttractTime) / 1000 || 0);
  lastAttractTime = time;
  pollGamepad();
  updateAttract(dt);
  draw();
  attractRafId = requestAnimationFrame(attractLoop);
}

function loop(time) {
  if (!running) return;
  const dt = Math.min(0.033, (time - lastTime) / 1000 || 0);
  lastTime = time;
  if (paused) pollGamepad();
  else update(dt);
  draw();
  rafId = requestAnimationFrame(loop);
}

function spawnWave() {
  resetLevelResources();
  state.bullets = [];
  const special = specialLevelFor(state.displayLevel);
  if (special === "stars") {
    startBonusIntro();
    return;
  }
  if (special === "kites") {
    startKiteLevel();
    return;
  }
  startWaveIntro(special);
}

function startWaveIntro(special = null) {
  state.mode = "waveIntro";
  state.modeTime = 0;
  state.bullets = [];
  state.ufos = [];
  state.kites = [];
  state.asteroids = [];
  setSpaceCraftLoop(false);
  state.specialLevel = special;
  state.nextUfo = Math.max(5, 13 - speedScaleLevel() * 0.8);
  state.kiteCooldown = kitesAllowed() ? initialKiteCooldownSeconds() : Infinity;
  state.bonusWave = false;
  state.blackoutTimer = 0;
  state.blackoutDied = false;
  state.blackoutReinforcementsPending = special === "blackout";
  state.kiteLevelTimer = 0;
  state.pendingWave = {
    shapes: shapesForWave(state.wave),
    count: special === "blackout" ? BLACKOUT_INITIAL_SHAPES : maxShapesForWave(state.wave)
  };
  playSound("levelStart", () => playTone(280, 660, 0.18, "square", 0.035), 0.58);
  say(`Level ${state.displayLevel}: stand by`);
}

function populatePendingWave() {
  const pending = state.pendingWave;
  if (!pending) return;
  state.mode = "playing";
  state.modeTime = 0;
  if (state.specialLevel === "blackout") {
    state.blackoutTimer = BLACKOUT_SECONDS;
    say("Blackout surge");
  }
  for (let i = 0; i < pending.count; i += 1) spawnWaveAsteroid(i, pending.shapes);
  spawnSolidStars();
  say(state.specialLevel === "blackout" ? "Blackout surge" : `Level ${state.displayLevel}: ${pending.count} vector shapes`);
  state.pendingWave = null;
}

function spawnSolidStars() {
  const count = solidStarCountForLevel();
  for (let i = 0; i < count; i += 1) {
    let x = rand(80, W - 80);
    let y = rand(100, H - 100);
    while (distWrap(x, y, state.ship.x, state.ship.y) < 230) {
      x = rand(80, W - 80);
      y = rand(100, H - 100);
    }
    state.asteroids.push(makeSolidStar(x, y));
  }
}

function spawnWaveAsteroid(index, shapes, clearance = 210) {
  let x = rand(0, W);
  let y = rand(0, H);
  while (distWrap(x, y, state.ship.x, state.ship.y) < clearance) {
    x = rand(0, W);
    y = rand(0, H);
  }
  const shape = index < shapes.length ? shapes[index] : shapes[Math.floor(rand(0, shapes.length))];
  state.asteroids.push(makeAsteroid(x, y, 3, shape));
}

function spawnBlackoutReinforcements() {
  if (!state.blackoutReinforcementsPending) return;
  state.blackoutReinforcementsPending = false;
  if (!state.blackoutDied) {
    addScore(5000);
    state.bonusNotice = "BONUS 5000";
    state.bonusNoticeTime = 3;
    say("Blackout survived: 5000 bonus", 3);
  }
  const shapes = shapesForWave(state.wave);
  for (let i = 0; i < BLACKOUT_REINFORCEMENT_SHAPES; i += 1) {
    spawnWaveAsteroid(BLACKOUT_INITIAL_SHAPES + i, shapes, 190);
  }
  if (state.blackoutDied) say("Blackout clear. More shapes incoming.");
}

function solidStarCountForLevel() {
  if (state.displayLevel <= 3 || state.bonusWave) return 0;
  return Math.min(5, 1 + Math.floor((state.displayLevel - 4) / 5));
}

function makeSolidStar(x, y, hits = 8, bonus = false) {
  const radius = 12;
  const angle = rand(0, TAU);
  const speed = rand(34, 68);
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    r: radius,
    size: 1,
    color: SOLID_STAR_COLORS[Math.floor(rand(0, SOLID_STAR_COLORS.length))],
    spin: rand(-1.4, 1.4),
    a: rand(0, TAU),
    points: starPoints(radius),
    solidStar: true,
    hitsLeft: hits,
    bonus,
    bonusSolidStar: bonus
  };
}

function resetLevelResources() {
  state.shieldCharges = SHIELDS_PER_LEVEL;
  state.shieldTime = 0;
  state.smartBombs = SMART_BOMBS_PER_LEVEL;
  state.smartBombPulse = 0;
}

function startBonusIntro() {
  state.mode = "bonusIntro";
  state.modeTime = 0;
  state.bonusWave = true;
  state.specialLevel = "stars";
  state.blackoutTimer = 0;
  state.blackoutReinforcementsPending = false;
  state.kiteLevelTimer = 0;
  state.bonusTimer = BONUS_PLAY_SECONDS;
  state.bonusScore = 0;
  state.bonusPinkSpawned = false;
  state.bonusEndTimer = 0;
  state.bullets = [];
  state.asteroids = [];
  state.ufos = [];
  state.kites = [];
  setSpaceCraftLoop(false);
  state.nextUfo = Infinity;
  state.kiteCooldown = Infinity;
  playSound("levelStart", () => playTone(280, 660, 0.18, "square", 0.035), 0.58);
  say("Destroy star targets. Pink stars appear with 5 seconds left.");
}

function startKiteLevel() {
  state.mode = "kiteLevel";
  state.modeTime = 0;
  state.bonusWave = false;
  state.specialLevel = "kites";
  state.blackoutTimer = 0;
  state.blackoutReinforcementsPending = false;
  state.kiteLevelTimer = KITE_LEVEL_SECONDS;
  state.kiteBonusScore = 0;
  state.kiteLevelDied = false;
  state.redKiteSpawned = false;
  state.bullets = [];
  state.asteroids = [];
  state.ufos = [];
  state.kites = [];
  setSpaceCraftLoop(false);
  state.nextUfo = Infinity;
  state.kiteCooldown = 0;
  state.shieldCharges = SHIELDS_PER_LEVEL;
  state.shieldTime = 0;
  state.ship.inv = Math.max(state.ship.inv, 1.8);
  playSound("levelStart", () => playTone(280, 660, 0.18, "square", 0.035), 0.58);
  say("Survive The Kites");
}

function startBonusPlay() {
  state.mode = "bonusPlaying";
  state.modeTime = 0;
  state.bonusTimer = BONUS_PLAY_SECONDS;
  state.bonusScore = 0;
  state.bonusPinkSpawned = false;
  state.bullets = [];
  state.asteroids = [];
  state.ufos = [];
  state.kites = [];
  state.shieldCharges = SHIELDS_PER_LEVEL;
  state.shieldTime = 0;
  state.ship.inv = Math.max(state.ship.inv, 1.8);
  spawnBonusStars();
  say("Bonus level: clear the stars");
}

function spawnBonusStars() {
  const count = 20;
  for (let i = 0; i < count; i += 1) {
    let x = rand(80, W - 80);
    let y = rand(100, H - 100);
    while (distWrap(x, y, state.ship.x, state.ship.y) < 190) {
      x = rand(80, W - 80);
      y = rand(100, H - 100);
    }
    state.asteroids.push(makeBonusStar(x, y, 2, BONUS_COLORS[Math.floor(rand(0, BONUS_COLORS.length))], false, i < 5));
  }
  for (let i = 0; i < 3; i += 1) {
    let x = rand(90, W - 90);
    let y = rand(110, H - 110);
    while (distWrap(x, y, state.ship.x, state.ship.y) < 210) {
      x = rand(90, W - 90);
      y = rand(110, H - 110);
    }
    state.asteroids.push(makeSolidStar(x, y, 3, true));
  }
}

function spawnPinkBonusStars() {
  for (let i = 0; i < 2; i += 1) {
    const x = i === 0 ? rand(110, W * 0.42) : rand(W * 0.58, W - 110);
    const y = rand(130, H - 130);
    state.asteroids.push(makeBonusStar(x, y, 1, BONUS_PINK, true));
  }
  state.bonusPinkSpawned = true;
  say("Pink stars: 1000 each");
}

function makeBonusStar(x, y, size, color, pink, homing = false) {
  const radius = size === 3 ? rand(33, 39) : size === 2 ? rand(22, 26) : rand(13, 16);
  const speed = size === 3 ? rand(45, 72) : size === 2 ? rand(62, 88) : rand(78, 108);
  const a = rand(0, TAU);
  return {
    x,
    y,
    vx: Math.cos(a) * speed,
    vy: Math.sin(a) * speed,
    r: radius,
    size,
    shape: { shape: "bonus-star", color },
    color,
    spin: rand(-1.8, 1.8),
    a: rand(0, TAU),
    points: starPoints(radius),
    bonus: true,
    pinkBonus: pink,
    homingBonus: homing,
    homingSpeed: 116
  };
}

function starPoints(radius) {
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? radius : radius * 0.45;
    const angle = -Math.PI / 2 + (i / 10) * TAU;
    points.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
  }
  return points;
}

function specialLevelFor(displayLevel) {
  if (displayLevel <= 0 || displayLevel % 5 !== 0) return null;
  const slot = displayLevel % 15;
  if (slot === 5) return "stars";
  if (slot === 10) return "blackout";
  return "kites";
}

function isBonusLevel(displayLevel) {
  return specialLevelFor(displayLevel) === "stars";
}

function shapesForWave(wave) {
  return SHAPE_TYPES.slice(0, Math.min(SHAPE_TYPES.length, wave));
}

function maxShapesForWave(wave) {
  if (wave <= 1) return 4;
  if (wave === 2) return 5;
  if (wave === 3) return 6;
  if (wave === 4) return 7;
  if (wave === 5) return 8;
  return 9;
}

function speedScaleLevel() {
  return Math.min(state.wave, SPEED_CAP_LEVEL);
}

function makeAsteroid(x, y, size, shape = SHAPE_TYPES[0]) {
  const radius = size === 3 ? rand(44, 60) : size === 2 ? rand(25, 35) : rand(13, 20);
  const speed = (4 - size) * 34 + speedScaleLevel() * 6 + rand(8, 38);
  const a = rand(0, TAU);
  const points = [];
  if (shape.points) {
    for (const [px, py] of shape.points) {
      points.push({ x: px * radius, y: py * radius });
    }
  } else {
    const verts = shape.sides;
    const rotation = shape.shape === "square" ? Math.PI / 4 : -Math.PI / 2;
    for (let i = 0; i < verts; i += 1) {
      const angle = rotation + (i / verts) * TAU;
      points.push({ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius });
    }
  }
  return {
    x,
    y,
    vx: Math.cos(a) * speed,
    vy: Math.sin(a) * speed,
    r: radius,
    size,
    shape,
    color: shape.color,
    spin: rand(-1.5, 1.5),
    a: rand(0, TAU),
    points
  };
}

function update(dt) {
  pollGamepad();
  state.modeTime += dt;
  state.messageTime = Math.max(0, state.messageTime - dt);
  state.shake = Math.max(0, state.shake - dt * 32);
  state.flash = Math.max(0, state.flash - dt * 4);
  state.smartBombPulse = Math.max(0, state.smartBombPulse - dt);
  state.bonusNoticeTime = Math.max(0, state.bonusNoticeTime - dt);
  state.hyperCooldown = Math.max(0, state.hyperCooldown - dt);
  state.shieldTime = Math.max(0, state.shieldTime - dt);
  if (updateBonusFlow(dt)) {
    updateParticles(dt);
    updateHud();
    return;
  }
  if (updateKiteLevelFlow(dt)) {
    updateParticles(dt);
    updateHud();
    return;
  }
  if (state.blackoutTimer > 0) {
    const previousBlackout = state.blackoutTimer;
    state.blackoutTimer = Math.max(0, state.blackoutTimer - dt);
    if (previousBlackout > 0 && state.blackoutTimer <= 0) spawnBlackoutReinforcements();
  }
  updateShip(dt);
  updateBullets(dt);
  updateAsteroids(dt);
  updateUfos(dt);
  updateKites(dt);
  updateParticles(dt);
  updateWaveFlow();
  updateHud();
}

function updateKiteLevelFlow(dt) {
  if (state.mode === "kiteComplete") {
    if (state.modeTime >= KITE_LEVEL_END_SECONDS) finishKiteLevel();
    return true;
  }
  if (state.mode !== "kiteLevel") return false;
  updateShip(dt);
  updateBullets(dt);
  updateKites(dt);
  state.kiteLevelTimer = Math.max(0, state.kiteLevelTimer - dt);
  if (!state.redKiteSpawned && state.kiteLevelTimer <= 15) spawnRedKite();
  if (state.kiteLevelTimer <= 0) completeKiteLevel();
  return true;
}

function completeKiteLevel() {
  state.kiteBonusScore += KITE_LEVEL_COMPLETION_BONUS;
  addScore(KITE_LEVEL_COMPLETION_BONUS);
  if (!state.kiteLevelDied) {
    state.kiteBonusScore += KITE_LEVEL_SURVIVAL_BONUS;
    addScore(KITE_LEVEL_SURVIVAL_BONUS);
  }
  state.mode = "kiteComplete";
  state.modeTime = 0;
  state.bullets = [];
  state.kites = [];
  state.ufos = [];
  setSpaceCraftLoop(false);
  say(`Kite bonus score ${state.kiteBonusScore}`);
}

function finishKiteLevel() {
  state.specialLevel = null;
  state.displayLevel += 1;
  state.wave += 1;
  state.ship.inv = Math.max(state.ship.inv, 1.6);
  spawnWave();
}

function updateBonusFlow(dt) {
  if (!state.bonusWave) return false;
  if (state.mode === "bonusIntro") {
    updateHud();
    if (state.modeTime >= BONUS_INTRO_SECONDS) startBonusPlay();
    return true;
  }
  if (state.mode === "bonusComplete") {
    updateHud();
    if (state.modeTime >= BONUS_END_SECONDS) {
      state.bonusWave = false;
      state.specialLevel = null;
      state.displayLevel += 1;
      state.wave += 1;
      state.ship.inv = Math.max(state.ship.inv, 1.6);
      spawnWave();
    }
    return true;
  }
  if (state.mode !== "bonusPlaying") return false;
  updateShip(dt);
  updateBullets(dt);
  updateAsteroids(dt);
  state.bonusTimer = Math.max(0, state.bonusTimer - dt);
  if (!state.bonusPinkSpawned && state.bonusTimer <= 5) spawnPinkBonusStars();
  if (state.bonusTimer <= 0 || state.asteroids.length === 0) completeBonusLevel();
  return true;
}

function completeBonusLevel() {
  const timeBonus = Math.ceil(state.bonusTimer) * 100;
  if (timeBonus > 0) {
    state.bonusScore += timeBonus;
    addScore(timeBonus);
  }
  state.mode = "bonusComplete";
  state.modeTime = 0;
  state.bullets = [];
  state.asteroids = [];
  state.ufos = [];
  state.kites = [];
  setSpaceCraftLoop(false);
  state.bonusEndTimer = BONUS_END_SECONDS;
  say(`Bonus score ${state.bonusScore}`);
}

function updateAttract(dt) {
  if (running || pendingHighScore != null) return;
  state.modeTime += dt;
  const previousGameOverNotice = state.gameOverNoticeTime;
  state.gameOverNoticeTime = Math.max(0, state.gameOverNoticeTime - dt);
  if (previousGameOverNotice > 0 && state.gameOverNoticeTime <= 0) clearGameOverNotice();
  attractTimer += dt;
  if (attractTimer < 30) return;
  attractTimer = 0;
  attractMode = attractMode === "gameplay" ? "info" : "gameplay";
  updateAttractPanel();
}

function updateShip(dt) {
  const s = state.ship;
  if (s.dead) {
    setShipThrustLoop(false);
    return;
  }
  if (s.inv > 0 && shipSpawnBlocked()) {
    s.inv = Math.max(s.inv, RESPAWN_BLOCKED_HOLD_SECONDS);
  } else {
    s.inv = Math.max(0, s.inv - dt);
  }
  s.fire = Math.max(0, s.fire - dt);
  const turn = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0) + gamepadTurn();
  s.a += turn * 5.4 * dt;

  const thrusting = keys.ArrowUp || keys.w || pointer.down || gamepadThrusting();
  s.thrust = thrusting ? Math.min(1, s.thrust + dt * 8) : Math.max(0, s.thrust - dt * 5);
  setShipThrustLoop(thrusting && !paused);
  if (pointer.down) {
    const target = Math.atan2(pointer.y - s.y, pointer.x - s.x);
    s.a = turnToward(s.a, target, 6.4 * dt);
  }
  if (thrusting) {
    s.vx += Math.cos(s.a) * 430 * dt;
    s.vy += Math.sin(s.a) * 430 * dt;
    if (Math.random() < 0.85) spark(s.x - Math.cos(s.a) * 20, s.y - Math.sin(s.a) * 20, "#39e8ff", 1, 90);
  }
  s.vx *= Math.pow(0.995, dt * 60);
  s.vy *= Math.pow(0.995, dt * 60);
  limitSpeed(s, 520);
  s.x += s.vx * dt;
  s.y += s.vy * dt;
  wrap(s);

  if (keys[" "]) fireBullet();
}

function activateShield() {
  if (!running || paused || state.ship.dead || state.shieldTime > 0 || state.shieldCharges <= 0) return;
  state.shieldCharges -= 1;
  state.shieldTime = SHIELD_SECONDS;
  playSound("shield", () => playTone(760, 420, 0.12, "triangle", 0.045), 0.62);
  say("Shield active");
  updateHud();
}

function shieldActive() {
  return state.shieldTime > 0 && !state.ship.dead;
}

function activateSmartBomb() {
  if (!running || paused || state.ship.dead || state.smartBombs <= 0) return;
  if (state.bonusWave) {
    say("Smart bomb offline in bonus round");
    return;
  }
  state.smartBombs -= 1;
  state.smartBombX = state.ship.x;
  state.smartBombY = state.ship.y;
  state.smartBombPulse = 0.9;
  state.flash = Math.max(state.flash, 0.5);
  state.shake = Math.max(state.shake, 14);
  const enemyBullets = state.bullets.filter((b) => !b.player);
  const enemyBulletHits = randomSubset(enemyBullets, smartBombHitCount(enemyBullets.length, 2, 0.7));
  const hitEnemyBullets = new Set(enemyBulletHits);
  state.bullets = state.bullets.filter((b) => b.player || !hitEnemyBullets.has(b));

  const ufoHits = randomSubset(state.ufos, smartBombHitCount(state.ufos.length, 0, 0.75));
  for (const hitUfo of ufoHits) {
    const ui = state.ufos.indexOf(hitUfo);
    if (ui < 0) continue;
    const u = state.ufos[ui];
    addScore(u.small ? 750 : 250);
    burst(u.x, u.y, "#ff4b6c", 36, 300);
    state.ufos.splice(ui, 1);
  }
  setSpaceCraftLoop(running && !paused && state.ufos.length > 0);

  const kiteHits = randomSubset(state.kites, smartBombHitCount(state.kites.length, 1, 0.75));
  for (const hitKite of kiteHits) {
    const ki = state.kites.indexOf(hitKite);
    if (ki < 0) continue;
    const k = state.kites[ki];
    const points = k.redKite ? KITE_LEVEL_RED_SCORE : 350;
    addScore(points);
    if (state.mode === "kiteLevel") state.kiteBonusScore += points;
    burst(k.x, k.y, k.color || "#ffffff", 30, 270);
    state.kites.splice(ki, 1);
  }
  if (state.mode === "kiteLevel") state.kiteCooldown = kiteLevelRespawnSeconds();
  else if (kitesAllowed()) state.kiteCooldown = kiteCooldownSeconds();

  const asteroidHits = randomSubset(state.asteroids, smartBombHitCount(state.asteroids.length, 2, 0.55));
  for (const hitAsteroid of asteroidHits) {
    const ai = state.asteroids.indexOf(hitAsteroid);
    if (ai < 0) continue;
    const a = state.asteroids[ai];
    if (a.solidStar) {
      damageSolidStarNoScore(ai, false, true);
    } else {
      damageAsteroidBySmartBomb(ai);
    }
  }

  for (let i = 0; i < 42; i += 1) {
    const angle = rand(0, TAU);
    const radius = rand(18, 88);
    const color = SMART_BOMB_COLORS[Math.floor(rand(0, SMART_BOMB_COLORS.length))];
    spark(state.smartBombX + Math.cos(angle) * radius, state.smartBombY + Math.sin(angle) * radius, color, 1, rand(240, 520));
  }
  playSound("smartBomb", () => {
    playNoise(0.28, 0.24, 980);
    playTone(170, 720, 0.28, "sawtooth", 0.055);
    playTone(720, 110, 0.38, "triangle", 0.05, 0.04);
  }, 0.68);
  say("Smart bomb fired");
  updateHud();
}

function pollGamepad() {
  const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
  const pad = pads[0];
  if (!pad) {
    padState.connected = false;
    return;
  }
  if (!padState.connected || padState.name !== pad.id) {
    padState.connected = true;
    padState.name = pad.id;
    say("Joypad connected");
  }
  const pressed = (index) => Boolean(pad.buttons[index]?.pressed);
  const justPressed = (index) => pressed(index) && !padState.buttons[index];

  if (pendingHighScore != null) {
    if (justPressed(0)) submitHighScore();
    padState.buttons = pad.buttons.map((button) => button.pressed);
    return;
  }
  if (!running && justPressed(8)) {
    cycleDifficulty();
    padState.buttons = pad.buttons.map((button) => button.pressed);
    return;
  }
  if (!running && (justPressed(9) || justPressed(0))) {
    startGame();
    padState.buttons = pad.buttons.map((button) => button.pressed);
    return;
  }
  if (justPressed(0)) fireBullet();
  if (justPressed(2)) activateShield();
  if (justPressed(3)) hyperspace();
  if (justPressed(4) || justPressed(5)) activateSmartBomb();
  if (justPressed(9)) togglePause();

  padState.left = (pad.axes[0] || 0) < -0.35 || pressed(14);
  padState.right = (pad.axes[0] || 0) > 0.35 || pressed(15);
  padState.thrust = (pad.axes[1] || 0) < -0.35 || pressed(1) || (pad.buttons[7]?.value || 0) > 0.22;
  padState.buttons = pad.buttons.map((button) => button.pressed);
}

function cycleDifficulty() {
  if (running || pendingHighScore != null) return;
  const values = ["easy", "med", "hard"];
  const next = values[(values.indexOf(difficultySelect.value) + 1) % values.length] || "easy";
  difficultySelect.value = next;
  difficulty = DIFFICULTIES[next] || DIFFICULTIES.easy;
  localStorage.setItem("vectorVoidDifficulty", next);
  for (const radio of difficultyRadios) radio.checked = radio.value === next;
  updateDifficultyInfo();
}

function gamepadTurn() {
  return (padState.right ? 1 : 0) - (padState.left ? 1 : 0);
}

function gamepadThrusting() {
  return Boolean(padState.thrust);
}

function fireBullet() {
  const s = state.ship;
  if (s.fire > 0 || s.dead) return;
  playSound("fire", () => playTone(820, 210, 0.08, "square", 0.035), 0.36);
  state.bullets.push({
    x: s.x + Math.cos(s.a) * 22,
    y: s.y + Math.sin(s.a) * 22,
    vx: s.vx + Math.cos(s.a) * 720,
    vy: s.vy + Math.sin(s.a) * 720,
    life: 0.86,
    r: 3,
    player: true
  });
  s.fire = 0.16;
  spark(s.x + Math.cos(s.a) * 24, s.y + Math.sin(s.a) * 24, "#ffd65a", 5, 160);
}

function updateBullets(dt) {
  for (const b of state.bullets) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    wrap(b);
  }
  state.bullets = state.bullets.filter((b) => b.life > 0);

  for (let bi = state.bullets.length - 1; bi >= 0; bi -= 1) {
    const b = state.bullets[bi];
    if (b.player) {
      let hit = false;
      for (let ai = state.asteroids.length - 1; ai >= 0; ai -= 1) {
        const a = state.asteroids[ai];
        if (distWrap(b.x, b.y, a.x, a.y) < a.r + b.r) {
          if (a.solidStar) hitSolidStar(ai);
          else destroyAsteroid(ai);
          state.bullets.splice(bi, 1);
          hit = true;
          break;
        }
      }
      if (hit) continue;
      for (let ki = state.kites.length - 1; ki >= 0; ki -= 1) {
        const k = state.kites[ki];
        if (distWrap(b.x, b.y, k.x, k.y) < k.r + b.r) {
          if (k.hitsLeft > 1) {
            k.hitsLeft -= 1;
            burst(k.x, k.y, k.color || "#ffffff", 12, 170);
            playSound("explosion", () => playNoise(0.09, 0.09, 620), 0.42);
            state.bullets.splice(bi, 1);
            hit = true;
            break;
          }
          const points = k.redKite ? KITE_LEVEL_RED_SCORE : 350;
          addScore(points);
          if (state.mode === "kiteLevel") state.kiteBonusScore += points;
          playSound("explosion", () => playNoise(0.22, 0.22, 900), 0.78);
          burst(k.x, k.y, k.color || "#ffffff", 34, 290);
          state.kites.splice(ki, 1);
          if (state.kites.length === 0 && state.mode !== "kiteLevel") state.kiteCooldown = kiteCooldownSeconds();
          state.bullets.splice(bi, 1);
          hit = true;
          break;
        }
      }
      if (hit) continue;
      for (let ui = state.ufos.length - 1; ui >= 0; ui -= 1) {
        const u = state.ufos[ui];
        if (distWrap(b.x, b.y, u.x, u.y) < u.r + b.r) {
          addScore(u.small ? 750 : 250);
          playSound("explosion", () => playNoise(0.22, 0.22, 900), 0.78);
          burst(u.x, u.y, "#ff4b6c", 44, 320);
          state.ufos.splice(ui, 1);
          state.bullets.splice(bi, 1);
          break;
        }
      }
    } else {
      let asteroidHit = false;
      for (let ai = state.asteroids.length - 1; ai >= 0; ai -= 1) {
        const a = state.asteroids[ai];
        if (distWrap(b.x, b.y, a.x, a.y) < a.r + b.r) {
          if (a.solidStar) hitSolidStar(ai);
          else destroyAsteroid(ai, false);
          state.bullets.splice(bi, 1);
          asteroidHit = true;
          break;
        }
      }
      if (!asteroidHit && !state.ship.dead && state.ship.inv <= 0 && distWrap(b.x, b.y, state.ship.x, state.ship.y) < SHIP_RADIUS + b.r) {
        state.bullets.splice(bi, 1);
        if (shieldActive()) bounceShipOff(b, 105);
        else killShip();
      }
    }
  }
}

function destroyAsteroid(index, awardScore = true, breakApart = true) {
  const a = state.asteroids[index];
  state.asteroids.splice(index, 1);
  if (awardScore) {
    const points = scoreForAsteroid(a);
    addScore(points);
    if (a.bonus) state.bonusScore += points;
  }
  playSound("explosion", () => playNoise(0.1 + a.size * 0.05, 0.11 + a.size * 0.035, 560 - a.size * 80), a.size === 1 ? 0.48 : 0.72);
  burst(a.x, a.y, a.color || "#d9fbff", a.size * 18, 220 + a.size * 90);
  state.shake = Math.max(state.shake, a.size * 2.5);
  if (breakApart && a.size > 1 && !a.bonus) {
    const pieces = a.bonus ? 2 : a.size === 3 ? 2 : 3;
    for (let i = 0; i < pieces; i += 1) {
      const child = a.bonus
        ? makeBonusStar(a.x + rand(-8, 8), a.y + rand(-8, 8), a.size - 1, a.color, false)
        : makeAsteroid(a.x + rand(-8, 8), a.y + rand(-8, 8), a.size - 1, childShapeFor(a, awardScore));
      child.vx += rand(-80, 80);
      child.vy += rand(-80, 80);
      state.asteroids.push(child);
    }
  }
}

function damageAsteroidBySmartBomb(index) {
  const a = state.asteroids[index];
  if (!a) return;
  state.asteroids.splice(index, 1);
  const points = scoreForAsteroid(a);
  addScore(points);
  if (a.bonus) state.bonusScore += points;
  burst(a.x, a.y, a.color || "#d9fbff", Math.max(10, a.size * 10), 180 + a.size * 70);
  if (a.size > 1 && !a.bonus) {
    const pieces = a.size === 3 ? 2 : 3;
    for (let i = 0; i < pieces; i += 1) {
      const child = makeAsteroid(a.x + rand(-8, 8), a.y + rand(-8, 8), a.size - 1, childShapeFor(a, false));
      child.vx += rand(-55, 55);
      child.vy += rand(-55, 55);
      state.asteroids.push(child);
    }
  }
}

function hitSolidStar(index) {
  const star = state.asteroids[index];
  if (!star || !star.solidStar) return;
  star.hitsLeft -= 1;
  star.color = randomSolidStarColor(star.color);
  burst(star.x, star.y, star.color, 8, 130);
  if (star.hitsLeft <= 0) {
    state.asteroids.splice(index, 1);
    const points = star.bonusSolidStar ? 750 : 500;
    addScore(points);
    if (star.bonus) state.bonusScore += points;
    burst(star.x, star.y, star.color, 34, 250);
    playSound("explosion", () => playNoise(0.18, 0.16, 760), 0.62);
  } else {
    playSound("starHit", () => playNoise(0.08, 0.08, 520), 0.5);
  }
}

function damageSolidStarNoScore(index, playHitSound = true, awardScore = false) {
  const star = state.asteroids[index];
  if (!star || !star.solidStar) return;
  star.hitsLeft -= 1;
  star.color = randomSolidStarColor(star.color);
  burst(star.x, star.y, star.color, star.hitsLeft <= 0 ? 26 : 10, star.hitsLeft <= 0 ? 230 : 145);
  if (star.hitsLeft <= 0) {
    state.asteroids.splice(index, 1);
    if (awardScore) {
      const points = star.bonusSolidStar ? 750 : 500;
      addScore(points);
      if (star.bonus) state.bonusScore += points;
    }
    if (playHitSound) playSound("explosion", () => playNoise(0.18, 0.16, 760), 0.54);
  } else if (playHitSound) {
    playSound("starHit", () => playNoise(0.08, 0.08, 520), 0.42);
  }
}

function randomSolidStarColor(currentColor) {
  const choices = SOLID_STAR_COLORS.filter((color) => color !== currentColor);
  return choices[Math.floor(rand(0, choices.length))] || currentColor;
}

function childShapeFor(parent, allowMutation) {
  if (!allowMutation || !thirdLevelMutationActive()) return parent.shape;
  const available = shapesForWave(state.wave);
  const base = available[Math.floor(rand(0, available.length))] || parent.shape;
  const color = randomMutationColor(parent.color);
  return { ...base, color };
}

function thirdLevelMutationActive() {
  return !state.bonusWave && state.displayLevel % 3 === 0;
}

function randomMutationColor(currentColor) {
  const choices = MUTATION_COLORS.filter((color) => color !== currentColor);
  return choices[Math.floor(rand(0, choices.length))] || currentColor;
}

function scoreForAsteroid(a) {
  if (a.solidStar) return a.bonusSolidStar ? 750 : 500;
  if (a.pinkBonus) return 1000;
  if (a.bonus) return 450;
  return a.size === 3 ? 25 : a.size === 2 ? 50 : 100;
}

function updateAsteroids(dt) {
  for (let ai = state.asteroids.length - 1; ai >= 0; ai -= 1) {
    const a = state.asteroids[ai];
    if (a.homingBonus && !state.ship.dead) steerBonusStar(a, dt);
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.a += a.spin * dt;
    wrap(a);
    if (!state.ship.dead && state.ship.inv <= 0 && distWrap(a.x, a.y, state.ship.x, state.ship.y) < a.r + SHIP_RADIUS * 0.78) {
      if (shieldActive()) bounceShipOff(a, 125);
      else {
        destroyAsteroid(ai, false, false);
        killShip();
      }
    }
  }
}

function steerBonusStar(a, dt) {
  const delta = wrappedDelta(state.ship.x, state.ship.y, a.x, a.y);
  const angle = Math.atan2(delta.dy, delta.dx);
  const targetVx = Math.cos(angle) * a.homingSpeed;
  const targetVy = Math.sin(angle) * a.homingSpeed;
  a.vx += (targetVx - a.vx) * Math.min(1, dt * 1.9);
  a.vy += (targetVy - a.vy) * Math.min(1, dt * 1.9);
  limitSpeed(a, a.homingSpeed);
}

function updateUfos(dt) {
  if (state.asteroids.length > 0) state.nextUfo -= dt;
  if (state.asteroids.length > 0 && state.nextUfo <= 0 && state.ufos.length < 1) {
    spawnUfo();
    state.nextUfo = rand(12, 20) * Math.max(0.45, 1 - speedScaleLevel() * 0.04);
  }

  for (let ui = state.ufos.length - 1; ui >= 0; ui -= 1) {
    const u = state.ufos[ui];
    steerUfo(u, dt);
    u.x += u.vx * dt;
    u.y += u.vy * dt + Math.sin(state.modeTime * 3 + u.phase) * 22 * dt;
    u.y = clamp(u.y, 84, H - 84);
    u.fire -= dt;
    if (u.fire <= 0) {
      const aim = u.small ? Math.atan2(state.ship.y - u.y, state.ship.x - u.x) + rand(-0.22, 0.22) : rand(0, TAU);
      state.bullets.push({ x: u.x, y: u.y, vx: Math.cos(aim) * 420, vy: Math.sin(aim) * 420, life: 1.9, r: 4, player: false });
      playSound("ufoFire", () => playTone(u.small ? 520 : 330, u.small ? 240 : 170, 0.11, "sawtooth", 0.035), 0.5);
      u.fire = u.small ? rand(0.9, 1.4) : rand(1.4, 2.2);
    }
    if (!state.ship.dead && state.ship.inv <= 0 && distWrap(u.x, u.y, state.ship.x, state.ship.y) < u.r + SHIP_RADIUS) {
      if (shieldActive()) {
        bounceShipOff(u, 135);
      } else {
        burst(u.x, u.y, "#ff4b6c", 34, 260);
        u.dead = true;
        killShip();
      }
    }
    for (let ai = state.asteroids.length - 1; ai >= 0; ai -= 1) {
      const a = state.asteroids[ai];
      if (distWrap(u.x, u.y, a.x, a.y) < u.r + a.r * 0.82) {
        playSound("explosion", () => playNoise(0.22, 0.22, 900), 0.72);
        burst(u.x, u.y, "#ff4b6c", 38, 300);
        if (a.solidStar) hitSolidStar(ai);
        else destroyAsteroid(ai, false);
        u.dead = true;
        break;
      }
    }
  }
  state.ufos = state.ufos.filter((u) => !u.dead && u.x > -90 && u.x < W + 90);
  setSpaceCraftLoop(running && !paused && state.ufos.length > 0);
}

function updateKites(dt) {
  if (!kitesAllowed()) return;
  const kiteOnly = state.mode === "kiteLevel";
  if (kiteOnly) {
    state.kiteCooldown -= dt;
    if (state.kiteCooldown <= 0) spawnKites();
  } else if (state.asteroids.length > 0 && state.kites.length === 0) {
    state.kiteCooldown -= dt;
    if (state.kiteCooldown <= 0) spawnKites();
  }
  for (const k of state.kites) {
    const angle = Math.atan2(state.ship.y - k.y, state.ship.x - k.x);
    const desiredSpeed = currentKiteSpeed(k);
    const targetVx = Math.cos(angle) * desiredSpeed;
    const targetVy = Math.sin(angle) * desiredSpeed;
    k.vx += (targetVx - k.vx) * Math.min(1, dt * 1.7);
    k.vy += (targetVy - k.vy) * Math.min(1, dt * 1.7);
    limitSpeed(k, currentKiteSpeed(k));
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.a = Math.atan2(k.vy, k.vx);
    wrap(k);
    if (!state.ship.dead && state.ship.inv <= 0 && distWrap(k.x, k.y, state.ship.x, state.ship.y) < k.r + SHIP_RADIUS) {
      if (shieldActive()) {
        bounceShipOff(k, 135);
      } else {
        burst(k.x, k.y, "#ffffff", 28, 240);
        k.dead = true;
        killShip();
      }
    }
  }
  state.kites = state.kites.filter((k) => !k.dead);
  if (!kiteOnly && state.kites.length === 0 && state.kiteCooldown <= 0) state.kiteCooldown = kiteCooldownSeconds();
}

function spawnKites() {
  const kiteOnly = state.mode === "kiteLevel";
  if (!kiteOnly) state.kites = [];
  const count = kiteSpawnCount();
  for (const point of kiteSpawnPoints(count)) {
    const { x, y } = point;
    const angle = Math.atan2(state.ship.y - y, state.ship.x - x);
    const levelBoost = kiteOnly ? KITE_LEVEL_SPEED_MULTIPLIER : 1;
    const speed = (58 + Math.min(34, speedScaleLevel() * 3)) * difficulty.kiteSpeedBoost * levelBoost;
    state.kites.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      speed,
      r: 20,
      a: angle,
      spin: rand(-0.8, 0.8),
      color: "#ffffff",
      hitsLeft: 1
    });
  }
  playSound("kitesAppear", () => playTone(420, 760, 0.2, "triangle", 0.04), 0.68);
  state.kiteCooldown = kiteOnly ? kiteLevelRespawnSeconds() : Infinity;
  say("Kites incoming");
}

function kiteLevelRespawnSeconds() {
  if (difficulty === DIFFICULTIES.med) return KITE_LEVEL_MED_RESPAWN_SECONDS;
  return difficulty === DIFFICULTIES.hard ? KITE_LEVEL_HARD_RESPAWN_SECONDS : KITE_LEVEL_RESPAWN_SECONDS;
}

function spawnRedKite() {
  const point = kiteSpawnPoints(8)[Math.floor(rand(0, 8))];
  const angle = Math.atan2(state.ship.y - point.y, state.ship.x - point.x);
  const speed = (58 + Math.min(34, speedScaleLevel() * 3)) * difficulty.kiteSpeedBoost * KITE_LEVEL_SPEED_MULTIPLIER;
  state.kites.push({
    x: point.x,
    y: point.y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    speed,
    r: 22,
    a: angle,
    spin: rand(-0.8, 0.8),
    color: "#ff354f",
    redKite: true,
    hitsLeft: 3
  });
  state.redKiteSpawned = true;
  say("Red kite: 3 hits, 1500 points");
}

function kiteSpawnPoints(count) {
  const margin = 35;
  const points = [
    { x: -margin, y: -margin },
    { x: W + margin, y: -margin },
    { x: -margin, y: H + margin },
    { x: W + margin, y: H + margin },
    { x: W / 2, y: -margin },
    { x: W / 2, y: H + margin },
    { x: -margin, y: H / 2 },
    { x: W + margin, y: H / 2 }
  ];
  return points.slice(0, Math.min(count, points.length));
}

function kiteSpawnCount() {
  if (state.mode === "kiteLevel") {
    if (difficulty.label === "Easy") return 4;
    if (difficulty.label === "Med") return 6;
    return 8;
  }
  let levelCount = 2;
  for (const rule of difficulty.kiteLevelCounts || []) {
    if (state.displayLevel >= rule.level) {
      levelCount = rule.count;
      break;
    }
  }
  for (const rule of difficulty.kiteCounts || []) {
    if (state.score >= rule.score) return Math.max(levelCount, rule.count);
  }
  return levelCount;
}

function kitesAllowed() {
  if (state.mode === "kiteLevel") return true;
  if (state.specialLevel === "blackout") return false;
  return state.displayLevel >= difficulty.kiteStartDisplayLevel;
}

function kiteCooldownSeconds() {
  return state.displayLevel > 8 ? difficulty.kiteCooldownLate : difficulty.kiteCooldownEarly;
}

function initialKiteCooldownSeconds() {
  return Number.isFinite(difficulty.kiteFirstDelay) ? difficulty.kiteFirstDelay : rand(4, 8);
}

function currentKiteSpeed(k) {
  if (difficulty.kiteHoming !== "proximity") return k.speed;
  const distance = distWrap(k.x, k.y, state.ship.x, state.ship.y);
  const closeBoost = Math.max(0, 1 - distance / 360) * 170;
  return Math.min(410, k.speed + closeBoost);
}

function steerUfo(u, dt) {
  const direction = Math.sign(u.vx) || 1;
  let avoid = 0;
  let closest = Infinity;
  for (const a of state.asteroids) {
    const ahead = (a.x - u.x) * direction;
    if (ahead < -20 || ahead > 190) continue;
    const gap = Math.abs(a.y - u.y);
    const danger = a.r + u.r + 34;
    if (gap > danger || ahead > closest) continue;
    closest = ahead;
    avoid = a.y >= u.y ? -1 : 1;
  }
  const drift = Math.sin(state.modeTime * 1.4 + u.phase) * 0.24;
  const targetVy = (avoid * (u.small ? 150 : 110)) + drift * 80;
  u.vy += (targetVy - u.vy) * Math.min(1, dt * 4.2);
  u.vy = clamp(u.vy, u.small ? -185 : -140, u.small ? 185 : 140);
}

function spawnUfo() {
  const left = Math.random() < 0.5;
  const small = difficulty.saucers === "both" && Math.random() < 0.5;
  state.ufos.push({
    x: left ? -60 : W + 60,
    y: rand(110, H - 150),
    vx: (left ? 1 : -1) * (small ? rand(190, 260) : rand(105, 160)),
    vy: rand(-45, 45),
    r: small ? 16 : 34,
    fire: small ? 0.62 : 1.2,
    small,
    phase: rand(0, TAU)
  });
  setSpaceCraftLoop(true);
  say(small ? "Small saucer inbound" : "Flying saucer inbound");
}

function killShip() {
  if (state.ship.dead) return;
  const wasKiteLevel = state.mode === "kiteLevel";
  if (state.blackoutTimer > 0) state.blackoutDied = true;
  if (wasKiteLevel) state.kiteLevelDied = true;
  spawnShipDebris();
  setShipThrustLoop(false);
  playSound("died", () => {
    playNoise(0.55, 0.28, 120);
    playTone(160, 48, 0.42, "sawtooth", 0.055);
  }, 0.86);
  burst(state.ship.x, state.ship.y, "#ffd65a", 70, 420);
  state.flash = 1;
  state.shake = 16;
  state.lives -= 1;
  state.kites = [];
  state.kiteCooldown = wasKiteLevel ? 0 : kitesAllowed() && state.asteroids.length > 0 ? kiteCooldownSeconds() : Infinity;
  state.ship.dead = true;
  state.resumeMode = wasKiteLevel ? "kiteLevel" : state.bonusWave && state.bonusTimer > 0 ? "bonusPlaying" : "playing";
  state.mode = "respawn";
  state.modeTime = 0;
  say(state.lives > 0 ? "Ship lost. Stand by." : "Game over");
}

function spawnShipDebris() {
  const s = state.ship;
  const segments = [
    [[24, 0], [-16, -14]],
    [[-16, -14], [-9, 0]],
    [[-9, 0], [-16, 14]],
    [[-16, 14], [24, 0]]
  ];
  for (const [a, b] of segments) {
    const ax = a[0] * SHIP_DRAW;
    const ay = a[1] * SHIP_DRAW;
    const bx = b[0] * SHIP_DRAW;
    const by = b[1] * SHIP_DRAW;
    const midX = (ax + bx) / 2;
    const midY = (ay + by) / 2;
    const worldMid = rotatePoint(midX, midY, s.a);
    const worldA = rotatePoint(ax - midX, ay - midY, s.a);
    const worldB = rotatePoint(bx - midX, by - midY, s.a);
    const angle = Math.atan2(worldMid.y, worldMid.x) + rand(-0.65, 0.65);
    const speed = rand(115, 220);
    state.particles.push({
      type: "segment",
      x: s.x + worldMid.x,
      y: s.y + worldMid.y,
      vx: s.vx * 0.22 + Math.cos(angle) * speed,
      vy: s.vy * 0.22 + Math.sin(angle) * speed,
      ax: worldA.x,
      ay: worldA.y,
      bx: worldB.x,
      by: worldB.y,
      spin: rand(-7.5, 7.5),
      a: 0,
      color: "#d9fbff",
      life: 1.15,
      max: 1.15
    });
  }
}

function rotatePoint(x, y, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: x * c - y * s, y: x * s + y * c };
}

function updateWaveFlow() {
  if (state.mode === "waveIntro" && state.modeTime >= WAVE_SPAWN_DELAY) {
    populatePendingWave();
  }
  if (state.mode === "respawn" && state.modeTime > 1.35) {
    if (state.lives <= 0) {
      endGame();
      return;
    }
    const kiteLevelRespawn = state.resumeMode === "kiteLevel";
    state.ship = kiteLevelRespawn ? freshShip(W / 2, H / 2) : freshShip(state.ship.x, state.ship.y);
    state.mode = state.resumeMode || "playing";
    if (state.mode === "kiteLevel" && state.kites.length === 0) spawnKites();
    say("Ship ready");
  }
  if (state.mode === "playing" && state.pendingWave == null && levelClear()) {
    state.displayLevel += 1;
    state.wave += 1;
    state.ship.inv = Math.max(state.ship.inv, 1.6);
    spawnWave();
  }
}

function levelClear() {
  if (state.specialLevel === "blackout" && state.blackoutReinforcementsPending) return false;
  return state.asteroids.length === 0 && state.kites.length === 0 && state.ufos.length === 0;
}

function hyperspace() {
  if (state.hyperCooldown > 0 || state.ship.dead || !running || paused) return;
  const s = state.ship;
  playSound("hyperspace", () => playTone(180, 1200, 0.2, "triangle", 0.05), 0.64);
  burst(s.x, s.y, "#39e8ff", 26, 260);
  s.x = rand(80, W - 80);
  s.y = rand(90, H - 90);
  s.vx *= 0.25;
  s.vy *= 0.25;
  s.inv = Math.max(s.inv, 0.9);
  state.hyperCooldown = 7.5;
  if (Math.random() < Math.min(0.28, 0.06 + speedScaleLevel() * 0.02)) killShip();
  else say("Hyperspace jump");
}

function bounceShipOff(obj, force) {
  const s = state.ship;
  const delta = wrappedDelta(s.x, s.y, obj.x, obj.y);
  const length = Math.hypot(delta.dx, delta.dy) || 1;
  const nx = delta.dx / length;
  const ny = delta.dy / length;
  s.vx = s.vx * 0.25 + nx * force;
  s.vy = s.vy * 0.25 + ny * force;
  s.x += nx * 5;
  s.y += ny * 5;
  wrap(s);
  if (obj.vx != null) obj.vx -= nx * force * 0.12;
  if (obj.vy != null) obj.vy -= ny * force * 0.12;
  burst(s.x, s.y, "#39e8ff", 8, 120);
}

function updateParticles(dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.pow(0.985, dt * 60);
    p.vy *= Math.pow(0.985, dt * 60);
    if (p.type === "segment") p.a += p.spin * dt;
    p.life -= dt;
    wrap(p);
  }
  state.particles = state.particles.filter((p) => p.life > 0);
}

function addScore(points) {
  state.score += points;
  while (state.score >= state.extraLifeAt && state.extraLifeAt <= difficulty.extraCap) {
    state.lives += 1;
    state.extraLifeAt += difficulty.extraStep;
    playSound("extraLife", () => {
      playTone(520, 1040, 0.22, "square", 0.045);
      playTone(780, 1320, 0.18, "square", 0.035, 0.12);
    }, 0.82);
    say("Extra ship awarded");
  }
  if (state.score > state.best) {
    state.best = state.score;
  }
}

function endGame() {
  running = false;
  setShipThrustLoop(false);
  setSpaceCraftLoop(false);
  setThemeLoop(true);
  cancelAnimationFrame(rafId);
  banner.classList.remove("hidden");
  if (qualifiesForHighScore(state.score)) {
    showScoreEntry();
  } else {
    hideScoreEntry();
    showGameOverNotice();
  }
  updateHud();
  draw();
  startAttractLoop();
}

function readStoredHighScores() {
  try {
    const stored = JSON.parse(localStorage.getItem(HIGH_SCORE_KEY) || "null");
    if (Array.isArray(stored)) return normalizeHighScores(stored);
  } catch {
    // Ignore corrupt local data and restore defaults.
  }
  const oldBest = Number(localStorage.getItem("vectorVoidBest") || 0);
  return normalizeHighScores(oldBest > DEFAULT_SCORES[0].score ? [{ initials: "YOU", score: oldBest }, ...DEFAULT_SCORES] : DEFAULT_SCORES);
}

function normalizeHighScores(scores) {
  return scores
    .map((s) => ({
      initials: String(s.initials || "A").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3) || "A",
      score: Math.max(0, Number(s.score) || 0)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

async function loadHighScores() {
  try {
    const response = await fetch("/api/highscores", { cache: "no-store" });
    if (!response.ok) throw new Error("High-score API unavailable");
    const data = await response.json();
    highScores = normalizeHighScores(data.scores);
    localStorage.setItem(HIGH_SCORE_KEY, JSON.stringify(highScores));
  } catch {
    highScores = readStoredHighScores();
  }
  state.best = highScores[0]?.score || state.best;
  updateHighScoreDisplay();
  updateHud();
}

async function saveHighScores() {
  highScores = normalizeHighScores(highScores);
  localStorage.setItem(HIGH_SCORE_KEY, JSON.stringify(highScores));
  try {
    await fetch("/api/highscores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scores: highScores })
    });
  } catch {
    // LocalStorage keeps scores when opened without the server.
  }
  updateHighScoreDisplay();
}

async function resetHighScores() {
  highScores = normalizeHighScores(DEFAULT_SCORES);
  localStorage.removeItem("vectorVoidBest");
  await saveHighScores();
  if (state) {
    state.best = highScores[0]?.score || 0;
    updateHud();
  }
  say("High scores reset");
}

function qualifiesForHighScore(score) {
  if (score <= 0) return false;
  return highScores.length < 3 || score > highScores[highScores.length - 1].score;
}

function showScoreEntry() {
  pendingHighScore = state.score;
  state.gameOverNoticeTime = 0;
  banner.classList.remove("game-over-only");
  setBannerText("Game Over", `Final score ${state.score}`);
  scoreEntry.classList.remove("hidden");
  document.querySelector(".difficulty-picker")?.classList.add("hidden");
  startButton.classList.add("hidden");
  initialsInput.value = "";
  saveScoreButton.disabled = true;
  setTimeout(() => initialsInput.focus(), 0);
  say("Enter name. Fire saves.");
}

function hideScoreEntry() {
  pendingHighScore = null;
  scoreEntry.classList.add("hidden");
  document.querySelector(".difficulty-picker")?.classList.remove("hidden");
  startButton.classList.remove("hidden");
  saveScoreButton.disabled = false;
}

async function submitHighScore() {
  if (pendingHighScore == null) return;
  const initials = initialsInput.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3);
  if (initials.length < 1) return;
  highScores.push({ initials, score: pendingHighScore });
  await saveHighScores();
  state.best = highScores[0]?.score || state.best;
  pendingHighScore = null;
  scoreEntry.classList.add("hidden");
  setBannerText("", `Saved ${initials} ${state.score}`);
  document.querySelector(".difficulty-picker")?.classList.remove("hidden");
  startButton.textContent = "Play Again";
  startButton.classList.remove("hidden");
  updateHud();
  startAttractLoop();
}

function showGameOverNotice() {
  state.gameOverNoticeTime = 10;
  banner.classList.add("game-over-only");
  setBannerText("Game Over", `Final score ${state.score}`);
  document.querySelector(".difficulty-picker")?.classList.add("hidden");
  startButton.textContent = "Play Again";
  startButton.classList.add("hidden");
}

function clearGameOverNotice() {
  if (!banner.classList.contains("game-over-only")) return;
  banner.classList.remove("game-over-only");
  setBannerText("", "");
  document.querySelector(".difficulty-picker")?.classList.remove("hidden");
  startButton.textContent = "Play Again";
  startButton.classList.remove("hidden");
}

function updateHighScoreDisplay() {
  if (!highScoresList) return;
  highScores = normalizeHighScores(highScores);
  highScoresList.innerHTML = "";
  for (const score of highScores) {
    const li = document.createElement("li");
    li.textContent = `${score.initials} ${score.score}`;
    highScoresList.appendChild(li);
  }
  if (preStartBest) preStartBest.textContent = String(highScores[0]?.score || 0);
}

function updateAttractPanel() {
  if (!attractGameplay || !attractInfo) return;
  attractGameplay.classList.toggle("hidden", attractMode !== "gameplay");
  attractInfo.classList.toggle("hidden", attractMode !== "info");
  updateDifficultyInfo();
}

function setBannerText(title, message) {
  if (bannerTitle) {
    bannerTitle.textContent = title;
    bannerTitle.classList.toggle("hidden", !title);
  }
  if (bannerMessage) {
    bannerMessage.textContent = message;
    bannerMessage.classList.toggle("hidden", !message);
  }
}

function updateDifficultyInfo() {
  if (!difficultyInfo) return;
  difficultyInfo.textContent = "";
}

function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#010303";
  ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr);
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  const sx = rand(-state.shake, state.shake);
  const sy = rand(-state.shake, state.shake);
  ctx.translate(sx, sy);
  drawGrid();
  drawStars();
  if (blackoutActive()) drawBlackoutField();
  if (!running) {
    if (pendingHighScore == null && attractMode === "gameplay") drawAttractDemo();
  } else {
    drawAsteroids();
    drawUfos();
    drawKites();
    drawBullets();
    drawShip();
    drawShield();
    drawParticles();
  }
  if (state.bonusWave) drawBonusOverlay();
  drawSpecialOverlay();
  drawSmartBombPulse();
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${state.flash * 0.18})`;
    ctx.fillRect(-20, -20, W + 40, H + 40);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function drawSmartBombPulse() {
  if (!running || state.smartBombPulse <= 0) return;
  const t = 1 - state.smartBombPulse / 0.9;
  const radius = 45 + t * 920;
  const alpha = Math.max(0, state.smartBombPulse / 0.9);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < SMART_BOMB_COLORS.length; i += 1) {
    const ringRadius = radius * (0.38 + i * 0.15);
    ctx.globalAlpha = alpha * (0.68 - i * 0.08);
    ctx.strokeStyle = SMART_BOMB_COLORS[i];
    ctx.shadowColor = SMART_BOMB_COLORS[i];
    ctx.shadowBlur = 18 + i * 5;
    ctx.lineWidth = i === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.arc(state.smartBombX, state.smartBombY, ringRadius, 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = alpha * 0.3;
  ctx.fillStyle = "#39e8ff";
  ctx.beginPath();
  ctx.arc(state.smartBombX, state.smartBombY, 36 + t * 70, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function blackoutActive() {
  return running && state.blackoutTimer > 0;
}

function drawBlackoutField() {
  ctx.save();
  ctx.fillStyle = "#000";
  ctx.fillRect(-20, -20, W + 40, H + 40);
  if (state.ship && !state.ship.dead) {
    ctx.globalCompositeOperation = "destination-out";
    const glow = ctx.createRadialGradient(state.ship.x, state.ship.y, 58, state.ship.x, state.ship.y, 310);
    glow.addColorStop(0, "rgba(0,0,0,1)");
    glow.addColorStop(0.48, "rgba(0,0,0,0.68)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(state.ship.x - 330, state.ship.y - 330, 660, 660);
  }
  ctx.restore();
}

function blackoutVisibilityAlpha(obj) {
  if (!blackoutActive() || state.mode === "kiteLevel" || !state.ship || state.ship.dead) return 1;
  const distance = distWrap(obj.x, obj.y, state.ship.x, state.ship.y);
  const inner = 205;
  const outer = 330;
  if (distance <= inner) return 1;
  if (distance >= outer) return 0;
  const t = (distance - inner) / (outer - inner);
  const eased = t * t * (3 - 2 * t);
  return 1 - eased;
}

function drawSpecialOverlay() {
  if (!running) return;
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#d9fbff";
  ctx.shadowBlur = 18;
  if (state.blackoutTimer > 0) {
    ctx.fillStyle = "#ffd65a";
    ctx.font = "900 34px Orbitron, Arial, sans-serif";
    ctx.fillText(`BLACKOUT ${Math.ceil(state.blackoutTimer)}s`, W / 2, 88);
  } else if (state.mode === "kiteLevel") {
    ctx.fillStyle = "#d9fbff";
    ctx.font = "900 34px Orbitron, Arial, sans-serif";
    ctx.fillText(`SURVIVE THE KITES ${Math.ceil(state.kiteLevelTimer)}s`, W / 2, 88);
  } else if (state.mode === "kiteComplete") {
    ctx.strokeStyle = "#d9fbff";
    ctx.lineWidth = 2;
    ctx.font = "900 58px Orbitron, Arial, sans-serif";
    ctx.strokeText(`BONUS SCORE ${state.kiteBonusScore}`, W / 2, H / 2 - 22);
    ctx.fillStyle = "#ffd65a";
    ctx.font = "900 24px Orbitron, Arial, sans-serif";
    ctx.fillText("Next wave incoming", W / 2, H / 2 + 42);
  }
  if (state.bonusNoticeTime > 0 && state.bonusNotice) {
    const alpha = Math.min(1, state.bonusNoticeTime / 0.35);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#d9fbff";
    ctx.lineWidth = 2;
    ctx.font = "900 58px Orbitron, Arial, sans-serif";
    ctx.strokeText(state.bonusNotice, W / 2, H / 2 - 12);
    ctx.fillStyle = "#ffd65a";
    ctx.font = "900 24px Orbitron, Arial, sans-serif";
    ctx.fillText("Blackout survived", W / 2, H / 2 + 42);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawBonusOverlay() {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#d9fbff";
  ctx.shadowBlur = 24;
  if (state.mode === "bonusIntro") {
    ctx.strokeStyle = "#d9fbff";
    ctx.lineWidth = 2.4;
    ctx.font = "900 86px Orbitron, Arial, sans-serif";
    ctx.strokeText("BONUS LEVEL", W / 2, H / 2 - 54);
    ctx.fillStyle = "#d9fbff";
    ctx.font = "900 24px Orbitron, Arial, sans-serif";
    ctx.fillText("Destroy 5-point star targets", W / 2, H / 2 + 28);
    ctx.fillStyle = "#ffd65a";
    ctx.fillText("Time bonus: 100 points per second left", W / 2, H / 2 + 64);
  } else if (state.mode === "bonusPlaying" && state.bonusTimer <= 5) {
    ctx.fillStyle = "#ffd65a";
    ctx.font = "900 120px Orbitron, Arial, sans-serif";
    ctx.fillText(String(Math.max(1, Math.ceil(state.bonusTimer))), W / 2, H / 2);
  } else if (state.mode === "bonusComplete") {
    ctx.strokeStyle = "#d9fbff";
    ctx.lineWidth = 2;
    ctx.font = "900 58px Orbitron, Arial, sans-serif";
    ctx.strokeText(`BONUS SCORE ${state.bonusScore}`, W / 2, H / 2 - 22);
    ctx.fillStyle = "#ffd65a";
    ctx.font = "900 24px Orbitron, Arial, sans-serif";
    ctx.fillText("Next wave incoming", W / 2, H / 2 + 42);
  }
  ctx.restore();
}

function drawAttractDemo() {
  const t = state.modeTime;
  ctx.save();
  ctx.globalAlpha = 1;
  drawAttractShape(SHAPE_TYPES[0], 170 + ((t * 42) % (W - 260)), 128 + Math.sin(t * 0.8) * 34, 48, t * 0.7);
  drawAttractShape(SHAPE_TYPES[1], W - 300 - ((t * 48) % (W - 420)), 198 + Math.cos(t * 0.9) * 42, 42, -t * 0.9);
  drawAttractShape(SHAPE_TYPES[2], W * 0.25 + Math.sin(t * 0.55) * 160, H - 186, 54, t * 0.45);
  drawAttractShape(SHAPE_TYPES[3], W * 0.74 + Math.cos(t * 0.48) * 190, H - 208, 56, -t * 0.42);
  drawAttractKite(W * 0.57 + Math.cos(t * 0.72) * 240, H * 0.46 + Math.sin(t * 0.72) * 96, Math.atan2(Math.sin(t * 0.72), Math.cos(t * 0.72)));
  drawAttractSaucer(220 + ((t * 78) % (W - 340)), H * 0.42 + Math.sin(t * 1.1) * 28, 34);
  drawAttractShip(W / 2 + Math.sin(t * 0.65) * 155, H / 2 + Math.cos(t * 0.7) * 92, -Math.PI / 2 + Math.sin(t) * 0.7);
  ctx.strokeStyle = "#ffd65a";
  ctx.shadowColor = "#ffd65a";
  ctx.shadowBlur = 20;
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i += 1) {
    const x = (260 + t * 260 + i * 210) % W;
    const y = 210 + Math.sin(t * 1.4 + i) * 130;
    line(x, y, x + 18, y - 10);
  }
  ctx.restore();
}

function drawAttractShape(shape, x, y, radius, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = shape.color;
  ctx.shadowColor = shape.color;
  ctx.shadowBlur = 24;
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (shape.points) {
    for (let i = 0; i < shape.points.length; i += 1) {
      const [px, py] = shape.points[i];
      const dx = px * radius;
      const dy = py * radius;
      if (i === 0) ctx.moveTo(dx, dy);
      else ctx.lineTo(dx, dy);
    }
  } else {
    const rotation = shape.shape === "square" ? Math.PI / 4 : -Math.PI / 2;
    for (let i = 0; i < shape.sides; i += 1) {
      const a = rotation + (i / shape.sides) * TAU;
      const dx = Math.cos(a) * radius;
      const dy = Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(dx, dy);
      else ctx.lineTo(dx, dy);
    }
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawAttractShip(x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(SHIP_DRAW, SHIP_DRAW);
  ctx.strokeStyle = "#d9fbff";
  ctx.shadowColor = "#39e8ff";
  ctx.shadowBlur = 22;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(-16, -14);
  ctx.lineTo(-9, 0);
  ctx.lineTo(-16, 14);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = "#ffd65a";
  ctx.shadowColor = "#ffd65a";
  ctx.beginPath();
  ctx.moveTo(-13, -8);
  ctx.lineTo(-32 - rand(0, 10), 0);
  ctx.lineTo(-13, 8);
  ctx.stroke();
  ctx.restore();
}

function drawAttractKite(x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = "#ffffff";
  ctx.shadowColor = "#ffffff";
  ctx.shadowBlur = 24;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(25, 0);
  ctx.lineTo(-5, -17);
  ctx.lineTo(-19, 0);
  ctx.lineTo(-5, 17);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawAttractSaucer(x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "#ff4b6c";
  ctx.shadowColor = "#ff4b6c";
  ctx.shadowBlur = 24;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-r * 1.05, 0);
  ctx.lineTo(-r * 0.58, -r * 0.34);
  ctx.lineTo(r * 0.58, -r * 0.34);
  ctx.lineTo(r * 1.05, 0);
  ctx.lineTo(r * 0.58, r * 0.34);
  ctx.lineTo(-r * 0.58, r * 0.34);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.5, -r * 0.34);
  ctx.lineTo(-r * 0.25, -r * 0.66);
  ctx.lineTo(r * 0.25, -r * 0.66);
  ctx.lineTo(r * 0.5, -r * 0.34);
  ctx.stroke();
  ctx.restore();
}

function drawGrid() {
  ctx.save();
  ctx.strokeStyle = "rgba(57,232,255,0.05)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 80) {
    line(x, 0, x, H);
  }
  for (let y = 0; y <= H; y += 80) {
    line(0, y, W, y);
  }
  ctx.restore();
}

function drawStars() {
  ctx.save();
  for (const s of state.stars) {
    const pulse = 0.42 + Math.sin(state.modeTime * s.twinkle + s.phase) * 0.28;
    let flicker = 0;
    if (Math.random() < s.jumpChance) {
      s.fx = rand(0, W);
      s.fy = rand(0, H);
      s.flash = rand(0.36, 0.9);
    }
    if (s.flash > 0) {
      flicker = s.flash;
      s.flash *= 0.62;
    }
    ctx.globalAlpha = Math.min(0.95, s.alpha * (0.85 + pulse) + flicker);
    ctx.fillStyle = s.color;
    ctx.fillRect(flicker > 0 ? s.fx : s.x, flicker > 0 ? s.fy : s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawShip() {
  const s = state.ship;
  if (s.dead) return;
  if (s.inv > 0 && Math.floor(state.modeTime * 12) % 2 === 0) return;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.a);
  ctx.scale(SHIP_DRAW, SHIP_DRAW);
  ctx.strokeStyle = "#d9fbff";
  ctx.shadowColor = "#39e8ff";
  ctx.shadowBlur = 14;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(-16, -14);
  ctx.lineTo(-9, 0);
  ctx.lineTo(-16, 14);
  ctx.closePath();
  ctx.stroke();
  if (s.thrust > 0) {
    ctx.strokeStyle = "#ffd65a";
    ctx.shadowColor = "#ffd65a";
    ctx.beginPath();
    ctx.moveTo(-13, -8);
    ctx.lineTo(-31 - rand(0, 18), 0);
    ctx.lineTo(-13, 8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawShield() {
  if (!shieldActive()) return;
  const s = state.ship;
  const pulse = 0.55 + Math.sin(state.modeTime * 26) * 0.18;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.strokeStyle = `rgba(57, 232, 255, ${pulse})`;
  ctx.shadowColor = "#39e8ff";
  ctx.shadowBlur = 24;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 34 + Math.sin(state.modeTime * 18) * 3, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawAsteroids() {
  ctx.save();
  ctx.shadowBlur = 12;
  ctx.lineWidth = 3;
  for (const a of state.asteroids) {
    ctx.globalAlpha = blackoutVisibilityAlpha(a);
    drawWrapped(a, () => {
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.a);
      ctx.strokeStyle = a.color || "#d9fbff";
      ctx.shadowColor = a.color || "#39e8ff";
      ctx.beginPath();
      for (let i = 0; i < a.points.length; i += 1) {
        const p = a.points[i];
        const x = p.x;
        const y = p.y;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    });
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawKites() {
  ctx.save();
  ctx.shadowBlur = 16;
  ctx.lineWidth = 3;
  for (const k of state.kites) {
    ctx.strokeStyle = k.color || "#ffffff";
    ctx.shadowColor = k.color || "#ffffff";
    drawWrapped(k, () => {
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.rotate(k.a || 0);
      ctx.beginPath();
      ctx.moveTo(25, 0);
      ctx.lineTo(-5, -17);
      ctx.lineTo(-19, 0);
      ctx.lineTo(-5, 17);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, -17);
      ctx.lineTo(3, 0);
      ctx.lineTo(-5, 17);
      ctx.stroke();
      ctx.restore();
    });
  }
  ctx.restore();
}

function drawUfos() {
  ctx.save();
  for (const u of state.ufos) {
    const r = u.r;
    const glow = u.small ? "#ffd65a" : "#ff4b6c";
    ctx.save();
    ctx.translate(u.x, u.y);
    ctx.strokeStyle = glow;
    ctx.shadowColor = glow;
    ctx.shadowBlur = u.small ? 13 : 16;
    ctx.lineWidth = u.small ? 2.4 : 3;

    ctx.beginPath();
    ctx.moveTo(-r * 1.05, 0);
    ctx.lineTo(-r * 0.58, -r * 0.34);
    ctx.lineTo(r * 0.58, -r * 0.34);
    ctx.lineTo(r * 1.05, 0);
    ctx.lineTo(r * 0.58, r * 0.34);
    ctx.lineTo(-r * 0.58, r * 0.34);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.34);
    ctx.lineTo(-r * 0.25, -r * 0.66);
    ctx.lineTo(r * 0.25, -r * 0.66);
    ctx.lineTo(r * 0.5, -r * 0.34);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.72, 0);
    ctx.lineTo(r * 0.72, 0);
    ctx.moveTo(-r * 0.36, r * 0.34);
    ctx.lineTo(r * 0.36, r * 0.34);
    ctx.stroke();

    ctx.fillStyle = "#d9fbff";
    ctx.shadowColor = "#d9fbff";
    for (const x of [-0.46, 0, 0.46]) {
      ctx.beginPath();
      ctx.arc(x * r, r * 0.1, Math.max(1.3, r * 0.055), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawBullets() {
  ctx.save();
  for (const b of state.bullets) {
    ctx.fillStyle = b.player ? "#ffd65a" : "#ff4b6c";
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawParticles() {
  ctx.save();
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    if (p.type === "segment") {
      const a = rotatePoint(p.ax, p.ay, p.a);
      const b = rotatePoint(p.bx, p.by, p.a);
      ctx.strokeStyle = p.color;
      ctx.shadowColor = "#39e8ff";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x + a.x, p.y + a.y);
      ctx.lineTo(p.x + b.x, p.y + b.y);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawWrapped(obj, drawFn) {
  drawFn();
  const edges = [];
  if (obj.x < obj.r) edges.push([W, 0]);
  if (obj.x > W - obj.r) edges.push([-W, 0]);
  if (obj.y < obj.r) edges.push([0, H]);
  if (obj.y > H - obj.r) edges.push([0, -H]);
  for (const [dx, dy] of edges) {
    ctx.save();
    ctx.translate(dx, dy);
    drawFn();
    ctx.restore();
  }
}

function buildStars() {
  return Array.from({ length: 115 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    fx: Math.random() * W,
    fy: Math.random() * H,
    size: 1,
    alpha: rand(0.2, 0.62),
    flash: 0,
    jumpChance: rand(0.0025, 0.008),
    color: Math.random() > 0.82 ? "#39e8ff" : "#ffffff",
    twinkle: rand(0.6, 2.2),
    phase: rand(0, TAU)
  }));
}

function spark(x, y, color, count, speed) {
  for (let i = 0; i < count; i += 1) {
    const a = rand(0, TAU);
    const v = rand(speed * 0.25, speed);
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      size: rand(2, 5),
      color,
      life: rand(0.18, 0.55),
      max: 0.55
    });
  }
}

function burst(x, y, color, count, force) {
  for (let i = 0; i < count; i += 1) spark(x, y, Math.random() > 0.22 ? color : "#ffffff", 1, force);
}

function updateHud() {
  scoreEl.textContent = String(state.score);
  waveEl.textContent = String(state.displayLevel);
  livesEl.textContent = String(Math.max(0, state.lives));
  shieldEl.textContent = state.shieldTime > 0 ? `${Math.ceil(state.shieldTime)}s` : String(state.shieldCharges);
  bombEl.textContent = state.bonusWave ? "0" : String(state.smartBombs);
  hyperEl.textContent = state.hyperCooldown <= 0 ? "Ready" : `${Math.ceil(state.hyperCooldown)}s`;
  bestEl.textContent = String(state.best);
  statusLine.textContent = statusText();
}

function statusText() {
  const shapeCount = `${state.asteroids.length} shapes.`;
  if (paused) return `${shapeCount} Paused.`;
  if (!running) return `${shapeCount} Press start.`;
  if (state.bonusWave) return bonusStatusText(shapeCount);
  if (state.mode === "kiteLevel") return `Survive The Kites ${Math.ceil(state.kiteLevelTimer)}s. ${kiteStatusText()} Shields ${state.shieldCharges}.`;
  if (state.mode === "kiteComplete") return `Survive The Kites bonus score: ${state.kiteBonusScore}.`;
  if (state.blackoutTimer > 0) return `${shapeCount} Blackout ${Math.ceil(state.blackoutTimer)}s.`;
  const shield = state.shieldTime > 0 ? `Shield ${Math.ceil(state.shieldTime)}s.` : `Shields ${state.shieldCharges}.`;
  const extra = state.messageTime > 0 ? state.message : `${kiteStatusText()} ${shield}`;
  return `${shapeCount} ${extra}`;
}

function bonusStatusText(shapeCount) {
  if (state.mode === "bonusIntro") return `${shapeCount} Bonus starts in ${Math.max(0, Math.ceil(BONUS_INTRO_SECONDS - state.modeTime))}s.`;
  if (state.mode === "bonusComplete") return `${shapeCount} Bonus score ${state.bonusScore}.`;
  const timer = Math.max(0, Math.ceil(state.bonusTimer));
  const message = state.messageTime > 0 ? `${state.message}. ` : "";
  return `${shapeCount} Bonus ${timer}s. ${message}Bonus score ${state.bonusScore}.`;
}

function kiteStatusText() {
  if (!kitesAllowed()) return "Kites locked.";
  if (state.mode === "kiteLevel") {
    const countdown = Math.max(0, Math.ceil(state.kiteCooldown));
    return `Kites active: ${state.kites.length}. Next wave: ${countdown}s.`;
  }
  if (state.kites.length > 0) return `Kites active: ${state.kites.length}.`;
  if (state.asteroids.length === 0) return "Kites clear.";
  if (!Number.isFinite(state.kiteCooldown)) return "Kites incoming.";
  return `Kites respawn: ${Math.max(0, Math.ceil(state.kiteCooldown))}s.`;
}

function say(text, duration = 2.4) {
  state.message = text;
  state.messageTime = duration;
}

function ensureAudio() {
  loadSoundBank();
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.72;
    masterGain.connect(audioCtx.destination);
  }
  audioEnabled = true;
  if (audioCtx.state === "suspended") {
    audioCtx.resume().then(updateSoundButton).catch(updateSoundButton);
  }
  updateSoundButton();
  if (!running) setThemeLoop(true);
  return audioCtx;
}

function loadSoundBank() {
  if (Object.keys(soundBank).length) return;
  for (const [name, src] of Object.entries(SOUND_FILES)) {
    const audio = new Audio(src);
    audio.preload = "auto";
    audio.volume = 0.7;
    soundBank[name] = audio;
  }
  shipThrustAudio = soundBank.shipThrust;
  if (shipThrustAudio) {
    shipThrustAudio.loop = true;
    shipThrustAudio.volume = 0.42;
  }
  spaceCraftAudio = soundBank.spaceCraft;
  if (spaceCraftAudio) {
    spaceCraftAudio.volume = 0.34;
    spaceCraftLoopAudios = [spaceCraftAudio, spaceCraftAudio.cloneNode()];
    for (const audio of spaceCraftLoopAudios) {
      audio.preload = "auto";
      audio.volume = 0.34;
    }
  }
  themeAudio = soundBank.theme;
  if (themeAudio) {
    themeAudio.loop = true;
    themeAudio.volume = THEME_VOLUME;
  }
}

function playSound(name, fallback, volume = 0.7) {
  if (!audioEnabled) return false;
  loadSoundBank();
  const base = soundBank[name];
  if (!base) {
    if (fallback) fallback();
    return false;
  }
  const audio = base.cloneNode();
  audio.volume = volume;
  audio.currentTime = 0;
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {
      if (fallback) fallback();
    });
  }
  return true;
}

function playTone(startFreq, endFreq, duration, type = "square", volume = 0.04, delay = 0) {
  if (!audioEnabled) return;
  const ac = ensureAudio();
  if (!ac || !masterGain) return;
  const now = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

function playNoise(duration, volume, cutoff) {
  if (!audioEnabled) return;
  const ac = ensureAudio();
  if (!ac || !masterGain) return;
  const sampleCount = Math.max(1, Math.floor(ac.sampleRate * duration));
  const buffer = ac.createBuffer(1, sampleCount, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
  }
  const source = ac.createBufferSource();
  const filter = ac.createBiquadFilter();
  const gain = ac.createGain();
  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.value = cutoff;
  gain.gain.setValueAtTime(volume, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start();
}

function setThemeLoop(active) {
  loadSoundBank();
  if (!themeAudio) return;
  if (active && soundPrompt && !soundPrompt.classList.contains("hidden")) return;
  if (active && !running) {
    themeAudio.volume = THEME_VOLUME;
    if (themeAudio.paused) {
      themeAudio.currentTime = 0;
      const playPromise = themeAudio.play();
      if (playPromise && typeof playPromise.catch === "function") playPromise.catch(() => {});
    }
  } else {
    themeAudio.pause();
    themeAudio.currentTime = 0;
  }
}

function kickMenuTheme() {
  if (running) return;
  ensureAudio();
  setThemeLoop(true);
}

function hideSoundPrompt() {
  if (soundPrompt) soundPrompt.classList.add("hidden");
}

function setSpaceCraftLoop(active) {
  if (!audioEnabled && !active) return;
  loadSoundBank();
  if (!spaceCraftLoopAudios.length) return;
  if (active) {
    if (spaceCraftLoopActive) return;
    spaceCraftLoopActive = true;
    spaceCraftLoopIndex = 0;
    playSpaceCraftLoopSegment();
  } else {
    spaceCraftLoopActive = false;
    clearTimeout(spaceCraftLoopTimer);
    spaceCraftLoopTimer = 0;
    for (const audio of spaceCraftLoopAudios) {
      audio.pause();
      audio.currentTime = 0;
    }
  }
}

function playSpaceCraftLoopSegment() {
  if (!spaceCraftLoopActive || !spaceCraftLoopAudios.length) return;
  const audio = spaceCraftLoopAudios[spaceCraftLoopIndex % spaceCraftLoopAudios.length];
  spaceCraftLoopIndex += 1;
  audio.pause();
  audio.currentTime = 0;
  audio.volume = 0.34;
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") playPromise.catch(() => {});
  const scheduleNext = () => {
    if (!spaceCraftLoopActive) return;
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 1.2;
    const lead = Math.min(0.12, duration * 0.18);
    clearTimeout(spaceCraftLoopTimer);
    spaceCraftLoopTimer = setTimeout(playSpaceCraftLoopSegment, Math.max(80, (duration - lead) * 1000));
  };
  if (Number.isFinite(audio.duration) && audio.duration > 0) scheduleNext();
  else audio.addEventListener("loadedmetadata", scheduleNext, { once: true });
}

function setShipThrustLoop(active) {
  if (!audioEnabled && !active) return;
  loadSoundBank();
  if (!shipThrustAudio) return;
  if (active) {
    if (shipThrustLoopActive) return;
    shipThrustLoopActive = true;
    cancelAnimationFrame(shipThrustFadeFrame);
    shipThrustFadeFrame = 0;
    shipThrustAudio.volume = 0.42;
    if (shipThrustAudio.paused) {
      const playPromise = shipThrustAudio.play();
      if (playPromise && typeof playPromise.catch === "function") playPromise.catch(() => {});
    }
  } else {
    if (!shipThrustLoopActive) return;
    shipThrustLoopActive = false;
    fadeOutShipThrust();
  }
}

function fadeOutShipThrust() {
  if (!shipThrustAudio || shipThrustAudio.paused) return;
  cancelAnimationFrame(shipThrustFadeFrame);
  const startVolume = shipThrustAudio.volume;
  const startTime = performance.now();
  const duration = 140;
  const fade = (now) => {
    const t = Math.min(1, (now - startTime) / duration);
    shipThrustAudio.volume = startVolume * (1 - t);
    if (t < 1) {
      shipThrustFadeFrame = requestAnimationFrame(fade);
    } else {
      shipThrustAudio.pause();
      shipThrustAudio.currentTime = 0;
      shipThrustAudio.volume = 0.42;
      shipThrustFadeFrame = 0;
    }
  };
  shipThrustFadeFrame = requestAnimationFrame(fade);
}

function updateSoundButton() {
  if (!soundButton) return;
  const stateText = audioCtx ? audioCtx.state : "off";
  soundButton.textContent = audioEnabled && stateText !== "suspended" ? "Sound On" : "Sound";
  soundButton.title = audioEnabled ? `Audio ${stateText}` : "Click to enable and test sound";
}

function testSound() {
  ensureAudio();
  audioEnabled = true;
  playSound("fire", () => playTone(220, 880, 0.18, "square", 0.12), 0.78);
  playSound("extraLife", () => playTone(880, 440, 0.16, "triangle", 0.09, 0.16), 1);
  say("Sound test");
  updateHud();
}

function line(x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function screenToWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return { x: (clientX - rect.left - ox) / scale, y: (clientY - rect.top - oy) / scale };
}

function wrap(o) {
  if (o.x < 0) o.x += W;
  if (o.x >= W) o.x -= W;
  if (o.y < 0) o.y += H;
  if (o.y >= H) o.y -= H;
}

function distWrap(x1, y1, x2, y2) {
  let dx = Math.abs(x1 - x2);
  let dy = Math.abs(y1 - y2);
  dx = Math.min(dx, W - dx);
  dy = Math.min(dy, H - dy);
  return Math.hypot(dx, dy);
}

function wrappedDelta(x1, y1, x2, y2) {
  let dx = x1 - x2;
  let dy = y1 - y2;
  if (dx > W / 2) dx -= W;
  if (dx < -W / 2) dx += W;
  if (dy > H / 2) dy -= H;
  if (dy < -H / 2) dy += H;
  return { dx, dy };
}

function limitSpeed(o, max) {
  const speed = Math.hypot(o.vx, o.vy);
  if (speed > max) {
    o.vx = (o.vx / speed) * max;
    o.vy = (o.vy / speed) * max;
  }
}

function turnToward(current, target, step) {
  let diff = ((target - current + Math.PI) % TAU) - Math.PI;
  if (diff < -Math.PI) diff += TAU;
  return current + Math.max(-step, Math.min(step, diff));
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}

function randomSubset(items, count) {
  const pool = [...items];
  const selected = [];
  const target = Math.max(0, Math.min(pool.length, count));
  while (selected.length < target && pool.length > 0) {
    const index = Math.floor(rand(0, pool.length));
    selected.push(pool.splice(index, 1)[0]);
  }
  return selected;
}

function smartBombHitCount(total, minimum, fraction) {
  if (total <= 0) return 0;
  if (total === 1) return minimum <= 0 && Math.random() < 0.5 ? 0 : 1;
  const min = Math.min(minimum, total - 1);
  const max = Math.max(min, Math.min(total - 1, Math.ceil(total * fraction)));
  return randInt(min, max);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  setShipThrustLoop(false);
  setSpaceCraftLoop(!paused && state.ufos.length > 0);
  playTone(paused ? 260 : 420, paused ? 180 : 620, 0.12, "triangle", 0.03);
  pauseButton.textContent = paused ? "Resume" : "Pause";
  say(paused ? "Paused" : "Back in motion");
}

window.addEventListener("resize", () => {
  resize();
  draw();
});

window.addEventListener("gamepadconnected", (event) => {
  padState.connected = true;
  padState.name = event.gamepad.id || "Joypad";
  say("Joypad connected");
});

window.addEventListener("gamepaddisconnected", () => {
  padState.connected = false;
  padState.buttons = [];
  say("Joypad disconnected");
});

document.addEventListener("keydown", (event) => {
  const promptVisible = soundPrompt && !soundPrompt.classList.contains("hidden");
  if (!running && promptVisible && !event.repeat) {
    const choice = event.key.toLowerCase();
    if (choice === "y") {
      event.preventDefault();
      hideSoundPrompt();
      kickMenuTheme();
      return;
    }
    if (choice === "n") {
      event.preventDefault();
      hideSoundPrompt();
      audioEnabled = false;
      setThemeLoop(false);
      updateSoundButton();
      return;
    }
    event.preventDefault();
    return;
  }
  if (!audioEnabled) ensureAudio();
  if (pendingHighScore != null && event.key === " ") {
    event.preventDefault();
    submitHighScore();
    return;
  }
  if (event.key === "Escape") {
    event.preventDefault();
    if (!event.repeat) togglePause();
    return;
  }
  if (!event.repeat) {
    const secretKey = event.key.toLowerCase();
    if (secretKey === "h") {
      event.preventDefault();
      resetHighScores();
      return;
    }
    if (secretKey === "e" && running) {
      event.preventDefault();
      returnToMenu();
      return;
    }
    if (secretKey === "c" && !running) {
      event.preventDefault();
      startLevelTest();
      return;
    }
    if (event.key === "Control") {
      event.preventDefault();
      activateShield();
      return;
    }
    if (event.code === "ShiftRight") {
      event.preventDefault();
      hyperspace();
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      activateSmartBomb();
      return;
    }
  }
  keys[event.key] = true;
  if ([" ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", "Control", "Shift"].includes(event.key) || event.code === "ControlRight" || event.code === "ShiftRight") event.preventDefault();
  if (!running && event.key === " ") startGame();
});

document.addEventListener("keyup", (event) => {
  keys[event.key] = false;
});

canvas.addEventListener("pointermove", (event) => {
  if (inputLockedToKeyboard) return;
  const p = screenToWorld(event.clientX, event.clientY);
  pointer.x = p.x;
  pointer.y = p.y;
  pointer.active = true;
});

canvas.addEventListener("pointerdown", (event) => {
  if (!audioEnabled) ensureAudio();
  if (inputLockedToKeyboard && running) return;
  const p = screenToWorld(event.clientX, event.clientY);
  pointer = { x: p.x, y: p.y, down: true, active: true };
  canvas.setPointerCapture(event.pointerId);
  if (!running) startGame();
  else fireBullet();
});

canvas.addEventListener("pointerup", () => {
  pointer.down = false;
});

canvas.addEventListener("pointercancel", () => {
  pointer.down = false;
});

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", togglePause);
if (hyperButton) hyperButton.addEventListener("click", hyperspace);
soundButton.addEventListener("click", testSound);
soundOnButton.addEventListener("click", () => {
  hideSoundPrompt();
  kickMenuTheme();
});
soundOffButton.addEventListener("click", () => {
  hideSoundPrompt();
  audioEnabled = false;
  setThemeLoop(false);
  updateSoundButton();
});
for (const radio of difficultyRadios) {
  radio.addEventListener("change", () => {
    if (!radio.checked) return;
    difficultySelect.value = radio.value;
    difficulty = DIFFICULTIES[radio.value] || DIFFICULTIES.easy;
    localStorage.setItem("vectorVoidDifficulty", radio.value);
    updateDifficultyInfo();
  });
}
initialsInput.addEventListener("input", () => {
  initialsInput.value = initialsInput.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3);
  saveScoreButton.disabled = initialsInput.value.length < 1;
});
initialsInput.addEventListener("keydown", (event) => {
  event.stopPropagation();
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    submitHighScore();
  }
});
saveScoreButton.addEventListener("click", submitHighScore);
levelInput.addEventListener("input", () => {
  levelInput.value = levelInput.value.replace(/\D/g, "").slice(0, 2);
  const level = Number.parseInt(levelInput.value, 10);
  startLevelButton.disabled = !Number.isFinite(level) || level < 1 || level > 99;
});
levelInput.addEventListener("keydown", (event) => {
  event.stopPropagation();
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    submitLevelEntry();
  } else if (event.key === "Escape") {
    event.preventDefault();
    hideLevelEntry();
  }
});
startLevelButton.addEventListener("click", submitLevelEntry);

resize();
updateHighScoreDisplay();
updateHud();
updateSoundButton();
updateAttractPanel();
loadHighScores();
startAttractLoop();
