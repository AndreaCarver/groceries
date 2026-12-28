// Small drawn symbols for things emoji doesn't cover (pepper, seeds, spices, oils...).
const S = body => `<svg class="ico" viewBox="0 0 32 32" aria-hidden="true">${body}</svg>`;
const shaker = (cap, body, dots) => S(`<path d="M10 11h12l2 16a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" fill="${body}"/><path d="M9.500 11a6.500 7.500 0 0 1 13 0z" fill="${cap}"/><g fill="${dots}"><circle cx="13" cy="8" r="1"/><circle cx="16" cy="6.500" r="1"/><circle cx="19" cy="8" r="1"/></g>`);
const jar = fill => S(`<rect x="10" y="3" width="12" height="6" rx="1.500" fill="#b23a2e"/><rect x="8" y="9" width="16" height="20" rx="3" fill="#dfeaf0"/><path d="M8 15h16v11a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" fill="${fill}"/><rect x="11" y="18" width="10" height="6" rx="1" fill="#fff"/>`);
const bottle = (fill, label = '#fff') => S(`<rect x="13" y="2" width="6" height="4" rx="1" fill="#4a3b2c"/><path d="M13.500 6h5v5c0 2 4.500 3 4.500 7v9a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2v-9c0-4 4.500-5 4.500-7z" fill="${fill}"/><rect x="9" y="18" width="14" height="7" fill="${label}"/>`);
const seeds = (fill, line) => S(`<g fill="${fill}" stroke="${line}" stroke-width="1.200">${[[9, 9, 30], [20, 7, -25], [15, 16, 10], [25, 15, 50], [7, 20, -40], [22, 24, 15], [13, 26, 60]].map(([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0-4.500c2.600 2 3 6.500 0 8-3-1.500-2.600-6 0-8z"/>`).join('')}</g>`);
const bag = (fill, text) => S(`<path d="M8 6h16l-1.500 4L25 27a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2l2.500-17z" fill="${fill}"/><path d="M9.500 10h13" stroke="#0003" stroke-width="1.500"/><rect x="11" y="15" width="10" height="8" rx="4" fill="${text}"/>`);
export const ODD = /^(?:[⚪⚫⬜⬛◻◼▫▪🔴🟠🟡🟢🔵🟣🟤🟥🟧🟨🟩🟦🟪🟫🛒❓✨]\uFE0F?)?$/u;
// [name, emojis that look wrong for it, symbol]. The first match wins.
const RULES = [
  [/peppercorn|black pepper|white pepper|^pepper$/, '', shaker('#3b3b3b', '#6b6460', '#fff')],
  [/cinnamon/, '', S('<g fill="none" stroke-linecap="round"><path d="M7 24 22 6M13 27 27 11" stroke="#9a5a2b" stroke-width="6"/><path d="M8 23 22 7M14 26 27 11.500" stroke="#c98a50" stroke-width="1.500"/></g>')],
  [/nutmeg/, '', S('<ellipse cx="13" cy="19" rx="9" ry="7.500" fill="#8a5a34"/><path d="M6 17c4 2 9 2 14 0M7 22c4 1.500 8 1.500 12 0" stroke="#6b4323" fill="none"/><ellipse cx="24" cy="11" rx="5.500" ry="5" fill="#a9764a"/>')],
  [/sesame seed/, '', seeds('#f3dfae', '#b9924b')], [/chia|poppy|flax/, '🌱', seeds('#5b5148', '#2f2923')], [/seeds?$/, '', seeds('#d9b26a', '#8a6a33')],
  [/brown sugar/, '🍚', bag('#b98248', '#f3e3cd')], [/sugar/, '🍚🍬', bag('#f4f4f2', '#7fb2dd')],
  [/mustard/, '🌭', S('<path d="M15 2h2l1.500 7h-5z" fill="#c9961a"/><rect x="10" y="9" width="12" height="20" rx="4" fill="#e8b923"/><rect x="10" y="15" width="12" height="8" fill="#fff"/><circle cx="16" cy="19" r="2.500" fill="#e8b923"/>')],
  [/olive oil/, '🫗', bottle('#8fa33a')], [/sesame oil/, '🫗', bottle('#9c5a1e')], [/truffle oil/, '🫗', bottle('#6b5a45')], [/chili sauce|sriracha|hot sauce/, '🍯', bottle('#d23c26')], [/\boil$/, '🫗', bottle('#e6bf45')],
  [/red wine vinegar/, '🍶🍷', bottle('#8c2f3f')], [/apple cider vinegar/, '🍶🍎', bottle('#c9822f')], [/vinegar/, '🍶', bottle('#dcd6b4', '#fffdf2')],
  [/soy sauce|tamari/, '🥢', bottle('#3a2318', '#d8432f')], [/worcestershire|hoisin|stir fry sauce|fish sauce|oyster sauce/, '🫙🥫🥢', bottle('#5a2f1c')],
  [/cauliflower/, '🥦', S('<path d="M4 17c1 9 7 12 12 12s11-3 12-12l-6 4-6-3-6 3z" fill="#7fae57"/><g fill="#f7f1dc" stroke="#d9cfae"><circle cx="10" cy="15" r="5"/><circle cx="22" cy="15" r="5"/><circle cx="16" cy="10" r="6"/><circle cx="16" cy="18" r="5"/></g>')],
  [/tofu/, '🧊', S('<path d="M4 13 17 7l11 5-13 7z" fill="#fffaf0" stroke="#d8ccb0"/><path d="M4 13v9l11 6v-9z" fill="#efe5cc"/><path d="M28 12v9l-13 7v-9z" fill="#e2d5b6"/>')],
  [/water/, '', S('<path d="M8 5h16l-2.500 24h-11z" fill="#d9edf7"/><path d="M9 13h14l-1.600 16H10.600z" fill="#74b9e0"/>')],
  [/paprika/, '', jar('#c8412b')], [/cumin/, '', jar('#a9743a')], [/curry|turmeric/, '', jar('#dba21f')],
  [/oregano|thyme|basil|parsley|rosemary|herb|italian seasoning/, '', jar('#6f8f4a')],
  [/seasoning|steak rub/, '🥩🌿', jar('#7a5a3a')], [/powder|spice|cardamom|clove|allspice|coriander/, '', jar('#a8683c')]
];
const drawn = g => { const n = (g?.name || '').toLowerCase(), e = (g?.emoji || '').trim(); const r = RULES.find(([re, wrong]) => re.test(n) && (ODD.test(e) || [...wrong].includes([...e][0]))); return r?.[2]; };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** HTML for an ingredient's picture. An emoji someone picked on purpose always wins. */
export const icon = g => drawn(g) || (ODD.test((g?.emoji || '').trim()) ? S('<path d="M5 12h22l-2.500 15a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" fill="#c99a5b"/><path d="M9 12c0-11 14-11 14 0" fill="none" stroke="#a87a3e" stroke-width="2.500"/><path d="M12 16v9M16 16v9M20 16v9" stroke="#a87a3e" stroke-width="1.500"/>') : esc(g.emoji));
/** The emoji as plain text, or nothing when the picture is drawn. */
export const emojiText = g => drawn(g) || ODD.test((g?.emoji || '').trim()) ? '' : g.emoji;
