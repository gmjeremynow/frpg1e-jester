/**
 * Jester (Dragon #60) for 1e FRPG (Table Edition). An optional add-on: enable or disable it in Manage Modules.
 * Registers the jester and its spell list from "The Jester" (Roger Moore, Dragon #60, April 1982),
 * adds a Jester tab, and builds world compendia with the spells and the rules.
 */
import * as JE from "./rules.mjs";
import { renderJesterTab } from "./sheet-tab.mjs";
import { offerImport, importCompendia } from "./compendia.mjs";

const MID = JE.MID;
let API = null;

Hooks.once("frpg1e.init", api => {
  API = api;
  if (!api.registerSpellList || !api.hideClasses) { console.error(`${MID} | needs 1e FRPG 0.37.0 or later`); return; }
  api.registerSpellList(JE.LIST, "Jester");
  api.registerSpellProgression("jester", JE.SPELLS);
  api.registerClass(JE.KEY, JE.classDef());
});

Hooks.once("init", () => {
  game.settings.register(MID, "compendiaVersion", { scope: "world", config: false, type: String, default: "" });
  game.settings.registerMenu(MID, "rebuild", { name: "Jester compendia", label: "Rebuild the jester compendia", icon: "fa-solid fa-book",
    type: class extends foundry.applications.api.ApplicationV2 { render() { importCompendia({ confirm: true }); return this; } }, restricted: true });
  game.jester = { importCompendia, rules: JE };
});

Hooks.once("ready", () => {
  if (!API?.registerSpellList) ui.notifications.error("Jester needs 1e FRPG (Table Edition) 0.37.0 or later.", { permanent: true });
  else if (game.user.isGM) offerImport();
});

/** Saves on the thief table at +1 on all; requirement notes on the Record tab. */
export function prepareJester(sys, items = []) {
  const classes = sys.classInfo ?? [];
  const c = classes.find(x => x.key === JE.KEY);
  if (!c) return;
  const R = globalThis.game?.frpg1e?.Rules;
  const L = Math.max(1, c.level ?? 1);
  if (R?.SAVE_KEYS && sys.saves) {
    for (const k of R.SAVE_KEYS) {
      const s = sys.saves[k];
      if (!s) continue;
      const base = R.saveRow("thief", L)[k] - 1;
      s.value += base - s.base;
      s.base = base;
    }
  }
  const notes = sys.settingNotes ?? (sys.settingNotes = []);
  const T = "Jester (Dragon #60)";
  const ab = sys.abilities ?? {};
  const low = Object.entries(JE.MINIMUMS).filter(([k, m]) => (ab[k]?.value ?? 0) < m).map(([k, m]) => `${k.toUpperCase()} ${m}`);
  if (low.length) notes.push(`${T}: below the minimum ability scores (${low.join(", ")}).`);
  const limit = JE.raceLimit(sys.details?.race);
  if (limit === 0) notes.push(`${T}: jesters are human, half-elf, gnome, halfling, elf, dwarf or half-orc.`);
  else if (limit && L > limit) notes.push(`${T}: this race can reach ${JE.ord(limit)} level at most.`);
  if (classes.length > 1) notes.push(`${T}: the jester class cannot be combined with any other class.`);
  const al = String(sys.details?.alignment ?? "").toLowerCase();
  if (al && (/lawful|evil|^l[gne]$|^[lnc]e$/.test(al))) notes.push(`${T}: a lawful or evil jester at once becomes a thief with only climbing and pick pockets, until the alignment is changed back (then a month's rest).`);
  const list = Array.isArray(items) ? items : [...(items ?? [])];
  for (const a of list.filter(i => i.type === "armor" && i.system?.equipped)) {
    const ok = a.system.kind === "shield" ? /small|buckler/i.test(a.name) : /^leather armor/i.test(a.name);
    if (!ok) notes.push(`${T}: leather armor and small shields only (${a.name}).`);
  }
  for (const w of list.filter(i => i.type === "weapon" && !JE.ALLOWED_WEAPONS.test(i.name) && !i.system?.natural))
    notes.push(`${T}: ${w.name} is not a jester's weapon (clubs, daggers, scimitars, slings, staves, short, long or broad swords).`);
}
Hooks.on("frpg1e.prepareCharacter", (sys, items) => prepareJester(sys, items));
Hooks.on("renderCharacterSheet", (app, element) => renderJesterTab(app, element));
