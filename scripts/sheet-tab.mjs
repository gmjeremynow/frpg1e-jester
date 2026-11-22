/** Jester tab on the character and NPC sheets: title, skills with rolls, special abilities and reminders. */
import * as JE from "./rules.mjs";

const esc = s => (globalThis.foundry?.utils?.escapeHTML ? foundry.utils.escapeHTML(String(s ?? "")) : String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]));
const box = (title, body) => `<div class="box"><h3 class="box-title">${title}</h3>${body}</div>`;

export function renderJesterTab(app, element) {
  const root = element instanceof HTMLElement ? element : element?.[0] ?? app.element;
  const actor = app.actor ?? app.document;
  if (!root || !actor || !["character", "npc"].includes(actor.type)) return;
  const tabs = root.querySelector(".sheet-tabs"), scroll = root.querySelector(".tab-scroll");
  root.querySelector(".tab-body[data-tab='jester']")?.remove();
  tabs?.querySelector("[data-tab='jester']")?.remove();
  const html = tabHTML(actor);
  if (!tabs || !scroll || !html) return;
  const btn = document.createElement("button");
  btn.type = "button"; btn.dataset.action = "sheetTab"; btn.dataset.tab = "jester"; btn.textContent = "Jester";
  tabs.append(btn);
  const sec = document.createElement("section");
  sec.className = "tab-body je-tab"; sec.dataset.tab = "jester"; sec.innerHTML = html;
  scroll.append(sec);
  if (app._tab === "jester") { btn.classList.add("active"); sec.classList.add("active"); }
  sec.querySelectorAll("[data-je-roll]").forEach(b => b.addEventListener("click", () => rollJester(actor, b.dataset.jeRoll)));
}

export function chances(actor) {
  const s = actor.system;
  const c = (s.classInfo ?? []).find(x => x.key === JE.KEY);
  if (!c) return null;
  const L = Math.max(1, c.level ?? 1);
  const t = JE.thiefChances(L, s.details?.race, s.abilities?.dex?.value ?? 10);
  return { L, cw: t.cw, pp: t.pp, catch: JE.skillRow(L)[3], misfire: null };
}

/** The tab's HTML, or "" when the actor has no jester class. */
export function tabHTML(actor) {
  const ch = chances(actor);
  if (!ch) return "";
  const { L } = ch;
  const s = actor.system;
  const row = (key, label, pct, note) => `<tr><th>${label}</th><td>${pct === null ? "—" : `<strong>${pct}%</strong>`}</td><td>${pct === null ? "" : `<button type="button" data-je-roll="${key}"><i class="fa-solid fa-dice-d20"></i> Roll</button>`}</td><td class="hint">${note}</td></tr>`;
  const out = [];
  out.push(box(`Jester ${L}: ${esc(JE.title(L))} <span class="hint">(${JE.SRC})</span>`, `
    <table class="je-table">
      ${row("cw", "Climb walls", ch.cw, "Includes the PHB thief racial adjustment (the article cites PHB p.16).")}
      ${row("pp", "Pick pockets", ch.pp, ch.pp === null ? "From 3rd level." : "As a thief two levels lower; includes race and dexterity.")}
      ${row("catch", "Catch object", ch.catch, "A grenade-like object, dagger or dart tossed at the jester from within 10': catch it and (same segment) throw it back; nothing else that round, up to 3 times. One hand free, with no glove or covering.")}
    </table>
    <table class="je-table">
      <tr><th>Hit dice</th><td>${JE.hpText(L)} (d6)</td><td class="hint">10 dice at 10th level, then 2 hit points a level.</td></tr>
      <tr><th>Extra languages</th><td>${JE.languages(L)}</td><td class="hint">One at each odd-numbered level (DMG p.102 table, if the DM wishes; re-roll if known).</td></tr>
      <tr><th>Saves</th><td>Thief table, +1</td><td class="hint">Applied on the Record tab.</td></tr>
      <tr><th>Initiative</th><td>+1</td><td class="hint">On initiative rolls against all opponents (outrageous manners and dress).</td></tr>
    </table>`));
  const abil = [
    [1, `<strong>Morale:</strong> by loud words and gestures, raise allies' morale 10% and lower enemies' 10% within 60', while doing other things. Starts after one round; lasts while the jester keeps it up (at most 6 turns, then hoarse) plus 2-8 turns. Only those who understand the jester's language; no saving throw. Silence, paralysis, hold and the like prevent it.`],
    [1, `<strong>Ventriloquism:</strong> as the spell, but not magical: 1" radius (10' indoors, 30' outdoors; printed "& 1” radius"). Each listener has a 10% chance per point of intelligence above the jester's to discover the ruse (once a round).`],
    [1, `<strong>Insanity:</strong> immune to insanity of any sort, no matter what anyone else thinks (not confusion spells and the like).`],
    [16, `<strong>Prince of Fools:</strong> may read and use magic-user and illusionist scrolls as a 10th level thief, with the same chances of misunderstanding or backfire; a backfire has only a 10% chance to affect the jester.`]];
  out.push(box("Abilities", `<ul class="je-list">${abil.map(([lv, t]) => `<li class="${L >= lv ? "" : "je-later"}">${L >= lv ? "" : `<em>From ${JE.ord(lv)} level:</em> `}${t}</li>`).join("")}</ul>`));
  out.push(box("Spells", `<p class="hint">Enchantment/charm spells, from 2nd level (Spells tab). Each casting has a 1% chance per spell level to misfire. Spells are researched and recorded in a spell book that only jesters can use; they can be cast in leather armor.</p>
    <p><button type="button" data-je-roll="misfire"><i class="fa-solid fa-dice-d20"></i> Misfire check</button></p>`));
  out.push(box("Rules to remember", `<ul class="je-list">
    <li>Always a non-player character. Intelligence and wisdom 12, charisma 13, dexterity 9 or more; all three of intelligence, wisdom and dexterity 16+: +10% experience. Neutral good, chaotic good, neutral or chaotic neutral.</li>
    <li>Leather armor and small shields of any sort. Clubs, daggers, scimitars, slings, staves, short, long or broad swords; oil but never poison (too much poison turns a jester evil, irrevocably). Attacks on the thief table, but no back stab.</li>
    <li>Magic items: leather armor, small shields and weapons of the permitted types; items usable by all classes or restricted to none.</li>
    <li>Henchmen of any level and class except paladins, assassins, monks, and lawful or evil characters. No castles or followers. May perform at arenas, in any city or on any street corner${L >= 9 ? "; from 9th level, a fun house or carnival" : ""}.</li>
  </ul>`));
  return out.join("");
}

export async function rollJester(actor, kind) {
  const ch = chances(actor);
  if (!ch) return null;
  if (kind === "misfire") {
    const lv = Number(await foundry.applications.api.DialogV2.prompt({ window: { title: "Misfire check" }, rejectClose: false,
      content: `<div class="form-group"><label>Spell level</label><input type="number" name="lv" value="1" min="1" max="8"></div>`,
      ok: { callback: (e, b) => b.form.elements.lv.value } })) || 0;
    if (!lv) return null;
    const r = await new Roll("1d100").evaluate();
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), rolls: [r],
      content: `<div class="frpg1e-card"><header class="card-head"><div><div class="card-title">${esc(actor.name)}: spell misfire check</div><div class="card-sub">Level ${lv} spell, ${lv}%</div></div></header><div class="roll-line"><span class="adnd-big">${r.total}</span> <strong>${r.total <= lv ? "Misfire: no effect" : "The spell works"}</strong></div></div>` });
  }
  const [label, pct] = { cw: ["Climb walls", ch.cw], pp: ["Pick pockets", ch.pp], catch: ["Catch object", ch.catch] }[kind] ?? [];
  if (pct === null || pct === undefined) return null;
  const r = await new Roll("1d100").evaluate();
  const ok = r.total <= Math.min(99, pct);
  return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), rolls: [r],
    content: `<div class="frpg1e-card"><header class="card-head"><div><div class="card-title">${esc(actor.name)}: ${label}</div><div class="card-sub">Jester ${ch.L}, ${pct}%</div></div></header><div class="roll-line"><span class="adnd-big">${r.total}</span> <strong>${ok ? "Success" : "Failure"}</strong></div>${kind === "catch" ? `<p>${ok ? "Caught: may throw it back this segment (non-proficiency penalty if not trained with it)." : "Not caught. The jester is struck only if the thrower's attack roll hit."}</p>` : ""}</div>` });
}
