/**
 * Document classes: actors expose game stats to roll formulas; items post a card to chat when used.
 */
import { CONFIG_PL, PATH, typeIcon, isTypeIcon } from "../helpers/config.mjs";
import { learnLevelUpMoves } from "../helpers/learnsets.mjs";
import { applyVariationArt } from "../helpers/shiny-art.mjs";
import { migrateArtSource } from "../helpers/art-migration.mjs";

export class PokeRPActor extends Actor {
  /** Old PNG species art paths → WebP (Poké-RP 1.0.8). */
  static migrateData(source) {
    migrateArtSource(source);
    return super.migrateData(source);
  }

  /** Lets roll formulas use @level, @stats.spe, @hp, @en, etc. */
  getRollData() {
    const data = { ...super.getRollData() };
    if (this.type === "pokemon") {
      data.stats = { ...this.system.gameStats, total: this.system.statTotal };
      data.level = this.system.level;
    }
    data.hp = this.system.hp?.value;
    data.en = this.system.will?.value;
    return data;
  }

  /** New actors get their prototype token's HP/EN bars wired up. */
  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false;
    // Trainers track badges instead of HP/EN, so their tokens get no bars.
    const trainer = this.type === "trainer";
    this.updateSource({
      "prototypeToken.bar1.attribute": trainer ? null : "hp",
      "prototypeToken.bar2.attribute": trainer ? null : "will",
      "prototypeToken.actorLink": trainer
    });
    // New Trainers start with the world's default theme, unless one was given (e.g. a copy of another Trainer).
    if (trainer && !foundry.utils.hasProperty(data, "system.theme")) {
      const theme = game.settings.get("poke-rp", "defaultTrainerTheme");
      if (CONFIG_PL.types.includes(theme) && theme !== "none") this.updateSource({ "system.theme": theme });
    }
  }

  /** Remember the level before an update, so _onUpdate can tell a Pokémon was raised from level 1. */
  async _preUpdate(changes, options, user) {
    if ((await super._preUpdate(changes, options, user)) === false) return false;
    if (this.type === "pokemon" && foundry.utils.hasProperty(changes, "system.level")) options.prpOldLevel = this.system.level;
  }

  /** Done by the user who made the change: a Pokémon raised from level 1 learns its level-up moves up to its new level,
   *  and changing its variation swaps in shiny (or normal) art. */
  _onUpdate(changes, options, userId) {
    super._onUpdate(changes, options, userId);
    if (userId !== game.user.id || this.type !== "pokemon") return;
    if (options.prpOldLevel === 1 && this.system.level > 1) learnLevelUpMoves(this, this.system.level);
    if (foundry.utils.hasProperty(changes, "system.variation") && !options.prpVariationArt) applyVariationArt(this);
  }
}

export class PokeRPItem extends Item {
  /** Items that use a Pokémon's picture follow the WebP species art (Poké-RP 1.0.8). */
  static migrateData(source) {
    migrateArtSource(source);
    return super.migrateData(source);
  }

  /** New moves start with their type's icon; new abilities get a book icon. */
  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false;
    if (this.type === "move" && isTypeIcon(data.img)) this.updateSource({ img: typeIcon(this.system.type) });
    else if (this.type === "ability" && (!data.img || data.img === "icons/svg/item-bag.svg")) this.updateSource({ img: CONFIG_PL.defaultIcons.ability });
  }

  /** Changing a move's type swaps its icon too, unless a custom image was set. */
  async _preUpdate(changes, options, user) {
    if ((await super._preUpdate(changes, options, user)) === false) return false;
    const newType = foundry.utils.getProperty(changes, "system.type");
    if (this.type === "move" && newType && newType !== this.system.type && !("img" in changes) && isTypeIcon(this.img)) {
      changes.img = typeIcon(newType);
    }
  }

  /** Post this move/ability/item to chat. */
  async use() {
    const s = this.system;
    const properties = [];
    if (this.type === "move") {
      if (this.actor && !s.learned) return ui.notifications.warn(`${this.actor.name} hasn't learned ${this.name} yet.`);
      properties.push(
        `${CONFIG_PL.typeLabels[s.type]} · ${CONFIG_PL.moveCategories[s.category]}`,
        `Power: ${s.variablePower ? "Varies" : (s.power || "—")}`,
        `Accuracy: ${s.accuracy == null ? "—" : `${s.accuracy}%`}`,
        `PP: ${s.pp ?? "—"}`,
        `Target: ${s.gameTarget || CONFIG_PL.moveTargets[s.target]}`
      );
      if (s.priority) properties.push(`Priority: ${s.priority > 0 ? "+" : ""}${s.priority}`);
    } else if (this.type === "item") {
      properties.push(CONFIG_PL.pockets[s.pocket] ?? s.pocket);
      if (this.actor) properties.push(`Quantity: ${s.quantity}`);
    } else if (this.type === "ribbon") {
      properties.push(s.kind === "mark" ? "Mark" : `${CONFIG_PL.ribbonCategories[s.category] ?? ""} Ribbon`.trim());
      const title = s.title.replace("[Trainer]", this.actor?.system.originalTrainer || "Trainer");
      if (s.title) properties.push(`Title: ${this.actor ? this.actor.name + " " : ""}${title}`);
      if (s.earned) properties.push(`Earned: ${s.earned}`);
    } else if (this.type === "ability" && s.hidden) {
      properties.push("Hidden Ability");
    }

    const content = await foundry.applications.handlebars.renderTemplate(`${PATH}/templates/chat/item-card.hbs`, {
      item: this,
      typeColor: this.type === "move" ? CONFIG_PL.typeChart[s.type]?.color : null,
      description: await foundry.applications.ux.TextEditor.implementation.enrichHTML(s.description ?? "", { relativeTo: this }),
      effect: this.type === "move" ? s.effect : "",
      inGameText: this.type === "ability" ? s.flavor : "",
      properties
    });
    const flavor = this.actor && this.type === "move" ? `${this.actor.name} used ${this.name}!` : this.name;
    return ChatMessage.implementation.create({
      speaker: ChatMessage.implementation.getSpeaker({ actor: this.actor }),
      flavor,
      content
    });
  }
}
