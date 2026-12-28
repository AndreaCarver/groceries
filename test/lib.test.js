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
