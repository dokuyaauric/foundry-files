/**
 * Static configuration for the Poké-RP system.
 */
export const SYSTEM_ID = "poke-rp";
export const PATH = `systems/${SYSTEM_ID}`;

export const CONFIG_PL = {};

/** Defensive type chart (verified against the main-series games' type chart). */
CONFIG_PL.typeChart = {
  none: { weak: [], resist: [], immune: [], color: '#2D2718' },
  normal: { weak: ["fighting"], resist: [], immune: ["ghost"], color: '#828282' },
  bug: { weak: ["fire", "flying", "rock"], resist: ["fighting", "grass", "ground"], immune: [], color: '#9f9f28' },
  dark: { weak: ["bug", "fairy", "fighting"], resist: ["dark", "ghost"], immune: ["psychic"], color: '#4f4747' },
  dragon: { weak: ["dragon", "fairy", "ice"], resist: ["electric", "fire", "grass", "water"], immune: [], color: '#576fbc' },
  electric: { weak: ["ground"], resist: ["flying", "steel", "electric"], immune: [], color: '#dfbc28' },
  fairy: { weak: ["poison", "steel"], resist: ["bug", "dark", "fighting"], immune: ["dragon"], color: '#e291e2' },
  fighting: { weak: ["fairy", "flying", "psychic"], resist: ["bug", "dark", "rock"], immune: [], color: '#e49021' },
  fire: { weak: ["ground", "rock", "water"], resist: ["bug", "fairy", "fire", "grass", "ice", "steel"], immune: [], color: '#e4613e' },
  flying: { weak: ["electric", "ice", "rock"], resist: ["bug", "fighting", "grass"], immune: ["ground"], color: '#74aad0' },
  ghost: { weak: ["dark", "ghost"], resist: ["bug", "poison"], immune: ["fighting", "normal"], color: '#6f4570' },
  grass: { weak: ["bug", "fire", "flying", "ice", "poison"], resist: ["electric", "grass", "ground", "water"], immune: [], color: '#439837' },
  ground: { weak: ["grass", "ice", "water"], resist: ["poison", "rock"], immune: ["electric"], color: '#a4733c' },
  ice: { weak: ["fighting", "fire", "rock", "steel"], resist: ["ice"], immune: [], color: '#47c8c8' },
  poison: { weak: ["ground", "psychic"], resist: ["bug", "fairy", "fighting", "grass", "poison"], immune: [], color: '#9354cb' },
  psychic: { weak: ["bug", "dark", "ghost"], resist: ["fighting", "psychic"], immune: [], color: '#e96c8d' },
  rock: { weak: ["grass", "ground", "fighting", "steel", "water"], resist: ["fire", "flying", "normal", "poison"], immune: [], color: '#a9a481' },
  steel: { weak: ["fighting", "fire", "ground"], resist: ["bug", "dragon", "flying", "fairy", "grass", "ice", "normal", "psychic", "rock", "steel"], immune: ["poison"], color: '#74b0cb' },
  water: { weak: ["electric", "grass"], resist: ["fire", "ice", "steel", "water"], immune: [], color: '#3099e1' },
};
CONFIG_PL.types = Object.keys(CONFIG_PL.typeChart);

/** Icon a move uses for its type; a move's image follows its type unless you set a custom image. */
export function typeIcon(type) {
  return (!type || type === "none") ? `${PATH}/images/types/typeless.svg` : `${PATH}/images/types/${type}.svg`;
}
export function isTypeIcon(img) {
  return !img || img === "icons/svg/item-bag.svg" || /\/images\/types\/\w+\.svg$/.test(img);
}
CONFIG_PL.categoryIcons = {
  physical: `${PATH}/images/icons/moves/physical.svg`,
  special: `${PATH}/images/icons/moves/special.svg`,
  support: `${PATH}/images/icons/moves/status.svg`
};
CONFIG_PL.defaultIcons = { ability: "icons/svg/book.svg", item: "icons/svg/item-bag.svg" };

CONFIG_PL.typeLabels = Object.fromEntries(CONFIG_PL.types.map(t => [t, t === "none" ? "None" : t.charAt(0).toUpperCase() + t.slice(1)]));

CONFIG_PL.moveCategories = { physical: "Physical", special: "Special", support: "Status", "physical/special": "Varies" };

CONFIG_PL.moveTargets = {
  "Foe": "One Foe", "Random Foe": "Random Foe", "All Foes": "All Foes", "Self": "User", "Ally": "Ally",
  "All Allies": "User and Allies", "Area": "Area", "Battlefield": "Battlefield",
  "Foe's Battlefield": "Foes' Side", "Ally's Battlefield": "User's Side"
};

CONFIG_PL.moveTags = {
  contact: "Makes contact", sound: "Sound", punch: "Punch", bite: "Bite", slicing: "Slicing",
  wind: "Wind", powder: "Powder", ballistic: "Ballistic"
};

CONFIG_PL.pockets = {
  heldItem: "Held Items", medicine: "Medicine", berry: "Berries", pokeball: "Poké Balls", battle: "Battle Items",
  evolutionItem: "Evolution Items", item: "Items", keyItem: "Key Items", technicalMachine: "Technical Machines"
};

// Ribbons & Marks: kinds and the groups shown on a Pokémon's Ribbons tab.
CONFIG_PL.ribbonKinds = { ribbon: "Ribbon", mark: "Mark" };
CONFIG_PL.ribbonCategories = { League: "League", Contest: "Contest", Battle: "Battle", Memorial: "Memorial", Gift: "Gift", Mark: "Mark", Custom: "Custom" };

CONFIG_PL.genders = { neutral: "None", male: "Male", female: "Female", genderless: "Genderless" };
CONFIG_PL.genderImages = {
  male: `${PATH}/images/icons/msymbol2.png`,
  female: `${PATH}/images/icons/fsymbol2.png`,
  genderless: `${PATH}/images/icons/osymbol2.png`,
  nonbinary: `${PATH}/images/icons/osymbol2.png`
};
// Trainers: gender (shown with the ♂ / ♀ / genderless icons) plus free-text pronouns.
CONFIG_PL.trainerGenders = { "": "—", male: "Male", female: "Female", nonbinary: "Non-Binary" };

CONFIG_PL.variations = { none: "None", shiny: "Shiny", chromatic: "Chromatic" };
CONFIG_PL.variationImages = {
  shiny: `${PATH}/images/icons/shiny.png`,
  chromatic: `${PATH}/images/icons/chromatic.png`
};

CONFIG_PL.natures = Object.fromEntries([
  "Hardy", "Lonely", "Brave", "Adamant", "Naughty", "Bold", "Docile", "Relaxed", "Impish", "Lax", "Timid", "Hasty",
  "Serious", "Jolly", "Naive", "Modest", "Mild", "Quiet", "Bashful", "Rash", "Calm", "Gentle", "Sassy", "Careful", "Quirky"
].map(n => [n.toLowerCase(), n]));

/** Nature effects, in the games' order: each row raises one stat, each column lowers one (same stat = no change).
 *  Flavours: a nature likes the flavour of the stat it raises and dislikes the one it lowers. */
const NATURE_ORDER = ["atk", "def", "spe", "spa", "spd"];
const FLAVORS = { atk: "Spicy", def: "Sour", spe: "Sweet", spa: "Dry", spd: "Bitter" };
CONFIG_PL.natureEffects = Object.fromEntries(Object.keys(CONFIG_PL.natures).map((key, i) => {
  const up = NATURE_ORDER[Math.floor(i / 5)], down = NATURE_ORDER[i % 5];
  return [key, up === down ? { up: null, down: null, likes: null, dislikes: null }
    : { up, down, likes: FLAVORS[up], dislikes: FLAVORS[down] }];
}));
// Mints: a Pokémon given a mint keeps its nature (and its tastes) but gets the mint's stat changes.
CONFIG_PL.mints = { "": "No mint", ...Object.fromEntries(Object.entries(CONFIG_PL.natures).map(([k, n]) => [k, `${n} Mint`])) };

CONFIG_PL.statLabels = { hp: "HP", atk: "Attack", def: "Defense", spa: "Sp. Atk", spd: "Sp. Def", spe: "Speed" };
CONFIG_PL.statColors = { hp: "#69dc12", atk: "#efcc18", def: "#e86412", spa: "#14c3f1", spd: "#4a6adf", spe: "#d51dad" };

/** Token status conditions (core status effect list replacement). */
CONFIG_PL.statusEffects = [
  { id: "fainted", name: "Fainted", img: `${PATH}/images/ailments/fainted.svg` },
  { id: "burn", name: "Burned", img: `${PATH}/images/ailments/burn.svg` },
  { id: "poison", name: "Poisoned", img: `${PATH}/images/ailments/poisoned.svg` },
  { id: "badlyPoisoned", name: "Badly Poisoned", img: `${PATH}/images/ailments/poisoned.svg` },
  { id: "paralysis", name: "Paralyzed", img: `${PATH}/images/ailments/paralyzed.svg` },
  { id: "sleep", name: "Asleep", img: `${PATH}/images/ailments/asleep.svg` },
  { id: "frozen", name: "Frozen", img: `${PATH}/images/ailments/frozen.svg` },
  { id: "confused", name: "Confused", img: "icons/svg/daze.svg" },
  { id: "flinch", name: "Flinched", img: "icons/svg/stoned.svg" },
  { id: "infatuated", name: "Infatuated", img: "icons/svg/regen.svg" },
  { id: "dynamax", name: "Dynamaxed", img: `${PATH}/images/ailments/dynamax.svg` }
];

/** Poké Balls a Pokémon can be caught in (value: item image name). Blank = not recorded. */
CONFIG_PL.pokeBalls = {
  "": "—",
  "poke-ball": "Poké Ball", "great-ball": "Great Ball", "ultra-ball": "Ultra Ball", "master-ball": "Master Ball",
  "premier-ball": "Premier Ball", "safari-ball": "Safari Ball", "sport-ball": "Sport Ball", "park-ball": "Park Ball",
  "fast-ball": "Fast Ball", "level-ball": "Level Ball", "lure-ball": "Lure Ball", "heavy-ball": "Heavy Ball",
  "love-ball": "Love Ball", "friend-ball": "Friend Ball", "moon-ball": "Moon Ball", "net-ball": "Net Ball",
  "dive-ball": "Dive Ball", "nest-ball": "Nest Ball", "repeat-ball": "Repeat Ball", "timer-ball": "Timer Ball",
  "luxury-ball": "Luxury Ball", "dusk-ball": "Dusk Ball", "heal-ball": "Heal Ball", "quick-ball": "Quick Ball",
  "cherish-ball": "Cherish Ball", "dream-ball": "Dream Ball", "beast-ball": "Beast Ball", "strange-ball": "Strange Ball",
  "lapoke-ball": "Poké Ball (Hisui)", "lagreat-ball": "Great Ball (Hisui)", "laultra-ball": "Ultra Ball (Hisui)",
  "laheavy-ball": "Heavy Ball (Hisui)", "laleaden-ball": "Leaden Ball", "lagigaton-ball": "Gigaton Ball",
  "lafeather-ball": "Feather Ball", "lawing-ball": "Wing Ball", "lajet-ball": "Jet Ball", "laorigin-ball": "Origin Ball"
};

/** Damage multiplier of an attacking type against a list of defending types. */
export function typeMultiplier(attacking, defending) {
  let mult = 1;
  for (const t of defending) {
    const chart = CONFIG_PL.typeChart[t];
    if (!chart || t === "none") continue;
    if (chart.immune.includes(attacking)) return 0;
    if (chart.weak.includes(attacking)) mult *= 2;
    if (chart.resist.includes(attacking)) mult /= 2;
  }
  return mult;
}

/**
 * Abilities that change how attacking types hit this Pokémon.
 * immune: types that do nothing; mult: extra multiplier per type; note: shown under the matchups for effects
 * that don't fit the ×2/×½ buckets.
 */
export const ABILITY_MATCHUPS = {
  "Levitate": { immune: ["ground"] },
  "Earth Eater": { immune: ["ground"] },
  "Flash Fire": { immune: ["fire"] },
  "Well-Baked Body": { immune: ["fire"] },
  "Water Absorb": { immune: ["water"] },
  "Storm Drain": { immune: ["water"] },
  "Dry Skin": { immune: ["water"], note: "Fire-type moves deal 1.25× damage." },
  "Volt Absorb": { immune: ["electric"] },
  "Lightning Rod": { immune: ["electric"] },
  "Motor Drive": { immune: ["electric"] },
  "Sap Sipper": { immune: ["grass"] },
  "Thick Fat": { mult: { fire: 0.5, ice: 0.5 } },
  "Heatproof": { mult: { fire: 0.5 } },
  "Water Bubble": { mult: { fire: 0.5 } },
  "Purifying Salt": { mult: { ghost: 0.5 } },
  "Fluffy": { mult: { fire: 2 }, note: "Contact moves deal half damage." },
  "Wonder Guard": { wonderGuard: true },
  "Delta Stream": { deltaStream: true },
  "Primordial Sea": { immune: ["fire"], note: "Fire-type moves fail in heavy rain." },
  "Desolate Land": { immune: ["water"], note: "Water-type moves fail in extremely harsh sunlight." },
  "Filter": { note: "Super-effective hits deal ¾ damage." },
  "Solid Rock": { note: "Super-effective hits deal ¾ damage." },
  "Prism Armor": { note: "Super-effective hits deal ¾ damage." },
  "Tera Shell": { note: "At full HP, every damaging hit is not very effective." }
};

/**
 * Buckets every attacking type by its multiplier against the defender's types, including the active ability's
 * effect (e.g. Levitate adds a Ground immunity). Returns the buckets plus `ability` and `notes` when it applies.
 */
// Modules can add or change entries: CONFIG.POKE_RP.abilityMatchups["My Ability"] = { immune: ["fire"] }.
// Keys: immune (types), immuneOwnTypes (true), mult ({type: factor}), wonderGuard, deltaStream, note (text).
CONFIG_PL.abilityMatchups = ABILITY_MATCHUPS;

// Evolution / form links that modules add to existing species, keyed by species name.
CONFIG_PL.extraEvolutions = {};
// Level-up learnsets from modules, keyed by species name: { "Species": [[level, moveUuid], ...] } (see helpers/learnsets.mjs).
CONFIG_PL.extraLearnsets = {};

export function getTypeMatchups(defending, abilityName) {
  const buckets = { x8: [], x4: [], x2: [], half: [], quarter: [], eighth: [], immune: [], ability: null, notes: [] };
  const ab = (CONFIG_PL.abilityMatchups ?? ABILITY_MATCHUPS)[abilityName];
  for (const attacking of CONFIG_PL.types) {
    if (attacking === "none") continue;
    let m = typeMultiplier(attacking, defending);
    if (ab) {
      if (ab.immune?.includes(attacking)) m = 0;
      if (ab.immuneOwnTypes && defending.includes(attacking)) m = 0;
      if (ab.mult?.[attacking]) m *= ab.mult[attacking];
      if (ab.wonderGuard && m <= 1) m = 0;
      if (ab.deltaStream && defending.includes("flying") && CONFIG_PL.typeChart.flying.weak.includes(attacking)) m /= 2;
    }
    const key = { 8: "x8", 4: "x4", 2: "x2", 0.5: "half", 0.25: "quarter", 0.125: "eighth", 0: "immune" }[m];
    if (key) buckets[key].push(attacking);
  }
  if (ab) {
    buckets.ability = abilityName;
    if (ab.note) buckets.notes.push(ab.note);
    if (ab.wonderGuard) buckets.notes.push("Only super-effective moves can hit it.");
    if (ab.deltaStream) buckets.notes.push("Moves super effective against Flying are neutral during strong winds.");
  }
  return buckets;
}
