/**
 * Poké-RP - entry point.
 * A rules-light Foundry VTT system forked from foundry-pokerole 0.8.0 (MIT).
 */
import { CONFIG_PL, PATH, SYSTEM_ID } from "./helpers/config.mjs";
import { PokemonData, TrainerData, MoveData, AbilityData, ItemData, RibbonData } from "./data/models.mjs";
import { PokeRPActor, PokeRPItem } from "./documents/documents.mjs";
import { PokeRPActorSheet } from "./sheets/actor-sheet.mjs";
import { PokeRPItemSheet } from "./sheets/item-sheet.mjs";
import { syncGameData } from "./helpers/game-data-sync.mjs";
import { learnLevelUpMoves } from "./helpers/learnsets.mjs";
import { migratePlacedTokens } from "./helpers/art-migration.mjs";

Hooks.once("init", async () => {
  CONFIG.POKE_RP = CONFIG_PL;
  game.pokeRP = { syncGameData, learnLevelUpMoves, config: CONFIG_PL };

  CONFIG.Actor.documentClass = PokeRPActor;
  CONFIG.Actor.collection = pokemonImportsGetNewIds(CONFIG.Actor.collection);
  CONFIG.Item.documentClass = PokeRPItem;
  CONFIG.Actor.dataModels = { pokemon: PokemonData, trainer: TrainerData };
  CONFIG.Item.dataModels = { move: MoveData, ability: AbilityData, item: ItemData, ribbon: RibbonData };
  CONFIG.Actor.trackableAttributes = {
    pokemon: { bar: ["hp", "will"], value: ["level"] },
    trainer: { bar: [], value: ["money"] }
  };

  // No initiative: turn order is the order combatants are added to the tracker (see preCreateCombatant below).
  CONFIG.Combat.initiative = { formula: "0", decimals: 0 };

  CONFIG.statusEffects = CONFIG_PL.statusEffects;
  CONFIG.specialStatusEffects.DEFEATED = "fainted";

  const { Actors, Items } = foundry.documents.collections;
  Actors.unregisterSheet("core", foundry.appv1.sheets.ActorSheet);
  Actors.registerSheet(SYSTEM_ID, PokeRPActorSheet, { makeDefault: true, label: "Poké-RP Sheet" });
  Items.unregisterSheet("core", foundry.appv1.sheets.ItemSheet);
  Items.registerSheet(SYSTEM_ID, PokeRPItemSheet, { makeDefault: true, label: "Poké-RP Item Sheet" });

  registerSettings();
  registerHandlebarsHelpers();
  await foundry.applications.handlebars.loadTemplates({
    "poke-rp.multi-editor": `${PATH}/templates/actor/multi-editor.hbs`,
    "poke-rp.dex-list": `${PATH}/templates/parts/dex-list.hbs`
  });
});

// Each new combatant goes after everyone already in the encounter, so turns run in the order they were added.
// Several tokens added at once (one batch) each get their own slot, in the order they were selected.
let batchOffset = 0;
Hooks.on("preCreateCombatant", (combatant) => {
  const combat = combatant.parent;
  const lowest = Math.min(0, ...combat.combatants.map(c => c.initiative ?? 0));
  const start = combat.combatants.size ? lowest - 1 : 0;
  combatant.updateSource({ initiative: start - batchOffset++ });
  if (batchOffset === 1) setTimeout(() => { batchOffset = 0; }, 0);
});

// A Trainer's Team tab shows its Pokémon's HP / EN / level, so open Trainer sheets refresh when a team member changes.
Hooks.on("updateActor", (actor, changes) => {
  if (actor.type !== "pokemon") return;
  if (!foundry.utils.hasProperty(changes, "system") && !("name" in changes) && !("img" in changes)) return;
  for (const app of foundry.applications.instances.values()) {
    const doc = app.document;
    if (doc?.type !== "trainer" || !app.rendered) continue;
    if (doc.system.team?.includes(actor.uuid)) app.render({ parts: ["team"] });
    else if (doc.system.boxes?.some(b => b.slots.includes(actor.uuid))) app.render({ parts: ["pc"] });
  }
});

/**
 * Every Pokémon brought in from a compendium becomes its own new actor with its own ID. Foundry normally keeps the
 * compendium's ID, so a second Charmander (for another Trainer) would ask to replace the first one.
 */
function pokemonImportsGetNewIds(Base) {
  const isPokemon = (pack, id) => pack?.documentName === "Actor" && pack.index?.get(id)?.type === "pokemon";
  return class PokeRPActors extends Base {
    importFromCompendium(pack, id, updateData = {}, options = {}, ...rest) {
      if (isPokemon(pack, id)) options = { ...options, keepId: false };
      return super.importFromCompendium(pack, id, updateData, options, ...rest);
    }
    importDocument(document, options = {}, ...rest) {
      if (document?.pack && document.type === "pokemon") options = { ...options, keepId: false };
      return super.importDocument(document, options, ...rest);
    }
  };
}

/** Poké-RP's options under Game Settings → Configure Settings → Poké-RP. */
function registerSettings() {
  const rerenderSheets = () => {
    for (const app of foundry.applications.instances.values()) {
      if (app.rendered && app.document instanceof Actor) app.render();
    }
  };
  game.settings.register(SYSTEM_ID, "pausePokeball", {
    name: "Spinning Poké Ball pause screen",
    hint: "Show a spinning Poké Ball in place of Foundry's usual pause image.",
    scope: "world", config: true, type: Boolean, default: true,
    onChange: () => ui.pause?.render?.()
  });
  game.settings.register(SYSTEM_ID, "sheetThemes", {
    name: "Type-coloured sheets",
    hint: "Colour Trainer sheets by their chosen theme and Pokémon sheets by their types. Turn off for Foundry's plain look.",
    scope: "world", config: true, type: Boolean, default: true,
    onChange: rerenderSheets
  });
  game.settings.register(SYSTEM_ID, "artMigration", { scope: "world", config: false, type: Number, default: 0 });
  game.settings.register(SYSTEM_ID, "defaultTrainerTheme", {
    name: "Default Trainer theme",
    hint: "The type colour new Trainers start with. Existing Trainers keep theirs.",
    scope: "world", config: true, type: String, default: "normal",
    choices: Object.fromEntries(CONFIG_PL.types.filter(t => t !== "none").map(t => [t, CONFIG_PL.typeLabels[t] ?? t]))
  });
}

function registerHandlebarsHelpers() {
  Handlebars.registerHelper("typeColor", type => CONFIG_PL.typeChart[type]?.color ?? CONFIG_PL.typeChart.none.color);
  Handlebars.registerHelper("typeImage", type => (!type || type === "none")
    ? `${PATH}/images/types/typeless.svg` : `${PATH}/images/types/${type}.svg`);
  Handlebars.registerHelper("typeLabel", type => CONFIG_PL.typeLabels[type] ?? type);
  Handlebars.registerHelper("genderImage", gender => CONFIG_PL.genderImages[gender] ?? "");
}

// Pause screen: a spinning Poké Ball instead of Foundry's usual image.
const POKEBALL = `${PATH}/images/icons/pokeball.svg`;
function pokeballPause(app, html) {
  if (!game.settings.get(SYSTEM_ID, "pausePokeball")) return;
  const root = html instanceof HTMLElement ? html : html?.[0] ?? document.getElementById("pause");
  const img = root?.querySelector("img") ?? document.querySelector("#pause img");
  if (img) { img.src = POKEBALL; img.classList.add("prp-pokeball"); }
}
Hooks.on("renderGamePause", pokeballPause);   // Foundry 13+
Hooks.on("renderPause", pokeballPause);       // older name, just in case

// One-time: placed tokens pick up the WebP species art (Poké-RP 1.0.8).
Hooks.once("ready", () => migratePlacedTokens().catch(err => console.error("Poké-RP | Token art update failed", err)));

// Dynamax: turning the Dynamaxed condition on makes the Pokémon's tokens twice as big; turning it off restores them.
// (Done by the user who changed the condition, for tokens they can edit.)
async function dynamaxTokens(effect, on, userId) {
  if (userId !== game.user.id || !effect.statuses?.has("dynamax")) return;
  const actor = effect.parent;
  if (!(actor instanceof Actor) || actor.type !== "pokemon") return;
  for (const token of actor.getActiveTokens(false, true)) {
    if (!token.isOwner) continue;
    const saved = token.getFlag(SYSTEM_ID, "preDynamaxScale");
    if (on && !saved) {
      await token.update({ "texture.scaleX": token.texture.scaleX * 2, "texture.scaleY": token.texture.scaleY * 2,
        [`flags.${SYSTEM_ID}.preDynamaxScale`]: { x: token.texture.scaleX, y: token.texture.scaleY } });
    } else if (!on && saved) {
      await token.update({ "texture.scaleX": saved.x, "texture.scaleY": saved.y, [`flags.${SYSTEM_ID}.-=preDynamaxScale`]: null });
    }
  }
}
Hooks.on("createActiveEffect", (effect, options, userId) => dynamaxTokens(effect, true, userId));
Hooks.on("deleteActiveEffect", (effect, options, userId) => dynamaxTokens(effect, false, userId));
