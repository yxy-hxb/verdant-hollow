// Verdant Hollow — the garden simulation: planting, watering, harvesting
// and the end of a day. This is the whole rules engine; rendering only
// draws what these functions leave behind.

import {
  CROPS, DAYS_PER_SEASON, DRY_PER_DAY, RAIN_ADD, RAIN_CHANCE,
  SEASONS, WATER_ADD,
} from './config.js';
import { makeRng } from './random.js';
import { setMessage } from './state.js';

export function season(state) {
  return SEASONS[state.seasonIndex];
}

export function isSeasonFavourite(state, cropId) {
  return season(state).fav === cropId;
}

// A crop's sell price doubles when it is the season's favourite: the
// choice between planting now and waiting for the season is the game.
export function sellPrice(state, cropId) {
  const base = CROPS[cropId].sell;
  return isSeasonFavourite(state, cropId) ? base * 2 : base;
}

export function plotAt(state, col, row) {
  if (col < 0 || row < 0 || row >= state.plots.length) return null;
  if (col >= state.plots[row].length) return null;
  return state.plots[row][col];
}

export function plantSeed(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return false;
  if (plot.crop) { setMessage(state, 'That bed is already planted.'); return false; }
  const seed = state.selectedSeed;
  if ((state.seeds[seed] || 0) <= 0) {
    setMessage(state, `No ${CROPS[seed].name} seeds left — buy more from the seed shop.`);
    return false;
  }
  state.seeds[seed]--;
  plot.crop = seed;
  plot.age = 0;
  plot.ripe = false;
  plot.moisture = Math.max(plot.moisture, 20);
  state.totalPlanted++;
  setMessage(state, `Planted ${CROPS[seed].name}. Keep it watered!`);
  return true;
}

export function waterPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return false;
  plot.moisture = Math.min(100, plot.moisture + WATER_ADD);
  // a few droplets for the watering animation, spawned by the renderer
  for (let i = 0; i < 6; i++) {
    state.drops.push({
      x: col * 96 + 48 + (Math.random() - 0.5) * 56,
      y: row * 96 + 150 - 8,
      vy: 2 + Math.random() * 2,
      life: 22,
    });
  }
  if (plot.crop && !plot.ripe) setMessage(state, `${CROPS[plot.crop].name} watered — it will grow tonight.`);
  else if (!plot.crop) setMessage(state, 'Soil watered. Plant a seed here and it will drink.');
  else setMessage(state, `${CROPS[plot.crop].name} is ripe — harvest it with the basket!`);
  return true;
}

export function harvestPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot || !plot.crop || !plot.ripe) return false;
  const crop = CROPS[plot.crop];
  const units = crop.yield;
  const coins = units * sellPrice(state, plot.crop);
  state.harvest[plot.crop] = (state.harvest[plot.crop] || 0) + units;
  state.coins += coins;
  state.harvestSold += coins;
  state.totalHarvested += units;
  for (let i = 0; i < 10; i++) {
    state.puffs.push({
      x: col * 96 + 48 + (Math.random() - 0.5) * 64,
      y: row * 96 + 150 + 30 + (Math.random() - 0.5) * 40,
      life: 30 + Math.random() * 10,
      max: 40,
    });
  }
  const fav = isSeasonFavourite(state, plot.crop) ? ' — season favourite, double price!' : '';
  setMessage(state, `Harvested ${units} ${crop.name} for ${coins} coins${fav}`);
  plot.crop = null;
  plot.age = 0;
  plot.ripe = false;
  plot.moisture = Math.max(0, plot.moisture - 10);
  return true;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.price) {
    setMessage(state, `Not enough coins for ${crop.name} seeds (${crop.price}c).`);
    return false;
  }
  state.coins -= crop.price;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  setMessage(state, `Bought 1 ${crop.name} seed for ${crop.price} coins.`);
  return true;
}

// Growth happens overnight: a crop ages one day only if its soil was wet
// enough. Moisture carries between days, so watering today pays tomorrow.
export function advanceDay(state, rng) {
  const lines = [];
  const rainy = rng() < RAIN_CHANCE;
  state.weather = rainy ? 'rain' : 'sunny';
  let grew = 0;
  let ripened = 0;
  for (const row of state.plots) {
    for (const plot of row) {
      if (rainy) plot.moisture = Math.min(100, plot.moisture + RAIN_ADD);
      else plot.moisture = Math.max(0, plot.moisture - DRY_PER_DAY);
      if (!plot.crop || plot.ripe) continue;
      const crop = CROPS[plot.crop];
      if (plot.moisture >= crop.thirst) {
        plot.age++;
        grew++;
        if (plot.age >= crop.days) {
          plot.ripe = true;
          plot.sparkle = 1;
          ripened++;
        }
      }
    }
  }
  state.dayTotal++;
  state.dayInSeason++;
  if (state.dayInSeason > DAYS_PER_SEASON) {
    state.dayInSeason = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    lines.push(`A new season begins: ${season(state).name}! ${CROPS[season(state).fav].name} now pays double.`);
  }
  if (rainy) lines.push('Rain fell overnight — every bed drank.');
  else if (grew === 0) lines.push('A dry night: nothing grew. Water your beds!');
  else lines.push(`${grew} crop${grew > 1 ? 's' : ''} grew overnight.`);
  if (ripened > 0) lines.push(`${ripened} crop${ripened > 1 ? 's are' : ' is'} ripe — harvest with the basket!`);
  state.dayLog = lines;
  setMessage(state, lines.join(' '));
  return lines;
}

export function makeDayRng(state) {
  // One deterministic stream per day so replays match.
  return makeRng(0x9e3779b9 ^ (state.dayTotal * 2654435761));
}
