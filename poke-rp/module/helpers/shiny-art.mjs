/**
 * Shiny art. Setting a Pokémon's variation to Shiny swaps its portrait and token to the shiny artwork (where Poké-RP
 * has one); setting it back restores the normal art. Custom art the user chose is never touched.
 */
import { PATH } from "./config.mjs";

const NORMAL = `${PATH}/images/pokemon/`;
const SHINY = `${PATH}/images/pokemon-shiny/`;
let available;
function loadAvailable() {
  available ??= fetch(`${PATH}/data/shiny-art.json`).then(r => r.json()).then(list => new Set(list)).catch(err => {
    console.error("Poké-RP | Couldn't load the shiny art list", err);
    available = undefined;
    return new Set();
  });
  return available;
}

/** The art this Pokémon should use for `variation`, or null to leave its art alone. */
async function artFor(img, variation) {
  if (!img) return null;
  if (variation === "shiny" && img.startsWith(NORMAL)) {
    const file = img.slice(NORMAL.length);
    return (await loadAvailable()).has(file) ? SHINY + file.replace(/\.png$/, ".webp") : null;
  }
  if (variation !== "shiny" && img.startsWith(SHINY)) return NORMAL + img.slice(SHINY.length).replace(/\.webp$/, ".png");
  return null;
}

/** Swap the portrait, prototype token and placed tokens that still show the old art. */
export async function applyVariationArt(actor) {
  const oldImg = actor.img;
  const newImg = await artFor(oldImg, actor.system.variation);
  if (!newImg || newImg === oldImg) return;
  const update = { img: newImg };
  if (!actor.isToken && [oldImg, NORMAL, SHINY].some(p => actor.prototypeToken.texture.src?.startsWith(p))) {
    const tokenImg = await artFor(actor.prototypeToken.texture.src, actor.system.variation);
    if (tokenImg) update["prototypeToken.texture.src"] = tokenImg;
  }
  await actor.update(update, { prpVariationArt: true });
  for (const token of actor.getActiveTokens(false, true)) {
    const tokenImg = await artFor(token.texture.src, actor.system.variation);
    if (tokenImg && token.isOwner) await token.update({ "texture.src": tokenImg });
  }
}
