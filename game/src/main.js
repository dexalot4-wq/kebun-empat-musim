// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between three screens: title, play and year over.
//
// ?seed=N fixes the weather pattern. ?shot=plant|grow|harvest|winter (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { createGardenState as newGarden, isYearOver, pushToast, tickTransient } from './state.js';
import {
  advanceDay, buySeed, clearPlot, harvestPlot, isMature, plantSeed,
  sellBasket, waterPlot,
} from './garden.js';
import { TOOL_CAN, TOOL_HAND, TOOL_SHOVEL, createGardenInput, handleGardenClick } from './input.js';
import { createGardenRenderer } from './render.js';
import { createGardenSound } from './sound.js';
import { shotStats, stageShot } from './shots.js';

const BEST_KEY = 'kebun-empat-musim-best';
const STEP = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createGardenRenderer(canvas);
const sound = createGardenSound();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function runShot(name) {
  const { state, ui } = stageShot(name, seed);
  window.__shotStats = shotStats(state);
  let painted = 0;
  function paint() {
    renderer.draw(state, ui, 1200);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let state = newGarden(seed);
  let best = readBest();
  const ui = {
    screen: 'title',
    tool: TOOL_CAN,
    selectedSeed: 'tomat',
    mouse: { x: -1, y: -1, inside: false },
    hoverPlot: -1,
  };

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    state = newGarden(Math.floor(Math.random() * 4294967296));
    ui.screen = 'play';
    ui.tool = TOOL_CAN;
    announce('Bermain. Pilih benih, tanam, siram, dan panen sebelum musim dingin berakhir.');
  }

  function endYear() {
    ui.screen = 'over';
    if (state.totalEarned > best) {
      best = state.totalEarned;
      saveBest(best);
    }
    announce(`Setahun berlalu. Total panen ${state.totalEarned} koin. Terbaik ${best}.`);
  }

  const actions = {
    start() {
      sound.unlock();
      sound.click();
      startGame();
    },
    restart() {
      if (ui.screen !== 'over') return;
      sound.click();
      startGame();
    },
    confirm() {
      sound.unlock();
      if (ui.screen === 'title') startGame();
      else if (ui.screen === 'play') actions.endDay();
    },
    selectTool(tool) {
      sound.unlock();
      sound.click();
      ui.tool = tool;
      if (tool.startsWith('seed:')) ui.selectedSeed = tool.slice(5);
    },
    buySelectedSeed() {
      if (buySeed(state, ui.selectedSeed)) sound.coin();
      else sound.error();
    },
    buySeed(cropId) {
      if (buySeed(state, cropId)) sound.coin();
      else sound.error();
    },
    sell() {
      const value = sellBasket(state);
      if (value > 0) sound.coin();
      else sound.error();
    },
    endDay() {
      if (ui.screen !== 'play') return;
      sound.endDay();
      advanceDay(state);
      if (isYearOver(state)) endYear();
      else announce(`Hari ${state.day}. ${state.weatherToday.label}.`);
    },
    toggleMute() {
      const muted = sound.toggleMute();
      pushToast(state, muted ? 'Suara dimatikan.' : 'Suara dinyalakan.');
    },
    plot(plotIndex) {
      sound.unlock();
      const plot = state.plots[plotIndex];
      if (isMature(plot)) {
        if (harvestPlot(state, plotIndex) > 0) sound.harvest();
        return;
      }
      if (!plot.cropId) {
        if (!ui.tool.startsWith('seed:')) {
          pushToast(state, 'Pilih benih dulu di bawah, lalu klik bedengan kosong.');
          sound.error();
          return;
        }
        if (plantSeed(state, plotIndex, ui.tool.slice(5))) sound.plant();
        else {
          pushToast(state, 'Benih itu habis — beli lagi dengan tombol +.');
          sound.error();
        }
        return;
      }
      if (ui.tool === TOOL_CAN) {
        if (waterPlot(state, plotIndex)) sound.water();
        return;
      }
      if (ui.tool === TOOL_SHOVEL) {
        if (clearPlot(state, plotIndex)) sound.click();
        return;
      }
      pushToast(state, 'Tanaman ini belum matang. Siram supaya cepat tumbuh!');
    },
    click(x, y) {
      handleGardenClick(state, ui, actions, x, y);
    },
  };

  createGardenInput(canvas, ui, actions);

  // A read-only handle for automated playtests (and nothing else).
  window.__kebun = { get state() { return state; }, get ui() { return ui; } };

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (ui.screen === 'play') tickTransient(state, dt);
    renderer.draw(state, ui, now);
  }

  document.addEventListener('visibilitychange', () => {
    // Leaving the tab changes nothing: days only pass when the player ends one.
  });

  announce('Kebun Empat Musim. Tekan Spasi atau klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
