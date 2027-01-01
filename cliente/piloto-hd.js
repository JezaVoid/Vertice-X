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
function casquete(g,c,frente,nuca,vol,alto){const N=24,anillos=[[],[],[],[],[],[],[]],cabeza=y=>y>H-.022?.235-(y-H+.022)*3:y>H-.07?.272:y<.15?.299:.285; // bajo .15 la mandíbula es más ancha: sin esto la piel atraviesa el pelo
  for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,f=Math.cos(a),lado=Math.abs(Math.sin(a));
    let y0=f>.6?frente:f>0?frente-(.6-f)*.19:f>-.55?.06+f*.12:nuca;if(i%2)y0-=.018;
    const lev=Math.pow(Math.max(0,Math.cos(a-.35)),2)*vol;
    [[cabeza(y0)-.008,y0+.004],[cabeza(y0)+.006+.02*vol,y0],[Math.max(.302,.293+.025*vol-.006*lado),(y0+H)/2+.02],[.29+.012*vol,H-.035],[.24+.006*vol,H+.022+vol*.013+lev*.03],[.14,H+.026+alto+lev*.035],[0,H+.032+alto]]
      .forEach(([r,y],k)=>anillos[k].push([Math.sin(a)*r,y,Math.cos(a)*r-.006]))}
  const pos=[];for(let k=0;k<6;k++)franjas(pos,anillos[k],anillos[k+1]);malla(g,pos,c)}
const tono=(c,k)=>{const q=new THREE.Color(c).multiplyScalar(k);q.r=Math.min(1,q.r);q.g=Math.min(1,q.g);q.b=Math.min(1,q.b);return'#'+q.getHexString()};
// melena: una cortina que rodea la cabeza, abierta por delante (yb: dónde termina, rb: qué tan ancha abajo)
function cortina(g,c,c2,yb,rb,ab,onda=0,punta=0){const N=24,F=10,filas=[];
  for(let f=0;f<=F;f++){const t=f/F,y=.23-t*(.23-yb);filas.push(Array.from({length:N+1},(_,i)=>{const a=ab+(Math.PI*2-ab*2)*i/N,q=.298+(rb-.298)*t+onda*Math.sin(t*Math.PI*3.5+i*.25)*t+punta*t**5,r=(y<.12?Math.max(.308,q):q)+(i%2?0:.009); // .308: por fuera de las orejas, sin asomar sobre la gorra
    return[Math.sin(a)*r,y-(f===F&&i%2?.018:0),Math.cos(a)*r-.01]}))}
  for(const[r,y]of[[.294,.292],[.25,.34],[.15,.372],[.01,.386]])filas.unshift(filas[F-F].map((v,i)=>{const a=ab+(Math.PI*2-ab*2)*i/N;return[Math.sin(a)*r,y,Math.cos(a)*r-.01]}));
  for(let k=0;k<4;k++){const pos=[];for(let f=0;f<F+4;f++)franjas(pos,filas[f].slice(k*6,k*6+7),filas[f+1].slice(k*6,k*6+7));malla(g,pos,k%2?c2:c)}}
// flequillo recto sobre la frente
function flequillo(g,c,abajo){const N=14,filas=[[.01,.39],[.16,.377],[.262,.344],[.308,.292],[.314,(abajo+.27)/2],[.302,abajo]].map(([r,y],f)=>Array.from({length:N+1},(_,i)=>{const a=(i/N-.5)*2.15;return[Math.sin(a)*r,y-(f===5&&i%2?.016:0),Math.cos(a)*r-.006]}));
  const pos=[];for(let f=0;f<5;f++)franjas(pos,filas[f],filas[f+1]);malla(g,pos,c)}
function peinar(cab,estilo,PELO,TINTE,liga,gorra){
  const C1=tono(PELO,1.18),C2=tono(PELO,1.34),C3=tono(PELO,.82),m=(pts,a,al,c,s=10)=>mechon(cab,pts,a,al,c,s),bulto=(r,c,x,y,z,ex=1,ey=1,ez=1)=>pon(cab,joya(r,1),c,x,y,z).scale.set(ex,ey,ez);
  const rasura='#'+new THREE.Color(PELO).lerp(new THREE.Color(cab.userData.piel||PELO),.3).getHexString();
  if(estilo===4){casquete(cab,rasura,.21,-.12,0,0);return}
  const ras=[8,9,11].includes(estilo);
  casquete(cab,gorra?PELO:ras?rasura:PELO,gorra?.17:ras?.21:[2,6,7,14].includes(estilo)?.19:.18,ras?-.11:-.16,gorra?0:[0,5,10].includes(estilo)?.5:.25,gorra?0:.02);
  const patillas=()=>{for(const x of[-1,1])m([[x*.27,.16,.13],[x*.292,.06,.13],[x*.28,-.05,.15]],.045,.022,C3,5)};
  const coleta=(x,y,z,dx)=>{gira(pon(cab,aro(.062,.028,10),liga,x,y,z),.5,dx*3);
    m([[x,y,z],[x+dx*.6,y+.07,z-.08],[x+dx,y-.12,z-.08],[x+dx*.75,y-.4,z-.02]],.13,.1,PELO);m([[x,y,z],[x+dx*.9,y+.02,z-.03],[x+dx*1.15,y-.22,z+.02],[x+dx*1.25,y-.34,z+.08]],.07,.055,C1)};
  if(estilo===0){patillas();if(!gorra){ // corto: barrido corto hacia un lado
    m([[.2,.27,.14],[.06,.34,.25],[-.12,.33,.24],[-.24,.24,.2]],.13,.07,PELO);
    m([[.23,.27,0],[.08,.37,.09],[-.12,.36,.08],[-.28,.24,.04]],.15,.07,C1);
    m([[.2,.26,-.13],[.05,.35,-.09],[-.13,.34,-.1],[-.26,.22,-.14]],.14,.065,C3)}}
  if(estilo===5){patillas();if(!gorra)for(const[z,n,alto]of[[.15,4,.13],[0,3,.16],[-.14,3,.1]])for(let k=0;k<n;k++){const x=(k-(n-1)/2)*.13;
    m([[x,.25,z],[x*1.15,.33+alto*.45,z+.03],[x*1.35+.03,.31+alto,z+.09]],.1,.065,[PELO,C1,C3][(k+n)%3],6)}} // mechones en punta
  if(estilo===8&&!gorra){ // degradado: arriba cuadrado y plano
    gira(pon(cab,cil(.245,.262,.11,8),PELO,0,.335,-.005),0,Math.PI/8);gira(pon(cab,cil(.2,.245,.025,8),C1,0,.402,-.005),0,Math.PI/8)}
  if(estilo===9){patillas();if(!gorra){ // copete: una ola grande que sube en la frente
    m([[0,.22,.25],[0,.41,.35],[0,.43,.13],[0,.29,-.18]],.2,.095,PELO,14);
    for(const x of[-1,1])m([[x*.15,.21,.22],[x*.16,.35,.29],[x*.14,.37,.08],[x*.15,.27,-.15]],.09,.055,x<0?C1:C3,12)}}
  if(estilo===10){patillas();if(!gorra){ // raya de lado: peinado liso que cruza la frente
    m([[.13,.3,.22],[-.02,.39,.29],[-.2,.31,.28],[-.3,.14,.18]],.13,.06,PELO);
    m([[.13,.32,.08],[-.05,.4,.11],[-.23,.34,.1],[-.33,.15,.03]],.14,.06,C1);m([[.12,.31,-.08],[-.07,.39,-.09],[-.24,.31,-.11],[-.31,.13,-.14]],.13,.055,PELO);
    m([[.17,.31,.2],[.25,.33,.14],[.31,.21,.08]],.085,.04,C3,7);m([[.17,.32,-.02],[.26,.31,-.08],[.31,.18,-.12]],.1,.04,C3,7)}}
  if(estilo===11&&!gorra)for(let k=0;k<9;k++){const a=1.2-k*.34,y=.14+Math.cos(a)*.17,z=Math.sin(a)*.25,alto=.31-Math.abs(k-3)*.022; // mohicano: cresta de picos
    gira(pon(cab,new THREE.ConeGeometry(.085,alto,6),[PELO,C1,TINTE][k%3],0,y+Math.cos(a)*alto*.45,z+Math.sin(a)*alto*.45),a,0,0).scale.set(.55,1,1)}
  if(estilo===3&&gorra)for(let k=0;k<16;k++){const a=Math.PI*(.5+(k%8)/7);bulto(.075,[PELO,C1,C3][k%3],Math.sin(a)*.275,k<8?.13:.04,Math.cos(a)*.275-.01)} // con gorra: dos filas de rizos atrás
  if(estilo===3&&!gorra){for(let k=0;k<46;k++){const y=1-(k+.5)/46*1.35,a=k*2.4,r=Math.sqrt(Math.max(0,1-y*y)),x=Math.cos(a)*r*.31,z=Math.sin(a)*r*.3-.02,py=y*.25+.16;
    if(z>.15&&py<.24||Math.abs(x)>.24&&py<.04)continue;bulto(.092,[PELO,PELO,C1,C3][k%4],x,py,z)}} // rizado: esfera de rizos
  if(estilo===1){if(!gorra)flequillo(cab,PELO,.168);cortina(cab,PELO,C3,-.5,.315,.98)} // largo liso con flequillo recto
  if(estilo===15){if(!gorra)flequillo(cab,PELO,.168);cortina(cab,PELO,C3,-.21,.345,.92,0,-.07)} // melena corta: corte redondo hacia dentro
  if(estilo===12){if(!gorra)m([[.14,.29,.25],[-.03,.31,.31],[-.2,.24,.29],[-.3,.08,.2]],.09,.04,C1);cortina(cab,PELO,C3,-.28,.32,1.05,0,.12)} // melena con puntas hacia fuera
  const raya=()=>{if(!gorra)for(const x of[-1,1])m([[x*.012,.31,.22],[x*.14,.34,.28],[x*.26,.24,.23],[x*.31,.06,.16]],.1,.055,x<0?PELO:C1)};
  if(estilo===13){raya();cortina(cab,PELO,C3,-.52,.34,1.02,.045)} // largo ondulado
  if(estilo===2){if(!gorra)m([[-.2,.25,.2],[0,.36,.3],[.2,.3,.25],[.3,.12,.17]],.09,.05,C1);coleta(.17,gorra?0:.3,-.22,.24)} // coleta alta
  if(estilo===14){raya();for(const x of[-1,1])coleta(x*.28,gorra?0:.18,-.11,x*.2)}
  if(estilo===6){raya();for(const x of[-1,1]){for(let k=0;k<9;k++){const r=.083-k*.004;bulto(r,k%2?C1:PELO,x*(.31+(k%2?.022:-.012)),.07-k*.075,.07+k*.019,.8,.72,.8)}
    gira(pon(cab,aro(.032,.018,8),liga,x*.308,-.575,.24),Math.PI/2);bulto(.045,PELO,x*.31,-.635,.25,.8,1.3,.8)}} // trenzas
  if(estilo===7){const y=gorra?-.1:.43,z=gorra?-.35:-.07; // moño alto
    bulto(.15,PELO,0,y,z,1,.85,1);gira(pon(cab,aro(.1,.03,14),liga,0,gorra?y:.335,gorra?z+.08:z),gorra?0:Math.PI/2);
    if(!gorra)m([[-.11,.45,-.07],[0,.56,0],[.13,.45,-.08]],.06,.035,C1,8);for(const x of[-1,1])m([[x*.25,.2,.15],[x*.31,.02,.14],[x*.28,-.16,.18]],.032,.022,C1,7)}
}

// cejas, boca, rubor, pecas y vello: pintados sobre la curva de la cara (no son piezas sueltas)
function pintaCara(cab,perfil,radio,c){
  const{piel,PELO,mujer,iCejas,cosm,boca,marcas,nariz}=c,arriba=.2,abajo=perfil[0].y,W=1024,A=512;
  const tex=lienzo('cara'+[piel,PELO,mujer,iCejas,cosm,boca,marcas,nariz,abajo,radio(-.2)].join(),W,A,k=>{
    const X=(x,y)=>(Math.asin(Math.max(-1,Math.min(1,x/radio(y))))/Math.PI+.5)*W,Y=y=>(arriba-y)/(arriba-abajo)*A,U=A/(arriba-abajo);
    const camino=pts=>{k.beginPath();pts.forEach((p,i)=>{const[x,y]=p;i?k.lineTo(X(x,y),Y(y)):k.moveTo(X(x,y),Y(y))});k.closePath()};
    // curva suave que pasa por los puntos medios
    const forma=(pts,col)=>{const q=pts.map(([x,y])=>[X(x,y),Y(y)]),m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];k.fillStyle=col;k.beginPath();k.moveTo(...m(q[q.length-1],q[0]));
      q.forEach((p,i)=>k.quadraticCurveTo(...p,...m(p,q[(i+1)%q.length])));k.fill()};
    const linea=(a,b,d,col,g)=>{k.strokeStyle=col;k.lineWidth=g*U;k.lineCap='round';k.beginPath();k.moveTo(X(...a),Y(a[1]));k.quadraticCurveTo(X(...b),Y(b[1]),X(...d),Y(d[1]));k.stroke()};
    const mancha=(x,y,r,col,op,ry=.7)=>{k.save();k.translate(X(x,y),Y(y));k.scale(1,ry);const g=k.createRadialGradient(0,0,0,0,0,r*U),q=new THREE.Color(col),rgb=[q.r,q.g,q.b].map(v=>Math.round(v*255));
      g.addColorStop(0,'rgba('+rgb+','+op+')');g.addColorStop(1,'rgba('+rgb+',0)');k.fillStyle=g;k.beginPath();k.arc(0,0,r*U,0,7);k.fill();k.restore()};
    const pelo=tono(PELO,.72),labio=cosm===4?'#d1123f':mujer?'#c0566a':'#a35145',oscuro=tono(labio,.55);
    // volumen: sombra bajo la nariz y el labio, y rubor
    
    for(const s of[-1,1])mancha(s*.168,-.065,cosm===11?.075:.062,cosm===11?'#ef4a6c':'#ee7c66',cosm===11?.8:mujer?.4:.22);
    // vello facial (debajo de la boca en el dibujo)
    // zona de barba: línea recta en la mejilla, de la patilla al bigote
    const barba=(col,op)=>{k.save();k.globalAlpha=op;camino([[-.285,.02],[-.235,.02],[-.215,-.085],[-.105,-.128],[-.07,-.1],[.07,-.1],[.105,-.128],[.215,-.085],[.235,.02],[.285,.02],[.285,abajo],[-.285,abajo]]);k.fillStyle=col;k.fill();k.restore()};
    const hueco=()=>forma([[-.075,-.108],[0,-.098],[.075,-.108],[.07,-.168],[0,-.188],[-.07,-.168]],piel);
    if(cosm===7){barba(pelo,.24);for(let i=0;i<520;i++){const x=((i*73)%521/521-.5)*.44,y=-.105-((i*149)%509/509)*.17;k.fillStyle=tono(PELO,.7);k.fillRect(X(x,y),Y(y),3,3)}hueco()}
    if(cosm===1){barba(pelo,.8);hueco()} // barba corta, bien delineada
    if(cosm===8){barba(pelo,1);hueco()}
    if(cosm===3)forma([[-.028,-.178],[0,-.172],[.028,-.178],[.012,-.2],[.075,-.225],[.04,-.27],[0,-.3],[-.04,-.27],[-.075,-.225],[-.012,-.2]],pelo); // perilla en punta
    if(cosm===9){for(const s of[-1,1])linea([s*.085,-.098],[s*.115,-.17],[s*.06,-.225],pelo,.026);forma([[-.075,-.205],[0,-.19],[.075,-.205],[.055,-.275],[0,-.295],[-.055,-.275]],pelo)}
    // cejas: Naturales, Finas, Gruesas, Arqueadas
    const[g,alto,pico]=[[.018,.108,.012],[.01,.112,.014],[.032,.106,.008],[.016,.11,.036]][iCejas],gg=g*(mujer?.72:1);
    for(const s of[-1,1])forma([[s*.038,alto-gg*.5],[s*.04,alto+gg*.6],[s*.112,alto+pico+gg*.62],[s*.166,alto-.002+gg*.18],[s*.168,alto-.008],[s*.11,alto+pico-gg*.32]],pelo);
    // maquillaje de ojos
    if(cosm===5)for(const s of[-1,1]){mancha(s*.098,.066,.06,'#8b4fd0',.95,.5);mancha(s*.13,.055,.036,'#5b2a9e',.8,.6)}
    if(cosm===10)for(const s of[-1,1]){linea([s*.064,.056],[s*.104,.078],[s*.13,.048],'#150f16',.009);linea([s*.126,.052],[s*.14,.054],[s*.16,.076],'#150f16',.008)}
    // pecas y lunar
    if(marcas===1){k.fillStyle=tono(piel,.6);for(const s of[-1,1])for(const[x,y]of[[.09,-.045],[.115,-.062],[.14,-.042],[.165,-.066],[.188,-.046],[.125,-.032],[.15,-.082]]){k.beginPath();k.arc(X(s*x,y),Y(y),.0055*U,0,7);k.fill()}
      for(const x of[-.018,.016]){k.beginPath();k.arc(X(x,-.018),Y(-.018),.004*U,0,7);k.fill()}}
    if(marcas===2){k.fillStyle='#3a2418';k.beginPath();k.arc(X(.125,-.115),Y(-.115),.01*U,0,7);k.fill()}
    // boca: Sonrisa, Seria, Sonrisa abierta, De lado
    const raya=mujer||cosm===4?labio:'#6b3128',gl=(mujer||cosm===4?.014:.011);
    if(boca===0)linea([-.052,-.118],[0,-.158],[.052,-.118],raya,gl);
    if(boca===1)linea([-.036,-.132],[0,-.137],[.036,-.132],raya,gl);
    if(boca===2){const q=()=>{k.beginPath();k.moveTo(X(-.062,-.112),Y(-.112));k.lineTo(X(.062,-.112),Y(-.112));k.bezierCurveTo(X(.055,-.175),Y(-.175),X(-.055,-.175),Y(-.175),X(-.062,-.112),Y(-.112));k.closePath()};
      q();k.fillStyle='#5a1a22';k.fill();k.save();q();k.clip();forma([[-.09,-.08],[.09,-.08],[.08,-.128],[-.08,-.128]],'#ffffff');mancha(0,-.162,.045,'#f07a8a',1,.6);k.restore();q();k.strokeStyle=raya;k.lineWidth=.007*U;k.lineJoin='round';k.stroke()}
    if(boca===3)linea([-.04,-.138],[.02,-.15],[.058,-.112],raya,gl);
    if(cosm===4){if(boca!==2)forma([[-.032,-.138],[0,-.133],[.032,-.138],[0,-.168]],labio)}
    // bigote encima de la boca
    if(cosm===2)for(const s of[-1,1]){forma([[0,-.08],[s*.045,-.076],[s*.1,-.1],[s*.06,-.112],[0,-.106]],pelo);linea([s*.07,-.101],[s*.15,-.12],[s*.145,-.07],pelo,.016)} // manubrio
    if([3,9].includes(cosm))for(const s of[-1,1])forma([[0,-.085],[s*.04,-.082],[s*.085,-.104],[s*.09,-.118],[s*.05,-.108],[0,-.106]],pelo);
    if([1,8].includes(cosm))for(const s of[-1,1])forma([[0,-.076],[s*.06,-.074],[s*.125,-.118],[s*.1,-.128],[s*.05,-.11],[0,-.108]],pelo); // bigote unido a la barba
  });
  const frente=perfil.filter(v=>v.y<=.2);frente.push(new THREE.Vector2(radio(.2),.2));
  const geo=new THREE.LatheGeometry(frente,12,-Math.PI/2,Math.PI),uv=geo.attributes.uv,pos=geo.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setY(i,(pos.getY(i)-abajo)/(arriba-abajo));
  const m=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({map:tex,transparent:true,depthWrite:false,shininess:10,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
  m.name='cara';cab.add(m);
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
  const R_=window.FILA_ROSTRO||{},nariz=p[R_.nariz]||0,boca=p[R_.boca]||0,lentes=p[R_.lentes]||0,marcas=p[R_.marcas]||0,aretes=p[R_.aretes]||0;
  // forma de cara: [radio, altura] de la mandíbula y cuánto se alarga hacia abajo
  const[mandibula,largo]=[[[[.17,0],[.255,.03],[.292,.1],[.298,.22]],1],[[[.15,0],[.212,.025],[.252,.085],[.278,.21]],1.1],[[[.065,0],[.125,.018],[.212,.09],[.28,.22]],1.05]][iCara];
  const perfil=[[0,-H],...mandibula.map(([r,y])=>[r*(mujer?.94:1),-H+y]),[.285,.15],[.272,H-.07],[.235,H-.022],[.17,H],[0,H]].map(([r,y])=>new THREE.Vector2(r,y<0?y*largo:y));
  pon(cab,new THREE.LatheGeometry(perfil,24),piel);
  const radio=y=>{for(let i=1;i<perfil.length;i++){const a=perfil[i-1],b=perfil[i];if(y>=a.y&&y<=b.y&&b.y>a.y)return a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y)}return .285};
  pintaCara(cab,perfil,radio,{piel,PELO,mujer,iCejas,cosm,boca,marcas,nariz});
  if(cosm===8){const y0=perfil[0].y,z=radio(y0+.04)-.05; // barba completa: cuelga redonda bajo el mentón
    pon(cab,bola(.13,14,9),tono(PELO,.72),0,y0+.04,z).scale.set(1.3,.72,.78)}
  const ojos=new THREE.Group();cab.add(ojos);
  for(const s of[-1,1]){const x=s*.095;
    pon(cab,bola(.052,10,7),piel,s*.28,-.02,-.005).scale.set(.45,1.05,.75);pon(cab,bola(.026,8,5),tono(piel,.86),s*.296,-.022,.002).scale.set(.4,1.15,.7); // oreja
    const o=new THREE.Group();o.position.set(x,.018,Math.sqrt(.285*.285-x*x)+.002);o.rotation.y=Math.asin(x/.285);ojos.add(o);
    // ojos de juguete: óvalo del color elegido y un brillo
    pon(o,bola(.033,14,10),tono(OJOS[iOjos],.6),0,0,0).scale.set(.9,1.25,.22);pon(o,joya(.01,1),'#ffffff',.01,.016,.01);
    if(mujer)for(const[y_,g_]of[[.032,.55],[.012,.2]])gira(pon(o,caja(.028,.008,.006,.002),'#1a100c',s*.036,y_,.002),0,0,s*g_);
    une(o);
    if(mujer&&aretes===0)pon(cab,joya(.022,1),ORO,s*.292,-.082,.01);
    if(mujer&&aretes===1)gira(pon(cab,aro(.046,.009,14),ORO,s*.3,-.115,.01),0,Math.PI/2);
    if(mujer&&aretes===2){pon(cab,caja(.008,.085,.008,.002),ORO,s*.298,-.115,.01);pon(cab,joya(.028,0),colD,s*.298,-.175,.01).scale.set(.8,1.4,.8)}}
  if(lentes)for(const s of[-1,1]){pon(cab,aro(.072,.009,14),N,s*.095,.02,.318);if(lentes===2)gira(pon(cab,cil(.07,.07,.008,14),'#14181f',s*.095,.02,.316),Math.PI/2);
    gira(pon(cab,caja(.012,.012,.33,.003),N,s*.23,.028,.165),0,-s*.43)}
  if(lentes)pon(cab,caja(.05,.011,.012,.003),N,0,.045,.32);
  // nariz: del color de la piel y medio hundida, para que salga de la cara
  const zn=y=>radio(y)-.008,nz=(r,x,y,ex,ey)=>pon(cab,bola(r,10,7),tono(piel,.95),x,y,zn(y)).scale.set(ex,ey,.75);
  if(nariz===0)nz(.021,0,-.045,1,.85);
  if(nariz===1){nz(.02,0,-.035,.8,1.7)}
  if(nariz===2)nz(.028,0,-.048,1.35,.85);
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
  // piloto vivo en el garaje: respira y mira a los lados (el parpadeo ya está en anima)
  const alto=todo.scale.y;g.userData.vivo=s=>{todo.scale.y=alto*(1+.009*Math.sin(s*2.1));cab.rotation.y=.6*Math.sin(s*.7)**5};
  g.userData.anima=(s=0,fest=-1)=>{
    todo.scale.y=alto;cab.rotation.y=0;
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
