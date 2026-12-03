// Input: mouse clicks on the belt and keyboard shortcuts, wired to weave.js.
// Every action re-renders through render.js and announces itself for screen readers.
import { clearTray, reshuffleBelt, selectTile, startRound, useSnip, weaveWord } from "./weave.js";
import { renderAll, renderBelt, renderMessage, renderRequirement, renderTray, showScreen } from "./render.js";

function announce(text) {
  document.getElementById("status").textContent = text;
}

function afterAction(game, shake) {
  renderAll(game);
  if (shake) renderMessage(game, true);
  announce(game.message);
}

export function bindInput(game, hooks) {
  document.getElementById("start-button").addEventListener("click", () => {
    startRound(game);
    showScreen("play");
    hooks.startClock();
    renderAll(game);
    announce("Round started. Weave your first word — at least 3 letters.");
  });

  document.getElementById("again-button").addEventListener("click", () => {
    hooks.restart();
  });

  document.getElementById("belt").addEventListener("click", (event) => {
    const button = event.target.closest(".tile");
    if (!button || game.screen !== "playing") return;
    selectTile(game, Number(button.dataset.tileId));
    renderBelt(game);
    renderTray(game);
    announce(`Tray: ${game.selectedIds.length} letters.`);
  });

  document.getElementById("weave-button").addEventListener("click", () => {
    if (game.screen !== "playing") return;
    const result = weaveWord(game);
    afterAction(game, !result.ok);
    if (game.screen === "end") hooks.finishRound();
  });

  document.getElementById("clear-button").addEventListener("click", () => {
    if (game.screen !== "playing") return;
    clearTray(game);
    game.message = "Tray cleared — build a fresh word.";
    game.messageKind = "";
    afterAction(game, false);
  });

  document.getElementById("snip-button").addEventListener("click", () => {
    if (game.screen !== "playing") return;
    useSnip(game);
    afterAction(game, false);
  });

  document.getElementById("reshuffle-button").addEventListener("click", () => {
    if (game.screen !== "playing") return;
    reshuffleBelt(game);
    afterAction(game, false);
  });

  document.addEventListener("keydown", (event) => {
    if (game.screen !== "playing") {
      if (event.key === "Enter" && game.screen === "howto") {
        document.getElementById("start-button").click();
      }
      return;
    }
    if (event.key === "Enter") {
      const result = weaveWord(game);
      afterAction(game, !result.ok);
      if (game.screen === "end") hooks.finishRound();
    } else if (event.key === "Backspace") {
      event.preventDefault();
      game.selectedIds.pop();
      renderBelt(game);
      renderTray(game);
    } else if (event.key === "Escape") {
      clearTray(game);
      renderBelt(game);
      renderTray(game);
    } else if (event.key === "s" || event.key === "S") {
      useSnip(game);
      afterAction(game, false);
    } else if (event.key === "r" || event.key === "R") {
      reshuffleBelt(game);
      afterAction(game, false);
    }
  });
}
