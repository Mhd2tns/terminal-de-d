// Stockage : Upstash Redis (via Vercel) s'il est branché, sinon mémoire du serveur (non persistante).
// Variables lues : KV_REST_API_URL / KV_REST_API_TOKEN ou UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const persistent = !!(URL_ && TOKEN);
// Les déploiements de test (branches autres que la production) écrivent dans un espace séparé
// de la même base : ils ne touchent jamais au registre ni aux limites de la production.
const NS = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production' ? 'test:' : '';
const k = key => NS + key;

// développement uniquement : latence simulée d'un aller-retour Upstash (mesures de performance)
const LAT = persistent ? 0 : +(process.env.STORE_LAT_MS || 0);
const lat = () => (LAT ? new Promise(r => setTimeout(r, LAT)) : null);
const redis = async (...args) => {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
};

// repli en mémoire : mêmes opérations, perdues au redémarrage du serveur
const mem = new Map(), exp = new Map();
const alive = k => { const e = exp.get(k); if (e && Date.now() > e) { mem.delete(k); exp.delete(k); } return mem.has(k); };
const local = {
  incr: k => { const v = (alive(k) ? +mem.get(k) : 0) + 1; mem.set(k, v); return v; },
  expire: (k, s) => { if (!exp.has(k)) exp.set(k, Date.now() + s * 1000); return 1; },
  get: k => (alive(k) ? mem.get(k) : null),
  setnx: (k, v) => { if (alive(k)) return null; mem.set(k, v); return 'OK'; },
  set: (k, v) => { mem.set(k, v); exp.delete(k); return 'OK'; },
  rpush: (k, v) => { const a = alive(k) ? mem.get(k) : []; a.push(v); mem.set(k, a); return a.length; },
  lrange: k => (alive(k) ? [...mem.get(k)] : []),
  setpx: (k, v, ms, nx) => { if (nx && alive(k)) return null; mem.set(k, v); exp.set(k, Date.now() + ms); return 'OK'; },
  del: k => { const e = alive(k); mem.delete(k); exp.delete(k); return e ? 1 : 0; },
};

// plusieurs commandes en un seul aller-retour (endpoint /pipeline d'Upstash) ; résultats dans l'ordre
const LOCAL_CMD = {
  GET: ([x]) => local.get(x),
  SET: ([x, v, ...o]) => { const u = o.map(z => String(z).toUpperCase()), px = u.indexOf('PX'), nx = u.includes('NX'); return px >= 0 ? local.setpx(x, v, +o[px + 1], nx) : nx ? local.setnx(x, v) : local.set(x, v); },
  DEL: ([x]) => local.del(x),
  INCR: ([x]) => local.incr(x),
};
const pipe = async cmds => {
  if (!persistent) { await lat(); return cmds.map(([c, ...a]) => LOCAL_CMD[c](a)); }
  const r = await fetch(URL_.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds.map(([c, x, ...a]) => [c, k(x), ...a])) });
  const j = await r.json();
  return j.map(e => { if (e.error) throw new Error(e.error); return e.result; });
};

// accès en lecture/écriture à un espace précis (registre des matricules de test depuis la gestion de production)
const espace = ns => {
  const kk = x => ns + x;
  return {
    get: async x => (persistent ? redis('GET', kk(x)) : local.get(ns + x)),
    set: (x, v) => (persistent ? redis('SET', kk(x), v) : local.set(ns + x, v)),
    list: x => (persistent ? redis('LRANGE', kk(x), 0, -1) : local.lrange(ns + x)),
  };
};

module.exports = {
  persistent,
  espace,
  pipe,
  test: !!NS,
  // compteur d'essais sur une fenêtre de temps (global si Redis est branché)
  async hit(key, windowSec) {
    if (!persistent) { await lat(); const n = local.incr(key); local.expire(key, windowSec); return n; }
    const n = await redis('INCR', k(key));
    if (n === 1) await redis('EXPIRE', k(key), windowSec);
    return n;
  },
  get: async x => (persistent ? redis('GET', k(x)) : (await lat(), local.get(x))),
  set: (x, v) => (persistent ? redis('SET', k(x), v) : local.set(x, v)),
  // écrit seulement si la clé n'existe pas ; renvoie true si écrit
  setnx: async (x, v) => (persistent ? (await redis('SET', k(x), v, 'NX')) === 'OK' : local.setnx(x, v) === 'OK'),
  // écriture avec expiration (ms) ; nx = seulement si absente ; renvoie true si écrit
  setpx: async (x, v, ms, nx) => (persistent ? (await redis('SET', k(x), v, 'PX', Math.max(1, Math.round(ms)), ...(nx ? ['NX'] : []))) === 'OK' : (await lat(), local.setpx(x, v, ms, nx)) === 'OK'),
  del: async x => (persistent ? redis('DEL', k(x)) : (await lat(), local.del(x))),
  push: (x, v) => (persistent ? redis('RPUSH', k(x), v) : local.rpush(x, v)),
  list: x => (persistent ? redis('LRANGE', k(x), 0, -1) : local.lrange(x)),
};
