// The rules of working a plot: plant, water, grow overnight, harvest, clear,
// buy seed and sell the basket. Every rule the player feels lives here.
import {
  CROPS, FAVOURED_GROWTH_BONUS, GROWTH_DRY, GROWTH_WET, MOISTURE_AFTER_WATERING,
  MOISTURE_GROWTH_FLOOR, MOISTURE_LOSS_PER_DAY, PLOT_GAP_X, PLOT_GAP_Y, PLOT_HEIGHT,
  PLOT_ORIGIN_X, PLOT_ORIGIN_Y, PLOT_WIDTH, cropById, seasonIndexOfDay,
} from './config.js';
import { basketValue, currentSeason, emptyPlot, isYearOver, pickWeather, pushToast } from './state.js';
import { createSeededRandom } from './random.js';

/** The growth stage (0 seed, 1 sprout, 2 leafy, 3 flowering, 4 ripe) of a plot. */
export function plotStage(plot) {
  if (!plot.cropId) return -1;
  return Math.min(4, Math.floor(plot.growth * 5));
}

/** True when a plot's crop is ripe and ready to pick. */
export function isMature(plot) {
  return plot.cropId !== null && plot.growth >= 1;
}

/** How fast one crop grows in one day on this plot, in this season. */
export function growthPerDay(crop, plot, state) {
  const wet = plot.moisture >= MOISTURE_GROWTH_FLOOR;
  const base = (wet ? GROWTH_WET : GROWTH_DRY) / crop.daysToGrow;
  const favoured = crop.favouredSeason === seasonIndexOfDay(state.day);
  return favoured ? base * FAVOURED_GROWTH_BONUS : base;
}

/** Plant one seed of `cropId` in an empty plot. Returns true when it worked. */
export function plantSeed(state, plotIndex, cropId) {
  const plot = state.plots[plotIndex];
  const crop = cropById(cropId);
  if (!plot || !crop || plot.cropId || (state.seeds[cropId] || 0) <= 0) return false;
  state.seeds[cropId] -= 1;
  state.plots[plotIndex] = { cropId, growth: 0, moisture: 60, wateredToday: false };
  pushToast(state, `${crop.name} ditanam. Siram supaya cepat tumbuh!`);
  return true;
}

/** Soak a plot with the watering can: moisture full, drops fly, growth assured. */
export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.cropId) return false;
  plot.moisture = MOISTURE_AFTER_WATERING;
  plot.wateredToday = true;
  const centre = plotCentre(plotIndex);
  for (let i = 0; i < 10; i += 1) {
    state.drops.push({
      x: centre.x - 30 + i * 7, y: centre.y - 70,
      vx: -14 + i * 4, vy: 30 + i * 6, left: 0.9,
    });
  }
  return true;
}

/** Pick a ripe crop into the basket; a favoured-season crop yields one extra. */
export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !isMature(plot)) return 0;
  const crop = cropById(plot.cropId);
  const favoured = crop.favouredSeason === seasonIndexOfDay(state.day);
  const yieldCount = crop.baseYield + (favoured ? 1 : 0);
  state.basket[crop.id] = (state.basket[crop.id] || 0) + yieldCount;
  state.plots[plotIndex] = emptyPlot();
  pushToast(state, favoured
    ? `Panen ${crop.name} +${yieldCount}! Bonus musim ${currentSeason(state).name}.`
    : `Panen ${crop.name} +${yieldCount}.`);
  return yieldCount;
}

/** Pull a crop out and leave the plot tilled and empty. */
export function clearPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.cropId) return false;
  state.plots[plotIndex] = emptyPlot();
  pushToast(state, 'Bedengan dibersihkan, siap ditanam lagi.');
  return true;
}

/** Buy one seed of the selected crop when the coins cover it. */
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop || state.coins < crop.seedPrice) return false;
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  pushToast(state, `Beli 1 benih ${crop.name} (${crop.seedPrice} koin).`);
  return true;
}

/** Sell the whole basket at the crops' prices; the coins land at once. */
export function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) return 0;
  state.coins += value;
  state.totalEarned += value;
  for (const crop of CROPS) state.basket[crop.id] = 0;
  pushToast(state, `Panen terjual! +${value} koin.`);
  return value;
}

/** The pixel centre of a plot, for water drops and hover rings. */
export function plotCentre(plotIndex) {
  const col = plotIndex % 4;
  const row = Math.floor(plotIndex / 4);
  return {
    x: PLOT_ORIGIN_X + col * (PLOT_WIDTH + PLOT_GAP_X) + PLOT_WIDTH / 2,
    y: PLOT_ORIGIN_Y + row * (PLOT_HEIGHT + PLOT_GAP_Y) + PLOT_HEIGHT / 2,
  };
}

/** The pixel rectangle of a plot, shared by the renderer and the input. */
export function plotRect(plotIndex) {
  const col = plotIndex % 4;
  const row = Math.floor(plotIndex / 4);
  return {
    x: PLOT_ORIGIN_X + col * (PLOT_WIDTH + PLOT_GAP_X),
    y: PLOT_ORIGIN_Y + row * (PLOT_HEIGHT + PLOT_GAP_Y),
    width: PLOT_WIDTH,
    height: PLOT_HEIGHT,
  };
}

/** End the day: crops grow, soil dries (or rain soaks it), tomorrow arrives. */
export function advanceDay(state) {
  if (isYearOver(state)) return false;
  const rng = createSeededRandom(state.seed * 31 + state.day * 7919);
  const rained = state.weatherToday.watersSoil;
  for (const plot of state.plots) {
    if (!plot.cropId) continue;
    if (rained) plot.moisture = MOISTURE_AFTER_WATERING;
    const crop = cropById(plot.cropId);
    plot.growth = Math.min(1, plot.growth + growthPerDay(crop, plot, state));
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_LOSS_PER_DAY);
    plot.wateredToday = false;
  }
  state.day += 1;
  state.weatherToday = state.weatherTomorrow;
  state.weatherTomorrow = pickWeather(rng);
  if (rained) pushToast(state, 'Hujan semalam menyiram semua bedengan!');
  if (isYearOver(state)) state.yearOver = true;
  return true;
}

/** The number of plots currently holding a crop. */
export function plantedCount(state) {
  return state.plots.filter((plot) => plot.cropId).length;
}

/** The number of ripe plots waiting to be picked. */
export function ripeCount(state) {
  return state.plots.filter((plot) => isMature(plot)).length;
}
