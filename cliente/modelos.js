// Modelos mejorados: piloto redondeado y animado, y piezas y calcomanías del auto. Todo es visual.
(function(){
// ----- opciones nuevas (la primera de cada lista es la de siempre) -----
ACCESORIOS.push('Lentes','Gorra','Audífonos','Mochila');
OPC_PILOTO.push(['Complexión',['Media','Delgada','Robusta']],['Estatura',['Media','Baja','Alta']],['Festejo',['Brazos arriba','Baile','Saludo','Levantar trofeo','Puño arriba']]);
const baseAntes=pilotoBase;
pilotoBase=i=>[...baseAntes(i),0,0,i%4];
OPC_AUTO.push(['Alerón trasero',['De serie','Doble plano','Aleta central','Cola de pato','Gran ala']],['Nariz',['De serie','Punta afilada','Con aletas']],['Tomas de aire',['De serie','Toma alta','Laterales']],['Calcomanía',['Ninguna','Rayos','Llamas','Estrellas','Número grande']]);
OPC_AUTO.push(['Estela',['Ninguna','Blanca','Azul','Roja','Dorada','Arcoíris']],['Sonido del motor',['De serie','Grave','Agudo','Eléctrico']],['Claxon',['Sin claxon','Clásico','Doble','Tren','Melodía']],
  ['Placa',['Sin placa','Piloto','Rey del Roble','Rayo del Sol','Leyenda del Viento','Cumbre Blanca','Novato veloz']]);

OPC_AUTO.push(['Color libre',LIBRE],['Secundario libre',LIBRE],['Rin libre',LIBRE],['Número',NUMERO_LIBRE],
  ['Cofre',['De serie','Toma central','Ventilas','Doble joroba','Carbono']],['Faros',['De serie','Dobles','Rasgados','Barra LED','Cuadrados']],
  ['Forma del humo',['Cubos','Nubes','Anillos','Rombos']],['Cantidad de humo',['Normal','Poco','Mucho']],
  ['Color del fuego',['Naranja','Azul','Verde','Morado','Rosa']],['Tamaño del fuego',['Normal','Pequeño','Grande']]);
// tuning: solo se ve, no cambia la física
OPC_AUTO.push(['Escapes',['De serie','Doble','Cuádruple','Lateral','Vertical','Central','Cañón','Elevados','Salida corta']],['Ensanchadores',['Sin ensanchadores','Atornillados','Pintados','Cuadrados','De pista','Todoterreno']]);
const FUEGO=[['#ff8a00','#fff3a0'],['#2f8bff','#d6ecff'],['#39d353','#dcffd6'],['#a855f7','#f0dcff'],['#ff4fa3','#ffdcee']];

// ----- auto -----
function pintar(m,u,clave){
  const antes=m.onBeforeCompile;
  m.onBeforeCompile=(s,r)=>{if(antes)antes(s,r);Object.assign(s.uniforms,u);
    s.vertexShader='varying vec3 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');
    s.fragmentShader='varying vec3 vQ;uniform float uCal,uPolvo,uRayon;uniform vec3 uTinta;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
    if(uCal>0.5){float k=0.;vec3 t=uTinta;
      if(uCal<1.5){k=step(abs(vQ.y-.52-.14*abs(fract(vQ.z*1.4)*2.-1.)),.045)*step(.2,abs(vQ.x));t=vec3(1.,.82,.05);}
      else if(uCal<2.5){k=step(1.7-1.3*pow(abs(sin(vQ.x*7.+vQ.y*9.)),4.),vQ.z);t=mix(vec3(.95,.25,.02),vec3(1.,.85,.1),smoothstep(.9,2.8,vQ.z));}
      else if(uCal<3.5){vec2 p=fract(vec2(vQ.z,vQ.y+vQ.x)*1.9)-.5;k=step(length(p),.3*(.6+.4*cos(5.*atan(p.x,p.y))));}
      diffuseColor.rgb=mix(diffuseColor.rgb,t,k);}
    float g=fract(sin(dot(floor(vQ.xz*14.+vQ.y*9.),vec2(12.9898,78.233)))*43758.5453);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.33,.2),uPolvo*smoothstep(1.,.3,vQ.y)*(.55+.45*g));
    float r=fract(sin(dot(floor(vec2(vQ.z*5.+vQ.y*14.,vQ.y*70.+vQ.z*9.)),vec2(41.3,17.9)))*24634.63);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72),step(1.-uRayon*.12,r));
    #include <emissivemap_fragment>`);
  };
  m.customProgramCacheKey=()=>'auto'+clave;
}
// Piezas que no le quedan a cada auto: sin techo, ya la trae de serie o no se vería (revisado auto por auto).
// Lo guardado no se borra: solo no se dibuja ni se ofrece.
const NO_SE_VE={'12.1':[15,18,45],'12.2':[45,46,47],'22.2':[9,19,28,32,37,42,43],'11.2':[41],'23.1':[4,8,13,25,40],'23.2':[2],'23.3':[9],'23.4':[10,27,36],
  // tuning: sin salpicadera (flotarían), o ya trae tubos
  '28.8':[6,48,50],'28.4':[48,50],'29.1':[48,49,50],'29.2':[48,49,50],'29.3':[48,49,50],'29.4':[48,49,50],'29.5':[48,49,50]};
window.leQueda=(m,k,v)=>{
  if(k===14&&v)return false; // estelas retiradas: la casilla se conserva para no mover lo ya guardado
  const d=CARROCERIAS[m]||{};
  if(!v)return true;
  if(k===28&&v===3)return false; // lateral retirado; se deja en la lista para no mover lo guardado
  if(d.fijo&&[4,10,11,12].includes(k))return false;
  if(k>=28&&(ABIERTOS.has(m)||!CARROCERIAS[m]))return k===28&&[1,2,5,6,7].includes(v); // abiertos: solo escapes traseros
  if((k===22||k===23)&&(ABIERTOS.has(m)||d.propio))return false;
  if(k===22&&(d.compresor||d.toma||d.capo))return false;
  if(k===12&&v===1&&(d.sinTecho||d.domo||d.toma_techo))return false;
  if(k===12&&v===2&&(d.tomas||d.bocas))return false;
  return !(NO_SE_VE[k+'.'+v]||[]).includes(m)};
window.hayPieza=(m,k)=>OPC_AUTO[k][1].some((n,v)=>v&&leQueda(m,k,v));
window.giraPieza=(m,k,v,s)=>{const n=OPC_AUTO[k][1].length;do v=(v+s+n)%n;while(!leQueda(m,k,v));return v};
// Cuña de la nariz: la cara de atrás copia el frente real del auto, así no queda una placa suelta.
function punta(c,y,morro,sin){
  const W=.72,xs=[-W,-W/2,0,W/2,W],frente=x=>{const p=toca(c,[x,y,8],[0,0,-1],sin);return p&&p.z>morro-.7?p.z:morro-.05};
  const p=xs.map(x=>{const q=frente(x);return{a:[x,y+.07,q-.05],b:[x,y-.07,q-.05],l:[x,y-.07,q+.08+.28*(1-Math.abs(x)/W)]}}),v=[];
  const t=(...q)=>q.forEach(n=>v.push(...n));
  for(let i=0;i<4;i++){const m=p[i],n=p[i+1];t(m.a,m.l,n.l);t(m.a,n.l,n.a);t(m.b,n.l,m.l);t(m.b,n.b,n.l)}
  t(p[0].a,p[0].b,p[0].l);t(p[4].a,p[4].l,p[4].b);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(v.length/3*2).fill(0),2));g.computeVertexNormals();return g;
}
// Números y letreros pegados a la lámina como vinil: cada punto de la imagen baja hasta la superficie real.
function pegaLetreros(a){
  const fuera=new Set([a.alaT,a.fino,a.volante,a.yelmo,a.stop,a.llama,...a.ruedas.map(r=>r.r)]),carro=[];
  const letrero=o=>o.isMesh&&o.material.map&&o.geometry.type==='PlaneGeometry';
  a.g.updateWorldMatrix(true,true);
  (function ver(o){if(fuera.has(o))return;if(o.isMesh&&!letrero(o))carro.push(o);o.children.forEach(ver)})(a.g);
  const tris=[];
  for(const m of carro){const g=m.geometry,p=g.attributes.position,ind=g.index;if(!p)continue;
    const N=ind?ind.count:p.count;for(let i=0;i<N;i+=3){const t=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(p,ind?ind.getX(i+k):i+k).applyMatrix4(m.matrixWorld));tris.push({t,caja:new THREE.Box3().setFromPoints(t)})}}
  const plano=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}); // hay piezas de la carrocería pintadas por los dos lados
  for(const o of a.c.children.filter(letrero)){
    const{width:w,height:h}=o.geometry.parameters,n=new THREE.Vector3(0,0,1).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()));
    const NX=10,NY=4,g=new THREE.PlaneGeometry(w,h,NX,NY),p=g.attributes.position,q=new THREE.Vector3(),esc=o.getWorldScale(new THREE.Vector3()).z;
    const lim=new THREE.Box3().setFromObject(o).expandByScalar(.26),pos=[];
    for(const{t,caja}of tris)if(lim.intersectsBox(caja))for(const v of t)pos.push(v.x,v.y,v.z);
    const cercaG=new THREE.BufferGeometry();cercaG.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    const vecino=new THREE.Mesh(cercaG,plano);
    const caida=[];
    // en el garaje cada punto mira también alrededor, para que ningún filo delgado corte la imagen
    const dx=w/NX/2,dy=h/NY/2,cerca=window.AUTO_LIGERO?[[0,0]]:[[0,0],[dx,0],[-dx,0],[0,dy],[0,-dy],[0,dy/2],[0,-dy/2]];
    for(let i=0;i<p.count;i++){let alto=null;
      for(const[ex,ey]of cerca){q.set(p.getX(i)+ex,p.getY(i)+ey,0).applyMatrix4(o.matrixWorld);
        rayo.set(q.addScaledVector(n,.25),n.clone().negate());const t=rayo.intersectObject(vecino)[0];
        if(t&&Math.abs(t.distance-.25)<.14)alto=Math.max(alto===null?-1:alto,.25-t.distance)}
      caida.push(alto)}
    const hay=caida.filter(x=>x!==null).sort((x,y)=>x-y);if(!hay.length){g.dispose();continue}
    const medio=hay[hay.length>>1],z=caida.map(x=>(x===null?medio:x)+.008);
    cercaG.dispose();
    if(hay[hay.length-1]-hay[0]>.07){g.dispose();continue} // debajo hay escalones (monoplaza): un vinil no se dobla ahí
    if(window.AUTO_LIGERO){g.dispose(); // en carrera no gasta triángulos: la lámina plana se inclina igual que la superficie
      let sx=0,sy=0,xx=0,yy=0,s=0;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);sx+=x*z[i];sy+=y*z[i];xx+=x*x;yy+=y*y;s+=z[i]}
      const bx=sx/xx,by=sy/yy,c=s/p.count;let sobra=0;for(let i=0;i<p.count;i++)sobra=Math.max(sobra,z[i]-c-bx*p.getX(i)-by*p.getY(i));
      const l=o.geometry.attributes.position;for(let i=0;i<l.count;i++)l.setZ(i,(c+sobra+bx*l.getX(i)+by*l.getY(i))/esc);
      o.geometry.computeVertexNormals();continue}
    for(let i=0;i<p.count;i++)p.setZ(i,z[i]/esc);
    g.computeVertexNormals();o.geometry.dispose();o.geometry=g;
  }
}
window.construirAuto=function(modelo,color,num=7,est){
  if(!MODELOS[modelo])modelo=0; // auto retirado que venga guardado o de una versión anterior
  if(!estiloValido(est))est=estiloBase();
  est=est.map((v,k)=>leQueda(modelo,k,v)?v:0);
  const [aleron,nariz,tomas,cal]=est.slice(10);
  if(est[18])color=hexDe(est[18]);
  PIEZAS.cofre=est[22];PIEZAS.faros=est[23];PIEZAS.sinAleron=aleron>0;PIEZAS.sinEscape=est[28]>0;PIEZAS.sinAletas=est[29]>0;
  const a=autoConEstilo(modelo,color,num,est);
  PIEZAS.cofre=PIEZAS.faros=0;PIEZAS.sinAleron=PIEZAS.sinEscape=PIEZAS.sinAletas=false;
  const blanco=color==='#eeeeee'||color==='#ffd60a',tinta=blanco?'#15181c':'#ffffff';
  const u={uCal:{value:cal},uPolvo:{value:0},uRayon:{value:0},uTinta:{value:new THREE.Color(tinta)}},base=new THREE.Color(color).getHex();
  let P=null;
  a.g.traverse(o=>{if(o.isMesh&&!o.material.map&&o.material.isMeshPhongMaterial&&o.material.color.getHex()===base){P=o.material;if(!P.userData.pintado){P.userData.pintado=1;pintar(P,u,est[3])}}});
  P=P||phong(color,90);
  a.mugre=u;
  const l=lote(),z=cubito,F=!CARROCERIAS[modelo],d=F?null:CARROCERIAS[modelo],cola=F?-1.98:d.base[0][0],cy=F?0:d.base[0][3],
    morro=F?3.15:d.base[d.base.length-1][0],ty=F?0:d.techo[2],tm=F?0:(d.techo[0]+d.techo[1])/2;
  // las piezas se apoyan en la superficie real de cada auto
  const sin=[a.alaT,a.fino,a.volante,a.yelmo];
  const tope=(x,zz,def)=>topeDe(a.c,x,zz,def,sin),lado=(y,zz,def)=>ladoDe(a.c,1,y,zz,def,sin);
  const poste=(x,zz,arriba,def,ancho,fondo)=>{const sin=a.alaT.visible&&a.alaT.position.y<.8?[a.fino,a.volante,a.yelmo]:[a.alaT,a.fino,a.volante,a.yelmo],tope=(x,zz,def)=>topeDe(a.c,x,zz,def,sin);for(const k of [1,.45,.25])if(topeDe(a.c,x*k,zz,null,sin)!==null){x*=k;break}const bajo=Math.min(arriba-.1,tope(x,zz,def))-.06;l.pon(z(ancho,arriba-bajo,fondo),mCarbono,x,(arriba+bajo)/2,zz)};
  if(F)l.pon(z(.1,.1,.34),mCarbono,0,.58,cola+.04); // une la luz de freno con la cola
  if(aleron&&F&&a.alaT.position.y>.8)a.alaT.visible=false; // la defensa baja del kart se queda // el alerón nuevo reemplaza al original, no se encima
  if(aleron===1){const y=F?1.64:cy+.68,w=F?1.9:2.0;l.pon(z(w,.05,.3),P,0,y,cola+.1,.16);l.pon(z(w,.04,.16),mCarbono,0,y-.15,cola,.2);
    for(const s of[-1,1]){l.pon(z(.05,.34,.36),P,s*w/2,y-.08,cola+.08);poste(s*.55,cola+.12,y,F?.8:cy,.05,.1)}}
  if(aleron===2){const zz=F?-1.15:tomas===1?tm-.72:tm-.35,largo=F?1.0:.85,arriba=F?1.58:ty+.29;
    const bajo=Math.min(...[-.4,0,.4].map(k=>tope(0,zz+k*largo,F?.8:ty)))-.05;
    l.pon(z(F?.045:.06,arriba-bajo,largo),P,0,(arriba+bajo)/2,zz);
    if(F)l.pon(z(.05,.06,.5),mCarbono,0,arriba,zz-.25)}
  // en los cerrados la punta queda por debajo de los faros
  // en los cerrados la punta queda por debajo de los faros y nace de la trompa, siguiendo su forma
  if(nariz===1){if(F)l.pon(new THREE.ConeGeometry(.11,.6,8),P,0,.4,morro+.25,Math.PI/2,0,0,1,1,.55);
    else l.pon(punta(a.c,Math.max(d.base[d.base.length-1][2]+.07,d.faros==='escamoteables'?.46:Math.min(.46,d.base[d.base.length-1][3]-.36)),morro,sin),P,0,0,0)}
  if(nariz===2)for(const s of[-1,1])for(const h of[0,.16]){const ancho=F?.5:.36;let zz=F?2.55-h:morro-.35-h,y=F?tope(0,zz,.5)-.05-h*.6:.42+h,w=null;
    if(!F)busca:for(const dz of[0,.15,.3,.45])for(const dy of[0,.1,-.08]){const v=[-.12,0,.12].map(k=>lado(y+dy,zz-dz+k,null)).filter(x=>x!==null);if(v.length){w=Math.min(...v);y+=dy;zz-=dz;break busca}}
    const x=F?Math.min(.34,lado(y,zz,.1)+ancho/2-.06):Math.min(1.2,(w===null?.8:w)+.06);
    l.pon(z(ancho,.035,.24),mCarbono,s*x,y,zz,0,0,s*(-.22))}
  if(tomas===1){const zz=F?-.28:tm+.1,y=(F?Math.min(1.5,tope(0,zz,.9)+.14):ty+.16);l.pon(z(.3,.16,.55),P,0,y,zz,.06);l.pon(z(.24,.1,.02),mNegro,0,y+.01,zz+.285);l.pon(z(.1,.14,.3),P,0,y-.12,zz-.06)}
  if(tomas===2)for(const s of[-1,1]){const zz=F?.15:-.42;let y=.74,w=lado(y,zz,null);if(w===null){y=.46;w=lado(y,zz,.5)}const x=s*Math.min(F?.74:1.12,w+.08);l.pon(z(.2,.17,.62),P,x,y,zz,0,s*.1,0);l.pon(z(.15,.11,.02),mNegro,x+s*.03,y,zz+.32)}
  if(aleron===3){const zz=cola+.14,base=Math.max(tope(0,zz,0),tope(.45,zz,0))||(F?.6:cy);l.pon(z(F?1.3:1.7,.12,.42),P,0,base+.05,zz,.42);for(const s of[-1,1])poste(s*.35,zz,base+.05,base,.08,.12)}
  if(aleron===4){const y=F?1.75:ty+.3;l.pon(z(2.5,.06,.55),P,0,y,cola+.12,.14);for(const s of[-1,1]){l.pon(z(.06,.3,.62),mCarbono,s*1.26,y-.06,cola+.12);poste(s*.6,cola+.16,y,F?.8:cy,.07,.14)}}
  {
    const tubo=(r,largo,x,y,zz,rx)=>{l.pon(new THREE.CylinderGeometry(r,r,largo,8,1,true),mRin,x,y,zz,rx);l.pon(new THREE.CircleGeometry(r*.78,8),mNegro,x,y+(rx?0:largo/2-.01),zz-(rx?largo/2-.01:0),rx?Math.PI:-Math.PI/2)};
    const esc=leQueda(modelo,28,est[28])?est[28]:0;
    if(esc===1||esc===2)for(const s of[-1,1])for(const x of esc===1?[.62]:[.55,.75])tubo(.085,.34,s*x,.4,cola-.1,Math.PI/2);
    if(esc===4)for(const s of[-1,1]){tubo(.11,1.15,s*.86,cy+.33,-1.05,0)}
    if(esc===5)for(const s of[-1,1])tubo(.11,.36,s*.14,.42,cola-.1,Math.PI/2);
    if(esc===6){tubo(.17,.4,.55,.45,cola-.1,Math.PI/2);l.pon(new THREE.CylinderGeometry(.178,.178,.1,8,1,true),phong('#4a63c8',120),.55,.45,cola-.27,Math.PI/2)}
    if(esc===7)for(const s of[-1,1]){const a=.6,L=.55,x=s*.6,y=.6,zz=cola-.12; // apuntan hacia arriba
      l.pon(new THREE.CylinderGeometry(.095,.095,L,8,1,true),mRin,x,y,zz,a-Math.PI/2);l.pon(new THREE.CircleGeometry(.075,8),mNegro,x,y+Math.sin(a)*(L/2-.01),zz-Math.cos(a)*(L/2-.01),Math.PI+a)}
    if(esc===8)for(const s of[-1,1])for(const zz of[-.25,.05]){const x=s*(Math.max(lado(.42,zz,1),1)+.08);
      l.pon(new THREE.CylinderGeometry(.09,.09,.26,8,1,true),mRin,x,.4,zz,0,0,Math.PI/2);l.pon(new THREE.CircleGeometry(.07,8),mNegro,x+s*.12,.4,zz,0,s*Math.PI/2)}
    // ensanchadores: arco negro por fuera de cada llanta, con remaches
    if(est[29]&&leQueda(modelo,29,est[29])){
      // una tira curva: entre los radios r1 y r2, desde x1 hasta x2 (6 triángulos por tramo)
      const tira=(s,w,cr,r1,r2,x1,x2,n,mat)=>{const v=[],p=(t,r,x)=>[s*x,cr+Math.sin(t)*r,w+Math.cos(t)*r],cara=(q,nn)=>{const[A,B,C,D]=q.map(e=>new THREE.Vector3(...e));
          const bien=B.clone().sub(A).cross(C.clone().sub(A)).dot(new THREE.Vector3(...nn))>0;
          for(const e of bien?[A,B,C,A,C,D]:[A,C,B,A,D,C])v.push(e.x,e.y,e.z)},paso=.88/n;
        for(let k=0;k<n;k++){const t=Math.PI*(.06+k*paso),u=Math.PI*(.06+(k+1)*paso),m=(t+u)/2,fuera=[0,Math.sin(m),Math.cos(m)];
          cara([p(t,r2,x1),p(u,r2,x1),p(u,r2,x2),p(t,r2,x2)],fuera);cara([p(t,r1,x2),p(u,r1,x2),p(u,r2,x2),p(t,r2,x2)],[s,0,0]);
          cara([p(t,r1,x1),p(u,r1,x1),p(u,r1,x2),p(t,r1,x2)],[0,-Math.sin(m),-Math.cos(m)])}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();l.pon(g,mat)};
      // [radio, medio grosor, borde exterior, tramos, material, remaches]
      const[R0,h,xo,n,mat,rem]=[[.62,.045,1.5,5,mNegro,3],[.61,.035,1.47,5,P,0],[.63,.065,1.52,3,mNegro,2],[.62,.03,1.62,5,P,0],[.66,.11,1.55,4,mNegro,0]][est[29]-1];
      for(const s of[-1,1])for(const w of RUEDA_Z){const R=R0+(d.todoterreno?.08:0),cr=d.todoterreno?.575:.485;
        tira(s,w,cr,R-h,R+h,1.14,xo,n,mat);
        if(est[29]===4)tira(s,w,cr,R-.07,R-.02,xo-.07,xo+.015,n,mNegro); // labio negro del de pista
        for(let k=0;k<rem;k++){const t=Math.PI*(rem===3?.23+k*.27:.3+k*.4),rr=rem===2?R*.9:R;
          l.pon(new THREE.CircleGeometry(.032,6),mRin,s*(xo+.004),cr+Math.sin(t)*rr,w+Math.cos(t)*rr,0,s*Math.PI/2)}}
    }
  }
  l.crea(a.c);
  if(cal===4){const t=String(num);
    if(F)for(const s of[-1,1])rotulo(t,.8,.34,'#f4f4f4','#111318',a.c,s*Math.min(.945,Math.max(...[-.8,-.45,-.1].map(k=>lado(.47,k,0)))+.015||.945),.47,tomas===2?-.58:-.45,0,s*Math.PI/2);
    else{let w=0,piso=0;
      // el número grande reemplaza al chico que traía el auto
      for(const o of[...a.c.children])if(o.userData.texto===t&&Math.abs(o.position.x)>.2){piso=Math.max(piso,Math.abs(o.position.x)+.026);a.c.remove(o);o.geometry.dispose();o.material.map.dispose();o.material.dispose()}
      const lat=tomas===2,zn=lat?.42:.15; // con tomas laterales el número se achica y avanza
      for(const i of[-.55,-.27,0,.27,.55])for(const k of[.45,.66,.88])w=Math.max(w,lado(k,zn+i*(lat?.75:1),0));let x=Math.max(piso,Math.min(1.095,(w||1.08)+.022));
      // con fondo, va por encima de franjas y zócalos para que nada lo tape
      if(piso)for(const i of[-.28,-.1,.1,.28])for(const k of[.47,.55,.62,.66,.7,.78]){const p=toca(a.g,[3,k,(lat?.24:zn)+i],[-1,0,0]);if(p&&p.x<1.36)x=Math.max(x,p.x+.008)}
      for(const s of[-1,1])rotulo(t,piso?(lat?.6:.8):lat?.85:1.15,lat?.42:.52,piso?'#f4f4f4':null,piso?'#111318':tinta,a.c,s*x,piso?.62:.66,piso&&lat?.24:zn,0,s*Math.PI/2)}}
  // luz de freno (se enciende al frenar) y llama del escape
  a.stop=new THREE.Mesh(z(F?.34:1.5,F?.09:.07,.05),new THREE.MeshBasicMaterial({color:'#4a0d0a'}));a.stop.position.set(0,F?.62:cy-.02,cola-(F?.14:.06));a.c.add(a.stop);
  const llama=new THREE.Mesh(new THREE.ConeGeometry(.16,.85,8),new THREE.MeshBasicMaterial({color:FUEGO[est[26]][0],transparent:true,opacity:.9,depthWrite:false}));
  llama.rotation.x=-Math.PI/2;llama.position.set(0,F?.62:.42,cola-.55);llama.add(new THREE.Mesh(new THREE.ConeGeometry(.08,.55,8),new THREE.MeshBasicMaterial({color:FUEGO[est[26]][1]})));llama.children[0].position.y=-.12;llama.visible=false;a.c.add(llama);a.llama=llama;
  pegaLetreros(a);
  compacta(a);
  a.fx={forma:est[24],cant:est[25],color:FUEGO[est[26]][0],tam:[1,.65,1.5][est[27]]};
  return a;
};

// Los letreros de la carrocería comparten una sola imagen y se dibujan juntos.
function juntaLetreros(c){
  const lista=c.children.filter(o=>o.isMesh&&o.material.map&&o.material.map.image&&o.material.map.image.getContext&&o.geometry.type==='PlaneGeometry');
  if(lista.length<2)return;
  const hoja=document.createElement('canvas');hoja.width=256;hoja.height=lista.reduce((t,o)=>t+o.material.map.image.height+4,0);
  const k=hoja.getContext('2d'),pos=[],nor=[],uv=[];let y=0;
  for(const o of lista){
    const im=o.material.map.image;k.drawImage(im,0,y);
    o.updateMatrix();
    const g=o.geometry.toNonIndexed();g.applyMatrix4(o.matrix);
    pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);
    const t=g.attributes.uv;for(let i=0;i<t.count;i++)uv.push(t.getX(i),1-(y+(1-t.getY(i))*im.height)/hoja.height);
    y+=im.height+4;g.dispose();o.geometry.dispose();o.material.map.dispose();
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeBoundingSphere();
  const m=lista[0].material;const unido=m.clone();unido.map=new THREE.CanvasTexture(hoja);unido.map.anisotropy=8;
  for(const o of lista){c.remove(o);o.material.dispose()}
  c.add(new THREE.Mesh(g,unido));
}

// Imagen compartida por todas las llantas: banda con ranuras, costados con letras, un punto blanco y la marca del disco.
// Filas 0-224 la llanta (según su perfil), 224-256 los dos rellenos.
const lienzo=()=>{const c=document.createElement('canvas');c.width=1024;c.height=768;return c}; // arriba la llanta; abajo, 8 rines de 256
const hojaRueda=lienzo(),brilloRueda=lienzo(),mapaRueda=new THREE.CanvasTexture(hojaRueda),mapaBrillo=new THREE.CanvasTexture(brilloRueda);
mapaRueda.anisotropy=8;
window.rodada=lluvia=>{
  if(hojaRueda.lluvia===lluvia)return;hojaRueda.lluvia=lluvia;
  const k=hojaRueda.getContext('2d');k.setTransform(2,0,0,1,0,0); // la llanta se dibuja en 512 y se estira a lo ancho
  k.fillStyle='#161719';k.fillRect(0,0,512,224);
  k.fillStyle='#1d1e21';k.fillRect(0,32,512,160); // banda de rodadura
  const surco=(pts,w)=>{for(const[tinta,d,g]of[['#3d4046',2,w],['#000000',0,w]]){k.strokeStyle=tinta;k.lineWidth=g;k.beginPath();pts.forEach((p,i)=>k[i?'lineTo':'moveTo'](p[0]+d,p[1]+d));k.stroke()}};
  if(lluvia){surco([[0,112],[512,112]],7);for(let x=-64;x<520;x+=32){surco([[x,36],[x+46,104]],6);surco([[x,188],[x+46,120]],6)}}
  else{for(const y of[64,96,128,160])surco([[0,y],[512,y]],6);for(let x=8;x<512;x+=32){surco([[x,34],[x+10,54]],4);surco([[x,190],[x+10,170]],4)}}
  // costados: un lado va girado para que se lea desde fuera en los dos flancos
  for(const[y,giro]of[[0,Math.PI],[192,0]]){
    k.fillStyle='#26282c';k.fillRect(0,y+3,512,2);k.fillRect(0,y+27,512,2);
    k.save();k.translate(256,y+16);k.rotate(giro);k.fillStyle='#c9ccd2';k.font='bold 17px sans-serif';k.textAlign='center';k.textBaseline='middle';
    for(const x of[-128,128])k.fillText(x<0?'VÉRTICE':'AGARRE X',x,0);
    for(let x=-256;x<256;x+=8)if(Math.abs(Math.abs(x)-128)>60){k.fillStyle='#3a3d43';k.fillRect(x,-7,3,14)}
    k.restore();
  }
  k.fillStyle='#ffffff';k.fillRect(0,224,256,32);k.fillStyle='#4a4d52';k.fillRect(256,224,256,32);
  mapaRueda.needsUpdate=true;
};
// los dibujos de rin, en gris para que el color elegido los tiña. Con "sombra" sirven para el brillo del freno
function dibujaRin(k,n,sombra){
  const T=Math.PI*2,gris=r=>{if(sombra)return'#000';const g=k.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#c4c8ce');g.addColorStop(1,'#80858d');return g};
  const disco=(r,col)=>{k.beginPath();k.arc(0,0,r,0,T);k.fillStyle=col;k.fill()};
  const forma=pts=>{k.beginPath();pts.forEach(([x,y],i)=>k[i?'lineTo':'moveTo'](x,y));k.closePath();k.fillStyle=gris(120);k.fill();k.strokeStyle=sombra?'#000':'#4a4e55';k.lineWidth=2;k.stroke()};
  const cada=(v,f)=>{for(let i=0;i<v;i++){k.save();k.rotate(i*T/v);f();k.restore()}};
  const rayos=(v,a,b)=>cada(v,()=>forma([[-a,-20],[-b,-114],[b,-114],[a,-20]]));
  disco(128,gris(128));
  if(sombra){disco(112,'#000');k.strokeStyle='#fff';k.lineWidth=26;k.beginPath();k.arc(0,0,72,0,T);k.stroke()}
  else{disco(112,'#1b1d22');disco(70,'#2c2f36');cada(12,()=>{k.fillStyle='#555a63';k.beginPath();k.arc(0,-58,5,0,T);k.fill()})}
  if(n===0)rayos(5,22,15);
  if(n===1){cada(5,()=>forma([[-34,-26],[0,-116],[34,-26]]));cada(5,()=>{k.fillStyle=sombra?'#000':'#1b1d22';k.beginPath();k.moveTo(-7,-42);k.lineTo(0,-82);k.lineTo(7,-42);k.fill()})}
  if(n===2)cada(10,()=>{k.beginPath();k.moveTo(-8,-24);k.quadraticCurveTo(10,-75,44,-106);k.lineTo(14,-114);k.quadraticCurveTo(-18,-72,-22,-14);k.fillStyle=gris(120);k.fill();k.strokeStyle=sombra?'#000':'#4a4e55';k.lineWidth=2;k.stroke()});
  if(n===3){disco(108,gris(108));cada(8,()=>{k.fillStyle=sombra?'#fff':'#1b1d22';k.beginPath();k.ellipse(0,-72,15,27,0,0,T);k.fill()})}
  if(n===4)rayos(4,28,24);
  if(n===5){disco(108,gris(108));for(let q=-3;q<=3;q++)for(let r=-3;r<=3;r++){const x=(q+r/2)*36,y=r*31,d=Math.hypot(x,y);if(d<40||d>92)continue;
    k.beginPath();for(let i=0;i<6;i++){const a=i*T/6+T/12;k[i?'lineTo':'moveTo'](x+Math.cos(a)*16,y+Math.sin(a)*16)}k.fillStyle=sombra?'#fff':'#1b1d22';k.fill()}}
  if(n===6)rayos(6,15,9);
  if(n===7)cada(6,()=>{forma([[-6,-22],[-30,-114],[-17,-114],[2,-40]]);forma([[6,-22],[30,-114],[17,-114],[-2,-40]])});
  k.strokeStyle=sombra?'#000':'#ffffff';k.lineWidth=4;k.beginPath();k.arc(0,0,118,0,T);k.stroke();
  disco(34,gris(34));disco(22,sombra?'#000':'#3a3e45');
}
for(const[c,sombra]of[[hojaRueda,false],[brilloRueda,true]]){const k=c.getContext('2d');
  if(sombra){k.fillStyle='#000';k.fillRect(0,0,1024,768)}
  for(let n=0;n<8;n++){k.setTransform(1,0,0,1,n%4*256+128,256+(n>>2)*256+128);dibujaRin(k,n,sombra)}
  k.setTransform(1,0,0,1,0,0)}
window.rodada(false);
// cada rueda queda en una sola pieza: llanta, rin, adornos, franja y disco de freno
function juntaRuedas(a){
  const m=new THREE.MeshPhongMaterial({map:mapaRueda,emissiveMap:mapaBrillo,vertexColors:true,shininess:22,side:THREE.DoubleSide});
  const blanco=new THREE.Color('#ffffff');
  for(const{r}of a.ruedas){
    const lista=r.children.filter(o=>o.isMesh&&!o.material.map&&!o.material.transparent&&o.visible);
    const pos=[],nor=[],uv=[],col=[];
    for(const o of lista){
      o.updateMatrix();
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);
      const llanta=o.material===a.goma,n=o.userData.rin,c=llanta?blanco:n!==undefined?o.material.color.clone().lerp(blanco,.6):o.material.color,t=g.attributes.uv; // el dibujo ya es gris: el color del rin se aclara
      pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);
      for(let i=0;i<g.attributes.position.count;i++){
        col.push(c.r,c.g,c.b);
        // la imagen tiene 3 filas: arriba la llanta, abajo los rines
        if(llanta)uv.push(t.getX(i),2/3+(.125+t.getY(i)*.875)/3);
        else if(n!==undefined)uv.push((n%4+t.getX(i))/4,(1-(n>>2)+t.getY(i))/3);
        else uv.push(.25,2/3+.0625/3);
      }
      g.dispose();r.remove(o);
    }
    const g=new THREE.BufferGeometry();
    for(const[k,v,n]of[['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,n));
    const u=new THREE.Mesh(g,m);u.castShadow=lista.some(o=>o.castShadow);u.receiveShadow=lista.some(o=>o.receiveShadow);r.add(u);
  }
  a.goma=a.disco=m; // detrás del rin, el freno se enciende por el mapa de brillo
}

// Une las piezas fijas de cada parte del auto para que se dibujen de una sola vez.
// Los colores lisos pasan a los vértices, así piezas de distinto color comparten material.
const lisos=new Map();
// libera lo propio de un auto que se quita; los materiales y formas que usan todos se quedan
const DE_TODOS=[mapaRueda,mapaBrillo,mNegro,mCarbono,mRin,mVisor,mGuante,mCristal,mOro,mLuz,mFaro,gLlanta,gRinPlano,gRinPlano8,gCentro,gFranja,gLlanta8,gFranja8];
window.liberaAuto=g=>{
  const propios=new Set(),todos=new Set([...DE_TODOS,...lisos.values()]);
  g.traverse(o=>{if(o.geometry)propios.add(o.geometry);for(const m of [].concat(o.material||[])){propios.add(m);if(m.map)propios.add(m.map)}});
  for(const x of propios)if(!todos.has(x))x.dispose();
};
function compacta(a){
  const fijas=new Set([a.stop,a.llama,...a.alas]),vivos=new Set([a.goma,a.disco]); // el disco cambia de color al frenar
  const enRueda=new Set();for(const r of a.ruedas)r.r.traverse(o=>enRueda.add(o));
  const liso=m=>(m.isMeshPhongMaterial||m.isMeshLambertMaterial||m.isMeshBasicMaterial)&&!vivos.has(m)&&!m.map&&!m.transparent&&m.visible&&!m.polygonOffset&&m.onBeforeCompile===THREE.Material.prototype.onBeforeCompile;
  const comun=m=>{
    const k=[m.type,m.side,m.emissive&&m.emissive.getHex()].join();
    let c=lisos.get(k);
    if(!c){c=m.clone();c.color.set('#ffffff');c.vertexColors=true;lisos.set(k,c)}
    return c;
  };
  for(const{r}of a.ruedas)for(const o of r.children)if(o.material===a.franjas){o.visible=a.franjas.visible}
  juntaRuedas(a);
  juntaLetreros(a.c);
  const padres=[];a.g.traverse(o=>{if(o.children.length)padres.push(o)});
  for(const padre of padres){
    const grupos=new Map();
    for(const o of padre.children){
      const m=o.material;
      if(!o.isMesh||o.isInstancedMesh||o.children.length||!o.visible||fijas.has(o)||Array.isArray(m)||m.map||m.transparent||!m.visible)continue;
      o.updateMatrix();
      // en las ruedas la pintura apenas se ve: ahí cuenta como color liso
      const simple=liso(m)||(enRueda.has(o)&&m.isMeshPhongMaterial&&!vivos.has(m));
      // una pintura con calcomanías depende de la posición: solo se une si la pieza no está movida
      if(!simple&&(o.position.lengthSq()||o.rotation.x||o.rotation.y||o.rotation.z||o.scale.x!==1||o.scale.y!==1||o.scale.z!==1))continue;
      const k=simple?comun(m):m;
      if(!grupos.has(k))grupos.set(k,[]);
      grupos.get(k).push(o);
    }
    for(const[material,lista]of grupos){
      if(lista.length<2)continue;
      const partes=lista.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);return g});
      const total=partes.reduce((t,g)=>t+g.attributes.position.count,0),pos=new Float32Array(total*3),nor=new Float32Array(total*3),col=material.vertexColors?new Float32Array(total*3):null;
      let d=0;
      partes.forEach((g,n)=>{
        pos.set(g.attributes.position.array,d);nor.set(g.attributes.normal.array,d);
        if(col){const c=lista[n].material.color;for(let i=0;i<g.attributes.position.count*3;i+=3){col[d+i]=c.r;col[d+i+1]=c.g;col[d+i+2]=c.b}}
        d+=g.attributes.position.array.length;g.dispose();
      });
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
      if(col)g.setAttribute('color',new THREE.BufferAttribute(col,3));
      const u=new THREE.Mesh(g,material);u.castShadow=lista.some(o=>o.castShadow);u.receiveShadow=lista.some(o=>o.receiveShadow);
      for(const o of lista)padre.remove(o);
      padre.add(u);
    }
  }
}

// ----- piloto -----
const torno=(p,pts,m,sz=.72)=>{const o=pieza(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),18),m,0,0,0,p);o.scale.z=sz;return o};
window.trofeo=()=>{const g=new THREE.Group(),oro=new THREE.MeshPhongMaterial({color:'#e8b422',shininess:120,specular:'#ffffff'});
  torno(g,[[0,0],[.13,0],[.11,.05],[.035,.08],[.03,.18],[.07,.2],[.14,.28],[.16,.42],[.14,.42],[0,.3]],oro,1);
  for(const s of[-1,1]){pieza(new THREE.TorusGeometry(.07,.018,4,10),oro,s*.17,.33,0,g)}return g};

// ----- barniz: un solo reflejo falso, compartido por todos los autos -----
(function(){
const c=document.createElement('canvas');c.width=512;c.height=256;const k=c.getContext('2d');
if(k){const g=k.createLinearGradient(0,0,0,256);[[0,'#000000'],[.34,'#05080e'],[.46,'#3d4c60'],[.485,'#ffffff'],[.5,'#000000'],[1,'#000000']].forEach(p=>g.addColorStop(...p));
  k.fillStyle=g;k.fillRect(0,0,512,256);k.fillStyle='#ffffffb0';for(const[x,w]of[[20,30],[115,11],[210,45],[345,15],[435,35]])k.fillRect(x,30,w,60)}
const env=new THREE.CanvasTexture(c);env.mapping=THREE.EquirectangularReflectionMapping;
const todos=new Set();
const bajos=()=>$('graf').value==='0'; // en gráficos bajos se apaga
// en carrera: solo el punto de luz, sin reflejo (cuesta lo mismo que antes)
function pon(m){
  const d=m.userData.barniz,si=!bajos();
  m.shininess=si?55:d.brillo;if(si)m.specular.set('#bbbbbb');else m.specular.copy(d.esp);
}
// al personalizar: copia con reflejo, para no tocar los materiales de la carrera
window.barnizReflejo=g=>{
  if(bajos())return g;
  const copia=new Map(),ajenos=new Set([...DE_TODOS,...lisos.values()]);
  g.traverse(o=>{if(!o.isMesh)return;const con=m=>{const d=m.userData.barniz;if(!d)return m;let n=copia.get(m);
    if(!n){n=m.clone();n.userData={};
      // clone() no copia el sombreador propio: ahí se pintan los diseños y las calcomanías
      n.onBeforeCompile=m.onBeforeCompile;n.customProgramCacheKey=m.customProgramCacheKey;n.color.copy(d.color).multiplyScalar(.84);n.shininess=170;n.specular.copy(d.esp);if(d.esp.getHexString()==='777777')n.specular.set('#999999');
      n.envMap=env;n.combine=THREE.AddOperation;n.reflectivity=.24;copia.set(m,n)}
    return n};
    o.material=Array.isArray(o.material)?o.material.map(con):con(o.material)});
  for(const m of copia.keys())if(!ajenos.has(m))m.dispose();
  return g;
};
function barniza(m){
  // solo pintura lisa y brillante: ni piezas compartidas (llantas, carbono, cristal), ni calcomanías, ni mate
  if(todos.has(m)||!m.isMeshPhongMaterial||m.map||m.vertexColors||m.transparent||m.shininess<60||m.specular.getHexString()==='111111'||DE_TODOS.includes(m))return;
  m.userData.barniz={color:m.color.clone(),brillo:m.shininess,esp:m.specular.clone()};todos.add(m);m.addEventListener('dispose',()=>todos.delete(m));pon(m);
}
const antes=window.construirAuto;
window.construirAuto=function(){const a=antes.apply(this,arguments);a.g.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(barniza)});return a};
window.barnizCalidad=()=>todos.forEach(pon);
window.barnizTotal=()=>todos.size;
})();
})();
