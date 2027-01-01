// Oleaje, Yunque Monte y Prisma R: perfil de lado extruido y kit de carrocería. Todo es visual.
// Usan las ruedas, la pintura y las piezas del garaje como los demás autos.
(function(){
// perfil [z,y] extruido a lo ancho; arriba se cierra un poco
function perfil(pts,ancho,y0=0,cae=0){
  const g=new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),{depth:ancho,bevelEnabled:false});
  g.rotateY(-Math.PI/2);g.translate(ancho/2,0,0);
  const q=g.attributes.position;for(let i=0;i<q.count;i++)q.setX(i,q.getX(i)*(1-cae*Math.max(0,q.getY(i)-y0)));
  g.computeVertexNormals();return g}
// contorno del cuerpo, con los dos pasos de rueda por abajo
const bajo=(atras,frente,y,arriba)=>{const p=[[atras,y]];for(const c of RUEDA_Z)for(let k=0;k<=6;k++){const t=(194.5-k*(209/6))*Math.PI/180;p.push([c+Math.cos(t)*.56,.46+Math.sin(t)*.56])}p.push([frente,y]);return p.concat(arriba)};
const cara=(a,b,c,d)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([a,b,c,a,c,d].flat(),3));g.computeVertexNormals();return g};

function armar(d,color,segundo,num){
  const g=new THREE.Group(),c=new THREE.Group();g.add(c);
  const alaD=new THREE.Group(),alaT=new THREE.Group(),volante=new THREE.Group(),yelmo=new THREE.Group();
  const P=phong(color,110),cromo=phong('#cfd5dd',140),acento=phong(segundo||d.acento,90),ambar=new THREE.MeshBasicMaterial({color:'#ffc20a'});
  let destino=c;
  const add=(geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;destino.add(o);return o};
  const B=(w,h,p,m,x,y,z,rx,ry,rz)=>add(cubito(w,h,p),m,x,y,z,rx,ry,rz);
  const L=(w,h,m,x,y,z,atras)=>add(new THREE.PlaneGeometry(w,h),m,x,y,z,0,atras?Math.PI:0,0);
  const cuerpo=(atras,frente,y,arriba)=>add(perfil(bajo(atras,frente,y,arriba),2.12,.75),P);
  // cabina: [atrás abajo, atrás arriba, frente arriba, frente abajo]
  const cabina=(pts,w,poste,pilar)=>{const[a,b,cc,e]=pts,y0=a[1],X=(s,y)=>s*(w/2)*(1-.22*Math.max(0,y-y0));
    add(perfil(pts,w,y0,.22),P);
    const en=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    for(const[p,q,dz]of[[e,cc,.012],[a,b,-.012]]){const i=en(p,q,.1),j=en(p,q,.9);add(cara([X(-1,i[1])+.09,i[1],i[0]+dz],[X(1,i[1])-.09,i[1],i[0]+dz],[X(1,j[1])-.09,j[1],j[0]+dz],[X(-1,j[1])+.09,j[1],j[0]+dz]),mCristal)}
    const bajoY=y0+.07,altoY=b[1]-.09,zf=y=>e[0]+(cc[0]-e[0])*(y-y0)/(cc[1]-y0),za=y=>a[0]+(b[0]-a[0])*(y-y0)/(b[1]-y0);
    for(const s of [-1,1]){const v=(z,y)=>[X(s,y)+s*.008,y,z];
      add(cara(v(poste+.05,bajoY),v(zf(bajoY)-.1,bajoY),v(zf(altoY)-.08,altoY),v(poste+.05,altoY)),mCristal);
      add(cara(v(za(bajoY)+pilar,bajoY),v(poste-.05,bajoY),v(poste-.05,altoY),v(za(altoY)+pilar,altoY)),mCristal)}};
  const faro=(w,h,x,y,z,m=mFaro)=>{for(const s of [-1,1]){L(w+.06,h+.06,mNegro,s*x,y,z);L(w,h,m,s*x,y,z+.004)}};
  const piloto=(w,h,x,y,z)=>{for(const s of [-1,1])L(w,h,mLuz,s*x,y,z-.004,true)};
  const T=(a,b,r,m)=>{const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),o=add(new THREE.CylinderGeometry(r,r,v.length(),5),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize())};
  d.cuerpo({B,L,add,T,P,acento,cromo,ambar,cuerpo,cabina,faro,piloto});
  // kit: labio delantero (se suelta con el daño), faldones, difusor y escapes
  if(!d.sinKit){destino=alaD;B(2.3,.06,.34,mCarbono,0,.26,3.2);B(2.34,.025,.05,acento,0,.27,3.37);
  for(const s of [-1,1]){B(.05,.14,.3,mCarbono,s*1.16,.33,3.2);B(.34,.04,.2,mCarbono,s*1.04,.52,3.22,0,0,s*.28);if(d.pista)B(.3,.035,.18,mCarbono,s*1.06,.66,3.18,0,0,s*.4)}
  destino=c;
  for(const s of [-1,1]){B(.3,.17,.05,mNegro,s*.72,.4,3.3);B(.3,.025,.02,acento,s*.72,.4,3.33);
    B(.14,.14,1.9,mCarbono,s*1.12,.31,.25);B(.2,.04,1.9,acento,s*1.14,.23,.25);for(const z of [-.55,1.05])B(.06,.2,.22,mCarbono,s*1.22,.34,z);
    for(let k=0;k<3;k++)add(new THREE.PlaneGeometry(.3,.06).rotateY(s*Math.PI/2),mNegro,s*1.09,.72+k*.1,.95,.5)}
  B(2.2,.2,.14,mCarbono,0,.36,-2.36);for(let k=-3;k<=3;k++)B(.035,.2,.3,mNegro,k*.27,.27,-2.36);
  if(!PIEZAS.sinEscape)for(const x of d.pista?[-.78,-.56,.56,.78]:[-.68,.68]){add(new THREE.CylinderGeometry(.1,.1,.24,8,1,true),cromo,x,.38,-2.45,Math.PI/2);
    add(new THREE.RingGeometry(.065,.1,8,1),cromo,x,.38,-2.57,0,Math.PI);add(new THREE.CircleGeometry(.065,8),mNegro,x,.38,-2.56,0,Math.PI)}
  // salpicaderas anchas
  if(!PIEZAS.sinAletas)for(const s of [-1,1])for(const z of RUEDA_Z)add(new THREE.TorusGeometry(.62,.1,5,d.arco,Math.PI),d.marco?mCarbono:P,s*1.09,.46,z,0,Math.PI/2);
  for(const z of RUEDA_Z)B(1.55,.44,1.1,mNegro,0,.58,z); // fondo de los pasos de rueda
  }
  destino=alaT;if(!PIEZAS.sinAleron)d.aleron({B,P,cromo});
  // ancho y largo iguales en los tres: la cola y la nariz se acortan sin mover los pasos de rueda
  const rz=z=>z<-1.86?-1.86+(z+1.86)*.5:z>2.38?2.38+(z-2.38)*.78:z,v=new THREE.Vector3();
  for(const parte of [c,alaD,alaT])for(const o of parte.children){o.updateMatrix();const q=o.geometry.clone();q.applyMatrix4(o.matrix);
    const p=q.attributes.position;for(let n=0;n<p.count;n++){v.fromBufferAttribute(p,n);
      p.setXYZ(n,d.suelto?v.x*1.1:Math.max(-1.5,Math.min(1.5,v.x*1.2)),d.bajo&&v.y>1.3?1.3+(v.y-1.3)*.74:v.y,rz(v.z))}
    q.computeVertexNormals();q.computeBoundingSphere();o.geometry.dispose();o.geometry=q;o.position.set(0,0,0);o.rotation.set(0,0,0)}
  // el alerón gira sobre su centro al usar el modo recta
  if(alaT.children.length){const caja=new THREE.Box3();for(const o of alaT.children){o.geometry.computeBoundingBox();caja.union(o.geometry.boundingBox)}
    caja.getCenter(alaT.position);for(const o of alaT.children){o.geometry.translate(-alaT.position.x,-alaT.position.y,-alaT.position.z);o.geometry.computeBoundingSphere()}}
  c.add(alaD,alaT,volante,yelmo);
  const n=d.num||[1.3,.62,.1];for(const s of [-1,1])rotulo(String(num),.5,.36,'#f4f4f4','#111318',c,s*n[0],n[1],n[2],0,s*Math.PI/2);
  if(d.abierto){volante.position.set(-.54,1.05,.42);pieza(new THREE.TorusGeometry(.14,.025,6,16),mNegro,0,0,0,volante);
    yelmo.position.set(-.54,1.45,-.3);if(d!==TIZON)pieza(new THREE.SphereGeometry(.23,16,12),acento,0,0,0,yelmo)}
  const R=ponerRuedas(g,P,d.oro?mOro:mRin);
  for(const r of R.ruedas)r.eje.position.x=Math.sign(r.eje.position.x)*1.22;
  if(d.ruedas)R.ruedas.forEach(d.ruedas);
  if(d.ancho){c.scale.x=d.ancho;for(const r of R.ruedas)r.eje.position.x*=1.1}
  if(d===RAYO){yelmo.position.set(0,1.32,-1.05);volante.position.set(0,1.02,-.55)}
  if(d===TIZON){yelmo.position.set(-.25,1.5,-.6);volante.position.set(-.25,1.3,0)}
  if(d===BALA){yelmo.position.set(0,1.1,.75);volante.position.set(0,.8,1.3)}
  return{g,c,...R,volante,yelmo,alas:[alaD],alaT,calor:0,freno:0};
}

const OLEAJE={acento:'#d8c39a',pista:true,arco:8,abierto:true,
  cuerpo:({B,L,add,P,acento,cromo,cuerpo,faro,piloto})=>{
    cuerpo(-2.35,3.15,.32,[[3.18,.72],[2.85,.98],[1.1,1.02],[.95,.92],[-1.05,.92],[-1.2,1.08],[-2.35,1.14]]);
    B(1.74,.02,1.95,acento,0,.945,-.05);for(const s of [-1,1]){B(.6,.5,.18,acento,s*.45,1.15,-.35,-.16);B(.6,.34,.18,acento,s*.45,1.08,-.95,-.16);B(.07,.62,.07,cromo,s*.86,1.3,.82,-.55)}
    add(cara([-.84,1.04,.97],[.84,1.04,.97],[.82,1.52,.66],[-.82,1.52,.66]),mCristal);B(1.8,.06,.06,cromo,0,1.55,.65);
    L(1.3,.2,cromo,0,.56,3.19);faro(.22,.16,.74,.7,3.192);piloto(.14,.34,.82,.82,-2.35);B(2.1,.13,.14,cromo,0,.4,3.19);B(2.1,.13,.14,cromo,0,.42,-2.37);
    for(const s of [-1,1])B(.02,.1,4.6,acento,s*1.078,.68,.4)},
  aleron:({B,P})=>{for(const s of [-1,1]){B(.08,.3,.12,mNegro,s*.6,1.29,-2.12);B(.05,.2,.4,P,s*1.04,1.47,-2.17)}B(2.06,.06,.36,mCarbono,0,1.46,-2.17,.1)}};

const YUNQUE={acento:'#e8701a',arco:6,bajo:true,
  cuerpo:({B,L,add,P,acento,cromo,cuerpo,cabina,faro,piloto})=>{
    cuerpo(-2.3,3.0,.42,[[3.08,.85],[2.85,1.18],[2.3,1.3],[1.3,1.34],[-.5,1.34],[-.5,1.04],[-2.3,1.04]]);
    cabina([[-.5,1.33],[-.42,2.12],[.5,2.14],[1.25,1.33]],1.96,.05,.1);
    for(const s of [-1,1]){B(.13,.3,1.8,P,s*.99,1.18,-1.4);B(.06,.06,1.8,cromo,s*.99,1.36,-1.4);
      if(!PIEZAS.sinEscape)add(new THREE.CylinderGeometry(.09,.09,1.5,6),cromo,s*.82,1.75,-.68);B(.3,.08,1.9,mCarbono,s*1,.38,.25);add(new THREE.CylinderGeometry(.075,.075,1.5,6),cromo,s*1.2,.3,.25,Math.PI/2)}
    B(2.1,.3,.13,P,0,1.18,-2.24);B(1.86,.02,1.75,mNegro,0,1.052,-1.38);B(1.4,.1,.12,mCarbono,0,2.19,.35);for(const x of [-.5,-.17,.17,.5])L(.22,.07,mFaro,x,2.19,.415);
    L(1,.5,mCarbono,0,.82,3.075);for(let i=-3;i<=3;i++)L(.05,.44,cromo,i*.13,.82,3.08);faro(.22,.22,.8,.85,3.084);piloto(.14,.36,.94,.95,-2.31);B(2,.18,.18,cromo,0,.48,3.08);
    for(const s of [-1,1]){B(.06,.09,4.2,acento,s*1.072,.78,.3);B(.06,.035,4.2,cromo,s*1.074,.69,.3);B(.28,.06,.06,mCarbono,s*1.12,1.36,1);B(.1,.26,.18,P,s*1.28,1.45,1);B(.03,.05,.22,cromo,s*1.075,1.14,-.2);
      B(.34,.36,.05,mNegro,s*.9,.42,-2);B(.34,.07,.06,acento,s*.9,.3,-2);B(.09,.12,.14,acento,s*.6,.46,3.2)}
    for(const x of [-.6,0,.6])B(.08,.6,.08,mCarbono,x,.76,3.24);B(1.5,.08,.08,mCarbono,0,1.08,3.24);
    B(.8,.36,.6,phong('#6d5a3f',15),-.4,1.24,-1.75);B(.55,.26,.5,acento,.5,1.19,-1.3);for(const x of [-.6,-.2])B(.06,.38,.62,mNegro,x,1.245,-1.75)},
  aleron:({B,P})=>B(2.16,.07,.22,P,0,1.36,-2.28,.18)};

const PRISMA={acento:'#d9a520',pista:true,arco:11,oro:true,
  cuerpo:({B,L,P,acento,ambar,cuerpo,cabina,faro,piloto})=>{
    cuerpo(-2.05,3,.28,[[3.1,.46],[2.98,.76],[1.15,1.02],[-1.45,1.14],[-2,1.18],[-2.1,.9]]);
    cabina([[-1.65,1.13],[-.75,1.66],[.28,1.68],[1.15,1.02]],1.82,-.25,.42);
    L(1,.14,mNegro,0,.56,3.085);faro(.3,.13,.74,.64,3.075,ambar);piloto(.34,.16,.72,.86,-2.1);
    for(const s of [-1,1]){B(.05,.14,2,mCarbono,s*1.08,.34,.25);B(.03,.07,2,acento,s*1.075,.6,.25);B(.22,.14,.16,P,s*1.08,1.1,1)}
    B(2.2,.1,.4,mCarbono,0,.3,3)},
  aleron:({B,P})=>{for(const s of [-1,1]){B(.09,.42,.2,mNegro,s*.8,1.36,-1.9,.2);B(.06,.26,.55,P,s*1.04,1.62,-1.95)}B(2.1,.07,.5,mNegro,0,1.62,-1.95,.1)}};

// carrocería facetada y cuadrada, como el resto del juego (no redonda)
const facetado=sec=>{const g=casco(sec.map(q=>[q[0],q[1],q[2],q[3],Math.max(q[4]??.6,.86)])).toNonIndexed();g.computeVertexNormals();return g};
// dragster: huso fino, llantitas adelante y llantas enormes atrás
const RAYO={fijo:true,ancho:1.2,acento:'#ffd60a',sinKit:true,suelto:true,abierto:true,num:[.72,.75,-.45],
  ruedas:r=>{const f=r.eje.position.z>0,x=Math.sign(r.eje.position.x);r.eje.scale.set(f?.4:1.4,f?.62:1.45,f?.62:1.45);r.eje.position.set(x*(f?.5:1.05),.4875*(f?.62:1.45),f?3.25:-1.35)},
  cuerpo:({B,T,add,P,acento,cromo,faro,piloto})=>{
    add(facetado([[-2.35,.22,.55,.85,.6],[-1.75,.56,.36,1.12,.55],[-.95,.62,.3,1.1,.55],[0,.56,.3,1.02,.55],[1.2,.34,.32,.8,.6],[2.6,.18,.34,.6,.6],[3.9,.17,.33,.54,.9]]),P);
    add(facetado([[-.55,.2,1.0,1.06,.6],[0,.3,.98,1.3,.55],[.75,.28,.86,1.26,.55],[1.5,.08,.72,.82,.6]]),P); // capó del motor
    add(facetado([[-.3,.11,1.24,1.3,.6],[.1,.17,1.26,1.56,.7],[.55,.16,1.24,1.54,.7]]),mCarbono);B(.24,.18,.03,mNegro,0,1.41,.57);
    add(facetado([[-.75,.3,1.06,1.1,.6],[-.5,.22,1.05,1.3,.45]]),mCristal);
    for(const s of [-1,1]){
      add(facetado([[-1.1,.02,.62,.72,.8],[-.2,.035,.56,.86,.8],[1.4,.02,.52,.62,.8],[3.0,.008,.42,.46,.8]]),acento,s*.0+s*(.4),0,0); // destello lateral
      for(let k=0;k<(PIEZAS.sinEscape?0:4);k++){const z=.05+k*.24;T([s*.28,1.04,z],[s*.56,1.12,z-.08],.06,cromo);T([s*.56,1.12,z-.08],[s*.66,1.36,z-.3],.06,cromo)}
      add(facetado([[-2.55,.035,1.95,2.12,.8],[-2.15,.035,1.3,2.12,.8],[-1.7,.03,.95,1.15,.8]]),P,s*.34,0,0); // soportes del alerón
      add(facetado([[-2.85,.04,2.02,2.5,.8],[-2.35,.04,1.98,2.36,.8],[-1.95,.04,2.06,2.2,.8]]),P,s*1.14,0,0);
      T([s*.12,.46,3.25],[s*.45,.3,3.25],.04,mCarbono);T([s*.25,.5,-1.35],[s*.9,.7,-1.35],.08,mCarbono)}
    T([-.3,1.05,-1.5],[0,1.72,-1.4],.05,mCarbono);T([.3,1.05,-1.5],[0,1.72,-1.4],.05,mCarbono);
    B(2.26,.07,.66,P,0,2.14,-2.4,.12);B(2.26,.05,.26,acento,0,2.32,-2.68,.35);
    add(facetado([[3.55,.62,.3,.34,.9],[3.8,.5,.3,.34,.9],[3.98,.12,.32,.36,.9]]),acento);for(const x of [-.09,.09])for(const z of [.2,.45])add(new THREE.CylinderGeometry(.075,.05,.16,8),cromo,x,1.62,z);
    add(facetado([[1.15,.07,.82,.84,.9],[2.6,.05,.61,.63,.9],[3.6,.02,.49,.51,.9]]),acento); // franja sobre la trompa
    for(const s of [-1,1]){add(new THREE.CylinderGeometry(.13,.13,.34,8),acento,s*.17,.95,-2.45,Math.PI/2);add(new THREE.CylinderGeometry(.14,.14,.06,8),mNegro,s*.17,.95,-2.64,Math.PI/2);
      T([s*.3,.45,-2.0],[s*.2,.2,-3.25],.035,mCarbono);add(new THREE.CylinderGeometry(.13,.13,.08,10),mNegro,s*.2,.15,-3.3,0,0,Math.PI/2);
      add(facetado([[3.6,.025,.24,.52,.8],[3.95,.02,.26,.42,.8]]),P,s*.62,0,0);T([s*.45,1.02,-1.0],[s*.64,1.16,-.75],.025,mCarbono);B(.2,.11,.08,P,s*.66,1.19,-.74)}
    T([-.2,.2,-3.25],[.2,.2,-3.25],.03,mCarbono);for(const s of [-1,1]){add(facetado([[-.95,.05,.56,.82,.8],[-.25,.14,.46,.9,.6],[.05,.12,.5,.86,.6]]),P,s*.52,0,0);add(new THREE.CylinderGeometry(.11,.11,.04,10),mNegro,s*.52,.68,.07,Math.PI/2);add(facetado([[-2.0,.012,.6,.72,.9],[-1.2,.02,.56,.86,.9],[-.95,.008,.62,.76,.9]]),acento,s*.63,0,0)}B(.34,.3,.12,mNegro,0,1.28,-1.34);
    faro(.08,.06,.07,.43,3.98);piloto(.14,.1,.14,.72,-2.37)},
  aleron:()=>{}};
// bala de salinas: fuselaje redondo, cuatro carenados de gota y deriva barrida
const BALA={fijo:true,ancho:1.2,acento:'#d62828',sinKit:true,suelto:true,num:[.64,.93,.3],
  ruedas:r=>{const x=Math.sign(r.eje.position.x);r.eje.scale.setScalar(.84);r.eje.position.set(x*.88,.41,r.eje.position.z)},
  cuerpo:({B,T,add,P,acento,cromo,faro,piloto})=>{
    add(facetado([[-2.6,.2,.52,.84,.6],[-1.8,.5,.36,1.02,.5],[-.5,.6,.28,1.1,.5],[1.0,.58,.28,1.12,.5],[2.2,.46,.32,.94,.5],[3.15,.28,.4,.74,.55],[3.75,.2,.44,.7,.9]]),P);
    add(facetado([[3.15,.292,.39,.755,.9],[3.55,.232,.43,.715,.9],[3.8,.19,.45,.695,.9]]),acento); // punta
    add(facetado([[-.1,.26,1.05,1.12,.6],[.45,.37,1.03,1.46,.45],[1.15,.35,1.02,1.45,.45],[2.1,.1,.92,.98,.6]]),mCristal);
    add(facetado([[-.55,.1,1.06,1.14,.6],[-.05,.27,1.04,1.16,.6]]),P);
    for(const s of [-1,1]){for(const z of RUEDA_Z){add(facetado([[z-1.05,.03,.62,.68,.7],[z-.5,.21,.52,.9,.55],[z+.15,.23,.5,.97,.55],[z+.55,.19,.52,.9,.55],[z+.82,.05,.56,.66,.7]]),P,s*.9,0,0);
        add(facetado([[z-.35,.4,.52,.62,.9],[z+.25,.3,.52,.62,.9]]),P,s*.55,0,0)}
      add(facetado([[-2.3,.012,.6,.66,.9],[-.5,.02,.56,.74,.9],[1.4,.02,.56,.72,.9],[3.0,.008,.57,.62,.9]]),acento,s*.575,0,0);
      add(facetado([[-2.75,.5,.82,.86,.9],[-2.4,.55,.82,.87,.9],[-1.9,.2,.82,.86,.9]]),acento,s*.55,0,0)}
    add(facetado([[-2.9,.03,1.7,2.0,.7],[-2.45,.055,.75,2.02,.6],[-1.7,.05,.9,1.45,.6],[-.7,.03,1.0,1.1,.7]]),P);
    add(facetado([[-2.92,.04,1.78,2.04,.7],[-2.48,.065,1.82,2.07,.6],[-2.15,.05,1.72,1.82,.6]]),acento);
    add(new THREE.CylinderGeometry(.2,.26,.34,12),mCarbono,0,.68,-2.68,Math.PI/2);for(const s of [-1,1]){for(const z of RUEDA_Z){add(facetado([[z-.7,.012,.76,.8,.9],[z,.02,.72,.84,.9],[z+.5,.008,.76,.8,.9]]),acento,s*1.13,0,0)}
      add(facetado([[-1.25,.05,.72,.82,.8],[-.55,.13,.64,.96,.6],[-.3,.11,.66,.92,.6]]),P,s*.6,0,0);add(new THREE.CylinderGeometry(.1,.1,.04,10),mNegro,s*.6,.79,-.28,Math.PI/2);
      add(facetado([[2.55,.24,.6,.63,.9],[2.85,.2,.6,.63,.9],[3.2,.03,.6,.63,.9]]),acento,s*.44,0,0);
      add(facetado([[-2.55,.025,.14,.5,.8],[-2.1,.025,.2,.5,.8],[-1.75,.02,.38,.5,.8]]),P,s*.34,0,0);
      T([s*.3,1.14,-.02],[s*.19,1.47,.45],.022,P);T([s*.19,1.47,.45],[s*.18,1.46,1.15],.022,P);T([s*.18,1.46,1.15],[s*.09,.99,2.05],.022,P);
      if(!PIEZAS.sinEscape)add(new THREE.CylinderGeometry(.075,.075,.16,8),cromo,s*.34,.45,-2.62,Math.PI/2)}
    T([-.19,1.47,.75],[.19,1.47,.75],.02,P);T([0,1.08,-.6],[0,2.0,-2.55],.02,acento);
    faro(.07,.05,.16,.66,3.5);piloto(.1,.14,.3,.7,-2.58)},
  aleron:()=>{}};
// hot rod: cabina recortada, motor a la vista y llantas traseras anchas
const TIZON={fijo:true,acento:'#ff7b00',sinKit:true,suelto:true,abierto:true,num:[1.04,1.02,-.25],
  ruedas:r=>{const f=r.eje.position.z>0,x=Math.sign(r.eje.position.x);r.eje.scale.set(f?.6:1.45,f?.82:1.32,f?.82:1.32);r.eje.position.set(x*(f?.98:1.14),.4875*(f?.82:1.32),f?2.55:-1.3)},
  cuerpo:({B,T,add,P,acento,cromo,faro,piloto})=>{
    add(casco([[-2.25,.5,.62,1.05,.6],[-1.75,.8,.46,1.3,.65],[-.6,.9,.4,1.3,.75],[.25,.76,.4,1.24,.75],[.55,.62,.45,1.12,.7]]),P);
    add(casco([[-1.5,.74,1.28,1.34,.8],[-1.25,.8,1.28,1.86,.75],[-.35,.76,1.26,1.86,.75],[.15,.66,1.24,1.3,.8]]),mCristal); // cabina recortada
    add(casco([[-1.55,.64,1.8,1.9,.8],[-1.2,.68,1.82,2.02,.7],[-.4,.64,1.82,2.0,.7],[-.2,.56,1.78,1.88,.8]]),P);
    add(casco([[-1.55,.72,1.26,1.86,.82],[-1.2,.79,1.26,1.88,.78]]),P);for(const s of [-1,1]){T([s*.7,1.25,.12],[s*.55,1.86,-.34],.055,P);T([s*.74,1.28,-.72],[s*.6,1.86,-.72],.045,P)}
    add(casco([[2.5,.36,.5,1.18,.6],[2.75,.4,.48,1.24,.55],[2.95,.3,.52,1.08,.55]]),P);for(let k=-2;k<=2;k++)B(.035,.5,.03,cromo,k*.1,.84,2.96);
    B(.6,.42,1.3,mCarbono,0,.82,1.45);add(casco([[.95,.2,1.0,1.18,.6],[1.2,.27,1.0,1.36,.6],[1.95,.24,1.0,1.34,.6],[2.15,.16,1.0,1.14,.6]]),cromo);
    add(casco([[1.2,.12,1.34,1.42,.7],[1.35,.2,1.34,1.66,.7],[1.8,.19,1.34,1.64,.7]]),P);B(.28,.2,.03,mNegro,0,1.51,1.82);
    for(const s of [-1,1]){B(.12,.14,4.2,mCarbono,s*.34,.46,.55);
      for(let k=0;k<(PIEZAS.sinEscape?0:4);k++){const z=1.05+k*.3;T([s*.28,1.05,z],[s*.56,.86,z],.055,cromo);T([s*.56,.86,z],[s*.66,.44,z-.22],.055,cromo)}
      if(!PIEZAS.sinEscape)T([s*.66,.44,1.73],[s*.74,.42,-.35],.09,cromo);T([s*.1,.55,2.55],[s*.82,.4,2.55],.045,cromo);T([s*.3,.6,-1.3],[s*.9,.64,-1.3],.09,mCarbono);
      add(casco([[-.9,.012,.72,1.12,.9],[-.1,.015,.8,1.06,.9],[.5,.008,.9,.93,.9]]),acento,s*.905,0,0); // llamarada
      add(casco([[-1.9,.008,.62,.66,.9],[-.7,.012,.56,.74,.9],[.1,.008,.64,.67,.9]]),acento,s*.91,0,0);
      add(new THREE.CylinderGeometry(.13,.13,.2,10),mFaro,s*.55,1.0,2.62,Math.PI/2)}
    for(const s of [-1,1]){add(new THREE.TorusGeometry(.7,.07,4,9,Math.PI*.8),P,s*1.14,.64,-1.3,0,Math.PI/2,0);
      add(casco([[-1.95,.14,1.3,1.34,.8],[-1.3,.17,1.33,1.4,.8],[-.75,.12,1.24,1.3,.8]]),P,s*1.14,0,0);
      T([s*.34,.5,2.3],[s*.82,.6,2.55],.03,cromo);T([s*.34,.56,-1.85],[s*.34,.95,-2.2],.04,cromo);
      T([s*.8,1.3,.1],[s*1.0,1.45,.12],.025,cromo);add(new THREE.CylinderGeometry(.1,.1,.08,8),cromo,s*1.03,1.48,.12,Math.PI/2);
      add(casco([[.55,.008,.6,.66,.9],[1.3,.01,.52,.6,.9],[1.9,.004,.52,.55,.9]]),acento,s*.36,0,0)}
    for(const x of [-.11,.11])for(const z of [1.4,1.68])add(new THREE.CylinderGeometry(.08,.055,.18,8),cromo,x,1.73,z);
    add(new THREE.CylinderGeometry(.13,.13,.08,10),mNegro,0,1.02,2.2,Math.PI/2);add(new THREE.CylinderGeometry(.09,.09,.08,10),mNegro,0,1.45,2.18,Math.PI/2);B(.03,.45,.05,mNegro,.12,1.23,2.2);
    add(casco([[-2.2,.4,1.05,1.1,.8],[-1.9,.55,1.28,1.34,.8],[-1.6,.55,1.3,1.36,.8]]),P);B(.42,.2,.03,cromo,0,.82,-2.27);
    for(let k=-2;k<=2;k++)B(.05,.02,.7,mCarbono,k*.17,2.03,-.8);T([-.82,.52,-2.25],[.82,.52,-2.25],.05,cromo);
    faro(.12,.1,.55,1.0,2.74);piloto(.16,.14,.42,.95,-2.2)},
  aleron:()=>{}};

// base y techo: dónde apoyan la luz de freno, el número y las piezas del garaje
[[45,OLEAJE,1.02,.82,[-1.2,.6,1.6,.6]],[46,YUNQUE,1.02,.8,[-.5,.6,1.95,.8]],[47,PRISMA,1.12,.8,[-.75,.3,1.68,.6]],[48,RAYO,1.0,.8,[-1.2,-.6,1.75,.4]],[49,BALA,.8,.8,[.55,1.25,1.5,.4]],[50,TIZON,1.3,1.0,[-1.3,.6,2.55,.86]]].forEach(([id,d,cola,morro,techo])=>{
  CARROCERIAS[id]={propio:(color,segundo,num)=>armar(d,color,segundo,num),base:[[-2.12,1.27,.3,cola],[3.22,1.27,.32,morro]],techo,faros:'rectos',nuevo:true,fijo:d.fijo};
});
console.assert(CARROCERIAS[50]&&MODELOS.length===52,'faltan los autos nuevos en el catálogo');
})();
