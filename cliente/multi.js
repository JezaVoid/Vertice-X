// Multijugador local: sala de conexión, datos de cada jugador y pantalla dividida.
const COLORES=['#e63946','#1d4ed8','#f77f00','#7b2cbf'];
let nJug=1,carreras=0,primerLlegada=0;
try{nJug=Math.max(1,Math.min(4,+sessionStorage.getItem('jugadores')||1))}catch(e){}
let nombres=['Jugador 1','Jugador 2','Jugador 3','Jugador 4'];
try{const x=JSON.parse(localStorage.getItem('nombres'));if(Array.isArray(x)&&x.length===4)nombres=x.map(String)}catch(e){}
const J=[0,1,2,3].map(i=>({i,a:autos[i],cam:i?cam.clone():cam,E:null,c:{a:0,f:0,s:0},antQ:0,antR:0,msg:'',msgT:0,temblor:0,mejor:null}));
const escapa=t=>t.replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const conectado=i=>Date.now()-remotos[i].t<1500;
const listo=i=>conectado(i)&&!!remotos[i].ok;
const esperando=()=>{const n=J.slice(0,nJug).filter(p=>!listo(p.i)).map(p=>nombres[p.i]||'Jugador '+(p.i+1));return (n.length>1?'Que toquen LISTO: ':'Que toque LISTO: ')+n.join(' y ')};
const todosListos=()=>nJug===1||(window.sinListo&&window.sinListo())||J.slice(0,nJug).every(p=>listo(p.i));
function nombreDe(a){
  const i=autos.indexOf(a);
  if(i>=nJug)return NOMBRES[i];
  const base=nJug===1?'Tú':escapa(nombres[i]);
  return window.nombreCelular?nombreCelular(i,base):base;
}
const avisaCelular=(p,o)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify({...o,para:p.i+1}),p.i+1)};

// parrilla: con un jugador queda como siempre; con varios, ellos salen adelante y rotan de cajón
const PARRILLA=S3.parrilla;
// orden de salida que se enseña antes del semáforo (solo se resaltan los jugadores de esta pantalla)
function htmlParrilla(){return'<ol class="parrSalida">'+PARRILLA.map((k,n)=>'<li'+(k<nJug?' class="yo"':'')+'>'+(n+1)+'º '+nombreDe(autos[k])+'</li>').join('')+'</ol>'}
function prepararJugadores(){
  aplicarAutos();
  autos.forEach((a,i)=>a.humano=i<nJug);
  const orden=nJug===1?[1,2,0,3,4,5,6,7]:autos.map((a,i)=>i<nJug?(i+carreras)%nJug:i);
  PARRILLA.splice(0,N_AUTOS,...orden);primerLlegada=0;
  for(const p of J){p.msgT=0;p.mejor=null;p.temblor=0;if(p.E)p.E.lista=false}
}

// sombra de contacto: una mancha suave bajo el piso del auto y bajo cada llanta, para que se vea apoyado
const sombraMat=(()=>{const c=document.createElement('canvas');c.width=128;c.height=160;const k=c.getContext('2d');
  const px=x=>(x/3.8+.5)*128,pz=z=>((z-.25)/4.75+.5)*160;
  // se dibuja fuera del lienzo y solo cae dentro su sombra desenfocada
  const mancha=(x,z,w,l,blur,alfa)=>{k.shadowColor=`rgba(0,0,0,${alfa})`;k.shadowBlur=blur;k.shadowOffsetX=1000;k.fillRect(px(x-w/2)-1000,pz(z-l/2),px(x+w/2)-px(x-w/2),pz(z+l/2)-pz(z-l/2))};
  mancha(0,.25,1.8,3.9,16,.55);
  for(const x of [-1.15,1.15])for(const z of [-1.3,1.8])mancha(x,z,.66,.62,7,.75);
  return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})})();
const planoSombra=new THREE.PlaneGeometry(3.8,4.75).rotateX(-Math.PI/2);
const sombras=autos.map(a=>{const m=new THREE.Mesh(planoSombra,sombraMat);m.position.set(0,.02,.25);a.g.add(m);return m});

// ----- autos elegidos -----
let elegidos=[0,1,2,3].map(i=>[1,i]),mio=[1,0]; // el inicial es uno de los básicos
let estilos=[0,1,2,3].map(estiloBase),miEstilo=estiloBase();
try{const x=JSON.parse(sessionStorage.getItem('estilos'));if(x&&x.length===4&&x.every(estiloValido))estilos=x}catch(e){}
try{const x=JSON.parse(localStorage.getItem('miEstilo'));if(estiloValido(x))miEstilo=x}catch(e){}
const estiloDe=i=>nJug===1?miEstilo:estilos[i];
const valido=x=>Array.isArray(x)&&MODELOS[x[0]]&&PINTURAS[x[1]];
try{const x=JSON.parse(sessionStorage.getItem('autos'));if(x&&x.length===4&&x.every(valido))elegidos=x}catch(e){}
try{const x=JSON.parse(localStorage.getItem('miAuto'));if(valido(x))mio=x}catch(e){}
let vistoCel={};try{vistoCel=JSON.parse(sessionStorage.getItem('vistoCel'))||{}}catch(e){}
function guardaSiCambia(k,v){try{if(sessionStorage.getItem(k)!==v)sessionStorage.setItem(k,v)}catch(e){}}
function cambioCelular(k,v){if(vistoCel[k]===v)return false;vistoCel[k]=v;try{sessionStorage.setItem('vistoCel',JSON.stringify(vistoCel))}catch(e){}return true}
function leerElecciones(){
  // el celular solo se aplica cuando cambia algo: así vale el último cambio, venga de donde venga
  for(let i=0;i<nJug&&nJug>1;i++){const r=remotos[i];if(!conectado(i))continue;
    if(MODELOS[r.mo]&&PINTURAS[r.co]&&cambioCelular('a'+i,r.mo+'/'+r.co)){if(elegidos[i][1]!==r.co)estilos[i][18]=0;elegidos[i]=[r.mo,r.co]}
    if(estiloValido(r.est)&&cambioCelular('e'+i,r.est.join()))estilos[i]=fundeEstilo(estilos[i],r.est)}
  guardaSiCambia('autos',JSON.stringify(elegidos));guardaSiCambia('estilos',JSON.stringify(estilos));
}
// lo que cada jugador puede usar: lo comprado en su celular; sin celular, lo básico
const comprasDe=i=>conectado(i)&&remotos[i].cp||[];
const enReto=()=>{try{return !!JSON.parse(sessionStorage.getItem('reto'))}catch(e){return false}}; // el reto presta su auto
const disenoBueno=[]; // último diseño válido de cada jugador
function permitido(i){
  const [mo,co]=nJug===1?mio:elegidos[i],est=estiloDe(i);
  if(!window.TIENDA)return{mo,co,est};
  const x=TIENDA.filtra({mo,co,est,pil:window.pilotoDe?pilotoDe(i):[]},comprasDe(i),i,disenoBueno[i]);
  disenoBueno[i]={mo:x.mo,co:x.co,est:x.est.slice(),pil:x.pil.slice()};
  if(enReto())x.mo=mo;
  return x;
}
// pone en la pista el auto de cada quien; los rivales varían si alguien no lleva monoplaza
function aplicarAutos(){
  leerElecciones();
  const usa=[...Array(nJug).keys()].map(permitido),de=i=>[usa[i].mo,usa[i].co],estiloUsa=i=>usa[i].est;
  const variado=autos.slice(0,nJug).some((a,i)=>MODELOS[de(i)[0]].cat!==0);
  const humanos=[...Array(nJug).keys()],pintado=i=>{const e=estiloUsa(i);return e[18]?hexDe(e[18]):PINTURAS[de(i)[1]]};
  const colores=coloresRivales(COLOR_RIVAL,humanos.map(pintado)),modelos=modelosRivales(humanos.map(i=>de(i)[0]),variado);
  autos.forEach((a,i)=>{
    const h=i<nJug;
    if(!cambiarAuto(i,h?de(i)[0]:modelos[i],h?PINTURAS[de(i)[1]]:colores[i],h?estiloUsa(i):estiloRivalAuto(i)))return;
    vestir(a);colocar(a);
  });
}
const estiloRivalAuto=k=>{const e=estiloBase();e[3]=[0,1,5,6,2,3][k%6];return e};
// casco y traje propios de cada rival; en línea cuenta el puesto en la sala, para que todos vean lo mismo
window.pilotoRival=i=>{const k=window.puestoSala?puestoSala(i):i,p=pilotoBase(k).slice(),n=k>7?3:0;
  p[1]=k%8;p[2]=k%8;p[3]=(k+n)%8;p[9]=(k+n+2)%8+1;p[10]=k%4;p[11]=(k+n+4)%8+1;return p};
function vestir(a){
  a.g.traverse(o=>{if(o.isMesh){o.receiveShadow=false;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;o.castShadow=b.max.y-b.min.y>.2}});
  const s=sombras[autos.indexOf(a)];s.castShadow=false;a.g.add(s);
}

// vista previa: un solo dibujante para todas las tarjetas
let mini=null;const modelos={};
// copia la vista al lienzo de destino con los píxeles reales de la pantalla
window.copiaNitida=(lienzo,w,h)=>{const k=Math.min(2,window.devicePixelRatio||1);if(lienzo.width!==Math.round(w*k)){lienzo.width=Math.round(w*k);lienzo.height=Math.round(h*k)}
  const x=lienzo.getContext('2d');x.clearRect(0,0,lienzo.width,lienzo.height);x.drawImage(mini.r.domElement,0,0,lienzo.width,lienzo.height)};
try{const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));r.setSize(240,130);const e=new THREE.Scene(),c=new THREE.PerspectiveCamera(32,240/130,.1,60);
  e.add(new THREE.HemisphereLight('#e8f0ff','#556',1));const sol=new THREE.DirectionalLight('#fff',.7);sol.position.set(4,6,3);e.add(sol);const atras=new THREE.DirectionalLight('#ffffff',.3);atras.position.set(-3,3,-4);e.add(atras);mini={r,e,c}}catch(e){}
function previa(lienzo,[mo,co],giro,est,w=240,h=130,d=9.6){
  if(!mini||!lienzo)return;
  const k=mo+'/'+co+'/'+(est||[]).join(),m=modelos[k]||(modelos[k]=ligero(()=>construirAuto(mo,PINTURAS[co],1,est).g));
  const otro=w!==240||h!==130,mide=(a,b)=>{mini.r.setSize(a,b,false);mini.c.aspect=a/b;mini.c.updateProjectionMatrix()};if(otro)mide(w,h);
  mini.e.add(m);mini.c.position.set(Math.sin(giro)*d,d*.31,Math.cos(giro)*d+.4);mini.c.lookAt(0,.55,.4);mini.r.render(mini.e,mini.c);mini.e.remove(m);
  copiaNitida(lienzo,w,h);if(otro)mide(240,130);
}
window.previaAuto=previa; // también la usan las tarjetas en línea
setInterval(()=>{
  if(fase!=='menu'||$('menu').style.display==='none'||!$(nJug===1?'miAuto':'sala').getClientRects().length)return; // la tarjeta fija no tiene offsetParent
  const giro=Date.now()*.0009+.7;
  if(nJug===1)previa($('miVista'),mio,giro,miEstilo,880,457,8.2);
  else J.slice(0,nJug).forEach(p=>previa(salaEl.children[p.i].querySelector('canvas.previa'),elegidos[p.i],giro,estilos[p.i]));
},80);

// selector de auto para un jugador
const opciones=(lista,texto)=>lista.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('');
function pintaMio(){
  const cat=MODELOS[mio[0]].cat;
  $('miCat').value=cat;$('miMod').innerHTML=opciones(MODELOS.map((m,k)=>[k,m]).filter(x=>x[1].cat===cat).map(([k,m])=>[k,m.nombre]));$('miMod').value=mio[0];$('miColor').value=mio[1];
}
$('miCat').innerHTML=opciones(CATEGORIAS.map((n,k)=>[k,n]));$('miColor').innerHTML=opciones(NOMBRE_PINTURA.map((n,k)=>[k,n]));
function cambiaMio(mo,co){mio=[mo,co];try{localStorage.setItem('miAuto',JSON.stringify(mio))}catch(e){}pintaMio();if(fase==='menu')aplicarAutos()}
$('miCat').onchange=()=>cambiaMio(MODELOS.findIndex(m=>m&&m.cat===+$('miCat').value),mio[1]);
$('miMod').onchange=()=>cambiaMio(+$('miMod').value,mio[1]);
$('miColor').onchange=()=>cambiaMio(mio[0],+$('miColor').value);
pintaMio();

// ----- sala: un código QR por jugador -----
const salaEl=$('sala');
salaEl.innerHTML=J.map(p=>'<div class="puesto" style="border-color:'+COLORES[p.i]+'"><input maxlength="12" aria-label="Nombre del jugador '+(p.i+1)+'" value="'+escapa(nombres[p.i])+'"><div class="qrj"></div><b class="con"></b><canvas class="previa" width="240" height="130"></canvas><div class="que"></div><strong></strong></div>').join('');
[...salaEl.querySelectorAll('input')].forEach((e,i)=>{e.oninput=()=>{nombres[i]=e.value.trim()||'Jugador '+(i+1);try{localStorage.setItem('nombres',JSON.stringify(nombres))}catch(x){}};
  e.onkeydown=ev=>ev.stopPropagation()});
function pintaSala(){
  const base=window.ENLACE||'';
  [...salaEl.children].forEach((el,i)=>{
    const usado=i<nJug,qr=el.querySelector('.qrj'),clave=usado&&base?base+(i?'&j='+(i+1):''):'';
    el.classList.toggle('apagado',!usado);el.querySelector('input').disabled=!usado;
    if(qr.dataset.url!==clave){qr.dataset.url=clave;qr.innerHTML='';if(clave&&typeof QRCode!=='undefined')new QRCode(qr,{text:clave,width:128,height:128})}
    const ok=usado&&conectado(i),con=el.querySelector('.con'),estado=el.querySelector('strong'),[mo,co]=elegidos[i];
    con.textContent=!usado?'Sin usar':'Jugador '+(i+1)+': '+(ok?'conectado':base?'escanea el código':'sin conexión disponible');
    con.style.color=ok?'#4ade80':'';
    el.querySelector('.que').innerHTML=usado?MODELOS[mo].nombre+'<br>'+CATEGORIAS[MODELOS[mo].cat]+'<br><i style="background:'+PINTURAS[co]+'"></i>'+NOMBRE_PINTURA[co]:'';
    estado.textContent=!usado?'':!ok?'DESCONECTADO':listo(i)?'LISTO':'SELECCIONANDO';
    estado.className=!ok?'fuera':listo(i)?'listo':'';
  });
  salaEl.style.display=nJug>1&&fase!=='fin'?'grid':'none';
  $('miAuto').style.display=nJug===1&&fase==='menu'?'flex':'none';
  $('cancelaSala').style.display=nJug>1&&fase==='menu'?'':'none';
  $('salir').style.display=nJug>1&&(fase==='intro'||fase==='luces'||fase==='carrera')?'block':'none';
  $('volver').textContent=nJug>1?'Volver a la selección':'Volver al menú';
  $('menu').classList.toggle('ancho',nJug>1);
  if(fase==='menu'||(fase==='fin'&&nJug>1)){
    const todos=todosListos();
    $('emp').disabled=!todos;
    if(fase==='menu')$('emp').textContent=todos?'Iniciar carrera (Enter)':esperando();
    else $('emp').textContent=todos?'Revancha':esperando();
  }else $('emp').disabled=false;
}
$('jugadores').value=nJug;
$('jugadores').onchange=()=>{
  nJug=+$('jugadores').value;try{sessionStorage.setItem('jugadores',nJug);if(nJug>1)sessionStorage.setItem('menu','1')}catch(e){}
  // el campeonato es para un jugador
  if(nJug>1&&enCamp()){camp.activo=false;guardarCamp();location.reload();return}
  armarVistas();calidad();menu();pintaSala();
};
// cada celular sabe si toca elegir auto o manejar
function avisaEstado(){} // anfitrion.js la define al cargar
setInterval(()=>{leerElecciones();if(fase==='menu'&&nJug>1)aplicarAutos();pintaSala();avisaEstado()},400);
$('cancelaSala').onclick=()=>{$('jugadores').value='1';$('jugadores').onchange();avisaEstado()};
$('salir').onclick=()=>{$('salir').blur();menu();pintaSala();avisaEstado()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&nJug>1&&(fase==='intro'||fase==='luces'||fase==='carrera'))$('salir').onclick()});

// ----- pantalla dividida -----
// rectángulos en fracciones de la pantalla: [izquierda, arriba, ancho, alto]
const reparto=()=>nJug===1?[[0,0,1,1]]:nJug===2?[[0,0,1,.5],[0,.5,1,.5]]:[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]].slice(0,nJug);
function armarVistas(){
  const v=$('vistas');v.innerHTML='';v.className='n'+nJug;$('map').className='n'+nJug;
  if(nJug===1)return;
  reparto().forEach(([x,y,w,h],i)=>{
    const d=document.createElement('div');d.className='vista';
    d.style.cssText='left:'+x*100+'%;top:'+y*100+'%;width:'+w*100+'%;height:'+h*100+'%';
    d.innerHTML='<div class="ph"></div><div class="pa"></div><div class="pv"></div>';
    v.append(d);const p=J[i];p.hud=d.children[0];p.aviso=d.children[1];p.vel=d.children[2];
  });
  if(nJug===3){const d=document.createElement('div');d.id='tablaViva';v.append(d)}
}
armarVistas();
