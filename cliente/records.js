// Récords mundiales de vuelta: el top 3 al elegir mapa y en los resultados. La carrera local no tiene.
(function(){
const TITULO={rapida:'Carrera rápida',camp:'Campeonato',linea:'En línea',compe:'Competitivo'};
const esReto=()=>{try{return !!sessionStorage.getItem('reto')&&sessionStorage.getItem('reto')!=='null'}catch(e){return false}};
function modo(){
  if(nJug!==1||esReto())return null;
  return(window.modoEnLinea&&modoEnLinea())||(enCamp()?'camp':'rapida');
}
const cuenta=()=>({alias:remotos[0].al||'',token:remotos[0].tk||''});
async function pide(accion,datos){
  try{const r=await fetch('api/'+accion,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)});return r.ok?await r.json():null}catch(e){return null}
}
const tabla=(m,p)=>pide('records',{modo:m,pista:p,...cuenta()});
const tiempo=t=>Math.floor(t/60)+':'+(t%60).toFixed(3).padStart(6,'0');
const css=document.createElement('style');css.textContent=`.rec{background:#fff;color:#17171A;border:2px solid #D50F1F;border-radius:4px 16px 4px 16px;padding:8px 14px;font:600 14px/1.5 Barlow,system-ui,sans-serif;text-align:left}
.rec b{font-style:italic}.rec .fila{display:flex;gap:10px}.rec .fila span:nth-child(2){flex:1}.rec .nuevo{background:#D50F1F;color:#fff;text-align:center;border-radius:6px;padding:2px 8px;margin-bottom:4px}
#recMapa{min-width:270px}#res .rec,#enlineaCuerpo .rec{margin:10px auto 0;max-width:420px}`;
document.head.append(css);
function pinta(caja,m,pista,d,aviso){
  caja.textContent='';caja.hidden=!d;if(!d)return;
  const linea=(clase,...partes)=>{const e=document.createElement('div');e.className=clase;for(const x of partes){const s=document.createElement('span');s.textContent=x;e.append(s)}caja.append(e);return e};
  if(d.desactivado)return void linea('','Récords desactivados: falta la base de datos');
  if(aviso)linea('nuevo',aviso);
  const t=document.createElement('b');t.textContent='Récords · '+TITULO[m]+' · '+NOMBRE_PISTA[pista];caja.append(t);
  if(!d.top.length)linea('','Todavía no hay récords. ¡Sé el primero!');
  d.top.forEach((x,i)=>linea('fila',(i+1)+'º',x.alias+' · '+((MODELOS[x.auto]||{}).nombre||''),tiempo(x.t)));
  if(d.mio)linea('','Tu mejor: '+tiempo(d.mio));
  else if(!cuenta().token)linea('','Para publicar tu tiempo, inicia sesión con alias y PIN en tu celular');
}
// la vuelta a vencer, para la presentación del circuito (null si este modo no tiene récords)
window.recordVuelta=async()=>{const m=modo();if(!m||!pista)return null;const d=await tabla(m,pista);
  return!d||d.desactivado?null:d.top[0]?'Récord a vencer: '+tiempo(d.top[0].t)+' · '+d.top[0].alias:'Sin récord todavía. ¡Ponlo tú!'};
// ----- al elegir mapa -----
const caja=document.createElement('div');caja.id='recMapa';caja.className='rec';caja.hidden=true;
const cabeza=window.SELECTOR&&SELECTOR.caja.querySelector('header');if(cabeza)cabeza.append(caja);
let pedido=0;
const antesMarcar=window.alMarcar;
window.alMarcar=async i=>{
  antesMarcar&&antesMarcar(i);
  const m=modo(),n=++pedido;if(!m||!i){caja.hidden=true;return}
  const d=await tabla(m,i);if(n===pedido)pinta(caja,m,i,d);
};
// ----- durante la carrera -----
let carrera=null,enLinea=null; // {modo, pista, antes, boleto, mejor, datos, aviso}; enLinea: la última carrera en línea
function empieza(){
  const m=modo();carrera=m&&pista?{modo:m,pista,mejor:Infinity,datos:null,aviso:''}:{};
  if(!carrera.modo)return;
  carrera.antes=tabla(m,pista);
  if(m==='linea'||m==='compe')enLinea=carrera;
  if((m==='rapida'||m==='camp')&&cuenta().token)carrera.boleto=pide('salidavuelta',{modo:m,pista,...cuenta()});
}
setInterval(()=>{
  const corre=fase==='luces'||fase==='carrera';
  if(corre&&!carrera)empieza();else if(fase==='menu'||fase==='intro')carrera=null;
},200);
window.alVuelta=async(ev,p)=>{
  const c=carrera;if(!c||!c.boleto||p!==J[0]||!ev.limpia||ev.t>=c.mejor)return;
  c.mejor=ev.t;const b=await c.boleto;if(!b||!b.boleto)return;
  c.envio=pide('vuelta',{modo:c.modo,pista:c.pista,t:ev.t,auto:mio[0],boleto:b.boleto,...cuenta()});
};
// ----- resultados -----
async function carga(c){
  await c.envio;
  if(c.modo==='linea'||c.modo==='compe')await new Promise(r=>setTimeout(r,1200)); // el servidor lo anota al terminar
  const antes=await c.antes,d=await tabla(c.modo,c.pista),yo=cuenta().alias.toLowerCase(),
    puesto=d&&d.top?d.top.findIndex(x=>x.alias.toLowerCase()===yo)+1:0,previo=antes&&antes.top&&antes.top.find(x=>x.alias.toLowerCase()===yo);
  if(yo&&puesto&&(!previo||d.top[puesto-1].t<previo.t))c.aviso=puesto===1?'¡Nuevo récord mundial!':'¡Entraste al top 3!';
  c.datos=d;
}
function cuadro(c){
  const e=document.createElement('div');e.className='rec';e.hidden=true;
  const ya=()=>pinta(e,c.modo,c.pista,c.datos,c.aviso);
  if(c.datos)ya();else{c.carga=c.carga||carga(c);c.carga.then(ya)}
  return e;
}
window.recordsEnResultados=()=>{if(carrera&&carrera.modo)$('res').append(cuadro(carrera))};
// en línea los resultados tienen su propia pantalla (enlinea.js)
window.recordsEnLinea=panel=>{if(enLinea)panel.append(cuadro(enLinea))};
})();
