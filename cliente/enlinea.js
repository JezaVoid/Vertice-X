// Jugar en línea: salas privadas. El servidor decide la carrera (lib/salas.js); aquí se manda
// lo que hace mi celular, mi auto responde al instante y los demás se dibujan suavizados.
(function(){
const lee=(a,k)=>{try{return JSON.parse(a.getItem(k))}catch(e){return null}};
const pon=(a,k,v)=>{try{v===null?a.removeItem(k):a.setItem(k,JSON.stringify(v))}catch(e){}};
const cuerpo=$('enlineaCuerpo'),avanzaLocal=S3.avanza,NOMBRES0=NOMBRES.slice(),perfiles0=autos.map(a=>a.perfil);
let ws=null,sala=null,sesion=lee(sessionStorage,'enlinea'),ping=0,aviso='',resultado=null,carrera=null,pintado='',pendiente=null,reintento=0;

const manda=o=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))};
function conecta(primero){
  pendiente=primero;
  if(ws&&ws.readyState===1){manda(primero);return}
  if(ws&&ws.readyState===0)return;
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/sala');
  ws.onopen=()=>{if(pendiente)manda(pendiente)};
  ws.onmessage=e=>recibe(JSON.parse(e.data));
  ws.onclose=()=>{
    if(!sesion)return;
    aviso='Sin conexión con el servidor. Reintentando…';
    clearTimeout(reintento);reintento=setTimeout(()=>sesion&&conecta({t:'volver',...sesion}),2000);
  };
}
function olvida(texto){sesion=sala=null;cierraVoto();pon(sessionStorage,'enlinea',null);aviso=texto||''}

const miNombre=()=>{const n=lee(localStorage,'aliasLinea');return n||(conectado(0)&&remotos[0].al)||''};
const miPerfil=()=>({nombre:miNombre()||'Piloto',auto:mio,est:miEstilo,pil:window.pilotoDe?pilotoDe(0):null,ay:conectado(0)&&remotos[0].ay!==undefined?remotos[0].ay:1});

let calibrandoLinea=false;
const cierraCalibra=()=>{if(calibrandoLinea){calibrandoLinea=false;window.calibraCierra()}};
const enCalibra={get jefe(){return!!sala&&sala.yo===sala.anfitrion},
  listo:()=>manda({t:'calibrado'}),forzar:()=>manda({t:'empezar',ya:true}),
  atras(){if(this.jefe)return manda({t:'cancelar'});manda({t:'salir'});cierraCalibra();olvida()},
  sacar:i=>manda({t:'sacar',i}),
  pendientes:()=>sala?sala.jugadores.map((j,i)=>j&&!j.calibrado&&i!==sala.yo?{i,nombre:j.nombre}:null).filter(Boolean):[]};
function sigueCalibra(){
  if(!sala.calibrando)return cierraCalibra();
  if(!window.calibrando&&!carrera&&fase==='menu'&&sala.cfg.pista===pista){calibrandoLinea=true;window.SELECTOR.caja.style.display='none';window.calibraEnLinea(enCalibra)}
}
// LISTO se marca solo en el celular; el de la carrera anterior no cuenta hasta que el celular lo quite
let viejo=false;
const quitaListo=()=>{viejo=!!remotos[0].ok;window.quitaListo=Date.now()};
let votando=false,finVoto=0,muestra=0,recargando=false;
function cierraVoto(){if(votando||muestra){votando=false;muestra=0;window.votandoLinea=false;window.SELECTOR.finVoto()}}
// en qué paso va la sala: votación, resultado, carga del circuito ganador y calibración
function sigue(){
  if(!sala||recargando)return;
  if(sala.estado==='sala'&&sala.voto){
    if(!votando){votando=window.votandoLinea=true;resultado=null;window.SELECTOR.votar(i=>manda({t:'voto',i}))}
    return window.SELECTOR.votos(sala.voto.votos,sala.voto.votos[sala.yo],Math.max(0,Math.ceil((finVoto-Date.now())/1000)));
  }
  if(votando){
    if(sala.calibrando&&sala.elegido!==null){votando=window.votandoLinea=false;muestra=Date.now()+2500;window.SELECTOR.ganador(sala.elegido)}else cierraVoto();
  }
  if(muestra){if(Date.now()<muestra)return;muestra=0;window.SELECTOR.finVoto()}
  // cambiar de circuito recarga la página; al volver se entra solo a la sala
  if(sala.estado==='sala'&&sala.cfg.pista!==pista&&!carrera){
    recargando=true;
    try{localStorage.setItem('pista',sala.cfg.pista);sessionStorage.setItem('menu','1');sessionStorage.setItem('pantalla','enlinea')}catch(e){}
    return location.reload();
  }
  sigueCalibra();
}
function recibe(d){
  if(d.t==='pong'){ping=Math.round(Date.now()-d.x);return}
  if(d.t==='sala'){
    if(sala&&sala.calibrando&&!d.calibrando&&d.estado==='sala')quitaListo(); // se canceló
    sala=d;sesion={code:d.code,token:d.token};pon(sessionStorage,'enlinea',sesion);aviso='';
    if(d.voto)finVoto=Date.now()+d.voto.ms;
    if(location.search.includes('sala='))history.replaceState(null,'',location.pathname); // ya está dentro
    if(nJug!==1){$('jugadores').value='1';$('jugadores').onchange()} // en línea nunca se divide la pantalla
    sigue();return;
  }
  if(d.t==='error'){aviso=d.m;if(/no existe|ya no tienes/i.test(d.m))olvida(d.m);return}
  if(d.t==='cerrada'){cierraCalibra();termina();olvida(d.m);irPantalla('enlinea');return}
  if(d.t==='salida'){cierraVoto();cierraCalibra();return arranca(d)}
  if(d.t==='foto'&&carrera)return foto(d);
  if(d.t==='semaforo'&&carrera&&carrera.esperando){carrera.esperando=false;return window.semaforo()}
  if(d.t==='fin'&&carrera){
    const mia=sala.yo;
    resultado=d.orden.map((o,n)=>({n:n+1,yo:o.i===mia,nombre:NOMBRES[(o.i-mia+N_AUTOS)%N_AUTOS],t:o.retirado?'Retirado':o.fin!==null?fmt(o.fin):'No llegó',mejor:o.mejor}));
    quitaListo();termina();irPantalla('enlinea');
  }
}

// ----- quién es quién en la pista -----
// un color por lugar en la sala; los bots no llevan flecha
const COLOR_LINEA=['#ff3b30','#0a84ff','#ffd60a','#30d158','#bf5af2','#ff9f0a','#64d2ff','#ff79c6','#ffffff','#b08968'];
let flechas=[],pilotosLinea=[];
function marca(w,h,dibuja){
  const c=document.createElement('canvas');c.width=w;c.height=h;const k=c.getContext('2d');k.lineJoin='round';const medida=dibuja(k);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false,depthWrite:false,fog:false,sizeAttenuation:false}));
  s.renderOrder=10;s.userData.medida=medida;return s;
}
// flecha fina y nombre van aparte: de lejos o si se enciman, queda solo la flecha
function flecha(nombre,color){
  const f=marca(64,48,k=>{k.beginPath();k.moveTo(8,6);k.lineTo(56,6);k.lineTo(32,42);k.closePath();k.lineWidth=5;k.strokeStyle='#101216';k.stroke();k.fillStyle=color;k.fill()});
  const n=marca(256,64,k=>{k.font='600 44px system-ui';k.textAlign='center';k.textBaseline='middle';k.lineWidth=6;k.strokeStyle='#101216';k.strokeText(nombre,128,32,248);k.fillStyle='#ffffff';k.fillText(nombre,128,32,248);return Math.min(1,(k.measureText(nombre).width+6)/256)});
  f.center.set(.5,0);f.userData.nombre=n;return f;
}
const entre=(x,a,b)=>Math.max(a,Math.min(b,x));
// tamaño según la distancia a la cámara (de 1 cerca a .5 lejos), con un mínimo en píxeles para que se vea
const medidas=(d,fov,alto)=>{const k=1-.5*entre((d-10)/110,0,1),px=s=>s*2*Math.tan(fov*Math.PI/360)/alto;
  return{flecha:Math.max(.015*k,px(8)),nombre:Math.max(.026*k,px(10)*64/44),opaca:.85*entre(.45+(d-6)/10,.45,1),conNombre:entre((120-d)/20,0,1)}};
console.assert(medidas(5,60,1080).flecha>medidas(200,60,1080).flecha&&medidas(200,60,1080).conNombre===0&&medidas(10,60,1080).flecha<=.015,'el señalizador encoge con la distancia');
const punto=new THREE.Vector3();
function ajustaFlechas(cam){
  cam.updateMatrixWorld();const t=Math.tan(cam.fov*Math.PI/360),puestos=[];
  // del más cercano al más lejano: el nombre del que está delante tiene preferencia
  for(const f of [...flechas].sort((a,b)=>cam.position.distanceToSquared(a.userData.a.g.position)-cam.position.distanceToSquared(b.userData.a.g.position))){
    const a=f.userData.a,n=f.userData.nombre;f.visible=!a.ausente;n.visible=false;if(!f.visible)continue;
    f.position.copy(a.g.position);f.position.y+=1.7;n.position.copy(f.position);
    const m=medidas(cam.position.distanceTo(f.position),cam.fov,innerHeight);
    f.scale.set(m.flecha*4/3,m.flecha,1);f.material.opacity=m.opaca;
    n.scale.set(m.nombre*4,m.nombre,1);n.center.set(.5,-m.flecha/m.nombre);n.material.opacity=m.opaca*m.conNombre;
    punto.copy(f.position).project(cam);
    if(!m.conNombre||punto.z>1)continue;
    // caja del nombre en la pantalla (de -1 a 1)
    const w=m.nombre*4*n.userData.medida/(t*cam.aspect),h=m.nombre*.75/t,x=punto.x-w/2,y=punto.y+m.flecha/t;
    if(puestos.some(o=>x<o.x+o.w&&o.x<x+w&&y<o.y+o.h&&o.y<y+h))continue;
    puestos.push({x,y,w,h});n.visible=true;
  }
}
const quitaFlechas=()=>{for(const f of flechas)for(const s of [f,f.userData.nombre]){S.remove(s);s.material.map.dispose();s.material.dispose()}flechas=[];pilotosLinea=[];for(const a of autos)a.colorLinea=null};
const pilotoBot=window.pilotoRival;
window.pilotoRival=i=>carrera&&pilotosLinea[i]||pilotoBot(i);
// van aparte del auto: así siguen visibles cuando a lo lejos se cambia por su versión sencilla
const vistaSinFlechas=window.vista;
window.vista=(dt,p)=>{vistaSinFlechas(dt,p);if(flechas.length)ajustaFlechas(p.cam)};

// ----- carrera -----
const local=k=>(k-sala.yo+N_AUTOS)%N_AUTOS;
function arranca(d){
  if(d.pista!==pista)return; // todavía se está cargando ese circuito
  if(carrera)termina();
  quitaFlechas();
  resultado=null;S3.sinImpulso=true;S3.apaga=d.apaga;
  window.tiempoFijo=d.tiempo||{clima:'soleado',hora:'circuito'};aplicaTiempo(); // el mismo sorteo para todos
  nivel=d.dif;total=d.vueltas;parrilla();
  // nombres y autos van por puesto en el servidor, para que todos vean lo mismo
  const variado=sala.jugadores.some(j=>j&&MODELOS[j.auto[0]]&&MODELOS[j.auto[0]].cat!==0);
  const humanos=sala.jugadores.filter(Boolean),pintado=j=>estiloValido(j.est)&&j.est[18]?hexDe(j.est[18]):PINTURAS[j.auto[1]]||'#000000';
  const colores=coloresRivales(COLOR_RIVAL,humanos.map(pintado)),modelos=modelosRivales(humanos.map(j=>j.auto[0]),variado);
  window.puestoSala=i=>(i+sala.yo)%N_AUTOS;
  for(let k=0;k<N_AUTOS;k++){
    const l=local(k),j=sala.jugadores[k];autos[l].perfil=j?null:PERFILES[k];NOMBRES[l]=j?j.nombre:NOMBRES0[k];
    if(j&&!l)continue;
    let mo=modelos[k],color=colores[k],est=estiloRivalAuto(k);
    if(j){[mo]=j.auto;color=PINTURAS[j.auto[1]]||COLOR_RIVAL[k];est=estiloValido(j.est)?j.est:null;if(!MODELOS[mo])mo=0}
    if(cambiarAuto(l,mo,color,est))vestir(autos[l]);
    if(j){const p=j.pil&&j.pil.slice();if(pilotoValido(p))pilotosLinea[l]=p;
      autos[l].colorLinea=COLOR_LINEA[k];const s=flecha(j.nombre,COLOR_LINEA[k]);s.userData.a=autos[l];S.add(s,s.userData.nombre);flechas.push(s)}
  }
  PARRILLA.splice(0,N_AUTOS,...d.parrilla.map(local));S3.alinear();
  for(const a of autos){a.ausente=!d.rivales&&!sala.jugadores[(autos.indexOf(a)+sala.yo)%N_AUTOS];if(a.ausente)a.p.set(5000+autos.indexOf(a)*40,0,5000);colocar(a)}
  carrera={apaga:d.apaga,esperando:!d.regreso,atraso:150,jitter:0,n:0,q:0,v:0,hist:new Map(),otros:autos.map(()=>[]),paso:0,fase:'luces'};
  S3.avanza=avanza;
  if(d.regreso){$('intro').style.display='none';window.semaforo()}
  else{ // la misma entrada del modo local; mientras, se carga el mapa
    mostrar('intro');fase='intro';T=0;$('intro').style.display='block';$('intro').innerHTML='<b>'+NOMBRE_PISTA[pista]+'</b>'+total+' vueltas · '+textoTiempo();
  }
  pintaSala();avisaEstado();
}
function avanza(dt,mandos=[]){
  if(carrera.esperando)return; // todavía es la entrada: nadie se mueve
  const S=S3,c=carrera,m=mandos[0]||{s:0,a:0,f:0},yo=S.autos[0];
  S.T+=dt;
  if(S.fase==='luces'&&S.T>S.apaga){S.fase='carrera';S.T=0}
  if(m.modoRecta){c.q++;yo.recta=!yo.recta}
  if(m.volver&&yo.fin===null){c.v++;recolocar(S,yo)}
  if(++c.paso%2===0){
    c.n++;c.hist.set(c.n,{t:performance.now(),x:yo.p.x,z:yo.p.z,h:yo.h,vx:yo.vx,vz:yo.vz});if(c.hist.size>200)c.hist.delete(c.hist.keys().next().value);
    manda({t:'mando',n:c.n,s:m.s,a:m.a,f:m.f,b:!!m.b,o:!!m.o,manual:!!m.manual,porAltura:!!m.porAltura,q:c.q,v:c.v});
  }
  mover(S,yo,S.fase!=='carrera'?{s:m.s,a:0,f:0}:yo.fin===null?m:ia(S,yo),dt);
  if(S.fase==='carrera')chocar(S,yo); // choque al instante; el servidor corrige suave
  // los demás van un poco atrás, entre dos fotos del servidor
  const cuando=performance.now()-c.atraso;
  for(let l=1;l<N_AUTOS;l++){
    const a=S.autos[l],b=c.otros[l];if(a.ausente||!b.length)continue;
    while(b.length>2&&b[1].t<=cuando)b.shift();
    const p=b[0],q=b[1]||p,k=q===p?0:Math.max(0,Math.min(1,(cuando-p.t)/(q.t-p.t))),de=x=>p[x]+(q[x]-p[x])*k;
    const extra=Math.max(0,Math.min(.2,(cuando-q.t)/1000));
    a.p.x=de('x')+q.vx*extra;a.p.z=de('z')+q.vz*extra;a.h=p.h+wrap(q.h-p.h)*k;a.vx=de('vx');a.vz=de('vz');a.v=Math.hypot(a.vx,a.vz);a.i=q.i;a.recta=q.recta;
    a.ult={s:0,f:q.f,derrapa:q.derrapa,fuera:q.fuera,boost:q.boost};
  }
}
const atrasoPara=jitter=>Math.max(80,Math.min(150,60+jitter*1.5));
console.assert(atrasoPara(0)===80&&atrasoPara(500)===150,'el atraso se queda entre 80 y 150 ms');
function foto(d){
  const S=S3,c=carrera;
  if(d.fase==='carrera'){
    const meta=d.T+ping/2000;
    if(S.fase!=='carrera'){S.fase='carrera';S.T=meta}else S.T+=Math.abs(meta-S.T)>1?meta-S.T:(meta-S.T)*.1;
  }
  const hora=d.T*1000,llego=performance.now();
  if(c.faseFoto!==d.fase){c.faseFoto=d.fase;c.desfase=undefined;for(const b of c.otros)b.length=0}
  c.desfase=c.desfase===undefined?llego-hora:Math.min(llego-hora,c.desfase+.5);
  // cuánto atrás dibujar a los demás según lo irregular que llega la red (80 a 150 ms)
  c.jitter=Math.max(c.jitter*.97,llego-hora-c.desfase);c.atraso+=(atrasoPara(c.jitter)-c.atraso)*.05;
  d.autos.forEach((x,k)=>{
    const l=local(k),a=S.autos[l];
    if(!x){a.ausente=true;a.p.set(5000+l*40,0,5000);return}
    const[px,pz,h,vx,vz,i,n,fin,castigo,dano,extra,bat,bits,reb,mejor,f]=x;
    const[recta,medio,cruzo,derrapa,fuera,boost,roto]=[0,1,2,3,4,5,6].map(b=>!!(bits>>b&1));
    if(fin!==null&&a.fin===null&&!l){J[0].msg='¡Llegaste! Espera a los demás';J[0].msgT=60}
    a.ausente=false;Object.assign(a,{n,fin,castigo,dano,extra,bat,reb,medio:!!medio,cruzo:!!cruzo,mejor,roto:!!roto});
    if(l){c.otros[l].push({t:hora+c.desfase,x:px,z:pz,h,vx,vz,i,recta:!!recta,derrapa:!!derrapa,fuera:!!fuera,boost:!!boost,f});if(c.otros[l].length>20)c.otros[l].shift();return}
    // mi auto: se compara con donde yo estaba cuando mandé lo que el servidor ya usó
    let e=c.hist.get(d.ack);
    if(e){const meta=e.t+(d.hace||0)*1000/60;for(let k=d.ack+1,o;(o=c.hist.get(k))&&o.t<=meta;k++)e=o}
    const lejos=Math.hypot(px-a.p.x,pz-a.p.z);
    if(!e||Math.hypot(px-e.x,pz-e.z)>10){
      if(lejos>10){a.p.x=px;a.p.z=pz;a.h=h;a.vx=vx;a.vz=vz;a.i=i;c.hist.clear()}
    }else{
      const q=.2,dx=(px-e.x)*q,dz=(pz-e.z)*q,dh=wrap(h-e.h)*q,du=(vx-e.vx)*q,dw=(vz-e.vz)*q;
      a.p.x+=dx;a.p.z+=dz;a.h+=dh;a.vx+=du;a.vz+=dw;
      for(const [num,o] of c.hist){if(num<=d.ack)c.hist.delete(num);else{o.x+=dx;o.z+=dz;o.h+=dh;o.vx+=du;o.vz+=dw}}
    }
  });
  for(const e of d.ev)if(e.i!==null&&['vuelta','sancion','buenaSalida','golpe'].includes(e.tipo))S.eventos.push({...e,a:S.autos[local(e.i)]});
  if(d.resta!==null&&S.autos[0].fin===null){J[0].msg='Quedan '+d.resta+' s para llegar';J[0].msgT=1}
}
function termina(){
  if(!carrera)return;
  carrera=null;S3.avanza=avanzaLocal;S3.sinImpulso=false;window.tiempoFijo=null;
  quitaFlechas();window.puestoSala=null;NOMBRES.splice(0,N_AUTOS,...NOMBRES0);autos.forEach((a,i)=>a.perfil=perfiles0[i]);
  menu();aplicarAutos();avisaEstado();
}

// la entrada termina en el semáforo, pero en línea este espera a que el servidor diga que todos están
const semaforoBase=window.semaforo;
window.semaforo=()=>{
  if(carrera&&carrera.esperando){
    if(!carrera.dicho){carrera.dicho=true;manda({t:'preparado'})}
    const c=$('intro');c.style.display='block';c.style.opacity=1;if(c.textContent!=='Esperando a los demás…')c.textContent='Esperando a los demás…';
    return;
  }
  semaforoBase();if(carrera){$('intro').style.display='none';S3.apaga=carrera.apaga;J[0].msg=textoTiempo();J[0].msgT=3}
};
window.pingLinea=()=>sala?ping:null;

// ----- pantalla -----
const el=(tag,p={},...h)=>{const e=Object.assign(document.createElement(tag),p);e.append(...h);return e};
const boton=(texto,accion,clase='plano',id='')=>el('button',{type:'button',textContent:texto,onclick:accion,className:clase,id});
const fila=(...h)=>{const e=el('div',{},...h);e.style.cssText='display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap';return e};
const elige=(texto,valor,opciones,al)=>{const s=el('select',{id:'linea_'+texto},...opciones.map(([v,t])=>el('option',{value:v,textContent:t})));s.value=valor;s.onchange=()=>al(+s.value);return el('label',{},texto+' ',s)};
const nota=t=>{const e=el('p',{textContent:t});e.style.margin='0';return e};
let pronto='';
const marcado=()=>conectado(0)&&!viejo&&!!remotos[0].ok;
// tarjetas como las de la carrera local; los dibujos se rehacen solo si cambia el piloto o el auto
const fichas=new Map();
const campoAlias=el('input',{id:'linNombre',maxLength:12,placeholder:'Tu alias'});
campoAlias.oninput=()=>pon(localStorage,'aliasLinea',campoAlias.value);campoAlias.onkeydown=e=>e.stopPropagation();
function dibujos(j,k){
  const clave=JSON.stringify([j.auto,j.est,j.pil]);let f=fichas.get(k);
  if(f&&f.clave===clave)return f.caja;
  const c=el('canvas',{className:'piloto',width:240,height:190}),a=el('canvas',{className:'previa',width:240,height:130}),caja=el('div',{className:'figuras'},c,a);
  const p=j.pil&&j.pil.slice();dibujaFigura(c,pilotoValido(p)?p:pilotoBase(k));
  const est=j.est&&j.est.slice();previaAuto(a,[MODELOS[j.auto[0]]?j.auto[0]:0,PINTURAS[j.auto[1]]?j.auto[1]:0],.9,estiloValido(est)?est:null);
  fichas.set(k,{clave,caja});return caja;
}
const estadoDe=j=>!j.conectado?['SIN CONEXIÓN','fuera']:j.retirado?['RETIRADO','fuera']:!j.cargado?['CARGANDO','']:j.listo?['LISTO','listo']:['FALTA',''];
const marcaEstado=j=>el('strong',{textContent:estadoDe(j)[0],className:estadoDe(j)[1]});
function tarjeta(j,k){
  const t=el('div',{className:'puesto mia'},el('b',{textContent:j.nombre+' (tú)'}),dibujos(j,k),
    el('div',{className:'que',textContent:(MODELOS[j.auto[0]]||MODELOS[0]).nombre+(k===sala.anfitrion?' · anfitrión':'')+(j.ping?' · '+j.ping+' ms':'')}),marcaEstado(j));
  t.style.borderColor=COLOR_LINEA[k];return t;
}
// los demás van en filas pequeñas, solo con el personaje
function filaJugador(j,k,jefe){
  const t=el('div',{className:'puesto otro'},dibujos(j,k),el('b',{textContent:j.nombre,title:j.nombre+(k===sala.anfitrion?' · anfitrión':'')}),marcaEstado(j));
  if(jefe){const x=boton('✕',()=>manda({t:'sacar',i:k}),'plano','linSacar'+k);x.title='Sacar a '+j.nombre;x.setAttribute('aria-label',x.title);t.append(x)}
  t.style.borderColor=COLOR_LINEA[k];return t;
}
const estilo=el('style',{textContent:`#p-enlinea:has(>.ensala)>.pie{display:none}
#p-enlinea:has(>.ensala){width:min(940px,calc(100vw - 420px));max-width:none;margin-inline:auto}@media (max-width:1020px){#p-enlinea:has(>.ensala){width:100%}}
#enlineaCuerpo.ensala{grid-template-columns:minmax(150px,220px) minmax(150px,200px) minmax(280px,500px);gap:10px;align-items:start;background:none!important;padding:0!important;max-width:940px!important;width:100%}
.ensala .puesto.mia{align-self:stretch;justify-content:center}.ensala .puesto.mia .figuras{width:100%;display:grid;gap:6px;justify-items:center}.ensala .puesto.mia canvas{max-width:200px;width:100%;height:auto}
.ensala .otros{display:flex;flex-direction:column;gap:3px;min-width:0}.ensala .puesto.otro{flex-direction:row;height:46px;padding:1px 6px;gap:6px;border-width:2px}
.ensala .puesto.otro .figuras{flex:none;display:block;width:48px}.ensala .puesto.otro .figuras canvas.piloto{width:48px;height:38px;background:none}.ensala .puesto.otro canvas.previa{display:none}
.ensala .puesto.otro b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}.ensala .puesto.otro strong{font-size:10px;padding:1px 5px}.ensala .puesto.otro button{width:auto;margin:0;padding:2px 7px}
.ensala .puesto.libre{flex:none;height:30px;justify-content:center;border:2px dashed #c9c9cf;color:#777;font-size:12px}
.ensala .panel{display:grid;gap:8px;background:#fffffff2;padding:12px;border-radius:10px;min-width:0}.ensala .panel label{display:flex;justify-content:space-between;align-items:center}
.ensala .panel button,.ensala .panel select,.ensala .panel input{margin:0}.ensala .res{columns:2;font-size:12px;line-height:1.35}.ensala h3{margin:0}.ensala .res b{display:block}
.ensala .aviso{background:#ffd60a;color:#15181c;border-radius:8px;padding:8px;font-weight:700;text-align:center}
@media (max-width:820px){#enlineaCuerpo.ensala{grid-template-columns:1fr 1fr}.ensala .panel{grid-column:1/-1}}`});
document.head.append(estilo);
function pinta(){
  const clave=JSON.stringify([sala&&{...sala,jugadores:sala.jugadores.map(j=>j&&{...j,ping:Math.round(j.ping/20)})},aviso,resultado,pronto,marcado(),conectado(0),!!window.ENLINEA]);
  if(clave===pintado)return;pintado=clave;
  const foco=document.activeElement&&document.activeElement.id,cruceta=(cuerpo.querySelector('.foco')||{}).id,h=[];
  const decorativas=()=>[
    boton('Carrera pública · Próximamente',()=>{pronto='La carrera pública todavía no está disponible.'},'plano','linPublica'),
    boton('Carrera competitiva · Próximamente',()=>{pronto='La carrera competitiva todavía no está disponible.'},'plano','linCompe'),...(pronto?[nota(pronto)]:[])];
  if(aviso)h.push(el('p',{textContent:aviso,id:'linAviso'}));
  if(!window.ENLINEA){
    // aquí no hay servidor: se explica qué hacer, sin botones que no sirvan
    h.push(el('b',{textContent:'Aquí no se puede jugar en línea'}),
      nota('Este enlace o archivo no tiene servidor, así que tu amigo no puede entrar.'),
      nota('1. Sube la carpeta del juego a un servidor, por ejemplo Render (pasos en LEEME.md).'),
      nota('2. Abre la dirección que te dé y entra a En línea → Crear sala privada.'),
      nota('3. Manda el enlace de la sala a tus amigos.'));
  }else if(!sala){
    if(document.activeElement!==campoAlias)campoAlias.value=miNombre();
    const code=el('input',{id:'linCodigo',maxLength:6,placeholder:'Código',value:new URLSearchParams(location.search).get('sala')||''});
    h.push(el('label',{},'Alias ',campoAlias),boton('Crear sala privada',()=>conecta({t:'crear',pista,perfil:miPerfil()}),'sig fin','linCrear'),
      fila(code,boton('Unirme',()=>{if(code.value.length===6)conecta({t:'unir',code:code.value,perfil:miPerfil()});else aviso='El código tiene 6 caracteres'},'plano','linUnir')),...decorativas());
  }else{
    const jefe=sala.yo===sala.anfitrion,c=sala.cfg,cfg=x=>manda({t:'cfg',cfg:{...c,...x}});
    const enlace=location.origin+location.pathname+'?sala='+sala.code;
    if(document.activeElement!==campoAlias)campoAlias.value=miNombre();
    const hay=sala.jugadores.filter(Boolean),dentro=hay.length,listos=hay.filter(j=>j.listo).length,yo=sala.jugadores[sala.yo];
    const otros=el('div',{className:'otros'},...sala.jugadores.map((j,k)=>j&&k!==sala.yo&&filaJugador(j,k,jefe)).filter(Boolean),
      ...(c.rivales?Array.from({length:N_AUTOS-dentro},()=>el('div',{className:'puesto libre',textContent:'Libre · bot'})):[]));
    const panel=el('div',{className:'panel'},...h.splice(0));
    if(resultado)panel.append(el('h3',{textContent:'Resultados'}),el('div',{className:'res'},...resultado.map(r=>el(r.yo?'b':'div',{textContent:r.n+'º  '+r.nombre+' · '+r.t}))));
    panel.append(fila(el('b',{textContent:'Sala '+sala.code,id:'linSala'}),boton('Copiar enlace',()=>navigator.clipboard&&navigator.clipboard.writeText(enlace).then(()=>{aviso='Enlace copiado'}),'plano','linCopia')),
      el('label',{},'Tu alias ',campoAlias),nota(dentro+' de '+N_AUTOS+' personas'));
    if(sala.estado==='sala'){
      if(jefe)panel.append(elige('Vueltas',c.vueltas,[2,3,4].map(n=>[n,n]),v=>cfg({vueltas:v})),
        elige('Dificultad',c.dif,[[0,'Fácil'],[1,'Normal'],[2,'Difícil']],v=>cfg({dif:v})),elige('Rivales',+c.rivales,[[1,'Con rivales'],[0,'Solo jugadores']],v=>cfg({rivales:!!v})));
      else panel.append(nota(c.vueltas+' vueltas · '+['fácil','normal','difícil'][c.dif]+(c.rivales?' · con rivales':' · solo jugadores')));
      panel.append(el('div',{className:'aviso',id:'linEstado',textContent:(!conectado(0)?'Conecta tu celular para marcar LISTO':marcado()?'Listo ✓ · esperando a los demás':'Marca LISTO en tu celular')+' · '+listos+' de '+dentro+' listos. Luego votan el circuito.'}));
    }else panel.append(nota('Carrera en curso'));
    panel.append(boton('Salir de la sala',()=>{manda({t:'salir'});resultado=null;olvida()},'plano','linSalir'));
    h.push(tarjeta(yo,sala.yo),otros,panel);
  }
  cuerpo.classList.toggle('ensala',!!(window.ENLINEA&&sala));
  cuerpo.style.cssText='display:grid;gap:10px;max-width:900px;width:100%;background:#fffffff2;padding:12px;border-radius:10px';cuerpo.replaceChildren(...h);
  if(foco&&$(foco))$(foco).focus();
  if(cruceta&&$(cruceta))$(cruceta).classList.add('foco'); // la selección del celular no se pierde al redibujar
}

// estando en una sala no se puede empezar una carrera local por accidente (Enter, botón o celular)
const empezarLocal=empezar;
window.empezar=()=>{if(!sala)return empezarLocal();if(fase!=='menu')menu();irPantalla('enlinea')};
$('opEnLinea').addEventListener('click',()=>{
  if(enCamp()){camp.activo=false;guardarCamp();try{sessionStorage.setItem('menu','1');sessionStorage.setItem('pantalla','enlinea')}catch(e){}location.reload();return}
  if(nJug!==1){$('jugadores').value='1';$('jugadores').onchange()}
});
setInterval(()=>{
  // salir al menú a media carrera es abandonar la sala
  if(carrera&&fase==='menu'){manda({t:'salir'});termina();olvida('Saliste de la carrera')}
  if(viejo&&!remotos[0].ok)viejo=false;
  sigue();
  if(cuerpo.offsetParent!==null)pinta();
},250);
setInterval(()=>{
  if(!sala)return;
  manda({t:'ping',x:Date.now()});
  manda({t:'estado',ping,listo:marcado(),cargado:pista,perfil:miPerfil()});
},1000);
if(window.ENLINEA){
  const invitado=(new URLSearchParams(location.search).get('sala')||'').toUpperCase().slice(0,6);
  if(sesion&&(!invitado||invitado===sesion.code))conecta({t:'volver',...sesion});
  // quien abre un enlace de invitación entra directo a la sala
  else if(invitado){olvida();setTimeout(()=>{mostrar('menu');irPantalla('enlinea');conecta({t:'unir',code:invitado,perfil:miPerfil()})},600)}
}
})();
