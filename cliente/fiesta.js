// Computadora: torneo de fiesta, rivales con personalidad, premios y reto del día.
(function(){
const lee=(a,k)=>{try{return JSON.parse(a.getItem(k))}catch(e){return null}};
const pon=(a,k,v)=>{try{v===null?a.removeItem(k):a.setItem(k,JSON.stringify(v))}catch(e){}};
const nuevo=(tag,props,...hijos)=>{const e=Object.assign(document.createElement(tag),props);e.append(...hijos);return e};
const antes=(padre,hijo)=>padre.insertBefore(hijo,padre.querySelector('.pie'));
// recarga la página en otro circuito y vuelve a la pantalla indicada; los celulares se reconectan solos
function viaja(p,pantalla){
  try{localStorage.setItem('pista',p);sessionStorage.setItem('menu','1');sessionStorage.setItem('pantalla',pantalla)}catch(e){}
  location.reload();
}
const css=document.createElement('style');css.textContent=`
#podio{position:fixed;inset:0;z-index:25;display:none;flex-direction:column;gap:14px;align-items:center;justify-content:center;background:#17171A;color:#fff;padding:16px;overflow:auto;font-family:Barlow,system-ui}
#podio h2{font:italic 800 clamp(28px,6vh,56px) 'Exo 2',Impact,sans-serif}
#podio .cajas{display:flex;gap:8px;align-items:flex-end;text-align:center}#podio .cajas div{width:min(200px,30vw);border-radius:8px 8px 0 0;background:#D50F1F;padding:8px;font-weight:700;white-space:pre-line;overflow-wrap:anywhere;line-height:1.35}
#podio>:not(.fiestaLuz){position:relative;z-index:1}
#podio .fiestaLuz{z-index:0}
#podio button{font:700 20px Barlow,system-ui;border:0;border-radius:8px;padding:12px 26px;background:#fff;color:#17171A}
.fiestaLuz{position:fixed;z-index:26;pointer-events:none;width:9px;height:14px;animation:cae 3s linear forwards}
.fiestaLuz.fuego{width:8px;height:8px;border-radius:50%;animation:explota 1.3s ease-out forwards}
@keyframes cae{from{transform:translateY(0) rotate(0)}to{transform:translateY(110vh) rotate(720deg)}}
@keyframes explota{from{transform:translate(0,0);opacity:1}to{transform:translate(var(--x),var(--y));opacity:0}}
@media (prefers-reduced-motion:reduce){.fiestaLuz{display:none}}`;
document.head.append(css);
function celebra(tipo){
  const colores=tipo===2?['#ffd700','#ffec8b','#daa520']:['#D50F1F','#fff','#ffd60a','#1d4ed8','#4ade80'];
  for(let i=0;i<90;i++){
    const e=nuevo('i',{className:'fiestaLuz'+(tipo===1?' fuego':'')});e.style.background=colores[i%colores.length];
    if(tipo===1){const g=i%3,a=Math.random()*6.28,r=60+Math.random()*150;e.style.left=[22,50,78][g]+'vw';e.style.top=[30,20,35][g]+'vh';e.style.setProperty('--x',Math.cos(a)*r+'px');e.style.setProperty('--y',Math.sin(a)*r+'px');e.style.animationDelay=g*.45+'s'}
    else{e.style.left=Math.random()*100+'vw';e.style.top='-20px';e.style.animationDelay=Math.random()*1.2+'s'}
    // con el podio abierto, el confeti pasa por detrás de nombres y botones
    const p=document.getElementById('podio');(p&&p.style.display==='flex'?p:document.body).append(e);setTimeout(()=>e.remove(),5000);
  }
}
const celebracionDe=a=>{const i=autos.indexOf(a);return i<nJug&&conectado(i)?remotos[i].ce||0:0};

// ----- 1. rivales -----
const quien=i=>(conectado(i)&&String(remotos[i].al||'').trim())||(nJug===1?'Tú':nombres[i]);

// ----- datos de cada carrera -----
let golpes=[],cerca=[],salida=[],sucias=[],hecho=null;
function reinicia(){golpes=autos.map(()=>0);cerca=[0,1,2,3].map(()=>autos.map(()=>0));salida=autos.map((a,i)=>PARRILLA.indexOf(i)+1);sucias=autos.map(()=>false);hecho=null}
reinicia();
const atenderBase=atender;
window.atender=ev=>{
  atenderBase(ev);
  const i=autos.indexOf(ev.a);
  if(ev.tipo==='golpe'&&ev.f>7&&i>=0)golpes[i]++;
  if(ev.tipo==='sancion'&&i>=0)sucias[i]=true;
  if(ev.tipo==='vuelta'&&i===0&&reto){if(ev.a.n>=2&&!sucias[0])anota(ev.t);sucias[0]=false}
};

// ----- al terminar: premios, tu rival y puntos del torneo -----
const ordenFinal=()=>[...autos].sort((a,b)=>a.fin!==null&&b.fin!==null?a.fin-b.fin:a.fin!==null?-1:b.fin!==null?1:prog(b)-prog(a));
function cierra(){
  const orden=ordenFinal(),n=a=>nombreDe(a).replace(/&#(\d+);/g,(m,c)=>String.fromCharCode(c)),idx=a=>autos.indexOf(a);
  const premios=[];
  const conVuelta=orden.filter(a=>a.mejor);
  if(conVuelta.length){const a=conVuelta.reduce((x,y)=>y.mejor<x.mejor?y:x);premios.push(['Vuelta perfecta',a,fmt(a.mejor)])}
  for(const[t,i,d]of S3.premios(orden.map(idx)))premios.push([t,autos[i],d]);
  // para la siguiente salida (en minitorneo y campeonato viaja con su guardado)
  const u={o:orden.map(idx),n:nJug};pon(sessionStorage,'ultimoOrden',u);
  if(torneo){torneo.orden=u;pon(sessionStorage,'torneo',torneo)}
  if(enCamp()){camp.orden=u;guardarCamp()}
  const limpio=orden.filter(a=>a.fin!==null).sort((a,b)=>a.sanciones.length-b.sanciones.length||golpes[idx(a)]-golpes[idx(b)])[0];
  if(limpio)premios.push(['Piloto más limpio',limpio,golpes[idx(limpio)]+' golpes, '+limpio.sanciones.length+(limpio.sanciones.length===1?' sanción':' sanciones')]);
  // tu rival: quien más tiempo anduvo cerca de ti en esta carrera
  const rivales=[];
  for(let i=0;i<nJug;i++){
    let k=-1;for(let r=nJug;r<autos.length;r++)if(cerca[i][r]>(k<0?0:cerca[i][k]))k=r;
    rivales[i]=k<0||nJug>1?null:'Tu rival: '+NOMBRES[k]+'. '+(orden.indexOf(J[i].a)<orden.indexOf(autos[k])?'Le ganaste':'Te ganó'); // con amigos manda el marcador entre ustedes
  }
  if(window.anotaRitmo)anotaRitmo(orden);
  hecho={premios:premios.map(([t,a,d])=>[t,n(a),d,a]),rivales};
  if(torneo&&torneo.activo&&torneo.suma<=torneo.r){
    torneo.gan=torneo.gan||autos.map(()=>0);torneo.ult=torneo.ult||autos.map((a,i)=>i);
    orden.forEach((a,pos)=>{const i=idx(a);torneo.pts[i]+=PUNTOS_T[pos]||0;torneo.ult[i]=pos;if(!pos)torneo.gan[i]++});torneo.suma=torneo.r+1;pon(sessionStorage,'torneo',torneo);
    // se guarda para poder cerrar el juego y seguir en la próxima carrera
    pon(localStorage,'torneoGuardado',torneo.r<torneo.pistas.length-1?{v:1,torneo:{...torneo,r:torneo.r+1},nJug,nombres,autos:elegidos,estilos,dif:$('dif').value}:null);
  }
  const gana=orden.find(a=>idx(a)<nJug);
  if(orden[0]===gana&&!(torneo&&torneo.activo))celebra(celebracionDe(gana));
}
window.premiosDe=p=>hecho?[...hecho.premios.map(([t,n,d])=>'🏅 '+t+': '+n),...(hecho.rivales[p.i]?[hecho.rivales[p.i]]:[])]:null;

// ----- 2. minitorneo -----
const PUNTOS_T=[10,8,6,5,4,3,2,1];
const TEMAS={Bosque:['Colinas de Kent','Montes de Eifel','Bosque de Baden','Cumbres Alpinas'],
  'Montaña':['Faldas del Fuji','Barrancas del Cobre','Cumbres Alpinas','Montes de Eifel','Fiordos de Noruega'],
  'Sol y calor':['Desierto de Sonora','Barrancas del Cobre','Costa de Provenza','Bahía de Río','Arenas de Egipto'],
  'Mediterráneo':['Parque de Lombardía','Colinas de Emilia','Costa de Provenza','Llanuras del Sarthe']};
// variado: uno de cada grupo, así no se repite la estética
const ESTETICAS=[['Colinas de Kent','Montes de Eifel','Bosque de Baden','Bosque Umbrío'],['Faldas del Fuji','Cumbres Alpinas','Barrancas del Cobre'],
  ['Desierto de Sonora','Costa de Provenza','Arenas de Egipto'],['Bahía de Río','Gran Ciudad','Luces de Singapur'],['Fiordos de Noruega'],['Parque de Lombardía','Colinas de Emilia','Llanos de Northampton','Llanuras del Sarthe'],['Ocho de Mie','Santuario del Viento']];
const num=n=>NOMBRE_PISTA.indexOf(n);
console.assert([...Object.values(TEMAS),...ESTETICAS].flat().every(n=>num(n)>0),'minitorneo: hay un circuito mal escrito');
const revuelve=l=>{const x=[...l];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
function elige(n,modo,tema){
  if(modo==='tema')return revuelve(TEMAS[tema]).slice(0,n).map(num);
  if(modo==='variado')return revuelve(ESTETICAS).slice(0,n).map(g=>num(revuelve(g)[0]));
  return revuelve(NOMBRE_PISTA.map((x,i)=>i).slice(1)).slice(0,n); // sin el de práctica
}
console.assert(['azar','tema','variado'].every(m=>Object.keys(TEMAS).every(t=>[3,4].every(n=>new Set(elige(n,m,t)).size===n))),'minitorneo: faltan mapas o se repiten');
let torneo=lee(sessionStorage,'torneo');
// un torneo empezado con 6 pilotos sigue: los nuevos entran con 0 puntos
const completa=t=>{if(t&&Array.isArray(t.pts)){while(t.pts.length<N_AUTOS)t.pts.push(0);t.pts.length=N_AUTOS}return t};completa(torneo);
if(torneo&&!(torneo.activo&&Array.isArray(torneo.pistas))){torneo=null;pon(sessionStorage,'torneo',null)}
function arranca(pistas){
  torneo={activo:true,r:0,suma:0,pts:autos.map(()=>0),gan:autos.map(()=>0),ult:autos.map((a,i)=>i),pistas};
  pon(sessionStorage,'torneo',torneo);
  $('vueltas').value='2';viaja(torneo.pistas[0],'resumen');
}
// el torneo conserva los mismos competidores en todas sus carreras
window.nombresTorneo=()=>{if(!torneo)return null;if(!torneo.nombres){torneo.nombres=nombresNuevos();pon(sessionStorage,'torneo',torneo)}return torneo.nombres};
if(torneo&&torneo.nombres)ponNombres(torneo.nombres);
const valido_=g=>!!g&&g.v===1&&g.nJug>=1&&g.nJug<=4&&g.torneo&&Array.isArray(g.torneo.pts)&&Array.isArray(g.torneo.pistas)&&[3,4].includes(g.torneo.pistas.length)&&g.torneo.r<g.torneo.pistas.length&&Array.isArray(g.autos)&&Array.isArray(g.estilos);
const guardado=()=>{const g=lee(localStorage,'torneoGuardado');return valido_(g)?(completa(g.torneo),g):null};

// pantalla del minitorneo: cuántas carreras, cómo se eligen y qué mapas salieron
const eleccion={n:3,modo:'azar',tema:'Bosque'};let lista=[];
const fila=()=>nuevo('div',{className:'cuantos'});
const opcion=(padre,texto,clave,valor)=>{const b=nuevo('button',{type:'button',textContent:texto});b.dataset.v=String(valor);b.style.cssText='font-size:16px;min-width:0;padding:8px 14px;width:auto';
  b.onclick=()=>{b.blur();sonido();eleccion[clave]=valor;sortear()};padre.append(b)};
const cuantas=fila(),modos=fila(),temas=fila(),mapas=nuevo('div',{id:'miniMapas'});
for(const n of[3,4])opcion(cuantas,n+' carreras','n',n);
for(const[v,t]of[['azar','Al azar'],['tema','Por temática'],['variado','Variado']])opcion(modos,t,'modo',v);
for(const t in TEMAS)opcion(temas,t,'tema',t);
mapas.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px';
const foto=p=>typeof VISTAS!=='undefined'&&VISTAS[p]?nuevo('img',{alt:'',src:'data:image/jpeg;base64,'+VISTAS[p],style:'width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:6px'}):'';
function sortear(){
  lista=elige(eleccion.n,eleccion.modo,eleccion.tema);seguro=false;
  for(const[c,k]of[[cuantas,'n'],[modos,'modo'],[temas,'tema']])for(const b of c.children)b.classList.toggle('si',b.dataset.v===String(eleccion[k]));
  temas.style.display=eleccion.modo==='tema'?'':'none';
  mapas.textContent='';lista.forEach((p,i)=>mapas.append(nuevo('div',{style:'font-weight:700;font-size:14px;text-align:center;background:#fff;color:#15181c;border-radius:8px;padding:4px'},foto(p),nuevo('div',{textContent:(i+1)+'. '+NOMBRE_PISTA[p]}))));
}
let seguro=false; // empezar otro torneo borra el guardado: pide una segunda pulsación
const otra=nuevo('button',{type:'button',id:'otroSorteo',className:'plano',textContent:'Sortear de nuevo'});otra.onclick=()=>{otra.blur();sonido();sortear()};
const empieza=nuevo('button',{type:'button',id:'empiezaMini',className:'sig fin'});
empieza.onclick=()=>{empieza.blur();sonido();if(guardado()&&!seguro){seguro=true;return}arranca(lista)};
$('miniCuerpo').style.cssText='display:grid;gap:10px';$('miniCuerpo').append(cuantas,modos,temas,mapas,otra);
$('p-mini').querySelector('.pie').append(empieza);
sortear();

const continua=nuevo('button',{type:'button',id:'sigueTorneo',className:'plano'});
continua.onclick=()=>{const g=guardado();if(!g)return;
  for(const[k,v]of[['torneo',g.torneo],['jugadores',g.nJug],['autos',g.autos],['estilos',g.estilos]])pon(sessionStorage,k,v);
  pon(localStorage,'nombres',g.nombres);try{localStorage.setItem('dif',g.dif)}catch(e){}viaja(g.torneo.pistas[g.torneo.r],'resumen')};
antes($('p-tipo'),continua);
const pintaContinua=()=>{const g=guardado();continua.style.display=g&&!torneo?'':'none';if(g)continua.textContent='Continuar torneo guardado (carrera '+(g.torneo.r+1)+' de '+g.torneo.pistas.length+', '+g.nJug+(g.nJug>1?' jugadores)':' jugador)');
  empieza.textContent=!g?'Empezar torneo':seguro?'¿Seguro? Toca otra vez':'Empezar torneo (borra el guardado)'};
pintaContinua();setInterval(pintaContinua,300);
for(const id of['sigSala','sigRapida']){const base=$(id).onclick;$(id).onclick=()=>torneo?viaja(torneo.pistas[torneo.r],'resumen'):base()}
// entre carreras del torneo no hace falta volver a marcar LISTO
window.textoSala=()=>torneo?'Seguir el torneo':'';
window.sinListo=()=>!!torneo&&torneo.r>0&&J.slice(0,nJug).every(p=>conectado(p.i));
window.enTorneo=()=>!!torneo;
function fin_(){pon(sessionStorage,'torneo',null);torneo=null;$('podio').style.display='none'}
// empate: más primeros lugares; si sigue, mejor puesto en la última carrera
const tablaTorneo=()=>autos.map((a,i)=>({a,i,p:torneo.pts[i],g:torneo.gan?.[i]||0,u:torneo.ult?.[i]??i})).sort((x,y)=>y.p-x.p||y.g-x.g||x.u-y.u);
const limpio=a=>nombreDe(a).replace(/&#(\d+);/g,(m,c)=>String.fromCharCode(c));
// líder y segundo, solo en la última carrera del minitorneo
window.granFinal=()=>torneo&&torneo.r===torneo.pistas.length-1?tablaTorneo().slice(0,2).map(x=>({a:x.a,n:limpio(x.a),p:x.p})):null;
function tablaPuntos(){
  const celda=(t,c)=>nuevo('td',{textContent:t,className:c||''});
  const filas=tablaTorneo().map((x,k)=>nuevo('tr',{className:(k?'':'gana ')+(x.i<nJug?'humano':'')},celda((k+1)+'º'),celda(limpio(x.a),'piloto'),celda('+'+(PUNTOS_T[x.u]||0)),celda(x.p+' pts')));
  return nuevo('div',{className:'tabla'},nuevo('table',{},nuevo('thead',{},nuevo('tr',{},...['Pos.','Piloto','Carrera','Total'].map(t=>nuevo('th',{textContent:t})))),nuevo('tbody',{},...filas)));
}
// las filas salen como iban antes de la carrera, los puntos suben contando y cada quien se acomoda en su lugar
let conteo={k:'',t0:0};
function animaTabla(tabla){
  const t=tablaTorneo(),clave=torneo.r+':'+torneo.pts.join();if(conteo.k!==clave)conteo={k:clave,t0:performance.now()};
  const antes=t.map((x,k)=>({k,p:x.p-(PUNTOS_T[x.u]||0)})).sort((a,b)=>b.p-a.p||a.k-b.k),filas=[...tabla.querySelectorAll('tbody tr')];
  const paso=()=>{if(!tabla.isConnected)return;
    const q=Math.max(0,Math.min(1,(performance.now()-conteo.t0-900)/1600)),e=q*q*(3-2*q),alto=filas[0].offsetHeight;
    filas.forEach((tr,k)=>{const ya=antes.findIndex(a=>a.k===k);tr.style.animation='none';tr.style.transform=q<1?'translateY('+(ya-k)*alto*(1-e)+'px)':'';
      tr.lastChild.textContent=Math.round(antes[ya].p+(t[k].p-antes[ya].p)*e)+' pts'});
    if(q<1)requestAnimationFrame(paso)};
  paso();
}
const podio=nuevo('div',{id:'podio'});document.body.append(podio);
function muestraPodio(){
  const t=tablaTorneo(),puesto=k=>nuevo('div',{textContent:(k+1)+'º '+limpio(t[k].a)+'\n'+t[k].p+' pts',style:'height:'+[150,110,84][k]+'px'});
  const revancha=nuevo('button',{type:'button',id:'revancha',textContent:'Revancha'}),salir=nuevo('button',{type:'button',id:'salirTorneo',textContent:'Terminar torneo'});
  revancha.onclick=()=>arranca(torneo.pistas);
  salir.onclick=()=>{fin_();ir_('principal')};
  const resto=nuevo('div',{textContent:t.slice(3).map((x,k)=>(k+4)+'º '+limpio(x.a)+' '+x.p).join(' · '),style:'text-align:center'});
  podio.textContent='';podio.append(nuevo('h2',{textContent:'Campeón: '+limpio(t[0].a)}),nuevo('div',{className:'cajas'},puesto(1),puesto(0),puesto(2)),resto,nuevo('div',{className:'cajas'},revancha,salir));
  podio.style.display='flex';
  if(window.podioTorneo){const c=podio.querySelector('.cajas');for(const e of c.children)e.style.height='auto';c.style.alignItems='center';podioTorneo(t.map(x=>x.a),c)}
  celebra(celebracionDe(t[0].a));
}
const ir_=()=>{menu();const b=$('aPrincipal');if(b)b.click()};
const boton=nuevo('button',{type:'button',id:'sigTorneo',className:'sig'});
boton.onclick=()=>{if(!torneo)return;if(torneo.r>=torneo.pistas.length-1)return muestraPodio();torneo.r++;pon(sessionStorage,'torneo',torneo);viaja(torneo.pistas[torneo.r],'resumen')};
$('p-resultados').querySelector('.pie').prepend(boton);

// ----- 3. resultados -----
window.premiosEnResultados=()=>{
  if(!hecho)return;
  if(torneo){
    // entre carreras solo la tabla de puntos y el mapa que sigue; el podio queda para el final
    const res=$('res'),n=torneo.pistas.length,sig=torneo.pistas[torneo.r+1];
    res.querySelector('h2').textContent='Minitorneo: carrera '+(torneo.r+1)+' de '+n;
    const tabla=tablaPuntos();if(res.querySelector('.tabla')){res.querySelector('.tabla').replaceWith(tabla);animaTabla(tabla)}
    if(sig!==undefined){const x=nuevo('div',{id:'sigueMapa'},nuevo('div',{textContent:'Sigue: '+NOMBRE_PISTA[sig]}),foto(sig));x.style.cssText='grid-column:1;align-self:center;background:#fff;color:#15181c;border-radius:8px;padding:8px;font-weight:700;text-align:center';const i=x.querySelector('img');if(i)i.style.width='min(220px,100%)';res.append(x)}
    return;
  }
  // los nombres con estilo necesitan cajas más anchas en el podio
  const cajas=$('res').querySelector('h2+div');if(cajas)for(const c of cajas.children)c.style.width='130px';
  const extra=nuevo('div',{id:'premios'});extra.style.cssText='margin-top:8px;font-size:15px;line-height:1.6';
  for(const[t,n,d]of hecho.premios)extra.append(nuevo('div',{textContent:'🏅 '+t+': '+n+' ('+d+')'}));
  hecho.rivales.forEach((r,i)=>{if(r)extra.append(nuevo('div',{textContent:(nJug>1?quien(i)+'. ':'')+r}))});
  if(reto)extra.append(nuevo('div',{textContent:textoReto()}));
  $('res').append(extra);
};

// ----- reglas de sala (modo local) -----
const REGLAS=[['lluvia','Lluvia'],['noche','Noche'],['sinDrs','Sin DRS']];
const elegidas=lee(localStorage,'reglas')||{};
const cajaReglas=nuevo('div',{id:'reglasLocal'});cajaReglas.style.cssText='display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;align-items:center;font-size:19px;background:#fff;color:#17171A;border-radius:10px;padding:8px 12px;margin:6px 0';
cajaReglas.append(nuevo('b',{textContent:'Reglas:'}),...REGLAS.map(([id,texto])=>{const c=nuevo('input',{type:'checkbox',id:'regla_'+id,checked:!!elegidas[id]});
  c.onchange=()=>{elegidas[id]=c.checked;pon(localStorage,'reglas',elegidas)};return nuevo('label',{},texto+' ',c)}));
antes($('p-resumen'),cajaReglas);
// no valen en línea, en el campeonato, en el minitorneo (todo al azar) ni en el reto del día
window.reglasLocales=()=>S3.sinImpulso||enCamp()||torneo?null:elegidas;
window.reglasParrilla=()=>{
  const r=window.reglasLocales();S3.sinDRS=!!(r&&r.sinDrs);
  if(S3.sinImpulso||!pista)return; // el reto del día y la práctica salen como siempre
  const u=torneo?(torneo.r?torneo.orden:null):enCamp()?(camp.r?camp.orden:null):lee(sessionStorage,'ultimoOrden');
  const nuevos=[];if(u&&u.o)for(let i=u.n;i<nJug;i++)nuevos.push(i); // jugadores que no corrieron la anterior
  PARRILLA.splice(0,PARRILLA.length,...parrillaNueva(u&&u.o,nuevos,Math.random,autos.length));S3.alinear();for(const a of autos)colocar(a);
};
setInterval(()=>cajaReglas.style.display=window.reglasLocales()?'flex':'none',500);

// ----- 4. reto del día -----
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
let reto=lee(sessionStorage,'reto');
if(reto&&(reto.fecha!==hoy()||reto.pista!==pista||nJug!==1))reto=null;
let tabla=[];
S3.sinImpulso=!!reto; // el reto del día compara tiempos: sin impulso para nadie
const local=()=>lee(localStorage,'dia_'+hoy())||[];
function junta(a,b){const m=new Map();for(const x of[...a,...b]){const k=x.alias.toLowerCase();if(!m.has(k)||x.t<m.get(k).t)m.set(k,x)}return[...m.values()].sort((x,y)=>x.t-y.t).slice(0,10)}
async function servidor(accion,datos){try{const r=await fetch('api/'+accion,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)});const c=await r.json();return r.ok?c.lista||c.boleto:null}catch(e){return null}}
let enLinea=false;
const boleto=reto?servidor('salida',{fecha:hoy()}):null; // la hora de salida la pone el servidor
async function refresca(){const l=await servidor('tabla',{alias:'--',fecha:hoy()});enLinea=!!l;tabla=junta(local(),l||[]);pintaReto()}
async function anota(t){
  const alias=quien(0)==='Tú'?'Teclado':quien(0);
  pon(localStorage,'dia_'+hoy(),junta(local(),[{alias,t}]));tabla=junta(tabla,[{alias,t}]);
  const l=await servidor('diario',{alias,fecha:hoy(),t,boleto:await boleto});if(l)tabla=junta(local(),l);
  J[0].msg=t<=META[1]?'¡Reto superado! '+fmt(t):'Vuelta del reto: '+fmt(t);J[0].msgT=3;
}
const textoReto=()=>{const mio=local().find(x=>x.alias===(quien(0)==='Tú'?'Teclado':quien(0)));return'Reto de hoy: vence '+fmt(META[1])+(mio?'. Tu mejor: '+fmt(mio.t)+(mio.t<=META[1]?' ✓':''):'')};
const R0=TIENDA.retoDelDia(hoy());
const botonReto=nuevo('button',{type:'button',id:'opReto',className:'op'});
// el tiempo a vencer es la medalla de plata de la pista del reto
const S_=crearCarrera({THREE,pista:R0.pista,parrilla:[0],pilotos:[{humano:true}]}),venceR=S_.vc.reduce((t,v)=>t+S_.paso/v,0)*1.26;
botonReto.innerHTML='Reto del día<small>'+NOMBRE_PISTA[R0.pista]+'<br>'+MODELOS[R0.mo].nombre+' · vence '+fmt(venceR)+'</small>';
$('opAjustes').before(botonReto);
botonReto.onclick=()=>{
  botonReto.blur();sonido();
  if(enCamp()){camp.activo=false;guardarCamp()}
  if(nJug!==1){$('jugadores').value='1';$('jugadores').onchange()}
  pon(sessionStorage,'reto',{fecha:hoy(),pista:R0.pista});pon(sessionStorage,'torneo',null);
  viaja(R0.pista,'resumen');
};
const enResumen=nuevo('div',{id:'infoModo'});enResumen.style.cssText='font-size:14px;line-height:1.6';antes($('p-resumen'),enResumen);
function pintaReto(){
  let t='';
  if(reto)t=textoReto()+'\n4 vueltas, con '+MODELOS[R0.mo].nombre+'. Cuentan desde la segunda y sin sanciones.\n'+(enLinea?'Tabla de hoy':'Tabla de hoy en esta computadora')+': '+(tabla.length?tabla.slice(0,5).map((x,i)=>(i+1)+'. '+x.alias+' '+fmt(x.t)).join(' · '):'sin tiempos');
  else if(torneo)t='Minitorneo: carrera '+(torneo.r+1)+' de '+torneo.pistas.length;
  enResumen.style.whiteSpace='pre-line';if(enResumen.textContent!==t)enResumen.textContent=t;
}
if(reto){$('vueltas').value='4';refresca()}
if(torneo)$('vueltas').value='2'; // la recarga entre circuitos no guarda las vueltas
// salir al menú principal termina el reto o el torneo
for(const id of['opRapida','opLocal','opCamp','opPractica','opEnLinea','aPrincipal'])$(id).addEventListener('click',()=>{reto=null;S3.sinImpulso=false;pon(sessionStorage,'reto',null);if(torneo)fin_()});

let faseAntes=fase;
const simularBase=simular;
window.simular=dt=>{
  if(reto&&fase==='menu'&&(mio[0]!==R0.mo)){mio=[R0.mo,mio[1]];aplicarAutos()}
  simularBase(dt);
  if(fase!==faseAntes){
    if((fase==='intro'||fase==='luces')&&faseAntes!=='intro')reinicia();
    if(fase==='fin')cierra();
    faseAntes=fase;
  }
  if(fase==='carrera')for(let i=0;i<nJug;i++)for(let r=nJug;r<autos.length;r++)if(!autos[r].ausente&&J[i].a.p.distanceToSquared(autos[r].p)<625)cerca[i][r]+=dt;
};
setInterval(()=>{
  const fin=fase==='fin';
  boton.style.display=fin&&torneo?'':'none';
  if(torneo)boton.textContent=torneo.r>=torneo.pistas.length-1?'Ver podio final':'Siguiente carrera';
  // durante el torneo, los botones de revancha y cambiar circuito no aplican
  if(torneo&&fin)$('emp').style.display='none';else $('emp').style.display='';
  if(torneo&&fin){$('aSala').style.display='none';for(const b of $('p-resultados').querySelectorAll('.pie button'))if(b.textContent==='Cambiar circuito')b.style.display='none'}
  pintaReto();
},300);
})();
