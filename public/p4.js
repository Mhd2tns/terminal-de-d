/* =====================================================================
   PHASE IV — « LA GUERRE DES SOUVERAINS » : centre de surveillance tactique.
   Rendu et chorégraphies repris de la simulation V7 (override-radar-v7.html).
   La page n'a AUCUNE solution : elle affiche le brief envoyé par le serveur, transmet le choix,
   puis anime le résultat décidé par le serveur (api/p4.js). Le mode rejeu, disponible seulement
   après la fin officielle, rejoue la guerre localement sans jamais toucher à l'état officiel.
   ===================================================================== */
(() => {
  'use strict';
  const T = () => window.DTERM;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} } };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const reduitSys = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DEV = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

  /* ======================= STYLE (DA de la V7) ======================= */
  const CSS = `
:host{all:initial}
.cine,.cine *{user-select:none!important;-webkit-user-select:none!important;-moz-user-select:none!important;-ms-user-select:none!important;-webkit-touch-callout:none!important}
*{box-sizing:border-box}
#shade{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:#000b;color:#b9d7bf;font-family:Consolas,'Courier New',monospace;color-scheme:dark;opacity:1;transition:opacity .35s}
#shade.hidden{display:none}#shade.fade{opacity:0}
button{font:inherit;color:inherit;background:#102117;border:1px solid #42654b;border-radius:3px;padding:.55em .85em;cursor:pointer}
button:hover:not(:disabled),button:focus-visible{border-color:#b3e8b9;background:#203d29;outline:none}button:disabled{opacity:.35;cursor:not-allowed}
button.amber{color:#e5bc77;border-color:#80683b}button.red{color:#ef9c92;border-color:#80504b}button.primary{color:#d4f5d6;background:#254b30;border-color:#73a77d}button.small{font-size:11px;padding:4px 8px}
.hidden{display:none!important}
#console{width:min(92vw,1600px);height:92dvh;display:grid;grid-template-rows:42px minmax(0,1fr) 108px 28px;position:relative;background:#07130b;border:1px solid #52795a;box-shadow:0 0 60px #000,0 0 22px #345d3d44,inset 0 0 25px #406a3c22;border-radius:8px;overflow:hidden}
#console.boot{animation:boot .9s cubic-bezier(.2,.8,.2,1) both}
@keyframes boot{0%{transform:scaleY(.004) scaleX(.6);filter:brightness(4);opacity:.2}35%{transform:scaleY(.004) scaleX(1);filter:brightness(3);opacity:1}70%{transform:scaleY(1.02);filter:brightness(1.4)}100%{transform:none;filter:none}}
#console.shut{animation:shut .45s ease-in both}@keyframes shut{60%{transform:scaleY(.004);filter:brightness(3)}100%{transform:scaleY(.004) scaleX(0);opacity:0}}
.top{display:flex;align-items:center;justify-content:space-between;padding:0 16px;border-bottom:1px solid #355941;background:#09170e;gap:12px;font-size:12px;letter-spacing:.08em;min-width:0}
.top strong{color:#b4e9be;font-weight:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.live{color:#b1e6b6;white-space:nowrap}.live:before{content:'●';color:#82d995;margin-right:8px;text-shadow:0 0 8px #80f09a}
.right{display:flex;align-items:center;gap:12px;white-space:nowrap}#score{color:#d7b574}
.mapbox{position:relative;min-height:0;overflow:hidden;background:#061008}
canvas{width:100%;height:100%;display:block}
.crt{position:absolute;inset:0;pointer-events:none;z-index:20;border-radius:inherit;background:repeating-linear-gradient(0deg,#0005 0px,#0005 1px,transparent 1px,transparent 4px);box-shadow:inset 0 0 48px 6px #0009,inset 0 0 7px #b1db8a33}
.mapbox:after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 45%,#0007 100%);z-index:2}
.scan{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3}.scan:after{content:'';position:absolute;width:100%;height:7%;top:-10%;background:linear-gradient(transparent,#9ee6a10a,transparent);animation:scan 8s linear infinite}@keyframes scan{to{top:110%}}
.hud{position:relative;z-index:6;border-top:1px solid #3c6345;background:linear-gradient(#0e2014,#08130c);padding:8px 14px;min-width:0;min-height:0}
.hudhead{display:flex;justify-content:space-between;gap:10px;color:#91b59a;font-size:10px;letter-spacing:.1em;margin-bottom:6px;white-space:nowrap}.hudhead span:last-child{overflow:hidden;text-overflow:ellipsis}
.cards{display:flex;justify-content:center;align-items:center;gap:5px;height:72px;min-width:0}
.empty{font-size:12px;color:#64866c;letter-spacing:.06em;text-align:center}
.hero{position:relative;flex:1 1 0;max-width:98px;min-width:0;height:72px;padding:4px 2px;display:grid;justify-items:center;align-content:center;gap:3px;background:#10271a;border:1px solid #527c59;color:#bce7c4;animation:unlock .45s ease both}
.hero svg{width:25px;height:25px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.hero span{font-size:clamp(8px,.8vw,11px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.hero small{font-size:8px;color:#83b58f}
.hero.selected{border-color:#e3c88a;background:#34432b;box-shadow:0 0 13px #d8c07844}
@keyframes unlock{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:translateY(0)}}
.tooltip{position:absolute;bottom:calc(100% + 6px);left:50%;transform:translateX(-50%);width:230px;padding:10px;background:#0b1a10;border:1px solid #6b9772;color:#c5ddc8;font-size:11px;line-height:1.5;pointer-events:none;display:none;box-shadow:0 5px 20px #000;white-space:normal;text-align:left;z-index:9}
.hero .ic{position:relative;display:grid;place-items:center;width:25px;height:25px}
.hero .ic,.hero .rad,.hero .ok{overflow:visible;max-width:none;white-space:nowrap}
.hero .rad{position:absolute;inset:-6px;border-radius:50%;display:none;place-items:center;background:conic-gradient(transparent calc((1 - var(--p,0)) * 1turn),rgba(2,9,5,.84) 0);font-size:10px;color:#e8d9a6;text-shadow:0 0 3px #000}
.hero.recup .rad{display:grid}
.hero.recup,.hero.epuise,.hero.transit{cursor:not-allowed}
.hero.recup{border-color:#3b5241;background:#0c1a11;color:#a3b8a7}.hero.recup .ic svg,.hero.recup .nm{filter:grayscale(1);opacity:.6}.hero.recup small{color:#c9a46a}
.hero.transit{border-color:#3b5241;background:#0c1a11;color:#a3b8a7;opacity:.7}
.hero.epuise{filter:grayscale(1) brightness(.55);border-color:#2f4434;background:#0a140d}
.hero.epuise .ic:after{content:'';position:absolute;left:-4px;right:-4px;top:50%;height:1.6px;background:#d4ddd6;transform:rotate(-35deg)}
.hero .ok{position:absolute;top:3px;right:5px;font-size:10px;line-height:1;color:#a9dcb4;display:none}.hero.epuise .ok{display:block}
.hero.retour{animation:retour 1.2s ease}@keyframes retour{0%{filter:grayscale(1);box-shadow:0 0 0 #8ff0b0}35%{box-shadow:0 0 18px #8ff0b0aa}100%{filter:none;box-shadow:none}}
.cards.dense .hero .ic{width:20px;height:20px}.cards.dense .hero svg{width:20px;height:20px}.cards.dense .hero small{font-size:7px}
.hero span.tooltip{white-space:normal;max-width:none;overflow:visible;font-size:11px}
.hero:hover .tooltip,.hero:focus-visible .tooltip{display:block}
.foot{z-index:9;display:flex;align-items:center;justify-content:space-between;gap:10px;background:#08110b;border-top:1px solid #284231;padding:0 12px;white-space:nowrap;font-size:10px;letter-spacing:.1em;color:#5f8467}
#cdtxt{color:#c9a46a;overflow:hidden;text-overflow:ellipsis}
.marker{position:absolute;transform:translate(-50%,-50%);z-index:5;display:flex;align-items:center;gap:7px;background:#0c1a11f5;border:1px solid #b18c4f;color:#e5c181;font-size:10px;letter-spacing:.04em;padding:6px 9px;white-space:nowrap;box-shadow:0 0 13px #ddbd6630;animation:appear .24s ease;text-align:left;line-height:1.35}
.marker b{font-size:17px;border:1px solid currentColor;width:23px;height:23px;flex:0 0 23px;display:grid;place-items:center;border-radius:50%;animation:pulse 1.8s infinite}
.marker small{display:block;color:#b99a63;font-size:9px}.marker.red{color:#f18a83;border-color:#b15c55}.marker.red small{color:#c77d76}
.marker.white{color:#f2f2ee;border-color:#c8c8c0;background:#111a14f5}.marker.white small{color:#bfc6bf}
@keyframes pulse{50%{box-shadow:0 0 14px currentColor}}
.marker b{position:relative}.marker:not(.red):not(.white) b i{position:absolute;left:50%;top:50%;width:23px;height:23px;margin:-11.5px 0 0 -11.5px;border-radius:50%;border:2px solid #e5c181;opacity:0;pointer-events:none;animation:onde 1.5s cubic-bezier(.2,.6,.35,1) infinite}
.marker b i+i{animation-delay:.75s}.marker.calme b i{animation:none;opacity:0}
@keyframes onde{0%{transform:scale(1);opacity:.85}100%{transform:scale(3.6);opacity:0}}@keyframes appear{from{opacity:0;scale:.96}to{opacity:1;scale:1}}
.modal{position:absolute;inset:0;z-index:7;display:grid;place-items:center;pointer-events:none}
.modal:before{content:'';position:absolute;inset:0;background:#0004;pointer-events:none}
.brief{width:min(590px,88%);position:relative;pointer-events:auto;background:linear-gradient(150deg,#13271bf5,#09170ff7);border:1px solid #947747;box-shadow:0 14px 50px #000b,0 0 24px #c7a65a16;animation:appear .25s ease;padding:18px 22px;color:#c1dcc4;max-height:96%;display:flex;flex-direction:column;min-height:0;font-size:clamp(11px,1vw,14px)}
.brief.incident{border-color:#9f5852}.kicker{color:#e6bc76;font-size:11px;letter-spacing:.12em}.incident .kicker{color:#ef9286}
.brief h2{color:#e2ead7;font-size:clamp(16px,1.8vw,24px);margin:8px 0 12px;font-weight:normal}
.bbody{min-height:0;overflow:hidden}.brief p{line-height:1.55;margin:9px 0}
.objective{border-top:1px solid #385440;padding-top:10px;color:#a6d8b0}
.pager{display:flex;justify-content:flex-end;align-items:center;gap:8px;font-size:10px;color:#7fa487}
.actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}
.selectedinfo{display:flex;align-items:center;justify-content:center;gap:14px;min-height:84px;padding:8px 10px;border:1px solid #354f3b;background:#08170e;color:#a6c8ad;font-size:12px;margin-top:10px;flex:0 0 auto}
.previewhero{flex:0 0 114px;width:114px;height:68px;animation:cardPop .28s cubic-bezier(.2,.8,.2,1) both}.previewhero span{font-size:11px}.previewhero small{font-size:7px}
.previewdesc{flex:1;max-width:300px;line-height:1.45;color:#bdd9c2}
@keyframes cardPop{from{transform:translateY(12px) scale(.9);opacity:0}to{transform:translateY(0) scale(1);opacity:1}}
.repli{font-size:10px;color:#7fa487;margin-left:auto;align-self:center}
.result{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);z-index:8;width:min(560px,85%);text-align:center;pointer-events:none;background:#07170eeb;border-block:1px solid #92ca9e;box-shadow:0 0 55px #183e2380;padding:22px 14px;animation:appear .25s ease}
.result.bad{border-color:#c87369;color:#f0a198;background:#220e0de8}.result.neutral{border-color:#8aa08e;background:#0d1610ea}
.result strong{display:block;font-size:clamp(18px,3vw,34px);letter-spacing:.09em;color:#a6edb7;text-shadow:0 0 14px #76d18b66}
.result.bad strong{color:#f0a198}.result.neutral strong{color:#c5d6c8;text-shadow:none}.result p{margin:8px 0 0;font-size:12px;line-height:1.5}
.toast{position:absolute;right:12px;top:44px;z-index:6;max-width:280px;padding:9px 12px;border-left:2px solid #cda86a;background:#0c1b11ee;color:#d9bd87;font-size:11px;line-height:1.5;pointer-events:none;animation:appear .3s ease}
.alertbar{position:absolute;left:12px;bottom:10px;font-size:10px;color:#7a9c80;z-index:4;pointer-events:none}
.comm{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);z-index:6;width:min(680px,84%);background:rgba(4,13,8,.84);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);border:1px solid #4d7657;border-left:4px solid var(--c,#9fd8a9);padding:12px 18px 10px;cursor:pointer;animation:appear .2s ease;box-shadow:0 8px 30px #000c,0 0 0 1px #00000080}
.comm .who{font-size:clamp(12px,1.05vw,14px);font-weight:700;letter-spacing:.16em;color:var(--c,#9fd8a9);display:flex;justify-content:space-between;gap:8px;text-shadow:0 0 8px color-mix(in srgb,var(--c,#9fd8a9) 45%,transparent)}
.comm .txt{font-size:clamp(14px,1.35vw,17px);line-height:1.5;color:#eef8ef;min-height:3em;margin-top:6px;text-shadow:0 1px 2px #000}
.comm.majeur{width:min(760px,90%);border:1px solid color-mix(in srgb,var(--c) 70%,#000);border-left:6px solid var(--c);background:rgba(10,9,4,.9);box-shadow:0 0 26px color-mix(in srgb,var(--c) 30%,transparent),0 10px 34px #000d}
.comm.majeur .who{font-size:clamp(13px,1.2vw,16px)}.comm.majeur .txt{font-size:clamp(15px,1.5vw,19px)}
.comm .cb{display:flex;justify-content:flex-end;gap:6px;margin-top:6px}.comm .cb button{font-size:10px;padding:3px 8px}
.panel{position:absolute;z-index:15;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,90%);max-height:90%;display:flex;flex-direction:column;background:linear-gradient(150deg,#13271bf8,#09170ffa);border:1px solid #5f8a66;padding:16px 18px;box-shadow:0 14px 50px #000c;font-size:12px}
.panel h3{margin:0 0 10px;font-weight:normal;letter-spacing:.12em;color:#b4e9be;font-size:13px}
.jl{display:grid;gap:5px;min-height:0;overflow:hidden}.jl div{line-height:1.4}.jl b{font-weight:normal;color:var(--c);margin-right:6px}
.prow{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px}
.opt{display:grid;grid-template-columns:130px 1fr;gap:8px 12px;align-items:center}.opt input[type=range]{width:100%;accent-color:#86dda0}
#uk0box{position:absolute;z-index:12;left:50%;top:48%;transform:translate(-50%,-50%);width:min(620px,88%);height:min(330px,70%);background:#0c0f0dfa;border:1px solid #d9d9d0;box-shadow:0 0 40px #ffffff1a,0 0 0 1px #000;padding:14px 18px;overflow:hidden;color:#eceee8;display:flex;flex-direction:column}
#uk0box .hd{font-size:11px;letter-spacing:.14em;line-height:1.7;color:#f4c0bb;white-space:pre-wrap;flex:0 0 auto}
#uk0box .flux{position:relative;flex:1;min-height:0;overflow:hidden;margin-top:10px;border-top:1px solid #ffffff33;padding-top:8px;font-size:15px;letter-spacing:.06em;line-height:1.35;word-break:break-all}
#uk0box .flux span{display:inline;margin-right:.5em}#uk0box .flux span.g{text-shadow:-2px 0 #ff2a2a99,2px 0 #2affff88}
#uk0box.tear .flux{transform:translateX(var(--dx,6px));clip-path:inset(var(--y1,20%) 0 var(--y2,60%) 0)}
#uk0box.shake{animation:sh .12s steps(2) infinite}@keyframes sh{50%{transform:translate(calc(-50% + 3px),calc(-48% - 2px))}}
.rgb #map{filter:drop-shadow(2px 0 0 #ff303055) drop-shadow(-2px 0 0 #30ffff44)}
#black{position:absolute;inset:0;z-index:30;background:#000;pointer-events:all;transform-origin:center}
#black.on{animation:off .16s ease-in both}@keyframes off{from{opacity:0;transform:scaleY(1)}to{opacity:1}}
 #acq{position:absolute;inset:0;z-index:14;display:grid;place-items:center;background:radial-gradient(ellipse at center,#020804cc,#000d 70%)}
#acq .box{text-align:center;display:grid;justify-items:center;gap:14px}
#acq .obj{position:relative;width:110px;height:110px;display:grid;place-items:center}
#acq .obj b{width:34px;height:34px;border:2px solid #f2f2ec;box-shadow:0 0 22px #ffffff88,inset 0 0 10px #ffffff55;background:#1b211d}
#acq .obj i{position:absolute;inset:0;border:1px solid #d9e6dc;border-radius:50%;opacity:0}
#acq .t1{font-size:clamp(20px,3vw,36px);letter-spacing:.14em;color:#e9f1e6;text-shadow:0 0 16px #a6edb766;opacity:0}
#acq .t2{font-size:clamp(11px,1.2vw,14px);letter-spacing:.3em;color:#a6d8b0;opacity:0}
#acq.on .obj b{animation:acqo 1.1s cubic-bezier(.2,.8,.2,1) both}
#acq.on .obj i{animation:acqr 2.2s ease-out infinite}#acq.on .obj i:nth-child(2){animation-delay:.6s}#acq.on .obj i:nth-child(3){animation-delay:1.2s}
#acq .t3{font-size:11px;letter-spacing:.25em;line-height:1.9;color:#8fb898;opacity:0}#acq.on .t1{animation:acqt .7s .9s ease both}#acq.on .t2{animation:acqt .7s 1.5s ease both}#acq.on .t3{animation:acqt .7s 2.2s ease both}
@keyframes acqo{0%{transform:scale(.2) rotate(45deg);opacity:0;filter:brightness(3)}60%{transform:scale(1.15) rotate(0)}100%{transform:none;opacity:1}}
@keyframes acqr{0%{transform:scale(.3);opacity:.8}100%{transform:scale(1.6);opacity:0}}
@keyframes acqt{from{opacity:0;transform:translateY(6px);letter-spacing:.4em}to{opacity:1;transform:none}}
.rfx #acq .obj i{animation:none!important}
#fin .big{font-size:clamp(16px,2.2vw,26px);letter-spacing:.1em;color:#d9e9db;margin:6px 0 10px}
#dev{position:absolute;right:8px;bottom:34px;z-index:25;display:flex;gap:4px}#dev button{font-size:9px;padding:3px 6px;opacity:.75}
@media(max-height:650px){#console{height:96dvh;grid-template-rows:30px minmax(0,1fr) 82px 24px}.hud{padding:4px 9px}.cards,.hero{height:53px}.hero svg{width:20px;height:20px}.hero small{display:none}.hudhead{margin-bottom:3px}.brief{padding:10px 14px}.brief h2{margin:4px 0}.brief p{margin:4px 0}.actions{margin-top:6px}.selectedinfo{margin-top:5px;min-height:58px;padding:4px 8px}.previewhero{height:50px}.previewhero svg{width:20px;height:20px}.previewdesc{font-size:10px}.top{font-size:10px}.comm{bottom:26px}}
@media(max-width:850px){#console{width:98vw}.top{padding:0 8px;font-size:9px}.top strong{max-width:42%}.right{gap:6px}#score{display:none}.cards{gap:3px}.hero svg{width:20px;height:20px}.hero small{display:none}.hudhead{font-size:9px}.tooltip{width:160px}.hero{height:58px}.brief{font-size:11px}.brief p{line-height:1.3}.comm{width:calc(100% - 28px)}.foot{font-size:8px}}
@media(prefers-reduced-motion:reduce){.scan:after,.marker b,.hero,.hero.retour{animation:none}.marker b i{animation-duration:3s!important}}
.rfx .scan:after,.rfx .marker b{animation:none}`;

  const HTML = `<div id="shade" class="hidden cine"><main id="console" role="dialog" aria-label="Centre de surveillance tactique">
<header class="top"><strong>OVERRIDE // CENTRE DE SURVEILLANCE</strong><div class="right"><span id="score"></span><span id="count">09 FRONTS ACTIFS</span><span class="live">SIGNAL ACTIF</span><button class="small" id="bn" title="Afficher les noms des signatures" aria-pressed="false">NOMS</button><button class="small" id="bj" title="Journal des communications">JOURNAL</button><button class="small" id="bo" title="Son et effets">RÉGLAGES</button><button class="small amber hidden" id="bq">QUITTER LA RELECTURE</button></div></header>
<section class="mapbox" id="mapbox"><canvas id="map"></canvas><div class="scan"></div><div id="markers"></div><div class="toast hidden" id="toast"></div>
<div class="modal hidden" id="modal"><div class="brief" id="brief"><div class="kicker" id="kicker"></div><h2 id="title"></h2><div class="bbody" id="bbody"><p id="desc"></p><p class="objective" id="objective"></p></div><div class="pager hidden" id="pager"><span id="pg"></span><button class="small" id="pnext">SUITE ▸</button></div><div id="selectedinfo" class="selectedinfo"></div><div class="actions" id="actions"></div></div></div>
<div class="result hidden" id="result"><strong id="resultTitle"></strong><p id="resultText"></p></div>
<div class="comm hidden" id="comm"><div class="who"><span id="cwho"></span><span id="cnum"></span></div><div class="txt" id="ctxt"></div><div class="cb"><button id="cpass">PASSER ▸▸</button></div></div>
<div id="uk0box" class="hidden"><div class="hd" id="uk0hd"></div><div class="flux" id="uk0flux"></div></div>
<div class="alertbar">● ALLIÉS &nbsp; <span style="color:#dc756b">● HOSTILES</span> &nbsp; <span style="color:#d7b574">! INTERVENTION</span> &nbsp; <span style="color:#e2867e">! IMPRÉVU</span></div></section>
<section class="hud"><div class="hudhead"><span>RÉSERVE OPÉRATIONNELLE // UNITÉS DISPONIBLES</span><span id="availableCount">03 DISPONIBLES</span></div><div id="cards" class="cards"></div></section>
<footer class="foot"><span>SURVEILLANCE MULTIVERSELLE</span><span id="cdtxt"></span><span>CANAL 04 // SÉCURISÉ</span></footer>
<div class="panel hidden" id="jpanel"><h3>JOURNAL DES COMMUNICATIONS</h3><div class="jl" id="jl"></div><div class="prow"><button class="small" id="jprev">◂</button><span id="jpg"></span><button class="small" id="jnext">▸</button><button class="small" id="jclose">FERMER</button></div></div>
<div class="panel hidden" id="opanel"><h3>RÉGLAGES</h3><div class="opt"><label for="vg">Volume général</label><input id="vg" type="range" min="0" max="1" step=".05"><label for="vm">Musique</label><input id="vm" type="range" min="0" max="1" step=".05"><label for="vs">Effets</label><input id="vs" type="range" min="0" max="1" step=".05"><label for="vmute">Couper le son</label><input id="vmute" type="checkbox"><label for="vfx">Effets réduits</label><input id="vfx" type="checkbox"></div><div class="prow"><span></span><button class="small" id="oclose">FERMER</button></div></div>
<div class="panel hidden" id="fin"><h3 id="fintitle">SURVEILLANCE TERMINÉE // TERRE-001</h3><div class="big" id="finbig"></div><p id="fintxt" style="line-height:1.6;margin:0"></p><div class="prow"><span></span><button class="primary" id="finok">RETOUR AU TERMINAL</button></div></div>
<div id="acq" class="hidden"><div class="box"><div class="obj"><i></i><i></i><i></i><b></b></div><div class="t1">OBJET RÉCUPÉRÉ</div><div class="t2">APPAREIL MYSTÉRIEUX DE NASS</div><div class="t3">ORIGINE : TERRE-001<br>STATUT : VERROUILLÉ</div></div></div><div id="black" class="hidden"></div><div class="crt"></div></main></div>`;

  let host, root, $, cv, c;
  const monter = () => {
    if (host) return;
    host = document.createElement('div'); host.id = 'p4-host';
    root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style>${HTML}`;
    document.body.appendChild(host);
    $ = id => root.getElementById(id);
    cv = $('map'); c = cv.getContext('2d');
    new ResizeObserver(resize).observe($('mapbox'));
    brancher();
  };

  /* ======================= DONNÉES PUBLIQUES DE LA CARTE (V7) ======================= */
  const W = 1000, H = 700, TAU = Math.PI * 2, G = '#86dda0', R = '#ff6058', sin = Math.sin, cos = Math.cos, abs = Math.abs;
  // ordre des points = ordre des chorégraphies de la V7 ; g : 1 = D., 0 = Nass
  const F = [
    { x: 192, y: 163, r: 82, n: ['Jade', 'Yessiii', 'Wolf'], g: [1, 1, 0], title: 'L’héritage de Prométhée' },
    { x: 490, y: 151, r: 85, n: ['BennyUF', 'Bayek', '_Skull'], g: [1, 0, 0], title: 'Le retour des invaincus' },
    { x: 797, y: 167, r: 88, n: ['Moonstoness', 'Akumae'], g: [1, 0], title: 'La guerre des âmes' },
    { x: 163, y: 356, r: 83, n: ['Jeddzeh', 'MickySH', 'Oka', 'Zakenemaru'], g: [1, 0, 0, 0], title: 'Le dernier serment des Doyens' },
    { x: 485, y: 349, r: 83, n: ['TaoBigz', 'Bisaac'], g: [1, 0], title: 'Les survivants de la boucle' },
    { x: 819, y: 370, r: 87, n: ['Yomsito', 'Nawarma', 'Catlair'], g: [1, 1, 0], title: 'Fraternité brisée' },
    { x: 201, y: 549, r: 79, n: ['HoteruXIII', 'NiRM', 'Sadek'], g: [1, 0, 0], title: 'La fin du silence' },
    { x: 500, y: 550, r: 78, n: ['Fujiwara', 'Leïman'], g: [1, 0], title: 'Le dernier banquet' },
    { x: 793, y: 555, r: 78, n: ['Wassko', 'Malcolm'], g: [1, 0], title: 'Les cicatrices de Terre-0000' },
  ];
  const ROUGES = new Set(F.flatMap(f => f.n.filter((n, j) => !f.g[j])).map(n => n.toUpperCase()));
  const info = { Jade: ['cpu', 'Analyse et conception de technologies avancées.'], Yessiii: ['shield', 'Force et résistance physique exceptionnelles.'], BennyUF: ['target', 'Précision absolue à distance.'], Moonstoness: ['moon', 'Avatar de Khonshu, régénération et énergie mystique.'], Jeddzeh: ['water', 'Maîtrise aquatique et créatures marines.'], TaoBigz: ['dna', 'Adaptation progressive aux blessures survivables.'], Yomsito: ['sun', 'Énergie solaire, vol et projection énergétique.'], Nawarma: ['cube', 'Restructure la matière non vivante.'], HoteruXIII: ['mask', 'Imitation physique, vocale et biométrique.'], Foxeyssy: ['brain', 'Stratégie, coordination et infiltration.'], Fujiwara: ['bowl', 'Alchimie culinaire, soins et amplification.'], Kaiser_MBE: ['eye', 'Observation du passé, du présent et du futur.'], Lacro: ['portal', 'Magie dimensionnelle et portails.'], Wassko: ['gem', 'Altération de la réalité, conséquences imprévisibles.'] };
  const iconPaths = { cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>', shield: '<path d="M12 2l9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V7z"/>', target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>', moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>', water: '<path d="M2 7q5-5 10 0t10 0M2 12q5-5 10 0t10 0M2 17q5-5 10 0t10 0"/>', dna: '<path d="M5 2c0 10 14 10 14 20M19 2C19 12 5 12 5 22M7 5h10M8 9h8M8 15h8M7 19h10"/>', sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>', cube: '<path d="M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>', mask: '<path d="M3 4l9 3 9-3v10c-4 8-14 8-18 0zM6 10l4 2m4 0 4-2"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', brain: '<path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 4 3 3 0 0 0 3-2V5a3 3 0 0 0-3-2zM15 3a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 4 3 3 0 0 1-3-2"/><path d="M6 11h3m6 0h3M8 16h1m6 0h1"/>', bowl: '<path d="M3 11h18c0 6-4 9-9 9s-9-3-9-9zM8 3q-3 3 0 5m5-5q-3 3 0 5m5-5q-3 3 0 5"/>', portal: '<ellipse cx="12" cy="12" rx="8" ry="10"/><ellipse cx="12" cy="12" rx="4" ry="7"/>', gem: '<path d="M7 3h10l5 7-10 12L2 10zM2 10h20M7 3l5 19 5-19"/>' };
  const RESERVE0 = ['Kaiser_MBE', 'Lacro', 'Foxeyssy'], CMD = [500, 58];
  const NASS_QG = [640, 606], UK = { x: 318, y: 470, r: 112, k: .58 };

  /* ======================= CHORÉGRAPHIES DES FRONTS (V7, inchangées) ======================= */
  const clamp = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k, ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, phase = (t, p, o = 0) => ((t + o) % p + p) % p / p, event = (t, p, o) => ((t - o) % p + p) % p;
  function peak(q, k, w) { const d = abs(q - k); return Math.max(0, 1 - Math.min(d, 1 - d) / w); }
  function rgba(h, a) { return `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${clamp(a)})`; }
  function circle(x, y, r, stroke, fill, w = 1) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } }
  function line(x, y, a, b, col, w = 1) { c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
  function dot(x, y, col, r = 3, a = 1) { c.save(); c.globalAlpha = a; c.shadowBlur = 8; c.shadowColor = col; circle(x, y, r, null, col); c.shadowBlur = 0; circle(x, y, r * .35, null, '#dbe9d7'); c.restore(); }
  function blast(x, y, col, p, r = 26) { if (p < 0 || p > 1) return; circle(x, y, 2 + r * p, rgba(col, (1 - p) * .85), rgba(col, (1 - p) * .1), 1.4); if (p < .25) circle(x, y, 3 + p * 10, null, rgba(col, .4 * (1 - p / .25))); for (let j = 0; j < 6; j++) { const a = j * TAU / 6 + .3; line(x + cos(a) * (3 + r * p * .6), y + sin(a) * (3 + r * p * .6), x + cos(a) * (6 + r * p), y + sin(a) * (6 + r * p), rgba(col, (1 - p) * .7), 1); } }
  const wolfGroups = [{ t: .5, a: -1.1, r: 145, n: 3 }, { t: 2.9, a: .15, r: 140, n: 2 }, { t: 5.1, a: 1.75, r: 151, n: 3 }, { t: 7.8, a: 3.05, r: 130, n: 2 }, { t: 10, a: 4.6, r: 150, n: 3 }, { t: 12.9, a: 5.183185307, r: 145, n: 3 }], wp = 15.4, polar = (a, r) => [cos(a) * r, sin(a) * r];
  function wolf(t) { const q = phase(t, wp) * wp, i = wolfGroups.findIndex(g => g.t > q); let a, b; if (i === 0) { a = { ...wolfGroups.at(-1), t: wolfGroups.at(-1).t - wp, a: wolfGroups.at(-1).a - TAU }; b = wolfGroups[0]; } else if (i < 0) { a = wolfGroups.at(-1); b = { ...wolfGroups[0], t: wolfGroups[0].t + wp, a: wolfGroups[0].a + TAU }; } else { a = wolfGroups[i - 1]; b = wolfGroups[i]; } const k = ease((q - a.t - 1.05) / (b.t - a.t - 1.35)); return polar(lerp(a.a, b.a, k) + sin(q * 2.7) * .035, lerp(a.r, b.r, k) + sin(k * Math.PI) * 18); }
  function tank(t) { const q = phase(t, wp) * wp, idx = wolfGroups.reduce((n, g, i) => q >= g.t ? i : n, -1), a = idx >= 0 ? wolfGroups[idx] : { ...wolfGroups.at(-1), t: wolfGroups.at(-1).t - wp, a: wolfGroups.at(-1).a - TAU }, b = idx > 0 ? wolfGroups[idx - 1] : idx === 0 ? { ...wolfGroups.at(-1), a: wolfGroups.at(-1).a - TAU } : wolfGroups[4]; const angle = lerp(b.a, a.a, ease((q - a.t + .12) / .65)); let recoil = 0; for (let j = 0; j < a.n; j++) { const d = q - a.t - j * .22 - .65; if (d >= 0 && d < .22) recoil += 5 * sin(Math.PI * d / .22); } return { p: polar(angle, 48 - recoil), angle }; }
  const forms = [[-1, -1, 1, -1, 4], [1, 1, -1, 1, 6], [-1, -1, -1, 1, 3], [1, 1, 1, -1, 8], [-1, -1, 1, -1, 5], [1, 1, -1, 1, 7], [1, 1, 1, -1, 4], [-1, -1, -1, 1, 6]], cycle = forms.reduce((s, f) => s + f[4] * .15 + .52, 0);
  function duel(t) { let e = phase(t, cycle) * cycle, i = 0; while (i < forms.length - 1 && e >= forms[i][4] * .15 + .52) e -= forms[i++][4] * .15 + .52; const f = forms[i], n = forms[(i + 1) % forms.length], m = f[4] * .15, move = e >= m, k = move ? ease((e - m) / .52) : 0, a = [lerp(f[0], n[0], k) * 18, lerp(f[1], n[1], k) * 18], b = [lerp(f[2], n[2], k) * 18, lerp(f[3], n[3], k) * 18]; if (move) { const arc = sin(k * Math.PI) * 5; a[0] += arc; a[1] -= arc; b[0] -= arc; b[1] += arc; } const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, angle = Math.atan2(b[1] - a[1], b[0] - a[0]), hp = e % .15 / .15, d = move ? 7 : 7 - 3 * sin(hp * Math.PI), drift = sin(t * .6) * 4; return { p: [[mx - cos(angle) * d + drift, my - sin(angle) * d], [mx + cos(angle) * d + drift, my + sin(angle) * d]], move, e, hp, angle }; }
  const chasePath = [[0, 312, 166, 412, 238], [.7, 282, 149, 328, 175], [1.05, 257, 139, 280, 150], [1.45, 229, 181, 252, 159], [1.9, 272, 237, 240, 198], [2.25, 322, 251, 282, 240], [2.65, 349, 223, 323, 249], [3, 373, 202, 351, 219], [3.5, 373, 202, 310, 264], [4.05, 373, 202, 315, 267], [4.45, 373, 202, 352, 221], [4.7, 373, 202, 365, 210], [5.05, 435, 170, 384, 197], [5.6, 474, 215, 444, 175], [6, 475, 264, 468, 237], [6.35, 448, 300, 474, 273], [6.7, 396, 320, 432, 307], [7.05, 377, 303, 405, 318], [7.55, 360, 281, 376, 301], [8, 360, 281, 421, 326], [8.65, 360, 281, 426, 326], [9.05, 360, 281, 379, 292], [9.45, 304, 245, 350, 279], [9.9, 258, 261, 288, 247], [10.35, 243, 302, 264, 270], [10.8, 280, 340, 248, 316], [11.3, 338, 326, 282, 338], [11.8, 391, 288, 340, 320], [12.4, 394, 224, 393, 272], [13, 350, 178, 399, 243], [14, 312, 166, 412, 238]], strikes = [[1.06, 22], [1.49, 28], [2, 36], [2.28, 19], [2.72, 24], [4.72, 64], [5.61, 23], [6.03, 29], [6.38, 34], [6.76, 23], [7.12, 28], [9.1, 74], [9.91, 28], [10.37, 21], [10.82, 32], [11.31, 26], [11.83, 39], [12.48, 30]];
  function chase(t) { const q = phase(t, 14) * 14; let i = 0; while (i < chasePath.length - 2 && q > chasePath[i + 1][0]) i++; const a = chasePath[i], b = chasePath[i + 1], k = ease((q - a[0]) / (b[0] - a[0])); return [[(lerp(a[1], b[1], k) - 380) * .43, (lerp(a[2], b[2], k) - 230) * .43], [(lerp(a[3], b[3], k) - 380) * .43, (lerp(a[4], b[4], k) - 230) * .43]]; }
  function pos(i, t) { const f = F[i]; let a = [], q; if (i === 0) a = [[0, 0], tank(t).p.map(v => v * .43), wolf(t).map(v => v * .43)]; if (i === 1) { q = phase(t, 6.6); const h = peak(q, .4, .31), a0 = t * 2.7; a = [[-29 + sin(t * .45) * 9, 8 + cos(t * .52) * 11], [20 - 40 * h + cos(a0) * 12, -10 + sin(a0) * 12], [28 - 39 * peak(q, .74, .24) + cos(a0 + 2.7) * 12, 18 + sin(a0 + 2.7) * 12]]; } if (i === 2) { q = phase(t, 8.2); a = [[-32 + sin(t * .72) * 12, cos(t * .77) * 24 + 15 * peak(q, .24, .1)], [33 + cos(t * .66) * 10, sin(t * .83) * 22 - 17 * peak(q, .67, .1)]]; } if (i === 3) a = [[sin(t * 1.25) * 26 + sin(t * 2.1) * 12, cos(t * 1.45) * 24 + sin(t * .6) * 13], [27 + cos(t * 1.6) * 23, -36 + sin(t * 1.6) * 12], [47 + sin(t * .63) * 7, 18 + cos(t * .8) * 13], [-47 + cos(t * .54) * 6, -8 + sin(t * .75) * 18]]; if (i === 4) a = duel(t).p; if (i === 5) { q = phase(t, 4.3); const a0 = q * TAU, r = 44 * (.16 + .84 * abs(sin(a0))); a = [[cos(a0 + .35) * r, sin(a0) * r * .9], [-43 + sin(t * .5) * 8, 28 + cos(t * .4) * 8], [sin(t * .35) * 7, cos(t * .41) * 8]]; } if (i === 6) { q = phase(t, 9.4); a = [[-45 + peak(q, .45, .32) * 56, -24 + sin(t * .8) * 6], [27 + sin(t * 1.9) * 17, cos(t * 1.9) * 21], [39 + sin(t * .27) * 6, -24 + cos(t * .37) * 5]]; } if (i === 7) a = chase(t); if (i === 8) a = [[20 + cos(t * .3) * 13, -39 + sin(t * .24) * 7], [sin(t * .69) * 18 + 5, cos(t * .69) * 14 - 2]]; return a.map(p => [p[0] + f.x, p[1] + f.y]); }
  function trail(i, j, t, count, step) { for (let k = count; k >= 1; k--) { const p = pos(i, t - k * step)[j]; dot(...p, F[i].g[j] ? G : R, 1.6, (1 - k / (count + 1)) * .26); } }
  function shield(x, y, ang, col, a, r = 13) { c.beginPath(); c.arc(x, y, r, ang - .9, ang + .9); c.strokeStyle = rgba(col, a); c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.arc(x, y, r + 4, ang - .76, ang + .76); c.strokeStyle = rgba(col, a * .3); c.lineWidth = 1; c.stroke(); }
  function projectile(i, t, from, to, col, period, offset, dur = .55, kind = 'hit', radius = 19, web = false) { const dt = event(t, period, offset), p = dt / dur, start = t - dt; if (dt > dur + .48) return; const a = pos(i, start)[from], b = pos(i, start + dur)[to], angle = Math.atan2(a[1] - b[1], a[0] - b[0]); let end = b.slice(); if (kind === 'block') end = [b[0] + cos(angle) * 13, b[1] + sin(angle) * 13]; if (kind === 'miss') end = [b[0] + cos(angle + Math.PI / 2) * 23 - cos(angle) * 15, b[1] + sin(angle + Math.PI / 2) * 23 - sin(angle) * 15]; if (kind === 'block' && dt > dur - .2 && dt < dur + .25) shield(...pos(i, t)[to], angle, to === 0 && i === 2 ? '#a9d8fa' : to === 1 && i === 2 ? '#cc88f4' : col, clamp(1 - abs(dt - dur) / .27)); if (p <= 1) { const k = Math.max(0, p - .23), x = lerp(a[0], end[0], p), y = lerp(a[1], end[1], p); line(lerp(a[0], end[0], k), lerp(a[1], end[1], k), x, y, rgba(col, .7), web ? 1.3 : 2); dot(x, y, col, web ? 2.3 : 3); if (web) for (let j = 0; j < 3; j++) { const z = p - j * .04; if (z > 0) circle(lerp(a[0], end[0], z), lerp(a[1], end[1], z), 2 + j, rgba('#e2e8de', .45 - j * .1)); } } else if (kind !== 'miss') blast(...end, web ? '#f5c99b' : col, (dt - dur) / .48, kind === 'block' ? radius * .65 : radius); }
  function pulse(i, t, j, col, period, offset, r = 25, duration = .65) { const q = event(t, period, offset); if (q < duration) blast(...pos(i, t - q)[j], col, q / duration, r); }
  function melee(i, t, j, k, period, offset, col = '#e6d9ac', r = 13) { const dt = event(t, period, offset); if (dt > .25) return; const p = pos(i, t - dt); if (Math.hypot(p[j][0] - p[k][0], p[j][1] - p[k][1]) < 40) blast((p[j][0] + p[k][0]) / 2, (p[j][1] + p[k][1]) / 2, col, dt / .25, r); }
  function fx(i, t, p) {
    if (i === 0) { const a = tank(t).angle; line(...p[0], ...p[1], rgba('#91d2e8', .8), 1.4); circle(...p[0], 5, rgba('#91d2e8', .55)); shield(...p[1], a, '#91d2e8', .85, 7); for (const g of wolfGroups) for (let j = 0; j < g.n; j++) { const dt = event(t, wp, g.t + j * .22), dur = .65; if (dt > dur + .42) continue; const from = pos(i, t - dt)[2], b = pos(i, t - dt + dur)[1], ang = Math.atan2(from[1] - b[1], from[0] - b[0]), end = [b[0] + cos(ang) * 7, b[1] + sin(ang) * 7]; if (dt < dur) { const k = dt / dur, l = Math.max(0, k - .24); line(lerp(from[0], end[0], l), lerp(from[1], end[1], l), lerp(from[0], end[0], k), lerp(from[1], end[1], k), '#d9b685', 1.8); dot(lerp(from[0], end[0], k), lerp(from[1], end[1], k), '#e8c99a', 2.2); } else blast(...end, '#e8c99a', (dt - dur) / .42, 14); } }
    if (i === 1) { projectile(i, t, 0, 1, '#dce6c5', 2.9, .05, .22, 'miss', 10); projectile(i, t, 0, 2, '#dce6c5', 3.7, 1.9, .25, 'hit', 10); for (const o of [1.9, 2.14, 2.38, 2.84]) melee(i, t, 0, 1, 6.6, o); for (const o of [4.1, 4.35, 4.63, 4.9]) melee(i, t, 0, 2, 6.6, o); }
    if (i === 2) { const blue = '#a9d8fa', violet = '#cc88f4'; circle(...p[0], 15 + sin(t * .8) * 3, rgba(blue, .23)); circle(...p[1], 18 + cos(t * .8) * 4, rgba(violet, .26)); for (const a of [[0, 1, .25, .65, 'block'], [0, 1, .58, .67, 'miss'], [1, 0, 1.55, .62, 'miss'], [1, 0, 2.05, .55, 'block'], [1, 0, 3.8, .65, 'hit'], [0, 1, 4.9, .5, 'miss'], [0, 1, 5.2, .7, 'hit'], [1, 0, 6.75, .65, 'block']]) projectile(i, t, a[0], a[1], a[0] === 0 ? blue : violet, 8.2, a[2], a[3], a[4], 27); }
    if (i === 3) { const water = '#73c9e8', fire = '#f39856', electric = '#b7cfff'; for (const a of [[2, 0, fire, 4.7, .3, .67, 'miss', 29], [2, 0, fire, 4.7, .8, .68, 'hit', 27], [3, 0, water, 4.7, 1.5, .57, 'block', 24], [3, 0, water, 4.7, 1.91, .54, 'miss', 24], [0, 3, '#90e4d7', 5.9, 2.4, .51, 'hit', 20], [2, 0, fire, 7.9, 3.3, .51, 'miss', 30]]) projectile(i, t, ...a); const q = event(t, 2.8, .75); if (q < .18) { const a = p[1], b = p[0]; c.beginPath(); c.moveTo(...a); for (let j = 1; j <= 7; j++) { const h = j / 7; c.lineTo(lerp(a[0], b[0], h) + (j === 7 ? 0 : sin(j * 3.2 + t * 9) * 7), lerp(a[1], b[1], h)); } c.strokeStyle = rgba(electric, (1 - q / .18) * .88); c.lineWidth = 1.8; c.stroke(); } if (q > .12 && q < .53) blast(...p[0], electric, (q - .12) / .41, 22); pulse(i, t, 0, '#8edbd7', 6.4, 4.9, 33); }
    if (i === 4) { const d = duel(t), mx = (p[0][0] + p[1][0]) / 2, my = (p[0][1] + p[1][1]) / 2; if (!d.move) { const hit = Math.floor(d.e / .15), col = hit % 5 === 4 ? '#f3d17e' : '#e6e2cb'; blast(mx + sin(hit * 4) * 3, my + cos(hit * 4) * 3, col, d.hp, hit % 3 === 0 ? 14 : 9); const a = d.angle + Math.PI / 2; line(mx + cos(a) * 5, my + sin(a) * 5, mx - cos(a) * 5, my - sin(a) * 5, rgba(col, (1 - d.hp) * .75), 1.5); } else { trail(i, 0, t, 5, .035); trail(i, 1, t, 5, .035); } }
    if (i === 5) { for (const r of [12, 25, 38]) circle(...p[2], r + sin(t * .7) * 3, rgba('#ae94ec', .25)); projectile(i, t, 0, 2, '#f1d175', 3.4, .45, .38, 'hit', 29); projectile(i, t, 2, 0, '#ac94ef', 5.1, 1.3, .6, 'miss', 23); pulse(i, t, 2, '#f1d175', 4.3, 1.1, 35); }
    if (i === 6) { for (let j = 0; j < 4; j++) projectile(i, t, 1, 0, '#d9e3da', 4.8, .25 + j * .17, .46 + j * .015, j === 1 ? 'miss' : 'hit', 12, true); for (let j = 0; j < 3; j++) projectile(i, t, 1, 0, '#d9e3da', 4.8, 2.6 + j * .19, .42, j === 2 ? 'block' : 'hit', 13, true); pulse(i, t, 2, '#e5d4ae', 8.5, 3.2, 63, 1.1); projectile(i, t, 0, 1, '#c6d6c6', 5.8, 1.7, .35, 'miss', 12); }
    if (i === 7) { const q = phase(t, 14) * 14; for (const [start, end] of [[3, 4.73], [7.55, 9.12]]) if (q >= start && q < end) { const a = ease((q - start) / .25), s = 10 + sin(t * 5); c.strokeStyle = rgba('#c2a0f4', a * .85); c.lineWidth = 1.6; c.strokeRect(p[0][0] - s, p[0][1] - s, s * 2, s * 2); c.strokeStyle = rgba('#c2a0f4', a * .3); c.strokeRect(p[0][0] - s - 3, p[0][1] - s - 3, (s + 3) * 2, (s + 3) * 2); circle(...p[1], 8 + (q - start) / (end - start) * 7, rgba('#c2a0f4', a * .6)); } for (const [time, r] of strikes) { const d = event(q, 14, time); if (d < .49) { const a = pos(i, time); blast(a[0][0] * .7 + a[1][0] * .3, a[0][1] * .7 + a[1][1] * .3, r > 45 ? '#c2a0f4' : '#e9dcc0', d / .49, r * .52); } } for (const start of [5.15, 11.02, 13.1]) pulse(i, t, 0, '#a3e6b0', 14, start, 10, .58); }
    if (i === 8) { projectile(i, t, 1, 0, '#dc87d0', 4.1, .4, .75, 'block', 26); projectile(i, t, 0, 1, '#b79ce8', 4.1, 2.35, .72, 'miss', 26); const q = event(t, 5.8, 2.5), a = clamp(1 - q / 1.1); if (a > 0) for (let k = 0; k < 6; k++) { const y = F[i].y - 35 + k * 13; c.beginPath(); c.moveTo(F[i].x - 45, y); c.bezierCurveTo(F[i].x - 20, y + sin(k + t * 6) * 19 * a, F[i].x + 20, y + cos(k + t * 4) * 19 * a, F[i].x + 45, y); c.strokeStyle = rgba('#d38cdb', a * .65); c.lineWidth = 1; c.stroke(); } }
  }
  const land = [[49, 135], [91, 89], [168, 74], [239, 44], [311, 72], [389, 58], [459, 83], [537, 52], [615, 77], [711, 59], [799, 93], [873, 81], [951, 146], [929, 221], [961, 293], [932, 362], [959, 425], [905, 493], [917, 572], [838, 622], [757, 603], [670, 644], [583, 616], [505, 657], [425, 620], [344, 639], [263, 603], [174, 622], [113, 565], [59, 590], [36, 505], [65, 428], [30, 344], [52, 267], [29, 203]];
  function inside(x, y) { let b = false; for (let i = 0, j = land.length - 1; i < land.length; j = i++) { const a = land[i], d = land[j]; if ((a[1] > y) !== (d[1] > y) && x < (d[0] - a[0]) * (y - a[1]) / (d[1] - a[1]) + a[0]) b = !b; } return b; }
  // signatures secondaires purement décoratives (plus petites et plus pâles que les combattants nommés)
  const contacts = Array.from({ length: 83 }, (_, i) => ({ x: 40 + i * 173.7 % 920, y: 65 + i * 99.31 % 565, a: i * 1.7, g: i % 5 === 0 })).filter(p => inside(p.x, p.y) && !F.some(f => Math.hypot(p.x - f.x, p.y - f.y) < f.r * .88) && Math.hypot(p.x - CMD[0], p.y - CMD[1]) > 30 && Math.hypot(p.x - NASS_QG[0], p.y - NASS_QG[1]) > 26);

  /* ======================= AUDIO : gestionnaire central du site (p3.js, window.DAUDIO) ======================= */
  // Une seule musique pour tout le site, fondus enchaînés, réglages et coupure du joueur partagés.
  // Les sons de la Phase IV (public/audio/phase4/mixage.js) sont enregistrés sous le préfixe p4_ ;
  // les sons déjà existants du protocole ANCRAGE (démarrage, glitch, voix, interface) sont réutilisés tels quels.
  const MIX = window.P4MIX || { fondu: 2.5, sons: {} };
  const AU = () => window.DAUDIO || null;
  let enregistre = false;
  const audioInit = () => { const A = AU(); if (!A) return; if (!enregistre) { enregistre = true; A.enregistrer('p4_', 'audio/phase4/', MIX.sons); for (const n of Object.keys(MIX.sons)) if (A.existe('p4_' + n)) A.charger('p4_' + n); } A.reveil(); };
  const FONDU = (MIX.fondu || 2.5) * 1000;
  const COMMUNS = { glitch: 1, voix: 1, interface: 1, boot: 1 };          // sons déjà fournis pour la Phase III
  const nomSon = n => COMMUNS[n] ? n : 'p4_' + n;
  const son = (n, opt = {}) => { const A = AU(); if (!A) return null; audioInit(); return A.son(nomSon(n), { vol: opt.volume, boucle: opt.boucle, fondu: opt.fondu, duree: opt.duree }); };
  const existe = n => { const A = AU(); audioInit(); return !!A && A.existe('p4_' + n); };
  // musique : fondu enchaîné ; une piste absente ne coupe jamais la musique en cours (sauf arrêt demandé : n = '')
  const musique = (n, ms = FONDU) => { const A = AU(); if (!A) return; audioInit(); if (n && !existe(n)) return; A.musique(n ? 'p4_' + n : '', ms, 1, true); };
  const etouffer = on => { const A = AU(); if (A) A.etouffer(on); };
  const couper = sec => { const A = AU(); if (A) A.ducker(0.02, sec); };        // coupure franche, seulement sur une extinction scénarisée
  let VOIX = null;
  const voixStop = () => { if (VOIX) { VOIX.stop(120); VOIX = null; } };
  const toutCouper = () => { voixStop(); etouffer(false); const A = AU(); if (A) { A.musique('', 1500, 1, true); for (const n of Object.keys(MIX.sons)) A.arreterSon('p4_' + n, 200); A.arreterSon('glitch', 200); } };

  /* ======================= ÉTAT ======================= */
  let ouvert = false, REPLAY = null, P = null, recuLe = 0, busy = false, raf = 0, FLOW = 0;
  let FX = ls.get('d_p3_fx') || (reduitSys ? 'reduit' : 'normal');
  const reduit = () => FX === 'reduit';
  const resolvedVis = new Map();   // index secteur → { t, p, kind }
  const loc = new Map();           // unité de D. hors de son front initial → { x, y, faible }
  const transits = [];             // { who, from, to, t, dur, portail }
  const effets = [];               // animations d'action { kind, x, y, t, dur, i }
  const cartesCachees = new Map(); // nom → instant d'apparition de la carte (après le repli des hostiles)
  const enAction = new Set();      // unités en transit / intervention
  const incAnims = new Map();      // imprévus résolus : effet puis disparition
  let selected = null, briefCible = null, autoVus = new Set(), dlgVus = new Set(), camera = { x: 500, y: 350, z: 1 }, camCible = null, clock = 0, lastMs = 0;
  let U = null;                    // rendu de la séquence UK0 (positions, secousse…)
  // Machine d'état UK0 — source unique de vérité pour le déclenchement, par partie.
  // Cause du double déclenchement corrigée : la fin du duel passait U.fini à vrai AVANT que le serveur
  // enregistre « uk0 : fait » ; pendant cet aller-retour la boucle de surveillance voyait encore
  // P.uk0 === 'a_jouer' et un U « fini », et relançait toute la séquence.
  let PARTIE = 0;
  const UK0S = { etat: 'NOT_TRIGGERED', partie: 0 };   // NOT_TRIGGERED → RUNNING → COMPLETED
  const uk0Log = (...a) => { try { console.info('[UK0]', ...a); } catch (_) {} };   // journal temporaire de débogage
  let FIN = null;                  // séquence finale
  try { dlgVus = new Set(JSON.parse(ls.get('d_p4_dlg') || '[]')); } catch (_) {}

  const appel = async (action, extra) => {
    if (REPLAY) return REPLAY.appel(action, extra || {});
    let r; try { r = await T().api('p4', { action, badge: T().badge(), ...(extra || {}) }); } catch (_) { r = { st: 0 }; }
    if (r.badge) T().saveBadge(r.badge);
    return r;
  };
  const appelSur = async (action, extra, essais = 6) => { for (let k = 0; k < essais; k++) { const r = await appel(action, extra); if (r.st !== 0 && r.st !== 429 && !(r.st >= 500)) return r; await wait(1500 + k * 1500); } return { st: 0 }; };

  // mode rejeu : moteur de règles partagé (window.P4R) + scénario reçu après la fin officielle
  const rejeuLocal = sc => {
    const R4 = window.P4R, st = R4.vide(); st.e = 'WAR';
    const rep = (o, extra) => ({ st: 200, ok: true, p4: R4.publique(sc, st, Date.now()), ...(extra || {}), ...(o || {}) });
    return {
      appel: async (a, q) => {
        await wait(30); const now = Date.now();
        if (a === 'etat' || a === 'ouvrir') return rep();
        if (a === 'deployer' || a === 'replier') { const r = a === 'deployer' ? R4.deployer(sc, st, now, q.id, q.who) : R4.replier(sc, st, now, q.id); return r.erreur ? { st: 409, ok: false, p4: R4.publique(sc, st, now) } : rep(null, { resultat: r }); }
        if (a === 'ignorer') { const r = R4.ignorer(sc, st, now, q.id); return r.erreur ? { st: 409, ok: false } : rep(); }
        if (a === 'uk0') { R4.finUk0(sc, st, now, 0); return rep(); }
        if (a === 'terminer') { R4.terminer(sc, st); return rep(); }
        return { st: 400, ok: false };
      },
    };
  };

  /* ======================= CANVAS ======================= */
  let sw = 1, sh = 1, ratio = 1, scale = 1, ox = 0, oy = 0;
  function resize() { if (!cv) return; sw = cv.clientWidth; sh = cv.clientHeight;   // taille de mise en page (ignore l'animation de démarrage)
 ratio = Math.min(devicePixelRatio || 1, 2); cv.width = Math.max(1, Math.round(sw * ratio)); cv.height = Math.max(1, Math.round(sh * ratio)); scale = Math.min(sw / W, sh / H); ox = (sw - W * scale) / 2; oy = (sh - H * scale) / 2; }
  const screen = (x, y) => [ox + scale * (500 + (x - camera.x) * camera.z), oy + scale * (350 + (y - camera.y) * camera.z)];
  const settled = (i, j) => [F[i].x - 12 + j * 18, F[i].y + 9 + j * 5];
  const origineHeros = n => { const i = F.findIndex(f => f.n.includes(n)); return i < 0 ? -1 : i; };
  const AUTRES = F.flatMap(f => f.n.filter((n, j) => f.g[j]));
  const ORDRE_CMD = [...RESERVE0, ...AUTRES.filter(n => !RESERVE0.includes(n))];
  // places de la zone COMMANDEMENT (au-dessus du secteur 02, espacées pour que les noms restent lisibles)
  const PLACES_CMD = [[500, 50], [438, 50], [562, 50], [376, 50], [624, 50], [314, 50], [686, 50],
    [345, 72], [655, 72], [283, 72], [717, 72], [407, 72], [593, 72], [330, 94], [670, 94], [252, 50], [748, 50], [270, 94], [730, 94]];
  const cmdPos = n => { const q = ORDRE_CMD.indexOf(n); return PLACES_CMD[q < 0 ? PLACES_CMD.length - 1 : q]; };
  // trajet visible d'une signature vers le commandement (une seule signature : position finale réservée, dessin pendant le transit)
  const rentrer = (n, from, delai, faible, flow) => {
    const to = cmdPos(n), dur = Math.min(3, Math.max(2, Math.hypot(to[0] - from[0], to[1] - from[1]) / 210));
    enAction.add(n); loc.set(n, { x: to[0], y: to[1], faible });
    transits.push({ who: n, from, to, t: clock + delai, dur, portail: false, retour: true });
    setTimeout(() => { if (flow === FLOW) enAction.delete(n); }, (delai + dur) * 1000 + 60);
    return delai + dur;
  };
  const rentrerSecteur = (i, flow) => {   // alliés libérés d'un secteur résolu
    let max = 0;
    F[i].n.forEach((n, j) => { if (!F[i].g[j] || loc.has(n)) return; const d = rentrer(n, pos(i, clock)[j], 1.2 + j * .25, false, flow); cartesCachees.set(n, clock + d); max = Math.max(max, d); });
    return max;
  };
  // position actuelle d'une unité de D. (une seule position par signature)
  const herosPos = (n, t) => {
    if (loc.has(n)) return [loc.get(n).x, loc.get(n).y];
    const i = origineHeros(n); if (i < 0) return cmdPos(n);
    const j = F[i].n.indexOf(n); return resolvedVis.has(i) ? settled(i, j) : pos(i, t)[j];
  };
  let pts = [], survol = null;     // points nommés à l'écran (nom au survol)

  function draw(ms) {
    raf = requestAnimationFrame(draw);
    if (!ouvert || sw < 2 || sh < 2) return;
    const dt = Math.min(.1, Math.max(0, (ms - (lastMs || ms)) / 1000)); lastMs = ms;
    const t = clock = ms / 1000;
    if (U && !U.pause) U.d += dt;
    const target = camCible || { x: 500, y: 350, z: 1 };
    camera.x = lerp(camera.x, target.x, .06); camera.y = lerp(camera.y, target.y, .06); camera.z = lerp(camera.z, target.z, .06);
    c.setTransform(ratio, 0, 0, ratio, 0, 0); c.fillStyle = '#061109'; c.fillRect(0, 0, sw, sh);
    let sx = 0, sy = 0;
    if (U && U.secousse && !reduit()) { sx = (Math.random() - .5) * 3 * U.secousse; sy = (Math.random() - .5) * 3 * U.secousse; }
    c.save(); c.translate(ox + 500 * scale + sx, oy + 350 * scale + sy); c.scale(scale * camera.z, scale * camera.z); c.translate(-camera.x, -camera.y);
    for (let x = -600; x < W + 600; x += 25) line(x, -400, x, H + 400, '#15271b', .7);
    for (let y = -400; y < H + 400; y += 25) line(-600, y, W + 600, y, '#15271b', .7);
    c.beginPath(); land.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = '#14271a'; c.fill(); c.strokeStyle = '#527758'; c.lineWidth = 1.6; c.stroke();
    c.save(); c.clip();
    for (let j = 0; j < 14; j++) { c.beginPath(); c.moveTo(j * 84 - 180, 0); for (let y = 30; y <= H; y += 30) c.lineTo(j * 84 - 180 + y * .49 + sin(y * .012 + j * .7) * 29, y); c.strokeStyle = '#294731'; c.lineWidth = .8; c.stroke(); }
    for (let j = 0; j < 11; j++) { c.beginPath(); c.moveTo(0, j * 65); for (let x = 40; x <= W; x += 40) c.lineTo(x, j * 65 + sin(x * .01 + j * 1.2) * 21); c.strokeStyle = '#263f2c'; c.stroke(); }
    c.restore();
    for (const r of [115, 230, 345, 460, 575]) circle(500, 350, r, 'rgba(104,162,112,.11)');
    line(500, 25, 500, 680, '#36533a', .8); line(30, 350, 970, 350, '#36533a', .8);
    const ang = t * .56;
    c.save(); c.translate(500, 350); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 850, -.54, 0); c.closePath(); const grad = c.createRadialGradient(0, 0, 0, 0, 0, 850); grad.addColorStop(0, 'rgba(115,209,127,.025)'); grad.addColorStop(1, 'rgba(115,209,127,.10)'); c.fillStyle = grad; c.fill(); line(0, 0, 850, 0, 'rgba(139,220,150,.27)', 1.2); c.restore();
    const finRetraite = FIN && FIN.retraite ? t - FIN.retraite : -1;
    contacts.forEach((p, i) => {
      let x = p.x + sin(t * .29 + p.a) * 5, y = p.y + cos(t * .2 + p.a) * 5;
      if (U && U.d > -3.6) { const d = Math.hypot(x - UK.x, y - UK.y); if (d < UK.r + 14) { const k = ease((U.d + 3.6) / 3.2), dir = Math.atan2(y - UK.y, x - UK.x); x += cos(dir) * k * (UK.r + 18 - d); y += sin(dir) * k * (UK.r + 18 - d); } }
      const a = Math.atan2(y - 350, x - 500), d = ((ang - a) % TAU + TAU) % TAU;
      const al = (!p.g && finRetraite >= 0 ? 1 - ease(finRetraite / 3) : 1) * (.2 + .38 * Math.exp(-d * .8));
      if (al > 0) dot(x, y, p.g ? '#6fae80' : '#c25a52', 1.1 + i % 3 * .15, al);
    });
    pts = [];
    F.forEach((f, i) => {
      const st = resolvedVis.get(i), age = st ? t - st.t : -1, done = age >= 0;
      c.setLineDash([5, 7]); circle(f.x, f.y, f.r, done ? '#446d4d' : '#3d6144'); c.setLineDash([]);
      c.font = '11px monospace'; c.textAlign = 'center'; c.fillStyle = done ? '#8bcf9b' : '#63866a'; c.fillText('SECTEUR ' + String(i + 1).padStart(2, '0'), f.x, f.y + f.r + 14);
      if (done && age > 3.2) { c.font = '10px monospace'; c.fillStyle = st.kind === 'neutre' ? '#9fb3a3' : '#8bcf9b'; c.fillText(st.kind === 'neutre' ? 'REPLI TACTIQUE' : 'SÉCURISÉ', f.x, f.y + f.r + 27); }
      let p = pos(i, t);
      if (!done) {
        if (i === 0) trail(i, 2, t, 10, .028); if (i === 5) trail(i, 0, t, 13, .025); if (i === 3) { trail(i, 0, t, 5, .04); trail(i, 1, t, 5, .03); } if (i === 6) trail(i, 1, t, 5, .04); if (i === 7) { trail(i, 1, t, 9, .026); trail(i, 0, t, 5, .035); }
        fx(i, t, p);
      } else p = st.p.map((a, j) => {
        const direction = Math.atan2(f.y - 350, f.x - 500) + j * .16;
        if (!f.g[j]) {
          if (st.kind === 'neutre') { if (finRetraite < 0) return [a[0] + sin(t * .4 + j) * 2, a[1] + cos(t * .37 + j) * 2]; const k = ease(finRetraite / 3.2); return [a[0] + cos(direction) * k * 155, a[1] + sin(direction) * k * 155]; }
          const k = ease(age / 3.2); return [a[0] + cos(direction) * k * 155 + sin(k * Math.PI) * 12, a[1] + sin(direction) * k * 155];
        }
        const k = ease(age / 1.1), s = settled(i, j); return [lerp(a[0], s[0], k) + sin(t * .5 + j) * 1.6 * k, lerp(a[1], s[1], k) + cos(t * .4 + j) * 1.3 * k];
      });
      p.forEach((a, j) => {
        if (f.g[j] && loc.has(f.n[j])) return;
        let alpha = .95;
        if (done && !f.g[j]) alpha = st.kind === 'neutre' ? (finRetraite < 0 ? .8 : 1 - ease((finRetraite - 1.6) / 1.6)) : 1 - ease((age - 1.6) / 1.6);
        if (alpha <= 0) return;
        dot(...a, f.g[j] ? G : R, 3.1, alpha); pts.push({ x: a[0], y: a[1], n: f.n[j], g: f.g[j] });
      });
    });
    // commandement (réserve initiale) et unités déplacées
    const aCmd = RESERVE0.filter(n => !loc.has(n) && !enAction.has(n));
    c.font = '9px monospace'; c.textAlign = 'center'; c.fillStyle = '#769b7d'; c.fillText('COMMANDEMENT', CMD[0], 25); c.save(); c.setLineDash([2, 6]); c.beginPath(); c.ellipse(500, 66, 268, 44, 0, 0, TAU); c.strokeStyle = 'rgba(121,185,138,.28)'; c.lineWidth = 1; c.stroke(); c.restore();
    for (const n of aCmd) { const p = cmdPos(n); dot(...p, G, 2.6, .9); pts.push({ x: p[0], y: p[1], n, g: 1 }); }
    for (const [n, l] of loc) { if (transits.some(v => v.who === n)) continue; dot(l.x, l.y, G, 2.8, l.faible ? .55 : .9); pts.push({ x: l.x, y: l.y, n, g: 1 }); }
    for (let k = transits.length - 1; k >= 0; k--) {
      const v = transits[k], age = t - v.t, kk = ease(age / v.dur);
      if (v.portail) { const pa = clamp(1 - abs(age - .25) / .5), pb = clamp(1 - abs(age - v.dur + .25) / .5); portail(v.from[0], v.from[1], pa); portail(v.to[0], v.to[1], pb); if (age < v.dur * .45) dot(...v.from, G, 3.2, 1 - age / (v.dur * .45)); else if (age < v.dur) dot(...v.to, G, 3.2, (age - v.dur * .45) / (v.dur * .55)); }
      else if (age < 0) { dot(...v.from, G, 3.1, .95); pts.push({ x: v.from[0], y: v.from[1], n: v.who, g: 1 }); }
      else if (age < v.dur) { c.setLineDash([3, 5]); line(...v.from, ...v.to, v.retour ? 'rgba(82,126,91,.45)' : 'rgba(82,126,91,.8)'); c.setLineDash([]); const x = lerp(v.from[0], v.to[0], kk), y = lerp(v.from[1], v.to[1], kk); for (let q = 1; q <= 4; q++) { const k2 = ease((age - q * .04) / v.dur); dot(lerp(v.from[0], v.to[0], k2), lerp(v.from[1], v.to[1], k2), G, 1.6, .22 - q * .04); } dot(x, y, G, 3.4, loc.get(v.who) && loc.get(v.who).faible && v.retour ? .6 : 1); pts.push({ x, y, n: v.who, g: 1 }); }
      if (age >= v.dur) { transits.splice(k, 1); }
    }
    // imprévus ouverts : petite signature hostile en losange (jamais confondue avec un combattant)
    if (P) for (const i of P.imprevus || []) losange(i.x, i.y, '#f08a7c', .55 + .35 * sin(t * 4));
    for (const [id, a] of incAnims) { const age = t - a.t; if (age > 2.4) { incAnims.delete(id); continue; } losange(a.x, a.y, '#f08a7c', 1 - age / 1.2); }
    for (let k = effets.length - 1; k >= 0; k--) { const e = effets[k], q = (t - e.t) / e.dur; if (q > 1) { effets.splice(k, 1); continue; } dessinerEffet(e, q, t); }
    let objet = NASS_QG;
    if (FIN && FIN.recup) { const a = t - FIN.recup, aller = ease(a / 2.3), retour = ease((a - 2.7) / 2.3);
      const p = a < 2.5 ? [lerp(CMD[0], NASS_QG[0], aller), lerp(CMD[1], NASS_QG[1], aller)] : [lerp(NASS_QG[0], CMD[0], retour), lerp(NASS_QG[1], CMD[1], retour)];
      if (a >= 2.5) objet = p; c.setLineDash([3, 5]); line(...CMD, ...NASS_QG, 'rgba(82,126,91,.6)'); c.setLineDash([]); dot(p[0], p[1] + (a >= 2.5 ? 7 : 0), G, 3.2); }
    if (FIN && FIN.signal) { const a = .6 + .4 * sin(t * 3); c.save(); c.globalAlpha = a; c.strokeStyle = '#f2f2ec'; c.lineWidth = 1.4; c.strokeRect(objet[0] - 5, objet[1] - 5, 10, 10); c.fillStyle = '#f2f2ec'; c.fillRect(objet[0] - 2, objet[1] - 2, 4, 4); c.restore(); circle(...objet, 14 + (t * 10) % 14, rgba('#f2f2ec', .4 - ((t * 10) % 14) / 40)); }
    if (U) dessinerUk0(t);
    c.restore();
    c.font = '11px monospace'; c.textAlign = 'left'; c.fillStyle = U && U.d > 0 && U.d < 26 ? '#e3d7a2' : '#8ab792'; c.fillText(U && U.d > 0 && U.d < 26 ? 'LIAISON TACTIQUE : PERTURBÉE' : 'LIAISON TACTIQUE : STABLE', 16, 22);
    c.textAlign = 'right'; c.fillStyle = '#8ab792'; c.fillText('TERRE-001 / LIVE', sw - 16, 22);
    // nom au survol
    if (survol) { let best = null, bd = 11; for (const p of pts) { const s = screen(p.x, p.y), d = Math.hypot(s[0] - survol[0], s[1] - survol[1]); if (d < bd) { bd = d; best = { p, s }; } } if (best) { c.font = '10px monospace'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#08140b'; c.strokeText(best.p.n, best.s[0], best.s[1] - 9); c.fillStyle = best.p.g ? '#a5e5b3' : '#f7a8a2'; c.fillText(best.p.n, best.s[0], best.s[1] - 9); } }
    if (DEVNOMS) { c.font = '9px monospace'; c.textAlign = 'center'; for (const p of pts) { const s = screen(p.x, p.y); c.fillStyle = p.g ? '#a5e5b3' : '#f7a8a2'; c.fillText(p.n, s[0], s[1] - 8); } }
    placerMarqueurs(); if (P) cardRender();
  }
  function portail(x, y, a) { if (a <= 0) return; c.save(); c.translate(x, y); for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, 0, (6 + k * 4) * (.6 + .4 * a), (10 + k * 5) * a, 0, 0, TAU); c.strokeStyle = rgba('#7fe3ef', a * (.8 - k * .22)); c.lineWidth = 1.4; c.stroke(); } c.restore(); }
  function losange(x, y, col, a) { if (a <= 0) return; c.save(); c.globalAlpha = clamp(a); c.translate(x, y); c.rotate(Math.PI / 4); c.strokeStyle = col; c.lineWidth = 1.3; c.strokeRect(-4, -4, 8, 8); c.restore(); }

  // animation d'action d'un renfort (le pouvoir montré correspond au héros envoyé)
  function dessinerEffet(e, q, t) {
    const { x, y } = e, a = Math.sin(Math.PI * clamp(q)), col = e.col;
    switch (e.kind) {
      case 'portail': for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x, y, 10 + k * 9 + q * 20, (14 + k * 10) * (1 - q * .8), q * 2, 0, TAU); c.strokeStyle = rgba('#7fe3ef', a * (.85 - k * .18)); c.lineWidth = 1.5; c.stroke(); } if (q > .55) blast(x, y, '#bff4fb', (q - .55) / .45, 40); break;
      case 'coordination': { const w = [[x - 55, y + 25], [x - 15, y - 18], [x + 25, y + 8], [x + 55, y - 25]]; c.setLineDash([4, 4]); for (let k = 0; k < 3; k++) { const kk = clamp(q * 3 - k); if (kk <= 0) continue; line(...w[k], lerp(w[k][0], w[k + 1][0], kk), lerp(w[k][1], w[k + 1][1], kk), rgba('#9fe6ad', .85), 1.4); } c.setLineDash([]); for (const p of w) circle(...p, 5 + 3 * sin(t * 6), rgba('#d8c48a', a * .6)); break; }
      case 'leurre': { const gx = x + 34, gy = y - 22; if (sin(t * 30) > -.3) dot(gx, gy, G, 3.1, a * .9); circle(gx, gy, 8 + q * 14, rgba('#91d2e8', a * .6)); for (let k = 0; k < 3; k++) { const kk = clamp((q - .15 - k * .18) / .2); if (kk > 0 && kk < 1) line(x - 30, y - 40, lerp(x - 30, gx, kk), lerp(y - 40, gy, kk), rgba('#d9b685', .8), 1.6); } break; }
      case 'bouclier': blast(x, y, '#f1f0e4', q, 34); shield(x, y, -Math.PI / 2 + .3, '#e9e6d6', a, 15); if (q > .5) blast(x - 14, y + 12, '#a3e6b0', (q - .5) * 2, 14); break;
      case 'amplification': for (let k = 0; k < 3; k++) { const qq = clamp(q * 1.3 - k * .2); circle(x, y, 8 + qq * 70, rgba('#6fe0d2', (1 - qq) * .8), null, 2.2 - k * .5); } break;
      case 'cloison': { const kk = ease(q * 1.6); line(x - 2, y - 45 * kk, x - 2, y + 45 * kk, rgba('#e7f2df', .9), 2.6); line(x + 2, y - 45 * kk, x + 2, y + 45 * kk, rgba('#e7f2df', .3), 1); if (q > .45) blast(x - 30, y - 6, '#dce6c5', (q - .45) * 1.6, 12); break; }
      case 'eau': for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(x - 60, y - 30 + k * 15); c.bezierCurveTo(x - 20, y - 30 + k * 15 + sin(t * 3 + k) * 12 * (1 - q), x + 20, y - 30 + k * 15 - sin(t * 3 + k) * 12 * (1 - q), x + 60, y - 30 + k * 15); c.strokeStyle = rgba('#73c9e8', a * .7); c.lineWidth = 1.4; c.stroke(); } break;
      case 'matiere': { const s = 50 * (1.2 - q * .5); c.strokeStyle = rgba('#d6c79a', a * .7); c.lineWidth = 1; for (let k = -2; k <= 2; k++) { line(x - s, y + k * s / 2.5, x + s, y + k * s / 2.5, rgba('#d6c79a', a * .45)); line(x + k * s / 2.5, y - s, x + k * s / 2.5, y + s, rgba('#d6c79a', a * .45)); } c.strokeRect(x - s, y - s, s * 2, s * 2); break; }
      case 'vision': for (let k = 0; k < 3; k++) circle(x, y, 14 + k * 14 + sin(t * 2 + k) * 3, rgba('#e3d39a', a * (.7 - k * .2))); for (let k = 0; k < 12; k++) { const aa = k * TAU / 12 + t * .5; line(x + cos(aa) * 50, y + sin(aa) * 50, x + cos(aa) * (50 + 8 * a), y + sin(aa) * (50 + 8 * a), rgba('#e3d39a', a * .6)); } if (q > .7) blast(x, y, '#f2e7b8', (q - .7) / .3, 30); break;
      case 'lune': for (let k = 0; k < 3; k++) circle(x, y, 6 + k * 8 + q * 16, rgba('#a9d8fa', a * (.8 - k * .2))); break;
      case 'tir': { const h = e.h; if (q < .4) line(h[0], h[1], lerp(h[0], x, q / .4), lerp(h[1], y, q / .4), rgba('#dce6c5', .9), 1.6); else blast(x, y, '#f5c99b', (q - .4) / .6, 18); break; }
      case 'vol': { const h = e.h, k = ease(q), mx = (h[0] + x) / 2, my = Math.min(h[1], y) - 60; const bx = (1 - k) * (1 - k) * h[0] + 2 * (1 - k) * k * mx + k * k * x, by = (1 - k) * (1 - k) * h[1] + 2 * (1 - k) * k * my + k * k * y; dot(bx, by, '#f1d175', 2.4, .9); circle(x, y, 6 + a * 8, rgba('#f1d175', a * .7)); break; }
      case 'adaptation': for (let k = 0; k < 5; k++) { const d = event(q * 3, .6, k * .12); if (d < .3) blast(x + sin(k * 2) * 9, y + cos(k * 3) * 9, '#e8e2b6', d / .3, 10); } circle(x, y, 9 + q * 10, rgba('#a3e6b0', a * .8), null, 1.6); break;
      case 'echec': circle(x, y, 10 + q * 22, rgba('#9aa59c', (1 - q) * .7)); if (q > .3) blast(x + 6, y - 4, '#e07a70', (q - .3) / .7, 14); break;
      case 'repli': circle(x, y, 20 + q * 30, rgba('#9fb3a3', (1 - q) * .5)); break;
    }
  }

  /* ======================= INCIDENT UK0 : duel ======================= */
  const NK = [[-130, 85], [-115, 40], [-130, -62], [112, -100], [122, -52], [-42, 117], [-83, 85], [-145, -55], [105, 78], [145, 35], [-105, -102], [-32, -132], [120, 105], [70, 95], [-145, 8], [105, -90], [-100, 95], [30, -120], [145, -15], [-135, -80], [-95, 105], [125, 85], [130, -90], [-143, 18], [25, 120], [110, -95], [-95, -100], [-120, 65], [95, 60], [-70, 0], [-42, 0]];
  const UKK = [[95, -30], [130, -105], [72, 95], [-70, 95], [-110, 40], [125, -75], [142, 40], [-18, -120], [60, 117], [-130, -100], [-145, 50], [140, 110], [105, -108], [-120, 35], [-55, -130], [140, -35], [-40, 120], [140, 30], [-135, -60], [110, 85], [-15, -135], [135, 90], [-130, 0], [-25, -130], [-120, 85], [140, -80], [-115, -90], [135, 85], [-55, 110], [130, -80], [-125, -80], [125, 10], [75, 0], [42, 0]];
  const DUREE_DUEL = 21;    // téléportations et attaques ; ensuite choc final (21–23,5 s) puis brouillage
  const sched = (n, off, total) => { const out = []; let t = off; for (let i = 0; i < n; i++) { out.push(t); const m = t / total, iv = .72 - .2 * Math.sin(Math.PI * Math.min(1, m)); t += iv * (total - off) / (n * .62); } const k = (total - .2) / out.at(-1); return out.map(x => x * k); };
  const TN = sched(NK.length, 0, DUREE_DUEL), TU = sched(UKK.length, .3, DUREE_DUEL);
  const absP = (p, k = UK.k) => [UK.x + p[0] * k, UK.y + p[1] * k];
  const idxAt = (times, d) => { let i = 0; while (i < times.length - 1 && times[i + 1] <= d) i++; return i; };
  // position de Nass : alternance de téléportations instantanées et de dashes courts
  const nassPos = d => {
    if (d < -3.6) return NASS_QG.slice();
    if (d < 0) { const k = ease((d + 3.6) / 3.4), s = absP(NK[0]); return [lerp(NASS_QG[0], s[0], k), lerp(NASS_QG[1], s[1], k)]; }
    const i = idxAt(TN, d); if (i % 2 === 1) { const k = ease((d - TN[i]) / .22), a = absP(NK[i - 1]), b = absP(NK[i]); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
    return absP(NK[i]);
  };
  const ukPos = d => d < 0 ? [UK.x, UK.y] : absP(UKK[idxAt(TU, d)]);
  // attaques déterministes (même déroulé à chaque lecture)
  const ATT = (() => {
    let s = 0x2f6b1d; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    const out = []; let t = .5, k = 0;
    while (t < DUREE_DUEL) { const intense = t > 10, mid = t > 4; const tireur = k % 3 === 2 ? (rnd() < .5 ? 'N' : 'U') : (k % 2 ? 'N' : 'U'); let type;
      if (tireur === 'N') type = rnd() < (intense ? .25 : .12) ? 'onde' : 'rayon'; else type = rnd() < (mid ? .35 : .15) ? 'rayonB' : 'salve';
      out.push({ t, tireur, type, n: 3 + Math.floor(rnd() * (mid ? 3 : 1)), large: intense && rnd() < .4 });
      t += intense ? .28 + rnd() * .2 : mid ? .38 + rnd() * .25 : .55 + rnd() * .3; k++; }
    return out;
  })();
  function dessinerUk0(t) {
    const d = U.d, NASS = '#c84a42', VERT = '#7cf08f', BLANC = '#f4f4ee';
    const ap = clamp((t - U.t0) / 1.2), brouille = d > 23.6;
    // périmètre exceptionnel
    c.setLineDash([3, 6]); circle(UK.x, UK.y, UK.r * (.6 + .4 * ap), rgba('#e8e8e0', .35 * ap)); c.setLineDash([]);
    c.font = '10px monospace'; c.textAlign = 'center'; c.fillStyle = rgba('#e3e3da', .7 * ap); c.fillText(brouille ? 'LECTURE IMPOSSIBLE' : 'PÉRIMÈTRE ISOLÉ', UK.x, UK.y + UK.r + 14);
    if (brouille) c.fillText('SURVEILLANCE IMPOSSIBLE', UK.x, UK.y + UK.r + 27);
    // quadrillage local déformé autour d'UK0
    if (!brouille) { const up = ukPos(d), amp = (d > 10 && d < 23 ? 9 : 5) * (reduit() ? .5 : 1); c.save(); c.beginPath(); c.arc(UK.x, UK.y, UK.r, 0, TAU); c.clip(); for (let k = -5; k <= 5; k++) { c.beginPath(); for (let y = -UK.r; y <= UK.r; y += 8) { const xx = UK.x + k * 22, yy = UK.y + y, dd = Math.hypot(xx - up[0], yy - up[1]); const off = amp * Math.exp(-dd / 40) * sin(t * 7 + y * .1); y === -UK.r ? c.moveTo(xx + off, yy) : c.lineTo(xx + off, yy); } c.strokeStyle = rgba('#cfd6cc', .13); c.lineWidth = .8; c.stroke(); } c.restore(); }
    else { c.save(); c.beginPath(); c.arc(UK.x, UK.y, UK.r, 0, TAU); c.clip(); for (let k = 0; k < (reduit() ? 90 : 260); k++) { const x = UK.x + (Math.random() * 2 - 1) * UK.r, y = UK.y + (Math.random() * 2 - 1) * UK.r; c.fillStyle = rgba('#d9ddd5', Math.random() * .35); c.fillRect(x, y, 1.4, 1.4); } c.restore(); return; }
    // messages d'instrumentation
    const msg = d > 18 ? 'SIMILARITÉ ANORMALE DES ÉMISSIONS' : d > 14 ? 'INTERFÉRENCES SOUVERAINES' : d > 9 ? 'LECTURE PARTIELLE' : d > 3 ? 'SIGNAL INSTABLE' : '';
    if (msg && sin(t * 5) > -.6) { c.font = '9px monospace'; c.fillStyle = rgba('#efe3b4', .75); c.fillText(msg, UK.x, UK.y - UK.r - 8); }
    if (d >= 0 && d < 23.6) {
      // attaques
      for (const a of ATT) {
        const age = d - a.t; if (age < 0 || age > 1.2) continue;
        const src = a.tireur === 'N' ? nassPos(a.t) : ukPos(a.t), dst = a.tireur === 'N' ? ukPos(a.t) : nassPos(a.t);
        if (a.type === 'rayon' || a.type === 'rayonB') { const col = a.type === 'rayon' ? VERT : BLANC, w = a.large ? 4 : 2.4; if (age < .42) { const al = 1 - age / .42; line(...src, ...dst, rgba(col, al * .45), w + 4); line(...src, ...dst, rgba(col, al), w); line(...src, ...dst, rgba('#ffffff', al * .9), 1); } else if (age < .95) blast(...dst, col, (age - .42) / .53, a.large ? 26 : 18); }
        else if (a.type === 'salve') { for (let j = 0; j < a.n; j++) { const sp = (j - (a.n - 1) / 2) * .22, ang = Math.atan2(dst[1] - src[1], dst[0] - src[0]) + sp, dist = Math.hypot(dst[0] - src[0], dst[1] - src[1]), e = [src[0] + cos(ang) * dist, src[1] + sin(ang) * dist], tt = age - j * .05; if (tt < 0) continue; if (tt < .35) { const k = tt / .35; dot(lerp(src[0], e[0], k), lerp(src[1], e[1], k), BLANC, 2.2); line(lerp(src[0], e[0], Math.max(0, k - .25)), lerp(src[1], e[1], Math.max(0, k - .25)), lerp(src[0], e[0], k), lerp(src[1], e[1], k), rgba(BLANC, .6), 1.2); } else if (tt < .9) blast(...e, '#e2e2da', (tt - .35) / .55, 12); } }
        else if (a.type === 'onde') { if (age < .65) for (let k = 0; k < 3; k++) circle(...src, 8 + (age / .65) * (40 + k * 14), rgba(VERT, (1 - age / .65) * (.7 - k * .2)), null, 1.6); }
      }
      // anneaux de téléportation et images rémanentes (s'estompent vite)
      for (let i = 1; i < TN.length; i++) { const age = d - TN[i]; if (i % 2 === 0 && age >= 0 && age < .45) { const a = 1 - age / .45; circle(...absP(NK[i - 1]), 4 + age * 30, rgba(VERT, a * .8), null, 1.4); circle(...absP(NK[i]), 4 + age * 24, rgba(VERT, a * .8), null, 1.4); } else if (i % 2 === 1 && age >= 0 && age < .22) { for (let q = 1; q <= 3; q++) { const p = nassPos(TN[i] + age - q * .03); dot(p[0], p[1], VERT, 1.4, .3 - q * .07); } } }
      for (let i = 1; i < TU.length; i++) { const age = d - TU[i]; if (age >= 0 && age < .45) { const a = 1 - age / .45, o = absP(UKK[i - 1]); circle(...o, 4 + age * 28, rgba(BLANC, a * .75), null, 1.3); dot(o[0], o[1], '#bfc3bb', 2.4, a * .45); circle(...absP(UKK[i]), 4 + age * 22, rgba(BLANC, a * .8), null, 1.3); } }
      // choc final : deux émissions opposées, anneaux concentriques
      if (d > 21) { const k = clamp((d - 21) / 2), np = nassPos(d), up = ukPos(d), mx = (np[0] + up[0]) / 2, my = (np[1] + up[1]) / 2; line(...np, mx, my, rgba(VERT, .9), 3 + k * 3); line(...up, mx, my, rgba(BLANC, .9), 3 + k * 3); for (let q = 0; q < 4; q++) circle(mx, my, 6 + ((d * 30 + q * 18) % 70) * (.5 + k), rgba('#e8f4e4', (1 - k) * .55), null, 1.2); }
    }
    // signatures (dessinées en dernier, au-dessus des effets)
    if (d < 23.6) {
      const np = nassPos(d), up = d < 0 && U.tremble ? [UK.x + (Math.random() - .5) * 2, UK.y + (Math.random() - .5) * 2] : ukPos(d), z = camera.z > 1.2 ? 1.25 : 1;
      if (U.nass) { circle(...np, 6.5 * z, null, '#0a120c'); dot(np[0], np[1], NASS, 4.5 * z); }
      circle(...up, 6.5 * z, null, '#0a120c'); c.save(); c.shadowBlur = 12; c.shadowColor = '#ffffff'; circle(...up, 4.5 * z, null, BLANC); c.restore(); circle(...up, 1.6 * z, null, '#9ea29b');
      c.font = '10px monospace'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#08140b';
      if (U.nass) { c.strokeText('NASS', np[0], np[1] - 10); c.fillStyle = '#f7a8a2'; c.fillText('NASS', np[0], np[1] - 10); }
      c.strokeText('UK0', up[0], up[1] - 10); c.fillStyle = BLANC; c.fillText('UK0', up[0], up[1] - 10);
    }
  }

  /* ======================= INTERFACE ======================= */
  let toastTimer, resultTimer;
  const showToast = txt => { clearTimeout(toastTimer); $('toast').textContent = txt; $('toast').classList.remove('hidden'); toastTimer = setTimeout(() => $('toast').classList.add('hidden'), 3600); };
  const heroCard = (n, small, cls) => `<svg viewBox="0 0 24 24" aria-hidden="true">${iconPaths[info[n][0]]}</svg><span>${esc(n)}</span><small>${small}</small>${cls ? '' : `<span class="tooltip">${esc(info[n][1])}</span>`}`;
  // ATH : une vignette par unité débloquée, qui ne disparaît plus et ne change pas de place.
  // États : disponible / en transit / récupération (disque radial synchronisé sur l'échéance serveur) / épuisé.
  const recupRest = n => { const ms = P && P.recup ? P.recup[n] : undefined; return ms === undefined ? 0 : ms - (Date.now() - recuLe); };
  const debloques = () => !P ? [] : (P.liberes || RESERVE0).filter(n => !(cartesCachees.get(n) > clock));
  const etatCarte = n => P.epuises.includes(n) ? 'epuise' : enAction.has(n) ? 'transit' : (recupRest(n) > 0 || !P.dispo.includes(n)) ? 'recup' : 'dispo';
  const visibles = () => debloques().filter(n => etatCarte(n) === 'dispo');
  const majCompteurs = () => {
    if (!P) return;
    const v = visibles(), restants = P.fronts.filter(x => x === 'actif').length;
    $('availableCount').textContent = String(v.length).padStart(2, '0') + ' DISPONIBLE' + (v.length !== 1 ? 'S' : '');
    $('count').textContent = String(restants).padStart(2, '0') + ' FRONT' + (restants > 1 ? 'S' : '') + ' ACTIF' + (restants > 1 ? 'S' : '');
    $('score').textContent = 'INTERVENTIONS RÉUSSIES : ' + P.score + '/' + P.total;
    $('cdtxt').textContent = '';
  };
  const CARTES = new Map(), ETATS_C = new Map();
  let dernieres = '';
  const LIB = { dispo: 'DISPONIBLE', transit: 'EN TRANSIT', recup: 'RÉCUPÉRATION', epuise: 'ÉPUISÉ' };
  const cardRender = () => {
    if (!P || !$) return;
    const box = $('cards'), liste = debloques();
    if (box.dataset.k !== liste.join()) {                       // nouvelles unités : ajoutées à la fin, les autres ne bougent pas
      box.dataset.k = liste.join(); box.querySelector('.empty') && box.replaceChildren();
      for (const n of [...CARTES.keys()]) if (!liste.includes(n)) { CARTES.get(n).remove(); CARTES.delete(n); ETATS_C.delete(n); }
      for (const n of liste) if (!CARTES.has(n)) {
        const b = document.createElement('button'); b.className = 'hero'; b.dataset.name = n;
        b.innerHTML = `<span class="ok" aria-hidden="true">✓</span><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${iconPaths[info[n][0]]}</svg><span class="rad"></span></span><span class="nm">${esc(n)}</span><small></small><span class="tooltip">${esc(info[n][1])}</span>`;
        if (CARTES.size && !cartesCachees.has(n) && !REVELER) b.style.animation = 'none';
        b.onclick = () => { if (etatCarte(n) !== 'dispo') return; if (!briefCible) { showToast('Ouvrez une alerte sur le radar pour affecter un renfort.'); return; } selected = n; cardRender(); updateChoice(); };
        CARTES.set(n, b); box.append(b);
      }
      box.classList.toggle('dense', liste.length > 9);
    }
    for (const [n, b] of CARTES) {
      const e = etatCarte(n), avant = ETATS_C.get(n);
      if (avant !== e) {
        b.classList.remove('dispo', 'transit', 'recup', 'epuise'); b.classList.add(e); b.querySelector('small').textContent = LIB[e];
        b.setAttribute('aria-disabled', e === 'dispo' ? 'false' : 'true'); b.setAttribute('aria-label', n + ' — ' + LIB[e] + ' — ' + info[n][1]);
        if (avant === 'recup' && e === 'dispo' && !reduit()) { b.classList.remove('retour'); void b.offsetWidth; b.classList.add('retour'); }
        ETATS_C.set(n, e);
      }
      if (e === 'recup') { const ms = Math.max(0, recupRest(n)), tot = (P.recupTotal || 25) * 1000; b.style.setProperty('--p', Math.min(1, ms / tot).toFixed(4)); b.querySelector('.rad').textContent = Math.ceil(ms / 1000); }
      b.classList.toggle('selected', selected === n && e === 'dispo');
    }
    majCompteurs();
  };
  let REVELER = true;
  const updateChoice = () => {
    const box = $('selectedinfo'); box.replaceChildren();
    if (selected && visibles().includes(selected)) { const card = document.createElement('div'); card.className = 'hero selected previewhero'; card.innerHTML = heroCard(selected, 'PRÊT AU DÉPLOIEMENT', 1); const desc = document.createElement('div'); desc.className = 'previewdesc'; desc.textContent = info[selected][1]; box.append(card, desc); }
    else box.textContent = 'Sélectionnez un renfort disponible dans la réserve en bas.';
    const d = $('deploy'); if (d) d.disabled = busy || !selected || !briefCible || !visibles().includes(selected);
  };

  // marqueurs d'alerte (ambre = intervention, rouge = imprévu)
  const placerMarqueurs = () => {
    const box = $('markers'); if (!P || busy || U && !U.fini || FIN || Date.now() < PRET) { if (box.childElementCount) box.replaceChildren(); box.dataset.k = ''; return; }
    const liste = [];
    if (P.actif && annonce(P.actif.id)) { const f = F[P.actif.secteur - 1]; liste.push({ id: P.actif.id, cls: '', x: f.x, y: f.y - f.r * .65, t: 'INTERVENTION REQUISE', s: 'SECTEUR ' + String(P.actif.secteur).padStart(2, '0') + ' — SIGNAL PRIORITAIRE' }); }
    for (const i of (P.imprevus || []).filter(i => annonce(i.id))) liste.push({ id: i.id, cls: 'red', x: i.x, y: i.y - 22, t: 'IMPRÉVU', s: i.titre.toUpperCase() });
    const cle = liste.map(m => m.id).join();
    if (box.dataset.k !== cle) { box.dataset.k = cle; box.replaceChildren(...liste.map(m => { const b = document.createElement('button'); b.className = 'marker ' + m.cls; b.dataset.id = m.id; b.innerHTML = `<b>!${m.cls ? '' : '<i></i>'}</b><span>${esc(m.t)}<small>${esc(m.s)}</small></span>`; b.onclick = () => ouvrirBrief(m.id); return b; })); }
    for (const m of liste) { const el = box.querySelector(`[data-id="${m.id}"]`); if (!el) continue; el.classList.toggle('calme', briefCible === m.id); const p = screen(m.x, m.y); el.style.left = Math.max(110, Math.min(sw - 110, p[0])) + 'px'; el.style.top = Math.max(34, Math.min(sh - 30, p[1])) + 'px'; }
  };

  // brief central (même ADN que la V7)
  let repliArme = false, ignorerArme = false, pageBrief = 0;
  const cibleBrief = id => P && (P.actif && P.actif.id === id ? { ...P.actif, principal: true } : (P.imprevus || []).find(i => i.id === id));
  const ouvrirBrief = id => {
    const b = cibleBrief(id); if (!b || busy || U && !U.fini || FIN) return;
    fermerPanneaux(); briefCible = id; repliArme = false; ignorerArme = false; pageBrief = 0;
    if (selected && !visibles().includes(selected)) selected = null;
    $('modal').classList.remove('hidden'); $('brief').classList.toggle('incident', !b.principal);
    $('kicker').textContent = b.principal ? 'INTERVENTION REQUISE // SECTEUR ' + String(b.secteur).padStart(2, '0') : 'IMPRÉVU // COMMUNICATION PRIORITAIRE';
    $('title').textContent = b.titre; $('desc').textContent = b.contexte; $('objective').textContent = 'OBJECTIF // ' + b.objectif;
    renderActions(b); updateChoice(); paginer();
  };
  const renderActions = b => {
    const a = $('actions'); a.replaceChildren();
    const btn = (txt, cls, fn, id) => { const e = document.createElement('button'); e.textContent = txt; if (cls) e.className = cls; if (id) e.id = id; e.onclick = fn; a.append(e); return e; };
    btn('DÉPLOYER LE RENFORT', 'primary', () => deployer(), 'deploy');
    btn(b.principal ? 'MASQUER' : 'DIFFÉRER', '', fermerBrief);
    if (!b.principal) btn(ignorerArme ? 'CONFIRMER : IGNORER' : 'IGNORER', 'red', () => { if (!ignorerArme) { ignorerArme = true; renderActions(b); updateChoice(); return; } ignorer(b.id); });
    if (b.principal && b.repli) { btn(repliArme ? 'CONFIRMER LE REPLI (aucun point)' : 'LAISSER L’ESCOUADE SE REPLIER', 'amber', () => { if (!repliArme) { repliArme = true; renderActions(b); updateChoice(); return; } replier(b.id); }); const s = document.createElement('span'); s.className = 'repli'; s.textContent = 'REPLIS : ' + P.neutres + '/' + P.replisMax; a.append(s); }
  };
  // petits écrans : le brief est paginé plutôt que coupé
  const paginer = () => {
    const body = $('bbody'), pg = $('pager'); body.style.maxHeight = ''; $('desc').hidden = false; $('objective').hidden = false; pg.classList.add('hidden');
    requestAnimationFrame(() => {
      const br = $('brief'); if (br.scrollHeight <= br.clientHeight + 2 && body.scrollHeight <= body.clientHeight + 2) return;
      pg.classList.remove('hidden'); $('desc').hidden = pageBrief !== 0; $('objective').hidden = pageBrief !== 1; $('pg').textContent = (pageBrief + 1) + '/2'; $('pnext').textContent = pageBrief ? '◂ RETOUR' : 'SUITE ▸';
    });
  };
  const fermerBrief = () => { if (briefCible) respirer(); $('modal').classList.add('hidden'); briefCible = null; selected = null; dernieres = ''; cardRender(); };

  // résultat central
  const result = (kind, title, text) => { clearTimeout(resultTimer); $('result').classList.remove('hidden'); $('result').classList.toggle('bad', kind === 'bad'); $('result').classList.toggle('neutral', kind === 'neutral'); $('resultTitle').textContent = title; $('resultText').textContent = text; return new Promise(r => { resultTimer = setTimeout(() => { $('result').classList.add('hidden'); r(); }, kind === 'bad' ? 3600 : 3000); }); };

  /* ---------- communications : typewriter, clic = finir puis avancer, PASSER ---------- */
  const COM = { file: [], actif: false, journal: [], fin: null, ligne: null, skip: false };
  const couleur = who => { const u = who.toUpperCase(); if (u.startsWith('D.')) return '#e5bc77'; if (u === 'NASS' || ROUGES.has(u.replace(/ \[.*$/, ''))) return '#ef8a80'; if (u === 'UK0') return '#f2f2ec'; if (u.startsWith('SYST')) return '#9aa79c'; return '#8fdca0'; };
  const dire = lignes => new Promise(res => { for (const l of lignes) COM.file.push(l); COM.journal.push(...lignes); if (!COM.actif) boucleCom(res); else { const p = COM.fin; COM.fin = () => { p && p(); res(); }; } });
  const boucleCom = async res => {
    COM.actif = true; COM.fin = res; etouffer(true); $('comm').classList.remove('hidden'); const flow = FLOW;
    while (COM.file.length && flow === FLOW) {
      const [who, txt] = COM.file.shift(); const c0 = couleur(who); $('comm').style.setProperty('--c', c0); $('comm').classList.toggle('majeur', /^(D\.|NASS)/i.test(who)); $('cwho').textContent = who; $('cnum').textContent = COM.file.length ? '▸ ' + COM.file.length : '';
      const el = $('ctxt'); el.textContent = ''; COM.ligne = { fini: false };
      if (!reduit()) VOIX = son('voix', { boucle: true, fondu: 0.02 });
      for (let i = 1; i <= txt.length && !COM.ligne.fini && !COM.skip && flow === FLOW; i++) { el.textContent = txt.slice(0, i); await wait(22); }
      voixStop(); el.textContent = txt; COM.ligne.fini = true;
      const fin = performance.now() + 2400 + txt.length * 40; /* temps de lecture */ while (performance.now() < fin && !COM.ligne.avance && !COM.skip && flow === FLOW) await wait(60);
      if (COM.skip) { COM.file = []; }
    }
    COM.skip = false; COM.actif = false; COM.ligne = null; voixStop(); $('comm').classList.add('hidden'); etouffer(false); respirer(); const f = COM.fin; COM.fin = null; f && f();
  };

  /* ======================= DÉROULÉ ======================= */
  const recevoir = r => { if (r && r.p4) { P = r.p4; recuLe = Date.now(); dernieres = ''; cardRender(); } return r; };
  // reconstruit la carte à partir de l'état serveur (reprise après rechargement)
  const reconstruire = () => {
    resolvedVis.clear(); loc.clear(); incAnims.clear(); selected = null; surveiller.att = 0; CARTES.forEach(b => b.remove()); CARTES.clear(); ETATS_C.clear(); if ($) $('cards').dataset.k = ''; transits.length = 0; effets.length = 0; enAction.clear(); cartesCachees.clear();
    P.fronts.forEach((x, i) => { if (x !== 'actif') resolvedVis.set(i, { t: clock - 100, p: pos(i, clock - 100), kind: x }); });
    for (const n of [...Object.keys(P.ou || {}), ...(P.epuises || []), ...Object.keys(P.recup || {})]) loc.set(n, { x: cmdPos(n)[0], y: cmdPos(n)[1], faible: true });
    P.fronts.forEach((x, i) => { if (x !== 'actif') F[i].n.forEach((n, j) => { if (F[i].g[j] && !loc.has(n)) loc.set(n, { x: cmdPos(n)[0], y: cmdPos(n)[1] }); }); });
    if (P.uk0 === 'fait') U = { d: 99, t0: clock - 99, nass: true, fini: true };
  };
  // nouvelle partie (officielle, reprise ou relecture) : identifiant unique, état UK0 dérivé du serveur
  const nouvellePartie = () => { PARTIE++; UK0S.partie = PARTIE; UK0S.etat = P && P.uk0 === 'fait' ? 'COMPLETED' : 'NOT_TRIGGERED'; uk0Log('partie', PARTIE, REPLAY ? 'relecture' : 'officielle', 'état', UK0S.etat); };
  // point d'entrée UNIQUE de la séquence UK0
  const declencherUk0 = origine => {
    uk0Log('tentative', origine, 'partie', PARTIE, 'état', UK0S.etat, 'serveur', P && P.uk0);
    if (UK0S.partie !== PARTIE || UK0S.etat !== 'NOT_TRIGGERED' || !P || P.uk0 !== 'a_jouer') { uk0Log('refusée', origine); return false; }
    UK0S.etat = 'RUNNING';                               // avant toute animation, tout dialogue, toute attente
    uk0Log('lancement', origine, 'partie', PARTIE);
    lancerUk0(PARTIE);
    return true;
  };
  const INC_POS = { i1: [650, 255], i2: [640, 85], i3: [925, 255], i4: [380, 640] };
  let tick = 0, PRET = 0; const DECOUVERTE = 6000, OBSERVATION = 4000, RESPIRATION = 2600;
  // Régie : un événement (intervention ou imprévu) n'est annoncé que hors dialogue, hors résolution,
  // et après une respiration ; ceux qui deviennent disponibles entre-temps attendent leur tour.
  const REGIE = { pause: 0, comFin: 0 };
  const annonce = id => autoVus.has(id) || dlgVus.has(id);
  const respirer = (ms = RESPIRATION) => { REGIE.pause = Math.max(REGIE.pause, Date.now() + ms); };
  const libreAnnonce = () => !COM.actif && !busy && !briefCible && Date.now() >= PRET && Date.now() >= REGIE.pause && $('result').classList.contains('hidden') && $('jpanel').classList.contains('hidden') && $('opanel').classList.contains('hidden');
  const surveiller = async () => {       // boucle légère : récupérations, file d'alertes, imprévus, UK0, fin
    const id = ++tick;
    while (ouvert && id === tick) {
      await wait(400);
      if (!P || !ouvert || id !== tick) continue;
      majCompteurs();
      const ecoule = Date.now() - recuLe;
      if (Object.values(P.recup || {}).some(ms => ms - ecoule <= -250) && Date.now() - (surveiller.der || 0) > 2500) {
        surveiller.der = Date.now(); recevoir(await appelSur('etat')); const rentres = [];
        for (const [n, l] of loc) if (l.faible && P.dispo.includes(n)) { l.faible = false; rentres.push(n); }
        if (rentres.length) showToast('RENFORTS RÉTABLIS // ' + rentres.join(' · ')); continue; }
      if (busy || U && !U.fini || FIN) continue;
      if (!libreAnnonce()) continue;                       // dialogue, résolution, brief ou respiration en cours : tout attend
      if (P.uk0 === 'a_jouer') { if (UK0S.etat === 'NOT_TRIGGERED') declencherUk0('surveiller'); continue; }   // RUNNING : on attend l'accusé du serveur
      if (P.fin) { lancerFin(); continue; }
      const inc = (P.imprevus || []).find(i => !autoVus.has(i.id));
      if (inc) { autoVus.add(inc.id); son('prioritaire'); ouvrirBrief(inc.id); continue; }
      if (P.actif && !dlgVus.has(P.actif.id)) { respirer(800); dlgVus.add(P.actif.id); if (!REPLAY) ls.set('d_p4_dlg', JSON.stringify([...dlgVus])); son('appel'); showToast('! NOUVELLE INTERVENTION — SECTEUR ' + String(P.actif.secteur).padStart(2, '0')); dire(P.actif.dialogue.map(([w, t]) => [w, '« ' + t + ' »'])); continue; }
      if (P.attente && !P.actif) { if (!surveiller.att) { surveiller.att = 1; showToast('SIGNAL PRIORITAIRE DIFFÉRÉ — le renfort requis termine sa récupération.'); } } else surveiller.att = 0;
    }
  };

  const deployer = async () => {
    const id = briefCible, who = selected, b = cibleBrief(id); if (!b || !who || busy) return;
    busy = true; updateChoice(); const flow = FLOW;
    const r = await appelSur('deployer', { id, who }); if (flow !== FLOW) return;
    if (!r.ok || !r.resultat) { busy = false; recevoir(r); showToast(r.st === 409 ? 'Affectation refusée par le commandement — état actualisé.' : 'Liaison perdue. Réessayez.'); fermerBrief(); return; }
    fermerBrief(); const res = r.resultat;
    if (res.ok && b.principal) { const i = b.secteur - 1; F[i].n.forEach((n, j) => { if (F[i].g[j]) cartesCachees.set(n, Infinity); }); }
    const dest = b.principal ? F[b.secteur - 1] : { x: b.x, y: b.y }, cible = b.principal ? [dest.x + 13, dest.y + 15] : res.effet === 'tir' ? [dest.x - 60, dest.y + 34] : res.effet === 'vol' ? [dest.x - 50, dest.y + 40] : [dest.x + 8, dest.y + 6];
    const from = herosPos(who, clock); enAction.add(who); loc.delete(who);
    recevoir(r);                            // la carte reste masquée tant que l'unité est en action
    son('envoi'); showToast(who + ' // EN TRANSIT');
    const portail = who === 'Lacro', dur = portail ? 1.6 : Math.min(3, Math.max(1.5, Math.hypot(cible[0] - from[0], cible[1] - from[1]) / 220));
    transits.push({ who, from, to: cible, t: clock, dur, portail });
    if (b.principal) camCible = { x: dest.x, y: dest.y, z: 1.6 };
    await wait(dur * 1000 + 80); if (flow !== FLOW) return;
    loc.set(who, { x: cible[0], y: cible[1] });
    const kind = res.effet, col = '#ffffff';
    effets.push({ kind, x: b.principal ? (kind === 'bouclier' ? herosPos('Fujiwara', clock)[0] : dest.x) : b.x, y: b.principal ? (kind === 'bouclier' ? herosPos('Fujiwara', clock)[1] : dest.y) : b.y, t: clock, dur: kind === 'echec' ? 1.2 : 1.9, col, h: cible });
    son(res.ok ? 'impactLourd' : 'impactLeger');
    await wait(res.ok ? 1700 : 1000); if (flow !== FLOW) return;
    if (res.ok) {
      son('reussite');
      if (b.principal) {
        const i = b.secteur - 1; resolvedVis.set(i, { t: clock, p: pos(i, clock), kind: 'ok' });
        const d = rentrerSecteur(i, flow);
        setTimeout(() => { if (flow !== FLOW) return; const libres = F[i].n.filter((n, j) => F[i].g[j] && P.dispo.includes(n)); dernieres = ''; cardRender(); if (libres.length) showToast('RENFORTS DISPONIBLES // ' + libres.join(' · ')); }, d * 1000 + 150);
      } else incAnims.set(id, { x: b.x, y: b.y, t: clock });
      enAction.delete(who);
      if (who === 'Lacro') { const to = cmdPos(who); loc.set(who, { x: to[0], y: to[1], faible: true }); transits.push({ who, from: cible, to, t: clock + 1.6, dur: 1.6, portail: true }); }   // ses portails le ramènent
      else rentrer(who, cible, 1.6, true, flow);
      camCible = null;
      await result('ok', 'INTERVENTION RÉUSSIE', res.texte); if (flow !== FLOW) return;
      showToast(who + ' // ÉPUISÉ — hors rotation.');
    } else {
      son('echec');
      camCible = null;
      if (who === 'Lacro') { const back = cmdPos(who); transits.push({ who, from: cible, to: back, t: clock + .2, dur: 1.6, portail: true }); setTimeout(() => { if (flow !== FLOW) return; loc.set(who, { x: back[0], y: back[1], faible: true }); enAction.delete(who); }, 1900); }
      else { loc.delete(who); rentrer(who, cible, .2, true, flow); }
      await result('bad', 'INTERVENTION ÉCHOUÉE', res.texte + ' Le front reste actif. Aucun décès.'); if (flow !== FLOW) return;
      showToast(who + ' // RÉCUPÉRATION — ' + res.recup + ' s');
    }
    busy = false; respirer(3200); dernieres = ''; cardRender();
  };
  const replier = async id => {
    if (busy) return; busy = true; updateChoice(); const flow = FLOW;
    const r = await appelSur('replier', { id }); if (flow !== FLOW) return;
    fermerBrief();
    if (!r.ok || !r.resultat) { busy = false; recevoir(r); showToast('Repli refusé — état actualisé.'); return; }
    const i = r.resultat.secteur - 1;
    recevoir(r); resolvedVis.set(i, { t: clock, p: pos(i, clock), kind: 'neutre' }); rentrerSecteur(i, FLOW);
    effets.push({ kind: 'repli', x: F[i].x, y: F[i].y, t: clock, dur: 1.6 });
    await result('neutral', 'REPLI TACTIQUE', r.resultat.texte); if (flow !== FLOW) return;
    busy = false; respirer(3200); dernieres = ''; cardRender();
  };
  const ignorer = async id => { fermerBrief(); const flow = FLOW, r = await appelSur('ignorer', { id }); if (flow !== FLOW) return; recevoir(r); showToast('Imprévu ignoré. Aucune conséquence sur les fronts.'); respirer(); };

  /* ---------- incident UK0 ---------- */
  const noir = async ms => { if (reduit()) { $('black').style.opacity = '.55'; } else $('black').style.opacity = ''; $('black').classList.remove('hidden'); $('black').classList.add('on'); son('signalPerdu'); couper(ms / 1000); await wait(ms); $('black').classList.add('hidden'); $('black').classList.remove('on'); };
  const ecrireHd = async (el, lignes, flow) => { el.textContent = ''; for (const l of lignes) { for (let i = 1; i <= l.length; i++) { if (flow !== FLOW) return; el.textContent = el.textContent.replace(/[^\n]*$/, '') + l.slice(0, i); await wait(14); } el.textContent += '\n'; await wait(160); } };
  const transmission = async flow => {
    const box = $('uk0box'), flux = $('uk0flux'), hd = $('uk0hd'); flux.replaceChildren(); box.classList.remove('hidden');
    await ecrireHd(hd, ['ANOMALIE MULTIVERSELLE DÉTECTÉE', 'IDENTIFICATION : UK0', 'ORIGINE : INDÉTERMINÉE', 'NIVEAU DE MENACE : NON QUANTIFIABLE', 'PRÉVISIONS TEMPORELLES : INDISPONIBLES'], flow);
    await wait(700); if (flow !== FLOW) return;
    hd.textContent += '\nCANAL ENTRANT // UK0';
    const t0 = performance.now(), el = () => performance.now() - t0;
    const ajouter = (txt, g) => { const s = document.createElement('span'); s.textContent = txt; if (g) s.className = 'g'; flux.append(s); while (flux.childElementCount > 420) flux.firstChild.remove(); };
    const variantes = ['MILHOUSE BART', 'MILHOUSE BART', 'MILHOUSE BART', 'MILHOUSE BA', 'M I L H O U S E  B A R T', 'MILHOUSEBARTMILHOUSE', 'MILHOUSE  BART', 'MILH0USE BART'];
    ajouter('MILHOUSE BART'); son('milhouse');
    await wait(1200); ajouter('MILHOUSE BART'); son('milhouse');
    await wait(1200); son('uk0Glitch'); son('glitch'); if (!reduit()) { box.classList.add('shake'); $('console').classList.add('rgb'); }
    let n = 0, b1 = false, b2 = false;
    while (el() < 9400 && flow === FLOW) {
      const k = Math.min(1, Math.max(0, (el() - 2400) / 7000)), iv = lerp(320, 35, k);
      ajouter(variantes[n % variantes.length] === 'MILHOUSE BART' || reduit() ? 'MILHOUSE BART' : variantes[n % variantes.length], !reduit() && n % 3 === 0);
      if (n % Math.max(1, Math.round(6 - k * 5)) === 0) son('milhouse', { volume: .6 + k * .3 });
      if (!reduit() && Math.random() < .25) { box.classList.add('tear'); box.style.setProperty('--dx', (Math.random() * 16 - 8) + 'px'); box.style.setProperty('--y1', Math.random() * 60 + '%'); box.style.setProperty('--y2', Math.random() * 30 + '%'); setTimeout(() => box.classList.remove('tear'), 70); if (Math.random() < .3) son('glitch', { volume: .6 }); }
      if (!b1 && el() > 5100) { b1 = true; await noir(450); }
      if (!b2 && el() > 8650) { b2 = true; await noir(700); }
      n++; await wait(iv);
    }
    box.classList.remove('shake', 'tear'); $('console').classList.remove('rgb'); box.classList.add('hidden');
  };
  const lancerUk0 = async partie => {
    const flow = FLOW; fermerBrief(); fermerPanneaux();
    U = { d: -99, t0: clock, nass: false, tremble: true, pause: true, secousse: 0 };
    etouffer(true); const signal = son('inconnu'); son('glitch');
    camCible = { x: UK.x, y: UK.y, z: 1.8 }; showToast('! ANOMALIE MULTIVERSELLE DÉTECTÉE');
    await wait(1800); camCible = null; if (flow !== FLOW) return;
    U.nass = true;                                            // Nass apparaît à sa position et y reste pendant la transmission
    await transmission(flow); etouffer(false); if (signal) signal.stop(1800); if (flow !== FLOW) return;
    await dire((P.textes && P.textes.uk0) || []); if (flow !== FLOW) return;
    // évacuation du périmètre puis déplacement de Nass (3,6 s), duel, brouillage
    etouffer(false); U.tremble = false; U.d = -3.6; U.pause = false; camCible = { x: UK.x, y: UK.y, z: 1.45 };
    // aucun bruitage de combat : seules quelques interférences, calées sur les perturbations visuelles majeures
    const INTERF = [[10, 'glitch', .55], [16.4, 'uk0Glitch', .5], [21, 'uk0Glitch', .75], [23.6, 'glitch', .8]]; let iq = 0;
    while (U.d < 25 && flow === FLOW) { U.secousse = U.d > 10 && U.d < 23 ? 1 : U.d > 21 ? 1.5 : 0; while (iq < INTERF.length && U.d >= INTERF[iq][0]) { const [, n, v] = INTERF[iq++]; son(n, { volume: v }); } await wait(100); }
    U.secousse = 0; camCible = null; if (flow !== FLOW) return;
    await noir(600);
    U.fini = true; U.d = 99;
    let r; for (let k = 0; k < 20; k++) { r = await appel('uk0'); if (r.ok || flow !== FLOW) break; await wait(r.attente ? Math.min(r.attente + 200, 8000) : 2000); }
    if (flow !== FLOW || partie !== UK0S.partie) { uk0Log('fin ignorée (ancienne partie)', partie); return; }
    recevoir(r); UK0S.etat = 'COMPLETED'; uk0Log('terminée', 'partie', partie, 'serveur', P && P.uk0); musique('ambiance');
    await dire([['SYSTÈME', 'PÉRIMÈTRE UK0 : LECTURE IMPOSSIBLE. RADAR GÉNÉRAL STABILISÉ.']]);
  };
  // démo de développement (localhost uniquement) : séquence UK0 seule / duel seul
  const demoUk0 = async combatSeul => {
    const flow = ++FLOW; U = { d: -99, t0: clock, nass: true, tremble: false, pause: false, secousse: 0 };
    if (!combatSeul) { U.nass = false; U.tremble = true; U.pause = true; await wait(1500); U.nass = true; await transmission(flow); if (flow !== FLOW) return; await dire([['D.', 'Coupez immédiatement ce canal.'], ['NASS', 'Éloignez toutes vos unités. Maintenant.']]); U.tremble = false; U.pause = false; }
    U.d = combatSeul ? 0 : -3.6; camCible = { x: UK.x, y: UK.y, z: 1.45 };
    while (U.d < 25 && flow === FLOW) { U.secousse = U.d > 10 && U.d < 23 ? 1 : 0; await wait(100); }
    camCible = null; if (flow === FLOW) U.fini = true;
  };

  /* ---------- fin de la guerre ---------- */
  const lancerFin = async () => {
    if (FIN) return; const flow = FLOW; fermerBrief(); fermerPanneaux(); FIN = {};
    son('retraite'); musique('', 6000);    // effet de retraite ; l'OST décroît jusqu'à l'arrêt
    await dire(P.textes.retraite || []); if (flow !== FLOW) return;
    FIN.retraite = clock; await wait(3400); if (flow !== FLOW) return;
    $('count').textContent = '00 FRONT ACTIF';
    await dire(P.textes.victoire || []); if (flow !== FLOW) return;
    musique('', 3500); await wait(4000); if (flow !== FLOW) return;     // court silence avant la détection
    FIN.signal = true; son('ping'); camCible = { x: NASS_QG[0], y: NASS_QG[1], z: 1.5 }; showToast('SIGNATURE ÉLECTRONIQUE NON BIOLOGIQUE DÉTECTÉE');
    await wait(1600); await dire(P.textes.terminal || []); if (flow !== FLOW) return;
    // récupération : une unité part du commandement, rejoint l'appareil et le ramène
    FIN.recup = clock; showToast('RÉCUPÉRATION DE L’APPAREIL EN COURS'); camCible = { x: (CMD[0] + NASS_QG[0]) / 2, y: (CMD[1] + NASS_QG[1]) / 2, z: 1.05 };
    await wait(5200); if (flow !== FLOW) return;
    camCible = null; await acquisition(flow); if (flow !== FLOW) return;
    const r = await appelSur('terminer'); if (flow !== FLOW) return;
    FIN.r = r;
    // partie officielle : à la fin de l'animation, l'appareil s'ouvre directement (dialogue de D., liaison coopérative)
    if (!REPLAY) { await fermer(); if (r && r.ok) { T().apply(r); setTimeout(() => { if (window.APPAREIL) window.APPAREIL.ouvrir(); }, 500); } return; }
    $('finbig').textContent = REPLAY ? 'FIN DE LA RELECTURE' : 'RÉSISTANCE REPLIÉE';
    $('fintxt').textContent = REPLAY ? 'L’état officiel de votre progression n’a pas été modifié.' : 'L’appareil abandonné de Nass est désormais accessible depuis le terminal.';
    $('finok').textContent = 'RETOURNER AU TERMINAL';
    $('fin').classList.remove('hidden'); $('finok').focus({ preventScroll: true });
  };

  // animation centrale : OBJET RÉCUPÉRÉ — APPAREIL MYSTÉRIEUX DE NASS
  const acquisition = async flow => {
    const a = $('acq'); a.classList.remove('hidden', 'on'); void a.offsetWidth; a.classList.add('on'); son('acquisition');
    await wait(reduit() ? 3000 : 5400); if (flow !== FLOW) return;
    a.classList.add('hidden'); a.classList.remove('on');
  };

  /* ======================= OUVERTURE / FERMETURE ======================= */
  const fermerPanneaux = () => { $('jpanel').classList.add('hidden'); $('opanel').classList.add('hidden'); };
  let inertes = [];
  const montrer = () => {
    monter(); $('shade').classList.remove('hidden', 'fade'); $('console').classList.remove('shut'); $('console').classList.toggle('rfx', reduit());
    void $('console').offsetWidth; $('console').classList.add('boot'); setTimeout(() => $('console').classList.remove('boot'), 950);
    inertes = [...document.body.children].filter(e => e !== host && !e.inert); inertes.forEach(e => { e.inert = true; });
    ouvert = true; resize(); lastMs = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
    $('bq').classList.toggle('hidden', !REPLAY);
    if (DEV) devBar();
  };
  const fermer = async () => {
    FLOW++; tick++; COM.file = []; COM.skip = true; toutCouper();
    $('console').classList.add('shut'); await wait(420);
    $('shade').classList.add('hidden'); ouvert = false; cancelAnimationFrame(raf);
    inertes.forEach(e => { e.inert = false; }); inertes = [];
    U = null; FIN = null; busy = false; REPLAY = null; camCible = null; REGIE.pause = 0; camera = { x: 500, y: 350, z: 1 };
    clearTimeout(resultTimer); clearTimeout(toastTimer); $('toast').classList.add('hidden'); $('acq').classList.add('hidden');
    $('fin').classList.add('hidden'); $('result').classList.add('hidden'); $('markers').replaceChildren(); $('markers').dataset.k = ''; fermerBrief(); fermerPanneaux(); $('comm').classList.add('hidden'); $('uk0box').classList.add('hidden'); $('black').classList.add('hidden');
  };
  const demarrer = async (r, intro) => {
    FLOW++; recevoir(r); reconstruire(); nouvellePartie(); montrer(); musique('ambiance');      // sans effet si elle joue déjà
    PRET = Date.now() + (intro ? DECOUVERTE : OBSERVATION); REGIE.pause = 0;                              // quelques secondes pour découvrir le radar
    surveiller();
  };
  // séquence tactical_command.exe dans la fenêtre CMD du protocole ANCRAGE (p3.js), puis attente du joueur
  const LIGNES_CMD = [
    ['[BOOT] Initializing tactical_command.exe...'], ['[AUTH] Verifying sovereign authorization...'], ['[AUTH] Authorization granted.'], ['[SYSTEM] Loading OVERRIDE tactical network...'], ['[OK] ANCHOR PROTOCOL — ONLINE', 'g'], [''],
    ...['fatalis_kernel.sys', 'latveria_network.dll', 'domination.exe', 'sovereign_command.sys', 'multiversal_surveillance.dll', 'battlefield_monitoring.exe', 'dimensional_tracking.sys', 'tactical_dispatch.dll', 'biological_signature.exe', 'encrypted_comms.dll', 'threat_detection.sys', 'combat_analysis.exe', 'reinforcement_manager.dll'].map(f => ['[LOAD] ' + f]), [''],
    ['[LINK] Establishing connection to EARTH-001...'], ['[LINK] Locating dimensional anchor...'], ['[OK] Anchor signature confirmed.'], ['[OK] Dimensional connection established.'], ['[SYNC] Synchronizing tactical frequencies...'], ['[SYNC] Synchronizing battlefield coordinates...'], ['[OK] Secure communication channel established.'], [''],
    ['[SCAN] Identifying biological signatures...'], ['[SCAN] Retrieving operational records...'], ['[SCAN] Analyzing hostile activity...'], ['[SCAN] Mapping active combat zones...'], [''],
    ['[ALLIED] 14 REGISTERED COMBATANTS'], ['[DEPLOYED] 11 UNITS CURRENTLY ENGAGED'], ['[RESERVE] 3 OPERATIONAL UNITS'], ['[HOSTILE] 13 IDENTIFIED SIGNATURES'], [''],
    ['[WARNING] ACTIVE HOSTILE ENGAGEMENTS DETECTED.', 'w'], [''],
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ['[SECTOR 0' + n + '] COMBAT IN PROGRESS', 'w']), [''],
    ['[WARNING] 9 ACTIVE COMBAT ZONES DETECTED.', 'w'], [''],
    ['[RESERVE] Retrieving available units...'], ['[OK] KAISER_MBE — AVAILABLE'], ['[OK] LACRO — AVAILABLE'], ['[OK] FOXEYSSY — AVAILABLE'], [''],
    ['[SYSTEM] Initializing radar interface...'], ['[SYSTEM] Loading tactical HUD...'], ['[SYSTEM] Establishing live surveillance...'], ['[OK] Battlefield data synchronized.'], ['[OK] Reinforcement system operational.'], ['[OK] Tactical network operational.'], ['[AUTH] Command privileges granted.'], [''],
    ['INITIALIZATION COMPLETE.', 'dd'], [''], ['TACTICAL COMMAND ACCESS GRANTED.', 'g'], ['AWAITING OPERATOR CONFIRMATION...', 'g'],
  ];
  let lancement = false;
  const initialiser = async rejeu => {
    if (window.P3 && window.P3.programmeTactique) return window.P3.programmeTactique(LIGNES_CMD, { titre: 'TACTICAL_COMMAND.EXE', barre: 'LIAISON', bouton: 'ACCÉDER AU COMMANDEMENT TACTIQUE', finale: 5, quitter: rejeu ? 'QUITTER LA RELECTURE' : '', avantFermeture: () => musique('ambiance') });
    musique('ambiance'); return true;
  };
  // bouton INITIALISER LA LIAISON TACTIQUE (transmission_04.txt) ; une guerre déjà commencée reprend directement
  const ouvrir = async () => {
    if (lancement || ouvert) return; lancement = true;
    try {
      audioInit(); monter();
      const e = await appelSur('etat'); if (!e.ok) { T().toast('Liaison tactique indisponible', '> réessaie dans un instant.'); return; }
      if (e.p4.e === 'WAR') { REPLAY = null; await demarrer(e, false); return; }
      await initialiser();
      const r = await appelSur('ouvrir'); if (!r.ok) { T().toast('Liaison tactique indisponible', '> réessaie dans un instant.'); return; }
      REPLAY = null; await demarrer(r, r.p4.step === 0 && !dlgVus.size);
    } finally { lancement = false; }
  };
  // reprise automatique (rechargement pendant la guerre) : radar directement, sans rejouer l'initialisation
  const reprendre = async () => { if (ouvert || lancement) return; monter(); const r = await appelSur('etat'); if (r.ok && r.p4 && r.p4.e === 'WAR') { REPLAY = null; await demarrer(r, false); } };
  // rejeu indépendant, réinitialisé à chaque lancement (même initialisation, mêmes règles audio)
  const rejouer = async () => {
    if (lancement || ouvert) return; lancement = true;
    try {
      audioInit(); monter();
      const r = await appelSur('scenario'); if (!r.ok || !r.scenario || !window.P4R) { T().toast('Relecture indisponible', '> réessaie dans un instant.'); return; }
      if (!(await initialiser(true))) return;                       // sortie pendant l'initialisation
      // nouvelle partie locale : 0/9, réserve initiale, aucun épuisé, aucun cooldown, aucun dialogue vu, UK0 non déclenché
      REPLAY = rejeuLocal(r.scenario); autoVus = new Set(); const vus = dlgVus; dlgVus = new Set(); COM.journal = []; U = null; FIN = null;
      await demarrer(await REPLAY.appel('etat'), true); REPLAY.vus = vus;
    } finally { lancement = false; }
  };
  const quitterRejeu = async () => { const v = REPLAY && REPLAY.vus; await fermer(); if (v) dlgVus = v; };

  /* ======================= ÉVÉNEMENTS ======================= */
  let jPage = 0;
  const renderJournal = () => { const per = 8, n = Math.max(1, Math.ceil(COM.journal.length / per)); jPage = Math.max(0, Math.min(n - 1, jPage)); const l = COM.journal.slice(jPage * per, jPage * per + per); $('jl').innerHTML = l.length ? l.map(([w, t]) => `<div style="--c:${couleur(w)}"><b>${esc(w)}</b>${esc(t)}</div>`).join('') : '<div>Aucune communication interceptée.</div>'; $('jpg').textContent = (jPage + 1) + '/' + n; };
  const brancher = () => {
    $('pnext').onclick = () => { pageBrief = pageBrief ? 0 : 1; paginer(); };
    $('comm').onclick = e => { if (e.target.closest('#cpass')) return; if (!COM.ligne) return; if (!COM.ligne.fini) COM.ligne.fini = true; else COM.ligne.avance = true; };
    $('cpass').onclick = () => { COM.skip = true; };
    $('bj').onclick = () => { $('opanel').classList.add('hidden'); jPage = 1e9; renderJournal(); $('jpanel').classList.toggle('hidden'); };
    $('jprev').onclick = () => { jPage--; renderJournal(); }; $('jnext').onclick = () => { jPage++; renderJournal(); }; $('jclose').onclick = () => $('jpanel').classList.add('hidden');
    $('bo').onclick = () => { $('jpanel').classList.add('hidden'); const V = (AU() || { v: { g: .6, m: 1, s: 1 } }).v; $('vg').value = V.g; $('vm').value = V.m; $('vs').value = V.s; $('vmute').checked = !!V.mute; $('vfx').checked = reduit(); $('opanel').classList.toggle('hidden'); };
    $('oclose').onclick = () => $('opanel').classList.add('hidden');
    $('opanel').oninput = e => { const k = { vg: 'g', vm: 'm', vs: 's', vmute: 'mute' }[e.target.id]; if (k && AU()) { AU().v[k] = k === 'mute' ? e.target.checked : +e.target.value; AU().majVol(); } if (e.target.id === 'vfx') { FX = e.target.checked ? 'reduit' : 'normal'; ls.set('d_p3_fx', FX); $('console').classList.toggle('rfx', reduit()); } };
    $('bq').onclick = quitterRejeu;
    $('bn').onclick = () => { DEVNOMS = !DEVNOMS; $('bn').setAttribute('aria-pressed', DEVNOMS); $('bn').classList.toggle('amber', DEVNOMS); };
    $('finok').onclick = async () => { const r = FIN && FIN.r; if (REPLAY) return quitterRejeu(); await fermer(); if (r && r.ok) { T().apply(r); setTimeout(() => { if (window.APPAREIL) window.APPAREIL.ouvrir(r.p4 || {}); }, 600); } };
    $('mapbox').addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); survol = [(e.clientX - b.left) * sw / (b.width || 1), (e.clientY - b.top) * sh / (b.height || 1)]; });
    $('mapbox').addEventListener('pointerleave', () => { survol = null; });
    root.addEventListener('pointerdown', () => audioInit(), true);
    root.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && !b.disabled) son('interface'); });
    // la fenêtre ne se ferme pas par accident : Échap ne fait que masquer le brief / les panneaux
    document.addEventListener('keydown', e => { if (!ouvert) return; if (e.key === 'Escape') { e.preventDefault(); if (!$('modal').classList.contains('hidden')) fermerBrief(); else fermerPanneaux(); } }, true);
  };
  const devBar = () => {
    if ($('dev')) return; const d = document.createElement('div'); d.id = 'dev';
    d.innerHTML = '<button data-a="uk0">DEV ▶ UK0</button><button data-a="duel">DEV ⚔ DUEL</button><button data-a="pause">DEV ⏸</button><button data-a="noms">DEV NOMS</button>';
    d.onclick = e => { const a = e.target.dataset.a; if (a === 'uk0') demoUk0(false); if (a === 'duel') demoUk0(true); if (a === 'pause' && U) U.pause = !U.pause; if (a === 'noms') DEVNOMS = !DEVNOMS; };
    $('console').append(d);
  };
  let DEVNOMS = false;

  // démo locale autonome (localhost) : ouvre la fenêtre sans serveur, avec un faux scénario sans texte
  const demo = async () => {
    if (!DEV) return; audioInit(); monter();
    const sc = { SECTEURS: [], RESERVE: RESERVE0, RECUPERATION: 25, REPLIS_MAX: 2, VICTOIRES_MIN: 7, CAPACITE: {}, UK0_APRES: 7, IMPREVUS: [], TEXTES: { ouverture: [], repli: 'Repli.', uk0Avant: [], retraite: [], victoire: [], terminal: [] }, EVENEMENTS: [] };
    F.forEach((f, i) => sc.SECTEURS.push({ n: i + 1, titre: f.title, d: f.n.filter((n, j) => f.g[j]), r: f.n.filter((n, j) => !f.g[j]) }));
    const ordre = [3, 7, 1, 8, 4, 2, 6, 5, 9], sol = ['Lacro', 'Foxeyssy', 'HoteruXIII', 'Yessiii', 'Fujiwara', 'Jade', 'Jeddzeh', 'Nawarma', 'Kaiser_MBE'], ef = ['portail', 'coordination', 'leurre', 'bouclier', 'amplification', 'cloison', 'eau', 'matiere', 'vision'];
    ordre.forEach((s, k) => sc.EVENEMENTS.push({ id: 'e' + (k + 1), secteur: s, solution: sol[k], contexte: '[démo locale] contexte', objectif: '[démo]', contrainte: 'démo', succes: 'Démo : réussite.', effet: ef[k], dialogue: [] }));
    REPLAY = rejeuLocal(sc); await demarrer(await REPLAY.appel('etat'), false);
  };

  // tests automatisés : compte des signatures nommées à l'écran (aucune donnée secrète)
  const etatTest = () => ({ ouvert, brief: briefCible, com: COM.actif, points: pts.map(p => p.n), cartes: visibles(), uk0: U ? { d: U.d, fini: !!U.fini } : null, fin: !!FIN, busy, P: P && { step: P.step, score: P.score, uk0: P.uk0, fin: P.fin, actif: P.actif && P.actif.id, imprevus: (P.imprevus || []).map(i => i.id) } });

  window.P4 = { ouvrir, reprendre, rejouer, ...(DEV ? { demo, test: etatTest, uk0: demoUk0 } : {}) };
  if (window.P4_ATTENTE) { window.P4_ATTENTE = 0; reprendre(); }
})();
