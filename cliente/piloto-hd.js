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
const texturas=new Map();
function lienzo(clave,w,h,pinta){let t=texturas.get(clave);if(!t){if(texturas.size>60){texturas.forEach(x=>x.dispose());texturas.clear()}const c=document.createElement('canvas');c.width=w;c.height=h;pinta(c.getContext('2d'),w,h);t=new THREE.CanvasTexture(c);t.anisotropy=8;texturas.set(clave,t)}return t}
const parche=(texto,fondo,color)=>lienzo('p'+texto+fondo+color,256,96,(g,w,h)=>{g.fillStyle=fondo;g.beginPath();g.moveTo(14,4);g.lineTo(w-4,4);g.lineTo(w-14,h-4);g.lineTo(4,h-4);g.fill();
  g.fillStyle=color;g.font='italic 900 54px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(texto,w/2,h/2+3)});


// comprobación: todos los pilotos de fábrica son válidos
for(let i=0;i<10;i++)console.assert(pilotoValido(pilotoBase(i).slice()),'piloto de fábrica inválido',i);
// los rivales usan conjuntos que ningún jugador eligió, con sus colores de siempre
const rivalAntes=window.pilotoRival;
window.pilotoRival=i=>{const p=rivalAntes(i),usados=window.pilotoDe?Array.from({length:nJug},(_,j)=>pilotoDe(j)[26]):[],libres=[1,2,3,4,5,6,7,8].filter(k=>!usados.includes(k)),color=[1,2,3,9,11].map(j=>p[j]);
  ponConjunto(p,libres[i%libres.length]);[1,2,3,9,11].forEach((j,n)=>p[j]=color[n]);return p};
// ----- lo que comparten las dos pantallas de personalización -----
OPC_PILOTO[13][0]='Guantes';
window.TABS_PILOTO={cuerpo:['Cuerpo',[26,5,6,16,17]],cara:['Cara',[19,20,21,22]],pelo:['Pelo',[7,8]],traje:['Traje',[1,9,10,13,23,4,25,14,15]],casco:['Casco',[2,3,11,12,24]],gestos:['Gestos',[18]]};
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
  obj.rotation.y=(tab==='casco'?t*.9:tab==='cara'?0:Math.sin(t*.7)*.55)+arrastre; /* la cara se queda de frente */ cam.position.set(0,y,d*k);cam.lookAt(0,m,0)};
// luz de contorno: separa la figura del fondo
window.luzContorno=escena=>{const l=new THREE.DirectionalLight('#ffffff',.55);l.position.set(-2,3,-4);escena.add(l)};
// ----- piezas de bloque: casi todo comparte un material y se une en un solo dibujo por grupo -----
const bloque=new THREE.MeshPhongMaterial({color:'#ffffff',vertexColors:true,shininess:14,specular:'#222222',side:THREE.DoubleSide});
const brillo=new THREE.MeshPhongMaterial({color:'#ffffff',vertexColors:true,shininess:38,specular:'#4a4a4a',side:THREE.DoubleSide}); // pelo
function pon(g,geo,c,x=0,y=0,z=0){const m=new THREE.Mesh(geo,c.isMaterial?c:bloque);if(!c.isMaterial)m.userData.c=c;m.position.set(x,y,z);m.castShadow=true;g.add(m);return m}
const gira=(m,x,y=0,z=0)=>{m.rotation.set(x,y,z);return m};
// contorno en XY con bordes biselados
function prisma(pts,d,b){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:1});g.translate(0,0,-(d-2*b)/2);return g}
const caja=(w,h,d,b=.012)=>Math.min(w,h,d)<.05?new THREE.BoxGeometry(w,h,d):prisma([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],d,Math.min(b,w/3,h/3,d/3));
const bola=(r,a=8,b=5)=>new THREE.SphereGeometry(r,a,b),joya=(r,d=0)=>new THREE.IcosahedronGeometry(r,d);
const cil=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),aro=(r,t,n=14,arco=Math.PI*2)=>new THREE.TorusGeometry(r,t,4,n,arco);
function une(g,mt=bloque){
  const lista=g.children.filter(o=>o.isMesh&&o.material===mt&&o.userData.c);if(!lista.length)return;
  const partes=lista.map(o=>{o.updateMatrix();const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrix);return[q,new THREE.Color(o.userData.c)]});
  const n=partes.reduce((t,[q])=>t+q.attributes.position.count,0),pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let d=0;
  for(const[q,c]of partes){pos.set(q.attributes.position.array,d);nor.set(q.attributes.normal.array,d);for(let i=0;i<q.attributes.position.count;i++)c.toArray(col,d+i*3);d+=q.attributes.position.array.length;q.dispose()}
  for(const o of lista){o.geometry.dispose();g.remove(o)}
  const u=new THREE.BufferGeometry();[['position',pos],['normal',nor],['color',col]].forEach(([k,a])=>u.setAttribute(k,new THREE.BufferAttribute(a,3)));
  const m=new THREE.Mesh(u,mt);m.castShadow=true;g.add(m);
}
window.liberaPiloto=g=>g&&g.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();if(o.material!==bloque&&o.material!==brillo)o.material.dispose()});
const calco=(tex,w,h)=>[new THREE.PlaneGeometry(w,h),new THREE.MeshPhongMaterial({map:tex,transparent:true,shininess:10,polygonOffset:true,polygonOffsetFactor:-2})];

// ----- casco con sus calcomanías -----
const PASO=Math.PI*2/18,ALTO=Math.PI/14;
function casco(p){
  const c=new THREE.Group(),eq=window.uniforme&&uniforme(p),estilo=eq?eq.h:p[2],base=eq?eq.a:PINTURAS[p[3]],dos=eq?eq.b:p[11]?PINTURAS[p[11]-1]:base==='#eeeeee'?'#e1261c':'#f4f4f4',visor=eq?eq.v:p[12]||0,decal=eq?4:p[24]||0,bandera=BANDERAS_P[p[15]||1]||BANDERAS_P[1];
  const tex=lienzo('c'+[estilo,base,dos,decal,p[15],eq&&eq.n],1024,512,(k,w,h)=>{
    k.fillStyle=base;k.fillRect(0,0,w,h);k.fillStyle=dos;
    const cresta=(x,an,col,hasta)=>{k.fillStyle=col;k.fillRect(w*.25+x-an/2,0,an,146);k.fillRect(w*.75+x-an/2,0,an,hasta)};
    const lados=[[0,70],[410,664],[874,1024]]; // detrás de la visera no se pinta
    if(estilo===1){cresta(0,90,dos,403);for(const[x0,x1]of lados)k.fillRect(x0,335,x1-x0,26)}
    if(estilo===4)for(const[x0,x1]of lados)for(let i=x0;i<x1;i+=64){k.beginPath();k.moveTo(i,403);k.quadraticCurveTo(i-6,300,i+52,190);k.quadraticCurveTo(i+30,300,i+64,403);k.fill()}
    if(estilo===5){for(const[x0,x1]of lados)for(const y of[225,300]){k.beginPath();k.moveTo(x0,y);for(let i=x0,n=0;i<=x1;i+=32,n++)k.lineTo(i,y+(n%2?38:0));k.lineWidth=22;k.strokeStyle=dos;k.stroke()}
      for(const u of[.25,.75]){k.beginPath();k.moveTo(w*u+40,0);k.lineTo(w*u-20,80);k.lineTo(w*u+10,80);k.lineTo(w*u-30,146);k.lineTo(w*u+55,60);k.lineTo(w*u+20,60);k.lineTo(w*u+75,0);k.fill()}}
    if(estilo===7&&bandera[1])for(let i=0;i<3;i++)cresta((i-1)*48,46,bandera[i+1],403);
    k.fillStyle=dos;k.textAlign='center';k.textBaseline='middle';
    if(eq){k.font='italic 900 44px sans-serif';for(const u of[0,.5,1])k.fillText(eq.n.toUpperCase(),w*u,210)}
    if(decal===0){k.font='italic 900 58px sans-serif';for(const u of[0,.5,1])k.fillText('VÉRTICE X',w*u,210)}
    if(decal===1)for(let i=0;i<w;i+=57){k.beginPath();k.moveTo(i,0);k.lineTo(i+26,0);k.lineTo(i+13,120);k.fill()}
    if(decal===2||decal===3){k.font='900 90px sans-serif';for(let i=0;i<8;i++)k.fillText(decal===2?'⚡':'★',i*128+64,150)}
  });
  const r=.27,corte=(k,a0,na,b0,nb)=>new THREE.SphereGeometry(r*k,na,nb,Math.PI/2+a0*PASO,na*PASO,b0*ALTO,nb*ALTO);
  // calota, visera y mentonera comparten la malla: quedan pegadas
  pon(c,corte(1,-4.5,18,0,14),new THREE.MeshPhongMaterial({map:tex,shininess:110,specular:'#888888',flatShading:true}));
  const V_=[['#141c2e','#cfe4ff'],['#8a6414','#fff1b0'],['#1d4ed8','#cfe4ff'],['#a3121f','#ffd0d0'],['#aab4c4','#ffffff']][visor];
  pon(c,corte(1.022,-3.5,7,5,3),new THREE.MeshPhongMaterial({color:V_[0],shininess:200,specular:V_[1],flatShading:true}));
  pon(c,corte(1.035,-3.5,7,9,2),'#17191f');pon(c,corte(1.028,-4.5,18,11,1),'#17191f');pon(c,corte(1.012,-3.5,7,4,1),dos);
  for(const s of[-1,1]){gira(pon(c,cil(.062,.062,.032,10),'#17191f',s*r*.985,-.01,.02),0,0,Math.PI/2);gira(pon(c,cil(.028,.028,.042,8),'#c8ced8',s*r*.995,-.01,.02),0,0,Math.PI/2)
    if(estilo===2)gira(pon(c,new THREE.ConeGeometry(.06,.24,4),dos,s*.25,.14,-.07),0,0,-s*.8);
    if(estilo===6)gira(pon(c,new THREE.ConeGeometry(.075,.14,4),dos,s*.14,.27,-.02),0,0,-s*.35)}
  if(estilo===3){const e=pon(c,new THREE.OctahedronGeometry(.085),'#ffd60a',0,.27,0);e.scale.set(1.4,.5,1)}
  une(c);return c;
}
window.cascoHD=p=>{const g=casco(p);g.scale.setScalar(.84);return g};

// ----- pelo: casquete pegado a la cabeza y mechones encimados -----
const H=.29;
function franjas(pos,A,B){for(let k=0;k<A.length-1;k++){const a=A[k],b=A[k+1],c=B[k],d=B[k+1];pos.push(...a,...b,...c,...b,...d,...c)}}
function malla(g,pos,c){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.computeVertexNormals();return pon(g,q,c)}
function mechon(g,pts,ancho,alto,c,S=6){const cur=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),anillos=[];
  for(let i=0;i<=S;i++){const t=i/S,p=cur.getPoint(t),d=cur.getTangent(t),eje=Math.abs(d.y)>.9?new THREE.Vector3(0,0,1):new THREE.Vector3(0,1,0),
      lado=new THREE.Vector3().crossVectors(d,eje).normalize(),arr=new THREE.Vector3().crossVectors(lado,d).normalize(),k=Math.sin(Math.PI*(.18+.82*t))*(1-t*.15)+(i===S?0:.04);
    anillos.push([[-1,0],[-.4,.9],[.6,.75],[1,0],[0,-.45],[-1,0]].map(([x,y])=>{const v=p.clone().addScaledVector(lado,x*ancho*k).addScaledVector(arr,y*alto*k);return[v.x,v.y,v.z]}))}
  const pos=[];for(let i=0;i<S;i++)franjas(pos,anillos[i],anillos[i+1]);return malla(g,pos,c)}
// frente, nuca: altura donde nace el pelo; vol: cuánto sobresale; alto: coronilla
function casquete(g,c,frente,nuca,vol,alto){const N=24,anillos=[[],[],[],[],[],[],[]],cabeza=y=>y>H-.022?.235-(y-H+.022)*3:y>H-.07?.272:.285;
  for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,f=Math.cos(a),lado=Math.abs(Math.sin(a));
    let y0=f>.6?frente:f>0?frente-(.6-f)*.19:f>-.55?.06+f*.12:nuca;if(i%2)y0-=.018;
    const lev=Math.pow(Math.max(0,Math.cos(a-.35)),2)*vol;
    [[cabeza(y0)-.008,y0+.004],[cabeza(y0)+.006+.02*vol,y0],[.293+.025*vol-.006*lado,(y0+H)/2+.02],[.29+.012*vol,H-.035],[.24+.006*vol,H+.022+vol*.013+lev*.03],[.14,H+.026+alto+lev*.035],[0,H+.032+alto]]
      .forEach(([r,y],k)=>anillos[k].push([Math.sin(a)*r,y,Math.cos(a)*r-.006]))}
  const pos=[];for(let k=0;k<6;k++)franjas(pos,anillos[k],anillos[k+1]);malla(g,pos,c)}
const tono=(c,k)=>{const q=new THREE.Color(c).multiplyScalar(k);q.r=Math.min(1,q.r);q.g=Math.min(1,q.g);q.b=Math.min(1,q.b);return'#'+q.getHexString()};
function peinar(cab,estilo,PELO,TINTE,liga,gorra){
  const C1=tono(PELO,1.18),C2=tono(PELO,1.34),C3=tono(PELO,.82),m=(pts,a,al,c,s)=>mechon(cab,pts.map(([x,y,z])=>[x,y>H?H+(y-H)*.45:y,z]),a,al,c,s); // arriba del cráneo se aplasta para que nada flote
  const rasura='#'+new THREE.Color(PELO).lerp(new THREE.Color(cab.userData.piel||PELO),.3).getHexString();
  if(estilo===4){casquete(cab,rasura,.21,-.12,0,0);return}
  if(gorra)casquete(cab,PELO,.17,-.17,0,0);
  else if(estilo===8||estilo===11)casquete(cab,rasura,.2,-.11,0,0); // lados casi al ras
  else if(estilo===1||estilo===13||estilo===12||estilo===15)casquete(cab,PELO,.175,-.22,1,.045);
  else if(estilo===2||estilo===7||estilo===14)casquete(cab,PELO,.19,-.15,.45,.025);
  else if(estilo===9||estilo===10)casquete(cab,PELO,.195,-.14,.35,.03);
  else casquete(cab,PELO,.175,-.17,1,.05);
    const fleco=(y=0)=>{for(const[x,k]of[[-.19,0],[-.095,1],[0,0],[.095,1],[.19,0]])m([[x*.8,H+.04,.2],[x,H-.005+y,.292],[x*1.12,.185+y,.3]],.062,.035,[PELO,C1][k],4)};
  const atras=(largo,onda=0)=>{for(const x of[-.2,-.07,.07,.2])m([[x*.8,.22,-.26],[x*1.2+onda,0,-.31],[x*1.15-onda,-largo/2,-.29],[x*.9+onda*.6,-largo,-.22]],.1,.055,x*x<.02?TINTE:C3,8)};
  if(!gorra&&[0,2,6,7,9,10,14].includes(estilo))for(let k=0;k<5;k++){const x=(k-2)*.095;m([[x*.6,H+.04,-.12],[x*1.15,.21,-.3],[x*1.05,k%2?-.02:.04,-.305]],.075,.038,[PELO,C1,C3][k%3],5)}
  if(!gorra&&(estilo===8||estilo===11))for(let k=0;k<3;k++){const x=(k-1)*.09;m([[x*.6,H+.05,-.1],[x,.27,-.25],[x*1.1,.17,-.29]],.06,.03,C3,4)}
  if(estilo===0&&!gorra){
    m([[.18,H+.01,.14],[.06,H+.09,.23],[-.13,H+.07,.26],[-.28,H-.04,.23]],.13,.085,C1);
    m([[.19,H+.02,.05],[.07,H+.11,.11],[-.13,H+.1,.13],[-.31,H-.03,.1]],.14,.085,TINTE);
    m([[.18,H+.02,-.06],[.05,H+.09,-.03],[-.13,H+.1,-.03],[-.31,H-.04,-.06]],.14,.07,C1);
    m([[.14,H+.01,-.14],[.02,H+.09,-.16],[-.12,H+.06,-.18],[-.26,H-.07,-.19]],.12,.06,C3);
    m([[.09,H+.04,.22],[.01,H+.08,.29],[-.09,H+.02,.305],[-.17,H-.075,.29]],.07,.045,C2);
    m([[.12,H+.02,.11],[.21,H+.07,.15],[.28,H,.17],[.3,H-.09,.15]],.09,.045,PELO);
    m([[-.05,H+.08,.18],[-.16,H+.13,.1],[-.27,H+.05,0]],.07,.04,C2);
    for(const s of[-1,1])m([[s*.27,.22,.1],[s*.3,.1,.12],[s*.295,-.02,.1]],.045,.025,C3,4)}
  const raya=()=>{for(const l of[-1,1]){m([[l*.01,H+.04,.19],[l*.13,H+.04,.27],[l*.25,H-.06,.25],[l*.3,H-.19,.19]],.09,.055,l<0?PELO:C1);m([[l*.02,H+.05,.08],[l*.16,H+.06,.11],[l*.29,H-.05,.09],[l*.32,H-.2,.06]],.1,.05,TINTE);
    m([[l*.02,H+.045,-.06],[l*.17,H+.06,-.08],[l*.3,H-.07,-.1]],.11,.05,C3)}};
  if(estilo===1){if(!gorra)raya();
    for(const s of[-1,1]){m([[s*.25,.2,.08],[s*.31,0,.08],[s*.31,-.24,.1],[s*.26,-.48,.17]],.11,.075,s<0?PELO:C1,8);m([[s*.2,.18,-.18],[s*.29,-.02,-.21],[s*.28,-.28,-.2],[s*.21,-.52,-.16]],.12,.07,C3,8);
      m([[s*.27,.16,-.04],[s*.33,-.04,-.05],[s*.32,-.28,-.03],[s*.29,-.5,.03]],.09,.06,TINTE,8)}
    atras(.52)}
  if(estilo===13){if(!gorra)raya();
    for(const s of[-1,1])for(const[z,c,d]of[[.09,PELO,1],[-.05,TINTE,-1],[-.19,C3,1]])m([[s*.25,.2,z],[s*(.34+.03*d),.02,z],[s*(.29-.02*d),-.16,z+.02],[s*(.35+.02*d),-.33,z],[s*(.27-.02*d),-.5,z+.08]],.11,.075,s>0&&z>0?C1:c,10);
    atras(.52,.045)}
  if(estilo===2){if(!gorra){m([[-.16,H+.02,.15],[0,H+.07,.27],[.15,H+.02,.27],[.28,H-.14,.2]],.075,.045,C1);fleco()}const y=gorra?-.02:.2,x=.19,z=-.25;
    gira(pon(cab,aro(.07,.028,10),liga,x,y,z),.3,-.7);
    m([[x-.03,y,z+.04],[x+.17,y+.11,z],[x+.27,y-.13,z+.07],[x+.22,y-.46,z+.16]],.13,.11,PELO,8);m([[x,y+.02,z+.02],[x+.19,y+.06,z+.07],[x+.24,y-.2,z+.18],[x+.14,y-.34,z+.24]],.07,.055,TINTE,8);
    m([[x,y-.02,z],[x+.13,y-.02,z-.04],[x+.17,y-.26,z+.02],[x+.1,y-.42,z+.1]],.08,.06,C2,8)}
  if(estilo===14){if(!gorra){raya();fleco()}for(const s of[-1,1]){const x=s*.28,y=gorra?0:.13,z=-.13;
    gira(pon(cab,aro(.062,.026,10),liga,x,y,z),0,s*1.3);
    m([[x,y,z],[x+s*.13,y+.04,z],[x+s*.17,y-.2,z+.05],[x+s*.09,y-.46,z+.12]],.13,.11,s<0?PELO:C1,8);m([[x,y,z+.03],[x+s*.09,y+.05,z+.08],[x+s*.11,y-.2,z+.14],[x+s*.03,y-.36,z+.18]],.075,.05,TINTE,8)}}
  if(estilo===3)for(let k=0;k<52;k++){const y=1-(k+.5)/52*1.45,a=k*2.4,r=Math.sqrt(Math.max(0,1-y*y)),x=Math.cos(a)*r*.31,z=Math.sin(a)*r*.3-.01,py=y*.235+.13;
    if(z>.16&&py<.25||Math.abs(x)>.24&&py<.07||gorra&&py>.14)continue;pon(cab,joya(k%3===0?.078:.064),k%7===0?TINTE:[PELO,C1,C3][k%3],x,py,z)}
  if(estilo===5){const n=gorra?4:13;for(let k=0;k<n;k++){const a=gorra?Math.PI*(.62+k*.19):k*2.4,q=gorra?.3:.06+.2*(k%5)/4,x=Math.sin(a)*q,z=Math.cos(a)*q-.02,y=gorra?0:H+.03-q*q*.6;
    m([[x,y-.02,z],[x*(gorra?1.08:1.3),y+(gorra?-.04:.11),z*(gorra?1.12:1.3)],[x*(gorra?1.12:1.7)+(gorra?0:.04),y+(gorra?-.09:.13),z*(gorra?1.2:1.6)]],.075,.05,k%4===0?TINTE:[PELO,C1][k%2],4)}}
  if(estilo===6){if(!gorra){raya();fleco()}for(const s of[-1,1])for(let k=0;k<8;k++){const q=pon(cab,joya(.085-k*.0045),k===7?liga:k%2?C2:PELO,s*(.315+Math.sin(k*.5)*.03),.05-k*.082,.05+k*.022);q.scale.set(.9,1.15,.9);gira(q,0,0,s*(k%2?.5:-.5))}}
  if(estilo===7){const y=gorra?-.1:H+.09,z=gorra?-.34:-.05;
    pon(cab,joya(.155,1),PELO,0,y,z);gira(pon(cab,aro(.11,.028,12),liga,0,y-(gorra?0:.06),z+(gorra?.07:0)),gorra?0:Math.PI/2);if(!gorra){m([[.09,y+.08,z],[-.02,y+.17,z+.04],[-.15,y+.05,z]],.065,.045,C2,4);
    m([[-.1,y+.06,z-.02],[0,y+.15,z-.09],[.13,y+.03,z-.02]],.06,.04,C1,4);raya();for(const s of[-1,1])m([[s*.27,.2,.12],[s*.315,.02,.13],[s*.28,-.14,.15]],.035,.025,C1,5)}}
  if(estilo===8&&!gorra){casquete(cab,PELO,.215,.09,.25,.02);for(let f=0;f<3;f++)for(let k=0;k<6;k++){const x=(k-2.5)*.078+(f%2)*.025,z=.08-f*.11;m([[x,H+.07,z-.04],[x*1.02,H+.13-f*.008,z+.07],[x*1.08-.025,H+(f?.085:.045),z+(f?.14:.21)]],.052,.036,[PELO,C1,C3][(k+f)%3],4)}}
  if(estilo===9&&!gorra){
    m([[.14,H-.02,.24],[.05,H+.16,.31],[-.11,H+.19,.22],[-.16,H+.07,-.02]],.17,.11,PELO,9);m([[.18,H-.02,.17],[.12,H+.15,.21],[-.01,H+.17,.08],[-.05,H+.05,-.14]],.13,.09,C1,9);
    m([[.07,H,.27],[-.04,H+.13,.33],[-.2,H+.1,.23],[-.27,H-.01,.07]],.09,.06,TINTE,9);m([[-.08,H+.02,.25],[-.2,H+.08,.14],[-.29,H-.04,-.02]],.09,.05,C3);
    m([[.2,H,.12],[.21,H+.08,-.02],[.13,H+.05,-.2]],.1,.05,C3)}
  if(estilo===10&&!gorra){for(let k=0;k<5;k++){const z=.22-k*.1,x=.13;m([[x,H+.03,z],[x-.14,H+.1,z+.03],[-.2,H+.06,z],[-.3,H-.07-k*.015,z-.03]],.082,.05,[PELO,C1][k%2],7);
      m([[x+.015,H+.03,z],[.23,H+.035,z],[.305,H-.09,z-.02]],.07,.04,C3,5)}m([[.13,H+.05,.22],[.02,H+.08,.3],[-.17,H-.005,.305],[-.27,H-.1,.24]],.075,.042,C2,7)}
  if(estilo===11&&!gorra)m([[0,H,.25],[0,H+.13,.1],[0,H+.13,-.1],[0,H-.07,-.28]],.085,.075,PELO,10); // base continua de la cresta
  if(estilo===11&&!gorra)for(let k=0;k<9;k++){const a=1.15-k*.33,y=H-.12+Math.cos(a)*.17,z=Math.sin(a)*.27,alto=.17-Math.abs(k-3)*.012;
    for(const x of[-.035,.035])m([[x,y-.03,z],[x*.8,y+Math.cos(a)*alto*.6,z+Math.sin(a)*alto*.6],[0,y+Math.cos(a)*alto,z+Math.sin(a)*alto*1.1]],.055,.045,[PELO,C1,TINTE][(k+(x>0))%3],4)}
  if(estilo===12){if(!gorra)raya();
    for(const s of[-1,1]){m([[s*.25,.2,.1],[s*.32,.02,.09],[s*.3,-.16,.1],[s*.34,-.27,.14]],.1,.07,s<0?PELO:C1,7);m([[s*.22,.2,-.14],[s*.31,0,-.17],[s*.29,-.2,-.18],[s*.33,-.3,-.14]],.12,.07,C3,7)}
    atras(.3,.02)}
  if(estilo===15){if(!gorra){fleco(-.01);for(const s of[-1,1])m([[s*.03,H+.06,.1],[s*.22,H+.06,.14],[s*.31,H-.08,.14]],.11,.05,C1)}
    for(const s of[-1,1])for(const[z,c]of[[.1,PELO],[-.04,TINTE],[-.18,C3]])m([[s*.25,.21,z],[s*.335,.02,z],[s*.325,-.17,z],[s*.23,-.255,z+.05]],.11,.085,s>0&&z>0?C1:c,8);
    atras(.25)}
}

window.construirPiloto=function(p){
  const g=new THREE.Group(),todo=new THREE.Group();g.add(todo);
  const eq=window.uniforme&&uniforme(p);
  const[,iTraje,,,iAcc=0,cuerpo=0,iPiel=1,peinado=0,iCabello=1,sec=0,diseno=0,,,guantes=0,marca=0,bandera=0,complexion=0,estatura=0,,iCara=0,iOjos=0,iCejas=0,cosm=0,botas=0,,iNumero=0,iConj=0]=p;
  const acc=eq?0:iAcc,numero=eq?0:iNumero,conj=eq?0:iConj;
  const mujer=cuerpo===1,colT=eq?eq.a:PINTURAS[iTraje],colD=eq?eq.b:sec?PINTURAS[sec-1]:colT==='#eeeeee'?'#e1261c':'#f4f4f4';
  const piel=PIELES[iPiel],PELO=CABELLOS[iCabello],N='#22242a',GRIS='#8d929b',MET='#c9ced6',ORO='#f2b705',BL='#f2f0ec',CUERO='#a9713f',
    GU=eq?eq.g:guantes?PINTURAS[guantes-1]:N,BOTA=eq?eq.g:botas?PINTURAS[botas-1]:GU,TINTE=conj===6?'#ff2f92':PELO;
  const mitades=eq?!!eq.mit:diseno===2,rayas=!!eq||diseno===0||diseno===3||conj===5,cT=s=>mitades&&s>0?colD:colT,cD=s=>mitades&&s>0?colT:colD;
  const hombro=mujer?.33:.37,cintura=mujer?.24:.28,ancho=[1,.9,1.13][complexion],ESC=.9;
  todo.scale.set(ESC*ancho,ESC*[1,.93,1.07][estatura],ESC*ancho);
  const Y=.76,pecho=Y+.09+.31,cuello=Y+.09+.62;
  // ----- piernas y botas -----
  for(const s of[-1,1]){const x=s*(mujer?.135:.15),w=mujer?.235:.27;
    pon(todo,caja(w,.62,.3,.045),cT(s),x,.43,0);
    if(rayas)pon(todo,caja(.02,.56,.09,.005),colD,x+s*w/2,.45,0);
    pon(todo,caja(w+.01,.065,.31),cD(s),x,.27,0);
    pon(todo,caja(w-.07,.14,.05,.022),N,x,.45,.147);
    pon(todo,caja(w+.012,.085,.315,.02),N,x,.2,0);
    pon(todo,caja(w+.03,.13,.42,.05),BOTA,x,.105,.055);pon(todo,caja(w+.04,.035,.435,.008),conj===5?ORO:conj===3?'#38f0ff':'#d9dade',x,.03,.056);
    if(conj===4){pon(todo,caja(w+.02,.13,.06,.02),'#9a8466',x,.33,.155)}
    pon(todo,caja(.1,.13,.11,.02),CUERO,s*(x*s+w/2+.01),.6,0)}
  pon(todo,caja(cintura*2+.04,.19,.34,.045),N,0,Y,0);
  // ----- tronco -----
  for(const s of[-1,1]){const pts=[[0,-.31],[s*cintura,-.31],[s*hombro,.31],[0,.31]];pon(todo,prisma(s>0?pts:[pts[1],pts[0],pts[3],pts[2]],.38,.045),cT(s),0,pecho,0)}
  const anchoEn=y=>cintura+(hombro-cintura)*(y+.31)/.62; // medio ancho del torso a esa altura
  if(!eq&&diseno===0){const a=anchoEn(-.09)+.004,b=anchoEn(.02)+.004;pon(todo,prisma([[-a,-.09],[a,-.09],[b,.02],[-b,.02]],.392,.008),colD,0,pecho,0)}
  if(rayas)for(const s of[-1,1])gira(pon(todo,caja(.024,.56,.2,.006),conj===5?ORO:colD,s*(anchoEn(0)-.004),pecho,0),0,0,-s*Math.atan((hombro-cintura)/.62));
  if(!eq)pon(todo,caja(.022,.53,.02,.004),conj===5?ORO:GRIS,0,pecho+.02,.191);if(!eq)pon(todo,caja(.03,.06,.022,.006),MET,0,pecho+.27,.197);
  pon(todo,caja(cintura*2+.045,.075,.395,.014),N,0,Y+.135,0);pon(todo,caja(.13,.095,.03,.01),conj===5?ORO:MET,0,Y+.135,.207);pon(todo,caja(.075,.045,.02,.005),colD,0,Y+.135,.224);
  if(!eq&&conj!==4&&conj!==2)for(const s of[-1,1]){gira(pon(todo,caja(.065,.53,.03,.01),CUERO,s*.19,pecho+.035,.195),0,0,s*.07);pon(todo,caja(.09,.065,.042,.012),ORO,s*.19,pecho+.06,.208);pon(todo,caja(.075,.035,.4,.01),CUERO,s*.21,cuello-.008,0)}
  for(const s of[-1,1])gira(pon(todo,caja(.17,.1,.07,.025),cD(s),s*.105,cuello-.02,.15),-.25,0,s*.42);
  // parches y números, pintados sobre el pecho y la espalda
  const pega=(tex,w,h,x,y,atras)=>{const[geo,mt]=calco(tex,w,h),o=pon(todo,geo,mt,x,y,atras?-.197:.197);o.castShadow=false;if(atras)o.rotation.y=Math.PI};
  if(eq)for(const atras of[false,true])pega(lienzo('e'+eq.n,256,224,(k,w,h)=>{eq.pinta(k,eq.a,eq.b,eq.c);
    const t=eq.n.toUpperCase();k.font='italic 900 34px sans-serif';k.textAlign='center';k.textBaseline='middle';k.lineWidth=7;k.lineJoin='round';
    const claro=new THREE.Color(eq.a),osc=claro.r*.3+claro.g*.6+claro.b*.1<.5;k.strokeStyle=eq.a;k.fillStyle=osc?'#ffffff':'#141519';k.strokeText(t,w/2,52,w-8);k.fillText(t,w/2,52,w-8)}),.46,.4,0,pecho,atras);
  else pega(parche('VÉRTICE','#ffffff','#D50F1F'),.13,.049,.09,pecho+.175);
  if(marca&&!eq)pega(parche(MARCAS_P[marca],'#17191f','#ffffff'),.11,.042,.085,pecho+.09);
  if(bandera){const b=BANDERAS_P[bandera];pega(lienzo('f'+bandera,96,64,(k,w,h)=>{for(let i=0;i<3;i++){k.fillStyle=b[i+1];k.fillRect(i*w/3,0,w/3+1,h)}}),.085,.056,-.09,pecho+.17+(eq?.012:0))}
  if(!eq&&diseno===3)pega(lienzo('q'+colD,128,64,(k,w,h)=>{k.fillStyle=colD;for(let x=0;x<8;x++)for(let y=0;y<4;y++)if((x+y)%2)k.fillRect(x*16,y*16,16,16)}),.3,.14,0,pecho-.13);
  if(numero){const tex=parche(OPC_PILOTO[25][1][numero],'#ffffff','#17191f');pega(tex,.14,.055,-.09,pecho+.07);pega(tex,.34,.14,0,pecho+.08,true)}
  // ----- brazos y manos -----
  function mano(padre,y,s){const h=new THREE.Group();h.position.set(0,y,0);padre.add(h);
    pon(h,caja(.14,.12,.15,.045),GU,0,0,0);pon(h,caja(.13,.085,.075,.03),GU,0,-.075,.04);gira(pon(h,caja(.055,.1,.065,.024),GU,-s*.082,-.01,.045),0,0,-s*.45);
    une(h);return h}
  const brazos=[-1,1].map(s=>{const h=new THREE.Group(),cd=new THREE.Group(),w=mujer?.15:.175;
    h.position.set(s*(hombro+.06),cuello-.09,0);todo.add(h);cd.position.set(0,-.25,0);h.add(cd);
    pon(h,bola(w*.56,8,5),cT(s),-s*.015,0,0);pon(h,caja(w,.31,.2,.06),cT(s),0,-.11,0);
    pon(h,caja(.02,.1,.1,.006),cD(s),s*w/2,-.07,0);
    if(rayas)pon(h,caja(.015,.14,.05,.004),colD,s*w/2,-.18,0);
    pon(cd,caja(w-.02,.27,.17,.055),cT(s),0,-.11,0);pon(cd,caja(w,.06,.187,.014),N,0,-.225,0);
    const m_=mano(cd,-.3,s);une(cd);une(h);return{h,codo:cd,mano:m_,s}});
  // ----- cabeza -----
  const cab=new THREE.Group();cab.position.set(0,cuello+.06+H,0);todo.add(cab);
  pon(todo,cil(mujer?.1:.125,mujer?.12:.15,.1),N,0,cuello+.02,0);
  const barbilla=[1,.93,.82][iCara]*(mujer?.92:1.02),largo=iCara===1?1.05:1,R_=window.FILA_ROSTRO||{},nariz=p[R_.nariz]||0,boca=p[R_.boca]||0,lentes=p[R_.lentes]||0,marcas=p[R_.marcas]||0,aretes=p[R_.aretes]||0;
  const perfil=[[0,-H],...(mujer?[[.14,-H],[.215,-H+.022],[.264,-H+.07]]:[[.205,-H],[.263,-H+.022],[.282,-H+.07]]),[.285,-.14],[.285,.15],[.272,H-.07],[.235,H-.022],[.17,H],[0,H]].map(([r,y])=>new THREE.Vector2(y<-.1?r*barbilla:r,y<0?y*largo:y));
  pon(cab,new THREE.LatheGeometry(perfil,16),piel);
  const ojos=new THREE.Group();cab.add(ojos);
  const grosor=[1,.6,1.6,1][iCejas],arco=iCejas===3?.3:.1,labio=cosm===4?'#d1123f':mujer?'#b4475a':'#8a3f30';
  for(const s of[-1,1]){const x=s*.095;
    pon(cab,caja(.06,.11,.09,.028),piel,s*.295,-.02,0);
    const o=new THREE.Group();o.position.set(x,.02,.276);ojos.add(o);
    pon(o,bola(.056,10,6),'#ffffff',0,0,-.008).scale.set(1,1.12,.35);
    pon(o,bola(.039,9,6),OJOS[iOjos],0,0,.006).scale.set(1,1.18,.45);pon(o,bola(.023,7,5),'#101014',0,0,.02).scale.set(1,1.18,.45);pon(o,joya(.012),'#ffffff',.013,.022,.032);pon(o,joya(.006),'#ffffff',-.012,-.016,.032);
    if(mujer)for(const[x_,y_,g_]of[[.036,.052,.45],[.052,.032,.15]])gira(pon(o,caja(.05,.012,.012,.003),'#1a100c',s*x_,y_,.01),0,0,s*g_);
    if(cosm===10){gira(pon(o,caja(.085,.012,.01,.003),'#0d0a10',s*.004,.047,.03),0,0,s*.12);gira(pon(o,caja(.038,.01,.008,.003),'#0d0a10',s*.057,.056,.022),0,0,s*.65)}
    une(o);
    const ceja=(x_,y_,w_,g_)=>gira(pon(cab,caja(w_,.028*grosor*(mujer?.75:1.35),.025,.006),PELO,s*x_,y_,.28),0,0,s*g_);
    ceja(.072,.112,.07,.08-arco*.4);ceja(.134,.11,.065,-.22-arco);
    pon(cab,cosm===11?bola(.052,10,6):joya(.032),cosm===11?'#f2718a':'#e8a58a',s*.165,-.07,cosm===11?.238:.232).scale.set(1,.65,.3);
    if(mujer&&aretes===0)pon(cab,joya(.022),ORO,s*.31,-.09,.01);
    if(mujer&&aretes===1)gira(pon(cab,aro(.048,.01,12),ORO,s*.318,-.12,.01),0,Math.PI/2);
    if(mujer&&aretes===2){pon(cab,caja(.008,.085,.008,.002),ORO,s*.316,-.12,.01);pon(cab,joya(.028,0),colD,s*.316,-.18,.01).scale.set(.8,1.4,.8)}
    if(cosm===5)pon(cab,bola(.052,10,6),'#8b4fd0',x,.058,.268).scale.set(1.15,.62,.25);
    if(marcas===1)for(let k=0;k<4;k++)pon(cab,new THREE.OctahedronGeometry(.0095),'#8a5236',s*(.115+k*.03),-.038-(k%2)*.024,.283-k*.009)}
  if(marcas===2)pon(cab,new THREE.OctahedronGeometry(.013),'#3a2418',.13,-.11,.266);
  if(lentes)for(const s of[-1,1]){pon(cab,aro(.072,.009,14),N,s*.095,.02,.318);if(lentes===2)gira(pon(cab,cil(.07,.07,.008,14),'#14181f',s*.095,.02,.316),Math.PI/2);
    gira(pon(cab,caja(.012,.012,.33,.003),N,s*.23,.028,.165),0,-s*.43)}
  if(lentes)pon(cab,caja(.05,.011,.012,.003),N,0,.045,.32);
  const sombraPiel=tono(piel,.93);
  if(nariz===0)pon(cab,bola(.032,8,5),sombraPiel,0,-.03,.285).scale.set(1,.9,.75);
  if(nariz===1){gira(pon(cab,caja(.036,.092,.05,.015),sombraPiel,0,-.012,.285),-.22);pon(cab,bola(.026,7,5),sombraPiel,0,-.052,.296)}
  if(nariz===2){pon(cab,bola(.038,8,5),sombraPiel,0,-.035,.283).scale.set(1.25,.85,.75);for(const s of[-1,1])pon(cab,bola(.019,6,4),sombraPiel,s*.038,-.043,.278)}
  const zb=cosm===8?.298:.284,carnoso=mujer||cosm===4?.015:.011;
  if(boca===0)gira(pon(cab,aro(.068,carnoso,12,Math.PI*.75),labio,0,-.082,zb),0,0,Math.PI*1.125);
  if(boca===1)pon(cab,caja(.09,carnoso*1.8,.018,.005),labio,0,-.128,zb);
  if(boca===2){pon(cab,new THREE.CircleGeometry(.062,14,Math.PI,Math.PI),'#5a1a20',0,-.102,zb+.006);pon(cab,caja(.096,.022,.008,.002),'#ffffff',0,-.113,zb+.008);gira(pon(cab,aro(.062,carnoso*.8,12,Math.PI),labio,0,-.102,zb+.006),0,0,Math.PI)}
  if(boca===3){gira(pon(cab,aro(.072,carnoso,10,Math.PI*.55),labio,.012,-.07,zb),0,0,Math.PI*1.3)}
  const barba=(k,y1,color)=>pon(cab,new THREE.LatheGeometry([[0,-H-.006*k],[(mujer?.15:.21),-H-.006*k],[.268+.006*k,-H+.02],[.283+.006*k,-H+.07],[.287+.006*k,y1]].map(([r,y])=>new THREE.Vector2(r*barbilla,y<0?y*largo:y)),16,-1.75,3.5),color);
  if(cosm===7)barba(.4,-.15,'#'+new THREE.Color(piel).lerp(new THREE.Color(PELO),.42).getHexString());
  if(cosm===8){barba(2.4,-.125,PELO);for(const s of[-1,1]){gira(pon(cab,caja(.09,.032,.03,.01),PELO,s*.045,-.07,.296),0,0,-s*.25);pon(cab,caja(.03,.19,.07,.012),PELO,s*.282,-.075,.05)}}
  if(cosm===9){for(const s of[-1,1]){gira(pon(cab,caja(.082,.026,.028,.008),PELO,s*.04,-.062,.294),0,0,-s*.25);pon(cab,caja(.026,.13,.022,.008),PELO,s*.087,-.13,.281)}pon(cab,caja(.18,.075,.045,.02),PELO,0,-.215,.262)}
  if(cosm===1)barba(1.2,-.14,PELO);
  if(cosm===2||cosm===3)for(const s of[-1,1])gira(pon(cab,caja(.085,.028,.03,.008),PELO,s*.042,-.072,.29),0,0,-s*.28);
  if(cosm===3)pon(cab,caja(.1,.085,.05,.018),PELO,0,-.205,.27);
  // ----- peinado y gorra -----
  const gorra=acc===5||conj===2;
  const mata=new THREE.Group();cab.add(mata);
  mata.userData.piel=piel;
  peinar(mata,peinado,PELO,TINTE,colD,gorra);
  mata.traverse(o=>{if(o.isMesh&&o.material===bloque)o.material=brillo});une(mata,brillo);
  // ----- accesorios y detalles de cada conjunto -----
  if(gorra){const C=colD==='#f4f4f4'?'#D50F1F':colD;
    pon(cab,new THREE.LatheGeometry([[.31,.17],[.325,.2],[.318,H-.02],[.27,H+.055],[.16,H+.09],[0,H+.1]].map(([r,y])=>new THREE.Vector2(r,y)),16),C,0,0,-.006);
    gira(pon(cab,caja(.3,.035,.2,.014),C,0,.19,.37),.12);pon(cab,joya(.03),C,0,H+.11,-.006)}
  if(acc===1){const R_='#e1261c';gira(pon(todo,aro(.14,.045,14),R_,0,cuello+.02,0),Math.PI/2);gira(pon(todo,caja(.1,.3,.04,.014),R_,.11,cuello-.17,.22),0,0,.12)}
  if(acc===2){for(const s of[-1,1])gira(pon(todo,caja(.03,.33,.012,.003),'#1d4ed8',s*.055,cuello-.15,.222),0,0,s*.34);gira(pon(todo,cil(.07,.07,.025,14),ORO,0,cuello-.33,.232),Math.PI/2)}
  if(acc===3)gira(pon(todo,prisma([[-.44,-.5],[.44,-.5],[hombro,.5],[-hombro,.5]],.025,.006),'#7b2cbf',0,cuello-.52,-.27),.1);
  if(acc===4){const marco=conj===1?ORO:N;for(const s of[-1,1]){pon(cab,aro(.06,.009,10),marco,s*.095,.02,.305);gira(pon(cab,caja(.012,.012,.31,.003),marco,s*.225,.028,.16),0,-s*.465)}
    pon(cab,caja(.075,.012,.012,.003),marco,0,.035,.305)}
  if(acc===6){pon(cab,aro(.36,.022,16,Math.PI),N,0,0,-.01);for(const s of[-1,1])gira(pon(cab,cil(.075,.075,.06,12),'#e1261c',s*.352,-.01,-.01),0,0,Math.PI/2)}
  if(acc===7){pon(todo,caja(.4,.46,.16,.05),'#2b3348',0,pecho+.02,-.27);for(const s of[-1,1])pon(todo,caja(.05,.5,.02,.006),N,s*.13,pecho+.05,.222)}
  if(conj===2)for(const s of[-1,1])gira(pon(todo,caja(.085,.55,.035,.012),N,s*.2,pecho+.04,.195),0,0,s*.07);
  if(conj===3){const NEON=new THREE.MeshBasicMaterial({color:'#38f0ff'});for(const s of[-1,1])gira(pon(todo,new THREE.BoxGeometry(.012,.5,.012),NEON,s*.12,pecho,.2),0,0,s*.25);
    pon(cab,new THREE.CylinderGeometry(.315,.315,.085,12,1,true,-1.1,2.2),new THREE.MeshPhongMaterial({color:'#38f0ff',transparent:true,opacity:.6,shininess:200,side:THREE.DoubleSide}),0,.025,0)}
  if(conj===4)for(const s of[-1,1]){const pts=[[s*.075,-.2],[s*(cintura+.008),-.2],[s*(hombro+.008),.315],[s*.12,.315]];pon(todo,prisma(s>0?pts:[pts[1],pts[0],pts[3],pts[2]],.412,.012),'#8a6b3f',0,pecho,0)}
  if(conj===5)for(const y of[-.08,.03,.14])for(const s of[-1,1])pon(todo,joya(.02),ORO,s*.05,pecho+y,.2);
  if(conj===6){for(let k=0;k<9;k++){const t=k/8;pon(todo,joya(.022),MET,-.19+t*.38,Y+.11-Math.sin(t*Math.PI)*.1,.225)}for(const s of[-1,1])pon(cab,joya(.022),MET,s*.325,-.085,.01)}
  if(conj===7)gira(pon(cab,aro(.318,.024,18),'#e1261c',0,.16,-.006),Math.PI/2-.12);
  if(conj===8)for(let k=0;k<14;k++){const a=.5+k/13*(Math.PI*2-1),q=pon(cab,caja(.095,.045,.03),k%5===0?ORO:'#3f9b3a',Math.sin(a)*.325,.19-Math.cos(a)*.05,Math.cos(a)*.325);gira(q,0,a,k%2?.6:-.6)}
  // ----- casco, trofeo, sombra y gestos -----
  const yelmo=casco(p);g.add(yelmo);
  const copa=trofeo();copa.visible=false;todo.add(copa);
  const sombra=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.9),new THREE.MeshBasicMaterial({map:lienzo('sombra',128,128,k=>{const r=k.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'#000a');r.addColorStop(1,'#0000');k.fillStyle=r;k.fillRect(0,0,128,128)}),transparent:true,depthWrite:false}));
  sombra.rotation.x=-Math.PI/2;sombra.position.y=.004;g.add(sombra);
  une(todo);une(cab);
  const lados_=(b,x,y,z)=>b.h.rotation.set(x,y,z);
  g.userData.anima=(s=0,fest=-1)=>{
    ojos.scale.y=1;for(const j of ojos.children)j.scale.y=((s+1)%3.4)<.12?.12:1;
    todo.position.y=0;todo.rotation.y=0;todo.rotation.z=0;cab.rotation.z=Math.sin(s*1.3)*.04;copa.visible=fest===3;
    for(const b of brazos){lados_(b,0,0,b.s*.2);b.codo.rotation.set(0,0,0);b.mano.rotation.set(0,0,0)}
    const[izq,der]=brazos;
    if(fest<0){ // en reposo: casco bajo el brazo
      lados_(izq,0,0,-.5);izq.codo.rotation.set(-1.0,0,.35);yelmo.position.set(-.66*ancho,.9*todo.scale.y/ESC,.17);yelmo.rotation.y=.35;return}
    yelmo.position.set(.8,.24,.12);yelmo.rotation.y=-.4;
    if(fest===0){todo.position.y=Math.abs(Math.sin(s*4.2))*.12;for(const b of brazos){b.h.rotation.z=b.s*(2.55+Math.sin(s*8.4)*.14);b.codo.rotation.z=b.s*.3}}
    else if(fest===1){const k=Math.sin(s*4);todo.position.y=Math.abs(k)*.06;todo.rotation.y=Math.sin(s*2)*.45;todo.rotation.z=k*.06;cab.rotation.z=-k*.12;
      for(const b of brazos){b.h.rotation.z=b.s*(1.25+k*b.s*.75);b.codo.rotation.z=b.s*(1.1-k*b.s*.5)}}
    else if(fest===2){der.h.rotation.z=2.0;der.codo.rotation.z=.85+Math.sin(s*9)*.4;der.mano.rotation.z=.2}
    else if(fest===3){todo.position.y=Math.abs(Math.sin(s*3))*.1;for(const b of brazos){b.h.rotation.set(-1.35,0,-b.s*.05);b.codo.rotation.set(-.45,0,-b.s*.5)}copa.position.set(0,1.06,.58)}
    else if(fest===4){const k=Math.sin(s*5);der.h.rotation.z=2.75+k*.12;der.codo.rotation.z=.35-k*.3;todo.position.y=Math.max(0,k)*.08}
    else if(fest===5){lados_(der,-.55,0,.3);der.codo.rotation.set(-1.5,0,-.2);der.mano.rotation.set(1.3,-1.4,0)}
    else if(fest===6){for(const b of brazos){lados_(b,-.82-(b.s>0?.2:0),0,b.s*.14);b.codo.rotation.set(0,b.s*.42,-b.s*1.5)}}
    else{const k=Math.abs(Math.sin(s*8));for(const b of brazos){lados_(b,-.95,0,-b.s*(.06+k*.16));b.codo.rotation.set(-.75,0,-b.s*.45)}}
  };
  g.userData.copa=copa;g.userData.casco_=yelmo;g.userData.anima(0,-1);
  return g;
};
})();
