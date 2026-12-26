// VÉRTICE X: identidad visual. Solo cambia colores, letras y logotipo; las posiciones y funciones quedan igual.
// Se carga al final y todas sus reglas empiezan con "html body" para ganar sobre los estilos anteriores.
(function(){
const B='#FFFFFF',N='#F2F2F3',R='#D50F1F',RO='#8E0812',K='#17171A',L='#D6D6DA';
const T="'Exo 2',Impact,sans-serif",X="Barlow,system-ui,sans-serif";
const LOGO=(a,b)=>'<svg class="vx" viewBox="50 10 170 150" aria-hidden="true"><path d="M50 10H104L220 160H166Z" fill="'+a+'"/><path d="M166 10H220L104 160H50Z" fill="'+b+'"/></svg>';
const CORTE='border-radius:4px 16px 4px 16px';
const css=document.createElement('style');css.id='identidad';
const reglas=`
body{font-family:${X}}
button,select,input{font-family:${X}}
button:focus-visible,select:focus-visible,.foco{outline:4px solid ${K}!important;outline-offset:2px}
.vx{height:.8em;width:auto;vertical-align:-.04em;margin-right:.22em}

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
.puesto canvas.previa,.puesto .figuras canvas,#miAuto canvas,.qrj:empty{background:${B}}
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
.pv .fondo,#vel .fondo{fill:#17171Acc;stroke:#ffffff22;stroke-width:2}.pv svg.boost .fondo,#vel svg.boost .fondo{stroke:#38bdf8;stroke-width:4;filter:drop-shadow(0 0 7px #38bdf8)}
.pv .franja,#vel .franja{stroke:${R};stroke-width:6;fill:none}
.pv .pista,#vel .pista,.pv .arco,#vel .arco{fill:none;stroke:#ffffff22;stroke-width:10;stroke-linecap:round}.pv .arco,#vel .arco{stroke:${R};stroke-dasharray:0 100}
.pv .kmh,#vel .kmh{font-size:40px}.pv .kmh.rapido,#vel .kmh.rapido{fill:#ffd60a}.pv .uni,#vel .uni{font-size:13px;fill:#b9bdc7}
.pv .marcha rect,#vel .marcha rect{fill:#fff}.pv .marcha text,#vel .marcha text{font-size:34px;fill:#17171A}
.pv .marcha.salta,#vel .marcha.salta{animation:salta .25s ease-out;transform-origin:163px 63px}
@keyframes salta{40%{transform:scale(1.25)}}
.pv .luces circle,#vel .luces circle{fill:#ffffff22}.pv .luces circle.on,#vel .luces circle.on{fill:var(--c)}
.pv .luces.parpadea circle.on,#vel .luces.parpadea circle.on{animation:parpadea .18s steps(2,start) infinite}
@keyframes parpadea{to{opacity:.2}}
.pv .drs,#vel .drs,.pv .ot,#vel .ot{opacity:.25;font-size:11px}.pv .drs rect,#vel .drs rect,.pv .ot rect,#vel .ot rect{fill:none;stroke:#fff}
.pv .listo,#vel .listo,.pv .activo,#vel .activo{opacity:1}
.pv .drs.listo rect,#vel .drs.listo rect{stroke:#4ade80}.pv .drs.activo rect,#vel .drs.activo rect{fill:#2563eb;stroke:#60a5fa}
.pv .ot.activo rect,#vel .ot.activo rect{fill:#7b2cbf;stroke:#c084fc}
.pv .ot rect.queda,#vel .ot rect.queda{fill:#c084fc;stroke:none}
.pv .pista2,#vel .pista2{fill:#ffffff22}.pv .bat,#vel .bat{fill:#4ade80}.pv .bat.baja,#vel .bat.baja{fill:#ffd60a}
.pv .luces,.pv .drs,.pv .ot{display:none}
.vista .pa,#aviso{font-family:${T};text-shadow:0 2px 6px #000,0 0 2px #000}
#info{background:#fffffff0;color:${K};padding:4px 10px;${CORTE}}#info:empty{display:none}
#intro{background:#fffffff0;color:${K};border-left-color:${R}}#intro b{font-family:${T};font-weight:900;font-size:clamp(34px,7vh,52px)}
#tablaViva{color:${B};text-shadow:0 1px 3px #000}
#vistas.n3::before{background:${K}}

/* celular: menús */
#mando{background:${B};color:${K};font-family:${X}}
#mando header b,#mTitulo,#mEntrada h2{font-family:${T};font-weight:900}
#mando header b{font-size:18px}
#mando button,#mando #mCruz button{font-family:${X};background:${N};color:${K};border-color:${L}}
#mando #mPestanas button.si,#mando #mOk{background:${R};color:${B};border-color:${R}}
#mando #mAtras{background:${K};color:${B};border-color:${K}}
#mando button:active{filter:brightness(.82)}
#mPantalla,#mVista,.mFila{background:${N}}
.mFila.si{border-color:${R}}.mFila u{background:${K};color:${B}}
#mFoco{background:${R};color:${B}}
#mEntrada{background:${B};color:${K};font-family:${X}}
#mEntrada input{border-color:${L}}
#mEntrada button{background:${N};color:${K};${CORTE};border:2px solid ${L}}#mEntrada button.pri{background:${R};color:${B};border-color:${R}}
#mEntrada p{color:${RO};font-weight:700}
#mEntrada form .vx{height:44px;align-self:flex-start}
#mToast{background:${R}!important;color:${B}!important}

/* celular: control de carrera (mismas posiciones y tamaños) */
#pad{background:${B};color:${K}}
#pad .pedal{font-family:${T};font-weight:900}
#pad .pedal em{font-family:${X}}
#f{background:${R};color:${B}}
#a{background:${N};color:${K};box-shadow:inset 0 0 0 4px ${K}}
#a i{background:${R}}
#centro{color:${K}}
#pad #centro button{font-family:${X};background:${K};color:${B}}
#pad #centro #o{background:${RO}!important}#pad #centro #b{background:${R}!important}
#pad #centro #q{background:#3A3A40}#pad #centro #r{background:${K}!important}
#pad #centro button.on,#pad #centro button.si{outline:3px solid ${R}}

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
const h1=document.querySelector('#portada h1');if(h1)h1.innerHTML=LOGO(R,K)+'VÉRTICE <b>X</b>';
const principal=document.querySelector('#p-principal h2');if(principal)principal.innerHTML=LOGO(R,K)+'VÉRTICE X';
const entrada=document.querySelector('#mEntrada form');if(entrada)entrada.insertAdjacentHTML('afterbegin',LOGO(R,K));
// en el celular la entrada se redibuja: se le vuelve a poner el logotipo
const caja=$('mEntrada');if(caja)new MutationObserver(()=>{const f=caja.querySelector('form');if(f&&!f.querySelector('.vx'))f.insertAdjacentHTML('afterbegin',LOGO(R,K))}).observe(caja,{childList:true});
const carga=$('carga');if(carga)carga.remove();
})();
