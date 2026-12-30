// Primera visita en la computadora: cómo jugar y aviso si el link se abrió en un celular.
(function(){
const portada=document.getElementById('portada');if(!portada)return;
// Logo: VÉRTICE y el escudo con la X que sale un poco.
const X=window.MARCA_X;
const letra='font-family="\'Exo 2\',Impact,sans-serif" font-weight="900" font-style="italic" font-size="82" textLength="312" lengthAdjust="spacingAndGlyphs"';
const LOGO='<svg class="marca" role="img" aria-label="VÉRTICE X" width="520" height="205" viewBox="0 0 520 205"><text x="20" y="138" fill="#17181c" '+letra+'>VÉRTICE</text><text x="14" y="132" fill="#fff" '+letra+'>VÉRTICE</text>'+
  '<path d="M24 152H300L292 164H16Z" fill="#fff"/><path d="M316 152H352L344 164H308Z" fill="#17181c"/><g transform="translate(340,0)"><path d="M22 46H166L152 148 94 200 36 148Z" fill="#D50F1F" stroke="#fff" stroke-width="7"/>'+
  '<g transform="translate(23,12) scale(.2303) translate(-143,-60)">'+X+'</g></g></svg>';
const icono=p=>'<i><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg></i>';
const PASOS=[['<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8"/>','Escanea el QR','Con la cámara de tu celular'],
  ['<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>','Escribe tu nombre','Solo la primera vez'],
  ['<rect x="3" y="7" width="18" height="10" rx="2"/><circle cx="17" cy="12" r="1"/><path d="M5 4c4-2 10-2 14 0M19 20c-4 2-10 2-14 0"/>','Gira y confirma','Celular horizontal y toca Confirmar']];
const d=document.createElement('div');d.id='pasos';
d.innerHTML=LOGO+'<ol>'+PASOS.map((p,n)=>'<li>'+icono(p[0])+'<span><b>'+(n+1)+'. '+p[1]+'</b>'+p[2]+'</span></li>').join('')+'</ol>'+
  '<p>'+icono('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>')+'<span>Antes de jugar: activa el <strong>bloqueo de rotación</strong> de tu celular</span></p>';
const css=document.createElement('style');css.textContent=`
html body #portada{justify-content:center;align-items:flex-start;gap:0;padding:0;overflow:hidden;background:linear-gradient(90deg,#fff 0 30%,#fff0 60%)}
html body #portada::before{content:'';position:absolute;top:0;bottom:0;left:calc(-80px*var(--pz));width:calc(700px*var(--pz));background:#D50F1F;transform:skewX(-9deg);box-shadow:16px 0 0 #17181c;animation:entra .45s ease-out}
html body #portada>.lamparas,html body #portada>h1{display:none}
html body #portada>#pasos,html body #portada>.fila{position:relative;zoom:var(--pz);margin:0;animation:entra .55s ease-out}
html body #pasos{color:#fff;text-align:left;font:600 15px/1.3 Barlow,system-ui,sans-serif;order:1}
html body #pasos .marca{display:block;overflow:visible;margin:0 0 13px 34px}
html body #pasos ol{list-style:none;margin:0;padding:0 0 0 56px;display:flex;flex-direction:column;gap:16px}
html body #pasos li{display:flex;gap:18px;align-items:center}
html body #pasos li i{flex:none;width:62px;height:62px;border-radius:50%;background:#fff;color:#D50F1F;display:flex;align-items:center;justify-content:center}
html body #pasos li b{display:block;font:italic 900 26px/1.2 'Exo 2',Impact,sans-serif}
html body #pasos p{display:flex;gap:10px;align-items:center;width:470px;box-sizing:border-box;margin:14px 0 0 40px;padding:8px 14px;background:#ffd60a;color:#17181c;border-radius:10px 3px 10px 3px;font-weight:700}
html body #pasos p i{display:flex}html body #pasos p svg{width:26px;height:26px}
html body #portada>.fila{order:2;padding:14px 0 0 56px}
html body #portada #jugar{background:#fff;color:#D50F1F;font:italic 900 30px 'Exo 2',Impact,sans-serif;padding:12px 56px;border:0;border-radius:14px 4px 14px 4px;cursor:pointer}
html body #portada #jugar:focus-visible{outline:5px solid #17181c}
html body #portada.listo #jugar{outline:5px solid #ffd60a;outline-offset:3px}
html body #portada.listo>.fila::after{content:'Toca Confirmar en tu celular';margin-left:16px;padding:4px 10px;background:#ffd60a;color:#17181c;font:700 16px Barlow,system-ui,sans-serif;align-self:center}
@keyframes entra{from{opacity:0;translate:-60px 0}}@media (prefers-reduced-motion:reduce){html body #portada::before,html body #portada>*{animation:none!important}}`;
document.head.append(css);portada.prepend(d);
// el diseño está hecho para 1366×614 y se escala a la pantalla
const ajusta=()=>document.documentElement.style.setProperty('--pz',Math.min(innerWidth/1366,innerHeight/614));
addEventListener('resize',ajusta);ajusta();
if(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600){
  const a=document.createElement('div');a.id='soloCel';
  a.innerHTML='<b style="font-size:26px">Abre este link en una computadora</b><span>Después escanea con este celular el código QR que aparezca.</span><button type="button">Copiar link</button>';
  const copiar=a.querySelector("button");
  copiar.onclick=()=>navigator.clipboard.writeText(location.href).then(()=>copiar.textContent='Link copiado',()=>copiar.textContent=location.href);
  document.body.append(a);
}
})();
