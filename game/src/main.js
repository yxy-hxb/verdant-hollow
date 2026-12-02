// Verdant Hollow — bootstrap and game loop. Wires state, garden rules,
// input and rendering together, runs one frame at a time, and keeps the
// whole game deterministic when a ?shot= scene is requested.

import { VIEW_H, VIEW_W } from './config.js';
import { newGameState, setMessage } from './state.js';
import { advanceDay, buySeed, makeDayRng } from './garden.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { applyShot, shotFromUrl } from './shots.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

let state = newGameState();
const { shot, seed } = shotFromUrl();
// A read-only handle for automated play-tests (and curious players).
window.__verdantHollow = { get state() { return state; } };
if (shot) {
  state = applyShot(state, shot, seed);
  // In shot mode the garden is frozen mid-scene: no day timer, no drift,
  // so the screenshot is the same every time it is taken.
  state.frozen = true;
}

function announce() {
  if (!statusEl) return;
  statusEl.textContent = `${state.message} Coins ${state.coins}.`;
}

function endDay() {
  if (state.frozen) return;
  ensureAudio();
  const lines = advanceDay(state, makeDayRng(state));
  sfx.day();
  if (state.weather === 'rain') sfx.rain();
  announce();
}

function selectTool(id) {
  state.tool = id;
  ensureAudio();
  setMessage(state, {
    can: 'Watering can ready — click a bed to water it.',
    trowel: 'Trowel ready — click an empty bed to plant the chosen seed.',
    basket: 'Basket ready — click a ripe crop to harvest it.',
  }[id]);
  announce();
}

function selectSeed(id) {
  state.selectedSeed = id;
  state.tool = 'trowel';
  ensureAudio();
  sfx.click();
  setMessage(state, `Picked ${id} seeds — plant them with the trowel.`);
  announce();
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

attachInput(canvas, state, {
  onEndDay: endDay,
  onSelectTool: selectTool,
  onSelectSeed: (id) => selectSeed(id),
  onBuySeed: (id) => {
    if (buySeed(state, id)) sfx.buy();
    else sfx.denied();
    selectSeed(id);
  },
});

canvas.addEventListener('pointerdown', ensureAudio, { once: true });

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  // animate droplets and sparkles
  for (const d of state.drops) { d.y += d.vy * dt / 16; d.life--; }
  state.drops = state.drops.filter((d) => d.life > 0);
  for (const p of state.puffs) p.life -= dt / 16;
  state.puffs = state.puffs.filter((p) => p.life > 0);
  if (state.messageTimer > 0) state.messageTimer -= dt / 16;
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();
