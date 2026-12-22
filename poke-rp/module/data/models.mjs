/**
 * Data models for the Poké-RP system. Only fields the sheets actually use.
 */
import { CONFIG_PL } from "../helpers/config.mjs";

const { SchemaField, NumberField, StringField, BooleanField, ArrayField, HTMLField, DocumentUUIDField, ObjectField } = foundry.data.fields;

/** A 0-100% gauge (HP, Energy). */
function percentGauge() {
  return new SchemaField({
    value: new NumberField({ required: true, integer: true, initial: 100, min: 0, max: 100 }),
    max: new NumberField({ required: true, integer: true, initial: 100, min: 100, max: 100 })
  });
}
const text = (initial = "") => new StringField({ required: true, blank: true, initial });
const stat = () => new NumberField({ required: true, integer: true, initial: 0, min: 0 });

/* -------------------------------------------- */
/*  Actors                                      */
/* -------------------------------------------- */

export class PokemonData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      hp: percentGauge(),
      // Energy (EN). Kept under the key `will` so token bars and the HP/EN header share one shape.
      will: percentGauge(),
      level: new NumberField({ required: true, integer: true, initial: 1, min: 1, max: 100 }),
      // Base stats as in the main-series games; filled from the Pokémon compendium.
      gameStats: new SchemaField({ hp: stat(), atk: stat(), def: stat(), spa: stat(), spd: stat(), spe: stat() }),
      species: text(),
      pokedexId: new NumberField({ required: true, integer: true, initial: 0, min: 0 }),
      pokedexCategory: text(),
      pokedexDescription: text(),
      type1: new StringField({ required: true, initial: "none", choices: CONFIG_PL.types }),
      type2: new StringField({ required: true, initial: "none", choices: CONFIG_PL.types }),
      height: new NumberField({ required: true, initial: 0, min: 0 }),
      weight: new NumberField({ required: true, initial: 0, min: 0 }),
      gender: new StringField({ required: true, initial: "neutral", choices: Object.keys(CONFIG_PL.genders) }),
      nature: new StringField({ required: true, initial: "hardy", choices: Object.keys(CONFIG_PL.natures) }),
      // A mint's nature: its stat changes replace the nature's (blank = no mint).
      mint: new StringField({ required: true, blank: true, initial: "", choices: Object.keys(CONFIG_PL.mints) }),
      // The Ribbon or mark whose title is shown with the Pokémon's name (an embedded item id; blank = none).
      shownTitle: text(),
      variation: new StringField({ required: true, initial: "none", choices: Object.keys(CONFIG_PL.variations) }),
      activeAbility: text(),
      activeItem: text(),
      // Evolution / Mega Evolution links shown on the Biography tab: {direction, species, kind, item, ...}.
      // Friendship: 0-5 hearts (5 = high friendship).
      friendship: new NumberField({ required: true, integer: true, min: 0, max: 5, initial: 0 }),
      // Origins: who caught it, where, at what level, and when (free text, in-world date).
      originalTrainer: text(),
      metLocation: text(),
      metLevel: new NumberField({ required: false, nullable: true, integer: true, min: 1, max: 100, initial: null }),
      metDate: text(),
      pokeBall: new StringField({ required: true, blank: true, initial: "", choices: Object.keys(CONFIG_PL.pokeBalls) }),
      evolutions: new ArrayField(new ObjectField()),
      biography: new HTMLField({ required: true, initial: "" })
    };
  }

  /** Older data stored a `shiny` checkbox; it becomes the Shiny variation.
   * Links to Pokémon that were removed from the compendium (Pokerole leftovers) are dropped. */
  static migrateData(source) {
    const REMOVED = ["Rotom (Dex Form)", "Zygarde Cell"];
    if (Array.isArray(source.evolutions) && source.evolutions.some(e => REMOVED.includes(e?.species))) {
      source.evolutions = source.evolutions.filter(e => !REMOVED.includes(e?.species));
    }
    if ("shiny" in source) {
      if (source.shiny && (!source.variation || source.variation === "none")) source.variation = "shiny";
      delete source.shiny;
    }
    return super.migrateData(source);
  }

  /** Base stat total, always computed from the stats above. */
  get statTotal() {
    return Object.values(this.gameStats).reduce((sum, v) => sum + (v ?? 0), 0);
  }

  get types() {
    return [this.type1, this.type2].filter(t => t && t !== "none");
  }
}

export const PC_BOX_SIZE = 30;

export class TrainerData extends foundry.abstract.TypeDataModel {
  /** A badge list shorter than 8 is padded. A missing list is left alone: the field's default fills it on load,
   * and this also runs on partial updates, where a missing list just means "not changing badges". */
  static migrateData(source) {
    // Gender is a choice again (1.0.11), with pronouns as free text. Older free-text genders: recognised words become
    // the choice; anything else (e.g. "she/her") moves to Pronouns.
    if (typeof source.gender === "string" && !(source.gender in CONFIG_PL.trainerGenders)) {
      const word = source.gender.trim().toLowerCase().replace(/[^a-z]/g, "");
      const KNOWN = { neutral: "", male: "male", man: "male", boy: "male", female: "female", woman: "female", girl: "female",
        nonbinary: "nonbinary", enby: "nonbinary", nb: "nonbinary", genderless: "nonbinary" };
      if (word in KNOWN) source.gender = KNOWN[word];
      else {
        const old = source.gender.trim();
        source.pronouns = !source.pronouns ? old : source.pronouns.includes(old) ? source.pronouns : `${old}, ${source.pronouns}`;
        source.gender = "";
      }
    }
    // PC boxes always hold PC_BOX_SIZE slots (only when boxes are part of this data; see the note above).
    if (Array.isArray(source.boxes)) for (const box of source.boxes) {
      if (box && Array.isArray(box.slots) && box.slots.length < PC_BOX_SIZE) box.slots = [...box.slots, ...Array(PC_BOX_SIZE - box.slots.length).fill("")];
    }
    if (Array.isArray(source.badges) && source.badges.length < 8) {
      source.badges = Array.from({ length: 8 }, (_, i) => source.badges[i] ?? { earned: false, type: "none" });
    }
    return super.migrateData(source);
  }

  static defineSchema() {
    return {
      hp: percentGauge(),
      will: percentGauge(),
      age: text(),
      height: text(),
      weight: text(),
      // Gender (blank, male, female or nonbinary) and free-text pronouns.
      gender: new StringField({ required: true, blank: true, initial: "", choices: Object.keys(CONFIG_PL.trainerGenders) }),
      pronouns: text(),
      // Header title in place of "Trainer" (blank shows "Trainer"), and where they're from.
      trainerClass: text(),
      hometown: text(),
      // Sheet colour theme: any type (its colour tints the frame and accents, in light and dark mode).
      theme: new StringField({ required: true, initial: "normal", choices: CONFIG_PL.types.filter(t => t !== "none") }),
      money: new NumberField({ required: true, integer: true, initial: 0, min: 0 }),
      biography: new HTMLField({ required: true, initial: "" }),
      teamSizeLimit: new NumberField({ required: true, integer: true, initial: 6, min: 1, max: 20 }),
      team: new ArrayField(new DocumentUUIDField({ type: "Actor", embedded: false })),
      // Gym badges: 8 slots, each toggled on when earned and tagged with a type (its icon stands in for the badge art).
      badges: new ArrayField(new SchemaField({
        earned: new BooleanField({ initial: false }),
        type: new StringField({ required: true, initial: "none", choices: CONFIG_PL.types })
      }), { initial: () => Array.from({ length: 8 }, () => ({ earned: false, type: "none" })) }),
      // Pokédex tab: free-text Contacts and Apps / add-ons.
      contacts: new ArrayField(new SchemaField({ name: text(), text: text() })),
      apps: new ArrayField(new SchemaField({ name: text(), text: text() })),
      // Journal tab: goals, rumors and a session log (same name + notes entries as Contacts).
      goals: new ArrayField(new SchemaField({ name: text(), text: text() })),
      rumors: new ArrayField(new SchemaField({ name: text(), text: text() })),
      log: new ArrayField(new SchemaField({ name: text(), text: text() })),
      // PC: storage boxes of PC_BOX_SIZE slots, each a Pokémon actor UUID or "" (empty). Starts with 10 boxes.
      boxes: new ArrayField(new SchemaField({
        name: text(),
        slots: new ArrayField(new StringField({ required: true, blank: true, initial: "" }))
      }), { initial: () => Array.from({ length: 10 }, (_, i) => ({ name: `Box ${i + 1}`, slots: Array(PC_BOX_SIZE).fill("") })) })
    };
  }
}

/* -------------------------------------------- */
/*  Items                                       */
/* -------------------------------------------- */

export class MoveData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField({ required: true, initial: "" }),
      type: new StringField({ required: true, initial: "normal", choices: CONFIG_PL.types }),
      category: new StringField({ required: true, initial: "physical", choices: Object.keys(CONFIG_PL.moveCategories) }),
      power: new NumberField({ required: true, integer: true, initial: 0, min: 0 }),
      variablePower: new BooleanField({ initial: false }),
      // null = never misses / no accuracy check.
      accuracy: new NumberField({ required: false, nullable: true, integer: true, initial: 100, min: 0, max: 100 }),
      pp: new NumberField({ required: false, nullable: true, integer: true, initial: 10, min: 0 }),
      priority: new NumberField({ required: true, integer: true, initial: 0 }),
      target: new StringField({ required: true, initial: "Foe", choices: Object.keys(CONFIG_PL.moveTargets) }),
      gameTarget: text(),
      effect: text(),
      tags: new ArrayField(new StringField({ choices: Object.keys(CONFIG_PL.moveTags) })),
      // On a Pokémon: known move, or a move being trained with a % learned.
      learned: new BooleanField({ initial: false }),
      inTraining: new BooleanField({ initial: false }),
      trainingProgress: new NumberField({ required: true, integer: true, initial: 0, min: 0, max: 100 })
    };
  }
}

export class AbilityData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      // Short in-game text (the line shown in the games), then the full effect in `description`.
      flavor: text(),
      description: new HTMLField({ required: true, initial: "" }),
      hidden: new BooleanField({ initial: false })
    };
  }
}

/** A Ribbon or mark a Pokémon has earned. Its title ("the Sleepy") can be shown with the Pokémon's name. */
export class RibbonData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField({ required: true, initial: "" }),
      kind: new StringField({ required: true, initial: "ribbon", choices: Object.keys(CONFIG_PL.ribbonKinds) }),
      category: new StringField({ required: true, initial: "Custom", choices: Object.keys(CONFIG_PL.ribbonCategories) }),
      // Title it grants, without the Pokémon's name, e.g. "the Sleepy" (blank = no title).
      title: text(),
      // How it's earned (from the games), and when/where this Pokémon earned it.
      howObtained: text(),
      earned: text()
    };
  }
}

export class ItemData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: new HTMLField({ required: true, initial: "" }),
      quantity: new NumberField({ required: true, integer: true, initial: 1, min: 0 }),
      // Scarlet/Violet shop price; null = not sold for money.
      price: new NumberField({ required: false, nullable: true, integer: true, initial: null, min: 0 }),
      pocket: new StringField({ required: true, initial: "item", choices: Object.keys(CONFIG_PL.pockets) }),
      consumable: new BooleanField({ initial: false })
    };
  }
}
