/**
 * Mahon Region - rules hooks for the Poké-RP system.
 * Abilities that change type matchups are added to the Stats tab's weaknesses / resistances.
 */
Hooks.once("init", () => {
  const matchups = CONFIG.POKE_RP?.abilityMatchups;
  if (!matchups) return console.warn("Mahon Region | this version of Poké-RP is too old for ability matchups.");
  // Extraplanar: full immunity to moves of the Pokémon's own types.
  matchups["Extraplanar"] = { immuneOwnTypes: true };
});

/** Links from Poké-RP's own Pokémon to Mahon ones (shown in the Evolutions box while this module is active). */
const link = (direction, species, kind, extra = {}) => ({
  direction, species, kind, item: null, speed: null, stat: null, value: null, special: null, region: null,
  move: null, gender: null, game: null, ...extra
});
Hooks.once("init", () => {
  const evos = CONFIG.POKE_RP?.extraEvolutions;
  if (!evos) return console.warn("Mahon Region | this version of Poké-RP is too old for Mahon evolution links.");
  const add = (species, ...links) => (evos[species] ??= []).push(...links);
  // In Mahon, Mime Jr. evolves into Mahon's Mr. Mime.
  for (const s of ["Mime Jr.", "Mime Jr"]) add(s, link("to", "Mr. Mime (Mahonian Form)", "level", { region: "Mahon" }));
  // Klinklang can change into its Overdrive form (and Overdrive reverts to Klinklang).
  add("Klinklang", link("to", "Klinklang (Overdrive)", "form"));
});

/** Level-up moves for Mahon Pokémon (Poké-RP 1.0.7+): raising one from level 1 teaches its moves up to that level. */
Hooks.once("init", () => {
  const learnsets = CONFIG.POKE_RP?.extraLearnsets;
  if (!learnsets) return;   // older Poké-RP: no starting moves
  fetch("modules/mahon-region/data/learnsets.json").then(r => r.json())
    .then(data => Object.assign(learnsets, data))
    .catch(err => console.error("Mahon Region | couldn't load learnsets", err));
});

/** Cleansing Cloth: when an encounter ends, Pokémon holding one are cured of every non-volatile status condition
 *  (poisoning, bad poisoning, paralysis, sleep, burns and freezing). */
const CLEANSED = ["poison", "badlyPoisoned", "paralysis", "sleep", "burn", "frozen"];
Hooks.on("deleteCombat", async (combat) => {
  if (!game.user.isActiveGM) return;
  const cured = [];
  for (const combatant of combat.combatants) {
    const actor = combatant.actor;
    if (actor?.type !== "pokemon") continue;
    const held = actor.items.get(actor.system.activeItem);
    if (held?.name !== "Cleansing Cloth") continue;
    const active = CLEANSED.filter(id => actor.statuses.has(id));
    if (!active.length) continue;
    for (const id of active) await actor.toggleStatusEffect(id, { active: false });
    cured.push(actor.name);
  }
  if (cured.length) ChatMessage.implementation.create({
    content: `<p>${cured.join(", ")} ${cured.length === 1 ? "was" : "were"} cleansed by the Cleansing Cloth!</p>`
  });
});
