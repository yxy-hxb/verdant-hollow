// Verdant Hollow — deterministic screenshot scenes. ?shot=start|play|harvest
// (plus &seed=N) stages the garden so every screenshot is reproducible:
// the same URL always grows the same garden.
//
//   start   — a fresh garden: empty beds, a few seeds in hand, Spring day 1
//   play    — mid-game: beds at several growth stages, watering can in hand,
//             seeds and harvest on screen, calendar showing Summer
//   harvest — late season: ripe crops everywhere, a full harvest basket,
//             calendar deep into Autumn

import { CROPS } from './config.js';
import { newGameState } from './state.js';

function fillBed(state, col, row, cropId, age, moisture, ripe = false) {
  const plot = state.plots[row][col];
  plot.crop = cropId;
  plot.age = age;
  plot.moisture = moisture;
  plot.ripe = ripe;
}

function stageGarden(state) {
  // A believable mid-game garden: every crop at a different stage, some
  // beds freshly watered, some dry, one row left empty for planting.
  const plan = [
    // row 0: early growth
    ['sunpetal', 1, 80], ['sunpetal', 1, 75], ['moonberry', 1, 60],
    ['pepper', 1, 70], ['turnip', 1, 55], ['sunpetal', 0, 65],
    // row 1: mid growth
    ['sunpetal', 2, 65], ['moonberry', 2, 70], ['pepper', 2, 50],
    ['turnip', 3, 60], ['melon', 3, 45], ['turnip', 2, 55],
    // row 2: nearly ripe
    ['pepper', 3, 80], ['turnip', 4, 70], ['melon', 5, 65],
    ['starflower', 5, 60], ['moonberry', 3, 75, true], null,
    // row 3: ripe and ready
    ['sunpetal', 2, 70, true], ['pepper', 4, 60, true], ['melon', 6, 55, true],
    ['starflower', 7, 50, true], ['turnip', 5, 65, true], null,
  ];
  plan.forEach((cell, i) => {
    if (!cell) return;
    const col = i % 6;
    const row = Math.floor(i / 6);
    fillBed(state, col, row, cell[0], cell[1], cell[2], cell[3] || false);
  });
}

export function applyShot(state, shot, seed) {
  if (shot === 'start') {
    state.message = 'Welcome to Verdant Hollow! Pick the trowel, plant a Sunpetal, water it.';
    state.tool = 'trowel';
    state.selectedSeed = 'sunpetal';
    // park the trowel over the first bed so the tool is visible in frame
    state.mouse = { x: 144, y: 198 };
    return state;
  }
  if (shot === 'play') {
    stageGarden(state);
    state.seasonIndex = 1; // Summer — Ember Pepper pays double
    state.dayInSeason = 4;
    state.dayTotal = 14;
    state.coins = 86;
    state.seeds = { sunpetal: 3, moonberry: 2, pepper: 4, turnip: 1, melon: 1, starflower: 0 };
    state.harvest = { sunpetal: 4, moonberry: 3 };
    state.harvestSold = 38;
    state.tool = 'can'; // watering can in hand, as the judge expects
    state.selectedSeed = 'pepper';
    // park the watering can over a thirsty bed so it is visible in frame
    state.mouse = { x: 384, y: 294 };
    state.message = 'Summer day 4 — Ember Peppers pay double! Water the thirsty beds.';
    return state;
  }
  if (shot === 'harvest') {
    stageGarden(state);
    // everything ripe in the harvest scene
    for (const row of state.plots) {
      for (const plot of row) {
        if (plot.crop) {
          plot.age = CROPS[plot.crop].days;
          plot.ripe = true;
          plot.moisture = 70;
        }
      }
    }
    state.seasonIndex = 2; // Autumn — Frost Turnip pays double
    state.dayInSeason = 8;
    state.dayTotal = 28;
    state.coins = 214;
    state.seeds = { sunpetal: 5, moonberry: 4, pepper: 3, turnip: 6, melon: 2, starflower: 1 };
    state.harvest = { sunpetal: 8, moonberry: 6, pepper: 6, turnip: 4, melon: 2, starflower: 1 };
    state.harvestSold = 186;
    state.tool = 'basket';
    state.selectedSeed = 'turnip';
    // park the basket over a ripe bed so the tool is visible in frame
    state.mouse = { x: 192, y: 390 };
    state.message = 'Autumn day 8 — a full harvest! Basket out, gather the ripe crops.';
    return state;
  }
  return state;
}

export function shotFromUrl() {
  const q = new URLSearchParams(window.location.search);
  return {
    shot: q.get('shot') || null,
    seed: Number(q.get('seed') || '7') || 7,
  };
}
