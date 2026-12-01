// Kebun Empat Musim: every number the garden runs on.
// Crops, seasons, weather and the tuning of one day live here and nowhere else,
// so balancing the game means editing this file alone.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;
export const PLOTS_PER_ROW = 4;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOTS_PER_ROW * PLOT_ROWS;
export const DAYS_PER_SEASON = 10;
export const SEASON_COUNT = 4;
export const YEAR_DAYS = DAYS_PER_SEASON * SEASON_COUNT;
export const COIN_GOAL = 600;
export const START_COINS = 40;

/** The garden grid on the 1280x800 canvas: where every plot sits. */
export const PLOT_ORIGIN_X = 52;
export const PLOT_ORIGIN_Y = 108;
export const PLOT_WIDTH = 192;
export const PLOT_HEIGHT = 148;
export const PLOT_GAP_X = 20;
export const PLOT_GAP_Y = 20;

/** The interface chrome around the garden, on the same 1280x800 canvas. */
export const TOPBAR_HEIGHT = 64;
export const BOTTOMBAR_Y = 664;
export const RIGHTPANEL_X = 896;
export const RIGHTPANEL_WIDTH = 360;

/** One seed card in the bottom bar (six across, left to right). */
export function seedCardRect(index) {
  return { x: 24 + index * 132, y: 672, width: 124, height: 112 };
}

/** The basket panel and its sell button, at the bottom right. */
export function basketPanelRect() {
  return { x: 836, y: 672, width: 420, height: 112 };
}
export function sellButtonRect() {
  return { x: 1072, y: 736, width: 168, height: 40 };
}

/** The three tool buttons in the strip under the beds. */
export function toolButtonRect(tool) {
  const order = { can: 0, hand: 1, shovel: 2 };
  return { x: 216 + (order[tool] ?? 0) * 84, y: 600, width: 76, height: 52 };
}

/** The end-day button in the top bar. */
export function endDayButtonRect() {
  return { x: 1096, y: 10, width: 160, height: 44 };
}

/** The gardener stands here, at the left of the tool strip. */
export function gardenerSpot() {
  return { x: 118, y: 652 };
}

/** One crop: its name, look, schedule, prices and the season that rewards it. */
export const CROPS = [
  {
    id: 'tomat', name: 'Tomat Senja', short: 'Tomat',
    leaf: '#2f7d32', stem: '#1e5c22', flower: '#ffd94d', fruit: '#e23b2e',
    daysToGrow: 3, seedPrice: 6, sellPrice: 14, baseYield: 2, favouredSeason: 1,
    blurb: 'Cepat panen, suka panas.',
  },
  {
    id: 'wortel', name: 'Wortel Emas', short: 'Wortel',
    leaf: '#3f9142', stem: '#2c6e31', flower: '#ffffff', fruit: '#f28c1e',
    daysToGrow: 2, seedPrice: 4, sellPrice: 9, baseYield: 2, favouredSeason: 3,
    blurb: 'Tumbuh cepat di musim dingin.',
  },
  {
    id: 'jagung', name: 'Jagung Bintang', short: 'Jagung',
    leaf: '#4c9a2a', stem: '#3c7a20', flower: '#ffe9a8', fruit: '#f7c948',
    daysToGrow: 4, seedPrice: 7, sellPrice: 17, baseYield: 2, favouredSeason: 0,
    blurb: 'Tinggi menjulang di musim semi.',
  },
  {
    id: 'stroberi', name: 'Stroberi Embun', short: 'Stroberi',
    leaf: '#2e7d32', stem: '#1e5c22', flower: '#ffffff', fruit: '#d81b60',
    daysToGrow: 3, seedPrice: 8, sellPrice: 16, baseYield: 2, favouredSeason: 0,
    blurb: 'Manis dan cepat berbuah.',
  },
  {
    id: 'cabai', name: 'Cabai Pelangi', short: 'Cabai',
    leaf: '#33691e', stem: '#234d12', flower: '#fff176', fruit: '#c62828',
    daysToGrow: 4, seedPrice: 8, sellPrice: 20, baseYield: 2, favouredSeason: 1,
    blurb: 'Pedasnya naik di musim panas.',
  },
  {
    id: 'labu', name: 'Labu Bulan', short: 'Labu',
    leaf: '#558b2f', stem: '#33691e', flower: '#ffb300', fruit: '#ef6c00',
    daysToGrow: 5, seedPrice: 10, sellPrice: 30, baseYield: 1, favouredSeason: 2,
    blurb: 'Besar dan berat, raja musim gugur.',
  },
];

/** The four seasons, in year order, each ten days long. */
export const SEASONS = [
  {
    id: 'semi', name: 'Musim Semi', skyTop: '#bfe8c9', skyBottom: '#eef7e6',
    grass: '#7cbf5a', grassDark: '#5da244', accent: '#43a047',
    bonus: 'Jagung & Stroberi tumbuh 50% lebih cepat',
  },
  {
    id: 'panas', name: 'Musim Panas', skyTop: '#a8dcf0', skyBottom: '#fdf3cf',
    grass: '#8fce62', grassDark: '#6db04a', accent: '#f9a825',
    bonus: 'Tomat & Cabai tumbuh 50% lebih cepat',
  },
  {
    id: 'gugur', name: 'Musim Gugur', skyTop: '#f6cf9a', skyBottom: '#fbeed3',
    grass: '#c9a44a', grassDark: '#a9853a', accent: '#ef6c00',
    bonus: 'Labu tumbuh 50% lebih cepat',
  },
  {
    id: 'dingin', name: 'Musim Dingin', skyTop: '#c3d9ec', skyBottom: '#eef4fa',
    grass: '#dfe9ee', grassDark: '#c2d3dd', accent: '#5c9dc8',
    bonus: 'Wortel tumbuh 50% lebih cepat',
  },
];

/** Weather for a day: its label, its chance and what it does to the soil. */
export const WEATHERS = [
  { id: 'cerah', label: 'Cerah', chance: 0.6, watersSoil: false },
  { id: 'berawan', label: 'Berawan', chance: 0.25, watersSoil: false },
  { id: 'hujan', label: 'Hujan', chance: 0.15, watersSoil: true },
];

/** A day's growth: watered soil grows full speed, dry soil less than half. */
export const GROWTH_WET = 1;
export const GROWTH_DRY = 0.45;
export const MOISTURE_AFTER_WATERING = 100;
export const MOISTURE_LOSS_PER_DAY = 30;
export const MOISTURE_GROWTH_FLOOR = 40;
export const FAVOURED_GROWTH_BONUS = 1.5;

/** Starting seeds: enough to fill a few beds on day one, not the whole garden. */
export const START_SEEDS = { tomat: 3, wortel: 3, jagung: 2, stroberi: 2, labu: 1, cabai: 1 };

/** Find a crop by id; every lookup in the game goes through here. */
export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? null;
}

/** The season index (0-3) of a day number (1-40). */
export function seasonIndexOfDay(day) {
  return Math.min(SEASON_COUNT - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

/** The day inside its season (1-10). */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
