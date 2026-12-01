# Kebun Empat Musim

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dexalot4-wq/kebun-empat-musim/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dexalot4-wq/kebun-empat-musim/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A 2D canvas gardening game built for the [make.fun best gardening game bounty](https://make.fun/c/best-gardening-game-20261201-2200): plant, water and harvest across four seasons, and earn 600 coins before winter ends.

## How to play

- **Plant** — pick a seed card at the bottom (keys `1`–`6`), then click an empty bed.
- **Water** — take the watering can (`W`), click a crop. Wet soil grows at full speed; dry soil at less than half.
- **Harvest** — a ripe crop shows a **PANEN!** badge. Click it (or press `H`) to pick it into the basket.
- **Sell** — sell the basket for coins, buy more seeds with the `+` button on a seed card (or `B`).
- **End the day** — the button at the top right, or `Space`. Crops grow overnight; rain waters every bed for free.

Every crop has its own schedule and its own favourite season: Tomat Senja and Cabai Pelangi love summer, Jagung Bintang and Stroberi Embun love spring, Labu Bulan loves autumn, Wortel Emas loves winter. A crop in its favourite season grows 50% faster and yields one extra on harvest.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network request: `game/` is plain static files. The hand-in program is `main.ts` (Node 22, standard library only); `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` to the output and writes `dossier.json`.

## Layout

- `game/src/config.js` — crops, seasons, weather, tuning, UI geometry
- `game/src/state.js` — the garden's whole state and its helpers
- `game/src/garden.js` — the rules: plant, water, grow, harvest, sell
- `game/src/seasons.js` — the season calendar, forecast and bonuses
- `game/src/plants.js` — how each crop looks at each growth stage
- `game/src/render.js` — everything painted on the canvas
- `game/src/input.js` — mouse and keyboard
- `game/src/sound.js` — synthesised WebAudio sounds, no audio files
- `game/src/shots.js` — the four screenshot scenes
- `game/src/main.js` — boot and the game loop
- `game/src/random.js` — the seeded random source
