// Carreras en línea privadas: salas con código. La carrera se decide aquí, en el servidor.
const crypto=require('crypto');
const THREE=require('three');
const{crearCarrera,N_AUTOS,ESTILOS,sorteaTiempo,mojado,nombresAlAzar,parrillaNueva}=require('../sim/reglas.js');
const{ia,repartoBots,rendimiento,nivelNuevo,promedioNivel,AJUSTE_DIF}=require('../sim/ia.js');
const{crearPista}=require('../sim/pistas.js');
// cada trazado tarda 60-110 ms en calcularse: se hace una vez y las carreras solo lo leen
const hechas=new Map();
const datosDe=p=>hechas.get(p)||hechas.set(p,crearPista(THREE,p)).get(p);
const{anotaCarrera}=require('./cuentas.js'); // también carga TIENDA (filtro de alias)
const{ofensivo}=globalThis.TIENDA;
const{cambio,nivelDe,RANGOS}=require('./rangos.js');
// competitivo: el rango (Bronce a Leyenda) fija la habilidad de los bots, de 25 en 25. DIF es la ayuda al auto de quien se desconecta
const DIF=[0,1,1,1,2];
// CALIBRA: tiempo máximo para calibrar el volante, para que nadie trabe la carrera
const CALIBRA=60000,BUSCA=30000,CASUAL_MIN=30000,CASUAL_MAX=90000,CARGA=30000,TABLA=12000,TRAS_CLASIF=8000,VUELVE=90000,CERCA=250;

// quien no votó se suma al azar a uno de los ya votados; gana el más votado y el empate se sortea
function gana(votos,sorteo=crypto.randomInt){
  const dados=[...new Set(votos.filter(v=>v!==null))];
  if(!dados.length)return 1+sorteo(PISTAS-1); // la 0 es el circuito de práctica: no se corre
  const n=new Map();for(let v of votos){if(v===null)v=dados[sorteo(dados.length)];n.set(v,(n.get(v)||0)+1)}
  const max=Math.max(...n.values()),mejores=[...n.keys()].filter(k=>n.get(k)===max);
  return mejores[sorteo(mejores.length)];
}
require('../cliente/tienda.js');
const LUGARES=Array.from({length:N_AUTOS},(x,i)=>i);
const PUNTOS=[25,18,15,12,10,8,6,4,2,1]; // los del torneo local
const DT=1/60,ESPERA=30000,VOTO=30000,PREPARA=15000,RELEVO=3000,LIMITE=35,MAX_SALAS=100,PISTAS_MAX=5+require('../sim/circuitos.js').CIRCUITOS.length,PISTAS=PISTAS_MAX;
const num=(x,min,max,def=min)=>{x=Number(x);return Number.isFinite(x)?Math.max(min,Math.min(max,x)):def};
const ent=(x,min,max,def)=>Math.round(num(x,min,max,def));
const azar=(n,letras)=>Array.from(crypto.randomBytes(n),b=>letras[b%letras.length]).join('');
const r2=x=>Math.round(x*100)/100,r1=x=>Math.round(x*10)/10;

function alias(x){
  const a=String(x||'').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,12);
  return a&&!ofensivo(a)?a:'Piloto';
}
const perfil=p=>({nombre:alias(p&&p.nombre),
  auto:[ent(p&&p.auto&&p.auto[0],0,99,0),ent(p&&p.auto&&p.auto[1],0,11,0)],
  est:Array.isArray(p&&p.est)?p.est.slice(0,40).map(x=>ent(x,0,0x1000000,0)):null,
  pil:Array.isArray(p&&p.pil)?p.pil.slice(0,32).map(x=>ent(x,0,120,0)):null,
  ay:ent(p&&p.ay,0,2,1)});
// dos personas con el mismo alias no se distinguirían en la pista
const unico=(s,k,p)=>{if(s.jugadores.some((j,i)=>j&&i!==k&&j.perfil.nombre.toLowerCase()===p.nombre.toLowerCase()))p.nombre=p.nombre.slice(0,9)+' '+(k+1);return p};

function crearSalas({ahora=Date.now,rangos=null,amigos=null,records=null,compras=null}={}){
  const salas=new Map(),presentes=new Map(); // presentes: alias en minúsculas -> conexión con sesión
  const manda=(j,o)=>{if(j.envia)j.envia(o)};
  const todos=(s,o)=>s.jugadores.forEach(j=>j&&manda(j,o));
  // tabla de la noche: va por pase, así quien sale y vuelve conserva sus puntos
  const tabla=s=>Object.entries(s.tabla).map(([t,x])=>({nombre:x.nombre,pts:x.pts,k:s.jugadores.findIndex(j=>j&&j.token===t)})).sort((a,b)=>b.pts-a.pts);
  const posiciones=e=>LUGARES.slice().sort((a,b)=>e.pts[b]-e.pts[a]||e.ult[a]-e.ult[b]); // empate: la última carrera
  const emp=s=>{const e=s.emp;return e?{modo:e.modo,fase:e.fase,ronda:e.ronda,n:e.pistas.length,clasif:e.clasif,tier:e.tier,ms:Math.max(0,e.hasta-ahora()),
    tabla:e.fase==='buscando'?[]:posiciones(e).map(i=>({k:i,nombre:s.jugadores[i]?s.jugadores[i].perfil.nombre:s.nombres[i],pts:e.pts[i]}))}:null};
  const estado=s=>({nombres:s.nombres,emp:emp(s),tabla:tabla(s),t:'sala',code:s.code,anfitrion:s.anfitrion,cfg:s.cfg,estado:s.estado,calibrando:!!s.calibrando,elegido:s.elegido??null,
    voto:s.voto?{ms:Math.max(0,s.voto.fin-ahora()),votos:s.voto.votos}:null,
    jugadores:s.jugadores.map(j=>j&&{...j.perfil,rango:j.cuenta?RANGOS[nivelDe(j.cuenta.mmr)]:undefined,listo:j.listo,cargado:j.cargado===s.cfg.pista,conectado:!!j.envia,calibrado:!!j.calibrado,ping:j.ping,retirado:j.retirado})});
  const bautiza=s=>{s.nombres=nombresAlAzar(N_AUTOS,s.jugadores.filter(Boolean).map(j=>j.perfil.nombre))};
  // búsqueda casual: cada quien se ve solo a sí mismo; no viaja cuántos hay, sus nombres ni cuánto falta
  const oculto=(o,s,yo)=>s.emp&&s.emp.modo==='casual'&&s.emp.fase==='buscando'?{...o,nombres:undefined,tabla:[],emp:{...o.emp,ms:0},jugadores:o.jugadores.map((x,k)=>k===yo?x:null)}:o;
  const avisa=s=>s.jugadores.forEach((j,yo)=>j&&manda(j,{...oculto(estado(s),s,yo),yo,token:j.token}));

  function cierra(s,motivo){todos(s,{t:'cerrada',m:motivo});salas.delete(s.code)}
  function sale(s,i,motivo){
    const j=s.jugadores[i];if(!j)return;
    if(s.emp&&!s.emp.acabado&&s.emp.fase!=='buscando')abandona(s,i,j);
    if(motivo){manda(j,{t:'cerrada',m:motivo});delete s.tabla[j.token]}
    // en carrera su auto sigue con un bot y el lugar queda guardado por si vuelve (salvo que lo saquen)
    if(s.estado==='carrera'){Object.assign(j,{retirado:true,envia:null,perdido:null,pausa:false});if(motivo){j.token=null;j.expulsado=true}}
    else{s.jugadores[i]=null;if(s.voto)s.voto.votos[i]=null}
    if(i===s.anfitrion){
      const quedan=s.jugadores.map((x,k)=>x&&!x.retirado?k:-1).filter(k=>k>=0),k=quedan.find(k=>s.jugadores[k].envia)??quedan[0];
      if(k===undefined)return cierra(s,'El anfitrión salió de la sala');
      s.anfitrion=k;
    }
    avisa(s);revisa(s);
  }
  const rival=(s,k)=>{const j=s.jugadores[k];return j&&j.cuenta?{mmr:j.cuenta.mmr}:{mmr:800+200*s.emp.tier,bot:!j}};
  function guarda(cambios,avisar){
    rangos.suma(cambios.map(c=>({alias:c.alias,d:c.d}))).then(r=>r.forEach((x,n)=>avisar[n]&&avisar[n]({t:'rango',...x,abandono:cambios[n].abandono})))
      .catch(e=>{console.error(e.message);avisar.forEach(f=>f&&f({t:'error',m:'No se pudo guardar tu rango'}))});
  }
  // abandonar cuenta como último lugar en ese momento, y ya no se puede volver
  function abandona(s,i,j){
    if(s.emp.modo==='compe'&&j.cuenta&&rangos){const orden=[...posiciones(s.emp).filter(k=>k!==i),i].map(k=>rival(s,k));
      guarda([{alias:j.cuenta.alias,d:cambio(orden,orden.length-1),abandono:true}],[j.envia]);j.cuenta=null}
    j.token=null;j.expulsado=true;
  }

  function calibra(s){s.calibrando=true;s.calibraHasta=ahora()+CALIBRA;s.jugadores.forEach(j=>j&&(j.calibrado=false));avisa(s)}
  // tras el aviso de salida, la carrera empieza cuando todos calibraron
  const revisa=s=>{if(s.calibrando&&s.jugadores.every(j=>!j||j.calibrado))empieza(s)};

  // votación del circuito: empieza cuando todos están listos; la decide el servidor
  function votacion(s){
    const hay=s.jugadores.map((j,i)=>j?i:-1).filter(i=>i>=0);
    if(s.emp)return;
    if(!s.voto){
      if(s.estado!=='sala'||s.calibrando||ahora()<(s.pausa||0)||!hay.length||hay.some(i=>!s.jugadores[i].envia||!s.jugadores[i].listo))return;
      s.voto={fin:ahora()+VOTO,votos:Array(N_AUTOS).fill(null)};s.elegido=null;return avisa(s);
    }
    const conectados=hay.filter(i=>s.jugadores[i].envia);
    if(ahora()<s.voto.fin&&!conectados.every(i=>s.voto.votos[i]!==null))return;
    s.elegido=s.cfg.pista=gana(hay.map(i=>s.voto.votos[i]));
    s.voto=null;calibra(s);
  }

  function empieza(s){
    const e=s.emp,clasif=!!(e&&e.clasif);
    if(!e&&!s.nombres)bautiza(s); // los rivales conservan su nombre entre carreras: así se entiende la salida al revés
    const reglas=!e&&s.cfg;
    if(e){Object.assign(s.cfg,{vueltas:clasif?1:3,dif:e.modo==='compe'?DIF[e.tier]:1,rivales:true});e.fase='carrera'}
    const{pista,vueltas,dif,rivales}=s.cfg;
    const humanos=s.jugadores.map((j,i)=>j?i:-1).filter(i=>i>=0);
    s.vueltas_=(s.vueltas_||0)+1;
    const azarSeguro=()=>crypto.randomInt(1e9)/1e9;
    // torneo: e.parrilla ya viene puesta (clasificación o carrera anterior). Sala privada: se sortea y luego al revés
    const nuevos=humanos.filter(i=>!(s.corrieron||[]).includes(s.jugadores[i].token));
    const orden=e&&e.parrilla||parrillaNueva(e?null:s.ultimoOrden,e?[]:nuevos,azarSeguro,N_AUTOS);
    s.corrieron=humanos.map(i=>s.jugadores[i].token);
    const S=crearCarrera({THREE,pista,datos:datosDe(pista),parrilla:orden,pilotos:LUGARES.map(i=>({humano:!!s.jugadores[i],estilo:ESTILOS[i],carril:i%2?3:-3}))});
    const compe=!!e&&e.modo==='compe';
    if(e){Object.assign(S,{sinImpulso:compe,sinChoques:clasif,solo:clasif});S.alinear()}
    // habilidad de los rivales: el rango en competitivo; si no, el promedio de quienes juegan (en sala privada también cuenta la dificultad)
    repartoBots(S.autos,compe?e.tier*25:promedioNivel(humanos.map(i=>s.jugadores[i].hab))+(e?0:AJUSTE_DIF[dif]),compe);
    S.autos.forEach((a,i)=>{const j=s.jugadores[i];if(j){a.ay=j.perfil.ay;j.mando=null;j.visto=ahora();j.n=0;j.q=j.v=null;j.pideRecta=j.pideVolver=false;j.retirado=j.pausa=j.sinCel=false;j.relevado=0;j.pase=j.token}else if(!rivales){a.ausente=true;a.p.set(5000+i*40,0,5000)}});
    if(!e)S.sinDRS=!!reglas.sinDrs;
    const tiempo=sorteaTiempo();if(!e&&reglas.lluvia)tiempo.clima='lluvia';if(!e&&reglas.noche)tiempo.hora='noche';S.lluvia=mojado(tiempo.clima);s.tiempo=tiempo; // un solo sorteo para toda la sala
    S.largar(vueltas,dif);
    humanos.forEach(i=>s.jugadores[i].preparado=false);
    Object.assign(s,{espera:ahora()+PREPARA,S,estado:'carrera',calibrando:false,tic:0,primero:null,parrilla:orden});
    avisa(s);
    s.salida={t:'salida',pista,vueltas,dif,rivales,apaga:S.apaga,parrilla:orden,tiempo,clasif,sinDrs:!!S.sinDRS,nombres:s.nombres};
    todos(s,s.salida);
  }

  function termina(s){
    const S=s.S;
    for(const a of S.autos)if(!a.ausente&&a.fin===null)a.congelado=S.prog(a);
    const fuera=i=>{const j=s.jugadores[i];return!!j&&(j.retirado||!j.envia)};
    const orden=S.autos.map((a,i)=>({a,i})).filter(x=>!x.a.ausente)
      .sort((x,y)=>(fuera(x.i)?1:0)-(fuera(y.i)?1:0)||(x.a.fin!==null&&y.a.fin!==null?x.a.fin-y.a.fin:x.a.fin!==null?-1:y.a.fin!==null?1:S.prog(y.a)-S.prog(x.a)))
      .map(({a,i})=>({i,fin:a.fin,mejor:a.mejor,castigo:a.castigo,retirado:fuera(i)}));
    // premios y marcador entre amigos
    const premios=S.premios(orden.map(o=>o.i));
    s.ultimoOrden=orden.map(o=>o.i); // solo quienes corrieron
    const cuentas=orden.filter(o=>!o.retirado).map(o=>{const j=s.jugadores[o.i];return j&&j.quien&&j.quien()}).filter(Boolean);
    if(amigos&&cuentas.length>1&&!S.solo)amigos.marcador(cuentas).catch(e=>console.error(e.message));
    // récords: la mejor vuelta limpia que midió este servidor
    if(records)for(const o of orden){const j=s.jugadores[o.i],a=S.autos[o.i],quien=j&&!o.retirado&&j.quien&&j.quien();
      if(quien&&a.limpia)records.anota({alias:quien,modo:s.emp&&s.emp.modo==='compe'?'compe':'linea',pista:s.cfg.pista,t:a.limpia,auto:j.perfil.auto[0]}).catch(e=>console.error(e.message));
    }
    // nivel oculto: lo calcula el servidor con su propia carrera; quien abandonó no cuenta
    if(!S.solo)for(const o of orden){const j=s.jugadores[o.i];if(!j||o.retirado)continue;
      const r=rendimiento(S.autos,S.autos[o.i]);if(r===null)continue;
      j.hab=nivelNuevo(j.hab,r);const quien=j.quien&&j.quien();
      if(rangos&&rangos.sumaNivel&&quien)rangos.sumaNivel(quien,r).then(h=>j.hab=h).catch(e=>console.error(e.message));
    }
    // a cada quien, su número de carrera para cobrar puntos
    orden.forEach((o,n)=>{
      const j=s.jugadores[o.i];if(!j||!j.envia||o.retirado)return;
      const id='sala-'+azar(20,'abcdefghijkmnpqrstuvwxyz23456789');
      anotaCarrera(id,{n:orden.length,pos:n+1,fin:o.fin!==null,vr:!!o.mejor&&orden.every(x=>!x.mejor||x.mejor>=o.mejor),limpio:!o.castigo});
      j.envia({t:'premio',id});
    });
    if(s.emp)return sigueTorneo(s,orden,premios);
    orden.forEach((o,n)=>{
      const j=s.jugadores[o.i];if(!j||!j.pase||j.expulsado)return;
      const x=s.tabla[j.pase]||(s.tabla[j.pase]={pts:0});x.nombre=j.perfil.nombre;if(!o.retirado)x.pts+=PUNTOS[n];
    });
    s.estado='sala';s.S=null;s.pausa=ahora()+1500; // margen para que cada celular quite su LISTO anterior
    s.jugadores.forEach((j,i)=>{if(!j)return;if(j.retirado)s.jugadores[i]=null;else{j.listo=false;if(!j.envia)j.perdido=ahora()}});
    todos(s,{t:'fin',orden,premios});avisa(s);
  }

  function sigueTorneo(s,orden,premios){
    const e=s.emp;s.estado='sala';s.S=null;
    s.jugadores.forEach((j,i)=>{if(!j)return;if(j.retirado&&!j.token)s.jugadores[i]=null;else{j.listo=j.retirado=false;if(!j.envia&&j.perdido===null)j.perdido=ahora()}});
    if(e.clasif){
      e.clasif=false;e.parrilla=orden.map(o=>o.i);Object.assign(e,{fase:'tabla',hasta:ahora()+TRAS_CLASIF});
      todos(s,{t:'clasif',orden});return avisa(s);
    }
    orden.forEach((o,n)=>{if(!o.retirado)e.pts[o.i]+=PUNTOS[n];e.ult[o.i]=n});
    todos(s,{t:'fin',orden,premios});e.ronda++;e.parrilla=parrillaNueva(s.ultimoOrden,[],Math.random,N_AUTOS); // el último de la carrera anterior sale primero
    if(e.ronda<e.pistas.length){Object.assign(e,{fase:'tabla',hasta:ahora()+TABLA});return avisa(s)}
    Object.assign(e,{fase:'fin',acabado:true,hasta:0});
    if(e.modo==='compe'&&rangos){
      // quien no está conectado al final cuenta como abandono: va al fondo
      const fuera=k=>s.jugadores[k]&&!s.jugadores[k].envia,final=[...posiciones(e).filter(k=>!fuera(k)),...posiciones(e).filter(fuera)],campo=final.map(k=>rival(s,k));
      const quienes=final.map((k,n)=>({j:s.jugadores[k],n})).filter(x=>x.j&&x.j.cuenta);
      if(quienes.length)guarda(quienes.map(x=>({alias:x.j.cuenta.alias,d:cambio(campo,x.n)})),quienes.map(x=>x.j.envia));
    }
    avisa(s);
  }
  // emparejamiento: se junta gente, se carga la pista y se encadenan las carreras
  function torneo(s){
    const e=s.emp,hay=s.jugadores.filter(Boolean),t=ahora();
    if(e.fase==='buscando'){
      if(!hay.length||t<e.hasta&&hay.length<N_AUTOS)return;
      const con=hay.filter(j=>j.cuenta);e.tier=e.modo==='compe'&&con.length?nivelDe(con.reduce((a,j)=>a+j.cuenta.mmr,0)/con.length):1;
      s.cfg.pista=e.pistas[0];Object.assign(e,{fase:'carga',hasta:t+CARGA});return avisa(s);
    }
    if(e.fase==='tabla'&&t>=e.hasta){s.cfg.pista=e.pistas[e.ronda];Object.assign(e,{fase:'carga',hasta:t+CARGA});return avisa(s)}
    // quien recarga la página para cambiar de pista se espera unos segundos; no se arranca sin él
    if(e.fase==='carga'&&!s.calibrando){const van=hay.filter(j=>j.envia||t-j.perdido<15000);if(t>=e.hasta||van.length&&van.every(j=>j.envia&&j.cargado===s.cfg.pista))calibra(s)}
  }
  const libre=s=>s.jugadores.filter(j=>!j).length;
  function juntos(vieja,van,modo,cuentas){
    const media=cuentas?cuentas.reduce((a,c)=>a+c.mmr,0)/cuentas.length:0;
    const sala=busca(modo,vieja.cfg.pista,media&&{mmr:media},van.length);
    if(!sala)return van.forEach(j=>manda(j,{t:'error',m:'El servidor está lleno. Intenta en unos minutos'}));
    van.forEach((j,n)=>{
      const k=sala.jugadores.findIndex(x=>!x),token=azar(24,'abcdefghijkmnpqrstuvwxyz23456789'),p={...j.perfil};if(cuentas)p.nombre=cuentas[n].alias;
      sala.jugadores[k]={token,envia:j.envia,perfil:unico(sala,k,p),listo:false,cargado:j.cargado,ping:j.ping,perdido:null,n:0,cuenta:cuentas&&cuentas[n],quien:j.quien,mueve:j.mueve,hab:j.hab,habLeido:j.habLeido};
      j.mueve(sala,k);
    });
    salas.delete(vieja.code);bautiza(sala);avisa(sala);
  }
  // una sala que aún busca, de rango parecido y con lugar para todo el grupo; si no hay, se crea
  function busca(modo,pista,cuenta,cuantos=1){
    let sala=[...salas.values()].find(s=>s.emp&&s.emp.modo===modo&&s.emp.fase==='buscando'&&libre(s)>=cuantos&&(!cuenta||Math.abs(s.emp.mmr-cuenta.mmr)<=CERCA));
    if(!sala){
      if(salas.size>=MAX_SALAS)return null;
      let code;do code=azar(6,'ABCDEFGHJKMNPQRSTUVWXYZ23456789');while(salas.has(code));
      const libres=Array.from({length:PISTAS-1},(x,i)=>i+1),pistas=Array.from({length:modo==='compe'?3:1},()=>libres.splice(crypto.randomInt(libres.length),1)[0]);
      sala={code,anfitrion:0,estado:'sala',tabla:{},jugadores:Array(N_AUTOS).fill(null),ev:[],cfg:{pista:ent(pista,1,PISTAS_MAX-1,1),vueltas:3,dif:1,rivales:true},
        emp:{modo,fase:'buscando',hasta:ahora()+(modo==='casual'?crypto.randomInt(CASUAL_MIN,CASUAL_MAX+1):BUSCA),mmr:cuenta?cuenta.mmr:0,ronda:0,tier:1,pistas,clasif:modo==='compe',pts:Array(N_AUTOS).fill(0),ult:Array(N_AUTOS).fill(0)}};
      salas.set(code,sala);bautiza(sala);
    }
    return sala;
  }
  const enCompe=a=>[...salas.values()].some(x=>x.emp&&x.emp.modo==='compe'&&!x.emp.acabado&&x.jugadores.some(j=>j&&j.cuenta&&j.cuenta.alias.toLowerCase()===a.toLowerCase()));
  function empareja(modo,d,cuenta,entra){
    const sala=busca(modo,d.pista,cuenta);if(!sala)return null;
    const k=sala.jugadores.findIndex(j=>!j),p=d.yaFiltrado?d.perfil:perfil(d.perfil);if(cuenta)p.nombre=cuenta.alias;
    entra(sala,k,azar(24,'abcdefghijkmnpqrstuvwxyz23456789'),p);sala.jugadores[k].cuenta=cuenta;avisa(sala);return sala;
  }

  // nadie sale hasta que todos cargaron y vieron la entrada (o pasa el límite)
  function espera(s){
    if(!s.espera)return false;
    if(ahora()<s.espera&&s.jugadores.some(j=>j&&j.envia&&!j.preparado))return true;
    s.espera=0;todos(s,{t:'semaforo'});return false;
  }

  function paso(s){
    const S=s.S,mandos=S.autos.map((a,i)=>{
      const j=s.jugadores[i];if(!j)return null;
      // relevo: un bot conduce si se fue, se le cayó la conexión, se apagó su celular o está en pausa
      const fuera=j.retirado||!j.envia&&ahora()-j.perdido>=RELEVO;
      const relevo=fuera?1:j.sinCel?2:0; // 1 se fue, 2 sin celular
      if(relevo!==j.relevado){const cel=relevo===2||!relevo&&j.relevado===2;j.relevado=relevo;s.jugadores.forEach(x=>x&&(x!==j||cel)&&manda(x,{t:'relevo',i,fuera:!!relevo,cel}))}
      if(relevo||j.pausa||j.envia&&ahora()-j.visto>RELEVO){j.pideRecta=j.pideVolver=false;return ia(S,a)}
      // sin noticias del jugador: el auto no acelera y frena
      if(!j.mando||ahora()-j.visto>600)return{s:0,a:0,f:a.v>1?.5:0,manual:true};
      const m={...j.mando,modoRecta:j.pideRecta,volver:j.pideVolver};j.pideRecta=j.pideVolver=false;return m;
    });
    S.avanza(DT,mandos);
    for(const e of S.eventos){
      s.ev.push({tipo:e.tipo,i:e.a?S.autos.indexOf(e.a):null,t:e.t,record:e.record,seg:e.seg,motivo:e.motivo,f:e.f,x:e.x,z:e.z,muro:e.muro});
      if(e.tipo==='meta'&&s.primero===null)s.primero=S.T;
    }
    S.eventos.length=0;
    // en la clasificación cuenta también el tiempo de los bots; 4 minutos como tope
    const pendientes=S.autos.some(a=>!a.ausente&&a.fin===null);
    if(S.fase==='carrera'&&(!pendientes||s.primero!==null&&S.T>=s.primero+LIMITE||S.solo&&S.T>240))return termina(s);
    if(++s.tic%2)return; // 30 fotos por segundo
    const autos=S.autos.map(a=>a.ausente?0:[r2(a.p.x),r2(a.p.z),Math.round(a.h*1000)/1000,r1(a.vx),r1(a.vz),a.i,a.n,a.fin,a.castigo,r2(a.dano),
      // los sí/no van juntos en un solo número
      !!a.recta|!!a.medio<<1|!!a.cruzo<<2|!!a.ult.derrapa<<3|!!a.ult.fuera<<4|!!a.roto<<5,r1(a.reb),a.mejor&&r2(a.mejor),r1(a.ult.f||0),r2(a.impulso)]);
    s.jugadores.forEach(j=>j&&manda(j,{t:'foto',T:S.T,fase:S.fase,autos,ack:j.n,hace:s.tic-(j.ticN||0),ev:s.ev,resta:s.primero===null?null:Math.ceil(s.primero+LIMITE-S.T)}));
    s.ev=[];
  }

  // cada conexión: envia(objeto) sale hacia el navegador; recibe y cierra los llama el servidor
  function conecta(envia,intentos={prueba:()=>true,acierta(){}}){
    let s=null,i=-1,turno=0,buscando=false,cerrada=false,yoSoy=null,token_=null,corre=false,ultimaInvita=-Infinity,pedidas=[];
    const yoConn={envia,cuenta:()=>yoSoy,donde:()=>{const j=mio();return j?{estado:s.estado==='carrera'?'carrera':'sala',sala:s}:{estado:corre?'carrera':'menu',sala:null}}};
    const error=m=>envia({t:'error',m});
    // lo que esta conexión ha comprado; hasta que llega, cuenta como invitado y el siguiente "estado" lo corrige
    let mias=[];
    const propio=p=>{
      if(!compras)return p;
      const f=globalThis.TIENDA.filtra({mo:p.auto[0],co:p.auto[1],est:p.est||[],pil:p.pil||[]},mias,0);
      return{...p,auto:[f.mo,f.co],est:p.est&&f.est,pil:p.pil&&f.pil};
    };
    const entra=(sala,k,token,p)=>{
      s=sala;i=k;const j=s.jugadores[k];
      if(j)Object.assign(j,{envia,perdido:null,retirado:false,pausa:false,sinCel:false,visto:ahora(),q:null,v:null});
      else s.jugadores[k]={token,envia,perfil:unico(s,k,p),listo:false,cargado:-1,ping:0,perdido:null,n:0};
      Object.assign(s.jugadores[k],{quien:()=>yoSoy,mueve:(sala,k)=>{s=sala;i=k}});
      // si alguien entra con el alias de un competidor del juego, ese cambia de nombre
      const n=s.jugadores[k].perfil.nombre.toLowerCase();if(s.nombres&&s.nombres.some(x=>x.toLowerCase()===n)&&s.estado!=='carrera')bautiza(s);
      avisa(s);
    };
    const mio=()=>s&&salas.get(s.code)===s&&s.jugadores[i]&&s.jugadores[i].envia===envia?s.jugadores[i]:null;
    function recibe(d){
      if(!d||typeof d!=='object')return;
      if(compras&&d.cuenta)compras(String(d.cuenta.alias||''),String(d.cuenta.token||'')).then(x=>{mias=x}).catch(e=>console.error(e.message));
      if(d.t==='ping')return envia({t:'pong',x:num(d.x,0,1e14)});
      if(d.t==='crear'){
        if(mio())return;
        if(salas.size>=MAX_SALAS)return error('El servidor está lleno. Intenta en unos minutos');
        let code;do code=azar(6,'ABCDEFGHJKMNPQRSTUVWXYZ23456789');while(salas.has(code));
        const sala={code,anfitrion:0,estado:'sala',tabla:{},jugadores:Array(N_AUTOS).fill(null),ev:[],cfg:{pista:ent(d.pista,1,PISTAS_MAX-1,1),vueltas:3,dif:1,rivales:true,lluvia:false,noche:false,sinDrs:false}};
        bautiza(sala);
        salas.set(code,sala);return entra(sala,0,azar(24,'abcdefghijkmnpqrstuvwxyz23456789'),propio(perfil(d.perfil)));
      }
      if(d.t==='buscar'){
        if(mio()||buscando)return;
        const modo=d.modo==='compe'?'compe':'casual',va=cuenta=>{if(!empareja(modo,{...d,perfil:propio(perfil(d.perfil)),yaFiltrado:true},cuenta,entra))error('El servidor está lleno. Intenta en unos minutos')};
        if(modo!=='compe')return va(null);
        if(!rangos)return error('El competitivo está desactivado: falta configurar la base de datos');
        const mia=++turno;buscando=true;
        rangos.verifica(String(d.alias||''),String(d.token||'')).then(c=>{
          if(mia!==turno||cerrada)return;buscando=false;
          if(!c)return error('Inicia sesión otra vez en tu celular');
          if(enCompe(c.alias))return error('Esa cuenta ya está en una carrera competitiva');
          va(c);
        }).catch(e=>{console.error(e.message);if(mia===turno){buscando=false;error('No se pudo consultar tu rango')}});
        return;
      }
      if(d.t==='amigos')return atiendeAmigos(d).catch(e=>{console.error(e.message);error('No se pudo completar. Intenta de nuevo')});
      if(d.t==='rangos'){
        if(!rangos)return error('El competitivo está desactivado: falta configurar la base de datos');
        rangos.tabla(d.alias).then(x=>envia({t:'rangos',...x})).catch(e=>{console.error(e.message);error('No se pudo leer la tabla')});
        return;
      }
      if(d.t==='salir'&&buscando){turno++;buscando=false}
      if(d.t==='unir'||d.t==='volver'){
        // quien cerró la página y vuelve con el enlace trae su pase: recupera su lugar
        const suya=d.t==='unir'&&d.token&&salas.get(String(d.code||'').toUpperCase().slice(0,6));
        if(suya&&suya.jugadores.some(j=>j&&j.token===d.token&&!j.envia))d={...d,t:'volver'};
        if(mio())return;
        const sala=salas.get(String(d.code||'').toUpperCase().slice(0,6));
        if(!sala||sala.emp&&d.t==='unir')return error('Esa sala no existe o ya se cerró');
        if(d.t==='volver'){
          const k=sala.jugadores.findIndex(j=>j&&j.token&&j.token===d.token);
          if(k<0)return error('Ya no tienes lugar en esa sala');
          if(sala.calibrando)sala.jugadores[k].calibrado=false; // quien vuelve calibra otra vez
          entra(sala,k,d.token);
          if(sala.estado==='carrera'){envia({...sala.salida,regreso:true})}
          return;
        }
        if(sala.estado==='carrera'||sala.calibrando||sala.voto)return error('Esa sala está en carrera. Espera a que termine');
        const k=sala.jugadores.findIndex(j=>!j);
        if(k<0)return error('La sala está llena ('+N_AUTOS+' jugadores)');
        // quien ya estuvo en esta sala recupera su pase, y con él sus puntos
        const pase=Object.hasOwn(sala.tabla,d.token)&&!sala.jugadores.some(j=>j&&j.token===d.token)?d.token:azar(24,'abcdefghijkmnpqrstuvwxyz23456789');
        return entra(sala,k,pase,propio(perfil(d.perfil)));
      }
      const j=mio();if(!j)return;
      const jefe=i===s.anfitrion&&!s.emp; // en emparejamiento nadie manda
      if(d.t==='mando'){
        if(s.estado!=='carrera')return;
        j.visto=ahora();j.n=ent(d.n,0,1e9,0);j.ticN=s.tic;
        j.mando={s:num(d.s,-1,1,0),a:num(d.a,0,1,0),f:num(d.f,0,1,0),manual:!!d.manual,porAltura:!!d.porAltura};
        // contadores: cada cambio es una pulsación, aunque se pierda algún mensaje
        const q=ent(d.q,0,1e6,0),v=ent(d.v,0,1e6,0);
        if(j.q!==null&&q!==j.q)j.pideRecta=true;if(j.v!==null&&v!==j.v)j.pideVolver=true;j.q=q;j.v=v;
        return;
      }
      if(d.t==='preparado'){j.preparado=true;return}
      if(d.t==='pausa'){j.pausa=!!d.v;j.visto=ahora();return}
      if(d.t==='celular'){j.sinCel=!d.v;j.visto=ahora();return}
      if(d.t==='estado'){
        // quien tiene sesión trae su nivel guardado; se lee una vez
        const quien=!j.habLeido&&rangos&&rangos.leeNivel&&j.quien&&j.quien();
        if(quien){j.habLeido=true;rangos.leeNivel(quien).then(h=>{if(h!==null)j.hab=h}).catch(e=>console.error(e.message))}
        const antes=JSON.stringify([j.listo,j.cargado,j.perfil]);
        j.ping=ent(d.ping,0,9999,0);j.listo=!!d.listo;j.cargado=ent(d.cargado,-1,PISTAS_MAX-1,-1);if(d.perfil){const p=propio(perfil(d.perfil));if(j.cuenta)p.nombre=j.cuenta.alias;j.perfil=unico(s,i,p)}
        if(antes!==JSON.stringify([j.listo,j.cargado,j.perfil]))avisa(s);
        return;
      }
      if(d.t==='voto'&&s.voto){const v=ent(d.i,0,PISTAS_MAX-1,-1);if(v>0){s.voto.votos[i]=v;avisa(s)}return}
      if(d.t==='cfg'&&jefe&&s.estado==='sala'&&!s.calibrando&&!s.voto){
        const c=d.cfg||{},antes=s.cfg.pista,antesCfg=s.cfg;
        s.cfg={pista:ent(c.pista,1,PISTAS_MAX-1,s.cfg.pista),vueltas:ent(c.vueltas,1,10,s.cfg.vueltas),dif:ent(c.dif,0,2,s.cfg.dif),rivales:c.rivales===undefined?s.cfg.rivales:!!c.rivales};
        for(const r of ['lluvia','noche','sinDrs'])s.cfg[r]=c[r]===undefined?!!antesCfg[r]:!!c[r];
        if(antes!==s.cfg.pista)s.jugadores.forEach(x=>x&&(x.listo=false));
        return avisa(s);
      }
      if(d.t==='sacar'&&jefe){const k=ent(d.i,0,N_AUTOS-1,-1);if(k>=0&&k!==s.anfitrion)sale(s,k,'El anfitrión te sacó de la sala');return}
      if(d.t==='empezar'&&jefe&&s.estado==='sala'&&!s.voto){
        if(s.calibrando)return d.ya?empieza(s):undefined; // el anfitrión no espera más
        const hay=s.jugadores.filter(Boolean);
        if(hay.some(x=>!x.envia||!x.listo||x.cargado!==s.cfg.pista))return error('Falta que todos estén listos');
        if(!d.calibra)return empieza(s); // revancha: sin calibrar otra vez
        return calibra(s);
      }
      // jugar juntos: toda la sala privada pasa a la misma carrera casual o competitiva
      if(d.t==='grupo'&&jefe&&s.estado==='sala'&&!s.calibrando&&!s.voto){
        const modo=d.modo==='compe'?'compe':'casual',van=s.jugadores.filter(x=>x&&x.envia);
        if(modo==='casual')return juntos(s,van,modo,null);
        if(!rangos)return error('El competitivo está desactivado: falta configurar la base de datos');
        if(van.some(x=>!x.quien()))return error('Para el competitivo todos deben haber iniciado sesión en su celular');
        const sala=s;Promise.all(van.map(x=>rangos.consulta(x.quien()))).then(cs=>{
          if(salas.get(sala.code)!==sala||sala.estado!=='sala')return;
          if(new Set(cs.map(c=>c.alias.toLowerCase())).size<cs.length)return error('Dos jugadores usan la misma cuenta. Cada uno necesita la suya');
          if(cs.some(c=>enCompe(c.alias)))return error('Una de las cuentas ya está en una carrera competitiva');
          juntos(sala,van,modo,cs)}).catch(e=>{console.error(e.message);error('No se pudo consultar el rango')});
        return;
      }
      if(d.t==='cancelar'&&jefe&&s.calibrando){s.calibrando=false;s.pausa=ahora()+1500;s.jugadores.forEach(x=>x&&(x.listo=false));return avisa(s)}
      if(d.t==='calibrado'&&s.calibrando){j.calibrado=true;avisa(s);return revisa(s)}
      if(d.t==='salir'){sale(s,i);s=null}
    }
    async function atiendeAmigos(d){
      if(!amigos)return error('Amigos está desactivado: falta configurar la base de datos');
      corre=!!d.corre;
      const token=String(d.token||'');
      if(!yoSoy||token!==token_){
        if(!intentos.prueba())return error('Demasiados intentos. Espera un minuto');
        const c=await rangos.verifica(String(d.alias||''),token);if(c)intentos.acierta();if(!c||cerrada)return error('Inicia sesión otra vez en tu celular');
        salir_();yoSoy=c.alias;token_=token;presentes.set(yoSoy.toLowerCase(),yoConn);
      }else presentes.set(yoSoy.toLowerCase(),yoConn);
      let aviso='';let op=String(d.op||'');
      if(op==='pide'){const t=ahora();pedidas=pedidas.filter(x=>t-x<60000);if(pedidas.length>=10){aviso='Demasiadas solicitudes. Espera un minuto';op=''}else pedidas.push(t)}
      const a=String(d.arg||'').slice(0,24),otro=presentes.get(a.toLowerCase());
      if(['pide','acepta','rechaza','cancela','elimina','bloquea','desbloquea'].includes(op))aviso=await amigos.hace(yoSoy,op,a);
      if(op==='invita'||op==='unirme'){
        if(!await amigos.son(yoSoy,a))aviso='Ya no son amigos';
        else if(!otro)aviso=a+' está desconectado';
        else if(op==='invita'){
          const j=mio(),el=otro.donde();
          if(!j||s.emp||s.estado!=='sala')aviso='Crea una sala privada para invitar';
          else if(el.estado==='carrera')aviso=a+' está corriendo. Invítalo cuando termine';
          else if(el.sala===s)aviso=a+' ya está en tu sala';
          else if(!s.jugadores.includes(null))aviso='Tu sala está llena';
          else if(ahora()-ultimaInvita<3000)aviso='Espera unos segundos';
          else{ultimaInvita=ahora();otro.envia({t:'invita',de:yoSoy,code:s.code});aviso='Invitación enviada a '+a}
        }else{
          const el=otro.donde().sala;
          if(el&&!el.emp&&el.estado==='sala'&&el.jugadores.includes(null))envia({t:'irA',code:el.code});else aviso=a+' no está en una sala con lugar';
        }
      }
      const v=await amigos.ver(yoSoy);
      for(const x of v.amigos){
        const c=presentes.get(x.alias.toLowerCase()),dn=c&&c.donde();
        x.estado=dn?dn.estado:'desconectado';x.enSala=!!(dn&&dn.sala&&!dn.sala.emp&&dn.sala.estado==='sala'&&dn.sala.jugadores.includes(null));
      }
      envia({t:'amigos',...v,aviso});
    }
    // presentes solo lo ven sus amigos; al cerrar se quita
    const salir_=()=>{if(yoSoy&&presentes.get(yoSoy.toLowerCase())===yoConn)presentes.delete(yoSoy.toLowerCase())};
    function cierraConexion(){salir_();cerrada=true;const j=mio();if(j){j.envia=null;j.perdido=ahora();j.listo=false;avisa(s)}}
    return{recibe,cierra:cierraConexion};
  }

  // se llama unas 60 veces por segundo
  let ultimo=ahora(),acumulado=0;
  function tic(){
    const t=ahora();acumulado=Math.min(.25,acumulado+(t-ultimo)/1000);ultimo=t;
    let pasos=0;while(acumulado>=DT){acumulado-=DT;pasos++}
    // un error en una sala la cierra a ella; las demás siguen
    for(const s of salas.values())try{
      // en emparejamiento hay 90 s para volver (también a media carrera); después cuenta como abandono
      const vivo=s.emp&&!s.emp.acabado&&s.emp.fase!=='buscando';
      s.jugadores.forEach((j,i)=>{if(j&&j.token&&!j.envia&&j.perdido!==null&&t-j.perdido>(vivo?VUELVE:ESPERA)&&(vivo||s.estado!=='carrera')){j.perdido=null;sale(s,i)}});
      if(s.emp&&salas.has(s.code))torneo(s);
      if(s.calibrando&&ahora()>=s.calibraHasta&&salas.has(s.code))empieza(s);
      for(let n=0;n<pasos&&s.estado==='carrera'&&!espera(s)&&salas.has(s.code);n++)paso(s);
      votacion(s);
      if(!s.jugadores.some(j=>j&&j.envia)&&!s.jugadores.some(j=>j&&j.perdido!==null))salas.delete(s.code);
    }catch(e){console.error('Sala cerrada por un error:',e.stack||e.message);salas.delete(s.code);try{todos(s,{t:'cerrada',m:'La sala tuvo un error. Creen otra'})}catch{}}
  }
  return{conecta,tic,salas};
}
module.exports={crearSalas,gana};
