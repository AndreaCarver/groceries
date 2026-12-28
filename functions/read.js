// Turns a web page into the bits worth showing the model.
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
export function checkUrl(u) {
  const x = new URL(u);
  if (!/^https?:$/.test(x.protocol) || x.port || !/\.[a-z]{2,}$/i.test(x.hostname) || /\.(internal|local|localhost)$/i.test(x.hostname)) throw Error('bad url');
  return x.href;
}
export async function get(url, headers = {}) {
  for (let i = 0; i < 6; i++) {
    const r = await fetch(checkUrl(url), { redirect: 'manual', headers: { 'user-agent': UA, 'accept-language': 'en-US,en', ...headers }, signal: AbortSignal.timeout(15000) });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { url = new URL(r.headers.get('location'), url).href; continue; }
    if (!r.ok) throw Error('http ' + r.status);
    return r;
  }
  throw Error('too many redirects');
}
const decode = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const meta = (h, p) => decode((h.match(new RegExp(`<meta[^>]+(?:property|name)=["']${p}["'][^>]*>`, 'i'))?.[0].match(/content=(["'])([\s\S]*?)\1/i) || [])[2] || '');
export function extract(html) {
  const found = [];
  const walk = x => { if (!x || typeof x !== 'object') return; if ([].concat(x['@type'] || []).includes('Recipe')) found.push(x); Object.values(x).forEach(walk); };
  for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) try { walk(JSON.parse(m[1])); } catch { /* broken block */ }
  let image = meta(html, 'og:image');
  if (found[0]?.recipeIngredient) {
    const r = found[0], i = [].concat(r.image || [])[0];
    return { good: true, image: (typeof i === 'string' ? i : i?.url) || image, text: JSON.stringify({ name: r.name, yield: r.recipeYield, ingredients: r.recipeIngredient, steps: r.recipeInstructions }).slice(0, 40000) };
  }
  // TikTok keeps the caption and cover inside a JSON blob.
  const js = k => { const v = [...html.matchAll(new RegExp(`"${k}":("(?:[^"\\\\]|\\\\.)*")`, 'g'))].map(m => JSON.parse(m[1])).sort((a, b) => b.length - a.length)[0]; return v || ''; };
  const caption = [meta(html, 'og:title'), meta(html, 'og:description'), js('desc')].join('\n').trim();
  image ||= js('cover');
  const body = decode(html.replace(/<(script|style|svg|nav|footer|noscript)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, '\n')).replace(/\s*\n\s*/g, '\n').slice(0, 40000);
  const text = caption + '\n' + body;
  return { good: /ingredient|malzeme|tbsp|tsp|\bcups?\b|\d ?g\b/i.test(text) && text.length > 150, image, text };
}
