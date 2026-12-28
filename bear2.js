/* Bearly Bakes walking bear: hand-drawn 2D version of the logo bear */
(function(){
  if(window.bb3d) return;
  var INK = '#45252f', FUR = '#fffaf5', PINK = '#ff9fb6', BROWN = '#5a3320', BROWN2 = '#7d4c2d';
  var R = matchMedia('(prefers-reduced-motion: reduce)');
  var _st = window.setTimeout.bind(window), _ct = window.clearTimeout.bind(window), _si = window.setInterval.bind(window), _ci = window.clearInterval.bind(window), TT = new Set(), TI = new Set();
  function setTimeout(f, ms){ var id = _st(function(){ TT.delete(id); f(); }, ms); TT.add(id); return id; }
  function clearTimeout(id){ TT.delete(id); _ct(id); }
  function setInterval(f, ms){ var id = _si(f, ms); TI.add(id); return id; }
  function clearInterval(id){ TI.delete(id); _ci(id); }
  function killTimers(){ TT.forEach(_ct); TT.clear(); TI.forEach(_ci); TI.clear(); }
  var halted = false, NEVER = function(){ return new Promise(function(){}); };
  function animOff(){ return document.documentElement.classList.contains('noAnim'); }
  var on = true; try{ on = localStorage.getItem('bb-bear2') !== '0'; }catch(e){}

  var css = '#bb2Layer{position:fixed;left:0;right:0;bottom:0;height:250px;pointer-events:none;z-index:40;overflow:hidden}'
   + '@media(min-width:1280px){body.admin #bb2Layer{left:250px}}'
   + '@media(max-width:700px){#bb2Layer{height:190px}}'
   + '@media print{#bb2Layer{display:none}}'
   + '#bb2Layer .b2B{position:absolute;left:0;bottom:0;width:132px;height:156px;pointer-events:auto;cursor:pointer;will-change:transform;-webkit-tap-highlight-color:transparent}'
   + '@media(max-width:700px){#bb2Layer .b2B{width:96px;height:114px}}'
   + '#bb2Layer .b2B svg{width:100%;height:100%;overflow:visible;display:block}'
   + '#bb2Layer .b2G{position:absolute;left:0;bottom:0;will-change:transform}'
   + '#bb2Layer .b2G svg{display:block;width:100%;height:100%;overflow:visible}'
   + '#bb2Layer .b2P{position:absolute;left:0;top:0;will-change:transform;pointer-events:none}'
   + '#bb2Layer .b2Say{position:absolute;left:0;top:0;white-space:nowrap;background:#fffdf9;color:' + INK + ';border:2px solid ' + INK + ';border-radius:16px;padding:5px 11px;font:700 14px/1.2 Inter,system-ui,sans-serif;box-shadow:0 3px 0 -1px ' + INK + ';opacity:0;transition:opacity .2s;will-change:transform}'
   + '#bb2Layer .b2Say.in{opacity:1}'
   + '#bb2Layer .b2Say:after{content:"";position:absolute;left:50%;bottom:-7px;width:10px;height:10px;margin-left:-5px;background:#fffdf9;border-right:2px solid ' + INK + ';border-bottom:2px solid ' + INK + ';transform:rotate(45deg)}'
   + '@media(max-width:700px){#bb2Layer .b2Say{font-size:12px;padding:4px 9px}}'
   + '#bb2Layer .b2X{pointer-events:none;transform-origin:50% 92%}'
   + '#bb2Layer .b2Cof{position:absolute;left:0;bottom:0;will-change:transform;filter:drop-shadow(0 6px 6px rgba(0,0,0,.2))}#bb2Layer .b2Cof svg{width:100%;height:100%;display:block}'
   + '#bb2Layer .b2Slash{position:absolute;left:0;right:0;height:5px;margin-top:-2px;background:linear-gradient(90deg,transparent,#fff 20%,#ffb3d1 50%,#fff 80%,transparent);box-shadow:0 0 18px 6px rgba(255,120,180,.75);transform:scaleX(0);transition:transform .25s cubic-bezier(.2,.9,.2,1),opacity .6s;pointer-events:none}#bb2Layer .b2Slash.go{transform:scaleX(1)}#bb2Layer .b2Slash.out{opacity:0}'
   + '#bb2Layer .b2Cloud{position:absolute;left:0;top:0;width:72px;height:34px;border-radius:30px;background:#8e97a8;box-shadow:16px -10px 0 2px #8e97a8,-14px -6px 0 -2px #8e97a8;opacity:.92;pointer-events:none}'
   + '#bb2Dim{position:fixed;inset:0;background:radial-gradient(ellipse at 50% 100%,rgba(70,0,40,.35),rgba(12,0,10,.72));opacity:0;pointer-events:none;z-index:39;transition:opacity .7s}'
   + '#bb2Stash{position:fixed;inset:0;pointer-events:none;z-index:42}#bb2Stash .b2H{position:absolute;left:0;top:0;width:42px;height:44px;pointer-events:auto;cursor:grab;transition:transform .7s cubic-bezier(.3,1.3,.5,1),opacity .5s;filter:drop-shadow(0 4px 4px rgba(0,0,0,.2))}#bb2Stash .b2H svg{width:100%;height:100%;animation:b2wig 2.2s ease-in-out infinite}#bb2Stash .b2H.drag{transition:none;cursor:grabbing}#bb2Stash .b2H.drag svg{animation:none;transform:scale(1.2)}#bb2Stash .b2H.gone{opacity:0}#bb2Stash .b2H.back{transition:transform .6s cubic-bezier(.5,-0.3,.7,1);opacity:.9}'
   + '@keyframes b2wig{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg) translateY(-2px)}}'
   + '#bb2Layer .b2Ghost{opacity:.42;transition:opacity .38s;pointer-events:none!important}'
   + '#bb2Layer .b2Bolt{position:absolute;left:0;top:0;pointer-events:none;filter:drop-shadow(0 0 8px #c9a6ff)}'
   + '#bb2Bars{position:fixed;inset:0;pointer-events:none;z-index:39}#bb2Bars i{position:absolute;left:0;right:0;height:7vh;background:#0d0609;transform:scaleY(0);transform-origin:50% 100%;transition:transform .6s cubic-bezier(.3,.8,.3,1);will-change:transform}#bb2Bars i:first-child{display:none}#bb2Bars i:last-child{bottom:0}#bb2Bars.on i{transform:scaleY(1)}'
   + '#bb2Title{position:fixed;left:50%;top:30%;transform:translate(-50%,-50%) scale(.94);text-align:center;pointer-events:none;z-index:44;opacity:0;transition:opacity .45s,transform .6s;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.55),0 1px 0 rgba(0,0,0,.4);width:min(92vw,760px)}#bb2Title.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#bb2Title small{display:block;font:800 13px/1 Inter,system-ui,sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#ffd6e4;margin-bottom:10px}#bb2Title b{display:block;font:900 clamp(30px,5.4vw,64px)/1.02 Inter,system-ui,sans-serif;letter-spacing:-.02em}#bb2Title em{display:block;margin-top:10px;font:600 italic clamp(14px,1.6vw,19px)/1.3 Georgia,serif;color:#ffe8b0}#bb2Title.end{top:auto;bottom:9vh;transform:translate(-50%,0)}#bb2Title.end.on{transform:translate(-50%,0)}#bb2Title.end b{font-size:clamp(20px,3vw,34px)}'
   + '#bb2Skip{position:fixed;right:16px;bottom:calc(7vh + 12px);z-index:52;display:none;align-items:center;gap:6px;border:1.5px solid rgba(255,255,255,.55);background:rgba(20,8,14,.72);color:#fff;border-radius:999px;padding:8px 14px;font:700 13px system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(4px)}#bb2Skip.on{display:inline-flex}#bb2Skip:focus-visible{outline:3px solid #ff9fb6;outline-offset:2px}html.noAnim:not(.bb2Fading) #bb2Layer,html.noAnim #bb2Stash,html.noAnim:not(.bb2Fading) #bb2Bars,html.noAnim #bb2Title,html.noAnim:not(.bb2Fading) #bb2Dim,html.noAnim #bb2Flash,html.noAnim #bb2Skip{display:none!important}'
   + '#bb2Flash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:41;transition:opacity .35s}';
  var stEl = document.createElement('style'); stEl.textContent = css; document.head.appendChild(stEl);

  var layer = document.createElement('div'); layer.id = 'bb2Layer'; layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  var flash = document.createElement('div'); flash.id = 'bb2Flash'; document.body.appendChild(flash);

  /* ---------- the bear ---------- */
  var S = 'stroke="' + INK + '" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"';
  var svg = '<svg viewBox="0 0 160 190" aria-hidden="true"><defs>'
   + '<filter id="b2Sk" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter></defs>'
   + '<ellipse class="sh" cx="80" cy="181" rx="36" ry="6.5" fill="#6a3524" opacity=".14"/>'
   + '<g class="rot"><g class="all" filter="url(#b2Sk)" fill="' + FUR + '" ' + S + '>'
   + '<g class="feet"></g>'
   + '<g class="legL"><rect x="57" y="156" width="22" height="25" rx="11"/></g>'
   + '<g class="legR"><rect x="81" y="156" width="22" height="25" rx="11"/></g>'
   + '<g class="bod"><ellipse cx="80" cy="147" rx="33" ry="25"/>'
   + '</g>'
   + '<g class="head">'
   + '<g class="earL"></g><g class="earR"></g>'
   + '<image href="bb-head.png" x="22.9" y="23.2" width="114.1" height="120.5"/>'
   + '<g class="face" stroke="none">'
   + '<g class="eN"><g class="eyeL"><circle cx="64.9" cy="104.4" r="4.4" fill="' + INK + '"/></g><g class="eyeR"><circle cx="94.7" cy="104.4" r="4.4" fill="' + INK + '"/></g></g>'
   + '<path class="eH" d="M60 106q4.9-5.4 9.8 0M89.8 106q4.9-5.4 9.8 0" fill="none" ' + S + ' stroke-width="2.4"/>'
   + '<g class="eS"><circle cx="64.9" cy="104.4" r="6.2" fill="' + INK + '"/><circle cx="94.7" cy="104.4" r="6.2" fill="' + INK + '"/></g>'
   + '<g class="eM"><circle cx="64.9" cy="104.4" r="6" fill="#ffd34d" ' + S + ' stroke-width="2"/><path d="M62.4 104.4h5" fill="none" ' + S + ' stroke-width="1.6"/><circle cx="94.7" cy="104.4" r="6" fill="#ffd34d" ' + S + ' stroke-width="2"/><path d="M92.2 104.4h5" fill="none" ' + S + ' stroke-width="1.6"/></g>'
   + '<g class="eC"><path d="M59.5 104h10.5M89.5 104h10.5" fill="none" ' + S + ' stroke-width="2.6"/><path d="M62 107.5v10M67 107.5v6.5M92.2 107.5v10M97.2 107.5v6.5" fill="none" stroke="#7cc8f5" stroke-width="2.8" stroke-linecap="round"/></g>'
   + '<path class="eZ" d="M60 105h10M89.7 105h10" fill="none" ' + S + ' stroke-width="2.4"/>'
   + '<path class="eX" d="M61 100.5l7.6 7.6M68.6 100.5l-7.6 7.6M90.9 100.5l7.6 7.6M98.5 100.5l-7.6 7.6" fill="none" ' + S + ' stroke-width="2.3"/>'
   + '<path class="eL" d="M60.5 100.6l8.6 3.8-8.6 3.8M99.1 100.6l-8.6 3.8 8.6 3.8" fill="none" ' + S + ' stroke-width="2.3"/>'
   + '<image href="bb-nose.png" x="22.9" y="23.2" width="114.1" height="120.5"/>'
   + '<image class="mW" href="bb-mouth.png" x="22.9" y="23.2" width="114.1" height="120.5"/>'
   + '<g class="mO"><path d="M80.2 113.5v1.8" fill="none" ' + S + ' stroke-width="2.1"/><ellipse cx="80.2" cy="118.6" rx="3.1" ry="3.7" fill="' + INK + '"/></g>'
   + '<g class="mB"><path d="M80.2 113.5v1.5" fill="none" ' + S + ' stroke-width="2.1"/><path d="M74.8 115.8q5.4 7.6 10.8 0z" fill="' + INK + '" ' + S + ' stroke-width="1.8"/></g>'
   + '<path class="mF" d="M80.2 113.5v2.5M75.2 119.6q5-3 10 0" fill="none" ' + S + ' stroke-width="2.1"/>'
   + '</g>'
   + '<g class="hat"><image href="bb-hat.png" x="22.9" y="23.2" width="114.1" height="120.5"/></g></g>'
   + '<g class="armL"><rect x="42" y="130" width="18" height="30" rx="9"/><g class="hL" transform="translate(51 157)"></g></g>'
   + '<g class="armR"><rect x="100" y="130" width="18" height="30" rx="9"/><g class="hR" transform="translate(109 157)"></g></g>'
   + '<g class="top"></g>'
   + '</g></g></svg>';

  var bearEl = document.createElement('div'); bearEl.className = 'b2B'; bearEl.innerHTML = svg; bearEl.style.display = 'none';
  layer.appendChild(bearEl);
  var q = function(c){ return bearEl.querySelector('.' + c); };
  var P = {rot:q('rot'), all:q('all'), legL:q('legL'), legR:q('legR'), bod:q('bod'), armL:q('armL'), armR:q('armR'), head:q('head'),
    earL:q('earL'), earR:q('earR'), hat:q('hat'), eyeL:q('eyeL'), eyeR:q('eyeR'), face:q('face'), sh:q('sh'), hL:q('hL'), hR:q('hR'), top:q('top'), feet:q('feet')};
  var EYES = {n:q('eN'), h:q('eH'), s:q('eS'), z:q('eZ'), x:q('eX'), l:q('eL'), m:q('eM'), c:q('eC')};
  var MOUTH = {w:q('mW'), o:q('mO'), b:q('mB'), f:q('mF')};
  var blush = [];
  function setT(el, t){ if(el._t !== t){ el._t = t; el.setAttribute('transform', t); } }

  /* ---------- props ---------- */
  var BRW = '<g ' + S + ' stroke-width="2.6"><rect x="-17" y="-13" width="34" height="26" rx="6" fill="' + BROWN + '"/><path d="M-17-5q6-6 12-1t12-1t10 1v-1q0-6-6-6h-22q-6 0-6 6z" fill="' + BROWN2 + '" stroke="none"/><path d="M-9-7l4 2 3-3M5-8l3 3 5-2" fill="none" stroke="#b07c55" stroke-width="1.6"/></g>';
  var BRWFACE = '<circle cx="-6" cy="3" r="2" fill="#fff"/><circle cx="6" cy="3" r="2" fill="#fff"/><path d="M-3 8q3 2.5 6 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>';
  var BAG = '<g ' + S + ' stroke-width="2.6"><path d="M-8-15q8 4 16 0l-3 7h-10z" fill="#c9a26b"/><path d="M-5-8q-17 6-15 20q2 9 20 9t20-9q2-14-15-20z" fill="#d9b47a"/><circle cx="0" cy="5" r="6.5" fill="#ffd34d" stroke-width="2"/><path d="M-2.5 5h5" stroke-width="1.8"/><path d="M-4-16l-3-6 5 2 2-5 2 5 5-2-3 6" fill="#7fc49a" stroke-width="2"/></g>';
  var PHONE = '<g ' + S + ' stroke-width="2.4"><rect x="-8" y="-24" width="16" height="27" rx="3.5" fill="#f48fb1"/><rect x="-5" y="-21" width="10" height="17" rx="1.6" fill="#fff" stroke-width="1.6"/></g>';
  var BROOM = '<g ' + S + ' stroke-width="2.6"><path d="M0-40v52" stroke="#b07c55" stroke-width="4.5"/><path d="M-11 12h22l5 20h-32z" fill="#f2cf7a"/><path d="M-6 16l-2 15M0 16v15M6 16l2 15" fill="none" stroke-width="1.6"/></g>';
  var BALLOON = '<g ' + S + ' stroke-width="2.6"><path d="M0 0q-6-30 2-60" fill="none" stroke-width="1.6"/><path d="M2-62c-16-12-30 10-16 22l16 14 16-14c14-12 0-34-16-22z" fill="#ff8fab"/><path d="M-6-66q-6 2-6 8" fill="none" stroke="#fff" stroke-width="2.4"/></g>';
  var BOARD = '<g ' + S + ' stroke-width="2.6"><rect x="34" y="176" width="92" height="12" rx="6" fill="' + BROWN + '"/><path d="M40 178q20-4 40 0t40 0" fill="none" stroke="' + BROWN2 + '" stroke-width="2.6"/><circle cx="52" cy="192" r="6" fill="#f48fb1"/><circle cx="108" cy="192" r="6" fill="#f48fb1"/></g>';
  var PEEL = '<svg viewBox="-30 -20 60 30"><g ' + S + ' stroke-width="2.6"><path d="M-4 4q-18-2-22-16q12 6 22 4z" fill="#ffe27a"/><path d="M4 4q18-2 22-16q-12 6-22 4z" fill="#ffe27a"/><path d="M-8 4q8-14 16 0q-8 4-16 0z" fill="#ffd34d"/></g></svg>';
  var MONEYG = '<svg viewBox="-24 -26 48 50">' + BAG + '</svg>';
  var RUNBR = '<svg viewBox="-24 -24 48 48"><g class="rl"><path d="M-8 12v10M8 12v10" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/></g>' + BRW + BRWFACE + '</svg>';

  function prop(slot, html, tr){ var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); var money = html === BAG || html === PIGP || html === FAN; if(money && st && (st.sad || st.dead)) return g; g.innerHTML = html; if(tr) setT(g, tr); if(money){ g.setAttribute('data-steal', '1'); g.style.cursor = 'grab'; } slot.appendChild(g); return g; }
  function clearProps(){ [P.hL, P.hR, P.top, P.feet].forEach(function(s){ s.innerHTML = ''; }); }

  /* ---------- layer things: ground items, particles, bubbles ---------- */
  var W = 0, BW = 132, BH = 156, SC = 1;
  var LHc = 250;
  addEventListener('resize', function(){ if(busy) measure(); });
  function measure(){ LHc = layer.clientHeight || 250; W = layer.clientWidth || innerWidth; BW = bearEl.offsetWidth || 132; BH = bearEl.offsetHeight || 156; SC = BW / 160; }
  function ground(html, x, w, h){
    var d = document.createElement('div'); d.className = 'b2G'; d.innerHTML = html;
    d.style.width = w + 'px'; d.style.height = (h || w) + 'px'; layer.appendChild(d);
    var o = {el:d, x:x, y:0, w:w, h:h || w, r:0, s:1}; things.push(o);
    if(html === MONEYG){ d.style.pointerEvents = 'auto'; d.style.cursor = 'grab'; d.title = 'Steal it!'; d.addEventListener('pointerdown', function(e){ if(!busy || st.dead) return; e.preventDefault(); var r = d.getBoundingClientRect(); unground(o); hideMoney(r.left + r.width / 2, r.top + r.height / 2, e); makeSad(pick(['Hey! That was going to be mine!', 'Nooo, I saw it first!', 'My future money!'])); }); }
    return o;
  }
  var things = [], parts = [], bubbles = [];
  function unground(o){ var i = things.indexOf(o); if(i >= 0) things.splice(i, 1); o.el.remove(); }
  var FX = {
    broken: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M11 20.2C5 15 2 12 2 8a5 5 0 0 1 9.4-2.4L9.6 9.5l2.6 2.2-1.8 3z" fill="#ff8fab" stroke="' + INK + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 20.2C19 15 22 12 22 8a5 5 0 0 0-9.4-2.4l-1.2 3.9 2.6 2.2-1.6 3.4z" fill="#ff8fab" stroke="' + INK + '" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1a5 5 0 0 1 10 1c0 4-3 7-10 13z" fill="#ff8fab" stroke="' + INK + '" stroke-width="2"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 2l2.8 6.6 7.2.7-5.4 4.8 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.3l7.2-.7z" fill="#ffd34d" stroke="' + INK + '" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    coin: '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="9.5" fill="#ffd34d" stroke="' + INK + '" stroke-width="2"/><text x="12" y="16" text-anchor="middle" font-size="9" font-weight="700" font-family="Georgia,serif" fill="' + INK + '">Rs</text></svg>',
    crumb: '<svg viewBox="0 0 10 10" width="8" height="8"><rect x="1" y="1" width="8" height="8" rx="2" fill="' + BROWN + '"/></svg>',
    flour: '<svg viewBox="0 0 30 30" width="30" height="30"><circle cx="15" cy="15" r="13" fill="#fff" fill-opacity=".85" stroke="#e9d9cd" stroke-width="1.5"/><circle cx="9" cy="10" r="6" fill="#fff"/></svg>',
    note: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M9 17V5l10-2v12" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="6.5" cy="17.5" rx="3.5" ry="3" fill="#f48fb1" stroke="' + INK + '" stroke-width="2"/><ellipse cx="16.5" cy="15.5" rx="3.5" ry="3" fill="#f48fb1" stroke="' + INK + '" stroke-width="2"/></svg>',
    z: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 5h13L5 19h14" fill="none" stroke="' + INK + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 1v22M1 12h22M4 4l16 16M20 4L4 20" stroke="#ffc94d" stroke-width="2.6" stroke-linecap="round"/></svg>',
    dust: '<svg viewBox="0 0 20 20" width="16" height="16"><circle cx="10" cy="10" r="8" fill="#f3e4d8" stroke="#dcc5b5" stroke-width="1.4"/></svg>',
    cash: '<svg viewBox="0 0 34 20" width="30" height="18"><rect x="2" y="2" width="30" height="16" rx="2.5" fill="#a8dcb0" stroke="' + INK + '" stroke-width="2"/><circle cx="17" cy="10" r="4" fill="#e6f6e8" stroke="' + INK + '" stroke-width="1.5"/></svg>',
    tear: '<svg viewBox="0 0 12 16" width="9" height="12"><path d="M6 1q5 7 5 10a5 5 0 0 1-10 0q0-3 5-10z" fill="#8fd3ff" stroke="#4aa3d8" stroke-width="1.2"/></svg>',
    aura: '<svg viewBox="0 0 40 60" width="34" height="50"><defs><radialGradient id="b2a1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#ff5fa2" stop-opacity=".7"/><stop offset="1" stop-color="#ff5fa2" stop-opacity="0"/></radialGradient></defs><ellipse cx="20" cy="30" rx="18" ry="28" fill="url(#b2a1)"/></svg>',
    aura2: '<svg viewBox="0 0 40 60" width="34" height="50"><defs><radialGradient id="b2a2"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#8f6bff" stop-opacity=".7"/><stop offset="1" stop-color="#8f6bff" stop-opacity="0"/></radialGradient></defs><ellipse cx="20" cy="30" rx="18" ry="28" fill="url(#b2a2)"/></svg>',
    auraG: '<svg viewBox="0 0 40 60" width="34" height="50"><defs><radialGradient id="b2a3"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#ffc94d" stop-opacity=".75"/><stop offset="1" stop-color="#ffc94d" stop-opacity="0"/></radialGradient></defs><ellipse cx="20" cy="30" rx="18" ry="28" fill="url(#b2a3)"/></svg>',
    aura3: '<svg viewBox="0 0 40 60" width="34" height="50"><defs><radialGradient id="b2a4"><stop offset="0" stop-color="#e9d6ff" stop-opacity=".9"/><stop offset=".45" stop-color="#3a1250" stop-opacity=".7"/><stop offset="1" stop-color="#3a1250" stop-opacity="0"/></radialGradient></defs><ellipse cx="20" cy="30" rx="18" ry="28" fill="url(#b2a4)"/></svg>',
    speed: '<div style="width:90px;height:3px;border-radius:3px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.95),transparent)"></div>',
    rain: '<svg viewBox="0 0 6 12" width="5" height="10"><path d="M3 0v12" stroke="#6fb6e6" stroke-width="2.4" stroke-linecap="round"/></svg>',
    soul: '<div style="position:relative;width:46px;height:56px"><img src="bb-head.png" alt="" style="width:46px;opacity:.6;filter:grayscale(1) brightness(1.15)"><span style="position:absolute;left:9px;top:-7px;width:26px;height:8px;border:3px solid #ffd34d;border-radius:50%"></span></div>',
    bang: '<svg viewBox="0 0 24 34" width="20" height="28"><path d="M8 2h8l-2 20h-4z" fill="#ff6b8b" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="28" r="3.4" fill="#ff6b8b" stroke="' + INK + '" stroke-width="2"/></svg>'
  };
  function fx(kind, x, y, o){
    o = o || {};
    if(parts.length > 110){ var old = parts.shift(); old.el.remove(); }
    var d = document.createElement('div'); d.className = 'b2P'; d.innerHTML = FX[kind]; layer.appendChild(d);
    parts.push({el:d, x:x, y:y, vx:o.vx || 0, vy:o.vy || 0, g:o.g == null ? 0 : o.g, life:o.life || 1.4, max:o.life || 1.4, r:o.r || 0, vr:o.vr || 0, s:o.s || 1, grow:o.grow || 0, orbit:o.orbit, t:0, bounce:o.bounce, fl:o.fl});
  }
  function burst(kind, n, x, y, spd, o){ for(var i = 0; i < n; i++){ var a = Math.random() * Math.PI * 2, v = spd * (0.5 + Math.random() * 0.7); fx(kind, x, y, Object.assign({vx:Math.cos(a) * v, vy:Math.sin(a) * v + spd * 0.4, g:-spd * 1.6, vr:(Math.random() - .5) * 600}, o || {})); } }
  function say(text, ms, at, force){
    if(st && st.dead && !force) return;
    var d = document.createElement('div'); d.className = 'b2Say'; d.textContent = text; layer.appendChild(d);
    bubbles.forEach(function(b){ b.until = 0; });
    var b = {el:d, at:at, until:performance.now() + (ms || 1900)}; bubbles.push(b);
    requestAnimationFrame(function(){ d.classList.add('in'); });
  }

  /* ---------- animation state ---------- */
  var st, clock = 0, running = false, last = 0, busy = false, aborted = false, tmr = null, lastScene = '';
  function reset(){
    st = {x:-200, y:0, vy:0, air:false, face:1, faceTo:1, fs:1, gait:'idle', speed:0, v:0, target:null, res:null, phase:0, amp:0, freq:2,
      aL:null, aR:null, cL:-8, cR:8, tilt:0, tiltTo:0, nod:0, sq:0, rot:0, rotTo:0, eyes:'n', mouth:'w', blink:0, nextBlink:1.5, look:0, lookTo:0,
      hatY:0, hatVy:0, hatOff:false, wob:0, float:0, lift:0, liftTo:0, blushK:1, armFn:null, legFn:null, bodFn:null, sink:0, sinkTo:0, dead:false, sad:false, deadP:null};
  }
  reset();

  function lerp(a, b, k){ return a + (b - a) * k; }
  function damp(a, b, rate, dt){ return lerp(a, b, 1 - Math.exp(-rate * dt)); }
  var GAIT = {idle:[2, 0], walk:[8.5, 1], run:[17, 1.15], tiptoe:[5, 0.8], skate:[2, 0], hop:[9, 1], float:[3, 0], woozy:[6, 0.9]};

  function moveTo(x, gait, speed){
    if(halted) return NEVER();
    return new Promise(function(res){
      if(aborted){ res(); return; }
      var d = x > st.x ? 1 : -1; st.faceTo = d; st.lookTo = 0.8;
      st.gait = gait || 'walk'; st.speed = speed || 150; st.target = x; st.res = res;
    });
  }
  function wait(ms){ if(halted) return NEVER(); return new Promise(function(r){ setTimeout(r, aborted ? 0 : ms); }); }
  function jump(v){ if(st.dead) return; if(!st.air){ st.vy = v || 420; st.air = true; st.sq = -0.16; } }
  function face(e, m){ if(st.dead) return; if(e) st.eyes = e; if(m) st.mouth = m; }
  function turn(d){ st.faceTo = d; }

  function headPos(){
    var cx = st.x + (st.look * 6) * SC, top = st.y + st.lift + (st.sink) ;
    return [cx, LHc - (top + BH * 0.98)];
  }

  function frame(now){
    if(!running) return;
    var dt = Math.min(0.05, (now - last) / 1000 || 0) * TS; last = now; clock += dt;
    if(st.dead){ st.eyes = 'x'; st.mouth = 'o'; st.rotTo = st.deadRot; st.aL = 170; st.aR = -170; st.armFn = st.legFn = st.bodFn = null; st.target = null; st.wob = 0; st.sinkTo = 0; st.liftTo = 0; st.sad = false; }
    if(st.sad && !st.dead){ st.eyes = 'c'; st.mouth = 'f'; st.nod = damp(st.nod, 5, 4, dt); st.tiltTo = -4; st.tearT = (st.tearT || 0) - dt; if(st.tearT <= 0){ st.tearT = 0.11; var LHt = LHc, fsg = st.fs < 0 ? -1 : 1, ey = LHt - (st.y + st.lift + st.sink) - BH + 112 * SC; [-15, 15].forEach(function(o2){ fx('tear', st.x + (o2 + st.look * 5) * SC * fsg, ey, {vx:o2 * 3 + (Math.random() - .5) * 40, vy:60 + Math.random() * 60, g:-700, life:.9}); }); } }
    for(var pi = 0; pi < puppets.length; pi++) upP(puppets[pi], dt);
    upPall(dt);
    if(shakeT > 0) shakeT -= dt / TS; zoom = damp(zoom, zoomTo, 5, dt / TS); { var lt = ''; if(shakeT > 0) lt += 'translate(' + ((Math.random() - .5) * 12).toFixed(1) + 'px,' + ((Math.random() - .5) * 7).toFixed(1) + 'px) '; if(Math.abs(zoom - 1) > .002) lt += 'scale(' + zoom.toFixed(3) + ')'; if(layer._t !== lt){ layer._t = lt; layer.style.transform = lt; } }
    if(st.sad && thefts > 1 && !st.dead){ if(!cloud){ cloud = document.createElement('div'); cloud.className = 'b2Cloud'; layer.appendChild(cloud); } var chp = headPos(); cloud.style.transform = 'translate(' + (chp[0] - 36).toFixed(0) + 'px,' + (chp[1] - 46).toFixed(0) + 'px)'; if(Math.random() < dt * 14) fx('rain', chp[0] + (Math.random() - .5) * 56, chp[1] - 22, {vy:-260, g:-200, life:.5}); } else if(cloud){ cloud.remove(); cloud = null; }
    if(st.knock > 0){ st.knock -= dt; if(st.knock <= 0){ st.knock = 0; var ow = st.onWake; st.onWake = null; ow && ow(); } }
    var moving = st.target !== null && !(st.knock > 0);
    if(moving){
      var dist = Math.abs(st.target - st.x);
      var want = Math.min(st.speed * (st.sad ? 0.65 : 1), dist * 5 + 30);
      st.v = damp(st.v, want, 7, dt);
      var step = st.v * dt;
      if(step >= dist){ st.x = st.target; st.target = null; st.lookTo = 0; if(st.gait !== 'skate' && st.gait !== 'float') st.gait = 'idle'; var r = st.res; st.res = null; r && r(); }
      else st.x += step * (st.target > st.x ? 1 : -1);
    } else st.v = damp(st.v, 0, 8, dt);

    if(st.air){ st.vy -= 1500 * dt; st.y += st.vy * dt; if(st.y <= 0){ st.y = 0; st.vy = 0; st.air = false; st.sq = 0.22; burst('dust', 3, st.x, LHc - 8, 40, {life:.5, g:20}); } }
    st.sq = damp(st.sq, 0, 9, dt);

    var G = GAIT[st.gait] || GAIT.idle, ga = (moving || st.gait === 'hop') ? G[1] : 0;
    st.amp = damp(st.amp, ga, 8, dt); st.freq = damp(st.freq, G[0], 6, dt); st.phase += dt * st.freq;
    var A = st.amp, s = Math.sin(st.phase), c = Math.cos(st.phase), run = st.gait === 'run' ? 1 : 0, tip = st.gait === 'tiptoe' ? 1 : 0;

    // facing: squish through the turn
    st.fs = damp(st.fs, st.faceTo, 14, dt);
    var fsx = Math.abs(st.fs) < 0.25 ? 0.25 * (st.fs < 0 ? -1 : 1) : st.fs;

    // legs
    var lg = (22 + run * 14) * A, lL = s * lg, lR = -s * lg, lyL = Math.max(0, -s) * 7 * A, lyR = Math.max(0, s) * 7 * A;
    if(st.legFn){ var lf = st.legFn(clock); lL = lf[0]; lR = lf[1]; lyL = lf[2] || 0; lyR = lf[3] || 0; }
    setT(P.legL, 'translate(0 ' + (-lyL).toFixed(1) + ') rotate(' + lL.toFixed(1) + ' 68 160)');
    setT(P.legR, 'translate(0 ' + (-lyR).toFixed(1) + ') rotate(' + lR.toFixed(1) + ' 92 160)');

    // arms
    var swing = (20 + run * 26) * A, tL = -8 - 6 * A + s * swing, tR = 8 + 6 * A + s * swing;
    if(tip && A > 0.3){ tL = 150; tR = -150; }
    if(st.armFn){ var af = st.armFn(clock); if(af[0] != null) tL = af[0]; if(af[1] != null) tR = af[1]; }
    else { if(st.aL != null) tL = st.aL; if(st.aR != null) tR = st.aR; }
    var ak = 1 - Math.exp(-16 * dt); st.cL = lerp(st.cL, tL, ak); st.cR = lerp(st.cR, tR, ak);
    setT(P.armL, 'rotate(' + st.cL.toFixed(1) + ' 51 134)'); setT(P.armR, 'rotate(' + st.cR.toFixed(1) + ' 109 134)');

    // body bounce and squash
    var bob = Math.abs(s) * (6 + run * 5) * A + Math.sin(clock * 2.6) * 1.2 * (1 - A);
    var sq = st.sq + (st.air ? -Math.min(0.1, Math.abs(st.vy) * 0.00025) : 0) - Math.abs(c) * 0.035 * A;
    var bodx = 0; if(st.bodFn){ var bf = st.bodFn(clock); bob += bf[0] || 0; bodx = bf[1] || 0; st.tiltTo = bf[2] != null ? bf[2] : st.tiltTo; }
    setT(P.all, 'translate(' + bodx.toFixed(1) + ' ' + (-bob).toFixed(1) + ') translate(80 180) scale(' + (1 + sq * 0.55).toFixed(3) + ' ' + (1 - sq).toFixed(3) + ') translate(-80 -180)');
    setT(P.bod, 'translate(0 ' + (Math.sin(st.phase * 2 - 0.5) * 1.2 * A).toFixed(1) + ')');

    // head: tilt, lagging bob, look direction
    var sway = s * 4 * A * (1 - run * 0.3) + (st.wob ? Math.sin(clock * 7) * st.wob : 0);
    st.tilt = damp(st.tilt, st.tiltTo + sway, 9, dt);
    st.look = damp(st.look, st.lookTo, 8, dt);
    var hb = Math.sin(st.phase * 2 - 1) * 2.4 * A;
    setT(P.head, 'translate(' + (st.look * 4).toFixed(1) + ' ' + (hb + st.nod).toFixed(1) + ') rotate(' + st.tilt.toFixed(1) + ' 80 122)');
    setT(P.face, 'translate(' + (st.look * 5).toFixed(1) + ' 0)');
    var flop = Math.sin(st.phase * 2 - 1.5) * 10 * A + st.sq * 40 + (st.air ? st.vy * -0.015 : 0);
    setT(P.earL, 'rotate(' + (-flop).toFixed(1) + ' 48 68)'); setT(P.earR, 'rotate(' + flop.toFixed(1) + ' 112 68)');

    // hat: wobbles, can fly off
    if(st.hatOff){ st.hatVy -= 1300 * dt; st.hatY += st.hatVy * dt; if(st.hatY <= 0 && st.hatVy < 0){ st.hatY = 0; st.hatOff = false; st.hatVy = 0; st.sq = 0.08; } }
    var hw = Math.sin(st.phase - 1) * 5 * A + st.tilt * -0.4 + (st.hatOff ? st.hatY * 0.25 : 0);
    setT(P.hat, 'translate(0 ' + (-st.hatY - Math.max(0, st.sq) * 8).toFixed(1) + ') rotate(' + hw.toFixed(1) + ' 80 71)');

    // eyes and mouth
    st.nextBlink -= dt; if(st.nextBlink <= 0){ st.blink = 0.14; st.nextBlink = 1.8 + Math.random() * 2.6; }
    var bl = 1; if(st.blink > 0){ st.blink -= dt; bl = 0.1 + Math.abs(st.blink - 0.07) / 0.07 * 0.9; }
    if(st._e !== st.eyes){ st._e = st.eyes; for(var k in EYES) EYES[k].style.display = st.eyes === k ? '' : 'none'; }
    if(st._m !== st.mouth){ st._m = st.mouth; for(var m in MOUTH) MOUTH[m].style.display = st.mouth === m ? '' : 'none'; }
    if(st.eyes === 'n'){ setT(P.eyeL, 'translate(64.9 104.4) scale(1 ' + bl.toFixed(2) + ') translate(-64.9 -104.4)'); setT(P.eyeR, 'translate(94.7 104.4) scale(1 ' + bl.toFixed(2) + ') translate(-94.7 -104.4)'); }
    st.blushK = damp(st.blushK, 1, 2, dt);
    var bo = Math.min(1, 0.6 * st.blushK).toFixed(2); if(st._b !== bo){ st._b = bo; for(var b2 = 0; b2 < blush.length; b2++) blush[b2].setAttribute('opacity', bo); }

    // whole bear: lying down, tumbling
    st.rot = damp(st.rot, st.rotTo, 9, dt); st.lift = damp(st.lift, st.liftTo, 5, dt); st.sink = damp(st.sink, st.sinkTo, 7, dt);
    setT(P.rot, 'rotate(' + st.rot.toFixed(1) + ' 80 178)');
    var lean = (st.v / 400) * (st.faceTo) * (6 + run * 6);
    var py = st.y + st.lift + st.sink + Math.abs(Math.sin(st.rot * Math.PI / 180)) * 40 * SC;
    bearEl.style.transform = 'translate3d(' + (st.x - BW / 2).toFixed(2) + 'px,' + (-py).toFixed(2) + 'px,0) rotate(' + lean.toFixed(2) + 'deg) scaleX(' + fsx.toFixed(3) + ')';
    P.sh.setAttribute('opacity', (0.14 * Math.max(0, 1 - (st.y + st.lift) / 160)).toFixed(3));
    P.sh.setAttribute('transform', 'translate(0 ' + (py).toFixed(1) + ')');

    // ground things
    for(var i = 0; i < things.length; i++){ var o = things[i]; o.el.style.transform = 'translate(' + (o.x - o.w / 2).toFixed(1) + 'px,' + (-o.y).toFixed(1) + 'px) rotate(' + o.r.toFixed(1) + 'deg) scale(' + o.s.toFixed(3) + ')'; if(o.tick) o.tick(dt, o); }

    // particles
    var LH = LHc;
    for(var j = parts.length - 1; j >= 0; j--){
      var p = parts[j]; p.t += dt; p.life -= dt;
      if(p.orbit){ var hp0 = headPos(); var a = p.orbit.a + p.t * p.orbit.w; p.x = hp0[0] + Math.cos(a) * p.orbit.rx; p.y = hp0[1] + 40 * SC + Math.sin(a) * p.orbit.ry; }
      else { p.vy += p.g * dt; p.x += p.vx * dt + (p.fl ? Math.sin(p.t * 5 + p.r * .01) * 50 * dt : 0); p.y -= p.vy * dt; if(p.bounce && p.y > LH - 14){ p.y = LH - 14; p.vy = Math.abs(p.vy) * 0.45; p.vx *= 0.7; } }
      p.r += p.vr * dt; p.s += p.grow * dt;
      var fade = Math.min(1, p.life / 0.35);
      p.el.style.transform = 'translate3d(' + (p.x - 10).toFixed(1) + 'px,' + (p.y - 10).toFixed(1) + 'px,0) rotate(' + p.r.toFixed(1) + 'deg) scale(' + Math.max(0.05, p.s).toFixed(2) + ')';
      p.el.style.opacity = fade.toFixed(2);
      if(p.life <= 0){ p.el.remove(); parts.splice(j, 1); }
    }
    // bubbles
    var hp = headPos(), t = performance.now();
    for(var n = bubbles.length - 1; n >= 0; n--){
      var bb = bubbles[n]; if(!bb.w){ bb.w = bb.el.offsetWidth; bb.h = bb.el.offsetHeight; } var w = bb.w, ap = bb.at ? bb.at() : hp;
      var bx = Math.min(W - w / 2 - 6, Math.max(w / 2 + 6, ap[0]));
      bb.el.style.transform = 'translate(' + (bx - w / 2).toFixed(1) + 'px,' + (ap[1] - bb.h - 10).toFixed(1) + 'px)';
      if(t > bb.until){ bb.el.classList.remove('in'); (function(el){ setTimeout(function(){ el.remove(); }, 260); })(bb.el); bubbles.splice(n, 1); }
    }
    if(!busy && !parts.length && !bubbles.length){ running = false; return; }
    requestAnimationFrame(frame);
  }
  function startLoop(){ if(!running){ running = true; last = performance.now(); requestAnimationFrame(frame); } }

  /* ---------- lines ---------- */
  var isAdmin = function(){ return document.body.classList.contains('admin'); };
  function pick(a){ return a[Math.floor(Math.random() * a.length)]; }
  var EDGE = function(d){ return d > 0 ? W + BW : -BW; };
  function mid(){ return W * (0.28 + Math.random() * 0.44); }

  /* ---------- extra bears (coffin crew, duel rival, crowd) ---------- */
  var CLONE = svg.replace(/<defs>[\s\S]*?<\/defs>/, '');
  var puppets = [], pall = null;
  function puppet(sc){
    var el = document.createElement('div'); el.className = 'b2B b2X'; el.innerHTML = CLONE; layer.appendChild(el);
    sc = sc || 1; if(sc !== 1){ el.style.width = (BW * sc) + 'px'; el.style.height = (BH * sc) + 'px'; }
    var g = function(c){ return el.querySelector('.' + c); };
    var p = {el:el, sc:sc, x:-999, y:0, vy:0, air:false, dir:1, ph:Math.random() * 6, walk:0, aL:-8, aR:8, cL:-8, cR:8, rot:0, bob:0, tilt:0, eyes:'n', mouth:'w', tx:null, spd:150, res:null, armFn:null, bobFn:null,
      P:{legL:g('legL'), legR:g('legR'), armL:g('armL'), armR:g('armR'), all:g('all'), head:g('head'), hR:g('hR'), hL:g('hL'), top:g('top'), hat:g('hat'), sh:g('sh')},
      E:{n:g('eN'), h:g('eH'), s:g('eS'), z:g('eZ'), x:g('eX'), l:g('eL'), m:g('eM'), c:g('eC')}, M:{w:g('mW'), o:g('mO'), b:g('mB'), f:g('mF')}};
    puppets.push(p); return p;
  }
  function pMove(p, x, spd){ if(halted) return NEVER(); return new Promise(function(r){ p.tx = x; p.spd = spd || 150; p.res = r; p.dir = x > p.x ? 1 : -1; }); }
  function pJump(p, v){ if(!p.air){ p.vy = v || 420; p.air = true; } }
  function pHead(p){ return [p.x, LHc - (p.y + BH * p.sc * 0.98)]; }
  function upP(p, dt){
    if(p.tx != null){ var d = p.tx - p.x; p.v = damp(p.v || 0, Math.min(p.spd, Math.abs(d) * 6 + 40), 8, dt); var s1 = p.v * dt; if(Math.abs(d) <= s1){ p.x = p.tx; p.tx = null; p.walk = 0; var r = p.res; p.res = null; r && r(); } else { p.x += (d > 0 ? 1 : -1) * s1; p.walk = 1; } } else p.v = 0;
    p.amp = damp(p.amp || 0, p.walk ? 1 : 0, 9, dt); p.fs = damp(p.fs == null ? p.dir : p.fs, p.dir, 14, dt);
    if(p.air){ p.vy -= 1500 * dt; p.y += p.vy * dt; if(p.y <= 0){ p.y = 0; p.vy = 0; p.air = false; } }
    p.ph += dt * lerp(2.4, p.spd > 300 ? 16 : 9, p.amp);
    var s = Math.sin(p.ph), A = p.amp;
    setT(p.P.legL, 'rotate(' + (s * 24 * A).toFixed(1) + ' 68 160)'); setT(p.P.legR, 'rotate(' + (-s * 24 * A).toFixed(1) + ' 92 160)');
    var a = p.armFn ? p.armFn(clock) : [p.aL, p.aR]; var pk = 1 - Math.exp(-15 * dt); p.cL = lerp(p.cL, a[0], pk); p.cR = lerp(p.cR, a[1], pk);
    setT(p.P.armL, 'rotate(' + p.cL.toFixed(1) + ' 51 134)'); setT(p.P.armR, 'rotate(' + p.cR.toFixed(1) + ' 109 134)');
    var bob = Math.abs(s) * 6 * A + (p.bobFn ? p.bobFn(clock) : p.bob);
    setT(p.P.all, 'translate(0 ' + (-bob).toFixed(1) + ')'); setT(p.P.head, 'rotate(' + (p.tilt + s * 3 * A).toFixed(1) + ' 80 122)');
    if(p._e !== p.eyes){ p._e = p.eyes; for(var k in p.E) if(p.E[k]) p.E[k].style.display = p.eyes === k ? '' : 'none'; }
    if(p._m !== p.mouth){ p._m = p.mouth; for(var m in p.M) if(p.M[m]) p.M[m].style.display = p.mouth === m ? '' : 'none'; }
    var bw = BW * p.sc;
    var pfs = Math.abs(p.fs) < 0.25 ? 0.25 * (p.fs < 0 ? -1 : 1) : p.fs;
    p.el.style.transform = 'translate3d(' + (p.x - bw / 2).toFixed(2) + 'px,' + (-(p.y + Math.abs(Math.sin(p.rot * Math.PI / 180)) * 34 * SC * p.sc)).toFixed(2) + 'px,0) rotate(' + p.rot.toFixed(1) + 'deg) scaleX(' + pfs.toFixed(3) + ')';
  }
  function clearPuppets(){ puppets.forEach(function(p){ p.el.remove(); }); puppets = []; if(pall && pall.coffin) pall.coffin.remove(); pall = null; }
  function sleep(ms){ if(halted) return NEVER(); return new Promise(function(r){ setTimeout(r, ms); }); }
  var SUN = '<g stroke="none"><rect x="55" y="98" width="17" height="11" rx="4" fill="#1d1216"/><rect x="88" y="98" width="17" height="11" rx="4" fill="#1d1216"/><path d="M72 101.5h16" stroke="#1d1216" stroke-width="2.4"/><path d="M58 101l4-1.6" stroke="#fff" stroke-width="1.6" opacity=".7"/></g>';
  var SWORD = '<g ' + S + ' stroke-width="2"><path d="M-2.6-6v-62l2.6-7 2.6 7v62z" fill="none" stroke="#ff7ab0" stroke-width="7" opacity=".38"/><path d="M-2.6-6v-62l2.6-7 2.6 7v62z" fill="#eef3fa"/><path d="M0-70v62" stroke="#fff" stroke-width="1.1" opacity=".9"/><path d="M-10-5h20" stroke-width="4.5"/><rect x="-2.8" y="-4" width="5.6" height="14" rx="2" fill="#7a4a2c"/><circle cy="12" r="3" fill="#ffd34d"/></g>';
  var GLASS = '<g ' + S + ' stroke-width="2.4"><path d="M0 0v-20" stroke="#7a4a2c" stroke-width="4.5"/><circle cy="-31" r="11" fill="#d9f1ff" fill-opacity=".7"/><path d="M-5-35q3-3 7-2" fill="none" stroke="#fff" stroke-width="2"/></g>';
  var COFFIN = '<svg viewBox="0 0 220 56" preserveAspectRatio="none"><g stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"><path d="M10 28l18-22h150l32 22-32 22H28z" fill="#6b3d26"/><path d="M28 10h148l25 18-25 18H28L14 28z" fill="#86502f" stroke-width="2"/><path d="M42 28h120" stroke="#c9905d" stroke-width="2" opacity=".6"/></g><text x="104" y="35" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="20" fill="#f3d9a8">R.I.P.</text></svg>';
  var dim = document.createElement('div'); dim.id = 'bb2Dim'; document.body.appendChild(dim);
  function dimTo(v){ dim.style.opacity = String(v); }
  var shakeT = 0;
  function shake(ms){ shakeT = Math.max(shakeT, ms / 1000); }
  function slash(y){
    var d = document.createElement('div'); d.className = 'b2Slash'; d.style.top = y + 'px'; layer.appendChild(d);
    requestAnimationFrame(function(){ d.classList.add('go'); }); setTimeout(function(){ d.classList.add('out'); }, 450); setTimeout(function(){ d.remove(); }, 1200);
  }
  function flashAt(o){ flash.style.transition = 'none'; flash.style.opacity = String(o); requestAnimationFrame(function(){ flash.style.transition = 'opacity .35s'; flash.style.opacity = '0'; }); }

  /* ---------- stealing the bear's money ---------- */
  var stash = document.createElement('div'); stash.id = 'bb2Stash'; document.body.appendChild(stash);
  var hidden = [], thefts = 0, sadT = null, cloud = null;
  function placeH(o, x, y){ o.x = x; o.y = y; o.el.style.transform = 'translate(' + (x - 21).toFixed(0) + 'px,' + (y - 22).toFixed(0) + 'px)'; }
  function bearScreen(){ var r = layer.getBoundingClientRect(), hp = headPos(); return [r.left + hp[0], r.top + hp[1] + 40 * SC]; }
  function hideMoney(cx, cy, ev){
    var h = document.createElement('div'); h.className = 'b2H drag'; h.innerHTML = MONEYG; h.title = "The bear's money. Click it to give it back";
    stash.appendChild(h); var o = {el:h, x:cx, y:cy, t:Date.now()}; hidden.push(o); placeH(o, cx, cy);
    var moved = false, sx = ev ? ev.clientX : cx, sy = ev ? ev.clientY : cy;
    function mv(e){ if(Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) moved = true; placeH(o, e.clientX, e.clientY); }
    function up(){
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); h.classList.remove('drag');
      if(!moved){ var tx = 50 + Math.random() * (innerWidth - 100), ty = 90 + Math.random() * Math.max(60, innerHeight - 330); placeH(o, tx, ty); }
      setTimeout(function(){ h.addEventListener('click', function(e){ e.stopPropagation(); giveBack(o); }); }, 60);
      if(busy && !st.dead) setTimeout(function(){ say(pick(['Where did it go?!', 'Who hid my money?', 'Somebody give it back! *sniff*']), 1600); }, 500);
    }
    if(ev){ addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); } else up();
    setTimeout(function(){ if(hidden.indexOf(o) >= 0){ hidden.splice(hidden.indexOf(o), 1); h.classList.add('gone'); setTimeout(function(){ h.remove(); }, 600); } }, 90000);
  }
  function makeSad(line){
    if(st.dead) return;
    thefts++; st.sad = true; st.aL = st.aR = null; st.armFn = null; st.sq = 0.25;
    say(line || pick(['My money!!', 'Nooo! Who took it?', 'That was my brownie fund\u2026', 'Give it back! *sniff*', 'Not the money! Anything but the money!']), 1700);
    clearInterval(sadT); var k = 0;
    sadT = setInterval(function(){ if(!busy || !st.sad || st.dead){ clearInterval(sadT); return; } k++; st.lookTo = (k % 2 ? 1 : -1);
      if(k % 3 === 0) say(pick(['*sniff* Has anyone seen my money?', "I'll never financially recover from this", 'It was right here\u2026', 'Why does this always happen to me', thefts > 1 ? 'Not again\u2026 *sob*' : 'I just wanted to buy flour']), 1700); }, 1300);
  }
  function giveBack(o){
    var i = hidden.indexOf(o); if(i < 0) return; hidden.splice(i, 1);
    if(busy && !st.dead){
      var b = bearScreen(); o.el.classList.add('back'); placeH(o, b[0], b[1]); setTimeout(function(){ o.el.remove(); }, 700);
      setTimeout(function(){
        st.sad = false; thefts = 0; clearInterval(sadT); face('m', 'b'); st.sq = 0.3; hop(3); st.aL = 160; st.aR = -160; prop(P.top, BAG, 'translate(80 2) scale(1.2)');
        var hp = headPos(); for(var j = 0; j < 6; j++) fx('heart', hp[0] + (Math.random() - .5) * 70, hp[1] + 30, {vy:110 + Math.random() * 60, vx:(Math.random() - .5) * 80, life:1.4});
        burst('spark', 6, hp[0], hp[1] + 20, 130, {life:.6});
        say(pick(['You found it! Thank you!', 'My money! Best customer ever!', 'Yay! Brownies for everyone!', 'I knew you were one of the good ones']), 1800);
        setTimeout(function(){ if(!st.sad && st.eyes === 'm') face('h', 'w'); }, 1200);
      }, 650);
    } else { o.el.classList.add('gone'); setTimeout(function(){ o.el.remove(); }, 600); }
  }

  /* ---------- the bear can die ---------- */
  function die(){
    if(st.dead) return;
    st.sad = false; clearInterval(sadT);
    st.eyes = 'x'; st.mouth = 'o'; st.dead = true; st.knock = 9999; st.deadRot = (st.faceTo || 1) > 0 ? 92 : -92;
    st.target = null; if(st.res){ var r = st.res; st.res = null; r(); }
    st.sinkTo = 0; st.liftTo = 0; st.lift = 0; st.hatOff = true; st.hatY = 0; st.hatVy = 360; clearProps(); aborted = true;
    bubbles.forEach(function(b){ b.until = 0; }); say(pick(['X_X', 'Too\u2026 many\u2026 pokes\u2026', 'Tell my brownies\u2026 I loved them']), 1600, null, true);
    var hp = headPos(); burst('star', 6, hp[0], hp[1] + 40, 120, {life:.8});
    setTimeout(function(){ fx('soul', st.x - 20, LHc - 60 * SC, {vy:55, life:2.6, fl:1, vr:0}); }, 500);
    st.deadP = coffinParade();
  }
  async function coffinParade(){
    await sleep(1700);
    var dir = st.x > W / 2 ? 1 : -1, sp = BW * 0.6, crew = [0, 1, 2, 3].map(function(){ return puppet(); });
    var cof = document.createElement('div'); cof.className = 'b2Cof'; cof.innerHTML = COFFIN; layer.appendChild(cof);
    var cw = sp * 3 + BW * 0.9; cof.style.width = cw + 'px'; cof.style.height = (cw * 0.26) + 'px';
    pall = {x:dir > 0 ? -cw : W + cw, tx:null, spd:150, res:null, offs:[-1.5, -0.5, 0.5, 1.5].map(function(k){ return k * sp; }), crew:crew, coffin:cof, dance:0, lift:0};
    crew.forEach(function(p, i){ p.P.head.insertAdjacentHTML('beforeend', SUN); p.aL = 170; p.aR = -170; p.mouth = 'f'; p.dir = dir; p.ph = 0; });
    var notes = setInterval(function(){ if(!pall){ clearInterval(notes); return; } fx('note', pall.x + (Math.random() - .5) * cw, LHc - BH * 1.25, {vy:60, vx:(Math.random() - .5) * 40, life:1.6, vr:(Math.random() - .5) * 120}); }, 260);
    await new Promise(function(r){ pall.tx = st.x; pall.res = r; });
    pall.lift = -16; await sleep(500);
    burst('dust', 10, st.x, LHc - 20, 120, {life:.7, g:30}); bearEl.style.visibility = 'hidden'; P.sh.style.display = 'none';
    pall.lift = 0; await sleep(400);
    say(pick(['He was a good bear', 'Gone too soon', 'He just wanted brownies', 'Pour one out for him']), 1700, function(){ return pHead(crew[0]); }, true);
    pall.dance = 1; await sleep(2600);
    await new Promise(function(r){ pall.tx = dir > 0 ? W + cw : -cw; pall.res = r; });
    clearInterval(notes); bearEl.style.visibility = ''; P.sh.style.display = '';
  }
  function upPall(dt){
    if(!pall) return;
    if(pall.tx != null){ var d = pall.tx - pall.x, s1 = pall.spd * dt; if(Math.abs(d) <= s1){ pall.x = pall.tx; pall.tx = null; var r = pall.res; pall.res = null; r && r(); } else pall.x += (d > 0 ? 1 : -1) * s1; }
    var walking = pall.tx != null, beat = Math.sin(clock * 7.5);
    pall.crew.forEach(function(p, i){
      p.x = pall.x + pall.offs[i] + (pall.dance && !walking ? Math.sin(clock * 3.75) * 18 : 0);
      p.walk = walking ? 1 : 0;
      p.bob = pall.dance ? Math.abs(beat) * 12 : 0;
      p.tilt = pall.dance ? beat * 8 : 0;
      p.aL = pall.dance ? 160 + beat * 10 : 170; p.aR = pall.dance ? -160 + beat * 10 : -170;
    });
    var c = pall.coffin, cw = c.offsetWidth, ch = c.offsetHeight, top = BH * 0.98 + (pall.dance ? Math.abs(beat) * 12 : 0) + pall.lift + 2;
    c.style.transform = 'translate(' + (pall.x - cw / 2 + (pall.dance && !walking ? Math.sin(clock * 3.75) * 18 : 0)).toFixed(1) + 'px,' + (-(top)).toFixed(1) + 'px) rotate(' + (pall.dance ? beat * 3 : 0).toFixed(1) + 'deg)';
  }

  /* ---------- cinema: time scale, zoom, afterimages, lightning, title cards ---------- */
  var TS = 1, zoom = 1, zoomTo = 1;
  function zoomAt(z, x, y){ zoomTo = z; if(x != null) layer.style.transformOrigin = x.toFixed(0) + 'px ' + y.toFixed(0) + 'px'; }
  function ghost(el){ if(!el || el.style.display === 'none') return; var c = el.cloneNode(true); c.classList.add('b2Ghost'); layer.appendChild(c); requestAnimationFrame(function(){ c.style.opacity = '0'; }); setTimeout(function(){ c.remove(); }, 420); }
  function bolt(x, y){
    var LH = LHc, pts = [], n = 7; for(var i = 0; i <= n; i++) pts.push((x + (i && i < n ? (Math.random() - .5) * 60 : 0)).toFixed(0) + ',' + (i / n * y).toFixed(0));
    var d = document.createElement('div'); d.className = 'b2Bolt'; d.innerHTML = '<svg width="' + W + '" height="' + LH + '"><polyline points="' + pts.join(' ') + '" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><polyline points="' + pts.join(' ') + '" fill="none" stroke="#c9a6ff" stroke-width="10" opacity=".45" stroke-linejoin="round"/></svg>';
    layer.appendChild(d); setTimeout(function(){ d.remove(); }, 230);
  }
  var bars = document.createElement('div'); bars.id = 'bb2Bars'; bars.innerHTML = '<i></i><i></i>'; document.body.appendChild(bars);
  var ttl = document.createElement('div'); ttl.id = 'bb2Title'; document.body.appendChild(ttl);
  async function titleCard(n, name, sub){
    bars.classList.add('on'); ttl.innerHTML = '<small>' + (n ? 'Episode ' + n + ' of ' + EPS.length : 'Bearly Bakes presents') + '</small><b></b><em></em>';
    ttl.querySelector('b').textContent = name; ttl.querySelector('em').textContent = sub || 'The Great Brownie Heist';
    dimTo(.62); ttl.classList.add('on'); await wait(2400); ttl.classList.remove('on'); dimTo(0); await wait(350);
  }
  async function endCard(txt, next){
    ttl.innerHTML = '<small></small><b></b><em></em>'; ttl.querySelector('small').textContent = 'To be continued\u2026'; ttl.querySelector('b').textContent = txt; ttl.querySelector('em').textContent = next ? 'Next time: ' + next : '';
    dimTo(.62); ttl.classList.add('on', 'end'); await wait(2800); ttl.classList.remove('on'); dimTo(0); await wait(400); ttl.classList.remove('end'); bars.classList.remove('on');
  }

  /* ---------- the cast ---------- */
  var ACC = {
    baron: {back:'<path d="M48 126q-16 30-12 56h88q4-26-12-56q-32 10-64 0z" fill="#5b2a7a" stroke="' + INK + '" stroke-width="2.6"/><path d="M52 132q28 8 56 0" fill="none" stroke="#c9a6ff" stroke-width="2"/>',
      head:'<g stroke="' + INK + '"><circle cx="94.7" cy="104.4" r="8.2" fill="none" stroke="#d4a52a" stroke-width="2.4"/><path d="M102.5 108q7 10 3 24" fill="none" stroke="#d4a52a" stroke-width="1.4"/><path d="M80.2 112.5q-6-4-12-1q-6 4-10-1q1 8 10 7q8-1 12-5q4 4 12 5q9 1 10-7q-4 5-10 1q-6-3-12 1z" fill="#2b1a20" stroke-width="1.2"/><path d="M58 92l9 4M102 92l-9 4" stroke-width="3" stroke-linecap="round"/></g>'},
    fudge: {head:'<g stroke="' + INK + '" stroke-width="2.3"><path d="M50 116q-6 30 30 36q36-6 30-36q-7 7-15 5q-7 8-15 3q-8 5-15-3q-8 2-15-5z" fill="#fffdf9"/><path d="M80.2 113.5v3" fill="none"/><circle cx="64.9" cy="104.4" r="8" fill="#e8f6ff" fill-opacity=".35"/><circle cx="94.7" cy="104.4" r="8" fill="#e8f6ff" fill-opacity=".35"/><path d="M72.9 104h13.8" fill="none"/><path d="M57 92q8-5 15-1M88 91q7-4 15 1" fill="none" stroke-width="3" stroke-linecap="round" stroke="#d8d0c8"/></g>'},
    ronin: {head:'<g stroke="' + INK + '" stroke-width="2"><path d="M33 80q47-14 94 0v9q-47-12-94 0z" fill="#d62c4a"/><path d="M125 82q16 2 26-8M125 85q14 12 28 9" fill="none" stroke="#d62c4a" stroke-width="5" stroke-linecap="round"/><path d="M90 95l10 15" stroke="#b03a4a" stroke-width="1.8"/></g>'},
    sprinkles: {head:'<g transform="translate(104 34)" stroke="' + INK + '" stroke-width="2"><path d="M0 0l-13-9v18zM0 0l13-9v18z" fill="#ff8fab"/><circle r="3.8" fill="#ff5f8f" stroke-width="1.6"/></g>'}
  };
  var NAMEOF = {baron:'Baron Crumble', fudge:'Grandpa Fudge', ronin:'The Ronin', sprinkles:'Sprinkles'};
  function cast(k, sc){ var p = puppet(sc || (k === 'sprinkles' ? .62 : k === 'baron' ? 1.08 : 1)); var a = ACC[k]; if(a.back) p.P.all.insertAdjacentHTML('afterbegin', a.back); if(a.head) p.P.head.insertAdjacentHTML('beforeend', a.head); p.who = k; if(k === 'baron'){ p.eyes = 'l'; p.mouth = 'b'; } if(k === 'fudge'){ p.eyes = 'z'; } return p; }
  function line(p, txt, ms){ if(p === 'B') say('Bearly: ' + txt, ms || 1900); else say(NAMEOF[p.who] + ': ' + txt, ms || 1900, function(){ return pHead(p); }); return wait(ms || 1900); }
  function hold(p, html, tr){ p.P.hR.innerHTML = tr ? '<g transform="' + tr + '">' + html + '</g>' : html; }
  var GOLDSWORD = SWORD.replace(/#ff7ab0/g, '#ffd34d');
  var BIGSWORD = '<g transform="scale(1.45)">' + SWORD.replace(/#ff7ab0/g, '#9a5cff').replace('#eef3fa', '#3a2a44') + '</g>';
  function edgeIn(d){ return d > 0 ? W + BW : -BW; }

  /* ---------- the coolest sword fight ---------- */
  async function epicDuel(op, o){
    o = o || {};
    var aura = setInterval(function(){ if(aborted){ clearInterval(aura); return; } [st.x, op.x].forEach(function(x, i){ fx(i ? (o.opAura || 'aura2') : (st.hero ? 'auraG' : 'aura'), x + (Math.random() < .5 ? -1 : 1) * (30 + Math.random() * 30) * SC, LHc - 10, {vy:170 + Math.random() * 140, life:.75, grow:.8, s:.45, vr:(Math.random() - .5) * 60}); }); }, 60);
    var ghostT = null; function trails(on){ clearInterval(ghostT); if(on) ghostT = setInterval(function(){ ghost(bearEl); ghost(op.el); }, 45); }
    function speedLines(dir){ for(var i = 0; i < 6; i++) fx('speed', (dir > 0 ? 0 : W) , LHc - (30 + Math.random() * 120) * SC, {vx:dir * (1600 + Math.random() * 600), life:.35}); }
    dimTo(.6); shake(900); st.armFn = function(t){ return [-30, -150 + Math.sin(t * 30) * 6]; }; op.armFn = st.armFn;
    await wait(900);
    async function clash(kind){
      var mx = (st.x + op.x) / 2;
      st.armFn = function(){ return [-30, -100]; }; op.armFn = st.armFn;
      if(kind === 'air'){ jump(680); pJump(op, 680); trails(true); await wait(340); }
      else { trails(true); speedLines(1); speedLines(-1); await Promise.all([moveTo(mx - 34 * SC, 'run', 1100), pMove(op, mx + 34 * SC, 1100)]); }
      trails(false);
      var y = LHc - (st.y + 95 * SC);
      flashAt(kind === 'big' ? .8 : .5); shake(kind === 'big' ? 600 : 320); burst('spark', kind === 'big' ? 26 : 16, mx, y, 300, {life:.6, g:0}); fx('bang', mx, y - 30, {vy:60, life:.7});
      if(kind !== 'ground' || Math.random() < .5) bolt(mx + (Math.random() - .5) * 40, y);
      say(pick(['CLANG!', 'SHING!', 'KA-CHANG!', 'SKREEE!']), 650, function(){ return [mx, y - 10]; });
      st.armFn = function(t){ return [-30, -40 + Math.sin(t * 22) * 55]; }; op.armFn = st.armFn;
      if(kind === 'air'){ await wait(750); burst('dust', 10, st.x, LHc - 8, 120, {life:.7, g:30}); burst('dust', 10, op.x, LHc - 8, 120, {life:.7, g:30}); shake(250); }
      else { await wait(150); await Promise.all([moveTo(mx - 160 * SC, 'run', 650), pMove(op, mx + 160 * SC, 650)]); turn(1); op.dir = -1; }
    }
    for(var i = 0; i < 2 && !aborted; i++) await clash('ground');
    if(o.mid) await o.mid();
    await clash('air');
    // flurry: blades blur, sparks everywhere
    var mx = (st.x + op.x) / 2; await Promise.all([moveTo(mx - 40 * SC, 'run', 900), pMove(op, mx + 40 * SC, 900)]);
    st.armFn = function(t){ return [-30, -60 + Math.sin(t * 46) * 70]; }; op.armFn = function(t){ return [-30, -60 + Math.cos(t * 46) * 70]; };
    var fl = setInterval(function(){ if(aborted){ clearInterval(fl); return; } burst('spark', 3, mx, LHc - (95 + Math.random() * 40) * SC, 220, {life:.4, g:0}); shake(120); if(Math.random() < .25) bolt(mx + (Math.random() - .5) * 80, LHc - 100 * SC); }, 80);
    say('CLANG CLANG CLANG CLANG!', 1300, function(){ return [mx, LHc - 150 * SC]; }); await wait(1500); clearInterval(fl);
    await Promise.all([moveTo(mx - 180 * SC, 'run', 700), pMove(op, mx + 180 * SC, 700)]); turn(1); op.dir = -1;
    // slow-motion standoff
    st.armFn = function(){ return [-30, -30]; }; op.armFn = st.armFn; clearInterval(aura);
    if(o.beforeFinal) await o.beforeFinal();
    dimTo(.8); zoomAt(1.18, (st.x + op.x) / 2, LHc - 80 * SC); TS = .3;
    await line(o.finalSpeaker || 'B', o.finalLine || 'This ends now.', 1500);
    TS = 1; zoomAt(1); var a = st.x, b = op.x; trails(true); speedLines(1);
    slash(LHc - 95 * SC); flashAt(.9); shake(600);
    st.x = b + 80 * SC; op.x = a - 80 * SC; st.armFn = function(){ return [-20, 60]; }; op.armFn = function(){ return [-20, 60]; };
    await wait(120); trails(false); await wait(1300);
    dimTo(.3);
    if(o.finale === 'draw'){
      op.armFn = null; op.aL = 40; op.aR = -40; op.tilt = 10; turn(-1); op.dir = 1;
      return;
    }
    op.P.hat.style.transition = 'transform 1s cubic-bezier(.5,0,.8,.6)'; op.P.hat.style.transformBox = 'fill-box'; op.P.hat.style.transformOrigin = '50% 50%'; op.P.hat.style.transform = 'translate(-18px,92px) rotate(-70deg)';
    op.eyes = 'x'; op.mouth = 'o'; await wait(900);
    op.el.style.transformOrigin = '50% 92%'; op.rot = 84; burst('dust', 10, op.x, LHc - 10, 100, {life:.6, g:30}); shake(300);
    for(var c = 0; c < 14; c++) cash(op.x, LHc - 50 * SC, {vy:240 + Math.random() * 220, vx:(Math.random() - .5) * 300, life:2.4});
    st.armFn = null; turn(-1);
  }

  /* ---------- the episodes ---------- */
  var EPS = [
    {name:'The Brownie Fund', next:'The Mentor', run:async function(){
      var sp = cast('sprinkles'); sp.x = -BW * 2; st.x = -BW;
      st.aL = 160; st.aR = -160; prop(P.top, BAG, 'translate(80 2) scale(1.2)'); face('h', 'b');
      sp.bobFn = function(t){ return Math.abs(Math.sin(t * 9)) * 10; };
      await Promise.all([moveTo(W * .42, 'walk', 170), pMove(sp, W * .28, 170)]); turn(1); sp.dir = 1;
      await line('B', 'Our brownie fund is finally full!');
      sp.eyes = 'm'; await line(sp, 'We can buy ALL the chocolate!', 1700); sp.eyes = 'h';
      var bn = cast('baron'); bn.x = W + BW; bn.dir = -1; dimTo(.35);
      await pMove(bn, W * .72, 90); await line(bn, 'Mwahaha! Nice money you have there\u2026', 2000);
      face('s', 'o'); sp.eyes = 's'; sp.mouth = 'o';
      await pMove(bn, st.x + 60 * SC, 700); P.top.innerHTML = ''; st.aL = st.aR = null; hold(bn, BAG, 'translate(0 10)'); bn.aR = -60;
      for(var c = 0; c < 8; c++) cash(st.x, LHc - 140 * SC, {vy:200 + Math.random() * 150, vx:(Math.random() - .5) * 240});
      await line(bn, 'This will fund my evil cookie empire!', 1700);
      pMove(bn, W + BW * 2, 520); st.sad = true; dimTo(0);
      await line('B', 'Nooo! Our brownie fund!', 1800);
      sp.eyes = 'l'; sp.mouth = 'f'; await line(sp, "Don't cry, Bearly. We'll get it back!", 2000);
      await Promise.all([moveTo(edgeIn(-1), 'woozy', 190), pMove(sp, edgeIn(-1) - BW, 200)]);
    }},
    {name:'The Mentor', next:'The Chase', run:async function(){
      st.x = -BW; st.sad = true;
      var fu = cast('fudge'); fu.x = W + BW; fu.dir = -1; hold(fu, '<path d="M0-4v40" stroke="#7a4a2c" stroke-width="5" stroke-linecap="round"/><path d="M0-4q-10-8-12 4" fill="none" stroke="#7a4a2c" stroke-width="5" stroke-linecap="round"/>');
      fu.bobFn = function(t){ return Math.abs(Math.sin(t * 3)) * 3; };
      await Promise.all([moveTo(W * .38, 'walk', 150), pMove(fu, W * .62, 80)]); turn(1); fu.dir = -1;
      await line(fu, 'Why the long face, young baker?', 2000);
      await line('B', 'Baron Crumble stole our brownie fund\u2026 *sniff*', 2100);
      fu.eyes = 'n'; await line(fu, 'Then you must learn the Way of the Whisk.', 2100);
      st.sad = false; face('s', 'o'); fu.aR = -150; await wait(500); prop(P.hR, GOLDSWORD); flashAt(.5); burst('spark', 10, st.x, LHc - 120 * SC, 160, {life:.7}); fu.aR = 8;
      await line('B', 'A golden whisk-sword?!', 1600);
      say('* training montage *', 1500, function(){ return [W / 2, LHc - 200 * SC]; });
      st.armFn = function(t){ return [-30, -100 + Math.sin(t * 16) * 70]; }; await wait(1200);
      st.armFn = null; st.rotTo = 90; face('x', 'f'); await wait(700); st.rotTo = 0; jump(320); face('l', 'f'); await wait(500);
      await line(fu, 'Again.', 900);
      var br = ground('<svg viewBox="-20 -16 40 32">' + BRW + '</svg>', st.x + 40 * SC, 40, 32); br.y = 260 * SC; var vy = 0;
      br.tick = function(dt, o2){ vy -= 900 * dt; o2.y = Math.max(110 * SC, o2.y + vy * dt); o2.r += 200 * dt; };
      await wait(550); st.armFn = function(){ return [-30, 60]; }; slash(LHc - 120 * SC); flashAt(.4);
      unground(br); burst('crumb', 14, st.x + 40 * SC, LHc - 120 * SC, 200, {g:-500, life:1, bounce:true}); burst('spark', 6, st.x + 40 * SC, LHc - 120 * SC, 140, {life:.5});
      st.armFn = null; face('h', 'b'); hop(2);
      fu.eyes = 'h'; await line(fu, 'Good. Very good. You are ready.', 1900);
      await Promise.all([moveTo(edgeIn(1), 'run', 380), wait(600).then(function(){ return pMove(fu, edgeIn(1) + BW, 90); })]);
    }},
    {name:'The Chase', next:'The Guardian', run:async function(){
      var bn = cast('baron'), sp = cast('sprinkles'); bn.x = -BW; st.x = -BW * 3; sp.x = -BW * 4.5; hold(bn, BAG, 'translate(0 10)'); bn.aR = -60;
      var g = pMove(bn, W * .6, 300); prop(P.hR, GOLDSWORD); await wait(500);
      moveTo(W * .3, 'run', 330); pMove(sp, W * .16, 300); await g;
      bn.dir = -1; await line(bn, 'You again? Have some coins, fools!', 1500);
      for(var c = 0; c < 12; c++) fx('coin', bn.x, LHc - 90 * SC, {vx:-(120 + Math.random() * 260), vy:140 + Math.random() * 160, g:-700, life:2.6, vr:400, bounce:true});
      await wait(400); sp.eyes = 'm'; sp.mouth = 'b'; await line(sp, 'Shiny!!', 900); sp.bobFn = function(t){ return Math.abs(Math.sin(t * 14)) * 8; };
      face('l', 'f'); await line('B', 'Sprinkles, focus!', 1200);
      bn.el.querySelector('.feet').innerHTML = BOARD; bn.y = 18; await line(bn, 'Catch me at my lair, if you dare! Mwahaha!', 1700);
      pMove(bn, W + BW * 2, 520); var tr = setInterval(function(){ ghost(bn.el); }, 60);
      await moveTo(W * .7, 'run', 520); clearInterval(tr);
      jump(300); await line('B', 'To the lair!', 1200);
      sp.eyes = 'h'; await Promise.all([moveTo(edgeIn(1), 'run', 420), pMove(sp, edgeIn(1) + BW, 380)]);
    }},
    {name:'The Guardian', next:'The Final Battle', run:async function(){
      var rn = cast('ronin'); rn.x = W * .64; rn.dir = -1; rn.eyes = 'z'; rn.mouth = 'f'; hold(rn, SWORD); rn.armFn = function(){ return [-40, 40]; };
      st.x = -BW; prop(P.hR, GOLDSWORD); dimTo(.3);
      await moveTo(W * .3, 'walk', 160); turn(1);
      await line(rn, "None shall pass to the Baron's lair.", 2000);
      await line('B', 'I just want my brownie money back.', 1900);
      rn.eyes = 'l'; await line(rn, 'Then let your blade speak for you.', 1900);
      face('l', 'f'); rn.armFn = null;
      await epicDuel(rn, {finale:'draw', opAura:'aura2', finalSpeaker:rn, finalLine:'Show me your heart.'});
      await wait(400); rn.eyes = 'n'; rn.mouth = 'w'; await line(rn, 'Your heart is pure, little baker\u2026 I will fight beside you.', 2400);
      face('h', 'b'); turn(1); await line('B', 'Welcome to the team!', 1500); dimTo(0);
      await Promise.all([moveTo(edgeIn(1), 'run', 400), pMove(rn, edgeIn(1) + BW, 380)]);
    }},
    {name:'The Final Battle', next:'The Twist', run:async function(){
      var bn = cast('baron'), fu = cast('fudge', .8), sp = cast('sprinkles'), rn = cast('ronin', .85);
      bn.x = W * .7; bn.dir = -1; hold(bn, BIGSWORD); bn.armFn = function(t){ return [-40, -150 + Math.sin(t * 3) * 6]; };
      var bag = ground(MONEYG, W * .86, 46, 48);
      fu.x = -BW; sp.x = -BW * 1.6; rn.x = -BW * 2.3; st.x = -BW; prop(P.hR, GOLDSWORD); dimTo(.45);
      await Promise.all([moveTo(W * .32, 'walk', 170), pMove(rn, W * .17, 170), pMove(sp, W * .1, 170), pMove(fu, W * .04, 140)]);
      [rn, sp, fu].forEach(function(p){ p.dir = 1; }); turn(1);
      await line(bn, 'You will never take my cookie empire!', 2000);
      await line('B', 'For the brownies!', 1300);
      sp.armFn = function(t){ return [150 + Math.sin(t * 12) * 20, -150 - Math.sin(t * 12) * 20]; }; sp.eyes = 's';
      bn.armFn = null; face('l', 'f');
      await epicDuel(bn, {finale:'win', opAura:'aura3',
        mid:async function(){ await line(fu, 'Remember, young baker\u2026 heart!', 1500); },
        beforeFinal:async function(){ st.hero = 1; flashAt(.6); burst('spark', 16, st.x, LHc - 100 * SC, 200, {life:.8, g:0}); await line('B', 'The Way of the Whisk!', 1300); },
        finalLine:'This is for every brownie you ever stole!'});
      st.hero = 0; dimTo(0); unground(bag);
      [sp, rn, fu].forEach(function(p){ p.eyes = 'h'; p.mouth = 'b'; p.armFn = function(t){ return [150 + Math.sin(t * 14) * 25, -150 - Math.sin(t * 14) * 25]; }; p.bobFn = function(t){ return Math.abs(Math.sin(t * 9)) * 12; }; });
      rain(2600, 90); st.aL = 160; st.aR = -160; P.hR.innerHTML = ''; prop(P.top, BAG, 'translate(80 2) scale(1.2)'); face('m', 'b'); hop(3);
      await line('B', 'Our brownie fund is BACK!', 2000);
      await line(bn, 'Ugh\u2026 *sniff*\u2026', 1300);
      await Promise.all([moveTo(edgeIn(-1), 'walk', 200), pMove(sp, edgeIn(-1), 220), pMove(rn, edgeIn(-1), 220), pMove(fu, edgeIn(-1), 160)]);
    }},
    {name:'The Twist', next:null, run:async function(){
      var bn = cast('baron'); bn.x = W * .62; bn.dir = -1; bn.eyes = 'c'; bn.mouth = 'f'; bn.tilt = -8;
      var tearT = setInterval(function(){ var h = pHead(bn); fx('tear', h[0] - 12 * SC, h[1] + 100 * SC, {vy:40, vx:-30, g:-700, life:.8}); fx('tear', h[0] + 12 * SC, h[1] + 100 * SC, {vy:40, vx:30, g:-700, life:.8}); }, 140);
      st.x = -BW; prop(P.hR, BRW, 'translate(-6 4) scale(.9)'); await moveTo(W * .42, 'walk', 150); turn(1);
      await line('B', 'Baron? Are you\u2026 crying?', 1800);
      await line(bn, 'I only stole it because\u2026 nobody ever shared brownies with me.', 2600);
      st.aR = -100; await line('B', 'Want one? We bake them fresh every day.', 2200);
      clearInterval(tearT); bn.eyes = 'h'; bn.mouth = 'b'; bn.tilt = 0; P.hR.innerHTML = ''; hold(bn, BRW, 'translate(-6 4) scale(.9)');
      var hp = pHead(bn); for(var j = 0; j < 8; j++) fx('heart', hp[0] + (Math.random() - .5) * 80, hp[1] + 30, {vy:100 + Math.random() * 60, vx:(Math.random() - .5) * 90, life:1.6});
      await line(bn, '\u2026This is the best brownie I have ever had.', 2200);
      var crew = ['sprinkles', 'fudge', 'ronin'].map(function(k, i){ var p = cast(k); p.x = i % 2 ? W + BW * (1 + i) : -BW * (1 + i); return p; });
      await Promise.all(crew.map(function(p, i){ return pMove(p, W * [.15, .82, .28][i], 220); }));
      say('Everyone: BROWNIE PARTY!', 1800, function(){ return [W / 2, LHc - 200 * SC]; });
      var all = crew.concat([bn]);
      all.forEach(function(p){ p.eyes = 'h'; p.mouth = 'b'; p.armFn = function(t){ var k = Math.sin(t * 8); return [140 + k * 30, -140 + k * 30]; }; p.bobFn = function(t){ return Math.abs(Math.sin(t * 8)) * 14; }; });
      st.armFn = function(t){ var k = Math.sin(t * 8); return [140 + k * 30, -140 + k * 30]; }; st.bodFn = function(t){ return [Math.abs(Math.sin(t * 8)) * 8, Math.sin(t * 4) * 6, Math.sin(t * 4) * 9]; }; face('h', 'b');
      rain(3000, 120); var nt = setInterval(function(){ fx('note', Math.random() * W, LHc - 200 * SC, {vy:70, life:1.6, vr:(Math.random() - .5) * 120}); fx('heart', Math.random() * W, LHc - 180 * SC, {vy:80, life:1.6}); }, 200);
      await wait(3200); clearInterval(nt); st.armFn = st.bodFn = null;
      await Promise.all([moveTo(edgeIn(1), 'run', 380)].concat(all.map(function(p){ return pMove(p, edgeIn(1) + BW, 300); })));
    }}
  ];
  var saga = 0; try{ saga = (+localStorage.getItem('bb-saga') || 0) % EPS.length; }catch(e){}
  var sinceEp = 1;

  /* ---------- money bits ---------- */
  var COIN = '<g ' + S + ' stroke-width="2.2"><circle r="7" fill="#ffd34d"/><path d="M-2.6 0h5.2" stroke-width="1.8"/></g>';
  var NOTE = '<g ' + S + ' stroke-width="2.2"><rect x="-15" y="-8" width="30" height="16" rx="2.5" fill="#a8dcb0"/><circle r="4.2" fill="#e6f6e8" stroke-width="1.6"/><path d="M-11-4v8M11-4v8" stroke-width="1.4"/></g>';
  var FAN = '<g>' + '<g transform="rotate(-28) translate(0 -10)">' + NOTE + '</g><g transform="rotate(-8) translate(0 -12)">' + NOTE + '</g><g transform="rotate(14) translate(0 -10)">' + NOTE + '</g></g>';
  var ROD = '<g ' + S + ' stroke-width="2.4"><path d="M0 0L-6-70" stroke="#b07c55" stroke-width="4"/><path d="M-6-70q-30 10-34 90" fill="none" stroke-width="1.2"/><circle cx="-1" cy="-14" r="4.5" fill="#f48fb1"/></g>';
  var PIG = '<svg viewBox="-34 -30 68 56"><g ' + S + ' stroke-width="2.6"><ellipse cx="0" cy="2" rx="27" ry="21" fill="#ffb3c6"/><path d="M-8-17l-6-8 10 2M8-17l6-8-10 2" fill="#ffb3c6"/><ellipse cx="25" cy="2" rx="7" ry="8" fill="#ff9fb6"/><circle cx="24" cy="0" r="1.3" fill="' + INK + '" stroke="none"/><circle cx="27" cy="4" r="1.3" fill="' + INK + '" stroke="none"/><circle cx="12" cy="-6" r="2.2" fill="' + INK + '" stroke="none"/><path d="M-8-15h12" stroke-width="3"/><path d="M-16 20v5M-5 22v4M6 22v4M16 20v5"/><path d="M-27 0q-7-2-5-8" fill="none"/></g></svg>';
  var PIGP = '<g transform="scale(.62)">' + PIG.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</g>';
  var COING = '<svg viewBox="-9 -9 18 18">' + COIN + '</svg>';
  var WNOTE = '<svg viewBox="-30 -24 60 40"><g class="wg"><path d="M-14-6q-14-18-16 0q8-4 16 0zM14-6q14-18 16 0q-8-4-16 0z" fill="#fff" stroke="' + INK + '" stroke-width="2"/></g>' + NOTE + '<circle cx="-5" cy="-1" r="1.6" fill="' + INK + '"/><circle cx="5" cy="-1" r="1.6" fill="' + INK + '"/></svg>';
  function cash(x, y, o){ fx(Math.random() < .5 ? 'cash' : 'coin', x, y, Object.assign({vx:(Math.random() - .5) * 120, vy:100 + Math.random() * 120, g:-520, life:1.8, vr:(Math.random() - .5) * 500, bounce:true}, o || {})); }
  function rain(ms, rate){ var LH = LHc, t = setInterval(function(){ if(aborted){ clearInterval(t); return; } var x = st.x + (Math.random() - .5) * 340 * Math.max(SC, .7); fx(Math.random() < .55 ? 'cash' : 'coin', x, -20, {vy:-40 - Math.random() * 60, g:-90, life:3, vr:(Math.random() - .5) * 260, fl:1, bounce:true}); }, rate || 110); setTimeout(function(){ clearInterval(t); }, ms); }
  function moneyEyes(ms){ var pe = st.eyes; face('m'); st.sq = 0.18; setTimeout(function(){ if(!aborted && st.eyes === 'm') face(pe === 'm' ? 'n' : pe); }, ms || 900); }
  function hop(n){ for(var i = 0; i < (n || 1); i++) setTimeout(function(){ if(!aborted) jump(330); }, i * 380); }

  /* ---------- the routines ---------- */
  var SCENES = {
    snack: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      st.x = EDGE(from); st.aL = 160; st.aR = -160; var b = prop(P.top, BRW, 'translate(80 8) scale(1.15)');
      await moveTo(x, 'walk', 170);
      face('s', 'o'); say(pick(['Ooh, a brownie!', 'Is that for me?', 'Snack time!'])); st.sq = 0.15; await wait(800);
      P.top.innerHTML = ''; b = prop(P.hR, BRW, 'translate(-6 4) scale(.9)'); st.aL = -30; st.aR = 30; face('n', 'w'); turn(from > 0 ? -1 : 1); await wait(250);
      for(var i = 0; i < 3 && !aborted; i++){
        st.aR = 128; face('h', 'o'); await wait(240); st.nod = 3; face('h', 'b');
        var hp = headPos(); burst('crumb', 5, hp[0], hp[1] + 75 * SC, 140, {g:-420, life:.9, bounce:true});
        st.aR = 40; st.nod = 0; await wait(260);
        if(b) setT(b, 'translate(-6 4) scale(' + Math.max(0.15, 0.9 - i * 0.28) + ')');
      }
      face('s', 'o'); st.nod = 5; say('Wait\u2026 crunchy?', 900); await wait(700);
      P.hR.innerHTML = ''; prop(P.hR, COIN, 'scale(1.3)'); st.aR = -150; moneyEyes(1400); say(pick(['A coin inside! Best brownie ever', 'Brownie with a bonus!', 'Ka-ching!']), 1600);
      var hp2 = headPos(); burst('spark', 5, hp2[0] + 30 * SC, hp2[1] - 10, 120, {life:.6}); hop(2);
      await wait(1500); P.hR.innerHTML = ''; st.aL = st.aR = null; face('h', 'w');
      await moveTo(EDGE(-from), 'run', 380);
    },
    heist: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      var bag = ground(MONEYG, x + from * -10, 56, 58);
      st.x = EDGE(from); st.armFn = function(){ return [-40, 128]; };
      say(isAdmin() ? 'Shhh\u2026 nobody look' : 'Shhh\u2026', 1500); face('l', 'f');
      await moveTo(x - from * 70, 'walk', 190); await moveTo(x + from * 24, 'tiptoe', 70);
      st.armFn = null; face('n', 'w');
      st.lookTo = -1; await wait(380); st.lookTo = 1; await wait(380); st.lookTo = 0; await wait(150);
      st.sinkTo = -10; await wait(220); unground(bag); st.aL = 160; st.aR = -160; prop(P.top, BAG, 'translate(80 2) scale(1.2)'); st.sinkTo = 0; st.sq = 0.2;
      moneyEyes(800); fx('bang', headPos()[0] + 34, headPos()[1] - 10, {vy:40, life:.8}); await wait(650);
      face('h', 'b'); say(pick(isAdmin() ? ['Petty cash, mine now!', 'Hehe, profit!', "Don't tell the books!"] : ['Hehe, mine!', 'Brownie money!', 'Catch me if you can!']));
      var dir = Math.random() < .5 ? -1 : 1, edge = EDGE(dir);
      var coinT = setInterval(function(){ if(aborted){ clearInterval(coinT); return; } var hp = headPos(); cash(hp[0] - dir * 20, hp[1] + 10, {vx:-dir * (60 + Math.random() * 80)}); }, 140);
      await moveTo(edge, 'run', 540); clearInterval(coinT);
    },
    nap: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      st.x = EDGE(from); st.aL = 160; st.aR = -160; prop(P.top, BAG, 'translate(80 2) scale(1.2)');
      await moveTo(x, 'walk', 140);
      P.top.innerHTML = ''; st.aL = st.aR = null; var pil = ground(MONEYG, x + (from > 0 ? 62 : -62) * SC, 46, 48);
      face('z', 'o'); st.aL = 165; st.aR = -165; st.sq = -0.1; say('Yaaawn\u2026 guarding the money', 1400); await wait(1300);
      st.aL = st.aR = null; face('z', 'f'); st.rotTo = from > 0 ? 82 : -82; await wait(500);
      var k = 0, zt = setInterval(function(){ if(aborted){ clearInterval(zt); return; } k++; var zx = st.x + (from > 0 ? 70 : -70) * SC, zy = LHc - 80 * SC; if(k % 3 === 2) fx(Math.random() < .5 ? 'cash' : 'coin', zx, zy, {vy:45, vx:from * 14, life:1.8, vr:30}); else fx('z', zx, zy, {vy:50, vx:from * 18, life:1.6, grow:.5, vr:20}); }, 460);
      say('Zzz\u2026 money\u2026 brownies\u2026', 2200); await wait(3300); clearInterval(zt);
      face('s', 'o'); st.rotTo = 0; jump(380); st.hatOff = true; st.hatY = 0; st.hatVy = 420; fx('bang', headPos()[0] + 40, headPos()[1] - 20, {vy:40, life:.8});
      say(isAdmin() ? "I'm awake! Is the money safe?" : "I'm awake! Where's my money?", 1500); await wait(700);
      unground(pil); st.aL = 160; st.aR = -160; prop(P.top, BAG, 'translate(80 2) scale(1.2)'); face('h', 'b'); await wait(250);
      await moveTo(EDGE(-from), 'run', 440);
    },
    juggle: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      st.x = EDGE(from); await moveTo(x, 'walk', 170); turn(1);
      say(pick(['Watch this!', 'Brownies AND money!', 'Ta-da!']), 1400); face('h', 'w');
      var brs = [ground('<svg viewBox="-24 -26 48 50">' + BAG + '</svg>', x, 34, 36), ground('<svg viewBox="-20 -16 40 32">' + BRW + '</svg>', x, 34, 28), ground(COING, x, 24, 24)];
      st.armFn = function(t){ return [120 + Math.sin(t * 9) * 25, -120 + Math.sin(t * 9 + Math.PI) * 25]; };
      var t0 = clock, base = 150 * SC;
      brs.forEach(function(o, i){ o.tick = function(){ var a = (clock - t0) * 4.6 + i * 2.09; o.x = st.x + Math.cos(a) * 34 * SC; o.y = base + 20 * SC + Math.max(0, Math.sin(a)) * 62 * SC; o.r = a * 60; }; });
      await wait(2400);
      var drop = brs[0], vy = 0, hy = 128 * SC;
      drop.tick = function(dt, o){ vy -= 1400 * dt; o.y += vy * dt; o.x = damp(o.x, st.x, 8, dt); o.r = damp(o.r, 0, 8, dt); if(o.y < hy){ o.y = hy; if(!o.hit){ o.hit = 1; vy = 0; st.sq = 0.28; face('x', 'f'); st.wob = 7;
        for(var s2 = 0; s2 < 4; s2++) fx('star', 0, 0, {orbit:{a:s2 * 1.57, w:5, rx:46 * SC, ry:10 * SC}, life:2.2}); for(var c2 = 0; c2 < 6; c2++) cash(o.x, LHc - o.y - 10); say('Ow\u2026 rich, but ow', 1500); } } };
      [brs[1], brs[2]].forEach(function(o, i){ var v = 0; o.tick = function(dt, o2){ v -= 1400 * dt; o2.y = Math.max(0, o2.y + v * dt); o2.x += (i ? 70 : -70) * dt; if(o2.y === 0) v = 0; }; });
      st.armFn = null; st.aL = 20; st.aR = -20; await wait(2200); st.wob = 0;
      unground(drop); st.aL = 160; st.aR = -160; prop(P.top, BAG, 'translate(80 2) scale(1.2)'); face('h', 'b'); say('Still worth it!', 1200);
      brs.slice(1).forEach(unground); await moveTo(EDGE(-from), 'woozy', 160);
    },
    skate: async function(){
      var from = Math.random() < .5 ? -1 : 1;
      st.x = EDGE(from); prop(P.feet, BOARD); st.sinkTo = 18; st.legFn = function(){ return [-6, 6]; };
      st.aL = 70; st.aR = -70; face('h', 'b'); say(pick(['Wheee!', 'Brownie board!', 'Rad!']), 1400);
      st.bodFn = function(t){ return [Math.sin(t * 5) * 1.5, 0, Math.sin(t * 3) * 4]; };
      var nx = W * (0.35 + Math.random() * 0.3), nt = ground(WNOTE, nx, 56, 38); nt.y = 210 * SC;
      nt.tick = function(dt, o){ o.y = 205 * SC + Math.sin(clock * 3) * 10; o.x += Math.sin(clock * 2) * 20 * dt; var wg = o.el.querySelector('.wg'); if(wg) wg.style.transform = 'scaleY(' + (0.6 + Math.abs(Math.sin(clock * 14)) * 0.4) + ')'; };
      var done = moveTo(EDGE(-from), 'skate', 340);
      await new Promise(function(r){ var c = setInterval(function(){ if(aborted || Math.abs(st.x - nt.x) < 110 * SC){ clearInterval(c); r(); } }, 30); });
      jump(560); face('s', 'o'); st.aR = -165; await wait(330); unground(nt); prop(P.hR, NOTE, 'rotate(165) scale(1.2)'); moneyEyes(900); say('Mine!', 1100);
      setTimeout(function(){ if(!aborted) burst('spark', 6, st.x, LHc - 20, 120, {life:.6}); }, 450);
      await done; st.bodFn = null; st.legFn = null;
    },
    balloon: async function(){
      var from = Math.random() < .5 ? -1 : 1;
      st.x = EDGE(from); st.aL = 20; st.aR = -165; prop(P.hR, BALLOON, 'rotate(165)'); prop(P.hL, BAG, 'scale(.9) translate(0 14)'); st.liftTo = 70 * SC; st.lift = 70 * SC;
      st.legFn = function(t){ return [Math.sin(t * 7) * 18, Math.sin(t * 7 + 2) * 18]; };
      st.bodFn = function(t){ return [Math.sin(t * 2) * 10, 0, Math.sin(t * 1.6) * 5]; };
      face('h', 'w'); say(pick(['Flying away with the cash!', 'Up, up and away!', 'Bye bye, money!']), 1800);
      var done = moveTo(EDGE(-from), 'float', 120);
      var ct = setInterval(function(){ if(aborted){ clearInterval(ct); return; } cash(st.x - 30 * SC, LHc - (st.lift + 70 * SC), {vy:0, vx:(Math.random() - .5) * 40}); }, 420);
      await wait(1700); face('s', 'o'); say('Oops, it has a hole!', 1500); await wait(1500); face('h', 'b');
      await done; clearInterval(ct); st.legFn = st.bodFn = null; st.liftTo = 0; st.lift = 0;
    },
    cheer: async function(){
      var cx = window.__bbCheerX; st.x = (cx != null) ? Math.min(W - BW * .6, Math.max(BW * .6, cx)) : mid();
      st.sink = st.sinkTo = -BH * 0.98; st.faceTo = st.fs = 1;
      await wait(100); st.sinkTo = -BH * 0.38; face('h', 'b');
      st.armFn = function(t){ return [150 + Math.sin(t * 12) * 22, -150 + Math.sin(t * 12 + 1) * 22]; };
      var hp = headPos(); for(var i = 0; i < 4; i++) fx('heart', hp[0] + (Math.random() - .5) * 60, hp[1] + 30, {vy:110 + Math.random() * 50, vx:(Math.random() - .5) * 70, life:1.3});
      say(window.__bbCheerLine || pick(['Great pick!', 'Yum!', 'Ooh, good choice!']), 1300); await wait(1500);
      st.armFn = null; st.sinkTo = -BH * 1.05; await wait(600); st.sink = st.sinkTo = 0;
    },
    yay: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      st.x = EDGE(from); await moveTo(x, 'run', 420); turn(1);
      face('h', 'b'); say(pick(['Order sent! Yay!', 'Thank you! Baking soon!', 'Best customer ever!']), 1500);
      var hp = headPos(); burst('spark', 8, hp[0], hp[1], 160, {life:.8}); for(var i = 0; i < 6; i++) fx('heart', hp[0] + (Math.random() - .5) * 90, hp[1] + 20, {vy:120 + Math.random() * 60, vx:(Math.random() - .5) * 90, life:1.5});
      st.armFn = function(t){ var k = Math.sin(t * 9); return [150 + k * 25, -150 + k * 25]; };
      st.bodFn = function(t){ return [Math.abs(Math.sin(t * 9)) * 7, Math.sin(t * 4.5) * 5, Math.sin(t * 4.5) * 8]; };
      hop(3); await wait(1800); st.armFn = st.bodFn = null;
      st.aL = 60; st.aR = -60; st.nod = 8; say("We'll message you to confirm", 1500); await wait(1500); st.nod = 0; st.aL = st.aR = null;
      await moveTo(EDGE(-from), 'walk', 200);
    },
    peek: async function(){
      st.x = mid(); st.sink = st.sinkTo = -BH * 0.98; st.faceTo = st.fs = 1;
      var cn = ground(COING, st.x + 70 * SC, 26, 26); cn.tick = function(dt, o){ o.r = Math.sin(clock * 3) * 15; };
      await wait(150); st.sinkTo = -BH * 0.42; face('n', 'w'); await wait(650);
      st.lookTo = 1; await wait(500); moneyEyes(700); say(pick(['Ooh, shiny\u2026', 'Is that a coin?', 'Hello, money']), 1200); await wait(800);
      st.armFn = function(){ return [null, -110]; }; await wait(300); unground(cn); prop(P.hR, COIN, 'scale(1.3)'); st.armFn = null; st.lookTo = 0;
      face('h', 'b'); say('Yoink!', 900); st.sinkTo = -BH * 1.05; await wait(650); P.hR.innerHTML = '';
      st.x = mid(); st.sinkTo = -BH * 0.55; face('h', 'w'); st.armFn = function(t){ return [null, -150 + Math.sin(t * 10) * 20]; }; say(pick(['Thanks for the coin!', isAdmin() ? 'Working hard, boss?' : 'Hungry?', 'Peekaboo!']), 1300);
      await wait(1400); st.armFn = null; st.sinkTo = -BH * 1.05; await wait(700); st.sink = st.sinkTo = 0;
    },
    dance: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      st.x = EDGE(from); await moveTo(x, 'walk', 180); turn(1);
      face('h', 'b'); say(pick(['Make it rain!', 'Money dance!', 'Payday boogie!']), 1500);
      rain(2600, 120);
      var nt = setInterval(function(){ if(aborted){ clearInterval(nt); return; } var hp = headPos(); fx('note', hp[0] + (Math.random() - .5) * 90, hp[1] + 30, {vy:70, vx:(Math.random() - .5) * 50, life:1.5, vr:(Math.random() - .5) * 120}); }, 380);
      st.armFn = function(t){ var k = Math.sin(t * 8); return [140 + k * 30, -140 + k * 30]; };
      st.bodFn = function(t){ return [Math.abs(Math.sin(t * 8)) * 8, Math.sin(t * 4) * 6, Math.sin(t * 4) * 9]; };
      st.legFn = function(t){ var k = Math.sin(t * 8); return [k * 12, k * 12, Math.max(0, k) * 9, Math.max(0, -k) * 9]; };
      await wait(1800);
      for(var i = 0; i < 3 && !aborted; i++){ turn(-1); await wait(150); turn(1); await wait(150); }
      jump(400); moneyEyes(900); await wait(900);
      st.armFn = st.bodFn = st.legFn = null; clearInterval(nt);
      st.aL = 60; st.aR = -60; st.nod = 8; face('h', 'w'); say(pick(['Tips go in the box!', 'Thank you, thank you']), 1300); await wait(1100); st.nod = 0; st.aL = st.aR = null;
      await moveTo(EDGE(-from), 'walk', 190);
    },
    trip: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      var peel = ground(PEEL, x, 46, 23);
      st.x = EDGE(from); st.aL = 160; st.aR = -160; prop(P.top, BAG, 'translate(80 2) scale(1.2)'); face('h', 'w'); say(pick(['Just carrying my money\u2026', 'La la la, so rich', 'Nothing can go wrong']), 1500);
      await moveTo(x - from * 8, 'walk', 180);
      face('s', 'o'); st.rotTo = from > 0 ? -95 : 95; jump(300); P.top.innerHTML = ''; peel.tick = function(dt, o){ o.x += from * 260 * dt; o.r += from * 500 * dt; if(Math.abs(o.x - x) > 400) o.tick = null; };
      var hp = headPos(); for(var c = 0; c < 12; c++) cash(hp[0], hp[1] + 20, {vy:250 + Math.random() * 200, vx:(Math.random() - .5) * 260, life:2.4});
      await wait(600);
      face('x', 'f'); st.aL = st.aR = null; burst('dust', 5, st.x, LHc - 10, 80, {life:.6, g:30});
      for(var s2 = 0; s2 < 3; s2++) fx('star', 0, 0, {orbit:{a:s2 * 2.1, w:5, rx:40 * SC, ry:9 * SC}, life:1.6});
      await wait(1200); st.rotTo = 0; jump(260); face('s', 'o'); await wait(450);
      say(pick(['Nobody saw that!', 'My money!', 'I meant to do that']), 1500);
      for(var g = 0; g < 3 && !aborted; g++){ st.sinkTo = -14; st.aR = -60; await wait(220); st.sinkTo = 0; st.aR = null; await wait(160); }
      st.aL = 160; st.aR = -160; prop(P.top, BAG, 'translate(80 2) scale(1.2)'); face('h', 'b');
      unground(peel); await moveTo(EDGE(from), 'run', 420);
    },
    sneeze: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      st.x = EDGE(from); await moveTo(x, 'walk', 170); turn(1);
      face('z', 'o'); say('Ah\u2026', 600); st.nod = -4; st.sq = -0.08; await wait(600); say('Ah\u2026', 600); st.nod = -7; st.sq = -0.14; await wait(700);
      face('x', 'b'); st.nod = 6; st.sq = 0.3; say('ACHOO!', 1200); st.hatOff = true; st.hatY = 0; st.hatVy = 520;
      var hp = headPos(); burst('flour', 8, hp[0], hp[1] + 75 * SC, 170, {g:20, life:1.2, grow:.2, s:.55, vr:0});
      for(var c = 0; c < 10; c++) cash(hp[0], hp[1] + 75 * SC, {vy:200 + Math.random() * 150, vx:(Math.random() - .5) * 300});
      await wait(1100); moneyEyes(1200); say(pick(['I sneezed money?!', 'Allergic to being poor', 'Bless my wallet']), 1600); hop(2); await wait(1400);
      await moveTo(EDGE(-from), 'walk', 180);
    },
    selfie: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      st.x = EDGE(from); await moveTo(x, 'walk', 170); turn(1);
      prop(P.hR, PHONE, 'rotate(180) translate(0 -4)'); prop(P.hL, FAN, 'rotate(-150) scale(1.1)'); st.aR = -150; st.aL = 150; face('h', 'b'); say('Cheese!', 1100); await wait(1000);
      flash.style.transition = 'none'; flash.style.opacity = '.75'; requestAnimationFrame(function(){ flash.style.transition = 'opacity .45s'; flash.style.opacity = '0'; });
      var hp = headPos(); burst('spark', 5, hp[0] + 60 * SC, hp[1] + 10, 120, {life:.6});
      st.sq = 0.12; await wait(600); moneyEyes(1000); say(pick(['Rich and famous', 'Bearly famous', '#BrownieMoney']), 1500); await wait(1300);
      P.hR.innerHTML = ''; P.hL.innerHTML = ''; st.aL = st.aR = null; await moveTo(EDGE(-from), 'walk', 180);
    },
    wave: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      st.x = EDGE(from); await moveTo(x, 'walk', 180); turn(1);
      face('n', 'w'); st.armFn = function(t){ return [null, -150 + Math.sin(t * 10) * 24]; }; st.tiltTo = 6;
      say(isAdmin() ? pick(['Hi boss!', 'Orders look great!', 'Go team!']) : pick(['Hi! Hungry?', 'Hello, friend!', 'Fresh brownies today!']), 1500);
      var hp = headPos(); fx('heart', hp[0] + 40, hp[1] + 20, {vy:80, life:1.5}); await wait(900); face('h', 'w'); await wait(800);
      st.armFn = null; st.aL = 150; prop(P.hL, FAN, 'rotate(-150) scale(1.1)'); st.armFn = function(t){ return [150 + Math.sin(t * 12) * 12, null]; };
      say(isAdmin() ? 'Payday is my favourite day' : 'Tips welcome!', 1400); moneyEyes(1200); await wait(1500);
      st.armFn = null; st.tiltTo = 0; P.hL.innerHTML = ''; st.aL = null; face('n', 'w'); await moveTo(EDGE(-from), 'walk', 180);
    },
    chase: async function(){
      var from = Math.random() < .5 ? -1 : 1, dir = -from;
      var br = ground(WNOTE, EDGE(from) + dir * 150, 60, 40);
      br.tick = function(dt, o){ o.x += dir * 320 * dt; o.y = 70 * SC + Math.sin(clock * 6) * 24; o.r = Math.sin(clock * 6) * 10; var wg = o.el.querySelector('.wg'); if(wg) wg.style.transform = 'scaleY(' + (0.5 + Math.abs(Math.sin(clock * 16)) * 0.5) + ')'; };
      await wait(300);
      st.x = EDGE(from); face('m', 'b'); st.armFn = function(t){ return [150 + Math.sin(t * 16) * 20, -150 - Math.sin(t * 16) * 20]; };
      say(pick(['Come back, money!', 'My tips!', 'Get back here!']), 1800);
      var hp0 = st.x, hop2 = setInterval(function(){ if(!aborted) jump(300); }, 700);
      await moveTo(EDGE(dir) + dir * 60, 'run', 330); clearInterval(hop2);
      st.armFn = null; unground(br);
    },
    sweep: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      st.x = EDGE(from); prop(P.hR, BROOM, 'rotate(-30) translate(0 6)'); st.aR = 30; st.aL = -30;
      var pile = [];
      for(var i = 0; i < 7; i++){ var c = ground(COING, x + (Math.random() - .5) * 160 * SC, 22, 22); c.r = Math.random() * 90; pile.push(c); }
      await moveTo(x - from * 60 * SC, 'walk', 150); turn(1); face('n', 'f'); say(isAdmin() ? 'Cleaning up the books' : 'Tidy kitchen, happy bear', 1500);
      st.armFn = function(t){ var k = Math.sin(t * 7) * 28; return [-30 + k, 30 + k]; };
      st.bodFn = function(t){ return [0, Math.sin(t * 7) * 3, Math.sin(t * 7) * 4]; };
      pile.forEach(function(o){ o.tick = function(dt, q){ q.x = damp(q.x, st.x + 40 * SC, 1.6, dt); q.r += 90 * dt; }; });
      var ct = setInterval(function(){ if(aborted){ clearInterval(ct); return; } burst('dust', 2, st.x + (Math.random() - .5) * 50, LHc - 8, 90, {life:.6, g:40}); }, 240);
      await wait(2100); clearInterval(ct); st.armFn = st.bodFn = null; face('s', 'o'); say('Ooh, what did I find?', 1100); await wait(900);
      pile.forEach(unground); moneyEyes(1300); say('Finders keepers!', 1300); hop(1);
      var hp = headPos(); burst('spark', 4, hp[0], hp[1] + 20, 110, {life:.6}); await wait(1100);
      await moveTo(EDGE(-from), 'run', 380);
    },
    __saga: async function(){
      var ep = EPS[saga];
      await titleCard(saga + 1, ep.name);
      try{ await ep.run(); }catch(e){}
      if(aborted) return;
      dimTo(0); TS = 1; zoomAt(1);
      saga = (saga + 1) % EPS.length; try{ localStorage.setItem('bb-saga', String(saga)); }catch(e){}
      if(ep.next) await endCard(ep.name, ep.next);
      else { ttl.innerHTML = '<small>The end</small><b>Season finale</b><em>Press Bear story to watch it again</em>'; dimTo(.62); ttl.classList.add('on', 'end'); await sleep(2800); dimTo(0); ttl.classList.remove('on', 'end'); bars.classList.remove('on'); }
    },
    duel: async function(){
      var op = cast('ronin'), s1 = puppet(.72), s2 = puppet(.72);
      op.x = W + BW; op.dir = -1; op.eyes = 'l'; op.mouth = 'f'; hold(op, SWORD);
      s1.x = -BW; s2.x = W + BW; s1.eyes = s2.eyes = 's'; s1.mouth = s2.mouth = 'o';
      st.x = -BW; prop(P.hR, GOLDSWORD); face('l', 'f');
      await Promise.all([moveTo(W * 0.32, 'walk', 170), pMove(op, W * 0.68, 170), pMove(s1, W * 0.07, 200), pMove(s2, W * 0.93, 200)]);
      turn(1); op.dir = -1; s1.dir = 1; s2.dir = -1;
      s1.armFn = s2.armFn = function(t){ return [150 + Math.sin(t * 12) * 20, -150 - Math.sin(t * 12) * 20]; };
      await line(op, pick(['They say you are the fastest whisk in town.', 'Your brownies\u2026 or your life.', 'I have waited a long time for this.']), 1900);
      await line('B', pick(['You touched my brownies.', 'Only one of us leaves with the money.', 'Then let our blades decide.']), 1800);
      await epicDuel(op, {finale:'win'});
      face('l', 'w'); await line('B', pick(['Nothing personal. Just brownies.', 'Skill issue.', 'The brownies are mine.']), 1800);
      s1.eyes = s2.eyes = 'h'; s1.mouth = s2.mouth = 'b'; s1.bobFn = s2.bobFn = function(t){ return Math.abs(Math.sin(t * 9)) * 14; };
      dimTo(0); rain(2000, 110); await wait(1700);
      P.hR.innerHTML = ''; st.aL = 160; st.aR = -160; prop(P.top, BAG, 'translate(80 2) scale(1.2)'); face('m', 'b'); await wait(400);
      pMove(s1, -BW, 220); pMove(s2, W + BW, 220);
      await moveTo(EDGE(1), 'run', 430);
    },
    search: async function(){
      var from = Math.random() < .5 ? -1 : 1;
      st.x = EDGE(from); st.sad = true; prop(P.hR, GLASS, 'rotate(140)'); st.aR = -140;
      say(pick(['Has anyone seen my money? *sniff*', 'Someone hid my money\u2026', 'Missing: one bag of money. Very sad bear.']), 2000);
      await moveTo(W * (from < 0 ? 0.3 : 0.7), 'walk', 170); st.lookTo = -1; await wait(800); st.lookTo = 1; await wait(800);
      if(st.sad) say(pick(['Not behind the brownies\u2026', "Maybe it's under the Order button?", 'Please, I have a family of brownies to feed']), 1800);
      await wait(1100);
      await moveTo(W * (from < 0 ? 0.62 : 0.38), 'walk', 170);
      if(st.sad){ say(hidden.length ? (isAdmin() ? 'Boss, I think a customer hid it up there' : 'Can you see it? Tap it to give it back!') : 'It is gone forever\u2026', 2000); st.aR = -175; await wait(2300); st.aR = -140; }
      await wait(600);
      if(st.sad){ say(pick(["Fine. I'll bake more. *sob*", "I'll never financially recover from this", 'Brb, crying in the kitchen']), 1800); await wait(800); await moveTo(EDGE(-from), 'woozy', 190); }
      else { await wait(1200); await moveTo(EDGE(-from), 'run', 400); }
    },
    piggy: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      var pig = ground(PIG, x, 70, 58);
      st.x = EDGE(from); face('l', 'f'); st.armFn = function(){ return [-40, 128]; }; say('Hello, piggy\u2026', 1300);
      await moveTo(x - from * 90 * SC, 'tiptoe', 110); st.armFn = null; face('m', 'w'); say('Mine now', 900); await wait(600);
      await moveTo(x - from * 20 * SC, 'walk', 90); st.sinkTo = -12; await wait(250); unground(pig);
      st.aL = 160; st.aR = -160; prop(P.top, PIGP, 'translate(80 6)'); st.sinkTo = 0; face('h', 'b'); await wait(300);
      say('Shake shake shake!', 1600);
      st.bodFn = function(t){ return [Math.abs(Math.sin(t * 18)) * 6, Math.sin(t * 18) * 4, Math.sin(t * 18) * 6]; };
      var ct = setInterval(function(){ if(aborted){ clearInterval(ct); return; } var hp = headPos(); cash(hp[0], hp[1] - 10, {vy:60 + Math.random() * 80}); }, 120);
      await wait(1800); clearInterval(ct); st.bodFn = null; st.tiltTo = 0; moneyEyes(1300); say(pick(['Jackpot!', 'Thanks, piggy!', 'Ka-ching!']), 1300); hop(2); await wait(1100);
      await moveTo(EDGE(-from), 'run', 420);
    },
    fishing: async function(){
      var from = Math.random() < .5 ? -1 : 1, x = mid();
      st.x = EDGE(from); prop(P.hR, ROD, 'rotate(150)'); st.aR = -150; await moveTo(x, 'walk', 160); turn(1);
      face('n', 'f'); say(pick(['Fishing for tips\u2026', 'Gone fishing', 'Any bites?']), 1600);
      st.bodFn = function(t){ return [Math.sin(t * 2) * 1.2, 0, Math.sin(t * 1.3) * 3]; }; await wait(1700);
      face('s', 'o'); fx('bang', headPos()[0] - 40, headPos()[1] - 30, {vy:40, life:.8}); say('A bite!', 800); st.armFn = function(t){ return [null, -150 + Math.sin(t * 20) * 14]; }; await wait(900);
      var bag = ground(MONEYG, st.x - 46 * SC, 52, 54); bag.y = 260 * SC; bag.tick = function(dt, o){ o.y = damp(o.y, 120 * SC, 3, dt); o.x = st.x - 46 * SC + Math.sin(clock * 5) * 6; o.r = Math.sin(clock * 5) * 10; };
      await wait(1300); st.armFn = null; st.bodFn = null; unground(bag); P.hR.innerHTML = ''; st.aL = 160; st.aR = -160; prop(P.top, BAG, 'translate(80 2) scale(1.2)');
      moneyEyes(1200); say(pick(['Biggest catch ever!', 'Money fish!', 'Hehe, dinner is paid']), 1400); hop(2); await wait(1200);
      await moveTo(EDGE(-from), 'run', 400);
    }
  };
  var NAMES = Object.keys(SCENES);

  /* ---------- running a routine ---------- */
  var bc = 0, bcT = -9;
  function boop(){
    if(!busy) return;
    var hp = headPos();
    if(st.dead) return;
    if(clock - bcT > 3.2) bc = 0; bc++; bcT = clock;
    if(bc >= 11){ die(); return; }
    if(st.knock > 0){ st.sq = 0.2; if(st.knockMsg) say(pick(st.knockMsg), 900); if(bc >= 9) say(pick(['Please\u2026 stop\u2026', 'One more and I am done for', 'I am too young to die!']), 900); return; }
    if(bc <= 2){
      st.sq = 0.3; var pe = st.eyes, pm = st.mouth; face('h', 'b');
      for(var i = 0; i < 3; i++) fx('heart', hp[0] + (Math.random() - .5) * 50, hp[1] + 30, {vy:100 + Math.random() * 40, vx:(Math.random() - .5) * 60, life:1.2});
      say(pick(['Hehe!', 'That tickles!', 'Boop!', 'Hi hi!']), 1000);
      setTimeout(function(){ if(st.eyes === 'h' && st.mouth === 'b') face(pe, pm); }, 700);
    } else if(bc <= 4){
      st.sq = 0.35; face('l', 'f'); st.wob = 5; jump(260);
      say(pick(['Hey!', 'Stop poking!', 'Rude!', 'I bite\u2026 brownies']), 1000);
      fx('bang', hp[0] + 36, hp[1] + 4, {vy:40, life:.7});
      setTimeout(function(){ st.wob = 0; if(st.eyes === 'l') face('n', 'w'); }, 900);
    } else if(bc <= 6){
      st.sq = 0.3; face('x', 'f'); st.wob = 8;
      for(var s2 = 0; s2 < 4; s2++) fx('star', 0, 0, {orbit:{a:s2 * 1.57, w:6, rx:44 * SC, ry:10 * SC}, life:1.6});
      say(pick(['The room is spinning\u2026', 'Too\u2026 many\u2026 pokes', 'Which way is up?']), 1200);
      setTimeout(function(){ st.wob = 0; if(st.eyes === 'x') face('n', 'w'); }, 1500);
    } else {
      if(bc > 7){ st.sq = 0.3; face('x', 'o'); st.wob = 9; say(pick(['Please\u2026 stop\u2026', 'One more and I am done for', 'I am too young to die!']), 1000); return; }
      var kind = pick(['faint', 'surrender', 'hide']), d = st.faceTo || 1;
      if(kind === 'faint'){
        face('z', 'o'); say(pick(['I need a nap\u2026', 'Too many pokes. Fainting.', 'Tell my brownies I loved them']), 1500);
        st.knock = 3; st.knockMsg = ['Five more minutes\u2026', 'Shhh, fainted', 'Zzz\u2026']; st.rotTo = d > 0 ? -88 : 88; st.aL = 170; st.aR = -170; st.hatOff = true; st.hatY = 0; st.hatVy = 380;
        var zt = setInterval(function(){ if(!(st.knock > 0) || aborted){ clearInterval(zt); return; } fx('z', st.x + (d > 0 ? -60 : 60) * SC, LHc - 60 * SC, {vy:50, life:1.4, grow:.5}); }, 500);
        st.onWake = function(){ st.rotTo = 0; st.aL = st.aR = null; jump(380); face('s', 'o'); say("I'm up! I'm up!", 1100); setTimeout(function(){ face('n', 'w'); }, 700); };
      } else if(kind === 'surrender'){
        face('s', 'o'); st.aL = 165; st.aR = -165; st.knock = 2.4; st.knockMsg = ['No more pokes!', 'That was all of it!']; P.top.innerHTML = '';
        say(pick(['Okay, okay! Take the money!', 'I surrender! Here, tips!', "It's all yours, just stop!"]), 1700);
        for(var c = 0; c < 14; c++) cash(hp[0], hp[1] + 20, {vy:220 + Math.random() * 220, vx:(Math.random() - .5) * 320, life:2.4});
        st.onWake = function(){ st.aL = st.aR = null; face('h', 'w'); say('Friends again?', 1000); };
      } else {
        face('s', 'o'); say('Nope, bye!', 800); st.knock = 2.2; st.knockMsg = null; st.sinkTo = -BH * 1.1;
        st.onWake = function(){ st.x = Math.min(W - BW, Math.max(BW, st.x + (Math.random() < .5 ? -1 : 1) * (180 + Math.random() * 160))); st.sink = -BH * 1.1; st.sinkTo = 0; jump(420); face('h', 'b'); say(pick(['Missed me!', 'Ta-da!', 'Over here!']), 1100); };
      }
    }
  }
  bearEl.addEventListener('pointerdown', function(e){ e.preventDefault(); var sg = e.target.closest && e.target.closest('[data-steal]'); if(sg && busy && !st.dead){ var r = sg.getBoundingClientRect(); sg.remove(); hideMoney(r.left + r.width / 2, r.top + r.height / 2, e); makeSad(); return; } boop(); });

  var GENTLE = ['snack', 'nap', 'juggle', 'balloon', 'peek', 'dance', 'sneeze', 'selfie', 'wave', 'sweep', 'fishing', 'piggy', 'skate'];
  var stopRes = null, skip = document.createElement('button');
  skip.id = 'bb2Skip'; skip.type = 'button'; skip.innerHTML = '<span aria-hidden="true">&#10005;</span> Stop the episode'; document.body.appendChild(skip);
  skip.addEventListener('click', function(){ hardStop(); sched(); });
  function cleanStage(){
    clearPuppets(); dim.style.transition = 'none'; dimTo(0); void dim.offsetWidth; dim.style.transition = ''; shakeT = 0; TS = 1; zoom = zoomTo = 1; layer._t = ''; layer.style.transform = '';
    bars.classList.remove('on'); ttl.classList.remove('on', 'end'); flash.style.opacity = '0'; if(cloud){ cloud.remove(); cloud = null; }
    bearEl.style.visibility = ''; P.sh.style.display = ''; clearProps(); things.slice().forEach(unground);
    parts.forEach(function(q){ q.el.remove(); }); parts.length = 0; bubbles.forEach(function(b){ b.el.remove(); }); bubbles.length = 0;
    Array.prototype.forEach.call(layer.querySelectorAll('.b2Ghost,.b2Bolt,.b2Slash'), function(el){ el.remove(); });
    bearEl.style.display = 'none'; skip.classList.remove('on');
  }
  function hardStop(){
    aborted = true; halted = true; killTimers(); tmr = null;
    if(stopRes){ var f = stopRes; stopRes = null; f(); }
    else if(busy){ cleanStage(); busy = false; }
    else cleanStage();
  }
  /* switched off mid-scene: everyone turns to the viewer, heartbroken, and fades away */
  var fading = false;
  function fadeOut(){
    if(fading) return;
    if(!busy || st.dead){ hardStop(); return; }
    fading = true; killTimers(); halted = true; aborted = true; tmr = null;
    var R0 = document.documentElement; R0.classList.add('bb2Fading');
    ttl.classList.remove('on', 'end'); skip.classList.remove('on'); TS = 1; zoomTo = 1; shakeT = 0; flash.style.opacity = '0';
    bubbles.forEach(function(b){ b.until = 0; });
    st.target = null; st.res = null; st.gait = 'idle'; st.lookTo = 0; st.armFn = null; st.legFn = null; st.bodFn = null; st.aL = null; st.aR = null; st.rotTo = 0; st.eyes = 'c'; st.mouth = 'o'; st.sq = 0.12;
    puppets.forEach(function(q){ q.tx = null; q.res = null; q.armFn = null; q.bobFn = null; q.eyes = 'c'; q.mouth = 'o'; q.walk = 0; });
    var other = puppets.filter(function(q){ return q.who && q.x > -50 && q.x < W + 50; })[0];
    var hb = function(x, y){ fx('broken', x, y, {vy:60, life:1.6, s:1.1}); };
    var hp = headPos(); hb(hp[0], hp[1] - 6);
    puppets.forEach(function(q){ if(q.x > -50 && q.x < W + 50){ var ph = pHead(q); hb(ph[0], ph[1] - 6); } });
    say('Bearly: Wait\u2026 you\u2019re turning us OFF?!', 1300, null, true);
    var lines = other ? [NAMEOF[other.who] + ': After everything we did for you?!', function(){ return pHead(other); }] : ['Bearly: After all the brownies I gave you?!', null];
    _st(function(){ say(lines[0], 1500, lines[1], true); }, 1100);
    _st(function(){ say(other ? 'Bearly: Fine. Enjoy your boring website.' : 'Bearly: I\u2019ll remember this\u2026', 1300, null, true); }, 2200);
    var nodes = [layer, bars, dim], o0 = nodes.map(function(n){ return +getComputedStyle(n).opacity || 1; }), t0 = performance.now() + 2500, D = 1300;
    (function step(){
      var k = Math.min(1, Math.max(0, (performance.now() - t0) / D));
      nodes.forEach(function(n, i){ n.style.opacity = String(o0[i] * (1 - k)); });
      if(k < 1){ requestAnimationFrame(step); return; }
      nodes.forEach(function(n){ n.style.opacity = ''; }); dimTo(0);
      hardStop(); _st(function(){ fading = false; R0.classList.remove('bb2Fading'); }, 0);
    })();
  }
  async function play(name, force){
    if(busy || fading) return false;
    if(animOff()){ if(force && typeof window.toast === 'function') window.toast('Animations are off. Turn them on to see the bear.'); return false; }
    if(!force && (!on || document.hidden || R.matches)) return false;
    if(name === '__saga' && !force) return false;
    if(!name){ if(hidden.length && Math.random() < .5) name = 'search'; else { var pool = GENTLE.filter(function(n){ return n !== lastScene && SCENES[n]; }); name = pick(pool); } }
    if(!SCENES[name]) return false;
    busy = true; aborted = false; halted = false; lastScene = name; clearTimeout(tmr);
    reset(); clearProps(); bearEl.style.display = ''; measure(); startLoop();
    var stopP = new Promise(function(r){ stopRes = r; }), stopped = false; stopP.then(function(){ stopped = true; });
    if(name === '__saga') skip.classList.add('on');
    try{ await Promise.race([SCENES[name](), stopP]); }catch(e){}
    if(!stopped && st.deadP){ try{ await Promise.race([st.deadP, stopP]); }catch(e){} }
    stopRes = null; clearInterval(sadT); cleanStage(); busy = false; st.target = null; epLabel();
    if(!stopped) sched();
    return !stopped;
  }
  function sched(ms){ clearTimeout(tmr); if(!on || animOff() || R.matches) return; tmr = setTimeout(function(){ if(document.hidden){ sched(4000); return; } play(); }, ms != null ? ms : 22000 + Math.random() * 20000); }
  function setOn(v){
    on = !!v; try{ localStorage.setItem('bb-bear2', on ? '1' : '0'); }catch(e){}
    if(!on) fadeOut(); else sched(8000);
  }
  new MutationObserver(function(){ if(fading) return; if(animOff()) fadeOut(); else { if(!on){ on = true; try{ localStorage.setItem('bb-bear2', '1'); }catch(e){} } if(!busy) sched(20000); } epLabel(); }).observe(document.documentElement, {attributes:true, attributeFilter:['class']});

  /* the story plays only when someone asks for it */
  function epLabel(){
    var n = (saga % EPS.length) + 1, t = 'Episode ' + n + ': ' + EPS[saga % EPS.length].name;
    Array.prototype.forEach.call(document.querySelectorAll('.bbEpL'), function(el){ el.textContent = el.dataset.long ? 'Bear story, episode ' + n : 'Bear story ' + n; });
    Array.prototype.forEach.call(document.querySelectorAll('.bbEpB'), function(b){ b.title = 'Watch ' + t; b.setAttribute('aria-label', 'Watch the bear story, ' + t); b.disabled = busy && lastScene === '__saga'; });
  }
  function watchEp(){ if(fading) return; if(busy){ if(lastScene === '__saga') return; hardStop(); } setTimeout(function(){ play('__saga', true); }, 60); }
  var PLAYI = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/></svg>';
  function addEpButtons(){
    var s = document.getElementById('bbAnimS');
    if(s && !document.getElementById('bbEpS')){ var b = document.createElement('button'); b.type = 'button'; b.id = 'bbEpS'; b.className = 'animT bbEpB'; b.innerHTML = PLAYI + '<span class="animTL bbEpL"></span>'; s.insertAdjacentElement('afterend', b); }
    var m = document.querySelector('#moreM [data-mm=bearnow]');
    if(m && !document.getElementById('bbEpM')){ var c = document.createElement('button'); c.type = 'button'; c.id = 'bbEpM'; c.setAttribute('role', 'menuitem'); c.dataset.mm = 'bearep'; c.className = 'bbEpB'; c.innerHTML = '<svg class="i" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/></svg><span class="bbEpL" data-long="1"></span>'; m.insertAdjacentElement('afterend', c); }
    epLabel();
  }
  document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('.bbEpB')) watchEp(); });
  addEpButtons();


  /* Dec 28: the bear reacts to the shop: cheers when a brownie is added, celebrates when an order is sent, says hi on hover */
  var lastReact = -99, lastHi = -99;
  function react(kind, x){
    if(!on || animOff() || fading) return;
    var now = performance.now() / 1000;
    var line = kind === 'add' ? pick(['Great pick!', 'Yum, good choice!', 'One more? I won\u2019t tell', 'That one\u2019s my favourite', 'Ooh, fudgy!']) : null;
    if(busy){ if(lastScene !== '__saga' && !st.dead && line && now - lastReact > 2.5){ lastReact = now; say(line, 1100); hop(1); } return; }
    if(kind === 'add' && now - lastReact < 7) return;
    lastReact = now; window.__bbCheerLine = line; window.__bbCheerX = x;
    play(kind === 'sent' ? 'yay' : 'cheer', true);
  }
  document.addEventListener('click', function(e){
    if(!e.target.closest || (document.body && document.body.classList.contains('admin'))) return;
    var add = e.target.closest('#shop [data-q][data-d="1"]');
    if(add){ var r = add.getBoundingClientRect(), lr = layer.getBoundingClientRect(); react('add', r.left + r.width / 2 - lr.left); return; }
    var go = e.target.closest('#waBtn,#igBtn');
    if(go && go.getAttribute('aria-disabled') !== 'true') react('sent');
  }, true);
  bearEl.addEventListener('pointerenter', function(){
    var now = performance.now() / 1000; if(!busy || st.dead || lastScene === '__saga' || now - lastHi < 5) return; lastHi = now;
    var pa = st.armFn; face('h', 'b'); st.armFn = function(t){ return [null, -150 + Math.sin(t * 14) * 25]; };
    say(pick(['Hi there!', 'Poke me, I dare you', 'Psst, the batch of 6 is the best', 'Hello, friend!', 'Want a brownie?']), 1200);
    setTimeout(function(){ st.armFn = pa || null; }, 1100);
  });
  window.bb3d = {react:react, play:play, setOn:setOn, get on(){ return on; }, get busy(){ return busy; }, scenes:NAMES};
  var wanted = window.bbBear && window.bbBear.wanted && window.bbBear.wanted();
  if(wanted) play(null, true); else sched(4000 + Math.random() * 3000);
})();
