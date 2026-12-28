// Pure logic: no DOM, no Firebase.
export const STORES = {
  stater: { name: 'Stater Bros', color: '#c8202f' }, tj: { name: "Trader Joe's", color: '#9a4a12' },
  costco: { name: 'Costco', color: '#0a5ea8' }, ranch99: { name: 'Ranch 99', color: '#17803d' },
  walmart: { name: 'Walmart', color: '#1565d8' }
};
export const slug = s => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

const VOL = { tsp: 1, tbsp: 3, cup: 48 }, OZ = { oz: 1, lb: 16, g: 1 / 28.35, kg: 35.27 };
const ALIAS = { teaspoon: 'tsp', teaspoons: 'tsp', tsps: 'tsp', tablespoon: 'tbsp', tablespoons: 'tbsp', tbsps: 'tbsp', cups: 'cup', ounce: 'oz', ounces: 'oz', pound: 'lb', pounds: 'lb', lbs: 'lb', gram: 'g', grams: 'g', loaves: 'loaf', bunches: 'bunch', pkg: 'pack', package: 'pack', packages: 'pack' };
const WORDS = ['clove', 'can', 'slice', 'sheet', 'strip', 'fillet', 'ear', 'loaf', 'handful', 'pack', 'head', 'bunch', 'jar', 'bottle', 'bag', 'box', 'stalk', 'sprig', 'stick', 'pinch', 'ml', 'l'];
const UNITS = new Set([...Object.keys(VOL), ...Object.keys(OZ), ...WORDS]);
export const unitOf = u => {
  u = (u || '').toLowerCase().replace(/\.$/, '');
  if (ALIAS[u]) return ALIAS[u];
  if (UNITS.has(u)) return u;
  return UNITS.has(u.replace(/s$/, '')) ? u.replace(/s$/, '') : null;
};
const plural = (u, n) => n < 1.04 || u === 'tsp' || u === 'tbsp' || OZ[u] || u === 'ml' || u === 'l' ? u : u === 'loaf' ? 'loaves' : /(ch|x)$/.test(u) ? u + 'es' : u + 's';

const FR = { '½': .5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': .25, '¾': .75, '⅛': .125, '⅜': .375, '⅝': .625, '⅞': .875 };
export function num(n) {
  const w = Math.floor(n + .03), f = n - w;
  if (f < .04) return String(w);
  const [c, d] = Object.entries(FR).map(([c, v]) => [c, Math.abs(v - f)]).sort((a, b) => a[1] - b[1])[0];
  return d < .045 ? (w || '') + c : String(Math.round(n * 10) / 10);
}
export const amount = (qty, unit) => qty == null ? '' : [num(qty), unit && plural(unit, qty)].filter(Boolean).join(' ');

/** Adds up [{qty, unit}] into one short label. Whole things round up, since you can't buy half an onion. */
export function total(parts) {
  let vol = 0, oz = 0; const other = {};
  for (const { qty, unit } of parts) {
    if (qty == null) continue;
    if (VOL[unit]) vol += qty * VOL[unit]; else if (OZ[unit]) oz += qty * OZ[unit]; else other[unit || ''] = (other[unit || ''] || 0) + qty;
  }
  const out = Object.entries(other).map(([u, q]) => amount(u === 'ml' || u === 'l' ? q : Math.ceil(q - .01), u));
  if (oz) out.push(oz >= 16 ? amount(Math.ceil(oz / 16 * 4 - .15) / 4, 'lb') : amount(Math.ceil(oz - .05), 'oz'));
  if (vol) out.push(vol >= 12 ? amount(vol / 48, 'cup') : vol >= 3 ? amount(vol / 3, 'tbsp') : amount(vol, 'tsp'));
  return out.join(' + ');
}

export const multipliers = serves => serves * 2 < 6 ? [1, 1.5, 2, 3] : [1, 1.5, 2];
export const defaultMult = serves => { const m = multipliers(serves); return m.find(x => serves * x >= 6) || m[m.length - 1]; };

const FILLER = /\b(fresh|freshly|large|small|medium|chopped|diced|minced|sliced|shredded|grated|melted|softened|boneless|skinless|cooked|unsalted|organic|raw|ripe|peeled|of|a|an)\b/g;
const single = w => w.replace(/ies$/, 'y').replace(/(o|ch|sh|x)es$/, '$1').replace(/([^s])s$/, '$1');
const norm = s => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').trim().split(/\s+/).map(single).join(' ');
const loose = s => norm(s.toLowerCase().replace(FILLER, ' '));
/** Finds an ingredient we already know: exact first, then ignoring words like "chopped". */
export function match(name, ings) {
  const all = Object.entries(ings).flatMap(([id, g]) => [g.name, ...(g.aliases || [])].map(n => [id, n]));
  const n = norm(name); if (!n) return null;
  const hit = all.find(([, x]) => norm(x) === n); if (hit) return hit[0];
  const l = loose(name); if (!l) return null;
  // Compare against the stored exact name so "corn" never becomes "Canned corn".
  const near = all.find(([, x]) => norm(x) === l); return near ? near[0] : null;
}

/** "1 1/2 cups flour, sifted" -> {qty, unit, name, note} */
export function parseLine(line) {
  let s = line.trim().replace(/⁄/g, '/').replace(/^[-•*]\s*/, ''), qty = null, unit = '';
  const N = '(?:\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d*\\.\\d+|\\d+\\s*[½⅓⅔¼¾⅛⅜⅝⅞]|\\d+|[½⅓⅔¼¾⅛⅜⅝⅞])';
  const m = s.match(new RegExp(`^(${N})(?:\\s*[-–]\\s*(${N}))?\\s*`));
  const val = t => { let v = 0; t = t.replace(/[½⅓⅔¼¾⅛⅜⅝⅞]/g, c => { v += FR[c]; return ' '; }); for (const p of t.trim().split(/\s+/)) if (p) { const [a, b] = p.split('/'); v += b ? a / b : +a; } return v; };
  if (m) { qty = val(m[2] || m[1]); s = s.slice(m[0].length); }
  if (qty != null) { const u = s.match(/^([a-zA-Z]+\.?)(?:\s+|$)/); if (u && unitOf(u[1]) && s.length > u[0].length) { unit = unitOf(u[1]); s = s.slice(u[0].length).replace(/^of\s+/i, ''); } }
  const i = s.indexOf(','); const name = (i < 0 ? s : s.slice(0, i)).trim();
  return { qty, unit, name, note: i < 0 ? '' : s.slice(i + 1).trim() };
}
export const lineOf = (it, ings) => [amount(it.qty, it.unit), it.name || ings[it.ing]?.name || ''].filter(Boolean).join(' ') + (it.note ? ', ' + it.note : '');

/** Every item for this trip, one row per ingredient. group: weekly | check | rest */
export function buildList({ recipes, ingredients, state }) {
  const rows = {};
  const row = id => ingredients[id] && (rows[id] ||= { id, ...ingredients[id], parts: [], recipes: [], extra: null });
  for (const [rid, mult] of Object.entries(state.meals || {})) for (const it of recipes[rid]?.items || []) {
    if (!ingredients[it.ing] || ingredients[it.ing].mode === 'never') continue;
    const r = row(it.ing);
    r.parts.push({ qty: it.qty == null ? null : it.qty * mult, unit: it.unit });
    if (!r.recipes.includes(rid)) r.recipes.push(rid);
  }
  for (const [id, g] of Object.entries(ingredients)) if (g.weekly) row(id);
  for (const [id, q] of Object.entries(state.extra || {})) { const r = row(id); if (r) r.extra = q; }
  return Object.values(rows).map(r => ({
    ...r, have: !!state.have?.[r.id], done: !!state.done?.[r.id],
    group: r.extra != null ? 'rest' : r.weekly ? 'weekly' : r.mode === 'check' ? 'check' : 'rest',
    label: [...new Set([r.extra, r.weekly && r.weeklyQty, total(r.parts)].filter(Boolean))].join(' + ')
  }));
}

/** Splits rows into store sections; Stater Bros is split by aisle in walking order. */
export function sections(rows, aisles, useWalmart) {
  const storeOf = r => { const s = r.stores?.[0] || 'stater'; return useWalmart && s === 'stater' && r.stores.includes('walmart') ? 'walmart' : s; };
  const out = [], byName = (a, b) => a.name.localeCompare(b.name);
  const st = rows.filter(r => storeOf(r) === 'stater'), known = new Set(aisles.map(a => a.id));
  for (const a of aisles) { const x = st.filter(r => r.aisle === a.id); if (x.length) out.push({ store: 'stater', aisle: a, rows: x.sort(byName) }); }
  const lost = st.filter(r => !known.has(r.aisle)); if (lost.length) out.push({ store: 'stater', aisle: { id: '', emoji: '❓', name: 'Which aisle?', num: '' }, rows: lost.sort(byName) });
  for (const s of Object.keys(STORES).slice(1)) { const x = rows.filter(r => storeOf(r) === s); if (x.length) out.push({ store: s, rows: x.sort(byName) }); }
  return out;
}
