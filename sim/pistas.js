// Pistas y trazada ideal. Sin gráficos: solo necesita los vectores de THREE.
(function(g){
const PISTAS=[[[0,0],[0,140],[60,220],[160,200],[170,110],[100,60],[180,-20],[170,-120],[70,-160],[0,-100]],
[[0,0],[0,120],[0,230],[12,245],[0,262],[8,300],[40,340],[90,360],[150,362],[165,350],[180,362],[230,365],[265,345],[275,305],[295,275],[300,230],[285,160],[265,100],[250,85],[262,60],[250,35],[245,-40],[240,-120],[215,-170],[160,-190],[80,-185],[30,-160],[5,-110]].map(([e,n])=>[-e,n]),
[[0,0],[0,60],[10,95],[35,92],[40,60],[45,-40],[33,-80],[52,-120],[130,-170],[250,-230],[285,-232],[292,-262],[332,-290],[322,-332],[280,-322],[230,-352],[170,-340],[140,-302],[90,-312],[40,-335],[-20,-300],[-60,-220],[-55,-130],[-38,-102],[-48,-80],[-8,-58]].map(([e,n])=>[-e,n]),
[[0,0],[0,90],[20,140],[60,152],[92,135],[95,105],[120,93],[150,118],[150,160],[120,230],[90,300],[96,335],[130,342],[190,320],[250,312],[285,285],[288,250],[320,225],[315,190],[345,160],[342,60],[335,-40],[310,-90],[260,-102],[150,-90],[122,-120],[80,-110],[25,-112],[0,-70]].map(([e,n])=>[-e,n]),
[[0,0],[0,180],[0,360],[28,392],[48,370],[80,392],[120,382],[250,372],[292,350],[280,310],[320,280],[330,240],[300,210],[310,170],[270,140],[200,132],[180,92],[212,70],[192,38],[140,48],[120,0],[132,-60],[110,-132],[50,-142],[8,-100]].map(([e,n])=>[-e,n])];
const ESCALA=[6,3.45,2.95,3,2.6];
const INTER=typeof module!=='undefined'?require('./circuitos.js').CIRCUITOS:g.CIRCUITOS;
for(const c of INTER){PISTAS.push(c.puntos.map(([e,n])=>[-e,n]));ESCALA.push(c.escala)}
function crearPista(THREE,pista){
const curva=new THREE.CatmullRomCurve3(PISTAS[pista].map(p=>new THREE.Vector3(p[0],0,p[1]).multiplyScalar(ESCALA[pista])),true,'centripetal');
curva.arcLengthDivisions=4000;
let N=Math.round(curva.getLength()/2.4),pts=curva.getSpacedPoints(N).slice(0,N),paso=curva.getLength()/N;
if(pista>=5){ // se abren las curvas demasiado cerradas para que asfalto y pianos no se doblen
  const P=pts.map(p=>p.clone());
  for(let it=0;it<300;it++){let movio=false;
    for(let i=0;i<N;i++){const a=P[(i-5+N)%N],b=P[i],c=P[(i+5)%N],g=Math.abs(Math.atan2((b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x),(b.x-a.x)*(c.x-b.x)+(b.z-a.z)*(c.z-b.z)));
      if(g>12/17)for(let k=-4;k<=4;k++){const j=(i+k+N)%N,m=P[(j-1+N)%N].clone().add(P[(j+1)%N]).multiplyScalar(.5);P[j].lerp(m,.4);movio=true}}
    if(!movio)break}
  const c2=new THREE.CatmullRomCurve3(P,true,'centripetal');c2.arcLengthDivisions=4000;
  N=Math.round(c2.getLength()/2.4);pts=c2.getSpacedPoints(N).slice(0,N);paso=c2.getLength()/N}
const dir=i=>pts[(i+1)%N].clone().sub(pts[i%N]).normalize();
const lado=i=>{const d=dir(i);return new THREE.Vector3(d.z,0,-d.x)};
const off=new Array(N).fill(0),lat=pts.map((p,i)=>lado(i)),enLinea=i=>pts[i].clone().addScaledVector(lat[i],off[i]);
for(const k of [24,12,6])for(let it=0;it<250;it++)for(let i=0;i<N;i++){const m=enLinea((i+k)%N).add(enLinea((i-k+N)%N)).multiplyScalar(.5).sub(pts[i]);off[i]+=(Math.max(-6,Math.min(6,m.dot(lat[i])))-off[i])*.6}
const lin=pts.map((p,i)=>enLinea(i)),rumbo=i=>{const d=lin[(i+4)%N].clone().sub(lin[i]);return Math.atan2(d.x,d.z)};
const vc=lin.map((p,i)=>{const g=Math.abs(Math.atan2(Math.sin(rumbo((i+4)%N)-rumbo(i)),Math.cos(rumbo((i+4)%N)-rumbo(i))));return Math.min(92,Math.sqrt(32*4*paso/Math.max(g,.01)))});
for(let k=2*N;k>=0;k--){const i=k%N;vc[i]=Math.min(vc[i],Math.sqrt(vc[(i+1)%N]**2+40*paso))}
const ref=vc.reduce((t,v)=>t+paso/v,0),META=[ref*1.18,ref*1.26,ref*1.4];
// relieve: lomas suaves que dependen de la posición; puente: solo el tramo que pasa por encima
const C=INTER[pista-5]||{},A=C.relieve||0;
const relieve=A?(x,z)=>A*(.5+.3*Math.sin(x/95+1.3)*Math.cos(z/120+.4)+.2*Math.sin((x+z)/70+2)):()=>0;
let cruce=-1;
if(C.puente){const e=C.escala,cx=-C.puente[0]*e,cz=C.puente[1]*e;
  // de los dos pasos por el cruce se eleva el segundo
  let m=1e18;for(let i=Math.floor(N*.6);i<N;i++){const d=(pts[i].x-cx)**2+(pts[i].z-cz)**2;if(d<m){m=d;cruce=i}}}
const puente=i=>{if(cruce<0)return 0;const d=Math.abs(i-cruce)*paso;return d>150?0:d<30?7.5:7.5*(.5+.5*Math.cos((d-30)/120*Math.PI))};
const altura=(x,z,i)=>relieve(x,z)+puente(i);
// pilas de llantas en el lado de afuera de las curvas lentas: las usan el dibujo y el choque
const separacion=(x,z)=>{let m=1e18;for(let i=0;i<N;i+=2){const d=(x-pts[i].x)**2+(z-pts[i].z)**2;if(d<m)m=d}return Math.sqrt(m)};
const pilas=[],muro=new Int8Array(N); // muro[i]: lado (1 o -1) con pilas en ese tramo, 0 si no hay
for(let i=0;i<N;i++)if(vc[i]<62){const s=off[i]>0?-1:1;for(const d of [0,.5]){const p=pts[(i+(d?1:0))%N].clone().lerp(pts[i],.5).addScaledVector(lat[i],s*12.75);if(separacion(p.x,p.z)>11.8){pilas.push({i,x:p.x,z:p.z});muro[i]=s}}}
return{pts,N,paso,dir,lado,off,lat,lin,rumbo,vc,ref,META,relieve,puente,altura,cruce,pilas,muro};
}
g.crearPista=crearPista;
})(typeof module!=='undefined'?module.exports:window);
