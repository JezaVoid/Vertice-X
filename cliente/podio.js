// Computadora: podio en 3D con los tres primeros, sus trajes, cascos y festejos.
(function(){
const lienzo=document.createElement('canvas');lienzo.id='podio3d';lienzo.width=600;lienzo.height=300;
window.podioVisible=()=>lienzo.isConnected&&lienzo.getClientRects().length>0;
lienzo.style.cssText='display:block;margin:0 auto;width:min(100%,600px);aspect-ratio:2/1;max-height:38vh;border-radius:12px;background:linear-gradient(#1d3a5f,#4c7fb5)';
let r=null;
try{r=new THREE.WebGLRenderer({canvas:lienzo,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));r.setSize(600,300,false)}catch(e){return}
const escena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,2,.1,40);
escena.add(new THREE.HemisphereLight('#eef4ff','#4a5268',.95));const luz=new THREE.DirectionalLight('#fff',.75);luz.position.set(3,6,5);escena.add(luz);
luzContorno(escena);
const fijo=new THREE.Group(),figuras=new THREE.Group(),coches=new THREE.Group();escena.add(fijo,figuras,coches);
// pantalla con el nombre de la pista, detrás del podio
const letras=document.createElement('canvas');letras.width=512;letras.height=80;
const letrasTex=new THREE.CanvasTexture(letras),pantalla=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.5),new THREE.MeshBasicMaterial({map:letrasTex}));
pantalla.position.set(0,3.2,-1.6);escena.add(pantalla);
function rotula(){const k=letras.getContext('2d');k.fillStyle='#D50F1F';k.fillRect(0,0,512,80);k.fillStyle='#fff';k.font='italic 800 44px sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(NOMBRE_PISTA[pista],256,42,490);letrasTex.needsUpdate=true}
const CIELO={amanecer:['#5b4a7a','#f0a878'],manana:['#2d6ea8','#a9d4ef'],mediodia:['#1d5a9f','#8fc3ee'],tarde:['#3a5a86','#e8b877'],atardecer:['#43285a','#e8745a'],noche:['#05080f','#1c2a4a']};
function ambienta(){const c=CIELO[window.tiempo&&tiempo.hora]||CIELO.mediodia;
  lienzo.style.background='radial-gradient(ellipse 22% 90% at 28% 0,#ffffff40,#0000 70%),radial-gradient(ellipse 22% 90% at 72% 0,#ffffff40,#0000 70%),linear-gradient('+c[0]+','+c[1]+')';rotula()}
const caja=(w,h,d,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));o.position.set(x,y,z);fijo.add(o);return o};
const PUESTOS=[[0,.62,'#e3b023'],[-1.35,.42,'#b9c0c9'],[1.35,.28,'#b87333']];
caja(5.2,.1,2.2,'#2b3038',0,-.05,0);
for(const[x,h,c]of PUESTOS){caja(1.25,h,1,'#f2f3f5',x,h/2,0);caja(1.27,.09,1.02,c,x,h-.05,0)}
PUESTOS.forEach(([x,h],n)=>{const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d');k.fillStyle='#15181c';k.font='italic 800 52px sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(n+1,32,36);
  const o=new THREE.Mesh(new THREE.PlaneGeometry(.26,.26),new THREE.MeshBasicMaterial({map:Object.assign(new THREE.CanvasTexture(c),{anisotropy:8}),transparent:true}));o.position.set(x,h/2-.03,.506);fijo.add(o)});
// confeti
const N_=70,dum=new THREE.Object3D(),confeti=new THREE.InstancedMesh(new THREE.PlaneGeometry(.06,.09),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),N_);
for(let i=0;i<N_;i++)confeti.setColorAt(i,new THREE.Color(['#D50F1F','#ffffff','#ffd60a','#4ade80','#3b82f6'][i%5]));
confeti.frustumCulled=false;escena.add(confeti);

let clave='',pilotos=[];
const pelado=a=>String(nombreDe(a)).replace(/&#(\d+);/g,(m,c)=>String.fromCharCode(c));
function datosDe(a){
  const i=autos.indexOf(a);
  return i<nJug&&window.pilotoDe?pilotoDe(i).slice():pilotoRival(i);
}
window.datosPiloto=a=>datosDe(a);
// tres autos en orden: primero, segundo, tercero
function muestra(orden){
  ambienta();
  const datos=orden.slice(0,3).map(datosDe),k=JSON.stringify(datos);
  if(k===clave)return;clave=k;
  figuras.children.forEach(liberaPiloto);
  figuras.clear();
  // los autos comparten geometría con los de la pista: se copian y nunca se liberan aquí
  coches.clear();
  orden.slice(0,3).forEach((a,n)=>{const c=a.g.clone();c.visible=true;const x=PUESTOS[n][0];c.position.set(x*1.55,0,-1.15);c.rotation.set(0,-x*.45+(n?0:Math.PI*.12),0);c.scale.setScalar(.36);coches.add(c)});
  pilotos=datos.map((p,n)=>{const g=construirPiloto(p),[x,h]=PUESTOS[n];g.position.set(x,h,0);figuras.add(g);
    const fest=[3,7,2][n];
    return{g,fest,base:h}});
  r.compile(escena,cam);
}
let antes=0;
(function anima(now){
  requestAnimationFrame(anima);
  if(now-antes<33||!lienzo.isConnected||!lienzo.getClientRects().length)return;
  antes=now;const s=now/1000;
  const desde=matchMedia('(prefers-reduced-motion: reduce)').matches?99:(performance.now()-(window.resT0||0))/1000;
  pilotos.forEach((p,n)=>{p.g.userData.anima(s+n*.7,p.fest);p.g.rotation.y=-PUESTOS[n][0]*.12;
    // suben en orden: 3º, 2º y al final el 1º, que levanta el trofeo
    const u=Math.max(0,Math.min(1,(desde-[1.3,.75,.2][n])/.45));p.g.visible=u>0;p.g.position.y=p.base+(1-u)*(1-u)*1.2;});
  for(let i=0;i<N_;i++){const k=i*12.9898;dum.position.set(Math.sin(k)*2.7,3-((s*.55+i*.173)%3),Math.cos(k*1.7)*.9);dum.rotation.set(s*2+i,s*1.5+i,0);dum.updateMatrix();confeti.setMatrixAt(i,dum.matrix)}
  confeti.instanceMatrix.needsUpdate=true;
  const a=Math.sin(s*.35)*.28;cam.position.set(Math.sin(a)*7.2,2.2,Math.cos(a)*7.2);cam.lookAt(0,1.5,0);
  r.render(escena,cam);
})(0);

const ordenFinal=()=>[...autos].sort((a,b)=>a.fin!==null&&b.fin!==null?a.fin-b.fin:a.fin!==null?-1:b.fin!==null?1:prog(b)-prog(a));
// en los resultados reemplaza a los bloques de colores; la tabla se queda
window.podioEnResultados=()=>{
  const bloques=$('res').querySelector('h2+div');if(!bloques)return;
  if(window.enTorneo?.()){bloques.remove();return}
  // con el podio final del torneo abierto, el lienzo se queda allí
  if(getComputedStyle($('podio')).display!=='none')return;
  const orden=ordenFinal();muestra(orden);
  const pie=document.createElement('div');pie.style.cssText='display:flex;justify-content:center;gap:4px;font-size:13px;font-weight:700';
  for(const n of[1,0,2]){const d=document.createElement('div');d.style.cssText='flex:1;max-width:170px';d.textContent=(n+1)+'º '+pelado(orden[n]);if(window.chipDe)d.insertAdjacentHTML('beforeend',chipDe(orden[n]));pie.append(d)}
  bloques.replaceWith(lienzo,pie);
};
// en línea se arma al llegar el resultado, antes de salir de la pista
window.podioLinea=orden=>{window.resT0=performance.now();muestra(orden);lienzo.style.flex='';lienzo.style.maxHeight='34vh';return lienzo};
// podio final del torneo: ordenado por puntos
window.podioTorneo=(orden,cajas)=>{window.resT0=performance.now();muestra(orden);lienzo.style.flex='none';lienzo.style.maxHeight='46vh';cajas.before(lienzo)};
})();
