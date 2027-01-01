// Cámara, mandos, bucle principal y marcador.
function vista(dt,p){
  const yo=p.a,cam=p.cam,x=yo.p.x,z=yo.p.z,hy=sube(yo);
  const lado=fase==='menu'&&$('menu').style.display!=='none'&&!document.querySelector('#p-sala.activa,#p-resultados.activa')?Math.round(innerWidth*.2):0;
  if(lado)cam.setViewOffset(innerWidth,innerHeight,-lado,0,innerWidth,innerHeight);else if(cam.view&&cam.view.enabled)cam.clearViewOffset();
  if(fase==='menu'){giroMenu+=dt*.18;const a=giroMenu,s=Math.sin(a),c=Math.cos(a),lejos=$('portada').style.display==='flex'?2.6:0;
    cam.position.set(x+s*8,Math.max(hy,relieve(x+s*8,z+c*8))+2.6,z+c*8);cam.lookAt(x-c*lejos,hy+.8,z+s*lejos)}
  else camara(dt,p);
  for(let i=0;i<5;i++)focos[i].material.color.setHex(fase==='luces'&&i<luz?0xff2a1f:fase==='carrera'&&T<.7?0x22e06a:0x3a1214); // el arco copia al semáforo
}
const sueltos=new Set([...parts.map(o=>o.m),marcas]);
S.traverse(o=>{if(!o.isMesh||o===cielo||sueltos.has(o)||!(o.material.isMeshLambertMaterial||o.material.isMeshPhongMaterial))return;
  o.receiveShadow=true;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;
  o.castShadow=o!==suelo&&!o.userData.sinSombra&&(b.max.y-b.min.y)*o.scale.y>.2});
for(const a of autos)a.g.traverse(o=>{o.receiveShadow=false});
for(const m of sombras)m.castShadow=false;
// resolución: la real de la pantalla, con un tope de píxeles para 2K y 4K
const modoNitidez=()=>$('nitidez').value;
function resolucion(q){
  const d=window.devicePixelRatio||1,m=modoNitidez();
  if(m==='rend')return nJug>1&&q<2?1:q===2?Math.min(d,nJug>1?1.25:2):q===1?Math.min(d,1.25):1;
  return Math.min(d,2,Math.sqrt((m==='alta'?8.3e6:3.7e6)/(innerWidth*innerHeight)));
}
try{$('nitidez').value=localStorage.getItem('nitidez')||'auto'}catch(e){}
function calidad(){
  let q=+$('graf').value||0;try{localStorage.setItem('graf',q)}catch(e){}
  window.barnizCalidad&&barnizCalidad();
  for(const o of detalles)o.visible=q>0; // brazos y banderas del público: los decide la distancia (rendimiento.js)
  if(!R.shadowMap)return;
  // con pantalla dividida se ahorra trabajo (salvo en calidad alta)
  const ligero=nJug>1&&q<2;
  for(const m of sombras)m.visible=true; // la sombra de contacto va siempre, con o sin sombras reales
  R.setPixelRatio(resolucion(q));
  R.shadowMap.enabled=q>0&&!ligero;R.shadowMap.type=THREE.PCFSoftShadowMap;sol.castShadow=q>0&&!ligero;
  sol.shadow.mapSize.set(q===2?2048:1024,q===2?2048:1024);if(sol.shadow.map){sol.shadow.map.dispose();sol.shadow.map=null}
  S.traverse(o=>{if(o.material)o.material.needsUpdate=true});onresize();
}
try{const q=localStorage.getItem('graf');$('graf').value=q===null||q===undefined?'1':q}catch(e){$('graf').value='1'}
$('graf').onchange=calidad;calidad();
menu();
const fmt=s=>Math.floor(s/60)+':'+(s%60).toFixed(2).padStart(5,'0');
if(!directo)mostrar('portada');
const DT=1/60;let acumulado=0,c={a:0,f:0,s:0};
function mandoDe(p,dt){
  const r=remotos[p.i],solo=nJug===1,hueco=Date.now()-r.t,cel=hueco<900;
  let tk=0,freno=0,gasTecla=false;
  if(solo){
    tk=((keys.d||keys.arrowright)?1:0)-((keys.a||keys.arrowleft)?1:0);
    teclaS+=(tk-teclaS)*Math.min(1,dt*(tk?5:9));
    frenoT=(keys.s||keys.arrowdown)?Math.min(1,Math.max(.35,frenoT+dt*2.5)):0;
    freno=frenoT;gasTecla=!!(keys.w||keys.arrowup);
  }else if(!cel){
    // celular desconectado: el auto no acelera, frena y sigue su carril
    return{a:0,f:p.a.v>1?.5:0,s:ia(S3,p.a).s,manual:true};
  }
  const f=freno||(cel?r.f:0),manual=cel?!!r.m:!(solo&&$('auto').checked);
  const gas=gasTecla?1:cel?r.a||0:0;
  const q=cel?r.q:0,v=cel?r.r:0;
  // sin celular (teclado), dos toques rápidos al acelerador (menos de 0,4 s) abren el modo recta; la física lo cierra fuera de la recta o al frenar
  const pisa=gas>.1,ahora=performance.now();let doble=false;
  if(pisa&&!p.antG){doble=ahora-p.toque<400;p.toque=doble?0:ahora}
  p.antG=pisa;
  const m={a:manual?gas:f>.05?0:1,f,s:solo?teclaS:0,manual,
    modoRecta:(q&&!p.antQ)||(solo&&pideRecta)||(doble&&!cel&&!p.a.recta),volver:(v&&!p.antR)||(solo&&pideVolver),
    // con el celular, la altura del dedo fija qué tan rápido va el auto
    porAltura:cel&&manual&&!gasTecla};
  p.antQ=q;p.antR=v;
  if(!tk&&cel){
    if(hueco>150){p.recupera=.25;p.giro=(p.giro??r.s)*Math.exp(-1.5*dt);m.a*=hueco>400?.6:1}
    else if(p.recupera>0){p.recupera-=dt;p.giro+=(r.s-p.giro)*Math.min(1,dt*14)}
    else p.giro=r.s;
    m.s=p.giro;
  }
  return m;
}
function simular(dt){
  const mandos=J.slice(0,nJug).map(p=>p.c=mandoDe(p,dt));c=mandos[0];
  pideRecta=pideVolver=false;
  S3.avanza(dt,mandos);
  if(fase==='fin')T+=dt;else if(fase==='luces'||fase==='carrera'){fase=S3.fase;T=S3.T}else T+=dt;
  if(fase==='luces')luz=Math.min(5,Math.floor(T));
  for(const a of autos)animar(a,dt);
  for(const ev of S3.eventos)atender(ev);
  S3.eventos.length=0;
  for(const o of parts)if(o.t>0){o.t-=dt;o.vy+=o.g*dt;o.m.position.x+=o.vx*dt;o.m.position.y=Math.max((o.base||0)+.05,o.m.position.y+o.vy*dt);o.m.position.z+=o.vz*dt;if(o.t<=0)o.m.position.y=-9}
}
// lo que la simulación avisa: golpes, vueltas, meta y sanciones
function terminar(){fase='fin';pint=0;mostrar('menu');$('volver').style.display=enCamp()?'none':'';$('emp').textContent=enCamp()?'Esperando resultados':'Revancha';pintaSala()}
function atender(ev){
  if(ev.tipo==='golpe')return efectoGolpe(ev);
  const p=J.slice(0,nJug).find(p=>p.a===ev.a);
  if(!p)return;
  if(son&&ev.tipo==='vuelta')son.vuelta();
  if(son&&ev.tipo==='meta')son.ovacion(1.4);
  const di=(t,s)=>{p.msg=t;p.msgT=s},a=p.a;
  if(ev.tipo==='buenaSalida')di('¡Salida perfecta!',2);
  if(ev.tipo==='sancion')di(ev.motivo+': +'+ev.seg+' s',3);
  if(ev.tipo==='vuelta'){
    window.alVuelta&&alVuelta(ev,p);
    if(!p.mejor||ev.t<p.mejor)p.mejor=ev.t;
    if(!mejor||ev.t<mejor){mejor=ev.t;try{localStorage.setItem('record2'+pista+(S3.lluvia?'_lluvia':''),ev.t)}catch(e){}const m=ev.t<META[0]?'oro':ev.t<META[1]?'plata':ev.t<META[2]?'bronce':'';if(m)di('Medalla de '+m,3)}
  }
  if(ev.tipo==='meta'){
    if(!primerLlegada)primerLlegada=T;
    if(nJug>1)di('¡Llegaste! Espera a los demás',60);
    if(J.slice(0,nJug).every(q=>q.a.fin!==null))terminar();
  }
}
// ===== Cámara de persecución: ajusta estos valores =====
const CAMARA={distancia:6.5,altura:3,fov:68,
  alejaVelocidad:2.5,subeVelocidad:1.1, // metros que se aleja y sube a máxima velocidad
  esperaCurva:1.1,entradaCurva:1.2,    // segundos girando antes de mirar al lado, y lo que tarda en entrar
  miraAdelante:9,miraAltura:.9,miraCurva:5,anticipo:18, // inclinación y mirada hacia la curva
  fovVelocidad:8,fovAcelerar:3,fovFrenar:3,
  derrapeMax:1.2,
  suaveGiro:8,suaveDistancia:2.5,suaveFov:3,suaveLateral:4,limiteLateral:11.8,alturaMin:1.2};
const CURVA=pts.map((p,i)=>wrap(rumbo((i+CAMARA.anticipo)%N)-rumbo(i)));
const nuevaCamara=()=>({h:0,d:CAMARA.distancia,mira:0,lado:0,fov:CAMARA.fov,acel:0,v:0,t:0,h0:0,girando:0,x:0,z:0,lista:false});
for(const p of J)p.E=nuevaCamara();
const suave=(k,dt)=>1-Math.exp(-k*dt);
function camara(dt,p){
  if(dt<=0)return;
  const yo=p.a,cam=p.cam,c=p.c,est=yo.ult,C=CAMARA,E=p.E,v=yo.v,px=yo.p.x,pz=yo.p.z;
  // si el auto se reposiciona (parrilla o R), la cámara salta con él
  if(!E.lista||(px-E.x)**2+(pz-E.z)**2>225){E.lista=true;E.h=yo.h;E.d=C.distancia;E.mira=E.lado=E.acel=E.girando=0;E.h0=yo.h;E.v=v;E.fov=C.fov}
  E.x=px;E.z=pz;E.t+=dt;
  E.h+=wrap(yo.h-E.h)*suave(C.suaveGiro,dt);
  E.acel+=((v-E.v)/dt-E.acel)*suave(6,dt);E.v=v;
  const curva=CURVA[yo.i],rapidez=Math.min(v/92,1),freno=c.f||0;
  // solo mira hacia un lado si el giro se sostiene en la misma dirección
  const ritmo=wrap(yo.h-E.h0)/dt;E.h0=yo.h;
  const sentido=v>8&&Math.abs(ritmo)>.1?Math.sign(ritmo):0;
  if(sentido&&sentido*E.girando>=0)E.girando+=sentido*dt;else E.girando-=Math.sign(E.girando)*Math.min(Math.abs(E.girando),dt*(sentido?6:3));
  E.girando=Math.max(-3,Math.min(3,E.girando));
  const peso=Math.max(0,Math.min(1,(Math.abs(E.girando)-C.esperaCurva)/C.entradaCurva));
  E.d+=(C.distancia+C.alejaVelocidad*Math.pow(rapidez,1.3)-E.d)*suave(C.suaveDistancia,dt);
  E.mira+=(curva*C.miraCurva*peso-E.mira)*suave(2,dt);
  // velocidad lateral real del auto (derrape)
  const w=yo.vx*Math.cos(yo.h)-yo.vz*Math.sin(yo.h);
  const deslizo=est.derrapa&&peso>0?Math.max(-C.derrapeMax,Math.min(C.derrapeMax,w*.12)):0;
  E.lado+=(deslizo-E.lado)*suave(C.suaveLateral,dt);
  const empuje=Math.max(0,Math.min(1,E.acel/10));
  const meta=C.fov+C.fovVelocidad*rapidez*rapidez+C.fovAcelerar*empuje*(1-freno)-(C.fovVelocidad*rapidez*rapidez+C.fovFrenar*rapidez)*freno;
  E.fov+=(meta-E.fov)*suave(C.suaveFov,dt);
  const fx=Math.sin(E.h),fz=Math.cos(E.h),ix=fz,iz=-fx; // adelante e izquierda
  let x=px-fx*E.d+ix*E.lado,z=pz-fz*E.d+iz*E.lado;
  // no atravesar las barreras: se limita la distancia al centro de la pista
  let j=yo.i,m=1e9;
  for(let k=-10;k<=4;k++){const n=(yo.i+k+N)%N,q=(x-pts[n].x)**2+(z-pts[n].z)**2;if(q<m){m=q;j=n}}
  if(m>C.limiteLateral**2){const r=C.limiteLateral/Math.sqrt(m);x=pts[j].x+(x-pts[j].x)*r;z=pts[j].z+(z-pts[j].z)*r}
  // vibración por choque: breve, sin acumularse en la posición
  let sx=0,sy=0;
  const tb=p.temblor;
  if(tb&&tb.t>0){const a=tb.m*(tb.t/tb.dura)*(window.fuerzaEfectos?fuerzaEfectos():1);sx=Math.sin(E.t*71)*a;sy=Math.sin(E.t*93)*a*.6;tb.t-=dt}
  // la cámara sigue las subidas y bajadas sin meterse bajo el suelo
  const hy=sube(yo);
  cam.position.set(x+ix*sx,Math.max(altura(x,z,j)+C.alturaMin,hy+C.altura+(E.d-C.distancia)/C.alejaVelocidad*C.subeVelocidad+sy),z+iz*sx);
  cam.lookAt(px+fx*C.miraAdelante+ix*(E.mira+E.lado*.5),C.miraAltura+altura(px+fx*C.miraAdelante,pz+fz*C.miraAdelante,yo.i+4),pz+fz*C.miraAdelante+iz*(E.mira+E.lado*.5));
  if(Math.abs(cam.fov-E.fov)>.02){cam.fov=E.fov;cam.updateProjectionMatrix()}
}
// quién pasó a quién entre dos miradas: 1 lo rebasé, -1 me rebasó, 0 nada
const cruce=(antes,ahora)=>antes===undefined||antes>0===ahora>0||Math.abs(ahora)>15?0:ahora>0?1:-1;
function avisaRebases(p){
  const yo=p.a,ya=performance.now(),v=p.ventaja||(p.ventaja=[]);
  if(fase!=='carrera'){v.length=0;return}
  autos.forEach((o,i)=>{
    if(o===yo||o.ausente||o.fin!==null||yo.fin!==null){v[i]=undefined;return}
    const m=(prog(yo)-prog(o))*paso,c=cruce(v[i],m);v[i]=m;
    // nada en la salida, ni más de uno cada 4 segundos, ni encima de otro aviso
    if(!c||S3.T<8||ya-(p.tRebase||-9999)<4000||p.msgT>0)return;
    const nombre=nombreDe(o).replace(/ \(.*\)$/,'');
    p.tRebase=ya;if(window.animaPublico)animaPublico();p.msg=c>0?'¡Rebasaste a '+nombre+'!':nombre+' te rebasó';p.msgT=1.5;
  });
}
// Panel de carrera: lo fijo es posición, vuelta, tiempo y diferencia; lo demás solo cuando hace falta.
function avisosDe(p){
  const yo=p.a,ahora=performance.now(),m=p.aviso_||(p.aviso_={n:0,metaHasta:0}),l=[];
  const rojo='#ff5a4d',ambar='#ffd60a',pon=(t,c,k)=>l.push('<span class="av'+(k?' '+k:'')+'"'+(c?' style="color:'+c+'"':'')+'>'+t+'</span>');
  if(nJug>1&&!conectado(p.i))pon('Celular desconectado',rojo,'fijo');
  const s=window.senalDe&&senalDe(p.i);
  if(s&&s[1]!=='buena')pon('Señal '+s[1],s[2],'fijo');
  if(yo.ult.fuera)pon('Fuera de pista',ambar);
  // recta disponible: aviso en pantalla y una sola vibración por recta; no si está frenando o la recta ya se acaba
  const curva=k=>dir(yo.i).angleTo(dir((yo.i+k)%N));
  if(curva(25)>.2)p.avisoRecta=false;
  else if(fase==='carrera'&&!yo.recta&&!(yo.drsE>0)&&yo.v>20&&!(p.c.f>.1)&&curva(45)<.12){
    pon('DRS listo: '+(Date.now()-remotos[p.i].t<900?'toca el botón DRS':'toca 2 veces el acelerador'),'#4ade80');
    if(!p.avisoRecta){p.avisoRecta=true;avisaCelular(p,{vib:[35,50,35]});if(nJug===1&&son)son.toca('efectos',990,.05,.1)}
  }
  if(yo.castigo)pon('Sanción +'+yo.castigo+' s','','san');
  return l;
}
function marcador(p,orden){
  const practicando=window.textoPractica&&textoPractica(p);
  if(practicando)return practicando;
  const yo=p.a,pos=orden.indexOf(yo),solo=nJug===1,ahora=performance.now();
  const gap=o=>(Math.abs(prog(o)-prog(yo))*paso/Math.max(yo.v,20)).toFixed(1)+' s';
  const l=avisosDe(p),m=p.aviso_;
  // los tiempos de vuelta aparecen unos segundos al cruzar la meta
  if(yo.n>m.n&&fase==='carrera')m.metaHasta=ahora+6000;
  m.n=yo.n;
  const linea=(t,v)=>'<div><em>'+t+'</em><b>'+v+'</b></div>';
  let meta='';
  if(ahora<m.metaHasta){
    const propia=solo?mejor:p.mejor,rec=window.recordDe&&recordDe(yo);
    meta=(propia?linea('Mejor vuelta',fmt(propia)):'')+(rec?linea('Récord',fmt(rec)):'');
  }
  const extra=window.sectorHTML?sectorHTML(p):['',''];
  return tarjeta(solo?'':nombreDe(yo),pos+1,autos.length,Math.min(yo.n+1,total),total,
    linea('Tiempo',fmt(fase==='carrera'?(yo.fin!==null?yo.fin:T-yo.t0):0))+
    linea(pos?'Delante':'Vas primero',pos?gap(orden[pos-1]):'')+meta,extra[1]?[extra[1],...l]:l,extra[0])
}
// torre: posición grande, vuelta con una barra por vuelta, tiempos pequeños y avisos sueltos debajo
function tarjeta(nombre,pos,de,vuelta,vueltas,tiempos,avisos,sectores=''){
  let barras='';for(let i=0;i<vueltas;i++)barras+='<i'+(i<vuelta?' class="si"':'')+'></i>';
  console.assert(vuelta>=1&&vuelta<=vueltas&&pos>=1&&pos<=de,'tarjeta de carrera',pos,de,vuelta,vueltas);
  return'<div class="hc">'+(nombre?'<div class="hn">'+nombre+'</div>':'')+
    '<div class="hpos"><strong>'+pos+'º</strong><small>/'+de+'</small></div>'+
    '<div class="hv"><div>Vuelta<span><b>'+vuelta+'</b> de '+vueltas+'</span></div><div class="hb">'+barras+'</div></div>'+
    '<div class="ht">'+tiempos+'</div>'+sectores+'</div>'+(avisos.length?'<div class="ha">'+avisos.join('')+'</div>':'');
}
// velocímetro: se arma una vez y después solo se cambia lo que varía (10 veces por segundo como mucho)
const VEL_SVG='<svg viewBox="0 0 200 140"><rect class="fondo" x="2" y="2" width="196" height="136" rx="14"/><path class="franja" d="M192 18V122"/>'
  +'<g class="luces">'+[0,1,2,3,4,5,6,7].map(i=>'<circle cx="'+(33+i*14)+'" cy="14" r="4.5" style="--c:'+(i<3?'#4ade80':i<6?'#ffd60a':'#ff3b30')+'"/>').join('')+'</g>'
  +'<path class="pista" d="M45.2 112.8A52 52 0 1 1 118.8 112.8"/><path class="arco" d="M45.2 112.8A52 52 0 1 1 118.8 112.8" pathLength="100"/>'
  +'<text class="kmh" x="82" y="86">0</text><text class="uni" x="82" y="103">km/h</text>'
  +'<g class="marcha"><rect x="143" y="40" width="40" height="46" rx="8"/><text x="163" y="75">N</text></g>'
  +'<g class="drs"><rect x="143" y="91" width="40" height="13" rx="4"/><text x="163" y="101">DRS</text></g>'
  +'</svg>';
function velocimetro(el,p){
  const yo=p.a,c=p.c||{},q=s=>el.querySelector(s);
  if(!el.firstElementChild||el.firstElementChild.tagName.toLowerCase()!=='svg'){el.innerHTML=VEL_SVG;el.v_={}}
  const kmh=Math.round(yo.v*3.6),m=marchaDe(yo.v),g=yo.v<1?'N':m.g,gas=c.a>0;
  const d={kmh,g,arco:Math.round((rpm(yo.v)-4000)/80),luces:yo.v<1?0:Math.round(m.dentro*8),cambio:m.g<8&&m.dentro>.9,
    rapido:kmh>=250,
    drs:yo.recta?'activo':yo.v>20&&yo.ult.zona&&!S3.sinDRS&&!(yo.drsE>0)?'listo':''};
  const v=el.v_,cambia=k=>v[k]!==d[k];
  if(cambia('kmh'))q('.kmh').textContent=d.kmh;
  if(cambia('g')){q('.marcha text').textContent=d.g;const x=q('.marcha');x.classList.remove('salta');if(v.g!==undefined){void x.getBoundingClientRect();x.classList.add('salta')}}
  if(cambia('arco'))q('.arco').style.strokeDasharray=d.arco+' 100';
  if(cambia('luces'))el.querySelectorAll('.luces circle').forEach((o,i)=>o.classList.toggle('on',i<d.luces));
  if(cambia('cambio'))q('.luces').classList.toggle('parpadea',d.cambio);
  if(cambia('rapido'))q('.kmh').classList.toggle('rapido',d.rapido);
  if(cambia('drs'))q('.drs').setAttribute('class','drs '+d.drs);
  el.v_=d;
}
// semáforo: rojas una por una; al salir se queda un momento en verde y sube. Sigue solo a fase y T, así vale igual en línea.
function pintaSemaforo(){
  const s=$('semaforo'),verde=fase==='carrera'&&T<1.2,ver=fase==='luces'||verde;
  if(!s.firstChild)s.innerHTML='<b><i></i><i></i></b>'.repeat(5);
  s.style.display=ver?'flex':'none';if(!ver)return;
  [...s.children].forEach((m,i)=>m.classList.toggle('on',fase==='luces'&&i<luz));
  s.classList.toggle('verde',verde);s.classList.toggle('sale',verde&&T>=.7);
}
// solo se toca la página cuando el texto cambia
function pon(el,h){if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}}
// "No aceleres todavía": en las 3 primeras carreras de cada jugador y en la que sigue a una salida en falso
let avisoSalida=[3,3,3,3];try{const g=JSON.parse(localStorage.getItem('avisoSalida'));if(Array.isArray(g)&&g.length===4)avisoSalida=g.map(Number)}catch(e){}
function avisaSalida(p){
  if(fase==='luces'){p.vioLuces=true;return avisoSalida[p.i]>0||p.a.castigo>0}
  if(fase==='carrera'&&p.vioLuces){p.vioLuces=false;avisoSalida[p.i]=p.a.castigo?1:Math.max(0,avisoSalida[p.i]-1);try{localStorage.setItem('avisoSalida',JSON.stringify(avisoSalida))}catch(e){}}
  return false;
}
// señal de sentido contrario: el auto se mueve contra la pista (de frente o hacia atrás) a más de 10 km/h durante 1 s
const contraMano=(a,d)=>a.v>10/3.6&&a.vx*d.x+a.vz*d.z<0;
console.assert(contraMano({v:20,vx:0,vz:-20},{x:0,z:1})&&!contraMano({v:20,vx:0,vz:20},{x:0,z:1})&&!contraMano({v:2,vx:0,vz:-2},{x:0,z:1}),'sentido contrario');
document.head.insertAdjacentHTML('beforeend',`<style>.reversa{position:fixed;z-index:6;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:#fff;color:#D50F1F;border:3px solid #D50F1F;border-radius:4px 16px 4px 16px;padding:6px 14px;font:italic 800 20px Barlow,system-ui,sans-serif;white-space:nowrap;pointer-events:none;animation:reversa 1s ease-in-out infinite}
.reversa svg{width:34px;height:34px;flex:none}@keyframes reversa{50%{opacity:.55}}@media (prefers-reduced-motion:reduce){.reversa{animation:none}}.reversa.chica{font-size:16px;gap:7px;padding:4px 10px}.reversa.chica svg{width:26px;height:26px}body.repitiendo .reversa{display:none}</style>`);
function senalReversa(p,dt,[x,y,w,h]){
  const mal=fase==='carrera'&&p.a.fin===null&&!(window.enPausa&&enPausa())&&contraMano(p.a,dir(p.a.i));
  p.tMal=mal?(p.tMal||0)+dt:0;
  if(p.tMal<1){if(p.senal){p.senal.remove();p.senal=null}return}
  if(!p.senal){p.senal=document.createElement('div');p.senal.className='reversa';p.senal.setAttribute('role','alert');
    p.senal.innerHTML='<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="#D50F1F"/><rect x="7" y="14" width="20" height="6" fill="#fff"/></svg>SENTIDO CONTRARIO<svg viewBox="0 0 34 34" aria-hidden="true" fill="none" stroke="#D50F1F" stroke-width="4"><path d="M25 30V13a8 8 0 0 0-16 0v13M3 20l6 7 6-7"/></svg>';
    document.body.append(p.senal)}
  // centrada en el recuadro del jugador, en la parte de arriba
  p.senal.classList.toggle('chica',w<1||h<1); // pantalla dividida: más chica para no tapar los marcadores
  p.senal.style.left=(x+w/2)*100+'%';p.senal.style.top='calc('+(y+h*.17)*100+'%)';
}
function dibuja(p,dt,orden,[x,y,w,h]){
  const W=innerWidth,H=innerHeight,cm=p.cam,yo=p.a;
  vista(dt,p);
  const aspecto=(w*W)/(h*H),zoom=Math.max(1,Math.min(1.6,aspecto/2));
  if(cm.aspect!==aspecto||cm.zoom!==zoom){cm.aspect=aspecto;cm.zoom=zoom;cm.updateProjectionMatrix()}
  cielo.position.copy(cm.position);sierra.position.set(cm.position.x,0,cm.position.z);
  const frente=dir(yo.i),texel=88/sol.shadow.mapSize.x,ajusta=v=>Math.round(v/texel)*texel;
  sol.target.position.set(ajusta(yo.p.x+frente.x*18),sube(yo),ajusta(yo.p.z+frente.z*18));sol.position.copy(sol.target.position).addScaledVector(SOL,90);sol.target.updateMatrixWorld();
  const curvaTxt=ayudas(yo);
  senalReversa(p,dt,[x,y,w,h]);
  const texto=p.msgT>0?p.msg:fase==='carrera'?(T<1?'¡Ya!':curvaTxt):'';
  if(p.msgT>0)p.msgT-=dt;
  const hud=nJug===1?$('hud'):p.hud,av=nJug===1?$('aviso'):p.aviso,vl=nJug===1?$('vel'):p.vel,ya=performance.now();
  const salida=avisaSalida(p)&&!(p.msgT>0);
  av.classList.toggle('noacel',salida);av.classList.toggle('enTuto',!!(window.textoPractica&&textoPractica(p)));
  pon(av,salida?'No aceleres todavía':texto);
  // el panel se refresca 10 veces por segundo
  if(fase!==p.faseHud||!hud.dataset.h||ya-(p.tHud||0)>=100){p.tHud=ya;p.faseHud=fase;pon(hud,marcador(p,orden));velocimetro(vl,p);if(nJug>1)hud.style.borderColor=COLORES[p.i]}
  if(R.setScissorTest){R.setViewport(x*W,H-(y+h)*H,w*W,h*H);R.setScissor(x*W,H-(y+h)*H,w*W,h*H);R.setScissorTest(nJug>1)}
  R.render(S,cm);
}
// revoluciones aproximadas según la marcha
// en primera las revoluciones suben desde el ralentí; al cambiar caen solo un poco
const rpm=v=>{if(v<1)return 4000;const{g,dentro}=marchaDe(v);return Math.round((g===1?4000+dentro*8000:8800+dentro*3200)/100)*100};
let lento=0,tCel=0;
// [puesto, de cuántos, km/h, DRS: 2 activado, 1 listo, 0 solo en recta]
const datosCelular=(a,orden)=>{const van=orden.filter(x=>!x.ausente);return[van.indexOf(a)+1,van.length,Math.round(a.v*3.6),a.recta?2:a.drsE>0&&!S3.sinDRS?-Math.ceil(a.drsE):a.v>20&&a.ult.zona&&!S3.sinDRS?1:0]};
{const yo={v:50,recta:false,ult:{zona:true}},d=datosCelular(yo,[{},yo,{ausente:true}]);console.assert(d.join()==='2,2,180,1','datos del celular',d)}
(function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.max(0,Math.min((now-antes)/1000||0,.25));antes=now;
  acumulado+=dt;while(acumulado>=DT-1e-6){simular(DT);acumulado-=DT}
  publico(now);
  cielo.material.uniforms.t.value=now*.001;
  for(const p of J.slice(0,nJug)){const e=p.a.ult;
    if((e.derrapa||e.piano)&&p.a.v>10&&now-(p.vib||0)>200){p.vib=now;avisaCelular(p,{vib:e.piano?30:80})}}
  for(const p of J.slice(0,nJug))avisaRebases(p);
  for(const p of J.slice(0,nJug)){const a=p.a,corre=fase==='carrera';
    // rebufo y DRS se sienten en el celular al empezar, no mientras duran
    if(corre&&a.turbo>0&&!p.turbando){p.turbando=true;avisaCelular(p,{vib:[40,20,60]});if(son)son.impulso()}else if(!(a.turbo>0))p.turbando=false;
    if(corre&&a.reb>.5&&!p.rebufando){p.rebufando=true;avisaCelular(p,{vib:[25,30,25]});if(son)son.impulso()}else if(!(a.reb>.2))p.rebufando=false;
    if(corre&&a.recta&&!p.drs_){avisaCelular(p,{vib:40});if(son&&nJug===1)son.toca('efectos',990,.05,.1)}
    p.drs_=a.recta}
  audio(dt);
  const orden=[...autos].sort((a,b)=>(a.fin!==null&&b.fin!==null)?a.fin-b.fin:a.fin!==null?-1:b.fin!==null?1:prog(b)-prog(a));
  // posición, velocidad y DRS para la pantalla del celular
  if(now-tCel>=150){tCel=now;for(const p of J.slice(0,nJug))avisaCelular(p,{hud:datosCelular(p.a,orden)})}
  mapa();
  pintaSemaforo();
  if(fase==='fin'&&(pint-=dt)<0){pint=.5;resultados()}
  const tv=nJug===3&&$('tablaViva');
  if(tv){const t=orden.map((a,n)=>'<div>'+(n+1)+'. '+nombreDe(a)+'</div>').join('');if(tv._t!==t)tv.innerHTML=tv._t=t}
  // detrás de Personalizar no se dibuja; en menús y podio basta con 30 cuadros por segundo
  if($('perso')&&$('perso').classList.contains('ver'))return;
  if(fase==='menu'&&$('circuitos')&&$('circuitos').style.display==='flex')return;
  const calma=!document.body.classList.contains('repitiendo')&&(fase==='menu'||(fase==='fin'&&window.podioVisible&&podioVisible()));
  lento+=dt;if(calma&&lento<1/31)return;
  const dtv=calma?Math.min(lento,.25):dt;lento=0;
  // en el menú se ve una sola vista; en carrera, una por jugador
  if(fase==='menu'){dibuja(J[0],dtv,orden,[0,0,1,1]);if(R.setScissorTest)R.setScissorTest(false)}
  else reparto().forEach((r,i)=>dibuja(J[i],dtv,orden,r));
})(antes);
