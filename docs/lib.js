// Pure logic: no DOM, no Firebase.
export const STORES = {
  stater: { name: 'Stater Bros', color: '#b5532f' }, tj: { name: "Trader Joe's", color: '#8a3d3d' },
  costco: { name: 'Costco', color: '#5d4c86' }, ranch99: { name: 'Ranch 99', color: '#56704d' },
  walmart: { name: 'Walmart', color: '#7c68a6' }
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
  const lost = st.filter(r => !known.has(r.aisle)); if (lost.length) out.push({ store: 'stater', aisle: { id: '', name: 'Which aisle?', num: '' }, rows: lost.sort(byName) });
  for (const s of Object.keys(STORES).slice(1)) { const x = rows.filter(r => storeOf(r) === s); if (x.length) out.push({ store: s, rows: x.sort(byName) }); }
  return out;
}

export const PROTEINS = { chicken: 'Chicken', turkey: 'Turkey', beef: 'Beef', pork: 'Pork', seafood: 'Seafood', meatless: 'Meatless' };
export const TYPES = { pasta: 'Pasta', soup: 'Soup', sandwich: 'Sandwich', bowl: 'Bowl', taco: 'Tacos', pizza: 'Pizza', salad: 'Salad', side: 'Side', other: 'Other' };
export const CUISINES = { italian: 'Italian', mediterranean: 'Mediterranean', mexican: 'Mexican', american: 'American', korean: 'Korean', chinese: 'Chinese', japanese: 'Japanese', thai: 'Thai', vietnamese: 'Vietnamese', indian: 'Indian', french: 'French', other: 'Other' };
const MEAT = {
  chicken: /\bchicken\b/, turkey: /\bturkey\b/, beef: /\b(beef|steak|brisket)\b/,
  pork: /\b(pork|bacon|ham|sausage|salami|pepperoni|prosciutto|chorizo|carnitas|pancetta)\b/,
  seafood: /\b(salmon|shrimp|prawns?|crab|tuna|cod|tilapia|halibut|fish|scallops?|lobster|clams?)\b/
};
/** Worked out from the ingredients, so it stays right when a recipe changes. */
export function proteinsOf(r, ings) {
  const names = (r.items || []).map(i => (ings[i.ing]?.name || '').toLowerCase()).filter(n => !/broth|stock|bouillon|sauce|seasoning|\bmix\b/.test(n));
  const text = names.length ? names : [r.name.toLowerCase()];
  const hit = Object.keys(MEAT).filter(k => text.some(n => MEAT[k].test(n)));
  return hit.length || !names.length ? hit : ['meatless'];
}
const KIND = {
  pasta: /pasta|spaghetti|lasagna|rigatoni|noodle|ramen|\bmac\b|macaroni|gnocchi|fettuccine|alfredo|penne|linguine|ziti|tortellini|ravioli|orzo|carbonara/,
  soup: /soup|stew|chowder|bisque|ramen|\bpho\b|\bchili\b(?! (oil|crisp|garlic|sauce|lime))/,
  sandwich: /sandwich|burger|slider|sloppy joe|\bsubs?\b|\bwraps?\b|panini|\bmelts?\b|\bblt\b/,
  bowl: /\bbowls?\b|fried rice|stir[ -]?fry|risotto|poke/,
  taco: /taco|burrito|enchilada|enfrijolada|quesadilla|fajita|tostada|nacho|carnitas|chilaquiles|tamale/, salad: /salad|slaw/,
  pizza: /pizza|flatbread|calzone/
};
/** The types someone picked, or a guess from the name (and rice in the ingredients). */
export function typesOf(r) {
  if (r.types) { const t = r.types.map(x => x === 'mexican' ? 'taco' : x); return t.length ? t : ['other']; } // Mexican used to be a type
  const n = r.name.toLowerCase().replace(/sweet chili/g, '').replace(/hamburger (soup|stew|casserole|helper)/, '$1'), hit = Object.keys(KIND).filter(k => KIND[k].test(n));
  if (!hit.length && r.items?.some(i => /^(wild-)?rice$/.test(i.ing))) hit.push('bowl');
  if (!hit.length && /cornbread|garlic bread|\bfries\b|\bside\b|biscuit|roasted (veg|potato|broccoli|carrot)/.test(n)) hit.push('side');
  return hit.length ? hit : ['other'];
}
// The first match wins, so the more telling names come first.
const FROM = {
  korean: /korean|bulgogi|bibimbap|kimchi|gochujang|tteok|japchae/, japanese: /japanese|teriyaki|ramen|sushi|udon|soba|miso|\bpoke\b|katsu|onigiri|tempura/, thai: /\bthai\b|pad (thai|see)|massaman|tom yum/, vietnamese: /vietnam|\bpho\b|banh mi|\bbun cha\b/,
  chinese: /chinese|dumpling|wonton|lo mein|chow mein|fried rice|kung pao|orange chicken|general tso|mapo|sichuan|szechuan|stir[ -]?fry|chili oil/, indian: /indian|tikka|masala|tandoori|curry|biryani|paneer|\bdal\b|butter chicken|korma/,
  mediterranean: /mediterranean|greek|gyro|falafel|hummus|shawarma|tzatziki|kebab|kabob|souvlaki|shakshuka|tabbouleh/, mexican: /mexican|taco|burrito|enchilada|enfrijolada|quesadilla|fajita|poblano|tostada|nacho|carnitas|chilaquiles|tamale|pozole|elote|salsa verde/,
  french: /french (onion|dip)|ratatouille|crepe|quiche|coq au vin|croque|bourguignon|cassoulet|nicoise/, american: /burger|slopp?y joe|^chili$|\b(beef|turkey|bean|white|chicken) chili\b|cornbread|\bbbq\b|barbecue|mac (and|&|n) cheese|meatloaf|pot roast|hot ?dog|\bblt\b|buffalo|chowder|potato.*soup|mashed potato|(chicken|turkey|ham|club) sandwich/,
  italian: /italian|pasta|spaghetti|lasagna|rigatoni|gnocchi|risotto|pizza|carbonara|alfredo|parmigiana|marinara|bolognese|pesto|minestrone|penne|ziti|ravioli|caprese|calzone|piccata|marsala/
};
const HINT = { korean: /gochujang|kimchi/, chinese: /hoisin|oyster sauce|chinese/, thai: /fish sauce|lemongrass|coconut milk/, mexican: /cotija|queso fresco|oaxaca|tortilla/, mediterranean: /feta|tahini|hummus/, japanese: /\bmiso\b|edamame|seaweed|mirin|soy sauce/, italian: /rigatoni|tagliatelle|spaghetti|mozzarella/ };
/** The cuisines someone picked, or a guess from the name, then from telling ingredients. */
export function cuisinesOf(r, ings = {}) {
  if (r.cuisines) return r.cuisines.length ? r.cuisines : ['other'];
  const n = r.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), items = (r.items || []).map(i => (ings[i.ing]?.name || i.name || '').toLowerCase()).join('|');
  const hit = Object.keys(FROM).find(k => FROM[k].test(n)) || Object.keys(HINT).find(k => HINT[k].test(items));
  return [hit || 'other'];
}
/** Recipes matching {q, protein, cuisine, type}. Long-uncooked ones come first. */
export function findRecipes(recipes, ings, f = {}) {
  const words = (f.q || '').toLowerCase().split(/\s+/).filter(Boolean);
  return Object.entries(recipes).filter(([, r]) => {
    if (f.protein && !proteinsOf(r, ings).includes(f.protein)) return false;
    if (f.cuisine && !cuisinesOf(r, ings).includes(f.cuisine)) return false;
    if (f.type && !typesOf(r).includes(f.type)) return false;
    if (!words.length) return true;
    const text = [r.name, ...(r.items || []).flatMap(i => [ings[i.ing]?.name, ...(ings[i.ing]?.aliases || [])])].join('|').toLowerCase();
    return words.every(w => text.includes(w));
  }).sort((a, b) => (a[1].cooked || 0) - (b[1].cooked || 0) || a[1].name.localeCompare(b[1].name));
}
