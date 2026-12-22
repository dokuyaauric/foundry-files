/**
 * Evolve a Pokémon actor into another species/form from the Pokémon compendium.
 * Species data (art, types, stats, size, Pokédex info, abilities, evolution links) comes from the compendium entry;
 * everything personal (level, HP/EN, moves, training, items, nature, variation, biography, nickname) is kept.
 * The personal state is also snapshotted before and checked afterwards, so nothing can be lost on the way.
 */
import { applyVariationArt } from "./shiny-art.mjs";
import { SYSTEM_ID } from "./config.mjs";

/** What the trainer has built up with this Pokémon. Must survive evolution unchanged. */
function snapshot(actor) {
  const sys = actor.system;
  return {
    actor: { "system.hp.value": sys.hp.value, "system.will.value": sys.will.value, "system.level": sys.level,
      "system.activeItem": sys.activeItem },
    items: actor.items.filter(i => i.type !== "ability").map(i => ({
      _id: i.id,
      "system.learned": i.system.learned, "system.inTraining": i.system.inTraining,
      "system.trainingProgress": i.system.trainingProgress, "system.quantity": i.system.quantity
    }))
  };
}

/** Put back anything from the snapshot that changed or went missing. */
async function restore(actor, snap) {
  const get = foundry.utils.getProperty;
  const actorFix = {};
  for (const [k, v] of Object.entries(snap.actor)) if (get(actor, k) !== v) actorFix[k] = v;
  if (Object.keys(actorFix).length) await actor.update(actorFix);
  const itemFix = [];
  for (const s of snap.items) {
    const item = actor.items.get(s._id);
    if (!item) continue;
    const fix = { _id: s._id };
    for (const [k, v] of Object.entries(s)) if (k !== "_id" && v !== undefined && get(item, k) !== v) fix[k] = v;
    if (Object.keys(fix).length > 1) itemFix.push(fix);
  }
  if (itemFix.length) await actor.updateEmbeddedDocuments("Item", itemFix);
  const lost = snap.items.filter(s => !actor.items.get(s._id)).length;
  if (lost) ui.notifications.warn(`${lost} move(s)/item(s) went missing during evolution.`);
}

const SPECIES_FIELDS = ["species", "pokedexId", "pokedexCategory", "pokedexDescription", "type1", "type2",
  "gameStats", "height", "weight", "evolutions"];

/** Poké-RP's Pokémon compendium first, then any module's Actor compendiums for this system. */
function pokemonPacks() {
  const packs = game.packs.filter(p => p.documentName === "Actor" && (p.metadata.system ?? SYSTEM_ID) === SYSTEM_ID);
  return packs.sort((a, b) => (b.collection === `${SYSTEM_ID}.pokemon`) - (a.collection === `${SYSTEM_ID}.pokemon`));
}

/** True if this is the name of a Pokémon/form in a compendium (so it isn't a nickname). */
async function isCompendiumName(name) {
  for (const pack of pokemonPacks()) if ((await pack.getIndex()).some(e => e.name === name)) return true;
  return false;
}

/** Looks the species up in Poké-RP's Pokémon compendium first, then in any module's Actor compendiums. */
export async function findPokemonEntry(name) {
  for (const pack of pokemonPacks()) {
    const index = await pack.getIndex();
    const entry = index.find(e => e.name === name);
    if (entry) return pack.getDocument(entry._id);
  }
  return null;
}

const VERBS = {
  mega: { title: "Mega Evolve", ask: "Mega Evolve", done: "Mega Evolved into" },
  form: { title: "Change Form", ask: "Change", done: "changed into" },
  revert: { title: "Revert Form", ask: "Revert", done: "reverted to" }
};

export async function evolvePokemon(actor, targetName, kind) {
  const verb = VERBS[kind] ?? { title: "Evolve", ask: "Evolve", done: "evolved into" };
  const target = await findPokemonEntry(targetName);
  if (!target) return ui.notifications.warn(`Couldn't find "${targetName}" in the Pokémon compendium.`);

  const confirmed = await foundry.applications.api.DialogV2.confirm({
    window: { title: `${verb.title}: ${actor.name}` },
    content: `<p>${verb.ask} <strong>${actor.name}</strong> ${kind === "revert" ? "to" : "into"} <strong>${target.name}</strong>?</p>
      <p>Species, art, types, base stats, size, Pokédex info and abilities change.</p>
      <p>Kept as they are: HP %, EN %, Level, Moves, Training (with % learned), Items, nature, variation and biography.</p>`
  });
  if (!confirmed) return;

  const snap = snapshot(actor);
  const oldName = actor.name;
  const oldSpecies = actor.system.species;
  const oldImg = actor.img;
  const update = {};
  for (const f of SPECIES_FIELDS) update[`system.${f}`] = foundry.utils.deepClone(target.system[f]);

  // Keep a nickname; rename only if the Pokémon was still called by its species name.
  const plain = n => (n ?? "").toLowerCase().replace(/♀/g, "f").replace(/♂/g, "m").replace(/[^a-z0-9]/g, "");
  if (!actor.name || plain(actor.name) === plain(oldSpecies) || await isCompendiumName(actor.name)) {
    update.name = target.name;
    if (!actor.isToken) update["prototypeToken.name"] = target.name;
  }
  // Swap art unless the actor uses custom art.
  // Species art lives in an images/pokemon folder of Poké-RP or of a module (e.g. Mahon Region).
  const usesSpeciesArt = !oldImg || /^(systems|modules)\/[^/]+\/images\/pokemon(-shiny)?\//.test(oldImg) || oldImg.startsWith("icons/");
  if (usesSpeciesArt) {
    update.img = target.img;
    // An unlinked token's actor has no prototype token of its own; its token is updated below.
    if (!actor.isToken && actor.prototypeToken?.texture?.src === oldImg) update["prototypeToken.texture.src"] = target.prototypeToken.texture.src;
  }

  // Replace abilities with the new form's; keep the same slot active where possible.
  const oldAbilities = actor.items.filter(i => i.type === "ability");
  const activeIndex = Math.max(0, oldAbilities.findIndex(a => a.id === actor.system.activeAbility));
  const newAbilities = target.items.filter(i => i.type === "ability").map(i => {
    const data = i.toObject();
    delete data._id;
    return data;
  });

  await actor.update(update);
  if (oldAbilities.length) await actor.deleteEmbeddedDocuments("Item", oldAbilities.map(a => a.id));
  const created = newAbilities.length ? await actor.createEmbeddedDocuments("Item", newAbilities) : [];
  const active = created[Math.min(activeIndex, created.length - 1)];
  await actor.update({ "system.activeAbility": active?.id ?? "" });
  await restore(actor, snap);

  // Placed tokens showing the old art (or the old species name) follow along.
  for (const token of actor.getActiveTokens(false, true)) {
    const tokenUpdate = {};
    if (usesSpeciesArt && token.texture?.src === oldImg) tokenUpdate["texture.src"] = target.prototypeToken.texture.src;
    if (update.name && (token.name === oldName || plain(token.name) === plain(oldSpecies))) tokenUpdate.name = target.name;
    if (Object.keys(tokenUpdate).length) await token.update(tokenUpdate);
  }
  // A shiny Pokémon keeps looking shiny after evolving.
  if (usesSpeciesArt && actor.system.variation === "shiny") await applyVariationArt(actor);

  ChatMessage.implementation.create({
    speaker: ChatMessage.implementation.getSpeaker({ actor }),
    content: `<p><strong>${oldName}</strong> ${verb.done} <strong>${target.name}</strong>!</p>`
  });
}
