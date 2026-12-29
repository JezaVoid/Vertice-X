// Clima: al azar o elegido. Se decide antes de la carrera y no cambia durante ella.
(function(){
const CLIMAS={soleado:'Soleado',nublado:'Nublado',lluvia:'Lluvia',niebla:'Niebla',tormenta:'Tormenta'};
const HORAS_TXT={amanecer:'amanecer',manana:'mañana',mediodia:'mediodía',tarde:'tarde',atardecer:'atardecer',noche:'noche'};
const sel=document.createElement('select');sel.id='clima';
sel.innerHTML='<option value="azar">Al azar</option>'+Object.entries(CLIMAS).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('');
const rot=document.createElement('label');rot.append('Clima ',sel);$('menu').append(rot);
try{const x=localStorage.getItem('clima');if(CLIMAS[x])sel.value=x}catch(e){}
sel.onchange=()=>{try{localStorage.setItem('clima',sel.value)}catch(e){}};
let sorteado={clima:'soleado',hora:'circuito'};
window.tiempo={...sorteado};
const ESPECIAL={'Fiordos de Noruega':{color:'#ffffff',tam:.28,lluvia:'Nieve',tormenta:'Ventisca'},'Arenas de Egipto':{color:'#e6b66a',tam:.2,lluvia:'Tormenta de arena',tormenta:'Tormenta de arena fuerte'}}[NOMBRE_PISTA[pista]];window.tiempoFijo=null;window.topeNiebla=Infinity;

// gotas: una sola pieza alrededor de la cámara; el dibujo se repite cada 10 m de caída
const p=[];let s=11;const azar=()=>(s=(s*16807)%2147483647)/2147483647;
for(let n=0;n<350;n++){const x=(azar()-.5)*44,y=azar()*10,z=(azar()-.5)*44;for(const h of [0,10])p.push(x,y+h,z,x+.05,y+h+.7,z)}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
const gotas=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#cfe2ff',transparent:true,opacity:.5,fog:false,depthWrite:false}));
gotas.frustumCulled=false;gotas.visible=false;S.add(gotas);
let copos=null;
if(ESPECIAL){const q=new THREE.BufferGeometry(),v=[];for(let n=0;n<g.attributes.position.count;n+=2)v.push(g.attributes.position.getX(n),g.attributes.position.getY(n),g.attributes.position.getZ(n));q.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
  const r=document.createElement('canvas');r.width=r.height=32;const k=r.getContext('2d');k.fillStyle='#fff';k.beginPath();k.arc(16,16,14,0,7);k.fill(); // copo redondo
  copos=new THREE.Points(q,new THREE.PointsMaterial({map:new THREE.CanvasTexture(r),alphaTest:.3,color:ESPECIAL.color,size:ESPECIAL.tam,transparent:true,opacity:.9,fog:false,depthWrite:false}));copos.frustumCulled=false;copos.visible=false;S.add(copos)}

const u=cielo.material.uniforms,seca=asfaltoM.color.clone(),nieblaCerca=S.fog.near,hemi=S.children.find(o=>o.isHemisphereLight);
// quita color (cuanto) y oscurece (luz)
const gris=(c,luz,cuanto=.8)=>{const l=c.r*.3+c.g*.55+c.b*.15;c.lerp(new THREE.Color(l,l,l*1.06),cuanto).multiplyScalar(luz)};
let puesto='',hemiBase=0,rayo=4,destello=0;
function aplica(){
  // en línea manda el servidor; el reto del día siempre es igual para todos y en seco
  const t=window.tiempoFijo||(S3.sinImpulso?{clima:'soleado',hora:'circuito'}:
    // carrera normal y minitorneo: al azar en cada carrera; el campeonato respeta lo guardado
    (!enCamp()?{...sorteado}:{clima:sel.value==='azar'?sorteado.clima:sel.value,hora:$('hora').value==='azar'?sorteado.hora:$('hora').value}));
  const r=window.reglasLocales?.();if(r&&!window.tiempoFijo){if(r.lluvia)t.clima='lluvia';if(r.noche)t.hora='noche'}
  const llueve=mojado(t.clima),clave=t.clima+t.hora+$('graf').value;
  S3.lluvia=llueve;if(clave===puesto)return;puesto=clave;window.tiempo=t;gotas.visible=llueve&&!copos;if(copos)copos.visible=llueve;
  window.alTiempo?.(t);
  S.fog.near=nieblaCerca;window.topeNiebla=Infinity;asfaltoM.color.copy(seca);
  aplicaHora(t.hora); // parte de la luz de esa hora y encima pone el clima
  window.cieloTapado?.(t.clima!=='soleado');
  window.rodada?.(llueve); // llantas con dibujo de lluvia
  if(t.clima!=='soleado'){
    let[luz,cuanto,nube,sol_,asfalto]={nublado:[1,.55,.34,.65,.95],lluvia:[.82,.8,.3,.45,.62],tormenta:[.6,.85,.22,.3,.55],niebla:[1,.9,.4,.55,.9]}[t.clima];
    if(ESPECIAL&&llueve){if(ESPECIAL.color==='#ffffff')asfalto=Math.max(asfalto,.75)}
    for(const c of [u.bajo.value,u.alto.value,u.nubeC.value,S.fog.color])gris(c,luz,cuanto);
    if(ESPECIAL&&llueve&&ESPECIAL.color!=='#ffffff')for(const c of [u.bajo.value,u.alto.value,S.fog.color])c.lerp(new THREE.Color('#d59a50'),.65);
    if(t.clima==='niebla'){u.alto.value.lerp(u.bajo.value,.75);S.fog.near=40;window.topeNiebla=340}
    if(S.background&&S.background.isColor)S.background.copy(S.fog.color);
    u.nube.value=nube;sol.intensity*=sol_;asfaltoM.color.multiplyScalar(asfalto);
    u.cubre.value=t.clima==='niebla'?0:1;if(t.clima==='niebla')u.velo.value*=.35; // nublado y lluvia: las dos capas
    window.tinteHorizonte&&tinteHorizonte(t.clima);
  }
  hemiBase=hemi.intensity;
}
window.aplicaTiempo=aplica;
window.textoTiempo=()=>(ESPECIAL?.[tiempo.clima]||CLIMAS[tiempo.clima])+(HORAS_TXT[tiempo.hora]?', '+HORAS_TXT[tiempo.hora]:'');
window.sorteaCarrera=()=>{sorteado=sorteaTiempo();sorteaCielo();aplica()};
const antes=dibuja;
window.dibuja=(v,dt,orden,rect)=>{
  if(fase==='menu')aplica();
  if(gotas.visible){const c=v.cam.position;gotas.position.set(c.x,c.y-6-(performance.now()*.018)%10,c.z);g.setDrawRange(0,nJug>1?700:1400)}
  if(copos?.visible){const c=v.cam.position,a=performance.now()*.001,arena=ESPECIAL.color!=='#ffffff';
    copos.position.set(c.x+(arena?(a*14)%10-5:Math.sin(a)*.8),c.y-6-(a*(arena?1:2.4))%10,c.z);copos.geometry.setDrawRange(0,nJug>1?350:700)}
  // relámpagos suaves: un solo pulso de luz, y ninguno si se pidió menos movimiento
  if(tiempo.clima==='tormenta'&&fase!=='menu'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const paso_=dt/Math.max(1,nJug);rayo-=paso_;destello=Math.max(0,destello-paso_*4);
    if(rayo<0){rayo=6+Math.random()*9;destello=1}
    hemi.intensity=hemiBase+destello*.55;
  }
  antes(v,dt,orden,rect);
};
aplica();
})();
