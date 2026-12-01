// Everything the player sees, painted on one canvas: sky and grass by season,
// the beds with their crops, the gardener with his watering can, the season
// calendar, the seed and harvest inventory, and the title and year-end screens.
import {
  CANVAS_HEIGHT, CANVAS_WIDTH, CROPS, PLOT_HEIGHT, PLOT_WIDTH, TOPBAR_HEIGHT,
  basketPanelRect, cropById, dayInSeason, endDayButtonRect, gardenerSpot,
  seasonIndexOfDay, sellButtonRect, seedCardRect, toolButtonRect,
} from './config.js';
import { basketCount, basketValue, currentSeason, yearRating } from './state.js';
import { daysLeftInSeason, forecastText, seasonCalendar } from './seasons.js';
import { isMature, plotStage } from './garden.js';
import { drawCrop } from './plants.js';

/** A rounded rectangle path, ready to fill or stroke. */
export function roundRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/** True when a point sits inside a rectangle. */
export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

/** The renderer: one draw(state, ui, time) paints the whole game. */
export function createGardenRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  function draw(state, ui, time) {
    const season = currentSeason(state);
    drawSky(ctx, season, state, time);
    drawTopBar(ctx, state, ui, time);
    drawPlots(ctx, state, ui, time);
    drawToolStrip(ctx, state, ui, time);
    drawRightPanel(ctx, state, ui, time);
    drawBottomBar(ctx, state, ui, time);
    drawDrops(ctx, state);
    drawToasts(ctx, state);
    drawToolCursor(ctx, ui);
    if (ui.screen === 'title') drawTitleScreen(ctx, time);
    else if (ui.screen === 'over') drawYearOverScreen(ctx, state, time);
  }

  return { draw, ctx };
}

/** The sky gradient, sun, clouds and rain, coloured by the season. */
function drawSky(ctx, season, state, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, season.skyTop);
  sky.addColorStop(1, season.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Grass from below the top bar to the bottom of the canvas.
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, TOPBAR_HEIGHT + 20, CANVAS_WIDTH, CANVAS_HEIGHT - TOPBAR_HEIGHT - 20);
  ctx.fillStyle = season.grassDark;
  for (let x = 0; x < CANVAS_WIDTH; x += 46) {
    ctx.beginPath();
    ctx.ellipse(x + 20, TOPBAR_HEIGHT + 22, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawSunAndClouds(ctx, state, time);
  if (state.weatherToday.id === 'hujan') drawRain(ctx, time);
}

/** Drifting clouds, and (in winter) falling snow. */
function drawSunAndClouds(ctx, state, time) {
  const season = currentSeason(state);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (const [baseX, y, speed] of [[180, 92, 12], [520, 80, 8], [860, 96, 15]]) {
    const x = ((baseX + time / 1000 * speed) % (CANVAS_WIDTH + 200)) - 100;
    ctx.beginPath();
    ctx.ellipse(x, y, 42, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 28, y + 4, 30, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 30, y + 5, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (season.id === 'dingin') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    for (let i = 0; i < 26; i += 1) {
      const x = (i * 137 + time / 28) % CANVAS_WIDTH;
      const y = (i * 89 + time / 14) % (CANVAS_HEIGHT - 100) + 80;
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Slanted rain streaks over the whole scene. */
function drawRain(ctx, time) {
  ctx.strokeStyle = 'rgba(174, 214, 241, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 173 + time / 9) % (CANVAS_WIDTH + 40) - 20;
    const y = (i * 211 + time / 5) % CANVAS_HEIGHT;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }
}

/** The top bar: title, coins, day and season, weather, end-day button. */
function drawTopBar(ctx, state, ui, time) {
  ctx.fillStyle = '#1b5e20';
  ctx.fillRect(0, 0, CANVAS_WIDTH, TOPBAR_HEIGHT);
  ctx.fillStyle = '#2e7d32';
  ctx.fillRect(0, TOPBAR_HEIGHT - 4, CANVAS_WIDTH, 4);
  // Title with a little leaf.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  drawLeafMark(ctx, 34, 32, 11);
  ctx.fillText('KEBUN EMPAT MUSIM', 54, 33);
  // Coins.
  drawCoin(ctx, 372, 32, 12);
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`${state.coins} koin`, 390, 33);
  // Day, season and weather.
  const season = currentSeason(state);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Hari ${state.day} / 40  •  ${season.name}`, 780, 26);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#c8e6c9';
  ctx.fillText(`${state.weatherToday.label} hari ini`, 780, 48);
  // End-day button.
  const button = endDayButtonRect();
  const hovered = ui.mouse.inside && pointInRect(ui.mouse.x, ui.mouse.y, button);
  ctx.fillStyle = hovered ? '#ffb300' : '#ff8f00';
  roundRectPath(ctx, button.x, button.y, button.width, button.height, 10);
  ctx.fill();
  ctx.fillStyle = '#3e2700';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Akhiri Hari  ⏎', button.x + button.width / 2, button.y + button.height / 2 + 1);
  ctx.textAlign = 'left';
}

/** A small leaf mark drawn beside the title. */
function drawLeafMark(ctx, x, y, size) {
  ctx.fillStyle = '#aeea00';
  ctx.beginPath();
  ctx.ellipse(x, y, size, size * 0.55, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#33691e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.8, y + size * 0.4);
  ctx.lineTo(x + size * 0.8, y - size * 0.4);
  ctx.stroke();
}

/** A gold coin: circle, inner ring and a K for koin. */
function drawCoin(ctx, x, y, radius) {
  ctx.fillStyle = '#ffc107';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ff8f00';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius - 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8d6e00';
  ctx.font = `bold ${radius}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('K', x, y + 1);
  ctx.textAlign = 'left';
}

/** All twelve beds: wooden frame, soil by moisture, crop, progress, badges. */
function drawPlots(ctx, state, ui, time) {
  for (let index = 0; index < state.plots.length; index += 1) {
    drawPlot(ctx, state, state.plots[index], index, ui, time);
  }
}

function drawPlot(ctx, state, plot, index, ui, time) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  const x = 52 + col * 212;
  const y = 108 + row * 168;
  const hovered = ui.hoverPlot === index;
  // Wooden frame.
  ctx.fillStyle = '#6d4c41';
  roundRectPath(ctx, x - 5, y - 5, PLOT_WIDTH + 10, PLOT_HEIGHT + 10, 12);
  ctx.fill();
  ctx.fillStyle = '#8d6e63';
  roundRectPath(ctx, x - 2, y - 2, PLOT_WIDTH + 4, PLOT_HEIGHT + 4, 10);
  ctx.fill();
  // Soil: dark and damp when wet, pale and cracked when dry.
  const wet = plot.moisture >= 40;
  ctx.fillStyle = wet ? '#4e342e' : '#a1887f';
  roundRectPath(ctx, x, y, PLOT_WIDTH, PLOT_HEIGHT, 8);
  ctx.fill();
  ctx.strokeStyle = wet ? '#3e2723' : '#8d6e63';
  ctx.lineWidth = 1.5;
  for (let furrow = 1; furrow < 4; furrow += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 10, y + furrow * 36);
    ctx.lineTo(x + PLOT_WIDTH - 10, y + furrow * 36);
    ctx.stroke();
  }
  if (!wet && plot.cropId) {
    ctx.strokeStyle = '#795548';
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 96);
    ctx.lineTo(x + 58, y + 112);
    ctx.lineTo(x + 52, y + 128);
    ctx.moveTo(x + 130, y + 100);
    ctx.lineTo(x + 148, y + 118);
    ctx.stroke();
  }
  // The crop itself, centred in the bed.
  if (plot.cropId) {
    const crop = cropById(plot.cropId);
    const stage = plotStage(plot);
    drawCrop(ctx, crop, stage, x + PLOT_WIDTH / 2, y + PLOT_HEIGHT - 34, 74, time);
    // Growth bar along the bottom of the bed.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    roundRectPath(ctx, x + 14, y + PLOT_HEIGHT - 16, PLOT_WIDTH - 28, 8, 4);
    ctx.fill();
    ctx.fillStyle = isMature(plot) ? '#ffd54f' : '#8bc34a';
    const width = Math.max(6, (PLOT_WIDTH - 28) * plot.growth);
    roundRectPath(ctx, x + 14, y + PLOT_HEIGHT - 16, width, 8, 4);
    ctx.fill();
    // Moisture drops in the corner.
    drawMoistureDrops(ctx, plot, x + PLOT_WIDTH - 26, y + 16);
    // A ripe crop calls out to be picked.
    if (isMature(plot)) {
      const pulse = 1 + Math.sin(time / 260) * 0.08;
      ctx.save();
      ctx.translate(x + PLOT_WIDTH / 2, y + 18);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ffd54f';
      roundRectPath(ctx, -42, -13, 84, 26, 13);
      ctx.fill();
      ctx.fillStyle = '#3e2700';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PANEN!', 0, 1);
      ctx.restore();
      ctx.textAlign = 'left';
    }
  } else {
    // An empty bed invites planting: faint dotted outline of a sprout.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(x + PLOT_WIDTH / 2, y + PLOT_HEIGHT / 2 - 6, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('tanam di sini', x + PLOT_WIDTH / 2, y + PLOT_HEIGHT / 2 + 30);
    ctx.textAlign = 'left';
  }
  // Hover ring and the action the current tool would do.
  if (hovered) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRectPath(ctx, x - 5, y - 5, PLOT_WIDTH + 10, PLOT_HEIGHT + 10, 12);
    ctx.stroke();
    const label = hoverLabel(state, plot, ui);
    if (label) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.font = 'bold 14px system-ui, sans-serif';
      const width = ctx.measureText(label).width + 18;
      roundRectPath(ctx, x + PLOT_WIDTH / 2 - width / 2, y - 30, width, 24, 12);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + PLOT_WIDTH / 2, y - 17);
      ctx.textAlign = 'left';
    }
  }
}

/** One to three blue drops: how wet this bed is. */
function drawMoistureDrops(ctx, plot, x, y) {
  const count = plot.moisture >= 70 ? 3 : plot.moisture >= 40 ? 2 : 1;
  ctx.fillStyle = plot.moisture >= 40 ? '#4fc3f7' : '#b0bec5';
  for (let i = 0; i < count; i += 1) {
    const dx = x + i * 0;
    const dy = y + i * 9;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 5);
    ctx.quadraticCurveTo(dx + 4, dy + 2, dx, dy + 5);
    ctx.quadraticCurveTo(dx - 4, dy + 2, dx, dy - 5);
    ctx.fill();
  }
}

/** What the hovered bed says the click will do. */
function hoverLabel(state, plot, ui) {
  if (isMature(plot)) return 'Klik: Panen';
  if (!plot.cropId) {
    if (ui.tool.startsWith('seed:')) {
      const crop = cropById(ui.tool.slice(5));
      return crop && (state.seeds[crop.id] || 0) > 0 ? `Klik: Tanam ${crop.short}` : 'Tidak ada benih';
    }
    return 'Pilih benih dulu';
  }
  if (ui.tool === 'can') return plot.moisture >= 95 ? 'Sudah basah' : 'Klik: Siram';
  if (ui.tool === 'shovel') return 'Klik: Cabut tanaman';
  return `Tumbuh ${Math.round(plot.growth * 100)}%`;
}

/** The strip under the beds: the gardener with his watering can, then the tools. */
function drawToolStrip(ctx, state, ui, time) {
  drawGardener(ctx, ui, time);
  for (const tool of ['can', 'hand', 'shovel']) drawToolButton(ctx, tool, ui);
}

/** The gardener: straw hat, green shirt, and the watering can in his hands. */
function drawGardener(ctx, ui, time) {
  const spot = gardenerSpot();
  const x = spot.x;
  const y = spot.y;
  const bob = Math.sin(time / 700) * 1.5;
  // Legs and boots.
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(x - 14, y - 26 + bob, 10, 24);
  ctx.fillRect(x + 4, y - 26 + bob, 10, 24);
  ctx.fillStyle = '#3e2723';
  ctx.fillRect(x - 16, y - 4, 14, 6);
  ctx.fillRect(x + 2, y - 4, 14, 6);
  // Shirt and arms.
  ctx.fillStyle = '#43a047';
  roundRectPath(ctx, x - 18, y - 58 + bob, 36, 36, 8);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#ffcc9e';
  ctx.beginPath();
  ctx.arc(x, y - 66 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffca28';
  ctx.beginPath();
  ctx.ellipse(x, y - 74 + bob, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb300';
  ctx.beginPath();
  ctx.arc(x, y - 76 + bob, 10, Math.PI, 0);
  ctx.fill();
  // The watering can, held out in front, tilted when it is the active tool.
  const tilt = ui.tool === 'can' ? -0.35 + Math.sin(time / 500) * 0.05 : -0.08;
  drawWateringCan(ctx, x + 30, y - 44 + bob, 1, tilt);
}

/** A watering can: body, handle, spout and rose, drawn at a tilt. */
export function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#29b6f6';
  roundRectPath(ctx, -16, -12, 30, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#0288d1';
  roundRectPath(ctx, -16, -12, 30, 7, 6);
  ctx.fill();
  // Spout rising to the right.
  ctx.strokeStyle = '#0288d1';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(12, -6);
  ctx.lineTo(26, -16);
  ctx.stroke();
  ctx.fillStyle = '#4fc3f7';
  ctx.beginPath();
  ctx.arc(28, -17, 5, 0, Math.PI * 2);
  ctx.fill();
  // Handle on the left.
  ctx.strokeStyle = '#01579b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-18, -1, 9, Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

/** One tool button: can, hand or shovel, with its key and selected state. */
function drawToolButton(ctx, tool, ui) {
  const rect = toolButtonRect(tool);
  const selected = ui.tool === tool;
  ctx.fillStyle = selected ? '#1b5e20' : '#ffffff';
  roundRectPath(ctx, rect.x, rect.y, rect.width, rect.height, 10);
  ctx.fill();
  ctx.strokeStyle = selected ? '#aeea00' : '#c8e6c9';
  ctx.lineWidth = selected ? 3 : 2;
  roundRectPath(ctx, rect.x, rect.y, rect.width, rect.height, 10);
  ctx.stroke();
  const cx = rect.x + rect.width / 2;
  const cy = rect.y + rect.height / 2 - 6;
  if (tool === 'can') drawWateringCan(ctx, cx - 4, cy, 0.9, -0.2);
  else if (tool === 'hand') drawHand(ctx, cx, cy);
  else drawShovel(ctx, cx, cy);
  ctx.fillStyle = selected ? '#ffffff' : '#1b5e20';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = tool === 'can' ? 'Siram (W)' : tool === 'hand' ? 'Panen (H)' : 'Cabut (X)';
  ctx.fillText(label, cx, rect.y + rect.height - 11);
  ctx.textAlign = 'left';
}

/** An open hand, the harvest tool. */
function drawHand(ctx, x, y) {
  ctx.fillStyle = '#ffcc9e';
  roundRectPath(ctx, x - 9, y - 8, 18, 16, 7);
  ctx.fill();
  ctx.fillStyle = '#ffcc9e';
  for (let i = -1; i <= 1; i += 1) {
    roundRectPath(ctx, x + i * 6 - 2.4, y - 15, 5, 10, 2.5);
    ctx.fill();
  }
}

/** A small shovel for clearing a bed. */
function drawShovel(ctx, x, y) {
  ctx.strokeStyle = '#795548';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 12);
  ctx.lineTo(x + 8, y + 10);
  ctx.stroke();
  ctx.fillStyle = '#90a4ae';
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 6);
  ctx.lineTo(x + 14, y + 12);
  ctx.lineTo(x + 8, y + 18);
  ctx.lineTo(x - 2, y + 12);
  ctx.closePath();
  ctx.fill();
}

/** The right panel: the season calendar, forecast, bonus and the coin goal. */
function drawRightPanel(ctx, state, ui, time) {
  const x = 896;
  const y = 84;
  const width = 360;
  const height = 572;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  roundRectPath(ctx, x, y, width, height, 16);
  ctx.fill();
  ctx.strokeStyle = '#c8e6c9';
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, width, height, 16);
  ctx.stroke();
  ctx.fillStyle = '#1b5e20';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Kalender Musim', x + 18, y + 26);
  const season = currentSeason(state);
  ctx.fillStyle = season.accent;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`${season.name}  •  ${daysLeftInSeason(state)} hari lagi`, x + 18, y + 52);
  // Four season rows, ten day cells each.
  const calendar = seasonCalendar(state);
  let rowY = y + 78;
  for (const row of calendar) {
    ctx.fillStyle = row.current ? '#1b5e20' : '#616161';
    ctx.font = `${row.current ? 'bold' : 'normal'} 15px system-ui, sans-serif`;
    ctx.fillText(row.name, x + 18, rowY + 10);
    for (let d = 0; d < row.days.length; d += 1) {
      const dayCell = row.days[d];
      const cellX = x + 128 + d * 22;
      const cellY = rowY;
      ctx.fillStyle = dayCell.today ? row.accent : dayCell.past ? '#c8e6c9' : '#ffffff';
      roundRectPath(ctx, cellX, cellY, 18, 18, 4);
      ctx.fill();
      ctx.strokeStyle = dayCell.today ? '#1b5e20' : '#a5d6a7';
      ctx.lineWidth = dayCell.today ? 2.5 : 1;
      roundRectPath(ctx, cellX, cellY, 18, 18, 4);
      ctx.stroke();
      if (dayCell.past) {
        ctx.strokeStyle = '#1b5e20';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cellX + 4, cellY + 9);
        ctx.lineTo(cellX + 8, cellY + 13);
        ctx.lineTo(cellX + 14, cellY + 5);
        ctx.stroke();
      }
      if (dayCell.today) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(dayCell.day), cellX + 9, cellY + 10);
        ctx.textAlign = 'left';
      }
    }
    // Progress bar under the current season's row.
    if (row.current) {
      const progress = dayInSeason(state.day) / 10;
      ctx.fillStyle = '#e8f5e9';
      roundRectPath(ctx, x + 128, rowY + 24, 218, 6, 3);
      ctx.fill();
      ctx.fillStyle = row.accent;
      roundRectPath(ctx, x + 128, rowY + 24, Math.max(8, 218 * progress), 6, 3);
      ctx.fill();
    }
    rowY += 52;
  }
  // Forecast and season bonus.
  const forecastY = rowY + 8;
  ctx.fillStyle = '#33691e';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Ramalan cuaca', x + 18, forecastY);
  ctx.fillStyle = '#424242';
  ctx.font = '15px system-ui, sans-serif';
  wrapText(ctx, forecastText(state), x + 18, forecastY + 22, width - 36, 20);
  const bonusY = forecastY + 66;
  ctx.fillStyle = '#33691e';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`Bonus ${season.name}`, x + 18, bonusY);
  ctx.fillStyle = '#424242';
  ctx.font = '15px system-ui, sans-serif';
  wrapText(ctx, season.bonus, x + 18, bonusY + 22, width - 36, 20);
  // The coin goal.
  const goalY = bonusY + 66;
  ctx.fillStyle = '#33691e';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Target tahun ini', x + 18, goalY);
  ctx.fillStyle = '#e8f5e9';
  roundRectPath(ctx, x + 18, goalY + 12, width - 36, 12, 6);
  ctx.fill();
  const goalProgress = Math.min(1, state.totalEarned / 600);
  ctx.fillStyle = '#ffb300';
  roundRectPath(ctx, x + 18, goalY + 12, Math.max(12, (width - 36) * goalProgress), 12, 6);
  ctx.fill();
  ctx.fillStyle = '#424242';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`${state.totalEarned} / 600 koin dari panen`, x + 18, goalY + 42);
}

/** Word-wrap a paragraph into a fixed width, line by line. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = next;
    }
  }
  if (line) ctx.fillText(line, x, lineY);
}

/** The bottom bar: six seed cards on the left, the harvest basket on the right. */
function drawBottomBar(ctx, state, ui, time) {
  ctx.fillStyle = 'rgba(27, 94, 32, 0.94)';
  ctx.fillRect(0, 664, CANVAS_WIDTH, 136);
  for (let i = 0; i < CROPS.length; i += 1) drawSeedCard(ctx, state, CROPS[i], i, ui);
  drawBasket(ctx, state, ui);
}

/** One seed card: the crop's colours, its count, price and a buy button. */
function drawSeedCard(ctx, state, crop, index, ui) {
  const rect = seedCardRect(index);
  const selected = ui.tool === `seed:${crop.id}`;
  const count = state.seeds[crop.id] || 0;
  ctx.fillStyle = selected ? '#fffde7' : '#ffffff';
  roundRectPath(ctx, rect.x, rect.y, rect.width, rect.height, 10);
  ctx.fill();
  ctx.strokeStyle = selected ? '#ffb300' : '#c8e6c9';
  ctx.lineWidth = selected ? 3 : 1.5;
  roundRectPath(ctx, rect.x, rect.y, rect.width, rect.height, 10);
  ctx.stroke();
  // A mini version of the crop at its leafy stage.
  drawCrop(ctx, crop, 2, rect.x + 26, rect.y + 52, 44, 0);
  ctx.fillStyle = '#1b5e20';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(crop.short, rect.x + 48, rect.y + 22);
  ctx.fillStyle = count > 0 ? '#33691e' : '#b71c1c';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(count > 0 ? `x${count} benih` : 'habis!', rect.x + 48, rect.y + 44);
  ctx.fillStyle = '#616161';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`${crop.seedPrice} koin`, rect.x + 48, rect.y + 64);
  ctx.fillStyle = '#757575';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`${crop.daysToGrow} hari • jual ${crop.sellPrice}`, rect.x + 12, rect.y + 92);
  // The round buy button at the card's top-right corner.
  const buyX = rect.x + rect.width - 16;
  const buyY = rect.y + 16;
  const affordable = state.coins >= crop.seedPrice;
  ctx.fillStyle = affordable ? '#43a047' : '#bdbdbd';
  ctx.beginPath();
  ctx.arc(buyX, buyY, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(buyX - 5, buyY);
  ctx.lineTo(buyX + 5, buyY);
  ctx.moveTo(buyX, buyY - 5);
  ctx.lineTo(buyX, buyY + 5);
  ctx.stroke();
}

/** The harvest basket: what is picked, what it is worth, and the sell button. */
function drawBasket(ctx, state, ui) {
  const panel = basketPanelRect();
  ctx.fillStyle = '#fff8e1';
  roundRectPath(ctx, panel.x, panel.y, panel.width, panel.height, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffe082';
  ctx.lineWidth = 2;
  roundRectPath(ctx, panel.x, panel.y, panel.width, panel.height, 10);
  ctx.stroke();
  ctx.fillStyle = '#5d4037';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Keranjang Panen', panel.x + 14, panel.y + 20);
  const count = basketCount(state);
  const value = basketValue(state);
  if (count === 0) {
    ctx.fillStyle = '#8d6e63';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('Masih kosong — panen tanaman yang sudah matang.', panel.x + 14, panel.y + 52);
  } else {
    let x = panel.x + 14;
    for (const crop of CROPS) {
      const n = state.basket[crop.id] || 0;
      if (n === 0) continue;
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(x + 8, panel.y + 52, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d4037';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(`x${n}`, x + 20, panel.y + 52);
      x += 52;
    }
    ctx.fillStyle = '#5d4037';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(`${count} hasil panen`, panel.x + 14, panel.y + 82);
  }
  // Sell button.
  const button = sellButtonRect();
  const hovered = ui.mouse.inside && pointInRect(ui.mouse.x, ui.mouse.y, button);
  ctx.fillStyle = value > 0 ? (hovered ? '#ffb300' : '#ff8f00') : '#bdbdbd';
  roundRectPath(ctx, button.x, button.y, button.width, button.height, 10);
  ctx.fill();
  ctx.fillStyle = value > 0 ? '#3e2700' : '#616161';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(value > 0 ? `Jual  •  +${value} koin` : 'Jual  •  +0 koin', button.x + button.width / 2, button.y + button.height / 2 + 1);
  ctx.textAlign = 'left';
}

/** Water drops arcing from the can to the bed, drawn while they fly. */
function drawDrops(ctx, state) {
  ctx.fillStyle = '#4fc3f7';
  for (const drop of state.drops) {
    ctx.beginPath();
    ctx.arc(drop.x, drop.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Toast messages in a pill at the bottom centre of the garden. */
function drawToasts(ctx, state) {
  if (state.toasts.length === 0) return;
  const toast = state.toasts[state.toasts.length - 1];
  ctx.globalAlpha = Math.min(1, toast.left);
  ctx.font = 'bold 16px system-ui, sans-serif';
  const width = ctx.measureText(toast.text).width + 28;
  ctx.fillStyle = 'rgba(27, 94, 32, 0.92)';
  roundRectPath(ctx, CANVAS_WIDTH / 2 - width / 2, 606, width, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(toast.text, CANVAS_WIDTH / 2, 623);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}

/** The tool follows the mouse: a watering can, a hand, a shovel, or a seed. */
function drawToolCursor(ctx, ui) {
  if (!ui.mouse.inside) return;
  if (ui.screen !== 'play') {
    // A plain pointer over the title and year-end screens.
    ctx.fillStyle = '#1b5e20';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ui.mouse.x, ui.mouse.y);
    ctx.lineTo(ui.mouse.x + 14, ui.mouse.y + 16);
    ctx.lineTo(ui.mouse.x + 7, ui.mouse.y + 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return;
  }
  if (ui.tool === 'can') drawWateringCan(ctx, ui.mouse.x + 14, ui.mouse.y - 6, 0.85, -0.3);
  else if (ui.tool === 'shovel') drawShovel(ctx, ui.mouse.x + 10, ui.mouse.y - 4);
  else if (ui.tool === 'hand') drawHand(ctx, ui.mouse.x + 10, ui.mouse.y - 4);
  else if (ui.tool.startsWith('seed:')) {
    const crop = cropById(ui.tool.slice(5));
    if (crop) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(ui.mouse.x + 10, ui.mouse.y - 4, 6, 0, Math.PI * 2);
      ctx.fill();
      drawLeafMark(ctx, ui.mouse.x + 16, ui.mouse.y - 12, 6);
    }
  }
}

/** The title screen: the game's name, the goal and how to play. */
function drawTitleScreen(ctx, time) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const panelX = 290;
  const panelY = 150;
  const panelW = 700;
  const panelH = 470;
  ctx.fillStyle = '#fffde7';
  roundRectPath(ctx, panelX, panelY, panelW, panelH, 20);
  ctx.fill();
  ctx.strokeStyle = '#aeea00';
  ctx.lineWidth = 4;
  roundRectPath(ctx, panelX, panelY, panelW, panelH, 20);
  ctx.stroke();
  ctx.fillStyle = '#1b5e20';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Kebun Empat Musim', CANVAS_WIDTH / 2, panelY + 62);
  ctx.fillStyle = '#33691e';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('Tanam, siram, panen — dan kejar 600 koin sebelum musim dingin berakhir!', CANVAS_WIDTH / 2, panelY + 108);
  const lines = [
    '1.  Pilih benih di bawah, lalu klik bedengan kosong untuk menanam.',
    '2.  Ambil gembor (W), klik tanaman untuk menyiram — tanah basah tumbuh cepat.',
    '3.  Tanaman matang bertanda PANEN! Klik untuk memetik ke keranjang.',
    '4.  Jual panen, beli benih lagi. Tiap musim memberi bonus pada tanaman tertentu.',
    '5.  Hujan menyiram gratis. Akhiri hari dengan tombol atau Spasi.',
  ];
  ctx.fillStyle = '#424242';
  ctx.font = '17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  lines.forEach((line, i) => ctx.fillText(line, panelX + 48, panelY + 158 + i * 34));
  ctx.fillStyle = '#1b5e20';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const pulse = 1 + Math.sin(time / 300) * 0.06;
  ctx.save();
  ctx.translate(CANVAS_WIDTH / 2, panelY + 372);
  ctx.scale(pulse, pulse);
  ctx.fillText('Klik atau tekan Spasi untuk mulai', 0, 0);
  ctx.restore();
  ctx.fillStyle = '#757575';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Tombol: 1-6 benih • W gembor • H panen • X cabut • B beli benih', CANVAS_WIDTH / 2, panelY + 418);
  ctx.textAlign = 'left';
}

/** The year-end screen: stars, the total earned and a restart. */
function drawYearOverScreen(ctx, state, time) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const panelX = 340;
  const panelY = 180;
  const panelW = 600;
  const panelH = 420;
  ctx.fillStyle = '#fffde7';
  roundRectPath(ctx, panelX, panelY, panelW, panelH, 20);
  ctx.fill();
  ctx.strokeStyle = '#ffb300';
  ctx.lineWidth = 4;
  roundRectPath(ctx, panelX, panelY, panelW, panelH, 20);
  ctx.stroke();
  const rating = yearRating(state);
  ctx.fillStyle = '#1b5e20';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Setahun Berlalu!', CANVAS_WIDTH / 2, panelY + 58);
  drawStars(ctx, CANVAS_WIDTH / 2, panelY + 118, rating.stars);
  ctx.fillStyle = '#33691e';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(rating.label, CANVAS_WIDTH / 2, panelY + 168);
  ctx.fillStyle = '#424242';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`Total panen terjual: ${state.totalEarned} koin  (target 600)`, CANVAS_WIDTH / 2, panelY + 216);
  ctx.fillText(`Koin di tangan: ${state.coins}`, CANVAS_WIDTH / 2, panelY + 252);
  ctx.fillStyle = '#1b5e20';
  ctx.font = 'bold 22px system-ui, sans-serif';
  const pulse = 1 + Math.sin(time / 300) * 0.06;
  ctx.save();
  ctx.translate(CANVAS_WIDTH / 2, panelY + 322);
  ctx.scale(pulse, pulse);
  ctx.fillText('Tekan R untuk berkebun setahun lagi', 0, 0);
  ctx.restore();
  ctx.textAlign = 'left';
}

/** One to three gold stars, dim ones for the stars not earned. */
function drawStars(ctx, cx, y, earned) {
  for (let i = -1; i <= 1; i += 1) {
    const x = cx + i * 64;
    const filled = i + 2 <= earned;
    ctx.fillStyle = filled ? '#ffb300' : '#e0e0e0';
    drawStar(ctx, x, y, 26);
  }
}

function drawStar(ctx, x, y, radius) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.45;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}
