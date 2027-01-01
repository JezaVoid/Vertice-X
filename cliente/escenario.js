// Pista, público, árboles, minimapa y trazada dibujada.
// línea fina de color sobre la trazada; la forma se suaviza solo para dibujarla
const gL=new THREE.BufferGeometry(),pos=[],ind=[],colr=new Float32Array((N+1)*8);
const suave_=lin.map(p=>p.clone());
for(let it=0;it<6;it++){const c=suave_.map(p=>p.clone());for(let i=0;i<N;i++)suave_[i].copy(c[(i+N-1)%N]).add(c[(i+1)%N]).addScaledVector(c[i],2).multiplyScalar(.25)}
for(let i=0;i<=N;i++){const k=i%N,a=suave_[(k+N-1)%N],b=suave_[(k+1)%N],l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=(b.z-a.z)/l,nz=-(b.x-a.x)/l;
  for(const o of [-.12,.12]){const x=suave_[k].x+nx*o,z=suave_[k].z+nz*o;pos.push(x,altura(x,z,k)+.06,z)}
  if(i<N){const n=i*2;ind.push(n,n+1,n+2,n+1,n+3,n+2)}}
gL.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gL.setAttribute('color',new THREE.BufferAttribute(colr,4));gL.setIndex(ind);
const cinta=new THREE.Mesh(gL,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
cinta.frustumCulled=false;cinta.renderOrder=1;S.add(cinta);
// dónde empieza cada frenada
const frenada=vc.map((v,k)=>v<vc[(k+N-1)%N]-.15&&vc[(k+N-1)%N]>=vc[(k+N-2)%N]-.15&&vc[(k+N-1)%N]-vc[(k+20)%N]>7);
// ================= ESCENARIO =================
let semi=1234;const azar=()=>(semi=(semi*16807)%2147483647)/2147483647; // fijo: el paisaje no cambia entre partidas
const TEMA=[
 {pasto:['#5fa03e','#579539'],arboles:[.5,.4,.1],cuantos:1300,monte:'#6f9a78',edificios:0},
 {pasto:['#68a344','#5e963d'],arboles:[.1,.55,.35],cuantos:1700,monte:'#7c97a8',edificios:0},
 {pasto:['#3f7f34','#38752f'],arboles:[.85,.15,0],cuantos:2300,monte:'#4f7a63',edificios:0},
 {pasto:['#77a94a','#6b9c42'],arboles:[.15,.8,.05],cuantos:650,monte:'#93a9b4',edificios:30},
 {pasto:['#7d9c4b','#728f44'],arboles:[0,.6,.4],cuantos:600,monte:'#a08f86',edificios:320}][pista]||temaDe(pista);
function lienzo(w,h,pintar,rx=1,ry=1,k=1){
  if(!document.createElement)return null;
  const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const g=c.getContext('2d');g.scale(k,k);pintar(g,w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t;
}
const pintado=(tex,color,extra={})=>new THREE.MeshLambertMaterial({color:tex?'#ffffff':color,map:tex,side:THREE.DoubleSide,...extra});
const grano=(base,tonos,n)=>(k,w,h)=>{k.fillStyle=base;k.fillRect(0,0,w,h);for(let i=0;i<n;i++){k.fillStyle=tonos[i%tonos.length];k.fillRect(azar()*w,azar()*h,1+azar()*2,1+azar()*2)}};
// detalle pintado con su propio azar, para no mover árboles ni objetos
let semi2=4321;const al=()=>(semi2=(semi2*16807)%2147483647)/2147483647;
// repite cada mancha en los bordes para que no se note la costura
const repite=(w,h,n,dibuja)=>{for(let i=0;i<n;i++){const x=al()*w,y=al()*h,a=al(),b=al();for(const dx of[-w,0,w])for(const dy of[-h,0,h])dibuja(x+dx,y+dy,a,b,i)}};
const ovalo=(k,x,y,rx,ry,c,g=0)=>{k.fillStyle=c;k.beginPath();k.ellipse(x,y,rx,ry,g,0,7);k.fill()};
const trazo=(k,c,an,p)=>{k.strokeStyle=c;k.lineWidth=an;k.beginPath();p.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.stroke()};
const arena=(k,w,h)=>{repite(w,h,14,(x,y,a)=>trazo(k,a<.5?'#ffffff2e':'#00000022',2,[[x-22,y],[x-8,y-4-a*4],[x+8,y],[x+22,y-3]]));
  repite(w,h,45,(x,y,a)=>{ovalo(k,x,y,1.5+a*2,1+a*1.5,'#7a6244aa');ovalo(k,x-.5,y-1,1+a,1,'#ffffff55')})};
const pastoVivo=(k,w,h)=>{repite(w,h,22,(x,y,a,b)=>ovalo(k,x,y,10+a*22,7+b*14,a<.5?'#00000014':b<.5?'#ffffff12':'#d8d06a18',b*3));
  repite(w,h,110,(x,y,a)=>{for(const g of[-3,0,3])trazo(k,a<.6?'#1f4a1c70':'#b8e07a60',1,[[x,y],[x+g,y-4-a*3]])})};
const asfalto=(k,w,h)=>{repite(w,h,18,(x,y,a,b)=>ovalo(k,x,y,14+a*34,10+b*22,a<.5?'#0000000e':'#ffffff07',b*3));
  for(const c of[.3,.7])for(const o of[-22,22]){k.fillStyle='#0c0d100c';k.fillRect(c*w+o-13,0,26,h);k.fillStyle='#0c0d100a';k.fillRect(c*w+o-6,0,12,h)} // huella de las llantas
  repite(w,h,7,(x,y,a,b)=>trazo(k,'#1d1f2455',1,[[x,y],[x+8+a*14,y+10],[x+4+b*20,y+26],[x+14+a*18,y+38+b*14]]));
  repite(w,h,260,(x,y,a)=>ovalo(k,x,y,1+a*1.6,1+a,a<.5?'#8b909a55':'#23252b66'))};
const gastado=(k,w,h,n)=>repite(w,h,n,(x,y,a)=>ovalo(k,x,y,.6+a*2,.5+a,a<.7?'#00000030':'#ffffff40'));
const MARCAS=[['NOVA','#e1261c','#ffffff'],['KRONO','#15181c','#ffc400'],['AEROLUZ','#f2f4f3','#1d4ed8'],['VÉRTICE X','#D50F1F','#ffffff'],['PIXEL','#ffc400','#15181c'],['TORQUE','#06764f','#ffffff']];
const letrero=(k,x,y,w,h,[t,f,c])=>{k.fillStyle=f;k.fillRect(x,y,w,h);k.fillStyle=c;k.font='italic 800 '+Math.round(h*.68)+'px sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(t,x+w/2,y+h*.54,w*.86)};
// distancia al centro de cualquier tramo, para no invadir la pista
const separacion=(x,z)=>{let m=1e18;for(let i=0;i<N;i+=2){const d=(x-pts[i].x)**2+(z-pts[i].z)**2;if(d<m)m=d}return Math.sqrt(m)};
// salto: un punto de cada varios, para piezas delgadas donde no se nota
function franja(oa,ob,ya,yb,mt,largo,filtro,giro=1,salto=1){
  const v=[],uv=[],ix=[];let ok=false;
  const punta=(o,k)=>typeof o==='function'?o(k):o,cabe=k=>!filtro||filtro(k,punta(oa,k),punta(ob,k),pts[k].clone().addScaledVector(lat[k],punta(oa,k)),pts[k].clone().addScaledVector(lat[k],punta(ob,k)));
  const borde=(j,o,y)=>{const k=j%N,p=pts[k].clone().addScaledVector(lat[k],punta(o,k));p.y=altura(p.x,p.z,k)+punta(y,k);return p};
  // cuántos pasos se pueden juntar sin que ningún borde se aparte más de 5 cm de la línea recta
  const hasta=i=>{if(salto!=='recto'&&salto!=='plano')return Math.min(N,i+salto);let j=Math.min(N,i+1);
    while(j<Math.min(N,i+4)){const n=j+1;let recto=true;
      for(const [o,y] of [[oa,ya],[ob,yb]]){const a=borde(i,o,y),ab=borde(n,o,y).sub(a);for(let m=i+1;recto&&m<n;m++){const q=borde(m,o,y).sub(a);recto=q.addScaledVector(ab,-q.dot(ab)/ab.lengthSq()).length()<(salto==='plano'?.01:.05)&&cabe(m%N)}}
      if(!recto||!cabe(n%N))break;j=n}
    return j};
  for(let i=0,antes=0;;antes=i,i=hasta(i)){const k=i%N,A=punta(oa,k),B=punta(ob,k),l=lat[k];
    const p=pts[k].clone().addScaledVector(l,A),q=pts[k].clone().addScaledVector(l,B),n=v.length/3;
    let vale=cabe(k);for(let j=antes+1;vale&&j<i;j++)vale=cabe(j%N);
    const h1=altura(p.x,p.z,k),h2=altura(q.x,q.z,k);v.push(p.x,h1+(ya.call?ya(k):ya),p.z,q.x,h2+(yb.call?yb(k):yb),q.z);const s=giro*i*paso/largo;uv.push(s,0,s,1);
    if(vale&&ok)ix.push(n-2,n-1,n,n-1,n+1,n);ok=vale;if(i===N)break}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mt);S.add(m);return m;
}
const dum=new THREE.Object3D(),inst=(geo,n,m)=>{const o=new THREE.InstancedMesh(geo,m,Math.max(n,1));o.count=n;o.frustumCulled=false;S.add(o);return o};
function sembrar(geo,mt,lista,zona=250){
  const zonasMapa=new Map(),hechas=[];
  for(const e of lista){const k=Math.floor(e.x/zona)+','+Math.floor(e.z/zona);if(!zonasMapa.has(k))zonasMapa.set(k,[]);zonasMapa.get(k).push(e)}
  geo.computeBoundingSphere();const base=geo.boundingSphere.radius;
  for(const grupo of zonasMapa.values()){
    const g=geo.clone(),o=inst(g,grupo.length,mt),caja=new THREE.Box3();let mayor=1;
    grupo.forEach((e,n)=>{dum.position.set(e.x,e.y+relieve(e.x,e.z)+(e.i===undefined?0:puente(e.i)),e.z);dum.rotation.set(e.rx||0,e.ry||0,e.rz||0);dum.scale.set(e.sx||1,e.sy||1,e.sz||1);dum.updateMatrix();o.setMatrixAt(n,dum.matrix);if(e.c)o.setColorAt(n,new THREE.Color(e.c));
      caja.expandByPoint(dum.position);mayor=Math.max(mayor,e.sx||1,e.sy||1,e.sz||1)});
    const centroG=caja.getCenter(new THREE.Vector3());g.boundingSphere=new THREE.Sphere(centroG,caja.min.distanceTo(caja.max)/2+base*mayor);o.frustumCulled=true;hechas.push(o)}
  return hechas;
}
const curvaLenta=k=>vc[k]<62,fuera=k=>off[k]>0?-1:1;
// ---- suelo, asfalto, huella de goma, líneas, pianos y grava ----
// textura del suelo según el color del mapa: nieve, arena/tierra o pasto. Se pinta aquí (sin descargas)
const tipoSuelo=(([r,g,b])=>r>200&&g>220&&b>220?'nieve':r>g?'arena':'pasto')([1,3,5].map(i=>parseInt(TEMA.pasto[0].slice(i,i+2),16)));
const manchas=(k,w,h,n,min,max,colores)=>repite(w,h,n,(x,y,a,b)=>ovalo(k,x,y,min+a*(max-min),(min+b*(max-min))*.7,colores[(a*97|0)%colores.length],b*3));
const SUELOS={
  pasto(k,w,h){
    grano(TEMA.pasto[0],[TEMA.pasto[1],'#86b85a66','#2f5a2566'],3000)(k,w,h);
    k.fillStyle='#00000026';k.fillRect(0,0,w,h/2);k.fillStyle='#ffffff16';k.fillRect(0,h/2,w,h/2); // franjas de podado
    manchas(k,w,h,26,8,30,['#00000014','#ffffff0e','#d8d06a1c']);
    repite(w,h,420,(x,y,a,b)=>{for(const g of[-2.5,0,2.5])trazo(k,a<.55?'#1f4a1c8c':a<.9?'#a9dc6e88':'#dfe98a99',1,[[x,y],[x+g+b-.5,y-3-a*4]])});
    manchas(k,w,h,26,.8,1.4,['#fff6c8cc','#ffffffaa','#f2d24acc']); // florecitas
  },
  arena(k,w,h){
    grano(TEMA.pasto[0],[TEMA.pasto[1],'#fff0c855','#8a6a3a44'],3600)(k,w,h);
    manchas(k,w,h,18,14,40,['#0000000c','#ffffff12']);
    repite(w,h,20,(x,y,a,b)=>{const onda=d=>[[x-26,y+d],[x-13,y-3-b*3+d],[x,y+d],[x+13,y+3+a*3+d],[x+26,y+d]];trazo(k,'#fff4d466',2,onda(0));trazo(k,'#7a5a3040',2,onda(2.5))}); // ondas del viento
    repite(w,h,60,(x,y,a)=>{ovalo(k,x,y+1,1.5+a*2,1+a*1.4,'#5a422466');ovalo(k,x,y,1.3+a*1.7,.9+a,'#cdb48a')}); // piedritas
  },
  nieve(k,w,h){
    grano(TEMA.pasto[0],[TEMA.pasto[1],'#ffffff','#c9dbea88'],2600)(k,w,h);
    manchas(k,w,h,30,10,34,['#7fa6c81c','#7fa6c812','#ffffffaa']);
    repite(w,h,26,(x,y,a)=>{trazo(k,'#ffffffcc',2,[[x-16,y],[x,y-3-a*3],[x+16,y]]);trazo(k,'#8fb0cc40',2,[[x-16,y+2.5],[x,y-a*3],[x+16,y+2.5]])}); // ventisqueros
    manchas(k,w,h,140,.6,1.1,['#ffffff','#9cc4e6aa']); // destellos
  }};
suelo.material=pintado(lienzo(256,256,SUELOS[tipoSuelo],350,350,2),TEMA.pasto[0]);
// arena y nieve reflejan tanto que el dibujo se pierde: se bajan un poco
if(suelo.material.map)suelo.material.color.set({arena:'#cdc3b4',nieve:'#a9b6ca',pasto:'#ffffff'}[tipoSuelo]);
for(const m of suelo.children)m.material=suelo.material; // los bloques del suelo usan la misma textura
const asfaltoM=pintado(lienzo(512,512,(k,w,h)=>{grano('#454951',['#41454d','#4b4f57','#50545b','#3f424a'],14000)(k,w,h);asfalto(k,w,h)},1,1),'#43474f');franja(-9.44,9.44,0,0,asfaltoM,9,0,1,'plano');
const blanco=pintado(lienzo(64,64,(k,w,h)=>{k.fillStyle='#eef0f2';k.fillRect(0,0,w,h);gastado(k,w,h,45)}),'#eef0f2');franja(8.89,9.39,.022,.022,blanco,10,0,1,'plano');franja(-9.39,-8.89,.022,.022,blanco,10,0,1,'plano');
// pianos con los colores del país (sin bandera: rojo y blanco)
const colPiano=(TEMA.bandera||[]).filter(c=>!['#ffffff','#f4f5f0'].includes(c));
const [piano1,piano2]=[colPiano[0]||'#d92b23',colPiano[1]||colPiano[0]||'#d92b23'];
const rayas=pintado(lienzo(128,16,(k,w,h)=>{[piano1,'#f4f4f4',piano2,'#f4f4f4'].forEach((c,i)=>{k.fillStyle=c;k.fillRect(i*w/4,0,w/4,h)});gastado(k,w,h,40)}),piano1);
const enCurva=k=>curvaLenta(k)||curvaLenta((k+6)%N)||curvaLenta((k+N-6)%N);
for(const s of [-1,1]){
  franja(s*9.44,s*10.14,.03,.1,rayas,8,enCurva);franja(s*10.14,s*10.84,.1,.02,rayas,8,enCurva);
  franja(s*10.84,s*12.8,.004,.004,pintado(lienzo(128,128,(k,w,h)=>{grano('#c2a878',['#a88f60','#d9c393','#8f7a52'],2400)(k,w,h);arena(k,w,h)},1,1),'#c2a878'),5,(k,A,B,p,q)=>enCurva(k)&&fuera(k)===s&&separacion(q.x,q.z)>11);
}
// franja verde por fuera de las curvas rápidas
const giro_=k=>dir((k+5)%N).dot(lat[(k+N-5)%N]),rapida=k=>!enCurva(k)&&vc[k]>=80&&Math.abs(giro_(k))>.07;
for(const s of [-1,1])franja(s*9.49,s*10.74,.01,.01,mat('#1f8a5b'),10,(k,A,B,p,q)=>rapida(k)&&(giro_(k)>0?-1:1)===s&&separacion(q.x,q.z)>10.04);
const meta=malla(new THREE.PlaneGeometry(18.88,2.4),pintado(lienzo(128,32,(k,w,h)=>{for(let x=0;x<16;x++)for(let y=0;y<4;y++){k.fillStyle=(x+y)%2?'#111316':'#f4f4f4';k.fillRect(x*8,y*8,8,8)}},1,1,2),'#ffffff'),0,.03,0,S);
meta.position.copy(pts[0]).setY(altura(pts[0].x,pts[0].z,0)+.03);meta.rotation.order='YXZ';meta.rotation.set(-Math.PI/2,Math.atan2(dir(0).x,dir(0).z),0);
// ---- muros con publicidad y malla de protección ----
const anuncios=lienzo(1536,64,(k,w,h)=>{MARCAS.forEach((m,i)=>letrero(k,i*256,0,256,h,m));k.fillStyle='#00000055';k.fillRect(0,h-7,w,7)},1,1,2);
const mMuro=pintado(anuncios,'#d9dde3'),postes=[];
for(const s of [-1,1]){
  const libreMuro=(k,A,B,p)=>separacion(p.x,p.z)>12.4;
  franja(s*13.35,s*13.35,0,1.15,mMuro,48,libreMuro,s,'recto');
  franja(s*13.35,s*13.7,1.15,1.15,mat('#aeb4bd'),10,libreMuro,1,'recto');
  for(const y of [1.6,2.1,2.6])franja(s*13.55,s*13.55,y,y+.09,mat('#8d949e'),10,libreMuro,1,'recto');
  for(let i=0;i<N;i+=3){const p=pts[i].clone().addScaledVector(lat[i],s*13.55);if(separacion(p.x,p.z)>12.4)postes.push({x:p.x,y:1.9,z:p.z,i})}
}
{const g=new THREE.CylinderGeometry(.085,.085,1.55,4,1,true).rotateY(Math.PI/4).toNonIndexed();g.computeVertexNormals();for(const m of sembrar(g,mat('#767d87'),postes))m.userData.cerca=200}
// piezas de varios colores unidas en una; 'fijo' marca lo que no se tiñe con el color de cada copia
function unirPlanta(partes){
  const pos=[],nor=[],col=[],fijo=[],c=new THREE.Color();
  for(const[forma,color,x=0,y=0,z=0,sx=1,sy=1,sz=1,f=0]of partes){const g=forma.index?forma.toNonIndexed():forma.clone();g.scale(sx,sy,sz);g.translate(x,y,z);
    pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);c.set(color);for(let i=0;i<g.attributes.position.count;i++){col.push(c.r,c.g,c.b);fijo.push(f)}}
  const g=new THREE.BufferGeometry();for(const[n,a,k]of[['position',pos,3],['normal',nor,3],['color',col,3],['fijo',fijo,1]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));return g;
}
const mPlanta=(lados=THREE.FrontSide)=>{const m=new THREE.MeshLambertMaterial({vertexColors:true,side:lados});
  m.onBeforeCompile=s=>{s.vertexShader='attribute float fijo;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nif(fijo>.5)vColor.xyz=color;\n#endif')};return m};
// ---- pilas de neumáticos en curvas lentas ----
// cada pila es una sola pieza (tres aros), sin las caras que quedaban tapadas entre uno y otro
const pilas=S3.pilas.map(p=>({...p,y:0,c:p.i%4<2?'#d92b23':'#f4f4f4'}));
// perfil: [radio, altura]; el aro de en medio se tiñe rojo o blanco
function pilaLlantas(lados,perfil){
  const partes=[];
  for(let k=0;k<perfil.length-1;k++){const[r0,y0]=perfil[k],[r1,y1]=perfil[k+1],medio=y0>.4&&y1<.8;
    partes.push([new THREE.LatheGeometry([new THREE.Vector2(r0,y0),new THREE.Vector2(r1,y1)],lados),medio?'#ffffff':'#222428',0,0,0,1,1,1,medio?0:1])}
  return unirPlanta(partes);
}
const cercaLl=pilaLlantas(8,[[.5,.02],[.62,.22],[.5,.41],[.62,.6],[.5,.79],[.62,.98],[.5,1.17],[0,.95]]),
  lejosLl=pilaLlantas(6,[[.56,.02],[.6,.41],[.6,.79],[.54,1.17],[0,1.08]]),
  minimaLl=pilaLlantas(4,[[.6,.02],[.64,.41],[.64,.79],[.56,1.17]]);
for(const m of sembrar(cercaLl,mPlanta(THREE.FrontSide),pilas,60)){m.userData.corte=[[25,100],[20,80]];m.userData.lejos=[m.geometry,...[lejosLl,minimaLl].map(q=>{const g=q.clone();g.boundingSphere=m.geometry.boundingSphere;return g})]}
// ---- gradas y público ----
const libre=p=>separacion(p.x,p.z)>15.5;
const gente=[],TECHO=[],TRAMOS_GRADA=[[],[],[],[]],PANTALLAS=[],zonas=[];
const ROPA=['#e63946','#1d4ed8','#ffd60a','#f1f1f1','#06a77d','#f77f00','#7b2cbf','#22262e'],PIEL=['#f1c7a3','#d9a074','#a96f47','#6f4630'];
const LARGO=5*paso,ASIENTOS=['#d60f1f','#1d4ed8','#f77f00','#06a77d']; // un color por tipo de grada
// une varias formas en una sola, con el color en cada vértice: cada parte es [forma, color, x, y, z, giroZ]
function unir(partes){
  const pos=[],nor=[],col=[],c=new THREE.Color();
  for(const[forma,color,x=0,y=0,z=0,rz=0]of partes){const g=forma.index?forma.toNonIndexed():forma.clone();g.rotateZ(rz);g.translate(x,y,z);
    pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);c.set(color);for(let i=0;i<g.attributes.position.count;i++)col.push(c.r,c.g,c.b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g;
}
const bloque=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const conColor=()=>{const m=mat('#ffffff');m.vertexColors=true;return m},mGrada=conColor();
// un tramo completo de grada. +x se aleja de la pista. Tipos: 0 principal, 1 con techo doble, 2 abierta, 3 de curva.
// Casi todo son láminas (2 triángulos); de lejos se quitan asientos, escalera y barandal.
const lamina=(ancho,alto,giro)=>new THREE.PlaneGeometry(ancho,alto).rotateY(giro),plana=(ancho,largo)=>new THREE.PlaneGeometry(ancho,largo).rotateX(-Math.PI/2);
function tramoGrada(tipo,lejos){
  const p=[],asiento=ASIENTOS[tipo],muro=tipo===3?5:6.8;
  for(let f=0;f<4;f++){const h=1+f*.8,x=f*1.7,tono=f%2?'#8e96a6':'#7a8292';
    p.push([plana(1.7,LARGO),tono,x,h],[lamina(LARGO,.8+(f?0:.2),-Math.PI/2),'#636b7a',x-.85,h-(f?.4:.5)]);
    p.push([lamina(LARGO*.86,.36,-Math.PI/2),asiento,x+.36,h+.2]);
    if(!lejos){p.push([plana(.85,.4),'#a6adba',x-.42,h+.4,-LARGO/2+.3],[lamina(.4,.4,-Math.PI/2),'#8b92a0',x-.85,h+.2,-LARGO/2+.3])}} // escalera
  if(!lejos){p.push([lamina(LARGO,.08,-Math.PI/2),'#e8eaee',-.87,1.5]);for(const k of [-.4,0,.4])p.push([lamina(.08,.5,-Math.PI/2),'#e8eaee',-.87,1.25,k*LARGO])} // barandal
  p.push([lamina(LARGO,.4,-Math.PI/2),asiento,-.87,.6],[bloque(.25,muro,LARGO),tipo<2?'#1d222c':'#4a515e',6.9,muro/2]);
  if(tipo<2){p.push([lamina(.45,7.4,-Math.PI/2),'#2b3138',6.75,3.7]);if(!lejos)p.push([lamina(.14,3,-Math.PI/2),'#2b3138',5.6,6.1,-LARGO/2+.3])} // columnas del techo
  else for(const k of [-.3,.3])p.push([lamina(.12,2,-Math.PI/2),'#e8eaee',6.9,muro+1,k*LARGO],[lamina(1.3,.7,-Math.PI/2),ASIENTOS[(tipo+(k>0))%4],6.9,muro+1.6,k*LARGO+.7]); // astas
  return unir(p);
}
let grupo=0,ultimo=-99;
for(let i=0;i<N;i+=5){if(!(i<60||i>N-40||(vc[i]<55&&i%10<5)||(i%420)<30))continue;
  const k=vc[i]<50&&off[i]>0?-1:1,d=dir(i),rot=Math.atan2(d.x,d.z),base=o=>pts[i].clone().addScaledVector(lat[i],k*o);
  if(![17,20,23,25].every(o=>libre(base(o)))||puente(i)>.5)continue;zonas.push(base(20));
  if(i-ultimo>15)grupo++;ultimo=i;
  const tipo=i<60||i>N-40?0:vc[i]<55?3:1+grupo%2;
  const fuera_=k*Math.sign(lat[i].x*d.z-lat[i].z*d.x)<0,c=base(19.05),piso=relieve(c.x,c.z),ry=rot+(fuera_?Math.PI:0);
  const p0=base(16.5);TRAMOS_GRADA[tipo].push({x:p0.x,y:piso-relieve(p0.x,p0.z),z:p0.z,ry});
  for(let f=0;f<4;f++)for(let q=0;q<4;q++){
    if(azar()<(Math.sin(i*1.7+f*2.3+(q>>1)*3.1)>.75?.7:.06))continue; // huecos en grupos, no salteados
    const g=base(16.5+f*1.7+(azar()-.5)*.2).addScaledVector(d,(q-1.5)*paso*1.22+(azar()-.5)*.25);
    gente.push({x:g.x,y:1+f*.8+piso,z:g.z,i,ry:rot+(k>0?-Math.PI/2:Math.PI/2),a:.82+azar()*.32,de:azar()*6})}
  if(tipo<2){const t=base(20.2);TECHO.push({x:t.x,y:7.3,z:t.z,ry:rot,rz:k*.09,c:(TEMA.bandera||['#e1261c','#f2f4f3'])[(zonas.length/3|0)%(TEMA.bandera?3:2)]});
    if(tipo===1)TECHO.push({x:base(17.4).x,y:6.7,z:base(17.4).z,ry:rot,rz:-k*.18,sx:.35,c:ASIENTOS[1]})}
  if(zonas.length%14===7){const t=base(23.2);PANTALLAS.push({x:t.x,y:9.6,z:t.z,ry:ry})}
}
TRAMOS_GRADA.forEach((lista,tipo)=>{if(!lista.length)return;for(const m of sembrar(tramoGrada(tipo),mGrada,lista,220)){const g=tramoGrada(tipo,true);g.boundingSphere=m.geometry.boundingSphere;m.userData.lejos=[m.geometry,g];m.userData.corte=[30,-1e9];m.userData.sinSombra=true}});
sembrar(bloque(8.4,.2,LARGO),mat('#ffffff'),TECHO,220);
if(PANTALLAS.length)sembrar(unir([[bloque(.3,3.2,5.4),'#15181c'],[bloque(.05,2.7,4.9),'#2563eb',-.18],[bloque(.05,.8,4.9),'#d60f1f',-.2,-.7],[bloque(.05,.5,3),'#ffffff',-.2,.5],[bloque(.2,3,.3),'#2b3138',0,-3]]),conColor(),PANTALLAS,250);
// orden revuelto: al dibujar menos público se aclara parejo y no desaparece una grada entera
for(let i=gente.length-1;i>0;i--){const j=(i*7919+13)%(i+1);[gente[i],gente[j]]=[gente[j],gente[i]]}
// ---- público: una imagen pintada por fila (4 filas en una sola pieza por tramo de grada), como se ve por televisión
const imgPublico=lienzo(1024,512,(k,w,h)=>{
  let n=7;const r=()=>(n=(n*16807)%2147483647)/2147483647,de=l=>l[(r()*l.length)|0],ovalo=(x,y,a,b,c)=>{k.fillStyle=c;k.beginPath();k.ellipse(x,y,a,b,0,0,7);k.fill()};
  k.clearRect(0,0,w,h);
  for(let f=0;f<4;f++){const piso=h-f*128;
    k.fillStyle='#232936';k.fillRect(58,piso-58,w-58,58); // sombra entre personas: sin huecos que parpadeen
    for(const[alto,paso_]of[[62,27],[34,25]])for(let x=70+r()*8;x<w-8;x+=paso_*(.8+r()*.4)){
      const y=piso-alto+(r()-.5)*14,ropa=de(ROPA);
      ovalo(x,y+24,13,24,ropa);ovalo(x,y-6,8.5,10,de(PIEL));ovalo(x,y-12,9,6,de(['#2a1e18','#4a3a32','#e9e9e9','#c8102e','#15181c']));
      if(r()<.07){k.strokeStyle=ropa;k.lineWidth=6;k.lineCap='round';k.beginPath();k.moveTo(x-9,y+10);k.lineTo(x-16,y-22);k.moveTo(x+9,y+10);k.lineTo(x+16,y-22);k.stroke()}
      if(r()<.025){k.fillStyle=de(ROPA);k.fillRect(x+6,y-30,30,18)}}}
  k.globalCompositeOperation='source-atop';k.fillStyle='#262c3c66';k.fillRect(0,0,w,h);k.globalCompositeOperation='source-over'; // tonos apagados, como por televisión
},1,1,4);
if(imgPublico){imgPublico.anisotropy=8;
  const filas=[0,1,2,3].map(f=>{const g=lamina(LARGO,1.25,-Math.PI/2),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,(f+uv.getY(i))/4);
    g.translate(f*1.7+.12,1+f*.8+.66,0);const q=g.toNonIndexed();return q});
  const g=new THREE.BufferGeometry();for(const[nom,k]of[['position',3],['uv',2]])g.setAttribute(nom,new THREE.Float32BufferAttribute(filas.flatMap(q=>[...q.attributes[nom].array]),k));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(Array(g.attributes.position.count).fill([0,1,0]).flat(),3));
  const m=new THREE.MeshLambertMaterial({map:imgPublico,alphaTest:.4});
  for(const o of sembrar(g,m,TRAMOS_GRADA.flat(),220))o.userData.sinSombra=true;
}
for(let i=0;i<gente.length*2;i++)azar(); // mismo sorteo que antes: árboles y objetos no cambian de lugar
// destellos de cámaras, solo de noche
const geoDestello=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(12*3),3));
const destellos=new THREE.Points(geoDestello,new THREE.PointsMaterial({color:'#ffffff',size:.45,fog:false}));destellos.frustumCulled=false;destellos.visible=false;S.add(destellos);
const CONF=260,confeti=inst(new THREE.PlaneGeometry(.22,.14),CONF,new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.DoubleSide}));
for(let n=0;n<CONF;n++)confeti.setColorAt(n,new THREE.Color(ROPA[n%7]));confeti.visible=false;
// un rebase, la salida o la meta levantan a la gente un momento
let euforia=0,turnoGente=0,faseGente='';window.animaPublico=()=>{euforia=performance.now()+2500};
function publico(t){
  confeti.visible=fase==='fin';
  if(confeti.visible){for(let n=0;n<CONF;n++){const k=n*12.9898;dum.scale.set(1,1,1);dum.position.set(yo.p.x+Math.sin(k)*14,sube(yo)+11-((t*.0016+n*.137)%11),yo.p.z+Math.cos(k*1.7)*14);dum.rotation.set(t*.004+n,t*.003+n,0);dum.updateMatrix();confeti.setMatrixAt(n,dum.matrix)}confeti.instanceMatrix.needsUpdate=true;dum.rotation.set(0,0,0)}
  if(fase!==faseGente){if(fase==='fin'||fase==='carrera'&&faseGente==='luces')window.animaPublico();faseGente=fase}
  if(imgPublico)imgPublico.offset.y=performance.now()<euforia?-Math.abs(Math.sin(t*.012))*.018:0;
  destellos.visible=window.tiempo?.hora==='noche'&&gente.length>0;
  if(destellos.visible&&++turnoGente%6===0){const cerca=gente.filter(g=>Math.abs(g.i-yo.i)<60),p=geoDestello.attributes.position;
    for(let n=0;n<p.count;n++){const g=cerca.length&&Math.random()<.5?cerca[(Math.random()*cerca.length)|0]:null;p.setXYZ(n,g?g.x:0,g?g.y+.9:-50,g?g.z:0)}p.needsUpdate=true}
}
// ---- letreros de frenada, boxes, pantallas y puentes ----
// una curva fuerte: el punto más lento, si es lenta o si hay que perder mucha velocidad para tomarla
const fuertes=[],largoEn=m=>Math.round(m/paso);
for(let i=0;i<N;i++){
  if(!(vc[i]<=vc[(i+N-1)%N]&&vc[i]<vc[(i+1)%N]))continue;
  let antes=0;for(let k=1;k<=largoEn(220);k++)antes=Math.max(antes,vc[(i+N-k)%N]);
  if(antes-vc[i]<12||!(vc[i]<62||antes-vc[i]>20))continue;
  let e=i;for(let k=0;k<largoEn(120)&&vc[(e+N-1)%N]<=vc[i]+2;k++)e=(e+N-1)%N; // donde empieza el giro
  if(!fuertes.some(f=>Math.min((e-f+N)%N,(f-e+N)%N)<largoEn(180)))fuertes.push(e);
}
const patas=[];
for(const d of [150,100,50]){const mt=pintado(lienzo(64,64,(k,w,h)=>letrero(k,0,0,w,h,[String(d),'#f4f4f4','#15181c']),1,1,2),'#f4f4f4'),lista=[];
  for(const i of fuertes){const j=(i+N-largoEn(d))%N,p=pts[j].clone().addScaledVector(lat[j],fuera(i)*11.6);if(separacion(p.x,p.z)<11)continue;
    const e={x:p.x,z:p.z,i:j,ry:Math.atan2(dir(j).x,dir(j).z)+Math.PI};lista.push({...e,y:1.45});patas.push({...e,y:.45})}
  sembrar(new THREE.BoxGeometry(1.7,1.3,.1),mt,lista);
}
sembrar(new THREE.BoxGeometry(.1,.9,.1),mat('#555b66'),patas);
const garajes=[],puertas=[];
for(let i=N-42;i<N+42;i+=6){const j=i%N,d=dir(j),rot=Math.atan2(d.x,d.z),c=pts[j].clone().addScaledVector(lat[j],-21),f=pts[j].clone().addScaledVector(lat[j],-17.9);
  if(separacion(c.x,c.z)<19)continue;zonas.push(c);garajes.push({x:c.x,y:2.2,z:c.z,ry:rot});puertas.push({x:f.x,y:1.3,z:f.z,ry:rot,c:MARCAS[(i/6|0)%6][1]})}
sembrar(new THREE.BoxGeometry(6,4.4,6*paso),mat('#c5cbd4'),garajes);
sembrar(new THREE.BoxGeometry(6.1,.9,5.4*paso),mat('#26324a'),garajes.map(e=>({...e,y:3.5})));sembrar(new THREE.BoxGeometry(6.8,.35,6*paso),mat(TEMA.bandera?TEMA.bandera.find(c=>c!=='#ffffff'&&c!=='#f4f5f0'):'#c8261f'),garajes.map(e=>({...e,y:4.6})));sembrar(new THREE.BoxGeometry(.3,2.6,4.6*paso),mat('#ffffff'),puertas);
const pantalla=pintado(lienzo(256,128,(k,w,h)=>{letrero(k,0,0,w,h*.65,['VÉRTICE X','#ffffff','#D50F1F']);letrero(k,0,h*.65,w,h*.35,['EN VIVO','#D50F1F','#ffffff'])},1,1,2),'#15181c');
for(const i of [Math.round(N*.25),Math.round(N*.68)]){const p=pts[i].clone().addScaledVector(lat[i],-fuera(i)*22);if(separacion(p.x,p.z)<18)continue;zonas.push(p);
  const g=new THREE.Group();g.position.copy(p).setY(relieve(p.x,p.z));g.rotation.y=Math.atan2(pts[i].x-p.x,pts[i].z-p.z);S.add(g);box(10,5,.4,'#2b3138',0,7,0,g);malla(new THREE.PlaneGeometry(9.4,4.4),new THREE.MeshBasicMaterial({color:'#ffffff',map:pantalla.map}),0,7,.22,g);for(const x of [-3,3])box(.4,4.6,.4,'#555b66',x,2.3,0,g)}
for(const [i,m] of [[Math.round(N*.42),0],[Math.round(N*.8),3]]){if(puente(i)>.5||[1,-1].some(s=>separacion(pts[i].x+lat[i].x*s*14.6,pts[i].z+lat[i].z*s*14.6)<13.5))continue;
  const g=new THREE.Group(),d=dir(i);g.position.copy(pts[i]).setY(altura(pts[i].x,pts[i].z,i));g.rotation.y=Math.atan2(d.x,d.z);S.add(g);for(const x of [-14.4,14.4])box(.9,7,.9,'#2b3138',x,3.5,0,g);
  box(29.7,2,1,pintado(lienzo(1024,96,(k,w,h)=>{for(let n=0;n<3;n++)letrero(k,n*w/3,0,w/3,h,MARCAS[m])},1,1,2),MARCAS[m][1]),0,7.6,0,g)}
ambientar();
// ---- árboles, arbustos, rocas, montañas y edificios ----
const centro=new THREE.Box3().setFromPoints(pts).getCenter(new THREE.Vector3()),radio=new THREE.Box3().setFromPoints(pts).getSize(new THREE.Vector3()).length()/2;
const libreDe=(x,z)=>zonas.every(q=>(q.x-x)**2+(q.z-z)**2>90);
const arbustos=[],rocas=[],VERDES=TEMA.verdes||[['#1f5b2c','#27682f','#2f7436'],['#4c8f36','#5da03c','#77ad3f'],['#2d6b3a','#3d7d3f','#57883b']];
function buscar(cerca,lejos){const i=(azar()*N)|0,s=azar()<.5?-1:1,o=cerca+azar()*(lejos-cerca),x=pts[i].x+lat[i].x*s*o+(azar()-.5)*8,z=pts[i].z+lat[i].z*s*o+(azar()-.5)*8;
  return separacion(x,z)>cerca-1&&libreDe(x,z)?{x,z}:null}
// ---- vegetación: cada planta es una sola pieza (tronco, copa y sombra pintada) ----
// Los grises son los tonos de la copa (se tiñen con el color de cada planta); las partes "fijas" no se tiñen.
const ALTO='#ffffff',MEDIO='#cdcdcd',BAJO='#9a9a9a',TRONCO='#6b4a2f';
const bola=new THREE.IcosahedronGeometry(1,0),gema=new THREE.OctahedronGeometry(1,0);
const palo=(lados,alto,grueso)=>[new THREE.CylinderGeometry(grueso*.65,grueso,alto,lados,1,true),TRONCO,0,alto/2,0,1,1,1,1];
const sombraColor='#'+new THREE.Color(TEMA.pasto[0]).multiplyScalar(.6).getHexString();
const sombra=r=>[new THREE.CircleGeometry(r,7).rotateX(-Math.PI/2),sombraColor,r*.25,.09,r*.2,1,1,1,1];
const cono=(r,h,lados)=>new THREE.ConeGeometry(r,h,lados,1,true);
// lejos: dos láminas cruzadas con la silueta
function cruz(puntos,color=MEDIO){const forma=new THREE.ShapeGeometry(new THREE.Shape(puntos.map(([x,y])=>new THREE.Vector2(x,y))));
  return[[forma,color],[forma.clone().rotateY(Math.PI/2),color]]}
const rombo=(w,abajo,arriba)=>[[0,abajo],[w,(abajo+arriba)/2],[0,arriba],[-w,(abajo+arriba)/2]];
// copa redonda hecha de varias masas: [x, y, z, ancho, alto]
function frondosa(tronco,masas,silueta){
  return[unirPlanta([palo(4,...tronco),...masas.map(([x,y,z,w,h],i)=>[i?gema:bola,i===0?MEDIO:i===1?ALTO:BAJO,x,y,z,w,h,w]),sombra(masas[0][3]*1.15)]),
    unirPlanta([palo(3,...tronco),[gema,MEDIO,masas[0][0],masas[0][1],masas[0][2],masas[0][3]*1.3,masas[0][4]*1.3,masas[0][3]*1.3],sombra(masas[0][3]*1.15)]),
    unirPlanta(cruz(silueta))];
}
const ESPECIES={
  pino:[unirPlanta([palo(4,2,.36),[cono(2.3,3.4,5),BAJO,0,3.2],[cono(1.85,3,5),MEDIO,0,4.9],[cono(1.3,2.8,5),ALTO,0,6.6],sombra(2.3)]),
    unirPlanta([palo(3,2,.36),[cono(2.2,6.4,4),MEDIO,0,4.9],sombra(2.3)]),unirPlanta([...cruz([[-2.1,1.6],[2.1,1.6],[0,8.1]]),palo(3,1.7,.36)])],
  redondo:frondosa([2.4,.36],[[0,3.8,0,2.1,1.9],[1.1,4.9,.3,1.5,1.4],[-1.2,3.1,-.5,1.5,1.2]],rombo(2.5,1.8,6.4)),
  cipres:[unirPlanta([palo(4,1.6,.28),[new THREE.SphereGeometry(1.1,5,3),MEDIO,0,4.2,0,1,3,1],[gema,ALTO,0,6.3,0,.7,1.6,.7],sombra(1.2)]),
    unirPlanta([palo(3,1.6,.28),[gema,MEDIO,0,4.4,0,1.2,3.3,1.2],sombra(1.2)]),unirPlanta(cruz(rombo(1.2,1,7.7)))],
  paraguas:frondosa([4.8,.3],[[0,5.4,0,3,1],[1.7,5.9,.4,1.9,.8],[-1.7,5.2,-.5,1.9,.7]],rombo(3.6,4.4,6.6)),
  roble:frondosa([2.3,.55],[[0,4.3,0,2.4,1.9],[1.9,3.5,.2,1.8,1.4],[-1.9,3.6,-.2,1.8,1.4]],rombo(3.7,2.2,6.4)),
  alamo:frondosa([2,.26],[[0,5.2,0,1.3,3.4],[.3,7.4,0,.8,1.8],[-.2,3.3,.2,1.1,1.5]],rombo(1.4,1.6,9)),
  sahuaro:[0,1,2].map(n=>unirPlanta([palo(n?3:5,.6,.4),[new THREE.CylinderGeometry(.55,.62,6,n?4:6),MEDIO,0,3,0,1,1,1],
    ...(n<2?[[-1.5,3.2],[1.5,4.1]].flatMap(([x,y])=>[[new THREE.BoxGeometry(1.5,.7,.7),BAJO,x*.6,y,0,1,1,1],[new THREE.CylinderGeometry(.4,.42,2.6,n?4:5),ALTO,x,y+1.2,0,1,1,1]]):[])])),
  palmera:(()=>{const hojas=(k,l)=>[...Array(k)].map((_,i)=>{const a=i/k*Math.PI*2,g=new THREE.ConeGeometry(.6,l,3).rotateZ(-Math.PI/2).translate(l/2,0,0).rotateZ(-.3).rotateY(a);return[g,i%2?MEDIO:ALTO,0,6.4,0,1,1,1]});
    return[unirPlanta([palo(5,6.4,.32),...hojas(7,3.2),sombra(1.8)]),unirPlanta([palo(3,6.4,.32),...hojas(4,3.2),sombra(1.8)]),unirPlanta(cruz([[-2.8,5.2],[0,7.4],[2.8,5.2],[0,6]]))]})(),
  cerezo:frondosa([2.6,.38],[[0,4.4,0,2,1.2],[1.7,3.8,.3,1.7,1],[-1.7,3.5,-.3,1.7,1]],rombo(3.3,2.4,5.8))};
// árboles típicos de cada país: otra especie y color
const italia=n=>n%2?['paraguas','#4a7a32']:['cipres','#2c5e2e'],inglaterra=n=>['roble',['#56873a','#679440','#77a648'][n%3]],alemania=()=>['pino','#225640'],
  francia=n=>['alamo',n%2?'#9dbd45':'#e2ae3b'],japon=n=>['cerezo',['#f7b6cf','#ef8fb4','#fbd0df'][n%3]],
  sahuaro=n=>['sahuaro',['#3f7a3f','#4d8a48'][n%2]],palmera=n=>['palmera',['#2f8a3a','#3fa046'][n%2]],sierraMex=()=>['pino','#35603a'],nevados=n=>['pino',['#e8f3f8','#c3d9e2','#d6e8ee'][n%3]];
const PAIS={'Fiordos de Noruega':nevados,'Luces de Singapur':palmera,'Arenas de Egipto':palmera,'Desierto de Sonora':sahuaro,'Barrancas del Cobre':sierraMex,'Bahía de Río':palmera,'Cumbres Alpinas':alemania,'Parque de Lombardía':italia,'Colinas de Emilia':italia,'Llanos de Northampton':inglaterra,'Colinas de Kent':inglaterra,'Montes de Eifel':alemania,'Bosque de Baden':alemania,'Llanuras del Sarthe':francia,'Costa de Provenza':francia,'Ocho de Mie':japon,'Faldas del Fuji':japon}[nombrePista()];
const FLORES={'Fiordos de Noruega':['#ffffff','#cfe6f5'],'Luces de Singapur':['#ff5c7a','#c76bd9'],'Arenas de Egipto':['#f2c230','#2a8f8a'],'Desierto de Sonora':['#ffb000','#e8548a'],'Barrancas del Cobre':['#f2c230','#e2574c'],'Bahía de Río':['#ff5c7a','#ffd60a'],'Cumbres Alpinas':['#f4f4f4','#e2574c'],'Parque de Lombardía':['#e8d44a','#d9481f'],'Colinas de Emilia':['#e8d44a','#d9481f'],'Llanos de Northampton':['#f4f4f4','#7c5fd1'],'Colinas de Kent':['#f4f4f4','#7c5fd1'],'Montes de Eifel':['#e2574c','#f2c230'],'Bosque de Baden':['#e2574c','#f2c230'],'Llanuras del Sarthe':['#8d6cc9','#a98fdc'],'Costa de Provenza':['#8d6cc9','#a98fdc'],'Ocho de Mie':['#ef6fa5','#ffffff'],'Faldas del Fuji':['#ef6fa5','#ffffff']}[nombrePista()]||['#f4f4f4','#f2c230'];
const claro=c=>new THREE.Color(c).multiplyScalar(1.12).getStyle(); // los tonos bajos oscurecen: se compensa
// bosques: grupos de árboles de una misma especie, con claros entre ellos
const BOSQUE=pista===2||['Bosque de Baden','Montes de Eifel','Cumbres Alpinas','Fiordos de Noruega'].includes(nombrePista());
const QUEDA=BOSQUE?.95:.85,DIVIDIDA=BOSQUE?.9/.95:.7/.85; // parte que se planta, y de esa la que queda con pantalla dividida
// cuadrícula para que dos árboles nunca queden encimados, aunque sean de grupos distintos
const celdas=new Map(),SEP=BOSQUE?3.6:5;
function apretado(x,z){const i=Math.floor(x/SEP),j=Math.floor(z/SEP);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const q of celdas.get(a+','+b)||[])if((q.x-x)**2+(q.z-z)**2<SEP*SEP)return true;return false}
function anota(x,z){const k=Math.floor(x/SEP)+','+Math.floor(z/SEP);if(!celdas.has(k))celdas.set(k,[]);celdas.get(k).push({x,z})}
const arboles={},meta_=Math.round(TEMA.cuantos*.62*QUEDA*(TEMA.especie==='sahuaro'?.85:1));let puestos=0;
for(let intento=0;intento<meta_*8&&puestos<meta_;intento++){
  const centroB=buscar(21,intento%3?85:42);if(!centroB)continue;
  const r=azar(),tipo=r<TEMA.arboles[0]?0:r<TEMA.arboles[0]+TEMA.arboles[1]?1:2,propio=PAIS&&(TEMA.especie||intento%3===0||nombrePista()==='Fiordos de Noruega'), // en Noruega todo nevado
    cuantos=2+((azar()*6)|0),radioB=6+cuantos*1.8,en=[];
  for(let k=0;k<cuantos*2&&en.length<cuantos&&puestos<meta_;k++){
    const a=azar()*Math.PI*2,d=Math.sqrt(azar())*radioB,x=centroB.x+Math.cos(a)*d,z=centroB.z+Math.sin(a)*d;
    if(separacion(x,z)<19||!libreDe(x,z)||apretado(x,z))continue;anota(x,z);
    const e=(.65+azar()*.75)*(1.1-.3*d/radioB); // los del centro, más altos
    const[especie,c]=propio?PAIS(puestos):[['pino','redondo','cipres'][tipo],VERDES[tipo][(azar()*3)|0]];
    const t=especie==='sahuaro'?e*.68:e; // cactus a escala del auto
    (arboles[especie]||(arboles[especie]=[])).push({x,y:0,z,sx:t,sy:t,sz:t,c:claro(c),ry:azar()*6});en.push({x,z});puestos++}
}
// arbustos en grupos: tres matas juntas, algunas con flores
for(let n=0;n<Math.round(420*QUEDA);n++){const p=buscar(16,34);if(!p)continue;const e=.55+azar()*.8;
  if(n%8)arbustos.push({x:p.x,y:0,z:p.z,sx:e,sy:e,sz:e,ry:azar()*6,c:nombrePista()==='Fiordos de Noruega'?'#d5e6ee':nombrePista()==='Arenas de Egipto'?'#b5a15a':claro(VERDES[1][n%3]),flor:n%3===0?n%2:-1});else rocas.push({x:p.x,y:.25*e,z:p.z,sx:e,sy:e*.6,sz:e*1.2,ry:azar()*6,c:'#8a8f96'})}
const hoja=()=>mat('#ffffff'),detalles=[];
const NIVELES=[[55,95],[-1e9,50]]; // metros para pasar a simple y a imagen (normal; con 3 o 4 pantallas)
// imagen de una planta, pintada a partir de su modelo: la mitad izquierda es la copa (se tiñe) y la derecha lo fijo (tronco)
function imagenPlanta(geo){
  const p=geo.attributes.position.array,n=geo.attributes.normal.array,c=geo.attributes.color.array,fijo=geo.attributes.fijo.array;
  let ancho=.1,alto=.1;for(let i=0;i<p.length;i+=3){if(p[i+1]<.2)continue;ancho=Math.max(ancho,Math.abs(p[i]));alto=Math.max(alto,p[i+1])}
  const tris=[];for(let i=0;i<p.length;i+=9)if(Math.max(p[i+1],p[i+4],p[i+7])>=.2)tris.push(i); // sin la sombra del piso
  tris.sort((a,b)=>p[a+2]+p[a+5]+p[a+8]-p[b+2]-p[b+5]-p[b+8]); // primero lo de atrás
  const tx=lienzo(256,256,k=>{k.clearRect(0,0,256,256);k.lineJoin='round';k.lineWidth=1.2;
    for(const i of tris){const v=i/3,luz=.55+.3*Math.max(0,n[i]*.35+n[i+1]*.55+n[i+2]*.75),color='rgb('+[0,1,2].map(j=>Math.round(c[i+j]*luz*255))+')',lado=fijo[v]>.5?128:0;
      k.fillStyle=k.strokeStyle=color;k.beginPath();for(let j=0;j<9;j+=3)k[j?'lineTo':'moveTo'](lado+64+p[i+j]/ancho*62,254-p[i+j+1]/alto*252);k.closePath();k.fill();k.stroke()}
    k.fillStyle='#ffffff';k.beginPath();k.arc(251,5,5,0,7);k.fill()}); // círculo blanco para la sombra, fuera del rectángulo del tronco
  if(!tx)return null;
  // dos rectángulos: el tronco atrás y la copa un poco adelante
  const pos=[],uv=[],fj=[];for(const[lado,z]of[[1,0],[0,.06]])for(const[u,v]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]].map(([u,v])=>[lado?.1+u*.8:u,v])){pos.push((u-.5)*2*ancho*64/62,v*alto*256/252-alto*2/252,z);uv.push((lado+u)*.5,v);fj.push(lado)}
  const tinte=new Array(pos.length).fill(1);
  // su sombra en el piso: un rectángulo con un círculo (2 triángulos en vez de 7)
  let piso=-1;for(let i=0;i<p.length;i+=3)if(p[i+1]<.2)piso=i;
  if(piso>=0)for(const[u,v]of[[0,0],[1,1],[1,0],[0,0],[0,1],[1,1]]){pos.push((u-.5)*ancho*1.1,.09,(v-.5)*ancho*1.1);tinte.push(c[piso],c[piso+1],c[piso+2]);uv.push((246+u*10)/256,1-(10-v*10)/256);fj.push(1)}
  const g=new THREE.BufferGeometry(),unos=a=>new Array(pos.length/3).fill(a).flat();
  for(const[nom,a,k]of[['position',pos,3],['normal',unos([0,1,0]),3],['color',tinte,3],['uv',uv,2],['fijo',fj,1]])g.setAttribute(nom,new THREE.Float32BufferAttribute(a,k));
  const m=new THREE.MeshLambertMaterial({vertexColors:true,map:tx,alphaTest:.45});
  m.onBeforeCompile=s=>{mPlanta().onBeforeCompile(s);
    // cada cámara la ve de frente (también en pantalla dividida): gira sobre su pie, sin acostarse
    s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`mat4 sitio=modelMatrix*instanceMatrix;vec3 pie=sitio[3].xyz;vec3 ojo=-viewMatrix[3].xyz*mat3(viewMatrix);vec2 ve=normalize(ojo.xz-pie.xz); // este material no recibe cameraPosition
vec3 mundo=pie+vec3(ve.y,0.,-ve.x)*position.x*length(sitio[0].xyz)+vec3(0.,position.y*length(sitio[1].xyz),0.)+vec3(ve.x,0.,ve.y)*position.z;
vec4 mvPosition=viewMatrix*vec4(mundo,1.);gl_Position=projectionMatrix*mvPosition;`)};
  return{g,m};
}
// se revuelven para que al quitar los últimos se aclare parejo y no un solo rincón
const revuelto=lista=>lista.map(e=>[Math.abs(Math.sin(e.x*12.9898+e.z*78.233)*43758.5)%1,e]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
function aclarable(mallas){for(const m of mallas){m.userData.n=m.count;m.userData.queda=DIVIDIDA}return mallas}
function plantar(niveles,lista,material,zona){
  return sembrar(niveles[0],material,lista,zona).map(m=>{const g=niveles.map(q=>{const c=q.clone();c.boundingSphere=m.geometry.boundingSphere;return c});m.geometry=g[0];m.userData.lejos=g;m.userData.corte=NIVELES;m.userData.sinSombra=true;return m});
}
const mFrondosa=mPlanta(THREE.FrontSide),mAguja=mPlanta(THREE.DoubleSide);
// pegados a la carretera: el modelo 3D de siempre; más separados: su imagen, que mira a cada cámara
const CERCA=30; // metros desde el centro de la pista
for(const[especie,lista]of Object.entries(arboles)){
  const foto=imagenPlanta(ESPECIES[especie][0]),mt=especie==='pino'?mAguja:mFrondosa,pegado=a=>!foto||separacion(a.x,a.z)<CERCA;
  const mallas=aclarable(plantar(foto?[ESPECIES[especie][0],ESPECIES[especie][1],foto.g]:ESPECIES[especie],revuelto(lista.filter(pegado)),mt,170));
  if(!foto)continue;
  for(const m of mallas)m.userData.materiales=[mt,mt,foto.m];
  // la imagen casi no pesa: zonas más grandes para sumar menos llamadas de dibujo
  for(const m of aclarable(plantar([foto.g,foto.g,foto.g],revuelto(lista.filter(a=>!pegado(a))),foto.m,340))){m.material=foto.m;m.userData.materiales=[foto.m,foto.m,foto.m]}
}
{const mata=(color)=>{const flores=color?[[-.5,.75,.5],[.55,.65,.2],[.05,.95,-.3],[.3,.6,.65]].map(([x,y,z])=>[new THREE.TetrahedronGeometry(.17),color,x,y,z,1,1,1,1]):[];
    return[unirPlanta([[gema,MEDIO,0,.35,0,.95,.75,.95],[gema,ALTO,.75,.3,.2,.7,.6,.7],[gema,BAJO,-.7,.22,-.25,.7,.5,.7],...flores]),
      unirPlanta([[gema,MEDIO,0,.3,0,1.4,.7,1.1]]),unirPlanta([[gema,MEDIO,0,.3,0,1.4,.7,1.1]])]};
  for(const f of [-1,0,1]){const lista=arbustos.filter(a=>a.flor===f);if(lista.length)detalles.push(...aclarable(plantar(mata(f<0?null:FLORES[f]),revuelto(lista),mFrondosa,170)))}}
detalles.push(...sembrar(new THREE.DodecahedronGeometry(.8,0),hoja(),rocas));
const montes=[];for(let n=0;n<26;n++){const a=n/26*Math.PI*2+azar()*.2,r=520+azar()*110,h=40+azar()*(pista===2?90:55);montes.push({x:Math.cos(a)*r,y:h/2-4,z:Math.sin(a)*r,sx:90+azar()*80,sy:h,sz:90+azar()*80,ry:azar()*3})}
const sierra=inst(new THREE.ConeGeometry(1,1,7),montes.length,mat(TEMA.monte));
montes.forEach((e,n)=>{dum.position.set(e.x,e.y,e.z);dum.rotation.set(0,e.ry,0);dum.scale.set(e.sx,e.sy,e.sz);dum.updateMatrix();sierra.setMatrixAt(n,dum.matrix)});
horizonte();
const edificios=[];for(let n=0;n<TEMA.edificios*3&&edificios.length<TEMA.edificios;n++){const a=azar()*Math.PI*2,r=radio*(.35+azar()*.9),x=centro.x+Math.cos(a)*r,z=centro.z+Math.sin(a)*r;
  if(separacion(x,z)<40)continue;const h=pista===3?5+azar()*3:8+azar()*26,w=pista===3?16+azar()*8:6+azar()*7;edificios.push({x,y:h/2,z,sx:w,sy:h,sz:6+azar()*8,ry:azar()*.5,c:['#d8cfc2','#b9c4d1','#d99a7c','#c9ced6','#8fa3b8'][(azar()*5)|0]})}
sembrar(new THREE.BoxGeometry(1,1,1),pintado(lienzo(64,64,(k,w,h)=>{k.fillStyle='#ffffff';k.fillRect(0,0,w,h);for(let x=4;x<w;x+=16)for(let y=6;y<h;y+=14){k.fillStyle='#8a8f99';k.fillRect(x-1,y-1,10,11);k.fillStyle=al()<.25?'#8fa9c9':'#46566e';k.fillRect(x,y,8,8);k.fillStyle='#ffffff55';k.fillRect(x,y,3,8)}const s=k.createLinearGradient(0,0,0,h);s.addColorStop(0,'#00000000');s.addColorStop(1,'#00000038');k.fillStyle=s;k.fillRect(0,0,w,h)},pista===3?3:2,pista===3?1:3),'#ffffff'),edificios);
for(const o of [confeti,...detalles])o.userData.sinSombra=true;
const densa=Math.min(2,window.devicePixelRatio||1);$('map').width=$('map').height=180*densa;
{const css=document.createElement('style');css.textContent='#map,#map2{width:180px;height:180px;background:#15181cd9;border-radius:18px}';document.head.append(css)}
const mc=$('map').getContext('2d');mc.scale(densa,densa);
// segundo mapa, solo para dos jugadores: cada quien tiene el suyo
const mapa2=$('map').cloneNode();mapa2.id='map2';$('map').after(mapa2);
const mc2=mapa2.getContext('2d');mc2.scale(densa,densa);
const caja=new THREE.Box3().setFromPoints(pts),esc=150/Math.max(caja.max.x-caja.min.x,caja.max.z-caja.min.z),
  mx=p=>[90-(p.x-(caja.min.x+caja.max.x)/2)*esc,90-(p.z-(caja.min.z+caja.max.z)/2)*esc];
// la pista y la meta se dibujan una sola vez
const fondo=document.createElement('canvas');fondo.width=fondo.height=180*densa;
{const c=fondo.getContext('2d');c.scale(densa,densa);c.lineJoin='round';
  c.beginPath();pts.forEach((p,j)=>c[j?'lineTo':'moveTo'](...mx(p)));c.closePath();
  for(const[color,ancho]of[['#000',10],['#8b93a1',6]]){c.strokeStyle=color;c.lineWidth=ancho;c.stroke()}
  const[x,y]=mx(pts[0]),d=dir(0);c.strokeStyle='#ffd60a';c.lineWidth=4;c.beginPath();c.moveTo(x-d.z*9,y+d.x*9);c.lineTo(x+d.z*9,y-d.x*9);c.stroke()}
// un rival está por alcanzarte: viene detrás, en pista y a menos de un segundo (mínimo 12 m)
const porAlcanzar=(o,yo)=>{const m=(prog(yo)-prog(o))*paso;return o.fin===null&&yo.fin===null&&m>0&&m<Math.max(12,yo.v)};
function mapa(){
  const dos=nJug===2&&$('map').style.display!=='none';
  mapa2.style.display=dos?'block':'none';
  if(nJug===2){pinta(mc,[0]);pinta(mc2,[1])}else pinta(mc,J.slice(0,nJug).map(p=>p.i));
}
// mios: los jugadores que llevan flecha en ese mapa
function pinta(mc,mios_){
  mc.clearRect(0,0,180,180);mc.drawImage(fondo,0,0,180,180);
  const mios=mios_.map(i=>J[i].a),enPista=autos.filter(a=>!a.ausente),parpadeo=performance.now()%400<200;
  const lider=enPista.reduce((l,a)=>!l||(a.fin??1e9)<(l.fin??1e9)||a.fin===l.fin&&prog(a)>prog(l)?a:l,null);
  const circulo=(x,y,r,color,borde,ancho)=>{mc.beginPath();mc.arc(x,y,r,0,7);if(color){mc.fillStyle=color;mc.fill()}mc.strokeStyle=borde;mc.lineWidth=ancho;mc.stroke()};
  const numero=(x,y,i,color)=>{circulo(x,y,6.5,color,'#fff',1);mc.fillStyle='#fff';mc.font='bold 10px system-ui';mc.textAlign='center';mc.textBaseline='middle';mc.fillText(i+1,x,y+.5)};
  for(const a of enPista)if(!mios.includes(a)){const[x,y]=mx(a.p),j=autos.indexOf(a);if(j<nJug)numero(x,y,j,COLORES[j]);else if(a.colorLinea)circulo(x,y,5.5,a.colorLinea,'#fff',1.6);else circulo(x,y,4,a.color,'#000',1);
    if(parpadeo&&mios.some(yo=>porAlcanzar(a,yo)))circulo(x,y,8,null,'#ff3b30',3)}
  mios.forEach((a,k)=>{if(a.ausente)return;const i=mios_[k],[x,y]=mx(a.p);
    mc.save();mc.translate(x,y);mc.rotate(-a.h);
    mc.beginPath();mc.moveTo(0,-13);mc.lineTo(10,9);mc.lineTo(0,5);mc.lineTo(-10,9);mc.closePath();
    mc.fillStyle=nJug>1?COLORES[i]:a.color;mc.strokeStyle='#fff';mc.lineWidth=2.5;mc.lineJoin='round';mc.fill();mc.stroke();mc.restore();
    if(nJug>1)numero(x,y,i,'#000')});
  if(lider){const[x,y]=mx(lider.p),t=y-(mios.includes(lider)?15:7);
    mc.beginPath();[[-7,0],[-7,-8],[-3,-4],[0,-10],[3,-4],[7,-8],[7,0]].forEach(([dx,dy],k)=>mc[k?'lineTo':'moveTo'](x+dx,t+dy));mc.closePath();
    mc.fillStyle='#ffd60a';mc.strokeStyle='#000';mc.lineWidth=1;mc.fill();mc.stroke()}
}
let tramo=-1;
function ayudas(yo=autos[0]){
  // la elección del celular manda; si no, la de la computadora (2 completa, 1 solo frenadas, 0 apagada)
  const pi=autos.indexOf(yo),li=pi>=0&&pi<nJug&&conectado(pi)?remotos[pi].li:0,modo=li?[0,2,1,0][li]:+$('linea').value;
  cinta.visible=modo>0;
  if(modo){
    // solo se tocan el tramo que se veía y el que se ve ahora
    const alfaEn=(k,v)=>{colr[k*8+3]=colr[k*8+7]=v;if(!k)colr[N*8+3]=colr[N*8+7]=v};
    if(tramo<0)for(let k=0;k<N;k++)alfaEn(k,0);else for(let n=0;n<=130;n++)alfaEn((tramo+n)%N,0);
    tramo=yo.i;
    for(let n=1;n<=130;n++){
      const k=(yo.i+n)%N,rojo=yo.v>vc[k]+2,amar=!rojo&&yo.v>vc[k]*.86,marca=frenada[k]||frenada[(k+N-1)%N];
      let alfa=Math.min(1,n/5)*Math.min(1,(130-n)/45)*.92;
      if(modo===1&&!rojo&&!amar&&!marca)alfa=0;
      const freno=rojo||marca,r=freno||amar?1:.15,g=freno?.16:amar?.8:.92,b=freno?.16:amar?.02:.38;
      for(let i=k,fin=k?k:N;;i=fin){for(let q=i*8;q<i*8+8;q+=4){colr[q]=r;colr[q+1]=g;colr[q+2]=b;colr[q+3]=alfa}if(i===fin)break}
    }
  }
  gL.attributes.color.needsUpdate=true;
  for(let n=8;n<70;n+=4){const j=(yo.i+n)%N,d=dir(j),e=dir((j+18)%N),giro=wrap(Math.atan2(e.x,e.z)-Math.atan2(d.x,d.z));if(Math.abs(giro)>.45)return'Curva '+(giro<0?'derecha':'izquierda')+(Math.abs(giro)>.9?' cerrada':' media')+' a '+Math.round(n*paso/10)*10+' m'}
  return'';
}
// arco de salida con semáforo y cajones de la parrilla
const arco=new THREE.Group(),d0=dir(0);arco.position.copy(pts[0]).setY(altura(pts[0].x,pts[0].z,0));arco.rotation.y=Math.atan2(d0.x,d0.z);S.add(arco);
for(const x of [-11.44,11.44])box(.7,7.5,.7,'#2b3138',x,3.7,0,arco);box(23.6,1.4,.8,'#15181c',0,7.4,0,arco);box(23.6,.25,.85,'#e1261c',0,8.2,0,arco);
const focos=[-3,-1.5,0,1.5,3].map(x=>malla(new THREE.SphereGeometry(.45,8,6),new THREE.MeshBasicMaterial({color:'#33191a'}),x,7.4,-.55,arco));
[2,3,4,5,6,7].forEach(n=>{const i=N-2-n*4+4,j=(i+N)%N,d=dir(j),p=pts[j].clone().addScaledVector(lado(j),n%2?3:-3),c=box(3,.01,.25,'#f2f4f3',p.x,altura(p.x,p.z,j)+.06,p.z,S);c.rotation.y=Math.atan2(d.x,d.z)});
let giroMenu=2.4;
