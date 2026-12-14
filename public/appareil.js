/* =====================================================================
   APPAREIL ABANDONNÉ DE NASS — objet physique interactif (terminal portable de terrain).
   Coque, écran enchâssé légèrement pixelisé, instrumentation périphérique animée,
   protections technomystiques. L'écran est un cadre réutilisable pour les modules du
   décryptage coopératif (à venir) : aucun mécanisme n'est inventé ici.
   ===================================================================== */
(() => {
  'use strict';
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches || (() => { try { return localStorage.getItem('d_p3_fx') === 'reduit'; } catch (_) { return false; } })();
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const CSS = `
:host{all:initial;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
*{box-sizing:border-box;user-select:none!important;-webkit-user-select:none!important;-webkit-touch-callout:none!important;-webkit-user-drag:none;cursor:default}
img,svg,image,canvas,a{-webkit-user-drag:none;user-drag:none}
button:not([disabled]),[role=button]{cursor:pointer}
#ov{position:fixed;inset:0;z-index:2147482990;display:grid;place-items:center;background:radial-gradient(ellipse at center,#020805e6,#000f 75%);font-family:"IBM Plex Mono",ui-monospace,Consolas,monospace;color-scheme:dark;opacity:0;transition:opacity .35s}
#ov.on{opacity:1}
/* ---------- coque ---------- */
.dev{position:relative;width:min(980px,95vw);height:min(700px,94dvh);display:grid;grid-template-columns:54px minmax(0,1fr) 64px;grid-template-rows:30px minmax(0,1fr) 62px;
  border-radius:26px 26px 30px 30px;padding:0 10px;
  background:
    radial-gradient(120% 90% at 30% 10%,rgba(255,255,255,.06),transparent 55%),
    repeating-linear-gradient(115deg,rgba(255,255,255,.012) 0 2px,transparent 2px 7px),
    linear-gradient(180deg,#2b302b 0%,#1d221e 38%,#161a17 100%);
  box-shadow:0 40px 90px #000,0 0 0 2px #0b0d0b,inset 0 2px 0 rgba(255,255,255,.08),inset 0 -6px 14px rgba(0,0,0,.6),inset 0 0 0 7px #232823,inset 0 0 0 9px #111411;
  transform:translateY(18px) scale(.97);transition:transform .5s cubic-bezier(.2,.8,.2,1)}
#ov.on .dev{transform:none}
.dev:before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:.5;
  background:radial-gradient(circle at 12% 78%,rgba(255,255,255,.05) 0 1px,transparent 2px),radial-gradient(circle at 81% 22%,rgba(0,0,0,.4) 0 1.5px,transparent 3px),
  linear-gradient(32deg,transparent 46%,rgba(255,255,255,.04) 47%,transparent 48%),linear-gradient(-14deg,transparent 70%,rgba(0,0,0,.35) 70.4%,transparent 71%)}
.handle{position:absolute;left:50%;top:-24px;transform:translateX(-50%);width:42%;height:30px;border-radius:14px 14px 0 0;border:7px solid #1b1f1c;border-bottom:none;box-shadow:inset 0 2px 0 rgba(255,255,255,.07),0 -2px 8px #000}
.screw{position:absolute;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7a807a,#3a3f3b 55%,#1a1d1a);box-shadow:inset 0 -1px 1px #000,0 1px 0 rgba(255,255,255,.08)}
.screw:after{content:'';position:absolute;left:2px;right:2px;top:6px;height:2px;background:#141614;transform:rotate(var(--r,30deg))}
.top{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;padding:0 34px;font-size:9px;letter-spacing:.3em;color:#7c847c}
.top b{font-weight:600;color:#a7b0a7;text-shadow:0 1px 0 #000}
.plate{display:inline-block;padding:2px 7px;border:1px solid #3c423d;border-radius:2px;background:linear-gradient(#2a2f2b,#1e221f);box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
.rail{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:6px 0}
.vent{width:24px;height:120px;border-radius:4px;background:repeating-linear-gradient(0deg,#0b0d0b 0 3px,#2b302c 3px 6px);box-shadow:inset 0 0 4px #000}
.led{width:8px;height:8px;border-radius:50%;background:#1c2a1f;box-shadow:inset 0 0 2px #000}
.led.on{background:#7df09a;box-shadow:0 0 8px #7df09a,0 0 2px #fff inset}.led.amb{background:#e3b65e;box-shadow:0 0 8px #e3b65e}
.led.blink{animation:ld 1.8s steps(2) infinite}@keyframes ld{50%{opacity:.25}}
.knob{width:34px;height:34px;border-radius:50%;background:conic-gradient(from 20deg,#4a504b,#232723,#4a504b,#232723,#4a504b);box-shadow:0 3px 6px #000,inset 0 0 0 4px #1b1e1b;position:relative}
.knob:after{content:'';position:absolute;left:50%;top:5px;width:2px;height:9px;background:#b9c2b9;transform:translateX(-50%) rotate(var(--a,25deg));transform-origin:50% 12px}
.lab{font-size:7px;letter-spacing:.2em;color:#6e776f}
.port{width:26px;height:12px;border-radius:2px;background:#0a0c0a;box-shadow:inset 0 0 0 2px #2a2f2b}
.bot{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:0 26px 8px}
.fk{display:flex;gap:8px}
.fk i{display:grid;place-items:center;width:38px;height:24px;border-radius:4px;font-style:normal;font-size:8px;letter-spacing:.12em;color:#8b938b;background:linear-gradient(#2e342f,#1b1f1c);box-shadow:0 3px 0 #0b0d0b,inset 0 1px 0 rgba(255,255,255,.08)}
.grill{flex:1;height:26px;max-width:220px;border-radius:13px;background:radial-gradient(circle,#070807 1.6px,transparent 2px) 0 0/8px 8px,#1f2420;box-shadow:inset 0 2px 4px #000}
.pwr{all:unset;cursor:pointer;display:flex;align-items:center;gap:9px;font-size:9px;letter-spacing:.2em;color:#c6cec6}
.pwr .sw{position:relative;width:40px;height:20px;border-radius:10px;background:#0b0d0b;box-shadow:inset 0 0 0 2px #2c312d}
.pwr .sw:after{content:'';position:absolute;left:22px;top:3px;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d7ded7,#6b726c);transition:left .2s}
.pwr:hover .sw:after,.pwr:focus-visible .sw:after{left:4px}
.pwr:focus-visible{outline:1px dashed #7df09a;outline-offset:4px}
/* ---------- écran enchâssé ---------- */
.bezel{position:relative;min-height:0;border-radius:18px;padding:14px;background:linear-gradient(145deg,#0d100e,#1a1e1b);box-shadow:inset 0 3px 10px #000,inset 0 -1px 0 rgba(255,255,255,.05),0 0 0 2px #2b302c}
.scr{position:relative;height:100%;border-radius:12px / 16px;overflow:hidden;background:radial-gradient(ellipse at 50% 45%,#0b1f12,#041008 70%,#020805);
  color:#8ff0a8;font-size:clamp(11px,1.15vw,14px);line-height:1.5;text-shadow:0 0 6px rgba(110,240,150,.45);
  -webkit-font-smoothing:none;font-smooth:never;display:grid;grid-template-columns:44px minmax(0,1fr) 64px;grid-template-rows:38px minmax(0,1fr) 40px;gap:0 10px;padding:10px 12px;
  box-shadow:inset 0 0 50px rgba(0,0,0,.85),inset 0 0 12px rgba(120,255,160,.15)}
.scr.off{background:#020403}.scr.off>*:not(.fx){visibility:hidden}
/* filtres : scanlines, trame de pixels légère, vignettage, bruit, reflet */
.fx{position:absolute;inset:0;pointer-events:none;z-index:5}
.fx.scan{background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px)}
.fx.pix{background:repeating-linear-gradient(90deg,rgba(0,0,0,.16) 0 1px,transparent 1px 2px);mix-blend-mode:multiply;opacity:.75}
.fx.vig{background:radial-gradient(ellipse at center,transparent 58%,rgba(0,0,0,.55) 100%)}
.fx.glare{background:linear-gradient(160deg,rgba(255,255,255,.06),transparent 30%);border-radius:inherit}
.fx.roll{background:linear-gradient(transparent,rgba(150,255,180,.05),transparent);height:16%;animation:roll 7s linear infinite}@keyframes roll{from{transform:translateY(-110%)}to{transform:translateY(700%)}}
canvas.nz{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;opacity:.07;image-rendering:pixelated}
.on-anim{animation:pon .7s ease-out both}@keyframes pon{0%{clip-path:inset(49.5% 0 49.5% 0);filter:brightness(3)}45%{clip-path:inset(49% 0 49% 0)}100%{clip-path:inset(0);filter:none}}
.off-anim{animation:poff .45s ease-in both}@keyframes poff{0%{clip-path:inset(0)}60%{clip-path:inset(49% 0 49% 0);filter:brightness(3)}100%{clip-path:inset(50% 50% 50% 50%)}}
/* instrumentation périphérique (ne recouvre jamais la zone centrale) */
.ht{grid-row:1;grid-column:1/-1;display:flex;align-items:center;gap:12px;border-bottom:1px solid rgba(143,240,168,.25);font-size:10px;letter-spacing:.12em;opacity:.9;min-width:0}
.ht canvas,.hb canvas{height:26px;image-rendering:pixelated}
.bars{display:flex;align-items:flex-end;gap:2px;height:18px}.bars i{width:4px;background:#8ff0a8;box-shadow:0 0 4px #8ff0a8}
.ht .v{margin-left:auto;display:flex;gap:14px;white-space:nowrap}
.sl,.sr{display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:10px 0;font-size:11px;opacity:.75;min-height:0;overflow:hidden}
.sl span{letter-spacing:0;opacity:.55;transition:opacity .6s}.sl span.hi{opacity:1;text-shadow:0 0 10px #8ff0a8}
.sr{align-items:stretch;font-size:9px;letter-spacing:.08em;text-align:right}
.gauge{flex:1;margin:8px 0 8px auto;width:10px;border:1px solid rgba(143,240,168,.4);position:relative}.gauge i{position:absolute;left:1px;right:1px;bottom:1px;background:#8ff0a8;box-shadow:0 0 6px #8ff0a8;transition:height .5s}
.hb{grid-row:3;grid-column:1/-1;display:flex;align-items:center;gap:12px;border-top:1px solid rgba(143,240,168,.25);font-size:9px;letter-spacing:.14em;opacity:.85;min-width:0;white-space:nowrap;overflow:hidden}
.seal{position:absolute;width:120px;height:120px;pointer-events:none;opacity:.22;z-index:1}
.seal.a{right:70px;top:46px;animation:rot 60s linear infinite}.seal.b{left:52px;bottom:46px;animation:rot 80s linear infinite reverse}
@keyframes rot{to{transform:rotate(360deg)}}
/* zone centrale : modules / cartouches */
.sl{grid-row:2;grid-column:1}.sr{grid-row:2;grid-column:3}
.main{grid-row:2;grid-column:2;position:relative;z-index:2;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:10px;padding:10px 2px}
.boot{white-space:pre-wrap;font-size:.92em}
.mods{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}
.mod{position:relative;border:1px solid rgba(143,240,168,.45);padding:9px 11px 10px;background:linear-gradient(rgba(143,240,168,.06),transparent);clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}
.mod h4{margin:0 0 6px;font-weight:600;font-size:.78em;letter-spacing:.22em;color:#c9f7d6;display:flex;justify-content:space-between;gap:8px}
.mod h4 small{font-weight:400;opacity:.6;letter-spacing:.1em}
.mod p{margin:2px 0;font-size:.9em}
.mod .st{display:inline-block;padding:0 6px;border:1px solid currentColor;font-size:.8em;letter-spacing:.12em}
.mod.wait .st{color:#e3c47e;animation:ld 2.4s steps(2) infinite}
.mod.full{grid-column:1/-1}
.cur{display:inline-block;width:.6em;height:1em;background:#8ff0a8;vertical-align:-2px;animation:ld 1s steps(2) infinite}
.codec{display:flex;align-items:center;gap:7px;letter-spacing:.1em}.codec b#cdx{font-size:1.75em;letter-spacing:.04em;font-weight:700;text-shadow:0 0 10px #8ff0a8;font-variant-numeric:tabular-nums}
.codec .cb{display:flex;align-items:flex-end;gap:2px;height:14px}.codec .cb b{width:3px;background:rgba(143,240,168,.25)}.codec .cb b:nth-child(1){height:4px}.codec .cb b:nth-child(2){height:6px}.codec .cb b:nth-child(3){height:8px}.codec .cb b:nth-child(4){height:11px}.codec .cb b:nth-child(5){height:14px}.codec .cb b.on{background:#8ff0a8;box-shadow:0 0 4px #8ff0a8}
.main{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px}
.code.sel,.code.sel *,input.f{user-select:text!important;-webkit-user-select:text!important;-webkit-touch-callout:default!important}
.code.sel{cursor:text}input.f{cursor:text!important}input[type=range]{cursor:pointer}
button *,.dlg *,.oct *{cursor:inherit!important}
.stat{display:flex;gap:12px;align-items:center;font-size:.72em;letter-spacing:.16em;flex-wrap:wrap;min-height:18px}.stat .r{padding:0 6px;border:1px solid currentColor}.stat .ko{color:#e3c47e}.stat .mods{display:flex;gap:4px;margin-left:auto}.stat .mods i{font-style:normal;padding:0 5px;border:1px solid rgba(143,240,168,.35);opacity:.55}.stat .mods i.on{opacity:1;background:rgba(143,240,168,.12)}.stat .mods i.ok{opacity:1;color:#06140a;background:#8ff0a8}
.zone{position:relative;min-height:0;overflow:hidden}   /* jamais de défilement : le contenu est mis à l'échelle de l'écran (ajuster) */
.btn{all:unset;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:7px 14px;border:1px solid #8ff0a8;color:#c9f7d6;font-size:.8em;letter-spacing:.16em;background:rgba(143,240,168,.08);text-shadow:0 0 6px rgba(110,240,150,.5)}
.btn:hover,.btn:focus-visible{background:rgba(143,240,168,.2)}.btn[disabled]{opacity:.35;cursor:not-allowed}.btn.pl{background:rgba(143,240,168,.22)}.btn.pt{padding:3px 8px;font-size:.68em}
input.f{all:unset;box-sizing:border-box;border:1px solid rgba(143,240,168,.55);background:rgba(0,20,8,.6);padding:7px 10px;font:inherit;color:#d6ffe0;letter-spacing:.2em;text-transform:uppercase;caret-color:#8ff0a8;width:100%}
input.f:focus{border-color:#c9f7d6;box-shadow:0 0 8px rgba(143,240,168,.4)}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:12px;height:100%}
.pan{position:relative;border:1px solid rgba(143,240,168,.45);padding:12px;display:flex;flex-direction:column;gap:8px;background:linear-gradient(rgba(143,240,168,.05),transparent);clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px);min-height:0}
.pan h4{margin:0;font-size:.74em;letter-spacing:.24em;color:#c9f7d6;display:flex;justify-content:space-between}
.code{font-size:clamp(26px,3.4vw,40px);letter-spacing:.18em;font-weight:700;text-align:center;text-shadow:0 0 14px #8ff0a8;padding:4px 0}
.code.flash{animation:cfl .6s steps(4)}@keyframes cfl{0%{opacity:0;filter:blur(2px)}50%{opacity:1;letter-spacing:.4em}100%{letter-spacing:.18em}}
.vbar{height:6px;border:1px solid rgba(143,240,168,.5)}.vbar i{display:block;height:100%;background:#8ff0a8;box-shadow:0 0 6px #8ff0a8}
.msg{font-size:.8em;letter-spacing:.1em;min-height:2.6em;white-space:pre-line}.msg.ok{color:#c9f7d6}.msg.err{color:#ff8f86;text-shadow:0 0 6px rgba(255,100,90,.5)}.msg.w{color:#e3c47e}
.centre{display:grid;place-items:center;text-align:center;gap:10px;height:100%;align-content:center}
.big{font-size:1.35em;letter-spacing:.2em;color:#d6ffe0;text-shadow:0 0 14px #8ff0a8}
.ok3 p{margin:2px 0;letter-spacing:.18em}
canvas.hs{width:min(420px,90%);image-rendering:pixelated}
.pbar{width:min(360px,80%);height:8px;border:1px solid #8ff0a8}.pbar i{display:block;height:100%;width:0;background:#8ff0a8;transition:width .4s}
.dlg{display:flex;flex-direction:column;justify-content:flex-end;height:100%;gap:6px;cursor:pointer}
.dlg .l{border-left:3px solid var(--c,#8ff0a8);padding:2px 10px}.dlg .l b{display:block;font-size:.7em;letter-spacing:.2em;color:var(--c,#8ff0a8)}.dlg .l.old{opacity:.45}
.dlg .hint{font-size:.66em;opacity:.6;text-align:right;letter-spacing:.12em}
.m1{display:grid;grid-template-columns:1fr 1fr;gap:10px;height:100%}
.m1 canvas{width:100%;height:auto;max-height:170px;border:1px solid rgba(143,240,168,.35);background:rgba(0,12,4,.6);image-rendering:pixelated}
.m1 canvas.oct{cursor:grab;touch-action:none}
.sl3 label{display:grid;grid-template-columns:4.5em 1fr 3.8em;gap:8px;align-items:center;font-size:.76em;letter-spacing:.1em}
input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:16px;background:transparent;margin:0}
input[type=range]::-webkit-slider-runnable-track{height:6px;background:repeating-linear-gradient(90deg,rgba(143,240,168,.75) 0 2px,transparent 2px 5px);border:1px solid rgba(143,240,168,.35)}
input[type=range]::-moz-range-track{height:6px;background:repeating-linear-gradient(90deg,rgba(143,240,168,.75) 0 2px,transparent 2px 5px);border:1px solid rgba(143,240,168,.35)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:8px;height:16px;margin-top:-6px;background:#8ff0a8;border:1px solid #04120a;box-shadow:0 0 6px #8ff0a8;border-radius:0}
input[type=range]::-moz-range-thumb{width:8px;height:16px;background:#8ff0a8;border:1px solid #04120a;box-shadow:0 0 6px #8ff0a8;border-radius:0}
input[type=range]:focus-visible{outline:1px dashed rgba(143,240,168,.6);outline-offset:2px}
.dials{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:6px}
.dial{display:grid;justify-items:center;gap:1px;outline:none;padding:3px 0;border:1px solid rgba(143,240,168,.18);background:rgba(0,14,6,.45)}
.dial:focus-visible{border-color:#8ff0a8;box-shadow:0 0 8px rgba(143,240,168,.35) inset}
.dial svg{width:min(84px,100%);aspect-ratio:1;cursor:grab;touch-action:none;shape-rendering:crispEdges;image-rendering:pixelated;overflow:visible}
.dial svg:active{cursor:grabbing}.dial .aig{transition:transform .08s linear;transform-origin:0 0}
.dial .dl{font-size:.66em;letter-spacing:.22em;opacity:.8}.dial .dv{font-size:1.15em;font-weight:700;letter-spacing:.08em;font-variant-numeric:tabular-nums;text-shadow:0 0 8px #8ff0a8;min-width:4ch;text-align:center}
.dial .db{display:flex;gap:4px}.dial .db button{all:unset;cursor:pointer;width:20px;height:15px;display:grid;place-items:center;border:1px solid rgba(143,240,168,.45);font-size:.78em;line-height:1}.dial .db button:hover{background:rgba(143,240,168,.18)}
.tophd{display:flex;align-items:center;gap:10px;min-width:0}.tophd #sstat{flex:1;min-width:0}
.gch{display:grid;justify-items:end;line-height:1;padding:2px 8px;border:1px solid rgba(143,240,168,.4);background:rgba(0,14,6,.55);flex:0 0 auto}
.gch small{font-size:.56em;letter-spacing:.2em;opacity:.75}.gch b{font-size:1.55em;letter-spacing:.1em;font-variant-numeric:tabular-nums;text-shadow:0 0 10px currentColor}
.gch.off b{opacity:.45;text-shadow:none}.gch.amb{color:#e3c47e;border-color:rgba(227,196,126,.55)}.gch.rge{color:#ff8f86;border-color:rgba(255,143,134,.6);animation:gpl 1.3s ease-in-out infinite}
@keyframes gpl{50%{box-shadow:0 0 12px rgba(255,120,110,.35);opacity:.8}}
.zone.gele{pointer-events:none;filter:saturate(.4) brightness(.7)}
.interf{position:absolute;inset:0;z-index:8;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(143,240,168,.12) 0 2px,transparent 2px 4px);animation:itf .9s steps(6) forwards}
@keyframes itf{0%{opacity:1;transform:translateX(-6px);filter:hue-rotate(-100deg)}40%{transform:translateX(5px)}80%{opacity:.8;transform:none}100%{opacity:0}}
.verr{color:#ff8f86;text-shadow:0 0 8px rgba(255,100,90,.45)}
.cib{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.cib div{border:1px solid rgba(143,240,168,.45);padding:6px;text-align:center}.cib span{display:block;font-size:.62em;letter-spacing:.14em;opacity:.7}.cib b{font-size:1.3em}.cib div.ok{background:rgba(143,240,168,.18)}
.tele{font-size:.78em;letter-spacing:.08em;border:1px dashed rgba(143,240,168,.4);padding:6px 8px}
.field{position:relative;min-height:200px;border:1px solid rgba(143,240,168,.45);overflow:hidden;touch-action:none;background:rgba(0,10,4,.5)}
.field .junk{position:absolute;inset:0;padding:10px;font-size:.7em;line-height:1.9;opacity:.18;white-space:pre-wrap;word-break:break-all;pointer-events:none}
.field svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.rn{all:unset;position:absolute;transform:translate(-50%,-50%);width:48px;height:48px;border-radius:50%;display:grid;place-items:center;align-content:center;border:1px solid #8ff0a8;background:rgba(2,16,7,.92);cursor:pointer;font-size:1.4em;line-height:1;transition:box-shadow .2s,background .2s}
.rn small{font-size:.45em;letter-spacing:.1em}.rn.on{background:#8ff0a8;color:#04120a;box-shadow:0 0 16px #8ff0a8;text-shadow:none}.rn:hover{box-shadow:0 0 10px #8ff0a8}
.field.an .rn{cursor:help}.field.an .veil{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle 80px at var(--lx,50%) var(--ly,50%),transparent 0,transparent 55%,rgba(1,8,3,.97) 80%)}
.field.an .lens{position:absolute;width:160px;height:160px;border-radius:50%;border:1px dashed rgba(201,247,214,.6);transform:translate(-50%,-50%);left:var(--lx,50%);top:var(--ly,50%);pointer-events:none;box-shadow:0 0 20px rgba(143,240,168,.25) inset}
.err-fx{animation:efx .5s steps(3)}@keyframes efx{20%{transform:translateX(-5px);filter:hue-rotate(-110deg) saturate(3)}50%{transform:translateX(5px)}80%{transform:translateX(-2px);filter:hue-rotate(-110deg)}}
.cipher{border:1px dashed rgba(143,240,168,.5);padding:8px 10px;font-size:.86em;letter-spacing:.08em;word-break:break-word;background:rgba(143,240,168,.05)}
.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.cell{all:unset;cursor:pointer;border:1px solid rgba(143,240,168,.4);padding:9px 2px;text-align:center;font-size:.72em;letter-spacing:.08em;display:grid;gap:2px;background:rgba(0,14,6,.6);transition:background .15s}
.cell small{opacity:.6;font-size:.85em}.cell.data{border-color:#8ff0a8;background:rgba(143,240,168,.18)}.cell.virus{border-color:#ff7b70;color:#ff9a90;background:rgba(255,90,80,.12)}.cell.vide{opacity:.5}
.cell.auth{box-shadow:inset 0 0 0 2px #c9f7d6}.cell.ping{box-shadow:0 0 0 2px #e3c47e,0 0 14px #e3c47e;animation:pg .6s ease 2}@keyframes pg{50%{transform:scale(1.05)}}
.cell.pris{opacity:.35;cursor:default}
.alerte{color:#ff8f86;text-shadow:0 0 8px rgba(255,90,80,.5);font-size:.8em;letter-spacing:.12em;white-space:pre-line}
.jauge{height:10px;border:1px solid #8ff0a8;position:relative}.jauge i{position:absolute;inset:0 auto 0 0;background:#8ff0a8;box-shadow:0 0 8px #8ff0a8;transition:width .3s}
.chrono{font-size:1.6em;font-variant-numeric:tabular-nums;letter-spacing:.08em}.chrono.r{color:#ff8f86}
.chat{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;border-top:1px solid rgba(143,240,168,.3);padding-top:6px}
.chat .log{grid-column:1/-1;height:52px;overflow:auto;font-size:.74em;line-height:1.35;scrollbar-width:thin}
.chat .log div b{font-weight:400;opacity:.65;margin-right:6px}.chat .log .an b{color:#e3c47e}.chat .log .sys{opacity:.6;font-style:italic}
.chat input.f{padding:4px 8px;font-size:.78em;letter-spacing:.06em;text-transform:none}
.ovl{position:absolute;inset:0;z-index:6;display:grid;place-items:center;text-align:center;background:rgba(1,10,4,.9);gap:8px;align-content:center}
.latv{display:grid;place-items:center;height:100%;min-height:0}.latv svg{height:100%;max-height:330px;width:auto;max-width:90%;filter:drop-shadow(0 0 12px rgba(143,240,168,.6));animation:lv 6s ease-in-out infinite}@keyframes lv{50%{filter:drop-shadow(0 0 22px rgba(143,240,168,.9))}}
.latv .ring{animation:rot 90s linear infinite;transform-origin:110px 110px}
/* Phase V — protocole SUCCESSION */
.p5t{font-size:1.5em;letter-spacing:.26em;color:#d6ffe0;text-shadow:0 0 14px #8ff0a8;margin:0}
.p5i p{margin:0;font-size:.82em;letter-spacing:.14em;opacity:.85;line-height:1.7}
.mx{border-collapse:separate;border-spacing:4px;margin:10px auto;font-variant-numeric:tabular-nums}
.mx th{font-size:.7em;letter-spacing:.18em;font-weight:400;opacity:.75;padding:2px 6px}
.mx th.cn{text-align:right;padding-right:10px;font-size:.78em;opacity:.9}
.mx .cn.frg{text-align:left;padding:2px 6px 2px 0;font-size:.78em;letter-spacing:.18em;font-weight:400;opacity:.9;white-space:nowrap}.mx td.cn.frg span{display:inline-flex;align-items:center;gap:6px}.mx td.cn.frg span::before{content:"";width:1.6em;border-top:1px dotted currentColor;opacity:.6}.mx th.cn.frg{padding-left:calc(1.6em + 6px)}
.mx td{padding:0}.mx button{all:unset;cursor:pointer;display:block;min-width:3.6em;text-align:center;padding:7px 8px;border:1px solid rgba(143,240,168,.35);background:rgba(0,16,6,.55);font-size:1.05em;letter-spacing:.16em;transition:background .15s,box-shadow .15s}
.mx button:hover{background:rgba(143,240,168,.12)}.mx button:focus-visible{outline:1px dashed #c9f7d6;outline-offset:2px}
.mx button.pick{background:rgba(143,240,168,.2);border-color:#8ff0a8;box-shadow:0 0 10px rgba(143,240,168,.35) inset;color:#eafff0}
.p5ph{margin:6px 0 10px;text-align:center}.p5ph p{margin:2px 0;font-size:.86em;letter-spacing:.12em;font-style:italic;color:#c9f7d6}
.p5f{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end;max-width:560px;margin:0 auto}
.p5f label{grid-column:1/-1;font-size:.7em;letter-spacing:.24em;opacity:.8}
.p5l{font-size:.86em;letter-spacing:.1em;line-height:1.9;min-height:8em}.p5l .w{color:#ffd54a}
.p5fin{display:grid;justify-items:center;gap:6px;text-align:center}.p5fin b{letter-spacing:.28em;color:#d6ffe0;text-shadow:0 0 12px #8ff0a8}.p5fin small{letter-spacing:.3em;opacity:.75}
.latv.fond svg{transition:opacity 2.2s ease,filter 2.2s}.latv.fond.out svg{opacity:0;filter:blur(3px)}
@media(max-width:760px){.mx button{min-width:0;padding:6px 4px;font-size:.92em;letter-spacing:.04em}.mx{border-spacing:2px}.mx th.cn{padding-right:4px}.mx .cn.frg{letter-spacing:.06em}.mx td.cn.frg span::before{width:.7em}.mx th.cn.frg{padding-left:calc(.7em + 6px)}}
@media(max-height:560px) and (min-width:700px){.p5g{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:center}.p5g>.mx{grid-column:1;grid-row:1}.p5g>.p5b{grid-column:2;grid-row:1}.mx button{min-width:0;padding:5px 4px;letter-spacing:.04em}.mx{border-spacing:2px}.mx th.cn{padding-right:4px}.mx .cn.frg{letter-spacing:.04em}.mx td.cn.frg span::before{width:.6em}.mx th.cn.frg{padding-left:calc(.6em + 6px)}.p5g .mx{margin:4px 0}.p5i{line-height:1.3}.p5i p{display:inline;margin:0 .35em}.p5ph p{margin:0;line-height:1.35}.p5f{gap:4px 8px}.p5i p{line-height:1.35}.p5t{font-size:1.2em}}
@media(max-width:760px){.duo{grid-template-columns:1fr}.m1{grid-template-columns:1fr 1fr;gap:6px}.dials{gap:3px}.dial .db button{width:16px}.sl3 label{grid-template-columns:3.6em 1fr 3.4em;gap:4px}}
.zone.col{display:flex;flex-direction:column}.zone.col>.field{flex:1;min-height:150px;height:auto}
@media(max-width:760px){.cib{grid-template-columns:repeat(3,1fr)}.gch small{display:none}}

@media(max-width:760px){.dev{grid-template-columns:18px minmax(0,1fr) 18px;padding:0 6px}.rail>*{display:none}.scr{grid-template-columns:0 minmax(0,1fr) 0;gap:0 6px}.sl,.sr,.seal{display:none}.fk i:nth-child(n+3){display:none}.handle{width:60%}}
@media(max-height:560px){.dev{grid-template-rows:18px minmax(0,1fr) 44px}.handle{display:none}.scr{grid-template-rows:30px minmax(0,1fr) 30px}}
@media(prefers-reduced-motion:reduce){.fx.roll,.seal,.led.blink,.mod.wait .st,.cur{animation:none}}
.rfx .fx.roll,.rfx .seal,.rfx .led.blink{animation:none}`;

  // sceau fragmenté (géométrie occulte discrète, arcs interrompus)
  const SEAL = `<svg viewBox="0 0 100 100" fill="none" stroke="#8ff0a8" stroke-width=".8"><circle cx="50" cy="50" r="46" stroke-dasharray="30 6 12 6 40 8"/><circle cx="50" cy="50" r="38" stroke-dasharray="4 3"/><path d="M50 8 L86 71 L14 71 Z" stroke-dasharray="22 5"/><path d="M50 92 L14 29 L86 29 Z" stroke-dasharray="9 4 30 4"/><circle cx="50" cy="50" r="12"/><path d="M50 4v8M50 88v8M4 50h8M88 50h8"/></svg>`;
  const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ⟁⌬⏣⟡';

  const HTML = `<div id="ov" role="dialog" aria-label="Appareil abandonné"><div class="dev">
<div class="handle" aria-hidden="true"></div>
<span class="screw" style="left:16px;top:14px;--r:20deg"></span><span class="screw" style="right:16px;top:14px;--r:75deg"></span><span class="screw" style="left:16px;bottom:16px;--r:140deg"></span><span class="screw" style="right:16px;bottom:16px;--r:5deg"></span><span class="screw" style="left:50%;bottom:6px;--r:100deg"></span>
<div class="top" aria-hidden="true"><span class="plate">N/TERM-07</span><b>TERMINAL DE TERRAIN · SÉRIE N</b><span class="plate">SCELLÉ</span></div>
<div class="rail" aria-hidden="true"><span class="led on"></span><span class="led amb blink"></span><div class="vent"></div><span class="lab">AUX</span><span class="port"></span></div>
<div class="bezel"><div class="scr" id="scr">
  <div class="ht" aria-hidden="true"><canvas id="cf" width="90" height="13"></canvas><div class="bars" id="bars"></div><span id="htl">ANALYSE DE SIGNAL</span><div class="v"><span id="v1">φ 118.20 Hz</span><span id="v2">SNR 0.73</span><span id="v3">T+00:00:00</span></div></div>
  <div class="sl" id="sl" aria-hidden="true"></div>
  <div class="main" id="main" aria-live="polite"></div>
  <div class="sr" aria-hidden="true"><span id="r1">NOYAU</span><span id="r2">97%</span><div class="gauge"><i id="gg"></i></div><span id="r3">SCEAU</span><span id="r4">ACTIF</span></div>
  <div class="hb" aria-hidden="true"><canvas id="cg" width="120" height="13"></canvas><span id="hbl">TRAME 0x0000</span><span id="hbs">◇ LIAISON : EN ATTENTE</span><span class="codec" style="margin-left:auto"><i class="cb"><b></b><b></b><b></b><b></b><b></b></i><span>FREQ</span><b id="cdx">140.85</b></span></div>
  <div class="seal a" aria-hidden="true">${SEAL}</div><div class="seal b" aria-hidden="true">${SEAL}</div>
  <canvas class="nz" id="nz" width="160" height="100" aria-hidden="true"></canvas>
  <div class="fx scan"></div><div class="fx pix"></div><div class="fx roll"></div><div class="fx vig"></div><div class="fx glare"></div>
</div></div>
<div class="rail" aria-hidden="true"><span class="lab">GAIN</span><div class="knob" style="--a:-40deg"></div><span class="lab">FRÉQ</span><div class="knob" style="--a:60deg"></div><span class="led on"></span></div>
<div class="bot"><div class="fk" aria-hidden="true"><i>F1</i><i>F2</i><i>F3</i><i>F4</i></div><div class="grill" aria-hidden="true"></div><span class="plate" aria-hidden="true" style="font-size:8px;letter-spacing:.2em;color:#7c847c">PROPRIÉTÉ — N.</span><button class="pwr" id="pwr" type="button" aria-label="Éteindre l'appareil">ALIM.<span class="sw"></span></button></div>
</div></div>`;

  let host, root, $, raf = 0, ouvert = false, t0 = 0, last = 0;
  const monter = () => {
    if (host) return;
    host = document.createElement('div'); host.id = 'appareil-host';
    root = host.attachShadow({ mode: 'open' }); root.innerHTML = `<style>${CSS}</style>${HTML}`;
    const libre = e => { let t = e.composedPath()[0]; if (t && t.nodeType === 3) t = t.parentElement; return t && t.closest && t.closest('input.f, .code.sel'); };
    root.addEventListener('dragstart', e => { if (!libre(e)) e.preventDefault(); });
    root.addEventListener('selectstart', e => { if (!libre(e)) e.preventDefault(); });
    document.body.appendChild(host); $ = id => root.getElementById(id);
    $('bars').innerHTML = '<i></i>'.repeat(9);
    $('sl').innerHTML = [...Array(9)].map(() => `<span>${RUNES[Math.floor(Math.random() * RUNES.length)]}</span>`).join('');
    $('pwr').onclick = fermer;
    root.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && window.DAUDIO) window.DAUDIO.son('interface'); });
    // écran de taille fixe : le contenu central est réduit proportionnellement s'il dépasse (aucun défilement)
    const m = $('main'), plan = () => { if (!AJ) AJ = requestAnimationFrame(() => { AJ = 0; ajuster(); }); };
    new MutationObserver(plan).observe(m, { childList: true, subtree: true, characterData: true });
    new ResizeObserver(plan).observe(m);
  };
  let AJ = 0;
  const ajuster = () => {
    const m = $('main'); if (!m) return;
    for (const el of m.children) {
      if (el.matches('.stat,.tophd,.chat') || !el.clientHeight) continue;
      // mesure à taille réelle puis réduction itérative (même image : aucun clignotement)
      let k = 1; el.style.zoom = '';
      for (let i = 0; i < 5; i++) {
        const r = Math.min(el.clientHeight / Math.max(1, el.scrollHeight), el.clientWidth / Math.max(1, el.scrollWidth));
        if (r >= .998) break;
        k = Math.max(.55, k * r * .99); el.style.zoom = k.toFixed(3);
        if (k <= .55) break;
      }
    }
  };

  /* ---------- instrumentation : petites lectures qui vivent sans gêner le contenu ---------- */
  const dessiner = ms => {
    raf = requestAnimationFrame(dessiner);
    if (ms - last < 60) return; last = ms;                         // ~16 images/s suffisent à un petit écran embarqué
    const t = (ms - t0) / 1000, calme = reduit();
    const f = $('cf').getContext('2d'); f.clearRect(0, 0, 90, 13); f.fillStyle = '#8ff0a8';
    for (let x = 0; x < 90; x++) { const y = 6.5 + Math.sin(x * .28 - t * 5) * 4.6; f.fillRect(x, Math.round(y), 1, 1); }   // onde sinusoïdale régulière
    const g = $('cg').getContext('2d'); g.clearRect(0, 0, 120, 13); g.fillStyle = '#8ff0a8';
    for (let x = 0; x < 120; x += 3) { const h = Math.max(1, Math.round((Math.sin(x * .11 + t * 2.2) * .5 + .5) * 11 * (.6 + .4 * Math.sin(t * .9 + x * .3)))); g.fillRect(x, 13 - h, 2, h); }
    [...$('bars').children].forEach((b, i) => { b.style.height = Math.max(2, Math.round(18 * (.35 + .65 * Math.abs(Math.sin(t * 1.7 + i * .8))))) + 'px'; });
    if (Math.floor(t * 4) % 3 === 0) {
      $('v1').textContent = 'φ ' + (118.2 + Math.sin(t * .8) * .9).toFixed(2) + ' Hz';
      $('v2').textContent = 'SNR ' + (.73 + Math.sin(t * 1.3) * .04).toFixed(2);
      const s = Math.floor(t); $('v3').textContent = 'T+' + [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
      $('cdx').textContent = (140.85 + (CODEC.actif ? Math.sin(t * 9) * .02 : 0)).toFixed(2);
      [...root.querySelectorAll('.cb b')].forEach((e, i) => e.classList.toggle('on', i < (CODEC.niveau || 3) - (CODEC.actif ? Math.round(Math.random()) : 0)));
      $('hbl').textContent = 'TRAME 0x' + (Math.floor(t * 37) & 0xffff).toString(16).toUpperCase().padStart(4, '0');
      $('gg').style.height = (88 + Math.sin(t * .5) * 9).toFixed(0) + '%'; $('r2').textContent = (95 + Math.round(Math.sin(t * .5) * 3)) + '%';
    }
    if (!calme && Math.random() < .05) { const sp = $('sl').children; const k = Math.floor(Math.random() * sp.length); [...sp].forEach((e, i) => e.classList.toggle('hi', i === k)); if (Math.random() < .3) sp[k].textContent = RUNES[Math.floor(Math.random() * RUNES.length)]; }
    const n = $('nz').getContext('2d'), img = n.createImageData(160, 100);
    for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = v * .6; img.data[i + 1] = v; img.data[i + 2] = v * .7; img.data[i + 3] = 255; }
    n.putImageData(img, 0, 0);
  };

  /* ======================= ÉCRAN : COMMUNS ======================= */
  const T = () => window.DTERM;
  const CODEC = { actif: false, niveau: 3 };
  const AU = () => window.DAUDIO || null;
  let sonsOk = false;
  const sonsInit = () => { const A = AU(); if (!A || sonsOk || !window.P4MIX) return; sonsOk = true; A.enregistrer('p4_', 'audio/phase4/', window.P4MIX.sons); };
  const son = (n, o) => { const A = AU(); if (!A) return null; sonsInit(); return A.son(n === 'voix' || n === 'interface' || n === 'glitch' ? n : 'p4_' + n, o || {}); };
  const musique = n => { const A = AU(); if (!A) return; sonsInit(); if (n && !A.existe('p4_' + n)) return; A.musique(n ? 'p4_' + n : '', 2500, 1, true); };
  const etouffer = on => { const A = AU(); if (A) A.etouffer(on); };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  let FLOW = 0, POLL = 0, ECRAN = '', S = null, SAUVE = {};
  const appel = async (action, extra) => {
    let r; try { r = await T().api('coop', { action, badge: T().badge(), ...(extra || {}) }); } catch (_) { r = { st: 0 }; }
    if (r && r.badge) T().saveBadge(r.badge);
    return r || { st: 0 };
  };
  const main = () => $('main');
  const statut = txt => { $('hbs').textContent = '◇ ' + txt; };
  const vider = () => { clearTimeout(POLL); POLL = 0; main().replaceChildren(); };

  /* ======================= DIALOGUE D'INTRODUCTION (cinématique) ======================= */
  const INTRO = [
    ['D.', 'Voyons donc ce que notre cher souverain a laissé derrière lui.'],
    ['SYSTÈME', '[SYSTÈME] Analyse de l’appareil en cours...'],
    ['SYSTÈME', '[SYSTÈME] Double structure de chiffrement détectée.'],
    ['SYSTÈME', '[SYSTÈME] Accès refusé.'],
    ['D.', 'Intéressant. Un verrou technologique doublé d’une protection arcanique.'],
    ['D.', 'Je reconnais cette méthode de conception...'],
    ['D.', 'Les deux systèmes se surveillent mutuellement. Toute tentative d’intrusion provenant d’une source unique entraînerait le verrouillage des données.'],
    ['D.', 'Il nous faudra donc contourner les deux protections simultanément, à partir de deux connexions indépendantes.'],
    ['D.', 'Trouvez un autre individu digne de ma confiance et établissez une liaison avec lui.'],
    ['D.', 'L’un d’entre vous manipulera l’appareil. L’autre sera chargé d’interpréter les informations que ses protections nous dissimulent.'],
    ['D.', 'Vous avez jusqu’ici démontré votre valeur individuelle. Voyons désormais ce que vaut votre capacité à coopérer.'],
    ['D.', 'Tâchez de ne pas me décevoir.'],
  ];
  const dialogue = async (lignes, flow) => {
    vider(); const z = el('div', 'dlg cine'); main().append(el('div', 'stat cine', '<span>CANAL // TRANSMISSION ENTRANTE</span>'), z, el('div', 'cine', '<div class="dlg"><div class="hint">CLIQUEZ POUR ACCÉLÉRER · <button class="btn pt" id="dpass" type="button">PASSER ▸▸</button></div></div>'));
    let clic = false, passer = false; z.onclick = () => { clic = true; }; $('dpass').onclick = () => { passer = true; };
    etouffer(true);
    try {
      for (const [who, txt] of lignes) {
        if (flow !== FLOW || passer) break;
        [...z.children].forEach(c => c.classList.add('old')); while (z.children.length > 3) z.firstChild.remove();
        const l = el('div', 'l'), c = who === 'D.' ? '#e3c47e' : '#9fb3a3'; l.style.setProperty('--c', c); l.innerHTML = `<b>${esc(who)}</b><span></span>`; z.append(l);
        const sp = l.querySelector('span'); clic = false;
        const v = reduit() ? null : son('voix', { boucle: true, fondu: 0.02 });
        for (let i = 1; i <= txt.length && !clic && !passer && flow === FLOW; i++) { sp.textContent = txt.slice(0, i); await wait(24); }
        if (v) v.stop(120); sp.textContent = txt; clic = false;
        const fin = performance.now() + 1500 + txt.length * 30; while (performance.now() < fin && !clic && !passer && flow === FLOW) await wait(50);
      }
    } finally { etouffer(false); }
  };

  /* ======================= LIAISON : codes temporaires ======================= */
  const ERR = { soi: 'CODE LOCAL — SAISISSEZ LA SIGNATURE DE VOTRE PARTENAIRE', inconnu: 'SIGNATURE INCONNUE OU EXPIRÉE', format: 'FORMAT ATTENDU : XXX-XXX', mien_expire: 'VOTRE SIGNATURE A EXPIRÉ — NOUVEAU CODE GÉNÉRÉ', partenaire_inéligible: 'APPAREIL DISTANT NON RECONNU', partenaire_occupé: 'SIGNATURE DISTANTE DÉJÀ ENGAGÉE DANS UNE LIAISON', session: 'LIAISON DÉJÀ ÉTABLIE', trop: 'TROP DE TENTATIVES — PATIENTEZ UNE MINUTE', en_cours: 'SYNCHRONISATION EN COURS…' };
  let SONNERIE = null;
  const sonnerie = on => { if (on) { if (!SONNERIE) SONNERIE = son('appelCodec'); } else if (SONNERIE) { try { SONNERIE.stop(250); } catch (_) {} SONNERIE = null; } };
  const liaison = async flow => {
    sonnerie(false); vider(); statut('LIAISON : EN ATTENTE'); CODEC.niveau = 2;
    main().append(el('div', 'stat cine', '<span>LIAISON COOPÉRATIVE // DOUBLE AUTHENTIFICATION REQUISE</span>'), el('div', 'zone', `<div class="duo">
<div class="pan"><h4 class="cine">SIGNATURE LOCALE <small>VOTRE CODE</small></h4><div class="code sel" id="lcode">··· ···</div><div class="vbar"><i id="lbar"></i></div><div class="cine" style="font-size:.78em;letter-spacing:.14em">EXPIRATION : <b id="lexp">00:30</b></div><button class="btn" id="lcopy" type="button">COPIER LE CODE</button><div class="cine" style="font-size:.7em;opacity:.7;line-height:1.5">Transmettez ce code à votre partenaire. Il est renouvelé automatiquement toutes les 30 secondes.</div></div>
<div class="pan"><h4 class="cine">SIGNATURE DISTANTE <small>CODE DU PARTENAIRE</small></h4><input class="f" id="lin" maxlength="7" placeholder="XXX-XXX" autocomplete="off" spellcheck="false" aria-label="Code du partenaire"><button class="btn pl" id="lok" type="button">VALIDER LA LIAISON</button><div class="msg" id="lmsg" aria-live="polite"></div><button class="btn pt" id="lann" type="button" hidden>ANNULER LA DEMANDE</button></div></div>`), el('div'));
    let exp = 0, code = '', attente = false;
    const majTemps = () => { const r = Math.max(0, exp - Date.now()); $('lexp').textContent = '00:' + String(Math.ceil(r / 1000)).padStart(2, '0'); $('lbar').style.width = (r / 300) + '%'; };
    const msg = (t, k) => { const m = $('lmsg'); m.textContent = t; m.className = 'msg ' + (k || ''); };
    const tour = async () => {
      if (flow !== FLOW) return;
      const r = await appel('code'); if (flow !== FLOW) return;
      if (r.session) return entrerSession(r.session, flow, true);
      if (r.ok) {
        if (r.code !== code) { code = r.code; const c = $('lcode'); c.textContent = code; c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); }
        exp = Date.now() + r.reste;
        if (r.expire) { attente = false; sonnerie(false); msg('SIGNATURE EXPIRÉE — ÉCHANGEZ VOS NOUVEAUX CODES', 'err'); son('codeKo'); }
        else if (r.attente) { attente = true; sonnerie(true); msg('SIGNATURE DISTANTE RECONNUE\nEN ATTENTE DE CONFIRMATION DU PARTENAIRE...', 'w'); }
        $('lann').hidden = !attente;
      }
      POLL = setTimeout(tour, attente ? 900 : Math.min(1500, Math.max(300, exp - Date.now() + 120)));
    };
    const tic = setInterval(() => { if (flow !== FLOW || !$('lexp')) return clearInterval(tic); majTemps(); }, 250);
    $('lcopy').onclick = () => { try { navigator.clipboard.writeText(code); msg('CODE COPIÉ', 'ok'); } catch (_) {} };
    $('lann').onclick = async () => { sonnerie(false); await appel('annuler'); attente = false; $('lann').hidden = true; msg(''); };
    const valider = async () => {
      const v = $('lin').value; $('lok').disabled = true;
      const r = await appel('lier', { code: v }); $('lok').disabled = false; if (flow !== FLOW) return;
      if (r.session) { son('codeOk'); return entrerSession(r.session, flow, true); }
      if (r.ok && r.attente) { attente = true; $('lann').hidden = false; son('codeOk'); sonnerie(true); msg('SIGNATURE DISTANTE RECONNUE\nEN ATTENTE DE CONFIRMATION DU PARTENAIRE...', 'w'); clearTimeout(POLL); POLL = setTimeout(tour, 900); return; }
      son('codeKo'); msg(ERR[r.raison] || 'LIAISON REFUSÉE', 'err');
      if (r.raison === 'mien_expire') { clearTimeout(POLL); tour(); }
    };
    $('lok').onclick = valider; $('lin').onkeydown = e => { if (e.key === 'Enter') valider(); };
    $('lin').oninput = e => { let v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); if (v.length > 3) v = v.slice(0, 3) + '-' + v.slice(3); e.target.value = v; };
    tour();
  };

  /* ======================= SYNCHRONISATION : poignée de main 8 bits ======================= */
  const MAIN_D = ['.........##.....', '######..####....', '######.#######..', '######.########.', '######.#######..', '######.######...', '######..####....', '.........##.....'];
  const poignee = async flow => {
    vider(); statut('SYNCHRONISATION'); son('synchro'); CODEC.actif = true;
    const z = el('div', 'centre cine', `<div class="big">SYNCHRONISATION DES SIGNATURES...</div><canvas class="hs" id="hs" width="96" height="30"></canvas><div class="pbar"><i id="hp"></i></div><div id="hl" class="ok3"></div>`);
    main().append(el('div'), z, el('div')); const cv = $('hs'), c = cv.getContext('2d');
    const sprite = (ox, oy, inv) => { c.fillStyle = "#8ff0a8"; MAIN_D.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === "#") c.fillRect(inv ? ox - x : ox + x, oy + y, 1, 1); })); };
    const t0 = performance.now(), D = reduit() ? 1500 : 5000;
    const etapes = ['VÉRIFICATION DES SIGNATURES', 'AUTHENTIFICATION MUTUELLE', 'SYNCHRONISATION DU CANAL', 'LIAISON ÉTABLIE'];
    let k = 0;
    await new Promise(fin => {
      const pas = () => {
        if (flow !== FLOW) return fin();
        const t = (performance.now() - t0) / D; c.clearRect(0, 0, 96, 30);
        const arrive = Math.min(1, t / .35), secousse = t > .4 && t < .8 ? Math.round(Math.sin((t - .4) * 40) * 2) : 0;
        const gx = Math.round(-20 + arrive * 52), dx = Math.round(116 - arrive * 52);
        sprite(gx - 8, 11 + secousse, false); sprite(dx + 8, 11 - secousse, true);
        c.fillStyle = 'rgba(143,240,168,.25)'; for (let x = 0; x < 96; x += 4) c.fillRect(x, 28, 2, 1);
        $('hp').style.width = Math.min(100, t * 100) + '%';
        while (k < etapes.length && t >= (k + 1) / (etapes.length + 1)) { $('hl').append(el('p', '', '[OK] ' + etapes[k])); k++; }
        if (t >= 1) return fin(); requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    });
    if (flow !== FLOW) return;
    son('liaison'); CODEC.actif = false; CODEC.niveau = 5;
    $('hl').append(el('p', 'big', '02/02 SIGNATURES AUTHENTIFIÉES'));
    await wait(reduit() ? 400 : 1400);
  };

  /* ======================= SESSION COOPÉRATIVE ======================= */
  const NOMS = { OP: 'OPÉRATEUR — JOUEUR 1', AN: 'ANALYSTE — JOUEUR 2' };
  const COORDS = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C1', 'C2', 'C3', 'C4', 'D1', 'D2', 'D3', 'D4'];
  let VU = { ev: 0, mod: -1, valid: '' }, rendu = '', partiDepuis = 0, envoiM1 = 0, m1Local = null;
  const entrerSession = async (s, flow, nouvelle) => {
    clearTimeout(POLL); sonnerie(false);
    const cle = 'd_sync_' + s.id;
    if (nouvelle || !(() => { try { return localStorage.getItem(cle); } catch (_) { return null; } })()) { try { localStorage.setItem(cle, '1'); } catch (_) {} await poignee(flow); if (flow !== FLOW) return; }
    vider(); rendu = ''; VU = { ev: (s.ev || []).length ? s.ev[s.ev.length - 1].t : 0, mod: s.mod, valid: JSON.stringify(s.valid) }; m1Local = null;
    const top = el('div', 'tophd'), zone = el('div', 'zone'), chat = el('div', 'chat'), st = el('div', 'stat');
    zone.id = 'zone'; st.id = 'sstat'; top.append(st, el('div', 'gch off cine', '<small>TEMPS AVANT VERROUILLAGE</small><b id="gcht">02:00</b>')); top.lastChild.id = 'gch';
    RECU = null; GELE = '';
    chat.innerHTML = `<div class="log" id="clog" aria-live="polite"></div><input class="f" id="cin" maxlength="160" placeholder="Message au partenaire…" autocomplete="off"><button class="btn pt" id="cok" type="button">ENVOYER</button>`;
    main().append(top, zone, chat);
    const envoyer = async () => { const v = $('cin').value.trim(); if (!v) return; $('cin').value = ''; const r = await appel('act', { type: 'msg', txt: v }); if (r.session) appliquer(r.session, flow); };
    $('cok').onclick = envoyer; $('cin').onkeydown = e => { if (e.key === 'Enter') envoyer(); };
    appliquer(s, flow); boucle(flow);
  };
  const boucle = async flow => {
    if (flow !== FLOW) return;
    const r = await appel('sync'); if (flow !== FLOW) return;
    if (r.session) appliquer(r.session, flow);
    if (S && S.fini) return;
    // fréquence adaptée : rapide pendant l'extraction, soutenue pendant les modules, lente hors épreuve
    const enJeu = S && !S.verrou && S.mod >= 1 && S.mod <= 4, ms = S && S.mod === 4 && S.m4 && S.m4.etat === 'cours' ? 250 : enJeu ? 400 : 900;
    clearTimeout(POLL); POLL = setTimeout(() => boucle(flow), ms);
  };
  const act = async (type, extra) => {
    const flow = FLOW, r = await appel('act', { type, ...(extra || {}) }); if (flow !== FLOW) return r;
    if (r.session) appliquer(r.session, flow); return r;
  };

  // application de l'état serveur à l'écran (sans tout reconstruire à chaque synchronisation)
  const appliquer = (s, flow) => {
    if (S && S.id === s.id && (s.v | 0) < (S.v | 0)) return;          // réponse réseau plus ancienne : ignorée
    S = s; const op = s.role === 'OP';
    if (s.chrono) RECU = { t: performance.now(), reste: s.chrono.reste, actif: s.chrono.actif, pause: s.chrono.pause, essai: s.essai };
    statut(s.partenaire ? 'LIAISON : ÉTABLIE' : 'LIAISON : PARTENAIRE INJOIGNABLE'); CODEC.niveau = s.partenaire ? 5 : 1;
    if (s.abandon) { return finLiaison('LE PARTENAIRE A QUITTÉ LA LIAISON', flow); }
    // barre d'état permanente : rôle, partenaire, modules
    const mods = [1, 2, 3, 4].map(n => `<i class="${s.valid[n - 1] ? 'ok' : s.mod === n ? 'on' : ''}">0${n}</i>`).join('');
    if (!s.partenaire) { if (!partiDepuis) partiDepuis = Date.now(); } else partiDepuis = 0;
    $('sstat').innerHTML = `<span class="r cine">RÔLE : ${op ? 'OPÉRATEUR' : 'ANALYSTE'}</span><span class="cine ${s.partenaire ? '' : 'ko'}">${s.partenaire ? '● PARTENAIRE EN LIGNE' : '○ PARTENAIRE DÉCONNECTÉ — PROGRESSION SUSPENDUE'}</span>${partiDepuis && Date.now() - partiDepuis > 20000 ? '<button class="btn pt" id="qlien" type="button">QUITTER LA LIAISON</button>' : ''}${s.indice != null ? `<span class="cine">INDICE DE PHASE : ${s.indice}</span>` : ''}<span class="mods cine">${mods}</span>`;
    const q = $('qlien'); if (q) q.onclick = async () => { await appel('quitter'); FLOW++; liaison(FLOW); };
    // messages
    const log = $('clog'), html = (s.msgs || []).map(m => `<div class="${m.de === 'SYS' ? 'sys' : m.de === 'AN' ? 'an' : 'op'}"><b>[${m.de === 'SYS' ? 'SYSTÈME' : m.de === s.role ? 'VOUS' : m.de === 'OP' ? 'OPÉRATEUR' : 'ANALYSTE'}]</b><span></span></div>`).join('');
    if (log.dataset.n !== String((s.msgs || []).length)) { log.innerHTML = html; [...log.querySelectorAll('span')].forEach((sp, i) => { sp.textContent = s.msgs[i].txt; }); log.scrollTop = log.scrollHeight; if (log.dataset.n) { CODEC.actif = true; setTimeout(() => { CODEC.actif = false; }, 800); } log.dataset.n = String(s.msgs.length); }
    // événements (erreurs, validations) : effets uniques
    for (const e of s.ev || []) if (e.t > VU.ev) {
      VU.ev = e.t;
      if (e.k === 'erreur') { son('erreur'); son('glitch', { vol: .6 }); const z = $('zone'); z.classList.remove('err-fx'); void z.offsetWidth; z.classList.add('err-fx'); flash(e.txt, true); }
      else if (e.k === 'info') flash(e.txt, false);
      else if (e.k === 'module') { son('moduleOk'); succes(e.m); }
      else if (e.k === 'verrou') { son('erreur'); son('glitch', { vol: .8 }); musique('decryptage'); }
      else if (e.k === 'relance') { son('codeOk'); musique('decryptage'); GELE = ''; }
    }
    // contenu du module courant
    const cle = s.mod + '|' + s.phase + '|' + s.role + '|' + (s.m4 ? s.m4.etat : '') + '|' + (s.essai || 1) + '|' + (s.verrou ? 'V' : '');
    if (cle !== rendu) { rendu = cle; construire(s, flow); }
    maj(s);
    if (s.fini && !SAUVE.fin) { SAUVE.fin = 1; finale(flow); }
  };
  const flash = (txt, rouge) => { const z = $('zone'); if (!z || !txt) return; const o = el('div', 'msg ' + (rouge ? 'err' : 'w') + ' cine'); o.style.cssText = 'position:absolute;left:8px;right:8px;bottom:6px;z-index:7;background:rgba(2,10,4,.92);padding:4px 8px;border:1px solid currentColor'; o.textContent = txt; z.append(o); setTimeout(() => o.remove(), 2600); };
  const TXT_OK = { 1: ['NOYAU STABILISÉ', 'FLUX DE DONNÉES RESTAURÉ', 'MODULE 01 — VALIDÉ'], 2: ['SCEAU ARCANIQUE ROMPU', 'PROTECTION MYSTIQUE NEUTRALISÉE', 'MODULE 02 — VALIDÉ'], 3: ['CHIFFREMENT NEUTRALISÉ', 'ACCÈS AU NOYAU DE DONNÉES AUTORISÉ', 'MODULE 03 — VALIDÉ'], 4: ['EXTRACTION TERMINÉE', 'DONNÉES RÉCUPÉRÉES', 'MODULE 04 — VALIDÉ'] };
  const succes = m => { if (m !== 1) return; const z = $('zone'); const o = el('div', 'ovl cine ok3', TXT_OK[1].map((t, i) => `<p class="${i === 2 ? 'big' : ''}">${t}</p>`).join('') + (S && S.indice != null ? `<p>DONNÉE EXTRAITE — INDICE DE PHASE : <b>${S.indice}</b></p>` : '')); z.append(o); setTimeout(() => o.remove(), 3200); };

  // construction de l'écran du module (une fois par changement d'étape)
  const construire = (s, flow) => {
    const z = $('zone'); z.replaceChildren(); z.classList.remove('gele', 'col'); const op = s.role === 'OP';
    if (s.verrou) {                                                     // délai dépassé : appareil verrouillé sur les deux écrans
      z.append(el('div', 'interf'), el('div', 'centre cine', `<div class="big verr">ACCÈS INTERROMPU</div><p class="verr" style="margin:0;letter-spacing:.18em">DÉLAI DE DÉCRYPTAGE DÉPASSÉ</p><p class="verr" style="margin:0;letter-spacing:.18em">VERROUILLAGE DU NOYAU</p>
<p style="max-width:520px;font-size:.8em;line-height:1.6;opacity:.85">La liaison est conservée. Une nouvelle tentative reprend au premier module, avec de nouveaux paramètres et un nouveau délai de 120 secondes.</p>
<button class="btn pl" id="brel" type="button">RELANCER LE DÉCRYPTAGE</button><div class="msg w" id="rmsg"></div>`));
      $('brel').onclick = () => act('relancer');
      return;
    }
    if (s.mod === 0) {
      z.append(el('div', 'centre cine', `<div class="big">RÔLE ATTRIBUÉ : ${NOMS[s.role]}</div>
<p style="max-width:560px;line-height:1.6;font-size:.9em">${op ? 'Vous possédez les <b>commandes physiques</b> de l’appareil : rotations, réglages, activations, extraction. Votre partenaire voit les <b>valeurs cibles, l’ordre des runes, la clé et le contenu des données</b> — vous ne les voyez pas. Écoutez-le.' : 'Vous possédez les <b>informations</b> : valeurs cibles, ordre des runes, décodeur, contenu des données. Votre partenaire possède les <b>commandes</b> — il ne voit pas ce que vous voyez. Guidez-le.'}</p>
<button class="btn pl" id="bpret" type="button">PRÊT</button><div class="msg" id="pmsg"></div>`));
      $('bpret').onclick = () => act('pret');
    } else if (s.mod === 1) {
      if (op) {
        z.append(el('div', 'm1', `<div><canvas class="oct" id="oct" width="200" height="150"></canvas><div class="dials cine">${['x', 'y', 'z'].map(molette).join('')}</div></div>
<div><canvas id="osc" width="220" height="110"></canvas><div class="sl3 cine"><label>FRÉQ.<input type="range" id="sf" min="10" max="80"><b id="vf"></b></label><label>AMPL.<input type="range" id="sa" min="15" max="90"><b id="va"></b></label></div><div class="cine" style="font-size:.72em;opacity:.75;margin:6px 0">Valeurs cibles : inconnues. Réglez selon les indications de l’analyste.</div><button class="btn pl" id="bm1" type="button">CONFIRMER LA STABILISATION</button><div class="msg" id="m1msg"></div></div>`));
        m1Local = { ...s.m1.vals }; DIALS = {};
        const brancher = (id, k) => { const i = $(id); i.value = m1Local[k]; i.oninput = () => { m1Local[k] = +i.value; envoyerM1(); }; i.onchange = () => envoyerM1(true); };
        brancher('sf', 'f'); brancher('sa', 'a'); ['x', 'y', 'z'].forEach(brancherMolette);
        let drag = null; const oc = $('oct');
        oc.onpointerdown = e => { drag = [e.clientX, e.clientY]; oc.setPointerCapture(e.pointerId); };
        oc.onpointermove = e => { if (!drag) return; m1Local.y = (m1Local.y + Math.round((e.clientX - drag[0]) * .85) + 360) % 360; m1Local.x = (m1Local.x + Math.round((e.clientY - drag[1]) * .85) + 360) % 360; drag = [e.clientX, e.clientY]; majMolette('x'); majMolette('y'); envoyerM1(); };
        oc.onpointerup = () => { drag = null; envoyerM1(true); };
        anim1(flow);
      } else {
        z.append(el('div', 'cine', `<div class="cib" id="cib"></div><div class="tele" id="tele" style="margin:10px 0"></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn pt" id="benv" type="button">ENVOYER LES VALEURS AU PARTENAIRE</button><button class="btn pl" id="bm1" type="button">CONFIRMER LA STABILISATION</button><span class="msg" id="m1msg"></span></div><canvas id="osc" width="220" height="80" style="width:100%;max-height:90px;margin-top:8px;border:1px solid rgba(143,240,168,.35)"></canvas>`));
        const c = s.m1.cibles; $('cib').innerHTML = [['AXE X', c.x + '°', 'x'], ['AXE Y', c.y + '°', 'y'], ['AXE Z', c.z + '°', 'z'], ['FRÉQUENCE', (c.f / 10).toFixed(1) + ' Hz', 'f'], ['AMPLITUDE', c.a + ' %', 'a']].map(([l, v, k]) => `<div data-k="${k}"><span>${l}</span><b>${v}</b></div>`).join('');
        $('benv').onclick = () => act('msg', { txt: `CIBLES — X ${c.x}° · Y ${c.y}° · Z ${c.z}° · FRÉQ ${(c.f / 10).toFixed(1)} Hz · AMPL ${c.a} %` });
        anim1(flow);
      }
      $('bm1').onclick = () => act('m1ok');
    } else if (s.mod === 2) {
      const f = el('div', 'field' + (op ? '' : ' an'));
      f.innerHTML = `<div class="junk" aria-hidden="true">${'0x4A9F :: SCEAU ACTIF :: LECTURE REFUSÉE\n0x4AA0 :: 7F 9C E2 10 04 8B [DISSONANCE]\n0x4AA1 :: NOEUD RUNIQUE // ACCÈS REFUSÉ\n0x4AA2 :: 00 FF 3A 91 C4 [VOILE ACTIF] 88 2D\n0x4AA3 :: SIGNATURES MASQUÉES\n0x4AA4 :: A9 11 4E 7C [SOMME RUNIQUE REQUISE]\n'.repeat(3)}</div><svg viewBox="0 0 100 100" preserveAspectRatio="none" id="rl"></svg>` +
        s.m2.runes.map((r, i) => `<button class="rn" type="button" data-i="${i}" style="left:${r.x}%;top:${r.y}%" aria-label="Rune ${r.g}">${r.g}${op ? '' : `<small>${r.o}</small>`}</button>`).join('') + (op ? '' : '<div class="veil"></div><div class="lens"></div>');
      z.append(el('div', 'cine', `<div class="stat" style="margin-bottom:6px"><span>${op ? 'ACTIVEZ LES RUNES DANS L’ORDRE DICTÉ PAR L’ANALYSTE' : 'LENTILLE D’ANALYSE ARCANIQUE — DÉPLACEZ-LA POUR RÉVÉLER L’ORDRE (I → V). CLIQUEZ UNE RUNE POUR LA TRANSMETTRE.'}</span><span id="rp" style="margin-left:auto"></span></div>`), f);
      z.classList.add('col');
      if (op) f.onclick = e => { const b = e.target.closest('.rn'); if (b && !b.classList.contains('on')) { b.classList.add('on'); act('rune', { i: +b.dataset.i }); } };
      else {
        const lentille = e => { const r = f.getBoundingClientRect(), k = r.width / f.offsetWidth || 1; const x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k; f.style.setProperty('--lx', x + 'px'); f.style.setProperty('--ly', y + 'px'); };
        f.onpointermove = lentille; f.onpointerdown = lentille;
        f.onclick = e => { const b = e.target.closest('.rn'); if (b) { const r = s.m2.runes[+b.dataset.i]; act('msg', { txt: `RUNE ${r.g}` }); } };
      }
    } else if (s.mod === 3) {
      if (op) {
        z.append(el('div', '', `<div class="cine stat"><span>TERMINAL INTERNE // BLOC CHIFFRÉ INTERCEPTÉ</span><span id="kst" style="margin-left:auto"></span></div><div class="cipher" style="margin:8px 0">${esc(s.m3.chiffre)}</div>
<div class="duo" style="height:auto"><label class="cine" style="font-size:.74em;letter-spacing:.14em">IDENTIFIANT DE DESTINATION<input class="f" id="i1" autocomplete="off" spellcheck="false"></label><label class="cine" style="font-size:.74em;letter-spacing:.14em">IDENTIFIANT DU RELAIS<input class="f" id="i2" autocomplete="off" spellcheck="false"></label></div>
<div style="margin-top:10px;display:flex;gap:10px;align-items:center"><button class="btn pl" id="bm3" type="button">SOUMETTRE AU NOYAU</button><span class="cine" style="font-size:.72em;opacity:.75">Le décodeur est entre les mains de l’analyste.</span></div>`));
        const go = () => act('m3', { dest: $('i1').value, relais: $('i2').value }); $('bm3').onclick = go; $('i2').onkeydown = e => { if (e.key === 'Enter') go(); };
      } else {
        z.append(el('div', '', `<div class="cine stat"><span>DÉCODEUR // DÉCALAGE CÉSAR</span><span id="kst" style="margin-left:auto"></span></div><div class="cipher" style="margin:6px 0">${esc(s.m3.chiffre)}</div>
<div class="sl3 cine"><label>DÉCALAGE<input type="range" id="kc" min="0" max="25" value="0"><b id="kv">0</b></label></div><div class="cipher" id="kp" style="margin:6px 0;min-height:2.6em"></div>
<div class="cine" style="font-size:.74em;opacity:.85;line-height:1.5;margin-bottom:6px">NOTE CRYPTOGRAPHIQUE — Le décalage appliqué par l’appareil correspond à l’indice de phase extrait lors de la stabilisation du noyau.</div>
<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pl" id="bk" type="button">CONFIRMER LA CLÉ</button><button class="btn pt" id="bkp" type="button">ENVOYER L’APERÇU AU PARTENAIRE</button></div>`));
        const dec = d => s.m3.chiffre.replace(/[A-Z]/g, ch => String.fromCharCode((ch.charCodeAt(0) - 65 - d + 26) % 26 + 65));
        const majK = () => { const d = +$('kc').value; $('kv').textContent = d; $('kp').textContent = dec(d); }; $('kc').oninput = majK; majK();
        $('bk').onclick = () => act('cle', { k: +$('kc').value }); $('bkp').onclick = () => act('msg', { txt: 'DÉCODAGE : ' + $('kp').textContent });
      }
    } else if (s.mod === 4) {
      const m = s.m4;
      if (m.etat === 'attente') {
        musique('decryptage');
        z.append(el('div', 'centre cine', `<div class="alerte">[WARNING] UNAUTHORIZED ACCESS DETECTED\n[SECURITY] COUNTERMEASURE INITIALIZED\n[DATA] EXTRACTION WINDOW LIMITED</div>
<p style="max-width:540px;font-size:.84em;line-height:1.6">Objectif : ${m.objectif} paquets sains avant le verrouillage. Chaque piège retire ${4} secondes au délai. ${op ? 'Vous seul pouvez extraire, mais la grille vous est masquée.' : 'Vous voyez la grille : signalez et authentifiez les paquets sains (clic).'}</p>
<button class="btn pl" id="b4" type="button">PRÊT POUR L’EXTRACTION</button><div class="msg w" id="m4msg"></div>`));
        $('b4').onclick = () => act('m4pret');
      } else {
        if (m.etat === 'cours') musique('extraction');
        z.append(el('div', '', `<div class="cine" style="display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;margin-bottom:8px"><div><div class="jauge"><i id="jg"></i></div><div style="font-size:.7em;letter-spacing:.14em;margin-top:3px" id="jt"></div></div><span id="wv" style="font-size:.74em;letter-spacing:.14em"></span></div>
<div class="grid4" id="g4"></div><div class="cine" style="font-size:.72em;opacity:.75;margin-top:6px">${op ? 'Cases masquées. Extrayez les paquets signalés par l’analyste (repère doré). Un paquet non authentifié est refusé.' : 'Cliquez une case pour la signaler à l’opérateur. Un paquet sain signalé est authentifié pour cette vague.'}</div>
<div id="fin4" style="margin-top:8px"></div>`));
        $('g4').innerHTML = COORDS.map((c, i) => `<button class="cell" type="button" data-i="${i}"><small>${c}</small><span>${op ? '[ ? ]' : ''}</span></button>`).join('');
        $('g4').onclick = e => { const b = e.target.closest('.cell'); if (!b || !S.m4 || S.m4.etat !== 'cours') return; act(op ? 'm4clic' : 'm4ping', { i: +b.dataset.i, w: S.m4.vague }); };
      }
    } else if (s.mod === 5) {
      z.append(el('div', 'centre cine ok3', '<p class="big">DÉCRYPTAGE TERMINÉ</p>'));
    }
    // validation d'un module : confirmation des deux participants
    if (s.phase === 'valide' && [2, 3, 4].includes(s.mod)) {
      const o = el('div', 'ovl cine ok3', TXT_OK[s.mod].map((t, i) => `<p class="${i === 2 ? 'big' : ''}">${t}</p>`).join('') + `<button class="btn pl" id="bsuite" type="button">${s.mod === 4 ? 'CONFIRMER L’EXTRACTION' : 'CONFIRMER ET POURSUIVRE'}</button><div class="msg" id="smsg"></div>`);
      z.append(o); $('bsuite').onclick = () => act(s.mod === 4 ? 'fin' : 'suite');
      if (s.mod === 2) son('moduleOk');
    }
  };

  // mise à jour légère (chaque synchronisation)
  const maj = s => {
    const op = s.role === 'OP', lui = s.conf.lui, moi = s.conf.moi;
    if (s.verrou) { const e = $('rmsg'); if (e) e.textContent = s.relance.moi ? (s.relance.lui ? '' : 'EN ATTENTE DE CONFIRMATION DU PARTENAIRE...') : (s.relance.lui ? 'LE PARTENAIRE EST PRÊT À RELANCER' : ''); return; }
    const att = (id, a, b) => { const e = $(id); if (e) e.textContent = a ? (b ? '' : 'EN ATTENTE DE CONFIRMATION DU PARTENAIRE...') : (b ? 'LE PARTENAIRE A CONFIRMÉ' : ''); };
    if (s.mod === 0) { const e = $('pmsg'); if (e) e.textContent = s.pret.moi ? (s.pret.lui ? '' : 'EN ATTENTE DU PARTENAIRE...') : (s.pret.lui ? 'LE PARTENAIRE EST PRÊT' : ''); }
    if (s.mod === 1) {
      att('m1msg', moi, lui);
      if (!op && s.m1.cibles) {
        const v = s.m1.vals; m1Cible = { ...v }; $('tele').innerHTML = `TÉLÉMÉTRIE OPÉRATEUR — X ${v.x}° · Y ${v.y}° · Z ${v.z}° · ${(v.f / 10).toFixed(1)} Hz · ${v.a} % · SYNC ${s.m1.sync} % ${s.m1.stable ? ' — <b>RÉGLAGES STABLES</b>' : ''}`;
        [...$('cib').children].forEach(d => { const k = d.dataset.k; d.classList.toggle('ok', k === 'f' || k === 'a' ? s.m1.sync >= 90 : !!s.m1.ok[k]); });
        if (!m1Local) m1Local = { ...v };                                // valeurs affichées : interpolées vers la télémétrie reçue
      }
    }
    if (s.mod === 2 && s.m2) {
      const lies = s.m2.lies, rs = s.m2.runes; root.querySelectorAll('.rn').forEach(b => b.classList.toggle('on', lies.includes(+b.dataset.i)));
      const svg = $('rl'); if (svg) svg.innerHTML = lies.slice(1).map((i, k) => { const a = rs[lies[k]], b = rs[i]; return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#8ff0a8" stroke-width=".7" stroke-linecap="round"/>`; }).join('');
      const p = $('rp'); if (p) p.textContent = lies.length + ' / 5 RUNES LIÉES';
    }
    if (s.mod === 3 && s.m3) { const k = $('kst'); if (k) k.textContent = s.m3.cleOk ? 'CLÉ : CONFIRMÉE' : 'CLÉ : EN ATTENTE DE L’ANALYSTE'; }
    if (s.phase === 'valide') att('smsg', moi, lui);
    if (s.mod === 4 && s.m4) {
      const m = s.m4;
      if (m.etat === 'attente') { const e = $('m4msg'); if (e) e.textContent = s.pret.moi ? (s.pret.lui ? '' : 'EN ATTENTE DU PARTENAIRE...') : (s.pret.lui ? 'LE PARTENAIRE EST PRÊT' : ''); }
      else {
        if (!$('jg')) return;
        $('jg').style.width = Math.min(100, m.collecte / m.objectif * 100) + '%'; $('jt').textContent = `DONNÉES RÉCUPÉRÉES : ${m.collecte} / ${m.objectif}`;
        $('wv').textContent = m.pause ? 'PAUSE — PARTENAIRE DÉCONNECTÉ' : `VAGUE ${m.vague + 1} · ${Math.max(0, Math.ceil(m.resteVague / 1000))} S`;
        const g = $('g4'); if (g.dataset.w !== String(m.vague)) { g.dataset.w = m.vague; [...g.children].forEach(c => { c.className = 'cell'; c.querySelector('span').textContent = op ? '[ ? ]' : ''; }); }
        [...g.children].forEach((c, i) => {
          const p = m.pris.find(x => x.i === i), t = op ? (p && p.t) : (m.grille ? m.grille[i] : null);
          c.classList.toggle('pris', !!p); c.classList.toggle('ping', m.pings.includes(i));
          c.classList.toggle('data', t === 'data'); c.classList.toggle('virus', t === 'virus'); c.classList.toggle('vide', t === 'vide');
          if (!op) c.classList.toggle('auth', (m.auth || []).includes(i));
          c.querySelector('span').textContent = p ? (p.t === 'data' ? 'EXTRAIT' : p.t === 'virus' ? 'PIÈGE !' : 'VIDE') : op ? '[ ? ]' : t === 'data' ? 'PAQUET' : t === 'virus' ? 'PIÈGE' : '—';
        });
      }
    }
  };
  let RECU = null, GELE = '';
  // chronomètre GLOBAL : valeur du serveur, décomptée localement entre deux synchronisations
  const chrono = () => {
    const g = $('gch'); if (!g || !RECU) return;
    const r = RECU.actif && !RECU.pause ? Math.max(0, RECU.reste - (performance.now() - RECU.t)) : RECU.reste, sec = Math.ceil(r / 1000);
    $('gcht').textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
    g.classList.toggle('off', !RECU.actif && !(S && S.verrou)); g.classList.toggle('amb', RECU.actif && sec <= 30 && sec > 10); g.classList.toggle('rge', (RECU.actif && sec <= 10) || !!(S && S.verrou));
    // à zéro : commandes gelées tout de suite ; le verrouillage officiel arrive du serveur à la synchronisation immédiate
    if (RECU.actif && !RECU.pause && r <= 0 && GELE !== String(RECU.essai)) { GELE = String(RECU.essai); const z = $('zone'); if (z) z.classList.add('gele'); clearTimeout(POLL); boucle(FLOW); }
  };
  // molettes de calibration (axes X, Y, Z)
  let DIALS = {}, m1Cible = null;
  const molette = k => {
    let t = ''; for (let d = 0; d < 360; d += 10) { const a = d * Math.PI / 180, maj = d % 90 === 0, mid = d % 30 === 0, r1 = maj ? 33 : mid ? 36 : 38; t += `<rect x="${(Math.sin(a) * r1 - (maj ? 1.5 : 1)).toFixed(1)}" y="${(-Math.cos(a) * r1 - 1).toFixed(1)}" width="${maj ? 3 : 2}" height="${maj ? 7 : mid ? 4 : 2}" transform="rotate(${d} ${(Math.sin(a) * r1).toFixed(1)} ${(-Math.cos(a) * r1).toFixed(1)})" fill="${maj ? '#c9f7d6' : 'rgba(143,240,168,.7)'}"/>`; }
    const lab = [[0, '0'], [90, '90'], [180, '180'], [270, '270']].map(([d, l]) => { const a = d * Math.PI / 180; return `<text x="${(Math.sin(a) * 25).toFixed(1)}" y="${(-Math.cos(a) * 25 + 2.5).toFixed(1)}" font-size="6.5" text-anchor="middle" fill="rgba(143,240,168,.75)" font-family="monospace">${l}</text>`; }).join('');
    return `<div class="dial" data-k="${k}" tabindex="0" role="slider" aria-label="Axe ${k.toUpperCase()}" aria-valuemin="0" aria-valuemax="359"><span class="dl">AXE ${k.toUpperCase()}</span>
<svg viewBox="-46 -46 92 92" aria-hidden="true"><circle r="42" fill="rgba(0,16,6,.7)" stroke="rgba(143,240,168,.55)" stroke-width="1.5" stroke-dasharray="3 2"/><circle r="30" fill="none" stroke="rgba(143,240,168,.25)" stroke-width="1"/>${t}${lab}
<g class="aig"><rect x="-1.5" y="-34" width="3" height="26" fill="#8ff0a8"/><rect x="-3" y="-38" width="6" height="5" fill="#d6ffe0"/></g><rect x="-4" y="-4" width="8" height="8" fill="#04120a" stroke="#8ff0a8" stroke-width="1.5"/></svg>
<b class="dv">000°</b><span class="db"><button type="button" data-d="-1" aria-label="moins un degré">−</button><button type="button" data-d="1" aria-label="plus un degré">+</button></span></div>`;
  };
  const majMolette = k => {
    const d = root.querySelector(`.dial[data-k="${k}"]`); if (!d || !m1Local) return; const v = m1Local[k];
    const st = DIALS[k] || (DIALS[k] = { acc: v }); let dl = ((v - st.acc) % 360 + 540) % 360 - 180; st.acc += dl;   // rotation par le plus court chemin
    d.querySelector('.aig').style.transform = `rotate(${st.acc}deg)`; d.querySelector('.dv').textContent = String(v).padStart(3, '0') + '°'; d.setAttribute('aria-valuenow', v);
  };
  const brancherMolette = k => {
    const d = root.querySelector(`.dial[data-k="${k}"]`), svg = d.querySelector('svg');
    const fixer = (v, fin) => { m1Local[k] = ((Math.round(v) % 360) + 360) % 360; majMolette(k); envoyerM1(fin); };
    const angle = e => { const r = svg.getBoundingClientRect(); return (Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180 / Math.PI + 360) % 360; };
    let tient = false;
    svg.onpointerdown = e => { tient = true; svg.setPointerCapture(e.pointerId); d.focus({ preventScroll: true }); fixer(angle(e)); };
    svg.onpointermove = e => { if (tient) fixer(angle(e)); };
    svg.onpointerup = svg.onpointercancel = () => { if (tient) { tient = false; envoyerM1(true); } };
    svg.addEventListener('wheel', e => { e.preventDefault(); fixer(m1Local[k] + (e.deltaY < 0 ? 1 : -1) * (e.shiftKey ? 10 : 1)); }, { passive: false });
    d.onkeydown = e => { const pas = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key]; if (pas) { e.preventDefault(); fixer(m1Local[k] + pas * (e.shiftKey ? 10 : 1)); } };
    d.querySelectorAll('.db button').forEach(b => { let rep = 0, t0 = 0; const stop = () => { clearTimeout(t0); clearInterval(rep); if (t0) envoyerM1(true); t0 = 0; };
      b.onpointerdown = e => { e.preventDefault(); const pas = +b.dataset.d; fixer(m1Local[k] + pas); t0 = setTimeout(() => { rep = setInterval(() => fixer(m1Local[k] + pas), 70); }, 350); };
      b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.onclick = e => e.preventDefault(); });
    majMolette(k);
  };

  // module 01 : télémétrie (limitée) et dessins
  const envoyerM1 = fin => {
    ['f', 'a'].forEach(k => { const v = $('v' + k); if (v) v.textContent = k === 'f' ? (m1Local.f / 10).toFixed(1) + ' Hz' : m1Local.a + ' %'; });
    const now = performance.now(); clearTimeout(envoyerM1.t);
    if (!fin && now - envoiM1 < 150) { envoyerM1.t = setTimeout(() => envoyerM1(), 160 - (now - envoiM1)); return; }   // mises à jour continues regroupées
    const cle = JSON.stringify(m1Local); if (cle === envoyerM1.der) return; envoyerM1.der = cle; envoiM1 = now;
    appel('act', { type: 'm1', ...m1Local }).then(r => { if (r && r.session && S && r.session.mod !== 1) appliquer(r.session, FLOW); });
  };
  const OCT_V = [[0, 1.35, 0], [0, -1.35, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]], OCT_F = [[0, 2, 3, 1], [0, 3, 4, 1], [1, 2, 3, 1], [0, 4, 5, 0], [0, 5, 2, 0], [1, 3, 4, 0], [1, 4, 5, 0], [1, 5, 2, 0]];
  const rot = (v, X, Y, Z) => { const [rx, ry, rz] = [X, Y, Z].map(d => d * Math.PI / 180); const y1 = v[1] * Math.cos(rx) - v[2] * Math.sin(rx), z1 = v[1] * Math.sin(rx) + v[2] * Math.cos(rx); const x2 = v[0] * Math.cos(ry) + z1 * Math.sin(ry), z2 = -v[0] * Math.sin(ry) + z1 * Math.cos(ry); return [x2 * Math.cos(rz) - y1 * Math.sin(rz), x2 * Math.sin(rz) + y1 * Math.cos(rz), z2]; };
  let phase1 = 0;
  const anim1 = flow => {
    const pas = () => {
      if (flow !== FLOW || !S || S.mod !== 1) return; requestAnimationFrame(pas); phase1 += .06;
      if (S.role === 'AN' && m1Cible && m1Local) for (const k of ['x', 'y', 'z', 'f', 'a']) { let dv = m1Cible[k] - m1Local[k]; if (k === 'x' || k === 'y' || k === 'z') dv = ((dv % 360) + 540) % 360 - 180; m1Local[k] = Math.abs(dv) < .05 ? m1Cible[k] : m1Local[k] + dv * .22; }
      const v = m1Local || (S.m1 && S.m1.vals); if (!v) return;
      const oc = $('oct'); if (oc) { const c = oc.getContext('2d'), w = oc.width, h = oc.height; c.clearRect(0, 0, w, h); const P = OCT_V.map(p => { const r = rot(p, v.x, v.y, v.z), k = 120 / (4.1 - r[2]); return [w / 2 + r[0] * k, h / 2 - r[1] * k, r[2]]; }); OCT_F.map(f => ({ f, z: (P[f[0]][2] + P[f[1]][2] + P[f[2]][2]) / 3 })).sort((a, b) => a.z - b.z).forEach(({ f }) => { c.beginPath(); c.moveTo(P[f[0]][0], P[f[0]][1]); c.lineTo(P[f[1]][0], P[f[1]][1]); c.lineTo(P[f[2]][0], P[f[2]][1]); c.closePath(); c.fillStyle = f[3] ? 'rgba(143,240,168,.28)' : 'rgba(4,24,10,.75)'; c.strokeStyle = f[3] ? '#8ff0a8' : 'rgba(143,240,168,.4)'; c.lineWidth = f[3] ? 1.6 : 1; c.fill(); c.stroke(); }); c.strokeStyle = 'rgba(143,240,168,.25)'; c.beginPath(); c.arc(w / 2, h / 2, 62, 0, Math.PI * 2); c.stroke(); }
      const os = $('osc'); if (os) { const c = os.getContext('2d'), w = os.width, h = os.height; c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(143,240,168,.15)'; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); c.strokeStyle = '#8ff0a8'; c.lineWidth = 1.6; c.beginPath(); for (let x = 0; x <= w; x += 2) { const y = h / 2 + Math.sin(x / w * Math.PI * 2 * v.f / 10 + phase1) * v.a / 100 * h * .42; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    };
    requestAnimationFrame(pas);
  };

  /* ======================= FIN DU DÉCRYPTAGE ======================= */
  const finale = async flow => {
    clearTimeout(POLL); musique(''); son('deverrouillage');
    const z = $('zone'); z.replaceChildren(el('div', 'centre cine ok3', '<p class="big">DÉCRYPTAGE TERMINÉ</p><p id="f2"></p><p id="f3"></p>'));
    await wait(1300); if (flow !== FLOW) return; $('f2').textContent = 'DOUBLE AUTHENTIFICATION VALIDÉE';
    await wait(1100); if (flow !== FLOW) return; $('f3').textContent = 'PROTECTIONS NEUTRALISÉES';
    root.querySelector('.seal.a').style.animation = 'none'; root.querySelector('.seal.b').style.animation = 'none';
    await wait(1600); if (flow !== FLOW) return;
    let r = { st: 0 }; for (let k = 0; k < 5 && !r.ok; k++) { r = await appel('recuperer'); if (!r.ok && r.st === 409) break; if (!r.ok) await wait(1200); }
    await fermer();
    if (r.ok) T().apply(r);                                      // animation habituelle du fragment (IV — TRÔNE)
  };
  const finLiaison = async (txt, flow) => {
    clearTimeout(POLL); const z = $('zone'); if (!z) return;
    z.replaceChildren(el('div', 'centre cine', `<div class="big">${txt}</div><p style="font-size:.84em">Les validations de cette liaison ne seront pas transférées.</p><button class="btn pl" id="bnl" type="button">ÉTABLIR UNE NOUVELLE LIAISON</button>`));
    $('bnl').onclick = async () => { await appel('quitter'); FLOW++; liaison(FLOW); };
  };

  /* ======================= APRÈS LE DÉCRYPTAGE : symbole de Latvéria ======================= */
  const LATV = () => { const ru = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'.repeat(2).slice(0, 30); const dots = Array.from({ length: 18 }, (_, j) => { const a = j * 20 * Math.PI / 180, rr = 104 + (j * 7) % 6; return `<circle cx="${(110 + rr * Math.sin(a)).toFixed(1)}" cy="${(110 - rr * Math.cos(a)).toFixed(1)}" r="${1.2 + (j % 3) * .9}" fill="#8ff0a8"/>`; }).join('');
    const pt = ([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#020a05"/><path d="M${x} ${y - 6}L${x + 1.6} ${y - 1.6}L${x + 6} ${y}L${x + 1.6} ${y + 1.6}L${x} ${y + 6}L${x - 1.6} ${y + 1.6}L${x - 6} ${y}L${x - 1.6} ${y - 1.6}Z" fill="#8ff0a8"/>`;
    return `<svg viewBox="-6 -6 232 232" aria-label="Symbole de Latvéria"><g fill="none" stroke="#8ff0a8" stroke-width="3" stroke-linecap="round"><g class="ring"><defs><path id="lsg" d="M110 110m-84 0a84 84 0 1 1 168 0a84 84 0 1 1-168 0"/></defs><circle cx="110" cy="110" r="96"/><circle cx="110" cy="110" r="74" stroke-width="1.2"/><text font-size="10" letter-spacing="3" fill="#8ff0a8" stroke="none"><textPath href="#lsg">${ru}</textPath></text>${dots}</g><polygon points="110,40 170.6,145 49.4,145"/>${[[110, 40], [170.6, 145], [49.4, 145]].map(pt).join('')}<polygon points="110,180 49.4,75 170.6,75"/><circle cx="110" cy="110" r="58" stroke-dasharray="3 4" stroke-width="1.2"/><circle cx="110" cy="110" r="34" fill="#020a05"/><image href="doom-head-vert.png" x="80" y="80" width="60" height="60" preserveAspectRatio="xMidYMid meet"/></g></svg>`; };
  /* ======================= PHASE V : PROTOCOLE SUCCESSION ======================= */
  const appel5 = async (action, extra) => {
    let r; try { r = await T().api('p5', { action, badge: T().badge(), ...(extra || {}) }); } catch (_) { r = { st: 0 }; }
    if (r && r.badge) T().saveBadge(r.badge);
    return r || { st: 0 };
  };
  let SEQ = false;
  // notification « NOUVELLES DONNÉES DÉTECTÉES » : préparée à la découverte de l'énigme, affichée une seule fois,
  // 3 s après le retour complet au terminal principal (reportée si l'appareil est rouvert entre-temps)
  const NK = 'd_p5_notif';
  const notifEtat = () => { try { return localStorage.getItem(NK) || ''; } catch (_) { return ''; } };
  const notifPoser = v => { try { localStorage.setItem(NK, v); } catch (_) {} };
  let notifT = 0;
  const notifPlanifier = () => {
    clearTimeout(notifT); if (notifEtat() !== 'attente') return;
    const tenter = () => { if (ouvert || SEQ || notifEtat() !== 'attente' || document.querySelector('.p5notif')) return;
      if (document.querySelector('.egg,.cert,.alg,.dclm,.recup,.txp')) { notifT = setTimeout(tenter, 2000); return; }   // jamais en même temps qu'une autre fenêtre
      notifAfficher(); };
    notifT = setTimeout(tenter, 3000);
  };
  const notifAfficher = () => {
    const o = document.createElement('div'); o.className = 'egg cine p5notif'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Nouvelles données détectées');
    o.innerHTML = `<div class="bx"><h3>${capAcc('NOUVELLES DONNÉES DÉTECTÉES')}</h3><p>De nouveaux éléments sont apparus dans plusieurs fichiers du terminal.</p><div class="bt"><button type="button">ACCUSER RÉCEPTION</button></div></div>`;
    document.body.appendChild(o); if (window.DAUDIO) window.DAUDIO.son('interface', { vol: .8 });
    const b = o.querySelector('button'); b.focus({ preventScroll: true });
    b.onclick = () => { notifPoser('vu'); appel5('notif'); o.remove(); };
  };
  setTimeout(() => { if (!ouvert) notifPlanifier(); }, 1500);   // rechargement de la page : le joueur est déjà sur le terminal
  const cleAct = () => 'd_p5_act';
  const p5Activation = async (E, flow) => {
    // le symbole s'efface, les fréquences s'agitent, quelques interférences, puis les messages système
    vider(); statut('SIGNAL ENTRANT'); main().append(el('div', 'stat cine', '<span>N/TERM-07 // SYSTÈME OPÉRATIONNEL</span>'), el('div', 'latv fond cine', LATV()), el('div'));
    await wait(reduit() ? 200 : 1400); if (flow !== FLOW) return false;
    CODEC.actif = true; CODEC.niveau = 2; root.querySelector('.latv').classList.add('out'); son('glitch', { vol: .55 });
    const z = root.querySelector('.latv'); z.classList.add('err-fx'); setTimeout(() => z.classList.remove('err-fx'), 520);
    await wait(reduit() ? 300 : 2300); if (flow !== FLOW) return false;
    vider(); const box = el('div', 'p5l cine'); main().append(el('div', 'stat cine', '<span>N/TERM-07 // RÉCEPTION</span>'), el('div', 'centre', ''), el('div')); main().children[1].append(box);
    for (const l of E.activation) {
      if (flow !== FLOW) return false;
      const p = el('div', /WARNING/.test(l) ? 'w' : ''); p.textContent = l; box.append(p);
      son(/WARNING/.test(l) ? 'glitch' : 'interface', { vol: .7 }); if (/WARNING/.test(l)) { const m = main(); m.classList.add('err-fx'); setTimeout(() => m.classList.remove('err-fx'), 520); }
      await wait(reduit() ? 250 : 1300);
    }
    CODEC.actif = false; await wait(reduit() ? 200 : 1400);
    try { localStorage.setItem(cleAct(), '1'); } catch (_) {}
    return flow === FLOW;
  };
  const p5Enigme = (E, flow, dejaVue) => {
    if (!dejaVue && !notifEtat()) notifPoser('attente');
    vider(); statut('PROTOCOLE SUCCESSION'); CODEC.niveau = 3;
    const top = el('div', 'stat cine', '<span>N/TERM-07 // PROTOCOLE SUCCESSION</span><span style="margin-left:auto"><button class="btn pt" id="baide" type="button">AIDER UN AUTRE JOUEUR</button></span>');
    const z = el('div', 'zone'); z.id = 'zone';
    z.innerHTML = `<div class="cine" style="text-align:center"><h3 class="p5t">${esc(E.titre)}</h3><div class="p5i">${E.intro.map(t => `<p>${esc(t)}</p>`).join('')}</div></div>
<div class="p5g"><table class="mx cine" aria-label="Matrice des canaux"><thead><tr><th class="cn">CANAL</th>${[1, 2, 3, 4, 5, 6].map(n => `<th scope="col">${n}</th>`).join('')}<th class="cn frg" scope="col">FRAGMENT</th></tr></thead><tbody>${E.matrice.map(([c, l]) => `<tr data-c="${esc(c)}"><th class="cn" scope="row">${esc(c)}</th>${l.map((x, i) => `<td><button type="button" data-i="${i}" aria-pressed="false">${esc(x)}</button></td>`).join('')}}<td class="cn frg" aria-label="fragment ${esc(c)}"><span>${esc(c)}</span></td></tr>`).join('')}</tbody></table>
<div class="p5b"><div class="p5ph cine">${E.phrases.map(t => `<p>${esc(t)}</p>`).join('')}</div>
<form class="p5f" autocomplete="off"><label class="cine" for="p5c">COMMANDE SOUVERAINE REQUISE</label><input class="f" id="p5c" maxlength="40" spellcheck="false" autocomplete="off"><button class="btn pl" type="submit">EXÉCUTER</button><div class="msg cine" id="p5m" aria-live="polite" style="grid-column:1/-1;text-align:center;min-height:1.6em"></div></form></div></div>`;
    main().append(top, z, el('div'));
    $('baide').onclick = () => { FLOW++; liaison(FLOW); };
    // repères visuels : une case au plus par ligne, sans aucune confirmation
    z.querySelector('.mx').onclick = e => { const b = e.target.closest('button'); if (!b) return; const tr = b.closest('tr'), on = !b.classList.contains('pick');
      tr.querySelectorAll('button').forEach(x => { x.classList.remove('pick'); x.setAttribute('aria-pressed', 'false'); }); if (on) { b.classList.add('pick'); b.setAttribute('aria-pressed', 'true'); } };
    const f = z.querySelector('form'), inp = $('p5c'), m = $('p5m');
    f.onsubmit = async e => {
      e.preventDefault(); const v = inp.value.trim(); if (!v || f.dataset.b) return; f.dataset.b = '1'; f.querySelector('button').disabled = true; m.textContent = ''; m.className = 'msg cine';
      const r = await appel5('commande', { cmd: v }); delete f.dataset.b; f.querySelector('button').disabled = false; if (flow !== FLOW) return;
      if (r.ok && r.sequence) return p5Accepte(r.sequence, flow);
      son('codeKo'); son('glitch', { vol: .45 }); const mm = main(); mm.classList.add('err-fx'); setTimeout(() => mm.classList.remove('err-fx'), 520);
      m.className = 'msg err cine'; m.textContent = r.slow ? 'TROP DE TENTATIVES — PATIENTEZ UN INSTANT' : (r.out || 'COMMANDE REJETÉE');
    };
    setTimeout(() => { if (flow === FLOW) inp.focus({ preventScroll: true }); }, 50);
  };
  const p5Accepte = async (seq, flow) => {
    if (notifEtat() === 'attente') { notifPoser('vu'); appel5('notif'); }   // énigme résolue sans quitter l'appareil : la notification n'a plus d'objet
    // commandes inactives, fréquences stabilisées, indicateurs opérationnels
    const z = $('zone'); if (z) z.classList.add('gele'); CODEC.actif = false; CODEC.niveau = 5; statut('OPÉRATIONNEL'); son('deverrouillage');
    const o = el('div', 'ovl cine ok3', seq.accepte.map((t, i) => `<p class="${i === 0 ? 'big' : ''}" style="opacity:0;transition:opacity .9s ease ${i * .9}s">${esc(t)}</p>`).join(''));
    o.style.zIndex = '9'; main().append(o); requestAnimationFrame(() => requestAnimationFrame(() => o.querySelectorAll('p').forEach(p => { p.style.opacity = '1'; })));
    await wait(reduit() ? 600 : 3600); if (flow !== FLOW) return;
    lancerSequence(seq, false);
  };
  // séquence finale : CMD (P3), dernière confrontation, déclaration de D., fragment V
  const lancerSequence = async (seq, rejeu) => {
    if (SEQ) return; SEQ = true;
    try {
      await fermer();
      try { if (window.P3 && window.P3.succession) await window.P3.succession(seq); } catch (_) {}
      await declaration(seq);
      if (!rejeu) {
        let r = { st: 0 }; for (let k = 0; k < 5 && !r.ok; k++) { r = await appel5('recuperer'); if (!r.ok && r.st === 409) break; if (!r.ok) await wait(1200); }
        if (r.ok) T().apply(r);
      }
    } finally { SEQ = false; }
  };
  const ACC = { 'É': ['E', 'a'], 'È': ['E', 'g'], 'Ê': ['E', 'c'], 'À': ['A', 'g'] };
  const capAcc = t => esc(t).replace(/[ÉÈÊÀ]/g, c => `<span class="ac ac-${ACC[c][1]}">${ACC[c][0]}</span>`);   // American Captain n'a pas de lettres accentuées
  // ascension de D. + dernière déclaration : silhouette (jamais de visage), aura, éclairs, particules, ondes, pic final
  const SILH = '<svg class="sil" viewBox="0 0 200 300" aria-hidden="true"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06140b"/><stop offset="1" stop-color="#000"/></linearGradient></defs><path d="M100 14c-20 0-33 15-35 36-1 14 3 27 11 35-14 3-27 6-38 12-13 7-17 16-20 28l-6 26 10 4-4 36-14 106h192l-14-106-4-36 10-4-6-26c-3-12-7-21-20-28-11-6-24-9-38-12 8-8 12-21 11-35-2-21-15-36-35-36z" fill="url(#sg)" stroke="#5fe08f" stroke-width="1.4" stroke-opacity=".55"/><path d="M76 56c7-17 41-17 48 0-3 22-45 22-48 0z" fill="#000"/><path d="M30 118c14-4 26-2 34 6M170 118c-14-4-26-2-34 6" fill="none" stroke="#5fe08f" stroke-opacity=".45" stroke-width="2"/><path d="M64 126l36 30 36-30M100 156v140" fill="none" stroke="#5fe08f" stroke-opacity=".3" stroke-width="2"/></svg>';
  const declaration = seq => new Promise(fin => {
    const h = document.createElement('div'); h.style.cssText = 'position:fixed;inset:0;z-index:9600'; const sh = h.attachShadow({ mode: 'open' });
    sh.innerHTML = `<style>
:host{all:initial}*{box-sizing:border-box;user-select:none;-webkit-user-select:none}
.d{position:fixed;inset:0;background:#000;opacity:0;transition:opacity 1.6s ease;font-family:'Inter D',system-ui,sans-serif;color:#d9f2e0;overflow:hidden}
.d.on{opacity:1}.d.shk{animation:shk .45s linear}@keyframes shk{0%,100%{transform:none}20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,2px)}80%{transform:translate(3px,-2px)}}
canvas{position:absolute;inset:0;width:100%;height:100%}
.sc{position:absolute;left:50%;top:37%;transform:translate(-50%,-50%);width:min(500px,86vw,60vh);aspect-ratio:1;display:grid;place-items:center}
.lv{position:absolute;inset:0;opacity:0;transition:opacity 4s ease,filter 4s;filter:drop-shadow(0 0 20px rgba(95,224,143,.7))}.lv svg{width:100%;height:100%}.lv .ring{animation:r 60s linear infinite;transform-origin:110px 110px}@keyframes r{to{transform:rotate(360deg)}}
.sil{position:relative;width:46%;height:auto;opacity:0;transform:translateY(18px);transition:opacity 3s ease,transform 4s ease;filter:drop-shadow(0 0 calc(var(--p,0)*40px) rgba(95,224,143,calc(.3 + var(--p,0)*.6)))}
.d.on .sil{opacity:1;transform:none}
.tx{position:absolute;left:0;right:0;bottom:0;min-height:30vh;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px;padding:6vh 18px 7vh;text-align:center;background:linear-gradient(transparent,rgba(0,0,0,.82) 35%)}
p{margin:0;max-width:760px;font-size:clamp(15px,2.1vw,20px);line-height:1.55;opacity:0;transform:translateY(8px);transition:opacity 1.3s ease,transform 1.3s ease;text-shadow:0 2px 6px #000}p.v{opacity:1;transform:none}p.o{opacity:.32}p.x{display:none}
p.t1{font:400 clamp(30px,4.6vw,44px)/1.1 'American Captain',Impact,sans-serif;letter-spacing:.05em;color:#bff7cf;text-shadow:0 0 18px rgba(143,240,168,.55)}
p.fin{font-weight:600;color:#eafff0;font-size:clamp(17px,2.4vw,23px);text-shadow:0 0 16px rgba(143,240,168,.6)}
.fl{position:absolute;inset:0;background:radial-gradient(circle at 50% 37%,#d8ffe6,#5fe08f 40%,#0a3 75%);opacity:0;pointer-events:none}
.fl.go{animation:fl 1.5s ease-out forwards}@keyframes fl{0%{opacity:0}12%{opacity:1}100%{opacity:0}}
.nx{position:absolute;inset:0;background:#000;opacity:0;transition:opacity 1.4s ease;pointer-events:none}.nx.on{opacity:1}
button{all:unset;position:fixed;right:18px;bottom:16px;cursor:pointer;font:12px 'IBM Plex Mono',monospace;letter-spacing:.16em;color:#9fdcae;border:1px solid #1f5230;padding:6px 10px;opacity:.7;z-index:3}button:hover{opacity:1}
${'.ac{position:relative;display:inline-block}.ac::before{content:"";position:absolute;left:44%;top:-.2em;width:.09em;height:.21em;background:currentColor;border-radius:1px}.ac-g::before{transform:rotate(-50deg)}.ac-a::before{left:50%;transform:rotate(50deg)}'}
@media(prefers-reduced-motion:reduce){*{transition-duration:.01s!important;animation:none!important}}</style>
<div class="d" role="dialog" aria-label="Ascension de D."><canvas></canvas><div class="sc"><div class="lv">${LATV()}</div>${SILH}</div>
<div class="tx">${seq.declaration.map((t, i, a) => `<p class="${i === 0 ? 't1' : i === a.length - 1 ? 'fin' : ''}">${i === 0 ? capAcc(t.toUpperCase()) : esc(t)}</p>`).join('')}</div><div class="fl"></div><div class="nx"></div><button type="button">PASSER ▸▸</button></div>`;
    document.body.appendChild(h);
    const A = window.DAUDIO; try { if (A) A.musique('victory', 1800, 1, true); } catch (_) {}
    const d = sh.querySelector('.d'), ps = [...sh.querySelectorAll('p')], cv = sh.querySelector('canvas'), c = cv.getContext('2d'), sil = sh.querySelector('.sil'), lv = sh.querySelector('.lv');
    let passer = false, fini = false, P = 0, raf = 0, t0 = performance.now();
    // canvas : aura, éclairs, particules montantes, ondes (résolution modérée pour rester fluide)
    const rs = () => { const k = Math.min(1.5, devicePixelRatio || 1) * .75; cv.width = innerWidth * k; cv.height = innerHeight * k; }; rs(); addEventListener('resize', rs);
    const parts = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), v: .0006 + Math.random() * .0016, r: .6 + Math.random() * 1.8 }));
    let ondes = [], eclairs = [], dO = 0, dE = 0;
    const dessiner = t => {
      raf = requestAnimationFrame(dessiner); const W = cv.width, H = cv.height, cx = W / 2, cy = H * .37, R = Math.min(W, H) * .2;
      c.clearRect(0, 0, W, H);
      const g = c.createRadialGradient(cx, cy, R * .2, cx, cy, R * (2.2 + P * 1.6)); g.addColorStop(0, `rgba(95,224,143,${.05 + P * .35})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#8ff0b0'; for (const q of parts) { q.y -= q.v * (1 + P * 3); if (q.y < -.02) { q.y = 1.02; q.x = Math.random(); } c.globalAlpha = (.15 + P * .7) * (1 - Math.abs(q.x - .5)); c.beginPath(); c.arc(q.x * W, q.y * H, q.r * (1 + P), 0, 6.283); c.fill(); }
      c.globalAlpha = 1;
      if (t - dO > 2600 - P * 1700) { dO = t; ondes.push({ t, k: P }); }
      ondes = ondes.filter(o => t - o.t < 2400); for (const o of ondes) { const a = (t - o.t) / 2400; c.strokeStyle = `rgba(95,224,143,${(1 - a) * (.25 + o.k * .6)})`; c.lineWidth = 2 + o.k * 4; c.beginPath(); c.ellipse(cx, cy, R * (.8 + a * 3.2), R * (.55 + a * 2.2), 0, 0, 6.283); c.stroke(); }
      if (t - dE > 520 - P * 380 && P > .08) { dE = t; const n = 1 + Math.floor(P * 3); for (let k = 0; k < n; k++) { const a0 = Math.random() * 6.283, pts = []; let a = a0; for (let s = 0; s < 9; s++) { a += (Math.random() - .3) * .5; const rr = R * (1.05 + Math.random() * .35); pts.push([cx + Math.cos(a) * rr * 1.1, cy + Math.sin(a) * rr * 1.25]); } eclairs.push({ t, pts }); } }
      eclairs = eclairs.filter(e => t - e.t < 260); for (const e of eclairs) { const a = 1 - (t - e.t) / 260; c.strokeStyle = `rgba(190,255,215,${a})`; c.shadowColor = '#5fe08f'; c.shadowBlur = 14; c.lineWidth = 1.6 + P * 1.6; c.beginPath(); e.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.shadowBlur = 0; }
      sil.style.setProperty('--p', P.toFixed(3)); lv.style.opacity = Math.min(.9, P * 1.1).toFixed(2);
    };
    raf = requestAnimationFrame(dessiner);
    const secouer = () => { d.classList.remove('shk'); void d.offsetWidth; d.classList.add('shk'); };
    const terminer = async () => {
      if (fini) return; fini = true;
      // pic d'énergie, flash vert, fondu au noir
      P = 1; secouer(); try { if (A) { A.son('glitch', { vol: .6 }); A.son('p4_impactLourd', { vol: .9 }); } } catch (_) {}
      await wait(reduit() ? 100 : 700); sh.querySelector('.fl').classList.add('go'); await wait(reduit() ? 100 : 500);
      sh.querySelector('.nx').classList.add('on'); try { if (A) A.musique('', 2600); } catch (_) {}
      await wait(reduit() ? 300 : 1800); cancelAnimationFrame(raf); removeEventListener('resize', rs); h.remove(); fin();
    };
    sh.querySelector('button').onclick = () => { passer = true; ps.forEach(p => p.classList.add('v')); setTimeout(terminer, 600); };
    (async () => {
      requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on')));
      // montée progressive de la puissance pendant la déclaration
      const montee = setInterval(() => { if (!fini) P = Math.min(.92, P + .006); }, 100);
      await wait(reduit() ? 300 : 2800);
      for (let i = 0; i < ps.length && !passer; i++) {
        ps.forEach((p, k) => { if (k < i - 1) p.classList.add('o'); if (k < i - 2 && k > 0) p.classList.add('x'); }); ps[i].classList.add('v');
        if (i >= ps.length - 2) secouer();
        await wait(reduit() ? 300 : 1100 + ps[i].textContent.length * 40);
      }
      clearInterval(montee); if (passer) return;
      await wait(reduit() ? 300 : 2600); terminer();
    })();
  });
  const p5Ecran = async (flow) => {
    const r = await appel5('etat'); if (flow !== FLOW) return true;
    if (!r.ok || !r.acces) return false;
    const E = r.enigme;
    if (r.fini) {                                        // ARG terminé : mention discrète, relecture possible
      vider(); statut('SUCCESSION TERMINÉE'); CODEC.niveau = 5;
      main().append(el('div', 'stat cine', '<span>N/TERM-07 // SYSTÈME OPÉRATIONNEL</span><span style="margin-left:auto;display:flex;gap:6px"><button class="btn pt" id="brev" type="button">REVOIR LA SÉQUENCE</button><button class="btn pt" id="baide" type="button">AIDER UN AUTRE JOUEUR</button></span>'),
        el('div', 'latv cine', LATV()), el('div', 'p5fin cine', '<b>PROTOCOLE SUCCESSION — TERMINÉ</b><small>EN ATTENTE DU COURONNEMENT</small>'));
      $('baide').onclick = () => { FLOW++; liaison(FLOW); }; $('brev').onclick = () => lancerSequence(r.sequence, true);
      return true;
    }
    if (r.valide) {                                      // commande déjà acceptée : la séquence n'a pas été menée à son terme
      vider(); statut('SÉQUENCE INTERROMPUE'); CODEC.niveau = 4;
      main().append(el('div', 'stat cine', '<span>N/TERM-07 // PROTOCOLE SUCCESSION</span>'), el('div', 'centre cine', `<div class="big">COMMANDE SOUVERAINE ACCEPTÉE</div><p style="letter-spacing:.16em">SÉQUENCE DE TRANSFERT INTERROMPUE</p><button class="btn pl" id="brep" type="button">REPRENDRE LA SÉQUENCE</button>`), el('div'));
      $('brep').onclick = () => lancerSequence(r.sequence, false);
      return true;
    }
    let vu = false; try { vu = localStorage.getItem(cleAct()) === '1'; } catch (_) {}
    if (!vu && !(await p5Activation(E, flow))) return true;
    if (r.notif && notifEtat() !== 'vu') notifPoser('vu');
    if (flow === FLOW) p5Enigme(E, flow, !!r.notif);
    return true;
  };

  const latverie = () => {
    vider(); statut('SYSTÈME OPÉRATIONNEL'); CODEC.niveau = 5;
    main().append(el('div', 'stat cine', '<span>N/TERM-07 // SYSTÈME OPÉRATIONNEL</span><span style="margin-left:auto"><button class="btn pt" id="baide" type="button">AIDER UN AUTRE JOUEUR</button></span>'), el('div', 'latv cine', LATV()), el('div'));
    $('baide').onclick = () => { FLOW++; liaison(FLOW); };
  };

  /* ======================= OUVERTURE / FERMETURE ======================= */
  let inertes = [];
  const touche = e => { if (ouvert && e.key === 'Escape') { e.preventDefault(); fermer(); } };
  const ouvrir = async () => {
    if (ouvert || SEQ) return; monter(); ouvert = true; sonsInit();
    inertes = [...document.body.children].filter(x => x !== host && !x.inert); inertes.forEach(x => { x.inert = true; });
    root.querySelector('.dev').classList.toggle('rfx', reduit());
    root.querySelectorAll('.seal').forEach(e => { e.style.animation = ''; });
    const ov = $('ov'); ov.style.display = ''; requestAnimationFrame(() => ov.classList.add('on'));
    t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(dessiner); CHR = setInterval(chrono, 100);
    document.addEventListener('keydown', touche, true);
    son('allumage'); musique('decryptage'); $('pwr').focus({ preventScroll: true });
    const flow = ++FLOW; SAUVE = {}; S = null;
    const scr = $('scr'); scr.classList.remove('off-anim'); void scr.offsetWidth; if (!reduit()) scr.classList.add('on-anim');
    vider(); await wait(reduit() ? 50 : 650); if (flow !== FLOW) return;
    const r = await appel('etat'); if (flow !== FLOW) return;
    if (!r.ok) { main().append(el('div'), el('div', 'centre cine', '<div class="big">LIAISON AVEC LE TERMINAL INDISPONIBLE</div>'), el('div')); return; }
    if (r.session) return entrerSession(r.session, flow, false);
    if (r.dc) { if (await p5Ecran(flow)) return; if (flow === FLOW) latverie(); return; }
    if (!r.intro) { await dialogue(INTRO, flow); if (flow !== FLOW) return; appel('intro'); }
    liaison(flow);
  };
  let CHR = 0;
  const fermer = async () => {
    if (!ouvert) return; FLOW++; clearTimeout(POLL); clearInterval(CHR); sonnerie(false);
    const scr = $('scr'); if (!reduit()) { scr.classList.remove('on-anim'); scr.classList.add('off-anim'); await wait(420); }
    $('ov').classList.remove('on'); musique(''); etouffer(false); await wait(350);
    cancelAnimationFrame(raf); document.removeEventListener('keydown', touche, true);
    $('ov').style.display = 'none'; ouvert = false;
    inertes.forEach(x => { x.inert = false; }); inertes = [];
    notifPlanifier();
  };
  window.APPAREIL = { ouvrir, fermer, estOuvert: () => ouvert };
})();
