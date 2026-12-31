// Autos de la carrera y efectos visuales.
const EQUIPOS=[7,12,23,44,5,81,16,27,63,90];
// cambia el modelo 3D de un auto; la simulación (física y choques) no se toca
function cambiarAuto(i,modelo,color,est){
  const a=S3.autos[i],ocho=typeof nJug!=='undefined'&&nJug>1,clave=(est||[]).join()+(ocho?'/8':''); // nJug: jugadores en esta pantalla
  if(a.g){if(a.modelo===modelo&&a.color===color&&a.estK===clave)return false;S.remove(a.g);liberaAuto(a.g)}
  window.LLANTA8=ocho;
  try{
    const armar=()=>ligero(()=>construirAuto(modelo,color,EQUIPOS[i],est));let nuevo=armar();
    // con piezas de tuning, los autos cargados se aligeran de las ruedas para no pasar de 4000 triángulos
    if(est&&[28,29].some(k=>est[k])&&triangulos(nuevo.g)>4000){liberaAuto(nuevo.g);window.MAGRO=true;nuevo=armar()}
    Object.assign(a,nuevo,{modelo,estK:clave,temp:.2})
  }finally{window.LLANTA8=window.MAGRO=false}
  S.add(a.g);
  return true;
}
function triangulos(o){let t=0;o.traverseVisible(m=>{if(m.isMesh)t+=(m.geometry.index||m.geometry.attributes.position).count/3});return t}
// en carrera las piezas redondas llevan menos lados (presupuesto: 4000 triángulos por auto)
const REDONDAS={CylinderGeometry:(a,b,h,n=8,...r)=>[a,b,h,Math.min(n,n>5?6:3),...r],
  TorusGeometry:(a,b,n=8,m=6,...r)=>[a,b,Math.min(n,3),Math.min(m,Math.max(6,Math.ceil(m*.45))),...r],
  SphereGeometry:(a,n=8,m=6,...r)=>[a,Math.min(n,10),Math.min(m,6),...r]};
window.ligero=f=>{const antes={};for(const[k,recorta]of Object.entries(REDONDAS)){const O=antes[k]=THREE[k];THREE[k]=class extends O{constructor(...v){super(...recorta(...v))}}}
  window.AUTO_LIGERO=true;try{return f()}finally{window.AUTO_LIGERO=false;Object.assign(THREE,antes)}};
const cubo=new THREE.BoxGeometry(1,1,1);
const tipos={humo:['#ddd',.5,.7,2],chispa:['#ffb000',.12,.35,-6],polvo:['#a58a5c',.4,.6,1],fuego:['#ff5a00',.3,.12,0],pieza:['#222',.35,1,-9]};
for(const k in tipos)tipos[k].m=new THREE.MeshBasicMaterial({color:tipos[k][0],transparent:true,opacity:k==='humo'?.5:1});
const parts=Array.from({length:250},()=>{const m=malla(cubo,tipos.humo.m,0,-9,0,S);return{m,t:0}});let np=0;
const formasHumo=[cubo,new THREE.IcosahedronGeometry(.65,0),new THREE.TorusGeometry(.5,.2,4,8),new THREE.OctahedronGeometry(.7)];
const fuegos={};const fuegoDe=c=>fuegos[c]||(fuegos[c]=new THREE.MeshBasicMaterial({color:c,transparent:true}));
function fx(k,x,y,z,base=relieve(x,z),mat2){const t=tipos[k],o=parts[np++%250];o.base=base;o.m.material=mat2||t.m;o.m.geometry=cubo;o.m.scale.setScalar(t[1]);o.m.position.set(x,y,z);o.t=t[2];o.g=t[3];o.vx=(Math.random()-.5)*4;o.vz=(Math.random()-.5)*4;o.vy=k==='pieza'||k==='chispa'?2:0}
const humos={};const humoDe=c=>c?humos[c]||(humos[c]=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.55})):null;
// temperatura de las llantas: azul fría, verde ideal, naranja caliente, rojo sobrecalentada
const CALOR=[[0,new THREE.Color('#2f7bff')],[.25,new THREE.Color('#2f7bff')],[.45,new THREE.Color('#22c55e')],[.6,new THREE.Color('#22c55e')],[.75,new THREE.Color('#ff8c00')],[.92,new THREE.Color('#ef2020')],[1,new THREE.Color('#ef2020')]],tCalor=new THREE.Color(),GOMA=new THREE.Color('#17181b');
const negro=mat('#141519'),marcas=new THREE.InstancedMesh(cubo,negro,500);let nm=0;
// las 500 marcas de derrape van en una sola llamada de dibujo
marcas.count=0;marcas.frustumCulled=false;S.add(marcas);const unaMarca=new THREE.Object3D();unaMarca.scale.set(.45,.01,1.2);
// cada auto es el de la simulación más su modelo 3D
for(let n=0;n<N_AUTOS;n++)cambiarAuto(n,0,COLOR_RIVAL[n]);
const autos=S3.autos;
const[yo,...rivales]=autos;
function colocar(a){a.g.position.copy(a.p);a.g.position.y=sube(a);a.g.rotation.order='YXZ';a.g.rotation.y=a.h;
  const fx=Math.sin(a.h)*2,fz=Math.cos(a.h)*2;a.g.rotation.x=-Math.atan((altura(a.p.x+fx,a.p.z+fz,a.i+1)-altura(a.p.x-fx,a.p.z-fz,a.i-1))/4);for(const w of a.alas)w.visible=!a.roto}
// ----- carrocería estilo cartoon: solo mueve piezas que ya existen, la física no se entera -----
// muelle con rebote; avanza en pasos cortos para que se vea igual a 30 o 60 FPS
function muelle(m,meta,dt){for(let t=Math.min(dt,.1);t>1e-9;t-=1/120){const h=Math.min(t,1/120);m.v+=((meta-m.x)*170-m.v*9)*h;m.x+=m.v*h}return m.x}
// giro visible de las ruedas (rad/s): pasado cierto punto parecerían quietas o al revés
const giroVisible=w=>w<14?w:14+3*(1-Math.exp(-(w-14)/20));
{const corre=fps=>{const m={x:0,v:0};for(let i=0;i<fps/2;i++)muelle(m,1,1/fps);return m.x};
  console.assert(Math.abs(corre(30)-corre(60))<.01&&giroVisible(8)===8&&giroVisible(200)<=17,'muelle igual a 30 y 60 FPS y ruedas sin giro falso')}
const entreC=(x,a,b)=>Math.max(a,Math.min(b,x));
function posturaAuto(a,dt,s,f,piano){
  const c=a.c,m=a.mu||(a.mu={x:{x:0,v:0},z:{x:0,v:0},y:{x:0,v:0},golpe:0,lado:0,fase:0,vib:0});
  const g=fase==='carrera'?marchaDe(a.v).g:0,acel=dt>0?entreC((a.v-(m.va??a.v))/dt,-30,30):0;m.va=a.v;
  // salida del semáforo: se agacha; cada cambio de marcha: tironcito
  if(m.f0==='luces'&&fase==='carrera'){m.y.v-=.9;m.x.v-=.5}else if(g&&m.g&&g!==m.g){m.y.v-=.3;m.x.v+=g>m.g?-.22:.22}
  m.g=g;m.f0=fase;m.golpe*=Math.exp(-7*dt);
  // lejos de todas las cámaras no se calcula (antes de que cambie al modelo simple)
  const corte=nJug>2?32:65;
  let cerca=false;for(let i=0;i<nJug&&!cerca;i++)cerca=J[i].a===a||J[i].cam.position.distanceToSquared(a.p)<corte*corte;
  if(!cerca){
    c.rotation.x=c.rotation.z=c.position.y=0;c.scale.set(1,1,1);a.yelmo.rotation.z=0;m.x.x=m.x.v=m.z.x=m.z.v=m.y.x=m.y.v=m.golpe=0;return}
  const efectos=window.fuerzaEfectos?fuerzaEfectos():1,temblor=m.golpe*Math.sin(m.golpe*38)*efectos,hueco=ABIERTOS.has(a.modelo)?.55:.35; // menos recorrido para que la carrocería no toque las llantas
  // cabeceo: + hunde la trompa al frenar, - la levanta al acelerar
  c.rotation.x=entreC(muelle(m.x,entreC(f*.025-acel*.0009,-.022,.03),dt),-.032,.04);
  c.rotation.z=(muelle(m.z,s*Math.min(a.v/60,1)*.075,dt)+temblor*m.lado*.09)*hueco;
  // piano: vibración pareja, más rápida con la velocidad (tope 11 por segundo)
  m.fase+=Math.min(11,a.v*.18)*Math.PI*dt;m.vib+=((piano&&a.v>10?1:0)-m.vib)*Math.min(1,dt*15);
  // al hundir la trompa se sube un poco el conjunto para que el alerón no atraviese el asfalto
  c.position.y=Math.max(-.05*hueco,muelle(m.y,0,dt))+Math.max(0,c.rotation.x)*1.4+Math.abs(Math.sin(m.fase))*.055*m.vib*efectos;
  const ap=m.golpe*efectos*hueco;c.scale.set(1+ap*.07,1-ap*.16,1+ap*.05);
  a.yelmo.rotation.z=-m.z.x*1.2-m.lado*m.golpe*.55*efectos;
}
// ruedas, frenos, humo y marcas según lo que hizo el auto en este paso
function animar(a,dt){
  const{s=0,f=0,bloqueo,derrapa,fuera,piano}=a.ult;
  colocar(a);
  // solo es visual: sube al correr, frenar y derrapar; baja al ir despacio
  const meta=Math.min(1,.15+a.v*3.6/420+(derrapa?.45:0)+(bloqueo?.3:0)+(f>.5&&a.v>30?.15:0));
  a.temp+=(meta-a.temp)*Math.min(1,dt*(meta>a.temp?.22:.1));
  let k=1;while(k<CALOR.length-1&&a.temp>CALOR[k][0])k++;const[t0,c0]=CALOR[k-1],[t1,c1]=CALOR[k];
  tCalor.copy(c0).lerp(c1,Math.max(0,Math.min(1,(a.temp-t0)/(t1-t0||1))));
  a.freno=Math.max(0,Math.min(1,a.freno+(f>.2&&a.v>20?3*f:-.8)*dt));a.disco.emissive.setRGB(a.freno,a.freno*.35,0);
  const giro=bloqueo?0:giroVisible(a.v/.48)*dt;
  for(const r of a.ruedas){r.r.rotation.x+=giro;if(r.delantera)r.eje.rotation.y=-s*.35}
  posturaAuto(a,dt,s,f,piano);
  a.alaT.rotation.x=a.recta?-.5:0;a.volante.rotation.z=s*1.1;a.yelmo.rotation.y=-s*.3;
  const x=Math.sin(a.h),z=Math.cos(a.h),e=a.fx||{forma:0,cant:0,color:'#ff5a00',tam:1};
  // las partículas salen siempre del mismo grupo de 250: elegir "Mucho" no crea más
  const at=(k,lx,y,lz)=>{if((k==='humo'||k==='polvo')&&$('graf').value==='0'&&Math.random()<.5)return; // en gráficos Bajos, la mitad
    fx(k,a.p.x+z*lx+x*lz,y+sube(a),a.p.z-x*lx+z*lz,undefined,k==='humo'&&a.dano<=.35?humoDe(a.humoColor):k==='fuego'?fuegoDe(e.color):null);
    const o=parts[(np-1)%250];if(k==='humo'&&a.dano<=.35)o.m.geometry=formasHumo[e.forma];if(k==='fuego')o.m.scale.multiplyScalar(e.tam)};
  // petardeo: al soltar el acelerador a alta velocidad
  const va=a.vAnt??a.v,cae=dt>0&&(va-a.v)/dt>2;a.vAnt=a.v;
  if(cae&&!a.cayendo&&a.v>50)a.petardeo=.3;a.cayendo=cae;a.petardeo=Math.max(0,(a.petardeo||0)-dt);
  const llamas=a.petardeo>0;
  if(derrapa)for(const o of [-1.15,1.15]){unaMarca.position.set(a.p.x+z*o-x*1.3,sube(a)+.04,a.p.z-x*o-z*1.3);unaMarca.rotation.y=a.h;unaMarca.updateMatrix();marcas.setMatrixAt(nm%500,unaMarca.matrix);marcas.count=Math.min(++nm,500);marcas.instanceMatrix.needsUpdate=true;{if(e.cant!==1||(a.turnoHumo=(a.turnoHumo|0)+1)%3===0)at('humo',o,.3,-1.6);if(e.cant===2)at('humo',o*.8,.45,-1.9)}}
  if(a.dano>.35&&Math.random()<a.dano*.35)at('humo',0,.9,-1.7);
  if(fuera&&a.v>8)at('polvo',0,.2,-2);
  if(a.v>70&&Math.random()<.35)at('chispa',0,.15,-2);
  if(llamas)at('fuego',0,.6,-2.3);
  // luz de freno, llama del escape, polvo y rayones
  a.stop.material.color.setHex(f>.1&&a.v>3?0xff2a1f:0x4a0d0a); // número y no texto: no crea basura
  a.llama.visible=llamas;if(llamas){const t=e.tam*.6;a.llama.scale.set(t,(.7+Math.random()*.6)*t,t)}
  const u=a.mugre;
  if(fase==='menu'||fase==='intro'||fase==='luces')u.uPolvo.value=0;
  else u.uPolvo.value=Math.max(0,Math.min(.85,u.uPolvo.value+(fuera&&a.v>5?dt*.45:-dt*.012)));
  u.uRayon.value=a.dano;
}
// vibración según el golpe: roce corto, choque entre autos en dos o tres toques, muro uno largo
const vibraGolpe=(f,muro)=>f<8?25:muro?Math.min(350,f*14):f<15?[60,40,60]:[130,50,90];
function efectoGolpe({a,f,x,z,muro}){
  const h=sube(a);
  // sacudón: de qué lado llegó el golpe y qué tan fuerte
  if(f>=3&&a.mu){const lado=Math.sign((x-a.p.x)*Math.cos(a.h)-(z-a.p.z)*Math.sin(a.h))||1,v=Math.min(1,f/22);if(v>=a.mu.golpe){a.mu.golpe=v;a.mu.lado=lado}}
  if(f<3){if(Math.random()<.4)fx('chispa',x,h+.4,z,h);
    // un roce también se siente, sin repetirse a cada instante
    const q=J.slice(0,nJug).find(p=>p.a===a),ya=performance.now();if(q&&ya-(q.tGolpe||0)>600){q.tGolpe=ya;avisaCelular(q,{vib:25})}return}
  for(let j=0;j<Math.min(8,f/3);j++)fx(f>12?'pieza':'chispa',x,h+.7,z,h);
  const p=J.slice(0,nJug).find(p=>p.a===a);
  if(p){
    // m: metros de sacudida según los km/h del impacto; un roce no suma al temblor que ya hay
    const kmh=f*3.6,[m,dura]=kmh<40?[.03,.15]:kmh<=100?[.06,.25]:[.1,.35],tb=p.temblor;
    if(!tb||!(tb.t>0)||m>=tb.m*tb.t/tb.dura)p.temblor={m,dura,t:dura};
    const ya=performance.now();
    if(ya-(p.tGolpe||0)>250){p.tGolpe=ya;avisaCelular(p,{vib:vibraGolpe(f,muro)})}}
  if(son&&(p||a.p.distanceTo(yo.p)<30))son.golpe(p?f:f*.4);
}
