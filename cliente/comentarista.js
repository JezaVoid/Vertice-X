// Comentarista: narra la carrera con la voz del navegador. Una frase a la vez, con prioridad y pausa; lo que llega tarde se descarta.
(function(){
// prioridad y frases; {n} es quien hizo la jugada
const FRASES={
  salida:[3,['¡Se apagan las luces y arrancan!','¡Comienza la carrera!','¡Allá van todos!','¡Salida limpia, empieza la pelea!']],
  lluvia:[3,['¡Arrancan bajo la lluvia!','¡Salida con la pista mojada, cuidado!','¡Llueve y ya están corriendo!']],
  rebase:[1,['¡{n} adelanta!','¡{n} gana una posición!','¡{n} se cuela por dentro!','¡{n} sigue subiendo!']],
  lider:[2,['¡{n} toma la punta!','¡{n} es el nuevo líder!','¡{n} se pone al frente!']],
  choque:[2,['¡{n} se lleva un golpe fuerte!','¡{n} acaba de chocar!','¡{n} recibe un impacto tremendo!']],
  drs:[0,['¡{n} abre el DRS!','¡{n} va a fondo en la recta!','¡{n} despliega el ala!']],
  rapida:[2,['¡{n} marca la vuelta rápida!','¡{n} vuela, mejor vuelta de la carrera!','¡{n} rompe el cronómetro!']],
  ultima:[3,['¡Última vuelta!','¡Queda una vuelta, todo se decide!','¡Empieza la vuelta final!']],
  gana:[4,['¡{n} gana la carrera!','¡{n} cruza primero la meta!','¡{n} se lleva la victoria!']],
  llega:[3,['¡{n} cruza la meta!','¡{n} termina la carrera!','¡{n} ve la bandera a cuadros!']]
};
const voz=$('vol_voz');voz.parentNode.firstChild.textContent='Comentarista (0 = apagado) ';
let hasta=0,actual=0,reloj=0;const ultima={};
// ¿puede hablar ahora? Interrumpe solo algo más importante; entre frases deja 3 s salvo lo importante
const puede=(prio,ahora)=>ahora<hasta?prio>actual:prio>=3||ahora-hasta>3000;
console.assert(puede(0,1e9)&&FRASES.gana[0]>FRASES.rebase[0],'el comentarista respeta prioridades');
const calla=()=>{if(!hasta)return;hasta=0;clearTimeout(reloj);if(window.speechSynthesis)speechSynthesis.cancel();if(son)son.agacha(false)};
window.comenta=(clave,j)=>{
  const[prio,lista]=FRASES[clave],ahora=performance.now();
  if(!+voz.value||!+$('volumen').value||!puede(prio,ahora))return false;
  let k=Math.floor(Math.random()*lista.length);if(k===ultima[clave])k=(k+1)%lista.length;ultima[clave]=k;
  const nombre=j!==undefined&&nJug>1?nombreDe(J[j].a):'Nuestro piloto',texto=lista[k].replace('{n}',nombre),dura=900+texto.length*65;
  const p=J[j||0];if(fase==='carrera'&&p&&!(p.msgT>0)){p.msg=texto;p.msgT=2.2}
  hasta=ahora+dura;actual=prio;
  if(window.speechSynthesis){
    const u=new SpeechSynthesisUtterance(texto),voces=speechSynthesis.getVoices();
    u.voice=voces.find(v=>/^es[-_](MX|US)/i.test(v.lang))||voces.find(v=>/^es/i.test(v.lang))||null;
    u.lang=u.voice?u.voice.lang:'es-MX';u.rate=1.15;u.pitch=1.05;u.volume=Math.min(.7,voz.value*$('volumen').value*.8);
    speechSynthesis.cancel();speechSynthesis.speak(u);
  }
  if(son)son.agacha(true);clearTimeout(reloj);reloj=setTimeout(()=>{if(son)son.agacha(false)},dura);
  return true;
};

let jug=[],antes='',vr=Infinity,ultimaDicha=false;
setInterval(()=>{
  const corre=fase==='carrera';
  const pausa=!!(window.enPausa&&enPausa());
  if(pausa||!(corre||fase==='luces'||fase==='fin'))calla();
  if(pausa)return;
  const llega=(a,i,e)=>{if(a.fin===null||e.fin!==null)return;e.fin=a.fin;comenta(autos.some(o=>o!==a&&o.fin!==null&&o.fin<a.fin)?'llega':'gana',i)};
  // al terminar, la carrera pasa a 'fin' en el mismo cuadro en que se cruza la meta
  if(!corre){if(fase==='fin')jug.forEach((e,i)=>{if(i<nJug)llega(J[i].a,i,e)});else{jug=[];vr=Infinity;ultimaDicha=false}antes=fase;return}
  if(antes==='luces')comenta(S3.lluvia?'lluvia':'salida');
  antes=fase;
  for(let i=0;i<nJug;i++){
    const a=J[i].a,puesto=1+autos.filter(o=>o!==a&&!o.ausente&&prog(o)>prog(a)).length;
    const e=jug[i]||(jug[i]={dicho:puesto,cand:puesto,desde:T,dano:a.dano,recta:false,fin:a.fin,drs:-99,rebase:-99});
    llega(a,i,e);
    if(a.fin===null){
      if(a.n===total-1&&!ultimaDicha)ultimaDicha=comenta('ultima');
      if(a.dano-e.dano>.08)comenta('choque',i);
      // el puesto debe sostenerse casi un segundo, para no narrar dos autos a la par
      if(puesto!==e.cand){e.cand=puesto;e.desde=T}
      else if(puesto!==e.dicho&&T-e.desde>.8){
        if(puesto<e.dicho&&T>6&&T-e.rebase>6&&comenta(puesto===1?'lider':'rebase',i))e.rebase=T;
        e.dicho=puesto}
      if(a.recta&&!e.recta&&T-e.drs>30&&comenta('drs',i))e.drs=T;
    }
    e.dano=a.dano;e.recta=!!a.recta;
    if(a.mejor&&a.mejor<vr-.001&&vr<Infinity&&a.fin===null)comenta('rapida',i);
  }
  for(const a of autos)if(!a.ausente&&a.mejor&&a.mejor<vr)vr=a.mejor;
},200);
})();
