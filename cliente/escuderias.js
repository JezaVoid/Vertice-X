// 12 escuderías inventadas. Al elegir una, su uniforme manda al dibujar; lo que el jugador tenía guardado no se toca.
(function(){
const P=(g,c,pts)=>{g.fillStyle=c;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};
const C=(g,c,x,y,rx,ry=rx,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,Math.PI*2);g.fill()};
const L=(g,c,w,pinta)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();pinta();g.stroke()};
const estrella=(g,c,x,y,r)=>P(g,c,Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;return[x+Math.cos(a)*q,y+Math.sin(a)*q]}));
// nombre, color base, segundo, detalle, casco, visor, guantes y botas, mitades, dibujo del pecho (lienzo 256×224)
window.ESCUDERIAS=[
 ['Red Condor','#c8101e','#f4f4f4','#1b1b20',2,0,'#1b1b20',0,(g,a,b)=>{for(const s of[-1,1])for(let k=0;k<4;k++)P(g,b,[[128+s*14,128+k*14],[128+s*(122-k*18),88+k*20],[128+s*(96-k*18),122+k*19]]);C(g,b,128,135,17,30);C(g,a,128,116,7)}],
 ['Blue Tide','#10306e','#19c7c9','#f4f4f4',1,2,'#0b1d45',0,(g,a,b,c)=>{[[125,b,14],[155,c,9],[185,b,18]].forEach(([y,col,w])=>L(g,col,w,()=>{g.moveTo(0,y);for(let x=0;x<256;x+=64)g.bezierCurveTo(x+16,y-30,x+48,y+30,x+64,y)}))}],
 ['Solar Bolt','#ffd60a','#141519','#ff7a00',3,0,'#141519',0,(g,a,b,c)=>{P(g,b,[[150,78],[70,160],[118,158],[92,222],[190,128],[138,132],[178,78]]);for(const s of[-1,1])P(g,c,[[128+s*112,90],[128+s*76,150],[128+s*96,150],[128+s*82,200],[128+s*124,130],[128+s*104,132]])}],
 ['Jungle Jaguar','#0f5c33','#d9a520','#0a2a18',6,1,'#0a2a18',0,(g,a,b,c)=>{C(g,b,128,172,38,30);for(const[x,y]of[[76,134],[108,106],[148,106],[180,134]])C(g,b,x,y,17,22);for(const[x,y,r]of[[30,100,9],[50,122,6],[30,180,8],[226,96,7],[212,176,10],[232,150,6],[52,208,7],[196,212,8]]){C(g,b,x,y,r);C(g,c,x,y,r*.5)}}],
 ['Silver Wolf','#aab4c4','#141519','#e8edf5',6,4,'#141519',0,(g,a,b,c)=>{P(g,b,[[64,78],[104,112],[152,112],[192,78],[184,160],[128,218],[72,160]]);for(const s of[-1,1])P(g,c,[[128+s*46,140],[128+s*16,152],[128+s*40,158]]);P(g,c,[[128,218],[112,190],[144,190]])}],
 ['Phoenix Fire','#e8590c','#5c0a1e','#ffd60a',4,3,'#5c0a1e',0,(g,a,b,c)=>{for(const[col,k]of[[b,1],[c,.6]])for(const x of[-84,-42,0,42,84]){const h=(130-Math.abs(x))*k,X=128+x*(k<1?.9:1);g.fillStyle=col;g.beginPath();g.moveTo(X-30*k,224);g.quadraticCurveTo(X-42*k,224-h*.6,X+6,224-h);g.quadraticCurveTo(X-4,224-h*.55,X+30*k,224);g.fill()}}],
 ['Purple Cobra','#5b1fa8','#9ae600','#2a0b52',5,0,'#2a0b52',1,(g,a,b)=>{for(let f=0;f<5;f++)for(let i=0;i<9;i++){const x=i*32+(f%2)*16,y=96+f*26;L(g,b,5,()=>g.arc(x,y,16,0,Math.PI))}}],
 ['Polar Peak','#eef4f8','#38a8e8','#1d4f7a',0,2,'#1d4f7a',0,(g,a,b,c)=>{P(g,b,[[0,214],[74,110],[118,168],[168,82],[256,214]]);P(g,c,[[0,224],[0,214],[256,214],[256,224]]);P(g,a,[[50,144],[74,110],[96,139],[82,134],[72,146],[62,136]]);P(g,a,[[140,130],[168,82],[200,130],[184,122],[170,136],[156,121]])}],
 ['Black Bull','#141519','#e1261c','#f4f4f4',6,3,'#8f0f14',0,(g,a,b,c)=>{for(const x of[10,70])P(g,b,[[x,224],[x+150,70],[x+192,70],[x+42,224]]);L(g,c,12,()=>{g.moveTo(60,96);g.quadraticCurveTo(70,150,112,142);g.moveTo(196,96);g.quadraticCurveTo(186,150,144,142)});P(g,c,[[106,134],[150,134],[138,184],[118,184]])}],
 ['Sakura Racing','#ff8fc0','#f7f3f5','#a8235c',0,4,'#a8235c',0,(g,a,b,c)=>{for(const[x,y,r]of[[128,148,34],[46,110,17],[212,188,20],[58,192,13],[204,100,12]]){for(let i=0;i<5;i++){const t=i*Math.PI*.4-Math.PI/2;C(g,b,x+Math.cos(t)*r*.7,y+Math.sin(t)*r*.7,r*.62,r*.4,t)}C(g,c,x,y,r*.26)}}],
 ['Night Comet','#0c1440','#f4f4f4','#5ec8ff',3,4,'#060a22',0,(g,a,b,c)=>{P(g,c,[[0,224],[158,108],[180,134]]);P(g,b,[[40,224],[166,122],[176,134]]);estrella(g,b,178,116,34);for(const[x,y,r]of[[40,100,11],[92,128,7],[222,186,10],[120,88,6],[232,92,8]])estrella(g,b,x,y,r)}],
 ['Desert Storm','#d8b47a','#6b4423','#f0dcb4',1,1,'#4a2e18',0,(g,a,b,c)=>{C(g,c,176,110,26);for(const[y,col]of[[150,c],[172,b],[198,'#8f6134']]){g.fillStyle=col;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(60,y-42,110,y+24,160,y-6);g.bezierCurveTo(200,y-30,232,y-8,256,y-16);g.lineTo(256,224);g.lineTo(0,224);g.fill()}}]
].map(([n,a,b,c,h,v,g,mit,pinta])=>({n,a,b,c,h,v,g,mit,pinta}));
const E=OPC_PILOTO.length;window.FILA_ESCUDERIA=E;
OPC_PILOTO.push(['Escudería',['Personalizado',...ESCUDERIAS.map(e=>e.n)]]);
TABS_PILOTO.traje[1].unshift(E);
window.uniforme=p=>ESCUDERIAS[p[E]-1]||null;
// con escudería se bloquea todo lo de traje y casco; la bandera queda libre
const DEL_UNIFORME=[1,9,10,13,23,4,25,14,26,2,3,11,12,24];
window.bloqueada=(p,k)=>!!uniforme(p)&&DEL_UNIFORME.includes(k);
const base=pilotoBase;pilotoBase=i=>{const p=base(i);p[E]=0;return p};
const azar=window.azarEn;window.azarEn=(p,claves)=>azar(p,claves.filter(k=>k!==E&&!bloqueada(p,k)));
const rival=window.pilotoRival;window.pilotoRival=i=>{const p=rival(i),k=window.puestoSala?puestoSala(i):i;p[E]=1+(k*5+3)%ESCUDERIAS.length;return p};
console.assert(ESCUDERIAS.length===12&&new Set(ESCUDERIAS.map(e=>e.n)).size===12,'deben ser 12 escuderías distintas');
console.assert((p=>(p[FILA_ESCUDERIA]=1,bloqueada(p,1)&&bloqueada(p,2)&&!bloqueada(p,15)&&!bloqueada(p,7)))(pilotoBase(0).slice())&&!bloqueada(pilotoBase(0).slice(),1),'bloqueo de escudería');
})();
