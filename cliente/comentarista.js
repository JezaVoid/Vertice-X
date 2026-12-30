// Comentarista: narra la carrera con la voz del navegador. Una frase a la vez, con prioridad y pausa; lo que llega tarde se descarta.
(function(){
// prioridad y frases; {n} es quien hizo la jugada, {r} un rival, {x} un dato de la carrera
const FRASES={
  salida:[3,['¡Se apagan las luces y arrancan!','¡Comienza la carrera!','¡Allá van todos!','¡Salida limpia, empieza la pelea!','¡Ya están en marcha, qué emoción!','¡Verde y a fondo!','¡Arranca la batalla por la victoria!','¡Nadie se guarda nada en la salida!']],
  lluvia:[3,['¡Arrancan bajo la lluvia!','¡Salida con la pista mojada, cuidado!','¡Llueve y ya están corriendo!','¡Agua por todos lados y a fondo!','¡Qué valientes, arrancan con lluvia!','¡La pista está resbalosa desde el inicio!','¡Carrera pasada por agua!','¡Mojado el asfalto, caliente la pelea!']],
  rebase:[1,['¡{n} adelanta!','¡{n} gana una posición!','¡{n} se cuela por dentro!','¡{n} sigue subiendo!','¡Qué maniobra de {n}!','¡{n} pasa sin pedir permiso!','¡Enorme rebase de {n}!','¡{n} no se detiene!']],
  perdida:[1,['¡{n} pierde un lugar!','¡Le ganan la posición a {n}!','¡{n} cede terreno, a responder!','¡Pasan a {n}!','¡{n} tiene que recuperar ese puesto!','¡Ojo, {n}, que te superan!','¡{n} baja un escalón!','¡Golpe en la clasificación para {n}!']],
  lider:[2,['¡{n} toma la punta!','¡{n} es el nuevo líder!','¡{n} se pone al frente!','¡Cambio de líder, ahora manda {n}!','¡{n} llega a la cima!','¡{n} se adueña del primer lugar!','¡Increíble, {n} va primero!','¡Todos persiguen ahora a {n}!']],
  choque:[2,['¡{n} se lleva un golpe fuerte!','¡{n} acaba de chocar!','¡{n} recibe un impacto tremendo!','¡Uy, qué porrazo de {n}!','¡{n} se estrella!','¡Saltan las piezas del auto de {n}!','¡Tremendo susto para {n}!','¡{n} toca fuerte, a reponerse!']],
  drs:[0,['¡{n} abre el DRS!','¡{n} va a fondo en la recta!','¡{n} despliega el ala!','¡Ala abierta para {n}!','¡{n} enciende la recta!','¡Más velocidad para {n}!','¡{n} sale disparado con el DRS!','¡{n} aprieta todo!']],
  rebufo:[0,['¡{n} se pega al rebufo!','¡{n} chupa rueda y acelera!','¡{n} caza por la estela!','¡{n} aprovecha el aire del rival!','¡{n} viene pegadísimo!','¡Cuidado, {n} está al acecho!','¡{n} toma vuelo en la estela!','¡{n} prepara el ataque!']],
  rapida:[2,['¡{n} marca la vuelta rápida!','¡{n} vuela, mejor vuelta de la carrera!','¡{n} rompe el cronómetro!','¡Qué vuelta de {n}!','¡Nadie ha ido tan rápido como {n}!','¡{n} pone el nuevo mejor tiempo!','¡{n} está imparable contra el reloj!','¡Récord de la carrera para {n}!']],
  ultima:[3,['¡Última vuelta! ¡Todo o nada!','¡Queda una vuelta, todo se decide!','¡Empieza la vuelta final!','¡Última vuelta, a fondo!','¡Ahora o nunca, vuelta final!','¡Se viene el desenlace, última vuelta!','¡Una sola vuelta más!','¡Última vuelta, que nadie parpadee!']],
  gana:[4,['¡{n} gana la carrera!','¡{n} cruza primero la meta!','¡{n} se lleva la victoria!','¡Victoria espectacular de {n}!','¡{n} es el ganador!','¡Gloria para {n}!','¡{n} lo logra, primer lugar!','¡Bandera a cuadros y gana {n}!']],
  llega:[3,['¡{n} cruza la meta!','¡{n} termina la carrera!','¡{n} ve la bandera a cuadros!','¡{n} completa la carrera!','¡Meta para {n}!','¡{n} llega al final!','¡Buen cierre de {n}!','¡{n} ya está en casa!']],
  // en ratos sin jugadas: solo datos ciertos de la carrera
  manda:[0,['¡{n} manda en la carrera!','¡Al frente va {n}!','¡{n} lidera el grupo!','¡{n} marca el ritmo!','¡La punta es de {n}!','¡{n} encabeza la carrera!','¡Primer lugar para {n} por ahora!','¡Todos miran la cola de {n}!']],
  pelea:[0,['¡{n} y {r} van pegados!','¡Qué duelo entre {n} y {r}!','¡{r} trae encima a {n}!','¡Apenas {x} entre {n} y {r}!','¡{n} no suelta a {r}!','¡Aquí hay pelea: {r} contra {n}!','¡{n} le respira en la nuca a {r}!','¡Esto se calienta entre {n} y {r}!']],
  ventaja:[0,['¡{n} saca {x} de ventaja!','¡{x} separan a {n} del segundo!','¡{n} se escapa por {x}!','¡Colchón de {x} para {n}!','¡{n} corre con {x} de margen!','¡{n} manda con {x} a su favor!','¡{n} abre hueco: {x}!','¡{x} arriba va {n}!']],
  puesto:[0,['¡{n} va en {x} lugar!','¡{n} marcha en {x} lugar!','¡Por ahora {n} tiene el {x} puesto!','¡El {x} lugar es para {n} por ahora!','¡{n} rueda en el {x} puesto!','¡{n} se mantiene en {x} lugar!','¡Vemos a {n} en {x} lugar!','¡En el {x} puesto está {n}, todo puede pasar!']],
  faltan:[0,['¡Quedan {x} vueltas!','¡Todavía restan {x} vueltas!','¡Faltan {x} vueltas para la meta!','¡{x} vueltas por delante!','¡Aún hay {x} vueltas de acción!','¡Nos quedan {x} vueltas!','¡Quedan {x} vueltas, nada está escrito!','¡{x} vueltas más de pura velocidad!']],
  remonta:[1,['¡Qué remontada de {n}!','¡{n} ya ganó {x} lugares!','¡{n} viene desde atrás, {x} puestos arriba!','¡Imparable {n}: {x} posiciones!','¡{x} lugares ha subido {n}!','¡{n} está escalando la tabla!','¡Gran avance de {n}, {x} puestos!','¡{n} suma {x} rebases netos!']]
};
const voz=$('vol_voz');voz.parentNode.firstChild.textContent='Comentarista (0 = apagado) ';
let hasta=0,actual=0,reloj=0;const ultima={};
// ¿puede hablar ahora? Interrumpe solo algo más importante; entre frases deja 3 s salvo lo importante
const puede=(prio,ahora)=>ahora<hasta?prio>actual:prio>=3||ahora-hasta>3000;
// euforia según la importancia: [velocidad, tono]
const EUFORIA=[[1.02,1],[1.04,1],[1.08,1.04],[1.14,1.1],[1.18,1.16]]; // tono casi normal: agudo suena a robot
console.assert(puede(0,1e9)&&FRASES.gana[0]>FRASES.rebase[0]&&Object.values(FRASES).every(([p,l])=>EUFORIA[p]&&l.length>=8),'el comentarista respeta prioridades');
const crea=(t,a={},...h)=>{const e=Object.assign(document.createElement(t),a);e.append(...h);return e};
// voz de hombre y lo más natural que tenga el navegador, o la que se eligió en ajustes
const hombre=v=>!!v&&/\b(jorge|ra[uú]l|[aá]lvaro|pablo|diego|carlos|juan|gerardo|andr[eé]s|tom[aá]s|alonso|manuel|enrique|miguel|luciano|liberto|cecilio|male)\b/i.test(v.name);
const vozElegida=()=>{try{return localStorage.getItem('voz_nombre')||''}catch(e){return''}};
const natural=v=>(hombre(v)?40:0)+(/natural|neural|online/i.test(v.name)?20:/google/i.test(v.name)?10:0)+(/^es[-_]MX/i.test(v.lang)?3:/^es[-_]US/i.test(v.lang)?2:1);
const enEspanol=()=>window.speechSynthesis?speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang)).sort((a,b)=>natural(b)-natural(a)):[];
const laVoz=()=>{const l=enEspanol();return l.find(v=>v.voiceURI===vozElegida())||l[0]||null};
console.assert(natural({name:'Microsoft Jorge Online (Natural)',lang:'es-MX'})>natural({name:'Microsoft Dalia Online (Natural)',lang:'es-MX'}),'prefiere voz de hombre');
let entrada=0; // la voz espera a que suene el pitido
function di(texto,prio){
  const u=new SpeechSynthesisUtterance(texto);u.voice=laVoz();u.lang=u.voice?u.voice.lang:'es-MX';[u.rate,u.pitch]=EUFORIA[prio];
  if(!hombre(u.voice))u.pitch*=.75; // sin voz de hombre instalada: se baja el tono
  u.volume=Math.min(1,voz.value*$('volumen').value*4); // 1 es el tope del navegador
  speechSynthesis.cancel();clearTimeout(entrada);
  if(son)son.altavoz(prio>=2);
  entrada=setTimeout(()=>speechSynthesis.speak(u),son?330:0);
}
if(window.speechSynthesis){
  const lista=crea('select',{id:'voz_nombre'}),probar=crea('button',{type:'button',className:'sec',textContent:'Probar voz'});
  const llena=()=>{lista.replaceChildren(crea('option',{value:'',textContent:'Automática'}),...enEspanol().map(v=>crea('option',{value:v.voiceURI,textContent:v.name+' ('+v.lang+')'})));lista.value=vozElegida();if(lista.selectedIndex<0)lista.value=''};
  llena();speechSynthesis.addEventListener('voiceschanged',llena);
  lista.onchange=()=>{try{localStorage.setItem('voz_nombre',lista.value)}catch(e){}};probar.onclick=()=>{sonido();di('¡Arranca la carrera! ¡Qué salida!',2)};
  voz.parentNode.after(crea('label',{},'Voz del comentarista ',lista),probar);
}
const calla=()=>{if(!hasta)return;hasta=0;clearTimeout(reloj);clearTimeout(entrada);if(window.speechSynthesis)speechSynthesis.cancel();if(son)son.agacha(false)};
window.comenta=(clave,j,datos={})=>{
  const[prio,lista]=FRASES[clave],ahora=performance.now();
  if(!+voz.value||!+$('volumen').value||!puede(prio,ahora))return false;
  const van=ultima[clave]||(ultima[clave]=[]);let k=Math.floor(Math.random()*lista.length);while(van.includes(k))k=(k+1)%lista.length;van.push(k);if(van.length>4)van.shift();
  const nombre=j!==undefined&&nJug>1?nombreDe(J[j].a):'nuestro piloto',texto=lista[k].replaceAll('{n}',datos.n||nombre).replaceAll('{r}',datos.r).replaceAll('{x}',datos.x).replace(/^([¡¿]?)(.)/,(m,a,b)=>a+b.toUpperCase()),dura=900+texto.length*60;
  // en pantalla dividida, lo general se lee en todas
  for(const p of datos.todos?J.slice(0,nJug):[J[j||0]])if(fase==='carrera'&&p&&!(p.msgT>0)){p.msg=texto;p.msgT=2.2}
  hasta=ahora+dura;actual=prio;
  if(window.speechSynthesis)di(texto,prio);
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
