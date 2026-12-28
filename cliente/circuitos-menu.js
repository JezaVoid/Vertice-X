// Selector de circuitos: tarjetas con vista previa, minimapa y filtro por país.
(function(){
const ACTUALES=[
 {nombre:'Circuito de práctica',pais:'Vértice',dificultad:1,estilo:'Curvas amplias',texto:'Óvalo irregular y ancho para aprender a manejar.'},
 {nombre:'Santuario del Viento',pais:'Vértice',dificultad:2,estilo:'Alta velocidad',texto:'Rectas largas y chicanas.'},
 {nombre:'Bosque Umbrío',pais:'Vértice',dificultad:3,estilo:'Rápido entre bosque',texto:'Vuelta larga con curvas rápidas.'},
 {nombre:'Aeródromo Viejo',pais:'Vértice',dificultad:3,estilo:'Fluido',texto:'Curvas encadenadas en campo abierto.'},
 {nombre:'Gran Ciudad',pais:'Vértice',dificultad:3,estilo:'Urbano',texto:'Rectas y curvas cerradas entre edificios.'}];
const TODAS=[...ACTUALES,...CIRCUITOS],sel=$('pista');
sel.innerHTML=TODAS.map((c,i)=>'<option value="'+i+'">'+c.nombre+'</option>').join('');sel.value=pista;sel.parentElement.style.display='none';
const css=document.createElement('style');css.textContent=`#elegirPista{display:flex;gap:10px;align-items:center;text-align:left;padding:6px 10px}#elegirPista img{width:96px;height:54px;object-fit:cover;border-radius:4px}
#circuitos{position:fixed;inset:0;z-index:40;background:#0f1726f2;color:#fff;display:none;flex-direction:column;padding:18px clamp(12px,4vw,48px);overflow:auto;font-family:Barlow,sans-serif}
#circuitos header{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}#circuitos h2{margin:0 auto 0 0;font-style:italic}
#circuitos header button{width:auto;margin:0;padding:6px 14px;background:#25324a}#circuitos header button.on{background:#e1261c}
#rejilla{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;align-content:start}
.circuito{background:#1a2438;border:3px solid transparent;border-radius:10px;overflow:hidden;cursor:pointer;text-align:left;padding:0;margin:0;color:inherit;font:inherit;display:block}
.circuito.on{border-color:#ffd60a}.circuito .foto{position:relative;aspect-ratio:16/9;background:#2b3a55}.circuito img{width:100%;height:100%;object-fit:cover;display:block}
.circuito canvas{position:absolute;right:6px;bottom:6px;width:74px;height:74px;background:#0f1726cc;border-radius:8px}
.circuito div.t{padding:8px 10px;font-size:13px;line-height:1.35}.circuito b{font-size:17px;display:block}.circuito em{color:#ffd60a;font-style:normal}
#circuitos footer{position:sticky;bottom:-18px;background:#0f1726;padding:12px 0;display:flex;gap:12px;justify-content:flex-end;margin-top:auto}#circuitos footer button{width:auto;margin:0;padding:10px 22px}`;
document.head.append(css);
const boton=document.createElement('button');boton.id='elegirPista';boton.className='plano';sel.parentElement.before(boton);
const foto=i=>typeof VISTAS!=='undefined'&&VISTAS[i]?'<img alt="Vista de '+TODAS[i].nombre+'" src="data:image/jpeg;base64,'+VISTAS[i]+'">':'';
boton.innerHTML=foto(pista)+'<span>Circuito: <b>'+TODAS[pista].nombre+'</b><br>Cambiar</span>';
const caja=document.createElement('div');caja.id='circuitos';
caja.innerHTML='<header><h2>Elige el circuito</h2></header><div id="rejilla"></div><footer><button id="cierraPista" class="plano">Cancelar</button><button id="usaPista">Correr aquí</button></footer>';
document.body.append(caja);
const rejilla=caja.querySelector('#rejilla');let marcada=pista;
function mini(c,i){
  const pts=crearPista(THREE,i).pts,g=c.getContext('2d'),b=new THREE.Box3().setFromPoints(pts),e=130/Math.max(b.max.x-b.min.x,b.max.z-b.min.z);
  const m=p=>[74-(p.x-(b.min.x+b.max.x)/2)*e,74-(p.z-(b.min.z+b.max.z)/2)*e];
  g.strokeStyle='#fff';g.lineWidth=4;g.lineJoin='round';g.beginPath();pts.forEach((p,n)=>g[n?'lineTo':'moveTo'](...m(p)));g.closePath();g.stroke();
  g.fillStyle='#e1261c';g.beginPath();g.arc(...m(pts[0]),6,0,7);g.fill();
}
const tarjetas=TODAS.map((c,i)=>{const t=document.createElement('button');t.className='circuito';
  t.innerHTML='<span class="foto">'+foto(i)+'<canvas width="148" height="148" aria-label="Trazado"></canvas></span><div class="t"><b>'+c.nombre+'</b>'+c.pais+'<br><em>'+'●'.repeat(c.dificultad)+'○'.repeat(5-c.dificultad)+'</em> dificultad<br>'+c.estilo+'<br><span style="opacity:.75">'+c.texto+'</span></div>';
  t.querySelector('.foto').style.display='block';t.onclick=()=>marcar(i);t.ondblclick=()=>{marcar(i);usar()};rejilla.append(t);return t});
function marcar(i){marcada=i;tarjetas.forEach((t,n)=>{t.classList.toggle('on',n===i);t.setAttribute('aria-pressed',n===i)});window.alMarcar&&alMarcar(i)}
tarjetas.forEach((t,i)=>t.addEventListener('marca',()=>{if(marcada!==i)marcar(i)}));
window.SELECTOR={caja,TODAS,tarjetas};
const paises=['Todos',...new Set(CIRCUITOS.map(c=>c.pais)),'Vértice'];
for(const p of paises){const b=document.createElement('button');b.textContent=p==='Vértice'?'Originales':p;b.onclick=()=>{caja.querySelectorAll('header button').forEach(o=>o.classList.toggle('on',o===b));tarjetas.forEach((t,i)=>t.style.display=p==='Todos'||TODAS[i].pais===p?'':'none');if(tarjetas[marcada].style.display==='none')marcar(tarjetas.findIndex(t=>!t.style.display))};caja.querySelector('header').append(b);if(p==='Todos')b.classList.add('on')}
let dibujadas=false;
let paraLinea=null;
let voto=false;
const cerrar=()=>{if(voto)return;caja.style.display='none';paraLinea=null}; // votando no se puede cerrar
function usar(){if(voto)return paraLinea&&paraLinea(marcada);const f=paraLinea;cerrar();if(f)return f(marcada); // en línea lo decide la sala
  if(window.alElegirPista)alElegirPista();if(marcada!==pista){sel.value=marcada;sel.onchange()}}
function abrir(){caja.style.display='flex';if(!dibujadas){dibujadas=true;tarjetas.forEach((t,i)=>mini(t.querySelector('canvas'),i))}marcar(pista);window.alAbrirCircuitos&&alAbrirCircuitos(pista)}
boton.onclick=()=>{if(enCamp())return;boton.blur();paraLinea=null;abrir()};
window.SELECTOR.abre=alUsar=>{paraLinea=alUsar;abrir()};
// votación en línea: el mismo menú, con contador y votos en cada tarjeta
const titulo=caja.querySelector('h2'),bUsa=caja.querySelector('#usaPista'),bCierra=caja.querySelector('#cierraPista');
const modo=v=>{voto=v;bCierra.disabled=v;bCierra.style.display=v?'none':'';bUsa.disabled=false;bUsa.textContent=v?'Votar por este':'Correr aquí';if(!v)titulo.textContent='Elige el circuito'};
// los segundos que quedan van sobre el mundo, arriba a la derecha
const reloj=document.createElement('div');reloj.setAttribute('role','timer');reloj.hidden=true;
reloj.style.cssText='position:absolute;right:12px;top:12px;z-index:2;background:#0b1224e0;color:#fff;border:2px solid #ffd60a;border-radius:10px;padding:4px 14px;font:700 15px system-ui';
reloj.innerHTML='<b style="font:italic 800 28px \'Exo 2\',system-ui;color:#ffd60a;margin-right:6px"></b>s para votar';
const sellos=tarjetas.map(t=>{const e=document.createElement('span');e.className='votos';e.style.cssText='position:absolute;left:6px;top:6px;z-index:1;background:#ffd60a;color:#15181c;border-radius:6px;padding:2px 8px;font-weight:800;font-size:13px';e.hidden=true;t.querySelector('.foto').append(e);return e});
Object.assign(window.SELECTOR,{
  votar(alVotar){paraLinea=alVotar;modo(true);abrir()},
  votos(lista,mio,segundos){
    const mundo=caja.querySelector('#mundoZona .lienzo'),sobre=!!mundo&&mundo.style.display!=='none'; // sin mundo 3D, siguen en el título
    if(sobre){if(reloj.parentElement!==mundo)mundo.append(reloj);reloj.hidden=false;reloj.firstChild.textContent=segundos}
    titulo.textContent='Voten el circuito'+(sobre?'':' · '+segundos+' s')+(mio!==null?' · tu voto: '+TODAS[mio].nombre:'');
    sellos.forEach((e,i)=>{const n=lista.filter(v=>v===i).length;e.hidden=!n;e.textContent=n+(n===1?' voto':' votos')+(mio===i?' ✓':'')})},
  ganador(i){reloj.hidden=true;marcar(i);titulo.textContent='Ganó: '+TODAS[i].nombre;bUsa.disabled=true},
  finVoto(){reloj.hidden=true;modo(false);sellos.forEach(e=>e.hidden=true);cerrar()}});
caja.querySelector('#cierraPista').onclick=cerrar;caja.querySelector('#usaPista').onclick=usar;
boton.disabled=!!enCamp();
// con el selector abierto, las teclas no arrancan la carrera
addEventListener('keydown',e=>{if(caja.style.display!=='flex')return;e.stopImmediatePropagation();if(e.key==='Escape')cerrar();
  const s=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(s){e.preventDefault();const v=tarjetas.map((t,i)=>i).filter(i=>!tarjetas[i].style.display);marcar(v[(v.indexOf(marcada)+s+v.length)%v.length])}},true);
})();
