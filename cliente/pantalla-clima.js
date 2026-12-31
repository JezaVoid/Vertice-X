// Efecto de pantalla según el clima: solo bordes y esquinas, debajo del marcador.
// Se dibuja una vez por cambio de clima o de tamaño; después solo cambian posición y transparencia.
(function(){
const sel=document.createElement('select');sel.id='fxClima';
for(const[v,t]of[['1','Sí'],['0','No']])sel.add(new Option(t,v));
try{sel.value=localStorage.getItem('fxClima')==='0'?'0':'1'}catch(e){sel.value='1'}
sel.onchange=()=>{try{localStorage.setItem('fxClima',sel.value)}catch(e){}};
const rot=document.createElement('label');rot.append('Efecto de clima en pantalla ',sel);$('menu').append(rot);

const css=document.createElement('style');css.textContent=`
#fxc{position:fixed;inset:0;pointer-events:none;overflow:hidden}
#fxc>div{position:absolute;overflow:hidden;opacity:0;display:none}
#fxc canvas{width:100%;height:100%;display:block}
#fxc i{position:absolute;animation:linear infinite}
#fxc i.gota{border-radius:50%;background:radial-gradient(circle at 35% 28%,#fffc 0 9%,#96b9e138 30%,#14284670 100%);animation-name:fxBaja}
#fxc i.grano{height:2px;border-radius:2px;background:#f0c882aa;animation-name:fxCruza}
#fxc.quieto i{animation-play-state:paused}
@keyframes fxBaja{0%{transform:translateY(0);opacity:0}8%,55%{opacity:1}100%{transform:translateY(16vh);opacity:0}}
@keyframes fxCruza{from{transform:translateX(-12vw)}to{transform:translateX(112vw)}}
@media (prefers-reduced-motion:reduce){#fxc i{display:none}}`;
document.head.append(css);
const capa=document.createElement('div');capa.id='fxc';R.domElement.after(capa); // debajo de todo lo posicionado

function tipoDe(clima,oscuro){
  const pista_=NOMBRE_PISTA[pista],moja=clima==='lluvia'||clima==='tormenta';
  if(moja&&pista_==='Fiordos de Noruega')return'nieve';
  if(moja&&pista_==='Arenas de Egipto')return'arena';
  return clima==='soleado'&&oscuro?'':clima;
}
console.assert(tipoDe('soleado',true)===''&&tipoDe('niebla',false)==='niebla','efecto de clima');

function pinta(k,w,h,tipo,n){
  let s=7;const az=()=>(s=(s*16807)%2147483647)/2147483647;
  k.clearRect(0,0,w,h);
  const borde=(rgb,a,r0)=>{const g=k.createRadialGradient(w/2,h*.55,Math.min(h*r0,w*.6),w/2,h*.55,w*.66);g.addColorStop(0,`rgba(${rgb},0)`);g.addColorStop(1,`rgba(${rgb},${a})`);k.fillStyle=g;k.fillRect(0,0,w,h)};
  const enBorde=()=>{let x,y,i=0;do{x=az()*w;y=az()*h}while(Math.hypot((x-w/2)/(w*.5),(y-h*.55)/(h*.55))<.82&&++i<40);return[x,y]};
  const gotas=(cuantas,max)=>{for(let i=0;i<cuantas;i++){const[x,y]=enBorde(),r=2+az()*az()*max;
    const g=k.createRadialGradient(x,y-r*.3,r*.1,x,y,r*1.2);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(.75,'rgba(150,185,225,.22)');g.addColorStop(1,'rgba(20,40,70,.42)');
    k.fillStyle=g;k.beginPath();k.ellipse(x,y,r,r*1.18,0,0,7);k.fill();k.fillStyle='rgba(255,255,255,.75)';k.beginPath();k.arc(x-r*.32,y-r*.45,r*.18,0,7);k.fill()}};
  if(tipo==='soleado'){const g=k.createRadialGradient(w*.9,h*.02,0,w*.9,h*.02,w*.55);g.addColorStop(0,'rgba(255,240,190,.5)');g.addColorStop(.35,'rgba(255,214,130,.14)');g.addColorStop(1,'rgba(255,214,130,0)');k.fillStyle=g;k.fillRect(0,0,w,h);
    for(const[t,r,a]of[[.3,.035,.09],[.52,.018,.12],[.72,.06,.05]]){k.fillStyle=`rgba(255,220,150,${a})`;k.beginPath();k.arc(w*.9-t*w*.75,h*.02+t*h*.95,w*r,0,7);k.fill()}borde('120,60,0',.12,.6)}
  if(tipo==='nublado'){const g=k.createLinearGradient(0,0,0,h*.4);g.addColorStop(0,'rgba(40,55,80,.28)');g.addColorStop(1,'rgba(40,55,80,0)');k.fillStyle=g;k.fillRect(0,0,w,h*.4)}
  if(tipo==='lluvia'){borde('25,50,85',.3,.45);gotas(Math.round(55*n),w*.011)}
  if(tipo==='tormenta'){borde('8,14,32',.55,.35);gotas(Math.round(90*n),w*.014)}
  if(tipo==='niebla')borde('225,232,240',.55,.3);
  if(tipo==='nieve'){borde('220,238,255',.36,.55);k.lineWidth=1;for(const[cx,cy]of[[0,0],[w,0],[0,h],[w,h]])for(let i=0;i<220*n;i++){const d=az()*az()*w*.17,an=az()*Math.PI/2,x=cx+(cx?-1:1)*Math.cos(an)*d,y=cy+(cy?-1:1)*Math.sin(an)*d,l=3+az()*w*.012,r=az()*6.3;
      k.strokeStyle=`rgba(240,250,255,${.55*(1-d/(w*.19))})`;k.beginPath();for(let q=0;q<3;q++){const u=r+q*1.047;k.moveTo(x-Math.cos(u)*l,y-Math.sin(u)*l);k.lineTo(x+Math.cos(u)*l,y+Math.sin(u)*l)}k.stroke()}}
  if(tipo==='arena'){borde('190,130,55',.48,.38);for(let i=0;i<380*n;i++){const[x,y]=enBorde();k.fillStyle=`rgba(${az()<.5?'240,200,130':'150,100,45'},${.25+az()*.4})`;k.fillRect(x,y,1+az()*6,1+az()*1.6)}}
}
// las pocas piezas que se mueven: solo en los lados (gotas) o arriba y abajo (arena)
function moviles(el,tipo,n){
  const cuantas=Math.round(({lluvia:6,tormenta:10,arena:14}[tipo]||0)*n);
  for(let i=0;i<cuantas;i++){const m=document.createElement('i'),a=(i*.618)%1;
    if(tipo==='arena'){m.className='grano';m.style.cssText=`left:0;top:${i%2?3+a*22:74+a*23}%;width:${6+a*10}px;animation-duration:${2.4+a*2}s;animation-delay:-${a*4}s`}
    else{const t=6+a*7;m.className='gota';m.style.cssText=`left:${i%2?2+a*15:83+a*15}%;top:${8+((i*.37)%1)*70}%;width:${t}px;height:${t*1.25}px;animation-duration:${5+a*4}s;animation-delay:-${a*8}s`}
    el.append(m)}
}
const cajas=[];
const antes=dibuja;
window.dibuja=(v,dt,orden,rect)=>{
  antes(v,dt,orden,rect);
  const i=Math.max(0,J.indexOf(v)),ver=sel.value==='1'&&(fase==='luces'||fase==='carrera');
  for(let k=ver?nJug:0;k<cajas.length;k++)if(cajas[k]){cajas[k].el.style.display='none';cajas[k].t=0}
  if(!ver)return;
  let c=cajas[i];
  if(!c){const el=document.createElement('div');el.append(document.createElement('canvas'));capa.append(el);c=cajas[i]={el,clave:'',t:0,op:-1}}
  const[x,y,w,h]=rect,W=Math.round(w*innerWidth),H=Math.round(h*innerHeight),f=S.background,
    tipo=tipoDe(window.tiempo.clima,!!(f&&f.isColor&&f.r*.3+f.g*.55+f.b*.15<.25)),n=nJug>2?.5:1,clave=[tipo,W,H,x,y,n].join();
  if(clave!==c.clave){c.clave=clave;const lienzo_=c.el.firstChild;lienzo_.width=W;lienzo_.height=H;
    pinta(lienzo_.getContext('2d'),W,H,tipo,n);c.el.querySelectorAll('i').forEach(m=>m.remove());moviles(c.el,tipo,n);
    Object.assign(c.el.style,{left:x*100+'%',top:y*100+'%',width:w*100+'%',height:h*100+'%'})}
  c.el.style.display='block';
  c.t=Math.min(2,c.t+dt);
  capa.classList.toggle('quieto',!!window.enPausa?.());
  // aparece en 2 s y crece apenas con la velocidad; solo se escribe cuando cambia
  const op=Math.round(c.t/2*(.8+.2*Math.min(1,v.a.v/80))*50)/50;
  if(op!==c.op){c.op=op;c.el.style.opacity=op}
};
})();
