// Letterbag: deals the loom belt's tiles. Letters are drawn with English-like
// frequencies, and the belt always keeps at least four vowels so a word is
// always reachable. A seeded random source keeps screenshot states repeatable.
export const BELT_SIZE = 12;
export const MIN_VOWELS_ON_BELT = 4;

const VOWELS = "aeiou";
// Frequency-weighted pool: common letters appear more often, rare ones rarely.
const LETTER_POOL =
  "eeeeeeeeeeee" + "aaaaaaaaa" + "iiiiiiiii" + "oooooooo" + "nnnnnn" + "rrrrrr" +
  "tttttt" + "llll" + "ssss" + "uuuu" + "dddd" + "gggg" + "bbbb" + "cccc" +
  "mmmm" + "pppp" + "ffff" + "hhhh" + "vvvv" + "wwww" + "yyyy" + "kk" + "jj" +
  "xx" + "qq" + "zz";

export function mulberry32(seed) {
  let value = seed >>> 0;
  return function nextRandom() {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomLetter(random) {
  return LETTER_POOL[Math.floor(random() * LETTER_POOL.length)];
}

function randomVowel(random) {
  return VOWELS[Math.floor(random() * VOWELS.length)];
}

function countVowels(tiles) {
  return tiles.filter((tile) => VOWELS.includes(tile.letter)).length;
}

function makeTile(id, letter) {
  return { id, letter, golden: false, used: false };
}

export function dealBelt(random, startId) {
  const tiles = [];
  for (let i = 0; i < BELT_SIZE; i++) tiles.push(makeTile(startId + i, randomLetter(random)));
  enforceVowelFloor(tiles, random);
  return { tiles, nextId: startId + BELT_SIZE };
}

function enforceVowelFloor(tiles, random) {
  let guard = 0;
  while (countVowels(tiles) < MIN_VOWELS_ON_BELT && guard < 40) {
    guard++;
    const consonants = tiles.filter((tile) => !VOWELS.includes(tile.letter));
    if (consonants.length === 0) break;
    const victim = consonants[Math.floor(random() * consonants.length)];
    victim.letter = randomVowel(random);
  }
}

// Refill the belt back to full after tiles were woven away, keeping the vowel floor.
export function refillBelt(tiles, nextId, random) {
  const fresh = tiles.slice();
  let id = nextId;
  while (fresh.length < BELT_SIZE) {
    fresh.push(makeTile(id, randomLetter(random)));
    id++;
  }
  enforceVowelFloor(fresh, random);
  return { tiles: fresh, nextId: id };
}
