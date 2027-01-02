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
// dibujo propio de un contenedor de carga, distinto para cada categoría
function contenedorSVG(k){
  const[lado,frente,techo,borde]={basico:['#8A93A3','#6B7383','#A9B1BF','#4A505C'],pro:['#2F74D8','#1E5FBF','#5C97EA','#123C7D'],elite:['#E21B2B','#B50F1D','#F04A57','#F2B705']}[k];
  let x='<svg viewBox="0 0 132 92" width="100%" aria-hidden="true"><ellipse cx="66" cy="82" rx="60" ry="7" fill="#000" opacity=".22"/>'+
    '<path d="M10 26L34 14H124L100 26Z" fill="'+techo+'"/><path d="M100 26L124 14V66L100 80Z" fill="'+frente+'"/><path d="M10 26H100V80H10Z" fill="'+lado+'"/>';
  for(let i=18;i<96;i+=9)x+='<path d="M'+i+' 30V76" stroke="#000" stroke-opacity=".2" stroke-width="3.5"/><path d="M'+(i+3)+' 30V76" stroke="#fff" stroke-opacity=".18" stroke-width="1.5"/>';
  x+='<path d="M108 24V72M116 19V68" stroke="#000" stroke-opacity=".35" stroke-width="2"/><path d="M105 50l6-3M113 45l6-3" stroke="#eee" stroke-width="2"/>';
  if(k==='pro')x+='<path d="M10 58L100 40V52L10 70Z" fill="#fff" opacity=".9"/>';
  if(k==='elite')x+='<circle cx="55" cy="53" r="15" fill="#17171A" stroke="'+borde+'" stroke-width="3"/><path d="M55 43l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7z" fill="'+borde+'"/>';
  const e=k==='elite'?3.5:2;
  x+='<path d="M10 26H100V80H10ZM10 26L34 14H124L100 26M124 14V66L100 80" fill="none" stroke="'+borde+'" stroke-width="'+e+'" stroke-linejoin="round"/>';
  for(const[a,b]of[[10,26],[95,26],[10,75],[95,75]])x+='<rect x="'+a+'" y="'+b+'" width="5" height="5" fill="'+borde+'"/>';
  return x+'</svg>';
}
// fotos de los autos de la tienda: se dibujan una sola vez, de una en una, con el mismo modelo del juego
const fotos={};
function ponFotos(lista){
  let r,e,c;
  const suelta=()=>{if(r){r.dispose();r.forceContextLoss();r=null}};
  const sigue=()=>{
    const img=lista.shift();if(!img||!img.isConnected)return suelta();
    const m=+img.dataset.auto;
    if(!fotos[m])try{
      if(!r){r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(260,160);
        e=new THREE.Scene();c=new THREE.PerspectiveCamera(26,260/160,.1,100);c.position.set(7,3.6,7.5);c.lookAt(0,.5,0);
        e.add(new THREE.HemisphereLight('#fff','#556',1));const sol=new THREE.DirectionalLight('#fff',.6);sol.position.set(4,6,3);e.add(sol)}
      const g=construirAuto(m,PINTURAS[0],1,[0,0,0,0,0,0]).g;e.add(g);r.render(e,c);e.remove(g);fotos[m]=r.domElement.toDataURL();
    }catch(x){return suelta()} // sin otro contexto 3D se quedan sin foto
    img.src=fotos[m];setTimeout(sigue,0);
  };
  setTimeout(sigue,0);
}
const ICONO_COSA={a:'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',d:'M4 20c4 0 5-2 5-4a2.5 2.5 0 0 0-5 0zM9 15L19 4l2 2-10 11',l:'M12 3a9 9 0 1 0 0 18c2 0 1-3 3-3h3c2 0 3-2 3-4 0-6-4-11-9-11zM7 11h.1M10 7h.1M15 8h.1',
  r:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 3v18M3 12h18M6 6l12 12M18 6L6 18',b:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10',x:'M3 18a9 9 0 0 1 18 0h-4a5 5 0 0 0-10 0z',
  w:'M3 7h18v4H3zM7 11l1 8M17 11l-1 8',n:'M3 16l9-11 9 11zM8 16h8',j:'M4 9h16v7H4zM7 12h10',q:'M4 19l3-13h10l3 13zM10 10h4',o:'M4 12a6 6 0 0 1 8-6v12a6 6 0 0 1-8-6zM15 8l5-2M15 12h6M15 16l5 2',
  s:'M3 8h13v3H3zM3 14h13v3H3zM19 7v5M19 13v5',h:'M7 18a4 4 0 0 1 0-8 5 5 0 0 1 10 0 4 4 0 0 1 0 8z',f:'M7 18a4 4 0 0 1 0-8 5 5 0 0 1 10 0 4 4 0 0 1 0 8z',g:'M12 3c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 2 2 2s-1-4 1-8z',
  k:'M4 15a8 8 0 0 1 16 0v3H4zM12 12h8',v:'M3 9h18l-2 6H5z',t:'M8 4l4 3 4-3 5 4-3 3v9H6v-9L3 8z'};
const COLOR_RAREZA={común:'#8A93A3',rara:'#1E5FBF',épica:'#7B3FC4',legendaria:'#D98E00',exclusivo:'#D50F1F'};
let grupo=0,nivelVisto=0; // 0: todavía no se elige, se muestra el que toca
// pase de batalla: premio elegido en grande, barra de nivel y páginas de 6 casillas. Aquí solo se mira; se reclama en el celular.
function pasePC(porFotografiar){
  const u=conectado(0)&&remotos[0]||{},xp=u.xp||0,n=TIENDA.nivel(xp),tomados=u.pt||[],resto=xp%300;
  const estado=i=>tomados.includes(i+1)?'tomado':i<n?'listo':'cerrado';
  const pend=TIENDA.PASE.findIndex((p,i)=>estado(i)!=='tomado'),ver=nivelVisto||(pend<0?30:pend+1); // sin elegir, el primero por reclamar
  const pagina=Math.floor((ver-1)/6);
  const ve=(v,foco)=>{nivelVisto=v;const y=menuEl.scrollTop;pintaCajas('pase');menuEl.scrollTop=y;$(foco)?.focus()};
  const color=p=>p.item?COLOR_RAREZA[TIENDA.rareza(p.item)]:'#1B9E77';
  const nombre=p=>p.item?nombreCosaPC(p.item).replace(/^Auto /,''):p.puntos+' puntos';
  const dibujo=(p,lado)=>{
    if(p.item&&p.item[0]==='m'){const img=nuevoEl('img',{alt:'',style:'width:'+lado*2+'px;max-width:100%;height:auto;aspect-ratio:13/8'});img.dataset.auto=p.item.slice(1);porFotografiar.push(img);return img}
    return nuevoEl('div',{style:'line-height:0',innerHTML:'<svg viewBox="0 0 24 24" width="'+lado+'" height="'+lado+'" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+
      (p.item?'<path d="'+ICONO_COSA[p.item[0]]+'" fill="none" stroke="#fff" stroke-width="1.7"/>'
       :'<circle cx="12" cy="12" r="10" fill="#FFC928" stroke="#fff" stroke-width="1.2"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#B57F00" stroke-width="1.2"/><path d="M9 9l3 6 3-6" fill="none" stroke="#8A5F00" stroke-width="1.8"/>')+'</svg>'})};
  const fondo=c=>'radial-gradient(circle at 50% 35%,'+c+' 0,'+c+'99 45%,#131a3a 100%)';
  const p=TIENDA.PASE[ver-1],e=estado(ver-1);
  const grande=nuevoEl('div',{style:'background:'+fondo(color(p))+';border-radius:10px;padding:8px;text-align:center;min-height:clamp(170px,27vh,300px);display:flex;flex-direction:column;align-items:center;justify-content:space-between'},
    nuevoEl('b',{style:'align-self:flex-start;font-size:12px;background:#0006;border-radius:6px;padding:2px 8px'},p.item?TIENDA.rareza(p.item).toUpperCase():'MONEDAS'),
    dibujo(p,96),
    nuevoEl('b',{style:'font-size:22px;font-style:italic;text-shadow:0 2px 0 #0008'},nombre(p)),
    nuevoEl('span',{style:'font-size:12px;font-weight:800;border-radius:20px;padding:3px 12px;color:'+(e==='listo'?'#17171A':'#fff')+';background:'+(e==='listo'?'#FFD60A':e==='tomado'?'#1B8A3A':'#0008')},
      'Nivel '+ver+' · '+(e==='tomado'?'✓ Reclamado':e==='listo'?'Reclámalo en tu celular':'🔒 Te faltan '+(ver-n)+(ver-n>1?' niveles':' nivel'))));
  const barra=nuevoEl('div',{style:'display:flex;align-items:center;gap:10px;margin:0 0 8px'},
    nuevoEl('b',{style:'background:#FFD60A;color:#17171A;border-radius:8px;padding:4px 10px;font-size:18px;font-style:italic;white-space:nowrap'},'Nivel '+n),
    nuevoEl('div',{style:'flex:1'},
      nuevoEl('div',{style:'height:12px;background:#0007;border-radius:8px;overflow:hidden'},nuevoEl('div',{style:'height:100%;width:'+resto/3+'%;background:linear-gradient(90deg,#37d6ff,#8f7bff)'})),
      nuevoEl('div',{style:'font-size:11px;opacity:.85;margin-top:2px'},conectado(0)?resto+' / 300 para el nivel '+(n+1):'Conecta tu celular para ver tu avance')));
  const casillas=nuevoEl('div',{className:'tNiveles'},...TIENDA.PASE.slice(pagina*6,pagina*6+6).map((p,k)=>{
    const v=pagina*6+k+1,e=estado(v-1);
    return nuevoEl('button',{type:'button',id:'niv_'+v,ariaLabel:'Nivel '+v+': '+nombre(p),ariaPressed:String(v===ver),onclick:()=>ve(v,'niv_'+v),
      style:'position:relative;cursor:pointer;color:#fff;font:inherit;min-height:clamp(90px,16vh,125px);padding:16px 4px 5px;border-radius:8px;background:'+fondo(color(p))+';border:3px solid '+(v===ver?'#FFD60A':'#ffffff30')+(e==='cerrado'?';filter:saturate(.45) brightness(.75)':'')},
      nuevoEl('b',{style:'position:absolute;top:3px;left:6px;font-size:11px'},String(v)),
      nuevoEl('span',{style:'position:absolute;top:2px;right:5px;font-size:11px'},e==='tomado'?'✅':e==='cerrado'?'🔒':'⭐'),
      nuevoEl('div',{style:'height:44px;display:flex;align-items:center;justify-content:center'},dibujo(p,36)),
      nuevoEl('div',{style:'font-size:11px;font-weight:700;line-height:1.2;min-height:27px'},nombre(p)))}));
  const flecha=(texto,d,id)=>{const b=nuevoEl('button',{type:'button',id,textContent:texto,ariaLabel:d<0?'Página anterior':'Página siguiente',disabled:pagina+d<0||pagina+d>4,onclick:()=>ve((pagina+d)*6+1,id)});
    b.style.cssText='font:800 15px system-ui;color:#fff;background:#ffffff22;border:0;border-radius:8px;padding:5px 18px;cursor:pointer;opacity:'+(b.disabled?.3:1);return b};
  return nuevoEl('div',{style:'color:#fff;background:linear-gradient(160deg,#2a1b6b,#123a8c 60%,#0d1f4d);border-radius:14px;padding:10px;margin-bottom:8px'},
    barra,grande,casillas,nuevoEl('div',{style:'display:flex;justify-content:space-between;align-items:center;margin-top:8px'},flecha('◀',-1,'pagAnt'),nuevoEl('b',{style:'font-size:13px'},'Página '+(pagina+1)+' de 5'),flecha('▶',1,'pagSig')));
}
function pintaCajas(tab='cajas'){
  const pest=nuevoEl('div',{className:'pestanas',style:'display:flex;gap:8px;margin-bottom:10px;max-width:440px'},...[['cajas','Tienda'],['pase','Pase de batalla']].map(([id,t])=>{
    const b=boton(t,tab===id?'sig':'plano',()=>{pintaCajas(id);$('tab_'+id).focus()},'tab_'+id);b.style.cssText='flex:1;font-size:15px;padding-inline:6px';return b}));
  // lo que ya tiene el jugador 1 lo manda su celular
  const mias=conectado(0)&&remotos[0].cp||[];
  const rejilla=(clase,...hijos)=>nuevoEl('div',{className:clase},...hijos);
  let cuerpo;
  let porFotografiar=[];
  if(tab==='cajas'){
    const cajas=rejilla('tCajas',...Object.entries(TIENDA.CAJAS).map(([k,c],i)=>{const color=['#5B6472','#1E5FBF','#D50F1F'][i];
      return nuevoEl('div',{className:'tCaja',style:'background:#fff;color:#17171A;border:2px solid '+color+';border-radius:4px 16px 4px 16px;overflow:hidden;text-align:center;font-size:12px;line-height:1.6',
        innerHTML:'<div class="tDibujo" style="background:linear-gradient(#fff,'+color+'33)">'+contenedorSVG(k)+'</div><div style="background:'+color+';color:#fff;font-size:16px;font-weight:800;padding:3px">'+c.nombre+' · '+c.precio+'</div>'+
          '<div style="padding:4px 8px 8px">'+['común','rara','épica','legendaria'].map((r,n)=>'<div style="display:flex;justify-content:space-between"><span style="color:'+COLOR_RAREZA[r]+';font-weight:800">● '+r[0].toUpperCase()+r.slice(1)+'</span><b>'+c.prob[n]+'%</b></div>').join('')+'</div>'})}));
    const ahora=Date.now(),ids=TIENDA.vende(TIENDA.GRUPOS[grupo][1],ahora),falta=Math.ceil(TIENDA.faltaDia(ahora)/6e4);
    const chips=rejilla('tGrupos',...TIENDA.GRUPOS.map(([t],n)=>{const b=boton(t,n===grupo?'sig':'plano',()=>{grupo=n;const y=menuEl.scrollTop;pintaCajas();menuEl.scrollTop=y;$('grupo_'+n).focus()},'grupo_'+n);b.style.cssText='font-size:13px;padding:8px 4px;min-width:0;white-space:nowrap';return b}));
    const tarjetas=rejilla('tCosas',...ids.map(id=>{const ya=mias.includes(id),top=TIENDA.SOLO_TIENDA.includes(id),color=COLOR_RAREZA[TIENDA.rareza(id)];
      let dibujo;
      if(id[0]==='m'){dibujo=nuevoEl('img',{alt:'',width:130,height:80,style:'width:100%;height:auto'});dibujo.dataset.auto=id.slice(1);porFotografiar.push(dibujo)}
      else if(id[0]==='c')dibujo=nuevoEl('div',{style:'width:46px;height:46px;border-radius:50%;margin:17px auto;border:3px solid #fff;box-shadow:0 0 0 2px #ccc;background:'+PINTURAS[+id.slice(1)]});
      else dibujo=nuevoEl('div',{style:'padding:16px 0 14px',innerHTML:'<svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="'+color+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+ICONO_COSA[id[0]]+'"/></svg>'});
      return nuevoEl('div',{style:'background:#fff;color:#17171A;border:2px solid '+(top?'#D9A400':'#e3e3e8')+';border-radius:4px 14px 4px 14px;overflow:hidden;text-align:center;font-size:13px;display:flex;flex-direction:column;box-shadow:0 2px 6px #0002'},
        nuevoEl('div',{style:'height:5px;background:'+color}),
        nuevoEl('div',{style:'background:linear-gradient(#f4f5f8,'+color+'26);min-height:80px'},dibujo),
        nuevoEl('span',{style:'padding:6px 5px 2px;flex:1;font-weight:700'},(top?'★ ':'')+nombreCosaPC(id).replace(/^Auto /,'')),
        nuevoEl('b',{style:'margin:4px 6px 7px;padding:3px;border-radius:8px;color:#fff;background:'+(ya?'#1B8A3A':'#17171A')},ya?'✓ Tuyo':TIENDA.PRECIOS[id]+' pts'))}));
    cuerpo=[nuevoEl('div',{className:'tCols'},nuevoEl('div',{},cajas,parrafo('La tienda cambia en '+Math.floor(falta/60)+' h '+falta%60+' min. ★ solo se compra directo. Para abrir o comprar, en tu celular toca tu nombre y luego "Tienda".','font-size:13px')),nuevoEl('div',{},chips,tarjetas))];
  }
  else cuerpo=[pasePC(porFotografiar),parrafo('Gratis y sin fecha límite: subes de nivel corriendo. Para reclamar, en tu celular toca tu nombre, "Tienda" y "Pase".','font-size:13px')];
  huecoCajas.replaceChildren(pest,...cuerpo);
  ponFotos(porFotografiar);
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
