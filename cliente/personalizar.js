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
#perso .filas{overflow:auto;flex:1;display:grid;gap:5px;align-content:start}
#perso .f{display:grid;grid-template-columns:130px 40px 1fr 40px;gap:6px;align-items:center;background:#23252b;border-radius:6px;padding:4px 8px}#perso .f b{text-align:center}
@media (max-width:760px){#perso{grid-template-columns:1fr;grid-template-rows:40vh 1fr}}`;
document.head.append(css);
const caja=document.createElement('div');caja.id='perso';caja.setAttribute('role','dialog');caja.setAttribute('aria-label','Garaje');
caja.innerHTML='<canvas aria-label="Vista que puedes girar arrastrando"></canvas><aside><h2>Garaje</h2><div class="grupo" data-g="j"></div><div class="grupo" data-g="p"></div><div class="filas"></div><div class="grupo" data-g="x"></div></aside>';
document.body.append(caja);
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
const deEstilo=k=>[OPC_AUTO[k][0],()=>OPC_AUTO[k][1][estilo()[k]],s=>{const e=estilo().slice();e[k]=gira(e[k],OPC_AUTO[k][1].length,s);cambia(null,e);if(k===16&&son)son.claxon(e[k])}];
const dePil=k=>[OPC_PILOTO[k][0],()=>OPC_PILOTO[k][1][pilotoDe(jug)[k]],s=>cambiaPil(mueveOpcion(piloto(),k,s))];
const FILAS={
  Auto:()=>[['Categoría',()=>CATEGORIAS[MODELOS[auto()[0]].cat],s=>{const c=gira(MODELOS[auto()[0]].cat,CATEGORIAS.length,s);cambia([MODELOS.findIndex(m=>m.cat===c),auto()[1]])}],
    ['Auto',()=>MODELOS[auto()[0]].nombre,s=>{const de=MODELOS.map((m,k)=>k).filter(k=>MODELOS[k].cat===MODELOS[auto()[0]].cat);cambia([de[gira(de.indexOf(auto()[0]),de.length,s)],auto()[1]])}],
    filaNumero(),...[3,2,9,4,13,14,15,16,17].map(k=>k===9?null:deEstilo(k)).filter(Boolean)],
  Color:()=>[['Principal',()=>NOMBRE_PINTURA[auto()[1]],s=>{pon(18,0);cambia([auto()[0],gira(auto()[1],PINTURAS.length,s)])}],filaColor('Principal libre',18),
    deZona(0,19),filaColor('Secundario libre',19),deZona(6,20),filaColor('Rines libre',20),deEstilo(1)],
  Piezas:()=>[10,...(abierto()?[]:[22,23]),11,12,5,7].map(deEstilo),
  Efectos:()=>[8,24,25,26,27].map(deEstilo),
  ...Object.fromEntries(Object.values(TABS_PILOTO).map(([nombre,claves])=>[nombre,()=>claves.map(dePil)]))};
const parte=()=>Object.keys(TABS_PILOTO).find(k=>TABS_PILOTO[k][0]===pest);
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
  grupoDe('j').replaceChildren(...[0,1,2,3].map(i=>boton('Jugador '+(i+1),()=>jug=i,i===jug)));
  grupoDe('p').replaceChildren(...Object.keys(FILAS).map(n=>boton(n,()=>pest=n,n===pest)));
  const arriba=filasEl.scrollTop;
  filasEl.replaceChildren(...FILAS[pest]().map(([t,v,mueve,tipo,escribe,quita])=>{const f=document.createElement('div');f.className='f';
    if(tipo){const et=document.createElement('span'),i=document.createElement('input');et.textContent=t;i.type=tipo==='color'?'color':'number';i.value=v();i.setAttribute('aria-label',t);
      i.onchange=()=>{escribe(i.value);pinta()};
      if(tipo==='color'){i.oninput=()=>escribe(i.value);const vacio=document.createElement('span'),q=boton('✕',quita);q.setAttribute('aria-label','Quitar '+t);f.append(et,vacio,i,q)}
      else{i.min=0;i.max=99;i.placeholder='—';f.append(et,boton('◀',()=>mueve(-1)),i,boton('▶',()=>mueve(1)))}
      return f}
    const a=boton('◀',()=>mueve(-1)),d=boton('▶',()=>mueve(1)),n=document.createElement('b'),et=document.createElement('span');et.textContent=t;n.textContent=v();
    a.setAttribute('aria-label',t+' anterior');d.setAttribute('aria-label',t+' siguiente');f.append(et,a,n,d);return f}));
  filasEl.scrollTop=arriba;
  const deAuto=!parte(),g=deAuto?null:guardados(jug)[hueco];
  if(!deAuto)filasEl.append(Object.assign(document.createElement('div'),{className:'grupo'}));
  if(!deAuto)filasEl.lastChild.append(boton('🎲 Al azar',()=>cambiaPil(azarEn(piloto(),TABS_PILOTO[parte()][1]))),boton('↩ Deshacer',()=>{const p=pasado[jug].pop();if(p)ponPiloto(jug,p)}),
    boton('Conjunto '+(hueco+1)+(g?' ●':' ○'),()=>hueco=(hueco+1)%3),boton('Guardar ahí',()=>guardaConjunto(jug,hueco,piloto())),boton('Ponérmelo',()=>{if(g)cambiaPil(g)}));
  grupoDe('x').replaceChildren(boton('Combinar traje',combina),boton('Acercar',()=>zoom=Math.max(.55,zoom-.15)),boton('Alejar',()=>zoom=Math.min(1.35,zoom+.15)),boton('Exportar',exporta),boton('Importar',()=>archivo.click()),boton('Listo (Esc)',cerrar,true));
}
function dibuja3d(){
  if(!r3||!caja.classList.contains('ver'))return;
  const tab=parte(),esAuto=!tab,clave=esAuto?'a'+auto()+'/'+estilo():(tab==='casco'?'c':'p')+pilotoDe(jug);
  if(plato)plato.visible=esAuto;
  if(clave!==puesto){puesto=clave;
    if(obj){escena.remove(obj);if(obj.userData.deAuto)liberaAuto(obj);else liberaPiloto(obj)}
    obj=esAuto?construirAuto(auto()[0],PINTURAS[auto()[1]],jug+1,estilo()).g:tab==='casco'?cascoHD(pilotoDe(jug)):construirPiloto(pilotoDe(jug));obj.userData.deAuto=esAuto;escena.add(obj)}
  const w=lienzo.clientWidth,h=lienzo.clientHeight;
  if(w&&h){const px=r3.getPixelRatio();if(lienzo.width!==Math.floor(w*px)||lienzo.height!==Math.floor(h*px))r3.setSize(w,h,false);camara.aspect=w/h;camara.updateProjectionMatrix()}
  if(esAuto){if(performance.now()>quieto)giro+=.008;const lejos=Math.max(1,1.25/camara.aspect);
    camara.position.set(Math.sin(giro)*9.4*lejos*zoom,3*zoom,Math.cos(giro)*9.4*lejos*zoom);camara.lookAt(0,.55,0)}
  else{vistaPiloto(obj,camara,tab,pilotoDe(jug),performance.now()/1000,giro-.7);camara.position.z*=zoom}
  r3.render(escena,camara);
  reloj=requestAnimationFrame(dibuja3d);
}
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
const entrada=document.createElement('button');entrada.className='op';entrada.id='opPerso';entrada.innerHTML='Garaje<small>Autos, pilotos y colores, sin celular</small>';entrada.onclick=()=>{entrada.blur();abrir()};$('opAjustes').before(entrada);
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
