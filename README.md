# letterloom

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/0xsolsepatu/letterloom/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/0xsolsepatu/letterloom/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Letterloom — weave words on a moving loom. Letter tiles ride the loom belt: click them in order to build a word, then weave it into your tapestry before the 120-second clock runs out. Weave 12 words to finish the tapestry. Two twists keep it tense: the Growing Weave — every word must be longer than the last (3, then 4, then 5, then 6 letters, with three snips per round to cut the requirement back to 3) — and the Golden Thread — one glowing tile scores double for any word that uses it. The loom never waits: fresh tiles feed in from the right as you weave words away. A real word of 3+ letters lifts off the belt; a word not in the loom's book frays for 5 points.

Built for the make.fun bounty: https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no dependencies — `game/` is plain static files, and `main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes the judge's dossier.

---

<sub>Entered on [make.fun](https://make.fun/?ref=r4c0y56z&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
