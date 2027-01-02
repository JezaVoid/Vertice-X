// Pruebas sin gráficos. Uso: npm i --no-save three@0.128.0  y luego  node pruebas.js
const THREE=require('three'),{crearCarrera}=require('./sim/reglas.js');
let fallos=0;const comprueba=(ok,q)=>{console.log((ok?'  bien  ':'  FALLA ')+q);if(!ok)fallos++};
const azar=()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647};
const nueva=(pista,humano)=>crearCarrera({THREE,pista,azar:azar(),parrilla:[1,2,0,3,4,5],
  pilotos:[{humano},...[1.04,.92,.98,1,.95].map((estilo,n)=>({estilo,carril:n%2?3:-3}))]});
const DT=1/60;

// contenedores: sin repetidos, lo mejor nunca sale, 25 como máximo y garantía de auto
{require('./cliente/tienda.js');const T=globalThis.TIENDA,r=azar(),n=x=>Math.floor(r()*x),tengo=[];let secas=0,peor=0,x;
  while((x=T.sortea('basico',tengo,secas,n))){tengo.push(x.id);secas=x.rareza==='legendaria'?0:secas+1;if(tengo.filter(i=>i[0]==='m').length<33)peor=Math.max(peor,secas)}
  comprueba(new Set(tengo).size===tengo.length&&!tengo.some(i=>T.SOLO_TIENDA.includes(i))&&tengo.length===Object.keys(T.PRECIOS).length-T.SOLO_TIENDA.length&&peor<T.GARANTIA,'contenedores: sin repetidos, lo exclusivo no sale y auto garantizado')
  comprueba(Object.keys(T.CAJAS).every(k=>{const u={alias:'Ana',compras:[]},vistas=new Set(),azar2=x=>Math.floor(r()*x);
    for(let t=0;t<12;t++){const de=T.contenido(k,u.compras,T.semillaDe(u)).flat(),p=T.sortea(k,u.compras,0,azar2,T.semillaDe(u));
      if(de.length!==25||!de.includes(p.id))return false;vistas.add(de.join());u.compras.push(p.id)}
    return vistas.size===12&&T.CAJAS[k].prob.reduce((a,b)=>a+b)===100}),'contenedores: 25 al azar en cada tirada y el premio sale de ellas')}

// carreras completas entre los pilotos del juego
for(let pista=0;pista<22;pista++){
  const S=nueva(pista,false);S.largar(3,1);let golpes=0,pases=0,orden=null,nan=false;
  for(let n=1;n<=60*420&&!S.autos.every(a=>a.fin!==null);n++){
    S.avanza(DT);
    golpes+=S.eventos.filter(e=>e.tipo==='golpe'&&e.f>12).length;S.eventos.length=0;
    if(S.autos.some(a=>!Number.isFinite(a.p.x+a.p.z+a.v)))nan=true;
    if(n%60===0&&n>900){const o=[...S.autos].sort((a,b)=>S.prog(b)-S.prog(a));if(orden)pases+=o.filter((a,i)=>orden.indexOf(a)>i).length;orden=o}
  }
  const t=S.autos.map(a=>a.fin).filter(x=>x!==null),mejor=Math.min(...S.autos.map(a=>a.mejor));
  console.log(`pista ${pista} | terminan ${t.length}/6 | mejor vuelta ${mejor.toFixed(1)} s | golpes fuertes ${golpes} | adelantamientos ${pases}`);
  comprueba(t.length===6&&!nan,'todos terminan sin errores de cálculo');
}

// parrilla completa de 8: sin autos encimados y todos llegan en todas las pistas
{const{N_AUTOS,ESTILOS}=require('./sim/reglas.js'),mal=[];
  for(let p=0;p<22;p++){const S=crearCarrera({THREE,pista:p,azar:azar(),pilotos:Array.from({length:N_AUTOS},(x,i)=>({estilo:ESTILOS[i],carril:i%2?3:-3}))});
    const juntos=S.autos.some(a=>S.autos.some(b=>a!==b&&a.p.distanceTo(b.p)<5));S.largar(1,1);
    for(let n=0;n<60*300&&!S.autos.every(a=>a.fin!==null);n++){S.avanza(DT);S.eventos.length=0}
    if(N_AUTOS!==8||juntos||!S.autos.every(a=>a.fin!==null))mal.push(p)}
  comprueba(!mal.length,'8 autos salen sin encimarse y todos llegan ('+(mal.join()||'22 pistas')+')')}


// con la salida al revés, un jugador parado al frente no puede atorar a los rivales
{const{N_AUTOS,ESTILOS}=require('./sim/reglas.js'),mal=[];
  for(const p of [0,2,5]){const S=crearCarrera({THREE,pista:p,azar:azar(),pilotos:Array.from({length:N_AUTOS},(x,i)=>({humano:i===0,estilo:ESTILOS[i],carril:i%2?3:-3}))});
    S.largar(2,1);for(let n=0;n<60*240&&!S.autos.slice(1).every(a=>a.fin!==null);n++){S.avanza(DT,[{s:0,a:0,f:0,manual:true}]);S.eventos.length=0}
    if(!S.autos.slice(1).every(a=>a.fin!==null))mal.push(p)}
  comprueba(!mal.length,'un auto parado al frente no atora a los rivales'+(mal.length?' (pistas '+mal+')':''))}

// lluvia: cuesta más frenar y los rivales terminan igual
{const frena=ll=>{const S=nueva(0,true),a=S.autos[0];S.lluvia=ll;S.largar(3,1);for(let n=0;n<60*9;n++)S.avanza(DT,[{s:0,a:1,f:0,manual:true}]);const v=a.v;let n=0;while(a.v>v-20&&n<600){S.avanza(DT,[{s:0,a:0,f:1,manual:true}]);n++}return n};
  comprueba(frena(true)>frena(false),'con lluvia se frena en más tiempo');
  for(const p of [0,8]){const S=nueva(p,false);S.lluvia=true;S.largar(3,1);for(let n=0;n<60*520&&!S.autos.every(a=>a.fin!==null);n++){S.avanza(DT);S.eventos.length=0}
    comprueba(S.autos.every(a=>a.fin!==null),'con lluvia todos terminan (pista '+p+')')}}

// nivel oculto de cada jugador y habilidad de los rivales
{const{perfilBot,repartoBots,rendimiento,nivelNuevo,promedioNivel}=require('./sim/ia.js');
  comprueba(perfilBot(0).errores>perfilBot(100).errores&&perfilBot(40).limite>perfilBot(20).limite&&perfilBot(-5).limite===perfilBot(0).limite,'la habilidad sube de forma continua y con tope');
  comprueba(nivelNuevo(undefined,100)===53&&nivelNuevo(50,0)===42&&nivelNuevo(50,60)===53&&nivelNuevo(50,null)===50,'el nivel cambia poco a poco y sin carrera no cambia');
  const g=[{humano:true},...Array.from({length:9},()=>({}))];repartoBots(g,50);
  comprueba(g[0].hab===undefined&&g.slice(1).filter(a=>a.hab>50).length===3&&g.slice(1).every(a=>Math.abs(a.hab-50)<=12),'tres rivales más rápidos y el resto parejos o más lentos');
  const campo=(vuelta,fin)=>[{humano:true,mejor:vuelta,fin,n:2,i:0,golpes:0},...[1,2,3].map(k=>({hab:50,mejor:60,fin:120+k,n:2,i:0}))],de=c=>rendimiento(c,c[0]);
  comprueba(de(campo(57,110))>60&&de(campo(66,140))<30&&de(campo(undefined,null))===null,'rápido sube, lento baja y sin vuelta no cuenta');
  comprueba(promedioNivel([])===45&&promedioNivel([20,80])===50&&promedioNivel([undefined,65])===55,'en grupo se promedia; quien no tiene nivel cuenta como medio');
}

// dificultad: cada nivel termina claramente antes que el anterior
for(const p of [2,5,8]){const [f,n,d]=[0,1,2].map(nivel=>{const S=nueva(p,false);S.largar(3,nivel);for(let k=0;k<60*600&&!S.autos.every(a=>a.fin!==null);k++){S.avanza(DT);S.eventos.length=0}
  return S.autos.every(a=>a.fin!==null)?S.autos.reduce((t,a)=>t+a.fin,0)/6:NaN});
  console.log(`  pista ${p}: fácil ${f.toFixed(1)} s, normal ${n.toFixed(1)} s, difícil ${d.toFixed(1)} s`);
  comprueba(f>n*1.03&&n>d*1.01,'las tres dificultades se distinguen (pista '+p+')')}

// ayuda por puesto: hasta 6 % más de velocidad punta
{const punta=imp=>{const S=nueva(0,true),a=S.autos[0];S.largar(3,1);S.fase='carrera';a.recta=false;let v=0;for(let n=0;n<60*40;n++){a.impulso=imp;a.i=0;a.p.copy(S.pts[0]);const d=S.dir(0);a.h=Math.atan2(d.x,d.z);const u=Math.hypot(a.vx,a.vz);a.vx=d.x*u;a.vz=d.z*u;require('./sim/fisica.js').mover(S,a,{s:0,a:1,f:0},DT);v=a.v}return v};
  const r=punta(1)/punta(0);comprueba(r>1.055&&r<1.065,'el último alcanza 6 % más ('+((r-1)*100).toFixed(1)+' %)')}

// DRS: 2.5 s de impulso, 7.5 s de espera y una ventaja moderada en la recta
{const corre=abre=>{const S=nueva(0,true),a=S.autos[0];S.largar(3,1);S.fase='carrera';const d=S.dir(0);let m=0,activo=0,otra=0,u=60;
  for(let n=0;n<60*11;n++){a.i=0;a.p.copy(S.pts[0]);a.h=Math.atan2(d.x,d.z);a.vx=d.x*u;a.vz=d.z*u;if(abre&&(n===0||n===60*5))a.recta=true;
    require('./sim/fisica.js').mover(S,a,{s:0,a:1,f:0},DT);u=a.v;if(a.recta){activo++;if(n>=60*5)otra++}if(n<60*4)m+=u*DT}
  if(abre){a.recta=true;require('./sim/fisica.js').mover(S,a,{s:0,a:1,f:0},DT)}
  return{m,activo:activo*DT,otra,listo:a.recta}};
  const con=corre(true),sin=corre(false);
  console.log(`  DRS: dura ${con.activo.toFixed(2)} s, gana ${(con.m-sin.m).toFixed(1)} m`);
  comprueba(Math.abs(con.activo-2.5)<.05&&con.otra===0&&con.listo,'el DRS dura 2.5 s, no vuelve antes de la espera y después sí');
  comprueba(con.m-sin.m>3&&con.m-sin.m<15,'la ventaja del DRS es moderada')}

// reglas
console.log('reglas');
{const S=nueva(0,true),yo=S.autos[0],pasos=(seg,m)=>{for(let n=0;n<seg*60;n++)S.avanza(DT,[m])};
  S.largar(3,1);pasos(2,{s:0,a:1,f:0,manual:true});
  comprueba(yo.castigo===5&&yo.sanciones.length===1,'salida en falso suma 5 s una sola vez');
  pasos(6,{s:0,a:0,f:1,manual:true});
  S.avanza(DT,[{s:0,a:0,f:1,volver:true}]);
  comprueba(yo.castigo===8,'volver a la pista suma 3 s');
  S.autos.slice(1).forEach((a,n)=>a.p.set(5000+n*40,0,5000));
  yo.i=Math.round(S.N/2);yo.p.copy(S.pts[yo.i]);yo.h=Math.PI/2+Math.atan2(S.dir(yo.i).x,S.dir(yo.i).z);yo.vx=Math.sin(yo.h)*30;yo.vz=Math.cos(yo.h)*30;
  pasos(3,{s:0,a:1,f:0});
  comprueba(yo.golpes>0&&!yo.dano&&!yo.desg&&!yo.rueda,'chocar no daña el auto ni gasta llantas');
  S.alinear();comprueba(yo.castigo===0&&yo.sanciones.length===0,'una carrera nueva empieza sin sanciones');
}
// en línea: sala privada, mandos, expulsión, desconexión y fin de carrera
{console.log('turbo de derrape');const F=require('./sim/fisica.js'),S=nueva(0,true),a=S.autos[0];S.largar(3,1);S.fase='carrera';
  const pon=i=>{a.i=i;a.p.copy(S.pts[i]);const d=S.dir(i);a.h=Math.atan2(d.x,d.z);a.vx=d.x*50;a.vz=d.z*50};
  const prueba=(i,n)=>{a.derT=a.turbo=0;for(let k=0;k<n;k++){pon(i);F.mover(S,a,{s:1,a:0,f:.7},DT)}pon(i);F.mover(S,a,{s:0,a:1,f:0},DT);return a.turbo};
  const giro=i=>S.dir(i).angleTo(S.dir((i+25)%S.N)),ids=[...S.pts.keys()],curva=ids.find(i=>giro(i)>.4),recta=ids.find(i=>giro(i)<.05);
  comprueba(prueba(curva,60)>0,'derrape en curva da turbo');comprueba(!(prueba(recta,60)>0),'en recta no hay turbo');comprueba(!(prueba(curva,12)>0),'un toque corto no da turbo');
  const vel=t=>{pon(recta);a.derT=0;a.turbo=t;for(let k=0;k<60;k++)F.mover(S,a,{s:0,a:1,f:0},DT);return a.v};comprueba(vel(1.2)>vel(0)+3,'el turbo empuja');}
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
  a.c.recibe({t:'cfg',cfg:{vueltas:1}});for(const j of [a,b])j.c.recibe({t:'estado',listo:true,cargado:1});a.c.recibe({t:'empezar'});
  a.c.recibe({t:'preparado'});b.c.recibe({t:'preparado'});
  comprueba(a.ultimo('salida')&&b.ultimo('salida').apaga===a.ultimo('salida').apaga,'los dos reciben la misma salida');
  corre(10);for(let n=0;n<60*5;n++){a.c.recibe({t:'mando',n,a:99,manual:true});corre(1/60)}
  const f=a.ultimo('foto');comprueba(f.fase==='carrera'&&f.autos[0][6]===0&&Math.hypot(f.autos[0][3],f.autos[0][4])>8&&f.ack>200,'el servidor mueve el auto con los mandos recibidos');
  const token=b.ultimo('sala').token;b.c.cierra();corre(10);
  const b2=jugador();b2.c.recibe({t:'volver',code,token});comprueba(b2.ultimo('sala')&&b2.ultimo('sala').yo===1&&b2.ultimo('salida').regreso,'vuelve a su lugar antes de 30 s');
  comprueba(b2.ultimo('salida').tiempo&&JSON.stringify(a.ultimo('salida').tiempo)===JSON.stringify(b2.ultimo('salida').tiempo),'todos en la sala tienen el mismo clima y hora');
  b2.c.cierra();corre(31);comprueba(a.ultimo('foto').autos[1]&&!a.ultimo('sala').jugadores[1].retirado&&a.ultimo('relevo').fuera,'si se le cae la conexión un bot sigue con su auto');
  a.c.recibe({t:'salir'});comprueba(R.salas.size===1&&[...R.salas.values()][0].anfitrion===1,'si sale el anfitrión, la sala se guarda para quien solo perdió la conexión')}
{console.log('sala de 8');const{crearSalas}=require('./lib/salas.js'),R=crearSalas({ahora:()=>0});
  const j=()=>{const x={m:[]};x.c=R.conecta(o=>x.m.push(o));x.ultimo=t=>[...x.m].reverse().find(y=>y.t===t);return x},jefe=j();
  jefe.c.recibe({t:'crear',perfil:{nombre:'Ana',pil:[999,3]}});const code=jefe.ultimo('sala').code,otros=Array.from({length:8},j);
  for(const x of otros)x.c.recibe({t:'unir',code,perfil:{nombre:'Ana'}});
  const lista=jefe.ultimo('sala').jugadores;
  comprueba(lista.filter(Boolean).length===8&&otros[7].ultimo('error'),'caben 8 y el número 9 no entra');
  comprueba(new Set(lista.map(x=>x.nombre.toLowerCase())).size===8&&lista[0].pil[0]===120,'alias distintos y piloto recortado');
  jefe.c.recibe({t:'sacar',i:7});comprueba(!jefe.ultimo('sala').jugadores[7],'se puede sacar al octavo')}

{console.log('pilas de llantas');const{mover}=require('./sim/fisica.js'),S=nueva(0,true),a=S.autos[0];
  // auto parado y paralelo a la pista, a 11.5 del centro: con pilas lo empujan hasta que su llanta toca la cara; sin pilas se queda
  const prueba=(i,s)=>{const d=S.dir(i);a.i=i;a.h=Math.atan2(d.x,d.z);a.p.copy(S.pts[i]).addScaledVector(S.lat[i],s*11.5);a.vx=a.vz=a.v=a.giro=0;mover(S,a,{s:0,a:0,f:0},DT);return Math.abs((a.p.x-S.pts[i].x)*S.lat[i].x+(a.p.z-S.pts[i].z)*S.lat[i].z)};
  const recta=k=>[...Array(13)].every((_,n)=>!S.muro[(k+n-6+S.N)%S.N]),con=S.muro.findIndex((s,i)=>s&&S.muro[(i+3)%S.N]===s&&S.muro[(i-3+S.N)%S.N]===s),sin=[...S.pts.keys()].find(recta);
  comprueba(S.pilas.length>0&&con>=0&&prueba(con,S.muro[con])<10.8,'las pilas frenan al auto por el costado');comprueba(prueba(sin,1)>11.4,'donde no hay pilas el límite sigue igual')}
{console.log('choques de costado');const{chocar}=require('./sim/fisica.js'),lado=d=>{const S=nueva(0,true),[a,b]=S.autos;S.autos.length=2;a.h=b.h=0;b.p.copy(a.p);b.p.x+=d;b.p.z+=.2;a.vx=a.vz=b.vx=b.vz=0;const x=a.p.x;chocar(S);return a.p.x!==x};
  // llantas contra llantas ya chocaban a 3.2; lo nuevo es la llanta contra la carrocería
  const desfasado=d=>{const S=nueva(0,true),[a,b]=S.autos;S.autos.length=2;a.h=b.h=0;b.p.copy(a.p);b.p.x+=d;b.p.z+=1.55;const x=a.p.x;chocar(S);return a.p.x!==x};
  comprueba(desfasado(2.7)&&!desfasado(2.95),'de costado chocan a la distancia de la carrocería y no antes');comprueba(lado(3.1)&&!lado(3.4),'llanta con llanta sigue igual')}
{console.log('choques y salida en línea');const{chocar}=require('./sim/fisica.js'),p=(x,v)=>({p:{x,z:0,distanceToSquared(o){return(this.x-o.x)**2+(this.z-o.z)**2}},vx:v,vz:0,h:0,giro:0,i:0});
  const S=nueva(0,true),[a,b]=S.autos;b.p.copy(a.p);b.p.x+=.4;const bx=b.p.x,ax=a.p.x;chocar(S,a);
  comprueba(a.p.x<ax&&b.p.x===bx&&!S.eventos.some(e=>e.tipo==='golpe'),'en línea el choque mueve solo mi auto, sin duplicar golpes');
  let t=0;const{crearSalas}=require('./lib/salas.js'),R=crearSalas({ahora:()=>t}),m=[[],[]],c=m.map(l=>R.conecta(o=>l.push(o)));
  c[0].recibe({t:'crear',perfil:{}});const code=m[0].find(o=>o.t==='sala').code;c[1].recibe({t:'unir',code,perfil:{}});
  for(const x of c)x.recibe({t:'estado',listo:true,cargado:1});c[0].recibe({t:'empezar'});
  const corre=n=>{for(let i=0;i<n;i++){t+=1000/60;R.tic()}},hay=q=>m[1].filter(o=>o.t===q).length;
  c[0].recibe({t:'preparado'});corre(30);comprueba(!hay('foto')&&!hay('semaforo'),'espera a quien sigue cargando');
  c[1].recibe({t:'preparado'});corre(30);comprueba(hay('semaforo')===1&&hay('foto')>=14,'con todos cargados sale, a 30 fotos por segundo');
  for(const x of c)x.recibe({t:'salir'})}
{console.log('nombres de pistas');const f=require('fs'),c=f.readFileSync('sim/circuitos.js','utf8'),amb=f.readFileSync('cliente/ambiente.js','utf8'),
  n=[...c.matchAll(/nombre:'([^']+)'/g)].map(m=>m[1]),viejos=[...amb.matchAll(/^ '([^']+)':\{icono/gm)].map(m=>m[1]);
  comprueba(viejos.length>=10&&viejos.every(x=>n.includes(x)),'cada ambiente corresponde a una pista con ese nombre')}
{console.log('relevo y anfitrión');let t=0;const{crearSalas}=require('./lib/salas.js'),R=crearSalas({ahora:()=>t}),m=[[],[],[]],c=m.map(l=>R.conecta(o=>l.push(o)));
  const ult=(i,q)=>[...m[i]].reverse().find(o=>o.t===q),corre=s=>{for(let i=0;i<s*60;i++){t+=1000/60;R.tic()}};
  c[0].recibe({t:'crear',perfil:{nombre:'Ana'}});const code=ult(0,'sala').code;c[1].recibe({t:'unir',code,perfil:{nombre:'Beto'}});const pase=ult(1,'sala').token;
  for(const x of c.slice(0,2))x.recibe({t:'estado',listo:true,cargado:1});c[0].recibe({t:'empezar'});c[0].recibe({t:'preparado'});c[1].recibe({t:'preparado'});corre(9);
  const va=()=>Math.hypot(ult(0,'foto').autos[1][3],ult(0,'foto').autos[1][4]);
  c[1].recibe({t:'pausa',v:true});corre(3);comprueba(va()>10&&!ult(0,'relevo'),'en pausa su auto sigue corriendo, sin aviso');
  c[1].recibe({t:'salir'});corre(2);comprueba(va()>10&&ult(0,'relevo').fuera,'al salirse, un bot sigue desde el mismo lugar');
  c[2].recibe({t:'unir',code,perfil:{},token:pase});corre(.5);comprueba(ult(2,'salida').regreso&&ult(2,'sala').yo===1&&!ult(0,'relevo').fuera,'al volver recupera su auto');
  c[0].recibe({t:'salir'});corre(1);comprueba(R.salas.size===1&&ult(2,'sala').anfitrion===1,'si sale el anfitrión, pasa a otro y la sala sigue');
  c[2].recibe({t:'salir'});comprueba(!R.salas.size,'sin nadie, la sala se cierra')}
{console.log('celular apagado y tabla de la noche');let t=0;const{crearSalas}=require('./lib/salas.js'),R=crearSalas({ahora:()=>t}),m=[[],[],[]],c=m.map(l=>R.conecta(o=>l.push(o)));
  const ult=(i,q)=>[...m[i]].reverse().find(o=>o.t===q),corre=s=>{for(let i=0;i<s*60;i++){t+=1000/60;R.tic()}};
  c[0].recibe({t:'crear',perfil:{nombre:'Ana'}});const code=ult(0,'sala').code;c[1].recibe({t:'unir',code,perfil:{nombre:'Beto'}});const pase=ult(1,'sala').token;
  const carrera=()=>{for(const x of c.slice(0,2))x.recibe({t:'estado',listo:true,cargado:1});c[0].recibe({t:'empezar'});c[0].recibe({t:'preparado'});c[1].recibe({t:'preparado'});corre(9)};
  carrera();c[1].recibe({t:'celular',v:false});corre(3);
  const va=()=>Math.hypot(ult(0,'foto').autos[1][3],ult(0,'foto').autos[1][4]);
  comprueba(va()>10&&ult(0,'relevo').cel&&ult(1,'relevo').fuera,'sin celular conduce un bot y se avisa');
  c[1].recibe({t:'celular',v:true});corre(.5);comprueba(!ult(0,'relevo').fuera&&ult(0,'relevo').cel,'al volver el celular se avisa');
  const acaba=()=>{for(let i=0;i<900&&ult(0,'sala').estado!=='sala';i++)corre(1)};acaba();corre(2);
  const uno=ult(0,'sala').tabla,de=n=>ult(0,'sala').tabla.find(x=>x.nombre===n).pts;
  comprueba(uno.length===2&&uno.every(x=>x.pts>0)&&JSON.stringify(uno)===JSON.stringify(ult(1,'sala').tabla),'la tabla suma y es igual para los dos');
  const beto=de('Beto');carrera();c[1].recibe({t:'salir'});acaba();corre(2);
  comprueba(de('Beto')===beto,'el retirado no suma, pero conserva sus puntos');
  c[2].recibe({t:'unir',code,perfil:{nombre:'Beto'},token:pase});comprueba(ult(2,'sala').tabla.find(x=>x.nombre==='Beto').k===ult(2,'sala').yo&&de('Beto')===beto,'al volver a entrar recupera sus puntos')}
{console.log('votación del circuito');let t=0;const{crearSalas,gana}=require('./lib/salas.js'),R=crearSalas({ahora:()=>t});
  comprueba(gana([2,5,5],()=>0)===5,'gana el más votado');
  comprueba(gana([3,7],n=>n-1)===7&&gana([3,7],()=>0)===3,'el empate se sortea');
  comprueba(gana([4,null,null],n=>n-1)===4,'quien no vota se suma a lo ya votado');
  comprueba(gana([null,null],n=>n-1)===21,'sin votos sale cualquiera');
  const nuevo=()=>{const m=[];const c=R.conecta(o=>m.push(o));return{c,ultimo:q=>[...m].reverse().find(o=>o.t===q)}};
  const a=nuevo(),b=nuevo();a.c.recibe({t:'crear',pista:1,perfil:{}});const code=a.ultimo('sala').code;b.c.recibe({t:'unir',code,perfil:{}});
  a.c.recibe({t:'estado',listo:true,cargado:1});R.tic();comprueba(!a.ultimo('sala').voto,'no se vota hasta que todos estén listos');
  b.c.recibe({t:'estado',listo:true,cargado:1});R.tic();comprueba(a.ultimo('sala').voto.ms===30000,'con todos listos empieza la votación de 30 s');
  a.c.recibe({t:'voto',i:2});a.c.recibe({t:'voto',i:6});t=29000;R.tic();comprueba(a.ultimo('sala').voto,'espera a quien falta hasta el límite');
  t=30001;R.tic();const s=a.ultimo('sala');comprueba(!s.voto&&s.elegido===6&&s.cfg.pista===6&&s.calibrando,'al vencer el tiempo gana el voto cambiado y sigue la calibración');
  a.c.recibe({t:'cancelar'});R.tic();comprueba(!a.ultimo('sala').voto&&!a.ultimo('sala').calibrando,'al cancelar no se vuelve a votar solo');
  t=40000;for(const x of [a,b])x.c.recibe({t:'estado',listo:true,cargado:6});R.tic();a.c.recibe({t:'voto',i:1});b.c.recibe({t:'voto',i:1});R.tic();
  comprueba(a.ultimo('sala').elegido===1,'si todos votan termina antes');
  a.c.recibe({t:'cancelar'});t=50000;for(const x of [a,b])x.c.recibe({t:'estado',listo:true,cargado:1});R.tic();a.c.recibe({t:'voto',i:9});b.c.recibe({t:'salir'});R.tic();
  comprueba(a.ultimo('sala').elegido===9,'si alguien sale durante la votación se sigue sin él')}
{console.log('calibración en línea');const{crearSalas}=require('./lib/salas.js'),R=crearSalas({ahora:()=>0});
  const j=()=>{const x={m:[]};x.c=R.conecta(o=>x.m.push(o));x.ultimo=t=>[...x.m].reverse().find(y=>y.t===t);return x},a=j(),b=j(),c=j();
  a.c.recibe({t:'crear',perfil:{}});const code=a.ultimo('sala').code;b.c.recibe({t:'unir',code,perfil:{}});
  const listos=()=>{for(const x of [a,b])x.c.recibe({t:'estado',listo:true,cargado:1})};listos();
  a.c.recibe({t:'empezar',calibra:true});c.c.recibe({t:'unir',code,perfil:{}});
  comprueba(a.ultimo('sala').calibrando&&!a.ultimo('salida')&&c.ultimo('error'),'al empezar primero se calibra y ya no entra nadie');
  a.c.recibe({t:'calibrado'});comprueba(!a.ultimo('salida'),'espera a quien falta');
  b.c.recibe({t:'empezar',ya:true});comprueba(!a.ultimo('salida'),'un invitado no puede forzar la salida');
  a.c.recibe({t:'cancelar'});comprueba(!a.ultimo('sala').calibrando,'el anfitrión puede cancelar');
  listos();a.c.recibe({t:'empezar',calibra:true});a.c.recibe({t:'calibrado'});b.c.recibe({t:'calibrado'});comprueba(b.ultimo('salida'),'con todos calibrados arranca');a.c.recibe({t:'salir'});
  const d=j(),e=j();d.c.recibe({t:'crear',perfil:{}});const k=d.ultimo('sala').code;e.c.recibe({t:'unir',code:k,perfil:{}});
  for(const x of [d,e])x.c.recibe({t:'estado',listo:true,cargado:1});d.c.recibe({t:'empezar',calibra:true});d.c.recibe({t:'sacar',i:1});
  comprueba(!d.ultimo('salida'),'sacar al que falta no salta mi calibración');d.c.recibe({t:'calibrado'});comprueba(d.ultimo('salida'),'sin él, arranca al calibrar')}

// datos del celular: nada se recorta de más y lo absurdo sí se limita
{console.log('celular');require('./cliente/recorta.js');
  const pil=Array.from({length:27},(_,n)=>n===25?99:n%5),est=Array.from({length:28},(_,n)=>n===24?0x1000000:n===27?100:n%3);
  const x=recorta({mo:33,pil,est,al:'Ana<b>'});
  comprueba(JSON.stringify(x.pil)===JSON.stringify(pil)&&JSON.stringify(x.est)===JSON.stringify(est),'piloto, color libre y número llegan completos');
  comprueba(recorta({s:9,mo:1,est:[1e12]}).est[0]===0x1000000&&recorta({s:9}).s===1&&x.al==='Anab','los valores fuera de rango se limitan');
  const y=recorta({g:5e12,gv:1e9});comprueba(y.g===1e9&&y.gv===0xffffff&&recorta({}).g===undefined,'toques del Garaje limitados')}

(async()=>{
{console.log('emparejamiento, torneo y rangos');
  const{crearSalas}=require('./lib/salas.js'),{creaRangos,cambio}=require('./lib/rangos.js'),{atiende}=require('./lib/cuentas.js');
  const datos={},almacen={async leer(k){return datos[k]?JSON.parse(datos[k]):null},async borrar(k){delete datos[k]},
    async escribir(k,valor,marca){const c=datos[k]&&JSON.parse(datos[k]);if(marca===null?c:!c||c.marca!==marca)return false;datos[k]=JSON.stringify({valor,marca:(marca||0)+1});return true}};
  let dia=new Date('2026-12-20');const rangos=creaRangos(almacen,()=>dia);
  const cuenta=async alias=>(await atiende(almacen,'registro',{alias,pin:'123456'})).cuerpo.token;
  let t=0;const R=crearSalas({ahora:()=>t,rangos});
  const nuevo=()=>{const j={m:[]};j.c=R.conecta(o=>j.m.push(JSON.parse(JSON.stringify(o))));j.ult=q=>[...j.m].reverse().find(o=>o.t===q);j.n=q=>j.m.filter(o=>o.t===q).length;return j};
  const micro=()=>new Promise(r=>setImmediate(r));
  const corre=s=>{for(let i=0;i<s*60;i++){t+=1000/60;R.tic()}};
  // corre hasta que pase algo, contestando como lo haría el navegador (cargar y ver la entrada)
  const hasta=(f,js,max=600)=>{for(let s=0;s<max;s++){if(f())return true;for(const j of js){const e=j.ult('sala');if(e&&e.emp&&e.emp.fase==='carga')j.c.recibe({t:'estado',cargado:e.cfg.pista});if(e&&e.calibrando)j.c.recibe({t:'calibrado'});if(e&&e.estado==='carrera'){j.c.recibe({t:'preparado'});j.c.recibe({t:'mando',n:s,a:0})}}corre(1)}return false};

  const solo=nuevo();solo.c.recibe({t:'buscar',modo:'casual',perfil:{nombre:'Solo'}});corre(20);
  comprueba(solo.ult('sala').emp.fase==='buscando','antes de 30 s sigue buscando');
  {const otro=nuevo();otro.c.recibe({t:'buscar',modo:'casual',perfil:{nombre:'Otro'}});const v=solo.ult('sala');
    comprueba(v.jugadores.filter(Boolean).length===1&&v.jugadores[v.yo].nombre==='Solo'&&!v.nombres&&v.emp.ms===0&&!v.emp.tabla.length,'casual: al buscar no viaja cuántos hay, quiénes ni cuánto falta');otro.c.recibe({t:'salir'})}
  corre(75);comprueba(solo.ult('sala').emp.fase!=='buscando','casual: la búsqueda nunca pasa de 90 s');
  comprueba(hasta(()=>solo.n('salida'),[solo])&&solo.ult('salida').vueltas===3&&!solo.ult('salida').clasif,'casual: se llena con bots, 3 vueltas sin clasificación');
  comprueba(hasta(()=>solo.n('fin'),[solo])&&solo.ult('sala').emp.fase==='fin'&&solo.ult('fin').orden.length===8&&!solo.n('rango'),'casual: una carrera de 8 y sin rango');
  solo.c.recibe({t:'salir'});corre(1);comprueba(!R.salas.size,'al salir se cierra la sala');

  const lento=nuevo();lento.c.recibe({t:'buscar',modo:'casual',perfil:{nombre:'Lento'}});
  for(let n=0;n<600&&!lento.ult('sala').calibrando;n++){const e=lento.ult('sala');if(e.emp.fase==='carga')lento.c.recibe({t:'estado',cargado:e.cfg.pista});corre(1)}
  corre(50);comprueba(lento.ult('sala').calibrando&&!lento.n('salida'),'casual: la salida espera a que calibre el volante');
  corre(15);comprueba(lento.n('salida')===1,'casual: si no calibra, a los 60 s se corre igual');
  lento.c.recibe({t:'salir'});corre(1);

  const ta=await cuenta('Ana'),tb=await cuenta('Beto'),a=nuevo(),b=nuevo(),g=nuevo();
  g.c.recibe({t:'buscar',modo:'compe',perfil:{}});await micro();await micro();
  comprueba(g.ult('error')&&!R.salas.size,'sin cuenta no hay competitivo');
  a.c.recibe({t:'buscar',modo:'compe',alias:'Ana',token:ta,perfil:{}});await new Promise(r=>setTimeout(r,50));
  b.c.recibe({t:'buscar',modo:'compe',alias:'Beto',token:tb,perfil:{}});await new Promise(r=>setTimeout(r,50));
  const k=a.ult('sala').yo,kb=b.ult('sala').yo;
  comprueba(R.salas.size===1&&k!==kb,'dos jugadores quedan en la misma carrera');
  comprueba(hasta(()=>a.n('salida'),[a,b])&&a.ult('salida').clasif&&a.ult('salida').vueltas===1,'antes del primer mapa hay una vuelta de clasificación');
  comprueba(hasta(()=>a.n('clasif'),[a,b]),'la clasificación termina aunque alguien no llegue');
  const parrilla=a.ult('clasif').orden.map(o=>o.i),pistas=[];
  comprueba(parrilla.slice(-2).sort().join()===[k,kb].sort().join(),'quien no termina sale al final');
  const{parrillaNueva:pn}=require('./sim/reglas.js'),primeros=new Set();
  for(let i=0;i<400;i++){const o=pn(null);primeros.add(o[0]);if(new Set(o).size!==8)comprueba(false,'el sorteo repite autos')}
  comprueba(primeros.size===8,'el sorteo puede poner a cualquiera en primero');
  comprueba(pn([3,1,0,2,4,5,6,7]).join()==='7,6,5,4,2,0,1,3'&&pn([3,1,0,2,4,5,6,7],[7]).join()==='6,5,4,2,0,1,3,7','orden inverso y el jugador nuevo al final');
  let tablaAntes=null; // desde la segunda carrera: el resultado anterior al revés
  for(let carrera=1;carrera<=3;carrera++){
    comprueba(hasta(()=>a.n('salida')===carrera+1,[a,b]),'sale la carrera '+carrera);
    const s=a.ult('salida');pistas.push(s.pista);
    comprueba(s.vueltas===3&&!s.clasif&&s.parrilla.join()===(tablaAntes||parrilla).join(),'3 vueltas y la parrilla '+(tablaAntes?'es el resultado anterior al revés':'sigue la clasificación'));
    if(carrera===2){b.c.cierra();corre(10);const b2=nuevo();b2.c.recibe({t:'volver',code:a.ult('sala').code,token:b.ult('sala').token});comprueba(b2.ult('salida'),'quien se desconecta puede volver a media carrera');b.c=b2.c;b.m=b2.m;b.ult=b2.ult;b.n=b2.n}
    comprueba(hasta(()=>a.n('fin')===carrera,[a,b]),'termina la carrera '+carrera);
    tablaAntes=a.ult('fin').orden.map(o=>o.i).reverse();
  }
  await new Promise(r=>setTimeout(r,50));
  comprueba(new Set(pistas).size===3&&a.ult('sala').emp.fase==='fin','3 pistas distintas y torneo terminado');
  comprueba(a.ult('sala').emp.tabla.reduce((n,x)=>n+x.pts,0)===294&&a.ult('rango'),'98 puntos por carrera y aviso de rango');
  const antes=a.ult('rango').despues;
  const otro=creaRangos(almacen,()=>dia),lista=await otro.tabla('ana');
  comprueba(lista.yo.puntos===antes&&lista.top.length===2,'los rangos siguen al reiniciar el servidor');
  dia=new Date('2027-01-02');comprueba((await creaRangos(almacen,()=>dia).tabla('Ana')).yo.puntos===Math.round(800+(antes-800)*.75),'temporada nueva: bajan un poco');
  a.c.recibe({t:'salir'});b.c.recibe({t:'salir'});corre(1);
  // abandonar a medio torneo
  const c=nuevo();c.c.recibe({t:'buscar',modo:'compe',alias:'Ana',token:ta,perfil:{}});await new Promise(r=>setTimeout(r,50));
  hasta(()=>c.n('salida'),[c]);c.c.recibe({t:'salir'});await new Promise(r=>setTimeout(r,50));
  comprueba(c.ult('rango')&&c.ult('rango').abandono&&c.ult('rango').despues<c.ult('rango').antes&&!R.salas.size,'abandonar cuenta como último lugar');
  await rangos.borra('Ana');comprueba(!(await rangos.tabla('Ana')).yo,'al borrar la cuenta se borra su rango');
  const h1=await rangos.sumaNivel('Zoe',100),h2=await rangos.leeNivel('zoe');await rangos.borra('Zoe');
  comprueba(h1===53&&h2===53&&await rangos.leeNivel('Zoe')===null&&!(await rangos.tabla('Zoe')).yo,'el nivel oculto se guarda aparte de la tabla y se borra con la cuenta');
  // bots: cada rango da tiempos distintos
  const THREE=require('three'),{crearCarrera,ESTILOS}=require('./sim/reglas.js'),{ia}=require('./sim/ia.js');const{repartoBots}=require('./sim/ia.js');
  let semilla=1;const azar=()=>(semilla=(semilla*16807)%2147483647)/2147483647,BOTS=[0,25,50,75,100];
  const tiempos=BOTS.map(hab=>[1,5,6,8,10,12].reduce((tot,pista)=>{semilla=7+pista;const S=crearCarrera({THREE,pista,azar,pilotos:ESTILOS.map((estilo,i)=>({estilo,carril:i%2?3:-3}))});
    repartoBots(S.autos,hab,true);S.sinImpulso=true;S.largar(2,1);for(let i=0;i<60*400&&S.autos.some(a=>a.fin===null);i++)S.avanza(1/60);
    return tot+S.autos.reduce((n,a)=>n+(a.fin??400),0)/60},0));
  console.log('  promedio por rango:',tiempos.map(x=>x.toFixed(1)).join(' > '));
  comprueba(tiempos.every((x,i)=>!i||x<tiempos[i-1]),'cada rango es más rápido que el anterior');
  console.log('fin de emparejamiento');
}


{console.log('nombres, premios, reglas y amigos');
  const{crearSalas}=require('./lib/salas.js'),{creaRangos}=require('./lib/rangos.js'),{creaAmigos}=require('./lib/amigos.js'),{atiende}=require('./lib/cuentas.js'),{nombresAlAzar,crearCarrera}=require('./sim/reglas.js');
  const lote=nombresAlAzar(300,['Turbo']);
  comprueba(new Set(lote.map(x=>x.toLowerCase())).size===300&&lote.every(x=>x.length<=12&&!/^turbo\d*$/i.test(x)&&!/bot/i.test(x)),'nombres distintos, cortos, sin "bot" ni el de una persona');
  const S=crearCarrera({THREE:require('three'),pista:0,parrilla:[0,1,2],pilotos:[{},{},{}]});
  comprueba(!S.premios([0,1,2]).length,'si nadie hizo nada no hay premios');
  Object.assign(S.autos[1],{tReb:12,golpes:2,lugar1:1});const pr=S.premios([2,1,0]);
  comprueba(pr.map(x=>x[0]).join()==='Rey del rebufo,Mejor salida,Más choques,Remontada'&&pr[3][1]===2,'los cuatro premios');
  S.sinDRS=true;S.largar(1,1);let drs=false;for(let i=0;i<1500;i++){S.avanza(1/60);drs=drs||S.autos.some(a=>a.recta)}comprueba(!drs,'sin DRS nadie lo abre');
  const datos={},almacen={async leer(k){return datos[k]?JSON.parse(datos[k]):null},async borrar(k){delete datos[k]},
    async escribir(k,valor,marca){const c=datos[k]&&JSON.parse(datos[k]);if(marca===null?c:!c||c.marca!==marca)return false;datos[k]=JSON.stringify({valor,marca:(marca||0)+1});return true}};
  const rangos=creaRangos(almacen),amigos=creaAmigos(almacen,rangos);
  const tk={};for(const a of['Ana','Beto','Caro'])tk[a]=(await atiende(almacen,'registro',{alias:a,pin:'123456'})).cuerpo.token;
  let t=0;const R=crearSalas({ahora:()=>t,rangos,amigos}),espera=()=>new Promise(r=>setTimeout(r,30));
  const nuevo=a=>{const j={m:[],a};j.c=R.conecta(o=>j.m.push(JSON.parse(JSON.stringify(o))));j.ult=q=>[...j.m].reverse().find(o=>o.t===q);
    j.pide=async(op,arg)=>{j.c.recibe({t:'amigos',alias:a,token:tk[a],op,arg});await espera();return j.ult('amigos')};return j};
  const corre=s=>{for(let i=0;i<s*60;i++){t+=1000/60;R.tic()}};
  const a=nuevo('Ana'),b=nuevo('Beto'),c=nuevo('Caro');for(const j of[a,b,c])await j.pide('');
  comprueba((await a.pide('pide','nadie')).aviso.startsWith('No hay'),'no se agrega a quien no existe');
  await a.pide('pide','beto');comprueba((await b.pide('')).recibidas[0]==='Ana','la solicitud llega');
  let v=await b.pide('acepta','Ana');comprueba(v.amigos[0].alias==='Ana'&&v.amigos[0].estado==='menu','al aceptar son amigos y se ve su estado');
  comprueba(!(await c.pide('')).amigos.length,'un tercero no ve nada');
  await c.pide('pide',(await a.pide('')).codigo);await a.pide('bloquea','Caro');await c.pide('pide','Ana');
  comprueba(!(await a.pide('')).recibidas.length,'quien está bloqueado no puede volver a pedir');
  await c.pide('invita','Ana');comprueba(!a.ult('invita'),'ni invitar');
  a.c.recibe({t:'crear',perfil:{nombre:'Ana'}});const s0=a.ult('sala');
  comprueba(s0.nombres.length===8&&!s0.nombres.includes('Ana'),'la sala trae nombres inventados');
  await a.pide('invita','Beto');comprueba(b.ult('invita')&&b.ult('invita').code===s0.code,'la invitación llega con el código');
  await b.pide('unirme','Ana');comprueba(b.ult('irA').code===s0.code,'puede unirse a la sala de su amigo');
  b.c.recibe({t:'unir',code:s0.code,perfil:{nombre:'Beto'}});
  a.c.recibe({t:'cfg',cfg:{lluvia:true,noche:true,sinDrs:true,vueltas:2}});
  const carrera=()=>{for(const j of[a,b])j.c.recibe({t:'estado',listo:true,cargado:1});corre(33);for(const j of[a,b])j.c.recibe({t:'calibrado'});for(const j of[a,b])j.c.recibe({t:'preparado'});
    const n=a.m.filter(o=>o.t==='fin').length;for(let i=0;i<500&&a.m.filter(o=>o.t==='fin').length===n;i++)corre(1);return[a.ult('salida'),a.ult('fin')]};
  const[s1,f1]=carrera();
  comprueba(s1.tiempo.clima==='lluvia'&&s1.tiempo.hora==='noche'&&s1.sinDrs&&f1.premios.length>0,'reglas combinadas y premios del servidor');
  comprueba(f1.orden.filter(o=>o.fin!==null).length>2,'los competidores del juego también terminan');
  const[s2]=carrera();
  comprueba(s2.parrilla.join()===f1.orden.map(o=>o.i).reverse().join()&&s2.nombres.join()===s1.nombres.join(),'sale primero quien quedó último, y los rivales conservan su nombre');
  await espera();v=await a.pide('');comprueba(v.amigos[0].yo+v.amigos[0].el===2,'marcador entre amigos');
  a.c.recibe({t:'grupo',modo:'compe'});await espera();const ea=a.ult('sala'),eb=b.ult('sala');
  comprueba(ea.emp&&ea.emp.modo==='compe'&&ea.code===eb.code&&ea.yo!==eb.yo&&R.salas.size===1,'el grupo entra junto a la competitiva');
  comprueba((await creaAmigos(almacen,rangos).ver('Ana')).amigos.length===1,'la lista sigue al reiniciar el servidor');
  await amigos.borra('Ana');comprueba(!(await b.pide('')).amigos.length,'al borrar la cuenta sale de las listas');
  await b.pide('pide','Caro');await c.pide('acepta','Beto');comprueba((await b.pide('')).amigos.length===1,'agregar otro amigo');
  await b.pide('elimina','Caro');comprueba(!(await b.pide('')).amigos.length&&!(await c.pide('')).amigos.length,'eliminar lo quita de las dos listas');
  console.log('fin de amigos');
}

{console.log('fallos corregidos');
  const{spawn}=require('child_process'),WebSocket=require('ws'),crypto=require('crypto'),pausa=ms=>new Promise(r=>setTimeout(r,ms));
  const almacenDe=(datos,leidas=[])=>({async leer(k){leidas.push(k);return datos[k]?JSON.parse(datos[k]):null},async borrar(k){delete datos[k]},
    async escribir(k,valor,marca){const c=datos[k]&&JSON.parse(datos[k]);if(marca===null?c:!c||c.marca!==marca)return false;datos[k]=JSON.stringify({valor,marca:(marca||0)+1});return true}});

  // un mensaje raro o una dirección "//" no apagan el servidor (en línea y wifi)
  const raro='{"t":"ping","x":{"toString":1,"valueOf":1},"s":{"toString":1,"valueOf":1}}';
  for(const enLinea of[true,false]){
    const puerto=20000+crypto.randomInt(20000),p=spawn(process.execPath,['server.js',...(enLinea?['--en-linea']:[])],{env:{...process.env,PORT:puerto,RANGOS_ARCHIVO:'1',UPSTASH_REDIS_REST_URL:'',UPSTASH_REDIS_REST_TOKEN:''}});
    let salida='';p.stdout.on('data',d=>salida+=d);p.stderr.on('data',()=>{});
    for(let i=0;i<200&&!(enLinea?/escuchando/:/\?c=\w+/).test(salida);i++)await pausa(100);
    const base=enLinea?`ws://127.0.0.1:${puerto}`:`wss://127.0.0.1:${puerto}`;
    const abre=ruta=>new Promise(ok=>{const s=new WebSocket(base+ruta,{rejectUnauthorized:false});s.m=[];s.on('message',m=>s.m.push(JSON.parse(m)));s.on('open',()=>ok(s));s.on('error',()=>ok(s));s.on('close',()=>ok(s))});
    const buena=enLinea?'/sala':'/?c='+(salida.match(/\?c=(\w+)/)||[])[1];
    const malo=await abre(buena);malo.send(raro);await pausa(200);
    (await abre('//')).close();await pausa(200);
    const otro=await abre(buena);
    comprueba(p.exitCode===null&&otro.readyState===1,(enLinea?'en línea':'wifi')+': mensaje raro y "//" no apagan el servidor');
    if(enLinea){
      for(let i=0;i<25;i++)otro.send(JSON.stringify({t:'amigos',alias:'nadie'+i,token:'x'}));await pausa(800);
      comprueba(otro.m.filter(x=>/Demasiados/.test(x.m)).length===5,'sesiones inválidas de amigos: 20 por minuto por IP');
    }
    p.kill();
  }

  // pase de batalla: solo niveles alcanzados, una vez cada uno, y puntos si ya se tenía la pieza
  {const{atiende,clave}=require('./lib/cuentas.js'),T=globalThis.TIENDA,d={},alm=almacenDe(d,[]),tk=(await atiende(alm,'registro',{alias:'Pase',pin:'111111'})).cuerpo.token,pide=n=>atiende(alm,'pase',{alias:'Pase',token:tk,nivel:n});
    const alto=await pide(2),hay=await alm.leer(clave('Pase'));await alm.escribir(clave('Pase'),{...hay.valor,xp:600,compras:['n1']},hay.marca);
    const si=await pide(2),otra=await pide(2),uno=await pide(1),tres=await pide(3),mal=await pide('2');
    comprueba(alto.estado===409&&si.estado===200&&si.cuerpo.puntos===150&&otra.estado===409&&uno.cuerpo.puntos===300&&tres.estado===200&&mal.estado===409&&T.PASE.length===30&&T.PASE.every(p=>!p.item||p.item in T.PRECIOS&&!T.SOLO_TIENDA.includes(p.item)),'pase: niveles, sin repetir y sin exclusivos')}
  // abrir contenedores en el servidor: cobra una vez, entrega una cosa y no deja sin puntos
  {const{atiende,clave}=require('./lib/cuentas.js'),d={},alm=almacenDe(d,[]),tk=(await atiende(alm,'registro',{alias:'Caja',pin:'111111'})).cuerpo.token,abre=h=>atiende(alm,'abrir',{alias:'Caja',token:tk,caja:'basico'},h);
    const sin=await abre(5000),hay=await alm.leer(clave('Caja'));await alm.escribir(clave('Caja'),{...hay.valor,puntos:350},hay.marca);
    const si=await abre(9000),otra=await abre(20000);
    comprueba(sin.estado===402&&si.estado===200&&si.cuerpo.puntos===50&&si.cuerpo.compras.includes(si.cuerpo.premio.id)&&otra.estado===402,'contenedores: el servidor cobra, entrega y rechaza sin puntos')}
  // tienda del día: 5 por grupo (más los autos exclusivos), cambia cada 24 h y el servidor no vende lo de otro día
  {const T=globalThis.TIENDA,hoy=Date.now(),man=hoy+864e5,lista=ms=>T.GRUPOS.map(g=>T.vende(g[1],ms));
    comprueba(lista(hoy).every((l,i)=>l.length===(i?5:10)&&new Set(l).size===l.length)&&String(lista(hoy))!==String(lista(man))&&String(lista(hoy))===String(lista(hoy+1))&&T.enTienda('m46',man),'tienda del día: 5 al azar por grupo y los exclusivos fijos')
    const{atiende,clave}=require('./lib/cuentas.js'),d={},alm=almacenDe(d,[]),tk=(await atiende(alm,'registro',{alias:'Dia',pin:'111111'})).cuerpo.token,h=await alm.leer(clave('Dia'));await alm.escribir(clave('Dia'),{...h.valor,puntos:9999},h.marca);
    const pide=item=>atiende(alm,'comprar',{alias:'Dia',token:tk,item}),fuera=Object.keys(T.PRECIOS).find(id=>!T.enTienda(id,Date.now())),no=await pide(fuera),si=await pide(T.vende('m',Date.now())[5]);
    comprueba(no.estado===409&&si.estado===200&&si.cuerpo.compras.length===1,'tienda del día: el servidor solo vende lo de hoy')}
  // candados: sin comprar sale lo básico, y el servidor solo cree lo de una sesión válida
  {require('./cliente/tienda.js');const T=globalThis.TIENDA,{atiende,clave,comprasDe}=require('./lib/cuentas.js'),d={},alm=almacenDe(d,[]),
      tk=(await atiende(alm,'registro',{alias:'Llave',pin:'111111'})).cuerpo.token,hay=await alm.leer(clave('Llave'));await alm.escribir(clave('Llave'),{...hay.valor,compras:['m6','c11']},hay.marca);
    const ult=T.filtra({mo:6,co:11,est:[],pil:[]},[],0,{mo:1,co:3,est:[],pil:[]});
    console.log('lo bloqueado regresa a lo último usado:',ult.mo===1&&ult.co===3?'bien':'FALLA');
    const ver=c=>T.filtra({mo:6,co:11,est:[],pil:[]},c,0),sin=ver([]),con=ver(await comprasDe(alm,'Llave',tk)),falso=await comprasDe(alm,'Llave','0'.repeat(48));
    comprueba(sin.mo===T.INICIAL&&sin.co===0&&con.mo===6&&con.co===11&&!falso.length&&ver([]).mo!==6,'candados: sin comprar sale el básico y una sesión falsa no desbloquea')}
  // cuentas con el PIN guardado como antes siguen entrando
  const{atiende}=require('./lib/cuentas.js'),datos={},leidas=[],almacen=almacenDe(datos,leidas);
  const tk={};for(const a of['Ana','Beto'])tk[a]=(await atiende(almacen,'registro',{alias:a,pin:'654321'})).cuerpo.token;
  const u=JSON.parse(datos[Object.keys(datos)[0]]).valor;
  {const{anotaCarrera}=require('./lib/cuentas.js'),cobra=async id=>(await atiende(almacen,'carrera',{alias:'Beto',token:tk.Beto,premio:{id,n:10,pos:1,fin:true,vr:true,limpio:true}})).cuerpo.ganados;
    comprueba(await cobra('sala-inventada')===0,'no paga una carrera en línea que el servidor no vio');
    anotaCarrera('sala-vista',{n:2,pos:2,fin:true,vr:false,limpio:false});
    comprueba(await cobra('sala-vista')===100,'en línea paga con el resultado del servidor, no con el del navegador')
    let h=Date.now()+86400000,total=0;const local=async(id,espera)=>(await atiende(almacen,'carrera',{alias:'Beto',token:tk.Beto,premio:{id,n:10,pos:1,fin:true,vr:true,limpio:true}},h+=espera)).cuerpo.ganados;
    total+=await local('l0',0);comprueba(await local('l1',60000)===0,'una carrera local antes de 3 minutos no paga');
    for(let i=2;i<9;i++)total+=await local('l'+i,180000);
    comprueba(total===1000,'las carreras locales pagan como máximo 1000 al día')}
  comprueba(u.pin===crypto.scryptSync('654321',u.sal,32).toString('hex')&&(await atiende(almacen,'entrar',{alias:'Ana',pin:'654321'})).estado===200,'scrypt asíncrono da lo mismo que antes');
  tk.Ana=(await atiende(almacen,'entrar',{alias:'Ana',pin:'654321'})).cuerpo.token;

  // los rangos se leen de memoria y se actualizan al escribir
  const rangos=require('./lib/rangos.js').creaRangos(almacen);
  await rangos.consulta('Ana');const antes=leidas.length;for(let i=0;i<20;i++)await rangos.consulta('Ana');
  comprueba(leidas.length===antes,'consultar rangos no vuelve a leer la base');
  await rangos.suma([{alias:'Ana',d:25}]);comprueba((await rangos.consulta('Ana')).mmr===825,'después de escribir se ve el dato nuevo');

  // buscar en grupo: ni cuentas repetidas ni cuentas que ya corren en competitivo
  const R=require('./lib/salas.js').crearSalas({rangos,amigos:require('./lib/amigos.js').creaAmigos(almacen,rangos)});
  const nuevo=()=>{const j={m:[]};j.c=R.conecta(o=>j.m.push(JSON.parse(JSON.stringify(o))));j.ult=t=>[...j.m].reverse().find(o=>o.t===t);return j};
  const entra=async(j,a)=>{j.c.recibe({t:'amigos',alias:a,token:tk[a]});await pausa(80)};
  const grupo=async(a,b)=>{const x=nuevo(),y=nuevo();await entra(x,a);await entra(y,b);x.c.recibe({t:'crear',perfil:{}});y.c.recibe({t:'unir',code:x.ult('sala').code,perfil:{}});x.c.recibe({t:'grupo',modo:'compe'});await pausa(80);return{x,y}};
  let g=await grupo('Ana','Ana');comprueba(/misma cuenta/.test(g.x.ult('error')?.m)&&!g.x.ult('sala').emp,'grupo competitivo con la cuenta repetida: rechazado');
  g.x.c.recibe({t:'salir'});g.y.c.recibe({t:'salir'});
  nuevo().c.recibe({t:'buscar',modo:'compe',alias:'Beto',token:tk.Beto,perfil:{}});await pausa(80);
  g=await grupo('Ana','Beto');comprueba(/ya está en una carrera/.test(g.x.ult('error')?.m)&&!g.x.ult('sala').emp,'grupo con una cuenta que ya compite: rechazado');

  // la pista calculada una sola vez no cambia al correr
  const THREE=require('three'),{crearPista}=require('./sim/pistas.js'),{crearCarrera,ESTILOS}=require('./sim/reglas.js');
  let iguales=true;for(let n=0;n<22;n++){const d=crearPista(THREE,n),foto=()=>JSON.stringify([d.pts,d.lin,d.off,d.lat,d.vc,d.META,d.N,d.paso,d.cruce]),antesDe=foto();
    const S=crearCarrera({THREE,pista:n,datos:d,pilotos:ESTILOS.map((estilo,i)=>({estilo,carril:i%2?3:-3}))});S.largar(1,2);for(let i=0;i<60*40;i++)S.avanza(1/60);iguales=iguales&&foto()===antesDe}
  comprueba(iguales,'correr no modifica los datos guardados de ninguna pista');
}

// reto con boleto, bloqueo por conexión y tope total
await (async()=>{
  const{atiende}=require('./lib/cuentas.js'),datos={};
  const alm={leer:async k=>datos[k]?{valor:structuredClone(datos[k].v),marca:datos[k].m}:null,borrar:async k=>{delete datos[k]},
    escribir:async(k,v,m)=>{if((datos[k]?datos[k].m:null)!==m)return false;datos[k]={v:structuredClone(v),m:(m||0)+1};return true}};
  const h=Date.now(),fecha=new Date(h).toISOString().slice(0,10),pide=(a,d,t=h,o)=>atiende(alm,a,{fecha,alias:'Ana',...d},t,o);
  comprueba((await pide('diario',{t:200})).estado===400,'reto: sin boleto no entra');
  const{boleto}=(await pide('salida',{})).cuerpo;
  comprueba((await pide('diario',{t:200,boleto},h+10000)).estado===400,'reto: antes de tiempo no entra');
  comprueba((await pide('diario',{t:200,boleto:boleto+'0'},h+500000)).estado===400,'reto: boleto alterado no entra');
  comprueba((await pide('diario',{t:200,boleto},h+500000)).estado===200,'reto: con boleto y tiempo suficiente sí');
  await pide('registro',{pin:'123456'});
  for(let i=0;i<5;i++)await pide('entrar',{pin:'000000'},h,'malo');
  comprueba((await pide('entrar',{pin:'123456'},h,'malo')).estado===429,'bloqueo: la conexión que falla queda fuera');
  comprueba((await pide('entrar',{pin:'123456'},h,'dueño')).estado===200,'bloqueo: el dueño entra desde otra conexión');
  for(let i=0;i<30;i++)await pide('entrar',{pin:'000000'},h,'ip'+(i%8));
  comprueba((await pide('entrar',{pin:'123456'},h,'dueño')).estado===429,'bloqueo: con 30 fallos repartidos se cierra la cuenta');
})();
await (async()=>{ // reportes de fallos
  const R=require('./lib/reportes.js'),m=new Map(),al={leer:async k=>m.get(k)||null,escribir:async(k,v)=>{m.set(k,{valor:v,marca:1});return true}};
  const malo=await R.atiende(al,'reporte',{tipo:99});
  const bien=await R.atiende(al,'reporte',{tipo:1,mapa:'<img onerror=x>',fps:'30'});
  const sin=await R.atiende(al,'reportes',{clave:'otra-clave'},'clave-buena-1');
  const lee=await R.atiende(al,'reportes',{clave:'clave-buena-1'},'clave-buena-1');
  console.assert(malo.estado===400&&bien.estado===200&&sin.estado===401&&lee.cuerpo.lista.length===1&&!lee.cuerpo.lista[0].mapa.includes('<'),'reportes');
  console.log(malo.estado===400&&bien.estado===200&&sin.estado===401&&lee.cuerpo.lista.length===1?'  bien  reportes: se guardan limpios y solo se leen con la clave':'  FALLA reportes');
})();
{console.log('récords de vuelta');const{atiende}=require('./lib/cuentas.js'),{creaRecords}=require('./lib/records.js');
  const datos={},almacen={async leer(k){return datos[k]?JSON.parse(datos[k]):null},async borrar(k){delete datos[k]},
    async escribir(k,valor,marca){const h=await this.leer(k);if((h?h.marca:null)!==marca)return false;datos[k]=JSON.stringify({valor,marca:(marca||0)+1});return true}};
  const R=creaRecords(almacen,22),tk={};for(const a of['Ana','Beto','Caro','Dani'])tk[a]=(await atiende(almacen,'registro',{alias:a,pin:'123456'})).cuerpo.token;
  const t0=Math.ceil(R.piso(1))+5,yo=a=>({alias:a,token:tk[a],modo:'rapida',pista:1});
  let h=Date.now();const manda=async(a,t,espera=(t+10)*1000,extra={})=>{const b=(await R.api('salidavuelta',yo(a),h)).cuerpo.boleto;h+=espera;return R.api('vuelta',{...yo(a),t,auto:3,boleto:b,...extra},h)};
  await manda('Ana',t0+3);await manda('Beto',t0+1);await manda('Caro',t0+2);await manda('Dani',t0+4);await manda('Ana',t0);
  const top=(await R.api('records',yo('Dani'))).cuerpo;
  comprueba(top.top.map(x=>x.alias).join()==='Ana,Beto,Caro'&&top.mio===t0+4,'top 3 sin repetir alias, y mi tiempo aunque quede fuera');
  comprueba((await R.api('records',{...yo('Ana'),modo:'camp'})).cuerpo.top.length===0,'cada modo tiene su tabla');
  comprueba((await manda('Beto',10)).estado===400&&(await manda('Beto',t0-1,2000)).estado===400&&(await manda('Beto',t0-1,undefined,{modo:'compe'})).estado===400&&(await manda('Beto',t0-1,undefined,{pista:0})).estado===400,'rechaza tiempo imposible, antes de poder rodarlo, modo en línea y la pista de práctica');
  const sin=await R.api('vuelta',{modo:'rapida',pista:1,t:t0,alias:'Ana',token:'x'},h);comprueba(sin.estado===401,'sin sesión no se publica');
  const b=await atiende(almacen,'borrar',{alias:'Ana',pin:'123456',token:tk.Ana});await R.borra('Ana',b.vueltas);
  comprueba((await R.api('records',yo('Beto'))).cuerpo.top[0].alias==='Beto','borrar la cuenta borra sus tiempos');
  const{crearCarrera}=require('./sim/reglas.js'),S=crearCarrera({THREE:require('three'),pista:1,parrilla:[0],pilotos:[{humano:true}]}),a=S.autos[0];
  S.sancionar(a,5,'x');comprueba(a.sucia===true,'una sanción ensucia la vuelta');}
console.log(fallos?`${fallos} pruebas fallaron`:'todas las pruebas pasaron');process.exitCode=fallos?1:0;
})().catch(e=>{console.error(e);process.exit(1)});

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

// nivel de Gráficos recomendado: se prueba la función tal como está en el cliente
{const s=require('fs').readFileSync(__dirname+'/cliente/rendimiento.js','utf8'),i=s.indexOf('function pasoResolucion'),p=eval('('+s.slice(i,s.indexOf('\n}',i)+2)+')');
const corre=(f,det,escala,seg,normal=1)=>{const e={lento:0,bien:0};for(let t=0;t<seg;t++){const x=p(e,f,det,escala,normal);if(x!==null)escala=x}return escala};
const ok=corre(60,1,1,60)===1&&corre(30,1,1,60)===1&&corre(30,.7,1,4)===1&&corre(30,.7,1,60)===.8&&corre(60,1,.8,60)===1&&corre(50,.7,.9,60)===.9&&corre(30,.7,1,60,.5)===.4;
if(!ok){console.error('pasoResolucion falla');process.exit(1)}console.log('  bien  resolución automática: baja al ir lento, se recupera y no toca las computadoras rápidas')}
{const s=require('fs').readFileSync(__dirname+'/cliente/rendimiento.js','utf8'),i=s.indexOf('function recomiendaGraf'),r=eval('('+s.slice(i,s.indexOf('\n}',i)+2)+')');
const casos=[[r('SwiftShader',8,8),0],[r('NVIDIA GeForce RTX 3060',12,8),2],[r('Intel(R) UHD Graphics 620',8,8),1],[r('Intel(R) Arc A750',12,8),2],[r('NVIDIA',2,8),0],
  [r('',8,8,30,1),0],[r('',8,8,30,0),0],[r('',8,8,50,1),1],[r('',8,8,60,1),2]];
if(casos.some(([a,b])=>a!==b)){console.error('recomiendaGraf falla',casos);process.exit(1)}console.log('  bien  gráficos recomendados según equipo y FPS')}

// el botón LISTO del celular se vuelve a pintar (la llamada no puede quedar dentro de un comentario)
{const s=require('fs').readFileSync(__dirname+'/cliente/mando.js','utf8').replace(/\/\/.*$/gm,'');
 require('assert')(/'finCarrera',[^\n]*\n\s*botonListo\(\);/.test(s),'pinta() no llama a botonListo');console.log('ok botón LISTO se actualiza')}

// un error en una sala la cierra y las demás siguen
{let t=0;const R=require('./lib/salas.js').crearSalas({ahora:()=>t}),dicho=[[],[]],error=console.error;
 const c=dicho.map(l=>{const x=R.conecta(o=>l.push(o));x.recibe({t:'crear',pista:1});x.recibe({t:'estado',listo:true,cargado:1});x.recibe({t:'empezar'});x.recibe({t:'preparado'});return x});
 const[mala,buena]=[...R.salas.values()];mala.S.avanza=()=>{throw new Error('falla a propósito')};
 console.error=()=>{};for(let i=0;i<30;i++){t+=1000/60;R.tic()}console.error=error;
 require('assert')(R.salas.size===1&&R.salas.has(buena.code)&&dicho[0].some(o=>o.t==='cerrada')&&dicho[1].some(o=>o.t==='foto'),'un error en una sala');console.log('ok un error no tira las demás salas')}
