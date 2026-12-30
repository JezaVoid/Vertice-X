// Avisos de carrera, volumen de voz, música de menús, mezcla de volumen y prueba de sonidos.
(function(){
const lee=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},pon=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const GRUPOS=[['musica','Música',.6],['motores','Motores',.8],['efectos','Efectos',.8],['ambiente','Ambiente',.8]];
const caja=document.createElement('div');caja.id='mezcla';caja.hidden=true;caja.style.cssText='display:grid;gap:8px';
const controles={};
for(const [id,texto,normal] of GRUPOS){
  const r=document.createElement('input');r.type='range';r.min=0;r.max=1;r.step=.05;r.id='vol_'+id;r.value=lee(r.id,normal);
  r.oninput=()=>{pon(r.id,r.value);if(son)son.mezcla(id,+r.value)};
  const l=document.createElement('label');l.append(texto+' ',r);caja.append(l);controles[id]=r;
}
const voz=document.createElement('input');voz.type='range';voz.min=0;voz.max=1;voz.step=.05;voz.id='vol_voz';voz.value=lee(voz.id,.8);voz.oninput=()=>pon(voz.id,voz.value);
const lv=document.createElement('label');lv.append('Voz de avisos (0 = sin voz) ',voz);caja.append(lv);

const PRUEBAS=[['Semáforo',()=>son.semaforo()],['Salida',()=>son.salida()],['Vuelta',()=>son.vuelta()],['Última vuelta',()=>son.ultimaVuelta()],['Comentarista',()=>comenta('salida')],['Récord',()=>son.record()],['Sanción',()=>son.sancion()],
  ['Subes de puesto',()=>son.posicion(true)],['Bajas de puesto',()=>son.posicion(false)],['Te rebasan',()=>son.rebase(-1)],['Público',()=>son.publicoReacciona(false)],['Susto',()=>son.publicoReacciona(true)],['Choque',()=>son.golpe(25)],['Podio',()=>son.podio()]];
const rejilla=document.createElement('div');rejilla.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
for(const [t,f] of PRUEBAS){const b=document.createElement('button');b.type='button';b.className='plano';b.textContent=t;b.onclick=()=>{sonido();f()};rejilla.append(b)}
caja.append(rejilla);
const abre=document.createElement('button');abre.type='button';abre.className='plano';abre.id='abreMezcla';abre.textContent='Mezcla y prueba de sonidos';
abre.onclick=()=>{caja.hidden=!caja.hidden;caja.style.display=caja.hidden?'none':'grid';abre.textContent=caja.hidden?'Mezcla y prueba de sonidos':'◀ Volver a los ajustes'};caja.style.display='none';
const pie=$('p-ajustes').querySelector('.pie');pie.before(abre,caja);

// música suave: cuatro acordes, solo en menús y resultados
const ACORDES=[[220,261.6,329.6],[174.6,220,261.6],[261.6,329.6,392],[196,246.9,293.7]];
let paso=0,antes=null,fase_='';
setInterval(()=>{
  if(!son)return;
  if(!son.lista){son.lista=true;for(const [id] of GRUPOS)son.mezcla(id,+controles[id].value)}
  if(son.ctx.state!=='running'||!(fase==='menu'||fase==='fin')||!+controles.musica.value)return;
  const a=ACORDES[paso++%4];
  for(const f of a)son.toca('musica',f,.035,2.3,'triangle');
  son.toca('musica',a[0]/2,.06,2.3);
  for(let k=0;k<4;k++)son.toca('musica',a[k%3]*2,.022,.3,'sine',.3+k*.5);
},2400);

// avisos: se comparan el puesto, la vuelta, la sanción y el récord del jugador 1
setInterval(()=>{
  if(fase!==fase_){if(fase==='fin'&&son)son.podio();fase_=fase}
  if(fase!=='carrera'){antes=null;return}
  const a=J[0].a,puesto=1+autos.filter(o=>o!==a&&!o.ausente&&prog(o)>prog(a)).length,ahora={puesto,n:a.n,castigo:a.castigo,mejor:a.mejor,t:antes?antes.t:0};
  if(antes&&son&&a.fin===null){
    const solo=nJug===1;
    if(ahora.castigo>antes.castigo)son.sancion();
    const ultima=ahora.n>antes.n&&ahora.n===total-1; // ese aviso lo pone comentarista.js cuando la empieza el líder
    if(!ultima&&solo&&antes.mejor&&ahora.mejor<antes.mejor)son.record()
    // como mucho un aviso de puesto cada 4 segundos
    if(solo&&puesto!==antes.puesto&&T>3&&T-antes.t>4){son.posicion(puesto<antes.puesto);if(puesto<antes.puesto)son.publicoReacciona(false);ahora.t=T}
    else if(puesto!==antes.puesto)ahora.puesto=antes.puesto;
  }
  antes=ahora;
},250);
})();
