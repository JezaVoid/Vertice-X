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
window.construirAuto=function(modelo,color,num=7,est){
  if(!estiloValido(est))est=estiloBase();
  const [aleron,nariz,tomas,cal]=est.slice(10);
  if(est[18])color=hexDe(est[18]);
  PIEZAS.cofre=est[22];PIEZAS.faros=est[23];PIEZAS.sinAleron=aleron>0;
  const a=autoConEstilo(modelo,color,num,est);
  PIEZAS.cofre=PIEZAS.faros=0;PIEZAS.sinAleron=false;
  const blanco=color==='#eeeeee'||color==='#ffd60a',tinta=blanco?'#15181c':'#ffffff';
  const u={uCal:{value:cal},uPolvo:{value:0},uRayon:{value:0},uTinta:{value:new THREE.Color(tinta)}},base=new THREE.Color(color).getHex();
  let P=null;
  a.g.traverse(o=>{if(o.isMesh&&!o.material.map&&o.material.isMeshPhongMaterial&&o.material.color.getHex()===base){P=o.material;if(!P.userData.pintado){P.userData.pintado=1;pintar(P,u,est[3])}}});
  P=P||phong(color,90);
  a.mugre=u;
  const l=lote(),z=cubito,F=ABIERTOS.has(modelo),d=F?null:CARROCERIAS[modelo],cola=F?-1.98:d.base[0][0],cy=F?0:d.base[0][3],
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
  if(nariz===1){const c=new THREE.ConeGeometry(F?.11:.3,F?.6:.55,8);l.pon(c,P,0,F?.4:d.faros==='escamoteables'?.46:Math.min(.46,d.base[d.base.length-1][3]-.36),morro+(F?.25:.2),Math.PI/2,0,0,F?1:2.4,1,.55)}
  if(nariz===2)for(const s of[-1,1])for(const h of[0,.16]){const zz=F?2.55-h:morro-.35-h,ancho=F?.5:.36,y=F?tope(0,zz,.5)-.05-h*.6:.42+h,x=Math.min(F?.34:zz<2.45?.7:1.06,lado(y,zz,F?.1:.9)+ancho/2-.06);l.pon(z(ancho,.035,.24),mCarbono,s*x,y,zz,0,0,s*(-.22))}
  if(tomas===1){const zz=F?-.28:tm+.1,y=(F?Math.min(1.5,tope(0,zz,.9)+.14):ty+.16);l.pon(z(.3,.16,.55),P,0,y,zz,.06);l.pon(z(.24,.1,.02),mNegro,0,y+.01,zz+.285);l.pon(z(.1,.14,.3),P,0,y-.12,zz-.06)}
  if(tomas===2)for(const s of[-1,1]){const zz=F?.15:-.42;let y=.74,w=lado(y,zz,null);if(w===null){y=.46;w=lado(y,zz,.5)}const x=s*Math.min(F?.74:1.12,w+.08);l.pon(z(.2,.17,.62),P,x,y,zz,0,s*.1,0);l.pon(z(.15,.11,.02),mNegro,x+s*.03,y,zz+.32)}
  if(aleron===3){const zz=cola+.14,base=Math.max(tope(0,zz,0),tope(.45,zz,0))||(F?.6:cy);l.pon(z(F?1.3:1.7,.12,.42),P,0,base+.05,zz,.42);for(const s of[-1,1])poste(s*.35,zz,base+.05,base,.08,.12)}
  if(aleron===4){const y=F?1.75:ty+.3;l.pon(z(2.5,.06,.55),P,0,y,cola+.12,.14);for(const s of[-1,1]){l.pon(z(.06,.3,.62),mCarbono,s*1.26,y-.06,cola+.12);poste(s*.6,cola+.16,y,F?.8:cy,.07,.14)}}
  l.crea(a.c);
  if(cal===4){const t=String(num);
    if(F)for(const s of[-1,1])rotulo(t,.8,.34,'#f4f4f4','#111318',a.c,s*Math.min(.945,Math.max(...[-.8,-.45,-.1].map(k=>lado(.47,k,0)))+.015||.945),.47,tomas===2?-.58:-.45,0,s*Math.PI/2);
    else{let w=0,piso=0;
      // el número grande reemplaza al chico que traía el auto
      for(const o of[...a.c.children])if(o.material&&o.material.map&&Math.abs(o.position.x)>.8&&Math.abs(o.position.y-.62)<.01&&Math.abs(o.position.z-.1)<.01){piso=Math.max(piso,Math.abs(o.position.x)+.026);a.c.remove(o);o.geometry.dispose();o.material.map.dispose();o.material.dispose()}
      const lat=tomas===2,zn=lat?.42:.15; // con tomas laterales el número se achica y avanza
      for(const i of[-.55,-.27,0,.27,.55])for(const k of[.45,.66,.88])w=Math.max(w,lado(k,zn+i*(lat?.75:1),0));let x=Math.max(piso,Math.min(1.095,(w||1.08)+.022));
      // con fondo, va por encima de franjas y zócalos para que nada lo tape
      if(piso)for(const i of[-.28,-.1,.1,.28])for(const k of[.47,.55,.62,.66,.7,.78]){const p=toca(a.g,[3,k,(lat?.24:zn)+i],[-1,0,0]);if(p&&p.x<1.36)x=Math.max(x,p.x+.008)}
      for(const s of[-1,1])rotulo(t,piso?(lat?.6:.8):lat?.85:1.15,lat?.42:.52,piso?'#f4f4f4':null,piso?'#111318':tinta,a.c,s*x,piso?.62:.66,piso&&lat?.24:zn,0,s*Math.PI/2)}}
  // luz de freno (se enciende al frenar) y llama del escape
  a.stop=new THREE.Mesh(z(F?.34:1.5,F?.09:.07,.05),new THREE.MeshBasicMaterial({color:'#4a0d0a'}));a.stop.position.set(0,F?.62:cy-.02,cola-(F?.14:.06));a.c.add(a.stop);
  const llama=new THREE.Mesh(new THREE.ConeGeometry(.16,.85,8),new THREE.MeshBasicMaterial({color:FUEGO[est[26]][0],transparent:true,opacity:.9,depthWrite:false}));
  llama.rotation.x=-Math.PI/2;llama.position.set(0,F?.62:.42,cola-.55);llama.add(new THREE.Mesh(new THREE.ConeGeometry(.08,.55,8),new THREE.MeshBasicMaterial({color:FUEGO[est[26]][1]})));llama.children[0].position.y=-.12;llama.visible=false;a.c.add(llama);a.llama=llama;
  compacta(a);
  a.fx={forma:est[24],cant:est[25],color:FUEGO[est[26]][0],tam:[1,.65,1.5][est[27]]};
  return a;
};

// Los letreros de la carrocería comparten una sola imagen y se dibujan juntos.
function juntaLetreros(c){
  const lista=c.children.filter(o=>o.isMesh&&o.material.map&&o.material.map.image&&o.material.map.image.getContext&&o.geometry.type==='PlaneGeometry');
  if(lista.length<2)return;
  const hoja=document.createElement('canvas');hoja.width=256;hoja.height=lista.reduce((t,o)=>t+o.material.map.image.height+4,0);
  const k=hoja.getContext('2d'),pos=[],uv=[];let y=0;
  for(const o of lista){
    const im=o.material.map.image;k.drawImage(im,0,y);
    o.updateMatrix();
    const g=o.geometry.toNonIndexed();g.applyMatrix4(o.matrix);
    pos.push(...g.attributes.position.array);
    const t=g.attributes.uv;for(let i=0;i<t.count;i++)uv.push(t.getX(i),1-(y+(1-t.getY(i))*im.height)/hoja.height);
    y+=im.height+4;g.dispose();o.geometry.dispose();o.material.map.dispose();
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeBoundingSphere();
  const m=lista[0].material;const unido=m.clone();unido.map=new THREE.CanvasTexture(hoja);unido.map.anisotropy=8;
  for(const o of lista){c.remove(o);o.material.dispose()}
  c.add(new THREE.Mesh(g,unido));
}

// Imagen compartida por todas las llantas: banda con ranuras, costados con letras, un punto blanco y la marca del disco.
// Filas 0-224 la llanta (según su perfil), 224-256 los dos rellenos.
const lienzo=()=>{const c=document.createElement('canvas');c.width=512;c.height=256;return c};
const hojaRueda=lienzo(),brilloRueda=lienzo(),mapaRueda=new THREE.CanvasTexture(hojaRueda),mapaBrillo=new THREE.CanvasTexture(brilloRueda);
mapaRueda.anisotropy=8;
window.rodada=lluvia=>{
  if(hojaRueda.lluvia===lluvia)return;hojaRueda.lluvia=lluvia;
  const k=hojaRueda.getContext('2d');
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
{const k=brilloRueda.getContext('2d');k.fillStyle='#000';k.fillRect(0,0,512,256);k.fillStyle='#fff';k.fillRect(256,224,256,32)}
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
      const llanta=o.material===a.goma,disco=o.material===a.disco,c=llanta||disco?blanco:o.material.color,t=g.attributes.uv;
      pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);
      for(let i=0;i<g.attributes.position.count;i++){
        col.push(c.r,c.g,c.b);
        if(llanta)uv.push(t.getX(i),.125+t.getY(i)*.875);else uv.push(disco?.75:.25,.0625);
      }
      g.dispose();r.remove(o);
    }
    const g=new THREE.BufferGeometry();
    for(const[k,v,n]of[['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,n));
    const u=new THREE.Mesh(g,m);u.castShadow=lista.some(o=>o.castShadow);u.receiveShadow=lista.some(o=>o.receiveShadow);r.add(u);
  }
  a.goma=a.disco=m; // el disco se enciende al frenar por el mapa de brillo
}

// Une las piezas fijas de cada parte del auto para que se dibujen de una sola vez.
// Los colores lisos pasan a los vértices, así piezas de distinto color comparten material.
const lisos=new Map();
// libera lo propio de un auto que se quita; los materiales y formas que usan todos se quedan
const DE_TODOS=[mapaRueda,mapaBrillo,mNegro,mCarbono,mRin,mVisor,mGuante,mCristal,mOro,mLuz,mFaro,gLlanta,gRin,gFranja,gDisco];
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
  for(const s of[-1,1]){pieza(new THREE.TorusGeometry(.07,.018,6,14),oro,s*.17,.33,0,g)}return g};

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
    if(!n){n=m.clone();n.userData={};n.color.copy(d.color).multiplyScalar(.84);n.shininess=170;n.specular.copy(d.esp);if(d.esp.getHexString()==='777777')n.specular.set('#999999');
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
