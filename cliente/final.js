// Computadora: presentación de salida, efectos de rebufo, límite de llegada, final y repetición.
(function(){
const LIMITE=35,REPETICION=5;
const nuevo=(tag,id)=>{const e=document.createElement(tag);e.id=id;return e};
const css=document.createElement('style');css.textContent=`
#yaGo,#cuentaMeta,#rep{position:fixed;left:50%;transform:translateX(-50%);z-index:12;pointer-events:none;display:none;color:#fff;font-family:'Exo 2',Impact,sans-serif;font-weight:800;font-style:italic;text-align:center}
#salidaFx{position:fixed;inset:0;z-index:10;pointer-events:none;display:none;animation:fx .6s ease-out forwards;
  background:radial-gradient(circle,#0000 28%,#22e06a55 100%),repeating-conic-gradient(#fff9 0 .4deg,#0000 .4deg 7deg)}
#salidaFx{-webkit-mask-image:radial-gradient(circle,#0000 35%,#000 80%);mask-image:radial-gradient(circle,#0000 35%,#000 80%)}
@keyframes fx{to{opacity:0;transform:scale(1.25)}}
#yaGo{top:34%;font-size:clamp(60px,16vh,150px);color:#22e06a;text-shadow:0 6px 0 #0a3d1c;animation:ya 1.1s ease-out forwards}
@keyframes ya{0%{transform:translateX(-50%) scale(.4)}25%{transform:translateX(-50%) scale(1.15)}80%{opacity:1}100%{transform:translateX(-50%) scale(1);opacity:0}}
#cuentaMeta{top:8px;background:#17171Ae6;border-radius:10px;padding:0 26px 6px;font-size:clamp(24px,5vh,44px);overflow:hidden;white-space:nowrap}
#cuentaMeta::before{content:'';display:block;height:10px;margin:0 -26px 2px;background:repeating-conic-gradient(#fff 0 25%,#111 0 50%) 0 0/10px 10px}
#rep{bottom:6%;background:#17171Ac0;border-radius:10px;padding:8px 22px;font-size:22px}
body.repitiendo .llegada,body.repitiendo #menu,body.repitiendo #map,body.repitiendo #vistas,body.repitiendo #hud,body.repitiendo #vel,body.repitiendo #aviso{display:none!important}
@media (prefers-reduced-motion:reduce){#yaGo{animation:none}#salidaFx{display:none!important}}`;
css.textContent+=`
html body .llego{display:none!important}
.llegada{position:absolute;left:50%;top:30%;z-index:11;pointer-events:none;transform:translateX(-50%);min-width:9em;text-align:center;border-radius:.3em;overflow:hidden;background:#D50F1F;color:#fff;font:italic 900 clamp(14px,3.4vh,30px) 'Exo 2',Impact,sans-serif;animation:llega 2s ease-in-out forwards}
body>.llegada{position:fixed;font-size:clamp(22px,5vh,44px)}
.llegada i{display:block;height:.5em;background:repeating-conic-gradient(#fff 0 25%,#111 0 50%) 0 0/.5em .5em}
.llegada strong{display:block;font-size:2.6em;line-height:1.1;font-weight:900}.llegada span{display:block;background:#fff;color:#15181c;padding:.1em 0}
.llegada.oro{box-shadow:0 0 0 4px #ffd60a,0 0 40px #ffd60a}
@keyframes llega{0%{opacity:0;transform:translateX(-160%)}14%{opacity:1;transform:translateX(-50%)}78%{opacity:1;top:30%;scale:1}100%{opacity:1;top:8%;scale:.45;transform:translateX(-50%)}}
html body #p-resultados{width:min(1200px,96vw);max-width:none}
html body #p-resultados #res{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);grid-auto-rows:min-content;gap:4px 18px;text-align:center}
html body #p-resultados #res>*{grid-column:1;min-width:0;margin:0}
html body #p-resultados #res>h2{grid-column:1/-1;font-size:clamp(26px,5vh,40px)}
html body #p-resultados #res>.tabla{grid-column:2;grid-row:2/span 12;align-self:start}
html body #p-resultados #res>#premios{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;font-size:12px;line-height:1.35}
html body #p-resultados #res>#premios>div{background:#eef0f3;color:#15181c;border-radius:6px;padding:3px 8px;margin:0}
html body #p-resultados #res>#podio3d{max-height:34vh}
.tabla table{width:100%;border-collapse:separate;border-spacing:0 2px;font-size:clamp(12px,1.9vh,15px);font-variant-numeric:tabular-nums}
.tabla th{font-weight:700;color:#565b63;padding:0 6px}.tabla td{padding:clamp(2px,.55vh,6px) 6px;background:#fff;color:#15181c;white-space:nowrap}
.tabla .piloto{text-align:left;overflow:hidden;text-overflow:ellipsis;max-width:14em}.tabla .piloto b{display:inline-block;width:5px;height:1em;margin-right:6px;vertical-align:-2px}
.tabla tr.humano td{background:#ffe3e6;font-weight:700}
.tabla tr.gana td{background:#15181c;color:#fff;font-size:1.3em;font-weight:800}
.tabla td.rapida{color:#7b2cbf;font-weight:800}.tabla tr.gana td.rapida{color:#d7a8ff}
.tabla tbody tr{animation:fila .25s ease-out both}
@keyframes fila{from{opacity:0;transform:translateX(24px)}}
#res.ya .tabla tbody tr{animation:none}
@media (max-width:900px){html body #p-resultados #res{display:block}}
@media (prefers-reduced-motion:reduce){.llegada{animation:none;top:8%;scale:.45}.tabla tbody tr{animation:none}}`;
document.head.append(css);
const ya=nuevo('div','yaGo'),destello=nuevo('div','salidaFx'),cuenta=nuevo('div','cuentaMeta'),letrero=nuevo('div','rep');
ya.textContent='¡YA!';letrero.textContent='Repetición de la llegada · toca o pulsa Enter para saltar';
document.body.append(ya,destello,cuenta,letrero);
const esReto=()=>{try{return nJug===1&&!!JSON.parse(sessionStorage.getItem('reto'))}catch(e){return false}};

// ----- banderas y la persona que da la salida -----
const liso=c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide});
const cuadros=(()=>{const c=document.createElement('canvas');c.width=64;c.height=40;const k=c.getContext('2d');for(let x=0;x<8;x++)for(let y=0;y<5;y++){k.fillStyle=(x+y)%2?'#111':'#fff';k.fillRect(x*8,y*8,8,8)}return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide})})();
const poste=liso('#d8dbe0'),banderas=[];
function tela(w,h,m,padre,x,y){
  const g=new THREE.PlaneGeometry(w,h,6,1);g.translate(w/2,0,0);
  const f=new THREE.Mesh(g,m);f.position.set(x,y,0);padre.add(f);
  banderas.push({g,base:g.attributes.position.array.slice(),w,fase:banderas.length*1.7});return f;
}
function caja(w,h,d,m,x,y,z,padre){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);padre.add(o);return o}
function junto(k,lado,dist){
  const i=(k+N)%N,p=S3.pts[i].clone().addScaledVector(S3.lado(i),lado*dist),d=S3.dir(i),g=new THREE.Group();
  g.position.copy(p).setY(altura(p.x,p.z,i));g.rotation.y=Math.atan2(d.x,d.z);S.add(g);return g;
}
const rojo=liso('#D50F1F'),blanco=liso('#ffffff');
// las 10 banderas salen en 3 dibujos en vez de 20: postes juntos y una tela repetida por color
const puestos=[-26,-18,-10,-2,6].flatMap((k,n)=>[-1,1].map(l=>{const g=junto(k,l,13.4);S.remove(g);g.updateMatrixWorld();return{g,n}}));
function repetidas(geo,m,lista,y,giro){
  const o=new THREE.InstancedMesh(geo,m,lista.length),d=new THREE.Object3D();d.position.y=y;d.rotation.y=giro;d.updateMatrix();
  lista.forEach(({g},i)=>o.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(g.matrixWorld,d.matrix)));// la esfera que las abarca a todas, para que no se dibujen cuando quedan fuera de la vista
  const centros=lista.map(({g})=>g.position),c=centros.reduce((t,p)=>t.add(p),new THREE.Vector3()).divideScalar(centros.length);
  geo.boundingSphere=new THREE.Sphere(c,Math.max(...centros.map(p=>p.distanceTo(c)))+8);S.add(o);
}
repetidas(new THREE.BoxGeometry(.14,5,.14),poste,puestos,2.5,0);
[rojo,blanco].forEach((m,par)=>{const g=new THREE.PlaneGeometry(1.9,1.1,6,1);g.translate(.95,0,0);repetidas(g,m,puestos.filter(p=>p.n%2===par),4.4,Math.PI/2);
  banderas.push({g,base:g.attributes.position.array.slice(),w:1.9,fase:par*1.7})});
const juez=junto(3,1,13);
{ // el cuerpo no se mueve: sus 6 cajas van en una sola pieza, con el color en cada vértice
  const pos=[],col=[];
  for(const[w,h,d,c,x,y]of[[1.6,1.4,1.6,'#2b2f36',0,.7],[.22,.8,.25,'#20232a',-.17,1.8],[.22,.8,.25,'#20232a',.17,1.8],[.7,.8,.4,'#D50F1F',0,2.6],[.42,.42,.42,'#e0a878',0,3.25],[.48,.16,.48,'#ffffff',0,3.52]]){
    const g=new THREE.BoxGeometry(w,h,d).toNonIndexed(),k=new THREE.Color(c);g.translate(x,y,0);pos.push(...g.attributes.position.array);
    for(let i=0;i<g.attributes.position.count;i++)col.push(k.r,k.g,k.b);g.dispose();
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  juez.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));
}
const brazo=new THREE.Group();brazo.position.set(0,2.9,.25);juez.add(brazo);
caja(.18,1.1,.18,rojo,0,.45,0,brazo);caja(.07,1,.07,poste,0,1.4,0,brazo);
const verde=liso('#22c55e'),paño=tela(1.5,1,verde,brazo,0,1.55);paño.rotation.y=Math.PI/2;

// ----- estelas del rebufo -----
// trazos cortos que siguen el contorno del auto: una sola figura y una textura para todos; al correr solo se mueve la textura
const trazo=(()=>{const c=document.createElement('canvas');c.width=64;c.height=4;const x=c.getContext('2d'),d=x.createLinearGradient(0,0,64,0);
  d.addColorStop(0,'rgba(255,255,255,0)');d.addColorStop(.3,'rgba(255,255,255,1)');d.addColorStop(.55,'rgba(255,255,255,0)');x.fillStyle=d;x.fillRect(0,0,64,4);
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;return t})();
const contorno=(()=>{
  const P=[],U=[],C=[],N=16;
  // x en medios anchos del auto, y en alturas, z en medios largos (1 = nariz, -1 = cola)
  [[[.5,.3,1.05],[1.08,.45,.6],[1.1,.55,0],[1.06,.6,-.6],[1.05,.6,-1.6]],
   [[.12,.45,1],[.45,.8,.4],[.5,1.12,0],[.75,1.08,-.65],[.8,1,-1.7]],
   [[.8,.1,1],[1.16,.18,.4],[1.16,.2,-.25],[1.14,.2,-1.45]]].forEach((ruta,j)=>{
    for(const s of[-1,1]){
      const c=new THREE.CatmullRomCurve3(ruta.map(([x,y,z])=>new THREE.Vector3(s*x,y,z)));let ant;
      for(let i=0;i<=N;i++){
        const u=i/N,p=c.getPoint(u),d=c.getTangent(u),l=new THREE.Vector3(-d.z,.6*Math.abs(d.z),d.x).normalize().multiplyScalar(.035*(1-u*.6)),
          al=Math.min(1,u*8,(1-u)*3),t=u*1.8+j*.37,cur=[[p.clone().add(l),t,al],[p.clone().sub(l),t,al]];
        if(ant)for(const[v,tu,a]of[ant[0],ant[1],cur[0],ant[1],cur[1],cur[0]]){P.push(v.x,v.y,v.z);U.push(tu,.5);C.push(1,1,1,a)}
        ant=cur;
      }
    }
  });
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,4));return g;
})();
const estelas=autos.map(()=>{
  const o=new THREE.Mesh(contorno,new THREE.MeshBasicMaterial({map:trazo,color:'#e8f6ff',vertexColors:true,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
  o.visible=false;o.frustumCulled=false;S.add(o);return o;
});
// medidas de cada auto, una sola vez (cambia si se vuelve a construir)
function medidas(g){
  if(g.userData.medidas)return g.userData.medidas;
  g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),m=new THREE.Matrix4(),todo=new THREE.Box3();
  g.traverse(o=>{if(!o.isMesh)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(m.multiplyMatrices(inv,o.matrixWorld));if(b.max.x-b.min.x<4&&b.max.z-b.min.z<8)todo.union(b)});
  const v=todo.isEmpty()?{x:1.1,y:1.2,z:2.4,c:0}:{x:todo.max.x,y:todo.max.y,z:(todo.max.z-todo.min.z)/2,c:(todo.max.z+todo.min.z)/2};
  console.assert(v.x>.5&&v.y>.3&&v.z>1,'medidas del auto raras');
  return g.userData.medidas=v;
}
window.medidasAuto=medidas;
// brazo del piloto que celebra
const saludos=autos.map(()=>{const g=new THREE.Group(),b=new THREE.Group();caja(.16,.75,.16,rojo,0,.35,0,b);caja(.24,.24,.24,blanco,0,.8,0,b);b.position.set(.35,0,0);g.add(b);g.visible=false;S.add(g);return{g,b,t:0}});

// ----- sonido del viento -----
let viento=null;
function sopla(k){
  if(!au)return;
  if(!viento){
    if(!k)return;
    const b=au.createBuffer(1,au.sampleRate,au.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const f=au.createBiquadFilter(),g=au.createGain(),s=au.createBufferSource();f.type='bandpass';f.frequency.value=900;f.Q.value=.7;g.gain.value=0;
    s.buffer=b;s.loop=true;s.connect(f).connect(g).connect(son?son.maestro:au.destination);s.start();viento=g;
  }
  viento.gain.setTargetAtTime(k*.09*(+$('volumen').value||0),au.currentTime,.15);
}
// nunca hay más de 100 trocitos: se crean una vez y después se reutilizan
const reserva=[];let turno=0;
function trocito(){
  const k=turno++%100;
  if(!reserva[k])reserva[k]=document.createElement('i');
  const e=reserva[k];e.remove();e.removeAttribute('style');clearTimeout(e.fin);return e;
}
function lluvia(n,fuegos){
  const colores=['#D50F1F','#fff','#ffd60a','#4ade80'];
  for(let i=0;i<n;i++){const e=trocito();e.className='fiestaLuz'+(fuegos?' fuego':'');e.style.background=colores[i%4];
    if(fuegos){ // tres estallidos en el centro del cielo, lejos de las posiciones, el mapa y la velocidad
      const g=i%3,a=Math.random()*6.28,r=30+Math.random()*60;e.style.left=[36,50,64][g]+'vw';e.style.top=[30,24,33][g]+'vh';e.style.setProperty('--x',Math.cos(a)*r+'px');e.style.setProperty('--y',Math.sin(a)*r+'px');e.style.animationDelay=g*.45+'s';e.style.opacity=0;e.style.animationFillMode='forwards'}
    else{e.style.left=(i%2?Math.random()*22:78+Math.random()*22)+'vw';e.style.top='-20px';e.style.animationDelay=Math.random()*.8+'s'}
    document.body.append(e);e.fin=setTimeout(()=>e.remove(),4500)}
}

// ----- estado de la carrera -----
let lider=null,primero=null,pendiente=null,cuadrosGrabados=[],rep=null,repetida=false,animo=0,humo=0,faseAntes=fase,paso_=0;
function reinicia(){lider=pendiente=primero=null;cuadrosGrabados=[];repetida=false;humo=0;termina(true);cuenta.style.display='none';for(const s of saludos){s.t=0;s.g.visible=false}}
const resto=()=>lider===null||S3.cerrada?0:Math.max(0,Math.ceil(lider+LIMITE-S3.T));
const lugar=a=>1+autos.filter(o=>o!==a&&o.fin!==null&&o.fin<a.fin).length;
window.cuentaFinal=p=>{
  const s=resto();if(!s||p.i>=nJug||(fase!=='carrera'&&fase!=='fin'))return'';
  return p.a.fin===null?'🏁 Tienes '+s+' s para llegar':'🏁 Llegaste en '+lugar(p.a)+'º · quedan '+s+' s';
};
function cruzaMeta(a){
  if(lider===null){lider=S3.T;primero=autos.indexOf(a);animo=6;lluvia(70,true);if(son)son.ovacion(1.8)}
  saludos[autos.indexOf(a)].t=7;
}
// en línea la carrera la cierra el servidor: aquí solo se festeja la llegada y se repite antes del resultado
window.metaLinea=cruzaMeta;
let alAcabar=null;
window.repiteLinea=fin=>{empiezaRepeticion();if(!rep)return fin();alAcabar=fin};
window.saltaRepeticion=()=>termina();
const atenderBase=atender;
window.atender=ev=>{
  if(ev.tipo==='meta')cruzaMeta(ev.a);
  atenderBase(ev);
  if(ev.tipo==='meta'&&nJug>1){const p=J.slice(0,nJug).find(p=>p.a===ev.a);if(p){p.msg='¡Llegaste en '+lugar(ev.a)+'º lugar! Espera a los demás';p.msgT=60}}
};
// deja ver el cruce de meta antes de los resultados
const terminarBase=terminar;
window.terminar=()=>{
  if(fase==='fin')return;
  if(esReto()||lider===null||S3.cerrada)return terminarBase();
  if(pendiente===null)pendiente=S3.T+4; // deja ver el cartel y el giro de cámara
};

const simularBase=simular;
window.simular=dt=>{
  const antes=S3.T;
  simularBase(dt);
  if(fase==='menu'||fase==='intro'||fase==='luces')reinicia();
  llegadas();
  if(fase==='carrera'&&faseAntes==='luces'){ya.style.display='none';void ya.offsetWidth;ya.style.display='block';setTimeout(()=>ya.style.display='none',1100);
    destello.style.display='none';void destello.offsetWidth;destello.style.display='block';setTimeout(()=>destello.style.display='none',600);lluvia(30);animo=3;humo=1.2}
  faseAntes=fase;
  if(S3.T===antes&&fase!=='fin')return; // en pausa no avanza nada
  const corre=fase==='carrera'||fase==='fin';
  if(animo>0)animo-=dt;
  // límite para llegar
  if(corre&&!window.enLineaCarrera?.()&&lider!==null&&!S3.cerrada&&S3.T>=lider+LIMITE){
    for(const a of autos)if(a.fin===null)a.congelado=prog(a);
    S3.cerrada=true;pendiente=null;if(fase==='carrera')terminarBase();
  }
  if(pendiente!==null&&S3.T>=pendiente&&fase==='carrera'){pendiente=null;terminarBase()}
  const s=fase==='carrera'?resto():0;
  cuenta.style.display=s?'block':'none';if(s){const t='0:'+String(s).padStart(2,'0');if(cuenta.textContent!==t)cuenta.textContent=t}
  // humo de llantas al arrancar
  paso_++;
  if(humo>0){humo-=dt;if(paso_%5===0)for(const a of autos)if(!a.ausente){const x=a.p.x-Math.sin(a.h)*1.6,z=a.p.z-Math.cos(a.h)*1.6,h=sube(a);fx('humo',x,h+.3,z,h)}}
  let aire=0;
  autos.forEach((a,i)=>{
    const o=estelas[i],k=corre&&!a.ausente?a.reb||0:0;o.visible=k>.1;
    if(o.visible){const m=medidas(a.g);o.position.copy(a.g.position);o.quaternion.copy(a.g.quaternion);o.translateZ(m.c);o.scale.set(m.x,m.y,m.z);o.material.opacity=Math.min(.55,(k-.1)*.8)}
    if(i<nJug&&fase==='carrera')aire=Math.max(aire,k);
    const c=saludos[i];if(c.t>0){c.t-=dt;c.g.visible=c.t>0;c.g.position.copy(a.g.position);c.g.position.y+=1.1;c.g.rotation.y=a.h;c.b.rotation.z=Math.sin(S3.T*9)*.6}
  });
  trazo.offset.x=(S3.T*2.6)%1;
  sopla(aire);
  graba();
};

// ----- repetición -----
// donas del ganador: al acabar la repetición gira pasando la meta. Solo es dibujo, la carrera no se entera
const DONAS=2.8;
function donas(t){
  const a=autos[rep.gana],d=S3.dir(0),l=S3.lado(0),ang=t*5.2,r=3;
  const c=S3.pts[0].clone().addScaledVector(d,16),x=c.x+(d.x*Math.cos(ang)+l.x*Math.sin(ang))*r,z=c.z+(d.z*Math.cos(ang)+l.z*Math.sin(ang))*r,y=altura(x,z,0);
  // la trompa apunta un poco hacia dentro del círculo, como derrapando
  const tx=-d.x*Math.sin(ang)+l.x*Math.cos(ang),tz=-d.z*Math.sin(ang)+l.z*Math.cos(ang),h=Math.atan2(tx+(c.x-x)/r*.7,tz+(c.z-z)/r*.7);
  autos.forEach(o=>{if(o!==a)o.g.position.y=-500}); // los demás se apartan de la toma
  a.g.position.set(x,y,z);a.g.rotation.set(0,h,0);a.p.set(x,a.p.y,z);
  const ax=x-Math.sin(h)*1.6,az=z-Math.cos(h)*1.6;
  if(++rep.n%3===0){fx('humo',ax,y+.3,az,y);unaMarca.position.set(ax,y+.04,az);unaMarca.rotation.y=h;unaMarca.updateMatrix();marcas.setMatrixAt(nm%500,unaMarca.matrix);marcas.count=Math.min(500,++nm);marcas.instanceMatrix.needsUpdate=true}
}
function graba(){
  if(repetida||rep||(fase!=='carrera'&&fase!=='fin')||(lider!==null&&S3.T>lider+1.5))return;
  if(paso_%2)return;
  cuadrosGrabados.push({t:S3.T,c:autos.map(a=>{const p=a.g.position,r=a.g.rotation;return[p.x,p.y,p.z,r.x,r.y,r.z]})});
  const desde=(lider===null?S3.T:lider)-1.8;
  while(cuadrosGrabados.length&&cuadrosGrabados[0].t<desde)cuadrosGrabados.shift();
}
function empiezaRepeticion(){
  repetida=true;if(primero===null||cuadrosGrabados.length<30||esReto())return;
  const p=S3.pts[0].clone().addScaledVector(S3.lado(0),10.8).addScaledVector(S3.dir(0),9);
  rep={t:0,n:0,gana:primero,ojo:p.setY(altura(p.x,p.z,0)+2.6)};
  document.body.classList.add('repitiendo');letrero.style.display='block';
}
function termina(callado){if(!rep)return;rep=null;document.body.classList.remove('repitiendo');letrero.style.display='none';if(!callado)pint=0;const f=alAcabar;alAcabar=null;if(f)f()}
const dibujaBase=dibuja;
window.dibuja=(p,dt,orden,rect)=>{
  // en la presentación, con varios jugadores, una sola vista a pantalla completa
  if(fase==='intro'){if(p.i===0)dibujaBase(p,dt,orden,[0,0,1,1]);return}
  if(fase==='fin'&&!repetida&&lider!==null&&S3.T>=lider+1.5)empiezaRepeticion();
  if(!rep)return dibujaBase(p,dt,orden,rect);
  if(p.i!==0)return;
  rep.t+=dt;
  const n=cuadrosGrabados.length,k=Math.min(n-1,Math.floor(rep.t/REPETICION*n));
  // los autos se llevan a donde estaban solo mientras se dibuja este cuadro
  const reales=autos.map(a=>a.p.clone()),vistos=autos.map(a=>a.g.visible);
  autos.forEach((a,i)=>{const v=cuadrosGrabados[k].c[i];a.g.position.set(v[0],v[1],v[2]);a.g.rotation.set(v[3],v[4],v[5]);a.p.set(v[0],reales[i].y,v[2]);estelas[i].visible=false;saludos[i].g.visible=false});
  if(rep.t>REPETICION)donas(rep.t-REPETICION);
  dibujaBase(p,dt,orden,[0,0,1,1]);
  autos.forEach((a,i)=>{a.p.copy(reales[i]);a.g.visible=vistos[i]});
  if(rep.t>=REPETICION+DONAS)termina();
};
// saltar: toque, teclado o el botón de aceptar del celular
addEventListener('pointerdown',e=>{if(rep){e.stopPropagation();e.preventDefault();termina()}},true);
addEventListener('keydown',e=>{if(rep){e.stopImmediatePropagation();e.preventDefault();if(['Enter',' ','Escape'].includes(e.key))termina()}},true);
if(ws){const recibir=ws.onmessage,visto=[];ws.onmessage=e=>{
  recibir(e);
  const d=JSON.parse(e.data);if(!d.j||d.k===undefined)return;
  if(visto[d.j]!==undefined&&visto[d.j]!==d.k&&d.bt===5)termina();
  visto[d.j]=d.k;
}}

// ----- presentación antes de la salida: una sola toma continua que termina en la cámara de carrera -----
const VUELO=5,FIJA=2.5,quieta=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const velo=document.createElement('div');velo.id='veloIntro';velo.style.cssText='position:fixed;inset:0;z-index:4;background:#000;opacity:0;pointer-events:none';document.body.append(velo);
let toma=null;
window.introAvance=()=>toma?toma.k:0;
window.saltaIntro=()=>{if(!toma||fase!=='intro')semaforo();else if(toma.ruta&&!toma.tareas.length)toma.prisa=true};
// la pose final sale de la misma cámara de carrera, con el auto quieto en la parrilla
function poseCarrera(p){
  const q={a:p.a,cam:p.cam.clone(),c:{},E:{t:0},temblor:0};camara(1/60,q);return q.cam;
}
function preparaToma(p){
  const a=p.a,x=a.p.x,z=a.p.z,h=sube(a),f=new THREE.Vector3(Math.sin(a.h),0,Math.cos(a.h)),l=new THREE.Vector3(f.z,0,-f.x),fin=poseCarrera(p);
  const pista=(k,lado,alto)=>{const i=(k+N)%N,b=S3.pts[i],n=S3.lado(i);return new THREE.Vector3(b.x+n.x*lado,altura(b.x,b.z,i)+alto,b.z+n.z*lado)};
  const auto_=(adel,lado,alto)=>new THREE.Vector3(x,h+alto,z).addScaledVector(f,adel).addScaledVector(l,lado);
  const mira=fin.getWorldDirection(new THREE.Vector3()).multiplyScalar(12).add(fin.position);
  const curva=v=>new THREE.CatmullRomCurve3(v,false,'centripetal');
  // siempre mira hacia adelante (sin medias vueltas): arranca alto detrás, baja por el costado y llega a la cola del auto
  return{k:0,t:0,antes:T,prisa:false,fin,
    ruta:curva([pista(a.i-30,4,15),pista(a.i-17,4.5,7),pista(a.i-9,2.5,4.4),fin.position.clone()]),
    ojo:curva([pista(0,0,4),pista(0,0,2.5),auto_(14,0,1),mira])};
}
// antes de mover la cámara: programas de la tarjeta gráfica, autos lejanos y el mapa del recorrido
function preparativosToma(p){
  const cam=p.cam.clone(),lienzo=new THREE.WebGLRenderTarget(64,36),t=[()=>R.compile(S,p.cam)];
  for(const a of autos)t.push(()=>window.preparaAutoLejano&&preparaAutoLejano(a));
  for(const k of [0,.25,.5,.75,1])t.push(()=>{cam.position.copy(toma.ruta.getPointAt(k));cam.lookAt(toma.ojo.getPointAt(k));cam.updateMatrixWorld();
    const antes=R.getRenderTarget();R.setRenderTarget(lienzo);R.render(S,cam);R.setRenderTarget(antes)});
  t.push(()=>lienzo.dispose());
  return t;
}
const vistaBase=vista;
window.vista=(dt,p)=>{
  if(rep){ // cámara lateral junto a la meta
    const cm=p.cam,m=autos[rep.gana].g.position;cm.fov=50;cm.position.copy(rep.ojo);cm.lookAt(m.x,m.y+.6,m.z);cm.updateProjectionMatrix();return;
  }
  if(fase!=='intro'){ // al terminar la toma, la cámara de carrera arranca desde la misma pose
    if(toma){toma=null;for(const j of J)j.E.lista=false}
    vistaBase(dt,p);
    if(p.llega&&!quieta())giraLlegada(p);
    return;
  }
  const cam=p.cam,fija=quieta();
  if(cam.view&&cam.view.enabled)cam.clearViewOffset();
  if(!toma){toma=preparaToma(p);toma.tareas=preparativosToma(p)}
  // el reloj sigue al del juego (respeta la pausa) y un cuadro lento no hace brincar la cámara
  const paso_=Math.max(0,Math.min(T-toma.antes,1/15));toma.antes=T;
  if(toma.tareas.length){const t=toma.tareas.shift();try{t()}catch(e){console.warn(e)}}
  else toma.t+=paso_*(toma.prisa?8:1);
  toma.k=Math.min(1,toma.t/(fija?FIJA:VUELO));
  const k=fija?1:toma.k,q=Math.min(1,k*k*k*(k*(k*6-15)+10)); // por redondeo puede pasar de 1 y la curva fallaría
  cam.position.copy(toma.ruta.getPointAt(q));cam.lookAt(toma.ojo.getPointAt(q));
  const fov=55+(toma.fin.fov-55)*q;if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}
  for(let i=0;i<5;i++)focos[i].material.color.set('#33191a');
  // el cartel se va antes de llegar, para que no se encime con el semáforo
  const queda=(1-toma.k)*(fija?FIJA:VUELO);
  $('intro').style.opacity=Math.min(1,queda/.7);
  if(nJug>1)velo.style.opacity=Math.max(0,1-queda/.3);
  if(toma.k>=1){
    console.assert(cam.position.distanceTo(toma.fin.position)<.05,'la toma no termina en la cámara de carrera');
    $('intro').style.opacity='';semaforo();
    if(velo.style.opacity>0){velo.style.transition='opacity .35s';requestAnimationFrame(()=>requestAnimationFrame(()=>velo.style.opacity=0));setTimeout(()=>velo.style.transition='',500)}
  }
};
// la cámara pasa de la de carrera a una que mira el auto de frente
function giraLlegada(p){
  const cam=p.cam,a=p.a,t=(performance.now()-p.llega.t0)/1000,u=Math.min(1,t/2.4),q=u*u*(3-2*u),ang=Math.PI-(Math.PI-.6)*q,d=7.5-1.5*q,h=sube(a);
  const v=new THREE.Vector3(a.p.x+Math.sin(a.h+ang)*d,h+3.2-1.4*q,a.p.z+Math.cos(a.h+ang)*d),m=Math.min(1,t/.5);
  const mira=cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(9).add(cam.position).lerp(new THREE.Vector3(a.p.x,h+.8,a.p.z),m);
  cam.position.lerp(v,m);cam.lookAt(mira);
}
const deVista=p=>nJug===1?[$('hud'),$('vel'),$('aviso'),$('map')]:[p.hud,p.vel,p.aviso];
function llegadas(){
  const corre=fase==='carrera'||fase==='fin';
  J.forEach((p,i)=>{
    const llego=corre&&i<nJug&&p.a.fin!==null;
    if(!llego){if(p.llega){p.llega.e.remove();p.llega=null;for(const e of [$('hud'),$('vel'),$('aviso'),$('map'),p.hud,p.vel,p.aviso])e&&e.classList.remove('llego');p.E.lista=false}return}
    if(p.llega){p.llega.e.style.display=fase==='fin'?'none':'';return}
    const n=lugar(p.a),e=document.createElement('div');e.className='llegada';
    e.innerHTML='<i></i><strong>'+n+'º</strong><span>'+fmt(p.a.fin)+'</span><i></i>';
    (nJug===1?document.body:p.hud.parentNode).append(e);
    p.llega={t0:performance.now(),e};for(const x of deVista(p))x.classList.add('llego');
    if(n===1){lluvia(50);e.classList.add('oro')}else if(n<=3)lluvia(35);
  });
}
// si se sale a media presentación, no queda nada puesto
setInterval(()=>{if(fase==='menu'||fase==='fin'){velo.style.opacity=0;$('intro').style.opacity=''}},300);

// ----- público y banderas -----
const publicoBase=publico;
window.publico=t=>{
  publicoBase(t);
  for(const b of banderas){const a=b.g.attributes.position,w=b.base;for(let i=0;i<a.count;i++){const x=w[i*3];a.array[i*3+2]=Math.sin(t*.008-x*3+b.fase)*.22*(x/b.w)}a.needsUpdate=true}
  const llegada=lider!==null,corriendo=fase==='carrera'||fase==='fin';
  paño.material=llegada?cuadros:verde;
  // arriba durante las luces, baja al salir y ondea en la meta
  const meta=fase==='luces'?0:llegada?Math.sin(t*.012)*.9:corriendo?1.9:0;
  brazo.rotation.z+=(meta-brazo.rotation.z)*(llegada?.5:.15);
  if(animo>0)window.animaPublico();
};

})();

;document.head.insertAdjacentHTML('beforeend','<style>@media (min-width:901px){html body section#p-resultados>.pie{box-shadow:none}}</style>');

// ----- récord a vencer y gran final: mientras vuela la cámara, sin tapar el centro -----
(function(){
const css=document.createElement('style');css.textContent=`.presenta{position:fixed;z-index:5;pointer-events:none;color:#fff;font-family:Barlow,system-ui,sans-serif;background:#17171Ae6;border:2px solid #D50F1F;border-radius:4px 16px 4px 16px;animation:entra .5s ease-out}
.presRecord{display:block;color:#D50F1F;font-weight:700;font-size:20px}
#presFinal{top:18px;left:50%;translate:-50% 0;padding:8px 18px;text-align:center}#presFinal h2{margin:0;font:italic 800 26px Barlow,system-ui;color:#ffd60a}
#presFinal .duelo{display:flex;align-items:center;gap:14px}#presFinal canvas{width:144px;height:78px;display:block}#presFinal em{font:italic 800 24px Barlow,system-ui;color:#D50F1F}
@keyframes entra{from{opacity:0;transform:translateY(14px)}}@media(prefers-reduced-motion:reduce){.presenta{animation:none}}`;
document.head.append(css);
const el=(tag,texto,clase)=>{const e=document.createElement(tag);if(texto)e.textContent=texto;if(clase)e.className=clase;return e};
let puestos=[],antes='';
function presenta(){
  // el letrero de salida ya trae circuito y clima: solo se le agrega la vuelta a vencer
  window.recordVuelta?.().then(t=>{if(t&&fase==='intro'){const r=el('span',t,'presRecord');$('intro').append(r);puestos.push(r)}});
  const d=window.granFinal?.();if(!d||d.length<2)return;
  const f=el('div','','presenta');f.id='presFinal';const duelo=el('div','','duelo');
  const lado=x=>{const l=el('div'),lienzo=el('canvas');lienzo.width=240;lienzo.height=130;l.append(lienzo,el('div',x.n+' · '+x.p+' pts'));window.dibujaFigura&&dibujaFigura(lienzo,datosPiloto(x.a));return l};
  const dif=d[0].p-d[1].p;
  duelo.append(lado(d[0]),el('em','VS'),lado(d[1]));f.append(el('h2','GRAN FINAL'),duelo,el('div',dif?'Los separan '+dif+' pts':'¡Van empatados!'));
  puestos.push(f);document.body.append(f);
}
setInterval(()=>{
  if(fase===antes)return;antes=fase;
  puestos.forEach(e=>e.remove());puestos=[];
  if(fase==='intro')presenta();
},100);
})();
