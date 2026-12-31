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
Object.assign(AMBIENTES,{
 'Fiordos de Noruega':{icono:'faro',pasto:['#e9f1f6','#dbe7ef'],arboles:[1,0,0],cuantos:2000,monte:'#5f7896',cielo:['#d6e8f5','#3d74b8',.5],bandera:['#ba0c2f','#ffffff','#00205b'],picos:true,mar:true,
   cosas:[['pico',9],['cabanaRoja',16],['lago',6],['faro',2],['roca',14],['puenteC',1]]},
 'Luces de Singapur':{icono:'torres',pasto:['#4f9a4a','#468c42'],arboles:[.05,.9,.05],cuantos:1500,monte:'#4d6b7d',cielo:['#d9f0f5','#2b7fd0',.5],bandera:['#ed2939','#ffffff','#ed2939'],especie:'palmera',
   cosas:[['rascacielos',34],['superarbol',20],['torres',2],['lago',6],['puenteC',1]]},
 'Arenas de Egipto':{icono:'piramide',pasto:['#e8c98a','#dfbd7c'],arboles:[0,.3,.7],cuantos:1400,monte:'#c9975a',cielo:['#fbe3b0','#4a90d0',.25],bandera:['#ce1126','#ffffff','#000000'],especie:'palmera',
   cosas:[['piramide',9],['esfinge',6],['templo',9],['obelisco',16],['lago',8]]}});
const nombrePista=()=>(CIRCUITOS[pista-5]||{}).nombre;
// ventanas y neones: con imagen de 1x1 para que al unir piezas conserven su material y se puedan encender de noche
const texturaLuz=(()=>{const c=document.createElement('canvas');c.width=c.height=2;const k=c.getContext('2d');k.fillStyle='#fff';k.fillRect(0,0,2,2);return new THREE.CanvasTexture(c)})();
const LUCES=[['#6f93b0','#ffe58a'],['#8fa9b8','#ff4fd8'],['#8fa9b8','#36e6ff']].map(([dia,noche])=>({m:new THREE.MeshBasicMaterial({map:texturaLuz,color:dia}),dia,noche}));
let aurora=null;
window.alTiempo=t=>{const n=t.hora==='noche';for(const l of LUCES)l.m.color.set(n?l.noche:l.dia);if(aurora)aurora.visible=n&&!mojado(t.clima)&&t.clima!=='niebla'};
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
 arco:[null,0,0],
 pico:[g=>{const h=34+azar()*26,r=h*.55;malla(new THREE.ConeGeometry(r,h,6,1,true),mat('#5f7896'),0,h/2-1,0,g);malla(new THREE.ConeGeometry(r*.4,h*.4,6,1,true),mat('#f6fbff'),0,h*.8-.8,0,g).scale.set(1.04,1,1.04)},95,30],
 cabanaRoja:[g=>{box(7,3,6,'#a8261f',0,1.5,0,g);const t=malla(new THREE.ConeGeometry(6,3.2,4),mat('#f4f8fb'),0,4.6,0,g);t.rotation.y=Math.PI/4;for(const x of [-2,2])box(1.1,1.1,.1,LUCES[0].m,x,1.8,3.05,g);box(1,2,.1,'#f0e4cc',0,1,3.05,g)},24,7],
 faro:[g=>{malla(new THREE.CylinderGeometry(9,12,4,9),mat('#5b646d'),0,2,0,g);for(let k=0;k<5;k++)malla(new THREE.CylinderGeometry(3.4-k*.3,3.7-k*.3,4,10,1,true),mat(k%2?'#f4f8fb':'#c8102e'),0,6+k*4,0,g);
   box(3.4,2.4,3.4,LUCES[0].m,0,25.2,0,g);malla(new THREE.ConeGeometry(3,2.4,8),mat('#26364f'),0,27.6,0,g)},42,13],
 lago:[g=>{malla(new THREE.CircleGeometry(15,14).rotateX(-Math.PI/2),mat('#2f86bd'),0,.45,0,g);const azul=azar()<.5?'#f4f4f4':'#c8102e';
   box(6,1,2.2,'#7a4a2a',1,.9,0,g);box(.2,7,.2,'#5a3b28',1,4.4,0,g);malla(new THREE.ConeGeometry(2.4,5,3,1,true),mat(azul),2,4.6,0,g).scale.z=.15},36,16],
 puenteC:[null,0,0],
 rascacielos:[g=>{const h=26+azar()*30,c=['#8fb3cc','#6f8fb8','#a9c3d4','#596b85'][(azar()*4)|0],w=7+azar()*4;box(w,h,w,c,0,h/2,0,g);box(w*.6,4,w*.6,c,0,h+2,0,g);
   const l=LUCES[(azar()*3)|0].m;for(let y=4;y<h-2;y+=4.5)box(w+.15,1.1,w+.15,l,0,y,0,g);box(.3,5,.3,'#c9ced6',0,h+6,0,g)},44,10],
 torres:[g=>{for(const x of [-15,0,15]){box(8,42,9,'#c4d6e2',x,21,0,g);for(let y=5;y<40;y+=5)box(8.15,1.2,9.15,LUCES[0].m,x,y,0,g)}box(48,3,10,'#eef2f5',0,43.5,0,g);box(48.2,.7,10.2,LUCES[2].m,0,45.4,0,g)},80,27],
 superarbol:[g=>{const h=14+azar()*8;malla(new THREE.CylinderGeometry(.9,1.8,h,7,1,true),mat('#6d4a7d'),0,h/2,0,g);malla(new THREE.CylinderGeometry(6,.9,4,9,1,true),mat('#8a5a9e'),0,h+1.8,0,g);
   for(const[r,y,l]of[[6,h+3.8,1],[3.6,h+2.4,2]])malla(new THREE.TorusGeometry(r,.28,4,14).rotateX(Math.PI/2),LUCES[l].m,0,y,0,g)},30,8],
 piramide:[g=>{const h=20+azar()*14,t=malla(new THREE.ConeGeometry(h*.95,h,4,1,true),mat(['#d9a95c','#cf9c50','#e2b56a'][(azar()*3)|0]),0,h/2,0,g);t.rotation.y=Math.PI/4;
   const p=malla(new THREE.ConeGeometry(h*.14,h*.147,4,1,true),mat('#f6dc8f'),0,h*.93,0,g);p.rotation.y=Math.PI/4;p.scale.setScalar(1.02)},75,32],
 esfinge:[g=>{const c='#d2a35e';box(14,2,7,'#b98a4a',0,1,0,g);box(10,4,4.4,c,-1,4,0,g);for(const z of [-1.5,1.5])box(5,1.4,1.3,c,6,2.7,z,g);box(3,4,3,c,4,7,0,g);box(3.4,3.4,3.4,'#e0a93a',3.6,9.6,0,g);box(3.5,.5,3.5,'#2a6fb0',3.6,11.5,0,g);box(1.6,3,2.6,c,4.4,5.4,0,g);for(const z of [-2.1,2.1]){box(2,4.6,1,'#e0a93a',3.9,8.2,z,g);for(const y of [6.8,8.2,9.6])box(2.1,.45,1.1,'#2a6fb0',3.9,y,z,g)}box(1,2.4,2.4,c,5.3,9.4,0,g);
   for(const z of [-.55,.55])box(.1,.35,.5,'#3a2c28',5.85,9.9,z,g);g.rotation.y-=Math.PI/2-.75},30,9],
 obelisco:[g=>{box(3,1.4,3,'#b98a4a',0,.7,0,g);malla(new THREE.CylinderGeometry(.75,1.2,13,4,1,true),mat('#d9b06a'),0,7.9,0,g).rotation.y=Math.PI/4;malla(new THREE.ConeGeometry(.75,1.6,4,1,true),mat('#f2c94c'),0,15.2,0,g).rotation.y=Math.PI/4},19,3],
 templo:[g=>{box(20,1,10,'#c79a58',0,.5,0,g);for(let x=-8;x<=8;x+=4){malla(new THREE.CylinderGeometry(.9,1.1,8,8,1,true),mat('#e3bd7a'),x,5,3,g);box(2.4,.8,2.4,'#2a8f8a',x,9.2,3,g)}
   box(19,1.8,4,'#d9ac68',0,10.4,3,g);box(18,8,1,'#caa062',0,5,-4,g);box(19.4,.5,4.3,'#b5452f',0,11.5,3,g)},34,12]};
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
    franja(-11.74,11.74,-.45,-.45,cemento,10,alto);
    for(const s of [-1,1]){franja(s*11.74,s*11.74,-.45,.9,mat('#d5321f'),10,alto);
      franja(s*11.64,s*11.64,k=>-puente(k)-.1,-.45,mat('#8a8f96'),10,(k,A0,B0,p)=>alto(k)&&Math.hypot(p.x-xc.x,p.z-xc.z)>24)}
    for(const d of [-9,9])for(const s of [-1,1]){const i=(S3.cruce+d+N)%N,p=pts[i].clone().addScaledVector(lat[i],s*11.24);if(separacion(p.x,p.z)<9||Math.hypot(p.x-xc.x,p.z-xc.z)<13)continue;box(1.2,7.4,1.2,'#7d838d',p.x,relieve(p.x,p.z)+3.4,p.z,S)}
  }
  // carril de boxes junto a los garajes
  const boxes=(k)=>k<44||k>N-44;
  franja(-17.8,-14,.012,.012,mat('#5a5f69'),10,boxes);franja(-14.4,-14.1,.02,.02,mat('#f2f4f3'),10,boxes);
  // escapes pintados
  if(A.escapes){const t=pintado(lienzo(64,16,(k,w,h)=>{k.fillStyle='#1f5fbf';k.fillRect(0,0,w,h);k.fillStyle='#d8372c';k.fillRect(w/2,0,w/2,h)}),'#1f5fbf');
    for(const s of [-1,1])franja(s*10.94,s*13,.008,.008,t,14,(k,a,b,p,q)=>!boxes(k)&&separacion(q.x,q.z)>12)}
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
  if(A.cosas.some(c=>c[0]==='puenteC')){ // torres y cables a ambos lados; no toca el asfalto
    const i=Math.round(N*.42),acero=mat('#c8332b');
    for(const s of [-1,1]){
      const punto=k=>pts[(i+k+N)%N].clone().addScaledVector(lat[(i+k+N)%N],s*11.5);
      let antes=null;
      for(let k=-24;k<=24;k+=4){const p=punto(k),base=altura(p.x,p.z,i),torre=Math.abs(k)===16,y=base+(torre?16:Math.abs(k)<16?4+12*(k/16)**2:16-1.5*(Math.abs(k)-16));
        if(torre)box(1.3,17,1.3,acero,p.x,base+8,p.z,S);else box(.18,Math.max(.5,y-base),.18,acero,p.x,base+(y-base)/2,p.z,S);
        const q=new THREE.Vector3(p.x,y,p.z);if(antes){const c=box(.3,.3,antes.distanceTo(q),acero,0,0,0,S);c.position.copy(antes).add(q).multiplyScalar(.5);c.lookAt(q)}antes=q}
      zonas.push(punto(0),punto(-12),punto(12))}
  }
  // monumentos
  A.cosas.forEach(([tipo,veces],orden)=>{
    for(let n=0;n<veces;n++){
      const desde=Math.round(N*((n+.35+orden*.21)/veces%1));
      if(tipo==='arco'){ // arco en forma de neumático sobre la pista
        const i=Math.round(N*(n?.62:.12));if([1,-1].some(s=>separacion(pts[i].x+lat[i].x*s*14,pts[i].z+lat[i].z*s*14)<12.5))continue;
        const g=new THREE.Group();g.position.copy(pts[i]).setY(altura(pts[i].x,pts[i].z,i));g.rotation.y=Math.atan2(dir(i).x,dir(i).z);S.add(g);
        malla(new THREE.TorusGeometry(14,1.8,8,28,Math.PI),mat('#1f2227'),0,0,0,g);malla(new THREE.TorusGeometry(14,.5,6,28,Math.PI),mat('#ffc400'),0,0,-1.5,g);continue}
      if(tipo==='puenteC')continue;const[hacer,dist,radioC]=COSAS[tipo],l=lugar(dist,radioC,desde);if(!l)continue;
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
  if(nombrePista()==='Fiordos de Noruega'){
    const c=document.createElement('canvas');c.width=512;c.height=128;const k=c.getContext('2d');
    for(let x=0;x<512;x+=4){const y=40+22*Math.sin(x*.049)+10*Math.sin(x*.147),g=k.createLinearGradient(0,y-38,0,y+40);g.addColorStop(0,'rgba(120,90,255,0)');g.addColorStop(.55,'rgba(70,255,170,'+(.45+.3*Math.sin(x*.098))+')');g.addColorStop(1,'rgba(70,255,170,0)');k.fillStyle=g;k.fillRect(x,y-38,4,78)}
    const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;
    aurora=malla(new THREE.CylinderGeometry(600,600,170,32,1,true),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,side:THREE.BackSide,blending:THREE.AdditiveBlending}),0,200,0,sierra);
    aurora.userData.sinSombra=aurora.userData.pintado=true;aurora.visible=false}
  if(A.mar){ // una sola imagen repetida: degradado, olas, espuma en la orilla y veleros en el horizonte
    const c=document.createElement('canvas');c.width=1024;c.height=128;const k=c.getContext('2d'),g=k.createLinearGradient(0,30,0,96);
    g.addColorStop(0,'#bfe6f2');g.addColorStop(.18,'#5fb6da');g.addColorStop(1,'#14609c');k.fillStyle=g;k.fillRect(0,30,1024,98);
    let n=7;const al=()=>(n=(n*16807)%2147483647)/2147483647; // siempre el mismo mar
    for(let i=0;i<260;i++){const d=al(),y=36+d*54,x=al()*1000,w=5+d*20;k.strokeStyle='rgba(255,255,255,'+(.35+d*.45)+')';k.lineWidth=1+d*1.8;
      k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x+w/2,y-2-d*3,x+w,y);k.stroke()}
    k.fillStyle='#ffffff';for(let x=0;x<1024;x+=16){k.beginPath();k.arc(x+8,95,9,Math.PI,0);k.fill()}
    for(const[x,e]of[[130,1],[470,.7],[760,.85]]){const y=46,poli=(col,p)=>{k.fillStyle=col;k.beginPath();p.forEach(([a,b],i)=>k[i?'lineTo':'moveTo'](x+a*e,y+b*e));k.fill()};
      poli('#ffffff',[[-2,-44],[-2,-6],[-26,-6]]);poli('#ff5a4f',[[2,-36],[2,-6],[20,-6]]);poli('#7a3b2a',[[-28,-3],[24,-3],[16,7],[-20,7]])}
    const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.repeat.x=10;
    const o=malla(new THREE.CylinderGeometry(640,640,34,48,1,true),new THREE.MeshBasicMaterial({map:t,alphaTest:.5,side:THREE.BackSide,fog:false}),0,8,0,sierra);o.userData.sinSombra=o.userData.pintado=true}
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
