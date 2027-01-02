// Pantallas del juego: menú principal, carrera local, sala, resumen, ajustes, pausa y resultados.
(function(){
const css=document.createElement('style');css.textContent=`
#menu{inset:0;left:0;top:0;transform:none;width:auto!important;max-width:none;max-height:none;border:0;border-radius:0;padding:4vh 4vw;overflow:auto;display:flex;flex-direction:column;background:linear-gradient(90deg,#10151fee,#10151fc4 55%,#10151f8c);text-align:left}
.pant{display:none;flex-direction:column;gap:clamp(8px,1.6vh,14px);width:min(520px,100%);margin:auto}.pant.activa{display:flex}
#p-sala{width:min(980px,100%)}#p-principal,#p-local,#p-rapida,#p-ajustes,#p-ayuda{margin-left:0}
.pant h2,#res h2{font:italic 800 clamp(36px,7vh,68px)/1 'Exo 2',Impact,sans-serif;border-left:10px solid #e1261c;padding-left:14px}
.pant p{opacity:.85;font-size:15px}
.pant .op{font:italic 800 clamp(24px,4.4vh,36px) 'Exo 2',Impact,sans-serif;text-align:left;padding:1vh 22px;background:#232c3d;border:0;border-left:6px solid #56627a;border-radius:6px;cursor:pointer;color:#fff}
.pant .op small{display:block;font:600 13px Barlow,system-ui;opacity:.75}.pant .op:hover,.pant .op:focus-visible{background:#e1261c;border-left-color:#fff}
.cuantos{display:flex;gap:10px}.cuantos button{flex:1;font:italic 800 40px 'Exo 2',Impact,sans-serif;padding:8px;background:#232c3d;border:3px solid transparent;border-radius:8px;color:#fff;cursor:pointer}.cuantos button.si{border-color:#ffd60a;background:#34486b}
.pie{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:6px}.pie .fin{margin-left:auto}
.pant .sig{font:italic 800 30px 'Exo 2',Impact,sans-serif;background:#e1261c;color:#fff;border:0;border-radius:6px;padding:10px 34px;cursor:pointer}.pant .sig:disabled{background:#555b66;cursor:default}
#menu select{font:700 18px Barlow,system-ui}
#menu #elegirPista{width:100%}#menu #elegirPista img{width:180px;height:101px}
#resumenDatos{background:#232c3d;border-radius:8px;padding:12px 16px;line-height:1.8}#resumenDatos i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:8px}
#p-sala #sala{gap:12px}#p-sala .puesto{background:#19202e}#p-resultados{width:min(680px,100%)}#p-resultados #res{text-align:center}
#p-resumen #res h2{display:none}#p-ayuda #ayudaPanel{display:block;max-width:none}#p-rapida #conecta{max-width:none}
#salir{display:none!important}#volver{display:none}
#bPausa{position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:3;display:none;font:700 14px Barlow,system-ui;padding:6px 16px;background:#15181ccc;cursor:pointer}
#pausa{position:fixed;inset:0;z-index:30;display:none;background:#0b0f17d9;align-items:center;justify-content:center}#pausa .pant{display:flex;width:min(360px,92vw)}

.pant.activa{animation:entra .18s ease-out}@keyframes entra{from{opacity:0;transform:translateX(-14px)}}
#celResumen{display:flex;flex-wrap:wrap;gap:12px}
@media (min-width:980px){#celResumen{position:fixed;right:2vw;top:12vh;width:320px;justify-content:flex-end;align-items:flex-start}}
#celResumen>div{background:#15181ce6;color:#fff;border-radius:8px;padding:8px;min-width:140px}#celResumen>div{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:15px}
#celResumen .q:not(:empty){background:#fff;padding:6px;border-radius:6px}
.fallos{display:flex;flex-direction:column;gap:6px}.fallos p{margin:0;opacity:1;font-weight:700}#pFallos:not(:empty) p{background:#15181ce6;color:#fff;border-radius:6px;padding:8px}.pant .fallos .op{font-size:clamp(17px,2.6vh,24px)}#pausa{overflow:auto}#pausa .pant{max-height:96vh;overflow:auto}
@media (prefers-reduced-motion:reduce){.pant.activa{animation:none}}`;
document.head.append(css);

const guarda=(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}},lee=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}};
const nuevoEl=(tag,attr={},...hijos)=>{const e=Object.assign(document.createElement(tag),attr);e.append(...hijos);return e};
const boton=(texto,clase,accion,id)=>{const b=nuevoEl('button',{className:clase,innerHTML:texto});if(id)b.id=id;b.onclick=()=>{b.blur();sonido();accion()};return b};
const menuEl=$('menu'),P={},atrasDe={principal:'portada',local:'principal',rapida:'principal',sala:'local',tipo:'sala',mini:'tipo',resumen:'sala',ajustes:'principal',privacidad:'ajustes',ayuda:'principal',reporte:'ajustes',enlinea:'principal',logros:'principal',resultados:'principal',cajas:'principal',camp:'principal'};
const etiqueta=id=>$(id).parentElement;
const piezas={vueltas:etiqueta('vueltas'),dif:etiqueta('dif'),linea:etiqueta('linea'),hora:etiqueta('hora'),clima:etiqueta('clima'),nitidez:etiqueta('nitidez'),graf:etiqueta('graf'),volumen:etiqueta('volumen'),auto:etiqueta('auto')};
const adapta=nuevoEl('select',{id:'adapta'},nuevoEl('option',{value:'1',textContent:'Sí'}),nuevoEl('option',{value:'0',textContent:'No'}));
try{adapta.value=localStorage.getItem('adapta')==='0'?'0':'1'}catch(e){}
adapta.onchange=()=>{try{localStorage.setItem('adapta',adapta.value)}catch(e){}};
// vueltas, dificultad y línea: botones a la vista (la lista queda oculta y sigue guardando el valor)
for(const[id,rotulo,texto]of[['vueltas','Vueltas',o=>o.value],['dif','Dificultad',o=>o.text],['linea','Línea de ayuda',o=>o.text]]){
  const s=$(id),fila=nuevoEl('span',{className:'chips'}),caja=nuevoEl('div',{className:'opcion'},nuevoEl('b',{textContent:rotulo}),fila);
  const marca=()=>[...fila.children].forEach((b,i)=>b.classList.toggle('si',i===s.selectedIndex));
  for(const o of s.options){const b=boton(texto(o),'chip',()=>{s.value=o.value;s.dispatchEvent(new Event('change'));marca()});b.setAttribute('aria-label',rotulo+': '+o.text);fila.append(b)}
  piezas[id].replaceWith(caja);s.hidden=true;caja.append(s);piezas[id]=caja;s.addEventListener('change',marca);s.marca=marca;
}
const oculto=nuevoEl('div',{hidden:true},etiqueta('jugadores'),etiqueta('modo'),$('cancelaSala'),$('volver'),$('atras'),piezas.vueltas,piezas.dif,piezas.linea,piezas.hora,piezas.clima);
function seccion(n,titulo,...hijos){P[n]=nuevoEl('section',{className:'pant',id:'p-'+n},...(titulo?[nuevoEl('h2',{textContent:titulo})]:[]),...hijos);return P[n]}
const pie=(...b)=>nuevoEl('div',{className:'pie'},...b);
const atras=()=>boton('Atrás (Esc)','plano',volver);
const op=(t,d,accion,id)=>boton(t+'<small>'+d+'</small>','op',accion,id);
let pant='principal';

// salir del campeonato recarga la página para recuperar la pista libre
function sinCampeonato(destino){
  if(!enCamp())return true;
  camp.activo=false;guardarCamp();guarda('pantalla',destino);guarda('menu','1');location.reload();return false;
}
function jugadores(n){if(nJug!==n){$('jugadores').value=n;$('jugadores').onchange()}[...cuantos.children].forEach(b=>b.classList.toggle('si',+b.textContent===n))}
const cuantos=nuevoEl('div',{className:'cuantos'},...[2,3,4].map(n=>boton(String(n),'',()=>jugadores(n))));
const resumenDatos=nuevoEl('div',{id:'resumenDatos'});
const notaCamp=nuevoEl('p',{});
const nuevoCamp=()=>{guarda('pantalla','resumen');$('torneo').onclick()};
const sigueCamp=boton('Continuar campeonato','sig fin',()=>{camp.activo=true;guardarCamp();guarda('pantalla','resumen');guarda('menu','1');irA(RONDAS[camp.r])},'sigueCamp');
// borrar pide una segunda pulsación
const otroCamp=boton('Nuevo campeonato','plano',()=>{if(campPendiente()&&!otroCamp.dataset.seguro){otroCamp.dataset.seguro='1';otroCamp.textContent='Borra el avance. Toca otra vez para confirmar';return}nuevoCamp()},'otroCamp');
function pintaCamp(){
  delete otroCamp.dataset.seguro;otroCamp.textContent='Nuevo campeonato';sigueCamp.style.display=campPendiente()?'':'none';
  notaCamp.textContent=campPendiente()?'Guardado: '+camp.r+' de 3 carreras, '+camp.pts[0]+' puntos, dificultad '+($('dif').options[camp.dif??1]||{text:'normal'}).text.toLowerCase()+'.':'El avance guardado estaba dañado y no se pudo leer. Empieza uno nuevo.';
}
const huecoRapida=nuevoEl('div',{}),huecoLocal=nuevoEl('div',{}),huecoRes=nuevoEl('div',{}),huecoResumen=nuevoEl('div',{});
for(const h of [huecoRapida,huecoLocal])h.style.cssText='display:grid;gap:10px';
// en "Todo listo" se ve qué celular está conectado; al que falte se le enseña su QR
const celResumen=nuevoEl('div',{id:'celResumen'},...[0,1,2,3].map(()=>nuevoEl('div',{},nuevoEl('div',{className:'q'}),nuevoEl('b',{}))));
function pintaCeles(){
  const base=window.ENLACE||'';
  [...celResumen.children].forEach((el,i)=>{
    el.style.display=i<nJug?'':'none';if(i>=nJug)return;
    const ok=Date.now()-remotos[i].t<4000,q=el.firstChild,url=!ok&&base?base+(nJug>1?'&j='+(i+1):''):'',b=el.lastChild;
    if(q.dataset.url!==url){q.dataset.url=url;q.innerHTML='';if(url&&typeof QRCode!=='undefined')new QRCode(q,{text:url,width:112,height:112})}
    b.textContent=(nJug>1?nombres[i]:'Tu celular')+(ok?': conectado ✓':url?': escanea para conectar':': sin conectar');b.style.color=ok?'#4ade80':'#ffd60a';
  });
}

// ----- reportar un fallo (solo donde hay servidor que lo reciba) -----
const hayServidor=!!(window.SERVIDOR||window.ENLINEA);
function fallos(caja){
  const aviso=nuevoEl('p',{textContent:'¿Qué falló? Se envía junto con el mapa, los FPS y tu navegador.'});
  const manda=async tipo=>{
    for(const b of caja.querySelectorAll('button'))b.disabled=true;aviso.textContent='Enviando…';
    try{
      const r=await fetch('/api/reporte',{method:'POST',body:JSON.stringify({tipo,pantalla:enCarrera()?'carrera':'menú',mapa:NOMBRE_PISTA[pista],jugadores:nJug,fps:window.fpsCarrera||0,equipo:navigator.userAgent})});
      aviso.textContent=r.ok?'Gracias, ya lo recibimos.':(await r.json()).error;
    }catch(e){aviso.textContent='No se pudo enviar. Revisa tu internet.'}
  };
  caja.replaceChildren(aviso,...TIENDA.FALLOS.map((t,i)=>boton(t,'op',()=>manda(i))));
}

// carrera rápida junta las dos formas de jugar en esta pantalla
function pestanas(local){
  const solo=boton('1 jugador',local?'plano':'sig',()=>{if(!local)return;jugadores(1);ir('rapida')});
  const varios=boton('Carrera local (2 a 4)',local?'sig':'plano',()=>{if(local||!sinCampeonato('local'))return;if(nJug<2)jugadores(2);ir('local')},local?'':'opLocal');
  for(const b of [solo,varios])b.style.cssText='flex:1;font-size:15px;white-space:nowrap;padding-inline:6px';
  return nuevoEl('div',{className:'pestanas',style:'display:flex;gap:8px'},solo,varios);
}
// se llena al abrirla: la lista de precios carga después que los menús
const huecoCajas=nuevoEl('div',{});
const blanco='background:#fff;color:#17171A;border-radius:10px;padding:10px 14px;max-width:440px;';
const nombreCosaPC=id=>id[0]==='m'?'Auto '+MODELOS[+id.slice(1)].nombre:TIENDA.NOMBRE_COSA[id];
const parrafo=(texto,extra='')=>nuevoEl('p',{style:blanco+'margin:0 0 8px;'+extra,textContent:texto});
function pintaCajas(tab='cajas'){
  const pest=nuevoEl('div',{className:'pestanas',style:'display:flex;gap:8px;margin-bottom:8px;max-width:440px'},...[['cajas','Contenedores'],['tienda','Tienda'],['pase','Pase de batalla']].map(([id,t])=>{
    const b=boton(t,tab===id?'sig':'plano',()=>{pintaCajas(id);$('tab_'+id).focus()},'tab_'+id);b.style.cssText='flex:1;font-size:15px;padding-inline:6px';return b}));
  // lo que ya tiene el jugador 1 lo manda su celular
  const mias=conectado(0)&&remotos[0].cp||[];
  let cuerpo;
  if(tab==='cajas')cuerpo=[...Object.values(TIENDA.CAJAS).map(c=>nuevoEl('p',{style:blanco+'border:2px solid #D50F1F;margin:0 0 8px;font-size:18px',innerHTML:'<b>'+c.nombre+' · '+c.precio+' puntos</b><br>Común '+c.prob[0]+'% · Rara '+c.prob[1]+'% · Épica '+c.prob[2]+'% · Legendaria '+c.prob[3]+'%'})),
    parrafo('Para abrirlos, en tu celular toca tu nombre y luego "Tienda". Los puntos se ganan corriendo, nunca con dinero.')];
  else if(tab==='tienda')cuerpo=[parrafo('★ solo se compra aquí. ✓ ya es tuyo. Se compra desde el celular.'),
    ...TIENDA.GRUPOS.map(([titulo,letras])=>{const p=parrafo('','line-height:1.6');
      p.append(nuevoEl('b',{},titulo),...Object.keys(TIENDA.PRECIOS).filter(id=>letras.includes(id[0])).map(id=>nuevoEl('div',{textContent:(mias.includes(id)?'✓ ':TIENDA.SOLO_TIENDA.includes(id)?'★ ':'')+nombreCosaPC(id)+' · '+TIENDA.PRECIOS[id]})));return p})];
  else cuerpo=[nuevoEl('div',{id:'pasePC',tabIndex:0,style:'display:flex;gap:8px;overflow-x:auto;max-width:440px;padding-bottom:10px;margin-bottom:8px'},...TIENDA.PASE.map((p,i)=>nuevoEl('div',{style:blanco+'flex:0 0 118px;text-align:center;border:2px solid '+(p.item?'#D50F1F':'#ccc')},nuevoEl('b',{},'Nivel '+(i+1)),nuevoEl('div',{},p.item?nombreCosaPC(p.item):p.puntos+' puntos')))),
    parrafo('Gratis y sin fecha límite: subes de nivel corriendo. Tu avance y "Reclamar" están en tu celular, en "Tienda" y "Pase".')];
  huecoCajas.replaceChildren(pest,...cuerpo);
}
const sigSala=boton('Continuar','sig fin',()=>ir('tipo'),'sigSala');
const otroCircuito=boton('Cambiar circuito','plano',()=>abrirCircuito());

menuEl.append(oculto,
  seccion('principal','Vértice X',
    op('Carrera rápida','1 jugador contra '+(N_AUTOS-1)+' pilotos',()=>{if(!sinCampeonato('rapida'))return;jugadores(1);ir('rapida')},'opRapida'),
    op('Tienda','Cajas, compras y pase',()=>{pintaCajas();ir('cajas')},'opCont'),
    op('Campeonato','3 carreras, 1 jugador',()=>{if(enCamp())return ir('resumen');if(campPendiente()||campRoto)return pintaCamp(),ir('camp');nuevoCamp()},'opCamp'),
    op('En línea','Carreras entre casas',()=>ir('enlinea'),'opEnLinea'),
    op('Logros','Títulos y placas',()=>ir('logros'),'opLogros'),
    op('Ajustes','Sonido, gráficos y ayudas',()=>ir('ajustes'),'opAjustes'),
    op('Cómo jugar','Controles y reglas',()=>ir('ayuda'),'opAyuda')),
  seccion('rapida','Carrera rápida',pestanas(false),$('miAuto'),huecoRapida,$('conecta'),pie(atras(),boton('Continuar','sig fin',()=>ir('tipo'),'sigRapida'))),
  seccion('local','Carrera rápida',pestanas(true),nuevoEl('p',{textContent:'¿Cuántos jugadores?'}),cuantos,huecoLocal,pie(atras(),boton('Ir a la sala','sig fin',()=>ir('sala'),'sigLocal'))),
  seccion('cajas','Tienda',huecoCajas,pie(atras())),
  seccion('sala','Sala de jugadores',nuevoEl('p',{textContent:'Cada jugador escanea su código, elige auto y toca LISTO en su celular.'}),$('sala'),pie(atras(),sigSala)),
  seccion('tipo','Tipo de carrera',
    op('Carrera normal','Una carrera en el circuito que elijas',()=>abrirCircuito(),'opNormal'),
    op('Minitorneo','3 o 4 carreras, con puntos',()=>ir('mini'),'opMini'),
    pie(atras())),
  seccion('mini','Minitorneo',nuevoEl('div',{id:'miniCuerpo'}),pie(atras())),
  seccion('resumen','Todo listo',huecoResumen,$('elegirPista'),resumenDatos,celResumen,pie(atras(),$('emp'))),
  seccion('ajustes','Ajustes',piezas.volumen,piezas.graf,piezas.nitidez,piezas.auto,nuevoEl('label',{},'Rivales que se adaptan a tu ritmo ',adapta),etiqueta('fxClima'),boton('Privacidad','plano',()=>ir('privacidad'),'verPrivacidad'),...(hayServidor?[boton('Reportar un fallo','plano',()=>{fallos($('reporteCuerpo'));ir('reporte')},'verFallos')]:[]),pie(atras())),
  seccion('reporte','Reportar un fallo',nuevoEl('div',{id:'reporteCuerpo',className:'fallos'}),pie(atras())),
  seccion('privacidad','Privacidad',nuevoEl('ul',{id:'privacidad'},...PRIVACIDAD.map(t=>nuevoEl('li',{textContent:t}))),pie(atras())),
  seccion('logros','Logros',nuevoEl('div',{id:'logrosCuerpo'}),pie(atras())),
  seccion('camp','Campeonato',notaCamp,sigueCamp,otroCamp,pie(atras())),
  seccion('enlinea','En línea',nuevoEl('div',{id:'enlineaCuerpo'}),pie(atras())),
  seccion('ayuda','Cómo jugar',$('ayudaPanel'),pie(atras())),
  seccion('resultados',null,huecoRes,pie(otroCircuito,boton('Volver a la sala','plano',()=>{ir('sala');menu()},'aSala'),boton('Menú principal','plano',()=>{ir('principal');menu()},'aPrincipal'))));
console.assert(Object.keys(P).every(k=>atrasDe[k]),'hay pantallas sin regreso');
$('emp').classList.add('sig','fin');
$('portada').querySelectorAll('.fila')[1].style.display='none';

function pintaResumen(){
  const nivelTxt=$('dif').options[$('dif').selectedIndex].text,v=vueltasDe();
  const quien=nJug===1?[[COLORES[0],'Tú',mio]]:J.slice(0,nJug).map(p=>[COLORES[p.i],escapa(nombres[p.i])+(listo(p.i)?'':' (falta LISTO)'),elegidos[p.i]]);
  const html='<b>'+v+' vueltas · dificultad '+nivelTxt.toLowerCase()+'</b><br>'+quien.map(([c,n,[mo,co]])=>'<i style="background:'+c+'"></i>'+n+': '+MODELOS[mo].nombre+', '+NOMBRE_PINTURA[co].toLowerCase()).join('<br>');
  if(resumenDatos.dataset.h!==html){resumenDatos.dataset.h=html;resumenDatos.innerHTML=html}
}
function pintaPantalla(){
  if(pant==='resultados'){huecoRes.append($('res'));P.resultados.querySelector('.pie').prepend($('emp'))}
  if(pant==='resumen'){huecoResumen.append($('res'));$('res').hidden=!enCamp();P.resumen.querySelector('.pie').append($('emp'));pintaResumen();pintaCeles()}else $('res').hidden=pant!=='resultados';
  if(pant==='resumen'&&enCamp()&&camp.r===0)huecoResumen.append(piezas.dif);else if(pant==='resumen'&&piezas.dif.parentNode===huecoResumen)oculto.append(piezas.dif);
  if(pant==='rapida')huecoRapida.append(piezas.vueltas,piezas.dif,piezas.linea);
  if(pant==='local'){huecoLocal.append(piezas.vueltas,piezas.dif,piezas.linea);jugadores(nJug<2?2:nJug)}
  for(const id of ['vueltas','dif','linea'])$(id).marca(); // otros módulos cambian el valor sin avisar
  for(const n in P)P[n].classList.toggle('activa',n===pant);
  if(pant==='logros')window.pintaLogros?.();
  $('aSala').style.display=nJug>1?'':'none';
  otroCircuito.style.display=enCamp()?'none':'';
}
function ir(n){
  if(n==='portada'){mostrar('portada');return}
  pant=n;if(n!=='resultados')guarda('pantalla',n);
  if(n==='principal')try{sessionStorage.removeItem('ultimoOrden')}catch(e){} // de vuelta al menú, se sortea otra vez
  if($('portada').style.display==='flex'){mostrar('menu');return}
  menuEl.scrollTop=0;pintaPantalla();pintaSala();
}
window.irPantalla=n=>ir(n);
function volver(){
  let n=atrasDe[pant];if(pant==='tipo'&&nJug===1)n='rapida';if(pant==='resumen'&&nJug===1)n='rapida';if(enCamp()&&pant==='resumen')n='principal';
  if(pant==='resultados'){menu()}ir(n);
}
function abrirCircuito(){if(enCamp())return ir('resumen');$('elegirPista').onclick()}
window.alElegirPista=()=>{if(fase==='fin')menu();ir('resumen')};

const mostrarBase=mostrar;
window.mostrar=q=>{
  mostrarBase(q);
  $('bPausa').style.display=q===''?'block':'none';
  if(q!=='menu')return;
  if(fase==='fin')pant='resultados';else if(pant==='resultados')pant=nJug>1?'sala':'rapida';
  menuEl.style.display='flex';pintaPantalla();
};

// ----- pausa -----
let pausado=false;window.enPausa=()=>pausado;
const pausaEl=nuevoEl('div',{id:'pausa'},nuevoEl('section',{className:'pant'},nuevoEl('h2',{textContent:'Pausa'}),
  boton('Continuar','op',()=>pausar(false),'pSeguir'),
  boton('Reiniciar carrera','op',()=>{pausar(false);parrilla();mostrar('');semaforo()},'pReiniciar'),
  boton('Volver a la sala','op',()=>salirA('sala'),'pSala'),
  boton('Salir al menú','op',()=>salirA('principal'),'pSalir'),
  ...(hayServidor?[boton('Reportar un fallo','op',()=>verFallos(true),'pFallo')]:[]),
  nuevoEl('div',{id:'pFallos',className:'fallos'}),boton('Volver a la pausa','plano',()=>verFallos(false),'pFalloAtras')));
const bPausa=boton('Pausa (Esc)','',()=>pausar(true),'bPausa');
document.body.append(bPausa,pausaEl);
function verFallos(si){
  for(const e of pausaEl.firstChild.children)if(e.tagName==='BUTTON')e.style.display=si?'none':'';
  $('pFalloAtras').style.display=si?'':'none';if(si)fallos($('pFallos'));else{$('pFallos').replaceChildren();$('pSala').style.display=nJug>1?'':'none'}
}
function pausar(si){
  const antes=pausado;pausado=si;pausaEl.style.display=si?'flex':'none';verFallos(false);
  if(au){si?au.suspend():au.resume()}
  if(si){for(const k in keys)keys[k]=0;for(const a of autos)if(a.ult)a.ult.derrapa=a.ult.piano=false}
  window.alPausar?.(si,antes); // en línea se avisa al servidor
}
window.pausar=pausar;
function salirA(n){pausar(false);pant=n;guarda('pantalla',n);menu();pintaSala();avisaEstado()}
const simularBase=simular;
// en línea la pausa solo tapa mi pantalla: la carrera sigue
window.simular=dt=>{if(!pausado||window.enLineaCarrera?.())simularBase(dt)};

// ----- teclado -----
const enCarrera=()=>fase==='intro'||fase==='luces'||fase==='carrera';
addEventListener('keydown',e=>{
  if($('circuitos').style.display==='flex'||($('perso')&&$('perso').classList.contains('ver'))||window.calibrando||document.body.classList.contains('repitiendo'))return;
  const k=e.key.toLowerCase();
  if(k==='escape'){e.stopImmediatePropagation();if(enCarrera())pausar(!pausado);else if($('portada').style.display!=='flex')volver()}
  else if(pausado){e.stopImmediatePropagation();if(k==='enter'){e.preventDefault();const b=document.activeElement;(pausaEl.contains(b)?b:$('pSeguir')).click()}}
},true);
const avanzarBase=avanzar;
window.avanzar=()=>{
  if(enCarrera())return avanzarBase();
  if($('portada').style.display==='flex')return ir('principal');
  const sec=P[pant],foco=document.activeElement;
  const b=foco&&foco.tagName==='BUTTON'&&sec.contains(foco)?foco:pant==='principal'?$('opRapida'):sec.querySelector('.sig');
  if(b&&!b.disabled)b.click();
};
$('jugar').onclick=()=>{$('jugar').blur();sonido();ir('principal')};

setInterval(()=>{
  if(menuEl.style.display==='none')return;
  if(pant==='resumen'){pintaResumen();pintaCeles()}
  const faltan=nJug>1?J.slice(0,nJug).filter(p=>!listo(p.i)).length:0;
  sigSala.disabled=faltan>0;sigSala.textContent=faltan?esperando():(window.textoSala&&textoSala())||'Continuar';
},300);

// al volver de cambiar de circuito o entre carreras del campeonato se retoma donde se iba
const guardada=lee('pantalla');
if(directo){pant=P[guardada]?guardada:enCamp()?'resumen':'principal';mostrar('menu');pintaSala()}
})();
