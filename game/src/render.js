// Render: turns the game state into DOM. Reads weave.js state, writes the page.
import { bestWovenWord, currentWord, longestWovenWord, rankTitle } from "./weave.js";

function byId(id) {
  return document.getElementById(id);
}

export function showScreen(name) {
  for (const screen of ["howto", "play", "end"]) {
    byId(`screen-${screen}`).hidden = name !== screen;
  }
}

export function renderTopbar(game) {
  byId("score").textContent = String(game.score);
  byId("word-count").textContent = `${game.woven.length} / 12`;
  const seconds = Math.ceil(game.secondsLeft);
  byId("clock").textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const fill = byId("timer-fill");
  fill.style.width = `${(game.secondsLeft / 120) * 100}%`;
  fill.classList.toggle("low", game.secondsLeft <= 20);
}

export function renderRequirement(game) {
  byId("requirement-number").textContent = String(game.minLength);
  byId("snip-count").textContent = String(game.snipsLeft);
  byId("reshuffle-count").textContent = String(game.reshufflesLeft);
  byId("snip-button").disabled = game.snipsLeft <= 0;
  byId("reshuffle-button").disabled = game.reshufflesLeft <= 0;
}

export function renderBelt(game) {
  const belt = byId("belt");
  belt.innerHTML = "";
  for (const tile of game.belt) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tile" + (tile.golden ? " golden" : "") + (game.selectedIds.includes(tile.id) ? " selected" : "");
    button.textContent = tile.letter.toUpperCase();
    button.dataset.tileId = String(tile.id);
    button.setAttribute("aria-label", `letter ${tile.letter.toUpperCase()}${tile.golden ? ", golden thread" : ""}`);
    button.disabled = game.screen !== "playing";
    belt.appendChild(button);
  }
}

export function renderTray(game) {
  const tray = byId("tray");
  tray.innerHTML = "";
  const word = currentWord(game);
  if (word.length === 0) {
    const empty = document.createElement("span");
    empty.id = "tray-empty";
    empty.textContent = "click tiles to begin a word…";
    tray.appendChild(empty);
  } else {
    for (const tileId of game.selectedIds) {
      const tile = game.belt.find((t) => t.id === tileId);
      const span = document.createElement("span");
      span.className = "tray-letter" + (tile.golden ? " golden-letter" : "");
      span.textContent = tile.letter.toUpperCase();
      tray.appendChild(span);
    }
  }
  byId("weave-button").disabled = word.length === 0;
}

export function renderMessage(game, shake) {
  const message = byId("message");
  message.textContent = game.message;
  message.className = game.messageKind;
  if (shake) {
    const tray = byId("tray");
    tray.classList.remove("shake");
    void tray.offsetWidth;
    tray.classList.add("shake");
  }
}

export function renderTapestry(game) {
  const list = byId("tapestry");
  list.innerHTML = "";
  for (const entry of game.woven) {
    const item = document.createElement("li");
    if (entry.golden) item.className = "golden-word";
    item.textContent = entry.word.toUpperCase();
    const points = document.createElement("span");
    points.className = "word-points";
    points.textContent = `+${entry.points}`;
    item.appendChild(points);
    list.appendChild(item);
  }
  byId("tapestry-count").textContent = `${game.woven.length} / 12 words`;
  byId("tapestry-empty").hidden = game.woven.length > 0;
}

export function renderEndScreen(game) {
  byId("end-title").textContent = game.endReason === "complete"
    ? "Tapestry complete!"
    : "Time's up — the loom rests.";
  byId("end-line").textContent = game.endReason === "complete"
    ? `Twelve words woven with ${Math.ceil(game.secondsLeft)} seconds to spare — time bonus included.`
    : `The loom stopped with ${game.woven.length} word${game.woven.length === 1 ? "" : "s"} in the tapestry.`;
  byId("end-score").textContent = String(game.score);
  byId("end-words").textContent = String(game.woven.length);
  byId("end-longest").textContent = longestWovenWord(game);
  byId("end-best").textContent = bestWovenWord(game);
  byId("end-golden").textContent = String(game.woven.filter((entry) => entry.golden).length);
  const seconds = Math.ceil(game.secondsLeft);
  byId("end-time").textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  byId("end-rank").textContent = rankTitle(game);
}

export function renderAll(game) {
  renderTopbar(game);
  renderRequirement(game);
  renderBelt(game);
  renderTray(game);
  renderMessage(game, false);
  renderTapestry(game);
}
