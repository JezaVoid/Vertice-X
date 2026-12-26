// Efectos de cámara suaves: DRS (golpe, temblor y tirón), pianos y césped, frenada y líneas de velocidad.
(function(){
const FUERZA={normal:1,suave:.5,no:0};
window.fuerzaEfectos=()=>FUERZA[sel.value]??1;
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sel=document.createElement('select');sel.id='efectos';
for(const[v,t]of[['normal','Normal'],['suave','Suave'],['no','Apagados']])sel.add(new Option(t,v));
try{sel.value=localStorage.getItem('efectos')||(quieto?'no':'normal')}catch(e){sel.value=quieto?'no':'normal'}
if(!(sel.value in FUERZA))sel.value='normal';
sel.onchange=()=>{try{localStorage.setItem('efectos',sel.value)}catch(e){}};
const fila=document.createElement('label');fila.append('Efectos de cámara ',sel);
const antesDe=$('graf').closest('label')||$('graf');antesDe.after(fila);

// líneas en los bordes: una pieza por jugador, que solo ve su propia cámara (capa propia)
const N_=36;
function lineas(i){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N_*6),3));
  const o=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false}));
  o.frustumCulled=false;o.renderOrder=9;o.visible=false;o.layers.set(i+1);S.add(o);return o;
}
const estados=new Map();
const estado=p=>{let e=estados.get(p);if(!e){const i=J.indexOf(p);p.cam.layers.enable(i+1);estados.set(p,e={drs:false,golpe:0,tiron:0,freno:0,raya:0,cambio:0,t:0,o:lineas(i)})}return e};
const hacia=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const base=window.vista;
window.vista=function(dt,p){
  base(dt,p);
  const e=estado(p),k=FUERZA[sel.value];
  // cambio de marcha: vibra el celular y la cámara da un empujón corto (el empujón respeta el ajuste)
  if(fase==='carrera'&&dt>0){const g=marchaDe(p.a.v).g,ya=performance.now();
    if(e.g&&g!==e.g&&ya-(e.tg||0)>250){e.tg=ya;e.cambio=g>e.g?1:-.6;avisaCelular(p,{vib:25})}e.g=g}else e.g=0;
  if(fase!=='carrera'||!k){e.o.visible=false;e.drs=false;e.golpe=e.tiron=e.freno=e.raya=e.cambio=0;return}
  if(dt<=0)return; // en pausa la cámara no se recoloca: no sumar dos veces
  const yo=p.a,cam=p.cam,u=yo.ult||{},v=yo.v;e.t+=dt;
  if(yo.recta&&!e.drs)e.golpe=1;e.drs=!!yo.recta;e.golpe*=Math.exp(-6*dt);
  e.tiron=hacia(e.tiron,yo.recta?1:0,3,dt);
  e.freno=hacia(e.freno,p.c&&p.c.f>.4&&v>30?1:0,5,dt);
  // temblor en metros: golpe al abrir el DRS, muy leve mientras dura, piano y césped
  const rueda=Math.min(1,v/30);
  const x=(Math.sin(e.t*67)*(e.golpe*.07+(e.drs?.008:0))+(u.fuera?Math.sin(e.t*31)*.035*rueda:0))*k;
  const y=(Math.sin(e.t*89)*(e.golpe*.05+(e.drs?.006:0))+(u.piano?Math.sign(Math.sin(e.t*55))*.022*rueda:0)+(u.fuera?Math.sin(e.t*47)*.045*rueda:0))*k;
  // tirón (la cámara se queda atrás) y golpe de frenada (se acerca y baja)
  e.cambio*=Math.exp(-11*dt);
  const atras=(e.tiron*.8-e.freno*.6+e.cambio*.16)*k,f=_dir.set(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();
  cam.position.addScaledVector(f,-atras);cam.position.x+=-f.z*x;cam.position.z+=f.x*x;cam.position.y+=y-e.freno*.2*k;
  const fov=p.E.fov+e.tiron*3.5*k;
  if(Math.abs(cam.fov-fov)>.02){cam.fov=fov;cam.updateProjectionMatrix()}
  // líneas de velocidad: con DRS o sobre 280 km/h
  e.raya=hacia(e.raya,e.drs&&v>40?1:Math.max(0,Math.min(1,(v-77.8)/8)),4,dt);
  const o=e.o;o.visible=e.raya>.03;if(!o.visible)return;
  o.material.opacity=.3*e.raya*k;o.position.copy(cam.position);o.quaternion.copy(cam.quaternion);
  const a=o.geometry.attributes.position.array,alto=3*Math.tan(cam.fov*Math.PI/360),ancho=alto*cam.aspect;
  for(let i=0;i<N_;i++){const g=i*2.399,c=Math.cos(g),s=Math.sin(g),r=.82+((e.t*1.6+i*.137)%1)*.4,q=r+.13;
    a.set([c*ancho*r,s*alto*r,-3,c*ancho*q,s*alto*q,-3],i*6)}
  o.geometry.attributes.position.needsUpdate=true;
};
const _dir=new THREE.Vector3();
})();
