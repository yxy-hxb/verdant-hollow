// Verdant Hollow — every pixel the player sees: the garden beds, the
// plants at each growth stage, the season calendar, the seed shop, the
// harvest basket, the tools and the watering can in the gardener's hand.
// All art is drawn with canvas shapes; there are no image files.

import {
  COLS, CROP_ORDER, CROPS, DAYS_PER_SEASON, GARDEN_X, GARDEN_Y,
  ROWS, SEASONS, TILE, VIEW_H, VIEW_W,
} from './config.js';
import { sellPrice, season } from './garden.js';
import { END_DAY_BUTTON, SHOP_ROW_H, SHOP_W, SHOP_X, SHOP_Y, TOOLBAR_Y, TOOL_H, TOOL_W } from './input.js';

const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, colour, weight = '600', align = 'left') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// ---- plants: recognisable at every stage, drawn from the crop's palette ----
function drawSprout(ctx, x, y, leaf) {
  ctx.strokeStyle = '#3f7d3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 10);
  ctx.stroke();
  ctx.fillStyle = leaf;
  ctx.beginPath();
  ctx.ellipse(x - 6, y - 11, 7, 4, -0.5, 0, Math.PI * 2);
  ctx.ellipse(x + 6, y - 11, 7, 4, 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawLeaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, age, ripe, cx, cy) {
  const frac = crop.days === 0 ? 1 : Math.min(1, age / crop.days);
  const ground = cy + 26;
  if (frac < 0.3) {
    drawSprout(ctx, cx, ground, crop.leaf);
    return;
  }
  // stem
  const h = 14 + frac * 34;
  ctx.strokeStyle = '#3f7d3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, ground);
  ctx.quadraticCurveTo(cx + 3, ground - h / 2, cx, ground - h);
  ctx.stroke();
  drawLeaf(ctx, cx, ground - h * 0.45, 22, -0.7, crop.leaf);
  drawLeaf(ctx, cx, ground - h * 0.65, 22, 0.7 + Math.PI, crop.leaf);
  if (frac < 0.65) {
    // budding: a closed bud in the crop's colour
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(cx, ground - h - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(cx - 2, ground - h - 6, 2.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // mature: flower or fruit head in the crop's colour
  ctx.fillStyle = crop.colour;
  ctx.beginPath();
  ctx.arc(cx, ground - h - 6, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.arc(cx - 3.5, ground - h - 10, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // side fruits
  ctx.fillStyle = crop.colour;
  ctx.beginPath();
  ctx.arc(cx - 13, ground - h * 0.55, 6.5, 0, Math.PI * 2);
  ctx.arc(cx + 13, ground - h * 0.4, 6.5, 0, Math.PI * 2);
  ctx.fill();
  if (ripe) {
    // ripe crops glow and sparkle so the player can spot them at a glance
    ctx.save();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, ground - h - 6, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd94d';
    const s = 5 + Math.sin(Date.now() / 180) * 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + 20, ground - h - 22);
    ctx.lineTo(cx + 20 + s, ground - h - 22 + s * 0.4);
    ctx.lineTo(cx + 20 + s * 1.8, ground - h - 22);
    ctx.lineTo(cx + 20 + s, ground - h - 22 - s * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawBed(ctx, state, col, row) {
  const x = GARDEN_X + col * TILE;
  const y = GARDEN_Y + row * TILE;
  const plot = state.plots[row][col];
  const wet = plot.moisture / 100;
  // soil: darker and richer the wetter it is
  const soil = `rgb(${Math.round(122 - wet * 42)}, ${Math.round(84 - wet * 26)}, ${Math.round(52 - wet * 16)})`;
  ctx.fillStyle = '#a9805a';
  rr(ctx, x + 3, y + 3, TILE - 6, TILE - 6, 10);
  ctx.fill();
  ctx.fillStyle = soil;
  rr(ctx, x + 6, y + 6, TILE - 12, TILE - 12, 8);
  ctx.fill();
  // furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 8 + i * 20);
    ctx.lineTo(x + TILE - 10, y + 8 + i * 20);
    ctx.stroke();
  }
  if (plot.crop) {
    drawPlant(ctx, CROPS[plot.crop], plot.age, plot.ripe, x + TILE / 2, y + TILE / 2 - 6);
    // status line along the bottom of the bed, clear of the plant head
    if (plot.ripe) text(ctx, '★ RIPE! ★', x + TILE / 2, y + TILE - 12, 12, '#ffd94d', '800', 'center');
    else text(ctx, `${plot.age}/${CROPS[plot.crop].days}d`, x + TILE / 2, y + TILE - 12, 11, '#fff8e6', '700', 'center');
  }
  // moisture bar along the bottom of the bed
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rr(ctx, x + 10, y + TILE - 8, TILE - 20, 4, 2);
  ctx.fill();
  ctx.fillStyle = wet > 0.45 ? '#5db8e8' : wet > 0.15 ? '#8fc7e8' : '#c9a06a';
  if (wet > 0.02) {
    rr(ctx, x + 10, y + TILE - 8, (TILE - 20) * wet, 4, 2);
    ctx.fill();
  }
  // hover highlight
  if (state.hover && state.hover.col === col && state.hover.row === row) {
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 3;
    rr(ctx, x + 3, y + 3, TILE - 6, TILE - 6, 10);
    ctx.stroke();
  }
}

// ---- header: title, calendar, coins, weather ----
function drawHeader(ctx, state) {
  const s = season(state);
  ctx.fillStyle = '#2e4a2f';
  rr(ctx, 0, 0, VIEW_W, 118, 0);
  ctx.fill();
  ctx.fillStyle = '#f6ecd2';
  text(ctx, '🌱 Verdant Hollow', 48, 34, 30, '#f6ecd2', '800');
  text(ctx, 'Plant · Water · Harvest — make the season pay', 48, 66, 14, '#cfe3b8', '500');

  // season calendar: 10 day cells, today lit, season name and favourite
  const calX = 470;
  text(ctx, `${s.name} · Day ${state.dayInSeason} of ${DAYS_PER_SEASON}`, calX, 30, 16, '#f6ecd2', '700');
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const cx = calX + (d - 1) * 30;
    const isToday = d === state.dayInSeason;
    const isPast = d < state.dayInSeason;
    ctx.fillStyle = isToday ? '#ffd94d' : isPast ? s.colour : 'rgba(255,255,255,0.22)';
    rr(ctx, cx, 46, 26, 26, 6);
    ctx.fill();
    text(ctx, String(d), cx + 13, 60, 13, isToday ? '#3a2c00' : '#f6ecd2', '700', 'center');
  }
  text(ctx, `★ ${CROPS[s.fav].name} pays double this season`, calX, 92, 13, '#ffd94d', '600');

  // coins + weather, right side
  text(ctx, `🪙 ${state.coins}`, 1150, 34, 26, '#ffd94d', '800', 'right');
  text(ctx, state.weather === 'rain' ? '🌧 Rainy' : '☀ Sunny', 1150, 66, 15, '#cfe3b8', '600', 'right');
  text(ctx, `Day ${state.dayTotal}`, 1150, 92, 13, '#cfe3b8', '600', 'right');
}

// ---- seed shop ----
function drawShop(ctx, state) {
  text(ctx, '🌰 Seed Shop — click a row to pick a seed, price to buy one', SHOP_X, 132, 14, '#2e4a2f', '700');
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const id = CROP_ORDER[i];
    const crop = CROPS[id];
    const y = SHOP_Y + i * SHOP_ROW_H;
    const owned = state.seeds[id] || 0;
    const selected = state.selectedSeed === id;
    const fav = season(state).fav === id;
    ctx.fillStyle = selected ? '#fff3c4' : '#fbf6e8';
    rr(ctx, SHOP_X, y, SHOP_W, SHOP_ROW_H - 6, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8a13c' : '#d9c9a3';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, SHOP_X, y, SHOP_W, SHOP_ROW_H - 6, 8);
    ctx.stroke();
    // crop dot
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(SHOP_X + 24, y + 23, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, crop.name + (fav ? ' ★' : ''), SHOP_X + 44, y + 16, 14, '#2e4a2f', '700');
    text(ctx, `${crop.days}d · sells ${sellPrice(state, id)}c`, SHOP_X + 44, y + 34, 12, '#7a6a4f', '500');
    text(ctx, `${crop.price}c`, SHOP_X + SHOP_W - 46, y + 16, 14, '#8a6d1f', '800', 'right');
    text(ctx, `×${owned}`, SHOP_X + SHOP_W - 46, y + 34, 12, owned > 0 ? '#3f7d3a' : '#b09a7a', '700', 'right');
  }
  text(ctx, 'Tab cycles seeds · click a row, then plant with the trowel', SHOP_X, SHOP_Y + 6 * SHOP_ROW_H + 2, 11, '#7a6a4f', '500');
}

// ---- harvest basket ----
function drawHarvest(ctx, state) {
  const y = 478;
  text(ctx, '🧺 Harvest Basket', SHOP_X, y, 15, '#2e4a2f', '700');
  const total = Object.values(state.harvest).reduce((a, b) => a + b, 0);
  text(ctx, total === 0 ? 'Nothing harvested yet — ripe crops glow gold.' : `${total} gathered · ${state.harvestSold}c earned`, SHOP_X, y + 22, 12, '#7a6a4f', '500');
  let hx = SHOP_X;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id] || 0;
    ctx.fillStyle = n > 0 ? '#fbf6e8' : '#efe8d6';
    rr(ctx, hx, y + 34, 32, 32, 7);
    ctx.fill();
    ctx.fillStyle = CROPS[id].colour;
    ctx.beginPath();
    ctx.arc(hx + 16, y + 50, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, String(n), hx + 16, y + 72, 11, '#2e4a2f', '700', 'center');
    hx += 37;
  }
}

// ---- toolbar: tools + end day ----
function drawToolbar(ctx, state) {
  const labels = { can: '💧 Watering Can', trowel: '🌱 Trowel', basket: '🧺 Basket' };
  const keys = { can: '1', trowel: '2', basket: '3' };
  for (let i = 0; i < 3; i++) {
    const id = ['can', 'trowel', 'basket'][i];
    const x = GARDEN_X + i * (TOOL_W + 12);
    const active = state.tool === id;
    ctx.fillStyle = active ? '#2e4a2f' : '#fbf6e8';
    rr(ctx, x, TOOLBAR_Y, TOOL_W, TOOL_H, 9);
    ctx.fill();
    ctx.strokeStyle = active ? '#ffd94d' : '#d9c9a3';
    ctx.lineWidth = active ? 3 : 1.5;
    rr(ctx, x, TOOLBAR_Y, TOOL_W, TOOL_H, 9);
    ctx.stroke();
    text(ctx, `${labels[id]} [${keys[id]}]`, x + TOOL_W / 2, TOOLBAR_Y + TOOL_H / 2, 14, active ? '#f6ecd2' : '#2e4a2f', '700', 'center');
  }
  // end day
  ctx.fillStyle = '#7a4a8a';
  rr(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 9);
  ctx.fill();
  text(ctx, '🌙 End Day [Space]', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + TOOL_H / 2, 14, '#ffffff', '700', 'center');
  // hint line
  const hints = { can: 'Watering can: click a bed to water it.', trowel: 'Trowel: click an empty bed to plant the chosen seed.', basket: 'Basket: click a ripe crop to harvest it.' };
  text(ctx, hints[state.tool], GARDEN_X, TOOLBAR_Y + TOOL_H + 18, 13, '#5a4a3a', '500');
  text(ctx, 'M mute · Space end day', 1150, TOOLBAR_Y + TOOL_H + 18, 12, '#8a7a66', '500', 'right');
}

// ---- the watering can in the gardener's hand (cursor) ----
function drawCursorTool(ctx, state) {
  const m = state.mouse;
  if (!m) return;
  ctx.save();
  ctx.translate(m.x, m.y);
  if (state.tool === 'can') {
    // a little blue watering can, tilted, with a drip
    ctx.fillStyle = '#4a90c2';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 11, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a78a8';
    ctx.fillRect(-14, -16, 12, 7);
    ctx.strokeStyle = '#3a78a8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(12, -2);
    ctx.lineTo(26, 8);
    ctx.stroke();
    ctx.fillStyle = '#7db8dd';
    ctx.beginPath();
    ctx.arc(27, 9, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7db8dd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, -8, 9, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
    ctx.fillStyle = '#5db8e8';
    ctx.beginPath();
    ctx.arc(29, 18, 2.5, 0, Math.PI * 2);
    ctx.arc(24, 24, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.tool === 'trowel') {
    ctx.fillStyle = '#8a6d3f';
    ctx.fillRect(-2, -14, 5, 16);
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.moveTo(-6, 2);
    ctx.lineTo(9, 2);
    ctx.lineTo(2, 18);
    ctx.lineTo(-2, 18);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = '#8a6d3f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 4, 13, 0, Math.PI);
    ctx.moveTo(-13, 4);
    ctx.lineTo(13, 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-13, 4);
    ctx.lineTo(-8, 16);
    ctx.lineTo(8, 16);
    ctx.lineTo(13, 4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDroplets(ctx, state) {
  ctx.fillStyle = '#5db8e8';
  for (const d of state.drops) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const p of state.puffs) {
    ctx.fillStyle = `rgba(255, 217, 77, ${p.life / p.max})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function render(ctx, state) {
  const s = season(state);
  ctx.fillStyle = s.sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // soft sun in the corner, tinted by season
  ctx.fillStyle = 'rgba(242, 193, 78, 0.5)';
  ctx.beginPath();
  ctx.arc(1210, 150, 34, 0, Math.PI * 2);
  ctx.fill();

  drawHeader(ctx, state);
  // garden frame
  ctx.fillStyle = '#e9dcc0';
  rr(ctx, GARDEN_X - 12, GARDEN_Y - 12, COLS * TILE + 24, ROWS * TILE + 24, 14);
  ctx.fill();
  text(ctx, '🌻 Your Garden', GARDEN_X, GARDEN_Y - 26, 15, '#2e4a2f', '700');
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) drawBed(ctx, state, c, r);
  }
  drawShop(ctx, state);
  drawHarvest(ctx, state);
  drawToolbar(ctx, state);
  drawDroplets(ctx, state);

  // message toast at the bottom
  const bright = state.messageTimer > 0;
  ctx.fillStyle = bright ? '#2e4a2f' : 'rgba(46,74,47,0.75)';
  rr(ctx, 48, 668, VIEW_W - 96, 36, 10);
  ctx.fill();
  text(ctx, state.message, 64, 687, 14, '#f6ecd2', '600');
  // day log lines under the toast are part of the message already

  drawCursorTool(ctx, state);
}
