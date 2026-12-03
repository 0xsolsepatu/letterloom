// Main: boots Letterloom, runs the round clock, rocks the belt, and builds the
// deterministic screenshot states behind ?shot=start|play|end (same app code,
// same render path — the query only picks the state to show).
import { createGame, endRound, startRound, tickClock } from "./weave.js";
import { bindInput } from "./input.js";
import { renderAll, renderEndScreen, renderTopbar, showScreen } from "./render.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const seed = Number(params.get("seed") ?? "7") || 7;

const game = createGame(shot ? seed : (Date.now() % 2147483647));
window.__letterloom = game;

let clockTimer = null;

function startClock() {
  stopClock();
  clockTimer = setInterval(() => {
    const elapsed = (Date.now() - game.startedAt) / 1000;
    tickClock(game, elapsed);
    renderTopbar(game);
    if (game.screen === "end") {
      stopClock();
      finishRound();
    }
  }, 250);
}

function stopClock() {
  if (clockTimer !== null) {
    clearInterval(clockTimer);
    clockTimer = null;
  }
}

function finishRound() {
  renderEndScreen(game);
  showScreen("end");
  renderTopbar(game);
}

bindInput(game, {
  startClock,
  finishRound,
  restart() {
    location.reload();
  },
});

// ---- screenshot states: the app itself builds these, nothing is composited ----
if (shot === "play") {
  buildPlayShot(game);
} else if (shot === "end") {
  buildEndShot(game);
}
showScreen(game.screen === "playing" ? "play" : game.screen);
renderAll(game);
if (game.screen === "end") renderEndScreen(game);

function buildPlayShot(gameState) {
  startRound(gameState);
  gameState.secondsLeft = 84;
  gameState.score = 170;
  gameState.snipsLeft = 2;
  gameState.reshufflesLeft = 1;
  gameState.woven = [
    { word: "art", points: 30, golden: false },
    { word: "loom", points: 40, golden: false },
    { word: "weave", points: 100, golden: true },
  ];
  gameState.minLength = 6;
  const letters = ["t", "h", "r", "e", "a", "d", "g", "o", "l", "d", "e", "n"];
  gameState.belt = letters.map((letter, i) => ({
    id: 101 + i, letter, golden: i === 0, used: false,
  }));
  gameState.goldenTileId = 101;
  gameState.selectedIds = [101, 102, 103, 104, 105];
  gameState.message = "Golden thread in your weave — finish the word to double it!";
  gameState.messageKind = "golden-msg";
}

function buildEndShot(gameState) {
  const words = [
    ["art", 30, false], ["loom", 40, false], ["weave", 100, true], ["thread", 60, false],
    ["golden", 60, false], ["basket", 60, false], ["candle", 60, false], ["garden", 60, false],
    ["letter", 60, false], ["marble", 60, false], ["puzzle", 65, false], ["wonder", 60, false],
  ];
  gameState.woven = words.map(([word, points, golden]) => ({ word, points, golden }));
  gameState.secondsLeft = 37;
  gameState.score = 789;
  gameState.screen = "end";
  gameState.endReason = "complete";
}
