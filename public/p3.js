/* ==========================================================================
   PHASE III — CONTRE-OFFENSIVE
   Cinématique ANCRAGE, intrusion de Nass, canal de communication et combat
   « Protocole de reprise ». Module séparé : il ne touche au terminal qu'au
   travers de window.DTERM (api, badge, apply…) exposé par index.html.
   Le moteur de combat (window.P3E) et les textes (window.P3D) viennent de /api/p3e.
   ========================================================================== */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const T = () => window.DTERM;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} } };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const hex = n => Math.floor(Math.random() * 16 ** n).toString(16).toUpperCase().padStart(n, '0');
  const ROM = ['I', 'II', 'III', 'IV', 'V'];

  /* ======================= STYLE ======================= */
  const cssGlobal = `
.p3l{position:fixed;font-family:"IBM Plex Mono",ui-monospace,monospace}
.p3h{display:contents}
html.p3-rouge body>*:not(.p3l):not(.p3h):not(.toast):not(.fxo){filter:hue-rotate(-128deg) saturate(1.35) brightness(.92);transition:filter 1.6s ease}
html.p3-vert body>*:not(.p3l):not(.p3h){transition:filter 2.6s ease}
.p3-gyro{left:0;right:0;top:0;height:46vh;pointer-events:none;z-index:8990;background:radial-gradient(ellipse 60% 100% at 50% 0,rgba(255,30,20,.55),rgba(255,30,20,0) 70%);animation:p3gyro 1.8s ease-in-out infinite;mix-blend-mode:screen}
.p3-gyro.lent{animation-duration:4.5s;opacity:.5}
.p3-halo{inset:0;pointer-events:none;z-index:8991;box-shadow:inset 0 0 90px rgba(255,20,10,.45),inset 0 0 0 2px rgba(255,60,40,.35)}
.p3-bar{left:0;right:0;height:6px;pointer-events:none;z-index:9500;background:linear-gradient(90deg,transparent,rgba(255,60,60,.5),rgba(90,255,160,.3),transparent);transform:translateX(-30px);opacity:.75}
@keyframes p3gyro{0%,100%{opacity:.25}50%{opacity:.85}}
@media (prefers-reduced-motion:reduce){.p3-gyro{animation:none;opacity:.45}}
`;
  // styles des fenêtres de la phase III : isolés dans un shadow DOM (aucun conflit avec le terminal)
  const css = `
.p3l{position:fixed;font-family:"IBM Plex Mono",ui-monospace,monospace;box-sizing:border-box}
@keyframes p3gyro{0%,100%{opacity:.25}50%{opacity:.85}}
button{font-family:inherit}
[hidden]{display:none!important}
.p3-dim{inset:0;z-index:8980;background:rgba(0,2,1,.72);backdrop-filter:blur(2px)}
.p3cmd{z-index:9000;left:50%;top:50%;width:93vw;height:88vh;transform:translate(-50%,-50%);display:flex;flex-direction:column;background:#020403;border:1px solid #2b6a42;border-radius:6px;box-shadow:0 30px 90px rgba(0,0,0,.8),0 0 40px rgba(60,200,110,.15);overflow:hidden;transition:border-color 1.2s,box-shadow 1.2s}
.p3cmd .tb{display:flex;align-items:center;gap:10px;padding:7px 12px;background:#0b1d12;border-bottom:1px solid #1f4a2c;color:#bfe8cc;font-size:12.5px;transition:background 1.2s,color 1.2s,border-color 1.2s}
.p3cmd .tb b{font-weight:600}.p3cmd .tb span{margin-left:auto;opacity:.6}
.p3cmd pre{flex:1;margin:0;padding:12px 16px;overflow:hidden;color:#5fe08f;font:12.5px/1.42 "IBM Plex Mono",ui-monospace,monospace;white-space:pre-wrap;word-break:break-all}
.p3cmd pre .w{color:#ffd54a}.p3cmd pre .e{color:#ff5b4a}.p3cmd pre .c{color:#ff2d22;font-weight:700;text-shadow:0 0 8px rgba(255,40,30,.5)}.p3cmd pre .g{color:#69f59a;text-shadow:0 0 8px rgba(90,255,150,.45)}.p3cmd pre .dd{color:#8dffb3;font-weight:600}.p3cmd pre .m{color:#9fb7a6}
.p3cmd .cur{display:inline-block;width:.6em;height:1.05em;background:currentColor;vertical-align:-2px;animation:p3cur 1s steps(1) infinite}
@keyframes p3cur{50%{opacity:0}}
.p3cmd .pg{display:flex;align-items:center;gap:12px;padding:9px 16px;border-top:1px solid #1f4a2c;color:#9fdcb4;font-size:12px}
.p3cmd .pg i{flex:1;height:10px;border:1px solid #2b6a42;background:#03110a;position:relative}.p3cmd .pg i em{position:absolute;inset:0 auto 0 0;width:0;background:linear-gradient(90deg,#2f8a4f,#8ff0b0)}
.p3cmd.rouge pre{color:#d98a7b}.p3cmd.rouge{border-color:#a8302a;box-shadow:0 30px 90px rgba(0,0,0,.8),0 0 60px rgba(255,40,30,.3)}.p3cmd.rouge .tb{background:#2a0705;color:#ffc9c0;border-color:#6a1f17}.p3cmd.rouge .pg{border-color:#6a1f17;color:#ff9a8c}.p3cmd.rouge .pg i{border-color:#a8302a}.p3cmd.rouge .pg i em{background:linear-gradient(90deg,#8a1f17,#ff5b4a)}
.p3cmd.shake{animation:p3shake .35s linear}
@keyframes p3shake{0%,100%{transform:translate(-50%,-50%)}20%{transform:translate(calc(-50% - 5px),calc(-50% + 2px))}40%{transform:translate(calc(-50% + 4px),calc(-50% - 2px))}60%{transform:translate(calc(-50% - 3px),-50%)}80%{transform:translate(calc(-50% + 2px),calc(-50% + 1px))}}
.p3cmd .big{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:14px;background:rgba(20,0,0,.55);pointer-events:none}
.p3cmd .big b{font:400 clamp(48px,8vw,120px)/.9 var(--cap,'American Captain',Impact,sans-serif);letter-spacing:.04em;color:#ff3b2e;text-shadow:0 0 30px rgba(255,40,30,.6),3px 0 rgba(0,255,200,.25),-3px 0 rgba(255,0,80,.35)}
.p3cmd .big small{font:600 clamp(14px,1.6vw,22px) "IBM Plex Mono",monospace;letter-spacing:.3em;color:#ffb3a8}
.p3cmd .act{position:absolute;left:50%;bottom:64px;transform:translateX(-50%)}
.p3btn{all:unset;cursor:pointer;box-sizing:border-box;padding:14px 26px;border-radius:5px;font:400 22px/1 var(--cap,'American Captain',Impact,sans-serif);letter-spacing:.07em;color:#010302;background:linear-gradient(180deg,#8ff0b0,#3faa6a);box-shadow:0 0 26px rgba(80,220,120,.35);text-align:center}
.p3btn:hover,.p3btn:focus-visible{background:linear-gradient(180deg,#b5ffcc,#56c482);box-shadow:0 0 36px rgba(80,220,120,.55)}
.p3btn.rouge{color:#fff;background:linear-gradient(180deg,#ff6b5a,#b3261c);box-shadow:0 0 26px rgba(255,60,40,.4)}
.p3btn.sec{color:#bfe8cc;background:transparent;border:1px solid #2b6a42;box-shadow:none;font-size:16px;padding:9px 14px}
.p3skip{position:absolute;right:12px;bottom:12px;z-index:2}
.p3com{z-index:9100;left:50%;top:50%;width:min(760px,92vw);height:min(600px,78vh);transform:translate(-50%,-50%);display:flex;flex-direction:column;background:#0a0202;border:2px solid #c3271c;border-radius:6px;box-shadow:0 0 0 1px #000,0 0 60px rgba(255,40,30,.35),0 30px 80px rgba(0,0,0,.85)}
.p3com.vert{border-color:#3faa6a;box-shadow:0 0 0 1px #000,0 0 60px rgba(60,200,110,.3),0 30px 80px rgba(0,0,0,.85);background:#020a05;transition:border-color 2s,box-shadow 2s,background 2s}
.p3com .ct{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #5a1610;color:#ff9a8c;font:600 12.5px "IBM Plex Mono",monospace;letter-spacing:.12em}
.p3com.vert .ct{border-color:#1f4a2c;color:#9fdcb4}
.p3com .ct i{width:9px;height:9px;border-radius:50%;background:#ff3b2e;box-shadow:0 0 10px #ff3b2e;animation:p3gyro 1.4s infinite}
.p3com.vert .ct i{background:#5fe08f;box-shadow:0 0 10px #5fe08f}
.p3com .ct .sp{margin-left:auto;display:flex;gap:6px}
.p3com .ct button{all:unset;cursor:pointer;font:600 11px "IBM Plex Mono",monospace;letter-spacing:.08em;color:#ffc9c0;border:1px solid #6a1f17;padding:4px 9px;border-radius:3px}
.p3com.vert .ct button{color:#bfe8cc;border-color:#2b6a42}
.p3com .ct button:hover,.p3com .ct button:focus-visible{border-color:#ff8a7a;color:#fff}
.p3com .hist{flex:1;overflow:auto;padding:16px 18px;display:flex;flex-direction:column;gap:12px}
.p3com .msg{display:grid;gap:3px;max-width:92%}
.p3com .msg b{font:600 11px "IBM Plex Mono",monospace;letter-spacing:.2em}
.p3com .msg p{margin:0;font:500 15.5px/1.6 'Inter D',system-ui,sans-serif;color:#f3e6e4}
.p3com .msg.N b{color:#ff4b3e}.p3com .msg.N{border-left:2px solid #c3271c;padding-left:10px}
.p3com .msg.D b{color:#5fe08f}.p3com .msg.D{border-left:2px solid #3faa6a;padding-left:10px;align-self:flex-end}.p3com .msg.D p{color:#e2fbe9}
.p3com .msg.S{align-self:center;text-align:center}.p3com .msg.S p{font:600 12px "IBM Plex Mono",monospace;letter-spacing:.12em;color:#c9a9a4}
.p3com .msg.C p{font:700 13px "IBM Plex Mono",monospace;color:#ff2d22;letter-spacing:.06em}.p3com .msg.O p{font:700 13px "IBM Plex Mono",monospace;color:#5fe08f;letter-spacing:.06em}
.p3com.glitch,.p3cmd.glitch{animation:p3gl .5s steps(2) 1}
@keyframes p3gl{0%{clip-path:inset(10% 0 60% 0);transform:translate(calc(-50% - 12px),-50%)}25%{clip-path:inset(50% 0 20% 0);transform:translate(calc(-50% + 14px),-50%)}50%{clip-path:inset(0 0 80% 0);filter:hue-rotate(90deg)}75%{clip-path:inset(70% 0 0 0);transform:translate(calc(-50% - 6px),-50%)}100%{clip-path:inset(0);transform:translate(-50%,-50%)}}
/* ---- combat ---- */
.p3g{z-index:9200;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(2,0,0,.55)}
.p3g .gw{width:min(97vw,1180px);max-height:97vh;display:flex;flex-direction:column;gap:8px;background:#060202;border:1px solid #8a2a20;border-radius:8px;padding:10px 12px;box-shadow:0 0 60px rgba(255,40,30,.25),0 30px 80px rgba(0,0,0,.8);color:#f3dcd8}
.p3g.vert .gw{border-color:#2f8a4f;box-shadow:0 0 60px rgba(60,200,110,.2),0 30px 80px rgba(0,0,0,.8);transition:border-color 2s,box-shadow 2s}
.p3g .gh{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:14px}
.p3g .nm{display:grid;line-height:1}.p3g .nm b{font:400 34px/1 var(--cap,'American Captain',Impact,sans-serif);letter-spacing:.45em;color:#ff4b3e;text-shadow:0 0 18px rgba(255,40,30,.45)}.p3g .nm small{font:600 10.5px "IBM Plex Mono",monospace;letter-spacing:.22em;color:#c98a80;margin-top:4px}
.p3g .ctl{display:flex;align-items:center;gap:10px}.p3g .ctl i{flex:1;height:16px;border:1px solid #8a2a20;background:#1a0503;border-radius:3px;overflow:hidden;position:relative}
.p3g .ctl i em{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#8a1f17,#ff4b3e);box-shadow:0 0 14px rgba(255,60,40,.6);transition:width 1.6s ease}
.p3g .ctl span{font:700 15px "IBM Plex Mono",monospace;color:#ff8a7a;min-width:52px;text-align:right}
.p3g .tools{display:flex;gap:6px}.p3g .tools button{all:unset;cursor:pointer;font:600 11px "IBM Plex Mono",monospace;color:#ffc9c0;border:1px solid #6a1f17;padding:5px 9px;border-radius:3px}.p3g .tools button:hover,.p3g .tools button:focus-visible{border-color:#ff8a7a;color:#fff}
.p3g .ar{position:relative;align-self:center;background:#000;border:1px solid #5a1610;border-radius:4px;touch-action:none}
.p3g canvas{display:block;width:100%;height:100%}
.p3g .ov{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;gap:12px;padding:20px;background:rgba(3,0,0,.82);overflow:auto}
.p3g .ov h3{margin:0;font:400 clamp(30px,4vw,48px)/1 var(--cap,'American Captain',Impact,sans-serif);letter-spacing:.06em;color:#ff5b4a}
.p3g .ov h3.v{color:#8ff0b0}.p3g .ov .k{font:600 11px "IBM Plex Mono",monospace;letter-spacing:.2em;color:#c98a80}
.p3g .ov p{margin:0;max-width:640px;font:500 14.5px/1.6 'Inter D',system-ui,sans-serif;color:#f0dcd8}
.p3g .ov table{border-collapse:collapse;font:13px "IBM Plex Mono",monospace;color:#f0dcd8}.p3g .ov td{padding:4px 12px;border-bottom:1px solid #3a120c;text-align:left}.p3g .ov td:first-child{color:#ffb3a8;white-space:nowrap}
.p3g .ov .ill{display:flex;gap:22px;align-items:center;justify-content:center;flex-wrap:wrap}.p3g .ov .ill figure{margin:0;display:grid;justify-items:center;gap:4px;font:600 11px "IBM Plex Mono",monospace;color:#c98a80}
.p3g .ov .cpt{font:400 110px/1 var(--cap,'American Captain',Impact,sans-serif);color:#ff5b4a}
.p3g .gf{display:grid;grid-template-columns:minmax(220px,1.2fr) repeat(4,auto) minmax(220px,1.6fr);gap:10px 16px;align-items:center;font:12px "IBM Plex Mono",monospace}
.p3g .hp{display:grid;gap:4px}.p3g .hp small,.p3g .st small{font-size:10px;letter-spacing:.16em;color:#c98a80}
.p3g .hp i{height:14px;border:1px solid #2f8a4f;background:#03110a;border-radius:3px;overflow:hidden;position:relative}.p3g .hp i em{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#2f8a4f,#8ff0b0);transition:width .25s}
.p3g .hp i em.bas{background:linear-gradient(90deg,#b3261c,#ff6b5a)}
.p3g .hp b{font-size:15px;color:#e2fbe9}
.p3g .st{display:grid;gap:3px}.p3g .st b{font-size:15px;color:#ffe2a6}.p3g .st b.ok{color:#8ff0b0}.p3g .st b.no{color:#ff8a7a}
.p3g .obj{display:grid;gap:3px}.p3g .obj small{font-size:10px;letter-spacing:.16em;color:#c98a80}.p3g .obj span{font:500 13px/1.35 'Inter D',system-ui,sans-serif;color:#f0dcd8}
.p3g .dlg{min-height:50px;border-top:1px solid #3a120c;padding-top:7px;display:grid;gap:3px}
.p3g .dlg p{margin:0;font:500 14px/1.45 'Inter D',system-ui,sans-serif;color:#f0dcd8;animation:p3in .3s ease}
.p3g .dlg p b{font:700 11px "IBM Plex Mono",monospace;letter-spacing:.16em;margin-right:8px}.p3g .dlg p.N b{color:#ff4b3e}.p3g .dlg p.D b{color:#5fe08f}.p3g .dlg p.S{font-family:"IBM Plex Mono",monospace;font-size:12px;color:#ff8a7a}
@keyframes p3in{from{opacity:0;transform:translateY(4px)}}
.p3g .tch{position:relative;height:136px;flex:none}
.p3g .joy{position:absolute;left:14px;bottom:14px;width:120px;height:120px;border-radius:50%;border:2px solid rgba(255,120,100,.35);background:rgba(40,8,6,.35);pointer-events:auto;touch-action:none}
.p3g .joy i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,120,100,.45)}
.p3g .tb2{position:absolute;right:14px;bottom:14px;display:grid;gap:10px;pointer-events:auto}
.p3g .tb2 button{all:unset;width:84px;height:54px;display:grid;place-items:center;border-radius:10px;border:2px solid rgba(255,120,100,.45);background:rgba(40,8,6,.55);color:#ffd0c6;font:700 11px "IBM Plex Mono",monospace;letter-spacing:.06em;touch-action:none}
.p3g .tb2 button.on{background:rgba(255,80,60,.45)}
.p3g .vol{position:absolute;right:12px;top:52px;z-index:3;display:grid;gap:8px;padding:12px 14px;background:#0e0302;border:1px solid #6a1f17;border-radius:5px;font:12px "IBM Plex Mono",monospace;color:#ffc9c0}
.p3g .vol label{display:grid;grid-template-columns:80px 140px;align-items:center;gap:8px}.p3g .vol input[type=range]{accent-color:#ff5b4a}
.p3final{all:unset;cursor:pointer;position:absolute;left:50%;top:58%;transform:translate(-50%,-50%);width:180px;height:180px;border-radius:50%;display:grid;place-items:center;text-align:center;padding:20px;box-sizing:border-box;background:radial-gradient(circle,#b5ffcc,#3faa6a 60%,#0f3b22);box-shadow:0 0 60px rgba(120,255,170,.6),0 0 0 6px rgba(120,255,170,.25);color:#010302;font:400 22px/1 var(--cap,'American Captain',Impact,sans-serif);letter-spacing:.05em;animation:p3core 1.8s ease-in-out infinite}
@keyframes p3core{50%{box-shadow:0 0 90px rgba(120,255,170,.85),0 0 0 14px rgba(120,255,170,.12)}}
.p3done{z-index:9300}
@media (max-width:820px){.p3g .gf{grid-template-columns:1fr 1fr;font-size:11px}.p3g .nm b{font-size:24px;letter-spacing:.3em}.p3g .gh{grid-template-columns:auto 1fr}.p3g .tools{grid-column:1/-1;justify-content:flex-end}.p3cmd pre{font-size:10.5px}}
@media (prefers-reduced-motion:reduce){.p3-gyro{animation:none;opacity:.45}.p3cmd.shake,.p3com.glitch,.p3cmd.glitch{animation:none}.p3final{animation:none}}
`;
  const st = document.createElement('style'); st.textContent = cssGlobal; document.head.appendChild(st);
  const couche = () => { const host = document.createElement('div'); host.className = 'p3h'; const root = host.attachShadow({ mode: 'open' }); const sty = document.createElement('style'); sty.textContent = css; root.appendChild(sty); document.body.appendChild(host); return { host, root }; };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ======================= AUDIO ======================= */
  // Fichiers dans public/audio/phase3/. Absents : le jeu reste silencieux, sans erreur.
  const AUD = { v: { g: 0.8, m: 0.65, s: 0.8, mute: false }, ok: {}, last: {}, actifs: 0, music: null, musicNom: '' };
  try { Object.assign(AUD.v, JSON.parse(ls.get('d_p3_vol') || '{}')); } catch (_) {}
  const url = n => 'audio/phase3/' + n + '.mp3';
  const existe = n => {
    if (AUD.ok[n] !== undefined) return Promise.resolve(AUD.ok[n]);
    AUD.ok[n] = false;
    return fetch(url(n), { method: 'HEAD' }).then(r => (AUD.ok[n] = r.ok && !/text\/html/.test(r.headers.get('content-type') || ''))).catch(() => false);
  };
  ['boot', 'warning', 'alarm', 'glitch', 'dialogue', 'boss', 'hit', 'collect', 'shield', 'phase_complete', 'defeat', 'victory'].forEach(existe);
  const son = (n, vol) => {
    if (AUD.v.mute || !AUD.ok[n]) return;
    const now = performance.now(); if (now - (AUD.last[n] || 0) < 90 || AUD.actifs > 5) return; AUD.last[n] = now;
    try { const a = new Audio(url(n)); a.volume = Math.min(1, AUD.v.g * AUD.v.s * (vol || 1)); AUD.actifs++; a.onended = a.onerror = () => AUD.actifs--; a.play().catch(() => AUD.actifs--); } catch (_) {}
  };
  const fondu = (a, de, a2, ms) => new Promise(r => { const t0 = performance.now(); const k = t => { const p = Math.min(1, (t - t0) / ms); try { a.volume = Math.max(0, Math.min(1, de + (a2 - de) * p)); } catch (_) {} if (p < 1) requestAnimationFrame(k); else r(); }; requestAnimationFrame(k); });
  const volMus = () => AUD.v.mute ? 0 : AUD.v.g * AUD.v.m;
  const musique = async (n, ms = 1200) => {
    if (AUD.musicNom === n) return;
    const old = AUD.music; AUD.music = null; AUD.musicNom = n;
    if (old) fondu(old, old.volume, 0, ms).then(() => old.pause());
    if (!n || !(await existe(n)) || AUD.musicNom !== n) return;
    try { const a = new Audio(url(n)); a.loop = true; a.volume = 0; AUD.music = a; await a.play().catch(() => {}); fondu(a, 0, volMus(), ms); } catch (_) {}
  };
  const majVol = () => { ls.set('d_p3_vol', JSON.stringify(AUD.v)); if (AUD.music) AUD.music.volume = volMus(); };

  /* ======================= AMBIANCE ROUGE ======================= */
  const AMB = { gyro: null, halo: null, timer: 0 };
  const rouge = on => {
    const h = document.documentElement;
    if (on) {
      h.classList.remove('p3-vert'); h.classList.add('p3-rouge');
      if (!AMB.gyro) { AMB.gyro = el('div', 'p3l p3-gyro'); AMB.halo = el('div', 'p3l p3-halo'); document.body.append(AMB.gyro, AMB.halo); }
      if (!AMB.timer && !reduce) AMB.timer = setInterval(barre, 2600);
    } else {
      h.classList.add('p3-vert'); h.classList.remove('p3-rouge'); clearInterval(AMB.timer); AMB.timer = 0;
      if (AMB.gyro) { AMB.gyro.classList.add('lent'); const g = AMB.gyro, ha = AMB.halo; AMB.gyro = AMB.halo = null; setTimeout(() => { g.style.transition = ha.style.transition = 'opacity 2.5s'; g.style.opacity = ha.style.opacity = 0; setTimeout(() => { g.remove(); ha.remove(); }, 2600); }, 1800); }
    }
  };
  const barre = () => { if (reduce) return; const b = el('div', 'p3l p3-bar'); b.style.top = (Math.random() * 90 + 5) + 'vh'; document.body.appendChild(b); setTimeout(() => b.remove(), 140); };

  /* ======================= FENÊTRE CMD ======================= */
  let CMD = null;
  const ouvrirCmd = () => {
    const dim = el('div', 'p3l p3-dim'), w = el('div', 'p3l p3cmd');
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Protocole ANCRAGE');
    w.innerHTML = `<div class="tb"><b>D:\\SYSTEM\\cmd.exe</b> — PROTOCOLE ANCRAGE<span>LATVERIA_OS</span></div><pre aria-live="off"></pre><div class="pg"><span>ANCRAGE</span><i><em></em></i><b>0 %</b></div>`;
    const L = couche(); L.root.append(dim, w);
    const pre = w.querySelector('pre'), cur = el('span', 'cur');
    pre.appendChild(cur);
    CMD = { host: L.host, w, dim, pre, cur, n: 0, pg: w.querySelector('.pg em'), pgt: w.querySelector('.pg b') };
    return CMD;
  };
  const ligne = (t, c) => {
    if (!CMD) return;
    const s = el('span', c || ''); s.textContent = t + '\n';
    CMD.pre.insertBefore(s, CMD.cur);
    if (++CMD.n > 420) { CMD.pre.removeChild(CMD.pre.firstChild); CMD.n--; }
    CMD.pre.scrollTop = CMD.pre.scrollHeight;
  };
  const progres = p => { if (!CMD) return; CMD.pg.style.width = p + '%'; CMD.pgt.textContent = Math.floor(p) + ' %'; };
  const secoue = () => { if (!CMD || reduce) return; CMD.w.classList.remove('shake'); void CMD.w.offsetWidth; CMD.w.classList.add('shake'); };

  // ---- lignes décoratives ----
  const PROC = ['domination.exe', 'fatalis.dll', 'throne.exe', 'sovereign.exe', 'doombot.exe', 'god_emperor.dll', 'battleworld.dat', 'latveria_core.exe', 'absolute_fatalis.exe', 'anchor.exe', 'promethese.dll', 'baxter_research.dll', 'dimensional_bridge.sys', 'recovery.exe', 'override_kernel.sys'];
  const FLAGS = ['--initialize', '--register', '--silent', '--mount', '--sync', '--verify', '--load', '--bind=latveria', '--priority=max', '--target=001', '--compile', '--hook', '--elevate'];
  const deco = () => pick([
    () => `D:\\SYSTEM> ${pick(PROC)} ${pick(FLAGS)}`,
    () => `[0x${hex(6)}] ${pick(['MEMORY ALLOCATION SUCCESS', 'BUFFER INITIALIZED', 'PAGE MAPPED', 'HEAP RESERVED', 'STACK ALIGNED', 'SEGMENT LOCKED'])}`,
    () => `[OK] ${pick(['FATALIS_CORE', 'SOVEREIGN_AUTHORITY', 'DOOMBOT_ARRAY', 'THRONE_HANDLER', 'LATVERIA_GRID', 'BATTLEWORLD_INDEX', 'OVERRIDE_KERNEL', 'PROMETHESE_LINK'])} ${pick(['LOADED', 'VERIFIED', 'ONLINE', 'MOUNTED', 'READY'])}`,
    () => `[PID: ${1000 + Math.floor(Math.random() * 8999)}] PROCESS STARTED — ${pick(PROC)}`,
    () => `[LOAD] ${pick(PROC).replace(/\.\w+$/, '')}_${hex(2).toLowerCase()}.lib ........ ${pick(['OK', 'OK', 'OK', 'CACHED'])}`,
    () => `[SYNC] ${pick(['ALPHA_NODE', 'BETA_NODE', 'GAMMA_NODE', 'DELTA_RELAY', 'OMEGA_RELAY'])}${'.'.repeat(8 + Math.floor(Math.random() * 6))} OK`,
    () => `[NET] ${pick(['Handshake', 'Routing', 'Tunnel', 'Packet relay', 'Bridge segment'])} 0x${hex(4)} → 0x${hex(4)} ... ${pick(['ACK', 'OK', 'ESTABLISHED'])}`,
    () => `[HASH] ${hex(8)}${hex(8)}${hex(8)} ✓`,
    () => `[SYS] ${pick(['BAXTER_RESEARCH', 'LATVERIA_GRID', 'MULTIVERSAL_REGISTRY', 'DIMENSIONAL_LOCK', 'DOOMBOT_FACTORY', 'GOD_EMPEROR_SEAL'])}${'.'.repeat(4 + Math.floor(Math.random() * 5))} ${pick(['IMPORTED', 'ONLINE', 'MOUNTED', 'ENABLED'])}`,
  ])();
  const BOOT = ['[BOOT] LATVERIA_OS // KERNEL 16.12.26', '[INIT] Loading system dependencies...', 'D:\\SYSTEM> domination.exe --initialize', '[0x0041FF] MEMORY ALLOCATION SUCCESS', '[0x00A7B2] BUFFER INITIALIZED', 'D:\\SYSTEM> fatalis.dll --register', '[OK] FATALIS_CORE LOADED', '[OK] SOVEREIGN_AUTHORITY VERIFIED', 'D:\\SYSTEM> throne.exe --silent', '[PID: 1962] PROCESS STARTED', '[NET] Establishing dimensional bridge...', '[SYNC] ALPHA_NODE........... OK', '[SYNC] BETA_NODE............ OK', '[SYNC] GAMMA_NODE........... OK', '[SYS] BAXTER_RESEARCH....... IMPORTED', '[SYS] LATVERIA_GRID......... ONLINE', '[SYS] MULTIVERSAL_REGISTRY.. MOUNTED', '[SYS] DIMENSIONAL_LOCK...... ENABLED', 'D:\\SYSTEM> anchor.exe --target=001'];
  const ATTAQUE = [
    ['w', '[WARNING] Unscheduled connection detected.'], ['w', '[WARNING] External signature approaching.'], ['w', '[WARNING] Authentication request duplicated.'],
    ['', '[NET] Rejecting incoming connection...'], ['', '[NET] Connection rejected.'], ['w', '[NET] Incoming connection re-established.'],
    ['e', '[ERROR] FIREWALL_LAYER_01 COMPROMISED'], ['', '[DEFENSE] Deploying countermeasures...'], ['', '[DEFENSE] Intrusion prevention activated.'], ['', '[DEFENSE] Isolating external process...'], ['e', '[FAILED] PROCESS ISOLATION FAILED'],
    ['c', '[CRITICAL] FIREWALL_LAYER_02 COMPROMISED'], ['', '[SECURITY] Starting emergency scan...'], ['w', '[SECURITY] Unknown signature detected.'], ['', '[SECURITY] Quarantine initiated.'], ['e', '[FAILED] QUARANTINE REJECTED'],
    ['', '[DEFENSE] Activating FATALIS_SHIELD...'], ['e', '[ERROR] FATALIS_SHIELD UNRESPONSIVE'], ['', '[DEFENSE] Revoking external permissions...'], ['e', '[ERROR] ACCESS REVOCATION DENIED'],
    ['c', '[CRITICAL] KERNEL INTEGRITY COMPROMISED'], ['', '[SYS] Restarting security modules...'], ['e', '[FAILED] RESTART INTERCEPTED'], ['', '[DEFENSE] Closing dimensional bridge...'], ['e', '[FAILED] BRIDGE CONTROL LOST'],
  ];
  const FINAUTH = [['', '[AUTH] Administrative signature received.'], ['', '[AUTH] Comparing with primary authority...'], ['w', '[AUTH] Signature correspondence detected.'], ['w', '[AUTH] Conflicting authority detected.'], ['c', '[CRITICAL] TWO SOVEREIGN SIGNATURES'], ['', '[SYS] Attempting authority verification...'], ['e', '[SYS] Verification result: ███████████'], ['', '[SYS] Identification in progress...'], ['e', '[SYS] SOURCE: TERRE-001'], ['c', '[SYS] SUBJECT IDENTIFIED: NASS'], ['c', '[CRITICAL] EXTERNAL AUTHORITY ACCEPTED'], ['e', '[FAILED] DOMINATION.EXE TERMINATED'], ['e', '[FAILED] SOVEREIGN.EXE TERMINATED'], ['e', '[FAILED] ANCHOR.EXE TERMINATED'], ['c', '[CRITICAL] ADMINISTRATIVE CONTROL LOST']];
  const defense = niv => pick([
    () => ['w', `[WARNING] ${pick(['Anomalous packet burst', 'Signature mismatch', 'Port scan detected', 'Handshake replay', 'Privilege escalation attempt', 'Memory write outside sandbox'])} — 0x${hex(6)}`],
    () => ['', `[DEFENSE] ${pick(['Rerouting traffic', 'Rotating keys', 'Spawning DOOMBOT sentinel', 'Hardening kernel hooks', 'Re-encrypting registry', 'Sealing port ' + (1000 + Math.floor(Math.random() * 9000))])}...`],
    () => [niv > 1 ? 'e' : 'w', `[ERROR] ${pick(['FIREWALL_LAYER_0' + (3 + Math.floor(Math.random() * 6)), 'SENTINEL_' + hex(2), 'DOOMBOT_NODE_' + hex(2), 'AUTH_TOKEN_' + hex(4), 'REGISTRY_HIVE_' + hex(2)])} ${pick(['COMPROMISED', 'OFFLINE', 'OVERWRITTEN', 'NOT RESPONDING'])}`],
    () => ['', `[SCAN] ${pick(PROC)} ... ${pick(['clean', 'clean', 'altered', 'unknown hook'])}`],
    () => [niv > 2 ? 'e' : '', `[FAILED] ${pick(['QUARANTINE', 'PROCESS ISOLATION', 'KEY ROTATION', 'ROLLBACK', 'PRIVILEGE REVOCATION', 'SENTINEL DEPLOYMENT'])} ${pick(['FAILED', 'REJECTED', 'INTERCEPTED'])}`],
    () => ['m', `[0x${hex(6)}] ${pick(['segfault', 'write denied', 'checksum drift', 'handle hijacked', 'stack overwrite'])}`],
  ])();

  /* ======================= CANAL DE COMMUNICATION ======================= */
  const NOMS = { N: 'NASS', D: 'D.' };
  const canal = (lignes, opt = {}) => new Promise(fin => {
    const w = el('div', 'p3l p3com' + (opt.vert ? ' vert' : ''));
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Canal de communication');
    w.innerHTML = `<div class="ct"><i aria-hidden="true"></i><span>${esc(opt.titre || 'CANAL DE COMMUNICATION — NON AUTORISÉ')}</span><span class="sp"><button type="button" class="pz">❚❚ pause</button><button type="button" class="all">tout afficher ⏭</button></span></div><div class="hist" aria-live="polite"></div>`;
    if (opt.z) w.style.zIndex = opt.z;
    const L = couche(); L.root.appendChild(w);
    const hist = w.querySelector('.hist'), bpz = w.querySelector('.pz'), ball = w.querySelector('.all');
    let pause = false, tout = false, i = 0, fini = false;
    bpz.onclick = () => { pause = !pause; bpz.textContent = pause ? '▶ reprendre' : '❚❚ pause'; };
    ball.onclick = () => { tout = true; };
    const attendre = async ms => { const t0 = performance.now(); while (performance.now() - t0 < ms || pause) { if (tout && !pause) return; await wait(60); } };
    (async () => {
      for (; i < lignes.length; i++) {
        const l = lignes[i], m = el('div', 'msg ' + l.q);
        m.innerHTML = (NOMS[l.q] ? `<b>${NOMS[l.q]}</b>` : '') + '<p></p>';
        hist.appendChild(m); const p = m.querySelector('p');
        if (opt.onLigne) opt.onLigne(l, w);
        if (l.q === 'N' || l.q === 'D') son('dialogue', 0.5);
        if (tout || reduce) p.textContent = l.t;
        else for (let k = 0; k < l.t.length; k++) { while (pause) await wait(60); if (tout) { p.textContent = l.t; break; } p.textContent = l.t.slice(0, k + 1); if (k % 2 === 0) { hist.scrollTop = hist.scrollHeight; await wait(24); } }
        hist.scrollTop = hist.scrollHeight;
        if (/INTERRUPTION DU SIGNAL/.test(l.t)) { w.classList.add('glitch'); son('glitch'); await attendre(2800); w.classList.remove('glitch'); continue; }
        if (/TENTATIVE DE FERMETURE/.test(l.t)) { if (!reduce) { w.classList.add('glitch'); setTimeout(() => w.classList.remove('glitch'), 520); } }
        await attendre(l.q === 'C' || l.q === 'O' ? 650 : 1100 + l.t.length * 38);
      }
      fini = true;
      if (opt.garder) return fin(w);
      await wait(400);
      if (!reduce) { w.classList.add('glitch'); son('glitch'); await wait(480); }
      L.host.remove(); fin(null);
    })();
  });

  /* ======================= CINÉMATIQUE ANCRAGE ======================= */
  const cinematique = async () => {
    const vu = ls.get('d_p3_cine') === '1';
    const c = ouvrirCmd();
    let saute = false;
    if (vu) { const b = el('button', 'p3btn sec p3skip', 'passer la séquence ⏭'); b.type = 'button'; b.onclick = () => { saute = true; b.remove(); }; c.w.appendChild(b); }
    const dly = ms => saute ? Promise.resolve() : wait(ms);
    // 1. démarrage (≈ 10 s, ~200 lignes)
    son('boot');
    const total = 200; let bi = 0;
    for (let k = 0; k < total; k++) {
      if (saute) break;
      const imp = bi < BOOT.length && k >= Math.floor(bi * total / BOOT.length);
      ligne(imp ? BOOT[bi++] : deco(), imp ? '' : (Math.random() < .25 ? 'm' : ''));
      progres(Math.min(87, (k + 1) / total * 87));
      if (k % 4 === 0) await dly(reduce ? 40 : 200);
    }
    progres(87); ligne('[ANCHOR] Dimensional lock at 87 % ...');
    await dly(1700);
    // 2. intrusion (≈ 20 s)
    son('warning'); rouge(true); c.w.classList.add('rouge'); musique('alarm', 2000);
    let ai = 0;
    for (let k = 0; k < 170; k++) {
      if (saute) break;
      const niv = k < 40 ? 1 : k < 100 ? 2 : 3;
      if (ai < ATTAQUE.length && k >= Math.floor(ai * 160 / ATTAQUE.length)) { const [cl, t] = ATTAQUE[ai++]; ligne(t, cl); if (cl === 'c') { secoue(); son('alarm', 0.6); } else if (cl === 'w') son('warning', 0.5); }
      else { const [cl, t] = defense(niv); ligne(t, cl); }
      progres(87 - Math.random() * 4 * (niv - 1));
      if (k % 3 === 0) await dly(Math.max(40, 230 - niv * 50));
      if (Math.random() < .05 * niv) barre();
    }
    for (const [cl, t] of FINAUTH) { ligne(t, cl); if (cl === 'c') secoue(); await dly(reduce ? 120 : 620); }
    progres(0);
    const big = el('div', 'big', '<b>OVERRIDE SUSPENDU</b><small>SYSTEM CONTROL COMPROMISED</small>');
    c.w.appendChild(big); secoue(); son('glitch');
    await dly(3200); big.remove();
    // 3. canal de communication (le CMD continue d'afficher des erreurs derrière)
    const bruit = setInterval(() => { const [cl, t] = defense(3); ligne(t, cl); }, 1300);
    if (!saute) await canal(window.P3D.canal, { onLigne: l => { if (l.q === 'C') secoue(); } });
    clearInterval(bruit);
    // 4. silence, puis canal de secours
    await dly(2600);
    for (const t of ['[RECOVERY] Attempting auxiliary connection...', '[RECOVERY] Connection established.', '[RECOVERY] Secondary authority detected.', '[RECOVERY] Emergency protocol available.']) { ligne(t, 'g'); await dly(900); }
    ligne('');
    for (const t of window.P3D.secours) { ligne('D. : ' + t, 'dd'); son('dialogue', 0.5); await dly(1300 + t.length * 30); }
    ls.set('d_p3_cine', '1');
    for (let k = 0; k < 6; k++) ligne('');
    await new Promise(r => { const b = el('button', 'p3btn act', 'LANCER LE PROTOCOLE DE REPRISE'); b.type = 'button'; c.w.appendChild(b); b.focus(); b.onclick = () => { b.remove(); r(); }; });
  };
  const fermerCmd = () => { if (CMD) { CMD.host.remove(); CMD = null; } };

  /* ======================= COMBAT ======================= */
  const G = {};
  const CTX = { faits: {}, dernier: 0, echecs: {} };
  const ROMN = n => ROM[n - 1];
  const OBJ = {
    1: "Esquivez les projectiles rouges et récupérez les données (losanges dorés).",
    2: "Lasers, zones et murs sont annoncés avant de s'activer. Ne vous laissez pas enfermer.",
    3: "Ne ramassez que les objets authentiques : les faux ont un contour interrompu et une marque de corruption.",
    4: "Changez de polarité (E) : votre noyau absorbe les projectiles de sa couleur.",
    5: "Survivez à la dernière contre-attaque et récupérez les données.",
  };
  const EXPL = {
    1: "<p>Déplacez le noyau vert avec <b>ZQSD</b>, <b>WASD</b> ou les <b>flèches</b>. Évitez les projectiles rouges et récupérez les <b>données de restauration</b> (losanges dorés). Les <b>symboles verts</b> réparent votre intégrité.</p><p><b>Espace</b> active un bouclier pendant 1,5 s (recharge : 12 s).</p>",
    2: "<p>Nass tente d'isoler la connexion : <b>lasers</b>, <b>zones dangereuses</b> et <b>murs mobiles</b>. Chacun est annoncé par un contour clignotant avant de s'activer. Un passage reste toujours ouvert.</p>",
    3: "<p>Nass <b>falsifie</b> désormais certains objets. Un faux a toujours un <b>contour interrompu</b> et une <b>marque de corruption ✕</b>. Le ramasser inflige des dégâts et ne compte pas dans l'objectif.</p><div class=\"ill\" data-ill=\"1\"></div>",
    4: "<p>Nouvelle capacité : <b>E</b> (ou bouton POLARITÉ) change la polarité du noyau. En <b>vert</b>, il absorbe les projectiles verts <b>carrés</b>. En <b>rouge</b>, il absorbe les projectiles rouges <b>triangulaires</b>. Les projectiles de l'autre couleur blessent. Lasers et murs restent dangereux dans les deux modes.</p><div class=\"ill\" data-ill=\"2\"></div>",
    5: "<p>Toutes les mécaniques se combinent : projectiles, lasers, murs, zones, faux objets et polarité. Tenez bon.</p>",
  };

  const construireJeu = () => {
    const o = el('div', 'p3l p3g');
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Protocole de reprise');
    o.innerHTML = `<div class="gw">
<div class="gh"><div class="nm"><b>NASS</b><small>CONTRÔLE ADVERSE</small></div><div class="ctl"><i><em style="width:100%"></em></i><span>100 %</span></div>
<div class="tools"><button type="button" class="bson" aria-label="réglages du son">♪ son</button><button type="button" class="bpz">❚❚ pause</button><button type="button" class="bq">quitter</button></div></div>
<div class="ar"><canvas width="900" height="520" aria-label="arène du protocole de reprise"></canvas></div>
<div class="gf"><div class="hp"><small>INTÉGRITÉ</small><i><em style="width:100%"></em></i><b>100/100</b></div>
<div class="st"><small>DONNÉES</small><b class="dn">0/0</b></div><div class="st"><small>PHASE</small><b class="ph">I/5</b></div><div class="st"><small>BOUCLIER</small><b class="sh ok">PRÊT</b></div><div class="st pol" hidden><small>POLARITÉ</small><b class="pl ok">VERTE ■</b></div>
<div class="obj"><small>OBJECTIF</small><span class="ob"></span></div></div>
<div class="dlg" aria-live="polite"></div></div>`;
    const L = couche(); L.root.appendChild(o); G.host = L.host;
    G.o = o; G.deco = []; G.cv = o.querySelector('canvas'); G.cx = G.cv.getContext('2d'); G.ar = o.querySelector('.ar'); G.dlg = o.querySelector('.dlg');
    G.q = s => o.querySelector(s);
    const taille = () => { const r = o.querySelector('.gw').getBoundingClientRect(); const libre = innerHeight * 0.97 - (r.height - G.ar.getBoundingClientRect().height) - 6; const w = Math.min(r.width - 24, libre * 900 / 520); G.ar.style.width = Math.max(280, w) + 'px'; G.ar.style.height = Math.max(160, w) * 520 / 900 + 'px'; };
    G.taille = taille; addEventListener('resize', taille); taille(); setTimeout(taille, 50);
    G.q('.bpz').onclick = () => G.sim && G.run ? pauser(!G.pause) : null;
    G.q('.bq').onclick = quitter;
    G.q('.bson').onclick = reglages;
    // tactile
    if (matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window) tactile();
  };
  const reglages = () => {
    const old = G.o.querySelector('.vol'); if (old) { old.remove(); return; }
    const v = el('div', 'vol');
    const sl = (k, l) => `<label>${l}<input type="range" min="0" max="1" step="0.05" value="${AUD.v[k]}" data-k="${k}"></label>`;
    v.innerHTML = sl('g', 'Général') + sl('m', 'Musique') + sl('s', 'Effets') + `<label>Couper<input type="checkbox" data-k="mute"${AUD.v.mute ? ' checked' : ''}></label>`;
    v.oninput = e => { const k = e.target.dataset.k; if (!k) return; AUD.v[k] = k === 'mute' ? e.target.checked : +e.target.value; majVol(); };
    G.o.querySelector('.gw').style.position = 'relative'; G.o.querySelector('.gw').appendChild(v);
  };
  const dire = (l, garder) => {
    if (!G.dlg) return;
    const p = el('p', l.q); p.innerHTML = (NOMS[l.q] ? `<b>${NOMS[l.q]}</b>` : '') + esc(l.t);
    G.dlg.appendChild(p); while (G.dlg.children.length > 2) G.dlg.firstChild.remove();
    if (l.q === 'N' || l.q === 'D') son('dialogue', 0.4);
  };
  const contexte = (cle, unique) => {
    const now = performance.now();
    if (now - CTX.dernier < 9000) return;
    const id = unique ? cle : cle + ':' + (G.phase || 0);
    if (CTX.faits[id]) return; CTX.faits[id] = 1; CTX.dernier = now;
    dire(window.P3D.contexte[cle]);
  };

  // ---------- entrées ----------
  const B = () => window.P3E.BIT;
  const TOUCHES = { z: 'haut', w: 'haut', arrowup: 'haut', s: 'bas', arrowdown: 'bas', q: 'gauche', a: 'gauche', arrowleft: 'gauche', d: 'droite', arrowright: 'droite', ' ': 'bouclier', spacebar: 'bouclier', e: 'polarite' };
  const tenu = {}; let tactileMasque = 0;
  const masque = () => { let m = tactileMasque; for (const k in tenu) if (tenu[k]) m |= B()[k]; return m; };
  const clavier = e => {
    if (!G.o) return;
    const k = TOUCHES[(e.key || '').toLowerCase()];
    if (!k) { if (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'p') && G.sim && G.run) pauser(!G.pause); return; }
    const tg = (e.composedPath && e.composedPath()[0]) || e.target;
    if (tg && /INPUT|TEXTAREA/.test(tg.tagName) && tg.type !== 'range' && tg.type !== 'checkbox') return;
    if (tg && tg.tagName === 'BUTTON' && k === 'bouclier' && !(G.sim && G.run)) return;
    e.preventDefault();
    tenu[k] = e.type === 'keydown';
  };
  addEventListener('keydown', clavier, { capture: true }); addEventListener('keyup', clavier, { capture: true });
  addEventListener('blur', () => { for (const k in tenu) tenu[k] = false; if (G.sim && G.run && !G.pause) pauser(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.sim && G.run && !G.pause) pauser(true); });

  const tactile = () => {
    const t = el('div', 'tch'); t.innerHTML = '<div class="joy"><i></i></div><div class="tb2"><button type="button" class="tsh">BOUCLIER</button><button type="button" class="tpo" hidden>POLARITÉ</button></div>';
    G.ar.after(t);
    const joy = t.querySelector('.joy'), nub = joy.querySelector('i');
    let id = null;
    const maj = e => {
      const r = joy.getBoundingClientRect(); let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.sqrt(dx * dx + dy * dy), max = r.width / 2; if (d > max) { dx = dx / d * max; dy = dy / d * max; }
      nub.style.transform = `translate(${dx}px,${dy}px)`;
      let m = 0; const bt = B();
      if (d > 14) { const ax = dx / d, ay = dy / d; if (ax > 0.38) m |= bt.droite; if (ax < -0.38) m |= bt.gauche; if (ay > 0.38) m |= bt.bas; if (ay < -0.38) m |= bt.haut; }
      tactileMasque = (tactileMasque & ~15) | m;
    };
    joy.addEventListener('pointerdown', e => { id = e.pointerId; joy.setPointerCapture(id); maj(e); e.preventDefault(); });
    joy.addEventListener('pointermove', e => { if (e.pointerId === id) maj(e); });
    const lache = e => { if (e.pointerId !== id) return; id = null; nub.style.transform = ''; tactileMasque &= ~15; };
    joy.addEventListener('pointerup', lache); joy.addEventListener('pointercancel', lache);
    const bouton = (sel, bit) => { const b = t.querySelector(sel); b.addEventListener('pointerdown', e => { e.preventDefault(); tactileMasque |= B()[bit]; b.classList.add('on'); }); const up = () => { tactileMasque &= ~B()[bit]; b.classList.remove('on'); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); };
    bouton('.tsh', 'bouclier'); bouton('.tpo', 'polarite');
    G.tpo = t.querySelector('.tpo');
  };

  // ---------- surcouches de l'arène ----------
  const surcouche = (html, cls) => { const old = G.ar.querySelector('.ov'); if (old) old.remove(); if (!html) return null; const o = el('div', 'ov ' + (cls || ''), html); G.ar.appendChild(o); return o; };
  const bouton = (ov, txt, cls) => new Promise(r => { const b = el('button', 'p3btn ' + (cls || ''), txt); b.type = 'button'; ov.appendChild(b); setTimeout(() => b.focus(), 50); b.onclick = () => r(); });

  const pauser = p => {
    G.pause = p; G.q('.bpz').textContent = p ? '▶ reprendre' : '❚❚ pause';
    if (p) { const ov = surcouche('<p class="k">PROTOCOLE DE REPRISE</p><h3>EN PAUSE</h3><p>Le combat reprend quand vous le décidez.</p>'); bouton(ov, 'REPRENDRE').then(() => { surcouche(null); G.pause = false; G.q('.bpz').textContent = '❚❚ pause'; G.acc = 0; G.prev = performance.now(); }); }
  };

  // ---------- rendu ----------
  const dessin = {
    donnee(c, x, y, faux, t) {
      c.save(); c.translate(x, y); const s = 11 + Math.sin(t / 8) * 1;
      c.shadowColor = '#ffd54a'; c.shadowBlur = 14;
      c.beginPath(); c.moveTo(0, -s); c.lineTo(s * 0.75, 0); c.lineTo(0, s); c.lineTo(-s * 0.75, 0); c.closePath();
      c.fillStyle = faux ? 'rgba(212,170,50,.55)' : '#ffd54a'; c.fill();
      c.shadowBlur = 0; c.lineWidth = 2.2; c.strokeStyle = faux ? '#fff1b8' : '#fff6d0';
      if (faux) { c.setLineDash([4, 4]); c.lineDashOffset = 0; } c.stroke(); c.setLineDash([]);
      if (faux) { c.strokeStyle = '#ff2d22'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(s * 0.45, -s * 0.95); c.lineTo(s * 1.05, -s * 0.35); c.moveTo(s * 1.05, -s * 0.95); c.lineTo(s * 0.45, -s * 0.35); c.stroke(); c.fillStyle = 'rgba(255,45,34,.85)'; c.fillRect(-s - 3, 2, 5, 3); }
      c.restore();
    },
    soin(c, x, y, faux, t) {
      c.save(); c.translate(x, y); const r = 13;
      c.shadowColor = '#5fe08f'; c.shadowBlur = 14;
      c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fillStyle = 'rgba(10,40,22,.85)'; c.fill();
      c.lineWidth = 2; c.strokeStyle = '#8ff0b0'; if (faux) c.setLineDash([5, 4]); c.stroke(); c.setLineDash([]); c.shadowBlur = 0;
      c.fillStyle = '#8ff0b0';
      if (faux) { c.save(); c.rotate(0.35); c.fillRect(-2.5, -8, 5, 16); c.restore(); c.fillRect(-8, -2.5, 16, 5); c.strokeStyle = '#ff2d22'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(r * 0.45, -r * 1.05); c.lineTo(r * 1.05, -r * 0.45); c.moveTo(r * 1.05, -r * 1.05); c.lineTo(r * 0.45, -r * 0.45); c.stroke(); }
      else { c.fillRect(-2.5, -8, 5, 16); c.fillRect(-8, -2.5, 16, 5); }
      c.restore();
    },
    tir(c, p) {
      if (p.pol === 'V') { c.fillStyle = '#5fe08f'; c.strokeStyle = '#d9ffe6'; c.lineWidth = 1.5; const r = p.r; c.fillRect(p.x - r, p.y - r, r * 2, r * 2); c.strokeRect(p.x - r, p.y - r, r * 2, r * 2); return; }
      if (p.pol === 'R') { c.fillStyle = '#ff4b3e'; c.strokeStyle = '#ffd0c6'; c.lineWidth = 1.5; const r = p.r + 2; c.beginPath(); c.moveTo(p.x, p.y - r); c.lineTo(p.x + r * 0.9, p.y + r * 0.7); c.lineTo(p.x - r * 0.9, p.y + r * 0.7); c.closePath(); c.fill(); c.stroke(); return; }
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fillStyle = '#ff3b2e'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#ffb3a8'; c.stroke();
      if (p.f === 2) { c.strokeStyle = '#2a0705'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(p.x - 3, p.y - 3); c.lineTo(p.x + 3, p.y + 3); c.moveTo(p.x + 3, p.y - 3); c.lineTo(p.x - 3, p.y + 3); c.stroke(); }
      else { c.beginPath(); c.arc(p.x, p.y, p.r * 0.38, 0, 6.283); c.fillStyle = '#5a0f0a'; c.fill(); }
    },
  };
  const rendu = () => {
    const s = G.sim, c = G.cx, A = window.P3E.CFG.arene, now = s.t;
    c.clearRect(0, 0, A.w, A.h);
    c.fillStyle = '#050101'; c.fillRect(0, 0, A.w, A.h);
    c.strokeStyle = 'rgba(255,80,60,.06)'; c.lineWidth = 1; c.beginPath();
    for (let x = 0; x < A.w; x += 30) { c.moveTo(x + .5, 0); c.lineTo(x + .5, A.h); } for (let y = 0; y < A.h; y += 30) { c.moveTo(0, y + .5); c.lineTo(A.w, y + .5); } c.stroke();
    c.strokeStyle = '#8a2a20'; c.lineWidth = 2; c.strokeRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
    // messages décoratifs (phase III / V)
    for (const d of G.deco) { c.globalAlpha = Math.max(0, d.v / 90) * 0.5; c.fillStyle = '#ff8a7a'; c.font = '600 12px "IBM Plex Mono",monospace'; c.fillText(d.t, d.x, d.y); c.globalAlpha = 1; d.v--; }
    G.deco = G.deco.filter(d => d.v > 0);
    // lasers et zones
    for (const L of s.l) {
      if (now < L.warn) {
        const clig = Math.floor(now / 8) % 2 === 0;
        c.fillStyle = L.k === 'laser' ? 'rgba(255,60,40,.12)' : 'rgba(255,60,40,.08)'; c.fillRect(L.x, L.y, L.w, L.h);
        c.setLineDash([8, 6]); c.strokeStyle = clig ? 'rgba(255,120,100,.95)' : 'rgba(255,120,100,.45)'; c.lineWidth = 2; c.strokeRect(L.x + 1, L.y + 1, L.w - 2, L.h - 2); c.setLineDash([]);
        c.fillStyle = 'rgba(255,200,190,.8)'; c.font = '700 14px "IBM Plex Mono",monospace'; c.fillText('!', L.x + L.w / 2 - 4, L.y + L.h / 2 + 5);
      } else if (L.k === 'laser') {
        c.shadowColor = '#ff3b2e'; c.shadowBlur = 20; c.fillStyle = 'rgba(255,59,46,.9)'; c.fillRect(L.x, L.y, L.w, L.h);
        c.fillStyle = 'rgba(255,230,220,.9)'; if (L.w > L.h) c.fillRect(L.x, L.y + L.h / 2 - 2, L.w, 4); else c.fillRect(L.x + L.w / 2 - 2, L.y, 4, L.h); c.shadowBlur = 0;
      } else {
        c.fillStyle = 'rgba(255,40,30,.32)'; c.fillRect(L.x, L.y, L.w, L.h);
        c.strokeStyle = 'rgba(255,90,70,.9)'; c.lineWidth = 2; c.strokeRect(L.x + 1, L.y + 1, L.w - 2, L.h - 2);
        c.save(); c.beginPath(); c.rect(L.x, L.y, L.w, L.h); c.clip(); c.strokeStyle = 'rgba(255,90,70,.25)'; c.lineWidth = 6; c.beginPath(); for (let k = -L.h; k < L.w; k += 22) { c.moveTo(L.x + k, L.y + L.h); c.lineTo(L.x + k + L.h, L.y); } c.stroke(); c.restore();
      }
    }
    // murs
    for (const M of s.m) {
      const avert = now < M.warn;
      for (const g of M.seg) {
        if (avert) {
          // annonce : silhouette sur le bord d'entrée + flèche
          const clig = Math.floor(now / 8) % 2 === 0;
          const x = clamp(g.x, s.x0, s.x1 - g.w), y = clamp(g.y, s.y0, s.y1 - g.h);
          c.setLineDash([6, 5]); c.strokeStyle = clig ? 'rgba(255,120,100,.95)' : 'rgba(255,120,100,.4)'; c.lineWidth = 2; c.strokeRect(x, y, Math.min(g.w, s.x1 - x), Math.min(g.h, s.y1 - y)); c.setLineDash([]);
        } else { c.fillStyle = '#c3271c'; c.fillRect(g.x, g.y, g.w, g.h); c.fillStyle = '#ff8a7a'; c.fillRect(g.x + (g.w > g.h ? 0 : g.w / 2 - 1), g.y + (g.w > g.h ? g.h / 2 - 1 : 0), g.w > g.h ? g.w : 2, g.w > g.h ? 2 : g.h); }
      }
    }
    // objets
    for (const o of s.o) { const fin = o.fin - now < 120 && Math.floor(now / 6) % 2; if (fin) c.globalAlpha = .45; dessin[o.k === 'donnee' ? 'donnee' : 'soin'](c, o.x + (o.faux && now % 40 < 3 ? 2 : 0), o.y, o.faux, now); c.globalAlpha = 1; }
    // projectiles
    for (const p of s.b) dessin.tir(c, p);
    // noyau du joueur
    const j = s.j, vis = !(j.inv > 0 && Math.floor(now / 6) % 2);
    if (vis) {
      const rouge = s.ph.polarite && j.pol === 'R', col = rouge ? '#ff5b4a' : '#5fe08f';
      c.shadowColor = col; c.shadowBlur = 18; c.beginPath(); c.arc(j.x, j.y, 9, 0, 6.283); c.fillStyle = col; c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#010302';
      if (rouge) { c.beginPath(); c.moveTo(j.x, j.y - 5); c.lineTo(j.x + 4.5, j.y + 3.5); c.lineTo(j.x - 4.5, j.y + 3.5); c.closePath(); c.fill(); }
      else c.fillRect(j.x - 3.5, j.y - 3.5, 7, 7);
    }
    if (j.bt > 0) { c.beginPath(); c.arc(j.x, j.y, 22, 0, 6.283); c.strokeStyle = 'rgba(160,220,255,.9)'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(120,200,255,.12)'; c.fill(); }
    // glitch décoratif de la phase V (n'affecte pas la lecture des positions)
    if (G.phase === 5 && !reduce && now % 240 < 4) { c.fillStyle = 'rgba(255,60,40,.08)'; c.fillRect(0, (now * 37) % A.h, A.w, 6); }
  };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const hud = () => {
    const s = G.sim, j = s.j, ph = s.ph, C = window.P3E.CFG;
    const hp = G.q('.hp em'); hp.style.width = j.pv + '%'; hp.classList.toggle('bas', j.pv <= 30); G.q('.hp b').textContent = j.pv + '/100';
    G.q('.dn').textContent = s.donnees + '/' + ph.donnees; G.q('.dn').className = 'dn' + (s.donnees >= ph.donnees ? ' ok' : '');
    G.q('.ph').textContent = ROMN(G.phase) + '/5';
    const sh = G.q('.sh');
    if (j.bt > 0) { sh.textContent = 'ACTIF'; sh.className = 'sh ok'; } else if (j.bcd > 0) { sh.textContent = 'RECHARGE ' + Math.ceil(j.bcd / C.tps) + ' s'; sh.className = 'sh no'; } else { sh.textContent = 'PRÊT'; sh.className = 'sh ok'; }
    const pol = G.q('.pol'); pol.hidden = !ph.polarite; if (G.tpo) G.tpo.hidden = !ph.polarite;
    if (ph.polarite) { const pl = G.q('.pl'); pl.textContent = j.pol === 'R' ? 'ROUGE ▲' : 'VERTE ■'; pl.className = 'pl ' + (j.pol === 'R' ? 'no' : 'ok'); }
    const reste = Math.max(0, Math.ceil(ph.duree - s.t / C.tps));
    G.q('.ob').textContent = (reste > 0 ? `Tenir ${reste} s · ` : 'Durée atteinte · ') + (s.donnees < ph.donnees ? `récupérer ${ph.donnees - s.donnees} donnée${ph.donnees - s.donnees > 1 ? 's' : ''}` : 'données complètes');
  };
  const controle = pc => { G.q('.ctl em').style.width = pc + '%'; G.q('.ctl span').textContent = pc + ' %'; };

  const evenements = () => {
    const s = G.sim;
    for (const e of s.ev) {
      if (e.e === 'coup') { son('hit'); if (!CTX.faits.blesse) { CTX.faits.blesse = 1; contexte('premiereBlessure', true); } else if (s.j.pv <= 30) contexte('integriteFaible'); }
      else if (e.e === 'donnee') son('collect');
      else if (e.e === 'soin') son('collect', 0.8);
      else if (e.e === 'faux') contexte('faux');
      else if (e.e === 'bouclier') son('shield');
      else if (e.e === 'avert') son('warning', 0.35);
      else if (e.e === 'signature') G.deco.push({ t: pick(['SIGNATURE CORROMPUE', 'ERR 0x' + hex(4), 'AUTH ??', 'ACCESS DENIED', 'CHECKSUM FAIL']), x: Math.min(e.x, 760), y: Math.max(30, e.y - 20), v: 90 });
    }
    s.ev.length = 0;
    if (G.phase === 3 && !reduce && s.t % 300 === 150) G.deco.push({ t: pick(['ERR_SIGNATURE_MISMATCH', 'FALSIFIED OBJECT', 'D. ?', 'TRUST CHAIN BROKEN']), x: 40 + Math.random() * 640, y: 40 + Math.random() * 440, v: 90 });
  };

  // ---------- boucle ----------
  const boucle = t => {
    if (!G.run) return;
    requestAnimationFrame(boucle);
    const s = G.sim; if (!s) return;
    if (G.pause) { G.prev = t; rendu(); return; }
    G.acc += Math.min(250, t - G.prev); G.prev = t;
    const dt = 1000 / window.P3E.CFG.tps;
    while (G.acc >= dt && s.etat === 'jeu') {
      const m = masque();
      if (m !== G.dm) { G.journal.push([s.t, m]); G.dm = m; }
      window.P3E.pas(s, m); G.acc -= dt;
    }
    evenements(); rendu(); hud();
    if (s.etat !== 'jeu' && !G.fini) { G.fini = true; G.run = false; rendu(); hud(); (s.etat === 'gagne' ? reussite : echec)(); }
  };

  const lancerSim = (phase, seed) => {
    G.sim = window.P3E.creer(phase, seed); G.journal = []; G.dm = -1; G.acc = 0; G.prev = performance.now(); G.deco = []; G.fini = false; G.pause = false; G.run = true; G.t0 = Date.now();
    hud(); requestAnimationFrame(boucle);
  };

  // ---------- déroulé d'une phase ----------
  const illustrer = ov => {
    const z = ov.querySelector('[data-ill]'); if (!z) return;
    const fig = (txt, f) => { const fi = el('figure'); const cv = el('canvas'); cv.width = 60; cv.height = 50; cv.style.width = '60px'; cv.style.height = '50px'; f(cv.getContext('2d')); fi.append(cv, el('figcaption', '', txt)); z.appendChild(fi); };
    if (z.dataset.ill === '1') { fig('donnée authentique', c => dessin.donnee(c, 30, 25, false, 0)); fig('fausse donnée', c => dessin.donnee(c, 30, 25, true, 0)); fig('réparation', c => dessin.soin(c, 30, 25, false, 0)); fig('fausse réparation', c => dessin.soin(c, 30, 25, true, 0)); }
    else { fig('projectile vert', c => dessin.tir(c, { x: 30, y: 25, r: 8, pol: 'V' })); fig('projectile rouge', c => dessin.tir(c, { x: 30, y: 25, r: 8, pol: 'R' })); fig('noyau vert', c => { c.fillStyle = '#5fe08f'; c.beginPath(); c.arc(30, 25, 10, 0, 6.283); c.fill(); c.fillStyle = '#010302'; c.fillRect(26, 21, 8, 8); }); fig('noyau rouge', c => { c.fillStyle = '#ff5b4a'; c.beginPath(); c.arc(30, 25, 10, 0, 6.283); c.fill(); c.fillStyle = '#010302'; c.beginPath(); c.moveTo(30, 19); c.lineTo(35, 29); c.lineTo(25, 29); c.closePath(); c.fill(); }); }
  };

  const demarrerPhase = async (premiere) => {
    let r = await T().api('p3', { action: 'debut', badge: T().badge() }).catch(() => ({}));
    if (r.st === 429) { await wait(2500); r = await T().api('p3', { action: 'debut', badge: T().badge() }).catch(() => ({})); }
    if (r.fini) return finDejaFaite();
    if (!r.ok && r.cp >= r.total) { controle(0); return contreMesure(); }
    if (!r.ok) { const ov = surcouche('<h3>LIAISON INSTABLE</h3><p>Impossible de joindre le serveur de D. Réessayez dans un instant.</p>'); await bouton(ov, 'RÉESSAYER'); return demarrerPhase(premiere); }
    G.phase = r.phase; G.jeton = r.jeton; G.seed = r.seed;
    const ph = window.P3E.CFG.phases[r.phase - 1], dl = window.P3D.phases[r.phase - 1];
    controle(ph.controle[0]);
    G.sim = window.P3E.creer(r.phase, r.seed); hud(); rendu();
    G.q('.ob').textContent = OBJ[r.phase];
    if (!CTX.intro || CTX.intro !== r.phase) {
      CTX.intro = r.phase;
      if (premiere) {
        const ov = surcouche(`<p class="k">PROTOCOLE DE REPRISE</p><h3 class="v">COMMANDES</h3><table><tr><td>ZQSD · WASD · flèches</td><td>déplacer le noyau</td></tr><tr><td>Espace</td><td>bouclier (1,5 s, recharge 12 s)</td></tr><tr><td>E</td><td>changer de polarité (à partir de la phase IV)</td></tr><tr><td>Échap · P</td><td>pause</td></tr><tr><td>Mobile</td><td>joystick à gauche, boutons à droite</td></tr></table><p>Survivez aux attaques de Nass et récupérez les données de restauration. Vous ne tirez pas : c'est une lutte pour le contrôle du système.</p>`);
        await bouton(ov, 'COMPRIS');
      }
      if (dl.avant) for (const t of dl.avant) dire({ q: 'S', t });
      const ov = surcouche(`<p class="k">PHASE ${ROMN(r.phase)} / 5</p><h3>${esc(ph.nom)}</h3>${EXPL[r.phase]}<p class="k">DURÉE MINIMALE ${ph.duree} s · ${ph.donnees} DONNÉES</p>`);
      illustrer(ov);
      const bt = bouton(ov, 'COMMENCER LA PHASE ' + ROMN(r.phase), 'rouge');
      (async () => { for (const l of dl.intro) { if (!G.o) return; dire(l); await wait(1400 + l.t.length * 32); } })();
      await bt;
    } else {
      const ov = surcouche(`<p class="k">PHASE ${ROMN(r.phase)} / 5</p><h3>${esc(ph.nom)}</h3><p>Connexion réinitialisée. Intégrité restaurée à 100.</p>`);
      await bouton(ov, 'REPRENDRE', 'rouge');
    }
    // compte à rebours
    const ov = surcouche('<div class="cpt">3</div>');
    for (const n of [3, 2, 1]) { ov.querySelector('.cpt').textContent = n; await wait(reduce ? 300 : 650); }
    surcouche(null);
    musique('boss', 1500);
    lancerSim(r.phase, r.seed);
  };

  const echec = async () => {
    son('defeat');
    const n = (CTX.echecs[G.phase] = (CTX.echecs[G.phase] || 0) + 1), tot = Object.values(CTX.echecs).reduce((a, b) => a + b, 0);
    if (!reduce) { G.ar.style.filter = 'hue-rotate(40deg) contrast(1.6)'; await wait(140); G.ar.style.filter = ''; }
    const ov = surcouche(`<p class="k">INTÉGRITÉ : 0/100</p><h3>ACCÈS PERDU</h3><p>La phase ${ROMN(G.phase)} doit être recommencée. Les phases déjà validées restent acquises.</p>`);
    dire(tot >= 3 ? window.P3D.contexte.echecs : window.P3D.contexte.premierEchec);
    await bouton(ov, 'RÉINITIALISER LA CONNEXION', 'rouge');
    demarrerPhase(false);
  };

  const reussite = async () => {
    son('phase_complete');
    const ov = surcouche('<p class="k">PHASE ' + ROMN(G.phase) + ' TERMINÉE</p><h3 class="v">VALIDATION EN COURS…</h3><p>Le serveur de D. vérifie la tentative.</p>');
    let r = {};
    for (let k = 0; k < 3; k++) { r = await T().api('p3', { action: 'fin', badge: T().badge(), jeton: G.jeton, journal: G.journal, ticks: G.sim.t }).catch(() => ({})); if (r.ok || (r.st && r.st !== 429 && r.st < 500)) break; await wait(2500); }
    if (!r.ok) {
      surcouche(`<h3>VALIDATION REFUSÉE</h3><p>${r.raison === 'progression' ? "Cette phase a déjà été validée." : "Le serveur n'a pas pu confirmer cette tentative. La phase doit être rejouée."}</p>`);
      await bouton(G.ar.querySelector('.ov'), 'CONTINUER', 'rouge');
      return demarrerPhase(false);
    }
    T().saveBadge(r.badge);
    const ph = window.P3E.CFG.phases[G.phase - 1];
    controle(ph.controle[1]);
    if (G.phase < 5) {
      surcouche(`<p class="k">PHASE ${ROMN(G.phase)} VALIDÉE · CHECKPOINT ENREGISTRÉ</p><h3 class="v">CONTRÔLE ADVERSE : ${ph.controle[1]} %</h3>`);
      const fin = window.P3D.phases[G.phase - 1].fin;
      for (const l of fin) { dire(l); await wait(1500 + l.t.length * 34); }
      if (!fin.length || Math.random() < 0.35) { contexte('reussite'); await wait(1200); }
      CTX.intro = 0;
      const ov2 = G.ar.querySelector('.ov'); await bouton(ov2, 'PHASE SUIVANTE', 'rouge');
      return demarrerPhase(false);
    }
    return contreMesure();
  };

  const contreMesure = async () => {
    musique('', 2500);
    G.phase = 5; if (!G.sim || G.sim.n !== 5) { G.sim = window.P3E.creer(5, 1); G.sim.donnees = G.sim.ph.donnees; G.sim.t = G.sim.ph.duree * window.P3E.CFG.tps; }
    G.sim.b = []; G.sim.l = []; G.sim.m = []; G.sim.o = []; rendu(); hud(); G.q('.ob').textContent = 'Activer la contre-mesure finale.';
    const ov = surcouche('<p class="k">CONTRÔLE ADVERSE : 0 %</p><h3 class="v">CONTRE-MESURE FINALE DISPONIBLE</h3>');
    ov.style.background = 'rgba(3,0,0,.55)'; ov.style.placeContent = 'start center'; ov.style.paddingTop = '7%';
    const b = el('button', 'p3final', 'RESTAURER L\'AUTORITÉ'); b.type = 'button'; G.ar.appendChild(b); setTimeout(() => b.focus(), 50);
    await new Promise(r => b.onclick = r); b.disabled = true;
    let r = {};
    for (let k = 0; k < 3; k++) { r = await T().api('p3', { action: 'restaurer', badge: T().badge() }).catch(() => ({})); if (r.ok) break; await wait(2000); }
    b.remove(); surcouche(null);
    if (!r.ok) { const o2 = surcouche('<h3>LIAISON INSTABLE</h3><p>La restauration n\'a pas pu être confirmée. Réessayez.</p>'); await bouton(o2, 'RÉESSAYER'); return contreMesure(); }
    return finale(r);
  };

  const finale = async r => {
    son('victory');
    rouge(false); G.o.classList.add('vert'); if (CMD) CMD.w.classList.remove('rouge');
    await wait(1500);
    await canal(window.P3D.final, { vert: true, z: 9400, titre: 'CANAL DE COMMUNICATION — DERNIER ÉCHANGE' });
    fermerTout();
    await wait(500);
    T().apply(r);
  };

  const finDejaFaite = () => { const ov = surcouche('<h3 class="v">AUTORITÉ RESTAURÉE</h3><p>Le protocole de reprise est déjà accompli. Le fragment III est acquis.</p>'); bouton(ov, 'FERMER').then(fermerTout); };

  const fermerTout = () => {
    G.run = false; G.sim = null;
    if (G.o) { G.host.remove(); G.o = null; } removeEventListener('resize', G.taille || (() => {}));
    fermerCmd(); musique('', 1500);
    if (document.documentElement.classList.contains('p3-rouge')) rouge(false);
  };
  const quitter = () => {
    const ov = surcouche('<h3>QUITTER LE PROTOCOLE ?</h3><p>Les phases déjà validées restent enregistrées. La phase en cours devra être recommencée.</p>');
    if (G.sim && G.run) G.pause = true;
    bouton(ov, 'QUITTER', 'rouge').then(fermerTout);
    bouton(ov, 'CONTINUER', 'sec').then(() => { surcouche(null); if (G.sim && G.run) { G.pause = false; G.prev = performance.now(); } });
  };

  /* ======================= POINT D'ENTRÉE ======================= */
  let enCours = false;
  const lancer = async () => {
    if (enCours || !T() || !window.P3E || !window.P3D) return;
    enCours = true;
    try {
      const e = await T().api('p3', { action: 'etat', badge: T().badge() }).catch(() => ({}));
      if (!e.ok) { T().toast && T().toast('Protocole indisponible', '> accès refusé.'); return; }
      if (e.fini) { T().toast && T().toast('Protocole ANCRAGE', '> autorité déjà restaurée.'); return; }
      const dejaVu = ls.get('d_p3_cine') === '1' || e.cp > 0;
      if (!dejaVu) { await cinematique(); }
      else {
        rouge(true);
        const c = ouvrirCmd(); c.w.classList.add('rouge'); progres(0);
        ['[RECOVERY] Auxiliary connection restored.', `[RECOVERY] Checkpoint ${e.cp}/5 loaded.`, '[RECOVERY] Emergency protocol available.'].forEach(t => ligne(t, 'g'));
        await new Promise(r => {
          const b = el('button', 'p3btn act', 'LANCER LE PROTOCOLE DE REPRISE'); b.type = 'button'; c.w.appendChild(b); b.focus(); b.onclick = () => r();
          const v = el('button', 'p3btn sec p3skip', 'revoir la séquence ANCRAGE'); v.type = 'button'; c.w.appendChild(v);
          v.onclick = async () => { fermerCmd(); await cinematique(); r(); };
        });
      }
      if (CMD) CMD.w.querySelectorAll('.act,.p3skip').forEach(b => b.remove());
      construireJeu();
      await demarrerPhase(true);
    } finally { enCours = false; }
  };
  window.P3 = { lancer };
})();
