const S = require('./_lib/secret');
const { limited, wait, norm, body, send } = require('./_lib/guard');
const good = b => {
  const code = norm(b.code);
  if (code === norm(S.admin)) return true;
  if (code !== norm(S.code) || !Array.isArray(b.seq) || b.seq.length !== S.parts.length) return false;
  return b.seq.every((w, i) => norm(w) === norm(S.parts[i]));
};
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  if (limited(req, 's', 4, 60000)) { await wait(1500); return send(res, 429, { ok: false, slow: true }); }
  if (good(body(req))) return send(res, 200, { ok: true, files: S.files });
  await wait(900);
  send(res, 401, { ok: false });
};
module.exports.good = good;
