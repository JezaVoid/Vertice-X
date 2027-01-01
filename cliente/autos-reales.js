// Carrocerías con proporciones de auto de calle: perfil de lado con bordes redondeados. Solo visual.
(function(){
const cara=(a,b,c,d)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([a,b,c,a,c,d].flat(),3));g.computeVertexNormals();return g};
// perfil [z,y] extruido; se angosta en las puntas (vista de arriba) y hacia el techo
function solido(pts,ancho,y0,cae,puntas){
  const b=.07,g=new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),{depth:ancho-2*b,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:1});
  g.rotateY(-Math.PI/2);g.translate((ancho-2*b)/2,0,0);
  const q=g.attributes.position;
  for(let i=0;i<q.count;i++){const z=q.getZ(i),t=puntas?Math.max(0,(z-2.2)/.8,(-1.8-z)/.6):0;q.setX(i,q.getX(i)*(1-cae*Math.max(0,q.getY(i)-y0))*(1-.14*t*t))}
  g.computeVertexNormals();return g}
// cuerpo bajo: defensa trasera, pasos de rueda redondos, defensa delantera y la línea de arriba
function bajo(atras,frente,arriba,r){
  const p=[[atras+.1,.34]];
  for(const c of RUEDA_Z)for(let k=0;k<=8;k++){const t=(195-k*26.25)*Math.PI/180;p.push([c+Math.cos(t)*r,.485*(r/.55)+Math.sin(t)*r])}
  return p.concat([[frente-.12,.32],[frente,.48]],arriba,[[atras,.6]])}
const arco=d=>d.llanta?.55*d.llanta+.03:.55;
function armar(d,color,segundo,num){
  const g=new THREE.Group(),c=new THREE.Group();g.add(c);
  const alaD=new THREE.Group(),alaT=new THREE.Group(),volante=new THREE.Group(),yelmo=new THREE.Group();
  const P=phong(color,90),oscuro=phong('#1b1d22',20),cromo=phong('#c9ced6',120);
  let l=lote();
  const B=(w,h,p,m,x,y,z,rx=0,ry=0,rz=0)=>l.pon(cubito(w,h,p),m,x,y,z,rx,ry,rz);
  const par=f=>{f(-1);f(1)};
  l.pon(solido(bajo(d.atras,d.frente,d.arriba,arco(d)),2.3,.8,.1,true),P);
  // cabina: techo de la pintura, vidrios encima de cada cara; los descapotables no llevan
  const[a,b,cc,e]=d.cab,y0=a[1],W=2.02,cae=.3,X=(s,y)=>s*(W/2)*(1-cae*Math.max(0,y-y0));
  if(!d.abierto){
  l.pon(solido(d.cab,W,y0,cae),P);
  const en=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  for(const[p,q,dz]of[[e,cc,.02],[a,b,-.02]]){const i=en(p,q,.08),j=en(p,q,.9);
    l.pon(cara([X(-1,i[1])+.12,i[1]+.012,i[0]+dz],[X(1,i[1])-.12,i[1]+.012,i[0]+dz],[X(1,j[1])-.12,j[1]+.012,j[0]+dz],[X(-1,j[1])+.12,j[1]+.012,j[0]+dz]),mCristal)}
  const lo=y0+.06,hi=b[1]-.1,zf=y=>e[0]+(cc[0]-e[0])*(y-e[1])/(cc[1]-e[1]),za=y=>a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);
  par(s=>{const v=(z,y)=>[X(s,y)+s*.012,y,z],cortes=[null,...d.postes,null];
    for(let k=0;k<cortes.length-1;k++){const i=cortes[k],j=cortes[k+1];
      const z0=y=>i===null?za(y)+.14:i+.05,z1=y=>j===null?zf(y)-.12:j-.05;
      const q=[v(z0(lo),lo),v(z1(lo),lo),v(z1(hi),hi),v(z0(hi),hi)];l.pon(cara(...(s>0?[q[0],q[3],q[2],q[1]]:q)),mCristal)}});
  }else{ // parabrisas, asientos y arcos de seguridad
    l.pon(cara([-.88,y0,e[0]],[.88,y0,e[0]],[.8,cc[1],cc[0]],[-.8,cc[1],cc[0]]),mCristal);
    B(1.64,.05,.06,cromo,0,cc[1],cc[0]);par(s=>{barra(l,cromo,[s*.88,y0,e[0]],[s*.8,cc[1],cc[0]],.035);B(.5,.5,.14,oscuro,s*.45,y0+.12,a[0]+.55,-.15);l.pon(new THREE.TorusGeometry(.24,.05,4,7,Math.PI),cromo,s*.45,y0+.2,a[0]+.25)});
    B(1.75,.03,1.5,oscuro,0,y0+.005,(a[0]+e[0])/2+.1)}
  par(s=>{
    // espejos, línea de puerta, manija y faldón
    B(.1,.05,.12,oscuro,s*1.1,y0+.05,e[0]-.3);B(.2,.14,.18,P,s*1.24,y0+.11,e[0]-.3);
    for(const z of d.puertas){B(.012,.5,.022,oscuro,s*1.153,.76,z)}
    for(const z of d.puertas.slice(1))B(.02,.045,.2,cromo,s*1.158,y0-.14,z+.22);
    B(.08,.16,1.9,oscuro,s*1.12,.36,.25);
    for(const z of PIEZAS.sinAletas?[]:RUEDA_Z)l.pon(new THREE.TorusGeometry(arco(d)+.03,.045,3,9,Math.PI),oscuro,s*1.14,.485*(arco(d)/.55),z,0,Math.PI/2);
    // faros delante y calaveras atrás
    d.faro&&B(d.faro[0],d.faro[1],.06,mFaro,s*.68,d.faro[2],d.frente-.005,0,s*.16);
    B(d.cala[0],d.cala[1],.06,mLuz,s*.72,d.cala[2],d.atras-.015);
    if(!PIEZAS.sinEscape)l.pon(new THREE.CylinderGeometry(.075,.075,.16,8),cromo,s*.62,.4,d.atras+.04,Math.PI/2)});
  B(1.55,.4,3.7,oscuro,0,.62,.25); // que no se vea a través de los pasos de rueda
  if(d.reja){B(.82,d.reja,.05,oscuro,0,.6,d.frente+.005);B(.86,.025,.06,cromo,0,.6+d.reja/2,d.frente+.01)} // parrilla
  B(1.7,.14,.08,oscuro,0,.39,d.frente-.06);B(1.8,.18,.1,oscuro,0,.42,d.atras+.06); // defensas
  B(.5,.16,.02,cromo,0,.7,d.atras-.02); // placa sin texto
  if(d.extra)d.extra({l,B,par,P,oscuro,cromo});
  l.crea(c);
  l=lote();B(1.8,.05,.2,oscuro,0,.28,d.frente-.1);l.crea(alaD);
  l=lote();const[w,h,y,z]=d.aleron||[0,0,1.1,-2];alaT.position.set(0,y,z);
  if(d.aleron&&!PIEZAS.sinAleron){B(w,.045,h,P,0,0,0,.12);if(d.patas)par(s=>B(.06,d.patas,.12,oscuro,s*w*.32,-d.patas/2,0));l.crea(alaT)}
  c.add(alaD,alaT,volante,yelmo);
  for(const s of [-1,1])rotulo(String(num),.42,.3,'#f4f4f4','#111318',c,s*1.175,.74,.2,0,s*Math.PI/2);
  const R=ponerRuedas(g,P,mRin);
  for(const r of R.ruedas){r.eje.position.x=Math.sign(r.eje.position.x)*1.08;if(d.llanta){r.eje.scale.setScalar(d.llanta);r.eje.position.y=.485*d.llanta}}
  if(d.abierto){volante.position.set(-.45,1.12,.4);pieza(new THREE.TorusGeometry(.14,.025,4,10),mNegro,0,0,0,volante);yelmo.position.set(-.45,1.4,-.35);pieza(new THREE.SphereGeometry(.21,10,8),oscuro,0,0,0,yelmo)}
  return{g,c,...R,volante,yelmo,alas:[alaD],alaT,calor:0,freno:0};
}
const D={
  // cupé: cofre largo y techo que cae hasta una cola corta
  Kitsune:{atras:-2.3,frente:3.0,arriba:[[2.92,.76],[2.5,1.03],[1.15,1.1],[-1.6,1.12],[-2.22,1.14]],
    cab:[[-1.8,1.04],[-.75,1.62],[.15,1.63],[1.12,1.04]],postes:[-.45],puertas:[-.45,1.05],faro:[.46,.13,.76],cala:[.56,.12,.95],reja:.18,aleron:[1.7,.24,1.19,-2.14]},
  // vagoneta: techo largo y puerta trasera casi recta
  Kuroki:{atras:-2.4,frente:2.95,arriba:[[2.86,.82],[2.45,.98],[1.2,1.1],[-2.36,1.14]],
    cab:[[-2.34,1.06],[-2.02,1.7],[.2,1.74],[1.16,1.06]],postes:[-1.35,-.2],puertas:[-1.15,-.2,1.05],faro:[.5,.16,.8],cala:[.2,.42,.9],reja:.24,aleron:[1.55,.26,1.74,-2.12],
    extra:({B,par,oscuro})=>par(s=>B(.06,.05,1.9,oscuro,s*.6,1.82,-.9))},
  // superdeportivo de motor central: muy bajo, cabina adelante y tomas laterales
  'Escorpión':{atras:-2.3,frente:3.05,arriba:[[3.0,.62],[2.3,1.04],[1.3,1.08],[-1.2,1.14],[-2.24,1.1]],
    cab:[[-1.45,1.02],[-.25,1.46],[.45,1.47],[1.65,.94]],postes:[],puertas:[-.5,1.05],faro:[.5,.07,.64],cala:[.62,.08,.93],reja:.1,aleron:[1.9,.26,1.14,-2.16],
    extra:({B,par,oscuro})=>{par(s=>B(.03,.26,.55,oscuro,s*1.16,.78,-.55));for(let k=0;k<4;k++)B(1.0,.02,.09,oscuro,0,1.135-k*.004,-1.45-k*.17)}}};

// sedán, pickup, camioneta, descapotable… misma construcción, distinto perfil
const faros={faro:[.46,.14,.78],cala:[.5,.13,.94],reja:.2},barras=({B,par,oscuro},y,z,largo)=>par(s=>B(.06,.05,largo,oscuro,s*.62,y,z));
const rejillas=({B,oscuro},y,z)=>{for(let k=0;k<4;k++)B(1.5,.03,.1,oscuro,0,y+k*.07,z+k*.17)};
const antiniebla=({l,B,par,oscuro},y,z)=>{B(1.3,.05,.06,oscuro,0,y,z);for(const x of [-.45,-.15,.15,.45])B(.22,.18,.08,mFaro,x,y+.12,z)};
Object.assign(D,{
  // descapotable clásico
  Avispa:{...faros,abierto:true,atras:-2.2,frente:2.9,arriba:[[2.82,.8],[2.3,1.05],[.95,1.12],[-1.3,1.12],[-2.1,1.08]],cab:[[-1.0,1.08],[-.8,1.3],[.55,1.6],[.95,1.1]],postes:[],puertas:[-.6,.75]},
  // sedán deportivo de cuatro puertas con alerón sobre patas
  'Baviera GT':{...faros,atras:-2.4,frente:3.0,arriba:[[2.94,.82],[2.6,1.0],[1.1,1.12],[-1.5,1.16],[-2.36,1.14]],cab:[[-1.55,1.1],[-.95,1.66],[.35,1.68],[1.12,1.08]],postes:[-.3],puertas:[-1.1,-.2,.95],aleron:[1.95,.32,1.5,-2.1],patas:.36},
  // urbano corto y alto
  Chispa:{...faros,atras:-2.0,frente:2.55,arriba:[[2.48,.86],[2.2,1.06],[1.35,1.14],[-1.95,1.18]],cab:[[-1.95,1.1],[-1.7,1.92],[.35,1.94],[1.3,1.1]],postes:[-.4],puertas:[-.6,.95],cala:[.18,.36,.95]},
  // mini cupé redondeado
  'Colibrí':{...faros,atras:-1.8,frente:2.4,arriba:[[2.3,.8],[2.15,1.05],[1.35,1.14],[-1.75,1.14]],cab:[[-1.7,1.08],[-1.25,1.95],[.1,1.97],[1.3,1.1]],postes:[-.5],puertas:[-.5,.85],faro:[.26,.26,.82]},
  // hatchback de rally
  Colina:{...faros,atras:-2.05,frente:2.85,arriba:[[2.8,.84],[2.4,1.08],[1.15,1.14],[-1.98,1.18]],cab:[[-2.0,1.1],[-1.55,1.76],[.15,1.78],[1.15,1.1]],postes:[-.55],puertas:[-.55,1.0],aleron:[1.75,.36,1.84,-1.66],cala:[.2,.36,.95],
    extra:x=>{antiniebla(x,.6,2.98);x.par(s=>x.B(.45,.42,.05,x.oscuro,s*.92,.42,-1.98))}},
  // gran turismo de cofre larguísimo y cabina atrás
  'Coloso V16':{...faros,atras:-2.4,frente:3.05,arriba:[[3.0,.74],[2.6,1.04],[.3,1.14],[-1.6,1.18],[-2.34,1.04]],cab:[[-1.85,1.1],[-.95,1.56],[-.3,1.57],[.45,1.11]],postes:[],puertas:[-1.05,.35],faro:[.3,.2,.78],
    extra:({B,par,cromo,oscuro})=>{B(.5,.03,1.4,oscuro,0,1.14,1.5);par(s=>{for(let k=0;k<4;k++)B(.05,.06,.22,cromo,s*1.17,.82,.7+k*.3)})}},
  // liftback japonés de los noventa con alerón ancho
  Cometa:{...faros,atras:-2.25,frente:3.0,arriba:[[2.9,.7],[2.3,1.05],[1.3,1.08],[-2.15,1.2]],cab:[[-2.1,1.16],[-.55,1.64],[.25,1.63],[1.4,1.06]],postes:[-.4],puertas:[-.5,1.0],faro:[.55,.09,.68],cala:[.8,.11,1.0],aleron:[2.1,.3,1.5,-2.05],patas:.3},
  // sedán cuadrado de los ochenta
  'Cronos 81':{...faros,atras:-2.35,frente:2.95,arriba:[[2.93,1.0],[2.85,1.1],[1.15,1.14],[-2.33,1.16]],cab:[[-1.35,1.12],[-1.2,1.78],[.55,1.78],[.9,1.12]],postes:[-.3],puertas:[-1.05,-.25,.8],faro:[.4,.2,.82],cala:[.62,.2,.92],reja:.3},
  // camioneta 4x4 alta
  'Cóndor':{...faros,llanta:1.12,atras:-2.2,frente:2.8,arriba:[[2.76,1.02],[2.55,1.28],[1.2,1.34],[-2.16,1.36]],cab:[[-2.18,1.28],[-2.05,2.12],[.5,2.14],[1.15,1.28]],postes:[-1.15,-.1],puertas:[-1.05,-.1,.95],faro:[.42,.2,.98],cala:[.16,.5,1.05],reja:.34,
    extra:x=>{barras(x,2.22,-.8,2.1);antiniebla(x,2.17,.35);x.l.pon(new THREE.CylinderGeometry(.46,.46,.22,10),x.oscuro,0,1.05,-2.34,Math.PI/2)}},
  // pickup de cabina sencilla
  Duna:{...faros,llanta:1.1,atras:-2.4,frente:2.9,arriba:[[2.86,.98],[2.6,1.24],[1.2,1.3],[-2.36,1.28]],cab:[[-.55,1.24],[-.45,2.0],[.6,2.0],[1.2,1.24]],postes:[],puertas:[-.35,.95],faro:[.44,.2,.94],cala:[.16,.4,1.0],reja:.32,
    extra:({B,par,oscuro,P})=>{B(1.85,.03,1.55,oscuro,0,1.3,-1.45);par(s=>B(.12,.14,1.7,P,s*1.04,1.36,-1.45));B(2.1,.14,.12,P,0,1.36,-2.3)}},
  // muscle: cofre largo con toma de aire y cola alta
  Furia:{...faros,atras:-2.35,frente:3.05,arriba:[[3.02,.98],[2.85,1.1],[.6,1.14],[-1.5,1.22],[-2.3,1.2]],cab:[[-1.7,1.16],[-.8,1.6],[-.05,1.6],[.65,1.12]],postes:[],puertas:[-.95,.5],faro:[.2,.2,.84],cala:[.7,.18,.98],reja:.34,aleron:[2.0,.22,1.32,-2.22],
    extra:({B,oscuro,P})=>{B(.7,.16,.9,P,0,1.2,1.45);B(.58,.09,.03,oscuro,0,1.22,1.91);for(const x of [-.55,.55])B(.14,.012,2.2,oscuro,x,1.15,1.75)}},
  // cupé curvo de motor delantero
  'Halcón':{...faros,atras:-2.3,frente:3.05,arriba:[[2.95,.66],[2.55,.94],[1.8,1.12],[.5,1.1],[-1.4,1.18],[-2.22,1.02]],cab:[[-1.75,1.12],[-.75,1.62],[0,1.62],[.8,1.09]],postes:[],puertas:[-.8,.8],faro:[.34,.16,.72]},
  // sedán de tres volúmenes con cajuela larga
  Lince:{...faros,atras:-2.45,frente:2.9,arriba:[[2.84,.86],[2.5,1.06],[1.15,1.14],[-2.42,1.2]],cab:[[-1.2,1.16],[-.75,1.82],[.5,1.84],[1.15,1.12]],postes:[-.15],puertas:[-.8,-.1,.95]},
  // cuña de los ochenta con persianas atrás
  'Ocaso 80':{...faros,atras:-2.25,frente:3.05,arriba:[[3.04,.5],[2.3,1.04],[1.3,1.08],[-2.2,1.22]],cab:[[-.9,1.14],[-.45,1.5],[.3,1.5],[1.55,1.07]],postes:[],puertas:[-.45,1.05],faro:[.3,.05,.54],cala:[.8,.09,1.05],reja:.04,extra:x=>rejillas(x,1.2,-1.95)},
  // cupé notchback japonés
  Tsubame:{...faros,atras:-2.3,frente:2.9,arriba:[[2.84,.78],[2.45,1.05],[1.1,1.12],[-2.26,1.18]],cab:[[-.85,1.14],[-.5,1.58],[.15,1.58],[1.0,1.1]],postes:[],puertas:[-.45,.95],aleron:[1.9,.22,1.42,-2.15],patas:.22},
  // sedán de carreras de turismos
  'Turismo TC':{...faros,atras:-2.35,frente:3.0,arriba:[[2.95,.72],[2.55,1.02],[1.2,1.1],[-2.3,1.2]],cab:[[-1.5,1.16],[-.7,1.7],[.3,1.72],[1.25,1.08]],postes:[-.3],puertas:[-.95,-.15,1.0],aleron:[2.3,.42,1.82,-2.15],patas:.65,
    extra:({B,par,P,oscuro})=>{B(2.35,.06,.3,oscuro,0,.27,3.0);par(s=>B(.06,.2,1.6,P,s*1.17,.42,.25))}}});
// un rasgo propio por auto para que no se confundan; se ve desde atrás, que es como se corre
const RASGOS={
  Tsubame:({B,par,P})=>par(s=>B(.08,.62,.55,P,s*1.02,1.4,-2.06,-.55)), // cola de golondrina
  'Baviera GT':({B,aletas,P})=>{aletas(P);B(.09,.34,.7,P,0,1.82,-.55,-.5)}, // aletas anchas y aleta de techo
  'Turismo TC':({B,P,oscuro})=>{B(.75,.3,.85,P,0,1.86,-.2);B(.6,.18,.04,oscuro,0,1.87,.235)}, // gran toma en el techo
  'Coloso V16':({l,B,par,cromo,oscuro})=>{par(s=>{for(let k=0;k<4;k++)l.pon(new THREE.CylinderGeometry(.1,.06,.34,8),cromo,s*.2,1.32,.7+k*.3);if(!PIEZAS.sinEscape)l.pon(new THREE.CylinderGeometry(.11,.11,2.3,8),cromo,s*1.24,.38,.1,Math.PI/2)});B(.66,.08,1.35,oscuro,0,1.16,1.15)}, // trompetas en el cofre y escapes laterales
  'Halcón':({l,B,par,P})=>{par(s=>barra(l,P,[s*.72,1.6,-.7],[s*1.0,1.2,-2.2],.11));B(2.05,.1,.3,P,0,1.14,-2.2,.3)}, // contrafuertes
  'Escorpión':({B,par})=>{const r=phong('#c8102e',60);par(s=>B(.13,.025,1.05,r,s*.3,1.15,-1.72,-.04))}, // dos franjas rojas en la tapa del motor
  Cometa:({l,P})=>l.pon(new THREE.TorusGeometry(1.06,.085,6,20,Math.PI),P,0,1.08,-2.08), // alerón en arco
  Lince:({B,par,cromo})=>{const a=phong('#8a5a2b',20),b=phong('#d8b46a',20);par(s=>B(.06,.07,1.3,cromo,s*.66,1.9,-.15));B(1.1,.3,.6,a,-.05,2.07,-.45);B(.75,.24,.48,b,.15,2.04,.18,0,.2)}, // portaequipaje con maletas
  Kitsune:({l,par,P})=>{const w=phong('#f4f4f4',60);par(s=>{l.pon(new THREE.ConeGeometry(.26,.5,4),P,s*.66,1.86,-.45);l.pon(new THREE.ConeGeometry(.11,.21,4),w,s*.66,2.02,-.45)})}, // orejas de zorro
  'Cronos 81':({B,aletas,oscuro})=>{for(let k=0;k<4;k++)B(1.7,.05,.16,oscuro,0,1.74-k*.15,-1.3-k*.1);aletas(oscuro)}, // persianas y aletas oscuras
  Furia:({l,B,par,cromo,oscuro,P})=>{B(.62,.34,.66,oscuro,0,1.38,1.3);B(.7,.1,.74,P,0,1.58,1.3);par(s=>{for(let k=0;k<(PIEZAS.sinEscape?0:3);k++)l.pon(new THREE.CylinderGeometry(.085,.085,.62,8),cromo,s*(1.2+k*.02),.95,-.55-k*.24,-.55)})} // toma alta y escapes hacia arriba
};
for(const[n,f]of Object.entries(RASGOS)){const d=D[n],antes=d.extra;// las aletas abrazan el paso de rueda, para que no queden flotando
  d.extra=x=>{if(antes)antes(x);f({...x,aletas:m=>PIEZAS.sinAletas||x.par(s=>{for(const z of RUEDA_Z)x.l.pon(new THREE.TorusGeometry(arco(d)+.08,.11,4,10,Math.PI),m,s*1.17,.485*(arco(d)/.55),z,0,Math.PI/2)})})}}
// frente y kit de carrocería propios: faro/reja en 0 quitan los de serie
const rojo=()=>phong('#c8102e',60),ambar=()=>phong('#ffc21a',80);
const redondo=(l,m,r,x,y,z)=>l.pon(new THREE.CylinderGeometry(r,r,.06,8),m,x,y,z,Math.PI/2);
const aletasRectas=({B,par},m)=>PIEZAS.sinAletas||par(s=>{for(const z of RUEDA_Z){B(.16,.11,.86,m,s*1.19,1.1,z);for(const k of [-1,1])B(.16,.11,.42,m,s*1.19,.93,z+k*.52,k*.9)}});
const faldon=({B,par},m,x=1.19)=>par(s=>B(.12,.13,1.75,m,s*x,.34,.1));
// materiales de cada kit: se distinguen por color y brillo
const carbono=()=>phong('#1c1f26',170),trama=()=>phong('#59606e',170),plasticoABS=()=>phong('#26272a',3),uretano=()=>phong('#565a63',14),
  fibraFRP=()=>phong('#ece9df',60),oroLujo=()=>phong('#d9b24a',150),aramida=()=>phong('#e0a80f',60);
const KITS={
  // cuña de resistencia: faros levantados, labio ancho y aletas rectas
  'Ocaso 80':[{faro:0,reja:0},x=>{const{B,par,P,oscuro}=x;par(s=>{B(.46,.2,.3,P,s*.6,1.07,2.3,-.2);B(.36,.12,.03,mFaro,s*.6,1.09,2.45,-.2)});
    B(2.3,.07,.4,oscuro,0,.29,2.98);B(1.5,.1,.05,oscuro,0,.45,3.06);aletasRectas(x,oscuro);faldon(x,oscuro);
    const n=phong('#ff2fd0',90);n.emissive.set('#a0107c');B(2.32,.03,.05,n,0,.25,3.19);par(s=>{B(.3,.05,2.0,oscuro,s*1.22,.27,.25);B(.04,.04,2.0,n,s*1.38,.25,.25);
      for(const z of [-.5,.25,1.0])B(.05,.18,.3,oscuro,s*1.34,.36,z)});B(2.1,.05,.5,oscuro,0,.3,-2.25,-.22);for(const k of [-.75,-.25,.25,.75])B(.05,.22,.5,oscuro,k,.34,-2.34)}], // lip kit y efecto suelo
  // ataque de tiempo: faros verticales, boca grande, aletines y difusor
  'Halcón':[{faro:0,reja:0},x=>{const{B,par,P,oscuro}=x,r=rojo();par(s=>{B(.11,.26,.05,mFaro,s*.82,.55,3.04,0,s*.16,-s*.35);
      B(.5,.035,.2,oscuro,s*1.04,.52,2.9,0,0,s*.25);B(.46,.035,.17,oscuro,s*1.05,.7,2.78,0,0,s*.25);B(.05,.34,.4,oscuro,s*1.1,.35,3.05)});
    B(1.3,.3,.06,oscuro,0,.48,3.05);B(2.35,.045,.45,oscuro,0,.27,3.08);B(2.35,.02,.06,r,0,.3,3.31);faldon(x,oscuro);faldon(x,r,1.24);
    for(const k of [-.6,-.2,.2,.6])B(.05,.2,.45,oscuro,k,.34,-2.32);
    B(2.45,.06,.5,oscuro,0,2.0,-2.2,.14);par(s=>{B(.05,.34,.62,r,s*1.23,2.0,-2.2);B(.07,.9,.16,oscuro,s*.55,1.55,-2.12,-.12)})}], // alerón de pista
  // drift: faros redondos dobles, boca trapezoidal y aletas remachadas
  Tsubame:[{faro:0,reja:0},x=>{const{l,B,par,P,oscuro,cromo}=x,w=carbono(),t=trama(); // piezas de fibra de carbono
    par(s=>{for(const dx of [.56,.86]){redondo(l,oscuro,.15,s*dx,.74,2.9);redondo(l,mFaro,.11,s*dx,.74,2.93)}});
    B(1.35,.14,.07,oscuro,0,.52,2.92);B(1.05,.14,.07,oscuro,0,.4,2.93);B(1.9,.05,.24,w,0,.29,2.9);aletasRectas(x,P);
    par(s=>{for(const z of PIEZAS.sinAletas?[]:RUEDA_Z)for(const k of [-.3,0,.3])B(.05,.06,.06,cromo,s*1.28,1.1,z+k)});faldon(x,w);B(1.3,.025,1.1,w,0,1.11,1.85,.03);for(const k of [-.4,0,.4])B(.07,.03,1.1,t,k,1.115,1.85,.03,.5);
    par(s=>{B(.42,.04,.24,w,s*1.08,.56,2.68,0,0,s*.28);B(.14,.03,1.7,t,s*1.2,.43,.1)})}],
  // futurista: barra de luz completa, sin parrilla y carenado lateral
  Cometa:[{faro:0,reja:0},x=>{const{B,par,P,oscuro,cromo}=x,c=oroLujo(); // acabado de lujo: oro y cromo
    B(1.85,.07,.06,mFaro,0,.66,3.01);B(1.6,.12,.06,oscuro,0,.45,3.02);
    B(1.9,.03,.25,c,0,.29,2.98);par(s=>{B(.14,.3,1.7,P,s*1.17,.46,.1);B(.02,.05,1.75,c,s*1.25,.56,.1);B(.06,.3,.5,c,s*1.0,.55,2.85,0,s*.2);B(.025,.04,2.9,cromo,s*1.17,.98,.1)});
    for(const k of [-.48,-.24,0,.24,.48])B(.05,.13,.04,cromo,k,.45,3.06);B(.16,.16,.04,c,0,.82,2.97,0,0,.785);B(1.9,.05,.05,cromo,0,.72,3.01)}],
  // turismo de pista: cuatro faros amarillos, toma central y canards
  'Turismo TC':[{faro:0,reja:0},x=>{const{B,par,P,oscuro}=x,a=ambar();par(s=>{for(const dx of [.6,.87])B(.2,.17,.06,a,s*dx,.62,3.0);B(.42,.03,.3,oscuro,s*1.08,.45,2.82,0,0,s*.3)});
    B(.8,.34,.07,oscuro,0,.5,3.01);for(const y of [.45,.56])B(.8,.025,.08,P,0,y,3.03);
    par(s=>{for(const z of PIEZAS.sinAletas?[]:RUEDA_Z){B(.34,.16,1.0,P,s*1.3,1.13,z);for(const k of [-1,1])B(.34,.16,.52,P,s*1.3,.93,z+k*.62,k*.9);for(const k of [-.3,.3])B(.04,.06,.06,oscuro,s*1.48,1.13,z+k)}
      B(.3,.3,1.9,P,s*1.24,.42,.25)})}], // carrocería ensanchada
  // urbano japonés: ojos redondos, boca ancha y alerón de techo
  Chispa:[{faro:0,reja:0,llanta:.9,atras:-1.9,arriba:[[2.48,.95],[2.2,1.14],[1.5,1.18],[-1.85,1.2]],
    cab:[[-1.87,1.14],[-1.8,2.25],[.6,2.27],[1.45,1.15]],postes:[-.5]},x=>{const{l,B,par,P,oscuro,cromo}=x,r=uretano(),rollo=(rad,largo,px,y,z,rx,rz)=>l.pon(new THREE.CylinderGeometry(rad,rad,largo,8),r,px,y,z,rx,0,rz); // poliuretano: piezas redondeadas y mate
    par(s=>{redondo(l,cromo,.21,s*.66,.76,2.54);redondo(l,mFaro,.16,s*.66,.76,2.57);B(.3,.1,.06,oscuro,s*.5,.47,2.58,0,0,s*.45)});
    B(.8,.1,.06,oscuro,0,.43,2.58);rollo(.17,2.1,0,.4,2.5,0,Math.PI/2);rollo(.17,2.1,0,.45,-1.88,0,Math.PI/2);par(s=>rollo(.12,1.75,s*1.17,.36,.25,Math.PI/2,0));B(1.7,.09,.45,r,0,2.31,-1.82,.12);B(1.36,.06,2.3,phong('#f4f4f4',60),0,2.3,-.6)}],
  // rally: cuatro faros grandes, tomas en el cofre, toma de techo y loderas
  Colina:[{faro:0,atras:-2.45,frente:3.0,arriba:[[2.95,.76],[2.5,1.06],[1.15,1.12],[-2.38,1.24]],cab:[[-2.34,1.19],[-.85,1.66],[.15,1.68],[1.15,1.08]],postes:[-.4],
    aleron:[2.25,.45,1.82,-2.2],patas:.55,extra:x=>x.par(s=>x.B(.45,.42,.05,x.oscuro,s*.92,.42,-2.42))},x=>{const{l,B,par,oscuro,cromo}=x,a=ambar(),r=rojo();B(1.1,.3,.05,oscuro,0,.62,3.02);for(const[dx,y,z]of[[-.74,.68,3.06],[-.22,1.2,2.55],[.22,1.2,2.55],[.74,.68,3.06]]){redondo(l,oscuro,.21,dx,y,z);redondo(l,a,.16,dx,y,z+.04)}
    par(s=>{B(.36,.05,.5,oscuro,s*.5,1.14,1.75);for(const z of RUEDA_Z)B(.34,.42,.04,r,s*1.1,.34,z-.62)});B(.62,.2,.55,oscuro,0,1.79,-.3);
    const m=plasticoABS();par(s=>{for(const z of PIEZAS.sinAletas?[]:RUEDA_Z)l.pon(new THREE.TorusGeometry(.66,.11,3,9,Math.PI),m,s*1.18,.485,z,0,Math.PI/2);B(.14,.3,1.75,m,s*1.18,.45,.25);B(.07,.07,1.0,m,s*.66,1.73,-.35)});
    B(2.25,.24,.14,m,0,.38,3.05);B(2.25,.26,.14,m,0,.45,-2.5)}], // protecciones de plástico ABS
  // arrancones: defensa cromada, cuatro faros en parrilla negra y aletas traseras anchas
  Furia:[{faro:0,reja:0},x=>{const{l,B,par,P,oscuro,cromo}=x,v=fibraFRP(); // piezas de fibra de vidrio sin pintar
    B(1.95,.32,.05,oscuro,0,.72,3.06);par(s=>{for(const dx of [.56,.82]){redondo(l,cromo,.13,s*dx,.72,3.08);redondo(l,mFaro,.09,s*dx,.72,3.11)}
      B(.3,.22,.7,v,s*1.2,1.06,-1.55);B(.2,.2,1.8,v,s*1.18,.4,.25)});B(2.2,.22,.2,v,0,.45,3.07);B(2.1,.06,.35,v,0,.27,3.02);
    B(2.1,.14,.22,v,0,1.28,-2.28,-.3)}]
};
CARROCERIAS[43].extra=l=>{const c=carbono(),a=aramida();l.pon(cubito(2.2,.07,.42),c,0,.28,3.08);l.pon(cubito(2.2,.025,.07),a,0,.32,3.3);
  for(const s of [-1,1]){l.pon(cubito(.14,.2,1.9),c,s*1.14,.36,.25);l.pon(cubito(.03,.06,1.9),a,s*1.22,.44,.25);l.pon(cubito(.38,.04,.24),c,s*.98,.54,2.85,0,0,s*.25);
    for(const k of [0,1])l.pon(cubito(.05,.05,.5),k?a:c,s*(1.0+k*.06),1.08,-1.5)}
  for(const k of [-.6,-.2,.2,.6])l.pon(cubito(.05,.22,.45),k*k>.1?a:c,k,.34,-2.02)};
for(const[n,[cambios,f]]of Object.entries(KITS)){const d=D[n];Object.assign(d,cambios);const antes=d.extra;d.extra=x=>{if(antes)antes(x);f(x)}}
// ninguna línea de arriba puede cruzar un paso de rueda
for(const[n,d]of Object.entries(D))for(const c of RUEDA_Z){const r=arco(d),p=d.arriba,i=p.findIndex(q=>q[0]<=c);
  const a=p[i-1],b=p[i],y=b[1]+(a[1]-b[1])*(c-b[0])/(a[0]-b[0]);console.assert(y>.485*(r/.55)+r,'paso de rueda',n,c,y)}
for(const[n,d]of Object.entries(D)){const id=MODELOS.findIndex(m=>m&&m.nombre===n);
  CARROCERIAS[id]={propio:(color,segundo,num)=>armar(d,color,segundo,num),base:[[d.atras,1.15,.34,1.12],[d.frente,1.15,.32,.62]],techo:[d.cab[1][0],d.cab[2][0],d.cab[2][1],.7],faros:'rectos',nuevo:true,fijo:true}}
})();
