/**
 * Talynia Region - rules hooks for the Poké-RP system.
 * The hooks below are ready to fill in as Talynia content is added (see Mahon Region's script for worked examples).
 */

/** Abilities that change type matchups, e.g. matchups["Ability Name"] = { immuneOwnTypes: true }. */
Hooks.once("init", () => {
  const matchups = CONFIG.POKE_RP?.abilityMatchups;
  if (!matchups) return console.warn("Talynia Region | this version of Poké-RP is too old for ability matchups.");
  matchups["Flame Dancer"] = { immune: ["fire"], note: "Fire-type moves boost its Attack instead." };
  matchups["Magma Core"] = { immune: ["water"], note: "Water-type moves raise its Defense and Sp. Def instead." };
});

/** Evolution / form links from Poké-RP's own Pokémon to Talynia ones (shown in the Evolutions box). */
const link = (direction, species, kind, extra = {}) => ({
  direction, species, kind, item: null, speed: null, stat: null, value: null, special: null, region: null,
  move: null, gender: null, game: null, ...extra
});
Hooks.once("init", () => {
  const evos = CONFIG.POKE_RP?.extraEvolutions;
  if (!evos) return;
  const add = (species, ...links) => (evos[species] ??= []).push(...links);
  const talynia = (species, method) => link("to", species, "special", { special: method, method, region: "Talynia" });
  add("Ponyta (Galarian Form)", talynia("Rapidash (Talynian Form)", "Lv 40 + healed with 3 Enigma Berries"));
  add("Dragonair", talynia("Dragonite (Talynian Form)", "Lv 55 knowing Psycho Shift"));
  add("Golett", talynia("Golurk (Talynian Form)", "Lv 42 in OoB ruins"));
  add("Magikarp", talynia("Gyarados (Talynian Form)", "Lv 20 in Sandsea Plains"));
});

/** Level-up moves for Talynia Pokémon: data/learnsets.json, { "Species": [[level, moveUuid], ...] }. */
Hooks.once("init", () => {
  const learnsets = CONFIG.POKE_RP?.extraLearnsets;
  if (!learnsets) return;
  fetch("modules/talynia-region/data/learnsets.json").then(r => r.json())
    .then(data => Object.assign(learnsets, data))
    .catch(err => console.error("Talynia Region | couldn't load learnsets", err));
});
