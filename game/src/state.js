// Verdant Hollow — the game state: one object that holds everything the
// player owns and everything growing. Rendering and input only read and
// mutate this through the helpers in garden.js, never directly.

import { COLS, ROWS, START_COINS, START_SEEDS } from './config.js';

export function emptyPlot() {
  return { crop: null, age: 0, moisture: 0, ripe: false, sparkle: 0 };
}

export function newGameState() {
  const plots = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) row.push(emptyPlot());
    plots.push(row);
  }
  return {
    plots,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: {}, // crop id -> units gathered this game
    harvestSold: 0, // coins earned from selling, for the end-of-day line
    seasonIndex: 0, // 0 Spring, 1 Summer, 2 Autumn, 3 Winter
    dayInSeason: 1, // 1..DAYS_PER_SEASON
    dayTotal: 1,
    weather: 'sunny', // 'sunny' | 'rain'
    tool: 'can',
    selectedSeed: 'sunpetal',
    message: 'Welcome to Verdant Hollow! Plant a seed, water it, harvest it.',
    messageTimer: 0,
    dayLog: [], // short lines shown on the day summary
    totalPlanted: 0,
    totalHarvested: 0,
    over: false,
    // transient animation state (never saved, never in the dossier)
    drops: [], // falling water droplets {x, y, vy}
    puffs: [], // harvest sparkles {x, y, life}
    hover: null, // {col, row} of the plot under the cursor
  };
}

export function seasonOf(state) {
  return state.seasonIndex;
}

export function dayLabel(state) {
  return `Day ${state.dayTotal}`;
}

export function countRipe(state) {
  let n = 0;
  for (const row of state.plots) for (const p of row) if (p.ripe) n++;
  return n;
}

export function countGrowing(state) {
  let n = 0;
  for (const row of state.plots) for (const p of row) if (p.crop && !p.ripe) n++;
  return n;
}

export function setMessage(state, text) {
  state.message = text;
  state.messageTimer = 240; // frames the toast stays bright
}
