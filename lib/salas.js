// Carreras en línea privadas: salas con código. La carrera se decide aquí, en el servidor.
const crypto=require('crypto');
const THREE=require('three');
const{crearCarrera,N_AUTOS,ESTILOS,sorteaTiempo,mojado}=require('../sim/reglas.js');
require('./cuentas.js'); // carga TIENDA (filtro de alias)
const{ofensivo}=globalThis.TIENDA;

// quien no votó se suma al azar a uno de los ya votados; gana el más votado y el empate se sortea
function gana(votos,sorteo=crypto.randomInt){
  const dados=[...new Set(votos.filter(v=>v!==null))];
  if(!dados.length)return sorteo(PISTAS);
  const n=new Map();for(let v of votos){if(v===null)v=dados[sorteo(dados.length)];n.set(v,(n.get(v)||0)+1)}
  const max=Math.max(...n.values()),mejores=[...n.keys()].filter(k=>n.get(k)===max);
  return mejores[sorteo(mejores.length)];
}
const LUGARES=Array.from({length:N_AUTOS},(x,i)=>i);
const DT=1/60,ESPERA=30000,VOTO=30000,PREPARA=15000,LIMITE=35,MAX_SALAS=100,PISTAS_MAX=15,PISTAS=PISTAS_MAX;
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

function crearSalas({ahora=Date.now}={}){
  const salas=new Map();
  const manda=(j,o)=>{if(j.envia)j.envia(o)};
  const todos=(s,o)=>s.jugadores.forEach(j=>j&&manda(j,o));
  const estado=s=>({t:'sala',code:s.code,anfitrion:s.anfitrion,cfg:s.cfg,estado:s.estado,calibrando:!!s.calibrando,elegido:s.elegido??null,
    voto:s.voto?{ms:Math.max(0,s.voto.fin-ahora()),votos:s.voto.votos}:null,
    jugadores:s.jugadores.map(j=>j&&{...j.perfil,listo:j.listo,cargado:j.cargado===s.cfg.pista,conectado:!!j.envia,calibrado:!!j.calibrado,ping:j.ping,retirado:j.retirado})});
  const avisa=s=>s.jugadores.forEach((j,yo)=>j&&manda(j,{...estado(s),yo,token:j.token}));

  function cierra(s,motivo){todos(s,{t:'cerrada',m:motivo});salas.delete(s.code)}
  function sale(s,i,motivo){
    const j=s.jugadores[i];if(!j)return;
    if(motivo)manda(j,{t:'cerrada',m:motivo});
    if(i===s.anfitrion)return cierra(s,'El anfitrión salió de la sala');
    if(s.estado==='carrera'){j.retirado=true;j.envia=null;j.token=null;s.S.autos[i].ausente=true;s.S.autos[i].p.set(5000+i*40,0,5000)}
    else{s.jugadores[i]=null;if(s.voto)s.voto.votos[i]=null}
    avisa(s);revisa(s);
  }
  // tras el aviso de salida, la carrera empieza cuando todos calibraron
  const revisa=s=>{if(s.calibrando&&s.jugadores.every(j=>!j||j.calibrado))empieza(s)};

  // votación del circuito: empieza cuando todos están listos; la decide el servidor
  function votacion(s){
    const hay=s.jugadores.map((j,i)=>j?i:-1).filter(i=>i>=0);
    if(!s.voto){
      if(s.estado!=='sala'||s.calibrando||ahora()<(s.pausa||0)||!hay.length||hay.some(i=>!s.jugadores[i].envia||!s.jugadores[i].listo))return;
      s.voto={fin:ahora()+VOTO,votos:Array(N_AUTOS).fill(null)};s.elegido=null;return avisa(s);
    }
    const conectados=hay.filter(i=>s.jugadores[i].envia);
    if(ahora()<s.voto.fin&&!conectados.every(i=>s.voto.votos[i]!==null))return;
    s.elegido=s.cfg.pista=gana(hay.map(i=>s.voto.votos[i]));
    s.voto=null;s.calibrando=true;hay.forEach(i=>s.jugadores[i].calibrado=false);avisa(s);
  }

  function empieza(s){
    const{pista,vueltas,dif,rivales}=s.cfg;
    const humanos=s.jugadores.map((j,i)=>j?i:-1).filter(i=>i>=0);
    s.vueltas_=(s.vueltas_||0)+1;
    const orden=[...humanos.map((h,k)=>humanos[(k+s.vueltas_)%humanos.length]),...LUGARES.filter(i=>!humanos.includes(i))];
    const S=crearCarrera({THREE,pista,parrilla:orden,pilotos:LUGARES.map(i=>({humano:!!s.jugadores[i],estilo:ESTILOS[i],carril:i%2?3:-3}))});
    S.autos.forEach((a,i)=>{const j=s.jugadores[i];if(j){a.ay=j.perfil.ay;j.mando=null;j.visto=ahora();j.n=0;j.q=j.v=null;j.pideRecta=j.pideVolver=false;j.retirado=false}else if(!rivales){a.ausente=true;a.p.set(5000+i*40,0,5000)}});
    const tiempo=sorteaTiempo();S.lluvia=mojado(tiempo.clima);s.tiempo=tiempo; // un solo sorteo para toda la sala
    S.largar(vueltas,dif);
    humanos.forEach(i=>s.jugadores[i].preparado=false);
    Object.assign(s,{espera:ahora()+PREPARA,S,estado:'carrera',calibrando:false,tic:0,primero:null,parrilla:orden});
    avisa(s);
    todos(s,{t:'salida',pista,vueltas,dif,rivales,apaga:S.apaga,parrilla:orden,tiempo});
  }

  function termina(s){
    const S=s.S;
    for(const a of S.autos)if(!a.ausente&&a.fin===null)a.congelado=S.prog(a);
    const orden=S.autos.map((a,i)=>({a,i})).filter(x=>!x.a.ausente||(s.jugadores[x.i]&&s.jugadores[x.i].retirado))
      .sort((x,y)=>(x.a.ausente?1:0)-(y.a.ausente?1:0)||(x.a.fin!==null&&y.a.fin!==null?x.a.fin-y.a.fin:x.a.fin!==null?-1:y.a.fin!==null?1:S.prog(y.a)-S.prog(x.a)))
      .map(({a,i})=>({i,fin:a.fin,mejor:a.mejor,castigo:a.castigo,retirado:!!a.ausente}));
    s.estado='sala';s.S=null;s.pausa=ahora()+1500; // margen para que cada celular quite su LISTO anterior
    s.jugadores.forEach((j,i)=>{if(!j)return;if(j.retirado&&!j.token)s.jugadores[i]=null;else{j.listo=false;j.retirado=false}});
    todos(s,{t:'fin',orden});avisa(s);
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
    const pendientes=S.autos.some((a,i)=>s.jugadores[i]&&!a.ausente&&a.fin===null);
    if(S.fase==='carrera'&&(!pendientes||s.primero!==null&&S.T>=s.primero+LIMITE))return termina(s);
    if(++s.tic%2)return; // 30 fotos por segundo
    const autos=S.autos.map(a=>a.ausente?0:[r2(a.p.x),r2(a.p.z),Math.round(a.h*1000)/1000,r1(a.vx),r1(a.vz),a.i,a.n,a.fin,a.castigo,r2(a.dano),Math.round(a.extra),Math.round(a.bat),
      // los sí/no van juntos en un solo número
      !!a.recta|!!a.medio<<1|!!a.cruzo<<2|!!a.ult.derrapa<<3|!!a.ult.fuera<<4|!!a.ult.boost<<5|!!a.roto<<6,r1(a.reb),a.mejor&&r2(a.mejor),r1(a.ult.f||0)]);
    s.jugadores.forEach(j=>j&&manda(j,{t:'foto',T:S.T,fase:S.fase,autos,ack:j.n,hace:s.tic-(j.ticN||0),ev:s.ev,resta:s.primero===null?null:Math.ceil(s.primero+LIMITE-S.T)}));
    s.ev=[];
  }

  // cada conexión: envia(objeto) sale hacia el navegador; recibe y cierra los llama el servidor
  function conecta(envia){
    let s=null,i=-1;
    const error=m=>envia({t:'error',m});
    const entra=(sala,k,token,p)=>{
      s=sala;i=k;const j=s.jugadores[k];
      if(j)Object.assign(j,{envia,perdido:null});
      else s.jugadores[k]={token,envia,perfil:unico(s,k,p),listo:false,cargado:-1,ping:0,perdido:null,n:0};
      avisa(s);
    };
    const mio=()=>s&&salas.get(s.code)===s&&s.jugadores[i]&&s.jugadores[i].envia===envia?s.jugadores[i]:null;
    function recibe(d){
      if(!d||typeof d!=='object')return;
      if(d.t==='ping')return envia({t:'pong',x:num(d.x,0,1e14)});
      if(d.t==='crear'){
        if(mio())return;
        if(salas.size>=MAX_SALAS)return error('El servidor está lleno. Intenta en unos minutos');
        let code;do code=azar(6,'ABCDEFGHJKMNPQRSTUVWXYZ23456789');while(salas.has(code));
        const sala={code,anfitrion:0,estado:'sala',jugadores:Array(N_AUTOS).fill(null),ev:[],cfg:{pista:ent(d.pista,0,PISTAS_MAX-1,0),vueltas:3,dif:1,rivales:true}};
        salas.set(code,sala);return entra(sala,0,azar(24,'abcdefghijkmnpqrstuvwxyz23456789'),perfil(d.perfil));
      }
      if(d.t==='unir'||d.t==='volver'){
        if(mio())return;
        const sala=salas.get(String(d.code||'').toUpperCase().slice(0,6));
        if(!sala)return error('Esa sala no existe o ya se cerró');
        if(d.t==='volver'){
          const k=sala.jugadores.findIndex(j=>j&&j.token&&j.token===d.token);
          if(k<0)return error('Ya no tienes lugar en esa sala');
          entra(sala,k,d.token);
          if(sala.estado==='carrera'){const S=sala.S;envia({t:'salida',...sala.cfg,apaga:S.apaga,parrilla:sala.parrilla,tiempo:sala.tiempo,regreso:true})}
          return;
        }
        if(sala.estado==='carrera'||sala.calibrando||sala.voto)return error('Esa sala está en carrera. Espera a que termine');
        const k=sala.jugadores.findIndex(j=>!j);
        if(k<0)return error('La sala está llena ('+N_AUTOS+' jugadores)');
        return entra(sala,k,azar(24,'abcdefghijkmnpqrstuvwxyz23456789'),perfil(d.perfil));
      }
      const j=mio();if(!j)return;
      const jefe=i===s.anfitrion;
      if(d.t==='mando'){
        if(s.estado!=='carrera')return;
        j.visto=ahora();j.n=ent(d.n,0,1e9,0);j.ticN=s.tic;
        j.mando={s:num(d.s,-1,1,0),a:num(d.a,0,1,0),f:num(d.f,0,1,0),b:!!d.b,o:!!d.o,manual:!!d.manual,porAltura:!!d.porAltura};
        // contadores: cada cambio es una pulsación, aunque se pierda algún mensaje
        const q=ent(d.q,0,1e6,0),v=ent(d.v,0,1e6,0);
        if(j.q!==null&&q!==j.q)j.pideRecta=true;if(j.v!==null&&v!==j.v)j.pideVolver=true;j.q=q;j.v=v;
        return;
      }
      if(d.t==='preparado'){j.preparado=true;return}
      if(d.t==='estado'){
        const antes=JSON.stringify([j.listo,j.cargado,j.perfil]);
        j.ping=ent(d.ping,0,9999,0);j.listo=!!d.listo;j.cargado=ent(d.cargado,-1,PISTAS_MAX-1,-1);if(d.perfil)j.perfil=unico(s,i,perfil(d.perfil));
        if(antes!==JSON.stringify([j.listo,j.cargado,j.perfil]))avisa(s);
        return;
      }
      if(d.t==='voto'&&s.voto){const v=ent(d.i,0,PISTAS_MAX-1,-1);if(v>=0){s.voto.votos[i]=v;avisa(s)}return}
      if(d.t==='cfg'&&jefe&&s.estado==='sala'&&!s.calibrando&&!s.voto){
        const c=d.cfg||{},antes=s.cfg.pista;
        s.cfg={pista:ent(c.pista,0,PISTAS_MAX-1,s.cfg.pista),vueltas:ent(c.vueltas,1,10,s.cfg.vueltas),dif:ent(c.dif,0,2,s.cfg.dif),rivales:c.rivales===undefined?s.cfg.rivales:!!c.rivales};
        if(antes!==s.cfg.pista)s.jugadores.forEach(x=>x&&(x.listo=false));
        return avisa(s);
      }
      if(d.t==='sacar'&&jefe){const k=ent(d.i,0,N_AUTOS-1,-1);if(k>=0&&k!==s.anfitrion)sale(s,k,'El anfitrión te sacó de la sala');return}
      if(d.t==='empezar'&&jefe&&s.estado==='sala'&&!s.voto){
        if(s.calibrando)return d.ya?empieza(s):undefined; // el anfitrión no espera más
        const hay=s.jugadores.filter(Boolean);
        if(hay.some(x=>!x.envia||!x.listo||x.cargado!==s.cfg.pista))return error('Falta que todos estén listos');
        if(!d.calibra)return empieza(s); // revancha: sin calibrar otra vez
        s.calibrando=true;hay.forEach(x=>x.calibrado=false);return avisa(s);
      }
      if(d.t==='cancelar'&&jefe&&s.calibrando){s.calibrando=false;s.pausa=ahora()+1500;s.jugadores.forEach(x=>x&&(x.listo=false));return avisa(s)}
      if(d.t==='calibrado'&&s.calibrando){j.calibrado=true;avisa(s);return revisa(s)}
      if(d.t==='salir'){sale(s,i);s=null}
    }
    function cierraConexion(){const j=mio();if(j){j.envia=null;j.perdido=ahora();j.listo=false;avisa(s)}}
    return{recibe,cierra:cierraConexion};
  }

  // se llama unas 60 veces por segundo
  let ultimo=ahora(),acumulado=0;
  function tic(){
    const t=ahora();acumulado=Math.min(.25,acumulado+(t-ultimo)/1000);ultimo=t;
    let pasos=0;while(acumulado>=DT){acumulado-=DT;pasos++}
    for(const s of salas.values()){
      s.jugadores.forEach((j,i)=>{if(j&&j.token&&!j.envia&&j.perdido!==null&&t-j.perdido>ESPERA){j.perdido=null;sale(s,i)}});
      for(let n=0;n<pasos&&s.estado==='carrera'&&!espera(s)&&salas.has(s.code);n++)paso(s);
      votacion(s);
      if(!s.jugadores.some(j=>j&&j.envia)&&!s.jugadores.some(j=>j&&j.perdido!==null))salas.delete(s.code);
    }
  }
  return{conecta,tic,salas};
}
module.exports={crearSalas,gana};
