// Jugar en línea: salas privadas. El servidor decide la carrera (lib/salas.js); aquí se manda
// lo que hace mi celular, mi auto responde al instante y los demás se dibujan suavizados.
(function(){
const lee=(a,k)=>{try{return JSON.parse(a.getItem(k))}catch(e){return null}};
const pon=(a,k,v)=>{try{v===null?a.removeItem(k):a.setItem(k,JSON.stringify(v))}catch(e){}};
const cuerpo=$('enlineaCuerpo'),avanzaLocal=S3.avanza,NOMBRES0=NOMBRES.slice(),perfiles0=autos.map(a=>a.perfil);
let idPremio='',premiosLinea=null,cambioRango=null,ranking=null,podio=null,finEmp=0,ws=null,sala=null,sesion=lee(sessionStorage,'enlinea'),ping=0,aviso='',resultado=null,carrera=null,pintado='',pendiente=null,reintento=0;

const manda=o=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))};
function conecta(primero){
  // la sesión va con la entrada a una sala: el servidor revisa qué autos y piezas son tuyos
  if(['crear','unir','buscar'].includes(primero.t))primero.cuenta={alias:remotos[0].al,token:remotos[0].tk};
  pendiente=primero;
  if(ws&&ws.readyState===1){manda(primero);return}
  if(ws&&ws.readyState===0)return;
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/sala');
  ws.onopen=()=>{if(pendiente)manda(pendiente)};
  ws.onmessage=e=>recibe(JSON.parse(e.data));
  ws.onclose=()=>{
    cierraCalibra(); // al reconectar se vuelve a calibrar
    if(!sesion)return;
    aviso='Sin conexión con el servidor. Reintentando…';
    clearTimeout(reintento);reintento=setTimeout(()=>sesion&&conecta({t:'volver',...sesion}),2000);
  };
}
const unirme=code=>{const p=lee(localStorage,'enlineaPase');conecta({t:'unir',code,perfil:miPerfil(),token:p&&p.code===code?p.token:undefined})};
function olvida(texto){sesion=sala=null;podio=null;window.finLinea=null;cierraVoto();pon(sessionStorage,'enlinea',null);aviso=texto||''}

// el nombre es el que se puso en el celular al entrar
const miNombre=()=>(conectado(0)&&remotos[0].al)||'';
const miPerfil=()=>({nombre:miNombre()||'Piloto',auto:mio,est:miEstilo,pil:window.pilotoDe?pilotoDe(0):null,ay:conectado(0)&&remotos[0].ay!==undefined?remotos[0].ay:1});

let calibrandoLinea=false;
const cierraCalibra=()=>{if(calibrandoLinea){calibrandoLinea=false;window.calibraCierra()}};
const enCalibra={get jefe(){return!!sala&&!sala.emp&&sala.yo===sala.anfitrion},
  listo:()=>manda({t:'calibrado'}),forzar:()=>manda({t:'empezar',ya:true}),
  atras(){if(this.jefe)return manda({t:'cancelar'});manda({t:'salir'});cierraCalibra();olvida()},
  sacar:i=>manda({t:'sacar',i}),
  pendientes:()=>sala&&!(sala.emp&&sala.emp.modo==='casual')?sala.jugadores.map((j,i)=>j&&!j.calibrado&&i!==sala.yo?{i,nombre:j.nombre}:null).filter(Boolean):[]};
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
  if(sala.estado==='sala'&&(!sala.emp||sala.emp.fase==='carga')&&sala.cfg.pista!==pista&&!carrera){
    recargando=true;
    try{localStorage.setItem('pista',sala.cfg.pista);sessionStorage.setItem('menu','1');sessionStorage.setItem('pantalla','enlinea')}catch(e){}
    // en casual se deja ver "¡Partida encontrada!" antes de recargar
    return void setTimeout(()=>location.reload(),sala.emp&&sala.emp.modo==='casual'?1500:0);
  }
  sigueCalibra();
}
function recibe(d){
  if(d.t==='amigos'||d.t==='invita'||d.t==='irA')return window.AMIGOS&&window.AMIGOS.recibe(d);
  if(d.t==='pong'){ping=Math.round(Date.now()-d.x);return}
  if(d.t==='sala'){
    if(sala&&sala.calibrando&&!d.calibrando&&d.estado==='sala')quitaListo(); // se canceló
    sala=d;sesion={code:d.code,token:d.token};pon(sessionStorage,'enlinea',sesion);pon(localStorage,'enlineaPase',sesion);aviso='';
    if(d.voto)finVoto=Date.now()+d.voto.ms;
    if(d.emp)finEmp=Date.now()+d.emp.ms;
    desdeBusca=d.emp&&d.emp.fase==='buscando'?desdeBusca||Date.now():0;
    if(location.search.includes('sala='))history.replaceState(null,'',location.pathname); // ya está dentro
    if(nJug!==1){$('jugadores').value='1';$('jugadores').onchange()} // en línea nunca se divide la pantalla
    sigue();return;
  }
  if(d.t==='error'){aviso=d.m;if(/no existe|ya no tienes/i.test(d.m))olvida(d.m);return}
  if(d.t==='cerrada'){cierraCalibra();termina();olvida(d.m);irPantalla('enlinea');return}
  if(d.t==='salida'){cierraVoto();cierraCalibra();return arranca(d)}
  if(d.t==='foto'&&carrera)return foto(d);
  if(d.t==='premio'){idPremio=d.id;return}
  if(d.t==='rango'){cambioRango=d;return}
  if(d.t==='rangos'){ranking=d;return}
  if(d.t==='relevo'&&carrera)return avisoRelevo(d.i,d.fuera,d.cel);
  if(d.t==='semaforo'&&carrera&&carrera.esperando){carrera.esperando=false;return window.semaforo()}
  if((d.t==='fin'||d.t==='clasif')&&carrera&&!carrera.acabada){
    carrera.acabada=true;
    if(d.t==='clasif')return acaba(d);
    for(const o of d.orden)if(o.fin!==null){const a=S3.autos[local(o.i)];if(a.fin===null){a.fin=o.fin;window.metaLinea(a)}}
    window.repiteLinea(()=>acaba(d));
  }
}
// resultado de la carrera: lo mismo que en local (podio, logros, puntos y lista en el celular)
function acaba(d){
  if(!sala||!carrera)return; // se salió de la sala durante la repetición
  const mia=sala.yo,orden=d.orden.map(o=>S3.autos[local(o.i)]),pos=d.orden.findIndex(o=>o.i===mia),yo=d.orden[pos];
  resultado=d.orden.map((o,n)=>({n:n+1,yo:o.i===mia,nombre:NOMBRES[local(o.i)],t:o.retirado?'Retirado':o.fin!==null?fmt(o.fin):'No llegó',mejor:o.mejor}));
  premiosLinea=(d.premios||[]).map(([t,i,x])=>[i===mia,'🏅 '+t+': '+NOMBRES[local(i)]+' ('+x+')']);
  podio=null;
  if(d.t==='fin'&&yo){
    podio=window.podioLinea?window.podioLinea(orden):null;
    premiosLinea.push(...(window.cierraLogros?window.cierraLogros():[]).map(t=>[true,t]));
    const a=S3.autos[0];
    window.finLinea={res:resultado.map(r=>r.nombre),yo:pos,premios:premiosLinea.map(x=>x[1]),
      premio:{id:idPremio||sala.code+'-'+Date.now().toString(36),pos:pos+1,n:orden.length,fin:!yo.retirado&&yo.fin!==null,vr:!!yo.mejor&&d.orden.every(o=>!o.mejor||o.mejor>=yo.mejor),limpio:!a.castigo}};
  }
  idPremio='';quitaListo();termina();irPantalla('enlinea');
}

// ----- quién es quién en la pista -----
// un color por lugar en la sala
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
  window.saltaRepeticion?.();window.finLinea=null;podio=null;
  if(d.pista!==pista){ // todavía se está cargando ese circuito; si es un regreso a media carrera, se carga
    if(d.regreso||sala.emp){recargando=true;try{localStorage.setItem('pista',d.pista);sessionStorage.setItem('menu','1');sessionStorage.setItem('pantalla','enlinea')}catch(e){}location.reload()}
    return;
  }
  if(carrera)termina();
  quitaFlechas();
  resultado=null;S3.sinImpulso=true;S3.apaga=d.apaga;S3.solo=S3.sinChoques=!!d.clasif;S3.sinDRS=!!d.sinDrs;
  window.tiempoFijo=d.tiempo||{clima:'soleado',hora:'circuito'};aplicaTiempo();sorteaCielo(Math.floor(d.apaga/1000)); // el mismo sorteo para todos
  nivel=d.dif;total=d.vueltas;parrilla();
  // nombres y autos van por puesto en el servidor, para que todos vean lo mismo
  const variado=sala.jugadores.some(j=>j&&MODELOS[j.auto[0]]&&MODELOS[j.auto[0]].cat!==0);
  const humanos=sala.jugadores.filter(Boolean),pintado=j=>estiloValido(j.est)&&j.est[18]?hexDe(j.est[18]):PINTURAS[j.auto[1]]||'#000000';
  const colores=coloresRivales(COLOR_RIVAL,humanos.map(pintado)),modelos=modelosRivales(humanos.map(j=>j.auto[0]),variado);
  window.puestoSala=i=>(i+sala.yo)%N_AUTOS;
  for(let k=0;k<N_AUTOS;k++){
    const l=local(k),j=sala.jugadores[k];autos[l].perfil=j?null:PERFILES[k];NOMBRES[l]=j?j.nombre:(d.nombres||sala.nombres)[k];
    if(j&&!l)continue;
    let mo=modelos[k],color=colores[k],est=estiloRivalAuto(k);
    if(j){[mo]=j.auto;color=PINTURAS[j.auto[1]]||COLOR_RIVAL[k];est=estiloValido(j.est)?j.est:null;if(!MODELOS[mo])mo=0}
    if(cambiarAuto(l,mo,color,est))vestir(autos[l]);
    if(j){const p=j.pil&&j.pil.slice();if(pilotoValido(p))pilotosLinea[l]=p}
    autos[l].colorLinea=COLOR_LINEA[k];const s=flecha(NOMBRES[l],COLOR_LINEA[k]);s.userData.a=autos[l];S.add(s,s.userData.nombre);flechas.push(s);
  }
  PARRILLA.splice(0,N_AUTOS,...d.parrilla.map(local));S3.alinear();
  for(const a of autos){a.ausente=!d.rivales&&!sala.jugadores[(autos.indexOf(a)+sala.yo)%N_AUTOS];if(a.ausente)a.p.set(5000+autos.indexOf(a)*40,0,5000);colocar(a)}
  carrera={clasif:!!d.clasif,apaga:d.apaga,esperando:!d.regreso,n:0,q:0,v:0,hist:new Map(),otros:autos.map(()=>[]),paso:0,fase:'luces'};
  S3.avanza=avanza;
  if(enPausa()){carrera.relevo=true;manda({t:'pausa',v:true})}
  if(d.regreso){$('intro').style.display='none';window.semaforo()}
  else{ // la misma entrada del modo local; mientras, se carga el mapa
    mostrar('intro');fase='intro';T=0;$('intro').style.display='block';$('intro').innerHTML='<b>'+NOMBRE_PISTA[pista]+'</b>'+(d.clasif?'Clasificación · 1 vuelta':total+' vueltas')+' · '+textoTiempo()+(d.clasif?'':htmlParrilla());
  }
  pintaSala();avisaEstado();
}
function avanza(dt,mandos=[]){
  if(carrera.esperando)return; // todavía es la entrada: nadie se mueve
  const S=S3,c=carrera,m=mandos[0]||{s:0,a:0,f:0},yo=S.autos[0];
  S.T+=dt;
  if(S.fase==='luces'&&S.T>S.apaga){S.fase='carrera';S.T=0}
  if(c.vuelve){const n=Math.ceil((c.vuelve-performance.now())/1000);if(n>0){J[0].msg='Tomas el control en '+n;J[0].msgT=.3}else retoma()}
  if(!c.relevo){ // en pausa o en la cuenta, mi auto lo lleva el piloto automático del servidor
  if(m.modoRecta){c.q++;yo.recta=!yo.recta}
  if(m.volver&&yo.fin===null){c.v++;recolocar(S,yo)}
  if(++c.paso%2===0){
    c.n++;c.hist.set(c.n,{t:performance.now(),x:yo.p.x,z:yo.p.z,h:yo.h,vx:yo.vx,vz:yo.vz});if(c.hist.size>200)c.hist.delete(c.hist.keys().next().value);
    manda({t:'mando',n:c.n,s:m.s,a:m.a,f:m.f,manual:!!m.manual,porAltura:!!m.porAltura,q:c.q,v:c.v});
  }
  mover(S,yo,S.fase!=='carrera'?{s:m.s,a:0,f:0}:yo.fin===null?m:ia(S,yo),dt);
  if(S.fase==='carrera'&&!S.sinChoques)chocar(S,yo); // choque al instante; el servidor corrige suave
  }
  // los demás se dibujan donde van ahora: su última foto más lo que tardó en llegar
  const ahora=performance.now(),k=Math.min(1,dt*10);
  for(let l=c.relevo?0:1;l<N_AUTOS;l++){
    const a=S.autos[l],b=c.otros[l];if(a.ausente||!b.length)continue;
    const q=b[b.length-1],edad=(ahora-q.t)/1000+ping/2000,m=predice(S,b[0],q,edad);
    if(Math.hypot(m.x-a.p.x,m.z-a.p.z)>8){a.p.x=m.x;a.p.z=m.z;a.h=m.h} // reaparición: no se desliza
    else{
      if(edad<ADELANTO){a.p.x+=m.vx*dt;a.p.z+=m.vz*dt}
      a.p.x+=(m.x-a.p.x)*k;a.p.z+=(m.z-a.p.z)*k;a.h+=wrap(m.h-a.h)*k;
    }
    a.vx=m.vx;a.vz=m.vz;a.v=Math.hypot(a.vx,a.vz);a.i=q.i;a.recta=q.recta;
    a.ult={s:0,f:q.f,derrapa:q.derrapa,fuera:q.fuera};
  }
}
// como mucho un cuarto de segundo hacia delante: si dejan de llegar datos, el auto no sigue de largo
const ADELANTO=.25;
function predice(S,p,q,edad){
  const t=Math.max(0,Math.min(ADELANTO,edad)),giro=q===p?0:Math.max(-2.2,Math.min(2.2,wrap(q.h-p.h)/Math.max(.016,(q.t-p.t)/1000)));
  const c=Math.cos(giro*t/2),s=Math.sin(giro*t/2),vx=q.vx*c+q.vz*s,vz=q.vz*c-q.vx*s;
  let x=q.x+vx*t,z=q.z+vz*t;
  // el mismo límite que el muro de la pista
  const N=S.pts.length;let cerca=1e9,i=q.i;
  for(let n=-20;n<=20;n++){const j=(q.i+n+N)%N,d=(x-S.pts[j].x)**2+(z-S.pts[j].z)**2;if(d<cerca){cerca=d;i=j}}
  const l=Math.sqrt(cerca);if(l>11.9){x-=(x-S.pts[i].x)/l*(l-11.9);z-=(z-S.pts[i].z)/l*(l-11.9)}
  return{x,z,h:q.h+giro*t,vx,vz};
}
{const S={pts:Array.from({length:50},(x,i)=>({x:0,z:i*4}))},q={t:100,x:0,z:40,h:0,vx:0,vz:40,i:10};
console.assert(predice(S,q,q,.1).z===44&&predice(S,q,q,9).z===50,'se adelanta como mucho un cuarto de segundo');
console.assert(predice(S,q,{...q,x:11,vx:40},.2).x<=11.9,'la predicción no atraviesa el muro')}
function foto(d){
  const S=S3,c=carrera;
  if(d.fase==='carrera'){
    const meta=d.T+ping/2000;
    if(S.fase!=='carrera'){S.fase='carrera';S.T=meta}else S.T+=Math.abs(meta-S.T)>1?meta-S.T:(meta-S.T)*.1;
  }
  const hora=d.T*1000,llego=performance.now();
  if(c.faseFoto!==d.fase){c.faseFoto=d.fase;c.desfase=undefined;for(const b of c.otros)b.length=0}
  c.desfase=c.desfase===undefined?llego-hora:Math.min(llego-hora,c.desfase+.5);
  d.autos.forEach((x,k)=>{
    const l=local(k),a=S.autos[l];
    if(!x||c.clasif&&l){a.ausente=true;a.p.set(5000+l*40,0,5000);return}
    const[px,pz,h,vx,vz,i,n,fin,castigo,dano,bits,reb,mejor,f,impulso]=x;
    const[recta,medio,cruzo,derrapa,fuera,roto]=[0,1,2,3,4,5].map(b=>!!(bits>>b&1));
    if(fin!==null&&a.fin===null)window.metaLinea(a);
    if(fin!==null&&a.fin===null&&!l){J[0].msg='¡Llegaste! Espera a los demás';J[0].msgT=60;if(son)son.ovacion(1.4)} // en local lo hace atender()
    a.ausente=false;Object.assign(a,{n,fin,castigo,dano,reb,impulso:impulso||0,medio:!!medio,cruzo:!!cruzo,mejor,roto:!!roto});
    if(l||c.relevo){c.otros[l].push({t:hora+c.desfase,x:px,z:pz,h,vx,vz,i,recta:!!recta,derrapa:!!derrapa,fuera:!!fuera,f});if(c.otros[l].length>2)c.otros[l].shift();return}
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
}
function termina(){
  if(!carrera)return;
  carrera=null;if(enPausa())window.pausar(false);$('pReiniciar').style.display='';$('pausa').style.background='';$('pausa').querySelector('h2').style.color='';
  S3.avanza=avanzaLocal;S3.sinImpulso=S3.solo=S3.sinChoques=S3.sinDRS=false;window.tiempoFijo=null;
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
// lo que usa amigos.js
window.LINEA={
  envia(o){if(ws&&ws.readyState===1)manda(o);else if(!ws||ws.readyState>1)conecta(o)},
  unirme(code){if(sala){manda({t:'salir'});olvida()}resultado=null;if(fase!=='menu')menu();mostrar('menu');irPantalla('enlinea');unirme(code)},
  get sala(){return sala},
  repinta(){if(cuerpo.offsetParent!==null)pinta()}, // solo redibuja si cambiaron los datos
};
window.pingLinea=()=>sala?ping:null;

// ----- pausa sin frenar a nadie -----
function retoma(){
  const c=carrera,a=S3.autos[0],u=c.otros[0][c.otros[0].length-1];
  if(c.sinCel){if(!conectado(0)){c.vuelve=0;return} c.sinCel=false;manda({t:'celular',v:true})} // sin celular sigue el bot
  if(u){a.p.x=u.x+u.vx*ping/2000;a.p.z=u.z+u.vz*ping/2000;a.h=u.h;a.vx=u.vx;a.vz=u.vz;a.i=u.i}
  c.relevo=false;c.vuelve=0;c.otros[0].length=0;c.hist.clear();manda({t:'pausa',v:false});
}
window.alPausar=(si,antes)=>{
  if(!carrera)return;
  $('pReiniciar').style.display='none';$('pausa').style.background=si?'#0b0f1766':''; // la carrera se ve detrás
  $('pausa').querySelector('h2').style.color=si?'#fff':'';
  if(si){carrera.relevo=true;carrera.vuelve=0;manda({t:'pausa',v:true})}
  else if(antes){if(S3.fase==='carrera')carrera.vuelve=performance.now()+3000;else retoma()}
};
window.enLineaCarrera=()=>!!carrera;
window.modoEnLinea=()=>sala?(sala.emp&&sala.emp.modo==='compe'?'compe':'linea'):null; // para los récords
// más de 3 s sin noticias del celular: conduce el bot hasta que vuelva
setInterval(()=>{
  const c=carrera;if(!c)return;
  if(conectado(0))c.conCel=true;
  if(!c.conCel)return;
  if(!c.sinCel&&Date.now()-remotos[0].t>3000){c.sinCel=c.relevo=true;c.vuelve=0;manda({t:'celular',v:false})}
  else if(c.sinCel&&conectado(0)&&!c.vuelve&&!enPausa()){if(S3.fase==='carrera')c.vuelve=performance.now()+3000;else retoma()}
  else if(c.sinCel&&!conectado(0))c.vuelve=0;
},250);

// avisos cortos de quién se fue o volvió, en una esquina
const toast=document.createElement('div');toast.setAttribute('role','status');toast.hidden=true;
toast.style.cssText='position:fixed;left:12px;bottom:38%;z-index:20;background:#0b1224d9;color:#fff;border-left:4px solid #ffd60a;border-radius:6px;padding:6px 12px;font:600 14px system-ui;pointer-events:none';
document.body.append(toast);
let relojNota=0;
function avisoRelevo(k,fuera,cel){
  const j=sala.jugadores[k];if(!j)return;
  toast.textContent=k===sala.yo?(fuera?'Celular sin señal, tu auto sigue solo':'Celular conectado'):j.nombre+(fuera?(cel?' sin celular':' se desconectó'):' volvió');toast.hidden=false;
  clearTimeout(relojNota);relojNota=setTimeout(()=>toast.hidden=true,3500);
}

// ----- pantalla -----
const el=(tag,p={},...h)=>{const e=Object.assign(document.createElement(tag),p);e.append(...h);return e};
const boton=(texto,accion,clase='plano',id='')=>el('button',{type:'button',textContent:texto,onclick:accion,className:clase,id});
const fila=(...h)=>{const e=el('div',{},...h);e.style.cssText='display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap';return e};
const elige=(texto,valor,opciones,al)=>{const s=el('select',{id:'linea_'+texto},...opciones.map(([v,t])=>el('option',{value:v,textContent:t})));s.value=valor;s.onchange=()=>al(+s.value);return el('label',{},texto+' ',s)};
const nota=t=>{const e=el('p',{textContent:t});e.style.margin='0';return e};
const marcado=()=>conectado(0)&&!viejo&&!!remotos[0].ok;
// tarjetas como las de la carrera local; los dibujos se rehacen solo si cambia el piloto o el auto
const fichas=new Map();
function dibujos(j,k){
  const clave=JSON.stringify([j.auto,j.est,j.pil]);let f=fichas.get(k);
  if(f&&f.clave===clave)return f.caja;
  const c=el('canvas',{className:'piloto',width:240,height:190}),a=el('canvas',{className:'previa',width:240,height:130}),caja=el('div',{className:'figuras'},c,a);
  const p=j.pil&&j.pil.slice();dibujaFigura(c,pilotoValido(p)?p:pilotoBase(k));
  const est=j.est&&j.est.slice();previaAuto(a,[MODELOS[j.auto[0]]?j.auto[0]:0,PINTURAS[j.auto[1]]?j.auto[1]:0],.9,estiloValido(est)?est:null);
  fichas.set(k,{clave,caja});return caja;
}
const bot=k=>(sala&&sala.nombres||NOMBRES0)[k];
const RANGO=['BRONCE','PLATA','ORO','PLATINO','LEYENDA'];
// búsqueda casual: solo se cuenta el tiempo que llevo esperando
let desdeBusca=0;
const esperando=()=>{const s=Math.floor((Date.now()-desdeBusca)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
window.textoBusca=()=>{const e=sala&&sala.emp;if(!e||e.modo!=='casual')return'';
  return e.fase==='buscando'?'Buscando partida... '+esperando():e.fase==='carga'?'¡Partida encontrada!':''};
const estadoDe=j=>!j.conectado?['SIN CONEXIÓN','fuera']:j.retirado?['RETIRADO','fuera']:sala.emp?[(j.rango||'DENTRO').toUpperCase(),'listo']:!j.cargado?['CARGANDO','']:j.listo?['LISTO','listo']:['FALTA',''];
const marcaEstado=j=>el('strong',{textContent:estadoDe(j)[0],className:estadoDe(j)[1]});
function tarjeta(j,k){
  const t=el('div',{className:'puesto mia'},el('b',{textContent:j.nombre+' (tú)'}),dibujos(j,k),
    el('div',{className:'que',textContent:(MODELOS[j.auto[0]]||MODELOS[0]).nombre+(k===sala.anfitrion&&!sala.emp?' · anfitrión':'')+(j.ping?' · '+j.ping+' ms':'')}),marcaEstado(j));
  t.style.borderColor=COLOR_LINEA[k];return t;
}
// los demás van en filas pequeñas, solo con el personaje
function filaJugador(j,k,jefe){
  const t=el('div',{className:'puesto otro'},dibujos(j,k),el('b',{textContent:j.nombre,title:j.nombre+(k===sala.anfitrion?' · anfitrión':'')}),marcaEstado(j));
  if(jefe){const x=boton('✕',()=>manda({t:'sacar',i:k}),'plano','linSacar'+k);x.title='Sacar a '+j.nombre;x.setAttribute('aria-label',x.title);t.append(x)}
  t.style.borderColor=COLOR_LINEA[k];return t;
}
const estilo=el('style',{textContent:`#p-enlinea:has(>.ensala)>.pie{display:none}
.girando{display:inline-block;width:1em;height:1em;margin-right:8px;vertical-align:-2px;border:3px solid currentColor;border-right-color:transparent;border-radius:50%;animation:girando 1s linear infinite}
@keyframes girando{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.girando{animation:none}}
#p-enlinea:has(>.ensala){width:min(940px,calc(100vw - 420px));max-width:none;margin-inline:auto}@media (max-width:1020px){#p-enlinea:has(>.ensala){width:100%}}
#enlineaCuerpo.ensala{grid-template-columns:minmax(150px,220px) minmax(150px,200px) minmax(280px,500px);gap:10px;align-items:start;background:none!important;padding:0!important;max-width:940px!important;width:100%}
.ensala .puesto.mia{align-self:stretch;justify-content:center}.ensala .puesto.mia .figuras{width:100%;display:grid;gap:6px;justify-items:center}.ensala .puesto.mia canvas{max-width:200px;width:100%;height:auto}
.ensala .otros{display:flex;flex-direction:column;gap:3px;min-width:0}.ensala .puesto.otro{flex-direction:row;height:46px;padding:1px 6px;gap:6px;border-width:2px}
.ensala .puesto.otro .figuras{flex:none;display:block;width:48px}.ensala .puesto.otro .figuras canvas.piloto{width:48px;height:38px;background:none}.ensala .puesto.otro canvas.previa{display:none}
.ensala .puesto.otro b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}.ensala .puesto.otro strong{font-size:10px;padding:1px 5px}.ensala .puesto.otro button{width:auto;margin:0;padding:2px 7px}
.ensala .puesto.libre{flex:none;height:30px;justify-content:center;border:2px dashed #c9c9cf;color:#777;font-size:12px}
.ensala .panel{display:grid;gap:8px;background:#fffffff2;padding:12px;border-radius:10px;min-width:0}.ensala .panel label{display:flex;justify-content:space-between;align-items:center}
.ensala .panel button,.ensala .panel select,.ensala .panel input{margin:0}.ensala .res{columns:2;font-size:12px;line-height:1.35}.ensala h3{margin:0}.ensala .grupo{display:flex;gap:6px;align-items:center;font-size:13px}.ensala .grupo button{width:auto;margin:0;padding:3px 10px;font-size:12px}.ensala .res b{display:block}.ensala .noche{columns:2;column-gap:8px;font-size:11px;line-height:1.35;background:#fffffff2;border-radius:8px;padding:5px 6px}.ensala .noche strong{display:block;column-span:all}.ensala .noche>b,.ensala .noche>div{display:flex;justify-content:space-between;gap:3px}.ensala .noche span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ensala .aviso{background:#ffd60a;color:#15181c;border-radius:8px;padding:8px;font-weight:700;text-align:center}
#enlineaCuerpo.carreras>*{margin:0}#enlineaCuerpo.carreras>p,#enlineaCuerpo.carreras>h3,#enlineaCuerpo.carreras>.res,#enlineaCuerpo.carreras>.aviso{background:#fffffff2;border-radius:8px;padding:8px 12px}
#enlineaCuerpo.carreras .op{display:flex;align-items:center;gap:10px;width:100%;margin:0;box-sizing:border-box;text-align:left;padding:14px 24px;border:0;border-radius:14px 4px 14px 4px;background:#fffffff5;color:#17181c;font:600 14px Barlow,sans-serif;box-shadow:0 6px 20px #0002;transform:skewX(-8deg)}
#enlineaCuerpo.carreras .op>*{transform:skewX(8deg)}#enlineaCuerpo.carreras .op span{flex:1;min-width:0}#enlineaCuerpo.carreras .op b{display:block;font:italic 900 23px 'Exo 2',Impact,sans-serif}#enlineaCuerpo.carreras .op small{font-size:14px}
#enlineaCuerpo.carreras button.op{cursor:pointer}#enlineaCuerpo.carreras button.roja{background:#d50f1f;color:#fff}#enlineaCuerpo.carreras button.op:disabled{background:#e7e8eb;color:#565962;cursor:default}
#enlineaCuerpo.carreras .unir input{width:130px;margin:0;padding:9px 12px;border:2px solid #d4d5da;border-radius:8px;font:600 16px Barlow,sans-serif;letter-spacing:3px}#enlineaCuerpo.carreras .unir button{width:auto;margin:0}
@media (max-width:820px){#enlineaCuerpo.ensala{grid-template-columns:1fr 1fr}.ensala .panel{grid-column:1/-1}}`});
document.head.append(estilo);
const grupo=modo=>{cambioRango=ranking=resultado=premiosLinea=null;manda({t:'grupo',modo})};
const sal=()=>{manda({t:'salir'});resultado=null;olvida()};
function busca(modo){
  if(!conectado(0))return aviso='Conecta tu celular para jugar';
  if(modo==='compe'){
    if(!window.RANKED)return aviso='El competitivo está desactivado: falta configurar la base de datos';
    if(!remotos[0].tk)return aviso='Para el competitivo, inicia sesión con alias y PIN en tu celular';
  }
  cambioRango=ranking=resultado=premiosLinea=null;aviso='';
  conecta({t:'buscar',modo,pista,perfil:miPerfil(),alias:remotos[0].al,token:remotos[0].tk});
}
const lista=(titulo,filas)=>[el('h3',{textContent:titulo}),el('div',{className:'res'},...filas.map(([yo,t])=>el(yo?'b':'div',{textContent:t})))];
const REGLAS=[['lluvia','Lluvia'],['noche','Noche'],['sinDrs','Sin DRS']];
// la misma casilla siempre: lo escrito no se pierde al redibujar
const campoCodigo=el('input',{id:'linCodigo',maxLength:6,placeholder:'Código',value:new URLSearchParams(location.search).get('sala')||''});
function pinta(){
  const clave=JSON.stringify([window.AMIGOS&&window.AMIGOS.clave(),premiosLinea,cambioRango,ranking,sala&&sala.emp&&Math.ceil((finEmp-Date.now())/1000),desdeBusca&&esperando(),sala&&{...sala,jugadores:sala.jugadores.map(j=>j&&{...j,ping:Math.round(j.ping/20)})},aviso,resultado,marcado(),conectado(0),!!window.ENLINEA]);
  if(clave===pintado)return;pintado=clave;
  const foco=document.activeElement&&document.activeElement.id,cruceta=(cuerpo.querySelector('.foco')||{}).id,h=[];
  const rango=()=>cambioRango?[el('div',{className:'aviso',id:'linRango',textContent:(cambioRango.abandono?'Abandonaste el torneo. ':'')+(cambioRango.despues>=cambioRango.antes?'Subes +':'Bajas ')+Math.abs(cambioRango.despues-cambioRango.antes)+' pts · '+cambioRango.despues+' ('+cambioRango.rango+')'})]:[];
  // cada opción de En línea es una franja inclinada con título y explicación
  const opcion=(titulo,sub,fn,cls,id)=>{const x=boton('',fn,'op '+cls,id);x.replaceChildren(el('span',{},el('b',{textContent:titulo}),el('small',{textContent:sub})));return x};
  const emparejar=()=>{const compe=opcion('Carrera competitiva',window.RANKED?'Suma puntos y sube de rango':'Falta configurar la base de datos del servidor',()=>busca('compe'),'','linCompe');
    compe.disabled=!window.RANKED;
    return[opcion('Carrera casual','Corre ya, sin puntos',()=>busca('casual'),'roja sig','linPublica'),compe]};
  const verRangos=()=>window.RANKED?[boton('Ver rangos',()=>{ranking=null;conecta({t:'rangos',alias:miNombre()})},'plano','linRangos')]:[];
  const tablaRangos=()=>!ranking?[]:[el('h3',{textContent:'Mejores 100'}),el('div',{className:'res'},...window.paginas('rangos',ranking.top.map((x,n)=>el(ranking.yo&&ranking.yo.pos===n+1?'b':'div',{textContent:(n+1)+'º '+x.alias+' · '+x.puntos+' · '+x.rango})),Math.max(5,Math.floor((innerHeight-420)/24)))),
    nota((ranking.yo?'Tu lugar: '+ranking.yo.pos+'º ('+ranking.yo.puntos+' pts, '+ranking.yo.rango+'). ':ranking.top.length?'Aún no apareces. ':'Todavía no hay nadie. ')+'La temporada termina el '+new Date(ranking.temporadaTermina).toLocaleDateString('es-MX',{day:'numeric',month:'long',timeZone:'UTC'})+'.')];
  if(aviso)h.push(el('p',{textContent:aviso,id:'linAviso'}));
  if(!window.ENLINEA){
    // aquí no hay servidor: se explica qué hacer, sin botones que no sirvan
    h.push(el('b',{textContent:'Aquí no se puede jugar en línea'}),
      nota('Este enlace o archivo no tiene servidor, así que tu amigo no puede entrar.'),
      nota('1. Sube la carpeta del juego a un servidor, por ejemplo Render (pasos en LEEME.md).'),
      nota('2. Abre la dirección que te dé y entra a En línea → Crear sala privada.'),
      nota('3. Manda el enlace de la sala a tus amigos.'));
  }else if(!sala){
    const code=campoCodigo,unir=boton('Unirme',()=>{if(code.value.length===6)unirme(code.value);else aviso='El código tiene 6 caracteres'},'plano','linUnir');
    h.push(...emparejar(),
      opcion('Sala privada','Crea una y comparte el código',()=>conecta({t:'crear',pista,perfil:miPerfil()}),'','linCrear'),
      el('div',{className:'op unir'},el('span',{},el('b',{textContent:'Unirme a un amigo'}),el('small',{textContent:'Escribe su código'})),code,unir),
      ...verRangos(),...(window.AMIGOS&&window.RANKED?[window.AMIGOS.entrada()]:[]),...rango(),...tablaRangos());
    if(window.AMIGOS&&window.AMIGOS.abierto())h.splice(0,h.length,...window.AMIGOS.vista());
  }else if(sala.emp){
    const e=sala.emp,hay=sala.jugadores.filter(Boolean),yo=sala.jugadores[sala.yo],seg=Math.max(0,Math.ceil((finEmp-Date.now())/1000));
    const otros=el('div',{className:'otros'},...sala.jugadores.map((j,k)=>j&&k!==sala.yo&&filaJugador(j,k,false)).filter(Boolean),
      ...sala.jugadores.map((j,k)=>j?null:e.fase==='buscando'?el('div',{className:'puesto libre',textContent:'Buscando…'}):
        filaJugador({nombre:bot(k),auto:[0,k%12],est:null,pil:null,conectado:true,listo:true,cargado:true,rango:e.modo==='compe'?RANGO[e.tier]:undefined},k,false)).filter(Boolean));
    const titulo=(e.modo==='compe'?'Competitivo':'Casual')+(e.modo==='compe'&&e.fase!=='buscando'&&e.fase!=='fin'?' · '+(e.clasif?'clasificación':'carrera '+(e.ronda+1)+' de '+e.n):'');
    const panel=el('div',{className:'panel'},...h.splice(0),el('b',{textContent:titulo,id:'linModo'}),el('div',{className:'aviso',id:'linEstado',textContent:
      e.modo==='casual'&&e.fase==='buscando'?'Buscando partida... '+esperando():e.modo==='casual'&&e.fase==='carga'?'¡Partida encontrada! Cargando '+NOMBRE_PISTA[sala.cfg.pista]+'…':
      e.fase==='buscando'?'Buscando rivales: '+hay.length+' de '+N_AUTOS+' · empieza en '+seg+' s o menos':e.fase==='carga'?'Cargando '+NOMBRE_PISTA[sala.cfg.pista]+'…':
      e.fase==='carrera'?'Carrera en curso':e.fase==='tabla'?'Siguiente carrera en '+seg+' s':e.modo==='compe'?'Torneo terminado':'Carrera terminada'}),...rango());
    if(resultado&&podio&&(e.fase==='tabla'||e.fase==='fin'))panel.append(podio);
    if(resultado&&(e.fase==='tabla'||e.fase==='fin'))panel.append(...lista(e.fase==='tabla'&&e.ronda===0?'Parrilla de salida':'Resultado de la carrera',resultado.map(r=>[r.yo,r.n+'º '+r.nombre+' · '+r.t])));
    if(resultado&&(e.fase==='tabla'&&e.ronda>0||e.fase==='fin')&&window.recordsEnLinea)recordsEnLinea(panel);
    if(resultado&&premiosLinea&&premiosLinea.length&&(e.fase==='tabla'&&e.ronda>0||e.fase==='fin'))panel.append(...lista('Premios',premiosLinea));
    if(e.modo==='compe'&&e.tabla.length&&e.ronda>0)panel.append(...lista(e.fase==='fin'?'Tabla final':'Tabla del torneo',e.tabla.map((x,n)=>[x.k===sala.yo,(n+1)+'º '+(x.nombre)+' · '+x.pts])));
    if(e.fase==='fin')panel.append(boton('Buscar otra carrera',()=>{const m=e.modo;sal();busca(m)},'sig fin','linOtra'));
    panel.append(boton(e.fase==='buscando'?'Cancelar':e.fase==='fin'?'Salir':e.modo==='compe'?'Abandonar torneo (cuenta como último)':'Salir',sal,'plano','linSalir'));
    // en casual no se lista a nadie: así no se sabe cuántos son personas
    if(e.modo==='casual'){
      if(e.fase==='buscando')panel.querySelector('#linEstado').prepend(el('i',{className:'girando'}));
      panel.style.gridColumn='2 / -1';h.push(tarjeta(yo,sala.yo),panel);
    }else h.push(tarjeta(yo,sala.yo),otros,panel);
  }else{
    const jefe=sala.yo===sala.anfitrion,c=sala.cfg,cfg=x=>manda({t:'cfg',cfg:{...c,...x}});
    const enlace=location.origin+location.pathname+'?sala='+sala.code;
    const hay=sala.jugadores.filter(Boolean),dentro=hay.length,listos=hay.filter(j=>j.listo).length,yo=sala.jugadores[sala.yo];
    const otros=el('div',{className:'otros'},...sala.jugadores.map((j,k)=>j&&k!==sala.yo&&filaJugador(j,k,jefe)).filter(Boolean),
      ...(c.rivales?Array.from({length:N_AUTOS-dentro},()=>el('div',{className:'puesto libre',textContent:'Libre'})):[]));
    // va bajo la lista de jugadores, donde sobra lugar, para que nada obligue a desplazarse
    if(sala.tabla&&sala.tabla.length)otros.append(el('div',{className:'noche',id:'linNoche'},el('strong',{textContent:'Tabla de la noche'}),
      ...sala.tabla.map((x,n)=>el(x.k===sala.yo?'b':'div',{},el('span',{textContent:(n+1)+'º '+x.nombre}),el('span',{textContent:x.pts})))));
    const panel=el('div',{className:'panel'},...h.splice(0));
    if(resultado&&podio)panel.append(podio);
    if(resultado)panel.append(el('h3',{textContent:'Resultados'}),el('div',{className:'res'},...resultado.map(r=>el(r.yo?'b':'div',{textContent:r.n+'º  '+r.nombre+' · '+r.t}))));
    if(resultado&&window.recordsEnLinea)recordsEnLinea(panel);
    if(resultado&&premiosLinea&&premiosLinea.length)panel.append(...lista('Premios',premiosLinea));
    panel.append(fila(el('b',{textContent:'Sala '+sala.code,id:'linSala'}),boton('Copiar enlace',()=>navigator.clipboard&&navigator.clipboard.writeText(enlace).then(()=>{aviso='Enlace copiado'}),'plano','linCopia')),
      nota(dentro+' de '+N_AUTOS+' personas'));
    if(sala.estado==='sala'){
      if(jefe)panel.append(elige('Vueltas',c.vueltas,[2,3,4].map(n=>[n,n]),v=>cfg({vueltas:v})),
        elige('Dificultad',c.dif,[[0,'Fácil'],[1,'Normal'],[2,'Difícil']],v=>cfg({dif:v})),elige('Rivales',+c.rivales,[[1,'Con rivales'],[0,'Solo jugadores']],v=>cfg({rivales:!!v})));
      if(jefe)panel.append(fila(...REGLAS.map(([id,t])=>{const x=el('input',{type:'checkbox',id:'sala_'+id,checked:!!c[id]});x.onchange=()=>cfg({[id]:x.checked});return el('label',{},t+' ',x)})));
      else panel.append(nota('Reglas: '+(REGLAS.filter(([id])=>c[id]).map(x=>x[1]).join(', ')||'ninguna')));
      if(jefe)panel.append(el('div',{className:'grupo'},el('b',{textContent:'Buscar en grupo:'}),boton('Casual',()=>grupo('casual'),'plano','linGrupoC'),...(window.RANKED?[boton('Competitivo',()=>grupo('compe'),'plano','linGrupoR')]:[])));
      if(!jefe)panel.append(nota(c.vueltas+' vueltas · '+['fácil','normal','difícil'][c.dif]+(c.rivales?' · con rivales':' · solo jugadores')));
      if(window.AMIGOS)panel.append(...window.AMIGOS.invitar());
      panel.append(el('div',{className:'aviso',id:'linEstado',textContent:(!conectado(0)?'Conecta tu celular para marcar LISTO':marcado()?'Listo ✓ · esperando a los demás':'Marca LISTO en tu celular')+' · '+listos+' de '+dentro+' listos. Luego votan el circuito.'}));
    }else panel.append(nota('Carrera en curso'));
    panel.append(boton('Salir de la sala',()=>{manda({t:'salir'});resultado=null;olvida()},'plano','linSalir'));
    h.push(tarjeta(yo,sala.yo),otros,panel);
  }
  cuerpo.classList.toggle('ensala',!!(window.ENLINEA&&sala));
  cuerpo.style.cssText='display:grid;gap:10px;max-width:900px;width:100%;background:#fffffff2;padding:12px;border-radius:10px';
  cuerpo.replaceChildren(...h);
  const carreras=!sala&&!!window.ENLINEA&&!(window.AMIGOS&&window.AMIGOS.abierto());
  cuerpo.classList.toggle('carreras',carreras);
  if(carreras)cuerpo.style.cssText='display:grid;gap:10px;max-width:540px;width:100%';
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
  else if(invitado){olvida();setTimeout(()=>{mostrar('menu');irPantalla('enlinea');unirme(invitado)},600)}
}
})();
