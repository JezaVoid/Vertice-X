// Antes de la salida: cada jugador calibra su volante mientras se prepara el mapa.
(function(){
window.calibrando=0;
const css=document.createElement('style');css.textContent=`
#calibra{position:fixed;inset:0;z-index:60;display:none;flex-direction:column;align-items:center;justify-content:center;gap:2.4vh;padding:20px;background:#14233bee;color:#fff;font-family:Barlow,system-ui,sans-serif;text-align:center;overflow:auto}
#calibra canvas{width:min(720px,92vw);height:22vh;min-height:110px;flex:none}#calibra h2{margin:0;font:italic 800 clamp(26px,4vw,44px) 'Exo 2',Impact,sans-serif}
#calibra .pasos{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}#calibra .pasos div{width:160px;font-size:15px;line-height:1.35}#calibra .pasos svg{width:110px;height:66px;display:block;margin:0 auto 6px}
#calibra .volantes{display:flex;gap:28px;flex-wrap:wrap;justify-content:center}#calibra .volantes figure{margin:0;width:150px}#calibra .volantes svg{width:88px;height:88px}
#calibra figcaption{font-weight:700;font-size:15px;line-height:1.4}#calibra .ok{color:#4ade80}
#calibra .carga{width:min(520px,86vw)}#calibra .riel{height:14px;border-radius:7px;background:#34486b;overflow:hidden}#calibra .riel i{display:block;height:100%;width:0;background:#e1261c;transition:width .15s}
#calibra button{font:700 16px Barlow,system-ui;padding:10px 22px;border:0;border-radius:10px;background:#34486b;color:#fff;cursor:pointer;margin:0 6px}#calibra button.sig{background:#e1261c}
@media (max-height:760px){#calibra{gap:1.2vh;padding:10px}#calibra canvas{height:15vh;min-height:80px}}`;
document.head.append(css);
// dibujos sencillos de los tres primeros pasos
const tel=(giro,extra='')=>'<svg viewBox="0 0 110 66"><g transform="rotate('+giro+' 55 33)"><rect x="20" y="10" width="70" height="46" rx="8" fill="#222d44" stroke="#fff" stroke-width="3"/><circle cx="28" cy="33" r="2.5" fill="#fff"/></g>'+extra+'</svg>';
const caja=document.createElement('div');caja.id='calibra';caja.setAttribute('role','dialog');
caja.innerHTML='<canvas aria-label="Tu piloto junto a su auto"></canvas><h2>Calibra tu volante</h2><div class="pasos">'+
  '<div>'+tel(0,'<path d="M6 20v26M104 20v26" stroke="#ffd60a" stroke-width="5" stroke-linecap="round"/>')+'1. Sujeta el celular en horizontal</div>'+
  '<div>'+tel(0,'<path d="M8 33h94" stroke="#ffd60a" stroke-width="2" stroke-dasharray="5 4"/>')+'2. Ponlo derecho, como un volante sin girar</div>'+
  '<div>'+tel(0,'<circle cx="60" cy="33" r="11" fill="#e1261c"/>')+'3. Toca "Centrar volante" y no lo muevas</div>'+
  '<div>'+tel(-20,'<path d="M10 14q-8 18 0 36M100 14q8 18 0 36" fill="none" stroke="#ffd60a" stroke-width="3"/>')+'4. Inclínalo a los lados y toca "Volante listo"</div></div>'+
  '<div class="volantes"></div><div class="carga" aria-live="polite"><p></p><div class="riel"><i></i></div></div><div><button class="atras">Volver (Esc)</button><button class="sig">Empezar sin esperar</button></div>';
document.body.append(caja);
caja.insertAdjacentHTML('afterbegin','<div class="marca">VÉRTICE '+(window.ESCUDO||'X')+'</div>');
const volantes=caja.querySelector('.volantes'),texto=caja.querySelector('p'),barra=caja.querySelector('.riel i'),salta=caja.querySelector('.sig');
let tareas=[],hechas=0,total=1,cuadro=0,seguir=null,listoDesde=0,abierto=0;
// en línea: {jefe, listo(), forzar(), atras(), pendientes():[{i,nombre}], sacar(i)}
let linea=null,dicho=false,puestos='';
const faltantes=document.createElement('div');faltantes.style.display='contents';caja.lastElementChild.prepend(faltantes);

// lo que se prepara: autos, programas de la tarjeta gráfica y la subida del mapa por tramos
function preparativos(){
  const cam=new THREE.PerspectiveCamera(70,16/9,.5,900),lienzoOculto=new THREE.WebGLRenderTarget(64,36),t=[];
  t.push(()=>aplicarAutos());
  for(const a of autos)t.push(()=>window.preparaAutoLejano&&preparaAutoLejano(a));
  t.push(()=>R.compile(S,cam));
  for(let k=0;k<16;k++)t.push(()=>{const i=Math.floor(k/16*pts.length),j=(i+12)%pts.length,y=altura(pts[i].x,pts[i].z,i);
    cam.position.set(pts[i].x,y+9,pts[i].z);cam.lookAt(pts[j].x,y+2,pts[j].z);cam.updateMatrixWorld();
    const antes=R.getRenderTarget();R.setRenderTarget(lienzoOculto);R.render(S,cam);R.setRenderTarget(antes)});
  t.push(()=>lienzoOculto.dispose());
  return t;
}
// escaparate: se arma al abrir y se libera al cerrar
const lienzo=caja.querySelector('canvas');let esc=null,dib=null,ultimo=0;
function arma(){
  try{dib=dib||new THREE.WebGLRenderer({canvas:lienzo,antialias:true,alpha:true});dib.setPixelRatio(Math.min(2,window.devicePixelRatio||1))}catch(e){return}
  const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,3,.1,60),parejas=[];
  s.add(new THREE.HemisphereLight('#eef4ff','#4a5268',.8));const sol=new THREE.DirectionalLight('#fff',.75);sol.position.set(3,6,5);s.add(sol);luzContorno(s);
  for(let i=0;i<nJug;i++){const g=new THREE.Group(),p=construirPiloto(pilotoDe(i)),a=autos[i].g.clone();a.visible=true;a.position.set(.55,0,-.4);a.rotation.set(0,-.55,0);a.scale.setScalar(.55);p.position.x=-.75;g.add(a,p);g.position.x=(i-(nJug-1)/2)*3.3;s.add(g);parejas.push({g,p})}
  esc={s,cam,parejas};
}
function gira(now){
  if(!esc||now-ultimo<33)return;ultimo=now;const w=lienzo.clientWidth,h=lienzo.clientHeight;if(!w||!h)return;
  const px=dib.getPixelRatio();if(lienzo.width!==Math.floor(w*px)||lienzo.height!==Math.floor(h*px))dib.setSize(w,h,false);esc.cam.aspect=w/h;esc.cam.updateProjectionMatrix();
  const d=Math.max(5.6,(nJug*3.3+.6)/(esc.cam.aspect*.42));esc.cam.position.set(0,2,d);esc.cam.lookAt(0,.95,0);
  for(const q of esc.parejas){q.g.rotation.y=Math.sin(now/2600)*.6;q.p.userData.anima(now/1000,-1)}
  dib.render(esc.s,esc.cam);
}
function cierra(){if(esc){esc.parejas.forEach(q=>liberaPiloto(q.p));esc=null}cancelAnimationFrame(cuadro);window.calibrando=0;caja.style.display='none';tareas=[]}
function empieza(){const f=seguir;cierra();f();avisaEstado()}
function paso(){
  cuadro=requestAnimationFrame(paso);
  if(fase!=='menu'){cierra();return}
  // una tarea por cuadro, para que la pantalla siga viva
  if(tareas.length){const t=tareas.shift();try{t()}catch(e){console.warn(e)}hechas++}
  barra.style.width=Math.round(100*hechas/total)+'%';
  // los autos ya están puestos tras la primera tarea
  if(!esc&&hechas>0)arma();gira(performance.now());
  let todos=true;
  J.slice(0,nJug).forEach((p,i)=>{
    const f=volantes.children[i];if(!f)return;const r=remotos[p.i],hay=conectado(p.i),ok=hay&&r.cl===window.calibrando;todos=todos&&ok;
    f.querySelector('g').setAttribute('transform','rotate('+Math.round((hay&&r.dv||0)*100)+' 60 60)');
    const e=f.querySelector('span'),t=!hay?'Sin conexión':ok?'Volante listo ✓':'Calibrando…';
    if(e.textContent!==t){e.textContent=t;e.className=ok?'ok':''}
  });
  const cargado=!tareas.length;
  if(linea){
    if(cargado&&todos&&!dicho&&performance.now()-abierto>900){dicho=true;linea.listo()}
    const p=linea.pendientes(),otros=p.map(x=>x.nombre).join(', ');
    texto.textContent=!cargado?'Preparando el mapa… '+Math.round(100*hechas/total)+'%':!dicho?'Mapa listo, calibra tu volante':p.length?'Esperando a: '+otros:'Todo listo, salimos ya';
    const clave=linea.jefe?JSON.stringify(p):'';
    if(clave!==puestos){puestos=clave;faltantes.replaceChildren(...(linea.jefe?p:[]).map(x=>{const b=document.createElement('button');b.type='button';b.textContent='Sacar a '+x.nombre;b.onclick=()=>linea.sacar(x.i);return b}))}
    salta.disabled=!cargado;return;
  }
  texto.textContent=!cargado?'Preparando el mapa… '+Math.round(100*hechas/total)+'%':todos?'Todo listo, salimos ya':'Mapa listo, esperando jugadores';
  if(cargado&&todos){listoDesde=listoDesde||performance.now();if(performance.now()-listoDesde>900)empieza()}else listoDesde=0;
  salta.disabled=!cargado;
}
function abre(f,l){
  seguir=f;linea=l||null;dicho=false;puestos='';faltantes.replaceChildren();
  caja.querySelector('.atras').textContent=!linea?'Volver (Esc)':linea.jefe?'Cancelar (Esc)':'Salir de la sala';
  salta.style.display=linea&&!linea.jefe?'none':'';window.calibraInvitado=!!(linea&&!linea.jefe);window.calibrando=1+Math.floor(Math.random()*9998);abierto=performance.now();listoDesde=0;
  volantes.innerHTML=J.slice(0,nJug).map(p=>'<figure><svg viewBox="0 0 120 120"><g><circle cx="60" cy="60" r="48" fill="none" stroke="'+COLORES[p.i]+'" stroke-width="12"/><path d="M14 60h92M60 62v44" stroke="'+COLORES[p.i]+'" stroke-width="9"/><circle cx="60" cy="60" r="13" fill="#fff"/><path d="M60 5v14" stroke="#ffd60a" stroke-width="7"/></g></svg><figcaption>'+
    (nJug>1?escapa(nombres[p.i]||'Jugador '+(p.i+1)):'Tu volante')+'<br><span></span></figcaption></figure>').join('');
  tareas=preparativos();total=tareas.length;hechas=0;caja.style.display='flex';avisaEstado();paso();
}
const atrasCal=()=>{if(linea)return linea.atras();cierra();avisaEstado()};
caja.querySelector('.atras').onclick=atrasCal;
salta.onclick=()=>{if(tareas.length)return;if(!linea)empieza();else if(linea.jefe)linea.forzar()};
window.calibraEnLinea=l=>abre(null,l);
window.calibraCierra=()=>{if(!window.calibrando)return;cierra();avisaEstado()};
// mientras está abierta, el teclado solo sirve para esta pantalla
addEventListener('keydown',e=>{if(!window.calibrando)return;e.stopImmediatePropagation();e.preventDefault();
  if(e.key==='Escape')atrasCal();else if(e.key==='Enter'&&performance.now()-abierto>700)salta.onclick()},true);
const base=window.empezar;
window.empezar=function(){
  if(window.calibrando)return;
  // solo al salir desde el menú y con celulares conectados (la revancha y la práctica salen directo)
  const practicando=window.textoPractica&&textoPractica();
  if(fase!=='menu'||entregado||practicando||!todosListos()||!J.slice(0,nJug).some(p=>conectado(p.i)))return base();
  abre(base);
};
})();
