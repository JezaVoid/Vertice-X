// Computadora: pausa si un celular se cae a media carrera y muestra la señal de cada jugador.
(function(){
// ----- calidad de la señal: cuánto tardan en llegar los datos de cada celular -----
const ultimo=[0,0,0,0],huecos=[[],[],[],[]];
if(ws){const recibir=ws.onmessage;ws.onmessage=e=>{
  recibir(e);
  const d=JSON.parse(e.data);if(d.url||!d.j)return;
  const i=d.j-1,ahora=performance.now();
  if(ultimo[i])huecos[i].push([ahora,ahora-ultimo[i]]);
  ultimo[i]=ahora;
}}
function senal(i){
  if(!conectado(i))return null;
  const ahora=performance.now(),h=huecos[i]=huecos[i].filter(x=>ahora-x[0]<3000);
  if(!h.length)return null;
  // se ignora el peor 5 % para que un tropiezo aislado no la marque mala
  const t=h.map(x=>x[1]).sort((a,b)=>a-b),p=Math.max(t[Math.floor(t.length*.95)],ahora-ultimo[i]);
  return p<120?['▮▮▮','buena','#4ade80']:p<300?['▮▮▯','regular','#ffd60a']:['▮▯▯','mala','#ff5a4d'];
}
window.senalDe=senal;
const salaBase=pintaSala;
window.pintaSala=()=>{salaBase();[...$('sala').children].forEach((el,i)=>{const s=i<nJug&&senal(i);if(s)el.querySelector('.con').textContent+=' · señal '+s[1]})};

// ----- pausa mientras un celular vuelve -----
const caja=document.createElement('div');caja.id='caida';
caja.style.cssText='position:fixed;inset:0;z-index:31;display:none;flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;background:#17171Ae6;color:#fff;padding:20px;font:700 20px Barlow,system-ui';
const texto=document.createElement('div'),sigue=document.createElement('button');
sigue.type='button';sigue.id='sigueSin';sigue.style.cssText='font:700 18px Barlow,system-ui;background:#D50F1F;color:#fff;border:0;border-radius:8px;padding:12px 24px';
caja.append(texto,sigue);document.body.append(caja);
const usaba=[false,false,false,false],sin=[false,false,false,false];
let limite=0,vuelve=0,parado=false;
const corriendo=()=>fase==='luces'||fase==='carrera';
function para(si){if(si===parado)return;parado=si;caja.style.display=si?'flex':'none';if(typeof au!=='undefined'&&au){si?au.suspend():au.resume()}}
const continuarSin=()=>{for(let i=0;i<nJug;i++)if(usaba[i]&&!conectado(i))sin[i]=true;limite=0};
sigue.onclick=()=>{sigue.blur();continuarSin()};
setInterval(()=>{
  if(!corriendo()){usaba.fill(false);sin.fill(false);limite=vuelve=0;para(false);return}
  const faltan=[];
  for(let i=0;i<nJug;i++){
    if(conectado(i)){usaba[i]=true;sin[i]=false}
    // solo cuenta quien ya estaba manejando con su celular y sigue sin llegar a la meta
    else if(usaba[i]&&!sin[i]&&J[i].a.fin===null&&Date.now()-remotos[i].t>2000)faltan.push(i);
  }
  const ahora=Date.now();
  if(faltan.length){
    if(!limite)limite=ahora+30000;
    if(ahora>limite){continuarSin();return}
    vuelve=ahora+3000;para(true);sigue.style.display='';
    texto.innerHTML='<div style="font-size:34px">Carrera en pausa</div>'+faltan.map(i=>(nJug>1?nombreDe(J[i].a):'Tu celular')+' perdió la conexión').join('<br>')+'<br>Conserva su auto y su lugar. Se sigue sin '+(faltan.length>1?'ellos':'ese celular')+' en '+Math.ceil((limite-ahora)/1000)+' s.';
    sigue.textContent='Continuar sin esperar';
  }else if(parado){
    limite=0;sigue.style.display='none';
    if(ahora>=vuelve)para(false);
    else texto.innerHTML='<div style="font-size:34px">Seguimos en '+Math.ceil((vuelve-ahora)/1000)+'</div>';
  }
},200);
const simularBase=simular;
window.simular=dt=>{if(!parado)simularBase(dt)};
})();
