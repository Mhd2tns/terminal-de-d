// Commandes, codes d'archives et réponses d'énigmes : tout est vérifié ici.
const B = require('./_lib/badge');
const E = require('./_lib/engine');
const { limited, wait, body, send } = require('./_lib/guard');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  const q = body(req), b = B.open(q.badge);
  if (!b) return send(res, 401, { ok: false });
  const kind = q.cmd != null ? 'c' : Array.isArray(q.ordre) ? 'o' : 'k'; // commandes 30/min ; ordre 12/min ; codes et réponses 6/min
  if (await limited(req, 'a' + kind, kind === 'c' ? 30 : kind === 'o' ? 12 : 6, 60000)) { await wait(1200); return send(res, 429, { ok: false, slow: true, out: ['> trop de tentatives. D. te ralentit. reviens dans une minute.'] }); }
  const input = q.cmd != null ? { cmd: String(q.cmd).slice(0, 120) }
    : q.archive != null ? { archive: String(q.archive), code: String(q.code || '').slice(0, 80) }
    : q.enigme != null ? { enigme: String(q.enigme), reponse: String(q.reponse || '').slice(0, 200) }
    : Array.isArray(q.ordre) ? { ordre: q.ordre.slice(0, 5).map(String) } : null;
  if (!input) return send(res, 400, { ok: false });
  const r = await E.act(b, input);
  if (r.bad && kind === 'k') await wait(700);
  send(res, 200, { ok: true, ...r, ...E.view(b), badge: B.seal(b) });
};
