// Pruebas sin gráficos. Uso: npm i --no-save three@0.128.0  y luego  node pruebas.js
const THREE=require('three'),{crearCarrera}=require('./sim/reglas.js');
let fallos=0;const comprueba=(ok,q)=>{console.log((ok?'  bien  ':'  FALLA ')+q);if(!ok)fallos++};
const azar=()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647};
const nueva=(pista,humano)=>crearCarrera({THREE,pista,azar:azar(),parrilla:[1,2,0,3,4,5],
  pilotos:[{humano},...[1.04,.92,.98,1,.95].map((estilo,n)=>({estilo,carril:n%2?3:-3}))]});
const DT=1/60;

// carreras completas entre los pilotos del juego
for(let pista=0;pista<15;pista++){
  const S=nueva(pista,false);S.largar(3,1);let golpes=0,pases=0,orden=null,nan=false;
  for(let n=1;n<=60*420&&!S.autos.every(a=>a.fin!==null);n++){
    S.avanza(DT);
    golpes+=S.eventos.filter(e=>e.tipo==='golpe'&&e.f>12).length;S.eventos.length=0;
    if(S.autos.some(a=>!Number.isFinite(a.p.x+a.p.z+a.v)))nan=true;
    if(n%60===0&&n>900){const o=[...S.autos].sort((a,b)=>S.prog(b)-S.prog(a));if(orden)pases+=o.filter((a,i)=>orden.indexOf(a)>i).length;orden=o}
  }
  const t=S.autos.map(a=>a.fin).filter(x=>x!==null),mejor=Math.min(...S.autos.map(a=>a.mejor));
  console.log(`pista ${pista} | terminan ${t.length}/6 | mejor vuelta ${mejor.toFixed(1)} s | golpes fuertes ${golpes} | adelantamientos ${pases} | daño máx ${Math.round(Math.max(...S.autos.map(a=>a.dano))*100)}%`);
  comprueba(t.length===6&&!nan,'todos terminan sin errores de cálculo');
}

// parrilla completa de 10: sin autos encimados y todos llegan en las 15 pistas
{const{N_AUTOS,ESTILOS}=require('./sim/reglas.js'),mal=[];
  for(let p=0;p<15;p++){const S=crearCarrera({THREE,pista:p,azar:azar(),pilotos:Array.from({length:N_AUTOS},(x,i)=>({estilo:ESTILOS[i],carril:i%2?3:-3}))});
    const juntos=S.autos.some(a=>S.autos.some(b=>a!==b&&a.p.distanceTo(b.p)<5));S.largar(1,1);
    for(let n=0;n<60*300&&!S.autos.every(a=>a.fin!==null);n++){S.avanza(DT);S.eventos.length=0}
    if(N_AUTOS!==10||juntos||!S.autos.every(a=>a.fin!==null))mal.push(p)}
  comprueba(!mal.length,'10 autos salen sin encimarse y todos llegan ('+(mal.join()||'15 pistas')+')')}

// rivales que se adaptan: ajuste pequeño, con tope y sin historial no cambia nada
{const{factorRitmo}=require('./sim/ia.js');
  comprueba(factorRitmo([])===1&&factorRitmo(null)===1&&factorRitmo([1,1,1])===1.025&&factorRitmo([-9])===.975&&factorRitmo([1,-1])===1,'el ajuste de rivales tiene tope de 2.5 %')}

// lluvia: cuesta más frenar y los rivales terminan igual
{const frena=ll=>{const S=nueva(0,true),a=S.autos[0];S.lluvia=ll;S.largar(3,1);for(let n=0;n<60*9;n++)S.avanza(DT,[{s:0,a:1,f:0,manual:true}]);const v=a.v;let n=0;while(a.v>v-20&&n<600){S.avanza(DT,[{s:0,a:0,f:1,manual:true}]);n++}return n};
  comprueba(frena(true)>frena(false),'con lluvia se frena en más tiempo');
  for(const p of [0,8]){const S=nueva(p,false);S.lluvia=true;S.largar(3,1);for(let n=0;n<60*520&&!S.autos.every(a=>a.fin!==null);n++){S.avanza(DT);S.eventos.length=0}
    comprueba(S.autos.every(a=>a.fin!==null),'con lluvia todos terminan (pista '+p+')')}}

// dificultad: cada nivel termina claramente antes que el anterior
for(const p of [0,5,8]){const [f,n,d]=[0,1,2].map(nivel=>{const S=nueva(p,false);S.largar(3,nivel);for(let k=0;k<60*600&&!S.autos.every(a=>a.fin!==null);k++){S.avanza(DT);S.eventos.length=0}
  return S.autos.every(a=>a.fin!==null)?S.autos.reduce((t,a)=>t+a.fin,0)/6:NaN});
  console.log(`  pista ${p}: fácil ${f.toFixed(1)} s, normal ${n.toFixed(1)} s, difícil ${d.toFixed(1)} s`);
  comprueba(f>n*1.03&&n>d*1.01,'las tres dificultades se distinguen (pista '+p+')')}

// reglas
console.log('reglas');
{const S=nueva(0,true),yo=S.autos[0],pasos=(seg,m)=>{for(let n=0;n<seg*60;n++)S.avanza(DT,[m])};
  S.largar(3,1);pasos(2,{s:0,a:1,f:0,manual:true});
  comprueba(yo.castigo===5&&yo.sanciones.length===1,'salida en falso suma 5 s una sola vez');
  pasos(6,{s:0,a:0,f:1,manual:true});
  S.avanza(DT,[{s:0,a:0,f:1,volver:true}]);
  comprueba(yo.castigo===8,'volver a la pista suma 3 s');
  S.autos.slice(1).forEach((a,n)=>a.p.set(5000+n*40,0,5000));
  const poner=(i,d)=>{yo.i=i;yo.p.copy(S.pts[i]);yo.vx=yo.vz=yo.v=0;yo.dano=d;yo.roto=true};
  poner(Math.round(S.N/2),.8);pasos(5,{s:0,a:0,f:1});
  comprueba(yo.dano===.8,'lejos de la meta no se repara');
  poner(0,.8);pasos(5,{s:0,a:0,f:1});
  comprueba(yo.dano===0&&!yo.roto,'detenido en la meta se repara');
  S.alinear();comprueba(yo.castigo===0&&yo.sanciones.length===0,'una carrera nueva empieza sin sanciones');
}
// en línea: sala privada, mandos, expulsión, desconexión y fin de carrera
{console.log('en línea');let t=0;const{crearSalas}=require('./lib/salas.js'),R=crearSalas({ahora:()=>t});
  const jugador=()=>{const j={m:[]};j.c=R.conecta(o=>j.m.push(o));j.ultimo=tipo=>[...j.m].reverse().find(x=>x.t===tipo);return j};
  const corre=seg=>{for(let n=0;n<seg*60;n++){t+=1000/60;R.tic()}};
  const a=jugador(),b=jugador(),c=jugador();
  a.c.recibe({t:'crear',perfil:{nombre:'Ana<b>',auto:[1,2]}});const code=a.ultimo('sala').code;
  b.c.recibe({t:'unir',code:code.toLowerCase(),perfil:{nombre:'Beto'}});c.c.recibe({t:'unir',code,perfil:{}});
  comprueba(code.length===6&&a.ultimo('sala').jugadores.filter(Boolean).length===3&&a.ultimo('sala').jugadores[0].nombre==='Anab','entran con el código y el alias se limpia');
  b.c.recibe({t:'cfg',cfg:{vueltas:9}});comprueba(a.ultimo('sala').cfg.vueltas===3,'solo el anfitrión cambia la carrera');
  a.c.recibe({t:'sacar',i:2});comprueba(c.ultimo('cerrada')&&!a.ultimo('sala').jugadores[2],'el anfitrión puede sacar a alguien');
  a.c.recibe({t:'empezar'});comprueba(!a.ultimo('salida'),'no empieza sin que todos estén listos');
  a.c.recibe({t:'cfg',cfg:{vueltas:1}});for(const j of [a,b])j.c.recibe({t:'estado',listo:true,cargado:0});a.c.recibe({t:'empezar'});
  comprueba(a.ultimo('salida')&&b.ultimo('salida').apaga===a.ultimo('salida').apaga,'los dos reciben la misma salida');
  corre(8);for(let n=0;n<60*5;n++){a.c.recibe({t:'mando',n,a:99,manual:true});corre(1/60)}
  const f=a.ultimo('foto');comprueba(f.fase==='carrera'&&f.autos[0][6]===0&&Math.hypot(f.autos[0][3],f.autos[0][4])>20&&f.ack>200,'el servidor mueve el auto con los mandos recibidos');
  const token=b.ultimo('sala').token;b.c.cierra();corre(10);
  const b2=jugador();b2.c.recibe({t:'volver',code,token});comprueba(b2.ultimo('sala')&&b2.ultimo('sala').yo===1&&b2.ultimo('salida').regreso,'vuelve a su lugar antes de 30 s');
  comprueba(b2.ultimo('salida').tiempo&&JSON.stringify(a.ultimo('salida').tiempo)===JSON.stringify(b2.ultimo('salida').tiempo),'todos en la sala tienen el mismo clima y hora');
  b2.c.cierra();corre(31);comprueba(a.ultimo('sala').jugadores[1].retirado,'si no vuelve queda retirado y la carrera sigue');
  a.c.recibe({t:'salir'});comprueba(!R.salas.size,'si sale el anfitrión se cierra la sala')}
{console.log('sala de 10');const{crearSalas}=require('./lib/salas.js'),R=crearSalas({ahora:()=>0});
  const j=()=>{const x={m:[]};x.c=R.conecta(o=>x.m.push(o));x.ultimo=t=>[...x.m].reverse().find(y=>y.t===t);return x},jefe=j();
  jefe.c.recibe({t:'crear',perfil:{nombre:'Ana',pil:[999,3]}});const code=jefe.ultimo('sala').code,otros=Array.from({length:10},j);
  for(const x of otros)x.c.recibe({t:'unir',code,perfil:{nombre:'Ana'}});
  const lista=jefe.ultimo('sala').jugadores;
  comprueba(lista.filter(Boolean).length===10&&otros[9].ultimo('error'),'caben 10 y el número 11 no entra');
  comprueba(new Set(lista.map(x=>x.nombre.toLowerCase())).size===10&&lista[0].pil[0]===120,'alias distintos y piloto recortado');
  jefe.c.recibe({t:'sacar',i:9});comprueba(!jefe.ultimo('sala').jugadores[9],'se puede sacar al décimo')}

// datos del celular: nada se recorta de más y lo absurdo sí se limita
{console.log('celular');require('./cliente/recorta.js');
  const pil=Array.from({length:27},(_,n)=>n===25?99:n%5),est=Array.from({length:28},(_,n)=>n===24?0x1000000:n===27?100:n%3);
  const x=recorta({mo:33,pil,est,al:'Ana<b>'});
  comprueba(JSON.stringify(x.pil)===JSON.stringify(pil)&&JSON.stringify(x.est)===JSON.stringify(est),'piloto, color libre y número llegan completos');
  comprueba(recorta({s:9,mo:1,est:[1e12]}).est[0]===0x1000000&&recorta({s:9}).s===1&&x.al==='Anab','los valores fuera de rango se limitan')}

console.log(fallos?`${fallos} pruebas fallaron`:'todas las pruebas pasaron');process.exitCode=fallos?1:0;

// aspecto de los rivales: distintos de los jugadores y entre sí
{const M=require('./sim/ia.js'),assert=require('assert'),base=['#e63946','#1d4ed8','#f77f00','#7b2cbf','#06a77d','#eeeeee','#ffd60a','#2b2f36','#ff4fa3','#38bdf8'];
 const usados=['#1d4ed8','#e63946','#84cc16','#eeeeee'],c=M.coloresRivales(base,usados).slice(4);
 assert.strictEqual(new Set(c).size,6);assert(c.every(x=>!usados.includes(x)));
 const m=M.modelosRivales([3,10],true);assert.strictEqual(new Set(m).size,10);assert(!m.includes(3)&&!m.includes(10));
 assert.strictEqual(new Set(M.PERFILES.slice(1)).size,9);
 console.log('ok aspecto y especialidad de los rivales')}

// clima y hora: 2000 sorteos salen cerca de sus porcentajes
{const M=require('./sim/reglas.js'),assert=require('assert');let s=12345;const azar=()=>(s=(s*16807)%2147483647)/2147483647,cuenta={clima:{},hora:{}},N=2000;
 for(let i=0;i<N;i++){const t=M.sorteaTiempo(azar);for(const g in t)cuenta[g][t[g]]=(cuenta[g][t[g]]||0)+1}
 for(const[g,tabla]of Object.entries(M.PROB_TIEMPO)){assert.strictEqual(Object.values(tabla).reduce((a,b)=>a+b),100);
   for(const[k,p]of Object.entries(tabla))assert(Math.abs((cuenta[g][k]||0)*100/N-p)<3,g+' '+k);
   console.log('ok '+g+': '+Object.entries(tabla).map(([k,p])=>k+' '+((cuenta[g][k]||0)*100/N).toFixed(1)+'% (pedido '+p+')').join(', '))}}
