// Comentarista: narra la carrera con la voz del navegador. Una frase a la vez, con prioridad y pausa; lo que llega tarde se descarta.
(function(){
// prioridad y frases: generales, sin nombres. Van en el mismo orden que las grabadas de voces.js
const FRASES={
  salida:[3,['¡Se apagan las luces y arrancan!','¡Comienza la carrera!','¡Allá van todos!','¡Verde y a fondo!','¡Y arranca la acción!','¡Semáforo en verde!']],
  lluvia:[3,['¡Arrancan bajo la lluvia!','¡Salida con la pista mojada, cuidado!','¡Llueve y ya están corriendo!','¡Carrera pasada por agua!','¡Agua en la pista, a correr!','¡Salida muy resbalosa!']],
  rebase:[1,['¡Qué rebase!','¡Gana una posición!','¡Se cuela por dentro!','¡Qué maniobra!','¡Lo pasa limpio!','¡Adelantamiento de lujo!']],
  perdida:[1,['¡Pierde un lugar!','¡Le ganan la posición!','¡Ojo, que lo superan!','¡Toca responder!','¡Se le escapa el puesto!','¡Retrocede una posición!']],
  lider:[2,['¡Toma la punta!','¡Tenemos nuevo líder!','¡Cambio de líder!','¡Se pone al frente!','¡Hay nuevo puntero!','¡Manda desde ahora!']],
  choque:[2,['¡Qué golpe tan fuerte!','¡Uy, qué porrazo!','¡Choque en la pista!','¡Tremendo susto!','¡Fuerte impacto!','¡Se tocan los autos!']],
  drs:[0,['¡Abre el ala!','¡A fondo en la recta!','¡Ala abierta!','¡Sale disparado!','¡Usa el ala trasera!','¡Gana velocidad!']],
  rebufo:[0,['¡Se pega al rebufo!','¡Viene pegadísimo!','¡Cuidado, está al acecho!','¡Prepara el ataque!','¡Aprovecha la estela!','¡Lo tiene a tiro!']],
  rapida:[2,['¡Vuelta rápida!','¡Rompe el cronómetro!','¡Qué vuelta!','¡Nuevo mejor tiempo!','¡Qué ritmo tan alto!','¡Marca la mejor vuelta!']],
  ultima:[3,['¡Última vuelta! ¡Todo o nada!','¡Queda una vuelta, todo se decide!','¡Empieza la vuelta final!','¡Ahora o nunca!','¡Vuelta definitiva!','¡Solo queda esta vuelta!']],
  gana:[4,['¡Gana la carrera!','¡Victoria espectacular!','¡Bandera a cuadros, tenemos ganador!','¡Qué triunfo!','¡Se lleva la victoria!','¡Primero en la meta!']],
  llega:[3,['¡Cruza la meta!','¡Termina la carrera!','¡Bandera a cuadros!','¡Buen cierre!','¡Carrera completada!','¡Llega a la meta!']],
  manda:[0,['¡Así marcha la punta!','¡El líder marca el ritmo!','¡Todos persiguen al líder!','¡Manda con autoridad!','¡Firme en la primera posición!','¡La punta tiene dueño!']],
  pelea:[0,['¡Van pegados!','¡Qué duelo!','¡Aquí hay pelea!','¡Esto se calienta!','¡Lucha cerrada!','¡Nadie quiere ceder!']],
  ventaja:[0,['¡El líder se escapa!','¡Abre hueco en la punta!','¡Buena ventaja al frente!','¡Corre con margen!','¡Se despega del grupo!','¡Toma distancia!']],
  puesto:[0,['¡Atentos a la clasificación!','¡Todo puede pasar!','¡La carrera sigue abierta!','¡Sigue en la pelea!','¡Esto no está decidido!','¡Cada curva cuenta!']],
  faltan:[0,['¡Todavía quedan vueltas!','¡Aún hay mucha carrera!','¡Nada está escrito!','¡Sigue la acción!','¡Hay tiempo para remontar!','¡Queda mucho por ver!']],
  remonta:[1,['¡Qué remontada!','¡Viene desde atrás!','¡Imparable!','¡Está escalando la tabla!','¡Sube posiciones sin parar!','¡Gran recuperación!']]
};
const voz=$('vol_voz');voz.parentNode.firstChild.textContent='Comentarista (0 = apagado) ';
let hasta=0,actual=0,reloj=0;const ultima={};
// ¿puede hablar ahora? Interrumpe solo algo más importante; entre frases deja 3 s salvo lo importante
const puede=(prio,ahora)=>ahora<hasta?prio>actual:prio>=3||ahora-hasta>3000;
// euforia según la importancia: [velocidad, tono]
const EUFORIA=[[1.1,.82],[1.13,.82],[1.18,.85],[1.24,.88],[1.3,.92]]; // voz medio grave; sube ritmo y tono con la emoción
console.assert(puede(0,1e9)&&FRASES.gana[0]>FRASES.rebase[0]&&Object.values(FRASES).every(([p,l])=>EUFORIA[p]&&l.length>=4),'el comentarista respeta prioridades');
const crea=(t,a={},...h)=>{const e=Object.assign(document.createElement(t),a);e.append(...h);return e};
// voz de hombre y lo más natural que tenga el navegador, o la que se eligió en ajustes
const hombre=v=>!!v&&/\b(jorge|ra[uú]l|[aá]lvaro|pablo|diego|carlos|juan|gerardo|andr[eé]s|tom[aá]s|alonso|manuel|enrique|miguel|luciano|liberto|cecilio|male)\b/i.test(v.name);
const vozElegida=()=>{try{return localStorage.getItem('voz_nombre')||''}catch(e){return''}};
const natural=v=>(hombre(v)?40:0)+(/natural|neural|online/i.test(v.name)?20:/google/i.test(v.name)?10:0)+(/^es[-_]MX/i.test(v.lang)?3:/^es[-_]US/i.test(v.lang)?2:1);
const enEspanol=()=>window.speechSynthesis?speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang)).sort((a,b)=>natural(b)-natural(a)):[];
const laVoz=()=>{const l=enEspanol();return l.find(v=>v.voiceURI===vozElegida())||l[0]||null};
console.assert(natural({name:'Microsoft Jorge Online (Natural)',lang:'es-MX'})>natural({name:'Microsoft Dalia Online (Natural)',lang:'es-MX'}),'prefiere voz de hombre');
let entrada=0; // la voz espera a que suene el pitido
function di(texto,prio,clave,k){
  // sin voz elegida en Ajustes habla el presentador grabado, igual en cualquier computadora
  const clips=!vozElegida()&&window.VOCES&&son&&VOCES[clave];
  if(window.speechSynthesis)speechSynthesis.cancel();clearTimeout(entrada);
  if(son)son.callaLocutor();
  if(clips){son.altavoz(prio>=2);entrada=setTimeout(()=>son.locutor(clave,k%clips.length,Math.min(1.4,voz.value*$('volumen').value*1.8)),330);return}
  if(!window.speechSynthesis)return;
  const u=new SpeechSynthesisUtterance(texto);u.voice=laVoz();u.lang=u.voice?u.voice.lang:'es-MX';[u.rate,u.pitch]=EUFORIA[prio];
  if(!hombre(u.voice))u.pitch*=.85; // sin voz de hombre instalada: se baja el tono
  u.volume=Math.min(1,voz.value*$('volumen').value*4); // 1 es el tope del navegador
  if(son)son.altavoz(prio>=2);
  entrada=setTimeout(()=>speechSynthesis.speak(u),son?330:0);
}
if(window.speechSynthesis){
  const lista=crea('select',{id:'voz_nombre'}),probar=crea('button',{type:'button',className:'sec',textContent:'Probar voz'});
  const llena=()=>{lista.replaceChildren(crea('option',{value:'',textContent:'Altavoz del circuito'}),...enEspanol().map(v=>crea('option',{value:v.voiceURI,textContent:v.name+' ('+v.lang+')'})));lista.value=vozElegida();if(lista.selectedIndex<0)lista.value=''};
  llena();speechSynthesis.addEventListener('voiceschanged',llena);
  lista.onchange=()=>{try{localStorage.setItem('voz_nombre',lista.value)}catch(e){}};probar.onclick=()=>{sonido();di('¡Arranca la carrera! ¡Qué salida!',2,'salida',0)};
  voz.parentNode.after(crea('label',{},'Voz del comentarista ',lista),probar);
}
const calla=()=>{if(!hasta)return;hasta=0;clearTimeout(reloj);clearTimeout(entrada);if(window.speechSynthesis)speechSynthesis.cancel();if(son){son.callaLocutor();son.agacha(false)}};
window.comenta=(clave,j,datos={})=>{
  const[prio,lista]=FRASES[clave],ahora=performance.now();
  if(!+voz.value||!+$('volumen').value||!puede(prio,ahora))return false;
  const van=ultima[clave]||(ultima[clave]=[]);let k=Math.floor(Math.random()*lista.length);while(van.includes(k))k=(k+1)%lista.length;van.push(k);if(van.length>2)van.shift();
  const texto=lista[k],dura=900+texto.length*60;
  // en pantalla dividida, lo general se lee en todas
  for(const p of datos.todos?J.slice(0,nJug):[J[j||0]])if(fase==='carrera'&&p&&!(p.msgT>0)){p.msg=texto;p.msgT=2.2}
  hasta=ahora+dura;actual=prio;
  di(texto,prio,clave,k);
  if(son)son.agacha(true);clearTimeout(reloj);reloj=setTimeout(()=>{if(son)son.agacha(false)},dura);
  return true;
};

// letrero de última vuelta: arriba a la derecha de cada pantalla, sin tapar el centro
const css=document.createElement('style');css.textContent=`.ultimaVuelta{position:absolute;top:12px;right:180px;z-index:7;background:#D50F1F;color:#fff;border:3px solid #fff;border-radius:8px;padding:6px 14px;font:italic 800 clamp(15px,2vw,26px) 'Exo 2',Impact,sans-serif;pointer-events:none;box-shadow:0 4px 14px #0008}
.ultimaVuelta{white-space:nowrap}:not(body)>.ultimaVuelta{left:50%;right:auto;transform:translateX(-50%)}
body>.ultimaVuelta{position:fixed}body.repitiendo .ultimaVuelta{display:none}`;
document.head.append(css);
function letrero(i){
  const e=document.createElement('div');e.className='ultimaVuelta';e.setAttribute('role','alert');e.textContent='¡ÚLTIMA VUELTA!';
  ((nJug>1&&J[i].aviso&&J[i].aviso.parentNode)||document.body).append(e);setTimeout(()=>e.remove(),3000);
}

const ORDINAL=['primer','segundo','tercer','cuarto','quinto','sexto','séptimo','octavo','noveno','décimo'];
const delante=(a,b)=>prog(b)-prog(a);
const lapso=(a,b)=>{const t=Math.abs(prog(a)-prog(b))*paso/Math.max(b.v,20);return t<1.5?t.toFixed(1).replace('.',' punto ')+' segundos':Math.round(t)+' segundos'};
// comentario de relleno: elige entre lo que es verdad en este momento
function relleno(){
  const van=autos.filter(o=>!o.ausente&&o.fin===null).sort(delante);if(!van.length)return;
  const i=nJug===1?0:Math.floor(Math.random()*nJug),yo=J[i].a,pos=van.indexOf(yo),nom=a=>nombreDe(a),ops=[],todos=nJug>1;
  const quedan=total-van[0].n;if(quedan>1&&total<50)ops.push(['faltan',{x:quedan}]);
  if(todos){
    ops.push(['manda',{n:nom(van[0])}]);
    if(van[1]){const par=Math.abs(prog(van[0])-prog(van[1]))*paso/Math.max(van[1].v,20);
      ops.push(par<1?['pelea',{n:nom(van[1]),r:nom(van[0]),x:lapso(van[0],van[1])}]:['ventaja',{n:nom(van[0]),x:lapso(van[0],van[1])}])}
  }
  if(pos>=0){
    const n=todos?nom(yo):'nuestro piloto';
    if(pos>0){const r=van[pos-1];if(Math.abs(prog(r)-prog(yo))*paso/Math.max(yo.v,20)<1.5)ops.push(['pelea',{n,r:nom(r),x:lapso(r,yo)}])}
    else if(van[1]&&!todos)ops.push(['ventaja',{n,x:lapso(yo,van[1])}]);
    if(ORDINAL[pos])ops.push(['puesto',{n,x:ORDINAL[pos]}]);
    const subio=(jug[i]?jug[i].inicio:0)-(pos+1);if(subio>=3)ops.push(['remonta',{n,x:subio}]);
  }
  const[clave,d]=ops[Math.floor(Math.random()*ops.length)]||[];
  if(clave)comenta(clave,i,{...d,todos});
}

let jug=[],antes='',vr=Infinity,ultimaDicha=false,calladoDesde=0,espera=18000;
setInterval(()=>{
  const corre=fase==='carrera';
  // la última vuelta del líder (quien sea) suena una sola vez y deja el público encendido hasta la meta
  const final=corre&&total>1&&total<50&&autos.some(a=>!a.ausente&&a.n>=total-1);
  if(final&&!window.finalIntenso&&son){son.ultimaVuelta();son.ovacion(1.8)}
  window.finalIntenso=final;
  const pausa=!!(window.enPausa&&enPausa());
  if(pausa||!(corre||fase==='luces'||fase==='fin'))calla();
  if(pausa)return;
  const llega=(a,i,e)=>{if(a.fin===null||e.fin!==null)return;e.fin=a.fin;comenta(autos.some(o=>o!==a&&o.fin!==null&&o.fin<a.fin)?'llega':'gana',i)};
  // al terminar, la carrera pasa a 'fin' en el mismo cuadro en que se cruza la meta
  if(!corre){if(fase==='fin')jug.forEach((e,i)=>{if(i<nJug)llega(J[i].a,i,e)});else{jug=[];vr=Infinity;ultimaDicha=false;calladoDesde=0}antes=fase;return}
  if(final&&!ultimaDicha)ultimaDicha=comenta('ultima',0,{todos:true});
  if(antes==='luces')comenta(S3.lluvia?'lluvia':'salida');
  antes=fase;
  for(let i=0;i<nJug;i++){
    const a=J[i].a,puesto=1+autos.filter(o=>o!==a&&!o.ausente&&prog(o)>prog(a)).length;
    const e=jug[i]||(jug[i]={dicho:puesto,cand:puesto,desde:T,golpes:a.golpes,recta:false,fin:a.fin,drs:-99,rebase:-99,reb:-99,golpe:-99,inicio:puesto,ultima:false});
    llega(a,i,e);
    if(a.fin===null){
      if(total>1&&total<50&&a.n===total-1){
        if(!e.ultima){e.ultima=true;letrero(i)}
      }
      if(a.golpes>e.golpes&&T-e.golpe>10&&comenta('choque',i))e.golpe=T;
      // el puesto debe sostenerse casi un segundo, para no narrar dos autos a la par
      if(puesto!==e.cand){e.cand=puesto;e.desde=T}
      else if(puesto!==e.dicho&&T-e.desde>.8){
        if(T>6&&T-e.rebase>6&&comenta(puesto>e.dicho?'perdida':puesto===1?'lider':'rebase',i))e.rebase=T;
        e.dicho=puesto}
      if(a.recta&&!e.recta&&T-e.drs>30&&comenta('drs',i))e.drs=T;
      if(a.reb>.5&&T-e.reb>25&&comenta('rebufo',i))e.reb=T;
    }
    e.golpes=a.golpes;e.recta=!!a.recta;
    if(a.mejor&&a.mejor<vr-.001&&vr<Infinity&&a.fin===null)comenta('rapida',i);
  }
  for(const a of autos)if(!a.ausente&&a.mejor&&a.mejor<vr)vr=a.mejor;
  // tras 15 a 25 segundos sin hablar, un dato de la carrera
  const ya=performance.now();
  if(ya<hasta||!calladoDesde)calladoDesde=ya;
  else if(T>8&&ya-calladoDesde>espera&&!(window.textoPractica&&total>=50)){relleno();calladoDesde=ya;espera=15000+Math.random()*10000}
},200);
})();
