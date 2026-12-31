// Computadora: ayudas por jugador, práctica, récords de vuelta y fantasma.
(function(){
const AYUDAS=['Fácil','Normal','Experto'];
const lee=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const escribe=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const antes=(padre,hijo)=>padre.insertBefore(hijo,padre.querySelector('.pie'));

// ----- ayudas -----
const opcion=document.createElement('label');opcion.innerHTML='Ayudas al manejar (teclado) <select id="ayT"><option value="0">Fácil</option><option value="1">Normal</option><option value="2">Experto</option></select>';
antes($('p-ajustes'),opcion);
$('ayT').value=lee('ayT')??1;$('ayT').onchange=()=>escribe('ayT',+$('ayT').value);
const nivelDe=i=>{const v=conectado(i)?remotos[i].ay:+$('ayT').value;return AYUDAS[v]?v:1};
const mandoBase=mandoDe;
window.mandoDe=(p,dt)=>{
  const a=p.a,n=nivelDe(p.i);
  // ninguna ayuda cambia la potencia ni la velocidad máxima
  if(a.ay!==n){a.ay=n;a.tc=n===2?0:2;a.abs=n!==2}
  const m=mandoBase(p,dt);
  if(n===0&&(fase==='carrera'||fase==='luces')){const recta=a.recta,guia=ia(S3,a).s;a.recta=recta;m.s=m.s*.65+guia*.35}
  return m;
};
window.anotaAyudas=()=>{
  const orden=[...autos].sort((a,b)=>a.fin!==null&&b.fin!==null?a.fin-b.fin:a.fin!==null?-1:b.fin!==null?1:prog(b)-prog(a));
  const filas=$('res').querySelectorAll('tr');
  orden.forEach((a,n)=>{if(autos.indexOf(a)<nJug&&filas[n+1]){const s=document.createElement('small');s.textContent=' · ayuda '+AYUDAS[a.ay??1];filas[n+1].cells[1].append(s)}});
};

// ----- récords de vuelta y fantasma -----
const ver=document.createElement('label');ver.innerHTML='Ver mi fantasma <input type="checkbox" id="verFan">';antes($('p-ajustes'),ver);
$('verFan').checked=lee('verFan')??true;$('verFan').onchange=()=>escribe('verFan',$('verFan').checked);
const categoria=a=>MODELOS[a.modelo].cat;
const quien=i=>(conectado(i)&&String(remotos[i].al||'').trim())||(nJug===1?'Tú':nombres[i]);
const mojada=()=>S3.lluvia?'_lluvia':'';
const claveRecord=a=>'rec_'+pista+mojada()+'_'+categoria(a);
const claveFantasma=i=>'fan_'+pista+mojada()+'_'+categoria(J[i].a)+'_'+quien(i).toLowerCase();
const vuelta=[[],[],[],[]],fantasma=[null,null,null,null];
const PASO=.1;
let practica=false,fin=0;
const enVuelta=()=>fase==='carrera';

function creaFantasma(i){
  const f=fantasma[i];if(f&&f.g){S.remove(f.g);liberaAuto(f.g)}
  const d=lee(claveFantasma(i));fantasma[i]=null;
  if(!d||!d.p||!MODELOS[d.mo])return;
  const g=construirAuto(d.mo,'#ffffff',i+1,null).g;
  g.traverse(o=>{if(!o.material)return;const c=m=>{const x=m.clone();x.transparent=true;x.opacity=.3;x.depthWrite=false;return x};o.material=Array.isArray(o.material)?o.material.map(c):c(o.material);o.castShadow=false});
  g.visible=false;S.add(g);fantasma[i]={...d,g};
}
function mueveFantasma(i){
  const f=fantasma[i],a=J[i].a;if(!f)return false;
  const t=T-a.t0,n=f.p.length/4,k=t/PASO,j=Math.floor(k);
  // aparece a partir de la segunda vuelta, que es cuando los tiempos se comparan
  if(!enVuelta()||a.n<1||a.fin!==null||j<0||j>=n-1)return false;
  const q=k-j,P=f.p,v=c=>P[j*4+c]+(P[j*4+4+c]-P[j*4+c])*q;
  f.g.position.set(v(0),v(1),v(2));f.g.rotation.y=P[j*4+3]+wrap(P[j*4+7]-P[j*4+3])*q;
  return true;
}
const dibujaBase=dibuja;
window.dibuja=(p,dt,orden,rect)=>{
  // cada quien ve solo su fantasma, en su pantalla; no choca con nadie
  fantasma.forEach((f,i)=>{if(f)f.g.visible=i===p.i&&$('verFan').checked&&!practica&&mueveFantasma(i)});
  dibujaBase(p,dt,orden,rect);
};
const atenderBase=atender;
window.atender=ev=>{
  atenderBase(ev);
  if(ev.tipo!=='vuelta'||practica)return;
  const i=autos.indexOf(ev.a);if(i<0||i>=nJug)return;
  const muestras=vuelta[i];vuelta[i]=[];
  if(ev.a.n<2)return; // la primera sale parada desde la parrilla
  const clave=claveRecord(ev.a),rec=lee(clave);
  if(!rec||ev.t<rec.t){escribe(clave,{t:ev.t,quien:quien(i),ay:ev.a.ay??1});J[i].msg='¡Récord de vuelta! '+fmt(ev.t);J[i].msgT=3}
  const mio=lee(claveFantasma(i));
  if(!mio||ev.t<mio.t){escribe(claveFantasma(i),{t:ev.t,mo:ev.a.modelo,p:muestras});creaFantasma(i)}
};
const textoRecord=a=>{const r=lee(claveRecord(a));return r?fmt(r.t)+' de '+escapa(String(r.quien))+' (ayuda '+AYUDAS[r.ay??1].toLowerCase()+')':'sin marca'};
const enResumen=document.createElement('div');enResumen.id='recordPista';enResumen.style.cssText='font-size:14px';antes($('p-resumen'),enResumen);
setInterval(()=>{if(enResumen.offsetParent!==null)enResumen.innerHTML='Récord de vuelta aquí ('+CATEGORIAS[categoria(autos[0])]+'): '+textoRecord(autos[0])},400);

// ----- tutorial: cada jugador avanza por su cuenta -----
let avance=[];
const PASOS=['Sujeta el celular derecho, sin girar','Acelera hasta pasar de 60 km/h','Gira a la izquierda y a la derecha','Frena hasta casi detenerte',
  'En una recta, toca el acelerador 2 veces','Pulsa Volver a la pista (tecla R)','¡Listo! Ya sabes todo'];
const visto=()=>{try{return localStorage.getItem('tutorialVisto')==='1'}catch(e){return true}};
const boton=document.createElement('button');boton.type='button';boton.id='opPractica';boton.className='op';
const rotulo=()=>{boton.innerHTML='Tutorial<small>'+(visto()?'Practica los controles':'¿Primera vez? Empieza aquí')+'</small>';boton.style.borderColor=visto()?'':'#ffd60a'};
rotulo();
$('opAjustes').before(boton); // no cambia el orden de las opciones de jugar
const saltar=document.createElement('button');saltar.type='button';saltar.id='saltarTutorial';saltar.textContent='Saltar tutorial';
saltar.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:58px;z-index:9;display:none;font:700 15px Barlow,system-ui;padding:10px 16px;border:2px solid #fff;border-radius:10px;background:#17171a;color:#fff';
saltar.onclick=()=>{saltar.blur();menu()};document.body.append(saltar);
boton.onclick=()=>{
  boton.blur();sonido();
  // el tutorial siempre es en el circuito de práctica: se carga y ahí arranca solo
  if(pista){try{sessionStorage.setItem('tutorial',J.slice(0,nJug).filter((p,i)=>conectado(i)).length);sessionStorage.setItem('menu','1');location.reload();return}catch(e){}}
  if(enCamp()){camp.activo=false;guardarCamp()}
  try{localStorage.setItem('tutorialVisto','1')}catch(e){}rotulo();
  practica=true;avance=J.slice(0,nJug).map(()=>({n:0,t:0,izq:false,der:false,freno:false}));
  const antesListo=window.sinListo;window.sinListo=()=>true;empezar();window.sinListo=antesListo; // no hace falta marcar LISTO
  semaforo();S3.apaga=1.5;total=S3.total=99;
};
const repetir=document.createElement('button');repetir.type='button';repetir.className='plano';repetir.id='repiteTutorial';repetir.textContent='Repetir tutorial';
repetir.onclick=()=>{repetir.blur();boton.onclick()};antes($('p-ayuda'),repetir);
// recién cargado el circuito de práctica: se espera a los celulares que había (máximo 12 s)
let celulares=null;try{celulares=sessionStorage.getItem('tutorial')}catch(e){}
if(celulares!==null&&!pista){const desde=Date.now(),espera=setInterval(()=>{
  const hay=J.slice(0,nJug).filter((p,i)=>conectado(i)).length;
  if(Date.now()-desde<1500||hay<+celulares&&Date.now()-desde<12000)return;
  clearInterval(espera);boton.onclick()},300)}
window.textoPractica=p=>practica?'<div style="background:#15181ce6;border-radius:10px;padding:10px 14px;color:#fff"><strong style="font-size:30px">Tutorial</strong>Paso '+Math.min(PASOS.length-1,((avance[p?p.i:0]||{}).n||0)+1)+' de '+(PASOS.length-1)+'<br>Para salir usa Pausa</div>':'';
window.recordDe=a=>(lee(claveRecord(a))||{}).t;
// devuelve true cuando el jugador logra el paso en que está
function logra(e,a,c,dt){
  switch(e.n){
    case 0:e.t=Math.abs(c.s||0)<.12?e.t+dt:0;return e.t>1.5;
    case 1:return a.v>16.7;
    case 2:if(a.v>4){if(c.s<-.35)e.izq=true;if(c.s>.35)e.der=true}return e.izq&&e.der;
    case 3:if(c.f>.3)e.freno=true;return e.freno&&a.v<4;
    case 4:return a.recta;
    case 5:return !!c.volver;
  }
  return false;
}
function sigue(dt){
  let listos=true;
  J.slice(0,nJug).forEach((p,i)=>{
    const e=avance[i];if(!e)return;
    if(e.n<PASOS.length-1){listos=false;if(logra(e,p.a,p.c,dt)){e.n++;e.t=0;p.a.castigo=0;if(son)son.posicion(true)}}
    p.msg=PASOS[e.n];p.msgT=1;
  });
  if(listos){fin=fin||T+4;if(T>fin)menu()}else fin=0;
}

let faseAntes=fase;
const simularBase=simular;
window.simular=dt=>{
  if(practica){
    if(fase!=='intro'&&fase!=='luces'&&fase!=='carrera'){practica=false;for(const a of autos)a.ausente=false;parrilla();
      // al salir se vuelve a la pista que estaba elegida
      try{if(sessionStorage.getItem('tutorial')){sessionStorage.removeItem('tutorial');sessionStorage.setItem('menu','1');location.reload()}}catch(e){}}
    else autos.forEach((a,i)=>{if(i>=nJug){a.ausente=true;a.p.set(5000+i*40,0,5000);a.v=a.vx=a.vz=0}});
  }
  simularBase(dt);
  saltar.style.display=practica&&fase!=='menu'?'':'none';
  if(fase!==faseAntes){
    if((fase==='intro'||fase==='luces')&&faseAntes!=='intro')for(let i=0;i<4;i++){vuelta[i]=[];if(i<nJug&&!practica)creaFantasma(i);else if(fantasma[i]){S.remove(fantasma[i].g);fantasma[i]=null}}
    faseAntes=fase;
  }
  if(fase!=='carrera')return;
  if(practica){sigue(dt);return}
  // diez muestras por segundo de cada vuelta
  for(let i=0;i<nJug;i++){const a=J[i].a;if(a.fin!==null)continue;
    const n=Math.floor((T-a.t0)/PASO),m=vuelta[i],r=x=>Math.round(x*100)/100;
    while(m.length/4<=n&&m.length<16000)m.push(r(a.p.x),r(sube(a)),r(a.p.z),r(a.h))}
};
})();
