/**
 * Level-up moves. When a Pokémon's level is raised from 1, it learns every level-up move up to its new level.
 * Poké-RP's learnsets (data/learnsets.json) are keyed by the Pokémon's `poke-rp.gamePokemon` flag; modules can add
 * their own through CONFIG.POKE_RP.extraLearnsets, keyed by species name: { "Species": [[level, moveUuid], ...] }.
 * Level 0 means "learned on evolving", which counts as level 1 here.
 */
import { PATH, SYSTEM_ID } from "./config.mjs";

let systemLearnsets;
function loadSystemLearnsets() {
  systemLearnsets ??= fetch(`${PATH}/data/learnsets.json`).then(r => r.json()).catch(err => {
    console.error("Poké-RP | Couldn't load learnsets", err);
    systemLearnsets = undefined;   // try again next time
    return {};
  });
  return systemLearnsets;
}

/** [[level, moveUuid], ...] for this Pokémon, or null if none is known. */
export async function learnsetFor(actor) {
  const extra = CONFIG.POKE_RP?.extraLearnsets ?? {};
  const species = actor.system.species || actor.name;
  if (extra[species]?.length) return extra[species];
  const key = actor.flags?.[SYSTEM_ID]?.gamePokemon;
  if (!key) return null;
  const list = (await loadSystemLearnsets())[key];
  return list?.map(([lvl, id]) => [lvl, id.includes(".") ? id : `Compendium.${SYSTEM_ID}.moves.Item.${id}`]) ?? null;
}

/** Teach every level-up move at or below `level` that the Pokémon doesn't already have. Returns the moves added. */
export async function learnLevelUpMoves(actor, level) {
  const list = await learnsetFor(actor);
  if (!list?.length) return [];
  const have = new Set(actor.items.filter(i => i.type === "move").map(i => i.name.toLowerCase()));
  const data = [];
  for (const [lvl, uuid] of list) {
    if (Math.max(lvl, 1) > level) continue;
    const move = await fromUuid(uuid);
    if (!move || have.has(move.name.toLowerCase())) continue;
    have.add(move.name.toLowerCase());
    const d = game.items.fromCompendium(move, { keepId: false });
    Object.assign(d.system, { learned: true, inTraining: false, trainingProgress: 100 });
    data.push(d);
  }
  if (!data.length) return [];
  const created = await actor.createEmbeddedDocuments("Item", data);
  ui.notifications.info(`${actor.name} learned ${created.length} move${created.length === 1 ? "" : "s"}: ${created.map(m => m.name).join(", ")}.`);
  return created;
}
