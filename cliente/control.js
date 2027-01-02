// Conexión y mando en el celular.
const $=id=>document.getElementById(id);
const sala=new URLSearchParams(location.search).get('c'),ctl=sala!==null;
// qué jugador es este celular (lo trae su propio código QR; sin número es el jugador 1)
const puesto=Math.max(1,Math.min(4,+new URLSearchParams(location.search).get('j')||1));
let ws=null;
// Con server.js (puerto 3000) se usa WebSocket en tu red. En una página publicada, el celular
// y la computadora se conectan directo (WebRTC); PeerJS solo los presenta.
if(window.SERVIDOR||location.port==='3000'){
  const clave=new URLSearchParams(location.search).get('clave')||'';
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+(ctl?'/?j='+puesto+'&c='+encodeURIComponent(sala):'/?pc=1&clave='+encodeURIComponent(clave)));
  // el celular vuelve a intentarlo solo
  ws.onclose=e=>{$('info').textContent='Se perdió la conexión. Recarga la página.';if(ctl&&e.code!==4001)setTimeout(()=>location.reload(),3000)};
  // lo que llegue antes de que cargue el juego (como la dirección del QR) se guarda y se atiende después
  window.PENDIENTES=[];ws.onmessage=e=>PENDIENTES.push(e);
}else if(location.protocol!=='file:')ws=ctl?enlaceCelular(sala):enlaceComputadora();

// servidor de respaldo (TURN), opcional: las claves viven en Netlify, aquí solo llega un permiso temporal
async function respaldo(){
  // en el servidor en línea no existe api/turn
  if(window.PEER_OPTS||window.ENLINEA)return;
  try{const corta=new AbortController();setTimeout(()=>corta.abort(),3000);
    const r=await fetch('api/turn',{method:'POST',body:'{}',signal:corta.signal}),x=await r.json();
    if(x.iceServers&&x.iceServers.length)window.PEER_OPTS={config:{...peerjs.util.defaultConfig,iceServers:[...peerjs.util.defaultConfig.iceServers,...x.iceServers]}};
  }catch(e){}
}

function estado(t){const e=$(ctl?'cstat':'estado');if(e)e.textContent=t}
function sinLibreria(){if(typeof Peer!=='undefined')return false;estado('No se pudo cargar la conexión. Revisa tu internet y recarga.');return true}

function enlaceCelular(codigo){
  let conn=null,visto=0,desde=0,espera=null;
  const yo={get readyState(){return conn&&conn.open?1:0},send(t){conn.send(t)},onmessage:null};
  if(!codigo){estado('Escanea el código que aparece en la computadora.');return yo}
  if(sinLibreria())return yo;
  let peer=null;yo.atascado=()=>!!(conn&&conn.dataChannel&&conn.dataChannel.bufferedAmount>2000);
  const reintentar=()=>{if(!espera)espera=setTimeout(()=>{espera=null;conectar()},1500)};
  function conectar(){
    if(!peer)return;
    if(peer.destroyed)return;
    if(peer.disconnected){peer.reconnect();return reintentar()}
    if(!peer.open)return reintentar();
    if(conn)conn.close();
    estado('Buscando la computadora…');
    const c=conn=peer.connect('verticegp-'+codigo,{reliable:false,metadata:{j:puesto}});desde=Date.now();
    c.on('open',()=>{visto=Date.now();window.VISTO=visto;estado('Conectado con la computadora')});
    c.on('data',t=>{visto=window.VISTO=Date.now();yo.onmessage&&yo.onmessage({data:t})});
  }
  respaldo().then(()=>{peer=new Peer(window.PEER_OPTS);
    peer.on('open',conectar);
    peer.on('error',e=>{if(e.type==='peer-unavailable')estado('No encuentro la computadora. Deja el juego abierto.')})});
  // si la computadora deja de responder (cambio de pista, recarga), se vuelve a conectar solo
  setInterval(()=>{const ahora=Date.now();
    if(conn&&conn.open?ahora-visto>4000:ahora-desde>6000)reintentar()},1000);
  return yo;
}

// por dónde llega el control (celular → computadora) y cuánto tarda ida y vuelta
function rutaDe(informes){
  const r=new Map([...informes.values()].map(x=>[x.id,x])),todos=[...r.values()];
  const t=todos.find(x=>x.type==='transport'&&x.selectedCandidatePairId);
  const par=t?r.get(t.selectedCandidatePairId):todos.find(x=>x.type==='candidate-pair'&&x.nominated&&x.state==='succeeded');
  if(!par)return'';
  const a=(r.get(par.localCandidateId)||{}).candidateType,b=(r.get(par.remoteCandidateId)||{}).candidateType;
  const via=a==='relay'||b==='relay'?'por servidor':a==='host'&&(b==='host'||b==='prflx')?'red local':'por internet';
  const ms=par.currentRoundTripTime;
  return via+(ms===undefined?'':' '+Math.round(ms*1000)+' ms');
}

function enlaceComputadora(){
  const actual=[null,null,null,null],visto=[0,0,0,0];let intentos=0;
  const vivo=n=>actual[n]&&actual[n].open;
  const yo={get readyState(){return actual.some((c,n)=>vivo(n))?1:0},
    send(t,j){actual.forEach((c,n)=>{if(vivo(n)&&(!j||j===n+1))c.send(t)})},onmessage:null};
  if(sinLibreria())return yo;
  const nuevoCodigo=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>'abcdefghjkmnpqrstuvwxyz23456789'[n%31]).join('');
  let codigo;try{codigo=sessionStorage.getItem('sala')}catch(e){}
  codigo=codigo||nuevoCodigo();
  const num=(x,min,max)=>Math.max(min,Math.min(max,+x||0));
  function publicar(){
    try{sessionStorage.setItem('sala',codigo)}catch(e){}
    const url=location.origin+location.pathname+'?c='+codigo;
    window.ENLACE=url;if(window.pintaSala)pintaSala();
    $('url').textContent=url;
    if(typeof QRCode!=='undefined'){$('qr').innerHTML='';new QRCode($('qr'),{text:url,width:132,height:132})}
  }
  // del celular solo se aceptan estos datos (cliente/recorta.js); lo que no venga se queda como estaba
  function abrir(){
    const peer=new Peer('verticegp-'+codigo,window.PEER_OPTS);
    peer.on('open',()=>{intentos=0;publicar()});
    peer.on('disconnected',()=>setTimeout(()=>{if(!peer.destroyed)peer.reconnect()},2000));
    peer.on('error',e=>{
      // tras recargar, el código anterior puede tardar un momento en liberarse
      if(e.type==='unavailable-id'){peer.destroy();if(++intentos>5){codigo=nuevoCodigo();intentos=0}setTimeout(abrir,1500)}
      else if(!yo.readyState)estado('Sin servicio de conexión. Revisa tu internet y recarga.')});
    peer.on('connection',c=>{
      const n=num(c.metadata&&c.metadata.j||1,1,4)-1;
      c.on('data',t=>{
        if(c!==actual[n]){
          if(vivo(n)&&Date.now()-visto[n]<2000)return c.send(JSON.stringify({ocupado:1}));
          actual[n]=c}
        let d;try{d=JSON.parse(t)}catch(e){return}
        if(!d||d.s===undefined)return;
        // los datos pueden llegar desordenados: lo viejo se descarta
        if(d.n){if(d.n<=(c.ultimo||0))return;c.ultimo=d.n}
        visto[n]=Date.now();
        yo.onmessage&&yo.onmessage({data:JSON.stringify({...recorta(d),j:n+1})});
      });
    });
    addEventListener('pagehide',()=>peer.destroy());
  }
  setInterval(()=>{
    yo.send(JSON.stringify({hb:1}));
    Promise.all(actual.map((c,n)=>vivo(n)&&c.peerConnection?c.peerConnection.getStats().then(rutaDe,()=>''):''))
      .then(l=>window.rutaControl=l.filter(Boolean).join(', '));
    if(visto.some(v=>v)&&visto.every(v=>Date.now()-v>3000)){visto.fill(0);estado('Celular sin conectar')}
  },1000);
  respaldo().then(abrir);
  return yo;
}
// mo, co y ok son el auto elegido y el aviso de listo (mo=-1: sin elegir)
const inp={s:0,a:0,m:1,f:0,b:0,o:0,q:0,r:0,mo:-1,co:0,ok:0};
if(ctl){
  for(const k of ['menu','map','aviso','info','portada','semaforo','intro','hud','vel'])$(k).style.display='none';
  $('pad').style.display='grid';
  // el volante responde igual en todos los celulares; 1 = giro completo a 43°, 1.15 = a 37°
  const SENSIBILIDAD=1.15;
  let raw=0,centro=null,dir=0,pantalla=null;
  // si la página se recarga al reconectar, el volante conserva su centro
  const fija=x=>{centro=x;dir=0;try{sessionStorage.setItem('centro',x)}catch(e){}};
  try{const x=sessionStorage.getItem('centro');if(x!==null)centro=+x}catch(e){}
  window.sinPermiso=()=>{if($('sinPermiso'))return;const d=document.createElement('div');d.id='sinPermiso';d.setAttribute('role','alert');
    d.textContent='Sin permiso de movimiento no hay volante. Cierra esta pestaña, vuelve a escanear el código y toca Permitir. (Toca para quitar este aviso)';
    d.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:99;background:#ffd60a;color:#17171a;padding:12px;border-radius:10px;font:700 16px system-ui,sans-serif';
    d.onclick=()=>d.remove();document.body.append(d)};
  const guardar=k=>{try{localStorage.setItem(k,k==='rev'?($(k).checked?'1':''):$(k).value)}catch(e){}};
  const gira=()=>{$('pad').classList.toggle('reves',!!$('rev').checked);document.body.classList.toggle('reves',!!$('rev').checked)};
  for(const k of ['man','rev']){try{const x=localStorage.getItem(k);if(x!==null){if(k==='rev')$(k).checked=!!x;else $(k).value=x}}catch(e){}$(k).oninput=$(k).onchange=()=>{guardar(k);gira()}}
  gira();
  const pedales={f:{dedo:null,meta:0,v:0},a:{dedo:null,meta:0,v:0}};
  const soltar=()=>{for(const p of Object.values(pedales)){p.dedo=null;p.meta=p.v=0}inp.a=inp.f=inp.r=0};
  const vertical=matchMedia('(orientation:portrait)');
  vertical.addEventListener('change',soltar);
  for(const [k,p] of Object.entries(pedales)){
    const el=$(k),medir=e=>{const r=el.getBoundingClientRect(),antes=p.meta;
      // qué tan "arriba" está el dedo; con el control girado, arriba es hacia un lado de la pantalla
      const alto=!vertical.matches?(r.bottom-e.clientY)/r.height:$('rev').checked?(r.right-e.clientX)/r.width:(e.clientX-r.left)/r.width;
      p.meta=Math.max(.1,Math.min(1,alto/.8));if(p.meta===1&&antes<1&&navigator.vibrate)navigator.vibrate(25)};
    el.onpointerdown=e=>{e.preventDefault();p.dedo=e.pointerId;el.setPointerCapture(e.pointerId);medir(e)};
    el.onpointermove=e=>{if(e.pointerId===p.dedo)medir(e)};
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===p.dedo){p.dedo=null;p.meta=0}};
  }
  addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('blur',soltar);
  const despierta=async()=>{try{pantalla=await navigator.wakeLock.request('screen')}catch(e){}};
  addEventListener('visibilitychange',()=>{soltar();if(document.visibilityState==='visible'&&pantalla)despierta()});
  addEventListener('devicemotion',e=>{const g=e.accelerationIncludingGravity;if(g&&g.x!=null)raw=Math.atan2(g.y,g.x)});
  const listo=()=>{$('goTxt').textContent='Centrar volante';$('punto').style.display='block'};
  // datos que manda la computadora: puesto, de cuántos, km/h y estado del DRS
  const LETRERO=[['','DRS solo en recta'],['listo','DRS · TOCA'],['activo','DRS activado']];
  const tablero=([pos,de,kmh,drs])=>{$('cPos').textContent=pos+'º';$('cPos').title='de '+de;$('cVel').textContent=kmh;
    const[c,t]=drs<0?['espera','DRS en '+-drs+' s']:LETRERO[drs]||LETRERO[0];if($('drs').textContent!==t){$('drs').textContent=t;$('drs').className=c}};
  // un toque pide el DRS una sola vez: q se mantiene un momento para que llegue aunque se pierda un envío
  $('drs').onpointerdown=e=>{e.preventDefault();if($('drs').className!=='listo'||inp.q)return;inp.q=1;if(navigator.vibrate)navigator.vibrate(15);setTimeout(()=>inp.q=0,300)};
  window.fijaHorizontal=()=>{const raiz=document.documentElement;
    if(raiz.requestFullscreen)raiz.requestFullscreen().then(()=>screen.orientation.lock($('rev').checked?'landscape-secondary':'landscape-primary')).catch(()=>{})};
  $('go').onclick=async()=>{
    // en Android deja la pantalla completa y fija en horizontal; iPhone no lo permite
    fijaHorizontal();
    if(window.DeviceMotionEvent&&DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted'){sinPermiso();return false}
    despierta();
    setTimeout(()=>{fija(raw);listo()},250);
  };
  window.centrarVolante=ms=>{despierta();setTimeout(()=>{fija(raw);listo()},ms)};
  for(const k of ['r']){const b=$(k);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);inp[k]=1;b.style.filter='brightness(1.5)'};b.onpointerup=b.onpointercancel=()=>{inp[k]=0;b.style.filter=''}}
  if(ws)ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.ocupado){$('goTxt').textContent='Otro celular ya controla el juego';return}if(d.hud)return tablero(d.hud);if(d.vib&&navigator.vibrate)navigator.vibrate(d.vib);if(d.estado&&window.pantallaSala)pantallaSala(d)};
  for(const f of ['catalogo','autos-nuevos','autos-reales','pilotos','estilo','modelos','piloto-hd','escuderias','rostro','tienda','cuenta','mando','identidad']){const s=document.createElement('script');s.src='cliente/'+f+'.js';s.async=false;document.body.append(s)}
  // aviso de conexión, visible en los menús y en la carrera
  if(sala){
    const aviso=document.createElement('div');aviso.id='conex';
    aviso.style.cssText='position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:30;max-width:92%;text-align:center;background:#17171A;color:#fff;font:700 14px Barlow,system-ui;padding:6px 14px;border-radius:8px;pointer-events:none';
    document.body.append(aviso);
    const inicio=Date.now();let alguna=false;
    setInterval(()=>{
      // por internet la computadora manda una señal cada segundo; en tu red basta con que siga abierta
      const bien=ws&&ws.readyState===1&&(!window.VISTO||Date.now()-window.VISTO<4000);
      alguna=alguna||bien;
      aviso.style.display=bien?'none':'block';
      aviso.textContent=alguna?'Sin conexión. Reintentando…':Date.now()-inicio<15000?'Conectando…':'No se pudo conectar. Deja el juego abierto, usen la misma wifi y recarga.';
    },500);
  }
  let serie=0,pesado='',repite=0,ultimoTodo=0;
  const DE_ELECCION=['g','gv','sn','mo','co','k','bt','ay','ce','li','al','tk','pil','est','cp','xp','pt'];
  function envia(){
    // si la red va atrasada no se amontona: se salta este envío y sale el siguiente
    if(ws.atascado?ws.atascado():ws.bufferedAmount>2000)return;
    const d={...(window.paraEnviar?paraEnviar(inp):inp),n:++serie},ahora=Date.now(),t=JSON.stringify(DE_ELECCION.map(k=>d[k]));
    if(t!==pesado){pesado=t;repite=3}
    if(repite>0||ahora-ultimoTodo>500){repite--;ultimoTodo=ahora}else for(const k of DE_ELECCION)delete d[k];
    ws.send(JSON.stringify(d));
  }
  setInterval(()=>{
    let x=0;
    if(centro!==null){const a=Math.atan2(Math.sin(raw-centro),Math.cos(raw-centro));x=Math.max(-1,Math.min(1,a/(0.75/SENSIBILIDAD)))}
    x=Math.abs(x)<.04?0:Math.sign(x)*Math.pow((Math.abs(x)-.04)/.96,1.35);
    dir+=(x-dir)*(1-.25*.85);
    for(const [k,p] of Object.entries(pedales)){
      p.v=p.dedo!==null?p.v+(p.meta-p.v)*.8:p.v<.15?0:p.v*.45;
      const x=p.v,el=$(k);inp[k]=x;
      el.querySelector('i').style.height=Math.round(p.v*100)+'%';el.querySelector('b').textContent=Math.round(x*100)+'%';
    }
    inp.m=+$('man').value;inp.s=inp.dv=dir;$('punto').style.left=50+dir*45+'%';
    const t=centro===null?'':dir>.04?'gira a la derecha':dir<-.04?'gira a la izquierda':'centrado';if($('giro').textContent!==t)$('giro').textContent=t;
    // en los menús el celular no manda nada de conducción
    if(window.enMenu)inp.a=inp.f=inp.r=inp.s=0;
    if(ws&&ws.readyState===1)envia();
  },33);
}else
  // la computadora carga el resto del juego, en este orden
  for(const f of ['mundo','catalogo','autos-nuevos','autos-reales','pilotos','estilo','modelos','ambiente','autos','menus','escenario','decoracion','sonido','multi','piloto-hd','escuderias','rostro','vistas','circuitos-menu','tierras','globo','juego','cielo','clima','pantalla-clima','interfaz','anfitrion','inicio','personalizar','rendimiento','sombras-pintadas','identidad','bienvenida','conexion','progreso','tienda','fiesta','podio','final','premios','calibra','efectos','portal','sonido-extra','voces','comentarista','amigos','enlinea','records']){const s=document.createElement('script');s.src='cliente/'+f+'.js';s.async=false;document.body.append(s)}
