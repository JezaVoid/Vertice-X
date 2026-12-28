// Decoración ligera: pintura en la pista, letrero de meta y horizonte de cada país.
// Cada cosa se une en una sola malla (o dos) para no sumar dibujos.
(function(){
const real=CIRCUITOS[pista-5],nombre=NOMBRE_PISTA[pista];

// junta varios rectángulos con la misma imagen en una sola malla
function calcas(){
  const pos=[],uv=[],ix=[];
  return{
    // cuatro esquinas [x,y,z] y el trozo de la imagen [u0,v0,u1,v1]
    pon(a,b,c,d,[u0,v0,u1,v1]){const n=pos.length/3;pos.push(...a,...b,...c,...d);uv.push(u0,v0,u1,v0,u1,v1,u0,v1);ix.push(n,n+1,n+2,n,n+2,n+3)},
    crea(material){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,material);m.userData.sinSombra=true;S.add(m);return m}
  };
}

// ----- números de la parrilla y nombre del circuito sobre el asfalto -----
const tintas=lienzo(1024,256,k=>{
  k.fillStyle='#ffffff';k.textAlign='center';k.textBaseline='middle';
  k.font='italic 800 100px sans-serif';for(let n=0;n<6;n++)k.fillText(n+1,n*128+64,66);
  k.font='italic 800 92px sans-serif';k.fillText(nombre.toUpperCase(),512,192,990);
},1,1,2);
if(tintas){
  const c=calcas();
  // un punto sobre la pista: índice (con decimales) y distancia al centro
  const punto=(f,o)=>{const i=((Math.floor(f)%N)+N)%N,t=f-Math.floor(f),p=pts[i].clone().lerp(pts[(i+1)%N],t).addScaledVector(lat[i],o);return[p.x,altura(p.x,p.z,i)+.045,p.z]};
  // lat apunta a la izquierda de quien conduce
  const placa=(f,o,ancho,largo,[u0,v0,u1,v1],tramos=1)=>{for(let t=0;t<tramos;t++){const a=f+largo/paso*(t/tramos),b=f+largo/paso*((t+1)/tramos),va=v0+(v1-v0)*t/tramos,vb=v0+(v1-v0)*(t+1)/tramos;
    c.pon(punto(a,o+ancho/2),punto(a,o-ancho/2),punto(b,o-ancho/2),punto(b,o+ancho/2),[u0,va,u1,vb])}};
  // en el mismo sitio que cada auto al salir
  for(let n=0;n<6;n++){const i=N-6-n*4;placa(i-2.2,n%2?3:-3,1.7,2.6,[n/8,.5,(n+1)/8,1])}
  placa(12,0,13,4.5,[0,0,1,.5],4);
  c.crea(window.tintaPiso=new THREE.MeshLambertMaterial({map:tintas,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));
}
// ----- zonas de color por fuera de las curvas medias (las lentas ya tienen grava) -----
if(!(AMBIENTES[nombre]||{}).escapes){
  const azul=pintado(lienzo(64,16,(k,w,h)=>{k.fillStyle='#1f5fbf';k.fillRect(0,0,w,h);k.fillStyle='#eef1f4';k.fillRect(w*.7,0,w*.3,h)}),'#1f5fbf');
  const media=k=>!curvaLenta(k)&&vc[k]<80&&puente(k)<.3;
  for(const s of [-1,1])franja(s*9.5,s*11.8,.008,.008,azul,9,(k,A,B,p,q)=>media(k)&&fuera(k)===s&&separacion(q.x,q.z)>11&&k>46&&k<N-46);
}

// ----- letrero sobre el arco de salida -----
const rotulo_=lienzo(1024,96,(k,w,h)=>{
  letrero(k,0,0,w*.36,h-22,['VÉRTICE X','#D50F1F','#ffffff']);letrero(k,w*.36,0,w*.64,h-22,[nombre.toUpperCase(),'#ffffff','#15181c']);
  for(let x=0;x<w/11;x++)for(let y=0;y<2;y++){k.fillStyle=(x+y)%2?'#111316':'#f4f4f4';k.fillRect(x*11,h-22+y*11,11,11)}
},1,1,2);
if(rotulo_){
  const c=calcas(),d=dir(0),y=altura(pts[0].x,pts[0].z,0),lado_=new THREE.Vector3(d.z,0,-d.x);
  for(const cara of [-1,1]){ // una cara para cada sentido, sin texto al revés
    const p=(x,h)=>{const q=pts[0].clone().addScaledVector(lado_,x*cara).addScaledVector(d,cara*.45);return[q.x,y+h,q.z]};
    c.pon(p(-10.35,8.35),p(10.35,8.35),p(10.35,10.3),p(-10.35,10.3),[0,0,1,1]);
  }
  c.crea(new THREE.MeshBasicMaterial({map:rotulo_,side:THREE.DoubleSide}));
}

// ----- pintura de la carretera: parches, marcas, logos, curvas, dibujos y arte de cada mapa -----
// Todo sale de una sola hoja de imágenes y se une por zonas de 200 m.
const hojaM=1024,casillas={};
let sem=4321+pista*7;const rnd=()=>(sem=(sem*16807)%2147483647)/2147483647;
const bandera=(TEMA.bandera||['#D50F1F','#ffffff','#15181c']);
const PAIS_=real&&real.pais;
const hoja=lienzo(hojaM,hojaM,k=>{
  const casilla=(n,x,y,w,h,f)=>{casillas[n]=[(x+2)/hojaM,1-(y+h-2)/hojaM,(x+w-2)/hojaM,1-(y+2)/hojaM];k.save();k.beginPath();k.rect(x,y,w,h);k.clip();k.translate(x,y);k.lineCap=k.lineJoin='round';f(w,h);k.restore()};
  const texto=(t,x,y,px,color,max,borde)=>{k.font='italic 800 '+px+'px sans-serif';k.textAlign='center';k.textBaseline='middle';if(borde){k.lineWidth=px/9;k.strokeStyle=borde;k.strokeText(t,x,y,max)}k.fillStyle=color;k.fillText(t,x,y,max)};
  const linea=(color,ancho,puntos)=>{k.strokeStyle=color;k.lineWidth=ancho;k.beginPath();puntos.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.stroke()};
  const disco=(x,y,r,color)=>{k.fillStyle=color;k.beginPath();k.arc(x,y,r,0,7);k.fill()};
  const forma=(color,puntos)=>{k.fillStyle=color;k.beginPath();puntos.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.fill()};
  // parches y grietas selladas
  casilla('parche0',0,0,256,256,()=>{forma('#1d1f2466',[[30,26],[220,40],[232,214],[120,228],[38,208]]);linea('#14151977',7,[[30,26],[220,40],[232,214],[120,228],[38,208],[30,26]])});
  casilla('parche1',256,0,256,256,()=>{forma('#23252b55',[[55,18],[196,22],[204,238],[48,230]]);linea('#14151966',6,[[55,18],[196,22],[204,238],[48,230],[55,18]])});
  casilla('grieta',512,0,256,256,()=>{for(const x0 of [70,170]){const p=[[x0,8]];for(let y=40;y<250;y+=30)p.push([x0+(rnd()-.5)*70,y]);linea('#0d0e11cc',5,p);linea('#0d0e1188',3,[p[3],[p[3][0]+50,p[3][1]+26],[p[3][0]+74,p[3][1]+60]])}});
  // frenada: dos rayas que empiezan suaves y terminan marcadas
  const rayas=(w,h,fuerte)=>{for(const x of [w*.22,w*.78]){const g=k.createLinearGradient(0,h,0,0);g.addColorStop(0,'#0b0c0f00');g.addColorStop(.7,'#0b0c0f'+(fuerte?'d0':'80'));g.addColorStop(1,'#0b0c0f00');
    k.fillStyle=g;k.fillRect(x-14,0,28,h);k.fillRect(x+19,h*.1,7,h*.8)}};
  casilla('frena0',768,0,128,256,(w,h)=>rayas(w,h,false));casilla('frena1',896,0,128,256,(w,h)=>rayas(w,h,true));
  casilla('trompo',0,256,256,256,()=>{k.strokeStyle='#0b0c0f99';for(const [r,a] of [[96,0],[74,.5]]){k.lineWidth=13;k.beginPath();k.arc(128+a*16,128,r,a,a+5.4);k.stroke()}});
  casilla('tapa',256,256,128,128,()=>{disco(64,64,58,'#2a2d33');disco(64,64,50,'#70757e');for(let i=-36;i<=36;i+=18){linea('#4a4e56',7,[[24,64+i],[104,64+i]])}});
  casilla('junta',384,256,128,32,()=>{k.fillStyle='#1b1d22cc';k.fillRect(0,8,128,16);k.fillStyle='#8a9099aa';for(let x=6;x<128;x+=20)k.fillRect(x,12,10,8)});
  casilla('meta',512,256,512,64,(w,h)=>{k.fillStyle=bandera.find(c=>c!=='#ffffff'&&c!=='#f4f5f0')||'#D50F1F';k.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){k.fillStyle=(x/32)%2?'#111316':'#f4f4f4';k.fillRect(x,h*.3,32,h*.4)}});
  casilla('bandera',512,330,192,128,(w,h)=>{const[a,b,c]=bandera;
    if(!TEMA.bandera){for(let x=0;x<6;x++)for(let y=0;y<4;y++){k.fillStyle=(x+y)%2?'#111316':'#ffffff';k.fillRect(x*32,y*32,32,32)}return}
    if(PAIS_==='Japón'){k.fillStyle='#ffffff';k.fillRect(0,0,w,h);disco(w/2,h/2,h*.3,'#bc002d')}
    else if(PAIS_==='Reino Unido'){k.fillStyle='#012169';k.fillRect(0,0,w,h);for(const[col,g]of[['#ffffff',30],['#c8102e',12]]){linea(col,g,[[0,0],[w,h]]);linea(col,g,[[w,0],[0,h]])}for(const[col,g]of[['#ffffff',44],['#c8102e',24]]){linea(col,g,[[w/2,0],[w/2,h]]);linea(col,g,[[0,h/2],[w,h/2]])}}
    else if(PAIS_==='Alemania'){[a,b,c].forEach((col,i)=>{k.fillStyle=col;k.fillRect(0,i*h/3,w,h/3+1)})}
    else{[a,b,c].forEach((col,i)=>{k.fillStyle=col;k.fillRect(i*w/3,0,w/3+1,h)})}});
  casilla('flecha',720,330,128,160,()=>{linea('#ffffff',20,[[88,148],[88,70],[50,40]]);forma('#ffffff',[[16,16],[78,22],[34,70]])});
  // marcas del juego
  [['KRONO','#15181c','#ffc400'],['AEROLUZ','#f2f4f3','#1d4ed8'],['TORQUE','#06764f','#ffffff'],['NOVA','#e1261c','#ffffff']].forEach(([t,f,c],i)=>
    casilla('logo'+i,(i%2)*512,512+((i/2)|0)*96,512,96,(w,h)=>{forma(f,[[26,6],[w-4,6],[w-26,h-6],[4,h-6]]);texto(t,w/2,h/2+3,66,c,w-70)}));
  for(let n=0;n<32;n++)casilla('n'+(n+1),(n%16)*64,704+((n/16)|0)*64,64,64,()=>{disco(32,32,29,'#ffffff');texto(n+1,31,35,38,'#15181c',50)});
  // dibujos del público
  casilla('vamos',0,832,384,96,(w,h)=>texto('¡VAMOS!',w/2,h/2,74,'#ffd60a',w-20,'#D50F1F'));
  casilla('corazon',384,832,128,96,()=>{k.fillStyle='#ff4f81';k.beginPath();k.moveTo(64,86);k.bezierCurveTo(-20,30,30,-12,64,28);k.bezierCurveTo(98,-12,148,30,64,86);k.fill()});
  casilla('nombre0',512,832,256,96,(w,h)=>texto('KIRA ★',w/2,h/2,66,'#ffffff',w-16,'#3b82f6'));
  casilla('nombre1',768,832,256,96,(w,h)=>texto('BETO 7',w/2,h/2,66,'#ffffff',w-16,'#06764f'));
  // arte propio del mapa
  casilla('arte',0,928,192,96,()=>{
    const varios=(n,f)=>{for(let i=0;i<n;i++)f(16+rnd()*160,14+rnd()*68,i)};
    const hojas=cols=>varios(16,(x,y,i)=>{k.fillStyle=cols[i%cols.length];k.beginPath();k.ellipse(x,y,13,6,rnd()*3,0,7);k.fill()});
    const estrella=(x,y,r,col)=>forma(col,[...Array(10)].map((_,i)=>[x+Math.sin(i*Math.PI/5)*(i%2?r*.45:r),y-Math.cos(i*Math.PI/5)*(i%2?r*.45:r)]));
    ({'Ocho de Mie':()=>varios(28,(x,y,i)=>{k.fillStyle=['#ffb7d0','#ff86b2','#ffd9e6'][i%3];k.beginPath();k.ellipse(x,y,8,5,rnd()*3,0,7);k.fill()}),
      'Faldas del Fuji':()=>varios(46,(x,y)=>disco(x,y,4+rnd()*9,'#f4f9ffd0')),
      'Bosque Umbrío':()=>hojas(['#4f8a35','#8a6a2a','#b5782a']),
      'Montes de Eifel':()=>hojas(['#2f6b30','#4f8a35','#1f5b2c']),
      'Parque de Lombardía':()=>hojas(['#c9711f','#8a4a1f','#d9a441']),
      'Santuario del Viento':()=>varios(4,(x,y)=>{k.strokeStyle='#bfe9ffcc';k.lineWidth=5;k.beginPath();for(let a=0;a<9;a+=.3)k.lineTo(x+Math.cos(a)*a*3,y+Math.sin(a)*a*2);k.stroke()}),
      'Aeródromo Viejo':()=>{for(let x=14;x<180;x+=56)linea('#ffd60acc',14,[[x,20],[x+28,48],[x,76]])},
      'Gran Ciudad':()=>{k.fillStyle='#eef0f2cc';for(let x=10;x<190;x+=34)k.fillRect(x,6,18,84)},
      'Colinas de Emilia':()=>varios(3,(x,y)=>{disco(x,y,14,'#ffc400');for(let a=0;a<6.2;a+=.78)linea('#ffc400',4,[[x+Math.cos(a)*18,y+Math.sin(a)*18],[x+Math.cos(a)*27,y+Math.sin(a)*27]])}),
      'Llanos de Northampton':()=>varios(9,(x,y)=>estrella(x,y,7+rnd()*9,'#dfe6ee')),
      'Colinas de Kent':()=>{for(let i=0;i<4;i++){const x=24+i*46,y=30+(i%2)*34;disco(x,y+6,10,'#e8752a');for(const[a,b]of[[-11,-7],[-4,-13],[5,-13],[12,-7]])disco(x+a,y+b,4.5,'#e8752a')}},
      'Bosque de Baden':()=>{for(const x of [50,140]){linea('#c9ced6',12,[[x-20,82],[x+8,34]]);linea('#c9ced6',26,[[x-8,22],[x+26,42]])}},
      'Llanuras del Sarthe':()=>{varios(8,(x,y)=>estrella(x,y,6+rnd()*7,'#ffe27a'));disco(96,48,26,'#ffe27a');k.globalCompositeOperation='destination-out';disco(108,40,23,'#000000');k.globalCompositeOperation='source-over'},
      'Costa de Provenza':()=>varios(9,(x,y)=>{for(let a=0;a<6.2;a+=1.26){k.fillStyle='#b06ad9';k.beginPath();k.ellipse(x+Math.cos(a)*8,y+Math.sin(a)*8,9,5,a,0,7);k.fill()}disco(x,y,4,'#ffb000')})
    }[nombre]||(()=>varios(7,(x,y,i)=>forma(['#ff8a00','#ffd60a'][i%2],[[x,y-14],[x+11,y+10],[x-11,y+10]]))))();
  });
},1,1,2);
if(hoja){
  const zonas_=new Map();
  // altura del asfalto en (índice, distancia al centro): la misma recta de borde a borde que usa la pista
  const suelo_=(f,o)=>{const i=((Math.floor(f)%N)+N)%N,t=f-Math.floor(f),j=(i+1)%N;
    const en=(k,d)=>{const p=pts[k].clone().addScaledVector(lat[k],d);return new THREE.Vector3(p.x,altura(p.x,p.z,k),p.z)};
    const a=en(i,-8).lerp(en(i,8),(o+8)/16),b=en(j,-8).lerp(en(j,8),(o+8)/16),q=a.lerp(b,t);return[q.x,q.y+.012,q.z]};
  // coloca un dibujo: índice f, distancia al centro o, ancho y largo en metros
  const pinta=(nombre_,f,o,ancho,largo,{espejo=false,sube=0}={})=>{
    console.assert(Math.abs(o)+ancho/2<=7.45,'pintura fuera del asfalto',nombre_,o,ancho);
    const[u0,v0,u1,v1]=casillas[nombre_],p=pts[((Math.round(f)%N)+N)%N],k=Math.floor(p.x/200)+','+Math.floor(p.z/200);
    if(!zonas_.has(k))zonas_.set(k,calcas());const c=zonas_.get(k),fin=f+largo/paso;
    for(let a=f;a<fin-.001;){const b=Math.min(fin,Math.floor(a+1)); // se corta donde se corta el asfalto
      const va=v0+(v1-v0)*(a-f)/(fin-f),vb=v0+(v1-v0)*(b-f)/(fin-f),p_=(x,d)=>{const q=suelo_(x,d);q[1]+=sube;return q};
      c.pon(p_(a,o+ancho/2),p_(a,o-ancho/2),p_(b,o-ancho/2),p_(b,o+ancho/2),espejo?[u1,va,u0,vb]:[u0,va,u1,vb]);a=b}};
  const m=x=>x/paso,libre=(f,lista,d)=>lista.every(e=>Math.min((f-e+N)%N,(e-f+N)%N)>m(d));
  // parches y grietas
  for(let f=m(40);f<N-m(60);f+=m(28+rnd()*40)){const n=['parche0','parche1','grieta'][(rnd()*3)|0],w=2+rnd()*2.5;pinta(n,f,(rnd()-.5)*(14-w),w,3+rnd()*4,{espejo:rnd()<.5})}
  // curvas: el punto donde empieza cada giro
  const curvas=[];for(let i=0;i<N;i++){if(!(vc[i]<=vc[(i+N-1)%N]&&vc[i]<vc[(i+1)%N]&&vc[i]<80))continue;
    let e=i;for(let k=0;k<m(120)&&vc[(e+N-1)%N]<=vc[i]+2;k++)e=(e+N-1)%N;if(libre(e,curvas.map(c=>c.e),90))curvas.push({e,i})}
  curvas.sort((a,b)=>a.e-b.e).forEach(({e,i},n)=>{
    const izq=dir((i+6)%N).dot(lat[(i+N-6)%N])>0,j=e-m(45);
    if(libre(((j%N)+N)%N,[0],30)){pinta('flecha',j,izq?1.6:-1.6,2.2,4.5,{espejo:!izq,sube:.004});pinta('n'+(n%32+1),j+m(1),izq?-1:1,1.6,2.4,{sube:.004})}
  });
  fuertes.forEach(e=>{let antes=0;for(let k=1;k<=m(220);k++)antes=Math.max(antes,vc[(e+N-k)%N]);const duro=antes-vc[e]>25,largo=duro?38:24;
    pinta('frena'+(duro?1:0),e-m(largo),(rnd()-.5)*6,2.6,largo+4);if(duro)pinta('frena0',e-m(largo+6),(rnd()-.5)*8,2.4,largo)});
  // arranque en la salida y círculos al salir de algunas curvas lentas
  for(const o of [-3,3])pinta('frena1',-m(30),o,2.2,24);
  curvas.filter(c=>vc[c.i]<62).slice(0,3).forEach(c=>pinta('trompo',c.i+m(22),(rnd()<.5?-1:1)*3.2,6,6));
  // juntas y tapas en los circuitos de calle
  if(pista===4||nombre==='Costa de Provenza')for(let f=m(30);f<N-m(30);f+=m(55)){pinta('junta',f,0,14,.5);pinta('tapa',f+m(17),(rnd()-.5)*10,1.3,1.3)}
  // meta, bandera y logos en las rectas
  pinta('meta',-m(2.1),0,14.8,.9);pinta('meta',m(1.2),0,14.8,.9);pinta('bandera',-m(6),0,3.2,3);
  const logos=[];for(let i=Math.round(m(70));i<N-m(90)&&logos.length<5;i+=4){let recta=true;for(let k=-m(15);k<m(30);k+=3)if(vc[(i+Math.round(k)+N)%N]<80)recta=false;
    if(recta&&libre(i,logos,260)){pinta('logo'+(logos.length%4),i,0,10,7,{sube:.002});logos.push(i)}}
  // dibujos del público
  ['vamos','nombre0','corazon','nombre1','vamos','corazon'].forEach((n,k)=>{const w=n==='corazon'?2:4.6;pinta(n,m(120)+k*(N-m(200))/6,(k%2?1:-1)*4,w,n==='corazon'?2.6:3.4,{sube:.006})});
  // arte del mapa, en las orillas
  for(let f=m(55),k=0;f<N-m(70);f+=m(32+rnd()*26),k++)pinta('arte',f,(k%2?1:-1)*5.9,3,3.6,{espejo:rnd()<.5,sube:.008});
  const material=new THREE.MeshLambertMaterial({map:hoja,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  for(const c of zonas_.values()){const mall=c.crea(material);mall.renderOrder=-1;mall.userData.unida=true}
}

// ----- horizonte: una silueta distinta según el país, en una sola pieza -----
const tipo=real?{'Italia':'italia','Reino Unido':'inglaterra','Alemania':'alemania','Francia':'francia','Japón':'japon'}[real.pais]:['colinas','colinas','bosque','aerodromo','ciudad'][pista];
let semilla=77+pista;const al=()=>(semilla=(semilla*16807)%2147483647)/2147483647;
const silueta=lienzo(2048,256,(k,w,h)=>{
  k.clearRect(0,0,w,h);
  // una cresta que empata en las orillas
  const cresta=(color,base,alto,picos,suave)=>{const y=[];for(let n=0;n<picos;n++)y.push(h-base-al()*alto);y.push(y[0]);
    k.fillStyle=color;k.beginPath();k.moveTo(0,h);k.lineTo(0,y[0]);
    for(let n=1;n<=picos;n++){const x=n*w/picos;if(suave)k.quadraticCurveTo(x-w/picos/2,y[n-1]-alto*.25,x,y[n]);else k.lineTo(x,y[n])}
    k.lineTo(w,h);k.fill()};
  const rect=(x,y,a,b)=>k.fillRect(x,h-y-b,a,b),tri=(x,y,a,b)=>{k.beginPath();k.moveTo(x-a/2,h-y);k.lineTo(x,h-y-b);k.lineTo(x+a/2,h-y);k.fill()};
  const bola=(x,y,r)=>{k.beginPath();k.arc(x,h-y,r,0,7);k.fill()};
  const lejos='#ffffff',cerca='#b9c0c6';
  const P={japon:[120,110,11,false],alemania:[55,60,22,true],bosque:[60,55,20,true],italia:[55,80,14,true],inglaterra:[45,45,12,true],francia:[40,50,13,true],ciudad:[30,25,10,true],aerodromo:[30,30,9,true],colinas:[55,85,13,true]}[tipo];
  cresta(lejos,...P);
  cresta(cerca,28,26,26,true);k.fillStyle=cerca;
  const reparte=(n,f)=>{for(let i=0;i<n;i++)f((i+al()*.7)*w/n,i)};
  if(tipo==='italia'){reparte(70,x=>{k.beginPath();k.ellipse(x,h-52,5,22+al()*12,0,0,7);k.fill()});reparte(5,x=>{rect(x,30,16,70);tri(x+8,100,22,22)})}
  else if(tipo==='inglaterra'){reparte(80,x=>{rect(x-2,30,4,14);bola(x,50,9+al()*8)});reparte(4,x=>{rect(x,30,26,55);for(let j=0;j<3;j++)rect(x+j*10,85,6,8)})}
  else if(tipo==='alemania'||tipo==='bosque'){reparte(190,x=>tri(x,28,16+al()*8,30+al()*34));if(tipo==='alemania')reparte(3,x=>{rect(x,60,60,40);for(const d of [0,46]){rect(x+d,100,14,30);tri(x+d+7,130,20,24)}})}
  else if(tipo==='francia'){reparte(45,x=>bola(x,40,8+al()*7));reparte(5,x=>{rect(x,30,22,45);tri(x+11,75,14,55)});reparte(7,x=>{rect(x,40,5,70);k.save();k.translate(x+2,h-112);k.rotate(al()*2);for(let j=0;j<3;j++){k.fillRect(-2,-34,4,34);k.rotate(2.094)}k.restore()})}
  else if(tipo==='japon'){reparte(110,x=>tri(x,28,14,22+al()*18));reparte(4,x=>{for(let j=0;j<4;j++){rect(x-9+j,40+j*22,18-j*2,14);tri(x,54+j*22,44-j*7,11)}})}
  else if(tipo==='ciudad')reparte(120,x=>{const a=14+al()*22,b=40+al()*120;rect(x,20,a,b);if(al()<.3)rect(x+a/2-2,20+b,4,18)})
  else if(tipo==='aerodromo'){reparte(30,x=>bola(x,36,7+al()*6));reparte(6,x=>{rect(x,30,60,22);k.beginPath();k.arc(x+30,h-52,30,Math.PI,0);k.fill()});rect(w*.3,30,10,90);rect(w*.3-9,120,28,14)}
  else reparte(90,x=>tri(x,30,18,24+al()*26));
},1,1);
if(silueta){
  silueta.wrapT=THREE.ClampToEdgeWrapping;silueta.repeat.set(2,1);
  const material=new THREE.MeshBasicMaterial({map:silueta,alphaTest:.5,fog:false,side:THREE.BackSide});
  const anillo=new THREE.Mesh(new THREE.CylinderGeometry(680,680,190,64,1,true),material);
  anillo.position.y=76;anillo.userData.sinSombra=true;sierra.add(anillo);
  sierra.count=0; // los conos de antes ya no se dibujan
  const monte=new THREE.Color(TEMA.monte).multiplyScalar(.85);
  window.tinteHorizonte=()=>{
    const oscuro=S.fog.color.getHSL({h:0,s:0,l:0}).l<.25;
    material.color.copy(S.fog.color).lerp(monte,oscuro?.25:.7);
    window.tintaPiso?.color.set(oscuro?'#6f7890':'#ffffff');
    // montaña, nieve y mar no reciben luz: de noche toman el color del cielo, con un lado en sombra y la base en la niebla
    for(const o of sierra.children){const m=o.material;if(o===anillo||!m||m.fog!==false)continue;
      const g=o.geometry,p=g.attributes.position,dia=o.userData.dia||(o.userData.dia=m.color.clone());
      if(oscuro){
        g.computeBoundingBox();const{min,max}=g.boundingBox,nieve=dia.r+dia.g+dia.b>2.4,col=new Float32Array(p.count*3),c=new THREE.Color();
        for(let i=0;i<p.count;i++){const k=(p.getY(i)-min.y)/(max.y-min.y||1),lado=.72+.28*(p.getX(i)/(max.x||1)*.5+.5);
          c.copy(S.fog.color).lerp(dia,(nieve?.34:.04+.2*k)*lado).toArray(col,i*3)}
        g.setAttribute('color',new THREE.BufferAttribute(col,3));
      }
      m.color.copy(oscuro?new THREE.Color(1,1,1):dia);if(m.vertexColors!==oscuro){m.vertexColors=oscuro;m.needsUpdate=true}
    }
  };
  tinteHorizonte();
}
})();
