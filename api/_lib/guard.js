// limite d'essais par adresse IP (globale si Redis est branché) + délai sur chaque échec
const store = require('./store');
const ip = req => String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim();
const limited = async (req, bucket, max, windowMs) => {
  try { return (await store.hit('rl:' + bucket + ':' + ip(req), Math.ceil(windowMs / 1000))) > max; }
  catch { return false; }
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const body = req => { const b = req.body; if (typeof b === 'string') { try { return JSON.parse(b); } catch { return {}; } } return b || {}; };
const send = (res, code, obj) => { res.setHeader('Cache-Control', 'no-store'); res.status(code).json(obj); };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
module.exports = { limited, wait, norm, body, send, shuffle };
