# emberline-kitchen-r5-1800

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Bangzo1708/emberline-kitchen-r5-1800/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Bangzo1708/emberline-kitchen-r5-1800/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

EMBERLINE KITCHEN is a roguelike deckbuilder where you cook your way up a haunted kitchen tower: draft from 24 recipe cards, chain Heat and Encore combos, read each enemy's intent before it strikes, and climb a 13-room branching map to the final boss. Every run is seeded and deterministic, so a good deck is a recipe you can repeat — or ruin beautifully.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

The server only serves the `game/` folder, so there is nothing to install and no build step. For the deterministic screenshot scenes, open `http://localhost:8080/?shot=cover&seed=7` (also `map`, `draft`, and `boss`); the matching images live in `screenshots/` — cover, branching map, card draft, and the boss fight, in that order.

---

<sub>Entered on [make.fun](https://make.fun/?ref=dkj7ja9h&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
