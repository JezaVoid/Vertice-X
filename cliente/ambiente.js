// Identidad de cada circuito internacional: cielo, colores, relieve del suelo, puente y monumentos.
const AMBIENTES={
 'Parque de Lombardía':{icono:'peralte',pasto:['#4f9238','#468532'],arboles:[.2,.65,.15],cuantos:2600,monte:'#7f9bb0',cielo:['#cfe3f2','#2f74c8',.55],bandera:['#008c45','#f4f5f0','#cd212a'],
   cosas:[['peralte',2],['villa',3],['tifosi',6]]},
 'Colinas de Emilia':{icono:'campanario',pasto:['#6fa83c','#639a35'],arboles:[.05,.45,.5],cuantos:1900,monte:'#7fa06a',cielo:['#f6e3c4','#4d8ad0',.56],bandera:['#008c45','#f4f5f0','#cd212a'],
   cosas:[['villa',10],['campanario',3]]},
 'Llanos de Northampton':{icono:'ala',pasto:['#5d9a4a','#538d42'],arboles:[.05,.93,.02],cuantos:800,monte:'#8ea7a0',cielo:['#d3dbe2','#7391b4',.34],bandera:['#012169','#ffffff','#c8102e'],
   cosas:[['ala',2],['seto',60],['carpa',8]]},
 'Colinas de Kent':{icono:'bus',pasto:['#4c8a35','#44802f'],arboles:[.25,.75,0],cuantos:2600,monte:'#5f8a63',cielo:['#d9e2e6','#6b93bd',.38],bandera:['#012169','#ffffff','#c8102e'],
   cosas:[['bus',3],['cabina',8],['carpa',5],['seto',30]]},
 'Montes de Eifel':{icono:'castillo',pasto:['#3f7a3a','#386f34'],arboles:[.92,.08,0],cuantos:2600,monte:'#46705c',cielo:['#c4cfd6','#56789c',.36],bandera:['#111111','#dd0000','#ffce00'],
   cosas:[['roca',14]],niebla:[90,520]},
 'Bosque de Baden':{icono:'torre',pasto:['#5f9c42','#568f3b'],arboles:[.7,.3,0],cuantos:2000,monte:'#6b8a86',cielo:['#d5e6f5','#3f7fc4',.48],bandera:['#111111','#dd0000','#ffce00'],
   cosas:[['estadio',10],['torre',3]]},
 'Llanuras del Sarthe':{icono:'noria',pasto:['#739a3f','#688c38'],arboles:[.25,.7,.05],cuantos:1500,monte:'#8d7f8f',cielo:['#ffc98a','#3b4f8f',.5],bandera:['#0055a4','#ffffff','#ef4135'],luz:['#ffd09a',.75],
   cosas:[['noria',2],['arco',2],['carpa',20]]},
 'Costa de Provenza':{icono:'villa',pasto:['#b9a96e','#ad9d63'],arboles:[0,.2,.8],cuantos:550,monte:'#b3a08c',cielo:['#d8f0fb','#1673d1',.68],bandera:['#0055a4','#ffffff','#ef4135'],escapes:true,
   cosas:[['pino',70],['carpa',10],['villa',4]],mar:true},
 'Ocho de Mie':{icono:'noria',pasto:['#5b9b46','#518d3e'],arboles:[.3,.7,0],cuantos:1500,monte:'#6f8f9c',cielo:['#e4eefa','#4b86d4',.5],bandera:['#ffffff','#bc002d','#ffffff'],
   verdes:[['#1f5b3c','#276845','#2f7450'],['#f4a9c4','#ee8fb3','#5da03c'],['#2d6b3a','#3d7d3f','#57883b']],cosas:[['noria',3],['torii',4],['pagoda',3]]},
 'Faldas del Fuji':{icono:'pagoda',pasto:['#639945','#598c3d'],arboles:[.6,.4,0],cuantos:1400,monte:'#7188a0',cielo:['#dcebfa','#3a78cc',.6],bandera:['#ffffff','#bc002d','#ffffff'],
   verdes:[['#1f5b3c','#276845','#2f7450'],['#f4a9c4','#5da03c','#77ad3f'],['#2d6b3a','#3d7d3f','#57883b']],cosas:[['torii',3],['pagoda',2],['torre',2]],nevado:true},
 'Desierto de Sonora':{icono:'meseta',pasto:['#d6ac72','#cda268'],arboles:[0,.3,.7],cuantos:1600,monte:'#b0664a',cielo:['#ffa75c','#5b5a9e',.25],bandera:['#006847','#ffffff','#ce1126'],luz:['#ffbe85',.8],especie:'sahuaro',
   cosas:[['meseta',5],['roca',18],['carpa',6]]},
 'Barrancas del Cobre':{icono:'colgante',pasto:['#a98a52','#9d7f4a'],arboles:[.85,.15,0],cuantos:700,monte:'#9a5a3c',cielo:['#f3ddc0','#3d7ac2',.4],bandera:['#006847','#ffffff','#ce1126'],
   cosas:[['meseta',5],['roca',8],['colgante',1],['cabana',2]]},
 'Bahía de Río':{icono:'morro',pasto:['#4fa344','#47973d'],arboles:[.05,.9,.05],cuantos:2200,monte:'#3f7d52',cielo:['#d5f3f6','#1f86d6',.5],bandera:['#009c3b','#ffdf00','#002776'],especie:'palmera',mar:true,
   cosas:[['morro',2],['playa',10],['carpa',8],['villa',8]]},
 'Cumbres Alpinas':{icono:'cabana',pasto:['#66a352','#5c974a'],arboles:[.92,.08,0],cuantos:2000,monte:'#6f87a3',cielo:['#e3f0fb','#3a7fd0',.45],bandera:['#ed2939','#ffffff','#ed2939'],picos:true,
   cosas:[['cabana',14],['roca',16],['campanario',2]]}};
const nombrePista=()=>(CIRCUITOS[pista-5]||{}).nombre;
function temaDe(){return{edificios:0,...AMBIENTES[nombrePista()]}}

// monumentos: cada uno se arma en un grupo; [constructor, distancia a la pista, radio que ocupa]
const COSAS={
 villa:[g=>{box(8,5,6,['#e8c39a','#d98e5f','#f0dcb4'][(azar()*3)|0],0,2.5,0,g);const t=malla(new THREE.ConeGeometry(6,2.6,4),mat('#b5452f'),0,6.3,0,g);t.rotation.y=Math.PI/4;t.scale.z=.75;
   for(const x of [-2.4,0,2.4])box(1,1.4,.1,'#3b4a63',x,3,3.05,g)},30,9],
 campanario:[g=>{box(4,16,4,'#d9a06b',0,8,0,g);box(4.6,.5,4.6,'#f0dcb4',0,13,0,g);box(1.4,2,4.1,'#3b2f2a',0,14.6,0,g);box(4.1,2,1.4,'#3b2f2a',0,14.6,0,g);malla(new THREE.ConeGeometry(3.4,4,4),mat('#b5452f'),0,18,0,g).rotation.y=Math.PI/4},34,6],
 peralte:[g=>{for(let k=-6;k<=6;k++){const a=k*.11,p=box(5,.5,9,'#9a9488',Math.sin(a)*42,3.4,Math.cos(a)*42-42,g);p.rotation.order='YXZ';p.rotation.set(.62,a,0);box(.8,3.4,.8,'#77726a',Math.sin(a)*40,1.7,Math.cos(a)*40-42,g)}},45,26],
 tifosi:[g=>{for(let k=0;k<5;k++){const x=k*2.4-5;box(.12,5,.12,'#d8d8d8',x,2.5,0,g);box(1.7,1.1,.06,k%2?'#d92b23':'#ffd60a',x+.9,4.4,0,g)}},17,7],
 ala:[g=>{box(46,7,9,'#e9eef4',0,3.5,0,g);box(46.1,2,9.1,'#26364f',0,4,0,g);for(let k=-5;k<=5;k++){const p=box(4.6,.45,13,'#f7f9fb',k*4.4,9+Math.sin(k*.75)*1.5,1,g);p.rotation.z=Math.cos(k*.75)*.25}},33,26],
 seto:[g=>{box(9,1.3,1.6,'#2f6b2b',0,.65,0,g)},19,5],
 carpa:[g=>{const c=['#f4f4f4','#e1261c','#1d4ed8','#ffc400'][(azar()*4)|0];for(const x of [-2,2])for(const z of [-2,2])box(.15,2.4,.15,'#9aa0a8',x,1.2,z,g);malla(new THREE.ConeGeometry(3.4,1.8,4),mat(c),0,3.3,0,g).rotation.y=Math.PI/4},21,5],
 cabina:[g=>{box(1.4,3,1.4,'#c8102e',0,1.5,0,g);box(1.6,.35,1.6,'#c8102e',0,3.2,0,g);box(1,2,1.45,'#bcd6e8',0,1.6,0,g)},16,3],
 // colina de cima plana (antes terminaba en punta y el castillo flotaba), roca en la base y torres sin las caras que no se ven
 castillo:[g=>{const sinTapas=(a,b,h,c,x,y,z)=>malla(new THREE.CylinderGeometry(a,b,h,7,1,true),mat(c),x,y,z,g);
   sinTapas(13,32,26,'#3c6b3f',0,7,0);sinTapas(12.4,14,3,'#7d7a72',0,20.6,0);malla(new THREE.CircleGeometry(12.5,7).rotateX(-Math.PI/2),mat('#8b877e'),0,22,0,g);
   const piedra='#d8cdbb',sombra='#c4b59f',techo='#9c3f38',oscuro='#3a2c28';
   const hueco=(w,h,x,y,z)=>malla(new THREE.PlaneGeometry(w,h),mat(oscuro),x,y,z,g);
   for(const z of[-7,7]){box(16,6,1.2,piedra,0,25,z,g);for(let k=-2;k<=2;k++)box(1.5,1.3,1.3,piedra,k*2.8,28.6,z,g)} // murallas con almenas
   for(const x of[-8,8]){box(1.2,6,14,sombra,x,25,0,g);for(const z of[-3,0,3])box(1.3,1.3,1.5,sombra,x,28.6,z,g)}
   for(const[x,z]of[[-8,7],[8,7],[-8,-7],[8,-7]]){const h=z>0?11:13;sinTapas(2.2,2.5,h,piedra,x,22+h/2,z);malla(new THREE.ConeGeometry(3.1,6,7,1,true),mat(techo),x,25+h,z,g);if(z>0)hueco(.9,1.8,x,29,z+2.4)}
   box(7,15,6,sombra,0,29.5,-2,g);const t=malla(new THREE.ConeGeometry(5.6,7,4,1,true),mat(techo),0,40.5,-2,g);t.rotation.y=Math.PI/4; // torre del homenaje
   for(const x of[-1.7,1.7])for(const y of[31,34.5])hueco(1.1,1.9,x,y,1.05);
   hueco(3.4,3.6,0,23.8,7.65);malla(new THREE.CircleGeometry(1.7,6,0,Math.PI),mat(oscuro),0,25.6,7.65,g); // puerta en arco
   for(const x of[-4.6,4.6])malla(new THREE.PlaneGeometry(1.6,3.4),mat(techo),x,25.4,7.65,g); // estandartes
   box(.25,5,.25,oscuro,0,46,-2,g);box(3.2,1.8,.15,'#ffce00',1.6,47.4,-2,g)},70,32],
 roca:[g=>{const r=malla(new THREE.DodecahedronGeometry(3+azar()*3,0),mat('#7d7f80'),0,1.5,0,g);r.scale.y=1.5;r.rotation.y=azar()*3},24,7],
 estadio:[g=>{for(let f=0;f<7;f++)box(24,1+f*1.1,2,f%2?'#c9ced6':'#d92b23',0,(1+f*1.1)/2,-f*2,g);box(25,.35,8,'#eef1f4',0,12,-11,g);for(const x of [-12,12])box(.6,12,.6,'#39414f',x,6,-14,g);
   for(let k=0;k<60;k++){const f=(azar()*7)|0;box(.5,.8,.4,['#ffffff','#1d4ed8','#ffd60a','#06a77d'][(azar()*4)|0],azar()*23-11.5,1.4+f*1.1,-f*2,g)}},30,15],
 torre:[g=>{box(6,24,6,'#8fb3cc',0,12,0,g);for(let y=4;y<24;y+=4)box(6.2,.3,6.2,'#f2f4f6',0,y,0,g);box(10,3,8,'#26364f',0,25.5,0,g);box(.2,6,.2,'#c8261f',0,30,0,g)},32,9],
 noria:[g=>{const R0=15,rueda=new THREE.Group();rueda.position.y=R0+3;g.add(rueda);malla(new THREE.TorusGeometry(R0,.35,6,40),mat('#e8ecf2'),0,0,0,rueda);
   for(let k=0;k<12;k++){const a=k*Math.PI/6;box(.18,R0*2,.18,'#aab2be',0,0,0,rueda).rotation.z=a;box(2,2,1.6,['#e1261c','#ffc400','#1d4ed8','#06a77d'][k%4],Math.cos(a)*R0,Math.sin(a)*R0,0,rueda)}
   for(const x of [-7,7]){box(.8,R0+5,.8,'#59616e',x/2,(R0+3)/2,0,g).rotation.z=x>0?.34:-.34}},48,17],
 pino:[g=>{const h=5+azar()*3;box(.4,h,.4,'#7a5638',0,h/2,0,g);const c=malla(new THREE.SphereGeometry(3,7,5),mat('#4d7a3a'),0,h+.4,0,g);c.scale.y=.34},18,4],
 torii:[g=>{for(const x of [-4,4])box(.8,8,.8,'#d5321f',x,4,0,g);box(11.5,.8,1.1,'#d5321f',0,8.2,0,g);box(12.4,.4,1.3,'#1d1d1f',0,8.8,0,g);box(9,.5,.7,'#d5321f',0,6.4,0,g)},20,7],
 pagoda:[g=>{for(let k=0;k<4;k++){const w=8-k*1.4;box(w*.65,2.4,w*.65,'#e9dfcb',0,1.2+k*3.4,0,g);const t=malla(new THREE.ConeGeometry(w*.8,1.3,4),mat('#2e3f55'),0,3+k*3.4,0,g);t.rotation.y=Math.PI/4}box(.2,3,.2,'#c9a227',0,15.5,0,g)},34,8],
 bus:[g=>{box(11,4.6,3,'#c8102e',0,3,0,g);for(const y of [2.5,4.3])box(10,1,3.05,'#bcd6e8',0,y,0,g);box(11.2,.3,3.1,'#f4f4f4',0,3.45,0,g);for(const x of [-3.8,3.8])box(1.5,1.5,3.3,'#17181b',x,.75,0,g)},19,7],
 meseta:[g=>{const r=9+azar()*6,h=9+azar()*8;[[r*1.25,h*.4,'#a85a3a'],[r,h*.4,'#c0714a'],[r*.82,h*.2,'#d98e5f']].reduce((y,[w,a,c])=>{malla(new THREE.CylinderGeometry(w*.9,w,a,7),mat(c),0,y+a/2,0,g);return y+a},0)},52,19],
 colgante:[g=>{for(const x of [-24,24]){malla(new THREE.CylinderGeometry(8,11,22,7),mat('#a85a3a'),x,11,0,g);box(1,6,1,'#5a3b28',x*.7,25,0,g)}
   for(let k=-8;k<=8;k++){const y=22-(1-(k/8)**2)*3;box(2,.35,3.4,'#8a5a34',k*2,y,0,g);for(const z of [-1.6,1.6])box(.15,1.3,.15,'#5a3b28',k*2,y+.7,z,g)}},60,33],
 cabana:[g=>{box(7,3,6,'#8a5a34',0,1.5,0,g);box(7.2,1.6,6.2,'#f0e4cc',0,3.8,0,g);const t=malla(new THREE.ConeGeometry(6,3.2,4),mat('#6b2f22'),0,6.2,0,g);t.rotation.y=Math.PI/4;for(const x of [-2,2])box(1,1,.1,'#3b4a63',x,1.8,3.05,g)},26,8],
 morro:[g=>{for(const[x,w,h,c]of[[0,13,34,'#6f7f72'],[20,12,17,'#4d7a52']]){const m=malla(new THREE.SphereGeometry(1,10,8),mat(c),x,h*.25,0,g);m.scale.set(w,h*.8,w)}box(3,2,2,'#e1261c',8,23,0,g);const c=box(26,.15,.15,'#3b3f47',10,25,0,g);c.rotation.z=-.45},75,34],
 playa:[g=>{const a=malla(new THREE.SphereGeometry(9,12,6),mat('#ecd9a2'),0,0,0,g);a.scale.y=.13;for(const[x,z,c]of[[-4,1,'#e1261c'],[1,-3,'#1d4ed8'],[4,3,'#ffc400']]){box(.15,3,.15,'#f4f4f4',x,1.8,z,g);malla(new THREE.ConeGeometry(2,1,8),mat(c),x,3.6,z,g)}},24,10],
 arco:[null,0,0]};
function lugar(dist,radioC,desde){
  for(let t=0;t<120;t++){const i=(desde+t*37)%N,s=t%2?1:-1,o=dist+radioC*.3+(t/3|0),x=pts[i].x+lat[i].x*s*o,z=pts[i].z+lat[i].z*s*o;
    if(separacion(x,z)<Math.max(14.5+radioC*.55,dist*.9)||puente(i)>.5||zonas.some(q=>(q.x-x)**2+(q.z-z)**2<(radioC+5)**2))continue;return{x,z,i}}
  return null;
}
// anillo extra reservado alrededor de una colina ancha
const cercaLibre=l=>{for(let a=0;a<12;a++)zonas.push({x:l.x+Math.cos(a*.524)*28,y:0,z:l.z+Math.sin(a*.524)*28})};
function ambientar(){
  const A=AMBIENTES[nombrePista()];if(!A)return;
  // cielo, niebla y luz
  const[bajo,alto,nube]=A.cielo,u=cielo.material.uniforms;u.bajo.value.set(bajo);u.alto.value.set(alto);u.nube.value=nube;
  S.background.set(bajo);S.fog.color.set(bajo);if(A.niebla){S.fog.near=A.niebla[0];S.fog.far=A.niebla[1]}
  if(A.luz){sol.color.set(A.luz[0]);sol.intensity=A.luz[1]}
  // suelo con lomas
  if(CIRCUITOS[pista-5].relieve){
    const b=new THREE.Box3().setFromPoints(pts),c=b.getCenter(new THREE.Vector3()),w=b.max.x-b.min.x+1700,h=b.max.z-b.min.z+1700;
    // cuadros más grandes donde las lomas son bajas: menos triángulos sin que el suelo asome sobre el asfalto
    const paso=CIRCUITOS[pista-5].relieve>9?17:22,cx=Math.ceil(w/paso),cz=Math.ceil(h/paso);
    let g=new THREE.PlaneGeometry(w,h,cx,cz);g.rotateX(-Math.PI/2);const p=g.attributes.position;
    for(let n=0;n<p.count;n++)p.setY(n,relieve(p.getX(n)+c.x,p.getZ(n)+c.z)-.1);g.computeVertexNormals();
    const bloques=enBloques(g,cx,cz,24,(x,z)=>separacion(x+c.x,z+c.z)>30);g.dispose();g=bloques[0];
    for(const b of bloques.slice(1)){const m=new THREE.Mesh(b,suelo.material);m.userData.sinSombra=true;suelo.add(m)}
    suelo.geometry=g;suelo.position.set(c.x,0,c.z);if(suelo.material.map)suelo.material.map.repeat.set(w/20,h/20);
  }
  // puente: losa, barandales, terraplén y pilares
  if(S3.cruce>=0){
    const alto=k=>puente(k)>.3,cemento=mat('#9aa1ab'),xc=pts[S3.cruce];
    franja(-10.5,10.5,-.45,-.45,cemento,10,alto);
    for(const s of [-1,1]){franja(s*10.5,s*10.5,-.45,.9,mat('#d5321f'),10,alto);
      franja(s*10.4,s*10.4,k=>-puente(k)-.1,-.45,mat('#8a8f96'),10,(k,A0,B0,p)=>alto(k)&&Math.hypot(p.x-xc.x,p.z-xc.z)>24)}
    for(const d of [-9,9])for(const s of [-1,1]){const i=(S3.cruce+d+N)%N,p=pts[i].clone().addScaledVector(lat[i],s*10);if(separacion(p.x,p.z)<9||Math.hypot(p.x-xc.x,p.z-xc.z)<13)continue;box(1.2,7.4,1.2,'#7d838d',p.x,relieve(p.x,p.z)+3.4,p.z,S)}
  }
  // carril de boxes junto a los garajes
  const boxes=(k)=>k<44||k>N-44;
  franja(-17.8,-14,.012,.012,mat('#5a5f69'),10,boxes);franja(-14.4,-14.1,.02,.02,mat('#f2f4f3'),10,boxes);
  // escapes pintados
  if(A.escapes){const t=pintado(lienzo(64,16,(k,w,h)=>{k.fillStyle='#1f5fbf';k.fillRect(0,0,w,h);k.fillStyle='#d8372c';k.fillRect(w/2,0,w/2,h)}),'#1f5fbf');
    for(const s of [-1,1])franja(s*9.5,s*13,.008,.008,t,14,(k,a,b,p,q)=>!boxes(k)&&separacion(q.x,q.z)>12)}
  // carteles con el nombre del circuito y los colores del país
  const cartel=pintado(lienzo(512,128,(k,w,h)=>{A.bandera.forEach((c,n)=>{k.fillStyle=c;k.fillRect(n*w/3,0,w/3,h)});letrero(k,20,24,w-40,80,[nombrePista().toUpperCase(),'#15181c','#ffffff'])}),'#ffffff');
  for(const f of [.06,.3,.55,.8]){const i=Math.round(N*f);if(puente(i)>.3)continue;
    for(const s of [1,-1]){const p=pts[i].clone().addScaledVector(lat[i],s*15);if(separacion(p.x,p.z)<14)continue;
      const g=new THREE.Group();g.position.copy(p).setY(relieve(p.x,p.z));g.rotation.y=Math.atan2(-dir(i).x,-dir(i).z);S.add(g);box(9,2.3,.2,cartel,0,3.2,0,g);for(const x of [-3.5,3.5])box(.25,2.2,.25,'#39414f',x,1.1,0,g);zonas.push(p);break}}
  // el monumento principal se ve al fondo de la recta de salida
  {const[hacer,dist,radioC]=COSAS[A.icono];let l=null;
    for(let i=55;i<N/2&&!l;i+=6)for(const s of [1,-1]){const o=Math.max(dist,20+radioC),x=pts[i].x+lat[i].x*s*o,z=pts[i].z+lat[i].z*s*o;
      if(separacion(x,z)>=Math.max(14.5+radioC*.6,o*.9)&&puente(i)<.5){l={x,z,i};break}}
    if(l){const g=new THREE.Group();g.position.set(l.x,relieve(l.x,l.z)-.1,l.z);g.rotation.y=Math.atan2(pts[l.i].x-l.x,pts[l.i].z-l.z);S.add(g);hacer(g);
      for(let a=0;a<6;a++)zonas.push({x:l.x+Math.cos(a)*radioC*.65,y:0,z:l.z+Math.sin(a)*radioC*.65});zonas.push({x:l.x,y:0,z:l.z});if(A.icono==='castillo')cercaLibre(l)}}
  // monumentos
  A.cosas.forEach(([tipo,veces],orden)=>{
    for(let n=0;n<veces;n++){
      const desde=Math.round(N*((n+.35+orden*.21)/veces%1));
      if(tipo==='arco'){ // arco en forma de neumático sobre la pista
        const i=Math.round(N*(n?.62:.12));if([1,-1].some(s=>separacion(pts[i].x+lat[i].x*s*14,pts[i].z+lat[i].z*s*14)<12.5))continue;
        const g=new THREE.Group();g.position.copy(pts[i]).setY(altura(pts[i].x,pts[i].z,i));g.rotation.y=Math.atan2(dir(i).x,dir(i).z);S.add(g);
        malla(new THREE.TorusGeometry(14,1.8,8,28,Math.PI),mat('#1f2227'),0,0,0,g);malla(new THREE.TorusGeometry(14,.5,6,28,Math.PI),mat('#ffc400'),0,0,-1.5,g);continue}
      const[hacer,dist,radioC]=COSAS[tipo],l=lugar(dist,radioC,desde);if(!l)continue;
      const g=new THREE.Group();g.position.set(l.x,relieve(l.x,l.z)-.1,l.z);g.rotation.y=Math.atan2(pts[l.i].x-l.x,pts[l.i].z-l.z);S.add(g);hacer(g);
      for(let a=0;a<6;a++)zonas.push({x:l.x+Math.cos(a)*radioC*.65,y:0,z:l.z+Math.sin(a)*radioC*.65});zonas.push({x:l.x,y:0,z:l.z});
      if(tipo==='castillo')cercaLibre(l);
    }
  });
}
// el mar acompaña a la cámara como el resto del horizonte (las montañas las pinta decoracion.js)
function horizonte(){
  const A=AMBIENTES[nombrePista()];if(!A)return;
  const liso=c=>new THREE.MeshBasicMaterial({color:c,fog:false});
  if(A.mar){const o=malla(new THREE.CylinderGeometry(640,640,34,48,1,true),new THREE.MeshBasicMaterial({color:'#2f8fc9',side:THREE.BackSide,fog:false}),0,8,0,sierra);o.userData.sinSombra=true}
}

// El suelo con lomas se parte en bloques para dibujar solo los que se ven. Mismos vértices: se ve igual.
function enBloques(g,cx,cz,lado,lejosDePista){
  const ix=g.index.array,p=g.attributes.position,v=new THREE.Vector3(),salida=[];
  const punto=(x,z)=>z*(cx+1)+x,Y=(x,z)=>p.getY(punto(x,z)),gruesos=new Set();let total=0;
  if(lejosDePista)for(let z=0;z+2<=cz;z+=2)for(let x=0;x+2<=cx;x+=2){
    let si=true;for(let j=0;si&&j<3;j++)for(let i=0;si&&i<3;i++)si=lejosDePista(p.getX(punto(x+i,z+j)),p.getZ(punto(x+i,z+j)));
    // ningún punto quitado queda a más de 35 cm de su sitio
    for(const [mx,mz,ax,az,bx,bz] of [[1,0,0,0,2,0],[1,2,0,2,2,2],[0,1,0,0,0,2],[2,1,2,0,2,2],[1,1,0,0,2,2],[1,1,2,0,0,2]])si=si&&Math.abs(Y(x+mx,z+mz)-(Y(x+ax,z+az)+Y(x+bx,z+bz))/2)<.35;
    if(si)gruesos.add(x+','+z);
  }
  // cuadro doble: sus 4 esquinas y, solo junto a un vecino fino, el punto de en medio de ese lado
  const doble=(x,z)=>{const borde=[],lado=(a,b,mx,mz,vx,vz)=>{borde.push(punto(a,b));if(!gruesos.has(vx+','+vz))borde.push(punto(mx,mz))};
    lado(x,z,x,z+1,x-2,z);lado(x,z+2,x+1,z+2,x,z+2);lado(x+2,z+2,x+2,z+1,x+2,z);lado(x+2,z,x+1,z,x,z-2);
    const t=[];if(borde.length===4)t.push(borde[0],borde[1],borde[3],borde[1],borde[2],borde[3]);
    else borde.forEach((n,i)=>t.push(punto(x+1,z+1),n,borde[(i+1)%borde.length]));return t};
  for(let bz=0;bz<cz;bz+=lado)for(let bx=0;bx<cx;bx+=lado){
    const tri=[],caja=new THREE.Box3();
    for(let z=bz;z<Math.min(cz,bz+lado);z++)for(let x=bx;x<Math.min(cx,bx+lado);x++){
      const gx=x-x%2,gz=z-z%2,uno=gruesos.has(gx+','+gz);if(uno&&(x!==gx||z!==gz))continue;
      for(const n of uno?doble(x,z):ix.subarray((z*cx+x)*6,(z*cx+x)*6+6)){tri.push(n);caja.expandByPoint(v.fromBufferAttribute(p,n))}
    }
    const b=new THREE.BufferGeometry();for(const a in g.attributes)b.setAttribute(a,g.attributes[a]);b.setIndex(tri);
    b.boundingBox=caja;b.boundingSphere=caja.getBoundingSphere(new THREE.Sphere());salida.push(b);
  }
  console.assert(gruesos.size||salida.reduce((n,b)=>n+b.index.count,0)===ix.length,'enBloques: faltan triángulos');
  return salida;
}
