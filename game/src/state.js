// The garden's whole state: one plain object the loop, the renderer and the
// screenshot stager all read, and the only thing a saved game would need.
import {
  CROPS, PLOT_COUNT, SEASONS, START_COINS, START_SEEDS, WEATHERS, YEAR_DAYS,
  seasonIndexOfDay,
} from './config.js';
import { createSeededRandom } from './random.js';

/** An empty plot: no crop, dry tilled soil. */
export function emptyPlot() {
  return { cropId: null, growth: 0, moisture: 35, wateredToday: false };
}

/** A fresh garden on day one of spring, with the starting coins and seeds. */
export function createGardenState(seed) {
  const rng = createSeededRandom(seed);
  const state = {
    seed,
    day: 1,
    coins: START_COINS,
    totalEarned: 0,
    seeds: { ...START_SEEDS },
    basket: {},
    plots: Array.from({ length: PLOT_COUNT }, () => emptyPlot()),
    weatherToday: WEATHERS[0],
    weatherTomorrow: WEATHERS[0],
    yearOver: false,
    drops: [],
    toasts: [],
  };
  for (const crop of CROPS) state.basket[crop.id] = 0;
  state.weatherToday = pickWeather(rng);
  state.weatherTomorrow = pickWeather(rng);
  return state;
}

/** Roll one day's weather from the weighted table. */
export function pickWeather(rng) {
  return rng.weighted(WEATHERS);
}

/** The season object of the state's current day. */
export function currentSeason(state) {
  return SEASONS[seasonIndexOfDay(state.day)];
}

/** How many coins the basket would sell for right now. */
export function basketValue(state) {
  let total = 0;
  for (const crop of CROPS) total += (state.basket[crop.id] || 0) * crop.sellPrice;
  return total;
}

/** How many harvested items sit in the basket. */
export function basketCount(state) {
  return CROPS.reduce((sum, crop) => sum + (state.basket[crop.id] || 0), 0);
}

/** A short message shown at the bottom of the screen for a few seconds. */
export function pushToast(state, text) {
  state.toasts.push({ text, left: 3.2 });
  if (state.toasts.length > 3) state.toasts.shift();
}

/** Tick the transient bits (toasts, water drops) forward by dt seconds. */
export function tickTransient(state, dt) {
  for (const toast of state.toasts) toast.left -= dt;
  state.toasts = state.toasts.filter((toast) => toast.left > 0);
  for (const drop of state.drops) {
    drop.x += drop.vx * dt;
    drop.y += drop.vy * dt;
    drop.vy += 520 * dt;
    drop.left -= dt;
  }
  state.drops = state.drops.filter((drop) => drop.left > 0 && drop.y < 660);
}

/** The rating of a finished year, from the coins earned in total. */
export function yearRating(state) {
  if (state.totalEarned >= 600) return { stars: 3, label: 'Panen Raya!' };
  if (state.totalEarned >= 350) return { stars: 2, label: 'Kebun Subur!' };
  if (state.totalEarned >= 150) return { stars: 1, label: 'Tumbuh Terus!' };
  return { stars: 0, label: 'Musim Depan Pasti Lebih Baik' };
}

/** True once the last day of winter has ended. */
export function isYearOver(state) {
  return state.day > YEAR_DAYS;
}
