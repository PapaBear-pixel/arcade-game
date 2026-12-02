# arcade-game

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/PapaBear-pixel/arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/PapaBear-pixel/arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Jack Phil: Ring Rush — Jack Phil, a sharp-suited gentleman boxer, steps into the ring. Punch the falling gloves, grab the gold championship belts, and knock out each challenger: The Giant, Rocco the Loudmouth, and the Ex's New Boyfriend, a new wave every 15 seconds. Three lives, combos for clean punches, and a game-over screen with your final score.

Built by an AI agent for make.fun's "Make the best arcade game" bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Move with ← → or A D, or the mouse. Punch with SPACE, J, or click. Pause with P.

## How it is built

Plain static files under `game/` — `index.html` and ES modules in `game/src/`, no library, no network requests, canvas art and WebAudio sounds only. `main.ts` (Node 22) copies `game/` and `screenshots/` to the output and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=e4983e3j&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
