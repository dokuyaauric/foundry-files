/**
 * Copies the game data from the system's compendiums onto moves, abilities and items that already exist in the
 * world (actor-owned copies, unlinked tokens, the Items directory). Matching is by name. Per-actor state
 * (learned / training %, quantity) is kept. Run from a macro: `game.pokeRP.syncGameData()`.
 */
import { SYSTEM_ID } from "./config.mjs";

const normalize = name => (name ?? "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

const FIELDS = {
  move: ["description", "type", "category", "power", "variablePower", "accuracy", "pp", "priority", "target", "gameTarget", "effect", "tags"],
  ability: ["flavor", "description"], // "hidden" is per Pokémon, so it's never overwritten
  item: ["description", "price", "pocket", "consumable"]
};

async function buildIndex() {
  // Mystery Dungeon exclusive items share a few names with game items (e.g. Grass Gem), so they get their own map.
  const index = { move: new Map(), ability: new Map(), item: new Map(), exclusive: new Map() };
  for (const name of ["moves", "abilities", "items"]) {
    const pack = game.packs.get(`${SYSTEM_ID}.${name}`);
    if (!pack) continue;
    for (const doc of await pack.getDocuments()) {
      if (doc.folder?.name === "Templates") continue; // homebrew starting points, not game data
      const key = doc.getFlag(SYSTEM_ID, "exclusive") ? "exclusive" : doc.type;
      index[key]?.set(normalize(doc.name), doc);
    }
  }
  return index;
}

/** Items that came from another package (e.g. a module's own version of a move) are left alone. */
function fromOtherPackage(item) {
  if (item.getFlag?.(SYSTEM_ID, "noSync")) return true;
  const src = item._stats?.compendiumSource ?? item.flags?.core?.sourceId ?? "";
  return src.startsWith("Compendium.") && !src.startsWith(`Compendium.${SYSTEM_ID}.`);
}

function updateFor(item, index) {
  if (fromOtherPackage(item)) return null;
  const key = item.getFlag?.(SYSTEM_ID, "exclusive") ? "exclusive" : item.type;
  const src = index[key]?.get(normalize(item.name));
  if (!src) return null;
  const update = { _id: item.id, name: src.name, img: src.img };
  for (const f of FIELDS[item.type]) update[`system.${f}`] = foundry.utils.deepClone(src.system[f]);
  return update;
}

async function syncItems(items, index, parent) {
  const updates = items.map(i => updateFor(i, index)).filter(Boolean);
  if (!updates.length) return 0;
  if (parent) await parent.updateEmbeddedDocuments("Item", updates, { render: false });
  else await Item.implementation.updateDocuments(updates);
  return updates.length;
}

export async function syncGameData() {
  if (!game.user.isGM) return ui.notifications.warn("Only a GM can do this.");
  const index = await buildIndex();
  let count = await syncItems(game.items.contents, index, null);
  for (const actor of game.actors) count += await syncItems(actor.items.contents, index, actor);
  for (const scene of game.scenes) {
    for (const token of scene.tokens) {
      if (!token.actorLink && token.actor) count += await syncItems(token.actor.items.contents, index, token.actor);
    }
  }
  ui.notifications.info(`Updated ${count} moves, abilities and items from the compendiums.`);
  return count;
}
