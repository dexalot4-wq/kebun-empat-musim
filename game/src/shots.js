// The four screenshot scenes behind ?shot=plant|grow|harvest|winter.
// Each one composes a real game state — the same state a player reaches by
// planting, watering and ending days — then the renderer paints it, so every
// screenshot is the game's own code at work, never a mock-up.
import { CROPS, WEATHERS, cropById } from './config.js';
import { createGardenState } from './state.js';

/** Put one crop in a plot at a growth fraction and a moisture level. */
function setPlot(state, index, cropId, growth, moisture) {
  state.plots[index] = { cropId, growth, moisture, wateredToday: moisture >= 95 };
}

/** Give the basket some of a crop. */
function setBasket(state, cropId, count) {
  state.basket[cropId] = count;
}

/** Stage the named scene on a fresh state and return the screen to paint. */
export function stageShot(name, seed) {
  const state = createGardenState(seed);
  const ui = { tool: 'can', mouse: { x: 470, y: 300, inside: true }, screen: 'play' };
  if (name === 'grow') stageGrow(state, ui);
  else if (name === 'harvest') stageHarvest(state, ui);
  else if (name === 'winter') stageWinter(state, ui);
  else stagePlant(state, ui);
  return { state, ui };
}

/** Day 1, spring: seeds just pressed in, two beds freshly watered. */
function stagePlant(state, ui) {
  state.day = 1;
  state.weatherToday = WEATHERS[0];
  state.weatherTomorrow = WEATHERS[2];
  setPlot(state, 0, 'tomat', 0.05, 100);
  setPlot(state, 1, 'wortel', 0.08, 100);
  setPlot(state, 4, 'jagung', 0.02, 60);
  setPlot(state, 5, 'stroberi', 0.06, 60);
  setPlot(state, 8, 'labu', 0.04, 35);
  ui.tool = 'can';
  ui.mouse = { x: 380, y: 250, inside: true };
}

/** Day 6, spring: beds at every stage from sprout to flowering. */
function stageGrow(state, ui) {
  state.day = 6;
  state.coins = 86;
  state.totalEarned = 46;
  state.weatherToday = WEATHERS[0];
  state.weatherTomorrow = WEATHERS[1];
  state.seeds = { tomat: 2, wortel: 4, jagung: 1, stroberi: 2, labu: 1, cabai: 2 };
  setPlot(state, 0, 'tomat', 0.85, 70);
  setPlot(state, 1, 'wortel', 1, 55);
  setPlot(state, 2, 'jagung', 0.45, 90);
  setPlot(state, 3, 'cabai', 0.3, 40);
  setPlot(state, 4, 'stroberi', 0.62, 100);
  setPlot(state, 5, 'tomat', 0.2, 65);
  setPlot(state, 6, 'labu', 0.35, 80);
  setPlot(state, 8, 'wortel', 0.55, 45);
  setBasket(state, 'wortel', 2);
  ui.tool = 'seed:tomat';
  ui.mouse = { x: 600, y: 260, inside: true };
}

/** Day 24, autumn: ripe beds everywhere, a full basket, coins to spend. */
function stageHarvest(state, ui) {
  state.day = 24;
  state.coins = 214;
  state.totalEarned = 318;
  state.weatherToday = WEATHERS[1];
  state.weatherTomorrow = WEATHERS[0];
  state.seeds = { tomat: 1, wortel: 2, jagung: 3, stroberi: 1, labu: 2, cabai: 1 };
  setPlot(state, 0, 'labu', 1, 60);
  setPlot(state, 1, 'tomat', 1, 45);
  setPlot(state, 2, 'jagung', 0.7, 85);
  setPlot(state, 3, 'cabai', 1, 50);
  setPlot(state, 4, 'stroberi', 0.9, 95);
  setPlot(state, 5, 'wortel', 1, 40);
  setPlot(state, 6, 'labu', 0.55, 70);
  setPlot(state, 7, 'tomat', 0.35, 65);
  setPlot(state, 8, 'cabai', 0.75, 55);
  setPlot(state, 9, 'jagung', 1, 48);
  setBasket(state, 'tomat', 4);
  setBasket(state, 'wortel', 6);
  setBasket(state, 'cabai', 2);
  ui.tool = 'hand';
  ui.mouse = { x: 160, y: 190, inside: true };
}

/** Day 33, winter: snow on the grass, hardy crops, a rich harvest behind. */
function stageWinter(state, ui) {
  state.day = 33;
  state.coins = 480;
  state.totalEarned = 512;
  state.weatherToday = WEATHERS[1];
  state.weatherTomorrow = WEATHERS[0];
  state.seeds = { tomat: 0, wortel: 5, jagung: 0, stroberi: 1, labu: 2, cabai: 0 };
  setPlot(state, 0, 'wortel', 1, 50);
  setPlot(state, 1, 'wortel', 0.8, 60);
  setPlot(state, 2, 'labu', 0.9, 45);
  setPlot(state, 4, 'wortel', 0.5, 70);
  setPlot(state, 5, 'labu', 0.6, 55);
  setPlot(state, 6, 'wortel', 0.3, 80);
  setPlot(state, 9, 'stroberi', 0.75, 65);
  setBasket(state, 'wortel', 8);
  setBasket(state, 'labu', 3);
  ui.tool = 'can';
  ui.mouse = { x: 380, y: 420, inside: true };
}

/** One line about the staged scene, for the screenshot log. */
export function shotStats(state) {
  const planted = state.plots.filter((plot) => plot.cropId).length;
  const ripe = state.plots.filter((plot) => plot.cropId && plot.growth >= 1).length;
  const crops = [...new Set(state.plots.map((plot) => plot.cropId).filter(Boolean))];
  return JSON.stringify({
    day: state.day,
    planted,
    ripe,
    crops: crops.map((id) => cropById(id).short),
    coins: state.coins,
    basket: CROPS.reduce((sum, crop) => sum + (state.basket[crop.id] || 0), 0),
  });
}
