// Menú principal: botones por importancia con icono, y la escena a un lado sin taparse.
(function(){
const R='#D50F1F',K='#17171A';
const css=document.createElement('style');css.textContent=`
html body #menu{background:linear-gradient(90deg,#fff 0,#fffffff2 min(44vw,640px),#fff0 min(64vw,940px))}
html body #p-principal.activa{display:grid;grid-template-columns:repeat(6,1fr);gap:clamp(8px,1.6vh,16px);width:min(640px,48vw);margin:auto 0}
html body #p-principal h2{grid-column:1/-1;font-size:clamp(40px,9vh,86px);line-height:1}
html body #p-principal .op{display:grid;grid-template-columns:auto 1fr;align-content:center;align-items:center;column-gap:14px;min-width:0;padding:clamp(8px,1.6vh,18px) 16px;font-size:clamp(20px,3.4vh,30px);line-height:1.1;border:3px solid transparent}
html body #p-principal .op svg{grid-row:span 2;width:clamp(28px,5.4vh,46px);height:clamp(28px,5.4vh,46px);fill:none;stroke:${R};stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
html body #p-principal .op small{font-size:clamp(13px,1.8vh,16px);line-height:1.3;opacity:1;color:#4A4950}
html body #opRapida{order:1;grid-column:1/-1;background:${R};color:#fff;padding-block:clamp(14px,3vh,30px);font-size:clamp(28px,5.4vh,48px)}
html body #opCont{order:2}html body #opCamp{order:3}html body #p-principal #opEnLinea{order:3}
html body #p-principal #opPractica,html body #p-principal #opReto,html body #p-principal #opPerso,html body #p-principal #opCont,html body #p-principal #opCamp,html body #p-principal #opEnLinea{grid-column:span 2;grid-template-columns:1fr;row-gap:4px;align-content:start}
html body #p-principal #opPractica svg,html body #p-principal #opReto svg,html body #p-principal #opPerso svg,html body #p-principal #opCont svg,html body #p-principal #opCamp svg,html body #p-principal #opEnLinea svg{grid-row:auto}
html body #opPractica{order:4}html body #opReto{order:5}html body #opPerso{order:6}
html body #p-principal #opLogros,html body #p-principal #opAjustes,html body #p-principal #opAyuda{order:7;grid-column:span 2;padding-block:clamp(5px,.9vh,10px);font-size:clamp(17px,2.4vh,22px);background:transparent;border-color:#D6D6DA}
html body #p-principal #opLogros small,html body #p-principal #opAjustes small,html body #p-principal #opAyuda small{display:none}
html body #p-principal #opLogros svg,html body #p-principal #opAjustes svg,html body #p-principal #opAyuda svg{grid-row:auto;width:24px;height:24px}
html body #p-principal #opRapida svg,html body #p-principal #opRapida small{stroke:#fff;color:#fff}
/* opción elegida: igual con ratón, teclado o celular */
html body .pant .op,html body .pant .sig,html body .pant .plano{transition:transform .12s,background-color .12s}
html body .pant .op:hover,html body .pant .op:focus-visible,html body .pant .op.foco,html body .pant .sig:hover,html body .pant .sig.foco,html body .pant .plano:hover,html body .pant .plano.foco{transform:translateX(6px)}
html body #p-principal .op:hover,html body #p-principal .op:focus-visible,html body #p-principal .op.foco{background:${R};color:#fff;border-color:${K};outline:none!important;box-shadow:0 0 0 3px ${K},0 8px 18px #0004}
html body #p-principal .op:hover :is(svg,small),html body #p-principal .op:focus-visible :is(svg,small),html body #p-principal .op.foco :is(svg,small){stroke:#fff;color:#fff}
/* con 10 pilotos la tabla es más alta: filas juntas y los botones siempre a la vista */
html body #p-cajas{width:min(1150px,calc(100vw - 80px));max-width:none}
html body .tCols{display:grid;grid-template-columns:330px 1fr;gap:16px;align-items:start;text-align:left}
html body .tCols>div{display:flex;flex-direction:column;gap:10px;min-width:0}
html body .tCajas{display:grid;gap:8px}
html body .tCaja{display:grid;grid-template-columns:120px 1fr;grid-template-rows:auto 1fr}
html body .tCaja>:first-child{grid-row:span 2;display:flex;align-items:center;padding:6px}
html body .tGrupos{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
html body .tCosas{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
html body .tNiveles{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-top:10px}
@media (max-width:1100px){html body .tGrupos{grid-template-columns:repeat(3,1fr)}html body .tCosas{grid-template-columns:repeat(3,1fr)}}
@media (max-width:760px){html body .tCols{grid-template-columns:1fr}html body .tNiveles{grid-template-columns:repeat(3,1fr)}}
html body #p-resultados #res td{padding-block:1px;line-height:1.25}
html body #p-resultados>.pie{position:sticky;bottom:0;background:#fff;box-shadow:0 34px 0 #fff;padding:8px;border-radius:10px;z-index:1}
html body #qrInicio{top:16px;bottom:auto}
html body #avisoSon{left:auto;right:12px}
html body #p-ajustes label:has(#auto){flex-direction:row-reverse}
@media (max-width:900px){html body #p-principal.activa{width:min(640px,60vw);gap:8px}
  html body #p-principal .op:not(#opRapida){padding:8px 6px;font-size:clamp(14px,2.1vw,20px)}
  html body #p-principal .op small{font-size:12px}}
@media (max-height:520px){html body #p-principal.activa{gap:6px}
  html body #p-principal h2{font-size:34px}
  html body #p-principal .op{padding-block:4px;row-gap:0}
  html body #p-principal .op small{display:none}
  html body #p-principal .op svg{width:22px;height:22px}}
@media (max-width:600px){html body #p-principal.activa{width:100%;grid-template-columns:repeat(2,1fr)}
  html body #p-principal h2{font-size:38px;margin-top:80px;white-space:nowrap}
  html body #p-principal .op{grid-column:span 1!important}
  html body #p-principal #opRapida{grid-column:1/-1!important}
  html body #p-principal .op:not(#opRapida){font-size:17px}
  html body #p-ajustes label{font-size:14px;gap:8px}
  html body #p-ajustes select{font-size:15px;min-width:0;max-width:55vw}}
@media (prefers-reduced-motion:reduce){html body .pant .op,html body .pant .sig,html body .pant .plano{transition:none}}`;
document.head.append(css);
const ICONOS={
  opRapida:'M13 2 4 14h7l-1 8 9-12h-7z',
  opCont:'M4 9l2-5h12l2 5M4 9h16M5 9v11h14V9M10 20v-6h4v6',
  opCamp:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v4M8 21h8M9 18h6',
  opPractica:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4M3 11c5-2 13-2 18 0M12 14v7',
  opReto:'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4',
  opEnLinea:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  opPerso:'M3 16v-4l2-5h14l2 5v4H3M3 12h18M6 16v3M18 16v3',
  opLogros:'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4',
  opAjustes:'M4 7h9M17 7h3M15 4v6M4 17h3M11 17h9M9 14v6',
  opAyuda:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.5 9a2.5 2.5 0 1 1 3.5 2.300c-.700.400-1 1-1 1.700M12 17h.01'};
for(const id in ICONOS){const b=$(id);if(!b)continue;b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+ICONOS[id]+'"/></svg>');
  b.addEventListener('pointerenter',()=>{if(son)son.tic()});
  console.assert(b.classList.contains('op'),'menú: '+id+' sin estilo')}
})();

// sin desplazamiento: columnas y tarjetas cuando la ventana da; si es muy chica se puede desplazar
{const c=document.createElement('style');c.textContent=`
html body .pant .opcion{display:grid;gap:5px;font-size:14px}
html body .pant .opcion .chips{display:flex;gap:6px}
html body .pant button.chip{flex:1;margin:0;padding:8px 6px;font:700 15px Barlow,system-ui,sans-serif;background:#fff;color:#17171b;border:2px solid #d9d9de;border-radius:9px;white-space:nowrap}
html body .pant button.chip.si{background:#D50F1F;border-color:#D50F1F;color:#fff}
html body #p-rapida h2{margin:0 0 6px;white-space:nowrap;font-size:clamp(26px,5.6vh,34px)}html body #p-rapida .pie{margin-top:8px}
html body #p-rapida #conecta.ok #qr,html body #p-rapida #conecta.ok #url{display:none}
html body #p-rapida #conecta.ok #estado{font-size:14px;color:#146C3A}html body #p-rapida #conecta.ok #estado::before{content:'✓ '}
html body #p-rapida #miTexto b{display:block;font:italic 900 clamp(22px,4.4vh,36px)/1.2 'Exo 2',Impact,sans-serif}
@media (min-width:1100px) and (min-height:560px){
html body #menu:has(#p-rapida.activa){background:linear-gradient(105deg,#D50F1F 0 62%,#a90c19 62%)!important}
html body #p-rapida.activa{position:fixed;left:24px;top:24px;bottom:24px;width:390px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:2.4vh;background:#fff;border-radius:16px;padding:20px 22px;margin:0}
html body #p-rapida .pie{display:flex;flex-direction:column;gap:10px;margin:0}html body #p-rapida .pie button{width:100%;margin:0}html body #p-rapida .pie .sig{order:-1;font-size:26px;min-height:60px}
html body #p-rapida #conecta{position:fixed;right:28px;top:26px;background:#fff;border-radius:14px;padding:10px 14px;max-width:420px}
html body #p-rapida #conecta.ok{border-radius:20px;padding:6px 14px;background:#e6f6ec}
html body #p-rapida #miAuto{position:fixed;left:438px;right:24px;top:24px;bottom:24px;display:block!important;background:none;box-shadow:none;padding:0;margin:0;pointer-events:none}
html body #p-rapida #miVista{position:absolute;right:0;bottom:11%;width:min(100%,(100vh - 140px)*1.926);height:auto;aspect-ratio:520/270;background:none!important}
html body #p-rapida #miPiloto{position:absolute;left:0;bottom:0;width:auto;height:min(42vh,420px);aspect-ratio:130/250}
html body #p-rapida #miTexto{position:absolute;left:calc(min(42vh,420px)*.52 + 14px);bottom:1.5vh;width:auto;color:#fff}}
@media (min-width:900px){
html body #p-ajustes.activa{display:grid;grid-template-columns:1fr 1fr;column-gap:32px;width:min(940px,100%);align-content:start;background:#fffffff2;border-radius:14px;padding:14px 20px}
html body #p-ajustes>:not(label),html body #mezcla>div:last-child{grid-column:1/-1}
html body #mezcla{grid-template-columns:1fr 1fr;column-gap:32px}}
html body #p-ajustes:has(#mezcla:not([hidden]))>label{display:none}
@media (min-width:1100px){
html body #perso{grid-template-columns:minmax(0,1fr) minmax(0,520px)}}`;
document.head.append(c)}
