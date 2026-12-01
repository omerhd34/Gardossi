if (!("canParse" in URL)) {
 URL.canParse = function canParse(url, base) {
  try {
   return Boolean(new URL(url, base));
  } catch {
   return false;
  }
 };
}

if (!Array.prototype.at) {
 Array.prototype.at = function at(index) {
  const n = Math.trunc(Number(index)) || 0;
  const k = n < 0 ? this.length + n : n;
  if (k < 0 || k >= this.length) {
   return undefined;
  }
  return this[k];
 };
}

if (!("structuredClone" in globalThis)) {
 globalThis.structuredClone = function structuredClone(value) {
  if (value === undefined) {
   return undefined;
  }
  return JSON.parse(JSON.stringify(value));
 };
}