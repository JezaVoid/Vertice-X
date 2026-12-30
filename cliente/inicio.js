// El celular se conecta desde la primera pantalla, y aviso para activar el sonido.
(function(){
const css=document.createElement('style');css.textContent=`
#qrInicio{position:fixed;right:16px;bottom:16px;z-index:6;display:none;flex-direction:column;align-items:center;gap:8px;width:190px;padding:12px;background:#fff;color:#17171A;border-radius:4px 16px 4px 16px;border-top:6px solid #D50F1F;font:700 14px/1.35 Barlow,system-ui;text-align:center}
#qrInicio .q{line-height:0}#qrInicio.ok .q{display:none}
html body #avisoSon{position:fixed;left:12px;bottom:12px;z-index:61;display:none;max-width:min(360px,60vw);text-align:left;background:#ffd60a;color:#17171A;border:0;border-radius:8px;padding:10px 18px;font:700 15px Barlow,system-ui;cursor:pointer}
@media (max-height:520px){#qrInicio{width:150px;padding:8px;font-size:12px}#qrInicio .q img,#qrInicio .q canvas{width:96px!important;height:96px!important}}`;
// en la portada el QR es el protagonista
css.textContent+=`
html body #qrInicio.grande{zoom:var(--pz,1);left:800px;right:auto;top:50%;bottom:auto;transform:translateY(-50%);width:356px;box-sizing:border-box;padding:14px 14px 12px;gap:10px;background:#17181c;color:#fff;border:0;border-radius:24px;box-shadow:0 14px 50px #0007;font:italic 900 30px/1.2 'Exo 2',Impact,sans-serif}
html body #qrInicio.grande .q,html body #qrInicio.grande .si{background:#fff;border-radius:12px;width:328px;height:328px;box-sizing:border-box;padding:14px}
html body #qrInicio.grande .q img,html body #qrInicio.grande .q canvas{width:300px!important;height:300px!important}
#qrInicio .q img,#qrInicio .q canvas{width:132px;height:132px}#qrInicio .si{display:none}
html body #qrInicio.grande.ok .q{display:none}html body #qrInicio.grande.ok .si{display:flex;align-items:center;justify-content:center;color:#14803c;font:900 190px/1 Barlow,system-ui,sans-serif}
html body:has(#qrInicio.grande) #avisoSon{left:auto;right:12px}`;
document.head.append(css);
const tarjeta=document.createElement('div');tarjeta.id='qrInicio';tarjeta.innerHTML='<div class="q"></div><div class="si" aria-hidden="true">✓</div><div class="t"></div>';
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
  if(url&&url!==enlace&&typeof QRCode!=='undefined'){enlace=url;const q=tarjeta.querySelector('.q');q.innerHTML='';new QRCode(q,{text:url,width:300,height:300})}
  const si=hay();tarjeta.classList.toggle('ok',si);
  tarjeta.classList.toggle('grande',enPortada);$('portada').classList.toggle('listo',si);
  const nombre=si&&remotos[[0,1,2,3].find(conectado)].al;
  tarjeta.querySelector('.t').textContent=enPortada?(si?'¡Listo'+(nombre?', '+nombre:'')+'!':'Escanea y corre'):si?'Celular conectado ✓ Usa las flechas y Confirmar':'Escanea para usar tu celular como control';
  aviso.style.display=faltaClic()?'block':'none';
},300);
})();
