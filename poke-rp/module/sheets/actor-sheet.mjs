/**
 * Actor sheet for Pokémon and Trainers.
 * Pokémon: Stats / Moves / Items / Biography / Training. Trainers: Biography / Items / Team.
 */
import { CONFIG_PL, PATH, SYSTEM_ID, getTypeMatchups } from "../helpers/config.mjs";
import { evolvePokemon } from "../helpers/evolve.mjs";
import { PC_BOX_SIZE } from "../data/models.mjs";
import { themeVariables, THEME_TYPES } from "../helpers/theme.mjs";

import { cleanNumbers } from "../helpers/form-numbers.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;

/** Biographies are plain text; older ones saved as HTML are shown without tags. */
function toPlainText(value) {
  const v = value ?? "";
  if (!/<[a-z][\s\S]*>/i.test(v)) return v;
  const div = document.createElement("div");
  div.innerHTML = v.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|h\d|li)>/gi, "\n");
  return div.textContent.replace(/\n{3,}/g, "\n\n").trim();
}

export class PokeRPActorSheet extends HandlebarsApplicationMixin(foundry.applications.sheets.ActorSheetV2) {

  static DEFAULT_OPTIONS = {
    classes: ["pokerole", "poke-rp", "sheet", "actor"],
    position: { width: 720, height: 650 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      editImage: PokeRPActorSheet.#onEditImage,
      createItem: PokeRPActorSheet.#onCreateItem,
      editItem: PokeRPActorSheet.#onEditItem,
      deleteItem: PokeRPActorSheet.#onDeleteItem,
      useItem: PokeRPActorSheet.#onUseItem,
      trainMove: PokeRPActorSheet.#onTrainMove,
      learnTrainedMove: PokeRPActorSheet.#onLearnTrainedMove,
      clearTeamMember: PokeRPActorSheet.#onClearTeamMember,
      teamToPC: PokeRPActorSheet.#onTeamToPC,
      pcPage: PokeRPActorSheet.#onPcPage,
      pcAddBox: PokeRPActorSheet.#onPcAddBox,
      pcRemove: PokeRPActorSheet.#onPcRemove,
      pcToTeam: PokeRPActorSheet.#onPcToTeam,
      showTitle: PokeRPActorSheet.#onShowTitle,
      pokemonCenter: PokeRPActorSheet.#onPokemonCenter,
      openTeamMember: PokeRPActorSheet.#onOpenTeamMember,
      evolve: PokeRPActorSheet.#onEvolve,
      toggleBadge: PokeRPActorSheet.#onToggleBadge,
      addEntry: PokeRPActorSheet.#onAddEntry,
      deleteEntry: PokeRPActorSheet.#onDeleteEntry,
      pickTheme: PokeRPActorSheet.#onPickTheme,
      setFriendship: PokeRPActorSheet.#onSetFriendship,
      toggleStatus: PokeRPActorSheet.#onToggleStatus
    }
  };

  static PARTS = {
    header: { template: `${PATH}/templates/actor/actor-header.hbs` },
    tabs: { template: "templates/generic/tab-navigation.hbs" },
    stats: { template: `${PATH}/templates/actor/actor-stats.hbs`, scrollable: [""] },
    moves: { template: `${PATH}/templates/actor/actor-moves.hbs`, scrollable: [""] },
    items: { template: `${PATH}/templates/actor/actor-items.hbs`, scrollable: [""] },
    biography: { template: `${PATH}/templates/actor/actor-biography.hbs`, scrollable: [""] },
    pokedex: { template: `${PATH}/templates/actor/actor-pokedex.hbs`, scrollable: ["", ".prp-dex-scroll"] },
    training: { template: `${PATH}/templates/actor/actor-training.hbs`, scrollable: [""] },
    ribbons: { template: `${PATH}/templates/actor/actor-ribbons.hbs`, scrollable: [""] },
    team: { template: `${PATH}/templates/actor/actor-team.hbs`, scrollable: [""] },
    pc: { template: `${PATH}/templates/actor/actor-pc.hbs`, scrollable: [""] },
    journal: { template: `${PATH}/templates/actor/actor-journal.hbs`, scrollable: ["", ".prp-dex-scroll"] }
  };

  static TABS = {
    pokemon: [
      { id: "stats", icon: "fa-solid fa-chart-simple", label: "Stats" },
      { id: "moves", icon: "fa-solid fa-fist-raised", label: "Moves" },
      { id: "items", icon: "fa-solid fa-suitcase", label: "Items" },
      { id: "biography", icon: "fa-solid fa-book", label: "Biography" },
      { id: "training", icon: "fa-solid fa-dumbbell", label: "Training" },
      { id: "ribbons", icon: "fa-solid fa-award", label: "Ribbons" }
    ],
    trainer: [
      { id: "biography", icon: "fa-solid fa-book", label: "Biography" },
      { id: "pokedex", icon: "fa-solid fa-mobile-screen", label: "Pokédex" },
      { id: "items", icon: "fa-solid fa-suitcase", label: "Items" },
      { id: "team", icon: "fa-solid fa-people-group", label: "Team" },
      { id: "pc", icon: "fa-solid fa-box-archive", label: "PC" },
      { id: "journal", icon: "fa-solid fa-book-bookmark", label: "Journal" }
    ]
  };

  tabGroups = { primary: null };

  /** Pokédex entries the user has expanded, so they stay open when the sheet re-renders. */
  _openDexEntries = new Set();


  get title() {
    return `${this.actor?.isToken ? "[Token] " : ""}${super.title}`;
  }

  /* -------------------------------------------- */

  /** @override */
  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    const allowed = this.constructor.TABS[this.actor.type].map(t => t.id);
    options.parts = options.parts.filter(p => ["header", "tabs"].includes(p) || allowed.includes(p));
    if (!allowed.includes(this.tabGroups.primary)) this.tabGroups.primary = allowed[0];
  }

  _getTabs() {
    const tabs = {};
    for (const t of this.constructor.TABS[this.actor.type]) {
      const active = this.tabGroups.primary === t.id;
      tabs[t.id] = { ...t, group: "primary", active, cssClass: active ? "active" : "" };
    }
    return tabs;
  }

  /** @override - blank or out-of-range number boxes are corrected instead of rejected. */
  _prepareSubmitData(event, form, formData, updateData) {
    return cleanNumbers(this.document, super._prepareSubmitData(event, form, formData, updateData));
  }

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.actor;
    const system = actor.system;
    Object.assign(context, {
      actor, system, id: this.id,
      isTrainer: actor.type === "trainer",
      canTheme: actor.type === "trainer" && this.isEditable && game.settings.get("poke-rp", "sheetThemes"),
      editable: this.isEditable,
      locked: !this.isEditable,
      types: CONFIG_PL.typeLabels,
      // Second type: "none" shows as an empty slot (no icon, no text).
      types2: { ...CONFIG_PL.typeLabels, none: "" },
      genders: CONFIG_PL.genders,
      trainerGenders: CONFIG_PL.trainerGenders,
      natures: CONFIG_PL.natures,
      mints: CONFIG_PL.mints,
      variations: CONFIG_PL.variations,
      variationImage: CONFIG_PL.variationImages[system.variation] ?? null,
      variationLabel: CONFIG_PL.variations[system.variation] ?? ""
    });
    if (actor.type === "pokemon") {
      // Status conditions, same list as the token's (kept in sync: both read the actor's statuses).
      context.statusList = CONFIG_PL.statusEffects.map(e => ({ ...e, active: actor.statuses?.has(e.id) ?? false }));
      context.pokeBalls = CONFIG_PL.pokeBalls;
      context.pokeBallImg = system.pokeBall ? `${PATH}/images/items/${system.pokeBall}.png` : null;
      context.pokeBallLabel = CONFIG_PL.pokeBalls[system.pokeBall] ?? "";
      context.friendshipHearts = [1, 2, 3, 4, 5].map(n => ({ value: n, filled: (system.friendship ?? 0) >= n }));
      context.natureInfo = this._natureInfo();
    }
    if (actor.type === "trainer") {
      const typeImg = t => `${PATH}/images/types/${t && t !== "none" ? t : "none"}.svg`;
      context.badges = (system.badges ?? []).map((b, index) => ({
        index, earned: b.earned, type: b.type, img: typeImg(b.type),
        label: `Badge ${index + 1}${b.type !== "none" ? ` (${CONFIG_PL.typeLabels[b.type]})` : ""}`
      }));
      context.badgeTypes = { ...CONFIG_PL.typeLabels, none: "—" };
      context.badgeCount = context.badges.filter(b => b.earned).length;
    }

    // Items by kind
    const items = [...actor.items].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
    const moves = items.filter(i => i.type === "move");
    context.abilities = items.filter(i => i.type === "ability");
    context.gear = items.filter(i => i.type === "item");
    if (actor.type === "pokemon") {
      const ribbons = items.filter(i => i.type === "ribbon");
      const titleOf = r => r?.system.title ? r.system.title.replace("[Trainer]", system.originalTrainer || "Trainer") : "";
      const row = r => ({ item: r, title: titleOf(r), shown: r.id === system.shownTitle });
      context.ribbonGroups = [
        { label: "Ribbons", kind: "ribbon", empty: "No Ribbons yet.", items: ribbons.filter(r => r.system.kind === "ribbon").map(row) },
        { label: "Marks", kind: "mark", empty: "No marks yet.", items: ribbons.filter(r => r.system.kind === "mark").map(row) }
      ];
      context.ribbonCount = ribbons.length;
      const shown = actor.items.get(system.shownTitle);
      context.shownTitle = titleOf(shown);
    }

    const moveRow = m => ({
      item: m,
      typeLabel: CONFIG_PL.typeLabels[m.system.type],
      categoryLabel: CONFIG_PL.moveCategories[m.system.category],
      powerLabel: m.system.variablePower ? "Varies" : (m.system.power || "—"),
      accuracyLabel: m.system.accuracy == null ? "—" : `${m.system.accuracy}%`,
      ppLabel: m.system.pp ?? "—",
      complete: (m.system.trainingProgress ?? 0) >= 100
    });
    context.knownMoves = moves.filter(m => m.system.learned).map(moveRow);
    context.trainingMoves = moves.filter(m => !m.system.learned && m.system.inTraining).map(moveRow);

    // Inventory grouped by pocket
    context.pockets = Object.entries(CONFIG_PL.pockets)
      .map(([key, label]) => ({ key, label, items: context.gear.filter(i => i.system.pocket === key) }))
      .filter(p => p.items.length);

    // Header selects
    context.abilitySelect = Object.fromEntries(context.abilities.map(a => [a.id, a.name]));
    context.heldItemSelect = Object.fromEntries(context.gear.map(i => [i.id, i.name]));
    const activeAbility = actor.items.get(system.activeAbility) ?? context.abilities[0];
    context.activeAbilityName = activeAbility?.name ?? "";
    context.activeItemName = actor.items.get(system.activeItem)?.name ?? "";
    return context;
  }

  /** @override */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    const tabs = this._getTabs();
    if (partId === "tabs") context.tabs = tabs;
    if (tabs[partId]) context.tab = tabs[partId];

    if (partId === "stats") {
      const s = this.actor.system;
      context.statRows = Object.entries(CONFIG_PL.statLabels).map(([key, label]) => ({
        key, label, value: s.gameStats[key], color: CONFIG_PL.statColors[key],
        percent: Math.min(100, Math.round(100 * (s.gameStats[key] ?? 0) / 255))
      }));
      context.statTotal = s.statTotal;
      const fx = this._natureInfo();
      for (const row of context.statRows) row.nature = row.key === fx.up ? "up" : row.key === fx.down ? "down" : "";
      context.natureInfo = fx;
      const ability = this.actor.items.get(s.activeAbility) ?? this.actor.items.find(i => i.type === "ability");
      context.matchups = getTypeMatchups(s.types, ability?.name);
    }

    if (partId === "biography") {
      context.biographyText = toPlainText(this.actor.system.biography);
      if (this.actor.type === "pokemon") {
        // Forward links: evolutions, Mega Evolutions and temporary form changes. A temporary form (Mega, Zen Mode,
        // Therian, Blade, Rotom appliances...) also lists the form it reverts to. Pre-evolutions aren't listed.
        // Modules can add links to existing species: CONFIG.POKE_RP.extraEvolutions["Mime Jr"] = [{ direction: "to", species: "...", kind: "level" }]
        const extra = CONFIG_PL.extraEvolutions?.[this.actor.system.species] ?? [];
        const evos = [...(this.actor.system.evolutions ?? [])];
        for (const e of extra) if (!evos.some(o => o.direction === e.direction && o.species === e.species)) evos.push(e);
        const toLabel = { mega: "Mega Evolves into", form: "Changes into" };
        context.evolutions = [
          ...evos.filter(e => e.direction === "to").map(e => ({ label: toLabel[e.kind] ?? "Evolves into", species: e.species, kind: e.kind, method: e.method ?? null })),
          ...evos.filter(e => e.direction === "from" && ["mega", "form"].includes(e.kind))
            .map(e => ({ label: "Reverts to", species: e.species, kind: "revert" }))
        ];
        context.heightImperial = Math.round((this.actor.system.height ?? 0) * 3.28084 * 100) / 100;
        context.weightImperial = Math.round((this.actor.system.weight ?? 0) * 2.20462262185 * 10) / 10;
      }
    }

    if (partId === "pc") context.pc = this._preparePC();

    if (partId === "team") {
      context.team = await this._prepareTeam();
      context.teamSizeLimit = this.actor.system.teamSizeLimit;
    }
    return context;
  }

  async _prepareTeam() {
    const members = [];
    for (const uuid of this.actor.system.team) {
      const p = await fromUuid(uuid);
      if (!p) { members.push({ uuid, missing: true, name: "(missing actor)" }); continue; }
      members.push({
        uuid, name: p.name, img: p.img, level: p.system.level ?? 1,
        hp: p.system.hp.value, en: p.system.will.value,
        fainted: p.statuses?.has("fainted") || p.system.hp.value <= 0
      });
      const m = members.at(-1);
      // Game-style HP colours: green above half, yellow at half or less, red at 20% or less.
      m.hpClass = m.fainted ? "fainted" : m.hp <= 20 ? "low" : m.hp <= 50 ? "mid" : "high";
    }
    while (members.length < this.actor.system.teamSizeLimit) members.push({ empty: true });
    return members;
  }

  /* -------------------------------------------- */
  /*  Rendering & listeners                       */
  /* -------------------------------------------- */

  /** @override */
  async _onRender(context, options) {
    await super._onRender(context, options);
    this._applyTheme();
    this._limitDexLists();
    // Training % inputs write straight to the move item.
    for (const input of this.element.querySelectorAll("[data-move-progress]")) {
      input.addEventListener("change", async event => {
        event.stopPropagation();
        const move = this.actor.items.get(input.dataset.moveProgress);
        const value = Math.clamp(Math.round(Number(input.value) || 0), 0, 100);
        await move?.update({ "system.trainingProgress": value });
      });
    }
    // Item quantity inputs on the Items tab
    for (const input of this.element.querySelectorAll("[data-item-quantity]")) {
      input.addEventListener("change", async event => {
        event.stopPropagation();
        const item = this.actor.items.get(input.dataset.itemQuantity);
        await item?.update({ "system.quantity": Math.max(0, Math.round(Number(input.value) || 0)) });
      });
    }
    for (const d of this.element.querySelectorAll("details.prp-dex-entry")) {
      if (this._openDexEntries.has(d.dataset.key)) d.open = true;
      d.addEventListener("toggle", () => d.open ? this._openDexEntries.add(d.dataset.key) : this._openDexEntries.delete(d.dataset.key));
    }
    // PC: rename the box, or jump to another one.
    for (const input of this.element.querySelectorAll("[data-box-name]")) {
      input.addEventListener("change", async event => {
        event.stopPropagation();
        const boxes = foundry.utils.deepClone(this.actor.system.boxes ?? []);
        const b = boxes[Number(input.dataset.boxName)];
        if (!b) return;
        b.name = input.value.trim() || `Box ${Number(input.dataset.boxName) + 1}`;
        await this.actor.update({ "system.boxes": boxes });
      });
    }
    this.element.querySelector(".prp-pc-jump")?.addEventListener("change", event => {
      event.stopPropagation();
      this._pcPage = Number(event.target.value);
      this.render({ parts: ["pc"] });
    });
    // Badge types, Contacts and Apps: these live in arrays, so each change rewrites the whole array
    // (a plain form field would drop the other entries' values).
    for (const input of this.element.querySelectorAll("[data-array]")) {
      input.addEventListener("change", async event => {
        event.stopPropagation();
        const { array, index, field } = input.dataset;
        const list = foundry.utils.deepClone(this.actor.system[array] ?? []);
        if (!list[index]) return;
        list[index][field] = input.value;
        await this.actor.update({ [`system.${array}`]: list });
      });
    }
  }

  /** @override - lists on a tab that was hidden at render time get measured once it's shown. */
  changeTab(tab, group, options) {
    super.changeTab(tab, group, options);
    if (tab === "pokedex" || tab === "journal") this._limitDexLists();
  }

  /** The nature's stat changes (from the mint, if it has one) and its tastes, for display. */
  _natureInfo() {
    const s = this.actor.system;
    const nature = CONFIG_PL.natureEffects[s.nature] ?? {};
    const stats = s.mint ? (CONFIG_PL.natureEffects[s.mint] ?? {}) : nature;
    const L = CONFIG_PL.statLabels;
    return {
      name: CONFIG_PL.natures[s.nature] ?? "", mint: s.mint ? CONFIG_PL.mints[s.mint] : "",
      up: stats.up, down: stats.down,
      effect: stats.up ? `+${L[stats.up]}, −${L[stats.down]}` : "No stat changes",
      tastes: nature.likes ? `Likes ${nature.likes.toLowerCase()} food, dislikes ${nature.dislikes.toLowerCase()} food` : "Likes all food"
    };
  }

  /** Contacts and Apps show 6 entries at a time (measured closed), then scroll. */
  _limitDexLists() {
    for (const list of this.element.querySelectorAll(".prp-dex-scroll")) {
      const entries = list.querySelectorAll(":scope > .prp-dex-entry");
      list.style.maxHeight = "";
      if (entries.length <= 6) continue;
      const first = entries[0], summary = first.querySelector("summary");
      if (!summary?.offsetHeight) continue;   // tab not visible yet; measured again on the next render
      const cs = getComputedStyle(first);
      const border = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      const gap = Math.max(parseFloat(cs.marginTop), parseFloat(cs.marginBottom));
      const row = summary.offsetHeight + border;
      list.style.maxHeight = `${Math.ceil(6 * row + 7 * gap)}px`;
    }
  }

  /** Trainers: the chosen type's colours. Pokémon: first type as the main colour, second type as the accent. */
  _applyTheme() {
    const el = this.element;
    const s = this.actor.system;
    const on = game.settings.get("poke-rp", "sheetThemes");
    const vars = !on ? null : this.actor.type === "trainer" ? themeVariables(s.theme)
      : (s.type1 && s.type1 !== "none") ? themeVariables(s.type1, s.type2) : null;
    el.classList.toggle("prp-themed", !!vars);
    for (const [k, v] of Object.entries(vars ?? themeVariables("normal"))) {
      if (vars) el.style.setProperty(k, v); else el.style.removeProperty(k);
    }
  }

  /** @override - lets a Team portrait be dragged onto the canvas. */
  async _onDragStart(event) {
    const target = event.currentTarget;
    if (target.classList?.contains("team-member-portrait") || target.classList?.contains("prp-pc-mon")) {
      const actor = await fromUuid(target.dataset.uuid);
      if (actor) return event.dataTransfer.setData("text/plain", JSON.stringify(actor.toDragData()));
    }
    return super._onDragStart(event);
  }

  /** @override - moves dropped on the Training tab start in training at 0%; anywhere else they're known.
   * A TM dropped on a Pokémon teaches its move the same way (the TM itself is kept). */
  async _onDropItem(event, item) {
    // Ribbons and marks belong to Pokémon, once each.
    if (item?.type === "ribbon" && this.actor.uuid !== item.parent?.uuid) {
      if (this.actor.type !== "pokemon") return ui.notifications.warn("Ribbons and marks go on Pokémon, not Trainers.");
      if (this.actor.items.some(i => i.type === "ribbon" && i.name === item.name)) return ui.notifications.warn(`${this.actor.name} already has the ${item.name}.`);
    }
    if (this.actor.type !== "pokemon") return super._onDropItem(event, item);
    if (item?.type === "item") {
      const move = await this._moveTaughtBy(item);
      if (!move) return super._onDropItem(event, item);
      if (!this.actor.isOwner) return null;
      const result = await this._teachMove(event, move);
      if (result?.documentName === "Item") ui.notifications.info(`${this.actor.name} ${result.system?.learned ? "learned" : "started training"} ${move.name} from ${item.name}.`);
      return result;
    }
    if (item?.type !== "move") return super._onDropItem(event, item);
    if (!this.actor.isOwner) return null;
    if (this.actor.uuid === item.parent?.uuid) return super._onDropItem(event, item);
    return this._teachMove(event, item);
  }

  /** The move a TM teaches: its `poke-rp.teachesMove` flag (a move UUID), or a name like "TM001 Take Down". */
  async _moveTaughtBy(item) {
    const uuid = item.getFlag(SYSTEM_ID, "teachesMove");
    if (uuid) return fromUuid(uuid);
    const name = item.name.match(/^T[MR]\s?\d+[:\s-]+(.+)$/i)?.[1]?.trim();
    if (!name) return null;
    const pack = game.packs.get(`${SYSTEM_ID}.moves`);
    const entry = pack && (await pack.getIndex()).find(e => e.type === "move" && e.name.toLowerCase() === name.toLowerCase());
    return entry ? pack.getDocument(entry._id) : null;
  }

  /** Adds a move: learned on the Moves tab, in training at 0% on the Training tab. Never duplicates a move. */
  async _teachMove(event, move) {
    const toTraining = !!event.target.closest('[data-move-drop="training"]');
    const existing = this.actor.items.find(i => i.type === "move" && i.name === move.name);
    if (existing) {
      if (existing.system.learned) return ui.notifications.warn(`${this.actor.name} already knows ${move.name}.`);
      if (toTraining) return ui.notifications.warn(`${this.actor.name} is already training ${move.name}.`);
      // Dropped on the Moves tab while in training: learn it.
      return existing.update({ system: { learned: true, inTraining: false, trainingProgress: 100 } });
    }
    const data = move.toObject();
    Object.assign(data.system, { learned: !toTraining, inTraining: toTraining, trainingProgress: 0 });
    const [created] = await this.actor.createEmbeddedDocuments("Item", [data], { keepId: !this.actor.items.has(move.id) });
    return created;
  }

  /** @override - drop an owned Pokémon onto a Trainer's Team tab. */
  async _onDropActor(event, actor) {
    if (this.actor.type !== "trainer" || !this.isEditable) return null;
    const toTeam = event.target.closest(".team-list"), slotEl = event.target.closest(".prp-pc [data-slot]") ?? event.target.closest(".prp-pc");
    if (!toTeam && !slotEl) return null;
    if (actor.type !== "pokemon") return ui.notifications.warn(`Only Pokémon can go on a Trainer's ${toTeam ? "team" : "PC"}.`);
    if (actor.pack) return ui.notifications.warn(`Import ${actor.name} into the world first, then drag it from the Actors directory.`);
    if (toTeam) return this._moveToTeam(actor.uuid, actor.name);
    const box = this._pcBox();
    const slot = slotEl.dataset.slot !== undefined ? Number(slotEl.dataset.slot) : null;
    return this._moveToPC(actor.uuid, actor.name, box, slot);
  }

  /* -------------------------------------------- */
  /*  Actions                                     */
  /* -------------------------------------------- */

  _itemFrom(target) {
    return this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
  }

  static async #onEditImage(event, target) {
    const current = this.document.img;
    const fp = new CONFIG.ux.FilePicker({
      current, type: "image",
      callback: path => this.document.update({ img: path }),
      position: { top: this.position.top + 40, left: this.position.left + 10 }
    });
    return fp.browse();
  }

  static async #onCreateItem(event, target) {
    const type = target.dataset.type;
    const system = {};
    if (type === "move") {
      if (target.dataset.training) Object.assign(system, { inTraining: true, learned: false });
      else system.learned = true;
    }
    if (type === "item" && target.dataset.pocket) system.pocket = target.dataset.pocket;
    const mark = type === "ribbon" && target.dataset.kind === "mark";
    if (type === "ribbon") Object.assign(system, { kind: mark ? "mark" : "ribbon", category: mark ? "Mark" : "Custom" });
    const name = { move: "New Move", ability: "New Ability", item: "New Item", ribbon: mark ? "New Mark" : "New Ribbon" }[type];
    const data = { name, type, system };
    if (type === "ribbon") data.img = `${PATH}/images/ribbons/${mark ? "rare-mark" : "classic-ribbon"}.webp`;
    const [item] = await this.actor.createEmbeddedDocuments("Item", [data]);
    item?.sheet.render(true);
  }

  static #onEditItem(event, target) { this._itemFrom(target)?.sheet.render(true); }

  static async #onDeleteItem(event, target) {
    const item = this._itemFrom(target);
    if (!item) return;
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: `Delete ${item.name}` }, content: `<p>Delete <strong>${item.name}</strong>?</p>`
    });
    if (ok) await item.delete();
  }

  static #onUseItem(event, target) { return this._itemFrom(target)?.use(); }

  static async #onTrainMove(event, target) {
    await this._itemFrom(target)?.update({ system: { learned: false, inTraining: true } });
  }

  static async #onLearnTrainedMove(event, target) {
    const item = this._itemFrom(target);
    if (!item) return;
    if ((item.system.trainingProgress ?? 0) < 100) {
      const ok = await foundry.applications.api.DialogV2.confirm({
        window: { title: "Learn Move" },
        content: `<p>${item.name} is only ${item.system.trainingProgress ?? 0}% learned. Mark it as learned anyway?</p>`
      });
      if (!ok) return;
    }
    await item.update({ system: { learned: true, inTraining: false, trainingProgress: 100 } });
    ui.notifications.info(`${this.actor.name} learned ${item.name}!`);
  }

  /* ---- PC boxes ---- */

  /** The box shown on the PC tab (kept per open sheet). */
  _pcBox() {
    const n = this.actor.system.boxes?.length ?? 0;
    this._pcPage = Math.clamp(this._pcPage ?? 0, 0, Math.max(0, n - 1));
    return this._pcPage;
  }

  _preparePC() {
    const boxes = this.actor.system.boxes ?? [];
    const index = this._pcBox();
    const box = boxes[index] ?? { name: "", slots: [] };
    const slots = Array.from({ length: PC_BOX_SIZE }, (_, i) => {
      const uuid = box.slots[i] || "";
      if (!uuid) return { index: i, uuid: "" };
      const a = fromUuidSync(uuid);
      return a ? { index: i, uuid, name: a.name, img: a.img, level: a.system?.level ?? 1 } : { index: i, uuid, missing: true };
    });
    return {
      index, number: index + 1, name: box.name, slots,
      count: slots.filter(s => s.uuid).length, capacity: PC_BOX_SIZE,
      total: boxes.reduce((n, b) => n + b.slots.filter(Boolean).length, 0),
      list: boxes.map((b, i) => ({ index: i, label: b.name || `Box ${i + 1}`, current: i === index }))
    };
  }

  /** Where a Pokémon is now: removes it from the team and every box, returning the trainer data to save. */
  _detach(uuid) {
    const s = this.actor.system;
    const team = s.team.filter(u => u !== uuid);
    const boxes = foundry.utils.deepClone(s.boxes ?? []);
    let from = s.team.includes(uuid) ? { team: s.team.indexOf(uuid) } : null;
    boxes.forEach((b, bi) => b.slots.forEach((u, si) => { if (u === uuid) { b.slots[si] = ""; from = { box: bi, slot: si }; } }));
    return { team, boxes, from };
  }

  /** Put a Pokémon into a box (a given slot, or the first empty one). A Pokémon already in that slot swaps places. */
  async _moveToPC(uuid, name, box, slot = null) {
    const { team, boxes, from } = this._detach(uuid);
    const b = boxes[box];
    if (!b) return null;
    if (slot === null || slot >= PC_BOX_SIZE) slot = b.slots.findIndex(u => !u);
    if (slot < 0) {
      const other = boxes.findIndex(x => x.slots.some(u => !u));
      if (other < 0) return ui.notifications.warn("The PC is full. Add another box first.");
      ui.notifications.info(`${b.name || `Box ${box + 1}`} is full, so ${name} went to ${boxes[other].name || `Box ${other + 1}`}.`);
      return this._moveToPC(uuid, name, other);
    }
    const displaced = b.slots[slot];
    b.slots[slot] = uuid;
    if (displaced && displaced !== uuid) {
      if (from?.box !== undefined) boxes[from.box].slots[from.slot] = displaced;      // swap within the PC
      else if (from?.team !== undefined) team.splice(from.team, 0, displaced);        // swap with a team member
      else { const free = b.slots.findIndex(u => !u); if (free >= 0) b.slots[free] = displaced; else { b.slots[slot] = displaced; return ui.notifications.warn("That slot is taken and this box is full."); } }
    }
    await this.actor.update({ "system.team": team, "system.boxes": boxes });
    return true;
  }

  /** Put a Pokémon on the team (from the PC or the Actors directory). */
  async _moveToTeam(uuid, name) {
    const s = this.actor.system;
    if (s.team.includes(uuid)) return ui.notifications.warn(`${name} is already on this team.`);
    if (s.team.length >= s.teamSizeLimit) return ui.notifications.warn("This team is full. Send someone to the PC first.");
    const { team, boxes } = this._detach(uuid);
    await this.actor.update({ "system.team": [...team, uuid], "system.boxes": boxes });
    return true;
  }

  static #onPcPage(event, target) {
    const n = this.actor.system.boxes?.length ?? 1;
    this._pcPage = (this._pcBox() + Number(target.dataset.step) + n) % n;
    this.render({ parts: ["pc"] });
  }

  static async #onPcAddBox() {
    const boxes = foundry.utils.deepClone(this.actor.system.boxes ?? []);
    boxes.push({ name: `Box ${boxes.length + 1}`, slots: Array(PC_BOX_SIZE).fill("") });
    this._pcPage = boxes.length - 1;
    await this.actor.update({ "system.boxes": boxes });
  }

  static async #onPcRemove(event, target) {
    const boxes = foundry.utils.deepClone(this.actor.system.boxes ?? []);
    const b = boxes[this._pcBox()];
    if (!b) return;
    b.slots[Number(target.dataset.slot)] = "";
    await this.actor.update({ "system.boxes": boxes });
  }

  static async #onPcToTeam(event, target) {
    const uuid = this.actor.system.boxes?.[this._pcBox()]?.slots[Number(target.dataset.slot)];
    if (uuid) await this._moveToTeam(uuid, fromUuidSync(uuid)?.name ?? "That Pokémon");
  }

  static async #onTeamToPC(event, target) {
    const uuid = target.dataset.uuid;
    await this._moveToPC(uuid, fromUuidSync(uuid)?.name ?? "That Pokémon", this._pcBox());
  }

  static async #onClearTeamMember(event, target) {
    const uuid = target.dataset.uuid;
    await this.actor.update({ "system.team": this.actor.system.team.filter(u => u !== uuid) });
  }

  static async #onEvolve(event, target) {
    if (!this.isEditable) return;
    const { species, kind } = target.dataset;
    if (kind === "mega") {
      const problem = this._megaRequirement(species);
      if (problem) return ui.notifications.warn(problem);
    }
    return evolvePokemon(this.actor, species, kind);
  }

  /** Mega Evolving needs the right Mega Stone held (or, for Rayquaza, knowing Dragon Ascent). Returns why not, or null. */
  _megaRequirement(species) {
    const s = this.actor.system;
    const extra = CONFIG_PL.extraEvolutions?.[s.species] ?? [];
    const link = [...(s.evolutions ?? []), ...extra].find(e => e.direction === "to" && e.kind === "mega" && e.species === species);
    if (!link) return null;
    const norm = n => (n ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const needsMove = /^knows (.+)$/i.exec(link.item ?? "")?.[1] ?? link.move;
    if (needsMove) {
      const knows = this.actor.items.some(i => i.type === "move" && i.system.learned && norm(i.name) === norm(needsMove));
      return knows ? null : `${this.actor.name} needs to know ${needsMove} to Mega Evolve into ${species}.`;
    }
    const stone = link.item || link.method;
    if (!stone) return null;
    const held = this.actor.items.get(s.activeItem);
    if (held && norm(held.name) === norm(stone)) return null;
    return `${this.actor.name} needs to be holding ${stone} to Mega Evolve into ${species}.`
      + (held ? ` It's holding ${held.name}.` : " It isn't holding anything.");
  }

  static async #onToggleBadge(event, target) {
    const badges = foundry.utils.deepClone(this.actor.system.badges ?? []);
    const b = badges[Number(target.dataset.index)];
    if (!b) return;
    b.earned = !b.earned;
    await this.actor.update({ "system.badges": badges });
  }

  static async #onAddEntry(event, target) {
    const array = target.dataset.array;
    const list = foundry.utils.deepClone(this.actor.system[array] ?? []);
    const NEW = { contacts: "New Contact", apps: "New App", goals: "New Goal", rumors: "New Rumor", log: `Session ${list.length + 1}` };
    list.push({ name: NEW[array] ?? "New Entry", text: "" });
    await this.actor.update({ [`system.${array}`]: list });
  }

  static async #onDeleteEntry(event, target) {
    const { array, index } = target.dataset;
    const list = foundry.utils.deepClone(this.actor.system[array] ?? []);
    list.splice(Number(index), 1);
    await this.actor.update({ [`system.${array}`]: list });
  }

  /** Friendship hearts: click a heart to set it; click the highest filled heart again to lower it by one. */
  static async #onSetFriendship(event, target) {
    const n = Number(target.dataset.value);
    const current = this.actor.system.friendship ?? 0;
    await this.actor.update({ "system.friendship": n === current ? n - 1 : n });
  }

  /** Status icons in a Pokémon's header: toggle the same condition the token uses. */
  static async #onToggleStatus(event, target) {
    await this.actor.toggleStatusEffect(target.dataset.status);
  }

  /** Ribbons tab: show this Ribbon's or mark's title with the Pokémon's name (click again to hide it). */
  static async #onShowTitle(event, target) {
    const item = this._itemFrom(target);
    if (!item) return;
    await this.actor.update({ "system.shownTitle": this.actor.system.shownTitle === item.id ? "" : item.id });
  }

  /** Team tab: heal every team member to full HP and EN and clear their status conditions. */
  static async #onPokemonCenter() {
    if (!this.actor.system.team.length) return ui.notifications.warn("There are no Pokémon on this team to heal.");
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: "Pokémon Center" },
      content: `<p>Heal ${this.actor.name}'s team? Every team member goes back to full HP and EN, and their status conditions are cleared.</p>`
    });
    if (!ok) return;
    const healed = [], skipped = [];
    for (const uuid of this.actor.system.team) {
      const p = await fromUuid(uuid);
      if (!p) continue;
      if (!p.isOwner) { skipped.push(p.name); continue; }
      await p.update({ "system.hp.value": 100, "system.will.value": 100 });
      for (const id of [...p.statuses]) await p.toggleStatusEffect(id, { active: false });
      healed.push(p.name);
    }
    if (healed.length) ui.notifications.info(`Your Pokémon are fighting fit! Healed: ${healed.join(", ")}.`);
    else if (!skipped.length) ui.notifications.warn("There are no Pokémon on this team to heal.");
    if (skipped.length) ui.notifications.warn(`You don't own ${skipped.join(", ")}, so they weren't healed.`);
  }

  /** The ◉ button on a Trainer's header: pick a type theme. */
  static async #onPickTheme(event, target) {
    if (this.actor.type !== "trainer" || !this.isEditable) return;
    const current = this.actor.system.theme;
    const swatches = THEME_TYPES().map(t => {
      const v = themeVariables(t);
      return `<button type="button" class="prp-theme-swatch${t === current ? " active" : ""}" data-theme="${t}"
        style="--sw: ${v["--prp-t"]}; --sw-dark: ${v["--prp-t-d4"]};" title="${CONFIG_PL.typeLabels[t]}">
        <img src="${PATH}/images/types/${t}.svg" alt=""><span>${CONFIG_PL.typeLabels[t]}</span></button>`;
    }).join("");
    const actor = this.actor;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Sheet Theme: ${actor.name}` },
      classes: ["pokerole", "prp-theme-dialog"],
      content: `<p class="hint">Pick a type. Its colours tint this Trainer's sheet in light and dark mode.</p>
        <div class="prp-theme-grid">${swatches}</div>`,
      buttons: [{ action: "close", label: "Close", default: true }],
      render: (event, dialog) => {
        // Works whether Foundry passes (event, dialog) or just the dialog.
        const app = dialog ?? event?.target ?? event;
        app?.element?.querySelectorAll(".prp-theme-swatch").forEach(b => b.addEventListener("click", async () => {
          await actor.update({ "system.theme": b.dataset.theme });
          app.close();
        }));
      },
      rejectClose: false
    });
  }

  static async #onOpenTeamMember(event, target) {
    (await fromUuid(target.dataset.uuid))?.sheet.render(true);
  }
}
