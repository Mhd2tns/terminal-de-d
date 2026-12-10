// Badge de progression : chiffré et signé (AES-256-GCM). Illisible et infalsifiable côté navigateur.
// Contenu : { v, sid, lvl ('j' joueur | 'a' accès admin du jeu), fr: fragments, ar: archives ouvertes, m: matricule, mt: date }
const crypto = require('crypto');
const S = require('./secret');
const KEY = crypto.createHash('sha256').update(process.env.BADGE_SECRET || S.badgeKey).digest();
const b64u = b => Buffer.from(b).toString('base64url');

const seal = o => {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const ct = Buffer.concat([c.update(JSON.stringify(o), 'utf8'), c.final()]);
  return b64u(Buffer.concat([iv, c.getAuthTag(), ct]));
};
const open = t => {
  try {
    const b = Buffer.from(String(t || ''), 'base64url');
    if (b.length < 29) return null;
    const d = crypto.createDecipheriv('aes-256-gcm', KEY, b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    const o = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
    return o && o.v === 1 ? { fr: [], ar: [], ...o } : null;
  } catch { return null; }
};
const fresh = lvl => ({ v: 1, sid: crypto.randomBytes(9).toString('base64url'), lvl, fr: [], ar: [], t: Date.now() });
module.exports = { seal, open, fresh };
