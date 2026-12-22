/**
 * Number boxes on the sheets: a blank box falls back to the field's default, and numbers are kept inside the
 * field's range (e.g. HP 150% becomes 100%). Without this Foundry rejects the whole change with an error.
 */
const { NumberField } = foundry.data.fields;

function fieldFor(doc, path) {
  if (path.startsWith("system.")) return doc.system?.schema?.getField(path.slice(7)) ?? null;
  return doc.schema?.getField(path) ?? null;
}

function fix(field, v) {
  const blank = v === null || v === undefined || v === "" || (typeof v === "number" && Number.isNaN(v));
  if (blank) {
    if (field.nullable) return null;
    return typeof field.initial === "function" ? field.initial() : field.initial;
  }
  let n = Number(v);
  if (Number.isNaN(n)) return typeof field.initial === "function" ? field.initial() : field.initial;
  if (field.integer) n = Math.round(n);
  if (field.min !== undefined && n < field.min) n = field.min;
  if (field.max !== undefined && n > field.max) n = field.max;
  return n;
}

/** Walks plain objects only (arrays such as move tags are left alone). */
export function cleanNumbers(doc, data, prefix = "") {
  for (const [key, value] of Object.entries(data ?? {})) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) { cleanNumbers(doc, value, path); continue; }
    const field = fieldFor(doc, path);
    if (field instanceof NumberField) data[key] = fix(field, value);
  }
  return data;
}
