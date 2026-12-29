// El celular se conecta desde la primera pantalla, y aviso para activar el sonido.
(function(){
const css=document.createElement('style');css.textContent=`
#qrInicio{position:fixed;right:16px;bottom:16px;z-index:6;display:none;flex-direction:column;align-items:center;gap:8px;width:190px;padding:12px;background:#fff;color:#17171A;border-radius:4px 16px 4px 16px;border-top:6px solid #D50F1F;font:700 14px/1.35 Barlow,system-ui;text-align:center}
#qrInicio .q{line-height:0}#qrInicio.ok .q{display:none}
html body #avisoSon{position:fixed;left:12px;bottom:12px;z-index:61;display:none;max-width:min(360px,60vw);text-align:left;background:#ffd60a;color:#17171A;border:0;border-radius:8px;padding:10px 18px;font:700 15px Barlow,system-ui;cursor:pointer}
@media (max-height:520px){#qrInicio{width:150px;padding:8px;font-size:12px}#qrInicio .q img,#qrInicio .q canvas{width:96px!important;height:96px!important}}`;
document.head.append(css);
const tarjeta=document.createElement('div');tarjeta.id='qrInicio';tarjeta.innerHTML='<div class="q"></div><div class="t"></div>';
const aviso=document.createElement('button');aviso.id='avisoSon';aviso.type='button';aviso.textContent='Haz clic aquí para activar sonido y pantalla completa (o presiona una tecla para el sonido)';
document.body.append(tarjeta,aviso);
// el navegador solo deja activar sonido y pantalla completa con una acción en la computadora
let activado=!!(navigator.userActivation&&navigator.userActivation.hasBeenActive);
const mudo=()=>typeof au!=='undefined'&&!!au&&au.state==='suspended'&&$('pausa').style.display!=='flex';
function activa(){
  activado=true;sonido();
  if(mudo())au.resume();
  try{sessionStorage.setItem('sonido','1')}catch(e){}
}
for(const t of ['pointerdown','keydown'])addEventListener(t,e=>{if(e.isTrusted&&(!activado||mudo()))activa()},true);
// al cambiar de pista la página se recarga: si ya había sonido se vuelve a encender; si el navegador no deja, sale el aviso
try{if(sessionStorage.getItem('sonido')){sonido();activado=true}}catch(e){}
aviso.onclick=()=>{activa();const d=document.documentElement;if(d.requestFullscreen)d.requestFullscreen().catch(()=>{})};
const hay=()=>[0,1,2,3].some(conectado);
window.faltaClic=()=>(!activado||mudo())&&hay();
let enlace='';
setInterval(()=>{
  const enPortada=$('portada').style.display==='flex';
  // la sala en línea también: quien entra por el enlace no pasa por las otras pantallas
  const enPrincipal=$('menu').style.display!=='none'&&document.querySelector('#p-principal.activa,#p-enlinea.activa');
  const tapado=$('circuitos').style.display==='flex'||($('perso')&&$('perso').classList.contains('ver'));
  const url=window.ENLACE||'';
  tarjeta.style.display=url&&!tapado&&(enPortada||enPrincipal)?'flex':'none';
  if(url&&url!==enlace&&typeof QRCode!=='undefined'){enlace=url;const q=tarjeta.querySelector('.q');q.innerHTML='';new QRCode(q,{text:url,width:132,height:132})}
  const si=hay();tarjeta.classList.toggle('ok',si);
  tarjeta.querySelector('.t').textContent=si?'Celular conectado ✓ Usa las flechas y Confirmar':'Escanea para usar tu celular como control';
  aviso.style.display=faltaClic()?'block':'none';
},300);
})();
