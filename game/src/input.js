// Mouse and keyboard for the garden: where the pointer is, which plot it
// hovers, and what a click means for the tool in hand. Hit-testing uses the
// same rectangles the renderer draws, so a click never misses its button.
import { CROPS, endDayButtonRect, seedCardRect, sellButtonRect, toolButtonRect } from './config.js';
import { plotRect } from './garden.js';
import { pointInRect } from './render.js';

/** Tools the player can hold: the can, the hand, the shovel, or one seed. */
export const TOOL_CAN = 'can';
export const TOOL_HAND = 'hand';
export const TOOL_SHOVEL = 'shovel';

/** Wire the canvas and the keyboard to the game's actions. */
export function createGardenInput(canvas, ui, actions) {
  const rectOf = () => canvas.getBoundingClientRect();

  function toCanvas(event) {
    const rect = rectOf();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function plotAt(x, y) {
    for (let index = 0; index < 12; index += 1) {
      if (pointInRect(x, y, plotRect(index))) return index;
    }
    return -1;
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toCanvas(event);
    ui.mouse.x = point.x;
    ui.mouse.y = point.y;
    ui.mouse.inside = true;
    ui.hoverPlot = plotAt(point.x, point.y);
  });

  canvas.addEventListener('mouseleave', () => {
    ui.mouse.inside = false;
    ui.hoverPlot = -1;
  });

  canvas.addEventListener('mousedown', (event) => {
    const point = toCanvas(event);
    ui.mouse.x = point.x;
    ui.mouse.y = point.y;
    ui.mouse.inside = true;
    actions.click(point.x, point.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '6') {
      const crop = CROPS[Number(key) - 1];
      if (crop) actions.selectTool(`seed:${crop.id}`);
    } else if (key === 'w') actions.selectTool(TOOL_CAN);
    else if (key === 'h') actions.selectTool(TOOL_HAND);
    else if (key === 'x') actions.selectTool(TOOL_SHOVEL);
    else if (key === 'b') actions.buySelectedSeed();
    else if (key === ' ') { event.preventDefault(); actions.confirm(); }
    else if (key === 'enter') actions.confirm();
    else if (key === 'r') actions.restart();
    else if (key === 'm') actions.toggleMute();
  });

  return { plotAt };
}

/** Decide what a click at (x, y) does, in the order the eye reads the screen. */
export function handleGardenClick(state, ui, actions, x, y) {
  if (ui.screen === 'title') {
    actions.start();
    return;
  }
  if (ui.screen === 'over') return;
  if (pointInRect(x, y, endDayButtonRect())) {
    actions.endDay();
    return;
  }
  if (pointInRect(x, y, sellButtonRect())) {
    actions.sell();
    return;
  }
  for (const tool of [TOOL_CAN, TOOL_HAND, TOOL_SHOVEL]) {
    if (pointInRect(x, y, toolButtonRect(tool))) {
      actions.selectTool(tool);
      return;
    }
  }
  for (let index = 0; index < CROPS.length; index += 1) {
    const card = seedCardRect(index);
    if (!pointInRect(x, y, card)) continue;
    const buyX = card.x + card.width - 16;
    const buyY = card.y + 16;
    const nearBuy = Math.hypot(x - buyX, y - buyY) <= 16;
    if (nearBuy) actions.buySeed(CROPS[index].id);
    else actions.selectTool(`seed:${CROPS[index].id}`);
    return;
  }
  const plotIndex = (() => {
    for (let i = 0; i < 12; i += 1) {
      if (pointInRect(x, y, plotRect(i))) return i;
    }
    return -1;
  })();
  if (plotIndex >= 0) actions.plot(plotIndex);
}
