// Reprise de session : à partir du badge, renvoie ce que le joueur a débloqué.
const S = require('./_lib/secret');
const B = require('./_lib/badge');
const E = require('./_lib/engine');
const { limited, body, send } = require('./_lib/guard');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  if (await limited(req, 'st', 30, 60000)) return send(res, 429, { ok: false, slow: true });
  const b = B.open(body(req).badge);
  if (!b) return send(res, 401, { ok: false });
  await E.finish(b);
  send(res, 200, { ok: true, admin: b.lvl === 'a', parts: S.parts, decoys: S.decoys, ...E.view(b), badge: B.seal(b) });
};
