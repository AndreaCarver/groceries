// Works out which ingredients, and how much of each, every step uses.
import { amount, unitOf, parseLine } from './lib.js?v=10';
const N = '(?:\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d*\\.\\d+|\\d+\\s*[½⅓⅔¼¾⅛⅜⅝⅞]|\\d+|[½⅓⅔¼¾⅛⅜⅝⅞])';
const FILL = '(?:\\s+(?:of|the|more|extra|fresh|chopped|minced|melted|softened|diced|sliced|shredded|large|small))*';
const BEFORE = new RegExp(`(${N})(?:\\s+([a-zA-Z]+))?${FILL}\\s+$`), HALF = new RegExp(`\\bhalf${FILL}\\s+$`, 'i'), REST = new RegExp(`\\b(?:rest|last|remaining|leftover)${FILL}\\s+$`, 'i');
const one = w => w.replace(/ies$/, 'y').replace(/(o|ch|sh|x)es$/, '$1').replace(/([^s])s$/, '$1');
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const words = s => [...plain(s.replace(/\(.*?\)/g, ' ')).matchAll(/[a-z]+/g)].map(m => one(m[0]));
// Names whose last word says little ("soy sauce") can go by the first ("the soy").
const VAGUE = new Set(['deli', 'sauce', 'thigh', 'breast', 'fillet', 'sheet', 'bun', 'roll', 'seed', 'sprout', 'powder', 'glaze', 'mix', 'cheese', 'broth', 'stock', 'paste', 'flake', 'oil', 'vinegar']);
const WEAK = new Set(['brown', 'red', 'green', 'white', 'black', 'purple', 'sweet', 'spicy', 'hot', 'dry', 'dried', 'heavy', 'sour', 'chili', 'ground', 'baking', 'shredded', 'lasagna', 'fine', 'crushed', 'grated', 'olive', 'sub', 'stir', 'fry', 'canned']);
const TSP = { tsp: 1, tbsp: 3, cup: 48 };
const conv = (q, from, to) => from === to ? q : TSP[from] && TSP[to] ? q * TSP[from] / TSP[to] : null;

/** One entry per ingredient, even when a recipe lists it twice. */
function gather(r, ings) {
  const by = new Map();
  for (const i of r.items || []) {
    const g = ings[i.ing] || { name: i.ing, emoji: '' }, e = by.get(i.ing) || { id: i.ing, name: g.name, emoji: g.emoji, terms: [g.name, ...(g.aliases || [])].map(words).filter(t => t.length), parts: [], notes: [] };
    if (i.qty != null) { const p = e.parts.find(p => p.unit === (i.unit || '')); p ? p.qty += i.qty : e.parts.push({ qty: i.qty, unit: i.unit || '' }); }
    if (i.note) e.notes.push(i.note);
    by.set(i.ing, e);
  }
  return [...by.values()];
}

/** Every place a step names an ingredient: [{item, start, end}] */
function mentions(text, items) {
  const low = plain(text).length === text.length ? plain(text) : text.toLowerCase();
  const tok = [...low.matchAll(/[a-z]+/g)].map(m => ({ w: one(m[0]), s: m.index, e: m.index + m[0].length, free: true })), out = [];
  const take = (its, i, n) => { for (let k = i; k < i + n; k++) tok[k].free = false; for (const item of its) out.push({ item, start: tok[i].s, end: tok[i + n - 1].e }); };
  // "Red pepper flakes" also answers to "pepper flakes".
  const full = items.flatMap(item => item.terms.flatMap(t => t.map((_, i) => t.slice(i)).filter((x, i) => !i || x.length > 1)).map(t => ({ item, t }))).sort((a, b) => b.t.length - a.t.length);
  for (const { item, t } of full) for (let i = 0; i + t.length <= tok.length; i++) if (t.every((w, k) => tok[i + k].free && tok[i + k].w === w)) take([item], i, t.length);
  tok.forEach((t, i) => {
    if (!t.free || WEAK.has(t.w)) return;
    const heads = items.filter(x => x.terms[0].at(-1) === t.w && !VAGUE.has(t.w));
    if (heads.length) return take(heads, i, 1);
    const loose = items.filter(x => VAGUE.has(x.terms[0].at(-1)) && x.terms[0].slice(0, -1).includes(t.w)), best = loose.filter(x => !/broth|stock|sauce/.test(x.terms[0].at(-1)));
    const pick = loose.length === 1 ? loose : best; if (pick.length === 1) return take(pick, i, 1);
    const tail = items.filter(x => x.terms[0].at(-1) === t.w); if (tail.length === 1) take(tail, i, 1);
  });
  if (/\bseason\b/i.test(text)) for (const item of items) if (/^((sea |kosher |table )?salt|((black|white|ground) )*pepper)$/.test(item.terms[0].join(' ')) && !out.some(m => m.item === item)) out.push({ item, start: -1, end: -1 });
  return out.sort((a, b) => a.start - b.start);
}

/** -> { steps: [{text, uses: [{id, name, emoji, amount, note}]}], extra: [...] } scaled by mult */
export function cook(r, ings, mult = 1) {
  const items = gather(r, ings), all = i => i.parts.map(p => amount(p.qty * mult, p.unit)).join(' + ');
  const use = (i, amt) => ({ id: i.id, name: i.name, emoji: i.emoji, amount: amt, note: i.notes.join(', ') });
  const steps = (r.steps || []).map(text => {
    const hits = mentions(text, items).map(m => {
      if (m.start < 0) return m;
      const pre = text.slice(0, m.start), q = pre.match(BEFORE);
      if (/\b(?:except|without|but not)\b[^.;]*$/i.test(pre)) return null;
      if (HALF.test(pre)) return { ...m, half: true };
      if (REST.test(pre)) return { ...m, rest: true };
      if (q && (!q[2] || unitOf(q[2]) || /^(of|the|more|extra|fresh|chopped|minced|melted|softened|diced|sliced|shredded|large|small)$/.test(q[2]))) { const p = parseLine(q[1] + ' x'), u = q[2] && unitOf(q[2]); return { ...m, qty: p.qty, unit: u || m.item.parts[0]?.unit || '', at: q.index, len: (u ? pre.slice(q.index).indexOf(q[2]) + q[2].length : q[1].length), shown: u || '' }; }
      return m;
    }).filter(Boolean);
    return { text, hits };
  });
  const spec = h => h.half || h.rest || h.qty != null;
  for (const i of items) {
    const hs = steps.flatMap(s => s.hits.filter(h => h.item === i)), p = i.parts.length === 1 ? i.parts[0] : null;
    if (!hs.length) continue;
    let left = p?.qty ?? null; const eat = q => { if (left != null) left = q == null ? null : Math.max(0, left - q); };
    const bare = hs.find(h => !spec(h)), firstBare = bare && hs.indexOf(bare) === 0;
    for (const h of hs) {
      if (h.qty != null) { h.amt = amount(h.qty * mult, h.unit); eat(p && conv(h.qty, h.unit, p.unit)); }
      else if (h.half) { h.amt = p ? amount(p.qty / 2 * mult, p.unit) : ''; eat(p ? p.qty / 2 : null); }
    }
    const rest = hs.find(h => h.rest); if (rest) rest.amt = left > .001 ? amount(left * mult, p.unit) : '';
    // A plain mention gets whatever isn't spoken for; later plain mentions are just talking about it.
    if (bare) { if (!hs.some(spec)) bare.amt = all(i); else if (firstBare && !rest && left > .001) bare.amt = amount(left * mult, p.unit); else bare.amt = null; }
    for (const h of hs) if (h !== bare && !spec(h)) h.amt = null;
  }
  const named = new Set(steps.flatMap(s => s.hits.map(h => h.item))), extra = items.filter(i => !named.has(i));
  const out = steps.map(({ text, hits }) => {
    const uses = [];
    for (const h of hits) if (h.amt != null) { const u = uses.find(u => u.id === h.item.id); if (!u) uses.push(use(h.item, h.amt)); else if (h.amt && u.amount !== h.amt) u.amount = [u.amount, h.amt].filter(Boolean).join(' + '); }
    // Amounts written inside the step follow the multiplier too.
    let t = text; if (mult !== 1) for (const h of [...hits].filter(h => h.qty != null).filter((h, i, a) => a.findIndex(x => x.at === h.at) === i).sort((a, b) => b.at - a.at)) t = t.slice(0, h.at) + amount(h.qty * mult, h.shown) + t.slice(h.at + h.len);
    return { text: t, uses };
  });
  // "Add everything else" really means everything no step names; toppings go with the last step.
  const put = (n, list) => { for (const i of list) { out[n].uses.push(use(i, all(i))); extra.splice(extra.indexOf(i), 1); } };
  const any = out.findIndex(s => /\beverything\b|\ball (?:of )?the (?:other )?ingredients\b|\b(?:remaining|other) ingredients\b|rest of the ingredients/i.test(s.text));
  if (any >= 0) put(any, extra.filter(i => !/\bto (top|serve|drizzle|garnish)\b/.test(i.notes.join())));
  if (out.length) put(out.length - 1, extra.filter(i => /\b(top|serve|drizzle|garnish)\b/.test(i.notes.join())));
  return { steps: out, extra: extra.map(i => use(i, all(i))) };
}
