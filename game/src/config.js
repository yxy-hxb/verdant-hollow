// Verdant Hollow — crop, season and layout definitions.
// Every number here is a design decision: crops pay off on different
// schedules, and each season rewards a different crop, so the player must
// choose between planting now and waiting for the season's favourite.

export const TILE = 96; // pixels per garden plot
export const COLS = 6;
export const ROWS = 4;
export const GARDEN_X = 48;
export const GARDEN_Y = 150;
export const VIEW_W = 1280;
export const VIEW_H = 720;

// One season lasts this many days; the year cycles Spring -> Summer ->
// Autumn -> Winter -> Spring.
export const DAYS_PER_SEASON = 10;

export const SEASONS = [
  { id: 'spring', name: 'Spring', colour: '#8ec97a', sky: '#f6ecd2', fav: 'sunpetal' },
  { id: 'summer', name: 'Summer', colour: '#e8b64c', sky: '#f9e8c0', fav: 'pepper' },
  { id: 'autumn', name: 'Autumn', colour: '#d97b4f', sky: '#f3ddc2', fav: 'turnip' },
  { id: 'winter', name: 'Winter', colour: '#9db8d6', sky: '#e9eef2', fav: 'moonberry' },
];

// days: days of watered growth to maturity. yield: units harvested.
// price: coins per seed. sell: coins per harvested unit.
// thirst: moisture a plot needs each day for the crop to grow that day.
// A crop only grows on a day its soil is wet enough; moisture carries
// between days, so watering ahead is a real strategy.
export const CROPS = {
  sunpetal: {
    id: 'sunpetal', name: 'Sunpetal', icon: '☀', days: 2, yield: 2,
    price: 4, sell: 5, thirst: 30, colour: '#f2c14e', leaf: '#5da24a',
    blurb: 'Quick bloom, quick coins.',
  },
  moonberry: {
    id: 'moonberry', name: 'Moonberry', icon: '●', days: 3, yield: 3,
    price: 7, sell: 6, thirst: 35, colour: '#7d6fc0', leaf: '#4a7a5c',
    blurb: 'Loves the cold dark.',
  },
  pepper: {
    id: 'pepper', name: 'Ember Pepper', icon: '🌶', days: 4, yield: 3,
    price: 10, sell: 10, thirst: 45, colour: '#d84a2f', leaf: '#3f7d3a',
    blurb: 'Hot days make it hotter.',
  },
  turnip: {
    id: 'turnip', name: 'Frost Turnip', icon: '○', days: 5, yield: 4,
    price: 12, sell: 11, thirst: 40, colour: '#e8e0f0', leaf: '#6b9e52',
    blurb: 'Slow, steady, frost-proof.',
  },
  melon: {
    id: 'melon', name: 'Gold Melon', icon: '◉', days: 6, yield: 2,
    price: 18, sell: 26, thirst: 55, colour: '#e8a13c', leaf: '#2f7a3e',
    blurb: 'One fat prize per vine.',
  },
  starflower: {
    id: 'starflower', name: 'Starflower', icon: '✦', days: 7, yield: 1,
    price: 25, sell: 60, thirst: 50, colour: '#e8e6ff', leaf: '#4a6fa0',
    blurb: 'A week of care, one star.',
  },
};

export const CROP_ORDER = ['sunpetal', 'moonberry', 'pepper', 'turnip', 'melon', 'starflower'];

// Tools the player carries. The watering can is the default tool and is
// always drawn in the gardener's hand at the cursor.
export const TOOLS = {
  can: { id: 'can', name: 'Watering Can', key: '1', hint: 'Click a bed to water it' },
  trowel: { id: 'trowel', name: 'Trowel', key: '2', hint: 'Click a bed to plant the chosen seed' },
  basket: { id: 'basket', name: 'Basket', key: '3', hint: 'Click a ripe crop to harvest it' },
};
export const TOOL_ORDER = ['can', 'trowel', 'basket'];

export const START_COINS = 40;
export const START_SEEDS = { sunpetal: 4, moonberry: 2, pepper: 0, turnip: 0, melon: 0, starflower: 0 };

// Moisture 0..100. Watering adds this much; each day every plot dries by
// this much (rainy days skip the drying and add a little instead).
export const WATER_ADD = 55;
export const DRY_PER_DAY = 30;
export const RAIN_ADD = 25;
export const RAIN_CHANCE = 0.25;
