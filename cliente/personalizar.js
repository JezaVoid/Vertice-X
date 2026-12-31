// Personalización desde la computadora, y los detalles de carrera (estela, placa, claxon).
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
  if(a){elegidos[jug]=a.slice();if(jug===0)mio=a.slice()}
  if(e){estilos[jug]=e.slice();if(jug===0){miEstilo=e.slice();try{localStorage.setItem('miEstilo',JSON.stringify(miEstilo))}catch(x){}}}
  if(jug===0){try{localStorage.setItem('miAuto',JSON.stringify(mio))}catch(x){}pintaMio()}
  try{sessionStorage.setItem('autos',JSON.stringify(elegidos));sessionStorage.setItem('estilos',JSON.stringify(estilos))}catch(x){}
}
const gira=(n,largo,s)=>(n+s+largo)%largo;
const pon=(k,v)=>{const e=estilo().slice();e[k]=v;cambia(null,e)};
const abierto=()=>ABIERTOS.has(auto()[0]);
// filas con control propio: color libre y número
const colorActual=k=>k===18?PINTURAS[auto()[1]]:k===19?(estilo()[0]?PINTURAS[estilo()[0]-1]:'#e1261c'):estilo()[6]?PINTURAS[estilo()[6]-1]:'#b9c0c9';
const filaColor=(t,k)=>[t,()=>estilo()[k]?hexDe(estilo()[k]):colorActual(k),null,'color',v=>pon(k,parseInt(v.slice(1),16)+1),()=>pon(k,0)];
const filaNumero=()=>['Número (00 a 99)',()=>estilo()[21]?NUMERO_LIBRE[estilo()[21]]:'',s=>pon(21,(Math.max(0,estilo()[21]-1)+s+100)%100+1),'numero',v=>{if(/^\d{1,2}$/.test(v))pon(21,+v+1)}];
// elegir un color predefinido quita el libre de esa zona
const deZona=(k,libre)=>{const f=deEstilo(k),mueve=f[2];f[2]=s=>{mueve(s);pon(libre,0)};return f};
const deEstilo=k=>[OPC_AUTO[k][0],()=>OPC_AUTO[k][1][leQueda(auto()[0],k,estilo()[k])?estilo()[k]:0],s=>{const e=estilo().slice();e[k]=giraPieza(auto()[0],k,e[k],s);cambia(null,e);if(k===16&&son)son.claxon(e[k])}];
const dePil=k=>[etiquetaPiloto(pilotoDe(jug),k),()=>OPC_PILOTO[k][1][pilotoDe(jug)[k]],s=>cambiaPil(mueveOpcion(piloto(),k,s))];
// 4 pestañas; dentro, secciones que se abren de una en una. Las del piloto se llaman como en TABS_PILOTO
const delPiloto=(...n)=>n.map(k=>[TABS_PILOTO[k][0],()=>{const v=TABS_PILOTO[k][1].filter(c=>!bloqueada(pilotoDe(jug),c));return(v.length?v:[FILA_ESCUDERIA]).map(dePil)}]);
const PESTANAS={
  Auto:[['Modelo',()=>[['Categoría',()=>CATEGORIAS[MODELOS[auto()[0]].cat],s=>{const c=gira(MODELOS[auto()[0]].cat,CATEGORIAS.length,s);cambia([MODELOS.findIndex(m=>m&&m.cat===c),auto()[1]])}],
      ['Auto',()=>MODELOS[auto()[0]].nombre,s=>{const de=MODELOS.map((m,k)=>k).filter(k=>MODELOS[k].cat===MODELOS[auto()[0]].cat);cambia([de[gira(de.indexOf(auto()[0]),de.length,s)],auto()[1]])}],
      filaNumero(),...[3,2].map(deEstilo)]],
    ['Detalles',()=>[4,13,14,15,16,17].filter(k=>hayPieza(auto()[0],k)).map(deEstilo)],
    ['Color',()=>[['Principal',()=>NOMBRE_PINTURA[auto()[1]],s=>{pon(18,0);cambia([auto()[0],gira(auto()[1],PINTURAS.length,s)])}],filaColor('Principal libre',18),
      deZona(0,19),filaColor('Secundario libre',19),deZona(6,20),filaColor('Rines libre',20),deEstilo(1)]],
    ['Piezas',()=>[10,11,12,22,23,28,29,5,7].filter(k=>hayPieza(auto()[0],k)).map(deEstilo)],
    ['Más',()=>[]]],
  Piloto:delPiloto('cuerpo','cara','pelo','gestos'),
  Traje:delPiloto('traje','casco'),
  Efectos:[['Humo y fuego',()=>[8,24,25,26,27].map(deEstilo)]]};
console.assert(Object.values(TABS_PILOTO).every(([n])=>[...PESTANAS.Piloto,...PESTANAS.Traje].some(([s])=>s===n)),'faltan secciones del piloto en el garaje');
const abierta={};
const secciones=()=>PESTANAS[pest],seccionAbierta=()=>secciones().find(([n])=>n===abierta[pest])||secciones()[0];
const parte=()=>Object.keys(TABS_PILOTO).find(k=>TABS_PILOTO[k][0]===seccionAbierta()[0]);
const pasado=[[],[],[],[]];
// todo cambio del piloto pasa por aquí, para poder deshacerlo
function cambiaPil(p){const antes=piloto();if(antes.join()!==p.join()){pasado[jug].push(antes);if(pasado[jug].length>30)pasado[jug].shift();ponPiloto(jug,p)}}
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
  grupoDe('p').replaceChildren(...Object.keys(PESTANAS).map(n=>boton(n,()=>pest=n,n===pest)));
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
    boton('Conjunto '+(hueco+1)+(g?' ●':' ○'),()=>hueco=(hueco+1)%3),boton('Guardar ahí',()=>guardaConjunto(jug,hueco,piloto())),boton('Ponérmelo',()=>{if(g)cambiaPil(g)}));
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
  if(tipo===1)pest=Object.keys(PESTANAS)[i]||pest;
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
let dibujado=0;
// contorno blanco alrededor de todo el auto o piloto, también donde queda encima de la plataforma:
// primero el fondo, luego la silueta blanca corrida hacia cada lado y al final el modelo
const blanco=new THREE.MeshBasicMaterial({color:'#ffffff',depthTest:false,depthWrite:false});
function dibujaConBorde(){
  const conPlato=plato&&plato.visible,W=lienzo.width,H=lienzo.height,g=2*r3.getPixelRatio();
  r3.autoClear=false;r3.clear();
  obj.visible=false;r3.render(escena,camara);obj.visible=true;if(plato)plato.visible=false;
  escena.overrideMaterial=blanco;
  for(const [x,y] of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]){camara.setViewOffset(W,H,x*g,y*g,W,H);r3.render(escena,camara)}
  camara.clearViewOffset();escena.overrideMaterial=null;r3.clearDepth();r3.render(escena,camara);
  if(plato)plato.visible=conPlato;r3.autoClear=true;
}
function dibuja3d(){
  if(!r3||!caja.classList.contains('ver'))return;
  const ahora=performance.now();if(ahora-dibujado<31){reloj=requestAnimationFrame(dibuja3d);return}
  dibujado=ahora;
  const tab=parte(),esAuto=!tab,clave=esAuto?'a'+auto()+'/'+estilo()+'/'+pilotoDe(jug):(tab==='casco'?'c':'p')+pilotoDe(jug);
  if(plato)plato.visible=esAuto;
  const av=esAuto?avisosEfecto(auto()[0],estilo()).join('\n'):'';if(nota.textContent!==av){nota.textContent=av;nota.style.display=av?'block':'none'}
  if(clave!==puesto){puesto=clave;
    if(obj){escena.remove(obj);if(obj.userData.deAuto)liberaAuto(obj);else liberaPiloto(obj)}
    obj=esAuto?barnizReflejo(((a)=>(window.ponerBusto&&ponerBusto(a,pilotoDe(jug)),a.g))(construirAuto(auto()[0],PINTURAS[auto()[1]],jug+1,estilo()))):tab==='casco'?cascoHD(pilotoDe(jug)):construirPiloto(pilotoDe(jug));obj.userData.deAuto=esAuto;escena.add(obj)}
  const w=lienzo.clientWidth,h=lienzo.clientHeight;
  if(w&&h){const px=r3.getPixelRatio();if(lienzo.width!==Math.floor(w*px)||lienzo.height!==Math.floor(h*px))r3.setSize(w,h,false);camara.aspect=w/h;camara.updateProjectionMatrix()}
  if(esAuto){if(performance.now()>quieto)giro+=.016;const lejos=Math.max(1,1.25/camara.aspect);
    camara.position.set(Math.sin(giro)*9.4*lejos*zoom,3*zoom,Math.cos(giro)*9.4*lejos*zoom);camara.lookAt(0,.55,0)}
  else{vistaPiloto(obj,camara,tab,pilotoDe(jug),performance.now()/1000,giro-.7);camara.position.z*=zoom}
  dibujaConBorde();
  reloj=requestAnimationFrame(dibuja3d);
}
// fondo del taller, pintado una sola vez: va detrás del auto como imagen fija (no cuesta fps)
function fondoTaller(){
  const c=document.createElement('canvas');c.width=1000;c.height=1000;const k=c.getContext('2d');if(!k)return;
  const caja_=(x,y,w,h,col)=>{k.fillStyle=col;k.fillRect(x,y,w,h)},bola=(x,y,r,col)=>{k.fillStyle=col;k.beginPath();k.arc(x,y,r,0,7);k.fill()};
  const P=545; // donde la pared toca el piso
  caja_(0,0,1000,P,'#3d4656');for(let x=0;x<1000;x+=125){caja_(x,0,3,P,'#323a48');caja_(x+3,0,2,P,'#4a5466')}
  caja_(0,P-150,1000,22,'#D50F1F');caja_(0,P-128,1000,8,'#eef0f2');
  // portón del fondo
  caja_(330,170,340,P-170,'#232833');for(let y=184;y<P;y+=26){caja_(342,y,316,20,'#596172');caja_(342,y,316,4,'#6d768a')}
  k.fillStyle='#fff';k.font='italic 800 46px Barlow,system-ui,sans-serif';k.textAlign='center';k.fillText('VÉRTICE X',500,145);
  // gabinetes de herramientas
  for(const x of[152,698]){caja_(x,P-120,150,120,'#b50d1a');caja_(x-6,P-132,162,14,'#22252d');for(let i=0;i<4;i++){caja_(x+10,P-108+i*27,130,21,'#D50F1F');caja_(x+50,P-101+i*27,50,5,'#e8e9ee')}}
  // repisas con llantas y cascos
  for(const x of[135,685]){caja_(x,250,180,10,'#22252d');for(let i=0;i<3;i++){bola(x+32+i*58,224,27,'#17191e');bola(x+32+i*58,224,12,'#9aa1ad');bola(x+32+i*58,224,4,'#D50F1F')}
    caja_(x,335,180,10,'#22252d');['#ffd60a','#1d4ed8','#eef0f2'].forEach((col,i)=>{bola(x+32+i*58,312,22,col);caja_(x+32+i*58,306,24,11,'#17191e')})}
  // lámparas
  for(const x of[200,500,800]){const g=k.createRadialGradient(x,40,5,x,40,230);g.addColorStop(0,'#fff6d855');g.addColorStop(1,'#fff6d800');caja_(x-230,0,460,280,g);caja_(x-70,26,140,16,'#fffbe8');caja_(x-78,18,156,9,'#22252d')}
  // piso con cuadros en perspectiva y franja de seguridad
  caja_(0,P,1000,1000-P,'#2c3038');
  for(let f=0,y=P;y<1000;f++){const y2=y+22+f*16,an=a=>70+(a-P)*.42;
    for(let n=-9;n<9;n++)if((n+f)&1){k.fillStyle='#383d47';k.beginPath();k.moveTo(500+n*an(y),y);k.lineTo(500+(n+1)*an(y),y);k.lineTo(500+(n+1)*an(y2),y2);k.lineTo(500+n*an(y2),y2);k.fill()}y=y2}
  for(let x=0;x<1000;x+=40)caja_(x,P,20,12,'#ffd60a');
  lienzo.style.background=`#2c3038 url(${c.toDataURL()}) center/cover`;
}
fondoTaller();
function abrir(){
  if(!r3)try{r3=new THREE.WebGLRenderer({canvas:lienzo,antialias:true,alpha:true});r3.setPixelRatio(Math.min(2,window.devicePixelRatio||1));escena=new THREE.Scene();camara=new THREE.PerspectiveCamera(35,1,.1,80);
    escena.add(new THREE.HemisphereLight('#e8f0ff','#556',1));const l=new THREE.DirectionalLight('#fff',.75);l.position.set(4,6,3);escena.add(l);
    const atras=new THREE.DirectionalLight('#9fc0ff',.45);atras.position.set(-5,3,-4);escena.add(atras);luzContorno(escena);
    plato=new THREE.Group();const disco=new THREE.Mesh(new THREE.CylinderGeometry(3.7,3.9,.16,48),new THREE.MeshPhongMaterial({color:'#3a3f49',shininess:60}));disco.position.y=-.09;
    const aro=new THREE.Mesh(new THREE.TorusGeometry(3.7,.04,6,64),new THREE.MeshBasicMaterial({color:'#D50F1F'}));aro.rotation.x=Math.PI/2;plato.add(disco,aro);escena.add(plato)}catch(e){r3=null}
  jug=Math.min(jug,3);puesto='';caja.classList.add('ver');pinta();cancelAnimationFrame(reloj);dibuja3d();
}
function cerrar(){caja.classList.remove('ver');cancelAnimationFrame(reloj);guardar();if(fase==='menu'){aplicarAutos();pintaSala()}}
lienzo.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.55,Math.min(1.35,zoom+Math.sign(e.deltaY)*.08))},{passive:false});
lienzo.onpointerdown=e=>{arrastra=e.clientX;lienzo.setPointerCapture(e.pointerId)};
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

// ----- en carrera: estela, placa y claxon -----
const COLOR_ESTELA=[null,[1,1,1],[.2,.55,1],[1,.15,.1],[1,.78,.15],null];
function estela(tipo){
  const v=[],c=[],ix=[],tramos=6;
  for(let k=0;k<=tramos;k++){const t=k/tramos,z=-2.2-t*4.5,w=.75*(1-t*.8),arco=new THREE.Color().setHSL(t*.8,1,.55),rgb=COLOR_ESTELA[tipo]||[arco.r,arco.g,arco.b];
    for(const s of [-1,1]){v.push(s*w,.5,z);c.push(rgb[0]*(1-t),rgb[1]*(1-t),rgb[2]*(1-t))}
    if(k<tramos){const n=k*2;ix.push(n,n+1,n+2,n+1,n+3,n+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.65,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));m.userData.sinSombra=true;return m;
}
function placa(titulo,quien,z){
  const c=document.createElement('canvas');c.width=256;c.height=96;const k=c.getContext('2d');
  k.fillStyle='#ffffff';k.fillRect(0,0,256,96);k.fillStyle='#D50F1F';k.fillRect(0,0,256,8);k.fillStyle='#111318';k.textAlign='center';k.textBaseline='middle';
  k.font='italic 800 44px sans-serif';k.fillText(quien,128,40,240);k.font='700 28px sans-serif';k.fillText(titulo,128,76,240);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.8,.3),new THREE.MeshBasicMaterial({map:Object.assign(new THREE.CanvasTexture(c),{anisotropy:8}),side:THREE.DoubleSide}));
  m.position.set(0,.5,z);m.rotation.y=Math.PI;m.userData.sinSombra=true;return m;
}
const sono=new WeakSet();
const simularAntes=window.simular;
window.simular=dt=>{
  simularAntes(dt);
  autos.forEach((a,i)=>{
    if(!a.g)return;
    const e=i<nJug?(nJug===1?miEstilo:estilos[i]):null,quien=(nombres[i]||'Jugador '+(i+1)).slice(0,12),clave=e?[e[14],e[17],quien].join():'';
    a.motor=e?e[15]:0;
    if(a.g.userData.extra!==clave){a.g.userData.extra=clave;
      for(const n of ['estela','placa']){const o=a.g.getObjectByName(n);if(o){a.g.remove(o);o.geometry.dispose();if(o.material.map)o.material.map.dispose();o.material.dispose()}}
      if(e&&e[14]){const o=estela(e[14]);o.name='estela';a.g.add(o)}
      if(e&&e[17]){const d=CARROCERIAS[a.modelo],o=placa(OPC_AUTO[17][1][e[17]],quien,(d?d.base[0][0]:-2.05)-.12);o.name='placa';a.g.add(o)}}
    const o=a.g.getObjectByName('estela');if(o)o.visible=fase==='carrera'&&a.v>22;
    // el claxon suena solo al cruzar la meta: no usa ningún botón
    if(fase==='menu'||fase==='intro')sono.delete(a);
    else if(e&&e[16]&&a.fin!==null&&!sono.has(a)){sono.add(a);if(son)son.claxon(e[16])}
  });
};
})();
