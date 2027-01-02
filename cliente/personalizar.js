// Personalización desde la computadora, y el Garaje.
(function(){
// ----- lo elegido se guarda en esta computadora -----
const CLAVE='personal';
const guardar=()=>{try{localStorage.setItem(CLAVE,JSON.stringify({version:2,elegidos,estilos,mio,miEstilo,pil:[0,1,2,3].map(pilotoDe)}))}catch(e){}};
try{const g=JSON.parse(localStorage.getItem(CLAVE));if(g){
  if(g.elegidos&&g.elegidos.length===4&&g.elegidos.every(valido))elegidos=g.elegidos;
  if(g.estilos&&g.estilos.length===4&&g.estilos.every(estiloValido))estilos=g.estilos;
  if(valido(g.mio))mio=g.mio;if(estiloValido(g.miEstilo))miEstilo=g.miEstilo;
  (Array.isArray(g.pil)?g.pil.slice(0,4):[]).forEach((p,i)=>{if(pilotoValido(p))ponPiloto(i,p)});pintaMio();aplicarAutos()}}catch(e){}

// ----- pantalla -----
const css=document.createElement('style');css.textContent=`#perso{position:fixed;inset:0;z-index:45;background:#17171Af7;color:#fff;display:none;grid-template-columns:minmax(0,1fr) minmax(320px,440px);gap:16px;padding:16px;font-family:Barlow,system-ui,sans-serif}
#perso.ver{display:grid}#perso canvas{width:100%;height:100%;min-height:0;background:#2b2f36;border-radius:10px;cursor:grab;touch-action:none}
#perso aside{display:flex;flex-direction:column;gap:8px;min-height:0}#perso h2{margin:0;font-style:italic}
#perso .grupo{display:flex;gap:6px;flex-wrap:wrap}#perso button{font:700 15px Barlow,system-ui;width:auto;margin:0;border:0;border-radius:6px;padding:8px 12px;background:#33363d;color:#fff;cursor:pointer}
#perso button.si{background:#D50F1F}#perso input[type=color]{width:100%;height:34px;border:0;background:none;padding:0;cursor:pointer}#perso input[type=number]{font:800 18px Barlow,system-ui;width:100%;box-sizing:border-box;text-align:center;background:#111;color:#fff;border:0;border-radius:6px;padding:5px}
#perso [data-g=p]>button{flex:1;padding:12px;font-size:17px}#perso button.sec{text-align:left;padding:11px 14px;font-size:17px}
#perso .f button{padding:6px 12px}
#perso .filas{overflow:auto;flex:1;display:grid;gap:5px;align-content:start}
#perso .f{display:grid;grid-template-columns:130px 40px 1fr 40px;gap:6px;align-items:center;background:#23252b;border-radius:6px;padding:2px 8px}#perso .f b{text-align:center}
/* con el celular controlando no hacen falta las flechas */
#perso.tel .f button,#perso.tel .f>span:empty{display:none}#perso.tel .f{grid-template-columns:130px 1fr;min-height:36px}
@media (max-width:760px){#perso{grid-template-columns:1fr;grid-template-rows:40vh 1fr}}`;
document.head.append(css);
const caja=document.createElement('div');caja.id='perso';caja.setAttribute('role','dialog');caja.setAttribute('aria-label','Garaje');
caja.innerHTML='<canvas aria-label="Vista que puedes girar arrastrando"></canvas><aside><h2>Garaje</h2><div class="grupo" data-g="p"></div><div class="filas"></div><div class="grupo" data-g="x"></div></aside>';
document.body.append(caja);
const nota=document.createElement('div');nota.id='pNota';nota.setAttribute('role','status');
nota.style.cssText='position:absolute;left:12px;bottom:10px;max-width:55%;z-index:2;pointer-events:none;background:#000b;color:#ffd60a;font:700 14px Barlow,system-ui;padding:6px 10px;border-radius:8px;white-space:pre-line;display:none';
caja.append(nota);
const lienzo=caja.querySelector('canvas'),filasEl=caja.querySelector('.filas'),grupoDe=g=>caja.querySelector('[data-g='+g+']');
let jug=0,pest='Auto',giro=.7,arrastra=null,quieto=0,r3=null,zoom=1,plato=null,escena,camara,obj=null,puesto='',reloj=0;
const solo=()=>jug===0&&nJug===1;
const auto=()=>solo()?mio:elegidos[jug],estilo=()=>solo()?miEstilo:estilos[jug],piloto=()=>pilotoDe(jug).slice();
function cambia(a,e){
  efecto();
  if(a){elegidos[jug]=a.slice();if(jug===0)mio=a.slice()}
  if(e){estilos[jug]=e.slice();if(jug===0){miEstilo=e.slice();try{localStorage.setItem('miEstilo',JSON.stringify(miEstilo))}catch(x){}}}
  if(jug===0){try{localStorage.setItem('miAuto',JSON.stringify(mio))}catch(x){}pintaMio()}
  try{sessionStorage.setItem('autos',JSON.stringify(elegidos));sessionStorage.setItem('estilos',JSON.stringify(estilos))}catch(x){}
}
const gira=(n,largo,s)=>(n+s+largo)%largo;
// qué parte enfocar según el nombre de la fila: [ángulo, distancia, altura, a lo largo (1 = punta, -1 = cola), altura de cámara]
const FOCOS=[[/\brin|rines|banda|ensanch|llanta/i,[1.25,.52,.4,.62,1.5]],[/alerón|escape|fuego|humo/i,[2.6,.62,.7,-.75,3]],
  [/nariz|faros/i,[.5,.6,.45,.8,2.2]],[/cofre/i,[.4,.6,.7,.4,4.6]],[/tomas|número/i,[1.05,.7,.7,0,3.4]]];
const focoDe=t=>(FOCOS.find(f=>f[0].test(t))||[])[1]||null;
console.assert(focoDe('Rines')&&focoDe('Color de rin')&&focoDe('Alerón trasero')&&!focoDe('Acabado')&&!focoDe('Principal'),'enfoque del garaje');
let foco=null,ultimoEfecto=0;
const chispas=document.createElement('div');chispas.setAttribute('aria-hidden','true');chispas.style.cssText='position:absolute;pointer-events:none;z-index:2';caja.append(chispas);
// chispas y pistola de tuercas al cambiar algo; como mucho 2 por segundo
function efecto(){
  const ahora=performance.now();if(!caja.classList.contains('ver')||ahora-ultimoEfecto<500)return;ultimoEfecto=ahora;
  sonido();
  if(son&&au.state==='running'){const t=au.currentTime,o=au.createOscillator(),g=au.createGain(),golpe=au.createGain(),m=au.createOscillator();
    o.type='sawtooth';o.frequency.setValueAtTime(140,t);o.frequency.linearRampToValueAtTime(420,t+.28);m.type='square';m.frequency.value=34;golpe.gain.value=.5;m.connect(golpe.gain);
    g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.34);o.connect(golpe).connect(g).connect(son.maestro);o.start(t);m.start(t);o.stop(t+.35);m.stop(t+.35)}
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  chispas.style.left=lienzo.offsetLeft+lienzo.clientWidth/2+'px';chispas.style.top=lienzo.offsetTop+lienzo.clientHeight*.58+'px';
  for(let i=0;i<28;i++){const c=document.createElement('i'),a=Math.random()*Math.PI*2,d=50+Math.random()*110;
    c.style.cssText='position:absolute;width:'+(10+Math.random()*12)+'px;height:5px;border-radius:3px;background:'+(i%3?'#ffd60a':'#fff')+';box-shadow:0 0 6px #ff9d00';chispas.append(c);
    const en=(r,cae)=>`translate(${Math.cos(a)*r}px,${Math.sin(a)*r*.6+cae}px) rotate(${a}rad)`;
    c.animate([{transform:en(12,0),opacity:1},{transform:en(d,40),opacity:0}],{duration:380+Math.random()*220,easing:'cubic-bezier(.1,.7,.5,1)'}).onfinish=()=>c.remove()}
}
const pon=(k,v)=>{const e=estilo().slice();e[k]=v;cambia(null,e)};
const abierto=()=>ABIERTOS.has(auto()[0]);
const tengoAuto=k=>{const a=TIENDA.articulo('m',k,0);return !a||comprasDe(jug).includes(a)};
// filas con control propio: color libre y número
const colorActual=k=>k===18?PINTURAS[auto()[1]]:k===19?(estilo()[0]?PINTURAS[estilo()[0]-1]:'#e1261c'):estilo()[6]?PINTURAS[estilo()[6]-1]:'#b9c0c9';
const filaColor=(t,k)=>[t,()=>estilo()[k]?hexDe(estilo()[k]):colorActual(k),null,'color',v=>pon(k,parseInt(v.slice(1),16)+1),()=>pon(k,0)];
const filaNumero=()=>['Número (00 a 99)',()=>estilo()[21]?NUMERO_LIBRE[estilo()[21]]:'',s=>(foco=focoDe('número'),quieto=performance.now()+5000,pon)(21,(Math.max(0,estilo()[21]-1)+s+100)%100+1),'numero',v=>{if(/^\d{1,2}$/.test(v))pon(21,+v+1)}];
// elegir un color predefinido quita el libre de esa zona
const deZona=(k,libre)=>{const f=deEstilo(k),mueve=f[2];f[2]=s=>{mueve(s);pon(libre,0)};return f};
const deEstilo=k=>[OPC_AUTO[k][0],()=>OPC_AUTO[k][1][leQueda(auto()[0],k,estilo()[k])?estilo()[k]:0],s=>{const e=estilo().slice();e[k]=giraPieza(auto()[0],k,e[k],s);cambia(null,e);foco=focoDe(OPC_AUTO[k][0]);quieto=performance.now()+5000}];
const dePil=k=>[etiquetaPiloto(pilotoDe(jug),k),()=>OPC_PILOTO[k][1][pilotoDe(jug)[k]],s=>cambiaPil(mueveOpcion(piloto(),k,s))];
// 4 pestañas; dentro, secciones que se abren de una en una. Las del piloto se llaman como en TABS_PILOTO
const delPiloto=(...n)=>n.map(k=>[TABS_PILOTO[k][0],()=>{const v=TABS_PILOTO[k][1].filter(c=>!bloqueada(pilotoDe(jug),c));return(v.length?v:[FILA_ESCUDERIA]).map(dePil)}]);
const PESTANAS={
  Auto:[['Modelo',()=>[['Mostrar',()=>tengoAuto(auto()[0])?'Obtenidos':'No obtenidos',()=>{const de=autosDe(tengoAuto,!tengoAuto(auto()[0]));if(de.length){cambia([de[0],auto()[1]]);limpia()}}],
      ['Auto',()=>MODELOS[auto()[0]].nombre,s=>{const de=autosDe(tengoAuto,tengoAuto(auto()[0]));cambia([de[gira(de.indexOf(auto()[0]),de.length,s)],auto()[1]]);limpia()}],
      filaNumero(),...[3,2].map(deEstilo)]],
    ['Color',()=>[['Principal',()=>NOMBRE_PINTURA[auto()[1]],s=>{pon(18,0);cambia([auto()[0],gira(auto()[1],PINTURAS.length,s)])}],filaColor('Principal libre',18),
      deZona(0,19),filaColor('Secundario libre',19),deZona(6,20),filaColor('Rines libre',20),deEstilo(1)]],
    ['Piezas',()=>[10,11,12,22,23,28,29,5,7].filter(k=>hayPieza(auto()[0],k)).map(deEstilo)],
    ['Humo y fuego',()=>[8,24,26].map(deEstilo)],
    ['Más',()=>[]]],
  Piloto:delPiloto('cuerpo','cara','pelo','gestos'),
  Traje:delPiloto('traje','casco')};
console.assert(Object.values(TABS_PILOTO).every(([n])=>[...PESTANAS.Piloto,...PESTANAS.Traje].some(([s])=>s===n)),'faltan secciones del piloto en el garaje');
const abierta={};
const enEfectos=()=>pest==='Auto'&&seccionAbierta()[0]==='Humo y fuego';
const secciones=()=>PESTANAS[pest],seccionAbierta=()=>secciones().find(([n])=>n===abierta[pest])||secciones()[0];
const parte=()=>Object.keys(TABS_PILOTO).find(k=>TABS_PILOTO[k][0]===seccionAbierta()[0]);
const pasado=[[],[],[],[]];
// todo cambio del piloto pasa por aquí, para poder deshacerlo
function cambiaPil(p){const antes=piloto();if(antes.join()!==p.join()){pasado[jug].push(antes);if(pasado[jug].length>30)pasado[jug].shift();ponPiloto(jug,p);efecto()}}
let hueco=0;
function combina(){ // traje, casco y guantes con los colores del auto
  const p=piloto(),co=auto()[1],sec=estilo()[0];
  p[1]=co;p[3]=co;p[9]=sec;p[11]=sec;p[13]=co+1;cambiaPil(p);
}
const boton=(texto,accion,marcado)=>{const b=document.createElement('button');b.type='button';b.textContent=texto;if(marcado)b.className='si';b.onclick=()=>{accion();pinta()};return b};
// exportar e importar el diseño de un jugador como archivo JSON
function exporta(){
  const d={juego:'VÉRTICE X',version:2,auto:auto(),estilo:estilo(),piloto:piloto()};
  const u=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='diseno-vertice-x.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
function importa(texto){
  try{const d=JSON.parse(texto),e=Array.isArray(d.estilo)?d.estilo.slice():null;
    if(!valido(d.auto)||!estiloValido(e))throw 0;
    cambia(d.auto,e);if(pilotoValido(d.piloto))ponPiloto(jug,d.piloto.slice());guardar();pinta();return true}
  catch(x){alert('Ese archivo no es un diseño válido de VÉRTICE X.');return false}
}
window.importaDiseno=importa;
const archivo=document.createElement('input');archivo.type='file';archivo.accept='.json,application/json';archivo.onchange=()=>{const f=archivo.files[0];archivo.value='';if(f&&f.size<5000)f.text().then(importa)};
function pinta(){
  grupoDe('p').replaceChildren(...Object.keys(PESTANAS).map(n=>boton(n,()=>{devuelve();pest=n;foco=null},n===pest)));
  const arriba=filasEl.scrollTop;
  const [sec,filasDe]=seccionAbierta();
  filasEl.replaceChildren(...filasDe().map(([t,v,mueve,tipo,escribe,quita])=>{const f=document.createElement('div');f.className='f';
    if(tipo){const et=document.createElement('span'),i=document.createElement('input');et.textContent=t;i.type=tipo==='color'?'color':'number';i.value=v();i.setAttribute('aria-label',t);
      i.onchange=()=>{escribe(i.value);pinta()};
      if(tipo==='color'){i.oninput=()=>escribe(i.value);const vacio=document.createElement('span'),q=boton('✕',quita);q.setAttribute('aria-label','Quitar '+t);f.append(et,vacio,i,q)}
      else{i.min=0;i.max=99;i.placeholder='—';f.append(et,boton('◀',()=>mueve(-1)),i,boton('▶',()=>mueve(1)))}
      return f}
    const a=boton('◀',()=>mueve(-1)),d=boton('▶',()=>mueve(1)),n=document.createElement('b'),et=document.createElement('span');et.textContent=t;n.textContent=v();
    a.setAttribute('aria-label',t+' anterior');d.setAttribute('aria-label',t+' siguiente');f.append(et,a,n,d);return f}));
  const titulos=secciones().length>1?secciones().map(([n])=>{const b=boton((n===sec?'▼  ':'▶  ')+n,()=>abierta[pest]=n);b.className='sec';b.setAttribute('aria-expanded',n===sec);return b}):[];
  const en=secciones().findIndex(([n])=>n===sec);
  if(titulos.length){const filas=[...filasEl.children];filasEl.replaceChildren(...titulos.slice(0,en+1),...filas,...titulos.slice(en+1))}
  const tras=titulos[en+1]||null,pie=(...b)=>{const g=Object.assign(document.createElement('div'),{className:'grupo'});g.append(...b);filasEl.insertBefore(g,tras)};
  filasEl.scrollTop=arriba;
  const deAuto=!parte(),g=deAuto?null:guardados(jug)[hueco];
  if(sec==='Más')pie(boton('Exportar',exporta),boton('Importar',()=>archivo.click()));
  if(!deAuto)pie(...(sec==='Traje'&&!uniforme(piloto())?[boton('Combinar traje',combina)]:[]),boton('🎲 Al azar',()=>cambiaPil(azarEn(piloto(),TABS_PILOTO[parte()][1]))),boton('↩ Deshacer',()=>{const p=pasado[jug].pop();if(p)ponPiloto(jug,p)}),
    boton('Conjunto '+(hueco+1)+(g?' ●':' ○'),()=>hueco=(hueco+1)%3),boton('Guardar ahí',()=>guardaConjunto(jug,hueco,permitido(jug).pil)),boton('Ponérmelo',()=>{if(g)cambiaPil(g)}));
  grupoDe('x').replaceChildren(boton('Acercar',()=>zoom=Math.max(.55,zoom-.15)),boton('Alejar',()=>zoom=Math.min(1.35,zoom+.15)),boton('Listo (Esc)',cerrar,true));
}
// ----- el Garaje visto desde el celular vinculado: la computadora manda lo que hay y obedece los toques -----
const extrasCel=()=>[...filasEl.querySelectorAll('.grupo button')].filter(b=>!/^(Exportar|Importar)$/.test(b.textContent));
window.garajeCel=()=>{const si=caja.classList.contains('ver');if(!si)return null;
  const s=secciones().filter(([n])=>n!=='Más'),[sec,filasDe]=seccionAbierta();
  return{t:Object.keys(PESTANAS),p:pest,s:s.length>1?s.map(([n])=>n):[],a:sec,f:filasDe().map(([t,v,,tipo])=>[t,String(v()),tipo||'']),x:extrasCel().map(b=>b.textContent),ver:parte()||'',sel:eleccionGaraje()}};
window.sinFlechas=si=>caja.classList.toggle('tel',!!si);
// orden = tipo*100 + posición; lo que no exista se ignora
window.ordenGaraje=(orden,valor)=>{
  if(!caja.classList.contains('ver'))return;
  const tipo=Math.floor(orden/100),i=orden%100,fila=seccionAbierta()[1]()[i];
  if(tipo===1){devuelve();pest=Object.keys(PESTANAS)[i]||pest;foco=null}
  else if(tipo===2)abierta[pest]=(secciones()[i]||[])[0];
  else if((tipo===3||tipo===4)&&fila&&fila[2])fila[2](tipo===3?-1:1);
  else if(tipo===5){const b=extrasCel()[i];if(b)b.click()}
  else if(tipo===6)zoom=Math.max(.55,Math.min(1.35,zoom+(i?.15:-.15)));
  else if(tipo===7&&fila&&fila[3]==='color'&&Number.isInteger(valor)&&valor>=0&&valor<=0xffffff)fila[4]('#'+valor.toString(16).padStart(6,'0'));
  else if(tipo===8&&fila&&fila[5])fila[5]();
  else if(tipo===9)return cerrar();
  pinta();
};
// al salir, el celular se queda con lo mismo que la computadora para no deshacerlo después
window.eleccionGaraje=()=>({mo:mio[0],co:mio[1],est:miEstilo,pil:pilotoDe(0)});
let tabVista='',dibujado=0,cerca=1,altura=3;const mira=new THREE.Vector3(0,.55,0);
// contorno blanco alrededor de todo el auto o piloto, también donde queda encima de la plataforma:
// primero el fondo, luego la silueta blanca corrida hacia cada lado y al final el modelo
const blanco=new THREE.MeshBasicMaterial({color:'#ffffff',depthTest:false,depthWrite:false});
// lo que no está desbloqueado se ve oscurecido y con un candado encima
const oscuro=new THREE.MeshLambertMaterial({color:0x2a2d34});
const candado=document.createElement('div');candado.textContent='🔒';candado.setAttribute('role','img');candado.setAttribute('aria-label','Bloqueado');
candado.style.cssText='position:absolute;display:none;z-index:2;pointer-events:none;translate:-50% -50%;font-size:84px;filter:drop-shadow(0 4px 10px #000)';
caja.append(candado);
let bloqueado=false;
function revisaCandado(esAuto){
  if(esAuto)bloqueado=revisa(jug).falta;
  else{const t=permitido(jug);bloqueado=!!t.pil&&t.pil.join()!==pilotoDe(jug).join()}
  candado.style.display=bloqueado?'block':'none';
  if(bloqueado){candado.style.left=lienzo.offsetLeft+lienzo.clientWidth/2+'px';candado.style.top=lienzo.offsetTop+lienzo.clientHeight*.52+'px'}
}
function dibujaConBorde(){
  const conPlato=plato&&plato.visible,W=lienzo.width,H=lienzo.height,g=2*r3.getPixelRatio();
  r3.autoClear=false;r3.clear();
  const fx=[nube,autoVisto&&autoVisto.llama].filter(o=>o&&o.visible),verFx=si=>fx.forEach(o=>o.visible=si);verFx(false);
  obj.visible=false;r3.render(escena,camara);obj.visible=true;if(plato)plato.visible=false;
  escena.overrideMaterial=blanco;
  for(const [x,y] of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]){camara.setViewOffset(W,H,x*g,y*g,W,H);r3.render(escena,camara)}
  camara.clearViewOffset();escena.overrideMaterial=null;r3.clearDepth();verFx(true);
  // auto sin obtener: se ve completo pero en sombra; el piloto bloqueado sigue como silueta
  const sombra=bloqueado&&obj.userData.deAuto&&!tengoAuto(auto()[0])?escena.children.filter(o=>o.isLight):[];
  if(bloqueado){verFx(false);if(!obj.userData.deAuto)escena.overrideMaterial=oscuro}
  for(const l of sombra)l.intensity*=.45;
  r3.render(escena,camara);escena.overrideMaterial=null;verFx(true);
  for(const l of sombra)l.intensity/=.45;
  if(plato)plato.visible=conPlato;r3.autoClear=true;
}
// vista previa en la sección Humo y fuego: las mismas formas, colores y llama que usa la carrera
let autoVisto=null,nube=null,paso=0;
function efectosAuto(si){
  if(autoVisto)autoVisto.llama.visible=si;
  if(nube)nube.visible=si;
  if(!si||!autoVisto)return;
  if(!nube){nube=new THREE.Group();escena.add(nube);for(let i=0;i<36;i++){const m=new THREE.Mesh(cubo,tipos.humo.m);m.visible=false;nube.add(m)}}
  const e=autoVisto.fx,cola=autoVisto.llama.position.z+.55,t=e.tam*.6;paso++;
  autoVisto.llama.scale.set(t,(.7+Math.random()*.6)*t,t);
  if(paso%2===0){const m=nube.children.find(x=>!x.visible);
    if(m){m.visible=true;m.geometry=formasHumo[e.forma];m.material=humoDe(autoVisto.humoColor)||tipos.humo.m;m.userData.t=1;
      m.position.set((paso%4?1:-1)*(.85+Math.random()*.2),.2,cola+.4);m.rotation.set(Math.random()*6,Math.random()*6,0)}}
  for(const m of nube.children)if(m.visible){const v=m.userData.t-=.032;m.position.y+=.035;m.position.z-=.08;m.scale.setScalar(.14+(1-v)*.28);if(v<=0)m.visible=false}
}
// destape: la primera vez que se ve un auto recién desbloqueado sale cubierto con una lona que se levanta con un destello de luz
const DESTAPE=1.4;
let lona=null,modeloVisto='';
function quitaLona(){if(!lona)return;escena.remove(lona.m,lona.luz);lona.m.geometry.dispose();lona.m.material.dispose();lona=null}
function preparaLona(){
  const caja3=new THREE.Box3().setFromObject(obj),m3=caja3.getSize(new THREE.Vector3()),c=caja3.getCenter(new THREE.Vector3());
  const g=new THREE.PlaneGeometry(1,1,18,30);g.rotateX(-Math.PI/2);
  const p=g.attributes.position,base=[];
  for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getZ(i)*2,borde=Math.max(0,1-Math.pow(Math.abs(u),6))*Math.max(0,1-Math.pow(Math.abs(v),8));
    base.push([c.x+u*m3.x*.62,.06+(caja3.max.y+.1)*Math.pow(borde,.35)+.04*Math.sin(u*9)*Math.sin(v*11),c.z+v*m3.z*.58,v])}
  lona={m:new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xc8102e,side:THREE.DoubleSide,transparent:true})),luz:new THREE.PointLight(0xfff2c0,0,14),base,t0:performance.now()};
  lona.luz.position.set(c.x,caja3.max.y+1.6,c.z);lona.m.frustumCulled=false;escena.add(lona.m,lona.luz);mueveLona();
}
function mueveLona(){
  if(!lona)return;const t=(performance.now()-lona.t0)/1000;if(t>=DESTAPE)return quitaLona();
  const p=lona.m.geometry.attributes.position;
  lona.base.forEach(([x,y,z,v],i)=>{const k=Math.max(0,t-.35-(1-v)*.12);p.setXYZ(i,x*(1-Math.min(.35,k*.5)),y+k*k*7,z-k*k*2.5)});
  p.needsUpdate=true;lona.m.geometry.computeVertexNormals();
  lona.m.material.opacity=Math.min(1,(DESTAPE-t)/.4);lona.luz.intensity=2.2*Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.35)/(DESTAPE-.35)))));
}
// los autos comprados que ya se destaparon se recuerdan en este navegador, por jugador; los básicos no cuentan
function porDestapar(k){
  const a=TIENDA.articulo('m',k,0);if(!a||!comprasDe(jug).includes(a))return false;
  let v=[];try{v=JSON.parse(localStorage.getItem('destapados'))||[]}catch(e){}
  if(v.includes(jug+a))return false;
  try{localStorage.setItem('destapados',JSON.stringify([...v,jug+a]))}catch(e){return false}
  return true;
}
function dibuja3d(){
  if(!r3||!caja.classList.contains('ver'))return;
  const ahora=performance.now();if(ahora-dibujado<31){reloj=requestAnimationFrame(dibuja3d);return}
  dibujado=ahora;
  const tab=parte(),esAuto=!tab;
  if(tab!==tabVista){tabVista=tab;if(tab==='cara')giro=.7}
  const clave=esAuto?'a'+auto()+'/'+estilo()+'/'+pilotoDe(jug):(tab==='casco'?'c':'p')+pilotoDe(jug);
  if(plato)plato.visible=esAuto;
  const av=esAuto?[...avisosEfecto(auto()[0],estilo()),...(!revisa(jug).falta?[]:[tengoAuto(auto()[0])?'🔒 Bloqueado: al salir regresa lo último que usaste':'🔒 Bloqueado: al salir regresa lo último que usaste. Consíguelo en tu celular'])].join('\n'):'';if(nota.textContent!==av){nota.textContent=av;nota.style.display=av?'block':'none'}
  if(clave!==puesto){puesto=clave;
    if(obj){escena.remove(obj);if(obj.userData.deAuto)liberaAuto(obj);else liberaPiloto(obj)}
    autoVisto=null;obj=esAuto?barnizReflejo(((a)=>(window.ponerBusto&&ponerBusto(a,pilotoDe(jug)),(autoVisto=a).g))(construirAuto(auto()[0],PINTURAS[auto()[1]],jug+1,estilo()))):tab==='casco'?cascoHD(pilotoDe(jug)):construirPiloto(pilotoDe(jug));obj.userData.deAuto=esAuto;escena.add(obj);
    }
  // cambiar de auto o de pestaña quita la lona; se revisa en cada cuadro porque se puede comprar con el Garaje abierto
  const modelo=esAuto?jug+':'+auto()[0]:'';
  if(modelo!==modeloVisto){modeloVisto=modelo;quitaLona()}
  if(esAuto&&porDestapar(auto()[0])&&!matchMedia('(prefers-reduced-motion:reduce)').matches)preparaLona();
  mueveLona();
  const w=lienzo.clientWidth,h=lienzo.clientHeight;
  if(w&&h){const px=r3.getPixelRatio();if(lienzo.width!==Math.floor(w*px)||lienzo.height!==Math.floor(h*px))r3.setSize(w,h,false);camara.aspect=w/h;camara.updateProjectionMatrix()}
  if(esAuto){const libre=performance.now()>quieto,ver=enEfectos();if(libre){foco=ver?[2.3,.8,.5,-.6,3]:null;if(!ver)giro+=.016}
    const lejos=Math.max(1,1.25/camara.aspect),[a,d,y,largo,alto]=foco||[giro,1,.55,0,3];
    if(foco)giro+=Math.atan2(Math.sin(a-giro),Math.cos(a-giro))*.14;
    mira.z+=(largo*2.1-mira.z)*.14;mira.y+=(y-mira.y)*.14;cerca+=(d-cerca)*.14;altura+=(alto-altura)*.14;
    const r=9.4*lejos*zoom*cerca;camara.position.set(Math.sin(giro)*r,altura*zoom,mira.z+Math.cos(giro)*r);camara.lookAt(mira)}
  else{vistaPiloto(obj,camara,tab,pilotoDe(jug),performance.now()/1000,giro-.7);if(tab!=='cara'&&tab!=='gestos'&&obj.userData.vivo)obj.userData.vivo(performance.now()/1000);camara.position.z*=zoom}
  efectosAuto(esAuto&&enEfectos());
  revisaCandado(esAuto);
  dibujaConBorde();
  reloj=requestAnimationFrame(dibuja3d);
}
// fondo del taller: imagen pintada al entrar, va detrás del auto (no cuesta fps); lleva los trofeos y la escudería
let fondoPuesto='';
const victorias=()=>{try{return Math.max(0,...Object.values(JSON.parse(localStorage.getItem('logros'))||{}).map(p=>(p.c&&p.c.victorias)|0))}catch(e){return 0}};
function fondoTaller(){
  const e=uniforme(pilotoDe(0)),v=victorias(),clave=[e&&e.n,v].join();
  if(clave===fondoPuesto)return;
  const c=document.createElement('canvas');c.width=c.height=1000;const k=c.getContext('2d');if(!k)return;
  const R=(x,y,w,h,col)=>{k.fillStyle=col;k.fillRect(x,y,w,h)},O=(x,y,r,col)=>{k.fillStyle=col;k.beginPath();k.arc(x,y,r,0,7);k.fill()};
  const F=(col,...q)=>{k.fillStyle=col;k.beginPath();q.forEach((n,i)=>i%2||(i?k.lineTo(n,q[i+1]):k.moveTo(n,q[i+1])));k.fill()};
  const T=(t,x,y,px,col,ancho)=>{k.fillStyle=col;k.font='italic 800 '+px+'px Barlow,system-ui,sans-serif';k.textAlign='center';k.fillText(t,x,y,ancho)};
  const luz=(x,y,r,col)=>{const g=k.createRadialGradient(x,y,3,x,y,r);g.addColorStop(0,col+'66');g.addColorStop(1,col+'00');R(x-r,y-r,r*2,r*2,g)};
  const degr=(y0,y1,a,b)=>{const g=k.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  const copa=(x,y,h,col)=>{F(col,x-h*.32,y-h,x+h*.32,y-h,x+h*.16,y-h*.5,x-h*.16,y-h*.5);k.strokeStyle=col;k.lineWidth=h*.07;for(const s of[-1,1]){k.beginPath();k.arc(x+s*h*.3,y-h*.84,h*.13,0,7);k.stroke()}R(x-h*.05,y-h*.52,h*.1,h*.36,col);R(x-h*.24,y-h*.18,h*.48,h*.18,'#3a2a14')};
  // repisa con los trofeos ganados (máximo 5 copas y la cuenta)
  const trofeos=(x,y,w)=>{R(x,y,w,10,'#15161a');const n=Math.min(5,v);for(let i=0;i<5;i++){const cx=x+w*(i+.5)/5;copa(cx,y,Math.min(56,w*.21),i<n?'#ffcc33':'#ffffff26')}T(v===1?'1 victoria':v+' victorias',x+w/2,y+36,22,'#e8e9ee')};
  const banderin=(x,y,w,h)=>{const a=e?e.a:'#D50F1F',b=e?e.b:'#f4f4f4';R(x-8,y-8,w+16,8,'#c9ccd4');F(a,x,y,x+w,y,x+w,y+h,x+w/2,y+h-34,x,y+h);R(x,y+18,w,10,b);R(x,y+34,w,5,b);T(e?e.n:'VÉRTICE X',x+w/2,y+h*.62,34,b,w-16)};
  const P=545; // donde la pared toca el piso
  // piezas del taller
  const DG=(x,y,w,h,a,b)=>R(x,y,w,h,degr(y,y+h,a,b));
  const rueda=(x,y,r,banda)=>{O(x,y,r,'#101115');O(x,y,r*.82,'#23252b');k.strokeStyle=banda;k.lineWidth=r*.09;k.beginPath();k.arc(x,y,r*.72,0,7);k.stroke();O(x,y,r*.5,'#c3c9d4');O(x,y,r*.38,'#6d7482');for(let i=0;i<5;i++){const a=i*1.2566-1.57;k.strokeStyle='#e3e7ee';k.lineWidth=r*.09;k.beginPath();k.moveTo(x,y);k.lineTo(x+Math.cos(a)*r*.46,y+Math.sin(a)*r*.46);k.stroke()}O(x,y,r*.12,'#D50F1F')};
  const carro=(x,y,w,h,col)=>{F('#0006',x-12,y+h,x+w+12,y+h,x+w+30,y+h+14,x-30,y+h+14);DG(x,y,w,h,col,'#3c0a10');R(x-7,y-13,w+14,14,'#1b1d23');R(x-7,y-13,w+14,3,'#8b93a3');const n=Math.floor((h-8)/27);for(let i=0;i<n;i++){R(x+9,y+9+i*27,w-18,21,'#0000002e');R(x+9,y+9+i*27,w-18,2,'#ffffff44');R(x+w*.3,y+15+i*27,w*.4,5,'#e8e9ee')}};
  const cono=(x,y,ancho,col)=>F(degr(y,P,col+'33',col+'00'),x-30,y,x+30,y,x+ancho,P,x-ancho,P);
  const campana=(x,y)=>{R(x-2,0,4,y-22,'#0d0e12');F('#1a1c22',x-16,y-26,x+16,y-26,x+46,y,x-46,y);R(x-38,y,76,7,'#fff6cf');luz(x,y+6,120,'#ffe9a8')};

  // taller de barrio: ladrillo, neón y elevador
  R(0,0,1000,P,'#3a2421');for(let f=0,y=0;y<P;y+=26,f++)for(let x=-(f%2)*36;x<1000;x+=72)R(x+2,y+2,68,22,['#7a3b30','#8a4535','#6d342c','#833f31'][(f*7+(x+36)/36)%4|0]);
  DG(0,0,1000,P,'#000000b0','#00000010');
  // letrero de neón
  R(295,66,410,104,'#15100f');k.shadowColor='#ff2d55';k.shadowBlur=26;T('VÉRTICE X',500,124,56,'#ffe3ea');k.shadowColor='#22d3ee';T('TALLER',500,157,26,'#c9f7ff');k.strokeStyle='#ff2d55';k.shadowColor='#ff2d55';k.lineWidth=5;k.strokeRect(306,76,388,86);k.shadowBlur=0;
  // tablero de herramientas con siluetas
  R(320,196,360,150,'#c08a55');R(320,196,360,8,'#00000033');for(let y=214;y<340;y+=20)for(let x=336;x<678;x+=20)O(x,y,2,'#7a5430');
  for(let i=0;i<6;i++){const x=345+i*27,l=60+i*9;R(x,220,8,l,'#d5d9e1');O(x+4,220,11,'#d5d9e1');O(x+4,216,5,'#c08a55');O(x+4,220+l,9,'#d5d9e1')}
  for(let i=0;i<4;i++){const x=520+i*40;R(x+7,250,9,66,i%2?'#D50F1F':'#f2b705');R(x,222,24,30,'#3b3f49');R(x+10,212,4,12,'#d5d9e1')}
  // repisas de madera con llantas
  for(const x of[60,750]){for(const y of[228,332]){R(x,y+36,190,11,'#5b3d24');R(x,y+36,190,3,'#a87a4d');for(let i=0;i<3;i++)rueda(x+34+i*61,y+6,30,['#D50F1F','#ffd60a','#e8e9ee'][i])}}
  banderin(110,50,100,120);trofeos(760,150,190);
  // elevador de dos postes
  for(const x of[272,712]){DG(x,180,18,P-180,'#3b82f6','#1e3a8a');R(x+3,180,3,P-180,'#ffffff55');R(x-10,P-10,38,10,'#15161a');for(let y=200;y<P;y+=34)R(x+6,y,6,14,'#0b1b45')}
  R(272,180,458,14,'#1e40af');
  carro(80,P-110,165,110,'#d01222');carro(760,P-110,165,110,'#1d4ed8');
  // bidones
  for(const x of[305,640]){DG(x,P-84,58,84,'#f2b705','#8a6400');R(x-3,P-62,64,7,'#3b2f10');R(x-3,P-28,64,7,'#3b2f10')}
  for(const x of[190,810]){cono(x,34,150,'#ffdf9e');campana(x,40)}
  const piso='#34302e',cuadro='#3d3836';
  R(0,P,1000,1000-P,piso);
  for(let f=0,y=P;y<1000;f++){const y2=y+22+f*16,an=a=>70+(a-P)*.42;
    for(let n=-9;n<9;n++)if((n+f)&1)F(cuadro,500+n*an(y),y,500+(n+1)*an(y),y,500+(n+1)*an(y2),y2,500+n*an(y2),y2);y=y2}
  for(let x=0;x<1000;x+=40)R(x,P,20,12,'#ffd60a');
  lienzo.style.background=`${piso} url(${c.toDataURL()}) center/cover`;fondoPuesto=clave;
}
// piso pulido: sombra bajo el auto y brillos, pintados una sola vez (no es un reflejo real)
function pisoPulido(){
  const tela=(pinta)=>{const c=document.createElement('canvas');c.width=c.height=256;pinta(c.getContext('2d'));return new THREE.CanvasTexture(c)};
  const plano=(w,h,map,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=y;return m};
  const brillo=plano(7.3,7.3,tela(k=>{k.beginPath();k.arc(128,128,126,0,7);k.clip();
    for(const[x,a,w]of[[62,.16,26],[104,.07,10],[190,.11,18]]){const g=k.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,'#fff0');g.addColorStop(.5,'rgba(255,255,255,'+a+')');g.addColorStop(1,'#fff0');k.fillStyle=g;k.fillRect(x-w,0,w*2,256)}}),.002);
  const sombra=plano(3.4,5.6,tela(k=>{const g=k.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,'#000d');g.addColorStop(.6,'#0009');g.addColorStop(1,'#0000');k.fillStyle=g;k.fillRect(0,0,256,256)}),.006);
  return[brillo,sombra];
}
function abrir(){
  if(!r3)try{r3=new THREE.WebGLRenderer({canvas:lienzo,antialias:true,alpha:true});r3.setPixelRatio(Math.min(2,window.devicePixelRatio||1));escena=new THREE.Scene();camara=new THREE.PerspectiveCamera(35,1,.1,80);
    escena.add(new THREE.HemisphereLight('#e8f0ff','#556',1));const l=new THREE.DirectionalLight('#fff',.75);l.position.set(4,6,3);escena.add(l);
    const atras=new THREE.DirectionalLight('#9fc0ff',.45);atras.position.set(-5,3,-4);escena.add(atras);luzContorno(escena);
    plato=new THREE.Group();const disco=new THREE.Mesh(new THREE.CylinderGeometry(3.7,3.9,.16,48),new THREE.MeshPhongMaterial({color:'#3a3f49',shininess:60}));disco.position.y=-.09;
    const aro=new THREE.Mesh(new THREE.TorusGeometry(3.7,.04,6,64),new THREE.MeshBasicMaterial({color:'#D50F1F'}));aro.rotation.x=Math.PI/2;plato.add(disco,aro,...pisoPulido());escena.add(plato)}catch(e){r3=null}
  jug=Math.min(jug,3);puesto='';foco=null;devuelve();fondoTaller();caja.classList.add('ver');pinta();cancelAnimationFrame(reloj);dibuja3d();
}
// en el garaje se puede ver todo; lo que no es tuyo regresa a lo último que usaste
const revisa=i=>{jug=i;const t=permitido(i);return{t,falta:t.mo!==auto()[0]||t.co!==auto()[1]||t.est.join()!==estilo().join()}};
function devuelve(){
  const antes=jug;
  for(let i=0;i<nJug;i++){const{t,falta}=revisa(i);if(falta)cambia([t.mo,t.co],t.est);if(t.pil&&t.pil.join()!==pilotoDe(i).join())ponPiloto(i,t.pil)}
  jug=antes;
}
// al cambiar de auto, uno propio llega solo con colores y piezas que se tienen
function limpia(){if(!tengoAuto(auto()[0]))return;const{t,falta}=revisa(jug);if(falta)cambia([t.mo,t.co],t.est)}
function cerrar(){caja.classList.remove('ver');cancelAnimationFrame(reloj);devuelve();guardar();if(fase==='menu'){aplicarAutos();pintaSala()}}
lienzo.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.55,Math.min(1.35,zoom+Math.sign(e.deltaY)*.08))},{passive:false});
lienzo.onpointerdown=e=>{arrastra=e.clientX;foco=null;lienzo.setPointerCapture(e.pointerId)};
lienzo.onpointermove=e=>{if(arrastra===null)return;giro-=(e.clientX-arrastra)*.01;arrastra=e.clientX;quieto=performance.now()+2500};
lienzo.onpointerup=lienzo.onpointercancel=()=>arrastra=null;
addEventListener('keydown',e=>{if(!caja.classList.contains('ver'))return;e.stopImmediatePropagation();if(e.target.tagName==='INPUT'&&e.key!=='Escape')return;if(e.key==='Escape'){e.preventDefault();cerrar()}},true);
// del menú al garaje: la cortina metálica baja sobre el menú, sube y se encienden las luces
const cortina=document.createElement('div');cortina.setAttribute('aria-hidden','true');cortina.innerHTML='<b>GARAJE</b>';
cortina.style.cssText='position:fixed;inset:0;z-index:99;transform:translateY(-101%);display:none;align-items:flex-end;justify-content:center;border-bottom:14px solid #D50F1F;color:#fff;'+
  'background:repeating-linear-gradient(#59606e 0 3px,#3b414d 3px 22px,#1f232b 22px 26px);font:italic 800 44px/2 Barlow,system-ui,sans-serif;text-shadow:0 3px 0 #000a';
document.body.append(cortina);
function entraGaraje(){
  if(cortina.style.display==='flex')return; // ya va entrando
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return abrir();
  const arriba={transform:'translateY(-101%)'},abajo={transform:'none'};cortina.style.display='flex';
  cortina.animate([arriba,abajo],{duration:450,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}).onfinish=()=>{
    abrir();
    lienzo.animate([{filter:'brightness(.15)'},{filter:'brightness(.15)',offset:.55},{filter:'brightness(.7)',offset:.65},{filter:'brightness(.35)',offset:.72},{filter:'none'}],1500);
    cortina.animate([abajo,arriba],{duration:750,delay:200,easing:'cubic-bezier(.6,0,.3,1)',fill:'both'}).onfinish=()=>{cortina.style.display='none';cortina.getAnimations().forEach(x=>x.cancel())};
  };
}
const entrada=document.createElement('button');entrada.className='op';entrada.id='opPerso';entrada.innerHTML='Garaje<small>Autos, pilotos y colores</small>';entrada.onclick=()=>{entrada.blur();entraGaraje()};$('opAjustes').before(entrada);
window.personalizar=abrir;
// si la carrera empieza desde un celular, la pantalla se quita sola
setInterval(()=>{if(caja.classList.contains('ver')){if(fase!=='menu')cerrar();else if(puesto&&!caja.querySelector('.foco')&&!filasEl.matches(':hover')&&!filasEl.contains(document.activeElement))pinta()}else if(fase==='menu')guardar()},1000);
})();
