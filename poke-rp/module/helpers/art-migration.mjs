/**
 * Poké-RP 1.0.8 switched every species picture from PNG to Pokémon HOME art in WebP
 * (images/pokemon/<name>.png → images/pokemon/<name>.webp). Old paths are rewritten when documents load, and once per
 * world the GM saves the new paths on placed tokens.
 */
import { PATH, SYSTEM_ID } from "./config.mjs";

const OLD = new RegExp(`^(${PATH.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/images/pokemon/[^/]+)\\.png$`);
export const newArtPath = src => (typeof src === "string" && OLD.test(src)) ? src.replace(OLD, "$1.webp") : src;

/** For Actor/Item.migrateData: fix img and the prototype token's image in raw source data. */
export function migrateArtSource(source) {
  if (typeof source.img === "string") source.img = newArtPath(source.img);
  const tex = source.prototypeToken?.texture;
  if (tex && typeof tex.src === "string") tex.src = newArtPath(tex.src);
  return source;
}

/** GM, once per world: placed tokens (and unlinked tokens' own pictures) get the new paths saved. */
export async function migratePlacedTokens() {
  if (!game.user.isActiveGM || game.settings.get(SYSTEM_ID, "artMigration") >= 1) return;
  for (const scene of game.scenes) {
    const updates = [];
    for (const t of scene.tokens) {
      const u = { _id: t.id };
      const src = newArtPath(t.texture.src);
      if (src !== t.texture.src) u["texture.src"] = src;
      const deltaImg = t.delta?._source?.img;
      if (deltaImg && newArtPath(deltaImg) !== deltaImg) u["delta.img"] = newArtPath(deltaImg);
      if (Object.keys(u).length > 1) updates.push(u);
    }
    if (updates.length) await scene.updateEmbeddedDocuments("Token", updates);
  }
  await game.settings.set(SYSTEM_ID, "artMigration", 1);
}
