/**
 * The jester (Roger Moore, "The Jester", Dragon #60, April 1982, p.45-49).
 * Pure data and functions, no Foundry calls, so the tests can load it directly.
 */
export const KEY = "jester";
export const LIST = "jester";
export const MID = "frpg1e-jester";
export const SRC = "Dragon #60 p.45-49";

/** Jester Table I (p.46): minimum experience, titles. 200,000 a level beyond 14th. */
export const XP = [0, 1101, 2201, 4501, 9001, 18001, 36001, 64001, 100001, 140001, 200001, 400001, 600001, 800001];
export const XP_STEP = 200000;
export const TITLES = ["Wit", "Comic", "Clown", "Buffoon", "Joker", "Trickster", "Harlequin", "Merryandrew", "Jester", "High Jester"];
export const title = L => (L <= 10 ? TITLES[Math.max(1, L) - 1] : `High Jester (${ord(L)})`);
export const hpText = L => (L <= 10 ? `${Math.max(1, L)}` : `10+${2 * (L - 10)}`);

/** Jester Table II (p.46): [new languages, climb walls, pick pockets, catch object]. */
export const SKILLS = [null,
  [1, 75, null, 81], [0, 77, null, 82], [1, 79, 30, 83], [0, 81, 35, 84], [1, 83, 40, 85], [0, 85, 45, 86], [1, 87, 50, 87],
  [0, 89, 55, 88], [1, 91, 60, 89], [0, 92, 65, 90], [1, 93, 70, 91], [0, 94, 80, 92], [1, 95, 90, 93], [0, 96, 100, 94],
  [1, 97, 105, 95], [0, 98, 110, 96], [1, 99, 115, 97], [0, 99, 125, 98], [1, 99, 125, 99]];
export const MAX_TABLE = 19;
export const skillRow = L => SKILLS[Math.min(MAX_TABLE, Math.max(1, L))];
export const languages = L => Array.from({ length: Math.min(L, MAX_TABLE) }, (_, i) => SKILLS[i + 1][0]).reduce((a, b) => a + b, 0) + (L > MAX_TABLE ? Math.ceil((L - MAX_TABLE) / 2) : 0);

/** Spells by jester level (Table II). */
export const SPELLS = { 2: [1], 3: [2], 4: [2, 1], 5: [3, 2], 6: [3, 2, 1], 7: [4, 3, 2], 8: [4, 3, 2, 1], 9: [4, 4, 3, 2], 10: [4, 4, 3, 2, 1],
  11: [4, 4, 4, 3, 2], 12: [4, 4, 4, 3, 2, 1], 13: [4, 4, 4, 4, 3, 2], 14: [4, 4, 4, 4, 3, 2, 1], 15: [4, 4, 4, 4, 4, 3, 2],
  16: [4, 4, 4, 4, 4, 3, 2, 1], 17: [4, 4, 4, 4, 4, 4, 3, 2], 18: [4, 4, 4, 4, 4, 4, 4, 3], 19: [4, 4, 4, 4, 4, 4, 4, 4] };

/** PHB thief adjustments: race [pick pockets, climb walls]; dexterity for pick pockets. */
export const RACE_ADJ = { dwarf: [0, -10], elf: [5, 0], gnome: [0, -15], "half-elf": [10, 0], halfling: [5, -15], "half-orc": [-5, 5], human: [0, 0] };
export const DEX_PP = { 9: -15, 10: -10, 11: -5, 17: 5, 18: 10 };
export const baseRace = r => { const s = String(r ?? "human"); return s.startsWith("half-elf") ? "half-elf" : s.startsWith("half-orc") ? "half-orc" : s.split("-")[0]; };
export function thiefChances(L, race, dex) {
  const [, cw, pp] = skillRow(L);
  const ra = RACE_ADJ[baseRace(race)] ?? [0, 0];
  const d = dex >= 9 ? (DEX_PP[Math.min(18, dex)] ?? 0) : 0;
  return { cw: cw + ra[1], pp: pp === null ? null : pp + ra[0] + d };
}

export const MINIMUMS = { int: 12, wis: 12, cha: 13, dex: 9 };
/** Human, half-elf, gnome unlimited; halfling 12, elf 10, dwarf 6, half-orc 4; others not allowed. */
export function raceLimit(race) {
  const b = baseRace(race);
  const LIM = { human: null, "half-elf": null, gnome: null, halfling: 12, elf: 10, dwarf: 6, "half-orc": 4 };
  return b in LIM ? LIM[b] : 0;
}
export const ALLOWED_WEAPONS = /club|dagger|scimitar|sling|staff|sword, (short|long|broad)/i;

export function classDef() {
  return {
    label: "Jester (Dragon #60)", source: "Dragon #60", src: "Dragon #60",
    hitDie: 6, firstDice: 1, maxHD: 10, afterHP: 2, matrix: "thief", save: "thief",
    fighterCon: false, nonProf: -3,
    spells: [{ list: LIST, progression: "jester" }], wisBonusSpells: false,
    // two weapons at first, a new one every four levels (as a thief); nonweapon slots as a thief
    profSlots: [2, 3, 1, 1, 4],
    xp: XP, xpStep: XP_STEP
  };
}
export const ord = n => `${n}${[, "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? "th"}`;
