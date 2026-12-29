import test from 'node:test'; import a from 'node:assert/strict';
import { parseLine, total, defaultMult, match, buildList, sections, lineOf } from '../docs/lib.js';
const g = (name, o = {}) => ({ name, emoji: '', aisle: 'p', mode: 'buy', weekly: false, stores: ['stater', 'walmart'], aliases: [], ...o });
const ings = { onion: g('Onion', { aliases: ['yellow onion'] }), 'red-onion': g('Red onion'), corn: g('Corn', { aliases: ['fresh corn'] }), 'canned-corn': g('Canned corn'), spinach: g('Spinach', { weekly: true }), salt: g('Salt', { mode: 'never' }), flour: g('Flour', { mode: 'check', aisle: 'b' }), nuts: g('Nuts', { stores: ['costco'] }), milk: g('Milk (lactose free)'), tom: g('Tomato'), jal: g('Jalapeño') };
test('portions aim for 6-8', () => a.deepEqual([2, 3, 4, 5, 6, 8, 16].map(defaultMult), [3, 2, 1.5, 1.5, 1, 1, 1]));
test('parse', () => {
  a.deepEqual(parseLine('1 1/2 cups flour, sifted'), { qty: 1.5, unit: 'cup', name: 'flour', note: 'sifted' });
  a.equal(parseLine('2½ lbs potatoes').qty, 2.5); a.equal(parseLine('4-6 slices turkey').qty, 6);
  a.deepEqual(parseLine('salt'), { qty: null, unit: '', name: 'salt', note: '' });
  a.equal(parseLine('2 g').name, 'g'); a.equal(parseLine('1 garlic').name, 'garlic');
});
test('dedupe', () => {
  a.equal(match('2 onions'.slice(2), ings), 'onion'); a.equal(match('chopped red onions', ings), 'red-onion');
  a.equal(match('canned corn', ings), 'canned-corn'); a.equal(match('corn', ings), 'corn'); a.equal(match('milk', ings), 'milk');
  a.equal(match('tomatoes', ings), 'tom'); a.equal(match('jalapeno', ings), 'jal'); a.equal(match('kale', ings), null);
});
test('totals', () => {
  a.equal(total([{ qty: 1.5, unit: '' }, { qty: .5, unit: '' }]), '2'); a.equal(total([{ qty: 1.5, unit: '' }]), '2');
  a.equal(total([{ qty: 500, unit: 'g' }, { qty: 1, unit: 'lb' }]), '2¼ lb');
  a.equal(total([{ qty: 3, unit: 'tsp' }, { qty: 3, unit: 'tbsp' }]), '¼ cup'); a.equal(total([{ qty: null, unit: '' }]), '');
  a.equal(total([{ qty: 1, unit: 'lb' }]), '1 lb');
});
test('list + sections', () => {
  const recipes = { a: { items: [{ ing: 'onion', qty: 1, unit: '' }, { ing: 'salt', qty: 1, unit: 'tsp' }, { ing: 'flour', qty: 1, unit: 'cup' }, { ing: 'spinach', qty: 2, unit: 'cup' }] }, b: { items: [{ ing: 'onion', qty: 2, unit: '' }] } };
  const l = buildList({ recipes, ingredients: ings, state: { meals: { a: 2, b: 1 }, extra: { nuts: '' } } });
  const by = Object.fromEntries(l.map(r => [r.id, r]));
  a.equal(by.onion.label, '4'); a.equal(by.salt, undefined); a.equal(by.flour.group, 'check'); a.equal(by.spinach.group, 'weekly'); a.equal(by.spinach.label, '4 cups');
  const s = sections(l, [{ id: 'b' }, { id: 'p' }]); a.deepEqual(s.map(x => x.aisle?.id || x.store), ['b', 'p', 'costco']);
  a.deepEqual(sections(l, [{ id: 'b' }], true).map(x => x.store), ['costco', 'walmart']);
});
test('line round trip', () => { const p = parseLine('2 cloves garlic, minced'); a.equal(lineOf(p, {}), '2 cloves garlic, minced'); });
import fs from 'fs';
test('seed recipes survive an edit', { skip: !fs.existsSync('private/seed.json') }, () => {
  const s = JSON.parse(fs.readFileSync('private/seed.json'));
  for (const r of Object.values(s.recipes)) for (const it of r.items) { const p = parseLine(lineOf(it, s.ingredients)); a.equal(match(p.name, s.ingredients), it.ing, lineOf(it, s.ingredients)); a.equal(p.unit, it.unit || '', lineOf(it, s.ingredients)); a.equal(p.note, it.note); }
});
import { cook } from '../docs/steps.js';
import { proteinsOf, typesOf, findRecipes } from '../docs/lib.js';
test('protein and type', () => {
  const I = { cb: g('Chicken broth'), ch: g('Chicken thighs'), tofu: g('Tofu'), ham: g('Ham'), ss: g('Steak seasoning') };
  const R = (name, ...i) => ({ name, items: i.map(ing => ({ ing })) });
  a.deepEqual(proteinsOf(R('Soup', 'cb', 'tofu', 'ss'), I), ['meatless']); a.deepEqual(proteinsOf(R('X', 'ch', 'ham'), I), ['chicken', 'pork']);
  a.deepEqual(proteinsOf(R('Mystery'), I), []); a.deepEqual(proteinsOf(R('Salmon thing'), I), ['seafood']);
  a.deepEqual(typesOf(R('Hamburger soup')), ['soup']); a.deepEqual(typesOf(R('Sweet chili wings')), ['other']); a.deepEqual(typesOf(R('Chili oil noodles')), ['pasta']);
  a.deepEqual(typesOf({ name: 'Chili', types: ['bowl'] }), ['bowl']); a.deepEqual(typesOf({ name: 'Chili', types: [] }), ['other']);
  const rs = { a: { ...R('A soup', 'ch'), cooked: 5 }, b: R('B soup', 'tofu'), c: { ...R('C tacos', 'ch'), cooked: 2 } };
  a.deepEqual(findRecipes(rs, I).map(x => x[0]), ['b', 'c', 'a']); a.deepEqual(findRecipes(rs, I, { protein: 'chicken', type: 'soup' }).map(x => x[0]), ['a']);
  a.deepEqual(findRecipes(rs, I, { q: 'thigh soup' }).map(x => x[0]), ['a']);
});
test('ingredients per step', () => {
  const I = { butter: g('Butter'), garlic: g('Garlic'), beef: g('Ground beef'), broth: g('Beef broth'), pow: g('Chili powder'), bs: g('Brown sugar'), salt: g('Salt'), pep: g('Black pepper', { aliases: ['pepper'] }), gc: g('Green cabbage'), pc: g('Purple cabbage'), soy: g('Soy sauce'), hc: g('Heavy cream', { aliases: ['cream'] }), sc: g('Sour cream') };
  const R = (items, ...steps) => ({ items: items.map(([ing, qty, unit = '', note = '']) => ({ ing, qty, unit, note })), steps });
  const u = (r, m) => cook(r, I, m).steps.map(s => s.uses.map(x => `${x.name}:${x.amount}`).join('; '));
  a.deepEqual(u(R([['butter', 4, 'tbsp'], ['garlic', 3, 'clove']], 'Melt half the butter with 2 garlic cloves.', 'Stir the butter.', 'Add the rest of the butter and the last garlic.')), ['Butter:2 tbsp; Garlic:2 cloves', '', 'Butter:2 tbsp; Garlic:1 clove']);
  const c = R([['beef', 2, 'lb'], ['pow', 2.5, 'tbsp'], ['broth', 1, 'cup'], ['bs', 1, 'tbsp']], 'Mix the beef with 1½ tbsp of the chili powder.', 'Brown the beef 5 min.', 'Add everything else, with the rest of the chili powder.');
  a.deepEqual(u(c), ['Ground beef:2 lb; Chili powder:1½ tbsp', '', 'Chili powder:1 tbsp; Beef broth:1 cup; Brown sugar:1 tbsp']);
  a.equal(cook(c, I, 2).steps[0].text, 'Mix the beef with 3 tbsp of the chili powder.'); a.match(u(c, 2)[0], /4 lb; Chili powder:3 tbsp/); a.equal(cook(c, I, 2).steps[1].text, 'Brown the beef 5 min.');
  a.deepEqual(u(R([['gc', 2, 'cup'], ['pc', 1, 'cup'], ['salt', null], ['pep', null]], 'Toss the cabbage.', 'Season it.')), ['Green cabbage:2 cups; Purple cabbage:1 cup', 'Salt:; Black pepper:']);
  a.deepEqual(u(R([['hc', 1, 'cup'], ['sc', 2, 'cup'], ['soy', 1, 'tbsp']], 'Add cream and soy.', 'Stir in sour cream.')), ['Heavy cream:1 cup; Soy sauce:1 tbsp', 'Sour cream:2 cups']);
  const x = cook(R([['butter', 1, 'cup'], ['garlic', 1, 'clove', 'to serve']], 'Heat oven.', 'Eat.'), I); a.deepEqual([x.extra.map(e => e.name), x.steps[1].uses.map(e => e.name)], [['Butter'], ['Garlic']]);
  a.deepEqual(cook({ items: [], steps: [] }, I), { steps: [], extra: [] });
});
test('every starter recipe step names its ingredients', { skip: !fs.existsSync('private/seed.json') }, () => {
  const s = JSON.parse(fs.readFileSync('private/seed.json'));
  for (const r of Object.values(s.recipes)) if (r.steps.length) for (const m of [1, 1.5, 2]) a.deepEqual(cook(r, s.ingredients, m).extra.map(x => x.name), [], r.name);
});

import { cuisinesOf } from '../docs/lib.js';
test('cuisine: a pick wins, then the name, then telling ingredients', () => {
  const c = (name, ...items) => cuisinesOf({ name, items: items.map(name => ({ name })) }).join();
  for (const [name, want] of [['Poblano lasagna', 'mexican'], ['Italian sliders', 'italian'], ['Korean beef tacos', 'korean'], ['Greek chicken bowl', 'mediterranean'], ['Chili', 'american'], ['Thai green curry', 'thai'], ['Chicken tikka masala', 'indian'], ['French onion soup', 'french'], ['Mystery dish', 'other']]) a.equal(c(name), want, name);
  a.equal(c('Beef noodles', 'Hoisin sauce'), 'chinese'); a.equal(c('Glazed salmon', 'Soy sauce', 'Edamame'), 'japanese');
  a.deepEqual(cuisinesOf({ name: 'Chili', cuisines: ['mexican'] }), ['mexican']); a.deepEqual(cuisinesOf({ name: 'Chili', cuisines: [] }), ['other']);
  a.deepEqual(typesOf({ name: 'x', types: ['mexican'] }), ['taco']);
});

import { symOf, NAMES } from '../docs/icons.js';
test('every symbol a name or emoji can lead to has been drawn', () => {
  const src = fs.readFileSync(new URL('../docs/icons.js', import.meta.url), 'utf8');
  const part = (from, to) => src.slice(src.indexOf(from), src.indexOf(to, src.indexOf(from)));
  const used = [...part('const RULES', '}).filter').matchAll(/(\w+): \//g), ...part('const EMO', '}).flatMap').matchAll(/(\w+): '/g)].map(m => m[1]);
  a.ok(used.length > 100); a.deepEqual([...new Set(used)].filter(k => !NAMES.includes(k)), []);
  for (const n of ['Oaxaca cheese', 'Queso fresco', 'Shredded pepper jack', 'Cream cheese']) a.equal(symOf({ name: n }), 'cheese');
});
