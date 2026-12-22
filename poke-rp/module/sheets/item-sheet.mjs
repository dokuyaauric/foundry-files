/**
 * Item sheet for moves, abilities and items.
 */
import { CONFIG_PL, PATH, typeIcon, isTypeIcon } from "../helpers/config.mjs";

import { cleanNumbers } from "../helpers/form-numbers.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;

export class PokeRPItemSheet extends HandlebarsApplicationMixin(foundry.applications.sheets.ItemSheetV2) {

  static DEFAULT_OPTIONS = {
    classes: ["pokerole", "poke-rp", "sheet", "item"],
    position: { width: 560, height: 640 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      editImage: PokeRPItemSheet.#onEditImage,
      use: PokeRPItemSheet.#onUse
    }
  };

  static PARTS = {
    header: { template: `${PATH}/templates/item/item-header.hbs` },
    details: { template: `${PATH}/templates/item/item-details.hbs` },
    description: { template: `${PATH}/templates/item/item-description.hbs`, scrollable: [""] }
  };

  /** @override - blank or out-of-range number boxes are corrected instead of rejected. */
  _prepareSubmitData(event, form, formData, updateData) {
    return cleanNumbers(this.document, super._prepareSubmitData(event, form, formData, updateData));
  }

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const item = this.item;
    const s = item.system;
    Object.assign(context, {
      item, system: s, editable: this.isEditable,
      isMove: item.type === "move", isAbility: item.type === "ability", isItem: item.type === "item", isRibbon: item.type === "ribbon",
      ribbonKinds: CONFIG_PL.ribbonKinds, ribbonCategories: CONFIG_PL.ribbonCategories,
      owned: !!item.actor,
      types: CONFIG_PL.typeLabels, categories: CONFIG_PL.moveCategories, targets: CONFIG_PL.moveTargets,
      pockets: CONFIG_PL.pockets,
      tagOptions: Object.entries(CONFIG_PL.moveTags).map(([value, label]) => ({ value, label, selected: s.tags?.includes(value) })),
      typeColor: item.type === "move" ? CONFIG_PL.typeChart[s.type]?.color : null,
      typeIconPath: item.type === "move" ? typeIcon(s.type) : null,
      categoryIcon: item.type === "move" ? CONFIG_PL.categoryIcons[s.category] : null,
      customImage: item.type === "move" && !isTypeIcon(item.img),
      enrichedDescription: await foundry.applications.ux.TextEditor.implementation.enrichHTML(s.description ?? "", { relativeTo: item, secrets: item.isOwner })
    });
    return context;
  }

  static async #onEditImage(event, target) {
    const fp = new CONFIG.ux.FilePicker({
      current: this.document.img, type: "image",
      callback: path => this.document.update({ img: path }),
      position: { top: this.position.top + 40, left: this.position.left + 10 }
    });
    return fp.browse();
  }

  static #onUse() { return this.item.use(); }
}
