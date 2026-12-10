const S = require('./_lib/secret');
const { limited, wait, body, send } = require('./_lib/guard');
const { good } = require('./seq');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  if (await limited(req, 'g', 6, 60000)) return send(res, 429, { ok: false });
  const b = body(req), p = Array.isArray(b.pts) ? b.pts.filter(x => Array.isArray(x) && x.length === 2 && x.every(Number.isFinite)) : [];
  let m = Infinity;
  if (p.length === 4) { m = 0; for (const a of p) for (const c of p) m = Math.max(m, Math.hypot(a[0] - c[0], a[1] - c[1])); }
  if (!good(b) || m >= 32) { await wait(900); return send(res, 401, { ok: false }); }
  send(res, 200, { ok: true, video: S.video });
};
