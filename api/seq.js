const S = require('./_lib/secret');
const B = require('./_lib/badge');
const E = require('./_lib/engine');
const { limited, wait, norm, body, send } = require('./_lib/guard');
// accès valide : badge de session, code admin du jeu, ou code + bonne séquence
const good = b => {
  if (b.badge && B.open(b.badge)) return true;
  const code = norm(b.code);
  if (code === norm(S.admin)) return true;
  if (code !== norm(S.code) || !Array.isArray(b.seq) || b.seq.length !== S.parts.length) return false;
  return b.seq.every((w, i) => norm(w) === norm(S.parts[i]));
};
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  if (await limited(req, 's', 4, 60000)) { await wait(1500); return send(res, 429, { ok: false, slow: true }); }
  const q = body(req);
  if (!q.badge && good(q)) { const b = B.fresh('j'); return send(res, 200, { ok: true, ...E.view(b), badge: B.seal(b) }); }
  await wait(900);
  send(res, 401, { ok: false });
};
module.exports.good = good;
