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
:host{all:initial}
*{box-sizing:border-box}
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
  <div class="hb" aria-hidden="true"><canvas id="cg" width="120" height="13"></canvas><span id="hbl">TRAME 0x0000</span><span>◇ LIAISON : EN ATTENTE</span><span id="hbm" style="margin-left:auto">⌖ 48.8566 / 2.3522</span></div>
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
    document.body.appendChild(host); $ = id => root.getElementById(id);
    $('bars').innerHTML = '<i></i>'.repeat(9);
    $('sl').innerHTML = [...Array(9)].map(() => `<span>${RUNES[Math.floor(Math.random() * RUNES.length)]}</span>`).join('');
    $('pwr').onclick = fermer;
    root.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && window.DAUDIO) window.DAUDIO.son('interface'); });
  };

  /* ---------- instrumentation : petites lectures qui vivent sans gêner le contenu ---------- */
  const dessiner = ms => {
    raf = requestAnimationFrame(dessiner);
    if (ms - last < 60) return; last = ms;                         // ~16 images/s suffisent à un petit écran embarqué
    const t = (ms - t0) / 1000, calme = reduit();
    const f = $('cf').getContext('2d'); f.clearRect(0, 0, 90, 13); f.fillStyle = '#8ff0a8';
    for (let x = 0; x < 90; x++) { const y = 6.5 + Math.sin(x * .32 + t * 4) * 3.4 * Math.sin(t * .7 + x * .05) + (calme ? 0 : (Math.random() - .5) * .9); f.fillRect(x, Math.round(y), 1, 1); }
    const g = $('cg').getContext('2d'); g.clearRect(0, 0, 120, 13); g.fillStyle = '#8ff0a8';
    for (let x = 0; x < 120; x += 3) { const h = Math.max(1, Math.round((Math.sin(x * .11 + t * 2.2) * .5 + .5) * 11 * (.6 + .4 * Math.sin(t * .9 + x * .3)))); g.fillRect(x, 13 - h, 2, h); }
    [...$('bars').children].forEach((b, i) => { b.style.height = Math.max(2, Math.round(18 * (.35 + .65 * Math.abs(Math.sin(t * 1.7 + i * .8))))) + 'px'; });
    if (Math.floor(t * 4) % 3 === 0) {
      $('v1').textContent = 'φ ' + (118.2 + Math.sin(t * .8) * .9).toFixed(2) + ' Hz';
      $('v2').textContent = 'SNR ' + (.73 + Math.sin(t * 1.3) * .04).toFixed(2);
      const s = Math.floor(t); $('v3').textContent = 'T+' + [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
      $('hbl').textContent = 'TRAME 0x' + (Math.floor(t * 37) & 0xffff).toString(16).toUpperCase().padStart(4, '0');
      $('gg').style.height = (88 + Math.sin(t * .5) * 9).toFixed(0) + '%'; $('r2').textContent = (95 + Math.round(Math.sin(t * .5) * 3)) + '%';
    }
    if (!calme && Math.random() < .05) { const sp = $('sl').children; const k = Math.floor(Math.random() * sp.length); [...sp].forEach((e, i) => e.classList.toggle('hi', i === k)); if (Math.random() < .3) sp[k].textContent = RUNES[Math.floor(Math.random() * RUNES.length)]; }
    const n = $('nz').getContext('2d'), img = n.createImageData(160, 100);
    for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = v * .6; img.data[i + 1] = v; img.data[i + 2] = v * .7; img.data[i + 3] = 255; }
    n.putImageData(img, 0, 0);
  };

  /* ---------- contenu de l'écran ---------- */
  const ecrire = async (el, lignes, flow) => {
    for (const l of lignes) {
      if (flow !== FLOW) return;
      const d = document.createElement('div'); el.append(d);
      for (let i = 1; i <= l.length; i++) { if (flow !== FLOW) return; d.textContent = l.slice(0, i); if (!reduit()) await wait(9); }
      await wait(reduit() ? 30 : 110);
    }
  };
  // modules affichés tant que le décryptage n'est pas défini (aucune mécanique inventée)
  const modules = () => `<div class="mods">
<div class="mod"><h4>ÉTAT DE L'APPAREIL <small>N/TERM-07</small></h4><p>Alimentation : <b>STABLE</b></p><p>Intégrité du noyau : <b>97 %</b></p><p>Dernier opérateur : <b>N.</b></p></div>
<div class="mod"><h4>PROTECTION <small>⟁</small></h4><p>Sceau de protection : <b>ACTIF</b></p><p>Couche cryptographique : <b>INTACTE</b></p><p>Lecture directe : <b>REFUSÉE</b></p></div>
<div class="mod full wait"><h4>DÉCRYPTAGE <small>MODULE COOPÉRATIF</small></h4><p><span class="st">EN ATTENTE DE DIRECTIVES</span></p><p>Le contenu de l'appareil est protégé. Aucune procédure d'accès n'est encore disponible.</p></div></div>`;
  let FLOW = 0;
  const allumer = async etat => {
    const flow = ++FLOW, scr = $('scr'), main = $('main'); main.replaceChildren();
    scr.classList.remove('off', 'off-anim'); void scr.offsetWidth; if (!reduit()) scr.classList.add('on-anim');
    await wait(reduit() ? 50 : 650); if (flow !== FLOW) return;
    const boot = document.createElement('div'); boot.className = 'boot'; main.append(boot);
    await ecrire(boot, ['N/TERM-07 // AUTOTEST', 'MÉMOIRE ...................... OK', 'CAPTEURS DE SIGNAL ............ OK', 'SCEAU DE PROTECTION ........... ACTIF', 'MODULE DE DÉCRYPTAGE .......... VERROUILLÉ'], flow);
    if (flow !== FLOW) return;
    await wait(reduit() ? 50 : 400);
    const m = document.createElement('div'); m.innerHTML = modules(); main.append(m.firstElementChild);
    const c = document.createElement('div'); c.innerHTML = '&gt; <span class="cur"></span>'; main.append(c);
  };

  /* ---------- ouverture / fermeture ---------- */
  let inertes = [], musiquePrec = '';
  const audio = on => {
    const A = window.DAUDIO; if (!A) return;
    if (window.P4MIX) A.enregistrer('p4_', 'audio/phase4/', window.P4MIX.sons);
    if (on && A.existe('p4_decryptage')) A.musique('p4_decryptage', 2500, 1, true);       // ambiance du décryptage, si fournie
    if (!on && A.existe('p4_decryptage')) A.musique('', 2500, 1, true);
  };
  const touche = e => { if (ouvert && e.key === 'Escape') { e.preventDefault(); fermer(); } };
  const ouvrir = async (etat = {}) => {
    if (ouvert) return; monter(); ouvert = true;
    inertes = [...document.body.children].filter(x => x !== host && !x.inert); inertes.forEach(x => { x.inert = true; });
    root.querySelector('.dev').classList.toggle('rfx', reduit());
    const ov = $('ov'); ov.style.display = ''; requestAnimationFrame(() => ov.classList.add('on'));
    t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(dessiner);
    document.addEventListener('keydown', touche, true);
    audio(true); $('pwr').focus({ preventScroll: true });
    allumer(etat);
  };
  const fermer = async () => {
    if (!ouvert) return; FLOW++;
    const scr = $('scr'); if (!reduit()) { scr.classList.remove('on-anim'); scr.classList.add('off-anim'); await wait(420); }
    $('ov').classList.remove('on'); audio(false); await wait(350);
    cancelAnimationFrame(raf); document.removeEventListener('keydown', touche, true);
    $('ov').style.display = 'none'; ouvert = false;
    inertes.forEach(x => { x.inert = false; }); inertes = [];
  };
  window.APPAREIL = { ouvrir, fermer, estOuvert: () => ouvert };
})();
