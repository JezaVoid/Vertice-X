// Catálogo de autos: el mismo para la computadora y el celular. Las diferencias son solo visuales:
// la física y la caja de choque de la simulación son iguales para todos.
const CATEGORIAS=['▲ Monoplaza','◆ JDM / Drift','■ American Muscle','★ GT / Supercars','● Touring','✚ Rally','▣ Off-Road'];
const PINTURAS=['#e63946','#1d4ed8','#f77f00','#7b2cbf','#06a77d','#eeeeee','#ffd60a','#2b2f36'];
// los rivales 9 y 10 tienen colores propios, que no se ofrecen a los jugadores
const COLOR_RIVAL=[...PINTURAS,'#ff4fa3','#38bdf8'];
const NOMBRE_PINTURA=['Rojo','Azul','Naranja','Morado','Verde','Blanco','Amarillo','Grafito'];
// los huecos (,,) son autos retirados: así los demás conservan su número (récords, fantasmas, reto del día)
const MODELOS=[
  {cat:0,nombre:'Ápex V23'},{cat:0,nombre:'Leyenda 88'},
  {cat:1,nombre:'Tsubame'},{cat:1,nombre:'Kuroki'},
  {cat:2,nombre:'Fiera'},{cat:2,nombre:'Espectro 67'},
  {cat:3,nombre:'Coloso V16'},{cat:3,nombre:'Baviera GT'},
  {cat:4,nombre:'Turismo TC'},{cat:4,nombre:'Cronos 81'},
  {cat:5,nombre:'Glaciar'},{cat:5,nombre:'Colina'},
  // se agregan al final: los números anteriores no cambian (récords, fantasmas y reto del día)
  {cat:3,nombre:'Reliquia'},{cat:3,nombre:'Nocturno'},,{cat:0,nombre:'Zumbido Kart'},
  {cat:1,nombre:'Colibrí'},,{cat:0,nombre:'Saeta'},{cat:5,nombre:'Cóndor'},
  {cat:3,nombre:'Titán'},{cat:3,nombre:'Halcón'},,{cat:3,nombre:'Escorpión'},
  {cat:1,nombre:'Cometa'},{cat:4,nombre:'Lince'},
  {cat:3,nombre:'Furia'},{cat:6,nombre:'Tiburón Baja'},
  {cat:1,nombre:'Kitsune'},,,{cat:3,nombre:'Ocaso 80'},{cat:2,nombre:'Mantarraya'},{cat:5,nombre:'Duna'},
  ,,{cat:3,nombre:'Orca'},{cat:3,nombre:'Avispa'},,
  {cat:4,nombre:'Chispa'},{cat:4,nombre:'Cajón'},{cat:5,nombre:'Burbuja'},{cat:3,nombre:'Trébol'},{cat:3,nombre:'Trueno'},,
  {cat:2,nombre:'Oleaje'},{cat:6,nombre:'Yunque Monte'},{cat:4,nombre:'Prisma R'},{cat:2,nombre:'Centella'},{cat:3,nombre:'Bala'},{cat:1,nombre:'Tizón'},{cat:3,nombre:'Vértex X'}]; // 45 a 50: ver autos-nuevos.js
// autos sin techo: se ve el casco del piloto
const ABIERTOS=new Set([0,1,15,18,45]);
const COMP=['#ff2b2b','#ffd60a','#f5f5f5'];
const phong=(c,brillo=70)=>new THREE.MeshPhongMaterial({color:c,shininess:brillo,specular:'#777777',side:THREE.DoubleSide});
const pieza=(g,m,x,y,z,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const mNegro=phong('#15171b',25),mCarbono=phong('#262a31',50),mRin=phong('#b9c0c9',110),mVisor=phong('#10131a',200),mGuante=phong('#22252b',20),
  mCristal=phong('#1b2a3d',160),mOro=phong('#d9a520',90),mLuz=new THREE.MeshBasicMaterial({color:'#ff2a1f'}),mFaro=new THREE.MeshBasicMaterial({color:'#fff6c8'});
// casco hecho por secciones: cada una es [z, medio ancho, y abajo, y arriba, ancho de arriba]
function casco(sec){
  // cada sección es un hexágono con las esquinas recortadas; las normales compartidas lo redondean
  const aro=x=>{const[z,w,a,b,t=.6]=x,m=(a+b)/2,h=[[-w,a],[w,a],[w,m],[w*t,b],[-w*t,b],[-w,m]],r=[];
    h.forEach((p,k)=>{const q=h[(k+1)%6];r.push([p[0]*.8+q[0]*.2,p[1]*.8+q[1]*.2,z],[p[0]*.2+q[0]*.8,p[1]*.2+q[1]*.8,z])});return r};
  const v=[],ind=[],A=sec.map(aro),L=A[0].length;
  for(const r of A)for(const p of r)v.push(...p);
  for(let i=0;i<sec.length-1;i++)for(let k=0;k<L;k++){const a=i*L+k,b=i*L+(k+1)%L,c=a+L,d=b+L;ind.push(a,c,d,a,d,b)}
  for(const i of [0,sec.length-1]){const o=v.length/3;for(const p of A[i])v.push(...p);for(let k=1;k<L-1;k++)ind.push(o,o+k,o+k+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ind);g.computeVertexNormals();return g;
}
// Caja de 8 marchas con velocidades de un monoplaza rápido (en km/h). La usan el panel y el sonido.
const CAMBIOS=[0,100,135,170,205,240,275,305,345];
function marchaDe(v){const k=v*3.6;let g=1;while(g<8&&k>=CAMBIOS[g])g++;
  return{g,dentro:Math.max(0,Math.min(1,(k-CAMBIOS[g-1])/(CAMBIOS[g]-CAMBIOS[g-1])))}}
// une piezas del mismo material en una sola malla para dibujar menos veces
function lote(){
  const m=new Map(),o=new THREE.Object3D();
  return{pon(geo,mt,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();
      const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(o.matrix);if(!m.has(mt))m.set(mt,[]);m.get(mt).push(g)},
    crea(padre){for(const[mt,gs]of m){const g=new THREE.BufferGeometry();
      for(const k of ['position','normal']){const n=gs.reduce((t,x)=>t+x.attributes[k].array.length,0),a=new Float32Array(n);let d=0;for(const x of gs){a.set(x.attributes[k].array,d);d+=x.attributes[k].array.length}g.setAttribute(k,new THREE.BufferAttribute(a,3))}
      padre.add(new THREE.Mesh(g,mt))}}};
}
const cubito=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
function barra(l,mt,a,b,r=.035){const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),g=new THREE.CylinderGeometry(r,r,d.length(),5);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())));l.pon(g,mt,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)}
// números y patrocinadores ficticios dibujados en un lienzo
function rotulo(texto,w,h,fondo,tinta,padre,x,y,z,rx,ry,rz=0){
  if(!document.createElement)return;
  const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);const k=c.getContext('2d');
  if(fondo){k.fillStyle=fondo;k.fillRect(0,0,c.width,c.height)}
  k.fillStyle=tinta;k.font='italic 800 '+Math.round(c.height*.82)+'px sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(texto,c.width/2,c.height*.54,c.width*.94);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));
  p.userData.texto=texto;p.position.set(x,y,z);p.rotation.order='YXZ';p.rotation.set(rx,ry,rz);padre.add(p);
}
const gLlanta=new THREE.LatheGeometry([[.29,-.29],[.42,-.29],[.47,-.23],[.485,-.12],[.485,.12],[.47,.23],[.42,.29],[.29,.29]].map(p=>new THREE.Vector2(p[0],p[1])),18);
const gRin=new THREE.CylinderGeometry(.3,.3,.5,18,1,true),gFranja=new THREE.TorusGeometry(.412,.012,3,18),gDisco=new THREE.TorusGeometry(.19,.055,4,14);
// llanta de carrera: menos lados
const gRinL=new THREE.CylinderGeometry(.3,.3,.5,12,1,true),gDiscoL=new THREE.TorusGeometry(.19,.055,3,10);
const gLlantaL=new THREE.LatheGeometry(gLlanta.parameters.points,12),gFranjaL=new THREE.TorusGeometry(.412,.012,3,12);
function monoplaza(color,dos,num){
  const g=new THREE.Group(),c=new THREE.Group();g.add(c);
  const P=phong(color,90),Q=phong(dos,90),l=lote();
  // monocasco, nariz y cubierta del motor
  l.pon(casco([[-2.05,.2,.38,.62],[-1.2,.36,.32,.82],[-.55,.42,.3,.8],[.95,.4,.3,.74],[1.9,.25,.36,.66],[2.7,.15,.36,.56],[3.2,.07,.34,.46]]),P);
  l.pon(casco([[-1.9,.04,.7,.9,.5],[-.75,.15,.75,1.32,.45],[-.3,.2,.75,1.42,.5],[-.12,.17,1.05,1.38,.6]]),P);
  l.pon(cubito(.2,.14,.02),mNegro,0,1.28,-.11);
  // pontones con entradas de aire
  for(const s of [-1,1]){
    l.pon(casco([[-1.45,.1,.3,.42],[-.6,.27,.26,.6],[.45,.3,.26,.68],[.7,.26,.3,.66]]),P,s*.62,0,0);
    l.pon(cubito(.4,.22,.02),mNegro,s*.63,.5,.712);l.pon(cubito(.05,.04,1.2),Q,s*.9,.55,-.1,.06,0,0);
    l.pon(cubito(.04,.05,.3),mCarbono,s*.5,.85,.62,0,0,s*.7);l.pon(cubito(.24,.13,.1),P,s*.66,.93,.66);l.pon(cubito(.2,.09,.01),mRin,s*.66,.93,.605);
  }
  // suelo, difusor, escape y franjas
  l.pon(cubito(1.55,.07,2.9),mCarbono,0,.23,-.2);
  for(const x of [-.5,-.25,0,.25,.5])l.pon(cubito(.03,.2,.5),mCarbono,x,.3,-1.85,.35,0,0);
  l.pon(new THREE.CylinderGeometry(.11,.11,.28,10),mRin,0,.62,-2.08,Math.PI/2);
  l.pon(cubito(.09,.02,1.2),Q,0,.755,1.35,.075,0,0);
  l.pon(cubito(.14,.09,.05),mLuz,0,.45,-2.09);
  l.pon(casco([[-1.95,.022,.86,1.1,.6],[-1.3,.025,.9,1.34,.6],[-.62,.04,1.0,1.4,.6]]),P);
  for(const s of [-1,1]){
    l.pon(cubito(.05,.08,1.9),P,s*.8,.29,-.15);l.pon(cubito(.012,.03,1.9),Q,s*.828,.31,-.15);
    l.pon(casco([[.55,.02,.28,.5,.6],[1.0,.02,.28,.7,.6]]),Q,s*.86,0,0);
    for(const z of [-1.3,1.8]){l.pon(new THREE.TorusGeometry(.56,.028,4,10,Math.PI*.42),mCarbono,s*1.15,.485,z,0,-Math.PI/2,Math.PI*.28);
      barra(l,mCarbono,[s*1.15,1.045,z],[s*.8,1.04,z],.022);barra(l,mCarbono,[s*.8,1.04,z],[s*.5,.6,z],.022)}
    for(let k=0;k<(window.AUTO_LIGERO?0:3);k++)l.pon(cubito(.03,.1,.34),Q,s*(.35+k*.14),.67-k*.012,-.75,0,s*.16,0)}
  // halo y suspensión
  l.pon(new THREE.TorusGeometry(.4,.045,7,20,Math.PI),mNegro,0,.93,.28,Math.PI/2);
  barra(l,mNegro,[0,.74,1.05],[0,.95,.68],.045);for(const s of [-1,1])barra(l,mNegro,[s*.4,.93,.28],[s*.38,.72,-.2],.045);
  for(const s of [-1,1])for(const[zr,zc]of[[1.8,1.55],[-1.3,-1.15]])for(const y of [.36,.66])for(const d of [-.32,.32])barra(l,mCarbono,[s*.2,y,zc+d],[s*.9,.48,zr],.025);
  l.crea(c);
  // alerón delantero (se rompe con los golpes)
  const alaD=new THREE.Group(),ld=lote();c.add(alaD);
  ld.pon(cubito(2.45,.05,.42),mCarbono,0,.22,3.12);ld.pon(cubito(2.3,.04,.26),P,0,.31,2.95,-.25);ld.pon(cubito(2.1,.035,.18),Q,0,.4,2.82,-.4);ld.pon(cubito(1.9,.025,.11),P,0,.47,2.73,-.55);
  for(const s of [-1,1]){ld.pon(cubito(.3,.035,.5),Q,s*1.11,.47,3.0,.08,0,s*.18)}
  for(const s of [-1,1]){ld.pon(cubito(.05,.3,.62),P,s*1.24,.33,3.02);ld.pon(cubito(.04,.16,.3),mCarbono,s*.18,.3,3.05)}
  ld.crea(alaD);
  // alerón trasero: la aleta superior se abre en modo recta
  const lt=lote();
  for(const s of [-1,1]){lt.pon(cubito(.05,.72,.72),P,s*.76,1.08,-1.98);lt.pon(cubito(.06,.1,.73),Q,s*.76,1.42,-1.98);lt.pon(cubito(.05,.55,.14),mCarbono,s*.14,.82,-1.9,.3)}
  lt.pon(cubito(1.95,.06,.42),mCarbono,0,1.14,-1.92,.12);lt.pon(cubito(1.95,.04,.2),mCarbono,0,.78,-2.02,.2);lt.crea(c);
  const alaT=new THREE.Group();alaT.position.set(0,1.32,-2.05);c.add(alaT);
  const la=lote();la.pon(cubito(1.5,.06,.34),Q,0,0,0,.3);la.crea(alaT);
  rotulo('VÉRTICE',1.4,.2,null,color==='#eeeeee'?'#ffffff':'#111318',alaT,0,.04,-.02,-Math.PI/2+.3,0,Math.PI);
  // piloto: hombros, brazos, volante y casco
  const lp=lote(),torso=new THREE.Group();c.add(torso);
  lp.pon(casco([[-.14,.27,.68,.9,.75],[.12,.24,.68,.86,.75]]),Q);
  for(const s of [-1,1]){barra(lp,Q,[s*.24,.83,0],[s*.27,.74,.28],.065);barra(lp,Q,[s*.27,.74,.28],[s*.14,.8,.52],.055)}
  lp.crea(torso);
  const volante=new THREE.Group();volante.position.set(0,.8,.54);c.add(volante);
  const lv=lote();lv.pon(cubito(.3,.16,.05),mNegro);for(const s of [-1,1]){lv.pon(cubito(.07,.17,.08),mGuante,s*.17,0,-.01);lv.pon(cubito(.05,.03,.01),Q,s*.07,.04,-.03)}lv.crea(volante);
  const yelmo=new THREE.Group();yelmo.position.set(0,1.05,.04);c.add(yelmo);
  const lc=lote();
  lc.pon(new THREE.SphereGeometry(.23,20,16),Q,0,0,0,0,0,0,1,1,1.08);
  lc.pon(new THREE.SphereGeometry(.236,20,6,Math.PI*.14,Math.PI*.72,Math.PI*.36,Math.PI*.2),mVisor,0,0,0,0,0,0,1,1,1.09);
  lc.pon(new THREE.TorusGeometry(.228,.022,6,28),P,0,.07,0,Math.PI/2,0,0,1,1.08,1);
  if(!window.AUTO_LIGERO){lc.pon(cubito(.05,.02,.3),P,0,.228,-.02);lc.pon(cubito(.16,.07,.06),P,0,-.15,.2);}lc.crea(yelmo);
  // números y patrocinadores
  rotulo(String(num),.3,.34,'#f4f4f4','#111318',c,0,.695,2.3,-Math.PI/2+.1,Math.PI);
  for(const s of [-1,1]){rotulo(String(num),.36,.3,'#f4f4f4','#111318',c,s*.93,.47,-.5,0,s*Math.PI/2);rotulo(s<0?'NOVA':'KRONO',.66,.17,null,color==='#eeeeee'?'#111318':'#ffffff',c,s*.935,.46,.2,0,s*Math.PI/2)}
  return{g,c,...ponerRuedas(g,P,mRin),volante,yelmo,torso,alas:[alaD],alaT,calor:0,freno:0};
}
function ponerRuedas(g,P,aro){
  // ruedas
  const goma=phong('#17181b',8),disco=phong('#4a4d52',40),franjas=new THREE.MeshBasicMaterial({color:COMP[1]}),ruedas=[];
  for(const x of [-1.15,1.15])for(const z of [-1.3,1.8]){
    const eje=new THREE.Group(),r=new THREE.Group();eje.position.set(x,.485,z);eje.add(r);g.add(eje);
    const s=Math.sign(x),w=lote(),ancho=z<0?1.12:.95,lig=window.AUTO_LIGERO,n=lig?14:18;
    const t=pieza(lig?gLlantaL:gLlanta,goma,0,0,0,r);t.rotation.z=Math.PI/2;t.scale.y=ancho; // suelta: conserva su UV para el dibujo
    if(!lig)w.pon(new THREE.TorusGeometry(.298,.016,3,n),aro,s*(.29*ancho+.006),0,0,0,Math.PI/2); // ceja del rinw.pon(lig?gRinL:gRin,aro,0,0,0,0,0,Math.PI/2);
    w.pon(new THREE.CircleGeometry(.3,lig?10:n),mCarbono,s*.2,0,0,0,s*Math.PI/2);
    for(let k=0;k<6;k++){const a=k*Math.PI/3;w.pon(cubito(.03,.29,.055),aro,s*.25,Math.cos(a)*.15,Math.sin(a)*.15,a)}
    w.pon(new THREE.CylinderGeometry(.07,.07,.1,8),P,s*.27,0,0,0,0,Math.PI/2);
    w.pon(new THREE.TorusGeometry(.295,.018,lig?3:4,lig?22:20),aro,s*(lig?.29*ancho+.006:.262),0,0,0,Math.PI/2);
    for(let k=0;k<(lig?0:5);k++){const a=k*Math.PI*2/5;w.pon(cubito(.03,.035,.035),aro,s*.3,Math.cos(a)*.1,Math.sin(a)*.1,a)}
    w.crea(r);
    const fx=s*.29*ancho+s*.004;
    pieza(lig?gFranjaL:gFranja,franjas,fx,0,0,r).rotation.y=Math.PI/2;pieza(lig?gDiscoL:gDisco,disco,s*.22,0,0,r).rotation.y=Math.PI/2;
    ruedas.push({eje,r,delantera:z>0});
  }
  return{ruedas,goma,disco,franjas};
}
// ----- autos cerrados: misma huella que el monoplaza (largo, ancho y distancia entre ejes) -----
// base: carrocería baja [z, medio ancho, y abajo, y arriba, ancho de arriba]; cab: cabina; techo: [z atrás, z delante, y, medio ancho]
const CARROCERIAS={
  2:{base:[[-2.1,.95,.34,.86,.85],[-1.3,1.08,.3,.94,.85],[.2,1.02,.28,.86,.85],[1.8,1.06,.3,.78,.8],[3.0,.9,.3,.6,.7],[3.2,.75,.32,.5,.7]],cab:[[-1.55,.82,.86,.95,.9],[-.7,.86,.86,1.38,.68],[.25,.86,.82,1.4,.68],[1.05,.84,.8,.85,.9]],techo:[-.62,.2,1.42,.6],aleron:'gt',faros:'finos'},
  3:{nuevo:true,bicolor:true,base:[[-2.1,1.08,.34,.98],[-1.2,1.12,.3,.96],[.9,1.08,.3,.94],[2.2,1.04,.3,.9],[3.2,.94,.32,.68]].map(q=>[...q,.85]),cab:[[-2.0,.94,.94,1.0,.9],[-1.55,.94,.92,1.44,.74],[.1,.94,.88,1.46,.72],[1.0,.9,.86,.9,.9]],techo:[-1.52,.08,1.48,.68],aleron:'labio',faros:'escamoteables',raya:true,rotulo:'PIXEL'},
  4:{base:[[-2.1,1.05,.36,.98,.92],[-1.1,1.1,.3,.98,.92],[.5,1.04,.3,.9,.9],[2.4,1.08,.3,.88,.9],[3.2,1.02,.34,.8,.9]],cab:[[-1.35,.86,.96,1.0,.9],[-.8,.86,.95,1.4,.74],[.1,.86,.9,1.4,.74],[.55,.86,.9,.95,.92]],techo:[-.76,.06,1.42,.64],aleron:'cola',faros:'dobles',toma:true,franjas:true},
  5:{base:[[-2.15,1.1,.36,.92,.85],[-1.3,1.12,.3,1.0,.85],[.3,1.02,.28,.9,.85],[1.8,1.06,.3,.86,.85],[3.2,1.04,.32,.72,.85]],cab:[[-2.0,.8,.9,.96,.9],[-.6,.86,.95,1.38,.7],[.15,.86,.9,1.38,.7],[.8,.84,.86,.9,.92]],techo:[-.6,.1,1.4,.6],aleron:'labio',faros:'dobles',lateral:true,parrilla:true},
  6:{base:[[-2.1,1.05,.3,.8,.85],[-1.2,1.14,.26,.88,.75],[0,.98,.26,.72,.75],[1.8,1.08,.26,.72,.72],[3.25,.8,.26,.42,.6]],cab:[[-1.3,.7,.8,.86,.8],[-.3,.74,.75,1.2,.6],[.45,.74,.72,1.18,.6],[1.6,.7,.68,.7,.9]],techo:[-.28,.4,1.22,.46],aleron:'fino',faros:'finos',tomas:true},
  7:{base:[[-2.05,1.0,.3,.88,.88],[-1.3,1.12,.26,.94,.85],[.2,1.0,.26,.8,.85],[1.8,1.1,.26,.82,.8],[3.15,.95,.26,.56,.75]],cab:[[-1.3,.8,.88,.92,.9],[-.8,.8,.85,1.34,.66],[-.1,.8,.8,1.34,.66],[.8,.8,.78,.84,.9]],techo:[-.75,-.12,1.36,.54],aleron:'cisne',faros:'finos',splitter:true,toma:false,franja:true},
  8:{base:[[-2.1,.98,.36,.98,.95],[-1.3,1.04,.32,1.0,.95],[1.0,1.02,.32,.94,.95],[2.5,1.0,.32,.86,.92],[3.15,.95,.36,.74,.9]],cab:[[-1.3,.88,.98,1.02,.95],[-.85,.88,.98,1.52,.78],[.55,.88,.94,1.52,.78],[1.15,.88,.92,.98,.95]],techo:[-.82,.52,1.54,.7],aleron:'labio',faros:'rectos',parrilla:true},
  9:{base:[[-1.85,1.0,.36,1.04,.95],[-1.2,1.08,.32,1.04,.92],[.8,1.02,.32,.96,.92],[2.2,1.02,.32,.84,.9],[3.05,.9,.36,.66,.8]],cab:[[-1.8,.88,1.02,1.2,.9],[-1.35,.9,1.02,1.58,.76],[.35,.9,.96,1.56,.76],[1.3,.86,.92,.96,.92]],techo:[-1.32,.32,1.6,.7],aleron:'techo',faros:'finos',franja:true},
  10:{base:[[-1.9,1.02,.46,1.08,.95],[-1.2,1.1,.42,1.08,.9],[.8,1.04,.42,1.0,.9],[2.3,1.06,.42,.92,.88],[3.1,.96,.46,.76,.85]],cab:[[-1.88,.9,1.06,1.3,.9],[-1.4,.9,1.06,1.64,.76],[.2,.9,1.0,1.62,.76],[1.1,.88,.98,1.02,.92]],techo:[-1.36,.18,1.66,.72],aleron:'gt',faros:'dobles',focos:true,barro:true,toma_techo:true},
  11:{nuevo:true,base:[[-2.05,1.08,.42,1.06],[-1.3,1.12,.4,1.08],[.4,1.04,.4,.98],[1.8,1.08,.4,.96],[3.2,.96,.42,.74]].map(q=>[...q,.85]),cab:[[-1.45,.88,1.04,1.1,.9],[-.85,.9,1.02,1.58,.72],[.2,.9,.96,1.58,.72],[1.05,.88,.94,.98,.92]],techo:[-.84,.18,1.61,.65],aleron:'cola',faros:'rectos',barro:true,toma:true,oro:true,niebla:true,banda:true,rotulo:'NOVA'}};
const PIEZAS={cofre:0,faros:0,sinAleron:false};
// Busca la superficie real de un auto, para que las piezas se apoyen en ella y no floten.
const rayo=new THREE.Raycaster();
function toca(obj,desde,hacia,sin=[]){
  obj.updateWorldMatrix(true,true);const l=[];
  (function ver(o){if(sin.includes(o))return;if(o.isMesh)l.push(o);o.children.forEach(ver)})(obj);
  rayo.set(new THREE.Vector3(...desde),new THREE.Vector3(...hacia));
  const h=rayo.intersectObjects(l,false)[0];return h?h.point:null;
}
const topeDe=(o,x,z,def,sin)=>{const p=toca(o,[x,6,z],[0,-1,0],sin);return p?p.y:def};
const ladoDe=(o,s,y,z,def,sin)=>{const p=toca(o,[s*5,y,z],[-s,0,0],sin);return p?Math.abs(p.x):def};
const RUEDA_Z=[-1.3,1.8],PASO_R=.58,PASO_GIRO=.08; // las delanteras giran y piden más hueco
const cofreMin=z=>{const d=Math.abs(z-1.8);return d<1.6?1.01-Math.max(0,d-.5)*.45:0};
function carroNuevo(B,ry=.485,prT=PASO_R){
  const val=(z,k)=>{let i=1;while(i<B.length-1&&z>B[i][0])i++;const a=B[i-1],b=B[i];return a[k]+(b[k]-a[k])*Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])))};
  const zs=new Set(B.map(q=>q[0]));const lig=window.AUTO_LIGERO;
  for(let z=B[0][0];z<B[B.length-1][0];z+=lig?.34:.24)zs.add(+z.toFixed(3));
  for(const w of RUEDA_Z){const pr=prT+(w>0?PASO_GIRO:0);for(const k of lig?[-1.004,-1,-.8,-.4,0,.4,.8,1,1.004]:[-1.004,-1,-.9,-.6,0,.6,.9,1,1.004])zs.add(+(w+k*pr).toFixed(3))}
  const Z=[...zs].filter(z=>z>=B[0][0]&&z<=B[B.length-1][0]).sort((a,b)=>a-b);
  const aro=z=>{let paso=0,ancho=val(z,1);const a=val(z,2),b=Math.max(val(z,3),cofreMin(z));
    for(const w of RUEDA_Z){const pr=prT+(w>0?PASO_GIRO:0),d=Math.abs(z-w);if(d<=pr+.001)paso=Math.max(paso,ry+Math.sqrt(Math.max(0,pr*pr-d*d)));
      if(d<1.2)ancho+=Math.max(0,1.28-ancho)*Math.cos(d/1.2*Math.PI/2)}
    // las puntas se redondean en planta
    ancho*=1-.14*Math.max(0,1-Math.min(z-B[0][0],B[B.length-1][0]-z)/.45);
    const yb=Math.max(a,paso),yf=Math.max(b-.06,yb+.03);
    return[[0,yb],[ancho*.9,yb],[ancho,yb+.02],[ancho*1.005,Math.max(yf-.12,yb+.025)],[ancho*.91,yf],[ancho*.6,lig?Math.max(b,yf):paso?Math.max(b,yb+.02):b],[0,(lig?Math.max(b,yf):b)+.025]].map(([x,y])=>[x,y,z])};
  const R=Z.map(aro);
  const malla=(desde,hasta)=>{const v=[],ix=[];
    for(const s of [1,-1])for(let k=desde;k<hasta;k++){const n=v.length/3;
      for(const r of R)for(const p of [r[k],r[k+1]])v.push(p[0]*s,p[1],p[2]);
      for(let i=0;i<R.length-1;i++){const a=n+i*2,b=a+1,c=a+2,d=a+3;s>0?ix.push(a,d,c,a,b,d):ix.push(a,c,d,a,d,b)}}
    return{v,ix}};
  const tapas=({v,ix})=>{for(const[r,f]of [[R[0],-1],[R[R.length-1],1]]){const n=v.length/3,aroC=[...r,...r.slice(1,-1).reverse().map(([x,y,z])=>[-x,y,z])];
      for(const p of aroC)v.push(...p);for(let k=1;k<aroC.length-1;k++)f>0?ix.push(n,n+k,n+k+1):ix.push(n,n+k+1,n+k)}return{v,ix}};
  const geo=({v,ix})=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g};
  return{bajo:geo(malla(0,2)),alto:geo(tapas(malla(2,6)))};
}
const FAROS_PIEZA=[null,'dobles','rasgados','barra','cuadrados'];
function cerrado(id,color,dos,num){
  let asiento=null;
  const d={...CARROCERIAS[id]};if(FAROS_PIEZA[PIEZAS.faros])d.faros=FAROS_PIEZA[PIEZAS.faros];if(PIEZAS.sinAleron)d.aleron='no';if(PIEZAS.cofre)d.toma=false;
  if(d.nuevo)d.cab=d.cab.map(([z,w,a,b,t])=>Math.abs(z+1.3)<.75?[z,w,Math.max(a,1.01),Math.max(b,1.03),t]:[z,w,a,b,t]); // la cabina no baja hasta la llanta
  const g=new THREE.Group(),c=new THREE.Group();g.add(c);
  const P=phong(color,110),Q=phong(dos,90),l=lote(),B=d.base,cola=B[0],morro=B[B.length-1];
  // en carrera el centro del cofre sube con las salpicaderas: las franjas y piezas deben seguirlo
  const liso=(z,y)=>{if(window.AUTO_LIGERO)for(const w of RUEDA_Z){const pr=(d.todoterreno?.65:PASO_R)+(w>0?PASO_GIRO:0),e=Math.abs(z-w);if(e<=pr)y=Math.max(y,(d.todoterreno?.575:.485)+Math.sqrt(pr*pr-e*e)+.03)}return y};
  const altoEn=z=>{for(let i=1;i<B.length;i++)if(z<=B[i][0]){const a=B[i-1],b=B[i];const y=a[3]+(b[3]-a[3])*(z-a[0])/(b[0]-a[0]);return d.nuevo?liso(z,Math.max(y,cofreMin(z))):y}return morro[3]};
  const cuerpo=d.nuevo?carroNuevo(B,d.todoterreno?.575:.485,d.todoterreno?.65:PASO_R):{alto:casco(B)};
  if(d.nuevo){ // fondo plano en cada hueco de llanta para que no se vea hacia adentro
    const mFondo=phong(new THREE.Color(color).multiplyScalar(.42),10),ry=d.todoterreno?.575:.485;
    for(const w of RUEDA_Z){const pr=(d.todoterreno?.65:PASO_R)+(w>0?PASO_GIRO:0),f=new THREE.Shape();
      f.moveTo(-pr,.3);f.lineTo(pr,.3);f.lineTo(pr,ry);f.absarc(0,ry,pr,0,Math.PI,false);
      const geo=new THREE.ShapeGeometry(f,4);for(const s of [-1,1])l.pon(geo,mFondo,s*.8,0,w,0,Math.PI/2)}}
  l.pon(cuerpo.alto,P);if(cuerpo.bajo){l.pon(cuerpo.bajo,d.bicolor===2?Q:d.bicolor?mCarbono:P);l.pon(cubito(1.45,.34,3.5),mNegro,0,.56,.2)} // el fondo no se ve a través
  if(d.domo){const esfera=(r,filas,ang,mt)=>l.pon(new THREE.SphereGeometry(r,12,filas,0,Math.PI*2,0,ang),mt,0,1.0,-.15,0,0,0,.98,.9,1.38);
    esfera(1,5,Math.PI/2,mCristal);esfera(1.012,3,Math.PI*.3,P);for(const s of [-1,1])for(const z of RUEDA_Z)l.pon(new THREE.TorusGeometry(.66,.09,3,7,Math.PI),P,s*1.17,.49,z,0,Math.PI/2,0,1,1,2)}
  else if(!d.sinTecho)l.pon(casco(d.cab),mCristal);
  else{const[,,v,base]=d.cab,[h0,h1,hy,hw]=d.techo,hz=(h0+h1)/2,piso=altoEn(-.2)+.03;
    for(const s of [-1,1]){barra(l,mRin,[s*.82,altoEn(base[0]),base[0]],[s*.72,v[3],v[0]],.035);barra(l,mCarbono,[s*hw,altoEn(hz)-.05,hz],[s*hw,hy,hz],.055);
      l.pon(cubito(.46,.06,.7),mNegro,s*.38,piso,-.2);l.pon(cubito(.4,.42,.12),mNegro,s*.38,piso+.2,-.58,-.2)}
    barra(l,mRin,[-.72,v[3],v[0]],[.72,v[3],v[0]],.035);barra(l,mCarbono,[-hw,hy,hz],[hw,hy,hz],.06);
    l.pon(cubito(1.42,v[3]-altoEn(base[0])-.04,.02),mCristal,0,(v[3]+altoEn(base[0]))/2,(v[0]+base[0])/2,-Math.atan2(base[0]-v[0],v[3]-altoEn(base[0])));
    asiento=[.38,piso+.46,-.34]} // el piloto va en la pieza del casco
  const chapa=new THREE.Group();chapa.add(new THREE.Mesh(cuerpo.alto,P),new THREE.Mesh(casco(d.cab),P));
  if(cuerpo.bajo)chapa.add(new THREE.Mesh(cuerpo.bajo,P));
  // en carrocerías angostas lo lateral se acerca hasta tocar la chapa; en las anchas queda igual
  const dy=d.nuevo?Math.max(-.16,Math.min(0,Math.min(...[-.75,-.4,0,.4,.75,1.05].map(altoEn))-.8)):0;
  if(d.nuevo)d.cab=d.cab.map(([z,w,a,b,t])=>[z,w,Math.min(a,altoEn(z)-.05),b,t]); // el cristal entra en la carrocería, sin rendija
  const pegado=(y,z,x,m=.012,alto=0,largo=0)=>{let w=0;for(const i of [-1,-.5,0,.5,1])for(const k of [-1,0,1])w=Math.max(w,ladoDe(chapa,1,y+k*alto,z+i*largo,0));return w?Math.min(d.nuevo?9:x,w+m):x}; // las nuevas son más anchas que los topes de siempre
  const[t0,t1,ty,tw]=d.techo;if(d.sinTecho||d.domo);else if(d.nuevo)l.pon(casco([[t0,tw+.03,ty-.07,ty+.01,.82],[(t0+t1)/2,tw+.04,ty-.05,ty+.04,.82],[t1,tw,ty-.08,ty+.005,.82]]),P);
  else l.pon(cubito(tw*2,.07,t1-t0),d.dos_tonos?mCarbono:P,0,ty,(t0+t1)/2);
  for(const s of [-1,1]){if(!d.sinTecho&&!d.domo)l.pon(cubito(.07,.5,.09),d.dos_tonos?mCarbono:P,s*tw,ty-.31,(t0+t1)/2-.1); // queda bajo el techo, sin asomar
    l.pon(cubito(.24,.13,.16),P,s*(d.nuevo?1.2:1.02),d.nuevo?1.08:1.0,d.cab[3][0]-.25);
    l.pon(cubito(.19,.085,.012),mVisor,s*(d.nuevo?1.2:1.02),d.nuevo?1.08:1.0,d.cab[3][0]-.336); // espejo
    if(d.nuevo){const zm=d.cab[3][0]-.25;let y=1.0,w=0;for(;y>.55&&!(w=ladoDe(chapa,1,y,zm,0));y-=.08);barra(l,mNegro,[s*Math.min(.9,Math.max(0,w-.05)),y,zm],[s*1.14,1.07,zm],.03)}else
    {const zm=d.cab[3][0]-.25,w=ladoDe(chapa,1,.8,zm,1);if(w<.94)barra(l,mCarbono,[s*(w-.05),.82,zm],[s*.98,.99,zm],.03)} // brazo del espejo
    if(!d.nuevo)for(const z of [-1.3,1.8]){const w=ladoDe(chapa,1,.5,z,1.1);if(w<.98){const y=altoEn(z)-.1;barra(l,mCarbono,[s*(w-.08),y,z],[s*.8,1.08,z],.03);barra(l,mCarbono,[s*.8,1.08,z],[s*1.22,1.12,z],.03)}} // sostén de la salpicadera
    // salpicaderas sobre cada rueda
    // muscle y touring llevan arcos redondos; los demás, ensanchados angulosos
    if(!d.nuevo)for(const z of [-1.3,1.8]){
      if(d.redondos||id===4||id===5||id===8||id===9)l.pon(new THREE.TorusGeometry(.66,.07,6,18,Math.PI),P,s*1.2,.49,z,0,Math.PI/2,0,1,1,2.6);
      else{l.pon(cubito(.5,.1,1.12),id===3||id===10||id===11||d.oscuro?mCarbono:P,s*1.2,1.03,z);l.pon(cubito(.46,.09,.34),P,s*1.21,.93,z+.66,.55);l.pon(cubito(.46,.09,.34),P,s*1.21,.93,z-.66,-.55)}}
    l.pon(cubito(.1,.14,d.todoterreno?1.6:1.9),d.zocalo?Q:mCarbono,s*pegado(.4,.25,1.06,.03,.05,.95),.36,.25);
    l.pon(cubito(.34,.13,.05),mLuz,s*.62,cola[3]-.14,cola[0]-.02);
    l.pon(new THREE.CylinderGeometry(.1,.1,.22,10),mRin,s*.5,.42,cola[0],Math.PI/2);
    l.pon(new THREE.CylinderGeometry(.068,.068,.012,10),mNegro,s*.5,.42,cola[0]-.114,Math.PI/2); // boca del escape
    l.pon(cubito(.3,.022,.02),mRin,s*.62,cola[3]-.232,cola[0]-.02);
    const zf=morro[0]+.015,yf=morro[3]-.09;
    // marco oscuro detrás de cada faro
    if(d.faros==='redondos')l.pon(new THREE.CylinderGeometry(.17,.17,.03,12),mCarbono,s*.6,yf,zf-.008,Math.PI/2);
    else if(d.faros==='dobles'){for(const x of [.45,.68])l.pon(new THREE.CylinderGeometry(.112,.112,.03,10),mCarbono,s*x,yf,zf-.008,Math.PI/2)}
    else if(d.faros==='cuadrados')l.pon(cubito(.27,.25,.03),mCarbono,s*.62,yf-.02,zf-.008);
    else if(!d.faros)l.pon(cubito(.47,.13,.03),mCarbono,s*.6,yf,zf-.008);
    if(d.faros==='redondos')l.pon(new THREE.CylinderGeometry(.14,.14,.05,12),mFaro,s*.6,yf,zf,Math.PI/2);
    else if(d.faros==='dobles'){for(const x of [.45,.68])l.pon(new THREE.CylinderGeometry(.09,.09,.05,10),mFaro,s*x,yf,zf,Math.PI/2)}
    else if(d.faros==='escamoteables'){l.pon(cubito(.36,.14,.3),P,s*.62,altoEn(2.75)+.05,2.75,-.2);l.pon(cubito(.3,.09,.02),mFaro,s*.62,altoEn(2.75)+.08,2.92)}
    else if(d.faros==='rasgados'){l.pon(cubito(.46,.06,.05),mFaro,s*.56,yf+.02,zf,0,0,s*.3);l.pon(cubito(.18,.05,.05),mFaro,s*.76,yf-.05,zf,0,0,-s*.5)}
    else if(d.faros==='barra'){l.pon(cubito(.72,.05,.05),mFaro,s*.36,yf+.02,zf)}
    else if(d.faros==='cuadrados'){l.pon(cubito(.22,.2,.05),mFaro,s*.62,yf-.02,zf)}
    else l.pon(cubito(d.faros==='rectos'?.3:.42,d.faros==='rectos'?.14:.08,.05),mFaro,s*.6,yf,zf)}
  l.pon(cubito(1.1,.16,.05),mNegro,0,.42,morro[0]+.01);
  l.pon(cubito(cola[0]>-1.95?1.5:2,.08,.25),mCarbono,0,.3,cola[0]+.05);
  if(d.todoterreno)for(const s of [-1,1])barra(l,mCarbono,[s*.5,.3,cola[0]+.05],[s*.5,cola[2]+.06,cola[0]+.12],.05);
  if(d.parrilla){l.pon(cubito(.8,.2,.05),mNegro,0,morro[3]-.12,morro[0]+.02);l.pon(cubito(.84,.04,.06),mRin,0,morro[3]-.12,morro[0]+.03)}
  const incl=z=>-Math.atan((altoEn(z+.15)-altoEn(z-.15))/.3);
  // franjas de una sola pieza, apoyadas en la chapa (y en el techo) para que no queden en escalones
  const cinta=(x,ancho,z0,z1,mt)=>{if(z1<=z0)return;const nz=Math.ceil((z1-z0)/.1),nx=Math.ceil(ancho/.12),v=[],ix=[];
    for(let i=0;i<=nz;i++){const z=z0+(z1-z0)*i/nz;for(let k=0;k<=nx;k++){const xx=x-ancho/2+ancho*k/nx;v.push(xx,topeDe(chapa,xx,z,altoEn(z))+.016,z)}}
    for(let i=0;i<nz;i++)for(let k=0;k<nx;k++){const p=i*(nx+1)+k,q=p+nx+1;ix.push(p,q,q+1,p,q+1,p+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();l.pon(g,mt)};
  const punta=Math.min(3,morro[0]-.12);
  if(d.franjas)for(const x of [-.28,.28]){cinta(x,.24,1.15,punta,Q);if(!d.sinTecho)l.pon(cubito(.24,.02,t1-t0),Q,x,ty+.062,(t0+t1)/2);l.pon(cubito(.24,.02,.6),Q,x,altoEn(-1.75)+.036,-1.75)}
  if(d.franja){cinta(0,.5,1.15,punta,Q);l.pon(cubito(.5,.02,t1-t0),Q,0,ty+.045,(t0+t1)/2)}
  if(d.capo)cinta(0,1.2,1.2,punta,mCarbono); // cofre negro
  if(d.lateral)for(const s of [-1,1])l.pon(cubito(.03,.12,d.nuevo?1.7:3.2),Q,s*pegado(.66+dy,.2,1.06,.012,.06,.85),.66+dy,.2);
  if(d.toma){l.pon(cubito(.6,.16,.8),P,0,altoEn(1.6)+.07,1.6);l.pon(cubito(.5,.1,.02),mNegro,0,altoEn(2.0)+.09,2.01)}
  if(d.tomas)for(const s of [-1,1]){l.pon(cubito(.05,.3,.7),mNegro,s*pegado(.6+dy,-.45,1.03,.005,.12,.3),.6+dy,-.45);l.pon(cubito(.5,.02,.5),mCarbono,s*.3,altoEn(-1.6)+.02,-1.6)}
  if(d.lomo){const z0=cola[0]+.04,y0=cola[3]-.05;l.pon(casco([[z0,1.0,y0,y0+.14,.96],[t0+.05,tw+.06,ty-.45,ty+.015,.95]]),P); // lomo pintado hasta la cola
    const m=Math.atan((ty-y0-.1)/(t0+.05-z0)),largo=(t0-z0)*.62,zm=(z0+t0)/2,ym=(y0+.14+ty+.015)/2+.012;
    l.pon(cubito(.8,.02,largo),mVisor,0,ym,zm,-m);for(const x of [-.56,.56])l.pon(cubito(.14,.02,largo*1.45),Q,x,ym,zm,-m)}
  if(d.bocas)for(const s of [-1,1]){l.pon(cubito(.3,.34,.8),P,s*1.24,.66,-.35);l.pon(cubito(.24,.26,.03),mNegro,s*1.25,.66,.06)}
  if(d.toma_techo){l.pon(cubito(.42,.14,.5),P,0,ty+.09,(t0+t1)/2+.15);l.pon(cubito(.32,.08,.02),mNegro,0,ty+.1,(t0+t1)/2+.41)}
  if(d.focos){l.pon(cubito(1.3,.05,.05),mCarbono,0,altoEn(2.9)+.02,3.05);for(const x of [-.48,-.16,.16,.48]){l.pon(new THREE.CylinderGeometry(.13,.13,.12,12),mCarbono,x,altoEn(2.9)+.14,3.02,Math.PI/2);l.pon(new THREE.CylinderGeometry(.1,.1,.02,12),mFaro,x,altoEn(2.9)+.14,3.09,Math.PI/2)}}
  if(d.focosTecho){const xs=d.dosFocos?[-.4,.4]:[-.48,-.16,.16,.48];l.pon(cubito(1.25,.05,.05),mCarbono,0,ty+.1,t1-.05);for(const x of [-.5,.5])l.pon(cubito(.06,.12,.06),mCarbono,x,ty+.06,t1-.05);for(const x of xs){l.pon(new THREE.CylinderGeometry(.14,.14,.12,12),mCarbono,x,ty+.22,t1-.03,Math.PI/2);l.pon(new THREE.CylinderGeometry(.11,.11,.02,12),mFaro,x,ty+.22,t1+.04,Math.PI/2)}}
  if(d.barro&&d.nuevo)for(const s of [-1,1])l.pon(cubito(.42,.46,.04),Q,s*.98,.42,Math.max(-1.95,cola[0]+.03));
  else if(d.barro)for(const s of [-1,1])for(const z of [-1.98,1.12]){l.pon(cubito(.42,.46,.04),Q,s*1.2,.42,z);barra(l,mCarbono,[s*.25,.55,Math.max(z,cola[0]+.08)],[s*1.1,.6,z],.03)}
  if(d.nuevo){
    if(!d.sinTecho&&!d.domo){ // marco de las ventanas
      const[a,b,f,e]=d.cab;for(const s of [-1,1]){const p=q=>[s*q[1]*(.1+.7*q[4]),q[3]*.95+q[2]*.05+.004,q[0]];
        barra(l,P,p(a),p(b),.04);barra(l,P,p(f),p(e),.045);barra(l,mNegro,[s*b[1]*.99,(b[2]+b[3])/2,b[0]],[s*f[1]*.99,(f[2]+f[3])/2,f[0]],.022)}}
    if(d.branquias)for(const s of [-1,1])for(let k=0;k<4;k++)l.pon(cubito(.03,.035,.8-k*.08),mNegro,s*pegado(.52+k*.08+dy,-.3,1.14,.012,.02,.35),.52+k*.08+dy,-.3);
    if(d.puente){const y=cola[3]+.3,z=cola[0]+.22;l.pon(cubito(2.1,.07,.34),P,0,y,z,.08);for(const s of [-1,1])l.pon(casco([[z-.3,.05,cola[3]-.05,cola[3]+.06,.8],[z+.05,.06,cola[3]-.05,y,.8],[z+.17,.05,cola[3]-.05,y,.8]]),P,s*1.02,0,0)}
    if(d.todoterreno){ // caja abierta, barandas, llanta de repuesto y defensa
      l.pon(cubito(1.7,.04,1.45),mNegro,0,1.262,-1.42);
      for(const s of [-1,1]){barra(l,mCarbono,[s*.98,1.4,-2.1],[s*.98,1.4,-.72],.04);barra(l,mCarbono,[s*.98,1.22,-2.05],[s*.98,1.4,-2.1],.04);barra(l,mCarbono,[s*.98,1.4,-.72],[s*.9,1.9,-.52],.045)}
      l.pon(new THREE.CylinderGeometry(.46,.46,.26,14),mNegro,0,1.42,-1.45);l.pon(new THREE.CylinderGeometry(.2,.2,.28,10),mRin,0,1.42,-1.45);
      barra(l,mCarbono,[-.8,.62,3.34],[.8,.62,3.34],.06);barra(l,mCarbono,[-.8,.95,3.3],[.8,.95,3.3],.045);for(const s of [-1,1])barra(l,mCarbono,[s*.6,.55,3.32],[s*.6,.97,3.3],.045)}
    if(d.compresor){const y=altoEn(1.5);l.pon(cubito(.5,.2,.55),mRin,0,y+.1,1.5);l.pon(cubito(.62,.16,.34),mNegro,0,y+.27,1.5);for(const x of [-.17,.17])l.pon(new THREE.CylinderGeometry(.09,.09,.07,8),mRin,x,y+.3,1.69,Math.PI/2)}
    if(d.persianas){const[a,b]=d.cab,m=-Math.atan((b[3]-a[3])/(b[0]-a[0]));for(let k=1;k<6;k++){const t=k/6;l.pon(cubito(1.35,.03,.09),mCarbono,0,a[3]+(b[3]-a[3])*t+.05,a[0]+(b[0]-a[0])*t,m)}}
    if(d.redondas)for(const s of [-1,1])for(const x of [.47,.75]){l.pon(new THREE.CylinderGeometry(.12,.12,.04,10),mNegro,s*x,cola[3]-.14,cola[0]-.045,Math.PI/2);l.pon(new THREE.CylinderGeometry(.085,.085,.03,10),mLuz,s*x,cola[3]-.14,cola[0]-.07,Math.PI/2)}
    if(d.escapes)for(const s of [-1,1])l.pon(new THREE.CylinderGeometry(.09,.09,1.7,8),mRin,s*pegado(.4,.1,1.3,.07,.05,.8),.4,.2,Math.PI/2)
    for(const x of [-.6,-.3,0,.3,.6])l.pon(cubito(.035,.16,.4),mCarbono,x,.37,cola[0]+.12,.3);
    for(const s of [-1,1]){
      if(d.raya)l.pon(cubito(.02,.07,1.9),Q,s*pegado(.72+dy,.2,1.06,.008,.03,.9),.72+dy,.2);
      if(d.banda)for(let k=0;k<3;k++)l.pon(cubito(.02,.3,.13),Q,s*pegado(.66+dy,-.15-k*.2,1.1,.01,.12,.06),.66+dy,-.15-k*.2,.45);
      if(d.niebla){l.pon(new THREE.CylinderGeometry(.11,.11,.06,10),mCarbono,s*.34,.52,morro[0]+.02,Math.PI/2);l.pon(new THREE.CylinderGeometry(.08,.08,.02,10),mFaro,s*.34,.52,morro[0]+.06,Math.PI/2)}}
  }
  if(PIEZAS.cofre){ // pieza sobre el cofre, siguiendo su inclinación
    const z0=d.cab[3][0]+.05,z1=morro[0]-.12,zm=(z0+z1)/2,largo=z1-z0,giro=z=>-Math.atan((altoEn(z+.1)-altoEn(z-.1))/.2);
    const sobre=(w,h,p,mt,x,z,alto=0,ry=0)=>l.pon(cubito(w,h,p),mt,x,altoEn(z)+h/2+alto,z,giro(z),ry);
    if(PIEZAS.cofre===1){sobre(.62,.15,largo*.42,P,0,zm);sobre(.5,.09,.03,mNegro,0,zm+largo*.21+.01,.03)}
    if(PIEZAS.cofre===2)for(const s of [-1,1])for(let k=0;k<4;k++)sobre(.34,.03,.07,mNegro,s*.45,zm-.3+k*.17,0,s*.25);
    if(PIEZAS.cofre===3)for(const s of [-1,1]){sobre(.3,.11,largo*.62,P,s*.42,zm);sobre(.22,.06,.03,mNegro,s*.42,zm+largo*.31+.01,.02)}
    if(PIEZAS.cofre===4)for(let z=z0+.14;z<z1;z+=.24)sobre(1.25,.025,.25,mCarbono,0,z,.004);
  }
  // detalles finos: marcos, rejilla, defensas, manijas y escapes (se ocultan de lejos)
  const fino=new THREE.Group(),lf=lote();c.add(fino);
  {const zf=morro[0]+.02,yf=morro[3]-.09,[z0c,,,z2c]=d.cab.map(q=>q[0]);
    for(let k=0;k<4;k++)lf.pon(cubito(1.0,.018,.02),mRin,0,.37+k*.033,zf+.02);
    for(const s of [-1,1]){
      if(d.faros!=='escamoteables'&&d.faros!=='barra')lf.pon(cubito(.52,.25,.02),mNegro,s*.6,yf,morro[0]+.004);
      lf.pon(cubito(.5,.09,.14),mCarbono,s*.66,.31,morro[0]+.02);
      const x=s*(d.cab[1][1]*.93);
      if(!d.nuevo)barra(lf,mNegro,[x,d.cab[0][3],z0c+.04],[s*tw,ty-.02,t0],.024);if(!d.nuevo)barra(lf,mNegro,[x,d.cab[3][3]-.02,z2c+.2],[s*tw,ty-.02,t1],.028);
      lf.pon(cubito(.02,.04,.2),mRin,s*pegado(.78+dy,-.45,1.09),.78+dy,-.45);
      lf.pon(cubito(.015,.48+dy,.015),mNegro,s*pegado(.6+dy/2,.55,1.072,.006),.6+dy/2,.55);
      lf.pon(cubito(.05,.035,d.todoterreno?1.6:1.9),mRin,s*pegado(.47,.25,1.05,.015,0,.95),.47,.25);
      lf.pon(new THREE.CylinderGeometry(.065,.065,.03,8),mNegro,s*.5,.42,cola[0]-.11,Math.PI/2);
      lf.pon(cubito(.4,.19,.02),mNegro,s*.62,cola[3]-.14,cola[0]-.004);
    }
    lf.pon(cubito(1.0,.035,.04),mRin,0,cola[3]-.02,cola[0]-.01);
  }
  lf.crea(fino);
  l.crea(c);
  // parte delantera que se desprende con los golpes
  const alaD=new THREE.Group(),ld=lote();c.add(alaD);
  ld.pon(cubito(d.nuevo?1.62:d.splitter?2.4:2.05,d.nuevo?.1:.07,d.nuevo?.24:d.splitter?.55:.3),mCarbono,0,d.todoterreno?.62:d.nuevo?.34:.25,morro[0]-(d.nuevo?.08:.05));
  if(d.splitter&&!d.nuevo)for(const s of [-1,1])ld.pon(cubito(.04,.2,.4),P,s*1.2,.36,morro[0]-.1);
  ld.crea(alaD);
  // alerón trasero según el modelo
  const alaT=new THREE.Group(),la=lote(),z=cola[0]+.15,y=cola[3];c.add(alaT);
  if(d.aleron==='gt'||d.aleron==='cisne'){const h=d.aleron==='cisne'?.66:.46;alaT.position.set(0,y+h,z);
    la.pon(cubito(2.3,.06,.46),mCarbono,0,0,0,.1);for(const s of [-1,1]){la.pon(cubito(.05,.3,.55),P,s*1.16,.02,0);{const largo=y+h-topeDe(chapa,s*.55,z+.12,y)+.08;la.pon(cubito(.06,largo,.12),mCarbono,s*.55,-largo/2,.12)}}}
  else if(d.aleron==='techo'){alaT.position.set(0,ty+.06,t0-.12);la.pon(cubito(1.6,.07,.44),P,0,0,0,.14);la.pon(cubito(1.6,.04,.1),Q,0,.05,-.2)}
  else if(d.aleron==='cola'){alaT.position.set(0,y+.06,z);la.pon(cubito(1.9,.14,.3),P,0,0,0,.25)}
  else if(d.aleron==='no'){}
  else if(d.aleron==='fino'){alaT.position.set(0,y+.14,z);la.pon(cubito(1.9,.04,.3),P,0,0,0);for(const s of [-1,1])la.pon(cubito(.08,.16,.2),mCarbono,s*.8,-.08,0)}
  else{alaT.position.set(0,y+.03,z-.05);la.pon(cubito(1.7,.06,.22),mCarbono,0,0,0,.3)}
  la.crea(alaT);
  // número en las puertas y en el techo
  const zn=d.branquias||d.banda?(d.rotulo?.28:.45):.1; // sin montarse en el letrero
  for(const s of [-1,1]){let xn=pegado(.62+dy,zn,1.045,.012,.18,.25)+.032;
    if(d.lateral)xn=Math.max(xn,pegado(.66+dy,.2,1.06,.012,.06,.85)+.026);if(d.raya)xn=Math.max(xn,pegado(.72+dy,.2,1.06,.008,.03,.9)+.022);
    xn=Math.max(xn,pegado(.47,.25,1.05,.015,0,.95)+.034,pegado(.4,.25,1.06,.03,.05,.95)+.056);rotulo(String(num),.5+dy/2,.36+dy/2,'#f4f4f4','#111318',c,s*xn,.62+dy,zn,0,s*Math.PI/2)}
  if(!d.sinTecho)rotulo(String(num),d.franjas?.3:.5,.4,'#f4f4f4','#111318',c,0,ty+.062,(t0+t1)/2,-Math.PI/2,Math.PI);
  if(d.rotulo)for(const s of [-1,1])rotulo(d.rotulo,.8,.17,null,color==='#eeeeee'||color==='#ffd60a'?'#111318':'#ffffff',c,s*(pegado(.72,-1.15,1.1,.03,.08,.4)),Math.min((d.banda||d.raya?.88:.8)+dy,altoEn(.95)-.12),.95,0,s*Math.PI/2);
  rotulo('VÉRTICE',1.2,.18,null,color==='#eeeeee'||color==='#ffd60a'?'#111318':'#ffffff',c,0,cola[3]-.34,cola[0]-.035,0,Math.PI);
  const volante=new THREE.Group(),yelmo=new THREE.Group();c.add(volante,yelmo);
  if(asiento){yelmo.position.set(...asiento);pieza(new THREE.SphereGeometry(.21,14,10),Q,0,0,0,yelmo)}
  const R=ponerRuedas(g,P,id===10||id===11||d.oro?mOro:mRin);
  if(d.todoterreno)for(const r of R.ruedas){r.eje.scale.set(1.12,1.18,1.18);r.eje.position.y=.575}
  return{g,c,...R,volante,yelmo,fino,alas:[alaD],alaT,calor:0,freno:0};
}
// monoplaza de los años setenta
function retro(color,dos,num){
  const g=new THREE.Group(),c=new THREE.Group();g.add(c);
  const P=phong(color,90),Q=phong(dos,90),l=lote();
  l.pon(casco([[-1.9,.3,.34,.7],[-.6,.44,.3,.82],[.9,.42,.3,.76],[2.0,.34,.34,.6],[3.0,.3,.34,.46]]),P);
  for(const s of [-1,1]){l.pon(casco([[-.76,.3,.28,.64],[.5,.34,.28,.64],[.9,.2,.3,.54]]),P,s*.68,0,0);l.pon(cubito(.5,.03,1.1),Q,s*.68,.655,-.15);
    l.pon(cubito(.02,.1,1.1),Q,s*.99,.46,-.15)}
  l.pon(casco([[-1.85,.18,.6,.84,.6],[-.9,.26,.7,1.08,.6],[-.3,.22,.8,1.22,.7]]),P);l.pon(cubito(.3,.12,.02),mNegro,0,1.06,-.29);
  l.pon(cubito(1.3,.16,.1),mCarbono,0,.55,-2.0);l.pon(new THREE.TorusGeometry(.3,.04,6,14,Math.PI),mRin,0,.86,-.1);
  for(const s of [-1,1])for(const[zr,zc]of[[1.8,1.55],[-1.3,-1.1]])for(const y of [.38,.62])barra(l,mRin,[s*.25,y,zc],[s*.9,.48,zr],.03);
  l.crea(c);
  const alaD=new THREE.Group(),ld=lote();c.add(alaD);
  ld.pon(casco([[2.6,1.2,.28,.4,.95],[3.2,1.15,.24,.3,.95]]),P);for(const s of [-1,1])ld.pon(cubito(.06,.24,.62),Q,s*1.22,.34,2.9);ld.crea(alaD);
  const alaT=new THREE.Group(),la=lote();alaT.position.set(0,1.3,-2.0);c.add(alaT);
  la.pon(cubito(2.0,.07,.6),P,0,0,0,.18);for(const s of [-1,1]){la.pon(cubito(.06,.55,.7),Q,s*1.0,-.08,0);la.pon(cubito(.06,.55,.1),mCarbono,s*.2,-.3,.1,.2)}la.crea(alaT);
  const torso=new THREE.Group();c.add(torso);const lp=lote();lp.pon(casco([[-.14,.27,.68,.92,.75],[.14,.24,.68,.88,.75]]),Q);for(const s of [-1,1]){barra(lp,Q,[s*.24,.85,0],[s*.26,.78,.3],.065);barra(lp,Q,[s*.26,.78,.3],[s*.13,.84,.52],.055)}lp.crea(torso);
  const volante=new THREE.Group();volante.position.set(0,.84,.54);c.add(volante);pieza(new THREE.TorusGeometry(.14,.025,6,16),mNegro,0,0,0,volante);
  const yelmo=new THREE.Group();yelmo.position.set(0,1.1,.04);c.add(yelmo);
  const lc=lote();lc.pon(new THREE.SphereGeometry(.23,20,16),Q);lc.pon(new THREE.SphereGeometry(.236,20,6,Math.PI*.14,Math.PI*.72,Math.PI*.36,Math.PI*.2),mVisor);lc.pon(new THREE.TorusGeometry(.228,.022,6,28),P,0,.07,0,Math.PI/2);lc.crea(yelmo);
  rotulo(String(num),.34,.36,'#f4f4f4','#111318',c,0,.73,1.6,-Math.PI/2+.12,Math.PI);
  for(const s of [-1,1])rotulo(String(num),.36,.3,'#f4f4f4','#111318',c,s*1.0,.46,-.3,0,s*Math.PI/2);
  return{g,c,...ponerRuedas(g,P,mOro),volante,yelmo,torso,alas:[alaD],alaT,calor:0,freno:0};
}
// Autos originales: formas inventadas, sin marcas ni insignias.
const perfil=(base,cab,techo,extra)=>({base:base.map(([z,w,a,b])=>[z,w,a,b,.85]),cab:cab.map(([z,w,a,b])=>[z,w,a,b,.75]),techo,...extra});
Object.assign(CARROCERIAS,{
  // Reliquia: capó muy largo, cabina alta atrás y ruedas descubiertas a medias
  12:perfil([[-2.0,.72,.42,.92],[-.9,.8,.38,.96],[.4,.66,.38,.9],[2.6,.5,.4,.84],[3.1,.46,.42,.78]],[[-1.6,.62,.92,1.2],[-1.2,.66,.92,1.6],[-.35,.66,.9,1.6],[-.1,.62,.88,1.1]],[-1.2,-.35,1.64,.56],{redondos:true,faros:'redondos',aleron:'',parrilla:true}),
  // Nocturno: prototipo muy bajo con la cabina en burbuja adelantada
  13:perfil([[-2.3,1.08,.26,.78],[-1.0,1.12,.24,.84],[.4,1.0,.24,.62],[2.0,1.1,.24,.66],[3.3,.9,.24,.36]],[[-.6,.4,.7,.78],[.2,.52,.66,1.1],[1.0,.5,.62,1.06],[1.8,.36,.6,.62]],[.3,.9,1.12,.34],{faros:'finos',aleron:'cisne',splitter:true,tomas:true,lateral:true}),
  // Colibrí: cupé corto y ligero
  16:perfil([[-1.85,.9,.36,.94],[-1.0,.98,.32,.92],[.8,.96,.3,.82],[2.1,1.0,.3,.72],[2.95,.82,.34,.56]],[[-1.55,.76,.92,1.02],[-.8,.8,.9,1.42],[.1,.8,.86,1.4],[1.05,.8,.82,.88]],[-.75,.06,1.44,.6],{faros:'rectos',aleron:'techo',dos_tonos:true,lateral:true}),
  // Cóndor: compacto de rally, corto y alto
  19:perfil([[-1.75,1.02,.46,1.12],[-1.1,1.14,.42,1.1],[.9,1.08,.42,1.0],[2.2,1.1,.42,.9],[2.85,.94,.46,.72]],[[-1.72,.88,1.08,1.4],[-1.3,.86,1.08,1.66],[0,.86,1.02,1.66],[1.0,.86,.96,1.04]],[-1.25,-.02,1.7,.68],{faros:'redondos',aleron:'techo',focosTecho:true,barro:true,lateral:true,zocalo:true,oro:true}),
  // Titán: prototipo de resistencia, cola larga y redondeada
  20:perfil([[-2.6,.86,.34,.62],[-1.4,1.1,.28,.96],[0,.98,.28,.72],[1.6,1.1,.28,.86],[3.0,.72,.3,.46]],[[-1.2,.46,.8,.96],[-.3,.56,.74,1.16],[.5,.54,.7,1.12],[1.15,.44,.68,.74]],[-.2,.35,1.18,.4],{redondos:true,faros:'redondos',aleron:'labio',franjas:true,tomas:true}),
  // Halcón: deportivo de pista con la cola alta
  21:perfil([[-2.1,1.08,.34,1.06],[-1.2,1.14,.3,1.02],[.2,.98,.3,.82],[1.9,1.04,.3,.74],[3.2,.86,.3,.5]],[[-1.1,.74,.96,1.06],[-.35,.78,.86,1.34],[.45,.76,.82,1.32],[1.35,.74,.76,.82]],[-.3,.4,1.36,.54],{faros:'finos',aleron:'cisne',splitter:true,toma:false,franja:true,oscuro:true}),
  // Escorpión: cuña muy baja con tomas laterales
  23:perfil([[-2.0,1.14,.3,.98],[-1.0,1.16,.26,.9],[.4,1.04,.26,.7],[2.0,1.06,.26,.58],[3.3,.72,.26,.36]],[[-.9,.72,.86,.94],[-.2,.72,.74,1.14],[.55,.7,.68,1.12],[1.9,.66,.6,.62]],[-.15,.5,1.16,.46],{faros:'finos',aleron:'fino',tomas:true,splitter:true,oscuro:true}),
  // Cometa: perfil de gota, futurista
  24:perfil([[-2.2,.7,.4,.86],[-1.3,1.0,.3,.94],[.6,1.08,.28,.84],[2.2,.98,.28,.62],[3.3,.5,.34,.46]],[[-1.7,.5,.86,.92],[-.7,.72,.88,1.3],[.5,.72,.82,1.3],[1.9,.5,.68,.72]],[-.5,.3,1.33,.44],{faros:'rectos',aleron:'',lateral:true,zocalo:true}),
  // Lince: sedán deportivo anguloso
  25:perfil([[-2.1,1.0,.34,1.04],[-1.2,1.1,.3,1.0],[.9,1.06,.3,.9],[2.3,1.08,.3,.8],[3.1,1.02,.34,.68]],[[-1.35,.84,1.0,1.06],[-.95,.82,.98,1.42],[.25,.82,.92,1.42],[1.05,.84,.88,.94]],[-.9,.2,1.45,.64],{faros:'dobles',aleron:'gt',splitter:true,lateral:true,parrilla:true})
,
  // Furia: cuña de motor central con alerón integrado y branquias laterales
  26:{nuevo:true,base:[[-2.1,1.1,.34,1.0],[-1.2,1.14,.3,.98],[.9,1.06,.3,.82],[2.2,1.02,.3,.66],[3.25,.9,.32,.5]].map(q=>[...q,.85]),cab:[[-1.25,.84,.94,1.0,.9],[-.6,.9,.9,1.4,.7],[.15,.9,.84,1.4,.7],[1.35,.86,.78,.82,.92]],techo:[-.58,.13,1.42,.62],aleron:'no',faros:'escamoteables',splitter:true,branquias:true,puente:true,rotulo:'AEROLUZ'},
  // Tiburón Baja: camioneta alta de desierto, con caja, barra de luces y llantas grandes
  27:{nuevo:true,bicolor:true,todoterreno:true,banda:true,raya:true,base:[[-2.2,1.1,.66,1.24],[-1.2,1.14,.62,1.24],[.4,1.06,.62,1.22],[1.8,1.12,.62,1.2],[3.2,.98,.64,1.04]].map(q=>[...q,.85]),cab:[[-.62,.92,1.2,1.26,.92],[-.5,.96,1.18,1.98,.8],[.62,.96,1.18,1.98,.8],[1.3,.92,1.16,1.22,.92]],techo:[-.5,.6,2.0,.76],aleron:'no',faros:'cuadrados',focosTecho:true,barro:false,rotulo:'TORQUE'}
});
// carrocerías del catálogo nuevo: base y cabina igual que las demás, con anchos de arriba fijos
const nueva=(base,cab,techo,extra)=>({nuevo:true,base:base.map(q=>[...q,.85]),cab:cab.map(q=>[...q,.9]),techo,...extra});
Object.assign(CARROCERIAS,{
  // cupé de drift: bajo, afilado, faldones anchos
  2:nueva([[-2.1,1.08,.32,1.0],[-1.2,1.12,.28,.98],[.6,1.04,.28,.9],[2.2,1.04,.28,.82],[3.25,.9,.3,.56]],[[-1.55,.84,.96,1.02],[-.8,.9,.92,1.42],[.2,.9,.88,1.42],[1.15,.86,.84,.9]],[-.77,.18,1.44,.66],{faros:'rasgados',aleron:'labio',splitter:true,raya:true,zocalo:true,rotulo:'KRONO'}),
  // hiperauto redondeado en dos tonos
  6:nueva([[-2.15,1.04,.32,1.08],[-1.2,1.18,.28,1.14],[.3,1.02,.28,.86],[1.8,1.16,.28,.94],[3.2,.8,.3,.52]],[[-1.0,.62,1.08,1.12],[-.2,.7,.94,1.44],[.6,.7,.86,1.4],[1.6,.66,.82,.9]],[-.16,.58,1.45,.46],{bicolor:2,faros:'finos',aleron:'labio',splitter:true,parrilla:true}),
  // motor trasero, faros redondos, alerón de cisne
  7:nueva([[-2.15,1.06,.34,.8],[-1.3,1.16,.3,1.02],[.4,.96,.3,.9],[1.8,1.08,.3,.94],[3.2,.86,.32,.56]],[[-2.0,.74,.82,.86],[-.75,.82,.96,1.46],[.05,.82,.9,1.48],[1.0,.8,.86,.92]],[-.73,.03,1.5,.58],{faros:'redondos',aleron:'cisne',splitter:true,lateral:true,rotulo:'NOVA'}),
  // muscle negro con compresor en el cofre
  4:nueva([[-2.35,1.12,.36,1.06],[-1.2,1.12,.3,1.06],[.6,1.1,.3,1.0],[2.4,1.12,.3,1.0],[3.4,1.12,.34,.94]],[[-1.75,.9,1.02,1.08],[-1.05,.9,1.0,1.44],[-.25,.9,.98,1.44],[.4,.92,.96,1.04]],[-1.03,-.27,1.46,.68],{faros:'dobles',aleron:'cola',compresor:true,parrilla:true}),
  // fastback con dos franjas
  5:nueva([[-2.15,1.1,.36,1.04],[-1.3,1.14,.3,1.06],[.3,.98,.3,.96],[1.8,1.1,.3,.94],[3.25,1.04,.32,.84]],[[-2.1,.86,1.02,1.08],[-.8,.88,1.0,1.46],[.05,.88,.94,1.46],[.8,.86,.92,1.0]],[-.78,.03,1.48,.62],{faros:'dobles',aleron:'labio',franjas:true,parrilla:true,splitter:true}),
  // sedán cuadrado de turismo con franjas diagonales
  8:nueva([[-2.15,1.06,.34,1.06],[-1.3,1.1,.3,1.06],[.6,1.04,.3,.98],[1.8,1.1,.3,.96],[3.15,1.06,.32,.88]],[[-1.35,.92,1.04,1.1],[-1.15,.92,1.02,1.66],[.45,.92,.98,1.66],[.85,.92,.96,1.04]],[-1.13,.43,1.68,.76],{faros:'dobles',aleron:'labio',banda:true,splitter:true,rotulo:'PIXEL'}),
  // cuña de acero con persianas traseras
  9:nueva([[-2.15,1.1,.34,.98],[-1.2,1.12,.3,.98],[.8,1.06,.3,.9],[2.2,1.06,.3,.82],[3.2,1.0,.32,.64]],[[-1.75,.84,.94,1.0],[-.8,.9,.94,1.38],[.15,.9,.9,1.38],[1.3,.88,.84,.9]],[-.78,.13,1.4,.66],{faros:'barra',aleron:'',persianas:true,lateral:true}),
  // sedán de rally, toma en el cofre
  10:nueva([[-2.05,1.08,.4,1.04],[-1.3,1.12,.38,1.04],[.6,1.04,.38,.96],[1.8,1.1,.38,.94],[3.15,.96,.4,.72]],[[-1.35,.86,1.02,1.08],[-.85,.9,1.0,1.5],[.25,.9,.96,1.5],[1.0,.88,.92,1.0]],[-.83,.23,1.52,.66],{faros:'rasgados',aleron:'gt',toma:true,barro:true,niebla:true,oro:true,rotulo:'KRONO'}),
  // Kitsune: cupé curvo con alerón grande
  28:nueva([[-2.1,1.06,.32,1.06],[-1.2,1.18,.3,1.14],[.4,.98,.3,.92],[1.9,1.12,.3,.92],[3.2,.82,.32,.54]],[[-1.85,.76,1.04,1.08],[-.8,.84,1.02,1.54],[.0,.84,.94,1.52],[1.15,.8,.86,.92]],[-.75,-.02,1.56,.56],{faros:'finos',aleron:'gt',splitter:true,lateral:true,parrilla:true,raya:true,rotulo:'TORQUE'}),
  // Ocaso 80: cuña muy angular de rines dorados
  31:nueva([[-2.1,1.2,.3,1.1],[-1.1,1.2,.28,1.06],[.6,1.04,.28,.82],[2.0,1.12,.28,.6],[3.4,1.06,.3,.38]],[[-.95,.78,1.02,1.08],[-.3,.82,.92,1.32],[.3,.82,.84,1.32],[1.5,.8,.72,.76]],[-.28,.28,1.34,.58],{faros:'escamoteables',aleron:'gt',splitter:true,branquias:true,oro:true}),
  // Mantarraya: nariz larga, salpicaderas marcadas, escapes laterales
  32:nueva([[-2.1,1.0,.34,.94],[-1.3,1.18,.3,1.1],[-.4,.88,.3,.86],[1.8,1.16,.3,1.02],[3.55,.62,.32,.5]],[[-1.6,.7,.96,1.0],[-1.3,.76,.94,1.36],[-.6,.78,.9,1.36],[.2,.74,.88,.94]],[-1.28,-.62,1.38,.56],{faros:'redondos',aleron:'labio',branquias:true,escapes:true,parrilla:true}),
  // Duna: cuña corta de rally con parabrisas envolvente
  33:nueva([[-1.5,1.14,.42,1.12],[-.9,1.18,.38,1.1],[.6,.98,.36,.86],[1.8,1.1,.36,.82],[2.8,.86,.4,.52]],[[-.95,.96,1.08,1.14],[-.55,1.02,1.0,1.52],[.25,1.02,.9,1.52],[1.2,.78,.82,.88]],[-.53,.23,1.54,.72],{faros:'escamoteables',aleron:'labio',barro:true,niebla:true,banda:true,oro:true,rotulo:'AEROLUZ'})
});
Object.assign(CARROCERIAS,{
  // Orca: auto de pista, frente ancho, cofre negro y alerón elevado
  36:nueva([[-2.3,1.18,.32,.9],[-1.3,1.2,.3,1.02],[.3,.94,.3,.82],[1.8,1.2,.3,.96],[3.1,1.18,.28,.62]],[[-1.3,.6,.96,1.02],[-.55,.72,.92,1.46],[.3,.72,.9,1.46],[1.2,.7,.84,.9]],[-.52,.27,1.48,.46],{faros:'cuadrados',aleron:'cisne',splitter:true,capo:true,tomas:true}),
  // Avispa: corto y redondo, tipo targa
  37:nueva([[-1.8,.9,.36,.96],[-1.2,1.06,.3,1.06],[.4,.96,.3,.92],[1.8,1.06,.3,.92],[2.7,.78,.36,.72]],[[-1.1,.74,1.02,1.08],[-.65,.82,.98,1.54],[.2,.82,.96,1.54],[.95,.76,.9,.98]],[-.6,.14,1.56,.56],{faros:'redondos',aleron:'',dos_tonos:true}),
  // Chispa: compacto corto y alto con alerón
  39:nueva([[-1.75,1.02,.36,1.12],[-1.1,1.1,.32,1.12],[.6,1.02,.3,1.0],[1.9,1.08,.3,.94],[2.55,.84,.36,.72]],[[-1.65,.84,1.08,1.14],[-1.4,.9,1.04,1.74],[.1,.9,1.0,1.72],[1.05,.86,.94,1.02]],[-1.38,.08,1.76,.62],{faros:'redondos',aleron:'gt',splitter:true,parrilla:true}),
  // Cajón: sedán de líneas rectas
  40:nueva([[-2.3,1.1,.34,1.06],[-1.2,1.1,.3,1.06],[.6,1.1,.3,1.04],[2.0,1.1,.3,1.02],[3.05,1.1,.32,.98]],[[-1.25,.94,1.06,1.1],[-1.15,.96,1.04,1.6],[.35,.96,1.04,1.6],[.65,.94,1.02,1.08]],[-1.13,.33,1.62,.8],{faros:'dobles',aleron:'labio',parrilla:true,splitter:true}),
  // Burbuja: hatch alto de techo en otro color
  41:nueva([[-1.9,1.04,.36,1.18],[-1.2,1.16,.32,1.16],[.5,1.0,.32,1.0],[1.9,1.14,.32,.94],[2.85,.86,.38,.62]],[[-1.85,.86,1.12,1.2],[-1.55,.9,1.06,1.82],[-.2,.9,.98,1.76],[1.4,.84,.9,.98]],[-1.52,-.22,1.84,.62],{faros:'rectos',aleron:'labio',dos_tonos:true,splitter:true}),
  // Trébol: descapotable clásico de nariz larga y redonda
  42:nueva([[-2.15,.76,.42,.8],[-1.3,1.04,.32,1.04],[-.3,.82,.3,.84],[1.8,1.02,.32,1.0],[3.15,.56,.4,.68]],[[-.9,.7,.86,.9],[-.5,.74,.82,1.3],[.35,.74,.82,1.34],[.75,.72,.82,.9]],[-.82,-.68,1.36,.5],{faros:'redondos',aleron:'',parrilla:true,sinTecho:true}),
  // Trueno: cupé clásico curvo con dos franjas
  43:nueva([[-2.0,.84,.4,.92],[-1.3,1.12,.32,1.12],[-.2,.86,.3,.9],[1.8,1.04,.32,.92],[3.35,.56,.38,.54]],[[-1.75,.62,.98,1.02],[-.85,.74,.92,1.46],[-.15,.74,.86,1.44],[.65,.7,.84,.92]],[-.82,-.17,1.48,.5],{faros:'redondos',aleron:'',franjas:true})
});
// rediseño: nueve autos que se parecían a otros, con silueta propia
Object.assign(CARROCERIAS,{
  // Lince: sedán de tres volúmenes, cajuela larga y plana
  25:nueva([[-2.45,1.08,.34,1.16],[-1.2,1.1,.3,1.16],[.7,1.04,.3,1.0],[2.2,1.08,.3,.9],[3.15,1.02,.32,.8]],[[-1.0,.88,1.12,1.18],[-.6,.86,1.08,1.68],[.45,.86,1.02,1.68],[1.15,.86,.96,1.04]],[-.58,.43,1.7,.66],{faros:'dobles',aleron:'',splitter:true,parrilla:true,lateral:true}),
  // Kitsune: dos puertas corto, cola levantada en pico
  28:nueva([[-1.7,1.14,.42,1.34],[-1.15,1.16,.3,1.08],[.4,.98,.3,.9],[1.9,1.1,.3,.86],[2.75,.82,.34,.56]],[[-1.05,.74,1.06,1.1],[-.4,.8,1.0,1.52],[.2,.8,.94,1.5],[1.1,.78,.86,.92]],[-.38,.18,1.53,.54],{faros:'finos',aleron:'labio',splitter:true,raya:true,rotulo:'TORQUE'}),
  // Glaciar: compacto de rally alto y cuadrado, cola recta
  10:nueva([[-1.75,1.12,.5,1.3],[-1.2,1.14,.46,1.28],[.8,1.1,.46,1.2],[2.2,1.1,.46,1.14],[2.8,1.06,.5,1.02]],[[-1.74,1.0,1.26,1.9],[-1.6,1.02,1.24,1.98],[.55,1.02,1.18,1.98],[1.05,.98,1.14,1.2]],[-1.58,.52,2.0,.84],{faros:'cuadrados',aleron:'no',focosTecho:true,dosFocos:true,barro:true,oro:true,parrilla:true,rotulo:'KRONO'}),
  // Cronos 81: todo en ángulo recto, frente alto y plano, cabina chica
  9:nueva([[-2.15,1.16,.34,1.14],[-1.2,1.16,.3,1.14],[.8,1.16,.3,1.04],[2.2,1.16,.3,1.04],[3.2,1.16,.32,1.04]],[[-.92,.96,1.1,1.14],[-.88,.98,1.1,1.5],[.42,.98,1.04,1.5],[.62,.96,1.0,1.06]],[-.86,.4,1.52,.86],{faros:'barra',aleron:'',lateral:true,parrilla:true}),
  // Furia: muy bajo, cola muy ancha y tomas grandes
  26:nueva([[-2.1,1.34,.26,.9],[-1.2,1.36,.22,.96],[.5,.94,.22,.64],[2.1,.98,.22,.54],[3.35,.78,.24,.34]],[[-1.0,.66,.9,.94],[-.35,.72,.74,1.14],[.35,.72,.66,1.12],[1.55,.66,.6,.64]],[-.33,.33,1.16,.48],{faros:'finos',aleron:'',splitter:true,bocas:true,rotulo:'AEROLUZ'}),
  // Espectro 67: cofre largo, cabina atrás y lomo pintado en una línea hasta la cola
  5:nueva([[-2.3,1.16,.36,1.22],[-1.3,1.18,.3,1.14],[.3,.98,.3,.9],[1.8,1.08,.3,.9],[3.35,1.06,.32,.84]],[[-1.6,.86,1.1,1.2],[-.55,.88,.98,1.62],[.15,.88,.94,1.6],[.85,.86,.9,.96]],[-.55,.12,1.61,.64],{faros:'rectos',aleron:'cola',franjas:true,lomo:true}),
  // Cajón: vagoneta cuadrada
  40:nueva([[-2.35,1.12,.34,1.08],[-1.2,1.12,.3,1.08],[.6,1.12,.3,1.04],[2.0,1.12,.3,1.02],[3.05,1.12,.32,.98]],[[-2.33,.98,1.06,1.68],[-2.25,.98,1.06,1.72],[.45,.98,1.04,1.72],[1.0,.94,1.02,1.08]],[-2.22,.42,1.74,.84],{faros:'dobles',aleron:'no'}),
  // Colina: hatchback de rally, portón inclinado y alerón en el techo
  11:nueva([[-1.7,1.14,.42,1.1],[-1.15,1.18,.4,1.08],[.4,1.02,.4,.94],[1.9,1.12,.4,.9],[2.95,.92,.44,.66]],[[-1.68,.86,1.06,1.14],[-.95,.9,1.02,1.62],[0,.9,.96,1.6],[1.15,.84,.9,.96]],[-.92,0,1.63,.66],{faros:'redondos',aleron:'techo',barro:true,oro:true,banda:true,rotulo:'NOVA'}),
  // Burbuja: chiquito, cabina de domo y salpicaderas redondas
  41:nueva([[-1.6,.7,.5,.86],[-1.15,1.12,.34,1.16],[.2,1.06,.3,1.06],[1.6,1.12,.34,1.0],[2.4,.62,.5,.66]],[[-1.3,.7,1.0,1.2],[-.7,.82,1.0,1.8],[.3,.82,.96,1.8],[1.15,.66,.9,.96]],[-.6,.2,1.93,.4],{faros:'redondos',aleron:'no',dos_tonos:true,domo:true})
});
// Vértex X: cola redondeada con caderas marcadas; su firma (luces en X y franjas) la pone firmaVertex
CARROCERIAS[51]=nueva([[-2.0,.8,.42,.84],[-1.3,1.26,.27,1.1],[.4,.92,.26,.72],[2.0,1.14,.26,.78],[3.3,.7,.26,.4]],[[-1.3,.34,.98,1.04],[-.2,.7,.82,1.3],[.8,.68,.72,1.28],[2.0,.5,.62,.68]],[-.05,.75,1.33,.42],{faros:'finos',aleron:'',splitter:true,lateral:true});
// todos comparten el acabado nuevo, menos Reliquia, que lleva las ruedas al aire
for(const k in CARROCERIAS)if(k!=='12')CARROCERIAS[k].nuevo=true;
// Saeta: monoplaza en cuña de la época del turbo
function saeta(color,dos,num){
  const g=new THREE.Group(),c=new THREE.Group();g.add(c);
  const P=phong(color,100),Q=phong(dos,90),l=lote();
  l.pon(casco([[-1.8,.34,.3,.58],[-.5,.4,.28,.66],[.9,.36,.28,.6],[2.2,.24,.28,.46],[3.3,.14,.26,.34]]),P);
  for(const s of [-1,1]){l.pon(casco([[-.77,.22,.26,.5],[-.4,.32,.24,.56],[.8,.3,.24,.5]]),P,s*.7,0,0);l.pon(cubito(.5,.02,.7),mNegro,s*.7,.575,-.2);
    l.pon(cubito(.05,.05,1.5),Q,s*1.0,.4,0);l.pon(new THREE.CylinderGeometry(.09,.09,.4,10),mRin,s*.22,.5,-2.0,Math.PI/2)}
  l.pon(casco([[-1.3,.14,.56,.8,.6],[-.3,.2,.6,1.1,.6]]),Q);l.pon(cubito(1.5,.06,2.6),mCarbono,0,.22,-.2);
  for(const s of [-1,1])for(const[zr,zc]of[[1.8,1.5],[-1.3,-1.1]])barra(l,mCarbono,[s*.22,.5,zc],[s*.9,.48,zr],.035);
  l.crea(c);
  const alaD=new THREE.Group(),ld=lote();c.add(alaD);
  ld.pon(cubito(2.4,.05,.5),P,0,.24,3.1,-.1);for(const s of [-1,1])ld.pon(cubito(.06,.3,.6),Q,s*1.2,.32,3.05);ld.crea(alaD);
  const alaT=new THREE.Group(),la=lote();alaT.position.set(0,1.18,-2.05);c.add(alaT);
  la.pon(cubito(1.52,.06,.72),P,0,0,0,.2);for(const s of [-1,1]){la.pon(cubito(.06,.66,.82),P,s*.76,-.14,0);la.pon(cubito(.06,.62,.1),mCarbono,s*.18,-.36,.1,.2)}la.crea(alaT);
  return abierto(g,c,P,Q,color,dos,num,alaD,alaT,.02);
}
// Kart: chasis plano, asiento y volante a la vista; la misma huella que los demás
function kart(color,dos,num){
  const g=new THREE.Group(),c=new THREE.Group();g.add(c);
  const P=phong(color,100),Q=phong(dos,90),l=lote();
  l.pon(cubito(1.3,.08,3.6),mCarbono,0,.3,.3);
  for(const s of [-1,1]){l.pon(casco([[-.76,.2,.3,.62],[.6,.24,.3,.62],[1.1,.14,.3,.52]]),P,s*.86,0,0);barra(l,mRin,[s*.6,.36,-1.5],[s*.6,.36,2.2],.05);barra(l,mRin,[s*.6,.4,1.8],[s*1.0,.48,1.8],.05);barra(l,mRin,[s*.6,.4,-1.3],[s*1.0,.48,-1.3],.05)}
  l.pon(casco([[1.9,.5,.3,.56],[2.7,.4,.3,.5],[3.1,.24,.3,.4]]),P);
  l.pon(cubito(.7,.1,.6),Q,0,.46,-.25);l.pon(cubito(.7,.6,.1),Q,0,.74,-.6,-.2);
  l.pon(new THREE.CylinderGeometry(.22,.22,.6,10),mRin,.35,.55,-1.2,0,0,Math.PI/2);
  barra(l,mNegro,[0,.36,1.5],[0,.82,.75],.045);
  for(const s of [-1,1])barra(l,mRin,[s*.6,.36,-1.45],[s*.6,.5,-1.9],.05); // sostiene la defensa trasera
  l.crea(c);
  const alaD=new THREE.Group(),ld=lote();c.add(alaD);ld.pon(cubito(2.1,.12,.3),mCarbono,0,.34,3.2);ld.crea(alaD);
  const alaT=new THREE.Group(),la=lote();alaT.position.set(0,.5,-1.9);c.add(alaT);la.pon(cubito(1.9,.14,.2),P);la.crea(alaT);
  return abierto(g,c,P,Q,color,dos,num,alaD,alaT,0);
}
// piloto, volante y número de los autos abiertos nuevos
function abierto(g,c,P,Q,color,dos,num,alaD,alaT,sube){
  const torso=new THREE.Group();c.add(torso);const lp=lote();lp.pon(casco([[-.3,.27,.6,.96,.75],[.1,.24,.6,.92,.75]]),Q);
  for(const s of [-1,1]){barra(lp,Q,[s*.24,.88,-.05],[s*.28,.76,.3],.065);barra(lp,Q,[s*.28,.76,.3],[s*.13,.84,.68],.055);barra(lp,Q,[s*.15,.55,-.1],[s*.2,.48,1.1],.08)}lp.crea(torso);
  const volante=new THREE.Group();volante.position.set(0,.84+sube,.72);c.add(volante);pieza(new THREE.TorusGeometry(.14,.025,6,16),mNegro,0,0,0,volante);
  const yelmo=new THREE.Group();yelmo.position.set(0,1.14+sube,-.12);c.add(yelmo);
  const lc=lote();lc.pon(new THREE.SphereGeometry(.23,16,12),Q);lc.pon(new THREE.SphereGeometry(.236,16,6,Math.PI*.14,Math.PI*.72,Math.PI*.36,Math.PI*.2),mVisor);lc.crea(yelmo);
  {const a=topeDe(c,0,2.2,.5),b=topeDe(c,0,2.5,a);rotulo(String(num),.3,.3,'#f4f4f4','#111318',c,0,(a+b)/2+.035,2.35,-Math.PI/2+Math.atan((a-b)/.3),Math.PI)}
  return{g,c,...ponerRuedas(g,P,mRin),volante,yelmo,torso,alas:[alaD],alaT,calor:0,freno:0};
}
// crea el modelo 3D de un auto del catálogo
function carroceria(modelo,color,num=7,segundo){
  const dos=segundo||(modelo===51?'#f4f4f4':'#e1261c'); // sin secundario elegido, el rojo de siempre (blanco en el Vértex X)
  const a=CARROCERIAS[modelo]&&CARROCERIAS[modelo].propio?CARROCERIAS[modelo].propio(color,segundo,num):modelo===0?monoplaza(color,dos,num):modelo===1?retro(color,dos,num):modelo===15?kart(color,dos,num):modelo===18?saeta(color,dos,num):cerrado(modelo,color,dos,num);
  if(modelo===51)firmaVertex(a,dos);
  a.color=color;return a;
}
// franjas pegadas a la carrocería y luces traseras en X
function firmaVertex(a,dos){
  a.g.updateMatrixWorld(true);
  const mallas=[];a.g.traverse(o=>{if(o.isMesh)mallas.push(o)});
  const ray=new THREE.Raycaster(),toca=(o,d)=>{ray.set(new THREE.Vector3(...o),new THREE.Vector3(...d));const h=ray.intersectObjects(mallas)[0];return h&&h.point};
  const l=lote(),P=phong(dos,90),m=new THREE.Object3D();
  const franja=(de,al,pasos,ancho)=>{let p;for(let i=0;i<=pasos;i++){const q=toca([de[0]+(al[0]-de[0])*i/pasos,5,de[1]+(al[1]-de[1])*i/pasos],[0,-1,0]);
    if(p&&q){m.position.copy(p).add(q).multiplyScalar(.5);m.position.y+=.015;m.lookAt(q.x,q.y+.015,q.z);
      l.pon(cubito(ancho,.025,p.distanceTo(q)+.02),P,m.position.x,m.position.y,m.position.z,m.rotation.x,m.rotation.y,m.rotation.z)}p=q}};
  for(const s of [-1,1])franja([s*.55,2.9],[0,2.1],5,.09);
  franja([0,-1],[0,-1.98],7,.34);
  for(const s of [-1,1]){const h=toca([s*.62,.66,-6],[0,0,1]),z=(h?h.z:-2.16)-.05;
    l.pon(cubito(.52,.3,.02),mNegro,s*.62,.66,z+.012);for(const k of [-1,1])l.pon(cubito(.4,.065,.03),mLuz,s*.62,.66,z-.015,0,0,k*.62)}
  l.crea(a.c);
}
// Marca de VÉRTICE X (V negra sobre X blanca); la usan la portada, el menú y el celular.
window.MARCA_X='<path stroke="#D50F1F" stroke-width="26" paint-order="stroke" d="M143 161H197L433 519L297 720H144L337 440ZM767 161H713L477 519L613 720H766L573 440Z" fill="#fff"/><path stroke="#D50F1F" stroke-width="26" paint-order="stroke" d="M158 60H320L455 252L595 60H752L455 483Z" fill="#17181c"/>';
// el mismo escudo para fondos claros (menú y celular): la X blanca queda dentro del rojo
window.ESCUDO='<svg class="vx" viewBox="8 8 172 200" role="img"><title>X</title><path d="M12 40H176L160 156 94 204 28 156Z" fill="#D50F1F"/><g transform="translate(28,14) scale(.2121) translate(-143,-60)">'+window.MARCA_X+'</g></svg>';
