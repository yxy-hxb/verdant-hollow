// Verdant Hollow — mouse and keyboard input. The canvas is the whole
// game: clicks land on garden plots, shop rows and tool buttons, and the
// keyboard mirrors every action so the game plays without a mouse too.

import { COLS, GARDEN_X, GARDEN_Y, ROWS, TILE, TOOL_ORDER, CROP_ORDER } from './config.js';
import { buySeed, harvestPlot, plantSeed, waterPlot } from './garden.js';
import { sfx, toggleMute } from './audio.js';

export function plotFromPoint(x, y) {
  const col = Math.floor((x - GARDEN_X) / TILE);
  const row = Math.floor((y - GARDEN_Y) / TILE);
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return null;
  return { col, row };
}

// Layout the renderer uses for the shop column; input reads the same
// numbers so clicks and drawing never drift apart.
export const SHOP_X = 700;
export const SHOP_Y = 150;
export const SHOP_ROW_H = 52;
export const SHOP_W = 220;

export const TOOLBAR_Y = 560;
export const TOOL_W = 150;
export const TOOL_H = 46;

export function shopRowFromPoint(x, y) {
  if (x < SHOP_X || x > SHOP_X + SHOP_W) return null;
  const idx = Math.floor((y - SHOP_Y) / SHOP_ROW_H);
  if (idx < 0 || idx >= CROP_ORDER.length) return null;
  // Clicking the price corner buys one seed; clicking anywhere else on
  // the row just picks that seed for planting.
  const action = x > SHOP_X + SHOP_W - 62 ? 'buy' : 'select';
  return { crop: CROP_ORDER[idx], action };
}

export function toolFromPoint(x, y) {
  if (y < TOOLBAR_Y || y > TOOLBAR_Y + TOOL_H) return null;
  for (let i = 0; i < TOOL_ORDER.length; i++) {
    const tx = GARDEN_X + i * (TOOL_W + 12);
    if (x >= tx && x <= tx + TOOL_W) return TOOL_ORDER[i];
  }
  return null;
}

export const END_DAY_BUTTON = { x: 960, y: 560, w: 150, h: 46 };

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function useToolAt(state, col, row) {
  if (state.tool === 'can') {
    if (waterPlot(state, col, row)) sfx.water();
  } else if (state.tool === 'trowel') {
    if (plantSeed(state, col, row)) sfx.plant();
    else sfx.denied();
  } else if (state.tool === 'basket') {
    if (harvestPlot(state, col, row)) sfx.harvest();
    else sfx.denied();
  }
}

export function attachInput(canvas, state, hooks) {
  // hooks: { onEndDay(), onSelectSeed(id), onSelectTool(id) }
  const toLocal = (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    return { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toLocal(e);
    state.hover = plotFromPoint(p.x, p.y);
    state.mouse = p;
  });
  canvas.addEventListener('mouseleave', () => { state.hover = null; state.mouse = null; });

  canvas.addEventListener('click', (e) => {
    const p = toLocal(e);
    const tool = toolFromPoint(p.x, p.y);
    if (tool) { hooks.onSelectTool(tool); sfx.click(); return; }
    if (inRect(p.x, p.y, END_DAY_BUTTON)) { hooks.onEndDay(); return; }
    const seed = shopRowFromPoint(p.x, p.y);
    if (seed) {
      if (seed.action === 'buy') hooks.onBuySeed(seed.crop);
      else hooks.onSelectSeed(seed.crop);
      return;
    }
    const plot = plotFromPoint(p.x, p.y);
    if (plot) useToolAt(state, plot.col, plot.row);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === '1') hooks.onSelectTool('can');
    else if (e.key === '2') hooks.onSelectTool('trowel');
    else if (e.key === '3') hooks.onSelectTool('basket');
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hooks.onEndDay(); }
    else if (e.key === 'm' || e.key === 'M') { toggleMute(); }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const i = CROP_ORDER.indexOf(state.selectedSeed);
      hooks.onSelectSeed(CROP_ORDER[(i + 1) % CROP_ORDER.length]);
    }
  });
}
