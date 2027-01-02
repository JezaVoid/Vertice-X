// La computadora manda: avisa a cada celular qué mostrar, aplica los pilotos
// y atiende la cruceta SOLO del anfitrión (el primero que se conectó).
(function(){
let pilotos=[0,1,2,3].map(pilotoBase);
try{const x=JSON.parse(sessionStorage.getItem('pilotos')).map(completaPiloto);if(x&&x.length===4&&x.every(pilotoValido))pilotos=x}catch(e){}
window.pilotoDe=i=>pilotos[i];
window.ponPiloto=(i,p)=>{if(!pilotoValido(p))return;pilotos[i]=p.slice();guardaSiCambia('pilotos',JSON.stringify(pilotos));};
const css=document.createElement('style');css.textContent=`.foco{outline:4px solid #ffd60a!important;outline-offset:2px}
.puesto .figuras{display:flex;width:100%;gap:4px}.puesto .figuras canvas{min-width:0;width:50%;aspect-ratio:240/190;height:auto;background:#222831;border-radius:6px}.puesto .figuras canvas.previa{width:50%;height:auto}`;
document.head.append(css);

// ----- pilotos en la sala y en los autos -----
[...$('sala').children].forEach(el=>{const caja=document.createElement('div');caja.className='figuras';
  const c=document.createElement('canvas');c.className='piloto';c.width=240;c.height=190;const car=el.querySelector('canvas.previa');car.before(caja);caja.append(c,car)});
function dibujaFigura(lienzo,p){
  if(!mini)return;
  const k=p.join();if(lienzo.dataset.k===k)return;lienzo.dataset.k=k;
  const m=construirPiloto(p);
  mini.r.setSize(240,190);mini.c.aspect=240/190;mini.c.updateProjectionMatrix();
  mini.e.add(m);mini.c.position.set(.7,1.35,4);mini.c.lookAt(.06,.92,0);mini.r.render(mini.e,mini.c);mini.e.remove(m);liberaPiloto(m);
  copiaNitida(lienzo,240,190);
  mini.r.setSize(240,130);mini.c.aspect=240/130;mini.c.updateProjectionMatrix();
}
window.dibujaFigura=dibujaFigura;
// al conectar su celular, el piloto entra caminando y saluda con la mano
function saluda(lienzo,p,w,h,ojo,mira){
  const m=construirPiloto(p),t0=performance.now();lienzo.dataset.k=p.join();
  const paso=()=>{const t=(performance.now()-t0)/1000,anda=Math.min(1,t/.9);
    m.userData.anima(t,anda<1?-1:2);m.position.set(-1.7*(1-anda),anda<1?Math.abs(Math.sin(t*11))*.08:0,0);m.rotation.y=anda<1?.7:0;
    mini.r.setSize(w,h,false);mini.c.aspect=w/h;mini.c.updateProjectionMatrix();mini.c.position.set(...ojo);mini.c.lookAt(...mira);
    mini.e.add(m);mini.r.render(mini.e,mini.c);mini.e.remove(m);copiaNitida(lienzo,w,h);
    mini.r.setSize(240,130,false);mini.c.aspect=240/130;mini.c.updateProjectionMatrix();
    if(t<2.6)requestAnimationFrame(paso);else{liberaPiloto(m);delete lienzo.dataset.k;if(w===240)dibujaFigura(lienzo,p)}}; // al final vuelve la foto fija (la de un jugador se repinta sola)
  paso();
}
const entro=[];
setInterval(()=>{for(let i=0;i<4;i++){
  if(!conectado(i)){entro[i]=false;continue}
  const solo=nJug===1,lienzo=solo?(i?null:$('miPiloto')):i<nJug?$('sala').children[i].querySelector('canvas.piloto'):null;
  if(entro[i]||!mini||!lienzo||!lienzo.getClientRects().length)continue;
  entro[i]=true;
  solo?saluda(lienzo,pilotoDe(0),130,250,[.62,1.35,5.3],[-.17,.9,0]):saluda(lienzo,pilotoDe(i),240,190,[.7,1.35,4],[.06,.92,0]);
}},150);
// en los autos descubiertos (los que traen casco) se sienta el corredor de cada quien
const yelmoMat=new THREE.MeshLambertMaterial({vertexColors:true});
function fundeCasco(g){
  const pos=[],nor=[],col=[];
  for(const o of g.children){o.updateMatrix();const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrix);
    const c=o.material.color;for(let i=0;i<q.attributes.position.count;i++)col.push(c.r,c.g,c.b);
    pos.push(...q.attributes.position.array);nor.push(...q.attributes.normal.array);q.dispose();o.geometry.dispose()}
  const u=new THREE.BufferGeometry();u.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));u.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));u.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const m=new THREE.Mesh(u,yelmoMat);m.castShadow=true;return m;
}
window.ponerBusto=(a,p)=>{if(a.yelmo&&a.yelmo.children.length){a.yelmo.clear();a.yelmo.add(fundeCasco(construirBusto(p,a.torso)));
  if(a.torso){const eq=window.uniforme&&uniforme(p),m=liso(eq?eq.a:PINTURAS[p[1]]);a.torso.children.forEach(o=>o.material=m)}}};
function ponerCascos(){
  autos.forEach((a,i)=>{
    if(!a.yelmo||!a.yelmo.children.length)return;
    const p=i<nJug?pilotos[i]:pilotoRival(i),clave=p.join();
    if(a.yelmo.userData.k===clave)return;
    a.yelmo.userData.k=clave;ponerBusto(a,p);
  });
}

function leerPilotos(){
  for(let i=0;i<4;i++){const r=remotos[i];if(conectado(i)&&pilotoValido(r.pil)&&cambioCelular('p'+i,r.pil.join()))pilotos[i]=r.pil.slice()}
  guardaSiCambia('pilotos',JSON.stringify(pilotos));
  // con un jugador, el auto elegido en el celular manda cuando cambia
  const r=remotos[0];
  if(nJug===1&&conectado(0)&&MODELOS[r.mo]&&PINTURAS[r.co]&&cambioCelular('solo',r.mo+'/'+r.co+'/'+r.est)){if(estiloValido(r.est)){miEstilo=fundeEstilo(miEstilo,r.est);if(mio[1]!==r.co)miEstilo[18]=0;try{localStorage.setItem('miEstilo',JSON.stringify(miEstilo))}catch(e){}}cambiaMio(r.mo,r.co)}
  ponerCascos();
  [...$('sala').children].forEach((el,i)=>{dibujaFigura(el.querySelector('canvas.piloto'),pilotos[i])});
}
window.nombreCelular=(i,base)=>{if(!conectado(i))return base;const al=alias(i);return al?escapa(al):base};
// alias del celular; dos jugadores no pueden usar el mismo
const alias=i=>conectado(i)?String(remotos[i].al||'').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,12):'';
const repetido=i=>{const a=alias(i).toLowerCase();return!!a&&[0,1,2,3].some(k=>k<i&&k<nJug&&alias(k).toLowerCase()===a)};
function ponerAlias(){
  [...$('sala').children].forEach((el,i)=>{const e=el.querySelector('input'),a=repetido(i)?'':alias(i);
    if(a){if(e.value!==a){e.value=a;nombres[i]=a}}
  });
}
let carreraId=null;
function premioDe(p,res){
  const a=p.a;
  return{id:carreraId+'-'+p.i,pos:res.indexOf(a)+1,n:res.length,fin:a.fin!==null,vr:!!a.mejor&&res.every(o=>!o.mejor||o.mejor>=a.mejor),limpio:!a.castigo};
}

// ----- "Siguiente carrera" desde el celular -----
// 0: no hay (en línea avanza el servidor) · -1: todavía no · 1: siguiente · 2: resultado final del torneo · 3: terminar campeonato
const sigue=()=>{
  if(fase!=='fin'||window.enLineaCarrera?.()||$('podio')&&getComputedStyle($('podio')).display!=='none')return 0;
  if(document.body.classList.contains('repitiendo'))return-1;
  const t=$('sigTorneo');if(t&&t.style.display!=='none')return/final/.test(t.textContent)?2:1;
  if(enCamp())return entregado?(camp.r>=3?3:1):-1;
  return 1;
};
function siguienteCarrera(){
  const t=$('sigTorneo');if(t&&t.style.display!=='none')return t.click();
  const antes=window.sinListo;window.sinListo=()=>true;
  $('emp').disabled=false;$('emp').click();window.sinListo=antes; // el anfitrión decide: no hace falta LISTO (sin él, el botón está apagado)
}

// ----- quién manda en los menús -----
let jefe=-1;try{const x=sessionStorage.getItem('anfitrion');if(x!==null)jefe=+x}catch(e){}
const desde=Date.now();
function anfitrion(){
  // un corte corto no le quita el mando; tras recargar se le espera un momento
  if(jefe>=0&&(Date.now()-remotos[jefe].t<4000||!remotos[jefe].t&&Date.now()-desde<5000))return jefe;
  const n=[0,1,2,3].find(conectado);jefe=n===undefined?-1:n;
  guardaSiCambia('anfitrion',''+jefe);
  return jefe;
}
window.anfitrionCel=anfitrion;

// ----- navegación del anfitrión -----
const abierto=id=>{const e=$(id);return e&&getComputedStyle(e).display!=='none'};
const contenedor=()=>abierto('invita')?$('invita'):abierto('circuitos')?$('circuitos'):$('perso')&&$('perso').classList.contains('ver')?$('perso'):abierto('podio')?$('podio'):abierto('pausa')?$('pausa'):abierto('portada')?$('portada'):abierto('menu')?document.querySelector('#menu .pant.activa'):null;
// exportar e importar abren ventanas de la computadora, así que la cruceta las salta
const opciones=c=>[...c.querySelectorAll('button,select,input[type=range],input[type=checkbox]')].filter(e=>!e.disabled&&!/^(Exportar|Importar)/.test(e.textContent)&&(e.offsetParent!==null||e.closest('#circuitos footer')));
let ultimo=null,movido=false,indice=0; // si no ha movido la cruceta, la selección sigue al botón principal
function enfoca(e){document.querySelectorAll('.foco').forEach(x=>x.classList.remove('foco'));if(e){e.classList.add('foco');if(e.scrollIntoView)e.scrollIntoView({block:'nearest',inline:'nearest'});
  if(e.classList.contains('circuito'))e.dispatchEvent(new Event('marca'));const c=contenedor();if(c)indice=Math.max(0,opciones(c).indexOf(e))}}
function actual(c){
  const lista=opciones(c);let f=c.querySelector('.foco');
  const principal=lista.find(e=>e.matches('.sig,#opRapida,#jugar,#pSeguir,.circuito.on'));
  // el Garaje vuelve a crear sus botones: se conserva el lugar
  if(c===ultimo&&c.id==='perso'&&!f&&lista.length){f=lista[Math.min(indice,lista.length-1)];enfoca(f);return f}
  if(!f||!lista.includes(f)||c!==ultimo){ultimo=c;movido=false;f=principal||lista[0];enfoca(f)}
  else if(!movido&&principal&&principal!==f){f=principal;enfoca(f)}
  return f;
}
function mover(c,f,dir){
  // una lista o barra cuenta como su fila completa, para que arriba y abajo no la salten
  const fila=e=>(e.tagName==='SELECT'||e.type==='range')&&e.closest('label'),caja=e=>(fila(e)||e).getBoundingClientRect();
  const lista=opciones(c),r=caja(f),x=r.left+r.width/2,y=r.top+r.height/2;
  const[dx,dy]=[[0,-1],[0,1],[-1,0],[1,0]][dir-1];let mejorE=null,m=1e9;
  for(const e of lista){if(e===f)continue;const q=caja(e),ex=q.left+q.width/2-x,ey=q.top+q.height/2-y,adel=ex*dx+ey*dy;
    if(adel<6)continue;const lejos=dy&&(fila(e)||fila(f))?Math.max(0,q.left-r.right,r.left-q.right):Math.abs(ex*dy+ey*dx),p=adel+3*lejos;if(p<m){m=p;mejorE=e}}
  enfoca(mejorE||lista[(lista.indexOf(f)+(dir===2||dir===4?1:lista.length-1))%lista.length]);
  if(son)son.tic();
}
function cambiaValor(e,s){
  if(e.tagName==='SELECT'){e.selectedIndex=(e.selectedIndex+s+e.options.length)%e.options.length;if(e.onchange)e.onchange()}
  else{s>0?e.stepUp(2):e.stepDown(2);if(e.oninput)e.oninput()}
}
const tecla=key=>dispatchEvent(new KeyboardEvent('keydown',{key}));
function navega(b){
  if(window.calibrando){const q=document.querySelector(b===6?'#calibra .atras':b===5?'#calibra .sig':null);if(q&&(b===5||b===6))q.click();return}
  if(fase==='luces'||fase==='intro'||fase==='carrera'){
    if(!abierto('pausa')){if(b===7)$('bPausa').click();return}}
  if(b===7)return;
  if(b===8&&fase==='fin'){if(sigue()>0)siguienteCarrera();return}
  if(b===8){if(abierto('pausa')){$('pSeguir').click();return}if(abierto('p-resumen')&&contenedor()?.id==='p-resumen')$('emp').click();return}
  if(document.body.classList.contains('repitiendo')){if(b===5||b===6)tecla('Enter');return}
  if(b===6){dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));return}
  const c=contenedor();if(!c)return;
  const habia=c===ultimo&&c.querySelector('.foco'),f=actual(c);
  if(!f||!habia&&b!==5)return;
  movido=true;
  if(b===5){
    if(f.tagName==='SELECT')cambiaValor(f,1);
    else{f.click();if(f.classList.contains('circuito'))enfoca($('usaPista'))}
  }else if((b===3||b===4)&&(f.tagName==='SELECT'||f.type==='range'))cambiaValor(f,b===4?1:-1);
  else mover(c,f,b);
}
// cada toque se atiende al llegar el mensaje, para que no se pierda si la computadora va lenta
const visto=[null,null,null,null];
if(ws){const recibir=ws.onmessage;ws.onmessage=e=>{
  recibir(e);
  const d=JSON.parse(e.data);if(d.url||!d.j||d.k===undefined)return;
  const i=d.j-1,k=+d.k||0;
  if(visto[i]!==null&&visto[i]!==k&&i===anfitrion()&&d.bt>=1&&d.bt<=8)navega(d.bt);
  visto[i]=k;
}}
// toques del Garaje: solo del celular vinculado
const vistoG=[null,null,null,null];
if(ws){const recibir=ws.onmessage;ws.onmessage=e=>{
  recibir(e);
  const d=JSON.parse(e.data);if(d.url||!d.j||d.g===undefined)return;
  const i=d.j-1,g=+d.g||0;
  if(vistoG[i]!==null&&vistoG[i]!==g&&i===anfitrion()&&window.ordenGaraje){ordenGaraje(g%1000,d.gv);avisaEstado()}
  vistoG[i]=g;
}}
// un celular que se va y vuelve empieza a contar de nuevo
setInterval(()=>{for(let i=0;i<4;i++)if(!conectado(i))visto[i]=vistoG[i]=null},500);

// ----- sonido: el celular ajusta el de la pantalla a la que está conectado -----
const VOLUMENES=['volumen','vol_motores','vol_efectos','vol_voz'];
function leerSonido(){
  for(let i=0;i<4;i++){const s=remotos[i].sn;if(!conectado(i)||!s||s.length<5||!cambioCelular('sn'+i,s.join()))continue;
    VOLUMENES.forEach((id,k)=>{const e=$(id);if(!e)return;const v=Math.min(10,s[k])/10;if(Math.abs(+e.value-v)>.049){e.value=v;e.oninput()}})}
}
const volumenes=()=>VOLUMENES.map(id=>$(id)?Math.round($(id).value*10):8);

// ----- qué muestra cada celular -----
const texto=e=>{if(!e)return'';if(e.tagName==='SELECT'||e.type==='range'||e.type==='checkbox'){const t=(e.closest('label')?.firstChild?.textContent||'').trim();
    return t+': '+(e.tagName==='SELECT'?e.options[e.selectedIndex].text:e.type==='checkbox'?(e.checked?'Sí':'No'):Math.round(e.value*100)+'%')}
  const b=e.querySelector('b'),n=[...e.childNodes].find(x=>x.nodeName!=='svg'); // el icono no cuenta como texto
  return(e.classList.contains('circuito')&&b?b.textContent:n&&n.nodeType===3?n.textContent:e.textContent).trim().slice(0,40)};
let habiaGar=null;
window.avisaEstado=()=>{
  const c=contenedor(),enPausa=abierto('pausa'),corre=!enPausa&&(fase==='intro'||fase==='luces'||fase==='carrera');
  // el Garaje lo controla el celular vinculado: ahí no hace falta el recuadro de la cruceta
  const n=anfitrion(),conCel=n>=0&&conectado(n),gar=conCel&&window.garajeCel?garajeCel():null;
  if(window.sinFlechas)sinFlechas(gar);if(gar)enfoca(null);
  if(!gar&&habiaGar&&conCel)habiaGar.hasta=Date.now()+1500;
  if(gar)habiaGar={hasta:0};const elec=habiaGar&&habiaGar.hasta>Date.now()?eleccionGaraje():null;
  const f=c&&conCel&&!gar?actual(c):null;
  const jefeNombre=n<0?'':alias(n)||'El jugador '+(n+1);
  const pant=!c?'':c.id==='circuitos'?'Elegir circuito':c.id==='pausa'?'Pausa':c.id==='perso'?'Garaje':c.id==='podio'?'Podio':c.id==='portada'?'Portada':fase==='fin'?'Resultados':(c.querySelector('h2')||{}).textContent||'';
  if(fase!=='fin')carreraId=null;else if(!carreraId)carreraId=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const res=fase==='fin'?[...autos].sort((a,b)=>(a.fin??1e9)-(b.fin??1e9)||prog(b)-prog(a)):null;
  // menús de solo flechas: 1 = principal (sin Regresar), 2 = carrera rápida, en línea (fuera de sala) y campeonato
  const id=!c||corre||window.calibrando||fase==='fin'?'':c.id;
  const eligePista=id==='circuitos'&&!window.votandoLinea;
  const todoListo=id==='p-resumen';
  const simple=id==='portada'||id==='p-principal'?1:id==='pausa'||eligePista||id==='p-local'||id==='p-rapida'||id==='p-camp'||id==='p-tipo'||id==='p-mini'||todoListo||id==='p-enlinea'&&!$('enlineaCuerpo').classList.contains('ensala')?2:0;
  J.forEach(p=>avisaCelular(p,{...(p.i===n?{gar,elec,simple,mapa:eligePista?SELECTOR.marcada():undefined,mapaN:eligePista?NOMBRE_PISTA[SELECTOR.marcada()]:undefined,inicia:todoListo?1:id==='pausa'?2:0,tienda:c&&c.id==='p-cajas'?1:0,listo:id==='p-sala'||id==='p-enlinea'&&$('enlineaCuerpo').classList.contains('ensala')||window.votandoLinea?1:0}:{}),estado:window.calibrando?'calibra':corre?'carrera':enPausa?'pausa':'menu',ronda:window.calibrando||0,inv:window.calibraInvitado?1:0,vol:volumenes(),rl:window.quitaListo||0,vota:window.votandoLinea?1:0,pant,foco:texto(f),anf:p.i===n?1:0,jefe:jefeNombre,son:window.faltaClic&&faltaClic()?1:0,info:window.textoBusca?.()||'Circuito: '+NOMBRE_PISTA[pista]+' · '+vueltasDe()+' vueltas',
    ...(res?{res:res.map(a=>nombreDe(a).replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(n))),yo:res.indexOf(p.a),sig:sigue(),premio:p.i<nJug?premioDe(p,res):null}:{}),aliasRepetido:repetido(p.i)?1:0,cuenta:window.cuentaFinal?cuentaFinal(p):'',premios:fase==='fin'&&window.premiosDe?premiosDe(p):null,...(fase!=='fin'&&window.finLinea&&p.i===0?window.finLinea:{})}));
};
setInterval(()=>{leerPilotos();leerSonido();ponerAlias();avisaEstado()},200);
leerPilotos();
})();
