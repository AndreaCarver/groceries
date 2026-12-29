import { connect, demo } from './db.js?v=10';
import { STORES, slug, amount, multipliers, defaultMult, match, parseLine, lineOf, buildList, sections, unitOf, PROTEINS, CUISINES, TYPES, proteinsOf, cuisinesOf, typesOf, findRecipes } from './lib.js?v=10';
import { morph } from './morph.js?v=10';
import { cook } from './steps.js?v=10';
import { icon, glyph, ui, art, whisking, symOf, NAMES } from './icons.js?v=10';

const SYM = { chicken: 'chicken', turkey: 'drumstick', beef: 'steak', pork: 'bacon', seafood: 'fish', meatless: 'leaf', pasta: 'pasta', soup: 'soup', sandwich: 'sandwich', bowl: 'rice', taco: 'taco', pizza: 'pizza', salad: 'salad', side: 'potato', other: 'spoon', italian: 'tomato', mediterranean: 'olive', mexican: 'chili', american: 'corn', korean: 'cabbage', chinese: 'dumpling', japanese: 'onigiri', thai: 'shrimp', vietnamese: 'herb', indian: 'spice', french: 'croissant' };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const safeUrl = u => /^(https:\/\/|data:image\/(jpeg|png|webp);base64,)/.test(u || '') ? u : '';
let hold, drag, card, draft0 = '';
let db, user, ready = {}, D = { recipes: {}, ingredients: {}, state: {} };
let tab = 'recipes', store = '', query = '', over = null, draft = null, walked = {}, failed = false, find = null; // find: {q, protein, cuisine, type} while the search is open
// Looks and order are each phone's own choice.
const pref = { sort: '', view: '' }; try { Object.assign(pref, JSON.parse(localStorage.look || '{}')); } catch {}
if (pref.sort === 'genre') pref.sort = 'cuisine'; // an earlier version's name

const cur = () => D.state.current || {}, aisles = () => D.state.layout?.aisles || [];
const list = () => buildList({ recipes: D.recipes, ingredients: D.ingredients, state: cur() });
const oops = e => { console.error(e); toast(e?.code === 'permission-denied' ? 'Not allowed' : 'Didn’t save. Try again.'); };
// Changes show on this phone at once; Firebase confirms them a moment later.
const local = f => { f(); refresh(); };
const patch = (c, id, o) => {
  local(() => { const t = D[c][id] = structuredClone(D[c][id] || {}); for (const [k, v] of Object.entries(o)) { const p = k.split('.'), last = p.pop(); let x = t; for (const y of p) x = x[y] = x[y] && typeof x[y] === 'object' ? x[y] : {}; if (v === null) delete x[last]; else x[last] = v; } });
  return db.patch(c, id, o).catch(oops);
};
const put = (c, id, o) => { local(() => { D[c] = { ...D[c], [id]: structuredClone(o) }; }); return db.put(c, id, o).catch(oops); };
const del = (c, id) => { local(() => { D[c] = { ...D[c] }; delete D[c][id]; }); return db.del(c, id).catch(oops); };
const set = o => patch('state', 'current', o);
const byName = o => Object.entries(o).sort((a, b) => a[1].name.localeCompare(b[1].name));
const freeId = (name, taken) => { const b = slug(name) || 'item'; let id = b, n = 2; while (taken[id]) id = `${b}-${n++}`; return id; };

let toastTimer;
function toast(text, undo) {
  $('#toast').innerHTML = `<div><span>${esc(text)}</span>${undo ? '<button>Undo</button>' : ''}</div>`;
  if (undo) $('#toast button').onclick = () => { undo(); $('#toast').innerHTML = ''; };
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').innerHTML = '', 4000);
}

/* ---------- pieces ---------- */
const broken = new Set();
// Andrea starts with photos, Kass with graphics; tapping the switch overrides that on this phone.
const view = () => pref.view || (user?.photos ? 'photo' : 'art');
const pic = r => `<div class="pic">${art(r)}${view() === 'photo' && safeUrl(r.img) && !broken.has(r.img) ? `<img src="${esc(r.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}</div>`;
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') { broken.add(e.target.getAttribute('src')); e.target.remove(); } }, true);
const seg = (act, opts, on) => `<div class="seg">${opts.map(([v, l]) => `<button data-do="${act}" data-v="${v}" class="${v == on ? 'on' : ''}" aria-pressed="${v == on}">${l}</button>`).join('')}</div>`;
const mults = (rid, m) => `<div class="seg">${multipliers(D.recipes[rid].serves || 4).map(x => `<button data-do="mult" data-id="${rid}" data-v="${x}" class="${x == m ? 'on' : ''}" aria-pressed="${x == m}">${x}x</button>`).join('')}</div>`;
// On a recipe card, one small button steps through the choices.
const stepper = (rid, m) => { const o = multipliers(D.recipes[rid].serves || 4), n = o[(o.indexOf(m) + 1) % o.length]; return `<button class="mul" data-do="mult" data-id="${rid}" data-v="${n}" aria-label="${m}x, change to ${n}x"><span>${m}x</span></button>`; };
const isMatch = rid => Object.values(cur().votes || {}).filter(v => v[rid] === 1).length > 1;
const row = (r, act, off) => `<div data-key="${r.id}" class="row ${off ? 'off' : ''}" data-hold="${r.id}"><button class="hit" data-do="${act}" data-id="${r.id}" aria-pressed="${!!off}"><em>${icon(r)}</em><span class="t">${esc(r.name)}<small>${[esc(r.label), r.recipes.map(x => icon(D.recipes[x])).join(' ')].filter(Boolean).join(' · ')}</small></span><span class="box">${off ? ui('check') : ''}</span></button><button class="more" data-do="item" data-id="${r.id}" aria-label="Edit ${esc(r.name)}">${ui('more')}</button></div>`;

/* ---------- tabs ---------- */
const found = (f = find || {}) => findRecipes(D.recipes, D.ingredients, f);
// Only offers buttons that lead somewhere, given everything else that's chosen.
const facet = (k, all, of) => { const n = new Set(found({ ...find, [k]: '' }).flatMap(([, r]) => of(r))), show = Object.keys(all).filter(x => n.has(x) || find[k] === x);
  return show.length ? `<div class="pickrow" data-key="${k}"><b>${k[0].toUpperCase() + k.slice(1)}</b><div class="chips line">${show.map(x => `<button data-key="${x}" data-do="facet" data-id="${k}" data-v="${x}" class="${find[k] === x ? 'on' : ''}" aria-pressed="${find[k] === x}">${glyph(SYM[x])}${all[x]}</button>`).join('')}</div></div>` : ''; };
const finder = () => `<div data-key="finder"><input class="in" id="rq" type="search" placeholder="Name or ingredient" aria-label="Search recipes" value="${esc(find.q)}" autocomplete="off" enterkeyhint="search" style="margin-bottom:10px">${facet('protein', PROTEINS, r => proteinsOf(r, D.ingredients))}${facet('cuisine', CUISINES, r => cuisinesOf(r, D.ingredients))}${facet('type', TYPES, typesOf)}<div class="pickrow" data-key="sort"><b>Group</b><div>${seg('sort', [['', 'None'], ['cuisine', 'Cuisine'], ['type', 'Type']], pref.sort)}</div></div><div class="pickrow" data-key="look"><b>Show</b><div>${seg('view', [['art', 'Graphics'], ['photo', 'Photos']], view())}</div></div></div>`;
const tile = ([id, r]) => { const m = (cur().meals || {})[id]; return `<div data-key="${id}" class="tile ${m ? 'on' : ''}"><button class="pic" data-do="open" data-id="${id}" aria-label="Open ${esc(r.name)}">${pic(r).replace(/^<div class="pic">|<\/div>$/g, '')}</button>${isMatch(id) ? `<span class="love">${ui('heart')}</span>` : ''}<button class="add" data-do="meal" data-id="${id}" aria-label="${m ? 'Remove' : 'Add'} ${esc(r.name)}"><span>${ui(m ? 'check' : 'plus')}</span></button>${m ? stepper(id, m) : ''}<button class="name" data-do="open" data-id="${id}"><span>${esc(r.name)}${r.items?.length ? '' : ' ' + ui('pencil')}</span></button></div>`; };
const grid = l => `<div data-key="grid" class="grid">${l.map(tile).join('')}</div>`;
// Each recipe appears once, under the filter in use when it fits, else its first group.
const grouped = (l, k) => { const all = k === 'type' ? TYPES : CUISINES, of = r => k === 'type' ? typesOf(r) : cuisinesOf(r, D.ingredients); return Object.keys(all).map(t => [t, l.filter(([, r]) => (of(r).includes(find?.[k]) ? find[k] : of(r)[0]) === t)]).filter(x => x[1].length).map(([t, x]) => `<h2 data-key="h-${t}">${glyph(SYM[t])}${all[t]}</h2><div data-key="g-${t}" class="grid">${x.map(tile).join('')}</div>`).join(''); };
function recipesTab() {
  const week = Object.entries(cur().week || {}).filter(([id]) => D.recipes[id]);
  const all = found().sort((a, b) => isMatch(b[0]) - isMatch(a[0]));
  return `<div class="top"><h1>Recipes</h1><button class="round ${find ? 'on' : ''}" data-do="find" aria-label="${find ? 'Close search' : 'Search and filter'}" aria-expanded="${!!find}">${ui(find ? 'x' : 'search')}</button><button class="round" data-do="swipe" aria-label="Swipe to agree">${ui('heart')}</button><button class="round" data-do="new" aria-label="Add recipe">${ui('plus')}</button></div>
  ${find ? finder() : ''}${week.length && !find ? `<div data-key="week" class="week">${week.map(([id]) => `<button data-do="open" data-id="${id}">${icon(D.recipes[id])}${esc(D.recipes[id].name)}</button>`).join('')}</div>` : ''}
  ${all.length ? '' : `<div data-key="none" class="center" style="min-height:40dvh"><b class="none">${ui('spoon')}</b></div>`}${pref.sort ? grouped(all, pref.sort) : grid(all)}`;
}
const aisleRank = r => { const i = aisles().findIndex(a => a.id === r.aisle); return i < 0 ? 99 : i; };
function checkScreen() {
  const l = list(), grp = (g, t) => { const x = l.filter(r => r.group === g).sort((a, b) => aisleRank(a) - aisleRank(b) || a.name.localeCompare(b.name)); return x.length ? `<h2>${t}${g === 'check' && x.some(r => !r.have) ? '<button class="all" data-do="haveall">Have all</button>' : ''}</h2><div class="rows">${x.map(r => row(r, 'have', r.have)).join('')}</div>` : ''; };
  return `<div class="top"><h1>Got any of these?</h1></div>${grp('check', ui('jar') + 'Staples')}${grp('weekly', ui('repeat') + 'Weekly')}${grp('rest', ui('basket') + 'The rest')}`;
}
function runScreen() {
  const all = list().filter(r => !r.have), left = all.filter(r => !r.done), done = all.filter(r => r.done), wm = cur().walmart;
  let secs = sections(left, aisles(), wm);
  const stores = [...new Set(secs.map(s => s.store))]; if (!stores.includes(store)) store = '';
  const st = sections(all, aisles()).filter(s => s.store === 'stater').flatMap(s => s.rows).filter(r => !r.done);
  const quick = !wm && !done.length && st.length && st.length <= 3 && st.every(r => r.stores.includes('walmart'));
  if (store) secs = secs.filter(s => s.store === store);
  let last = '';
  return `<div class="top"><button class="round" data-do="phase" data-v="check" aria-label="Back">${ui('back')}</button><h1>${left.length ? `${left.length} to get` : 'All done!'}</h1></div>
  ${stores.length > 1 ? `<div class="chips line">${['', ...stores].map(s => `<button data-do="store" data-v="${s}" class="${s === store ? 'on' : ''}">${s ? STORES[s].name : 'All'}</button>`).join('')}</div>` : ''}
  ${quick ? `<button class="hint" data-do="walmart" data-v="1">Quick trip? Walmart has ${['', 'it', 'both', 'all 3'][st.length]} ${ui('next')}</button>` : ''}${wm ? `<button class="hint" data-do="walmart">${ui('back')} Back to Stater Bros</button>` : ''}
  ${secs.map(s => { const head = s.store !== last && (s.store !== 'stater' || stores.length > 1) ? `<h2><span class="store" style="background:${STORES[s.store].color}">${STORES[s.store].name}</span></h2>` : ''; last = s.store; return head + (s.aisle ? `<h2>${s.aisle.num ? `<span class="num">${esc(s.aisle.num)}</span>` : ''}${esc(s.aisle.name)}</h2>` : '') + `<div class="rows">${s.rows.map(r => row(r, 'done')).join('')}</div>`; }).join('')}
  ${done.length ? `<h2>${ui('cart')}In the cart</h2><div class="rows">${done.map(r => row(r, 'done', true)).join('')}</div>` : ''}`;
}
function itemsTab() {
  const q = query.toLowerCase(), all = byName(D.ingredients).filter(([, g]) => !q || [g.name, ...(g.aliases || [])].some(n => n.toLowerCase().includes(q)));
  const tag = g => [g.weekly && ui('repeat'), g.mode === 'check' && ui('jar'), g.mode === 'never' && ui('ban')].filter(Boolean).join('');
  const f = { '': 'All', weekly: ui('repeat') + 'Weekly', check: ui('jar') + 'Check first', never: ui('ban') + 'Never ask' }, show = all.filter(([, g]) => !itemsTab.f || (itemsTab.f === 'weekly' ? g.weekly : g.mode === itemsTab.f));
  return `<div class="top"><h1>Ingredients</h1><button class="round" data-do="aisles" aria-label="Aisle order">${ui('sign')}</button><button class="round" data-do="newitem" aria-label="Add ingredient">${ui('plus')}</button></div>
  <input class="in" id="q" type="search" placeholder="Search" aria-label="Search" value="${esc(query)}" autocomplete="off">
  <div class="chips line" style="margin-top:12px">${Object.entries(f).map(([k, l]) => `<button data-do="filter" data-v="${k}" class="${(itemsTab.f || '') === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  ${[...aisles(), { id: '', name: 'Which aisle?' }].map(a => [a, show.filter(([, g]) => a.id ? g.aisle === a.id : !aisles().some(x => x.id === g.aisle))]).filter(x => x[1].length).map(([a, l]) => `<h2 data-key="h-${a.id}">${esc(a.name)}</h2><div data-key="g-${a.id}" class="rows">${l.map(([id, g]) => `<div data-key="${id}" class="row"><button class="hit" data-do="item" data-id="${id}"><em>${icon(g)}</em><span class="t">${esc(g.name)}${g.stores?.[0] && g.stores[0] !== 'stater' ? `<small>${STORES[g.stores[0]].name}</small>` : ''}</span><span class="tags">${tag(g)}</span></button></div>`).join('')}</div>`).join('')}`;
}

// The chosen multiplier, unless the recipe's portions changed and it no longer applies.
const pickMult = id => { const s = D.recipes[id].serves || 4, ok = x => multipliers(s).includes(x) && x; return ok(cur().meals?.[id]) || ok(over?.m) || ok(cur().week?.[id]) || defaultMult(s); };

/* ---------- sheets ---------- */
// Hold a row in a step, or tap one in the full list, to edit that ingredient.
const useRow = u => `<li data-hold="${u.id}"><em>${icon(u)}</em><span>${esc(u.name)}${u.note ? ` <small>${esc(u.note)}</small>` : ''}</span><b>${esc(u.amount)}</b></li>`;
const listRow = u => `<li><button data-do="item" data-id="${u.id}" aria-label="Edit ${esc(u.name)}">${useRow(u).replace(/^<li[^>]*>|<\/li>$/g, '')}<i>${ui('more')}</i></button></li>`;
const sheets = {
  recipe({ id }) {
    const r = D.recipes[id]; if (!r) return '';
    const on = cur().meals?.[id], m = pickMult(id), body = cook(r, D.ingredients, m), folded = over.open ?? !body.steps.length;
    return `<div class="sheet full"><div class="top"><button class="round" data-do="close" aria-label="Back">${ui('back')}</button><span style="flex:1"></span>${safeUrl(r.url) ? `<a class="round" style="text-decoration:none" href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="Original recipe">${ui('link')}</a>` : ''}<button class="round" data-do="edit" data-id="${id}" aria-label="Edit">${ui('pencil')}</button></div>
    <div class="hero">${pic(r)}</div><h1 style="margin:14px 0 10px">${esc(r.name)}</h1>
    <div class="flex"><div style="flex:1">${mults(id, m)}</div><b>Serves ${amount((r.serves || 4) * m)}</b></div>
    <button class="go ${on ? 'added' : ''}" style="margin-top:14px" data-do="meal" data-id="${id}">${on ? ui('check') + 'Added' : 'Add'}</button>
    ${body.steps.length ? `<ol class="steps">${body.extra.length ? `<li class="also"><div>Also<ul class="uses">${body.extra.map(useRow).join('')}</ul></div></li>` : ''}${body.steps.map((s, i) => `<li data-do="step" data-id="${id}" data-v="${i}" class="${walked[id + i] ? 'off' : ''}"><div>${esc(s.text)}${s.uses.length ? `<ul class="uses">${s.uses.map(useRow).join('')}</ul>` : ''}</div></li>`).join('')}</ol>` : ''}
    ${r.items?.length ? `<button class="fold" data-do="fold" aria-expanded="${folded}">${ui('basket')}Ingredients<span>${ui(folded ? 'up' : 'down')}</span></button>${folded ? `<ul class="uses">${cook({ ...r, steps: [] }, D.ingredients, m).extra.map(listRow).join('')}</ul>` : ''}` : `<button class="plain" data-do="edit" data-id="${id}">${ui('pencil')} Add ingredients</button>`}</div>`;
  },
  item({ id }) {
    const g = D.ingredients[id]; if (!g) return '';
    const s0 = g.stores?.[0] || 'stater', used = Object.values(D.recipes).filter(r => r.items?.some(i => i.ing === id));
    const onList = list().some(r => r.id === id && !r.have);
    return `<div class="sheet"><div class="flex"><button class="emo" data-do="pick" data-v="item" aria-label="Change symbol">${icon(g)}</button><input class="in" data-field="name" value="${esc(g.name)}" aria-label="Name"><button class="round" data-do="close" aria-label="Done">${ui('check')}</button></div>
    ${s0 === 'stater' ? `<h2>Aisle</h2><div class="chips">${aisles().map(a => `<button data-do="aisle" data-v="${a.id}" class="${a.id === g.aisle ? 'on' : ''}">${a.num ? esc(a.num) + ' ' : ''}${esc(a.name)}</button>`).join('')}</div>` : ''}
    <h2>Buy at</h2><div class="chips">${Object.entries(STORES).map(([k, s]) => `<button data-do="buyat" data-v="${k}" class="${k === s0 ? 'on' : ''}">${s.name}</button>`).join('')}</div>
    <h2>Also sold at</h2><div class="chips">${Object.entries(STORES).filter(([k]) => k !== s0).map(([k, s]) => `<button data-do="also" data-v="${k}" class="${g.stores?.includes(k) ? 'on' : ''}" aria-pressed="${!!g.stores?.includes(k)}">${s.name}</button>`).join('')}</div>
    <h2>In recipes</h2>${seg('mode', [['buy', 'Buy'], ['check', 'Check first'], ['never', 'Never ask']], g.mode)}
    <h2>Every week</h2><div class="flex"><div style="flex:1">${seg('weekly', [['', 'No'], ['1', 'Yes']], g.weekly ? '1' : '')}</div>${g.weekly ? `<input class="in" style="width:110px" data-field="weeklyQty" placeholder="How many" aria-label="How many" value="${esc(g.weeklyQty)}">` : ''}</div>
    ${onList ? '' : `<button class="go" style="margin-top:20px" data-do="addex" data-id="${id}">Add to list</button>`}
    ${used.length ? `<p style="color:var(--soft);text-align:center;margin:18px 0 0">${used.map(r => esc(r.name)).join(' · ')}</p>` : `<button class="plain danger" data-do="delitem">Delete</button>`}</div>`;
  },
  add() {
    const q = (over.q || '').trim(), p = parseLine(q), hit = p.name && match(p.name, D.ingredients), l = p.name.toLowerCase();
    const near = l ? byName(D.ingredients).filter(([, g]) => [g.name, ...(g.aliases || [])].some(n => n.toLowerCase().includes(l))).sort((a, b) => (b[0] === hit) - (a[0] === hit)).slice(0, 6) : [];
    return `<div class="sheet" style="min-height:60dvh"><div class="flex"><input class="in" id="addq" placeholder="Milk" aria-label="Add an item" value="${esc(over.q || '')}" autocomplete="off" enterkeyhint="done"><button class="round" data-do="close" aria-label="Close">${ui('x')}</button></div>
    <div class="rows" style="margin-top:12px">${near.map(([id, g]) => `<div class="row"><button class="hit" data-do="addex" data-id="${id}"><em>${icon(g)}</em><span class="t">${esc(g.name)}</span><b class="plus">${ui('plus')}</b></button></div>`).join('')}${p.name && !hit ? `<div class="row"><button class="hit" data-do="addnew"><em>${icon({ name: p.name })}</em><span class="t">${esc(p.name)}</span><b class="plus">${ui('plus')}</b></button></div>` : ''}</div></div>`;
  },
  aisles() {
    return `<div class="sheet full"><div class="top"><h1>Aisle order</h1><button class="round" data-do="close" aria-label="Done">${ui('check')}</button></div><div id="aisles">${aisles().map((a, i) => `<div class="ed" data-key="${a.id}" data-i="${i}"><button class="drag" aria-label="Move ${esc(a.name)}; use arrow keys">${ui('grip')}</button><input class="in" style="flex:none;width:62px;text-align:center" data-a="num" placeholder="#" inputmode="numeric" aria-label="Aisle number" value="${esc(a.num)}"><input class="in" data-a="name" aria-label="Name" value="${esc(a.name)}">${Object.values(D.ingredients).some(g => g.aisle === a.id) ? '' : `<button class="x" data-do="delaisle" data-v="${i}" aria-label="Delete">${ui('x')}</button>`}</div>`).join('')}</div><button class="plain" data-do="newaisle">${ui('plus')} Aisle</button></div>`;
  },
  finish() {
    const n = list().filter(r => !r.have && !r.done).length;
    return `<div class="sheet"><h1 style="text-align:center;margin:10px 0 18px">${n} not bought</h1><button class="go" data-do="end" data-v="keep">Keep for next time</button><button class="plain" data-do="end">Clear all</button></div>`;
  },
  intake() {
    if (over.busy) return `<div class="sheet"><div class="top" style="justify-content:flex-end;margin:0"><button class="round" data-do="close" aria-label="Cancel">${ui('x')}</button></div><div class="center" style="min-height:260px">${whisking()}</div></div>`;
    return `<div class="sheet"><div class="top"><h1>New recipe</h1><button class="round" data-do="close" aria-label="Close">${ui('x')}</button></div>${over.msg ? `<p role="alert" style="font-weight:700;margin:0 0 12px">${esc(over.msg)}</p>` : ''}
    <textarea class="in" id="src" placeholder="Paste a link or recipe" aria-label="Link or recipe text">${esc(over.src || '')}</textarea><button class="go" style="margin:12px 0" data-do="import">Get recipe</button>
    <div class="big"><label><b>${ui('camera')}</b>Screenshot<input type="file" id="shots" accept="image/*" multiple hidden></label><button data-do="blank"><b>${ui('pencil')}</b>Type it</button></div></div>`;
  },
  edit() {
    const d = draft;
    return `<div class="sheet full"><div class="top"><button class="round" data-do="close" aria-label="Cancel">${ui('x')}</button><h1></h1><button class="go" style="width:auto;min-height:46px" data-do="save">Save</button></div>
    <div class="flex"><label class="round" style="width:78px;height:78px;border-radius:14px;overflow:hidden;cursor:pointer" aria-label="Photo">${safeUrl(d.img) ? `<img src="${esc(d.img)}" alt="" style="width:100%;height:100%;object-fit:cover" referrerpolicy="no-referrer">` : ui('camera')}<input type="file" id="photo" accept="image/*" hidden></label><div style="flex:1"><input class="in" data-d="name" placeholder="Name" aria-label="Name" value="${esc(d.name)}"></div></div>
    <div class="flex" style="margin-top:10px"><button class="emo" id="dsym" data-do="pick" data-v="draft" aria-label="Change symbol">${icon(d)}</button><span style="flex:1;text-align:right;font-weight:700">Portions</span><button class="round" data-do="serves" data-v="-1" aria-label="Fewer">${ui('minus')}</button><b style="min-width:28px;text-align:center;font-size:22px">${d.serves}</b><button class="round" data-do="serves" data-v="1" aria-label="More">${ui('plus')}</button></div>
    ${[['Cuisine', 'cuisine', CUISINES, cuisinesOf(draftRecipe(), D.ingredients)], ['Type', 'type', TYPES, typesOf(draftRecipe())]].map(([t, act, all, has]) => `<h2>${t}</h2><div class="chips">${Object.entries(all).filter(([k]) => k !== 'other').map(([k, l]) => { const on = has.includes(k); return `<button data-do="${act}" data-v="${k}" class="${on ? 'on' : ''}" aria-pressed="${on}">${glyph(SYM[k])}${l}</button>`; }).join('')}</div>`).join('')}
    <h2>Ingredients</h2><div>${d.lines.map((l, i) => { const p = parseLine(l), id = match(p.name, D.ingredients); return `<div class="ed"><em ${id ? `role="button" tabindex="0" data-do="item" data-id="${id}" aria-label="Edit ${esc(D.ingredients[id].name)}"` : ''}>${id ? icon(D.ingredients[id]) : p.name ? icon({ name: p.name }) : ''}</em><input class="in" data-line="${i}" value="${esc(l)}" placeholder="2 cups rice" aria-label="Ingredient ${i + 1}" enterkeyhint="next"><button class="x" data-do="delline" data-v="${i}" aria-label="Remove">${ui('x')}</button></div>`; }).join('')}</div><button class="plain" data-do="newline">${ui('plus')} Ingredient</button>
    <h2>Steps</h2><textarea class="in" style="min-height:220px" data-d="steps" placeholder="One step per line" aria-label="Steps, one per line">${esc(d.steps)}</textarea>
    <h2>Link</h2><input class="in" data-d="url" type="url" aria-label="Link" value="${esc(d.url)}">${d.id ? '<button class="plain danger" style="margin-top:16px" data-do="delrecipe">Delete recipe</button>' : ''}</div>`;
  },
  swipe() {
    const mine = cur().votes?.[user.id] || {}, all = found(), todo = all.filter(([id]) => !(id in mine)), f = [find?.protein, find?.cuisine, find?.type].filter(Boolean);
    const face = ([id, r], top) => `<div class="card" data-key="${id}" ${top ? `data-card="${id}"` : 'aria-hidden="true"'}>${pic(r)}<p>${esc(r.name)}</p><span class="stamp yes">${ui('heart')}Like</span><span class="stamp no">${ui('x')}Nope</span></div>`;
    if (todo.length) return `<div class="sheet full swiping"><div class="top"><button class="round" data-do="close" aria-label="Close">${ui('x')}</button>${f.length ? `<b class="now">${f.map(x => glyph(SYM[x])).join('')}</b>` : ''}<span class="count">${all.length - todo.length + 1} of ${all.length}</span></div><div class="swipe">${todo[1] ? face(todo[1]) : ''}${face(todo[0], true)}</div><div class="vote"><button data-do="vote" data-v="0"><span>${ui('x')}</span>Nope</button><button class="undo" data-do="unvote" ${over.past?.length ? '' : 'disabled'}><span>${ui('undo')}</span>Undo</button><button data-do="vote" data-v="1"><span>${ui('heart')}</span>Like</button></div></div>`;
    const seen = byName(D.recipes).filter(([id]) => id in mine), both = seen.filter(([id]) => isMatch(id)), yes = seen.filter(([id]) => mine[id] === 1 && !isMatch(id)), no = seen.filter(([id]) => mine[id] !== 1);
    const mineRow = ([id, r]) => `<div class="row" data-key="${id}"><button class="hit" data-do="flip" data-id="${id}" aria-label="${esc(r.name)}: ${mine[id] === 1 ? 'liked' : 'nope'}. Tap to change"><em>${icon(r)}</em><span class="t">${esc(r.name)}</span><span class="badge ${mine[id] === 1 ? 'yes' : 'no'}">${ui(mine[id] === 1 ? 'heart' : 'x')}</span></button></div>`;
    const part = (k, t, l, f) => l.length ? `<h2 data-key="h-${k}">${t}</h2><div data-key="g-${k}" class="rows">${l.map(f).join('')}</div>` : '';
    return `<div class="sheet full"><div class="top"><button class="round" data-do="close" aria-label="Close">${ui('x')}</button><h1>Your picks</h1><button class="round" data-do="revote" aria-label="Start over">${ui('undo')}</button></div>
    ${part('both', 'You both like', both, ([id, r]) => `<div class="row" data-key="${id}"><button class="hit" data-do="meal" data-id="${id}" aria-pressed="${!!cur().meals?.[id]}"><em>${icon(r)}</em><span class="t">${esc(r.name)}</span><span class="put ${cur().meals?.[id] ? 'on' : ''}">${cur().meals?.[id] ? ui('check') + 'Added' : 'Add'}</span></button></div>`)}${part('yes', 'You like', yes, mineRow)}${part('no', 'Nope', no, mineRow)}${seen.length ? '' : `<div class="center"><b class="none">${ui('spoon')}</b></div>`}</div>`;
  },
  pick() {
    const now = over.of === 'item' ? symOf(D.ingredients[over.id]) : symOf(draft);
    return `<div class="sheet"><div class="top"><h1>Pick a symbol</h1><button class="round" data-do="close" aria-label="Close">${ui('x')}</button></div><div class="picks">${NAMES.map(n => `<button data-do="sym" data-v="${n}" class="${n === now ? 'on' : ''}" aria-label="${n}" aria-pressed="${n === now}">${glyph(n)}</button>`).join('')}</div></div>`;
  },
  sure() { return `<div class="sheet"><h1 style="text-align:center;margin:10px 0 18px">${esc(over.text)}</h1><button class="go" style="background:var(--red)" data-do="yes">${esc(over.ok)}</button><button class="plain" data-do="no">Cancel</button></div>`; }
};

/* ---------- render ---------- */
// Andrea and Kass each have their own look. Remembered, so it's right from the first moment.
const dress = () => { const look = document.documentElement.dataset.look = user.photos ? 'andrea' : 'kass'; try { localStorage.theme = look; } catch {} };
function render() {
  if (user) dress();
  if (!user) { $('#app').innerHTML = `<div class="center"><b class="hello">${art({ name: 'Groceries', sym: 'whisk' })}</b><h1>Groceries</h1><button class="go" data-do="signin">Sign in with Google</button></div>`; $('#nav').innerHTML = $('#bar').innerHTML = $('#over').innerHTML = ''; return; }
  if (!ready.recipes || !ready.ingredients || !ready.state || !D.state.current) { morph($('#app'), failed ? `<div class="center"><b class="none">${ui('spoon')}</b><button class="go" data-do="reload">Try again</button></div>` : `<div class="center">${whisking()}</div>`); return; }
  const l = list(), left = l.filter(r => !r.have && !r.done).length, n = Object.keys(cur().meals || {}).filter(id => D.recipes[id]).length, run = cur().phase === 'run';
  morph($('#app'), tab === 'recipes' ? recipesTab() : tab === 'items' ? itemsTab() : run ? runScreen() : checkScreen());
  morph($('#nav'), [['recipes', 'stew', 'Recipes'], ['shop', 'cart', 'Shop'], ['items', 'whisk', 'Ingredients']].map(([k, e, t]) => `<button data-do="tab" data-v="${k}" class="${tab === k ? 'on' : ''}"${tab === k ? ' aria-current="page"' : ''}><b>${ui(e)}</b>${t}${k === 'shop' && run && left ? `<i>${left}</i>` : ''}</button>`).join(''));
  morph($('#bar'), tab === 'recipes' ? (n ? `<button class="go" data-do="tab" data-v="shop">Shop (${n}) ${ui('next')}</button>` : '') : tab === 'shop' ? (run ? (l.some(r => r.done) || !left ? `<button class="go ${left ? 'quiet' : ''}" data-do="finish">Finish</button>` : '') : `<button class="go" data-do="phase" data-v="run">Go · ${left}</button>`) + '<button class="fab" data-do="add" aria-label="Add an item">' + ui('plus') + '</button>' : '');
}
function sheet() {
  if (drag || card) return; // never redraw under a finger or a card flying off
  let html = over ? sheets[over.k](over) : '';
  while (over && !html) { over = over.back || null; html = over ? sheets[over.k](over) : ''; } // e.g. deleted on the other phone
  const fresh = over && $('#over .sheet')?.dataset.key !== `${over.k}-${over.id || ''}`;
  document.body.style.overflow = over ? 'hidden' : '';
  morph($('#over'), html.replace('<div class="sheet', `<div data-key="${over?.k}-${over?.id || ''}" class="sheet`));
  if (fresh && over.k === 'add') $('#addq').focus();
  if (fresh && over.scroll) $('#over .sheet').scrollTop = over.scroll;
}
const open = (k, o = {}) => { over = { k, ...o }; if (!history.state?.sheet) history.pushState({ sheet: true }, ''); sheet(); };
const close = () => { over = null; sheet(); };
// Editing an ingredient from a recipe returns to the same spot in that recipe.
const editItem = id => { const back = ['recipe', 'edit'].includes(over?.k) ? { ...over, scroll: $('#over .sheet').scrollTop } : over?.k === 'item' ? over.back : null; open('item', { id, back }); };
const goBack = () => { if (over?.back) { over = over.back; sheet(); } else close(); };
const dirty = () => over?.k === 'edit' && JSON.stringify(draft) !== draft0;
const refresh = () => { render(); if (over) sheet(); };

/* ---------- actions ---------- */
const sure = (text, yes, ok = 'Delete') => { const back = { ...over, scroll: $('#over .sheet').scrollTop }; open('sure', { text, yes, back, ok }); };
// What's being typed, as a recipe, so its type can be guessed live.
const draftRecipe = () => ({ name: draft.name, types: draft.types, cuisines: draft.cuisines, items: draft.lines.map(l => { const { name } = parseLine(l); return { name, ing: match(name, D.ingredients) }; }) });
const startDraft = (r = {}, id) => { draft = { id, name: r.name || '', emoji: r.emoji || '', sym: r.sym, serves: r.serves || 4, url: r.url || '', img: r.img || '', lines: (r.items || []).map(i => lineOf(i, D.ingredients)), steps: (r.steps || []).join('\n'), types: r.types, cuisines: r.cuisines, cooked: r.cooked, info: r.info || {} }; if (!draft.lines.length) draft.lines = ['']; draft0 = r.info ? '' : JSON.stringify(draft); open('edit'); };
const newIngredient = (name, o = {}) => ({ name: name[0].toUpperCase() + name.slice(1), emoji: o.emoji || '', aisle: aisles().some(a => a.id === o.aisle) ? o.aisle : '', mode: ['buy', 'check', 'never'].includes(o.mode) ? o.mode : 'buy', weekly: false, weeklyQty: '', aliases: [], stores: o.stores?.filter(s => STORES[s]).length ? o.stores.filter(s => STORES[s]) : ['stater', 'walmart'] });
const addExtra = (id, qty = '') => { set({ [`extra.${id}`]: qty, [`have.${id}`]: null, [`done.${id}`]: null }); toast('Added'); };
// Two names for one thing: move every use of the first onto the second.
function merge(from, to) {
  const g = D.ingredients[from], t = D.ingredients[to], c = {};
  for (const [id, r] of Object.entries(D.recipes)) if (r.items?.some(i => i.ing === from)) patch('recipes', id, { items: r.items.map(i => i.ing === from ? { ...i, ing: to } : i) });
  for (const k of ['extra', 'have', 'done']) if (cur()[k] && from in cur()[k]) { c[`${k}.${from}`] = null; if (k === 'extra' && !(to in cur()[k])) c[`${k}.${to}`] = cur()[k][from]; }
  if (Object.keys(c).length) set(c);
  patch('ingredients', to, { aliases: [...new Set([...(t.aliases || []), g.name, ...(g.aliases || [])])], weekly: !!(t.weekly || g.weekly) });
  del('ingredients', from); open('item', { id: to, back: over?.back?.back });
}
const saveAisles = a => patch('state', 'layout', { aisles: a });

async function shrink(file, max, q = .8) {
  const url = typeof file === 'string' ? file : URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  } finally { if (typeof file !== 'string') URL.revokeObjectURL(url); }
}
async function runImport(input) {
  const mine = over = { k: 'intake', busy: true, src: input.text || input.url || '' }; sheet();
  try {
    const r = await db.importRecipe(input);
    let img = ''; if (r.imageData) img = await shrink(r.imageData, 700, .75).catch(() => '');
    if (over !== mine) return;
    const info = {}; for (const i of r.items) if (!match(i.name, D.ingredients)) info[i.name.toLowerCase()] = i;
    startDraft({ ...r, img, url: input.url || '', info });
  } catch (e) {
    console.error(e); if (over !== mine) return;
    over = { k: 'intake', src: mine.src, msg: input.url ? 'Can’t open that one. Paste the text or use a screenshot.' : 'Couldn’t read that. Try again.' }; sheet();
  }
}
function saveDraft() {
  const d = draft; if (!d.name.trim()) return toast('Add a name');
  const known = { ...D.ingredients }, items = [];
  for (const l of d.lines) {
    const p = parseLine(l); if (!p.name || (p.qty != null && unitOf(p.name))) continue;
    let id = match(p.name, known);
    if (!id) { id = freeId(p.name, known); known[id] = newIngredient(p.name, d.info[p.name.toLowerCase()]); put('ingredients', id, known[id]); }
    items.push({ ing: id, qty: p.qty, unit: p.unit, note: p.note });
  }
  const id = d.id || freeId(d.name, D.recipes), old = D.recipes[id]?.serves;
  put('recipes', id, { name: d.name.trim(), emoji: d.emoji, ...(d.sym && { sym: d.sym }), serves: d.serves, url: d.url.trim(), img: d.img, items, steps: d.steps.split('\n').map(s => s.trim()).filter(Boolean), ...(d.types && { types: d.types }), ...(d.cuisines && { cuisines: d.cuisines }), ...(d.cooked && { cooked: d.cooked }) });
  if (old && old !== d.serves) { const c = {}; for (const k of ['meals', 'week']) if (cur()[k]?.[id]) c[`${k}.${id}`] = defaultMult(d.serves); if (Object.keys(c).length) set(c); }
  open('recipe', { id });
}

const act = {
  signin: () => db.signIn().catch(e => { if (/popup-closed|cancelled-popup/.test(e.code)) return; console.error(e); toast(e.code === 'auth/unauthorized-domain' ? 'This site isn’t allowed in Firebase yet' : 'Couldn’t sign in'); }),
  reload: () => location.reload(),
  tab: v => { tab = v; scrollTo(0, 0); render(); }, close: () => dirty() ? sure('Discard changes?', close, 'Discard') : goBack(), no: () => { over = over.back; sheet(); }, yes: () => over.yes(),
  open: (v, id) => open('recipe', { id }), item: (v, id) => editItem(id), add: () => open('add', { q: '' }), newitem: () => open('add', { q: '', plain: true }), aisles: () => open('aisles'), swipe: () => open('swipe'), finish: () => list().some(r => !r.have && !r.done) ? open('finish') : act.end(),
  new: () => open('intake'), blank: () => startDraft(), edit: (v, id) => startDraft(D.recipes[id], id),
  meal: (v, id) => set({ [`meals.${id}`]: cur().meals?.[id] ? null : (over?.k === 'recipe' ? pickMult(id) : defaultMult(D.recipes[id].serves || 4)) }),
  mult: (v, id) => { if (over?.k === 'recipe') over.m = +v; if (cur().meals?.[id]) set({ [`meals.${id}`]: +v }); else sheet(); },
  sort: v => { pref.sort = v; act.look(); }, view: v => { pref.view = v; act.look(); }, look: () => { try { localStorage.look = JSON.stringify(pref); } catch {} render(); },
  pick: v => open('pick', { of: v, id: over.id, back: { ...over, scroll: $('#over .sheet').scrollTop } }),
  sym: v => { const { of, id, back } = over; over = back; if (of === 'item') patch('ingredients', id, { sym: v }); else { draft.sym = v; sheet(); } },
  fold: () => { over.open = !(over.open ?? !D.recipes[over.id].steps?.length); sheet(); },
  step: (v, id) => { walked[id + v] = !walked[id + v]; sheet(); },
  have: (v, id) => set({ [`have.${id}`]: cur().have?.[id] ? null : true }),
  haveall: () => set(Object.fromEntries(list().filter(r => r.group === 'check').map(r => [`have.${r.id}`, true]))),
  done: (v, id) => { const was = cur().done?.[id]; set({ [`done.${id}`]: was ? null : true }); if (!was) toast(D.ingredients[id].name, () => set({ [`done.${id}`]: null })); },
  phase: v => { set({ phase: v }); scrollTo(0, 0); }, store: v => { store = v; render(); }, walmart: v => set({ walmart: !!v }), filter: v => { itemsTab.f = v; render(); },
  end: v => {
    const extra = {}; if (v === 'keep') for (const r of list()) if (!r.have && !r.done && !(r.weekly && !r.parts.length && r.extra == null)) extra[r.id] = r.label;
    const meals = Object.keys(cur().meals || {}).filter(id => D.recipes[id]), was = meals.map(id => [id, D.recipes[id].cooked ?? null]), today = Date.now();
    meals.forEach(id => patch('recipes', id, { cooked: today }));
    const old = structuredClone(cur()), week = Object.keys(cur().meals || {}).length ? cur().meals : cur().week || {};
    put('state', 'current', { week, extra, meals: {}, have: {}, done: {}, votes: {}, phase: 'check' });
    tab = 'recipes'; close(); render(); scrollTo(0, 0); toast('Done', () => { put('state', 'current', old); was.forEach(([id, cooked]) => D.recipes[id] && patch('recipes', id, { cooked })); });
  },
  aisle: v => { patch('ingredients', over.id, { aisle: v }); toast('Aisle saved'); },
  buyat: v => patch('ingredients', over.id, { stores: [v, ...(D.ingredients[over.id].stores || []).filter(s => s !== v)] }),
  also: v => { const s = D.ingredients[over.id].stores || ['stater']; patch('ingredients', over.id, { stores: s.includes(v) ? s.filter(x => x !== v) : [...s, v] }); },
  mode: v => patch('ingredients', over.id, { mode: v }), weekly: v => patch('ingredients', over.id, { weekly: !!v }),
  delitem: () => { const id = over.id; sure('Delete ' + D.ingredients[id].name + '?', () => { del('ingredients', id); set({ [`extra.${id}`]: null }); close(); }); },
  addex: (v, id) => { if (over.plain) return open('item', { id }); const p = parseLine(over.q || ''); goBack(); addExtra(id, amount(p.qty, p.unit)); },
  addnew: () => { const p = parseLine(over.q), id = freeId(p.name, D.ingredients), plain = over.plain; put('ingredients', id, newIngredient(p.name)); if (!plain) addExtra(id, amount(p.qty, p.unit)); open('item', { id }); },
  newaisle: () => { saveAisles([...aisles(), { id: 'a' + Date.now().toString(36), emoji: '', name: 'New', num: '' }]); const x = [...document.querySelectorAll('[data-a=name]')].pop(); x.focus(); x.select(); },
  delaisle: v => saveAisles(aisles().filter((_, i) => i != v)),
import: () => {
    const t = $('#src').value.trim(); if (!t) return $('#src').focus();
    const u = t.match(/https?:\/\/\S+/)?.[0] || (/^[\w-]+(\.[\w-]+)+\/\S*$/.test(t) ? 'https://' + t : '');
    runImport(u && t.length - u.length < 150 ? { url: u } : { text: t }); // a long paste that happens to contain a link is still a recipe
  },
  cuisine: v => { const c = cuisinesOf(draftRecipe(), D.ingredients).filter(x => x !== 'other'); draft.cuisines = c.includes(v) ? c.filter(x => x !== v) : [...c, v]; sheet(); },
  type: v => { const t = typesOf(draftRecipe()).filter(x => x !== 'other'); draft.types = t.includes(v) ? t.filter(x => x !== v) : [...t, v]; sheet(); },
  find: () => { find = find ? null : { q: '', protein: '', cuisine: '', type: '' }; scrollTo(0, 0); render(); },
  facet: (v, k) => { find[k] = find[k] === v ? '' : v; render(); },
  serves: v => { draft.serves = Math.max(1, Math.min(40, draft.serves + +v)); sheet(); },
  newline: () => { draft.lines.push(''); sheet(); $(`[data-line="${draft.lines.length - 1}"]`).focus(); }, delline: v => { draft.lines.splice(v, 1); sheet(); }, save: saveDraft,
  delrecipe: () => { const id = draft.id; sure('Delete ' + D.recipes[id].name + '?', () => { del('recipes', id); set({ [`meals.${id}`]: null, [`week.${id}`]: null }); close(); }); },
  vote: v => {
    land(); const el = $('[data-card]'); if (!el) return; // a quick second tap goes to the card now on top
    const id = el.dataset.card; fly(el, +v); (over.past ||= []).push(id); mark(id, +v);
  },
  unvote: () => { land(); const id = over.past?.pop(); if (id) set({ [`votes.${user.id}.${id}`]: null }); },
  flip: (v, id) => mark(id, cur().votes?.[user.id]?.[id] === 1 ? 0 : 1),
  revote: () => set({ [`votes.${user.id}`]: null })
};
const mark = (id, v) => { set({ [`votes.${user.id}.${id}`]: v }); if (v && isMatch(id)) toast(`It’s a match! ${D.recipes[id].name}`); };
// Stamps the card and sends it off to its side, while the vote itself is already saved.
function fly(el, yes) {
  lean(el, yes ? 1 : -1); el.classList.remove('grabbed'); el.classList.add('off'); el.style.transform = `translateX(${yes ? 130 : -130}%) rotate(${yes ? 18 : -18}deg)`;
  card = { gone: setTimeout(land, 420) };
}
const land = () => { if (card?.gone) { clearTimeout(card.gone); card = null; sheet(); } };
// How far a card leans toward yes (1) or no (-1): shows the stamp and lights up the matching button.
function lean(el, n) {
  el.style.setProperty('--yes', Math.max(0, Math.min(1, n))); el.style.setProperty('--no', Math.max(0, Math.min(1, -n)));
  document.querySelectorAll('.vote [data-do=vote]').forEach(b => b.classList.toggle('hot', +b.dataset.v ? n >= 1 : n <= -1));
}
let held = 0;
document.addEventListener('click', e => {
  if (Date.now() - held < 700) { held = 0; return; }
  if (e.target.id === 'over' && over && over.k !== 'sure' && !over.busy) return act.close();
  const b = e.target.closest('[data-do]'); if (b) act[b.dataset.do](b.dataset.v, b.dataset.id);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { query = t.value; render(); }
  else if (t.id === 'rq') { if (find) { find.q = t.value; render(); } }
  else if (t.id === 'addq') { over.q = t.value; sheet(); }
  else if (t.id === 'src') over.src = t.value;
  else if (t.dataset.d) { draft[t.dataset.d] = t.value; if (t.dataset.d === 'name') $('#dsym').innerHTML = icon(draft); }
  else if (t.dataset.line) { draft.lines[t.dataset.line] = t.value; const n = parseLine(t.value).name, id = match(n, D.ingredients); const em = t.previousElementSibling; em.innerHTML = id ? icon(D.ingredients[id]) : n ? icon({ name: n }) : ''; if (id) { em.dataset.do = 'item'; em.dataset.id = id; } else { delete em.dataset.do; delete em.dataset.id; } }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.field && over?.id) { const v = t.value.trim(), id = over.id; if (t.dataset.field === 'name' && v) { const { [id]: _, ...rest } = D.ingredients, twin = match(v, rest); if (twin) return sure(`Combine with ${rest[twin].name}?`, () => merge(id, twin), 'Combine'); }
    const g = D.ingredients[id], was = t.dataset.field === 'name' && g && g.name !== v ? { aliases: [...new Set([...(g.aliases || []), g.name])] } : {}; // the old name still finds it
    if (v || t.dataset.field === 'weeklyQty') patch('ingredients', id, { [t.dataset.field]: v, ...was }); else sheet(); }
  else if (t.dataset.a) { const a = structuredClone(aisles()); a[t.closest('[data-i]').dataset.i][t.dataset.a] = t.value.trim(); saveAisles(a); }
  else if (t.id === 'photo' && t.files[0]) { const f = t.files[0]; t.value = ''; try { draft.img = await shrink(f, 700, .75); sheet(); } catch { toast('Can’t open that photo'); } }
  else if (t.id === 'shots' && t.files.length) { const fs = [...t.files].slice(0, 4); t.value = ''; try { runImport({ images: await Promise.all(fs.map(f => shrink(f, 1600))) }); } catch { toast('Can’t open that photo'); } }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && ['q', 'rq'].includes(e.target.id)) e.target.blur(); // hides the keyboard
  if (e.key === 'Enter' && e.target.id === 'addq') { const n = parseLine(over.q || '').name, id = n && match(n, D.ingredients); if (id) act.addex('', id); else if (n) act.addnew(); }
  if (e.key === 'Enter' && e.target.dataset.line) { e.preventDefault(); act.newline(); }
  if (e.key === 'Enter' && e.target.matches('em[data-do]')) e.target.click();
  if (e.key === 'Escape' && over && !over.busy) over.k === 'sure' ? act.no() : act.close();
  if (e.target.classList?.contains('drag') && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); const i = +e.target.parentNode.dataset.i, j = i + (e.key === 'ArrowUp' ? -1 : 1), a = [...aisles()]; if (a[j]) { [a[i], a[j]] = [a[j], a[i]]; saveAisles(a); document.querySelectorAll('.drag')[j].focus(); } }
});
// Touch: hold a row to edit it, drag aisles, swipe cards.
document.addEventListener('pointerdown', e => {
  held = 0; // a new touch never inherits the last hold
  const r = e.target.closest('[data-hold]'), h = e.target.closest('.drag'), c = e.target.closest('[data-card]');
  if (r && !e.target.closest('.more')) { const { clientX: x, clientY: y } = e; hold = { x, y, t: setTimeout(() => { held = Date.now(); hold = null; editItem(r.dataset.hold); }, 500) }; }
  if (h) { drag = h.parentNode; drag.classList.add('moving'); h.setPointerCapture(e.pointerId); }
  if (c && !card) { card = { el: c, x: e.clientX, dx: 0 }; c.setPointerCapture(e.pointerId); }
});
document.addEventListener('pointermove', e => {
  if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 10) { clearTimeout(hold.t); hold = null; }
  if (drag) { const sh = drag.closest('.sheet'); if (e.clientY > innerHeight - 70) sh.scrollTop += 10; else if (e.clientY < 90) sh.scrollTop -= 10; }
  if (drag) for (const s of [...drag.parentNode.children]) { const b = s.getBoundingClientRect(), mid = b.top + b.height / 2; if (s !== drag) { if (e.clientY < mid && s.compareDocumentPosition(drag) & 4) { s.before(drag); break; } if (e.clientY > mid && s.compareDocumentPosition(drag) & 2) { let l = s; while (l.nextElementSibling && e.clientY > l.nextElementSibling.getBoundingClientRect().top + b.height / 2) l = l.nextElementSibling; l.after(drag); break; } } }
  if (card?.el) { card.dx = e.clientX - card.x; card.el.classList.add('grabbed'); card.el.style.transform = `translateX(${card.dx}px) rotate(${card.dx / 20}deg)`; lean(card.el, card.dx / 90); }
});
const up = e => {
  if (hold) { clearTimeout(hold.t); hold = null; } if (held) held = Date.now();
  if (drag) { const a = aisles(), order = [...drag.parentNode.children].map(x => a[x.dataset.i]); drag.classList.remove('moving'); drag = null; if (order.every(Boolean) && order.length === a.length && order.some((x, i) => x !== a[i])) saveAisles(order); else sheet(); }
  if (card?.el) { const { el, dx } = card; card = null; if (e.type === 'pointerup' && Math.abs(dx) >= 90) act.vote(dx > 0 ? 1 : 0); else { lean(el, 0); el.classList.remove('grabbed'); sheet(); } }
};
document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-hold]')) e.preventDefault(); });

// The phone's back button or swipe closes what's open instead of leaving the app.
addEventListener('popstate', () => { if (!over) return; if (over.k === 'sure') { history.pushState({ sheet: true }, ''); act.no(); } else if (dirty() || over.back) { history.pushState({ sheet: true }, ''); act.close(); } else close(); });

/* ---------- start ---------- */
let settingUp;
try { document.documentElement.dataset.look = localStorage.theme || ''; } catch {}
$('#app').innerHTML = `<div class="center">${whisking()}</div>`;
db = await connect();
db.onUser(u => {
  user = u; ready = {}; over = null; sheet(); render(); if (!u) return;
  db.listen((c, docs, cached) => {
    D[c] = docs; ready[c] = true;
    // First sign-in, or newer starter recipes to bring in.
    if (c === 'state' && docs.current && (docs.layout?.v || 1) < 2 && !cached && !settingUp) settingUp = db.setup().catch(console.error);
    if (c === 'state' && !docs.current && !cached && !settingUp) settingUp = db.setup().catch(e => { failed = true; console.error(e); render(); });
    refresh();
  }, e => { console.error(e); if (user && e.code === 'permission-denied') { db.signOut(); setTimeout(() => toast('This account isn’t on the list'), 300); } });
});
if (demo) window.__app = { get D() { return D; }, db };
