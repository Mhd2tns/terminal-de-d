// Stockage : Upstash Redis (via Vercel) s'il est branché, sinon mémoire du serveur (non persistante).
// Variables lues : KV_REST_API_URL / KV_REST_API_TOKEN ou UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const persistent = !!(URL_ && TOKEN);
// Les déploiements de test (branches autres que la production) écrivent dans un espace séparé
// de la même base : ils ne touchent jamais au registre ni aux limites de la production.
const NS = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production' ? 'test:' : '';
const k = key => NS + key;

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
  set: (k, v) => { mem.set(k, v); return 'OK'; },
  rpush: (k, v) => { const a = alive(k) ? mem.get(k) : []; a.push(v); mem.set(k, a); return a.length; },
  lrange: k => (alive(k) ? [...mem.get(k)] : []),
};

module.exports = {
  persistent,
  test: !!NS,
  // compteur d'essais sur une fenêtre de temps (global si Redis est branché)
  async hit(key, windowSec) {
    if (!persistent) { const n = local.incr(key); local.expire(key, windowSec); return n; }
    const n = await redis('INCR', k(key));
    if (n === 1) await redis('EXPIRE', k(key), windowSec);
    return n;
  },
  get: x => (persistent ? redis('GET', k(x)) : local.get(x)),
  set: (x, v) => (persistent ? redis('SET', k(x), v) : local.set(x, v)),
  // écrit seulement si la clé n'existe pas ; renvoie true si écrit
  setnx: async (x, v) => (persistent ? (await redis('SET', k(x), v, 'NX')) === 'OK' : local.setnx(x, v) === 'OK'),
  push: (x, v) => (persistent ? redis('RPUSH', k(x), v) : local.rpush(x, v)),
  list: x => (persistent ? redis('LRANGE', k(x), 0, -1) : local.lrange(x)),
};
