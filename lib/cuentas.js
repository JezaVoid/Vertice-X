// Cuentas opcionales: alias + PIN. El PIN nunca se guarda tal cual.
// "almacen" es { leer(clave) -> {valor,marca}|null, escribir(clave,valor,marca) -> true|false }
// (marca=null significa "solo si no existe"), más borrar(clave), así sirve igual en Upstash y en tu computadora.
const crypto=require('crypto');
require('../cliente/tienda.js');
const{PRECIOS,premio,ofensivo,RETOS,cumple,sube,retoDelDia,CAJAS,sortea,reclama}=globalThis.TIENDA;

const ALIAS=/^[\p{L}\p{N} _.-]{2,12}$/u,PIN=/^\d{6}$/;
const clave=a=>'u_'+Buffer.from(a.toLowerCase()).toString('base64url');
const resumen=t=>crypto.createHash('sha256').update(t).digest('hex');
// asíncrono para no detener las carreras; mismo resultado que antes
const cifra=(pin,sal)=>new Promise((ok,no)=>crypto.scrypt(pin,sal,32,(e,k)=>e?no(e):ok(k.toString('hex'))));
const error=(estado,mensaje)=>({estado,cuerpo:{error:mensaje}});
const publico=u=>({alias:u.alias,secas:u.secas||0,puntos:u.puntos,compras:u.compras,equipo:u.equipo,carreras:u.carreras,victorias:u.victorias,retos:u.retos||[],xp:u.xp||0,pase:u.pase||[]});
const listo=(u,extra)=>({estado:200,cuerpo:{...publico(u),...extra}});
const equipoValido=e=>e&&typeof e==='object'&&JSON.stringify(e).length<600?e:null;
function sesion(u){const t=crypto.randomBytes(24).toString('hex');u.sesiones=[...u.sesiones,resumen(t)].slice(-5);return t}
// lo ganado como invitado se conserva al registrarse, con un tope
function deInvitado(g){
  const compras=[...new Set(Array.isArray(g&&g.compras)?g.compras:[])].filter(id=>Object.hasOwn(PRECIOS,id)&&id[0]!=='m'); // los autos solo se consiguen con cuenta
  let gastado=0;const validas=compras.filter(id=>(gastado+=PRECIOS[id])<=3000);
  return{xp:Math.max(0,Math.min(1500,Math.floor(+(g&&g.xp)||0))),retos:RETOS.map(x=>x[0]).filter(id=>Array.isArray(g&&g.retos)&&g.retos.includes(id)),puntos:Math.max(0,Math.min(1500,Math.floor(+(g&&g.puntos)||0))),compras:validas};
}

// boleto del reto: firma de la hora de salida, para que no entre un tiempo sin haberlo podido correr.
// shortcut: no impide que un programa espere y mienta; para eso el servidor tendría que correr el reto
async function secreto(almacen){
  for(let i=0;i<2;i++){const hay=await almacen.leer('secreto');if(hay)return hay.valor.k;await almacen.escribir('secreto',{k:crypto.randomBytes(32).toString('hex')},null)}
  throw new Error('sin secreto');
}
const firma=(k,texto)=>crypto.createHmac('sha256',k).update(texto).digest('hex');
// contraseñas fallidas: 5 por conexión (en memoria, no se guarda la IP) y 30 en total por cuenta
const intentos=new Map();
const bloqueada=(u,o,ahora)=>u.hasta>ahora||(intentos.get(o+'|'+u.alias)||[0,0])[1]>ahora;
function fallo(u,o,ahora){
  const c=o+'|'+u.alias,e=intentos.get(c)||[0,0];if(++e[0]>=5){e[0]=0;e[1]=ahora+600000}
  intentos.delete(c);intentos.set(c,e);if(intentos.size>5000)intentos.delete(intentos.keys().next().value);
  if(++u.fallos>=30){u.fallos=0;u.hasta=ahora+600000}
}

// tabla del reto del día: el mejor tiempo de cada alias. No necesita cuenta
async function diario(almacen,accion,d,ahora){
  const dias=[-1,0,1].map(x=>new Date(ahora+x*86400000).toISOString().slice(0,10));
  if(!d||!dias.includes(d.fecha))return error(400,'Fecha no válida');
  const k='d_'+d.fecha;
  if(accion==='salida')return{estado:200,cuerpo:{boleto:ahora+'.'+firma(await secreto(almacen),d.fecha+'.'+ahora)}};
  for(let intento=0;intento<4;intento++){
    const hay=await almacen.leer(k),lista=hay?hay.valor.lista:[];
    if(accion==='tabla')return{estado:200,cuerpo:{lista}};
    const alias=typeof d.alias==='string'?d.alias.trim():'',t=+d.t,reto=retoDelDia(d.fecha);
    if(!ALIAS.test(alias)||ofensivo(alias))return error(400,'Elige otro alias');
    if(!(t>=reto.piso&&t<=900))return error(400,'Tiempo no válido');
    const[salida,sello]=String(d.boleto||'').split('.');
    // la mejor vuelta cuenta desde la segunda: tuvieron que pasar al menos dos
    if(sello!==firma(await secreto(almacen),d.fecha+'.'+salida)||!(ahora-salida>=2000*t))return error(400,'No se pudo comprobar el tiempo');
    const mio=lista.find(x=>x.alias.toLowerCase()===alias.toLowerCase());
    if(mio&&mio.t<=t)return{estado:200,cuerpo:{lista}};
    const nueva=[...lista.filter(x=>x!==mio),{alias,t:Math.round(t*1000)/1000}].sort((a,b)=>a.t-b.t).slice(0,20);
    if(await almacen.escribir(k,{lista:nueva},hay?hay.marca:null))return{estado:200,cuerpo:{lista:nueva}};
  }
  return error(503,'Intenta de nuevo');
}

// carreras en línea: el resultado lo anota el servidor y solo su jugador conoce el número
// shortcut: en memoria; si el servidor se reinicia antes del cobro, esa carrera no paga
const enLinea=new Map();
function anotaCarrera(id,r){enLinea.set(id,r);if(enLinea.size>5000)enLinea.delete(enLinea.keys().next().value)}

async function atiende(almacen,accion,d,ahora=Date.now(),origen=''){
  if(accion==='tabla'||accion==='salida'||accion==='diario')return diario(almacen,accion,d,ahora);
  if(!d||typeof d.alias!=='string'||!ALIAS.test(d.alias.trim()))return error(400,'El alias debe tener de 2 a 12 letras o números');
  const alias=d.alias.trim(),k=clave(alias);
  if(accion==='registro'){
    if(!PIN.test(d.pin))return error(400,'El PIN debe tener 6 números');
    if(ofensivo(alias))return error(400,'Elige otro alias');
    const sal=crypto.randomBytes(16).toString('hex'),g=deInvitado(d.invitado);
    const u={alias,sal,pin:await cifra(d.pin,sal),...g,equipo:equipoValido(d.equipo),carreras:0,victorias:0,premios:[],ultima:0,dia:0,hoy:0,fallos:0,hasta:0,sesiones:[]};
    const token=sesion(u);
    return await almacen.escribir(k,u,null)?listo(u,{token}):error(409,'Ese alias ya está registrado');
  }
  // lo demás modifica una cuenta: si alguien más escribió a la vez, se repite
  for(let intento=0;intento<4;intento++){
    const hay=await almacen.leer(k);if(!hay)return error(401,'Alias o PIN incorrectos');
    const u=hay.valor,guarda=()=>almacen.escribir(k,u,hay.marca);
    if(accion==='entrar'){
      if(bloqueada(u,origen,ahora))return error(429,'Demasiados intentos. Espera 10 minutos');
      if(!PIN.test(d.pin)||!crypto.timingSafeEqual(Buffer.from(await cifra(d.pin,u.sal)),Buffer.from(u.pin))){
        fallo(u,origen,ahora);
        if(!await guarda())continue;return error(401,'Alias o PIN incorrectos')}
      u.fallos=0;intentos.delete(origen+'|'+u.alias);const token=sesion(u);
      if(!await guarda())continue;return listo(u,{token});
    }
    if(typeof d.token!=='string'||!u.sesiones.includes(resumen(d.token)))return error(401,'Vuelve a iniciar sesión');
    let extra={};
    if(accion==='borrar'){
      if(bloqueada(u,origen,ahora))return error(429,'Demasiados intentos. Espera 10 minutos');
      if(!PIN.test(d.pin)||!crypto.timingSafeEqual(Buffer.from(await cifra(d.pin,u.sal)),Buffer.from(u.pin))){
        fallo(u,origen,ahora);
        if(!await guarda())continue;return error(403,'PIN incorrecto')}
      await almacen.borrar(k);return{estado:200,cuerpo:{borrada:true},vueltas:Object.keys(u.vueltas||{})};
    }
    if(accion==='yo')return listo(u);
    else if(accion==='comprar'){
      if(!Object.hasOwn(PRECIOS,d.item))return error(400,'Ese artículo no existe');
      if(u.compras.includes(d.item))return listo(u);
      if(!globalThis.TIENDA.enTienda(d.item,ahora))return error(409,'Hoy no está en la tienda');
      if(u.puntos<PRECIOS[d.item])return error(402,'No te alcanzan los puntos');
      u.puntos-=PRECIOS[d.item];u.compras.push(d.item);
    }else if(accion==='abrir'){
      if(!Object.hasOwn(CAJAS,d.caja))return error(400,'Ese contenedor no existe');
      if(ahora-(u.abierto||0)<2000)return error(429,'Espera un momento');
      if(u.puntos<CAJAS[d.caja].precio)return error(402,'No te alcanzan los puntos');
      const premio=sortea(d.caja,u.compras,u.secas||0,crypto.randomInt,globalThis.TIENDA.semillaDe(u));
      if(!premio)return error(409,'Ya tienes todo lo de los contenedores');
      u.puntos-=CAJAS[d.caja].precio;u.compras.push(premio.id);u.abierto=ahora;u.secas=premio.rareza==='legendaria'?0:(u.secas||0)+1;
      extra={premio};
    }else if(accion==='pase'){
      const r=reclama(u,d.nivel);if(r.error)return error(409,r.error);
      extra={reclamado:r};
    }else if(accion==='equipo'){
      u.equipo=equipoValido(d.equipo);
    }else if(accion==='carrera'){
      let r=d.premio||{},local=true;
      // en línea no vale lo que diga el navegador, solo lo que vio el servidor
      if(typeof r.id==='string'&&r.id.startsWith('sala-')){const visto=enLinea.get(r.id);if(!visto)return listo(u,{ganados:0});r={...visto,id:r.id};local=false}
      const n=Math.floor(+r.n),pos=Math.floor(+r.pos);
      if(typeof r.id!=='string'||r.id.length>40||!(n>=1&&n<=10&&pos>=1&&pos<=n))return error(400,'Resultado no válido');
      // límites contra abusos: no repetir carrera, una por minuto y un máximo diario
      if(u.premios.includes(r.id))return listo(u,{ganados:0});
      // una carrera local no se puede comprobar: espera más larga y tope diario menor
      if(ahora-u.ultima<(local?180000:60000))return listo(u,{ganados:0});
      const hoy=Math.floor(ahora/86400000);if(u.dia!==hoy){u.dia=hoy;u.hoy=0;u.hoyLocal=0}
      const ganados=Math.max(0,Math.min(premio({n,pos,fin:!!r.fin,vr:!!r.vr,limpio:!!r.limpio}),3000-u.hoy,local?1000-(u.hoyLocal||0):3000));
      if(local)u.hoyLocal=(u.hoyLocal||0)+ganados;
      u.puntos+=ganados;u.hoy+=ganados;u.ultima=ahora;u.carreras++;if(r.fin&&pos===1)u.victorias++;
      u.premios=[...u.premios,r.id].slice(-20);
      // los retos los decide el servidor y suman una sola vez
      u.metas=(u.metas||0)+(r.fin?1:0);u.retos=u.retos||[];
      const nuevos=cumple({fin:!!r.fin,vr:!!r.vr,limpio:!!r.limpio,pos},u);
      for(const x of nuevos){u.retos.push(x[0]);u.puntos+=x[2]}
      // sin puntos (tope del día) tampoco hay experiencia para el pase
      const subida=sube(u,{fin:!!r.fin&&ganados>0,n,pos});
      extra={ganados,retos:nuevos.map(x=>x[1]),subida};
    }else return error(404,'No existe');
    if(await guarda())return listo(u,extra);
  }
  return error(503,'Intenta de nuevo');
}
// lo comprado por una sesión válida (las salas en línea no creen lo que diga el navegador)
async function comprasDe(almacen,alias,token){
  if(!token||!ALIAS.test(alias))return[];
  const u=(await almacen.leer(clave(alias)))?.valor;
  return u&&u.sesiones.includes(resumen(token))?u.compras:[];
}
module.exports={comprasDe,atiende,anotaCarrera,clave,secreto,firma};
