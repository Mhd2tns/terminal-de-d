// limite d'essais par adresse IP (par instance) + délai sur chaque échec
const hits = new Map();
const ip = req => String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim();
const limited = (req, bucket, max, windowMs) => {
  const k = bucket + ':' + ip(req), now = Date.now();
  let h = hits.get(k);
  if (!h || now > h.reset) { h = { n: 0, reset: now + windowMs }; hits.set(k, h); }
  h.n++;
  if (hits.size > 5000) for (const [key, v] of hits) if (now > v.reset) hits.delete(key);
  return h.n > max;
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const body = req => { const b = req.body; if (typeof b === 'string') { try { return JSON.parse(b); } catch { return {}; } } return b || {}; };
const send = (res, code, obj) => { res.setHeader('Cache-Control', 'no-store'); res.status(code).json(obj); };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
module.exports = { limited, wait, norm, body, send, shuffle };
