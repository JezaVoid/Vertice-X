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
    for(const z of RUEDA_Z)l.pon(new THREE.TorusGeometry(arco(d)+.03,.045,3,9,Math.PI),oscuro,s*1.14,.485*(arco(d)/.55),z,0,Math.PI/2);
    // faros delante y calaveras atrás
    B(d.faro[0],d.faro[1],.06,mFaro,s*.68,d.faro[2],d.frente-.005,0,s*.16);
    B(d.cala[0],d.cala[1],.06,mLuz,s*.72,d.cala[2],d.atras-.015);
    l.pon(new THREE.CylinderGeometry(.075,.075,.16,8),cromo,s*.62,.4,d.atras+.04,Math.PI/2)});
  B(1.55,.4,3.7,oscuro,0,.62,.25); // que no se vea a través de los pasos de rueda
  B(.82,d.reja,.05,oscuro,0,.6,d.frente+.005);B(.86,.025,.06,cromo,0,.6+d.reja/2,d.frente+.01); // parrilla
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
  'Coloso V16':({l,B,par,cromo,oscuro})=>{par(s=>{for(let k=0;k<4;k++)l.pon(new THREE.CylinderGeometry(.1,.06,.34,8),cromo,s*.2,1.32,.7+k*.3);l.pon(new THREE.CylinderGeometry(.11,.11,2.3,8),cromo,s*1.24,.38,.1,Math.PI/2)});B(.66,.08,1.35,oscuro,0,1.16,1.15)}, // trompetas en el cofre y escapes laterales
  'Halcón':({l,B,par,P})=>{par(s=>barra(l,P,[s*.72,1.6,-.7],[s*1.0,1.2,-2.2],.11));B(2.05,.1,.3,P,0,1.14,-2.2,.3)}, // contrafuertes
  'Escorpión':({B,par})=>{const r=phong('#c8102e',60);par(s=>B(.13,.025,1.05,r,s*.3,1.15,-1.72,-.04))}, // dos franjas rojas en la tapa del motor
  Cometa:({l,P})=>l.pon(new THREE.TorusGeometry(1.06,.085,6,20,Math.PI),P,0,1.08,-2.08), // alerón en arco
  Lince:({B,par,cromo})=>{const a=phong('#8a5a2b',20),b=phong('#d8b46a',20);par(s=>B(.06,.07,1.3,cromo,s*.66,1.9,-.15));B(1.1,.3,.6,a,-.05,2.07,-.45);B(.75,.24,.48,b,.15,2.04,.18,0,.2)}, // portaequipaje con maletas
  Kitsune:({l,par,P})=>{const w=phong('#f4f4f4',60);par(s=>{l.pon(new THREE.ConeGeometry(.26,.5,4),P,s*.66,1.86,-.45);l.pon(new THREE.ConeGeometry(.11,.21,4),w,s*.66,2.02,-.45)})}, // orejas de zorro
  'Cronos 81':({B,aletas,oscuro})=>{for(let k=0;k<4;k++)B(1.7,.05,.16,oscuro,0,1.74-k*.15,-1.3-k*.1);aletas(oscuro)}, // persianas y aletas oscuras
  Furia:({l,B,par,cromo,oscuro,P})=>{B(.62,.34,.66,oscuro,0,1.38,1.3);B(.7,.1,.74,P,0,1.58,1.3);par(s=>{for(let k=0;k<3;k++)l.pon(new THREE.CylinderGeometry(.085,.085,.62,8),cromo,s*(1.2+k*.02),.95,-.55-k*.24,-.55)})} // toma alta y escapes hacia arriba
};
for(const[n,f]of Object.entries(RASGOS)){const d=D[n],antes=d.extra;// las aletas abrazan el paso de rueda, para que no queden flotando
  d.extra=x=>{if(antes)antes(x);f({...x,aletas:m=>x.par(s=>{for(const z of RUEDA_Z)x.l.pon(new THREE.TorusGeometry(arco(d)+.08,.11,4,10,Math.PI),m,s*1.17,.485*(arco(d)/.55),z,0,Math.PI/2)})})}}
// ninguna línea de arriba puede cruzar un paso de rueda
for(const[n,d]of Object.entries(D))for(const c of RUEDA_Z){const r=arco(d),p=d.arriba,i=p.findIndex(q=>q[0]<=c);
  const a=p[i-1],b=p[i],y=b[1]+(a[1]-b[1])*(c-b[0])/(a[0]-b[0]);console.assert(y>.485*(r/.55)+r,'paso de rueda',n,c,y)}
for(const[n,d]of Object.entries(D)){const id=MODELOS.findIndex(m=>m&&m.nombre===n),antes=CARROCERIAS[id];
  CARROCERIAS[id]={propio:(color,segundo,num)=>armar(d,color,segundo,num),base:[[d.atras,1.15,.34,1.12],[d.frente,1.15,.32,.62]],techo:[d.cab[1][0],d.cab[2][0],d.cab[2][1],.7],faros:'rectos',nuevo:true,fijo:antes.fijo||true}}
})();
