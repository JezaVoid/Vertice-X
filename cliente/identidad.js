// VÉRTICE X: identidad visual. Solo cambia colores, letras y logotipo; las posiciones y funciones quedan igual.
// Se carga al final y todas sus reglas empiezan con "html body" para ganar sobre los estilos anteriores.
(function(){
const contorno=(c,n)=>[[n,0],[-n,0],[0,n],[0,-n]].map(([x,y])=>`drop-shadow(${x}px ${y}px 0 ${c})`).join(' ')+` drop-shadow(${n*2}px ${n*2}px 0 #17171a40)`;
const B='#FFFFFF',N='#F2F2F3',R='#D50F1F',RO='#8E0812',K='#17171A',L='#D6D6DA';
const T="'Exo 2',Impact,sans-serif",X="Barlow,system-ui,sans-serif";
const LOGO=()=>window.ESCUDO||'X'; // el escudo se dibuja en bienvenida.js
const CORTE='border-radius:4px 16px 4px 16px';
const css=document.createElement('style');css.id='identidad';
const reglas=`
body{font-family:${X}}
button,select,input{font-family:${X}}
button:focus-visible,select:focus-visible,.foco{outline:4px solid ${K}!important;outline-offset:2px}
.vx{height:1.25em;width:auto;vertical-align:-.3em;margin-left:.12em}

/* portada y menús */
#portada{background:linear-gradient(90deg,${B} 0 38%,#fffd 50%,#fff0 75%);color:${K}}
#portada h1{font:italic 900 clamp(48px,10vh,108px)/1 ${T};color:${K}}
#portada h1 b{color:${R}}#portada h1 .vx{display:block;height:1.2em;margin-bottom:.1em}
.lamparas i{background:${R};box-shadow:none;transform:skewX(-24deg);border-radius:2px}
#menu{background:linear-gradient(90deg,${B} 0 38%,#ffffffd9 55%,#ffffff70);color:${K}}
#mRes div[style]{color:${R}!important;font-weight:700}
.pant h2,#res h2{font:italic 900 clamp(30px,6vh,56px)/1.1 ${T};border-left:0;padding-left:0;color:${K}}
.pant h2::before,#res h2::before{content:'';display:inline-block;width:.34em;height:.8em;margin-right:.3em;background:${R};transform:skewX(-24deg)}
.pant[id=p-principal] h2::before{display:none}
.pant .op,.pant .cuantos button,.cuantos button{font-family:${T};font-weight:900;background:${N};color:${K};border-left:0;${CORTE}}
.pant .op{font-size:clamp(20px,3.6vh,30px)}
.pant .op:hover,.pant .op:focus-visible,.pant .op.foco{background:${R};color:${B}}
.cuantos button.si{background:${R};color:${B};border-color:${K}}
.pant .sig,.grande,#emp{font:italic 900 clamp(20px,3.4vh,28px) ${T};background:${R};color:${B};${CORTE}}
.plano,#volver,#atras{background:${N};color:${K};${CORTE};border:2px solid ${L}}
.pant .sig:disabled,#emp:disabled{background:${L};color:#4A4A50}
#menu select,#menu input:not([type=checkbox]):not([type=range]){background:${B};color:${K};border:2px solid ${L}}
input[type=range],input[type=checkbox],progress{accent-color:${R}}
#resumenDatos{background:${N};${CORTE}}
#ayudaPanel{background:${N};border-left-color:${R};color:${K}}
#conecta{color:${K}}
#p-sala .puesto,.puesto{background:${N};color:${K};${CORTE}}
.puesto input{background:${B};color:${K};border:2px solid ${L}}
.qrj:empty{background:${B}}
/* contorno alrededor del auto y del piloto en las tarjetas y el celular (el del garaje va en personalizar.js); el lienzo va sin fondo para que no se marque el cuadro */
.puesto canvas.previa,.puesto .figuras canvas,#miAuto canvas,#mVista canvas{background:none!important;filter:${contorno(K,2)}}
.ensala .puesto.otro .figuras canvas{filter:${contorno(K,1)}}
.puesto strong{font-family:${X};background:${K};color:${B}}
.puesto strong.listo{background:#146C3A;color:${B}}.puesto strong.fuera{background:${L};color:${K}}
#p-resultados #res table{background:${N};${CORTE};padding:6px}
#circuitos{background:#fffffff7;color:${K};font-family:${X}}
#circuitos h2{font-family:${T}}
#circuitos header button{background:${N};color:${K}}#circuitos header button.on{background:${R};color:${B}}
.circuito{background:${N};color:${K}}.circuito.on{border-color:${R}}.circuito em{color:${R}}
.circuito canvas{background:${K}e6}
#circuitos footer{background:${B}}
#pausa{background:#ffffffe0}
#bPausa,#salir{background:${B};color:${K};border:2px solid ${K}}
.pant.activa{animation:vxEntra .2s ease-out}

/* carrera */
#hud,.vista .ph{background:none;border:0;padding:0;min-width:0;clip-path:none;border-radius:0;font-size:16px;line-height:1.3;color:${B}}
.vista .ph{font-size:clamp(9px,1.7vh,14px)}
.n3 .vista:nth-child(2) .ph,.n4 .vista:nth-child(even) .ph{border:0;display:flex;flex-direction:column;align-items:flex-end}
.hc{width:12.25em;border-color:inherit;border-radius:.6em;overflow:hidden;background:#15181cee;font-variant-numeric:tabular-nums}
.hn{padding:.2em .9em;font-weight:700;background:#15181c;border-left:.45em solid;border-color:inherit}
.hpos{background:${R};padding:0 .7em;display:flex;align-items:baseline;gap:.4em;font-family:${T};font-style:italic;font-weight:900}
.hc .hpos strong{display:inline;font:inherit;font-size:4.6em;line-height:1.15}.hpos small{font-size:1.7em}
.hv{background:${B};color:${K};padding:.35em .9em .7em;font-family:${T};font-weight:900}
.hv>div:first-child{display:flex;justify-content:space-between;align-items:baseline;font-size:1.2em}.hv b{font-size:2em}
.hb{display:flex;gap:.25em}.hb i{flex:1;height:.5em;border-radius:2px;background:#d8dbe0}.hb i.si{background:${R}}
.ht{padding:.4em .9em .5em;font-size:.9em}.ht>div{display:flex;justify-content:space-between;gap:.5em}.ht em{font-style:normal;color:#b4bac4}
.ha{display:flex;flex-direction:column;align-items:flex-start;gap:.25em;margin-top:.45em;max-width:14em;font-size:.85em;font-weight:700}
.n3 .vista:nth-child(2) .ha,.n4 .vista:nth-child(even) .ha{align-items:flex-end}
.ha .av{display:block;background:#15181ce6;border-radius:4px;padding:.15em .6em}.ha .av.san{background:#ffd60a;color:${K};order:-1}
.n3 .ht,.n4 .ht,.n3 .hb,.n4 .hb,.n3 .av:not(.fijo):not(.san),.n4 .av:not(.fijo):not(.san){display:none}

#vel:empty{display:none}
#vel svg,.vista .pv svg{display:block;width:100%;overflow:visible;font-family:${T};font-weight:900;font-style:italic;text-anchor:middle;fill:#fff}
.pv .fondo,#vel .fondo{fill:#17171Acc;stroke:#ffffff22;stroke-width:2}
.pv .franja,#vel .franja{stroke:${R};stroke-width:6;fill:none}
.pv .pista,#vel .pista,.pv .arco,#vel .arco{fill:none;stroke:#ffffff22;stroke-width:10;stroke-linecap:round}.pv .arco,#vel .arco{stroke:${R};stroke-dasharray:0 100}
.pv .kmh,#vel .kmh{font-size:40px}.pv .kmh.rapido,#vel .kmh.rapido{fill:#ffd60a}.pv .uni,#vel .uni{font-size:13px;fill:#b9bdc7}
.pv .marcha rect,#vel .marcha rect{fill:#fff}.pv .marcha text,#vel .marcha text{font-size:34px;fill:#17171A}
.pv .marcha.salta,#vel .marcha.salta{animation:salta .25s ease-out;transform-origin:163px 63px}
@keyframes salta{40%{transform:scale(1.25)}}
.pv .luces circle,#vel .luces circle{fill:#ffffff22}.pv .luces circle.on,#vel .luces circle.on{fill:var(--c)}
.pv .luces.parpadea circle.on,#vel .luces.parpadea circle.on{animation:parpadea .18s steps(2,start) infinite}
@keyframes parpadea{to{opacity:.2}}
.pv .drs,#vel .drs{opacity:.25;font-size:11px}.pv .drs rect,#vel .drs rect{fill:none;stroke:#fff}
.pv .listo,#vel .listo,.pv .activo,#vel .activo{opacity:1}
.pv .drs.listo rect,#vel .drs.listo rect{stroke:#4ade80}.pv .drs.activo rect,#vel .drs.activo rect{fill:#2563eb;stroke:#60a5fa}
.pv .luces,.pv .drs{display:none}
.vista .pa,#aviso{font-family:${T};text-shadow:0 2px 6px #000,0 0 2px #000}
#reglasLocal input{width:22px;height:22px;vertical-align:middle;accent-color:#d60f1f}
#aviso{font-size:22px;max-width:min(380px,40vw)}
.ha .av{font-size:clamp(17px,2.6vh,26px)}
.noacel,.ha .av.noacel,#aviso.noacel{background:#ffd60a;color:#17171A;text-shadow:none;border-radius:8px;padding:.25em .7em;font-weight:800}
#aviso.noacel{left:50%;right:auto;bottom:auto;top:calc(9% + 250px);transform:translateX(-50%);max-width:none;white-space:nowrap;font-size:30px}
#privacidad{list-style:disc;display:grid;gap:8px;font-size:17px;line-height:1.4;max-width:640px;color:#17171A;background:#fff;border-radius:10px;padding:14px 18px 14px 34px}
#info{background:#fffffff0;color:${K};padding:4px 10px;${CORTE}}#info:empty{display:none}
#intro{background:#fffffff0;color:${K};border-left-color:${R}}#intro b{font-family:${T};font-weight:900;font-size:clamp(34px,7vh,52px)}
#tablaViva{color:${B};text-shadow:0 1px 3px #000}
#vistas.n3::before{background:${K}}

/* celular: menús */
#mando{background:${B};color:${K};font-family:${X}}
#mando header b,#mTitulo,#mEntrada h2{font-family:${T};font-weight:900}
#mando header b{font-size:18px}
#mando button,#mando #mCruz button{font-family:${X};background:${N};color:${K};border-color:${L}}
#mando #mPestanas button{border-width:2px}
#mando #mPestanas button.si{background:${R};color:${B};border-color:${R}}
#mando #mCruz button{background:#f4f4f6;border:3px solid ${K}}
#mando #mCruz #mOk{background:${R};color:${B}}
#mando #mCruz #mAtras{background:${K};color:${B}}
#mando #mListo{background:${R};color:${B};border:4px solid ${K};border-radius:14px;font-weight:900}
#mando #mListo.si{background:#15803d}
#mando::before{content:'';position:absolute;left:36%;width:24%;top:0;height:7px;background:repeating-conic-gradient(${K} 0 25%,${B} 0 50%) 0 0/8px 8px}
#mando #mCuerpo{background:#f4f4f6;border-bottom:5px solid ${R};border-radius:12px}
#mando button:active{filter:brightness(.82)}
#mPantalla,#mVista,.mFila{background:${N}}
.mFila.si{border-color:${R}}.mFila u{background:${K};color:${B}}
#mFoco{background:${R};color:${B}}
#mEntrada{background:${B};color:${K};font-family:${X}}
#mEntrada input{border-color:${L}}
#mEntrada button{background:${N};color:${K};${CORTE};border:2px solid ${L}}#mEntrada button.pri{background:${R};color:${B};border-color:${R}}
#mEntrada p{color:${RO};font-weight:700}
#mEntrada form .vx{height:60px;align-self:flex-start}
#mToast{background:${R}!important;color:${B}!important}

/* celular: control de carrera, blanco y rojo con pedales */
#pad{background:${B};color:${K};grid-template-columns:2.9fr minmax(130px,1.35fr) 3.9fr!important}

#pad .pedal{display:block;background:#f4f4f6;font-family:${T};font-weight:900;overflow:hidden}
.forma,.cara{position:absolute;pointer-events:none;-webkit-mask:var(--m) 0 0/100% 100% no-repeat;mask:var(--m) 0 0/100% 100% no-repeat}
#f .forma{left:9%;right:9%;top:16%;bottom:6%;--m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpath d='M13 0H87Q93 0 93.500 6L100 92Q100 100 92 100H8Q0 100 0 92L6.500 6Q7 0 13 0Z'/%3E%3C/svg%3E")}
#a .forma{left:6%;right:6%;top:13%;bottom:3%;--m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpath d='M22 0H78Q84 0 85 6L100 92Q101 100 92 100H8Q-1 100 0 92L15 6Q16 0 22 0Z'/%3E%3C/svg%3E")}
.forma{background:${K}}.cara{inset:5px;background:${B}}
#f .cara{background:${R}}
#pad .pedal i{opacity:1;background:#f3bcc1}#pad #f i{background:#8f0712}
.cara::before,.cara::after{content:'';position:absolute;left:30%;right:30%;height:8px;border-radius:4px;background:currentColor;opacity:.18;z-index:1}
.cara::before{top:7%}.cara::after{bottom:7%}
.letras{position:absolute;inset:16% 0 3%;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
#f .letras{color:${B}}#a .letras{color:${K}}#f .cara{color:${B}}#a .cara{color:${K}}
.letras span{font-size:clamp(18px,6vmin,28px)}#pad .letras b{font-size:clamp(38px,15vmin,72px);line-height:1.05}#pad #f .letras b{font-size:clamp(32px,12vmin,52px)}
#pad .letras em{font:700 13px ${X};font-style:normal;padding:0}
/* el DRS va arriba del freno, separado por un hueco para no frenar sin querer */
#pad{grid-template-rows:minmax(0,35fr) minmax(0,10fr) minmax(0,52fr);row-gap:0!important}
#pad #drs{grid-column:1;grid-row:1;border-radius:16px;background:#d5d5da;color:#55565f;font:800 clamp(16px,5.4vmin,24px) ${X};touch-action:none}
#pad #drs.listo{background:${K};color:${B};border-bottom:5px solid ${R};font-size:clamp(26px,9vmin,40px)}#pad #drs.activo{background:#0a9d45;color:#fff;font-size:clamp(26px,9vmin,40px)}
#pad #drs{position:relative;overflow:hidden;border:5px solid ${K}!important}#pad #drs.activo::after{content:'';position:absolute;left:0;bottom:0;height:12px;background:#06652c;width:100%;animation:drsVacia 2.5s linear forwards}
@keyframes drsVacia{to{width:0}}
#pad #f{grid-column:1;grid-row:3}#pad #centro{grid-column:2;grid-row:1/-1}#pad #a{grid-column:3;grid-row:1/-1}
#f .cara::after{bottom:3%}#f .letras{inset:18% 0 9%}
#centro{color:${K};position:relative;text-align:center}
#centro::before{content:'';height:8px;flex:none;background:repeating-conic-gradient(${K} 0 25%,${B} 0 50%) 0 0/8px 8px}
#cstat{line-height:1.15}#cstat:empty{display:none}
#pad #centro button{font-family:${X};background:${K};color:${B}}
#pad #centro #go{background:#f4f4f6;color:${K};border-bottom:5px solid ${R};padding:6px 8px;font-size:13px}
.barra{display:block;position:relative;height:18px;margin:12px 4px 10px;border-radius:9px;background:#d9d9de}
.barra::before{content:'';position:absolute;left:50%;top:-9px;width:3px;margin-left:-1.5px;height:36px;background:${K}}
#punto{position:absolute;left:50%;top:-1px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:${R};border:3px solid ${B};box-shadow:0 1px 4px #0006;display:none}
#giro{display:block;font-size:12px;color:${R};min-height:15px}
#datos{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#f4f4f6;border-bottom:5px solid ${R};border-radius:12px;font-family:${T};font-weight:900;line-height:1}
#datos small{font:700 11px ${X};color:#6b6c75}#datos strong{font-size:clamp(28px,12vmin,54px)}#datos #cVel{color:${R};font-size:clamp(28px,11vmin,42px);border-top:2px solid ${R};margin-top:4px;padding-top:4px;min-width:60%}
#pad #centro select{width:100%;font-size:14px;padding:4px}
#centro summary{font-size:12px}
#centro details[open]{position:absolute;left:0;right:0;bottom:64px;max-height:75%;overflow:auto;background:${B};border:2px solid ${K};border-radius:12px;padding:8px;z-index:5}
#pad #centro #r{background:${K}!important;padding:10px 6px;font-size:14px}
#pad #centro button.on,#pad #centro button.si{outline:3px solid ${R}}

/* calibración: mismos colores que el resto */
#mCal{background:${B};color:${K}}#mando #mCal #mCentrar{background:${R};color:${B}}
/* en la tele la calibración es la carga del mapa: igual que la pantalla de carga */
#calibra{background:${R};color:${B}}#calibra .marca{font:italic 900 clamp(26px,5vh,46px)/1 ${T};text-shadow:3px 3px 0 ${K}}#calibra .marca .vx path:first-of-type{stroke:${B};stroke-width:7}
#calibra .volantes svg{background:${B};border-radius:50%;padding:7px;box-sizing:border-box}#calibra .riel{background:${K};border-radius:0;transform:skewX(-20deg)}#calibra .riel i{background:${B}}
#calibra .ok{color:#ffd60a}#calibra button{background:${K};color:${B};border:2px solid ${K}}#calibra button.sig{background:${B};border-color:${B};color:${R}}#calibra button.foco,#calibra button:focus-visible{outline-color:#ffd60a!important}

#carga{display:none}
@keyframes vxEntra{from{opacity:0;clip-path:polygon(0 0,0 0,0 100%,0 100%);transform:translateX(-14px)}to{clip-path:polygon(0 0,130% 0,100% 100%,0 100%)}}
@media (prefers-reduced-motion:reduce){.pant.activa{animation:none}}`;
// antepone "html body" a cada selector para que estas reglas manden sin importar el orden de carga
css.textContent=reglas.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[{}])\s*([^{}@]+)\{/g,(m,a,sel)=>{
  if(/^(from|to|\d+%)$/.test(sel.trim()))return m;
  return a+sel.split(/,(?![^(]*\))/).map(s=>{s=s.trim();return s==='body'?'html body':s.startsWith('#identidad')?s:'html body '+s}).join(',')+'{'});
document.head.append(css);

// logotipo
const $=id=>document.getElementById(id);
const h1=document.querySelector('#portada h1');if(h1)h1.innerHTML='VÉRTICE <b>X</b>';
const principal=document.querySelector('#p-principal h2');if(principal)principal.innerHTML='VÉRTICE '+LOGO();
const entrada=document.querySelector('#mEntrada form');if(entrada)entrada.insertAdjacentHTML('afterbegin',LOGO());
// en el celular la entrada se redibuja: se le vuelve a poner el logotipo
const caja=$('mEntrada');if(caja)new MutationObserver(()=>{const f=caja.querySelector('form');if(f&&!f.querySelector('.vx'))f.insertAdjacentHTML('afterbegin',LOGO())}).observe(caja,{childList:true});
const carga=$('carga');if(carga)carga.remove();
})();
// lectura desde el sillón, tutorial legible y velocímetro que no tapa la sanción en pantallas bajas
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#menu .pant small,#menu .pant .op small{font-size:max(15px,1.9vh)}
@media (min-width:1700px) and (min-height:950px){#menu .pant:not(#p-rapida){zoom:1.2}}
.enTuto:not(:empty){background:#15181ce6;border-radius:10px;padding:.35em .7em}
.ha .av.san{font-size:clamp(12px,1.8vh,18px);padding:.1em .45em}
@media (max-height:520px){.vista .pv{width:84px}.vista .ph .av.san{white-space:nowrap;font-size:11px}}`}));
