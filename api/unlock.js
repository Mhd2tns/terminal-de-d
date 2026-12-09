const S = require('./_lib/secret');
const { limited, wait, norm, body, send, shuffle } = require('./_lib/guard');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  if (limited(req, 'u', 5, 60000)) { await wait(1500); return send(res, 429, { ok: false, slow: true }); }
  const code = norm(body(req).code);
  if (code && code === norm(S.admin)) return send(res, 200, { ok: true, admin: true, parts: S.parts, decoys: S.decoys, files: S.files });
  if (code && code === norm(S.code)) return send(res, 200, { ok: true, words: shuffle([...S.parts, ...S.decoys]) });
  await wait(900);
  send(res, 401, { ok: false });
};
