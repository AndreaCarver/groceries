// Updates only the parts of the page that changed, so nothing flashes, scrolls away or loses focus.
const keyOf = n => n.dataset?.key;
function same(a, b) { return a.nodeType === b.nodeType && a.nodeName === b.nodeName && keyOf(a) === keyOf(b); }
function patch(a, b) {
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  children(a, b);
  if (/^(INPUT|TEXTAREA)$/.test(a.nodeName) && a.type !== 'file') {
    // Boxes that save when you leave them keep what's being typed.
    const typing = a === document.activeElement && (a.dataset.field || a.dataset.a), v = a.nodeName === 'INPUT' ? b.getAttribute('value') || '' : b.textContent;
    if (!typing && a.value !== v) a.value = v;
  }
}
function children(a, b) {
  const keyed = new Map([...a.childNodes].filter(keyOf).map(n => [keyOf(n), n]));
  [...b.childNodes].forEach((n, i) => {
    let old = a.childNodes[i]; const k = keyOf(n);
    if (k && keyed.has(k) && same(keyed.get(k), n)) { if (keyed.get(k) !== old) { a.insertBefore(keyed.get(k), old || null); old = keyed.get(k); } }
    if (!old) a.append(n.cloneNode(true)); else if (same(old, n)) patch(old, n); else if (keyOf(old)) a.insertBefore(n.cloneNode(true), old); else old.replaceWith(n.cloneNode(true));
  });
  while (a.childNodes.length > b.childNodes.length) a.lastChild.remove();
}
export function morph(el, html) { const t = document.createElement('template'); t.innerHTML = html; children(el, t.content); }
