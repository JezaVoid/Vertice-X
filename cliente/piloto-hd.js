// Piloto detallado para sala, garaje, podio, carga y celular. En carrera no se usa: ahí solo se ve el casco.
(function(){
// ----- opciones nuevas: van al final para que lo ya guardado siga valiendo -----
const OJOS=['#5a3a22','#2f7a62','#2f6db5','#a8741f','#7d8794','#1c140f'];
const CONJUNTOS=['Libre','Clásico','Callejero','Futurista','Rally','Elegante','Punk','Deportivo','Campeón'];
OPC_PILOTO.push(['Cara',['Redonda','Ovalada','Afilada']],['Ojos',['Café','Verdes','Azules','Miel','Grises','Negros']],['Cejas',['Naturales','Finas','Gruesas','Arqueadas']],
  ['Barba o maquillaje',['Nada','Barba corta','Bigote','Perilla','Labios de color','Sombra de ojos','Pecas']],['Botas',['Como los guantes',...NOMBRE_PINTURA]],
  ['Calcomanía del casco',['Marca VÉRTICE','Franjas','Rayo','Estrellas','Ninguna']],['Número del traje',['Sin número',...Array.from({length:100},(_,n)=>String(n).padStart(2,'0'))]],['Conjunto',CONJUNTOS]);
OPC_PILOTO[18][1].push('Pulgar arriba','Brazos cruzados','Aplauso');
const baseAntes=pilotoBase;
pilotoBase=i=>[...baseAntes(i),i%3,i%6,i%4,0,0,0,0,0];
// un conjunto cambia peinado, traje, casco, accesorio y gesto; después cada cosa se puede tocar por separado
window.ponConjunto=(p,k)=>{
  p[26]=k;const col=n=>PINTURAS.indexOf(n),rojo=col('#e1261c'),negro=col('#141519'),oro=col('#d9a520'),blanco=col('#eeeeee');
  const de=[null,
    {1:rojo,9:blanco+1,10:0,7:0,4:4,2:1,3:blanco,18:2},{1:negro,9:rojo+1,10:1,7:1,4:6,2:4,3:negro,18:5},
    {1:negro,9:col('#19d3da')+1,10:1,7:5,4:0,2:5,3:negro,18:6},{1:blanco,9:rojo+1,10:2,7:2,4:7,2:2,3:rojo,18:4},
    {1:negro,9:oro+1,10:1,7:7,4:0,2:0,3:oro,18:6},{1:negro,9:col('#ff5fa2')+1,10:3,7:5,4:1,2:6,3:negro,18:1},
    {1:rojo,9:blanco+1,10:2,7:6,4:0,2:1,3:rojo,18:0},{1:blanco,9:rojo+1,10:0,7:p[7],4:2,2:3,3:blanco,18:3}][k];
  for(const j in de||{})if(de[j]>=0)p[j]=de[j];return p;
};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const mat=(c,brillo=12,esp='#222222')=>new THREE.MeshPhongMaterial({color:c,shininess:brillo,specular:esp});
function pon(padre,geo,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;padre.add(o);return o}
const bola=(p,r,m,x,y,z,sx,sy,sz)=>pon(p,new THREE.SphereGeometry(r,r>.09?24:r>.02?14:8,r>.09?18:r>.02?10:6),m,x,y,z,sx,sy,sz);
// tubo suave de radio variable con puntas redondeadas: brazos, piernas, dedos y mechones sin juntas
const pintada=new THREE.MeshPhongMaterial({color:'#ffffff',vertexColors:true,shininess:12,specular:'#222222'});
function pinta(g,en,base,franja){const p=g.attributes.position,a=new THREE.Color(base),b=new THREE.Color(franja),col=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)(en(i)?b:a).toArray(col,i*3);g.setAttribute('color',new THREE.BufferAttribute(col,3))}
function manga(padre,puntos,radios,m,seg=14,lados=12,raya=null){
  const c=new THREE.CatmullRomCurve3(puntos.map(q=>V(...q))),fr=c.computeFrenetFrames(seg,false),pos=[],idx=[],marca=[];
  const radio=t=>{const k=t*(radios.length-1),i=Math.min(radios.length-2,Math.floor(k));return radios[i]+(radios[i+1]-radios[i])*(k-i)};
  for(let i=0;i<=seg;i++){const t=i/seg,p=c.getPointAt(t),r=radio(t);
    for(let j=0;j<=lados;j++){const a=j/lados*Math.PI*2,n=fr.normals[i],b=fr.binormals[i];
      if(raya)marca.push((n.x*Math.cos(a)+b.x*Math.sin(a))*raya[0]>.9);
      pos.push(p.x+(n.x*Math.cos(a)+b.x*Math.sin(a))*r,p.y+(n.y*Math.cos(a)+b.y*Math.sin(a))*r,p.z+(n.z*Math.cos(a)+b.z*Math.sin(a))*r)}}
  for(let i=0;i<seg;i++)for(let j=0;j<lados;j++){const a=i*(lados+1)+j,b=a+lados+1;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  if(raya)pinta(g,i=>marca[i],raya[1],raya[2]);
  pon(padre,g,raya?pintada:m);
  for(const[t,r]of[[0,radios[0]],[1,radios[radios.length-1]]]){const p=c.getPointAt(t);bola(padre,r,m,p.x,p.y,p.z)}
}
const texturas=new Map();
function lienzo(clave,w,h,pinta){let t=texturas.get(clave);if(!t){if(texturas.size>60){texturas.forEach(x=>x.dispose());texturas.clear()}const c=document.createElement('canvas');c.width=w;c.height=h;pinta(c.getContext('2d'),w,h);t=new THREE.CanvasTexture(c);t.anisotropy=8;texturas.set(clave,t)}return t}
const parche=(texto,fondo,color)=>lienzo('p'+texto+fondo+color,256,96,(g,w,h)=>{g.fillStyle=fondo;g.beginPath();g.moveTo(14,4);g.lineTo(w-4,4);g.lineTo(w-14,h-4);g.lineTo(4,h-4);g.fill();
  g.fillStyle=color;g.font='italic 900 54px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(texto,w/2,h/2+3)});


// une las piezas fijas que comparten material, para dibujarlas de una sola vez
function fusiona(grupo){
  const de=new Map();
  for(const o of grupo.children)if(o.isMesh&&!o.material.map&&!o.material.transparent){if(!de.has(o.material))de.set(o.material,[]);de.get(o.material).push(o)}
  for(const[material,lista]of de){
    if(lista.length<2)continue;
    const partes=lista.map(o=>{o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);return g});
    const g=new THREE.BufferGeometry();
    for(const n of material.vertexColors?['position','normal','color']:['position','normal']){
      const a=new Float32Array(partes.reduce((t,p)=>t+p.attributes[n].array.length,0));let d=0;for(const p of partes){a.set(p.attributes[n].array,d);d+=p.attributes[n].array.length}
      g.setAttribute(n,new THREE.BufferAttribute(a,3))}
    partes.forEach(p=>p.dispose());for(const o of lista){o.geometry.dispose();grupo.remove(o)}
    const u=new THREE.Mesh(g,material);u.castShadow=true;grupo.add(u);
  }
}
// comprobación: todos los pilotos de fábrica son válidos
for(let i=0;i<10;i++)console.assert(pilotoValido(pilotoBase(i).slice()),'piloto de fábrica inválido',i);
// los rivales usan conjuntos que ningún jugador eligió, con sus colores de siempre
const rivalAntes=window.pilotoRival;
window.pilotoRival=i=>{const p=rivalAntes(i),usados=window.pilotoDe?Array.from({length:nJug},(_,j)=>pilotoDe(j)[26]):[],libres=[1,2,3,4,5,6,7,8].filter(k=>!usados.includes(k)),color=[1,2,3,9,11].map(j=>p[j]);
  ponConjunto(p,libres[i%libres.length]);[1,2,3,9,11].forEach((j,n)=>p[j]=color[n]);return p};
// ----- lo que comparten las dos pantallas de personalización -----
OPC_PILOTO[13][0]='Guantes';
window.TABS_PILOTO={cuerpo:['Cuerpo',[0,26,5,6,16,17]],cara:['Cara',[19,20,21,22]],pelo:['Pelo',[7,8]],traje:['Traje',[1,9,10,13,23,4,25,14,15]],casco:['Casco',[2,3,11,12,24]],gestos:['Gestos',[18]]};
// cambia una opción (s = -1 o 1); el personaje trae su piel y pelo, y el conjunto su ropa
window.mueveOpcion=(p,k,s)=>{const n=OPC_PILOTO[k][1].length;p[k]=(p[k]+s+n)%n;
  if(k===0){const b=pilotoBase(p[0]);for(const j of[5,6,7,8,19,20,21])p[j]=b[j]}
  if(k===26)ponConjunto(p,p[26]);return p};
window.azarEn=(p,claves)=>{if(claves.includes(26))ponConjunto(p,1+Math.floor(Math.random()*8));
  for(const k of claves)if(k!==26&&k!==25)p[k]=Math.floor(Math.random()*OPC_PILOTO[k][1].length);return p};
window.guardados=j=>{let x=[];try{x=JSON.parse(localStorage.getItem('conjuntos'+j))||[]}catch(e){}return[0,1,2].map(n=>{const p=Array.isArray(x[n])?x[n].slice():null;return p&&pilotoValido(p)?p:null})};
window.guardaConjunto=(j,n,p)=>{const x=guardados(j);x[n]=p.slice();try{localStorage.setItem('conjuntos'+j,JSON.stringify(x))}catch(e){}};
// cámara y giro de la vista previa según la parte que se está cambiando: [distancia, altura, punto al que mira]
const VISTAS={cuerpo:[4.4,1.35,.98],cara:[1.75,1.72,1.66],pelo:[2.2,1.85,1.66],traje:[3.4,1.35,1.02],casco:[1.45,.22,0],gestos:[5.8,1.5,1.12]};
window.vistaPiloto=(obj,cam,tab,p,t,arrastre=0)=>{const[d,y,m]=VISTAS[tab]||VISTAS.cuerpo,k=Math.max(1,.8/cam.aspect);
  if(obj.userData.anima)obj.userData.anima(t,tab==='gestos'?p[18]:-1);
  obj.rotation.y=(tab==='casco'?t*.9:Math.sin(t*.7)*.55)+arrastre;cam.position.set(0,y,d*k);cam.lookAt(0,m,0)};
// luz de contorno: separa la figura del fondo
window.luzContorno=escena=>{const l=new THREE.DirectionalLight('#ffffff',.55);l.position.set(-2,3,-4);escena.add(l)};
window.liberaPiloto=g=>g&&g.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();if(o.material!==pintada)o.material.dispose()});

// ----- casco con sus calcomanías -----
function casco(p){
  const c=new THREE.Group(),estilo=p[2],base=PINTURAS[p[3]],dos=p[11]?PINTURAS[p[11]-1]:base==='#eeeeee'?'#e1261c':'#f4f4f4',visor=p[12]||0,decal=p[24]||0,bandera=BANDERAS_P[p[15]||1]||BANDERAS_P[1];
  const tex=lienzo('c'+[estilo,base,dos,decal,p[15]],1024,512,(k,w,h)=>{
    k.fillStyle=base;k.fillRect(0,0,w,h);k.fillStyle=dos;
    if(estilo===1){k.fillRect(0,300,w,40);k.fillRect(0,350,w,18)}
    if(estilo===4)for(let i=0;i<w;i+=90){k.beginPath();k.moveTo(i,380);k.quadraticCurveTo(i+10,300,i+60,250);k.quadraticCurveTo(i+40,320,i+90,380);k.fill()}
    if(estilo===5){k.beginPath();k.moveTo(0,330);for(let i=0;i<=w;i+=64)k.lineTo(i,(i/64)%2?290:370);k.lineTo(w,400);for(let i=w;i>=0;i-=64)k.lineTo(i,(i/64)%2?330:410);k.fill()}
    if(estilo===7&&bandera[1])for(let i=0;i<3;i++){k.fillStyle=bandera[i+1];k.fillRect(0,300+i*30,w,30)}
    k.fillStyle=dos;k.textAlign='center';k.textBaseline='middle';
    if(decal===0){k.font='italic 900 62px sans-serif';for(const u of[0,.5,1])k.fillText('VÉRTICE X',w*u,265)}
    if(decal===1)for(let i=0;i<w;i+=40){k.beginPath();k.moveTo(i,0);k.lineTo(i+20,0);k.lineTo(i+10,70);k.fill()}
    if(decal===2||decal===3){k.font='900 90px sans-serif';for(let i=0;i<8;i++)k.fillText(decal===2?'⚡':'★',i*128+64,200)}
  });
  pon(c,new THREE.SphereGeometry(.168,32,24),new THREE.MeshPhongMaterial({map:tex,shininess:140,specular:'#aaaaaa'}),0,0,0,1,.96,1.06);
  const V_=[['#141c2e','#cfe4ff'],['#8a6414','#fff1b0'],['#1d4ed8','#cfe4ff'],['#a3121f','#ffd0d0'],['#aab4c4','#ffffff']][visor];
  pon(c,new THREE.SphereGeometry(.1715,32,10,Math.PI*.2,Math.PI*.6,Math.PI*.36,Math.PI*.22),mat(V_[0],200,V_[1]),0,0,0,1,.96,1.06);
  pon(c,new THREE.TorusGeometry(.125,.017,8,28),mat('#17191f',20),0,-.115,0).rotation.x=Math.PI/2;
  const M=mat(dos,60,'#666666');
  for(const s of[-1,1]){bola(c,.022,mat('#c8ced8',90,'#ffffff'),s*.163,-.05,.03,.5,1,1);
    if(estilo===2){const a=pon(c,new THREE.ConeGeometry(.04,.17,4),M,s*.16,.09,-.04);a.rotation.z=-s*.8}
    if(estilo===6){const o=pon(c,new THREE.ConeGeometry(.045,.09,4),M,s*.085,.18,-.01);o.rotation.z=-s*.35}}
  if(estilo===3){pon(c,new THREE.OctahedronGeometry(.055),mat('#ffd60a',90,'#ffffff'),0,.17,0,1.4,.5,1)}
  return c;
}
window.cascoHD=p=>{const g=casco(p);g.scale.setScalar(1.35);return g};

window.construirPiloto=function(p){
  const g=new THREE.Group(),todo=new THREE.Group();g.add(todo);
  const[,iTraje,,,acc=0,cuerpo=0,iPiel=1,peinado=0,iCabello=1,sec=0,diseno=0,,,guantes=0,marca=0,bandera=0,complexion=0,estatura=0,,iCara=0,iOjos=0,iCejas=0,cosm=0,botas=0,,numero=0,conj=0]=p;
  const mujer=cuerpo===1,colT=PINTURAS[iTraje],colD=sec?PINTURAS[sec-1]:colT==='#eeeeee'?'#e1261c':'#f4f4f4';
  const o={traje:colT,dos:colD,piel:PIELES[iPiel],pelo:CABELLOS[iCabello],ojos:OJOS[iOjos]};
  const T=mat(o.traje),D=mat(o.dos),N=mat('#17191f',20),CUE=mat(guantes?PINTURAS[guantes-1]:'#23262e',40,'#555555'),BOTA=botas?mat(PINTURAS[botas-1],40,'#555555'):CUE,
    PIEL=mat(o.piel,8,'#1a0e08'),PELO=mat(o.pelo,28,'#3a2a20'),BL=mat('#ffffff',60,'#666666'),MET=mat('#c8ced8',90,'#ffffff'),ORO=mat('#d9a520',90,'#fff1b0'),
    NEON=new THREE.MeshBasicMaterial({color:'#38f0ff'});
  const hombro=mujer?.215:.265,cintura=mujer?.148:.185,cadera=mujer?.205:.2,ancho=[1,.9,1.13][complexion];
  todo.scale.set(ancho,[1,.93,1.07][estatura],ancho);
  const mitades=diseno===2,rayas=diseno===0||diseno===3||conj===5;
  const raya=s=>mitades?[s,s>0?o.dos:o.traje,s>0?o.dos:o.traje]:rayas?[s,o.traje,o.dos]:null;
  const tela=s=>mitades&&s>0?D:T;
  // ----- piernas y botas -----
  for(const s of[-1,1]){
    const x=s*(mujer?.11:.125),M=tela(s);
    manga(todo,[[x*.8,.82,0],[x,.62,.005],[x*1.06,.46,.012],[x*1.12,.3,0],[x*1.15,.16,0]],mujer?[.108,.092,.07,.072,.058]:[.118,.104,.084,.084,.07],M,20,16,raya(s));
    const bx=x*1.15;
    manga(todo,[[bx,.2,-.005],[bx,.09,0]],[.076,.088],BOTA);
    bola(todo,conj===4?.115:.1,BOTA,bx+s*.01,.085,.07,.92,.7,1.5);
    bola(todo,.104,conj===5?ORO:conj===3?NEON:BL,bx+s*.01,.035,.06,.95,.28,1.58);
    pon(todo,new THREE.TorusGeometry(.076,.016,8,20),D,bx,.19,-.003).rotation.x=Math.PI/2;
    for(const[z,y]of[[.115,.153],[.147,.146]])pon(todo,new THREE.BoxGeometry(.09,.01,.014),BL,bx+s*.01,y,z);
    pon(todo,new THREE.TorusGeometry(mujer?.072:.086,.005,6,24),D,x*1.06,.46,.012).rotation.x=Math.PI/2;
  }
  // ----- tronco -----
  const perfil=new THREE.SplineCurve([[0,.72],[cadera*.8,.75],[cadera,.84],[cintura,.98],[hombro*.86,1.13],[hombro,1.24],[hombro*.82,1.33],[.11,1.385],[0,1.39]].map(q=>new THREE.Vector2(...q))).getPoints(32);
  const radioEn=y=>{let r=0,d=9;for(const q of perfil){const e=Math.abs(q.y-y);if(e<d){d=e;r=q.x}}return r};
  const FZ=.74; // el torso es más ancho que profundo
  const tronco=new THREE.LatheGeometry(perfil,48),tp=tronco.attributes.position;
  pinta(tronco,i=>{const x=tp.getX(i),z=tp.getZ(i),y=tp.getY(i);return mitades?x>0:(rayas&&y<1.22&&Math.abs(x)/(Math.hypot(x,z)||1)>.93)||(diseno===0&&y>1.075&&y<1.165)},o.traje,o.dos);
  pon(todo,tronco,pintada,0,0,0,1,1,FZ);
  const frente=(y,extra=.004)=>radioEn(y)*FZ+extra;
  // paneles laterales, cierre y costuras
  for(const s of[-1,1]){manga(todo,[1.34,1.3,1.25].map((y,i)=>[s*(.04+i*.075),y,frente(y,.002)*(1-i*.08)]),[.007,.007,.006],conj===5?ORO:D,8,6)}
  manga(todo,[.9,1,1.1,1.2,1.3,1.36].map(y=>[0,y,frente(y,.006)]),[.007,.007,.007,.007,.007,.007],conj===5?ORO:N,20,6);
  pon(todo,new THREE.BoxGeometry(.022,.05,.012),MET,0,1.31,frente(1.31,.014));
  // cinturón y cuello
  pon(todo,new THREE.CylinderGeometry(radioEn(.93)+.006,radioEn(.88)+.008,.06,48,1,true),N,0,.905,0,1,1,FZ+.01);
  pon(todo,new THREE.BoxGeometry(.085,.058,.02),conj===5?ORO:MET,0,.905,frente(.905,.014));
  pon(todo,new THREE.CylinderGeometry(.092,.108,.075,32,1,true),D,0,1.385,0).material.side=THREE.DoubleSide;
  pon(todo,new THREE.TorusGeometry(.093,.012,10,32),D,0,1.422,0).rotation.x=Math.PI/2;
  // parches inventados, pegados a la curva del pecho o de la espalda
  const pega=(tex,y,a,an,alto)=>{const r=radioEn(y)+.012,arco=an/r;
    pon(todo,new THREE.CylinderGeometry(r,r*.995,alto,16,1,true,a-arco/2,arco),new THREE.MeshPhongMaterial({map:tex,transparent:true,shininess:10}),0,y,0,1,1,FZ)};
  pega(parche('VÉRTICE','#ffffff','#D50F1F'),1.135,0,.21,.075);
  if(marca)pega(parche(MARCAS_P[marca],'#17191f','#ffffff'),1.235,.62,.1,.042);
  if(bandera){const b=BANDERAS_P[bandera];pega(lienzo('f'+bandera,96,64,(k,w,h)=>{for(let i=0;i<3;i++){k.fillStyle=b[i+1];k.fillRect(i*w/3,0,w/3+1,h)}}),1.235,-.62,.085,.052)}
  if(diseno===3)pega(lienzo('q'+o.dos,128,64,(k,w,h)=>{k.fillStyle=o.dos;for(let x=0;x<8;x++)for(let y=0;y<4;y++)if((x+y)%2)k.fillRect(x*16,y*16,16,16)}),1.02,0,.24,.11);
  if(numero){const n=OPC_PILOTO[25][1][numero],tex=parche(n,'#ffffff','#17191f');pega(tex,1.04,-.55,.12,.05);pega(tex,1.13,Math.PI,.26,.11)}
  // ----- brazos y manos -----
  function mano(padre,p,s){
    const h=new THREE.Group();h.position.set(...p);padre.add(h);
    bola(h,.062,CUE,0,0,0,.92,1.05,.66);
    for(let k=0;k<4;k++){const x=(k-1.5)*.028;manga(h,[[x,-.035,0],[x*1.08,-.088,.008],[x*1.1,-.118,.022]],[.017,.0155,.014],CUE,5,8)}
    manga(h,[[-s*.04,.015,.012],[-s*.078,-.03,.026],[-s*.082,-.066,.036]],[.022,.019,.017],CUE,5,8);
    pon(h,new THREE.TorusGeometry(.047,.012,8,18),D,0,.052,0).rotation.x=Math.PI/2;
    bola(h,.036,D,0,-.028,.034,1.35,.4,.35);
    fusiona(h);return h;
  }
  const brazos=[-1,1].map(s=>{
    const M=tela(s),h=new THREE.Group(),cd=new THREE.Group(),r=mujer?[.072,.058,.05]:[.088,.072,.062];
    h.position.set(s*(hombro-.012),1.245,0);todo.add(h);cd.position.set(0,-.27,0);h.add(cd);
    manga(h,[[0,0,0],[s*.006,-.135,0],[0,-.27,0]],[r[0],(r[0]+r[1])/2,r[1]],M,10,12,raya(s));
    manga(cd,[[0,0,0],[s*.004,-.12,0],[0,-.235,0]],[r[1],r[2],mujer?.038:.046],M,10,12,raya(s));
    const m_=mano(cd,[0,-.285,0],s);fusiona(cd);fusiona(h);return{h,codo:cd,mano:m_,s}});
  // ----- cabeza -----
  const cab=new THREE.Group();cab.position.set(0,1.665,0);todo.add(cab);
  manga(todo,[[0,1.36,0],[0,1.49,.004]],[mujer?.058:.072,mujer?.055:.07],PIEL);
  const punta=[.18,.27,.4][iCara]+(mujer?.07:0),largo=[1,1.06,1.02][iCara];
  const cara=new THREE.SphereGeometry(.228,40,30),P=cara.attributes.position;
  for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);
    if(y<0){const k=Math.min(1,-y/.228);x*=1-k*k*punta;z*=1-k*k*.12;y*=largo}
    P.setXYZ(i,x,y*1.04,z*.94)}
  cara.computeVertexNormals();pon(cab,cara,PIEL);
  const zCara=(x,y)=>.214*Math.sqrt(Math.max(0,1-(x*x+y*y/1.08)/(.228*.228)));
  const ojos=new THREE.Group();cab.add(ojos);
  const grosor=[1,.65,1.5,1][iCejas],arco=iCejas===3?.016:0;
  for(const s of[-1,1]){
    const x=s*.078,y=.012,z=zCara(x,y)-.012,ojo=new THREE.Group();ojo.position.set(x,y,z);ojo.rotation.y=s*.28;ojos.add(ojo);
    bola(ojo,.044,BL,0,0,0,1,.92,.45);
    bola(ojo,.026,mat(o.ojos,90,'#888888'),-s*.004,-.002,.015,1,1,.4);
    bola(ojo,.014,mat('#0c0c10',100),-s*.004,-.002,.023,1,1,.4);
    const luz=new THREE.MeshBasicMaterial({color:'#ffffff'});bola(ojo,.0075,luz,-s*.004+.01,.01,.028);bola(ojo,.0035,luz,-s*.004-.008,-.01,.028);
    manga(ojo,[[-.046,.008,.008],[0,.044,.022],[.046,.01,.008]],mujer?[.004,.0085,.004]:[.003,.0055,.003],mat('#1a100c'),16,8);
    if(mujer)manga(ojo,[[s*.04,.022,.012],[s*.062,.038,.004]],[.0055,.0015],mat('#1a100c'),8,8);
    manga(cab,[[x-s*.048,.076,zCara(x-s*.048,.076)+.008],[x,.094+arco,zCara(x,.094+arco)+.01],[x+s*.05,.078,zCara(x+s*.05,.078)+.004]],(mujer?[.0075,.0085,.003]:[.012,.012,.005]).map(v=>v*grosor),PELO,10,6);
    if(cosm===5)bola(cab,.036,new THREE.MeshBasicMaterial({color:'#8b4fd0',transparent:true,opacity:.5,depthWrite:false}),x,.062,zCara(x,.062)-.004,1.2,.5,.35);
    if(cosm===6)for(let k=0;k<4;k++)bola(cab,.0055,mat('#8a5236'),s*(.1+k*.02),-.05-(k%2)*.018,zCara(s*(.1+k*.02),-.05-(k%2)*.018));
    const oreja=bola(cab,.046,PIEL,s*.215,-.008,0,.5,1,.75);oreja.rotation.y=s*.3;
    bola(cab,.026,mat(new THREE.Color(o.piel).multiplyScalar(.82),6),s*.232,-.01,.012,.3,.8,.6);
    if(mujer)bola(cab,.013,MET,s*.222,-.055,.012);
  }
  bola(cab,.028,PIEL,0,-.045,zCara(0,-.045)+.006,.9,.8,.9);
  const zb=zCara(0,-.1)+.004;
  manga(cab,[[-.056,-.086,zb-.012],[-.028,-.104,zb],[0,-.11,zb+.003],[.028,-.104,zb],[.056,-.086,zb-.012]],[.004,.008,.0095,.008,.004],mat(cosm===4?'#d1123f':mujer?'#b4475a':'#7e3a33',cosm===4?90:30),12,8);
  if(cosm===1)manga(cab,[[-.17,-.06,.11],[-.11,-.16,.15],[0,-.19,.165],[.11,-.16,.15],[.17,-.06,.11]],[.012,.038,.048,.038,.012],PELO,18,10);
  if(cosm===2||cosm===3)for(const s of[-1,1])manga(cab,[[0,-.076,zCara(0,-.076)+.012],[s*.038,-.078,zCara(s*.038,-.078)+.012],[s*.072,-.092,zCara(s*.072,-.092)+.004]],[.014,.012,.003],PELO,10,6);
  if(cosm===3)bola(cab,.046,PELO,0,-.17,.14,1,1.1,.75);
  for(const s of[-1,1])bola(cab,.034,new THREE.MeshBasicMaterial({color:'#ff6b6b',transparent:true,opacity:.16,depthWrite:false}),s*.128,-.055,zCara(s*.128,-.055)-.004,1,.62,.3);
  // ----- peinado -----
  const casq=(r,a,rx,y=0,z=0)=>{const q=pon(cab,new THREE.SphereGeometry(r,32,18,0,Math.PI*2,0,Math.PI*a),PELO,0,y,z,1,1.05,.97);q.rotation.x=rx;return q};
  const gorra=acc===5||conj===2,TINTE=conj===6?mat('#ff2f92',40):PELO;
  const lados=(largo,gr)=>{for(const s of[-1,1])manga(cab,[[s*.19,.14,.07],[s*.235,0,.06],[s*.215,-largo*.64,.07],[s*.175,-largo,.1]],[.008,gr,gr*.65,.003],PELO,14,8)};
  if(peinado===4)casq(.232,.34,-.3,.006);
  else casq(.239,gorra?.46:.43,-.5,.006,-.008);
  if(peinado===0){
    if(!gorra)for(let k=0;k<9;k++){const u=(k-4)/4,x=u*.15;manga(cab,[[x*.75,.185-Math.abs(u)*.03,.14-Math.abs(u)*.03],[x-.02,.27-Math.abs(u)*.045,.1],[x+.035,.265-Math.abs(u)*.065,-.06],[x+.05,.2-Math.abs(u)*.07,-.15]],[.006,.058,.042,.003],k===2||k===3?TINTE:PELO,14,8)}
    for(const s of[-1,1])manga(cab,[[s*.2,.11,.06],[s*.222,.04,.045],[s*.214,-.035,.05]],[.008,.02,.004],PELO,8,6);
  }else if(peinado!==4&&peinado!==3&&!gorra)for(let k=0;k<6;k++){const d=k*.017;manga(cab,[[-.11+d*1.6,.22,.1+d*.4],[.02+d*1.5,.2-d*.3,.212-d*.2],[.12+d*.9,.14-d,.19-d*.5],[.2+d*.2,.05-d*1.3,.12-d*.6]],[.005,.034,.024,.003],k<2?TINTE:PELO,14,8)}
  if(peinado===1){lados(.3,.05);for(let k=-2;k<=2;k++)manga(cab,[[k*.05,gorra?.08:.2,gorra?-.19:-.16],[k*.09,0,-.24],[k*.09,-.2,-.2],[k*.075,-.34,-.15]],[.02,.07,.062,.01],PELO,14,8)}
  // cola y moño bajan a la nuca cuando hay gorra
  const nuca=(y,z)=>{if(!gorra)return cab;const g=new THREE.Group();g.position.set(0,y,z);cab.add(g);return g};
  if(peinado===2){lados(.22,.034);const c=nuca(-.13,-.05);pon(c,new THREE.TorusGeometry(.062,.022,8,20),D,0,.2,-.17).rotation.x=Math.PI*.27;
    for(let k=0;k<7;k++){const a=k/7*Math.PI*2,dx=Math.cos(a)*.035,dz=Math.sin(a)*.03;manga(c,[[dx,.21,-.19+dz],[dx*2.2+.04,.27,-.3+dz],[dx*2.6+.17,.1,-.31+dz],[dx*1.8+.22,-.12,-.23+dz],[dx*.8+.26,-.27,-.17+dz]],[.012,.064,.062,.044,.004],PELO,16,8)}}
  if(peinado===3)for(let k=0;k<46;k++){const y=1-(k+.5)/46*1.5,a=k*2.4,r=Math.sqrt(Math.max(0,1-y*y)),x=Math.cos(a)*r*.22,z=Math.sin(a)*r*.21-.02;
    if(z>.11&&y<.55)continue;if(gorra&&y>.3)continue;bola(cab,.068,k%9===0?TINTE:PELO,x,y*.21+.04,z)}
  if(peinado===5)for(let k=0;k<12;k++){const a=k/12*Math.PI*2,alto=gorra?0:.11;if(gorra&&Math.sin(a)>.2)continue;manga(gorra?nuca(-.14,0):cab,[[Math.cos(a)*.13,.17,Math.sin(a)*.12-.03],[Math.cos(a)*.21,.2+alto,Math.sin(a)*.19-.04],[Math.cos(a)*.27,.17+alto*1.3,Math.sin(a)*.24-.05]],[.046,.03,.002],k%3===0?TINTE:PELO,8,8)}
  if(peinado===6)for(const s of[-1,1])for(let k=0;k<8;k++)bola(cab,.052-k*.0032,k===7?D:PELO,s*(.2+Math.sin(k*.5)*.02),.02-k*.058,-.02+(k%2)*.012,.95,.85,.95);
  if(peinado===7){lados(.14,.022);const c=nuca(-.2,-.08);pon(c,new THREE.TorusGeometry(.07,.018,8,20),D,0,.215,-.12).rotation.x=Math.PI*.33;bola(c,.095,PELO,0,.255,-.15)}
  // ----- accesorios y detalles de cada conjunto -----
  const aro=(r,t,q,x,y,z,padre=cab,arc=Math.PI*2)=>pon(padre,new THREE.TorusGeometry(r,t,8,24,arc),q,x,y,z);
  if(acc===1){aro(.1,.034,mat('#e1261c'),0,1.405,0,todo).rotation.x=Math.PI/2;manga(todo,[[.07,1.39,.08],[.1,1.27,frente(1.27,.03)],[.11,1.13,frente(1.13,.03)]],[.03,.032,.028],mat('#e1261c'),8,8)}
  if(acc===2){manga(todo,[[-.07,1.36,.1],[0,1.09,frente(1.09,.02)],[.07,1.36,.1]],[.009,.009,.009],mat('#1d4ed8'),12,6);pon(todo,new THREE.CylinderGeometry(.055,.055,.018,20),ORO,0,1.06,frente(1.06,.028)).rotation.x=Math.PI/2}
  if(acc===3)pon(todo,new THREE.CylinderGeometry(hombro,hombro*1.45,.95,24,1,true,Math.PI*.62,Math.PI*.76),new THREE.MeshPhongMaterial({color:'#7b2cbf',side:THREE.DoubleSide}),0,.86,-.02);
  if(acc===4){const marco=conj===1?ORO:N;for(const s of[-1,1]){aro(.052,.007,marco,s*.076,.012,zCara(.076,.012)+.04);if(conj===1)bola(cab,.05,new THREE.MeshPhongMaterial({color:'#2b3b55',transparent:true,opacity:.55,shininess:150,depthWrite:false}),s*.076,.012,zCara(.076,.012)+.04,1,1,.08)}
    manga(cab,[[-.028,.026,zCara(0,.02)+.045],[0,.034,zCara(0,.02)+.05],[.028,.026,zCara(0,.02)+.045]],[.006,.006,.006],marco,6,6)}
  if(gorra){const C=mat(o.dos==='#f4f4f4'?'#D50F1F':o.dos,20);pon(cab,new THREE.SphereGeometry(.253,28,14,0,Math.PI*2,0,Math.PI*.34),C,0,.022,-.008,1,1.05,.98).rotation.x=-.12;bola(cab,.12,C,0,.19,.19,1,.1,.9);bola(cab,.02,C,0,.288,-.04)}
  if(acc===6){aro(.262,.02,N,0,.0,-.01,cab,Math.PI);for(const s of[-1,1])pon(cab,new THREE.CylinderGeometry(.062,.062,.05,20),mat('#e1261c',60,'#666666'),s*.252,-.005,-.01).rotation.z=Math.PI/2}
  if(acc===7){bola(todo,.19,mat('#2b3348'),0,1.08,-hombro*FZ-.07,1,1.2,.6);for(const s of[-1,1])manga(todo,[[s*.12,1.3,-.1],[s*.14,1.31,.08],[s*.13,1.05,frente(1.05,.02)]],[.016,.016,.016],N,12,6)}
  if(conj===2)for(const s of[-1,1])manga(todo,[.92,1.08,1.22,1.33].map((y,i)=>[s*(.075+i*.012),y,frente(y,.012)]),[.03,.042,.036,.02],N,14,8);
  if(conj===3){for(const s of[-1,1])manga(todo,[.82,.98,1.14,1.28].map((y,i)=>[s*(.05+i*.035),y,frente(y,.014)]),[.006,.006,.006,.006],NEON,14,6);
    manga(cab,[[-.2,.05,.13],[-.1,.04,.235],[0,.035,.25],[.1,.04,.235],[.2,.05,.13]],[.006,.022,.026,.022,.006],new THREE.MeshPhongMaterial({color:'#38f0ff',transparent:true,opacity:.6,shininess:200}),18,8)}
  if(conj===4){const V_=new THREE.MeshPhongMaterial({color:'#8a6b3f',side:THREE.DoubleSide,shininess:5}); // chaleco abierto por delante
    pon(todo,new THREE.LatheGeometry([.96,1.04,1.12,1.2,1.27,1.31].map(y=>new THREE.Vector2(radioEn(y)+.02,y)),28,.42,Math.PI*2-.84),V_,0,0,0,1,1,FZ);
    for(const s of[-1,1])bola(todo,.04,mat('#6d5230'),s*.11,1.02,frente(1.02,.02),1.2,.9,.4);
    for(const s of[-1,1])bola(todo,.082,mat('#9a8466'),s*.13,.3,.005,1.02,1.3,1.02)}
  if(conj===5)for(const y of[.99,1.07,1.15])for(const s of[-1,1])bola(todo,.014,ORO,s*.045,y,frente(y,.012));
  if(conj===6){for(let k=0;k<10;k++){const t=k/9,x=-.16+t*.32;aro(.022,.006,MET,x,.86-Math.sin(t*Math.PI)*.08,frente(.88,.03),todo).rotation.y=k%2*1.2}
    for(const s of[-1,1])bola(cab,.016,MET,s*.235,-.055,.01)}
  if(conj===7)aro(.236,.022,mat('#e1261c'),0,.11,-.004).rotation.x=Math.PI/2-.22;
  if(conj===8){const H=mat('#3f9b3a',30);for(let k=0;k<22;k++){const a=.5+k/21*(Math.PI*2-1),q=bola(cab,.04,k%5===0?ORO:H,Math.sin(a)*.25,.13-Math.cos(a)*.05,Math.cos(a)*.245,1,.5,.45);q.rotation.set(0,a,(k%2?.6:-.6))}}
  // ----- casco, trofeo, sombra y gestos -----
  const yelmo=casco(p);g.add(yelmo);
  const copa=trofeo();copa.visible=false;todo.add(copa);
  const sombra=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.9),new THREE.MeshBasicMaterial({map:lienzo('sombra',128,128,k=>{const r=k.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'#000a');r.addColorStop(1,'#0000');k.fillStyle=r;k.fillRect(0,0,128,128)}),transparent:true,depthWrite:false}));
  sombra.rotation.x=-Math.PI/2;sombra.position.y=.004;g.add(sombra);
  fusiona(todo);fusiona(cab);for(const j of ojos.children)fusiona(j);
  const lados_=(b,x,y,z)=>b.h.rotation.set(x,y,z);
  g.userData.anima=(s=0,fest=-1)=>{
    ojos.scale.y=1;for(const j of ojos.children)j.scale.y=(s%3.4)<.12?.12:1;
    todo.position.y=0;todo.rotation.y=0;todo.rotation.z=0;cab.rotation.z=Math.sin(s*1.3)*.04;copa.visible=fest===3;
    for(const b of brazos){lados_(b,0,0,b.s*.2);b.codo.rotation.set(0,0,0);b.mano.rotation.set(0,0,0)}
    const[izq,der]=brazos;
    if(fest<0){ // en reposo: casco bajo el brazo
      lados_(izq,0,0,-.5);izq.codo.rotation.set(-1.0,0,.35);yelmo.position.set(-(hombro+.17)*ancho,.93,.16);yelmo.rotation.y=.35;return}
    yelmo.position.set(hombro+.32,.17,.12);yelmo.rotation.y=-.4;
    if(fest===0){todo.position.y=Math.abs(Math.sin(s*4.2))*.12;for(const b of brazos){b.h.rotation.z=b.s*(2.55+Math.sin(s*8.4)*.14);b.codo.rotation.z=b.s*.3}}
    else if(fest===1){const k=Math.sin(s*4);todo.position.y=Math.abs(k)*.06;todo.rotation.y=Math.sin(s*2)*.45;todo.rotation.z=k*.06;cab.rotation.z=-k*.12;
      for(const b of brazos){b.h.rotation.z=b.s*(1.25+k*b.s*.75);b.codo.rotation.z=b.s*(1.1-k*b.s*.5)}}
    else if(fest===2){der.h.rotation.z=2.0;der.codo.rotation.z=.85+Math.sin(s*9)*.4;der.mano.rotation.z=.2}
    else if(fest===3){todo.position.y=Math.abs(Math.sin(s*3))*.1;for(const b of brazos){b.h.rotation.set(-2.9,0,b.s*.1);b.codo.rotation.set(-.25,0,-b.s*.3)}copa.position.set(0,1.9,.2)}
    else if(fest===4){const k=Math.sin(s*5);der.h.rotation.z=2.75+k*.12;der.codo.rotation.z=.35-k*.3;todo.position.y=Math.max(0,k)*.08}
    else if(fest===5){lados_(der,-.55,0,.3);der.codo.rotation.set(-1.5,0,-.2);der.mano.rotation.set(1.3,-1.4,0)}
    else if(fest===6){for(const b of brazos){lados_(b,-.3,0,b.s*.16);b.codo.rotation.set(-.55-(b.s>0?.12:0),0,-b.s*1.5)}}
    else{const k=Math.abs(Math.sin(s*8));for(const b of brazos){lados_(b,-.95,0,-b.s*(.06+k*.16));b.codo.rotation.set(-.75,0,-b.s*.45)}}
  };
  g.userData.copa=copa;g.userData.casco_=yelmo;g.userData.anima(0,-1);
  return g;
};
})();
