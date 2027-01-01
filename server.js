// Servidor en tu computadora. Tres formas de usarlo:
//   npm start                   celulares en tu misma red wifi
//   npm run tailscale           cualquiera que escanee el QR, desde cualquier red (Tailscale Funnel)
//   npm run tailscale-privado   solo equipos de tu red privada de Tailscale (Tailscale Serve)
//   npm run en-linea            en un servidor de internet: carreras privadas entre casas
const zlib=require('zlib'),http=require('http'),https=require('https'),fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto');
const{spawn,execFileSync}=require('child_process');
const{WebSocketServer}=require('ws');
const{atiende}=require('./lib/cuentas.js');
require('./cliente/recorta.js');
const{almacenRemoto}=require('./lib/almacen.js');
const reportes=require('./lib/reportes.js');

const modo=process.argv.includes('--en-linea')?'enlinea':process.argv.includes('--funnel')?'funnel':process.argv.includes('--serve')?'serve':'red';
// el alojamiento (Render, Railway, Fly...) dice en qué puerto escuchar y pone el certificado
const PUERTO=+process.env.PORT||3000;
const azar=n=>Array.from(crypto.randomBytes(n),b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('');
const CODIGO=azar(8),CLAVE=azar(12); // el código va en el QR; la clave solo la tiene la computadora

let base,dominio,tailscale;
if(modo==='enlinea')base='';
else if(modo==='red'){
  const ip=Object.values(os.networkInterfaces()).flat().find(n=>n.family==='IPv4'&&!n.internal&&!n.address.startsWith('100.'))?.address||'localhost';
  base=`https://${ip}:${PUERTO}`;
}else{
  for(const cmd of ['tailscale','/Applications/Tailscale.app/Contents/MacOS/Tailscale','C:\\Program Files\\Tailscale\\tailscale.exe']){
    try{dominio=JSON.parse(execFileSync(cmd,['status','--json'],{stdio:['ignore','pipe','ignore']})).Self.DNSName.replace(/\.$/,'');tailscale=cmd;break}catch{}
  }
  if(!dominio){console.error('No encuentro Tailscale. Instálalo desde https://tailscale.com/download, inicia sesión y vuelve a intentar.');process.exit(1)}
  base=`https://${dominio}`;
}
const url=`${base}/?c=${CODIGO}`;

// cuentas: en Upstash si están las variables; si no, en datos/cuentas.json
const ARCHIVO=path.join(__dirname,'datos','cuentas.json');
let cuentas={};try{cuentas=JSON.parse(fs.readFileSync(ARCHIVO,'utf8'))}catch(e){if(e.code!=='ENOENT'){console.error('datos/cuentas.json está dañado; revísalo antes de continuar.');process.exit(1)}}
const enArchivo={
  async leer(k){const c=Object.hasOwn(cuentas,k)&&cuentas[k];return c?{valor:structuredClone(c.valor),marca:c.marca}:null},
  async borrar(k){delete cuentas[k];fs.writeFileSync(ARCHIVO+'.tmp',JSON.stringify(cuentas));fs.renameSync(ARCHIVO+'.tmp',ARCHIVO)},
  async escribir(k,valor,marca){
    const c=Object.hasOwn(cuentas,k)?cuentas[k]:null;
    if(marca===null?c:!c||c.marca!==marca)return false;
    cuentas[k]={valor,marca:(c?c.marca:0)+1};
    fs.mkdirSync(path.dirname(ARCHIVO),{recursive:true});fs.writeFileSync(ARCHIVO+'.tmp',JSON.stringify(cuentas));fs.renameSync(ARCHIVO+'.tmp',ARCHIVO);
    return true;
  }};
const remoto=almacenRemoto(process.env),almacen=remoto||enArchivo;
// el competitivo necesita una base que no se borre; RANGOS_ARCHIVO=1 lo permite en tu computadora
const rangos=remoto||process.env.RANGOS_ARCHIVO==='1'?require('./lib/rangos.js').creaRangos(almacen):null;
const amigos=rangos?require('./lib/amigos.js').creaAmigos(almacen,rangos):null;
// récords mundiales: igual que el competitivo, solo con base permanente
const records=rangos?require('./lib/records.js').creaRecords(almacen,5+require('./sim/circuitos.js').CIRCUITOS.length):null;
if(!rangos&&modo==='enlinea')console.log('Competitivo desactivado: faltan UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN');
console.log(remoto?'Cuentas guardadas en Upstash':'Cuentas guardadas en archivo (se pierden si el alojamiento borra el disco)');

// Tailscale y los alojamientos ponen la dirección real al final de x-forwarded-for; en Wi-Fi esa cabecera se puede inventar
let ipVista=false;
function ipDe(q){
  const x=modo!=='red'&&q.headers['x-forwarded-for'];
  // una sola vez y con las direcciones tapadas: sirve para ver qué pone el alojamiento sin guardar datos personales
  if(x&&!ipVista){ipVista=true;const v=String(x).split(',');console.log(`x-forwarded-for trae ${v.length}: `+v.map(d=>d.trim().split(/[.:]/).slice(0,2).join('.')+'.*').join(' , '))}
  return String(x||q.socket.remoteAddress).split(',').pop().trim();
}
// una dirección inválida (por ejemplo "//") no debe tumbar el servidor
const urlDe=(req,base)=>{try{return new URL(req.url,base)}catch{return null}};
// un mensaje que provoca un error se descarta; el servidor sigue
const sinCaer=hacer=>(...a)=>{try{hacer(...a)}catch(e){console.error('Mensaje descartado:',e.message)}};
// la cuenta ya se borró: la limpieza se reintenta y, si falla, queda anotada
async function limpia(que,hacer){
  for(let i=0;i<3;i++)try{return await hacer()}catch(e){if(i===2)console.error(`No se pudo limpiar ${que} de una cuenta borrada:`,e.message);else await new Promise(r=>setTimeout(r,500*(i+1)))}
}
let ventana=0,horaAltas=0;const pedidos=new Map(),altas=new Map();
function api(q,r){
  const responde=(estado,cuerpo)=>{r.writeHead(estado,{'Content-Type':'application/json'});r.end(JSON.stringify(cuerpo))};
  const minuto=Math.floor(Date.now()/60000);if(minuto!==ventana){ventana=minuto;pedidos.clear()}
  const ip=ipDe(q),n=(pedidos.get(ip)||0)+1;pedidos.set(ip,n);
  if(n>120)return responde(429,{error:'Demasiadas peticiones. Espera un minuto'});
  // cuentas nuevas: 4 por hora por conexión; las que fallan no cuentan
  const tope={'/api/registro':4,'/api/reporte':5,'/api/reportes':10}[q.url];
  if(tope){
    const hora=Math.floor(Date.now()/3600000);if(hora!==horaAltas){horaAltas=hora;altas.clear()}
    const k=q.url+' '+ip,a=(altas.get(k)||0)+1;altas.set(k,a);
    if(a>tope)return responde(429,{error:q.url==='/api/registro'?'Demasiadas cuentas nuevas. Espera una hora':'Demasiados intentos. Espera una hora'});
  }
  let texto='';
  q.on('data',t=>{texto+=t;if(texto.length>4000)q.destroy()});
  q.on('end',async()=>{
    let d=null;try{d=JSON.parse(texto)}catch{}
    try{const x=/^\/api\/(records|salidavuelta|vuelta)$/.test(q.url)?records?await records.api(q.url.slice(5),d):{estado:200,cuerpo:{desactivado:true}}:/^\/api\/reportes?$/.test(q.url)?await reportes.atiende(almacen,q.url.slice(5),d,process.env.CLAVE_REPORTES):await atiende(almacen,q.url.slice(5),d,Date.now(),ip);if(q.url==='/api/registro'&&x.estado!==200){const k=q.url+' '+ip;altas.set(k,(altas.get(k)||1)-1)}if(x.cuerpo.borrada&&rangos){await limpia('el rango',()=>rangos.borra(d.alias.trim()));await limpia('los amigos',()=>amigos.borra(d.alias.trim()))}if(x.cuerpo.borrada&&records)await limpia('los récords',()=>records.borra(d.alias.trim(),x.vueltas));responde(x.estado,x.cuerpo)}catch(e){console.error(e.message);responde(500,{error:'No se pudo guardar'})}
  });
}
const hechos=new Map(); // ruta -> última versión ya comprimida
function pagina(q,r){
  const ruta=q.url.split('?')[0];
  if(q.method==='POST'&&/^\/api\/[a-z]+$/.test(ruta))return api(q,r);
  if(ruta==='/reportes'){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return r.end(reportes.PAGINA)}
  // solo se entregan la página y los archivos del juego
  const js=/^\/(sim|cliente)\/[a-z-]+\.js$/.test(ruta);
  if(ruta!=='/'&&ruta!=='/index.html'&&!js){r.writeHead(404);return r.end()}
  fs.readFile(path.join(__dirname,js?ruta:'index.html'),'utf8',(e,datos)=>{
    if(e){r.writeHead(404);return r.end()}
    // en línea, cada computadora enlaza su celular como en la página pública
    const texto=js?datos:datos.replace('<script',(modo==='enlinea'?'<script>window.ENLINEA=1;window.RANKED='+(rangos?1:0)+'</script>':'<script>window.SERVIDOR=1</script>')+'<script');
    // el navegador pregunta siempre si cambió (no-cache): una versión nueva se baja de inmediato
    const etag='W/"'+crypto.createHash('sha1').update(texto).digest('base64url')+'"';
    let h=hechos.get(ruta);if(!h||h.etag!==etag)hechos.set(ruta,h={etag,texto,gz:zlib.gzipSync(texto)});
    const cab={'Content-Type':(js?'text/javascript':'text/html')+'; charset=utf-8','Cache-Control':'no-cache',ETag:etag,Vary:'Accept-Encoding'};
    if(q.headers['if-none-match']===etag){r.writeHead(304,cab);return r.end()}
    const gz=/\bgzip\b/.test(q.headers['accept-encoding']||'');
    if(gz)cab['Content-Encoding']='gzip';
    r.writeHead(200,cab);r.end(gz?h.gz:h.texto);
  });
}

let srv;
if(modo==='red'){
  const pem=require('selfsigned').generate([{name:'commonName',value:'localhost'}],{days:365,keySize:2048});
  srv=https.createServer({key:pem.private,cert:pem.cert},pagina);
}else srv=http.createServer(pagina); // Tailscale pone el certificado y solo entra por esta computadora

const wss=new WebSocketServer({server:srv,maxPayload:modo==='enlinea'?4096:16384});
// sin esto, un mensaje demasiado grande apaga el servidor entero
wss.on('connection',s=>s.on('error',()=>{}));
if(modo==='enlinea'){
  const salas=require('./lib/salas.js').crearSalas({rangos,amigos,records,compras:(a,t)=>require('./lib/cuentas.js').comprasDe(almacen,a,t)}),porIp=new Map(),malas=new Map(); // malas: intentos de amigos con sesión inválida
  setInterval(()=>salas.tic(),1000/60);setInterval(()=>{porIp.clear();malas.clear()},60000);
  // conexiones abiertas a la vez por internet: margen para una casa o un salón, sin que uno solo llene las 100 salas
  const abiertas=new Map(),TOPE_IP=30;
  wss.on('connection',(s,req)=>{
    if(urlDe(req,'http://x')?.pathname!=='/sala')return s.close(4001,'no autorizado');
    const ip=ipDe(req),van=abiertas.get(ip)||0;
    if(van>=TOPE_IP){s.send(JSON.stringify({t:'error',m:'Demasiadas conexiones desde tu internet'}));return s.close(4008,'demasiadas conexiones')}
    abiertas.set(ip,van+1);s.on('close',()=>{const n=abiertas.get(ip)-1;n?abiertas.set(ip,n):abiertas.delete(ip)});
    const c=salas.conecta(o=>{if(s.readyState===1&&s.bufferedAmount<65536)s.send(JSON.stringify(o))},{
      // se aparta un intento antes de comprobar la sesión y se devuelve si era válida
      prueba(){const n=malas.get(ip)||0;if(n>=20)return false;malas.set(ip,n+1);return true},
      acierta(){const n=malas.get(ip);if(n)malas.set(ip,n-1)}});
    let cuenta=0;const reloj=setInterval(()=>cuenta=0,1000);
    s.on('message',sinCaer(m=>{
      if(++cuenta>90)return; // más de 90 mensajes por segundo no es un jugador
      let d;try{d=JSON.parse(m)}catch{return}
      // límite de intentos para que no se adivinen códigos
      if(d&&(d.t==='unir'||d.t==='crear'||d.t==='volver'||d.t==='buscar'||d.t==='rangos')){const n=(porIp.get(ip)||0)+1;porIp.set(ip,n);if(n>40)return s.send(JSON.stringify({t:'error',m:'Demasiados intentos. Espera un minuto'}))}
      c.recibe(d);
    }));
    s.on('close',()=>{clearInterval(reloj);c.cierra()});
  });
}else{
const control=[],visto=[];
wss.on('connection',(s,req)=>{
  const q=urlDe(req,'https://x')?.searchParams;if(!q)return s.close(4001,'no autorizado');
  const pc=q.has('pc'),j=Math.max(1,Math.min(4,+q.get('j')||1));
  const local=['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
  if(pc?!(q.get('clave')===CLAVE||modo==='red'&&local):q.get('c')!==CODIGO)return s.close(4001,'no autorizado');
  s.pc=pc;
  if(pc)s.send(JSON.stringify({url}));
  s.on('message',sinCaer(m=>{
    let d;try{d=JSON.parse(m)}catch{return}
    if(!d)return;
    if(pc){const c=control[d.para];if(c&&c.readyState===1)c.send(m.toString());return}
    if(d.s===undefined)return;
    // cada jugador tiene un solo celular a la vez
    if(!control[j]||control[j].readyState!==1||Date.now()-visto[j]>2000)control[j]=s;
    if(s!==control[j])return s.send(JSON.stringify({ocupado:1}));
    visto[j]=Date.now();
    const t=JSON.stringify({...recorta(d),j});
    wss.clients.forEach(c=>c.pc&&c.readyState===1&&c.send(t));
  }));
});
}

srv.listen(PUERTO,modo==='red'||modo==='enlinea'?undefined:'127.0.0.1',()=>{
  if(modo==='enlinea')return console.log(`Juego en línea escuchando en el puerto ${PUERTO}`);
  console.log(`\nComputadora: ${modo==='red'?`https://localhost:${PUERTO}`:`http://localhost:${PUERTO}/?clave=${CLAVE}`}`);
  console.log(`Celulares:   escanea el QR de la sala (${url})\n`);
  if(modo==='red')return;
  const p=spawn(tailscale,[modo,String(PUERTO)],{stdio:'inherit'});
  p.on('exit',c=>{console.error(`Tailscale ${modo} se detuvo (código ${c}). Revisa el mensaje de arriba.`);process.exit(1)});
  for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>{p.removeAllListeners('exit');p.kill();process.exit()});
});
