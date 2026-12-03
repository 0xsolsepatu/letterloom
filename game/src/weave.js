// Weave: the game's rules and state. Pure logic — no DOM here.
// The Growing Weave: each woven word must be longer than the last (3, then 4,
// then 5, then 6, and it stays at 6). A snip cuts the requirement back to 3
// and redeals the belt. The Golden Thread: one belt tile glows gold; a word
// that uses it scores double, then the thread jumps to a new tile.
import { BELT_SIZE, dealBelt, mulberry32, refillBelt } from "./letterbag.js";
import { RARE_LETTERS, WORDS, isWord } from "./words.js";

export const ROUND_SECONDS = 120;
export const TAPESTRY_TARGET = 12;
export const MAX_MIN_LENGTH = 6;
export const START_SNIPS = 3;
export const START_RESHUFFLES = 2;

export function createGame(seed) {
  const random = mulberry32(seed);
  const dealt = dealBelt(random, 1);
  const game = {
    random,
    seed,
    screen: "howto",
    belt: dealt.tiles,
    nextTileId: dealt.nextId,
    selectedIds: [],
    woven: [],
    minLength: 3,
    snipsLeft: START_SNIPS,
    reshufflesLeft: START_RESHUFFLES,
    score: 0,
    secondsLeft: ROUND_SECONDS,
    goldenTileId: null,
    message: "Weave your first word — at least 3 letters.",
    messageKind: "",
    endReason: "",
    startedAt: 0,
  };
  placeGoldenThread(game);
  ensurePlayableWord(game);
  return game;
}

// Is there at least one word of the required length the belt can spell?
export function formableWord(game, minLength) {
  const counts = {};
  for (const tile of game.belt) counts[tile.letter] = (counts[tile.letter] || 0) + 1;
  for (const word of WORDS) {
    if (word.length < minLength) continue;
    const need = {};
    let ok = true;
    for (const letter of word) {
      need[letter] = (need[letter] || 0) + 1;
      if (need[letter] > (counts[letter] || 0)) { ok = false; break; }
    }
    if (ok) return word;
  }
  return null;
}

// Guarantee: after every deal and refill, the belt can spell at least one word
// of the required length. If the random tiles cannot, plant one such word's
// letters onto the belt — the player still has to find it, but the loom can
// never strand them with no legal move.
export function ensurePlayableWord(game) {
  if (formableWord(game, game.minLength) !== null) return;
  const candidates = [...WORDS].filter((word) => word.length === game.minLength);
  const planted = candidates[Math.floor(game.random() * candidates.length)];
  if (!planted) return;
  for (let i = 0; i < planted.length; i++) game.belt[i].letter = planted[i];
  placeGoldenThread(game);
}

function pickRandomTileId(game) {
  const free = game.belt.filter((tile) => !tile.golden);
  if (free.length === 0) return null;
  return free[Math.floor(game.random() * free.length)].id;
}

export function placeGoldenThread(game) {
  game.belt.forEach((tile) => { tile.golden = false; });
  const id = pickRandomTileId(game);
  if (id !== null) {
    game.goldenTileId = id;
    game.belt.find((tile) => tile.id === id).golden = true;
  }
}

export function startRound(game) {
  game.screen = "playing";
  game.startedAt = Date.now();
}

export function currentWord(game) {
  return game.selectedIds
    .map((id) => game.belt.find((tile) => tile.id === id).letter)
    .join("");
}

export function selectTile(game, tileId) {
  const tile = game.belt.find((t) => t.id === tileId);
  if (!tile || tile.used) return false;
  if (game.selectedIds.includes(tileId)) {
    game.selectedIds = game.selectedIds.filter((id) => id !== tileId);
  } else {
    game.selectedIds.push(tileId);
  }
  return true;
}

export function clearTray(game) {
  game.selectedIds = [];
}

function wordPoints(word, usesGolden) {
  let points = word.length * 10;
  for (const letter of word) if (RARE_LETTERS.has(letter)) points += 5;
  if (usesGolden) points *= 2;
  return points;
}

export function weaveWord(game) {
  const word = currentWord(game);
  if (word.length < 3) {
    game.message = "Too short — a woven word needs at least 3 letters.";
    game.messageKind = "bad";
    return { ok: false, reason: "short" };
  }
  if (word.length < game.minLength) {
    game.message = `The Growing Weave needs at least ${game.minLength} letters now — snip to cut it back to 3.`;
    game.messageKind = "bad";
    return { ok: false, reason: "growing" };
  }
  if (!isWord(word)) {
    game.score = Math.max(0, game.score - 5);
    game.message = `"${word.toUpperCase()}" is not in the loom's book — frayed, minus 5 points.`;
    game.messageKind = "bad";
    clearTray(game);
    return { ok: false, reason: "not-a-word" };
  }
  const usesGolden = game.selectedIds.includes(game.goldenTileId);
  const points = wordPoints(word, usesGolden);
  game.score += points;
  game.woven.push({ word, points, golden: usesGolden });
  const usedIds = new Set(game.selectedIds);
  game.belt = game.belt.filter((tile) => !usedIds.has(tile.id));
  const refilled = refillBelt(game.belt, game.nextTileId, game.random);
  game.belt = refilled.tiles;
  game.nextTileId = refilled.nextId;
  game.selectedIds = [];
  game.minLength = Math.min(word.length + 1, MAX_MIN_LENGTH);
  if (usesGolden) placeGoldenThread(game);
  ensurePlayableWord(game);
  game.message = usesGolden
    ? `Golden thread! "${word.toUpperCase()}" doubled — +${points} points.`
    : `"${word.toUpperCase()}" woven — +${points} points. Next word: at least ${game.minLength} letters.`;
  game.messageKind = usesGolden ? "golden-msg" : "good";
  if (game.woven.length >= TAPESTRY_TARGET) {
    endRound(game, "complete");
  }
  return { ok: true, word, points, golden: usesGolden };
}

export function useSnip(game) {
  if (game.snipsLeft <= 0) {
    game.message = "No snips left — weave on with the belt you have.";
    game.messageKind = "bad";
    return false;
  }
  game.snipsLeft--;
  game.minLength = 3;
  clearTray(game);
  const dealt = dealBelt(game.random, game.nextTileId);
  game.belt = dealt.tiles;
  game.nextTileId = dealt.nextId;
  placeGoldenThread(game);
  ensurePlayableWord(game);
  game.message = "Snip! The weave starts fresh at 3 letters, and the belt is redealt.";
  game.messageKind = "good";
  return true;
}

export function reshuffleBelt(game) {
  if (game.reshufflesLeft <= 0) {
    game.message = "No reshuffles left — weave on with the belt you have.";
    game.messageKind = "bad";
    return false;
  }
  game.reshufflesLeft--;
  clearTray(game);
  const dealt = dealBelt(game.random, game.nextTileId);
  game.belt = dealt.tiles;
  game.nextTileId = dealt.nextId;
  placeGoldenThread(game);
  ensurePlayableWord(game);
  game.message = "Belt reshuffled — fresh letters on the loom.";
  game.messageKind = "good";
  return true;
}

export function tickClock(game, elapsedSeconds) {
  if (game.screen !== "playing") return;
  game.secondsLeft = Math.max(0, ROUND_SECONDS - elapsedSeconds);
  if (game.secondsLeft <= 0) endRound(game, "time");
}

export function endRound(game, reason) {
  game.screen = "end";
  game.endReason = reason;
  if (reason === "complete") game.score += Math.round(game.secondsLeft) * 2;
}

export function longestWovenWord(game) {
  if (game.woven.length === 0) return "—";
  return game.woven.reduce((a, b) => (b.word.length >= a.word.length ? b : a)).word.toUpperCase();
}

export function bestWovenWord(game) {
  if (game.woven.length === 0) return "—";
  return game.woven.reduce((a, b) => (b.points >= a.points ? b : a)).word.toUpperCase();
}

export function rankTitle(game) {
  const woven = game.woven.length;
  if (game.endReason === "complete") return "MASTER WEAVER — a finished tapestry!";
  if (woven >= 9) return "Journeyman Weaver — so close to a full tapestry.";
  if (woven >= 6) return "Skilled Weaver — the loom is warming to you.";
  if (woven >= 3) return "Apprentice Weaver — the threads are learning your hands.";
  return "New Hands — every master weaver starts with one word.";
}

export { BELT_SIZE };
