/**
 * Trainer sheet themes: one per type. The type's colour becomes the sheet's frame and accent colours, with
 * darker shades worked out for borders, fields and dark mode. Colours that are too light for white text
 * (Electric, Ice, Fairy...) are deepened until white text on them stays readable.
 */
import { CONFIG_PL } from "./config.mjs";

const hex = h => h.replace("#", "").match(/../g).map(x => parseInt(x, 16));
const toHex = rgb => "#" + rgb.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
function luminance(c) {
  const [r, g, b] = hex(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrastWithWhite = c => 1.05 / (luminance(c) + 0.05);

/** The shades of one type colour, as CSS variables named --<prefix>, --<prefix>-d1 ... */
function shades(type, prefix) {
  const raw = CONFIG_PL.typeChart[type]?.color ?? CONFIG_PL.typeChart.normal.color;
  let base = raw;
  for (let t = 0.05; contrastWithWhite(base) < 3 && t < 0.6; t += 0.05) base = mix(raw, "#000000", t);
  return {
    [`--${prefix}`]: base,
    [`--${prefix}-raw`]: raw,
    [`--${prefix}-d1`]: mix(base, "#000000", 0.25),
    [`--${prefix}-d2`]: mix(base, "#000000", 0.45),
    [`--${prefix}-d3`]: mix(base, "#000000", 0.65),
    [`--${prefix}-d4`]: mix(base, "#000000", 0.82),
    [`--${prefix}-muted`]: mix(mix(base, "#000000", 0.35), "#777777", 0.35)
  };
}

/**
 * CSS variables for a theme: `main` colours the header and frame (--prp-t*), `accent` the borders, label bars,
 * portrait ring and darker panels (--prp-a*). Trainers use one type for both; Pokémon use their first type as
 * the main colour and their second type (if any) as the accent.
 */
export function themeVariables(main, accent) {
  const a = accent && accent !== "none" ? accent : main;
  return { ...shades(main, "prp-t"), ...shades(a, "prp-a") };
}

export const THEME_TYPES = () => CONFIG_PL.types.filter(t => t !== "none");
