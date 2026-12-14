/* ==========================================================================
   PHASE III — CONTRE-OFFENSIVE
   Séquence verrouillée : initialisation ANCRAGE, intrusion de Nass, canal de
   communication, canal de secours, combat « Protocole de reprise » (tour par tour)
   et séquence de victoire. Chaque étape est enregistrée par le serveur (api/p3.js) :
   actualiser la page, fermer le navigateur ou ouvrir un autre onglet reprend la
   séquence là où elle s'était arrêtée. Module séparé : il ne touche au terminal
   qu'au travers de window.DTERM (api, badge, apply…) exposé par index.html.
   Le moteur de combat (window.P3E) et les textes (window.P3D) viennent de /api/p3e.
   ========================================================================== */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const T = () => window.DTERM;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} }, del: k => { try { localStorage.removeItem(k); } catch (_) {} } };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const hex = n => Math.floor(Math.random() * 16 ** n).toString(16).toUpperCase().padStart(n, '0');
  const ROM = ['I', 'II', 'III', 'IV', 'V'];
  // sprite du boss (au-dessus de l'arène) : largeur en % de l'arène, pieds posés à … % du haut de l'arène
  // contour blanc : épaisseur réglable dans --contour (CSS .p3g .boss)
  const BOSS = { image: 'images/phase3/nass_boss.png', largeur: 15, pieds: 24.2 };

  /* ======================= STYLE ======================= */
  const cssGlobal = `
.p3l{position:fixed;font-family:"IBM Plex Mono",ui-monospace,monospace}
.p3h{display:contents}
html.p3-rouge body>*:not(.p3l):not(.p3h):not(.toast):not(.fxo){filter:hue-rotate(-128deg) saturate(1.35) brightness(.92);transition:filter 1.6s ease}
html.p3-vert body>*:not(.p3l):not(.p3h){transition:filter 2.6s ease}
.p3-gyro{left:0;right:0;top:0;height:46vh;pointer-events:none;z-index:8990;background:radial-gradient(ellipse 60% 100% at 50% 0,rgba(255,30,20,.55),rgba(255,30,20,0) 70%);animation:p3gyro 1.8s ease-in-out infinite;mix-blend-mode:screen}
.p3-gyro.fort{animation-duration:1.05s;background:radial-gradient(ellipse 70% 100% at 50% 0,rgba(255,30,20,.72),rgba(255,30,20,0) 72%)}
.p3-gyro.lent{animation-duration:4.5s;opacity:.5}
.p3-halo{inset:0;pointer-events:none;z-index:8991;box-shadow:inset 0 0 90px rgba(255,20,10,.45),inset 0 0 0 2px rgba(255,60,40,.35)}
.p3-bar{left:0;right:0;height:6px;pointer-events:none;z-index:9500;background:linear-gradient(90deg,transparent,rgba(255,60,60,.5),rgba(90,255,160,.3),transparent);transform:translateX(-30px);opacity:.75}
@keyframes p3gyro{0%,100%{opacity:.25}50%{opacity:.85}}
@media (prefers-reduced-motion:reduce){.p3-gyro{animation:none;opacity:.45}}
.p3-block{inset:0;z-index:8970;background:rgba(10,0,0,.8);cursor:not-allowed;pointer-events:auto;touch-action:none}
.p3-code{left:10px;bottom:8px;z-index:9650;font:600 10.5px "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.14em;color:rgba(255,190,180,.55);pointer-events:none}
.p3-quit{top:10px;left:50%;transform:translateX(-50%);z-index:9800;height:34px;padding:0 16px;border:1px solid #c3271c;border-radius:4px;background:rgba(20,2,1,.92);color:#ffc9c0;font:600 12px "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.12em;cursor:pointer}
.p3-quit:hover,.p3-quit:focus-visible{border-color:#ff8a7a;color:#fff;box-shadow:0 0 16px rgba(255,60,40,.35);outline:none}
.p3-gbar{left:0;right:0;z-index:9690;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(255,70,60,.55) 15%,rgba(120,255,180,.35) 55%,rgba(90,140,255,.45) 80%,transparent);mix-blend-mode:screen}
.p3-net{right:10px;bottom:8px;z-index:9650;font:600 11px "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.1em;color:#ffd54a;pointer-events:none}
`;
  // styles des fenêtres de la phase III : isolés dans un shadow DOM (aucun conflit avec le terminal)
  const css = `
.p3l{position:fixed;font-family:"IBM Plex Mono",ui-monospace,monospace;box-sizing:border-box}
.cine,.cine *{user-select:none!important;-webkit-user-select:none!important;-moz-user-select:none!important;-ms-user-select:none!important;-webkit-touch-callout:none!important}
@keyframes p3gyro{0%,100%{opacity:.25}50%{opacity:.85}}
button{font-family:inherit}
[hidden]{display:none!important}
.p3-dim{inset:0;z-index:8980;background:rgba(0,2,1,.72);backdrop-filter:blur(2px)}
.p3cmd{z-index:9000;left:50%;top:50%;width:93vw;height:88vh;transform:translate(-50%,-50%);display:flex;flex-direction:column;background:#020403;border:1px solid #2b6a42;border-radius:6px;box-shadow:0 30px 90px rgba(0,0,0,.8),0 0 40px rgba(60,200,110,.15);overflow:hidden;transition:border-color 1.2s,box-shadow 1.2s}
.p3cmd .tb{display:flex;align-items:center;gap:10px;padding:7px 12px;background:#0b1d12;border-bottom:1px solid #1f4a2c;color:#bfe8cc;font-size:12.5px;transition:background 1.2s,color 1.2s,border-color 1.2s}
.p3cmd .tb b{font-weight:600}.p3cmd .tb span{margin-left:auto;opacity:.6}
.p3cmd .tb .bson{all:unset;cursor:pointer;font:600 11px "IBM Plex Mono",monospace;color:inherit;border:1px solid currentColor;opacity:.75;padding:3px 8px;border-radius:3px}.p3cmd .tb .bson:hover,.p3cmd .tb .bson:focus-visible{opacity:1}
.vol{position:absolute;right:12px;top:44px;z-index:5;display:grid;gap:8px;padding:12px 14px;background:#0e0302;border:1px solid #6a1f17;border-radius:5px;font:12px "IBM Plex Mono",monospace;color:#ffc9c0}
.vol label{display:grid;grid-template-columns:80px 140px;align-items:center;gap:8px}.vol input[type=range]{accent-color:#ff5b4a}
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
.ac{position:relative;display:inline-block}.ac::before{content:"";position:absolute;left:44%;top:-.2em;width:.09em;height:.21em;background:currentColor;border-radius:1px}.ac-g::before{transform:rotate(-50deg)}.ac-a::before{left:50%;transform:rotate(50deg)}
.p3rap{z-index:9300;width:min(900px,92vw);height:auto;max-height:86vh;opacity:0;transition:opacity .5s}
.p3rap.on{opacity:1}
.p3rap pre{overflow:auto;white-space:pre;word-break:normal;font-size:clamp(10.5px,1.25vw,13px);line-height:1.6;padding:16px 20px 18px;background:#020403 repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px)}
.p3rap pre .h{color:#bfe8cc}.p3rap pre .m{color:#4f8f66}.p3rap pre .w{color:#ffd54a}
.p3rap pre .o{color:#eafff0;font-weight:700;text-shadow:0 0 10px rgba(143,240,176,.55)}
.p3rap.pic pre .o{animation:p3pic 1.1s steps(2) 1}@keyframes p3pic{0%{opacity:0}30%{opacity:1}45%{opacity:.35}60%,100%{opacity:1}}
.p3rap pre .c{color:#ff2d22;font-weight:700;text-shadow:0 0 8px rgba(255,40,30,.5)}
.p3rap .cont{all:unset;cursor:pointer;display:inline-block;margin-top:14px;font:600 12.5px "IBM Plex Mono",monospace;letter-spacing:.12em;color:#8ff0b0;padding:4px 6px}
.p3rap .cont:hover,.p3rap .cont:focus-visible{background:#8ff0b0;color:#02140a}
.p3rap .pg b{font-weight:400;min-width:44px;text-align:right}
.p3cmd .big.ok{background:rgba(0,14,6,.62)}.p3cmd .big.ok b{color:#8ff0b0;text-shadow:0 0 30px rgba(80,230,130,.6),3px 0 rgba(0,255,200,.2),-3px 0 rgba(255,255,255,.12);font-size:clamp(40px,6.4vw,96px)}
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
.glx{pointer-events:none!important;animation:none!important;transition:none!important}
.glx.rgb{filter:drop-shadow(-3px 0 rgba(255,0,60,.55)) drop-shadow(3px 0 rgba(0,220,255,.45))}
.glx.rgb p,.glx.rgb pre{text-shadow:-2px 0 rgba(255,0,60,.7),2px 0 rgba(0,220,255,.6)}
.p3com .hint,.p3cmd .hint{padding:6px 14px 9px;font:500 11px "IBM Plex Mono",monospace;letter-spacing:.08em;color:rgba(255,190,180,.45);text-align:right;pointer-events:none}
.p3com.vert .hint{color:rgba(190,240,210,.45)}
.p3cmd .hint.cmdh{position:absolute;right:16px;bottom:44px}
.p3com .ct button.skip{letter-spacing:.12em}
.p3com .hist{cursor:pointer}
.p3g .dlg.cl{cursor:pointer}.p3g .dlg .hint{font:500 10.5px "IBM Plex Mono",monospace;color:rgba(255,190,180,.45);text-align:right}
.vol select{background:#1a0503;color:#ffc9c0;border:1px solid #6a1f17;font:12px "IBM Plex Mono",monospace;padding:2px 4px}
.tw{display:inline-block;width:.55em;height:1em;margin-left:2px;background:currentColor;vertical-align:-2px;animation:p3cur .9s steps(1) infinite}
.p3cmd pre .dmsg{display:block;margin:8px 0 10px;padding-left:10px;border-left:2px solid #3faa6a;white-space:pre-wrap}
.p3cmd pre .dmsg b{display:block;font:600 11px "IBM Plex Mono",monospace;letter-spacing:.2em;color:#5fe08f;margin-bottom:2px}
.p3cmd pre .dmsg span{color:#8dffb3;font-weight:600}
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
.p3g .nbul{position:absolute;right:calc(50% + var(--larg) / 2 + 1.2%);top:10.5%;transform:translateY(-50%);width:max-content;max-width:min(300px,42%);padding:9px 12px 10px;border:1px solid #8a2a20;border-left:3px solid #ff3b2e;border-radius:4px;background:rgba(14,2,1,.94);box-shadow:0 0 18px rgba(255,40,30,.18);cursor:pointer;opacity:0;visibility:hidden;transition:opacity .2s,visibility 0s .2s;z-index:2}
.p3g .boss{--contour:drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff) drop-shadow(0 -1.5px 0 #fff);position:absolute;left:50%;bottom:calc(100% - var(--pieds));width:var(--larg);transform:translateX(-50%);pointer-events:none;z-index:1}
.p3g .boss img{display:block;width:100%;height:auto;image-rendering:pixelated;filter:var(--contour);transform-origin:50% 100%;animation:souffle 2.8s ease-in-out infinite;user-select:none}
@keyframes souffle{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(-1.5px) scaleY(1.02)}}
.p3g .boss.touche{animation:bossTremble .34s linear}
.p3g .boss.touche img{filter:var(--contour) brightness(1.9) drop-shadow(-3px 0 rgba(255,0,60,.75)) drop-shadow(3px 0 rgba(0,220,255,.6));animation:souffle 2.8s ease-in-out infinite,bossGlitch .34s steps(1)}
@keyframes bossTremble{0%,100%{transform:translateX(-50%)}15%{transform:translateX(calc(-50% - 6px))}30%{transform:translateX(calc(-50% + 5px))}45%{transform:translateX(calc(-50% - 4px))}60%{transform:translateX(calc(-50% + 3px))}80%{transform:translateX(calc(-50% - 1px))}}
@keyframes bossGlitch{0%{clip-path:inset(0)}20%{clip-path:inset(18% 0 52% 0)}40%{clip-path:inset(0)}55%{clip-path:inset(60% 0 12% 0)}70%,100%{clip-path:inset(0)}}
.p3g .boss.vaincu img{opacity:.35;filter:var(--contour) grayscale(.7)}
@media (prefers-reduced-motion:reduce){.p3g .boss img{animation:none}.p3g .boss.touche{animation:none}}
.p3g .nbul.on{opacity:1;visibility:visible;transition:opacity .2s}
.p3g .nbul::after{content:"";position:absolute;right:-8px;top:50%;margin-top:-7px;border:7px solid transparent;border-right:0;border-left:8px solid #8a2a20}
.p3g .nbul b{display:block;font:700 11px "IBM Plex Mono",monospace;letter-spacing:.24em;color:#ff4b3e;margin-bottom:4px}
.p3g .nbul p{margin:0;font:500 14px/1.45 'Inter D',system-ui,sans-serif;color:#f3e6e4}
@media (max-width:700px){.p3g .nbul{top:2%;transform:none;max-width:44%;padding:6px 8px}.p3g .nbul::after{top:18px;margin-top:0}.p3g .nbul b{font-size:9.5px}.p3g .nbul p{font-size:11.5px;line-height:1.35}}
.p3g .ar{position:relative;align-self:center;background:#000;border:1px solid #5a1610;border-radius:4px;touch-action:none}
.p3g canvas{display:block;width:100%;height:100%}
.p3g .ov{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;gap:12px;padding:20px;background:rgba(3,0,0,.82);overflow:auto}
.p3g .ov h3{margin:0;font:400 clamp(30px,4vw,48px)/1 var(--cap,'American Captain',Impact,sans-serif);letter-spacing:.06em;color:#ff5b4a}
.p3g .ov h3.v{color:#8ff0b0}.p3g .ov .k{font:600 11px "IBM Plex Mono",monospace;letter-spacing:.2em;color:#c98a80}
.p3g .ov p{margin:0;max-width:640px;font:500 14.5px/1.6 'Inter D',system-ui,sans-serif;color:#f0dcd8}
.p3g .ov table{border-collapse:collapse;font:13px "IBM Plex Mono",monospace;color:#f0dcd8}.p3g .ov td{padding:4px 12px;border-bottom:1px solid #3a120c;text-align:left}.p3g .ov td:first-child{color:#ffb3a8;white-space:nowrap}
.p3g .ov .ill{display:flex;gap:22px;align-items:center;justify-content:center;flex-wrap:wrap}.p3g .ov .ill figure{margin:0;display:grid;justify-items:center;gap:4px;font:600 11px "IBM Plex Mono",monospace;color:#c98a80}
.p3g .ov .cpt{font:400 110px/1 var(--cap,'American Captain',Impact,sans-serif);color:#ff5b4a}
.p3g .gf{display:grid;grid-template-columns:minmax(200px,1.1fr) repeat(3,auto) minmax(240px,1.8fr);gap:10px 18px;align-items:center;font:12px "IBM Plex Mono",monospace}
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
.p3g .tb2 button.on{background:rgba(255,80,60,.45)}.p3g .tb2 button.off{opacity:.35}.p3g .tb2 .tsh{border-color:rgba(140,210,255,.6);color:#cfeaff}
.p3g .vol{position:absolute;right:12px;top:52px;z-index:3;display:grid;gap:8px;padding:12px 14px;background:#0e0302;border:1px solid #6a1f17;border-radius:5px;font:12px "IBM Plex Mono",monospace;color:#ffc9c0}
.p3g .vol label{display:grid;grid-template-columns:80px 140px;align-items:center;gap:8px}.p3g .vol input[type=range]{accent-color:#ff5b4a}
.p3final{all:unset;cursor:pointer;position:absolute;left:50%;top:58%;transform:translate(-50%,-50%);width:180px;height:180px;border-radius:50%;display:grid;place-items:center;text-align:center;padding:20px;box-sizing:border-box;background:radial-gradient(circle,#b5ffcc,#3faa6a 60%,#0f3b22);box-shadow:0 0 60px rgba(120,255,170,.6),0 0 0 6px rgba(120,255,170,.25);color:#010302;font:400 22px/1 var(--cap,'American Captain',Impact,sans-serif);letter-spacing:.05em;animation:p3core 1.8s ease-in-out infinite}
@keyframes p3core{50%{box-shadow:0 0 90px rgba(120,255,170,.85),0 0 0 14px rgba(120,255,170,.12)}}
.p3done{z-index:9300}
/* ---- fenêtre PROTOCOLE DE REPRISE (déclinaison rouge des fenêtres du terminal) ---- */
.p3g .rules{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:6;width:min(640px,94vw);max-height:92vh;display:flex;flex-direction:column;background:#050101;border-radius:6px;overflow:hidden;box-shadow:0 0 0 1px #5a1a12,0 40px 90px -10px #000,0 0 50px rgba(255,40,30,.14);animation:rin .22s ease-out}
.p3g .rules.out{opacity:0;transition:opacity .18s}
@keyframes rin{from{opacity:0;transform:translate(-50%,-48%)}}
.p3g .rbar{flex:none;display:flex;align-items:center;gap:12px;padding:10px 14px;background:linear-gradient(180deg,#2a0e0a,#170705);border-bottom:1px solid #000}
.p3g .rt{flex:1;color:#e2b9b2;font:13px "IBM Plex Mono",ui-monospace,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.p3g .rcap{display:flex;margin:-10px -14px -10px auto}.p3g .rcap i{display:grid;place-items:center;width:42px;min-height:36px;color:#7d5650}
.p3g .rcap svg{width:10px;height:10px;fill:none;stroke:currentColor;stroke-width:1;shape-rendering:crispEdges}
.p3g .rbody{overflow:auto;padding:26px 30px 24px;display:grid;gap:20px;background:#050101 repeating-linear-gradient(0deg,rgba(255,70,50,.022) 0 1px,transparent 1px 3px);color:#f0dcd8}
.p3g .rbody header{text-align:center;display:grid;gap:6px;padding-bottom:4px}
.p3g .rbody h2{margin:0;font:400 clamp(30px,5vw,44px)/.95 var(--cap,'American Captain',Impact,sans-serif);letter-spacing:.06em;color:#ff5b4a;text-shadow:0 0 18px rgba(255,40,30,.25)}
.p3g .rbody header p{margin:0;font:600 11px "IBM Plex Mono",monospace;letter-spacing:.32em;color:#c98a80}
.p3g .rbody h4{display:flex;align-items:center;gap:12px;margin:0 0 10px;font:600 11px "IBM Plex Mono",monospace;letter-spacing:.28em;color:#ff8a7a}
.p3g .rbody h4::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#5a1a12,transparent)}
.p3g .rtxt{margin:0;font:500 14.5px/1.6 'Inter D',system-ui,sans-serif;color:#f0dcd8}
.p3g .keys{display:grid;gap:10px}
.p3g .kr{display:grid;grid-template-columns:minmax(0,1fr) 150px;align-items:center;gap:14px;padding:8px 12px;border:1px solid #2e0c08;border-radius:4px;background:rgba(40,6,4,.35)}
.p3g .kg{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.p3g .kg i{font-style:normal;color:#6e3a33;font:12px "IBM Plex Mono",monospace}
.p3g .pad{display:inline-flex;gap:3px}
.p3g kbd{display:inline-grid;place-items:center;min-width:28px;height:28px;padding:0 6px;box-sizing:border-box;border:1px solid #6a2219;border-bottom-width:3px;border-radius:4px;background:linear-gradient(180deg,#1e0705,#0d0302);color:#ffd9d2;font:600 12px "IBM Plex Mono",monospace;box-shadow:inset 0 1px 0 rgba(255,160,140,.12)}
.p3g kbd.wide{min-width:132px;letter-spacing:.2em}
.p3g .kl{font:500 13.5px 'Inter D',system-ui,sans-serif;color:#f0dcd8}
.p3g .rnote{margin:10px 0 0;font:12px "IBM Plex Mono",monospace;color:#c98a80}
.p3g .mec{list-style:none;margin:0;padding:0;display:grid;gap:9px}
.p3g .mec li{display:flex;align-items:center;gap:12px;font:500 14px/1.45 'Inter D',system-ui,sans-serif;color:#f0dcd8}.p3g .mec svg{flex:none;width:20px;height:20px}
.p3g .ract{display:flex;justify-content:center;padding-top:4px}
.p3g .rgo{all:unset;cursor:pointer;display:inline-flex;align-items:center;height:40px;padding:0 20px;border:1px solid #c3271c;border-radius:4px;background:#140403;color:#ffd9d2;font:600 13px "IBM Plex Mono",monospace;letter-spacing:.14em;transition:box-shadow .2s,border-color .2s,color .2s}
.p3g .rgo:hover,.p3g .rgo:focus-visible{border-color:#ff6b5a;color:#fff;box-shadow:0 0 16px rgba(255,60,40,.35)}
@media (max-width:600px){.p3g .rules{top:54px;transform:translateX(-50%);max-height:calc(100dvh - 64px);animation:none}.p3g .rbody{padding:20px 16px}.p3g .kr{grid-template-columns:1fr;gap:8px}.p3g kbd{min-width:24px;height:25px;font-size:11px}.p3g kbd.wide{min-width:110px}}
.p3pas{z-index:9700;inset:0;display:grid;place-content:center;justify-items:center;gap:16px;text-align:center;padding:24px;background:rgba(6,0,0,.92)}
.p3pas h3{margin:0;font:400 clamp(28px,4vw,46px)/1 var(--cap,'American Captain',Impact,sans-serif);letter-spacing:.06em;color:#ff5b4a}
.p3pas p{margin:0;max-width:560px;font:500 15px/1.6 'Inter D',system-ui,sans-serif;color:#f0dcd8}
.p3err{z-index:9700;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;padding:24px;background:rgba(6,0,0,.9)}
.p3err p{margin:0;max-width:520px;font:500 15px/1.6 'Inter D',system-ui,sans-serif;color:#f0dcd8}
@media (max-width:820px){.p3g .gf{grid-template-columns:1fr 1fr 1fr;font-size:11px}.p3g .obj{grid-column:1/-1}.p3g .nm b{font-size:24px;letter-spacing:.3em}.p3g .gh{grid-template-columns:auto 1fr}.p3g .tools{grid-column:1/-1;justify-content:flex-end}.p3cmd pre{font-size:10.5px}}
@media (prefers-reduced-motion:reduce){.p3-gyro{animation:none;opacity:.45}.p3cmd.shake,.p3com.glitch,.p3cmd.glitch{animation:none}.p3final{animation:none}}
`;
  const st = document.createElement('style'); st.textContent = cssGlobal; document.head.appendChild(st);
  const couche = () => { const host = document.createElement('div'); host.className = 'p3h'; const root = host.attachShadow({ mode: 'open' }); root.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && !b.classList.contains('bson')) son('interface'); }); const sty = document.createElement('style'); sty.textContent = css; root.appendChild(sty); document.body.appendChild(host); return { host, root }; };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ======================= AUDIO ======================= */
  // Gestionnaire audio unique du protocole ANCRAGE (Web Audio API).
  // Réglages par fichier : public/audio/phase3/mixage.js (window.P3MIX). Les MP3 ne sont jamais modifiés.
  // Chaîne : source → gain du fichier (volume × correction LUFS) → bus musique (avec ducking) ou bus effets
  //          → volume général (coupure incluse) → limiteur de sécurité → sortie.
  const MIX = window.P3MIX || { general: 0.6, musique: 1, effets: 1, fonduMusique: 1.5, limiteur: { seuil: -10, genou: 6, ratio: 10, attaque: 0.003, relache: 0.25, sortie: 0.85 }, sons: {} };
  const AUD = { v: { g: MIX.general, m: MIX.musique, s: MIX.effets, mute: false }, ctx: null, buf: {}, pret: {}, corr: {}, inst: {}, last: {}, actifs: {}, music: null, musicNom: '' };
  try { const v = JSON.parse(ls.get('d_p3_vol') || 'null'); if (v) Object.assign(AUD.v, v); } catch (_) {}   // préférences du joueur, jamais réinitialisées
  const dB = x => Math.pow(10, (x || 0) / 20);
  const reglage = n => MIX.sons[n] || null;
  const ctx = () => {
    if (AUD.ctx) return AUD.ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    const c = new AC(), L = MIX.limiteur || {};
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = L.seuil ?? -10; lim.knee.value = L.genou ?? 6; lim.ratio.value = L.ratio ?? 10; lim.attack.value = L.attaque ?? 0.003; lim.release.value = L.relache ?? 0.25;
    const sortie = c.createGain(); sortie.gain.value = L.sortie ?? 0.85;             // marge avant saturation
    const general = c.createGain(), busM = c.createGain(), duck = c.createGain(), busS = c.createGain();
    const passeBas = c.createBiquadFilter(), sourdine = c.createGain();      // effet « étouffé » : musique seulement
    passeBas.type = 'lowpass'; passeBas.frequency.value = 20000; passeBas.Q.value = 0.7;
    busM.connect(passeBas).connect(sourdine).connect(duck).connect(general); busS.connect(general); general.connect(lim).connect(sortie).connect(c.destination);
    Object.assign(AUD, { ctx: c, general, busM, duck, busS, passeBas, sourdine, etouffe: false });
    appliquerVol(true);
    return c;
  };
  // le navigateur n'autorise le son qu'après une interaction : on relance le contexte à chaque geste
  const reveil = () => { const c = ctx(); if (c && c.state === 'suspended') c.resume().catch(() => {}); };
  addEventListener('pointerdown', reveil, true);
  const appliquerVol = immediat => {
    if (!AUD.ctx) return;
    const t = AUD.ctx.currentTime, r = (g, v) => immediat ? (g.gain.value = v) : g.gain.setTargetAtTime(v, t, 0.05);
    r(AUD.general, AUD.v.mute ? 0 : AUD.v.g); r(AUD.busM, SUSP >= 1 ? 0 : AUD.v.m); r(AUD.busS, SUSP >= 2 ? 0 : AUD.v.s);
  };
  // suspension temporaire du son du site (cinématiques vidéo) : 0 = rien, 1 = musique, 2 = musique + effets
  let SUSP = 0;
  const suspendre = (niveau, ms = 1200) => {
    SUSP = niveau | 0; const c = ctx(); if (!c) return; const t = c.currentTime, k = Math.max(.01, ms / 3000);
    AUD.busM.gain.setTargetAtTime(SUSP >= 1 ? 0 : AUD.v.m, t, k); AUD.busS.gain.setTargetAtTime(SUSP >= 2 ? 0 : AUD.v.s, t, k);
  };
  const majVol = () => { ls.set('d_p3_vol', JSON.stringify(AUD.v)); appliquerVol(false); };
  const url = S => S.fichier.includes('/') ? S.fichier : 'audio/phase3/' + S.fichier;
  // flux : pistes longues (OST de 30 min…) lues par un élément audio branché sur le même mixage,
  // sans être décodées entièrement en mémoire
  const FLUX = { buf: 'flux' };
  const lecteur = (n, S, boucle) => {
    const c = ctx(); if (!c) return null;
    const el = new Audio(); el.src = url(S); el.preload = 'auto'; el.loop = !!boucle; el.crossOrigin = 'anonymous';
    let src; try { src = c.createMediaElementSource(el); } catch (_) { return null; }
    const g = c.createGain(); g.gain.value = 0; src.connect(g).connect(S.type === 'musique' ? AUD.busM : AUD.busS);
    const p = el.play(); if (p && p.catch) p.catch(() => {});
    return { el, g, arreter: d => { setTimeout(() => { try { el.pause(); el.removeAttribute('src'); el.load(); } catch (_) {} }, d); } };
  };
  const charger = n => {
    const S = reglage(n); if (!S || !S.fichier) return Promise.resolve(null);
    if (S.flux) return Promise.resolve(FLUX);
    if (AUD.buf[n] !== undefined) return AUD.buf[n];
    const c = ctx(); if (!c) return Promise.resolve(null);
    return (AUD.buf[n] = fetch(url(S)).then(r => { if (!r.ok || /text\/html/.test(r.headers.get('content-type') || '')) throw 0; return r.arrayBuffer(); })
      .then(a => new Promise((ok, ko) => c.decodeAudioData(a, ok, ko))).then(buf => { if (S.correction === 'auto') AUD.corr[n] = estimer(buf); return (AUD.pret[n] = buf); }).catch(() => null));
  };
  // correction automatique (fichiers ajoutés plus tard) : sonie estimée sur l'énergie moyenne du fichier,
  // ramenée à la cible de mixage.js, sans jamais dépasser +6 dB
  const estimer = buf => {
    let somme = 0, nb = 0;
    for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i += 4) { somme += d[i] * d[i]; nb++; } }
    const lufs = 10 * Math.log10(somme / Math.max(1, nb) + 1e-12) - 0.691;
    return Math.max(-30, Math.min(6, (MIX.cibleLUFS ?? -16) - lufs));
  };
  const correction = n => { const S = reglage(n); return typeof S.correction === 'number' ? S.correction : (AUD.corr[n] || 0); };
  // arrête toutes les lectures en cours d'un son (aucune instance résiduelle)
  const arreterSon = (n, ms = 80) => { (AUD.inst[n] || new Set()).forEach(h => h.stop(ms)); };
  const precharger = () => { for (const n in MIX.sons) charger(n); };
  // ducking léger : la musique baisse pendant un bruitage important, puis remonte progressivement
  const ducker = (f, sec) => {
    if (!AUD.ctx || !f) return;
    const t = AUD.ctx.currentTime, g = AUD.duck.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(Math.min(g.value, f), t + 0.08);
    g.setValueAtTime(Math.min(g.value, f), t + Math.max(0.1, sec - 0.3));
    g.linearRampToValueAtTime(1, t + sec + 0.6);
  };
  // bruitage : anti-répétition (intervalle), lectures simultanées limitées, jamais avec le son coupé
  const son = (n, o) => {
    o = typeof o === 'number' ? { vol: o } : (o || {});
    const S = reglage(n); if (!S || !S.fichier || AUD.v.mute) return null;
    const c = ctx(); if (!c) return null;
    const now = performance.now();
    if ((AUD.last[n] !== undefined && now - AUD.last[n] < (S.intervalle || 0)) || (AUD.actifs[n] || 0) >= (S.max || 1)) return null;
    if (S.flux) {                                                         // effet long lu en flux
      const L = lecteur(n, S, o.boucle); if (!L) return null;
      AUD.last[n] = now; AUD.actifs[n] = (AUD.actifs[n] || 0) + 1; let fini = false;
      const cible = (S.volume ?? 1) * dB(correction(n)) * (o.vol ?? 1);
      L.g.gain.setTargetAtTime(cible, c.currentTime, o.fondu || 0.02);
      const h = { stop: (ms = 120) => { if (fini) return; fini = true; AUD.actifs[n]--; AUD.inst[n].delete(h); BOUCLES.delete(h); L.g.gain.setTargetAtTime(0, c.currentTime, ms / 3000); L.arreter(ms + 60); } };
      L.el.onended = () => h.stop(10);
      (AUD.inst[n] = AUD.inst[n] || new Set()).add(h); if (o.boucle) BOUCLES.add(h);
      const coupe = o.duree || S.coupure; if (coupe) setTimeout(() => h.stop(900), coupe * 1000);
      if (S.ducking) ducker(S.ducking, Math.min(coupe || 3, 3));
      return h;
    }
    const buf = AUD.pret[n];
    if (!buf) { charger(n); return null; }                                // pas encore décodé : ignoré plutôt que joué en retard
    // canal exclusif (dégâts / soins) : le son précédent du groupe est coupé net, jamais de superposition
    if (S.groupe) { AUD.groupes = AUD.groupes || {}; const pr = AUD.groupes[S.groupe]; if (pr) pr.stop(25); }
    let fini = false;
    AUD.last[n] = now; AUD.actifs[n] = (AUD.actifs[n] || 0) + 1;
    const src = c.createBufferSource(); src.buffer = buf; src.loop = !!o.boucle;
    const g = c.createGain(); g.gain.value = 0;
    const cible = (S.volume ?? 1) * dB(correction(n)) * (o.vol ?? 1);
    src.connect(g).connect(S.type === 'musique' ? AUD.busM : AUD.busS);
    const t = c.currentTime; g.gain.setTargetAtTime(cible, t, o.fondu || 0.004);          // micro-fondu : jamais de clic au démarrage
    src.onended = () => { AUD.actifs[n]--; fini = true; BOUCLES.delete(h); AUD.inst[n].delete(h); };
    src.start(t);
    const h = { stop: (ms = 120) => { if (fini) return; fini = true; const t2 = c.currentTime; g.gain.setTargetAtTime(0, t2, ms / 3000); try { src.stop(t2 + ms / 1000 + 0.05); } catch (_) {} } };
    (AUD.inst[n] = AUD.inst[n] || new Set()).add(h);
    if (S.groupe) AUD.groupes[S.groupe] = h;
    if (o.boucle) BOUCLES.add(h);
    const coupe = o.duree || S.coupure;
    if (coupe) setTimeout(() => h.stop(o.duree ? 150 : 900), coupe * 1000);
    if (S.ducking) ducker(S.ducking, Math.min(buf.duration, 3));
    return h;
  };
  // musique étouffée (répliques de Nass en combat) : passe-bas + baisse de volume, sur la musique seule
  const etouffer = on => {
    if (!AUD.ctx || AUD.etouffe === on) return;
    AUD.etouffe = on;
    const E = MIX.etouffe || { frequence: 600, volume: 0.30, entree: 0.25, sortie: 0.3 }, t = AUD.ctx.currentTime, d = on ? E.entree : E.sortie;
    const f = AUD.passeBas.frequency, g = AUD.sourdine.gain;
    f.cancelScheduledValues(t); f.setValueAtTime(f.value, t); f.exponentialRampToValueAtTime(on ? E.frequence : 20000, t + d);
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(on ? E.volume : 1, t + d);
  };
  // musique : une seule audible à la fois. La précédente s'éteint complètement (fondu) avant que la suivante démarre.
  // niveau = fraction du volume prévu. boucle: false dans mixage.js = jouée une fois (défaite, victoire).
  // croise = true : fondu enchaîné (Phase IV) — l'ancienne descend pendant que la nouvelle monte, sur la même durée,
  // rampes linéaires complémentaires (aucun pic) ; l'ancienne est arrêtée à la fin de son fondu.
  const musique = (n, ms, niveau = 1, croise = false) => {
    ms = ms ?? MIX.fonduMusique * 1000;
    const c = ctx(); if (!c) return;
    if (AUD.musicNom === n && (AUD.music || !n)) { if (AUD.music && AUD.music.niv !== niveau) { AUD.music.niv = niveau; AUD.music.g.gain.setTargetAtTime(AUD.music.cible * niveau, c.currentTime, ms / 3000); } return; }
    if (croise) return enchainer(n, ms, niveau);
    const old = AUD.music; AUD.music = null; AUD.musicNom = n;
    // fondu de sortie : réglage propre à la musique sortante s'il existe (mixage.js), sinon comportement habituel
    const sortie = old ? (old.sortie ?? Math.min(ms, 900)) : 0;
    if (old) { old.g.gain.cancelScheduledValues(c.currentTime); old.g.gain.setValueAtTime(old.g.gain.value, c.currentTime); old.g.gain.linearRampToValueAtTime(0, c.currentTime + sortie / 1000); try { old.src.stop(c.currentTime + sortie / 1000 + 0.02); } catch (_) {} }
    const S = reglage(n); if (!n || !S || !S.fichier) return;
    const jeton = (AUD.jetonMusique = (AUD.jetonMusique || 0) + 1);
    Promise.all([charger(n), new Promise(r => setTimeout(r, sortie))]).then(([buf]) => {
      if (!buf || AUD.musicNom !== n || AUD.music || jeton !== AUD.jetonMusique) return;
      const src = c.createBufferSource(); src.buffer = buf; src.loop = S.boucle !== false;
      const g = c.createGain(); g.gain.value = 0; src.connect(g).connect(AUD.busM);
      const cible = (S.volume ?? 1) * dB(correction(n));
      const m = AUD.music = { src, g, cible, niv: niveau, sortie: S.fonduSortie != null ? S.fonduSortie * 1000 : undefined };
      src.onended = () => { if (AUD.music === m) AUD.music = null; };
      const entree = S.fonduEntree != null ? S.fonduEntree * 1000 : ms;   // fondu d'entrée propre à la musique (mixage.js)
      src.start();
      if (S.fonduEntree != null) { g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(cible * niveau, c.currentTime + entree / 1000); }   // montée progressive, sans attaque
      else g.gain.setTargetAtTime(cible * niveau, c.currentTime, Math.max(0.01, entree / 3000));
    });
  };
  const enchainer = (n, ms, niveau) => {
    const c = AUD.ctx, t = c.currentTime, d = ms / 1000;
    const old = AUD.music; AUD.music = null; AUD.musicNom = n;
    const jeton = (AUD.jetonMusique = (AUD.jetonMusique || 0) + 1);
    if (old) { const g = old.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + d); if (old.L) old.L.arreter(d * 1000 + 80); else try { old.src.stop(t + d + 0.05); } catch (_) {} }
    const S = reglage(n); if (!n || !S || !S.fichier) return;
    if (S.flux) {                                                          // OST longue : lue en flux
      const L = lecteur(n, S, S.boucle !== false); if (!L) return;
      const cible = (S.volume ?? 1) * dB(correction(n));
      const m = AUD.music = { L, g: L.g, cible, niv: niveau, src: { stop: w => L.arreter(Math.max(0, ((w || 0) - AUD.ctx.currentTime) * 1000)) } };
      L.el.onended = () => { if (AUD.music === m) AUD.music = null; };
      L.g.gain.setValueAtTime(0, t); L.g.gain.linearRampToValueAtTime(cible * niveau, t + d);
      return;
    }
    Promise.resolve(charger(n)).then(buf => {
      if (!buf || AUD.musicNom !== n || AUD.music || jeton !== AUD.jetonMusique) return;
      const t2 = c.currentTime, reste = old ? Math.max(0.3, d - (t2 - t)) : d;   // la montée finit avec la descente de l'ancienne
      const src = c.createBufferSource(); src.buffer = buf; src.loop = S.boucle !== false;
      const g = c.createGain(); g.gain.setValueAtTime(0, t2); src.connect(g).connect(AUD.busM);
      const cible = (S.volume ?? 1) * dB(correction(n));
      const m = AUD.music = { src, g, cible, niv: niveau, sortie: S.fonduSortie != null ? S.fonduSortie * 1000 : undefined };
      src.onended = () => { if (AUD.music === m) AUD.music = null; };
      src.start(t2); g.gain.linearRampToValueAtTime(cible * niveau, t2 + reste);
    });
  };
  // panneau de réglage (molette générale, musique, effets, coupure) : agit sur tous les sons du protocole
  const panneauSon = hote => {
    const old = hote.querySelector('.vol'); if (old) { old.remove(); return; }
    const v = el('div', 'vol');
    const sl = (k, l) => `<label>${l}<input type="range" min="0" max="1" step="0.05" value="${AUD.v[k]}" data-k="${k}"></label>`;
    v.innerHTML = sl('g', 'Général') + sl('m', 'Musique') + sl('s', 'Effets') + `<label>Couper<input type="checkbox" data-k="mute"${AUD.v.mute ? ' checked' : ''}></label>`
      + `<label>Glitchs<select data-k="fx"><option value="normal">normaux</option><option value="reduit">réduits</option><option value="off">désactivés</option></select></label>`;
    v.querySelector('select').value = FX;
    v.oninput = e => { const k = e.target.dataset.k; if (!k) return;
      if (k === 'fx') { FX = e.target.value; ls.set('d_p3_fx', FX); return; } AUD.v[k] = k === 'mute' ? e.target.checked : +e.target.value; majVol(); if (k === 'mute' && AUD.v.mute) arreterBoucles(); };
    hote.style.position = hote.style.position || 'relative'; hote.appendChild(v);
  };
  const BOUCLES = new Set();
  const arreterBoucles = () => { BOUCLES.forEach(h => h.stop(80)); BOUCLES.clear(); };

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
    const dim = el('div', 'p3l p3-dim cine'), w = el('div', 'p3l p3cmd cine');
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Protocole ANCRAGE');
    w.innerHTML = `<div class="tb"><b>D:\\SYSTEM\\cmd.exe</b> — PROTOCOLE ANCRAGE<span>LATVERIA_OS</span><button type="button" class="bson" aria-label="réglages du son">♪ son</button></div><pre aria-live="off"></pre><div class="pg"><span>ANCRAGE</span><i><em></em></i><b>0 %</b></div>`;
    const L = couche(); L.root.append(dim, w);
    const pre = w.querySelector('pre'), cur = el('span', 'cur');
    pre.appendChild(cur);
    CMD = { host: L.host, w, dim, pre, cur, n: 0, pg: w.querySelector('.pg em'), pgt: w.querySelector('.pg b') };
    w.querySelector('.bson').onclick = () => panneauSon(w);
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

  /* ======================= DÉROULÉ, ANNULATION, SERVEUR ======================= */
  // Une seule séquence tourne à la fois dans un onglet. Arrêter la séquence (autre onglet,
  // fin) incrémente FLOW : toute attente de l'ancienne séquence lève ABORT.
  const ABORT = { abort: true };
  let FLOW = 0, ETAT = null, ACTIF = false;
  // RELECTURE : séquence rejouée après la réussite, entièrement locale. Aucun appel au serveur :
  // ni fragment, ni checkpoint, ni document, ni matricule ne peuvent être modifiés.
  let REPLAY = false, ETAT_REEL = null;
  const simuler = (action, x) => {
    x = x || {}; const E = ETAT, ok = extra => ({ ok: true, st: 200, p3: E, ...(extra || {}) });
    if (action === 'etape') { if (x.e === E.e) { if ((x.i | 0) > E.i) E.i = x.i | 0; } else Object.assign(E, { e: x.e, i: x.i | 0 }); return ok(); }
    if (action === 'debut') { const p = E.pertes | 0; E.pertes = p + 1; if (x.facile && p >= window.P3E.CFG.facile.apresEchecs) E.facile = true;
      return ok({ phase: E.cp + 1, seed: Math.floor(Math.random() * 4294967296), jeton: 'relecture', facile: !!E.facile, pertes: p }); }
    if (action === 'fin') { E.cp++; E.pertes = 0; if (E.cp >= 5) Object.assign(E, { e: 'VICTORY_SEQUENCE', i: 0, cm: false }); return ok({ phase: E.cp }); }
    if (action === 'contremesure') { E.cm = true; E.i = 0; return ok(); }
    return ok({ relecture: true });
  };
  const att = async ms => { const id = FLOW; await wait(ms); if (id !== FLOW) throw ABORT; };
  const verifier = id => { if (id !== FLOW) throw ABORT; };

  const appel = async (action, extra) => {
    if (REPLAY) { await wait(20); return simuler(action, extra); }
    let r;
    try { r = await T().api('p3', { action, badge: T().badge(), ...(extra || {}) }); } catch (_) { r = { st: 0 }; }
    if (r.badge) T().saveBadge(r.badge);
    if (r.p3) { ETAT = r.p3; majCode(); }
    return r;
  };
  // appel répété jusqu'à une réponse du serveur (coupure réseau : nouvelle tentative)
  const appelSur = async (action, extra) => {
    for (let n = 0; ; n++) {
      const r = await appel(action, extra);
      if (r.st && r.st !== 429 && r.st < 500) { reseau(false); return r; }
      reseau(true); await att(Math.min(8000, 800 * 2 ** n));
    }
  };
  // étapes enregistrées dans l'ordre, une à la fois
  let FILE = Promise.resolve();
  const etape = (e, i) => (FILE = FILE.catch(() => {}).then(() => envoyer(e, i)));
  const envoyer = async (e, i) => {
    for (let n = 0; ; n++) {
      const r = await appel('etape', { e, i });
      if (r.ok) { reseau(false); return r; }
      if (r.attente) { reseau(false); await att(r.attente + 250); continue; }
      if (r.st && r.st !== 429 && r.st < 500) { reseau(false); return r; }
      reseau(true); await att(Math.min(8000, 800 * 2 ** n));
    }
  };

  /* ======================= VERROUILLAGE DU TERMINAL ======================= */
  const VER = { block: null, code: null, net: null, inertes: [] };
  const verrouiller = () => {
    const h = document.documentElement;
    h.classList.add('p3-lock'); if (!REPLAY) ls.set('d_p3_lock', '1');
    if (REPLAY && !VER.quit) {
      VER.quit = el('button', 'p3l p3-quit', 'QUITTER LA RELECTURE'); VER.quit.type = 'button';
      VER.quit.onclick = quitterRelecture; document.body.appendChild(VER.quit);
    }
    if (!VER.block) {
      VER.block = el('div', 'p3l p3-block cine'); VER.block.setAttribute('aria-hidden', 'true');
      ['pointerdown', 'click', 'wheel', 'touchmove', 'contextmenu'].forEach(t => VER.block.addEventListener(t, e => { e.preventDefault(); e.stopPropagation(); }, { passive: false }));
      document.body.appendChild(VER.block);
    }
    // tout le terminal en arrière-plan devient inerte (ni clic, ni focus clavier)
    for (const n of document.body.children) if (!n.classList.contains('p3h') && !n.classList.contains('p3l') && n.tagName !== 'SCRIPT' && !n.inert) { n.inert = true; VER.inertes.push(n); }
    majCode();
    window.P3K = clavier;
    h.classList.remove('p3-boot');
  };
  const deverrouiller = () => {
    const h = document.documentElement;
    h.classList.remove('p3-lock', 'p3-boot'); if (!REPLAY) ls.del('d_p3_lock');
    if (VER.quit) { VER.quit.remove(); VER.quit = null; }
    if (VER.block) { VER.block.remove(); VER.block = null; }
    if (VER.code) { VER.code.remove(); VER.code = null; }
    reseau(false);
    VER.inertes.forEach(n => { n.inert = false; }); VER.inertes = [];
    window.P3K = null; ACTIF = false;
  };
  const majCode = () => {
    if (!document.documentElement.classList.contains('p3-lock')) return;
    if (!VER.code) { VER.code = el('div', 'p3l p3-code'); document.body.appendChild(VER.code); }
    VER.code.textContent = ETAT && ETAT.code ? 'SESSION ' + ETAT.code : '';
    VER.code.title = 'Code à communiquer à l’organisateur en cas de blocage';
  };
  const reseau = on => {
    if (on && !VER.net) { VER.net = el('div', 'p3l p3-net', 'LIAISON INSTABLE — NOUVELLE TENTATIVE…'); document.body.appendChild(VER.net); }
    else if (!on && VER.net) { VER.net.remove(); VER.net = null; }
  };

  /* ======================= PLUSIEURS ONGLETS ======================= */
  const ID = Math.random().toString(36).slice(2);
  let BC = null; try { BC = new BroadcastChannel('d_p3'); } catch (_) {}
  const diffuser = k => { try { BC && BC.postMessage({ k, id: ID }); } catch (_) {} };
  let reponseMoi = null;
  if (BC) BC.onmessage = ev => {
    const m = ev.data || {}; if (m.id === ID || REPLAY) return;
    if (m.k === 'qui' && ACTIF) diffuser('moi');
    else if (m.k === 'moi' && reponseMoi) reponseMoi();
    else if (m.k === 'prise') { if (ACTIF || document.documentElement.classList.contains('p3-lock') || window.DTERM) { arreter(); verrouiller(); passif(); } }
    else if (m.k === 'fin' && !ACTIF && document.documentElement.classList.contains('p3-lock')) location.reload();
  };
  // sans BroadcastChannel : le stockage local sert de signal entre onglets
  addEventListener('storage', e => {
    if (e.key !== 'd_p3_lock') return;
    if (e.newValue === '1' && !ACTIF && window.DTERM && !document.documentElement.classList.contains('p3-lock')) { verrouiller(); passif(); }
    else if (!e.newValue && !ACTIF && document.documentElement.classList.contains('p3-lock')) location.reload();
  });
  const autreOngletActif = () => new Promise(r => { if (!BC) return r(false); const t = setTimeout(() => { reponseMoi = null; r(false); }, 450); reponseMoi = () => { clearTimeout(t); reponseMoi = null; r(true); }; diffuser('qui'); });
  let PAS = null;
  const passif = () => {
    if (PAS) return;
    const L = couche(); PAS = L.host;
    const o = el('div', 'p3l p3pas cine', '<h3>PROTOCOLE ANCRAGE EN COURS</h3><p>La séquence se déroule dans un autre onglet du terminal. Ce terminal reste verrouillé jusqu’à la restauration de l’autorité.</p>');
    const b = el('button', 'p3btn rouge', 'CONTINUER DANS CET ONGLET'); b.type = 'button'; o.appendChild(b); L.root.appendChild(o);
    b.onclick = async () => { b.disabled = true; PAS.remove(); PAS = null; const r = await appelSur('etat'); if (r.p3 && r.p3.verrou) executer(); else if (r.ok) fin(r); };
  };
  const arreter = () => { FLOW++; ACTIF = false; fermerTout(); };

  /* ======================= GLITCHS VISUELS ======================= */
  // Système centralisé : glitch(preset, cibles, options). Cibles : 'cmd', 'canal', 'jeu', 'fond'
  // (terminal en arrière-plan) ou 'ecran' (tout à la fois). Chaque son de glitch passe par glitchSon(),
  // qui déclenche toujours l'effet visuel en même temps.
  // Effets : tearing (bandes décalées), segments désalignés, RGB, secousse, lignes parasites, corruption locale.
  const GLX_PRESETS = {
    leger:    { duree: 120, bandes: 2, amp: 8,  rgb: false, secousse: 0, lignes: 1, corruption: 1 },
    moyen:    { duree: 200, bandes: 4, amp: 16, rgb: true,  secousse: 3, lignes: 2, corruption: 2 },
    critique: { duree: 300, bandes: 7, amp: 30, rgb: true,  secousse: 7, lignes: 4, corruption: 5 },
  };
  // option d'accessibilité (panneau ♪ son) : normaux, réduits ou désactivés
  const FX_NIVEAUX = { normal: 1, reduit: 0.4, off: 0 };
  let FX = ls.get('d_p3_fx') || (reduce ? 'reduit' : 'normal');
  const BRUIT = '█▓▒░#%@&$/\\<>¦±§';
  const alea = (a, b) => a + Math.random() * (b - a);
  const plusieurs = (n, f) => { for (let k = 0; k < n; k++) f(k); };
  const dechirer = (elm, p, f) => {
    if (!elm || !elm.isConnected) return;
    const parent = elm.parentNode, r = elm.getBoundingClientRect(); if (!r.height) return;
    const clones = [];
    plusieurs(Math.max(1, Math.round(p.bandes * f)), () => {
      const h = alea(6, Math.max(10, r.height * 0.14)), top = alea(0, r.height - h);
      const c = elm.cloneNode(true); c.classList.add('glx'); c.classList.remove('shake', 'glitch'); c.removeAttribute('role'); c.setAttribute('aria-hidden', 'true'); c.inert = true;
      c.style.clipPath = `inset(${top}px 0 ${Math.max(0, r.height - top - h)}px 0)`;
      c.style.translate = `${(Math.random() < 0.5 ? -1 : 1) * p.amp * f * alea(0.35, 1)}px 0`;
      if (p.rgb && Math.random() < 0.6) c.classList.add('rgb');
      parent.insertBefore(c, elm.nextSibling);
      // le clone garde la position de défilement de l'original
      const src = elm.querySelectorAll('pre,.hist'), dst = c.querySelectorAll('pre,.hist');
      src.forEach((s, k) => { if (dst[k]) dst[k].scrollTop = s.scrollTop; });
      clones.push(c);
    });
    // à mi-parcours, les segments sautent encore une fois (perte de synchronisation)
    setTimeout(() => clones.forEach(c => { c.style.translate = `${(Math.random() < 0.5 ? -1 : 1) * p.amp * f * alea(0.2, 0.8)}px 0`; }), p.duree * 0.5);
    setTimeout(() => clones.forEach(c => c.remove()), p.duree);
  };
  const secouer = (elm, p, f) => {
    if (!elm || !p.secousse || !f) return;
    const pas = Math.max(2, Math.round(p.duree / 45));
    plusieurs(pas, k => setTimeout(() => { elm.style.translate = k === pas - 1 ? '' : `${alea(-1, 1) * p.secousse * f}px ${alea(-1, 1) * p.secousse * f * 0.4}px`; }, k * 45));
  };
  const lignesParasites = (p, f) => {
    plusieurs(Math.round(p.lignes * f), () => {
      const b = el('div', 'p3l p3-gbar'); b.style.top = alea(3, 95) + 'vh'; b.style.height = alea(2, 9) + 'px';
      b.style.translate = `${alea(-40, 40)}px 0`; document.body.appendChild(b); setTimeout(() => b.remove(), p.duree * alea(0.5, 1));
    });
  };
  // caractères altérés et morceaux de texte qui sautent, uniquement sur du texte déjà affiché
  const corrompre = (elems, p, f) => {
    const n = Math.round(p.corruption * f); if (!n || !elems.length) return;
    plusieurs(n, () => {
      const e = elems[Math.floor(Math.random() * elems.length)]; if (!e || e.dataset.glx) return;
      const t = e.textContent; if (!t || t.length < 4) return;
      e.dataset.glx = '1';
      const a = Math.floor(Math.random() * t.length), l = Math.min(t.length - a, 2 + Math.floor(Math.random() * 6));
      e.textContent = t.slice(0, a) + Array.from({ length: l }, () => BRUIT[Math.floor(Math.random() * BRUIT.length)]).join('') + t.slice(a + l);
      e.style.translate = `${alea(-6, 6) * f}px 0`;
      setTimeout(() => { e.textContent = t; e.style.translate = ''; delete e.dataset.glx; }, p.duree * alea(0.6, 1));
    });
  };
  const fond = (p, f) => {
    const m = document.querySelector('main'); if (!m) return;
    const pas = Math.max(2, Math.round(p.duree / 50));
    plusieurs(pas, k => setTimeout(() => { m.style.translate = k === pas - 1 ? '' : `${alea(-1, 1) * p.amp * f * 0.5}px 0`; m.style.clipPath = k === pas - 1 || Math.random() < 0.5 ? '' : `inset(${alea(0, 60)}% 0 ${alea(0, 30)}% 0)`; }, k * 50));
  };
  const glitch = (preset, cibles, o) => {
    const f = FX_NIVEAUX[FX] ?? 1; if (!f) return;
    const p = { ...GLX_PRESETS[preset || 'moyen'], ...(o || {}) };
    let c = cibles || ['auto'];
    if (c.includes('ecran')) c = ['cmd', 'canal', 'jeu', 'fond'];
    if (c.includes('auto')) c = CANAUX.size ? ['canal'] : G.o ? ['jeu'] : ['cmd'];
    if (c.includes('cmd') && CMD) { dechirer(CMD.w, p, f); secouer(CMD.w, p, f); corrompre([...CMD.pre.querySelectorAll(':scope>span:not(.cur):not(.dmsg)')].slice(-40), p, f); }
    if (c.includes('canal')) CANAUX.forEach(h => { const w = h.shadowRoot && h.shadowRoot.querySelector('.p3com:not(.glx)'); if (!w) return; dechirer(w, p, f); secouer(w, p, f); const ps = [...w.querySelectorAll('.msg p')]; corrompre(ps.slice(0, -1), p, f); });
    if (c.includes('jeu') && G.o) {
      G.gl = { fin: performance.now() + p.duree, p, f }; secouer(G.o.querySelector('.gw'), p, f);
      if (!G.run && G.sim) { const k = () => { if (!G.o || !G.sim) return; rendu(); if (performance.now() < G.gl.fin) requestAnimationFrame(k); }; requestAnimationFrame(k); }
    }
    if (c.includes('fond')) fond(p, f);
    lignesParasites(p, f);
  };
  const glitchSon = (preset, cibles, o) => { son('glitch', preset === 'leger' ? 0.6 : 1); glitch(preset, cibles, o); };

  /* ======================= ÉCRITURE DES RÉPLIQUES ======================= */
  // Animation unique pour Nass et D. (canal, canal de secours, dialogue final) :
  // nom et barre immédiats, 300 ms de pause, texte caractère par caractère avec curseur,
  // pauses naturelles après la ponctuation, défilement automatique.
  // Interactions (ctl) : un clic pendant l'écriture affiche la réplique entière ; un clic sur une
  // réplique complète passe à la suivante. Un clic n'est consommé qu'une fois (jamais les deux).
  const ECR = { avant: 300, car: 30, virgule: 170, point: 340, suspension: 480 };
  // attente interruptible : renvoie true si un clic (consommé) ou « passer » l'a écourtée ; respecte la pause
  const patiente = async (ms, ctl) => {
    let t = 0;
    while (t < ms || (ctl && ctl.pause)) {
      if (ctl && ctl.passer) return true;
      if (ctl && ctl.clic && !ctl.pause) { ctl.clic = false; return true; }
      await att(30); if (!ctl || !ctl.pause) t += 30;
    }
    return false;
  };
  const ecrire = async (cible, texte, defiler, ctl, voix) => {
    ctl = ctl || {};
    let bab = null;
    const complet = () => { if (bab) { bab.stop(150); bab = null; } cible.textContent = texte; defiler(); };
    if (reduce || ctl.passer) { complet(); if (voix && !ctl.passer) son('voix', { duree: 0.6 }); return; }
    const txt = document.createTextNode(''), cur = el('span', 'tw'); cur.setAttribute('aria-hidden', 'true');
    cible.textContent = ''; cible.append(txt, cur); defiler();
    if (await patiente(ECR.avant, ctl)) return complet();
    try {
      for (let k = 0; k < texte.length; k++) {
        while (ctl.pause) { if (bab) { bab.stop(80); bab = null; } await att(60); }
        if (ctl.passer) return complet();
        if (ctl.clic) { ctl.clic = false; return complet(); }
        if (voix && !bab) bab = son('voix', { boucle: true, fondu: 0.02 });
        const ch = texte[k], suiv = texte[k + 1] || '';
        txt.data += ch; defiler();
        let d = ECR.car;
        if (ch === '…' || (ch === '.' && texte[k - 1] === '.' && suiv !== '.')) d = ECR.suspension;
        else if (/[.!?;:]/.test(ch) && !/[.!?]/.test(suiv)) d = ECR.point;
        else if (ch === ',') d = ECR.virgule;
        await att(d);
      }
    } finally { if (bab) { bab.stop(150); bab = null; } if (cur.isConnected) cur.remove(); }
  };
  const lecture = (l) => l.q === 'C' || l.q === 'O' ? 650 : 1100 + l.t.length * 38;

  /* ======================= CANAL DE COMMUNICATION ======================= */
  // depart : index du premier message à diffuser (les précédents sont déjà affichés).
  // suivi(k) : appelé quand k messages ont été diffusés (PASSER LE DIALOGUE : suivi(total)).
  const NOMS = { N: 'NASS', D: 'D.' };
  const canal = (lignes, opt = {}) => new Promise((fin, echoue) => {
    const w = el('div', 'p3l p3com cine' + (opt.vert ? ' vert' : ''));
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Canal de communication');
    w.innerHTML = `<div class="ct"><i aria-hidden="true"></i><span>${esc(opt.titre || 'CANAL DE COMMUNICATION — NON AUTORISÉ')}</span><span class="sp"><button type="button" class="pz">❚❚ pause</button><button type="button" class="skip">PASSER LE DIALOGUE »</button></span></div><div class="hist" aria-live="polite"></div><div class="hint">Cliquez pour accélérer le dialogue.</div>`;
    if (opt.z) w.style.zIndex = opt.z;
    const L = couche(); L.root.appendChild(w); CANAUX.add(L.host);
    const hist = w.querySelector('.hist'), bpz = w.querySelector('.pz'), bsk = w.querySelector('.skip');
    const ctl = { clic: false, passer: false, pause: false };
    bpz.onclick = () => { ctl.pause = !ctl.pause; bpz.textContent = ctl.pause ? '▶ reprendre' : '❚❚ pause'; };
    bsk.onclick = () => { ctl.passer = true; ctl.pause = false; bsk.disabled = true; };
    w.addEventListener('click', e => { if (e.target.closest('button')) return; ctl.clic = true; });
    let n = 0;
    const bulle = l => { const m = el('div', 'msg ' + l.q); m.innerHTML = (NOMS[l.q] ? `<b>${NOMS[l.q]}</b>` : '') + '<p></p>'; hist.appendChild(m); n++; return m.querySelector('p'); };
    const depart = opt.depart || 0;
    for (let k = 0; k < depart && k < lignes.length; k++) bulle(lignes[k]).textContent = lignes[k].t;
    hist.scrollTop = hist.scrollHeight;
    if (opt.onOuvert) opt.onOuvert(w);
    (async () => {
      for (let i = depart; i < lignes.length && !ctl.passer; i++) {
        const l = lignes[i], p = bulle(l);
        if (opt.onLigne) opt.onLigne(l, w);
        await ecrire(p, l.t, () => { hist.scrollTop = hist.scrollHeight; }, ctl, l.q === 'N' || l.q === 'D');
        hist.scrollTop = hist.scrollHeight;
        if (ctl.passer) break;
        if (/INTERRUPTION DU SIGNAL/.test(l.t)) {
          glitchSon('critique', ['ecran']); w.classList.add('glitch');
          const t0 = performance.now();
          while (performance.now() - t0 < 2800 && !ctl.passer) { if (await patiente(700, ctl)) break; glitch('moyen', ['canal']); }
          w.classList.remove('glitch'); if (opt.suivi) opt.suivi(i + 1); continue;
        }
        if (/TENTATIVE DE FERMETURE/.test(l.t)) { glitchSon('moyen', ['canal', 'cmd']); if (!reduce) { w.classList.add('glitch'); setTimeout(() => w.classList.remove('glitch'), 520); } }
        if (await patiente(lecture(l), ctl) && ctl.passer) break;
        if (opt.suivi) opt.suivi(i + 1);
      }
      // PASSER LE DIALOGUE : toute la conversation est inscrite dans l'historique, puis la séquence continue
      if (ctl.passer) {
        while (n < lignes.length) { const k = n; bulle(lignes[k]).textContent = lignes[k].t; }
        hist.scrollTop = hist.scrollHeight;
        if (opt.suivi) opt.suivi(lignes.length);
        await att(250);
      } else await att(400);
      if (opt.onFin) opt.onFin();
      glitchSon('critique', ['canal', 'cmd']);
      if (!reduce) { w.classList.add('glitch'); await att(480); }
      L.host.remove(); CANAUX.delete(L.host); fin(null);
    })().catch(e => { L.host.remove(); CANAUX.delete(L.host); echoue(e); });
  });
  const CANAUX = new Set();

  /* ======================= ÉTAPES NARRATIVES ======================= */
  const assurerCmd = rougeMode => {
    if (!CMD) ouvrirCmd();
    if (rougeMode) { rouge(true); CMD.w.classList.add('rouge'); }
    return CMD;
  };
  // ANCHOR_INITIALIZATION : démarrage (~10 s, ~200 lignes)
  let BOOT_SON = null;
  const initialisation = async () => {
    assurerCmd(false); progres(0);
    musique('', 1200);
    await Promise.race([charger('boot'), att(1500)]);
    BOOT_SON = son('boot', { fondu: 0.15 });
    const total = 200; let bi = 0;
    for (let k = 0; k < total; k++) {
      const imp = bi < BOOT.length && k >= Math.floor(bi * total / BOOT.length);
      ligne(imp ? BOOT[bi++] : deco(), imp ? '' : (Math.random() < .25 ? 'm' : ''));
      progres(Math.min(87, (k + 1) / total * 87));
      if (k % 4 === 0) await att(reduce ? 40 : 200);
    }
    progres(87); ligne('[ANCHOR] Dimensional lock at 87 % ...');
    await att(1700);
  };
  // NASS_INTRUSION : intrusion (~20 s), puis « OVERRIDE SUSPENDU ».
  // L'alarme ne sonne qu'une fois, aux premières erreurs critiques, 7 s au plus (mixage.js : coupure).
  const intrusion = async () => {
    assurerCmd(false); progres(87);
    if (BOOT_SON) { BOOT_SON.stop(1500); BOOT_SON = null; }
    musique('', 800);
    son('warning'); rouge(true); CMD.w.classList.add('rouge'); glitchSon('moyen', ['cmd', 'fond']);
    let ai = 0, alarme = false;
    for (let k = 0; k < 170; k++) {
      const niv = k < 40 ? 1 : k < 100 ? 2 : 3;
      if (ai < ATTAQUE.length && k >= Math.floor(ai * 160 / ATTAQUE.length)) {
        const [cl, t] = ATTAQUE[ai++]; ligne(t, cl);
        if (cl === 'c') { if (!alarme) { alarme = true; son('alarm'); } glitchSon('critique', ['cmd', 'fond']); }
        else if (cl === 'e') glitch('leger', ['cmd']);
        else if (cl === 'w') son('warning');
      } else { const [cl, t] = defense(niv); ligne(t, cl); if (cl === 'e' && Math.random() < 0.12) glitch('leger', ['cmd']); }
      progres(87 - Math.random() * 4 * (niv - 1));
      if (k % 3 === 0) await att(Math.max(40, 230 - niv * 50));
      if (Math.random() < .05 * niv) barre();
    }
    for (const [cl, t] of FINAUTH) { ligne(t, cl); if (cl === 'c') glitchSon('critique', ['cmd', 'fond']); else if (cl === 'e') glitch('leger', ['cmd']); await att(reduce ? 120 : 620); }
    progres(0);
    const big = el('div', 'big', '<b>OVERRIDE SUSPENDU</b><small>SYSTEM CONTROL COMPROMISED</small>');
    CMD.w.appendChild(big); glitchSon('critique', ['ecran']);
    try { await att(3200); } finally { big.remove(); }
  };
  // COMMUNICATION : canal Nass / D. L'alarme s'arrête net à l'ouverture de la fenêtre ;
  // l'OST de confrontation (dialogue.mp3, si fournie) entre en fondu, puis sort en fondu d'1 s.
  const communication = async depart => {
    arreterSon('alarm', 40);
    assurerCmd(true); progres(0);
    if (depart > 0) ligne('[RECOVERY] Signal intercepté — reprise du canal...', 'w');
    const bruit = setInterval(() => { const [cl, t] = defense(3); ligne(t, cl); }, 1300);
    try {
      await canal(window.P3D.canal, {
        depart,
        onOuvert: () => { arreterSon('alarm', 40); musique('confrontation', 1500); glitchSon('moyen', ['canal', 'cmd']); },
        onLigne: l => { if (l.q === 'C') glitchSon('moyen', ['canal', 'cmd']); else if (l.q === 'N' && Math.random() < 0.2) glitch('leger', ['canal']); },
        onFin: () => musique('', 1000),
        suivi: k => etape('COMMUNICATION', k),
      });
    } finally { clearInterval(bruit); musique('', 1000); }
  };
  // AUXILIARY_CHANNEL : canal de secours, message de D., lancement du protocole de reprise
  const secours = async frais => {
    arreterSon('alarm', 40);
    assurerCmd(true); progres(0); musique('', 1000);
    if (frais) await att(2600);
    glitchSon('moyen', ['cmd']);
    for (const t of ['[RECOVERY] Attempting auxiliary connection...', '[RECOVERY] Connection established.', '[RECOVERY] Secondary authority detected.', '[RECOVERY] Emergency protocol available.']) { ligne(t, 'g'); await att(900); }
    ligne('');
    CMD.cur.style.visibility = 'hidden';
    const ctl = { clic: false, passer: false, pause: false };
    const indice = el('div', 'hint cmdh', 'Cliquez pour accélérer le dialogue.'); CMD.w.appendChild(indice);
    const clic = e => { if (!e.target.closest('button')) ctl.clic = true; };
    CMD.w.addEventListener('click', clic);
    try {
      for (const t of window.P3D.secours) {
        const m = el('span', 'dmsg', '<b>D.</b><span></span>'); CMD.pre.insertBefore(m, CMD.cur); CMD.n++;
        await ecrire(m.querySelector('span'), t, () => { CMD.pre.scrollTop = CMD.pre.scrollHeight; }, ctl, true);
        await patiente(1100 + t.length * 38, ctl);
      }
    } finally { CMD.w.removeEventListener('click', clic); indice.remove(); }
    CMD.cur.style.visibility = '';
    for (let k = 0; k < 6; k++) ligne('');
    const id = FLOW;
    await new Promise(r => { const b = el('button', 'p3btn act', 'LANCER LE PROTOCOLE DE REPRISE'); b.type = 'button'; CMD.w.appendChild(b); b.focus(); b.onclick = () => { b.remove(); r(); }; });
    verifier(id);
  };

  /* ======================= COMBAT ======================= */
  const G = {};
  const CTX = { faits: {}, dernier: 0, echecs: {}, intro: {} };
  const ROMN = n => ROM[n - 1];
  const construireJeu = () => {
    if (G.o) return;
    const o = el('div', 'p3l p3g cine');
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Protocole de reprise');
    o.innerHTML = `<div class="gw">
<div class="gh"><div class="nm"><b>NASS</b><small>CONTRÔLE ADVERSE</small></div><div class="ctl"><i><em style="width:100%"></em></i><span>100 %</span></div>
<div class="tools"><button type="button" class="bson" aria-label="réglages du son">♪ son</button><button type="button" class="bpz">❚❚ pause</button></div></div>
<div class="ar" style="--larg:${BOSS.largeur}%;--pieds:${BOSS.pieds}%"><canvas width="900" height="520" aria-label="arène du protocole de reprise"></canvas><div class="boss"><img src="${BOSS.image}" alt="Nass" draggable="false"></div><div class="nbul" aria-live="polite"><b>NASS</b><p></p></div></div>
<div class="gf"><div class="hp"><small>INTÉGRITÉ</small><i><em style="width:100%"></em></i><b>100/100</b></div>
<div class="st"><small>BOUCLIER (E)</small><b class="sh ok">PRÊT</b></div>
<div class="obj"><small>OBJECTIF</small><span class="ob"></span></div></div></div>`;
    const L = couche(); L.root.appendChild(o); G.host = L.host;
    G.o = o; G.cv = o.querySelector('canvas'); G.cx = G.cv.getContext('2d'); G.ar = o.querySelector('.ar'); G.side = o.querySelector('.nbul'); G.boss = o.querySelector('.boss');
    G.q = s => o.querySelector(s); G.fx = { pop: [], flash: 0, soins: [] };
    // cliquer sur la réplique termine instantanément son écriture
    G.nctl = { clic: false, passer: false, pause: false };
    G.side.addEventListener('click', () => { G.nctl.clic = true; });
    const taille = () => {
      if (!G.o) return;
      const r = o.querySelector('.gw').getBoundingClientRect();
      const libre = innerHeight * 0.97 - (r.height - G.ar.getBoundingClientRect().height) - 6;
      const w = Math.min(r.width - 24, libre * 900 / 520);
      G.ar.style.width = Math.max(280, w) + 'px'; G.ar.style.height = Math.max(160, w) * 520 / 900 + 'px';
    };
    G.taille = taille; addEventListener('resize', taille); taille(); setTimeout(taille, 50);
    G.q('.bpz').onclick = () => G.sim && G.run ? pauser(!G.pause) : null;
    G.q('.bson').onclick = reglages;
    // toucher ou cliquer dans l'arène pendant l'ouverture = attaquer
    G.cv.addEventListener('pointerdown', e => { if (G.sim && G.sim.mode === 'ouverture') { e.preventDefault(); frappe = true; } });
    if (matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window) tactile();
  };
  const reglages = () => panneauSon(G.o.querySelector('.gw'));
  // ---------- répliques de Nass (fenêtre latérale) ----------
  // Une réplique par palier de 10 % de contrôle. Pendant qu'elle s'écrit, le moteur est en « parole » :
  // aucune attaque ni dégât ; la page envoie le signal « suite » une seconde après la fin de l'écriture.
  const parler = ctl => {
    const L = { ctl, fini: false };
    G.ligne = L; G.suiteEnvoyee = false;
    const t = window.P3D.combat && window.P3D.combat[Math.round(ctl / 10)];
    if (!t || !G.o) { L.fini = true; return L; }
    const p = G.side.querySelector('p');
    (async () => {
      try {
        // la bulle (masquée pendant l'esquive) apparaît, s'écrit, reste le temps de la lecture, puis s'efface
        p.textContent = ''; G.nctl.clic = false;
        G.side.classList.add('on');
        await ecrire(p, t, () => {}, G.nctl, true);
        await att(1200 + t.length * 20);
        if (G.ligne !== L) return;
        G.side.classList.remove('on');
        await att(200);
      } catch (_) {} finally { if (G.ligne === L) L.fini = true; }
    })();
    return L;
  };
  // ---------- entrées (le clavier n'arrive ici que par window.P3K, voir index.html) ----------
  const B = () => window.P3E.BIT;
  const TOUCHES = { z: 'haut', w: 'haut', arrowup: 'haut', s: 'bas', arrowdown: 'bas', q: 'gauche', a: 'gauche', arrowleft: 'gauche', d: 'droite', arrowright: 'droite', ' ': 'attaque', spacebar: 'attaque', e: 'bouclier' };
  const tenu = {}; let tactileMasque = 0, frappe = false, protege = false;
  // un appui très bref (entre deux pas de simulation) compte quand même : il est mémorisé un pas
  const masque = () => { let m = tactileMasque; for (const k in tenu) if (tenu[k]) m |= B()[k]; if (frappe) { m |= B().attaque; frappe = false; } if (protege) { m |= B().bouclier; protege = false; } if (G.suite) { m |= B().suite; G.suite = false; } return m; };
  const clavier = e => {
    if (e.type === 'keydown') reveil();
    const tg = (e.composedPath && e.composedPath()[0]) || e.target;
    const champ = tg && /INPUT|TEXTAREA|SELECT/.test(tg.tagName);
    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { if (e.type === 'keydown' && !champ && G.sim && G.run) { e.preventDefault(); pauser(!G.pause); } return; }
    const k = TOUCHES[(e.key || '').toLowerCase()];
    if (!k || champ) return;
    if (tg && tg.tagName === 'BUTTON' && k === 'attaque' && !(G.sim && G.run)) return;   // Espace active le bouton
    e.preventDefault();
    if (e.type === 'keypress') return;
    if (k === 'attaque' && e.type === 'keydown' && !e.repeat && !tenu.attaque) frappe = true;
    if (k === 'bouclier' && e.type === 'keydown' && !e.repeat && !tenu.bouclier) protege = true;
    tenu[k] = e.type === 'keydown';
  };
  addEventListener('blur', () => { for (const k in tenu) tenu[k] = false; if (G.sim && G.run && !G.pause) pauser(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.sim && G.run && !G.pause) pauser(true); });

  const tactile = () => {
    G.tactile = true;
    const t = el('div', 'tch'); t.innerHTML = '<div class="joy"><i></i></div><div class="tb2"><button type="button" class="tsh">BOUCLIER</button><button type="button" class="tat">ATTAQUE</button></div>';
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
    const bs = t.querySelector('.tsh'); G.tsh = bs;
    bs.addEventListener('pointerdown', e => { e.preventDefault(); protege = true; bs.classList.add('on'); });
    const ups = () => bs.classList.remove('on'); bs.addEventListener('pointerup', ups); bs.addEventListener('pointercancel', ups); bs.addEventListener('pointerleave', ups);
    const b = t.querySelector('.tat');
    b.addEventListener('pointerdown', e => { e.preventDefault(); frappe = true; tactileMasque |= B().attaque; b.classList.add('on'); });
    const up = () => { tactileMasque &= ~B().attaque; b.classList.remove('on'); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
  };

  // ---------- surcouches de l'arène ----------
  const surcouche = (html, cls) => { const old = G.ar.querySelector('.ov'); if (old) old.remove(); if (!html) return null; const o = el('div', 'ov ' + (cls || ''), html); G.ar.appendChild(o); return o; };
  const bouton = (ov, txt, cls) => { const id = FLOW; return new Promise(r => { const b = el('button', 'p3btn ' + (cls || ''), txt); b.type = 'button'; ov.appendChild(b); setTimeout(() => b.focus(), 50); b.onclick = () => r(); }).then(() => verifier(id)); };

  const pauser = p => {
    G.pause = p; if (G.nctl) G.nctl.pause = p; G.q('.bpz').textContent = p ? '▶ reprendre' : '❚❚ pause';
    if (p) { const ov = surcouche('<p class="k">PROTOCOLE DE REPRISE</p><h3>EN PAUSE</h3><p>Le combat reprend quand vous le décidez.</p>'); bouton(ov, 'REPRENDRE').then(() => { surcouche(null); G.pause = false; if (G.nctl) G.nctl.pause = false; G.q('.bpz').textContent = '❚❚ pause'; G.acc = 0; G.prev = performance.now(); }).catch(() => {}); }
  };

  // ---------- rendu ----------
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const jauge = (c, s, t) => {
    const w = s.x1 - s.x0 - 70, h = 64, x = s.x0 + 35, y = (s.y0 + s.y1) / 2 - h / 2;
    const app = s.mode === 'ouverture' ? Math.min(1, (t - s.debut) / (window.P3E.CFG.tour.apparition * 60)) : 1;
    c.save(); c.globalAlpha = app;
    const z = window.P3E.CFG.contreAttaque.zone;
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#3a0a06'); g.addColorStop(0.5 - z - 0.001, '#8a2a20'); g.addColorStop(0.5 - z, '#2f8a4f'); g.addColorStop(0.5, '#8ff0b0'); g.addColorStop(0.5 + z, '#2f8a4f'); g.addColorStop(0.5 + z + 0.001, '#8a2a20'); g.addColorStop(1, '#3a0a06');
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.strokeStyle = 'rgba(200,255,220,.8)'; c.lineWidth = 1.5; c.strokeRect(x + (0.5 - z) * w, y, 2 * z * w, h);
    c.strokeStyle = '#f3dcd8'; c.lineWidth = 2; c.strokeRect(x, y, w, h);
    c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(x + w / 2 - 1, y - 6, 2, h + 12);
    c.fillStyle = '#f3dcd8'; c.font = '700 13px "IBM Plex Mono",monospace'; c.textAlign = 'center';
    c.fillText(s.mode === 'ouverture' ? (G.tactile ? 'OUVERTURE — ATTAQUE DANS LA ZONE VERTE' : 'OUVERTURE — ESPACE DANS LA ZONE VERTE') : 'CONTRE-ATTAQUE', x + w / 2, y - 16);
    if (s.jauge) { const cx = x + s.jauge.x * w; c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 10; c.fillRect(cx - 3, y - 4, 6, h + 8); c.shadowBlur = 0; }
    c.font = '400 30px ' + "'American Captain',Impact,sans-serif";
    if (s.mode === 'impact') { c.fillStyle = '#b5ffcc'; c.fillText('CONTRE-ATTAQUE RÉUSSIE', x + w / 2, y + h + 40); }
    else if (s.blocage > 0) { c.fillStyle = '#ff8a7a'; c.fillText('RATÉ', x + w / 2, y + h + 40); }
    c.textAlign = 'start'; c.restore();
  };
  const rendu = () => {
    const s = G.sim, c = G.cx, A = window.P3E.CFG.arene, now = s.t;
    c.clearRect(0, 0, A.w, A.h);
    c.fillStyle = '#050101'; c.fillRect(0, 0, A.w, A.h);
    c.strokeStyle = 'rgba(255,80,60,.05)'; c.lineWidth = 1; c.beginPath();
    for (let x = 0; x < A.w; x += 30) { c.moveTo(x + .5, 0); c.lineTo(x + .5, A.h); } for (let y = 0; y < A.h; y += 30) { c.moveTo(0, y + .5); c.lineTo(A.w, y + .5); } c.stroke();
    if (G.boss) G.boss.classList.toggle('vaincu', s.mode === 'fin');
    // zone d'esquive
    c.fillStyle = '#000'; c.fillRect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
    c.save(); c.beginPath(); c.rect(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0); c.clip();
    // annonces d'anneaux
    for (const a of s.a) { const clig = Math.floor(now / 7) % 2 === 0; c.setLineDash([6, 5]); c.strokeStyle = clig ? 'rgba(255,120,100,.95)' : 'rgba(255,120,100,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(a.x, a.y, 22, 0, 6.283); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(255,200,190,.9)'; c.font = '700 14px "IBM Plex Mono",monospace'; c.fillText('!', a.x - 4, a.y + 5); }
    // lasers
    for (const L of s.l) {
      if (now < L.warn) {
        const clig = Math.floor(now / 8) % 2 === 0;
        c.fillStyle = 'rgba(255,60,40,.12)'; c.fillRect(L.x, L.y, L.w, L.h);
        c.setLineDash([8, 6]); c.strokeStyle = clig ? 'rgba(255,120,100,.95)' : 'rgba(255,120,100,.45)'; c.lineWidth = 2; c.strokeRect(L.x + 1, L.y + 1, L.w - 2, L.h - 2); c.setLineDash([]);
      } else {
        c.shadowColor = '#ff3b2e'; c.shadowBlur = 20; c.fillStyle = 'rgba(255,59,46,.9)'; c.fillRect(L.x, L.y, L.w, L.h);
        c.fillStyle = 'rgba(255,230,220,.9)'; if (L.w > L.h) c.fillRect(L.x, L.y + L.h / 2 - 2, L.w, 4); else c.fillRect(L.x + L.w / 2 - 2, L.y, 4, L.h); c.shadowBlur = 0;
      }
    }
    // projectiles
    for (const p of s.b) { c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fillStyle = '#ff3b2e'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#ffb3a8'; c.stroke(); c.beginPath(); c.arc(p.x, p.y, p.r * 0.38, 0, 6.283); c.fillStyle = '#5a0f0a'; c.fill(); }
    // noyau du joueur
    const j = s.j;
    // bulles de soin : sphère verte lumineuse, « + », flottement, halo
    for (const o of s.o) {
      const reste = o.fin - now, cl = reste < 60 && Math.floor(now / 5) % 2; if (cl) continue;
      const y = o.y + Math.sin(now / 9) * 3, R0 = window.P3E.CFG.soins.rayon;
      c.save(); c.shadowColor = '#7dffb0'; c.shadowBlur = 22;
      c.beginPath(); c.arc(o.x, y, R0 + 6 + Math.sin(now / 6) * 1.5, 0, 6.283); c.strokeStyle = 'rgba(140,255,190,.45)'; c.lineWidth = 2; c.stroke();
      const g = c.createRadialGradient(o.x - 3, y - 3, 1, o.x, y, R0); g.addColorStop(0, '#d9ffe8'); g.addColorStop(0.5, '#5fe08f'); g.addColorStop(1, '#1f7a43');
      c.beginPath(); c.arc(o.x, y, R0, 0, 6.283); c.fillStyle = g; c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#04140a'; c.fillRect(o.x - 1.8, y - 6, 3.6, 12); c.fillRect(o.x - 6, y - 1.8, 12, 3.6);
      c.restore();
    }
    if ((s.mode === 'salve' || s.mode === 'parole') && !(j.inv > 0 && Math.floor(now / 6) % 2)) {
      c.shadowColor = '#5fe08f'; c.shadowBlur = 18; c.beginPath(); c.arc(j.x, j.y, 8, 0, 6.283); c.fillStyle = '#5fe08f'; c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#010302'; c.fillRect(j.x - 3, j.y - 3, 6, 6);
    }
    if (s.mode === 'salve' && j.bt > 0) {
      const fin = j.bt < 30 && Math.floor(now / 4) % 2;
      c.save(); c.shadowColor = '#8fd8ff'; c.shadowBlur = 24; c.beginPath(); c.arc(j.x, j.y, 20 + Math.sin(now / 5) * 1.5, 0, 6.283);
      c.strokeStyle = fin ? 'rgba(160,220,255,.45)' : 'rgba(170,230,255,.95)'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(120,200,255,.14)'; c.fill(); c.restore();
    }
    if (s.mode === 'ouverture' || s.mode === 'impact') jauge(c, s, now);
    c.restore();
    c.strokeStyle = '#f3dcd8'; c.lineWidth = 3; c.strokeRect(s.x0 - 1.5, s.y0 - 1.5, s.x1 - s.x0 + 3, s.y1 - s.y0 + 3);
    // dégâts infligés au contrôle
    for (const p of G.fx.pop) { const a = Math.max(0, p.v / 70); c.globalAlpha = a; c.fillStyle = p.c; c.font = "400 34px 'American Captain',Impact,sans-serif"; c.textAlign = 'center'; c.fillText(p.t, 450 + 70, 60 - (70 - p.v) * 0.5); c.textAlign = 'start'; c.globalAlpha = 1; if (!G.pause) p.v--; }
    G.fx.pop = G.fx.pop.filter(p => p.v > 0);
    for (const p of G.fx.soins) { c.globalAlpha = Math.max(0, p.v / 60); c.fillStyle = '#9dffc2'; c.font = '700 15px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('+' + p.pv + ' PV', p.x, p.y - 18 - (60 - p.v) * 0.4); c.textAlign = 'start'; c.globalAlpha = 1; if (!G.pause) p.v--; }
    G.fx.soins = G.fx.soins.filter(p => p.v > 0);
    if (s.ctl <= 500 && !reduce && now % 240 < 4) { c.fillStyle = 'rgba(255,60,40,.08)'; c.fillRect(0, (now * 37) % A.h, A.w, 6); }
    if (G.gl && performance.now() < G.gl.fin) {
      const { p, f } = G.gl;
      for (let k = 0; k < Math.max(1, Math.round(p.bandes * f)); k++) {
        const h = 4 + Math.random() * A.h * 0.1, y = Math.random() * (A.h - h), dx = (Math.random() < 0.5 ? -1 : 1) * p.amp * f * (0.4 + Math.random() * 0.6);
        c.drawImage(G.cv, 0, y, A.w, h, dx, y, A.w, h);
        if (p.rgb && Math.random() < 0.5) { c.fillStyle = Math.random() < 0.5 ? 'rgba(255,0,60,.16)' : 'rgba(0,220,255,.14)'; c.fillRect(dx * 0.4, y, A.w, h); }
      }
    }
  };
  const pct = v => (v / 10).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' %';
  const controle = d => { G.q('.ctl em').style.width = d / 10 + '%'; G.q('.ctl span').textContent = pct(d); };
  const OBJ = { parole: 'Nass reprend la parole…', salve: 'Esquivez la salve de Nass.', ouverture: 'Ouverture : Espace quand le curseur est dans la zone verte.', impact: 'Contre-attaque portée.' };
  const hud = () => {
    const s = G.sim, j = s.j;
    const hp = G.q('.hp em'); hp.style.width = j.pv + '%'; hp.classList.toggle('bas', j.pv <= 30); G.q('.hp b').textContent = j.pv + '/100';
    const sh = G.q('.sh'), C = window.P3E.CFG;
    if (j.bt > 0) { sh.textContent = 'ACTIF ' + (j.bt / C.tps).toFixed(1) + ' s'; sh.className = 'sh ok'; }
    else if (s.mode !== 'salve' || j.bu < C.bouclier.parSalve) { sh.textContent = 'PRÊT'; sh.className = 'sh ok'; }
    else { sh.textContent = 'UTILISÉ'; sh.className = 'sh no'; }
    if (G.tsh) G.tsh.classList.toggle('off', j.bu >= C.bouclier.parSalve && j.bt <= 0 && s.mode === 'salve');
    if (G.run) G.q('.ob').textContent = OBJ[s.mode] || '';
    // à partir de 50 % de contrôle adverse : ambiance renforcée
    if (AMB.gyro) AMB.gyro.classList.toggle('fort', s.ctl <= 500);
  };

  const evenements = () => {
    const s = G.sim;
    for (const e of s.ev) {
      if (e.e === 'coup') { son('hit'); if (s.j.pv <= 30) glitch('leger', ['jeu']); }
      else if (e.e === 'soin') { son('soin'); G.fx.soins.push({ pv: e.pv, x: s.j.x, y: s.j.y, v: 60 }); }
      else if (e.e === 'vague' && s.ctl <= 500 && Math.random() < 0.3) glitchSon('leger', ['jeu']);
      else if (e.e === 'avert') son('warning', 0.7);
      else if (e.e === 'ouverture') son('warning');
      else if (e.e === 'bouclier') son('shield');
      else if (e.e === 'rate') son('interface');
      else if (e.e === 'perdu') glitchSon('critique', ['jeu']);
      else if (e.e === 'impact') {
        glitch('moyen', ['jeu']);
        if (G.boss) { G.boss.classList.remove('touche'); void G.boss.offsetWidth; G.boss.classList.add('touche'); setTimeout(() => G.boss && G.boss.classList.remove('touche'), 340); }
        son('attack'); controle(e.ctl);
        G.fx.pop.push({ t: '−' + pct(e.d), v: 70, c: '#b5ffcc' });
        if (!reduce) { G.ar.style.filter = 'brightness(1.6)'; setTimeout(() => { if (G.ar) G.ar.style.filter = ''; }, 90); }
      }
    }
    s.ev.length = 0;
  };

  // ---------- boucle ----------
  const boucle = t => {
    if (!G.run) return;
    requestAnimationFrame(boucle);
    const s = G.sim; if (!s) return;
    if (G.pause) { G.prev = t; rendu(); return; }
    G.acc += Math.min(250, t - G.prev); G.prev = t;
    const dt = 1000 / window.P3E.CFG.tps;
    if (s.mode === 'parole') {
      if (!G.ligne || G.ligne.ctl !== s.ctl) parler(s.ctl);
      else if (G.ligne.fini && !G.suiteEnvoyee) { G.suite = true; G.suiteEnvoyee = true; }
    }
    etouffer(s.mode === 'parole');
    while (G.acc >= dt && s.etat === 'jeu') {
      const m = masque();
      if (m !== G.dm) { G.journal.push([s.t, m]); G.dm = m; }
      window.P3E.pas(s, m); G.acc -= dt;
    }
    evenements(); rendu(); hud();
    if (s.etat !== 'jeu' && G.issue) { G.run = false; rendu(); hud(); const f = G.issue; G.issue = null; f(s.etat); }
  };
  const jouer = (phase, seed) => new Promise(r => {
    G.sim = window.P3E.creer(phase, seed, G.facile); G.journal = []; G.dm = -1; G.acc = 0; G.prev = performance.now(); G.pause = false; G.run = true; G.issue = r; G.fx.pop = []; G.fx.soins = []; G.suite = false;
    controle(G.sim.ctl); hud(); requestAnimationFrame(boucle);
  });

  const echec = async () => {
    musique('defeat', 300);                         // la musique de défaite remplace celle du combat
    etouffer(false);
    if (!reduce) { G.ar.style.filter = 'hue-rotate(40deg) contrast(1.6)'; await att(140); G.ar.style.filter = ''; }
    const ov = surcouche(`<p class="k">INTÉGRITÉ : 0/100</p><h3>ACCÈS PERDU</h3><p>La connexion reprend au dernier checkpoint, avec une intégrité de 100.</p>`);
    // après une longue série d'échecs : proposition d'un mode allégé (moins de projectiles, sans tirs en cône)
    const pertes = (G.pertes | 0) + 1, seuil = window.P3E.CFG.facile.apresEchecs;
    if (!G.facile && !G.veutFacile && pertes >= seuil) {
      ov.insertAdjacentHTML('beforeend', `<p class="k" style="margin-top:14px">${pertes} ÉCHECS CONSÉCUTIFS DÉTECTÉS</p><p>Un protocole allégé est disponible : attaques moins denses, sans tirs en cône. Il restera actif jusqu'à la fin du combat.</p>`);
      const id = FLOW;
      const choix = await new Promise(r => {
        const a = el('button', 'p3btn', 'ACTIVER LE PROTOCOLE ALLÉGÉ'); a.type = 'button'; a.onclick = () => r(true);
        const n = el('button', 'p3btn rouge', 'RÉINITIALISER LA CONNEXION'); n.type = 'button'; n.onclick = () => r(false);
        ov.append(a, n); setTimeout(() => a.focus(), 50);
      });
      verifier(id);
      if (choix) G.veutFacile = true;
    } else await bouton(ov, 'RÉINITIALISER LA CONNEXION', 'rouge');
    G.ligne = null;
  };

  // fenêtre « PROTOCOLE DE REPRISE » : déclinaison rouge des fenêtres du terminal (barre de titre, polices, bordures)
  const K = t => `<kbd>${t}</kbd>`;
  const instructions = () => {
    const id = FLOW, tactileOn = !!G.tactile;
    const w = el('div', 'rules');
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Protocole de reprise — instructions opérationnelles');
    w.innerHTML = `<div class="rbar"><span class="rt">D:\\SYSTEM\\reprise.exe — terminal de D.</span><span class="rcap" aria-hidden="true"><i><svg viewBox="0 0 10 10"><path d="M0 5.5h10"/></svg></i><i><svg viewBox="0 0 10 10"><rect x=".5" y=".5" width="9" height="9"/></svg></i><i><svg viewBox="0 0 10 10"><path d="M.5.5l9 9M9.5.5l-9 9"/></svg></i></span></div>
<div class="rbody">
  <header><h2>PROTOCOLE DE REPRISE</h2><p>INSTRUCTIONS OPÉRATIONNELLES</p></header>
  <section><h4>OBJECTIF</h4><p class="rtxt">Survivez aux attaques de Nass et profitez de chaque ouverture pour reprendre le contrôle du système.</p></section>
  <section><h4>COMMANDES</h4>
    <div class="keys">
      <div class="kr"><span class="kg"><span class="pad">${K('Z')}${K('Q')}${K('S')}${K('D')}</span><i>/</i><span class="pad">${K('W')}${K('A')}${K('S')}${K('D')}</span><i>/</i><span class="pad">${K('↑')}${K('←')}${K('↓')}${K('→')}</span></span><span class="kl">Déplacement</span></div>
      <div class="kr"><span class="kg">${K('E')}</span><span class="kl">Activation du bouclier</span></div>
      <div class="kr"><span class="kg"><kbd class="wide">ESPACE</kbd></span><span class="kl">Contre-attaque</span></div>
    </div>${tactileOn ? '<p class="rnote">Sur mobile : joystick à gauche, boutons BOUCLIER et ATTAQUE à droite.</p>' : ''}
  </section>
  <section><h4>MÉCANIQUES</h4>
    <ul class="mec">
      <li><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="6" fill="#ff3b2e" stroke="#ffb3a8" stroke-width="1.5"/><circle cx="10" cy="10" r="2.3" fill="#5a0f0a"/></svg>Esquivez les projectiles.</li>
      <li><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.5" fill="rgba(120,200,255,.15)" stroke="#aae6ff" stroke-width="1.6"/><circle cx="10" cy="10" r="3" fill="#5fe08f"/></svg>Utilisez votre bouclier en cas de danger.</li>
      <li><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" fill="#5fe08f" stroke="#b5ffcc" stroke-width="1.2"/><path d="M10 6.5v7M6.5 10h7" stroke="#04140a" stroke-width="2"/></svg>Récupérez les bulles de soins lorsqu'elles apparaissent.</li>
      <li><svg viewBox="0 0 20 20"><rect x="2" y="6" width="16" height="8" fill="#3a0a06" stroke="#f3dcd8"/><rect x="7" y="6" width="6" height="8" fill="#2f8a4f"/><rect x="9.3" y="4.5" width="1.4" height="11" fill="#fff"/></svg>Contre-attaquez lorsque Nass devient vulnérable.</li>
    </ul>
  </section>
  <div class="ract"><button type="button" class="rgo">LANCER LA CONTRE-OFFENSIVE</button></div>
</div>`;
    G.o.appendChild(w);
    const b = w.querySelector('.rgo'); setTimeout(() => b.focus({ preventScroll: true }), 60);
    return new Promise(r => { b.onclick = () => { w.classList.add('out'); setTimeout(() => { w.remove(); r(); }, 180); }; }).then(() => verifier(id));
  };

  // début du combat (ou nouvelle tentative) : écran des commandes au tout premier lancement, puis 3-2-1
  const ouverture = async ph => {
    G.phase = ph; G.sim = window.P3E.creer(ph, 1); controle(G.sim.ctl); hud(); rendu();
    G.q('.ob').textContent = 'Ramener le contrôle de Nass à 0 %.';
    if (REPLAY ? !G.cmdsVus : ls.get('d_p3_cmds') !== '1') {
      G.cmdsVus = true;
      await instructions(); if (!REPLAY) ls.set('d_p3_cmds', '1');
    }
    const ov = surcouche('<div class="cpt">3</div>');
    for (const n of [3, 2, 1]) { ov.querySelector('.cpt').textContent = n; await att(reduce ? 300 : 650); }
    surcouche(null);
  };

  // checkpoint : validé par le serveur en arrière-plan, sans écran (la réplique de Nass s'écrit pendant ce temps)
  const valider = async () => {
    const data = { jeton: G.jeton, journal: G.journal, ticks: G.sim.t };
    for (;;) {
      const r = await appelSur('fin', data);
      if (r.ok || r.st !== 200 || r.raison) return r;
      await att(1500);
    }
  };

  // BOSS_PHASE_n : un seul combat continu ; les cinq paliers restent des checkpoints serveur invisibles
  const combat = async () => {
    rouge(true); construireJeu();
    let depart = true;
    while (ETAT && ETAT.e === 'BOSS_PHASE') {
      const r = await appelSur('debut', G.veutFacile ? { facile: 1 } : undefined);
      if (!r.ok) { if (ETAT.e !== 'BOSS_PHASE') return; await att(1500); continue; }
      G.facile = !!r.facile; G.pertes = r.pertes | 0;
      if (depart) { depart = false; await ouverture(r.phase); }
      G.q('.ob').textContent = 'Ramener le contrôle de Nass à 0 %.' + (G.facile ? ' · PROTOCOLE ALLÉGÉ' : '');
      if (AUD.musicNom !== 'boss') musique('boss', 1500);       // jamais redémarrée entre deux paliers
      G.phase = r.phase; G.jeton = r.jeton;
      const issue = await jouer(r.phase, r.seed);
      if (issue !== 'gagne') { await echec(); depart = true; continue; }
      if (r.phase < 5) parler(G.sim.ctl);                       // la réplique suivante commence tout de suite
      else musique('victory', 600);                              // contrôle de Nass à 0 % : uniquement maintenant
      etouffer(r.phase < 5);
      const v = await valider();
      if (!v.ok) {
        etouffer(false);
        const ov = surcouche(`<h3>VALIDATION REFUSÉE</h3><p>${v.raison === 'progression' ? 'Ce checkpoint a déjà été validé.' : "Le serveur n'a pas pu confirmer cette tentative. Le combat reprend au dernier checkpoint."}</p>`);
        await bouton(ov, 'CONTINUER', 'rouge'); depart = true; G.ligne = null; continue;
      }
    }
  };

  // VICTORY_SEQUENCE : contre-mesure finale, dernier échange, fragment III
  const victoire = async () => {
    rouge(true); construireJeu();
    G.phase = 5; G.sim = window.P3E.creer(5, 1); G.sim.ctl = 0; G.sim.mode = 'fin'; G.run = false;
    musique('', 2500); rendu(); hud(); controle(0); G.q('.ob').textContent = 'Activer la contre-mesure finale.';
    if (!ETAT.cm) {
      const ov = surcouche('<p class="k">CONTRÔLE ADVERSE : 0 %</p><h3 class="v">CONTRE-MESURE FINALE DISPONIBLE</h3>');
      ov.style.background = 'rgba(3,0,0,.55)'; ov.style.placeContent = 'start center'; ov.style.paddingTop = '7%';
      const b = el('button', 'p3final', 'RESTAURER L\'AUTORITÉ'); b.type = 'button'; G.ar.appendChild(b); setTimeout(() => b.focus(), 50);
      const id = FLOW;
      await new Promise(r => { b.onclick = r; }); verifier(id); b.disabled = true;
      const r = await appelSur('contremesure');
      b.remove(); surcouche(null);
      if (!r.ok) return;                                           // état modifié ailleurs : la boucle principale se recale
    } else surcouche(null);
    if (AUD.musicNom !== 'victory') musique('victory', 600);
    glitch('critique', ['ecran']);
    rouge(false); G.o.classList.add('vert'); if (CMD) CMD.w.classList.remove('rouge');
    await att(1500);
    await canal(window.P3D.final, { vert: true, z: 9400, titre: 'CANAL DE COMMUNICATION — DERNIER ÉCHANGE', depart: ETAT.i || 0, suivi: k => etape('VICTORY_SEQUENCE', k) });
    await FILE.catch(() => {});
    const r = await appelSur('terminer');
    if (!r.ok) return;                                             // dialogue incomplet côté serveur : on reprend
    fin(r);
  };

  // déverrouillage final : seulement quand le serveur a enregistré le fragment III
  const fin = r => {
    if (REPLAY) return quitterRelecture();
    FLOW++; fermerTout(); deverrouiller(); diffuser('fin');
    document.documentElement.classList.remove('p3-rouge');
    setTimeout(() => T().apply(r), 500);
  };

  const fermerTout = () => {
    G.run = false; G.sim = null; G.issue = null;
    if (G.o) { G.host.remove(); G.o = null; } removeEventListener('resize', G.taille || (() => {}));
    CANAUX.forEach(h => h.remove()); CANAUX.clear();
    if (PAS) { PAS.remove(); PAS = null; }
    fermerCmd(); musique('', 1500); arreterBoucles();
  };
  const fermerCmd = () => { if (CMD) { CMD.host.remove(); CMD = null; } };

  /* ======================= PHASE IV : tactical_command.exe ======================= */
  // Même fenêtre CMD, même son de démarrage, même défilement que le protocole ANCRAGE :
  // un autre programme du même système. Déroulement normal (aucune erreur critique).
  // Attend indéfiniment le clic du joueur sur le bouton, puis s'éteint (CRT) et se ferme.
  const TAC_DECO = ['radar_core.exe', 'sector_grid.dll', 'signal_relay.sys', 'telemetry.dll', 'crypto_link.sys', 'unit_registry.exe', 'hud_render.dll', 'sweep_daemon.exe', 'frequency_map.sys', 'tactical_cache.dll'];
  const tacDeco = () => pick([
    () => `D:\\SYSTEM> ${pick(TAC_DECO)} ${pick(['--mount', '--sync', '--verify', '--load', '--silent', '--priority=max', '--target=001'])}`,
    () => `[0x${hex(6)}] ${pick(['MEMORY ALLOCATION SUCCESS', 'BUFFER INITIALIZED', 'PAGE MAPPED', 'STACK ALIGNED'])}`,
    () => `[NET] Relay EARTH-001/0x${hex(4)} ... ${pick(['ACK', 'OK', 'ESTABLISHED'])}`,
    () => `[GRID] Map tile ${hex(2)}-${hex(2)} ........ ${pick(['CACHED', 'OK'])}`,
    () => `[TRACK] Signature buffer 0x${hex(4)} allocated`,
    () => `[CRYPTO] Channel key ${hex(8)} rotated ✓`,
    () => `[SYNC] ${pick(['ALPHA_RELAY', 'BETA_RELAY', 'GAMMA_RELAY', 'DELTA_RELAY', 'OMEGA_RELAY'])}${'.'.repeat(8 + Math.floor(Math.random() * 6))} OK`,
    () => `[PID: ${1000 + Math.floor(Math.random() * 8999)}] PROCESS STARTED — ${pick(TAC_DECO)}`,
    () => `[HASH] ${hex(8)}${hex(8)} ✓`,
  ])();
  const programmeTactique = async (lignes, opts = {}) => {
    if (CMD) fermerCmd();
    const w = ouvrirCmd().w;
    w.setAttribute('aria-label', opts.titre || 'tactical_command.exe');
    w.querySelector('.tb b').nextSibling.textContent = ' — ' + (opts.titre || 'LIAISON TACTIQUE');
    w.querySelector('.pg span').textContent = opts.barre || 'LIAISON';
    progres(0);
    // rejeu : bouton de sortie disponible pendant toute l'initialisation
    let quitte = false, reveilQ = null;
    if (opts.quitter) { const q = el('button', 'bson', opts.quitter); q.type = 'button'; q.style.marginLeft = '8px'; w.querySelector('.tb').appendChild(q); q.onclick = () => { quitte = true; if (reveilQ) reveilQ(); }; }
    await Promise.race([charger('boot'), wait(1500)]);
    if (quitte) { fermerCmd(); return false; }
    let boot = son('boot', { fondu: 0.15 });
    // les dernières lignes (opts.finale) s'affichent seules, sans ligne décorative après elles
    const corps = lignes.slice(0, lignes.length - (opts.finale || 0)), total = Math.max(corps.length + 40, 130); let k = 0, ui = 0;
    try {
      for (let n = 0; n < total && !quitte; n++) {
        const imp = ui < corps.length && n >= Math.floor(ui * (total - 2) / corps.length);
        if (imp) { const [t, c] = lignes[ui++]; ligne(t, c || ''); } else ligne(tacDeco(), Math.random() < .3 ? 'm' : '');
        progres(Math.min(100, (n + 1) / total * 100));
        if (++k % 4 === 0) await wait(reduce ? 30 : 230);
      }
      if (quitte) return false;
      while (ui < corps.length) { const [t, c] = corps[ui++]; ligne(t, c || ''); }
      for (const [t, c] of lignes.slice(corps.length)) { await wait(reduce ? 30 : 260); if (quitte) return false; ligne(t, c || ''); }
      progres(100);
      // bouton : apparition progressive, un seul déclenchement, attente sans limite
      await new Promise(r => {
        reveilQ = r;
        const b = el('button', 'p3btn act', opts.bouton || 'CONTINUER'); b.type = 'button';
        b.style.cssText = 'opacity:0;transition:opacity .9s ease'; CMD.w.appendChild(b);
        requestAnimationFrame(() => requestAnimationFrame(() => { b.style.opacity = '1'; b.focus({ preventScroll: true }); }));
        b.onclick = () => { b.onclick = null; b.disabled = true; r(); };
      });
      if (quitte) return false;
      if (boot) { boot.stop(1500); boot = null; }
      if (opts.avantFermeture) opts.avantFermeture();
      // extinction CRT très légère de la fenêtre CMD
      if (!reduce) { CMD.w.style.transition = 'transform .32s ease-in,filter .32s,opacity .32s .2s'; CMD.w.style.transform = 'translate(-50%,-50%) scaleY(.004)'; CMD.w.style.filter = 'brightness(3)'; CMD.w.style.opacity = '0'; CMD.dim.style.transition = 'opacity .45s'; CMD.dim.style.opacity = '0'; await wait(480); }
    } finally { if (boot) boot.stop(400); fermerCmd(); }
    return true;
  };
  /* ======================= PHASE V : SUCCESSION_PROTOCOL.exe ======================= */
  // Même fenêtre CMD et même canal de communication que les protocoles ANCRAGE / liaison tactique.
  // Les lignes et le dialogue viennent du serveur (après validation de la commande souveraine).
  const ACC = { 'É': ['E', 'a'], 'È': ['E', 'g'], 'Ê': ['E', 'c'], 'À': ['A', 'g'] };
  const capAcc = t => esc(t).replace(/[ÉÈÊÀ]/g, c => `<span class="ac ac-${ACC[c][1]}">${ACC[c][0]}</span>`);   // American Captain n'a pas de lettres accentuées
  // rapport d'analyse des signatures (contenu fourni par le serveur après validation) : fenêtre système sobre,
  // mêmes composants que la console ; la révélation tient au contenu et au rythme
  // sons de la Phase IV (fichiers fournis) utilisables dans la conclusion
  const sonP4 = (n, v) => { try { if (!MIX.sons['p4_' + n] && window.P4MIX) window.DAUDIO.enregistrer('p4_', 'audio/phase4/', window.P4MIX.sons); son('p4_' + n, v); } catch (_) {} };
  const revelation = R => new Promise(fin => {
    const L = couche(); const w = el('div', 'p3l p3cmd p3rap cine');
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', "Rapport d'analyse des signatures");
    w.innerHTML = `<div class="tb"><b>${esc(R.titre)}</b><span>LATVERIA_OS</span></div><pre aria-live="polite"></pre><div class="pg"><span>ANALYSE</span><i><em></em></i><b>0 %</b></div>`;
    L.root.appendChild(w); CANAUX.add(L.host);
    const pre = w.querySelector('pre'), barre = w.querySelector('.pg em'), pct = w.querySelector('.pg b');
    const prog = v => { barre.style.width = v + '%'; pct.textContent = Math.round(v) + ' %'; };
    const P = (n, c) => String(c).padEnd(n, ' ');
    const lab = t => P(26, t + ' ' + '.'.repeat(Math.max(2, 24 - t.length)));
    const ligne = (t, cls) => { const d = el('span', 'rl' + (cls ? ' ' + cls : '')); pre.append(d, '\n'); return d; };
    const tape = async (d, t, v) => { if (reduce) { d.textContent = t; return; } for (let k = 0; k < t.length; k += 2) { d.textContent = t.slice(0, k + 2); await wait(v || 14); } };
    const vide = () => pre.append('\n');
    (async () => {
      requestAnimationFrame(() => w.classList.add('on')); await wait(reduce ? 100 : 700);
      for (const t of R.entete) { await tape(ligne('', 'h'), t); await wait(reduce ? 0 : 250); }
      ligne('', 'm').textContent = '─'.repeat(84); vide(); prog(8);
      ligne('', 'm').textContent = P(26, '') + P(24, R.colonnes[0]) + R.colonnes[1];
      await wait(reduce ? 100 : 700);
      // 1. identités actuelles
      for (const [k, a, b] of R.identites) { await tape(ligne(''), lab(k) + P(24, a) + b); son('interface', 0.35); await wait(reduce ? 80 : 1100); }
      prog(30); vide(); await wait(reduce ? 100 : 900);
      // 2. analyses biologiques et arcaniques
      for (const [k, a, b] of R.analyses) {
        const corr = /^\s/.test(k); const d = ligne('', corr ? 'w' : '');
        await tape(d, corr ? P(26, '  ' + k.trim() + ' ' + '.'.repeat(Math.max(2, 22 - k.trim().length))) + a : lab(k) + P(24, a) + b);
        son('interface', 0.35); await wait(reduce ? 80 : corr ? 1500 : 1100);
      }
      prog(62); vide(); await wait(reduce ? 100 : 1200);
      // 3. recherche de l'identité d'origine : attente, puis les deux résultats au même instant
      const att = ligne(''); att.textContent = R.attente;
      for (let k = 0; k < (reduce ? 1 : 6); k++) { att.textContent += ' .'; prog(62 + k * 4); await wait(650); }
      att.textContent += '  TERMINÉ'; await wait(reduce ? 100 : 900); vide();
      const os = R.origines.map(() => ligne('', 'o'));
      os.forEach((d, i) => { d.textContent = '  ' + P(6, R.origines[i][0]) + '—  ' + R.origines[i][1]; });
      w.classList.add('pic'); son('glitch', 0.4); sonP4('impactLourd', 0.8); prog(100);
      // la musique de révélation remplace l'ambiance le temps de la révélation, puis l'ambiance revient en fondu
      musique('revelation', 1500, 1, true);
      const S5 = reglage('revelation'), dr = S5 && S5.duree ? S5.duree : 10;
      setTimeout(() => { if (AUD.musicNom === 'revelation') musique('ambiance', 3000, 1, true); }, Math.max(2000, (dr - 2) * 1000));
      await wait(reduce ? 200 : 3200);
      vide();
      for (const t of R.conclusion) { await tape(ligne('', 'h'), t, 18); await wait(reduce ? 80 : 700); }
      await wait(reduce ? 100 : 1200); vide();
      ligne('', 'c').textContent = R.critique; son('warning'); await wait(reduce ? 100 : 2200);
      const b = el('button', 'cont'); b.type = 'button'; b.textContent = '[ CONTINUER ]'; pre.append(b); b.focus({ preventScroll: true });
      await new Promise(r => { b.onclick = () => { b.onclick = null; b.disabled = true; r(); }; });
      w.classList.remove('on'); await wait(reduce ? 50 : 500); L.host.remove(); CANAUX.delete(L.host); fin();
    })();
  });
  const succession = async S => {
    charger('ambiance'); charger('revelation'); charger('ascension');   // préchargement des musiques de la conclusion
    if (CMD) fermerCmd();
    const w = ouvrirCmd().w;
    w.setAttribute('aria-label', 'SUCCESSION_PROTOCOL.exe');
    w.querySelector('.tb b').nextSibling.textContent = ' — PROTOCOLE SUCCESSION';
    w.querySelector('.pg span').textContent = 'SUCCESSION';
    progres(0); musique('', 1200);
    const CL = { ok: 'g', w: 'w', e: 'e', c: 'c' };
    await Promise.race([charger('boot'), wait(1500)]);
    let boot = son('boot', { fondu: 0.15 });
    try {
      // avalanche de lignes système : les lignes importantes réparties dans le flot
      const L = S.cmd || [], total = 180; let ui = 0;
      for (let n = 0; n < total; n++) {
        const imp = ui < L.length && n >= Math.floor(ui * (total - 4) / L.length);
        if (imp) { const [c, t] = L[ui++]; ligne(t, CL[c] || ''); } else ligne(deco(), Math.random() < .25 ? 'm' : '');
        progres(Math.min(88, (n + 1) / total * 88));
        if (n % 4 === 0) await wait(reduce ? 30 : 190);
      }
      while (ui < L.length) { const [c, t] = L[ui++]; ligne(t, CL[c] || ''); }
      await wait(900);
      // analyse des signatures souveraines : le défilement ralentit, l'anomalie apparaît ;
      // la musique d'ambiance entre ici et accompagne l'analyse, le rapport puis tout le dialogue, sans redémarrer
      musique('ambiance');
      for (const [c, t] of S.analyse || []) { ligne(t, CL[c] || ''); if (c === 'w') { son('warning'); secoue(); } await wait(reduce ? 120 : c === 'w' ? 1500 : 1050); }
      if (boot) { boot.stop(900); boot = null; }
      if (S.revelation) await revelation(S.revelation);
      // brève interruption rouge : Nass tente une dernière fois d'intervenir
      son('warning'); son('alarm'); rouge(true); w.classList.add('rouge'); glitchSon('moyen', ['cmd', 'fond']); secoue();
      ligne('[CRITICAL] TRANSFER INTERRUPTED — FOREIGN SIGNATURE EARTH-001', 'c');
      ligne('[WARNING] Unauthorised channel opened by previous authority', 'w');
      await wait(1400);
      // l'alarme s'arrête à l'ouverture du canal ; la musique de révélation continue jusqu'à la fin de l'échange
      try { await canal(S.dialogue || [], { titre: 'CANAL DE COMMUNICATION — DERNIÈRE INTERVENTION', z: 9400, onOuvert: () => { arreterSon('alarm', 40); } }); }
      finally { arreterSon('alarm', 40); musique(''); }
      // les perturbations rouges s'effacent, l'exécution reprend
      rouge(false); w.classList.remove('rouge');
      await wait(1600);
      ligne('[SYS] Foreign connection terminated. Resuming execution...', '');
      for (const [c, t] of S.fin || []) { await wait(reduce ? 80 : 650); ligne(t, CL[c] || ''); progres(Math.min(100, (CMD ? parseFloat(CMD.pg.style.width) : 88) + 4)); }
      progres(100); await wait(700);
      const big = el('div', 'big ok', `<b>${capAcc(String(S.transfert || '').toUpperCase())}</b>`); w.appendChild(big); son('phase_complete');
      await wait(3600);
      if (!reduce) { w.style.transition = 'transform .32s ease-in,filter .32s,opacity .32s .2s'; w.style.transform = 'translate(-50%,-50%) scaleY(.004)'; w.style.filter = 'brightness(3)'; w.style.opacity = '0'; CMD.dim.style.transition = 'opacity .5s'; CMD.dim.style.opacity = '0'; await wait(600); }
    } finally {
      if (boot) boot.stop(400); fermerCmd(); arreterBoucles();
      document.documentElement.classList.remove('p3-rouge', 'p3-vert');
      if (AMB.gyro) { AMB.gyro.remove(); AMB.halo.remove(); AMB.gyro = AMB.halo = null; } clearInterval(AMB.timer); AMB.timer = 0;
    }
  };

  // gestionnaire audio central, partagé avec la Phase IV (une seule musique à la fois pour tout le site)
  window.DAUDIO = {
    son, musique, arreterSon, etouffer, ducker, charger, reveil,
    v: AUD.v, majVol, existe: n => !!(reglage(n) && reglage(n).fichier),
    enregistrer: (prefixe, dossier, sons) => { for (const [n, r] of Object.entries(sons || {})) if (r && r.fichier) MIX.sons[prefixe + n] = { correction: 'auto', intervalle: 0, max: 1, ...r, fichier: dossier + r.fichier }; },
    fx: () => FX,
    suspendre,
    volumeVideo: () => AUD.v.mute ? 0 : Math.max(0, Math.min(1, AUD.v.g)),   // volume général / sourdine appliqués aux vidéos
  };

  const erreur = () => {
    const L = couche(); const o = el('div', 'p3l p3err cine', '<p>Le protocole a rencontré une erreur. Il reprendra à la dernière étape enregistrée.</p>');
    const b = el('button', 'p3btn rouge', 'REPRENDRE LE PROTOCOLE'); b.type = 'button'; o.appendChild(b); L.root.appendChild(o);
    b.onclick = () => { L.host.remove(); fermerTout(); if (REPLAY) quitterRelecture(); else reprendre(); };
  };

  /* ======================= MACHINE À ÉTATS (page) ======================= */
  const executer = async () => {
    const id = ++FLOW; ACTIF = true; if (!REPLAY) diffuser('prise');
    precharger();
    verrouiller();
    let precedent = '';
    try {
      for (;;) {
        verifier(id);
        const p = ETAT;
        if (!p || !p.verrou) { if (p && p.fini) { const r = await appelSur('etat'); return fin(r); } FLOW++; fermerTout(); deverrouiller(); return; }
        const frais = precedent !== '';
        precedent = p.e;
        if (p.e === 'ANCHOR_INITIALIZATION') { await initialisation(); await etape('NASS_INTRUSION'); }
        else if (p.e === 'NASS_INTRUSION') { await intrusion(); await etape('COMMUNICATION', 0); }
        else if (p.e === 'COMMUNICATION') { await communication(p.i || 0); await etape('AUXILIARY_CHANNEL'); }
        else if (p.e === 'AUXILIARY_CHANNEL') { await secours(frais); await etape('BOSS_PHASE'); }
        else if (p.e === 'BOSS_PHASE') { await combat(); }
        else if (p.e === 'VICTORY_SEQUENCE') { await victoire(); }
        else { await att(1000); await appelSur('etat'); }
      }
    } catch (e) { if (e !== ABORT) { console.error(e); if (id === FLOW) erreur(); } }
  };

  const pret = () => new Promise(r => { const k = () => (window.DTERM && window.P3E && window.P3D ? r() : setTimeout(k, 50)); k(); });

  /* ======================= POINTS D'ENTRÉE ======================= */
  // commande d'exécution acceptée par le serveur (état ANCHOR_INITIALIZATION déjà enregistré)
  const demarrer = async r => { await pret(); if (r && r.p3) ETAT = r.p3; if (ACTIF) return; executer(); };
  // chargement de la page, ou refus « verrou » d'une API : on rétablit l'étape enregistrée
  const reprendre = async vue => {
    if (vue && vue.p3) ETAT = vue.p3;
    if (ETAT && ETAT.verrou) verrouiller();
    await pret();
    if (!vue || !vue.p3) await appelSur('etat');
    if (!ETAT || !ETAT.verrou) { if (!ACTIF) deverrouiller(); return; }
    if (ACTIF) return;
    verrouiller();
    if (await autreOngletActif()) return passif();
    executer();
  };
  // transmission_03.txt ouverte : enregistrée dans la progression authentifiée
  let luEnvoye = false;
  const lu = async () => { if (luEnvoye) return; luEnvoye = true; await pret(); precharger(); const r = await appel('lu'); if (!r.ok) luEnvoye = false; };
  // bouton INITIALISER ANCRAGE : le serveur enregistre le lancement, puis la séquence verrouillée commence
  let lancement = false;
  const lancer = async () => {
    if (lancement || ACTIF) return; lancement = true;
    try {
      await pret(); reveil();
      const r = await appel('lancer');
      if (r.p3 && r.p3.verrou) return demarrer(r);
      if (r.p3 && r.p3.fini) T().toast('Protocole ANCRAGE', '> autorité déjà restaurée.');
      else T().toast('Protocole indisponible', '> liaison instable. réessaie.');
    } finally { lancement = false; }
  };
  // relecture après la réussite : séquence complète ou combat seul, quittable à tout moment
  // remise à zéro complète de l'état local (relecture uniquement) : rien de la partie précédente ne survit.
  // Ne touche ni au serveur, ni au badge, ni aux fragments, documents ou checkpoints officiels.
  const remiseAZero = () => {
    FLOW++;                                                   // annule toutes les attentes et animations en cours
    fermerTout();
    Object.keys(AUD.inst).forEach(n => arreterSon(n, 30));    // tous les bruitages encore actifs
    arreterBoucles(); musique('', 300); etouffer(false);
    if (AUD.duck) { AUD.duck.gain.cancelScheduledValues(0); AUD.duck.gain.value = 1; }
    for (const k of Object.keys(G)) delete G[k];              // combat : contrôle, PV, phases, salves, bouclier, soins, réplique
    CTX.intro = {}; CTX.faits = {}; CTX.echecs = {}; CTX.dernier = 0;
    BOOT_SON = null; FILE = Promise.resolve(); tenu.haut = tenu.bas = tenu.gauche = tenu.droite = tenu.attaque = tenu.bouclier = false;
    tactileMasque = 0; frappe = false; protege = false;
    if (AMB.gyro) AMB.gyro.classList.remove('fort');
    if (document.documentElement.classList.contains('p3-rouge')) rouge(false);
    document.documentElement.classList.remove('p3-vert');
    reseau(false);
  };
  const rejouer = async mode => {
    if (ACTIF) return;
    await pret(); reveil();
    remiseAZero();
    ETAT_REEL = ETAT; REPLAY = true;
    ETAT = mode === 'combat' ? { e: 'BOSS_PHASE', i: 0, cp: 0, cm: false, verrou: true, fini: false } : { e: 'ANCHOR_INITIALIZATION', i: 0, cp: 0, cm: false, verrou: true, fini: false };
    executer();
  };
  function quitterRelecture() {
    remiseAZero(); deverrouiller();
    REPLAY = false; ETAT = ETAT_REEL; ACTIF = false;
  }
  // diagnostic (console) : état du mixage en cours
  const audioEtat = () => ({ contexte: AUD.ctx && AUD.ctx.state, musique: AUD.musicNom, joue: !!AUD.music, etouffe: !!AUD.etouffe, niveauMusique: AUD.music && AUD.music.niv, enCours: { ...AUD.actifs }, charges: Object.keys(AUD.pret), reglages: { ...AUD.v } });
  window.P3 = { demarrer, reprendre, lu, lancer, rejouer, audioEtat, programmeTactique, succession, ecrire: (cible, texte) => ecrire(cible, texte, () => {}, {}, true) };
  if (window.P3_ATTENTE) { const v = window.P3_ATTENTE; window.P3_ATTENTE = null; reprendre(v); }
})();
