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
  for(const s of [-1,1])franja(s*10.94,s*12.7,.008,.008,azul,9,(k,A,B,p,q)=>media(k)&&fuera(k)===s&&separacion(q.x,q.z)>11&&k>46&&k<N-46);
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
  casilla('parche0',0,0,256,256,()=>{forma('#1d1f2430',[[30,26],[220,40],[232,214],[120,228],[38,208]]);linea('#14151928',5,[[30,26],[220,40],[232,214],[120,228],[38,208],[30,26]])});
  casilla('parche1',256,0,256,256,()=>{forma('#23252b2a',[[55,18],[196,22],[204,238],[48,230]]);linea('#14151922',4,[[55,18],[196,22],[204,238],[48,230],[55,18]])});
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
    else if(PAIS_==='Brasil'){k.fillStyle=a;k.fillRect(0,0,w,h);forma(b,[[w/2,10],[w-14,h/2],[w/2,h-10],[14,h/2]]);disco(w/2,h/2,h*.23,c)}
    else if(PAIS_==='Alemania'||PAIS_==='Austria'){[a,b,c].forEach((col,i)=>{k.fillStyle=col;k.fillRect(0,i*h/3,w,h/3+1)})}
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
    ({'Desierto de Sonora':()=>{for(let x=20;x<180;x+=52)linea('#ff8a00aa',11,[[x,22],[x+22,48],[x,74]])},
      'Barrancas del Cobre':()=>{for(let y=28;y<80;y+=20)linea('#c9773faa',7,[...Array(9)].map((_,i)=>[14+i*20,y+(i%2?8:-8)]))},
      'Bahía de Río':()=>{for(let y=22;y<90;y+=22)linea('#f4f6f8aa',8,[...Array(17)].map((_,i)=>[8+i*11,y+Math.sin(i*.9)*9]))},
      'Cumbres Alpinas':()=>varios(40,(x,y)=>disco(x,y,3+rnd()*6,'#f4f9ffc0')),
      'Fiordos de Noruega':()=>varios(30,(x,y)=>disco(x,y,3+rnd()*7,'#cfe9ffe0')),
      'Luces de Singapur':()=>{for(let y=22;y<90;y+=24)linea(y%48?'#ff4fd8cc':'#36e6ffcc',8,[[14,y],[90,y],[104,y-10],[178,y-10]])},
      'Arenas de Egipto':()=>{for(let x=30;x<190;x+=52)forma('#d9a441',[[x-22,76],[x,24],[x+22,76]])},
      'Ocho de Mie':()=>varios(28,(x,y,i)=>{k.fillStyle=['#ffb7d0','#ff86b2','#ffd9e6'][i%3];k.beginPath();k.ellipse(x,y,8,5,rnd()*3,0,7);k.fill()}),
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

// ----- horizonte: un paisaje pintado distinto según el país -----
const tipo=real?{'Italia':'italia','Reino Unido':'inglaterra','Alemania':'alemania','Francia':'francia','Japón':'japon','México':real&&real.relieve>9?'cobre':'sonora','Brasil':'brasil','Austria':'austria','Noruega':'austria','Singapur':'ciudad','Egipto':'egipto'}[real.pais]:['colinas','colinas','bosque','aerodromo','ciudad'][pista];
let semilla=77+pista;const al=()=>(semilla=(semilla*16807)%2147483647)/2147483647;
const amb=AMBIENTES[nombrePista()]||{};
const mezcla=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
const bajo='#'+cielo.material.uniforms.bajo.value.getHexString();
const Y=m=>512-(m+20)/260*512; // metros sobre el suelo -> fila de la imagen (de -20 a 240 m)
const poli=(k,p,col)=>{k.fillStyle=col;k.beginPath();p.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.fill()};
// montaña con lado en sombra y, si lleva, nieve con orilla quebrada
const montana=(k,x,an,m,roca,sombra,nieve,nsombra)=>{const base=Y(0),top=Y(m),h=base-top,izq=[],der=[];
  for(let i=1;i<6;i++){const f=i/6;izq.push([x-an*f+(al()-.5)*an*.12,top+h*f+(al()-.5)*h*.1]);der.push([x+an*f+(al()-.5)*an*.12,top+h*f+(al()-.5)*h*.1])}
  const cont=[[x-an,512],[x-an,base],...izq.slice().reverse(),[x,top],...der,[x+an,base],[x+an,512]];
  const arista=[[x,top],[x+an*.08,top+h*.25],[x-an*.04,top+h*.5],[x+an*.16,base],[x+an*.16,512]];
  k.save();poli(k,cont,roca);k.beginPath();cont.forEach((p,i)=>i?k.lineTo(...p):k.moveTo(...p));k.clip();
  const lado=[...arista,[x+an*1.3,512],[x+an*1.3,top-5]];poli(k,lado,sombra);
  if(nieve){const y=top+h*.34,z=[];for(let i=10;i>=0;i--)z.push([x-an*.6+an*.12*i,y+(i%2?h*.13:-h*.02)]);
    poli(k,[[x-an,top-5],[x+an,top-5],...z],nieve);k.clip();poli(k,lado,nsombra)}
  k.restore()};
const meseta=(k,x,an,m,luz,sombra,estrato)=>{const base=Y(0),top=Y(m),h=base-top;
  const cont=[[x-an,512],[x-an,base],[x-an*.82,top+h*.55],[x-an*.62,top+h*.5],[x-an*.55,top+4],[x-an*.3,top],[x+an*.1,top+5],[x+an*.5,top],[x+an*.6,top+h*.45],[x+an*.8,top+h*.52],[x+an,base],[x+an,512]];
  k.save();poli(k,cont,luz);k.beginPath();cont.forEach((p,i)=>i?k.lineTo(...p):k.moveTo(...p));k.clip();
  k.fillStyle=estrato;for(let j=1;j<6;j++)k.fillRect(x-an,top+h*j/6,an*2,h*.045);
  for(let j=0;j<5;j++){const gx=x-an*.5+j*an*.26;poli(k,[[gx,top-5],[gx+an*.09,top-5],[gx+an*.14,512],[gx+an*.02,512]],sombra)}
  poli(k,[[x+an*.25,top-5],[x+an,top-5],[x+an,512],[x+an*.45,512]],sombra);k.restore()};

function pintaPaisaje(k,W){
  const monte=amb.monte||TEMA.monte,mar=amb.mar?22:0; // el mar tapa hasta unos 22 m
  const lejos=mezcla(monte,bajo,.45),medio=mezcla(monte,bajo,.12),cerca=mezcla(monte,'#1e4430',.35);
  // se dibuja tres veces con los mismos números para que empate en las orillas
  const tres=f=>{const s=semilla;for(const d of[-W,0,W]){semilla=s;k.save();k.translate(d,0);f();k.restore()}};
  const reparte=(n,f)=>{for(let i=0;i<n;i++){const x=(i+al()*.7)*W/n;tres(()=>f(x,i))}};
  const loma=(base,alto,n,col,dientes)=>{const y=[...Array(n)].map((_,i)=>Y(base+mar+(dientes?(i%2?alto*(.55+al()*.45):al()*alto*.35):al()*alto)));y.push(y[0]);
    k.fillStyle=col;k.beginPath();k.moveTo(0,512);k.lineTo(0,y[0]);
    for(let i=1;i<=n;i++){const x=i*W/n;if(dientes)k.lineTo(x,y[i]);else k.bezierCurveTo(x-W/n*.6,y[i-1],x-W/n*.4,y[i],x,y[i])}
    k.lineTo(W,512);k.fill();
    return x=>{const p=((x%W)+W)%W/(W/n),i=Math.floor(p),t=p-i,u=dientes?t:t*t*(3-2*t);return y[i]+(y[i+1]-y[i])*u}};
  const pinos=(sup,n,min,max,col,luz)=>reparte(n,x=>{const h=min+al()*(max-min),y=sup(x)+6+al()*9;
    for(let j=0;j<3;j++){const b=y-h*j*.27,a=h*(.34-.07*j);poli(k,[[x-a,b],[x,b-h*.5],[x+a,b]],col);poli(k,[[x,b-h*.5],[x+a,b],[x,b]],luz)}});
  const arboles=(sup,n,r,col,luz)=>reparte(n,x=>{const a=r+al()*r*.7,y=sup(x)+2;k.fillStyle='#5b4636';k.fillRect(x-1.5,y-4,3,8);
    for(const[dx,dy,f,c]of[[0,-a,1,col],[-a*.25,-a*1.25,.55,luz]]){k.fillStyle=c;k.beginPath();k.arc(x+dx,y+dy,a*f,0,7);k.fill()}});
  const casa=(x,y,w,h,muro,techo)=>{k.fillStyle=muro;k.fillRect(x,y-h,w,h+8);poli(k,[[x-4,y-h],[x+w/2,y-h-w*.55],[x+w+4,y-h]],techo);k.fillStyle='#4a5568';k.fillRect(x+w*.2,y-h+4,4,5);k.fillRect(x+w*.65,y-h+4,4,5)};
  const torre=(x,y,w,h,muro,techo,punta)=>{k.fillStyle=muro;k.fillRect(x,y-h,w,h+8);poli(k,[[x-2,y-h],[x+w/2,y-h-punta],[x+w+2,y-h]],techo);k.fillStyle='#4a5568';k.fillRect(x+w/2-2,y-h+5,4,8)};
  const pueblos=(sup,n,casas,muro,techo,campanario)=>reparte(n,x=>{for(let j=0;j<casas;j++){const cx=x+j*30+al()*8;casa(cx,sup(cx)+9,18+al()*9,12+al()*7,muro,techo)}
    if(campanario)torre(x+casas*30+6,sup(x+casas*30)+9,12,38,muro,campanario,30)});
  const picos=(n,an,m,dm,c,s,nieve,ns)=>{for(let i=0;i<n;i++){const x=(i+al()*.7)*W/n,a=an*(.8+al()*.5),h=m+al()*dm+mar;tres(()=>montana(k,x,a,h,c,s,nieve,ns))}};
  const suelo=col=>loma(0,7,30,col);

  if(tipo==='austria'){
    picos(11,200,95,55,mezcla(lejos,'#ffffff',.2),lejos,'#f2f7ff','#d3e0f4');
    picos(8,250,100,105,medio,mezcla(medio,'#243b63',.3),'#ffffff','#c4d5ee');
    const n=nombrePista()==='Fiordos de Noruega'; // allí todo nevado
    const a=loma(22,30,22,n?'#c4d8e6':'#5f8a86');pinos(a,420,14,26,n?'#8aa6b8':'#4f7d74',n?'#e4eef5':'#416c67');
    const b=loma(6,20,26,n?'#e3eef5':'#4f8a52');pueblos(b,6,4,'#f4efe4','#a9473b','#3f5570');pinos(b,280,16,34,n?'#6f8fa3':'#2f6a43',n?'#f4f9fc':'#255738');suelo(n?'#e9f1f6':'#3f7d45');
  }else if(tipo==='japon'){ // el monte grande se pinta aparte
    picos(9,300,40,45,lejos,mezcla(lejos,'#2c4470',.2));
    const a=loma(16,30,24,medio);pinos(a,260,14,28,cerca,mezcla(cerca,'#000000',.15));
    const b=loma(5,16,26,mezcla(medio,'#4f8a52',.5));arboles(b,90,8,'#f4a9c4','#ffd3e2');
    reparte(4,x=>{const y=b(x)+8;for(let j=0;j<4;j++){k.fillStyle='#d9473f';k.fillRect(x-9+j,y-20-j*20,18-j*2,20);poli(k,[[x-26+j*4,y-18-j*20],[x,y-32-j*20],[x+26-j*4,y-18-j*20]],'#3b3f52')}k.fillStyle='#e0b43c';k.fillRect(x-1,y-108,3,18)});
    suelo(mezcla(medio,'#3f7d45',.6));
  }else if(tipo==='sonora'||tipo==='cobre'){
    const cobre=tipo==='cobre';
    loma(cobre?45:30,cobre?70:65,30,mezcla(monte,bajo,.5),true);
    for(let i=0;i<(cobre?13:9);i++){const x=(i+al()*.6)*W/(cobre?13:9),a=75+al()*105,h=(cobre?70:52)+al()*(cobre?80:55);tres(()=>meseta(k,x,a,h,mezcla(monte,'#ffb080',.2),'rgba(105,45,85,.35)','rgba(255,205,160,.25)'))}
    loma(14,cobre?34:26,44,mezcla(monte,'#3a2338',.2),true);
    for(let i=0;i<4;i++){const x=(i+.5+al()*.4)*W/4,a=60+al()*70,h=30+al()*38;tres(()=>meseta(k,x,a,h,monte,'rgba(80,30,60,.38)','rgba(255,190,130,.25)'))}
    const d=loma(6,14,18,cobre?'#a98a52':'#d69a5e');
    if(cobre){pinos(d,330,14,30,'#3d6b45','#2f5737');pueblos(d,3,3,'#e8d3b0','#8a4b3a')}
    else{const x0=W*.37;tres(()=>{const y=d(x0)+8;k.fillStyle='#f6e2c4';for(const dx of[0,62]){k.fillRect(x0+dx,y-58,22,62);k.beginPath();k.arc(x0+dx+11,y-58,11,Math.PI,0);k.fill()}
        k.fillRect(x0+20,y-40,44,44);poli(k,[[x0+20,y-40],[x0+42,y-58],[x0+64,y-40]],'#f6e2c4');k.fillStyle='#8a4b3a';k.fillRect(x0+35,y-22,14,26)});
      k.lineCap='round';k.lineJoin='round';
      reparte(60,x=>{const y=d(x)+12,h=22+al()*34,g=h*.14;k.strokeStyle='#56704a';k.lineWidth=g;k.beginPath();k.moveTo(x,y);k.lineTo(x,y-h);k.stroke();k.lineWidth=g*.7;
        k.beginPath();k.moveTo(x,y-h*.4);k.lineTo(x-h*.24,y-h*.4);k.lineTo(x-h*.24,y-h*.72);k.moveTo(x,y-h*.55);k.lineTo(x+h*.24,y-h*.55);k.lineTo(x+h*.24,y-h*.84);k.stroke()})}
    suelo(cobre?'#8f7445':'#c9854f');
  }else if(tipo==='egipto'){ // dunas y pirámides lejanas
    loma(22,34,14,mezcla(monte,bajo,.45));
    for(const[fx,h]of[[.08,96],[.13,70],[.17,52],[.55,84],[.6,58],[.83,66]])tres(()=>{const x=W*fx,a=h*1.25,y=Y(h),b=Y(0);poli(k,[[x-a,b+20],[x,y],[x+a,b+20]],mezcla('#e0b066',bajo,.2));poli(k,[[x,y],[x+a,b+20],[x+a*.25,b+20]],mezcla('#a8783f',bajo,.2))});
    loma(8,20,22,'#dbae6c');suelo('#e3bd7c');
  }else if(tipo==='brasil'){
    picos(9,240,45,45,lejos,mezcla(lejos,'#2c5470',.2));
    reparte(6,x=>{const a=45+al()*40,h=Y(mar+55+al()*70),base=Y(mar);k.save();k.beginPath();k.moveTo(x-a*1.3,512);k.lineTo(x-a*1.3,base);
      k.bezierCurveTo(x-a*.8,h-10,x+a*.5,h-20,x+a*.8,h+(base-h)*.5);k.quadraticCurveTo(x+a,base,x+a*1.5,base);k.lineTo(x+a*1.5,512);k.fillStyle=medio;k.fill();k.clip();
      k.fillStyle=mezcla(medio,'#16324a',.25);k.fillRect(x+a*.15,0,a*2,512);k.restore()});
    reparte(14,x=>{for(let j=0;j<3;j++){const w=14+al()*9,h=20+al()*38,cx=x+j*24,y=Y(mar)+6;k.fillStyle=['#f4efe4','#ffd9a8','#cfe4f2'][j];k.fillRect(cx,y-h,w,h);
      k.fillStyle='#5b7288';for(let f=6;f<h-5;f+=9)k.fillRect(cx+3,y-h+f,w-6,3)}});
    const b=loma(2,12,30,mezcla(cerca,'#3f9a58',.5));arboles(b,200,7,'#2f8a3a','#4fae4a');
  }else if(tipo==='ciudad'){
    for(const[n,base,alto,col]of[[90,45,120,lejos],[75,20,95,medio],[55,8,60,cerca]])reparte(n,x=>{const a=26+al()*34,h=base+al()*alto,y=Y(h);
      k.fillStyle=col;k.fillRect(x,y,a,512-y);k.fillStyle='rgba(0,0,30,.18)';k.fillRect(x+a*.65,y,a*.35,512-y);
      if(al()<.3){k.fillStyle=col;k.fillRect(x+a/2-2,y-22,4,24)}
      k.fillStyle='rgba(255,240,190,.55)';for(let f=y+7;f<Y(4);f+=11)for(let c=4;c<a-6;c+=9)if(al()<.5)k.fillRect(x+c,f,4,5)});
    suelo(mezcla(cerca,'#202838',.3));
  }else{
    const P={alemania:[[9,260,55,55],[16,44,24],[10,26,24]],bosque:[[9,270,55,55],[18,44,22],[8,26,24]],italia:[[10,260,70,75],[18,30,28],[5,20,22]],
      inglaterra:[[0],[20,32,26],[5,20,22]],francia:[[7,280,40,45],[20,24,24],[5,16,18]],aerodromo:[[6,320,30,30],[24,22,18],[4,10,10]],colinas:[[9,290,45,65],[18,30,30],[6,20,22]]}[tipo];
    if(P[0][0])picos(...P[0],lejos,mezcla(lejos,'#2c4470',.18),tipo==='italia'?'#f4f8ff':null,'#d8e3f5');
    else loma(30,35,16,lejos);
    const a=loma(P[1][1],P[1][2],P[1][0],medio);
    if(tipo==='alemania'||tipo==='bosque')pinos(a,300,14,28,mezcla(medio,'#1e4430',.3),mezcla(medio,'#102a20',.4));
    else arboles(a,110,6,mezcla(medio,'#2f6a43',.35),mezcla(medio,'#ffffff',.12));
    const b=loma(P[2][1],P[2][2],24,mezcla(medio,'#6fa84a',.45));
    if(tipo==='alemania'){pinos(b,230,16,34,cerca,mezcla(cerca,'#000000',.18));if(nombrePista()!=='Montes de Eifel')reparte(1,x=>{let y=0;for(let dx=-14;dx<=74;dx+=4)y=Math.max(y,b(x+dx));y+=4; // encima de los pinos para que no lo atraviesen
        k.fillStyle='#d8cdbb';k.fillRect(x,y-44,60,52);for(let j=0;j<5;j++)k.fillRect(x+j*13,y-52,8,9);
        for(const d of[-12,56])torre(x+d,y,16,72,'#cabda9','#8a3f3a',30);
        for(let j=0;j<11;j++){const px=x-18+j*9.6,h=j%2?13:19;poli(k,[[px-8,y+12],[px,y+10-h],[px+8,y+12]],mezcla(cerca,'#000000',j%3?.08:.18))}})}
    else if(tipo==='bosque'){pueblos(b,3,3,'#efe6d6','#7a4a3a');pinos(b,340,18,38,cerca,mezcla(cerca,'#000000',.18));}
    else if(tipo==='italia'){pueblos(b,6,5,'#f2d9ae','#c1613c','#a9503f');reparte(80,x=>{const y=b(x)+10,h=18+al()*14;k.fillStyle='#2f5c3a';k.beginPath();k.ellipse(x,y-h,5,h,0,0,7);k.fill()})}
    else if(tipo==='inglaterra'){arboles(b,110,10,cerca,mezcla(cerca,'#ffffff',.14));pueblos(b,5,4,'#c98a6a','#5a4a52','#8d8478')}
    else if(tipo==='francia'){arboles(b,60,9,cerca,mezcla(cerca,'#ffffff',.14));pueblos(b,4,3,'#f0e2c8','#8a5a6a','#6a5a7a');
      reparte(8,x=>{const y=b(x);k.fillStyle='#eef2f6';k.fillRect(x,y-70,4,76);k.save();k.translate(x+2,y-70);k.rotate(al()*2);for(let j=0;j<3;j++){poli(k,[[-2,0],[2,0],[0,-36]],'#ffffff');k.rotate(2.094)}k.restore()})}
    else if(tipo==='aerodromo'){arboles(b,70,7,cerca,mezcla(cerca,'#ffffff',.14));
      reparte(6,x=>{const y=b(x)+8;k.fillStyle='#aab4c2';k.fillRect(x,y-26,66,32);k.beginPath();k.arc(x+33,y-26,33,Math.PI,0);k.fill();k.fillStyle='#5b6676';k.fillRect(x+16,y-24,34,30)});
      const tx=W*.3;tres(()=>{const y=b(tx)+8;k.fillStyle='#d8d2c6';k.fillRect(tx,y-96,12,102);k.fillStyle='#3f5570';k.fillRect(tx-9,y-118,30,22)})}
    else{pueblos(b,4,3,'#f4efe4','#a9473b','#3f5570');arboles(b,120,9,cerca,mezcla(cerca,'#ffffff',.14))}
    suelo(mezcla(medio,'#4f8a3f',.65));
  }
}

const bruma={value:new THREE.Color(bajo)},cuanta={value:.08};
function telon(textura,radio,inicio,arco){
  if(!textura)return null;
  textura.wrapT=THREE.ClampToEdgeWrapping;
  const material=new THREE.MeshBasicMaterial({map:textura,alphaTest:.5,fog:false,side:THREE.BackSide});
  material.onBeforeCompile=s=>{s.uniforms.bruma=bruma;s.uniforms.cuanta=cuanta;
    s.fragmentShader='uniform vec3 bruma;uniform float cuanta;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,bruma,cuanta);')};
  const m=new THREE.Mesh(new THREE.CylinderGeometry(radio,radio,260,arco<6?24:64,1,true,inicio,arco),material);
  m.position.y=110;m.userData.sinSombra=m.userData.pintado=true;sierra.add(m);return material;
}
const paisaje=lienzo(4096,512,(k,w)=>{k.clearRect(0,0,w,512);pintaPaisaje(k,w)},2,1);
if(paisaje){
  const telones=[telon(paisaje,680,0,Math.PI*2)];
  if(amb.nevado){ // monte nevado: uno solo, frente a la salida
    const d=dir(0),a=Math.atan2(d.x*600+d.z*170,d.z*600-d.x*170),arco=.95;
    telones.push(telon(lienzo(1024,512,(k,w)=>{k.clearRect(0,0,w,512);
      const falda=(x,y)=>{k.beginPath();k.moveTo(0,512);k.lineTo(0,Y(0));k.quadraticCurveTo(w*.3,Y(55),w*.44,y);k.lineTo(w*.48,y+7);k.lineTo(w*.52,y-3);k.lineTo(w*.56,y);k.quadraticCurveTo(w*.7,Y(55),w,Y(0));k.lineTo(w,512)};
      k.save();falda(0,Y(214));k.fillStyle=mezcla('#5f789f',bajo,.2);k.fill();k.clip();
      k.fillStyle='rgba(20,40,80,.22)';k.fillRect(w*.53,0,w,512);
      poli(k,[[0,0],[w,0],...[...Array(13)].map((_,i)=>[w*(.72-i*.037),Y(i%2?136:166)])],'#ffffff');k.restore()}),660,a-arco/2,arco));
  }
  sierra.count=0; // los conos de antes ya no se dibujan
  window.tinteHorizonte=clima=>{
    const oscuro=S.fog.color.getHSL({h:0,s:0,l:0}).l<.25;
    bruma.value.copy(S.fog.color);cuanta.value=oscuro?.7:{nublado:.25,lluvia:.45,tormenta:.55,niebla:.82}[clima]||.08;
    for(const m of telones)if(m)m.color.set('#ffffff').lerp(S.fog.color,oscuro?0:.15); // el atardecer tiñe el paisaje
    window.tintaPiso?.color.set(oscuro?'#6f7890':'#ffffff');
    // el mar no recibe luz: de noche toma el color del cielo, con un lado en sombra y la base en la niebla
    for(const o of sierra.children){const m=o.material;if(o.userData.pintado||!m||m.fog!==false)continue;
      const g=o.geometry,p=g.attributes.position,dia=o.userData.dia||(o.userData.dia=m.color.clone());
      if(oscuro){
        g.computeBoundingBox();const{min,max}=g.boundingBox,col=new Float32Array(p.count*3),c=new THREE.Color();
        for(let i=0;i<p.count;i++){const k=(p.getY(i)-min.y)/(max.y-min.y||1),lado=.72+.28*(p.getX(i)/(max.x||1)*.5+.5);
          c.copy(S.fog.color).lerp(dia,(.04+.2*k)*lado).toArray(col,i*3)}
        g.setAttribute('color',new THREE.BufferAttribute(col,3));
      }
      m.color.copy(oscuro?new THREE.Color(1,1,1):dia);if(m.vertexColors!==oscuro){m.vertexColors=oscuro;m.needsUpdate=true}
    }
  };
  tinteHorizonte();
}
})();
