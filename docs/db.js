// Data layer. Live = Firebase. Demo (?demo on localhost) = this browser only.
import { firebaseConfig } from './config.js?v=11';
export const demo = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).has('demo');
const V = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const COLLS = ['recipes', 'ingredients', 'state'];
let api;

async function live() {
  const [{ initializeApp }, A, F, X] = await Promise.all(['app', 'auth', 'firestore', 'functions'].map(m => import(`${V}${m}.js`)));
  const app = initializeApp(firebaseConfig), auth = A.getAuth(app);
  const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  const fns = X.getFunctions(app, 'us-west1');
  const call = (n, d, timeout = 120000) => X.httpsCallable(fns, n, { timeout })(d).then(r => r.data);
  let stops = [];
  return {
    // Popup, not redirect: redirect sign-in breaks when the site isn't on Firebase's own domain.
    signIn: () => A.signInWithPopup(auth, new A.GoogleAuthProvider().setCustomParameters({ prompt: 'select_account' })),
    signOut: () => A.signOut(auth),
    onUser: cb => A.onAuthStateChanged(auth, u => { stops.forEach(f => f()); stops = []; cb(u && { id: u.uid, name: u.displayName, photos: /^andrea/i.test(u.email || '') }); }),
    listen(cb, fail) { stops = COLLS.map(c => F.onSnapshot(F.collection(db, c), s => cb(c, Object.fromEntries(s.docs.map(d => [d.id, d.data()])), s.metadata.fromCache), fail)); },
    patch: (c, id, o) => F.updateDoc(F.doc(db, c, id), Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v === null ? F.deleteField() : v]))),
    put: (c, id, o) => F.setDoc(F.doc(db, c, id), o),
    del: (c, id) => F.deleteDoc(F.doc(db, c, id)),
    importRecipe: d => call('importRecipe', d), setup: () => call('setup', {})
  };
}

async function local() {
  let data = JSON.parse(localStorage.demo || 'null'), send = () => {};
  if (!data) { const s = await (await fetch('../private/seed.json')).json(); data = { recipes: s.recipes, ingredients: s.ingredients, state: { current: {}, layout: { aisles: s.aisles } } }; }
  const save = c => { localStorage.demo = JSON.stringify(data); send(c, structuredClone(data[c])); };
  return {
    signIn: async () => {}, signOut: async () => {}, onUser: cb => cb({ id: 'me', name: 'Me', photos: location.search.includes('andrea') }),
    listen(cb) { send = cb; COLLS.forEach(c => cb(c, structuredClone(data[c]), false)); },
    async patch(c, id, o) { for (const [k, v] of Object.entries(o)) { const p = k.split('.'), last = p.pop(); let t = data[c][id]; for (const x of p) t = t[x] ||= {}; if (v === null) delete t[last]; else t[last] = v; } save(c); },
    async put(c, id, o) { data[c][id] = structuredClone(o); save(c); }, async del(c, id) { delete data[c][id]; save(c); },
    importRecipe: async () => { throw Object.assign(Error('blocked'), { code: 'functions/unavailable' }); }, setup: async () => {}
  };
}
export const connect = async () => api ||= await (demo ? local() : live());
