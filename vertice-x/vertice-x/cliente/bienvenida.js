// Primera visita en la computadora: cómo jugar y aviso si el link se abrió en un celular.
(function(){
const portada=document.getElementById('portada');if(!portada)return;
const d=document.createElement('div');d.id='pasos';
d.innerHTML='<b>Cómo jugar</b><ol><li>Elige <em>Carrera local</em> o <em>Carrera rápida</em>.</li><li>Escanea tu código QR con el celular.</li><li>Toca LISTO y gira el celular como volante.</li></ol><span>Sin celular puedes usar el teclado.</span>';
const css=document.createElement('style');css.textContent='html body #pasos{background:#fff;color:#17171A;border-left:8px solid #D50F1F;border-radius:4px 16px 4px 16px;padding:10px 16px;margin-top:14px;max-width:340px;font:600 14px/1.45 Barlow,system-ui,sans-serif;text-align:left}html body #pasos ol{margin:4px 0;padding-left:18px}html body #pasos em{font-style:normal;color:#D50F1F}@media (max-height:560px){html body #pasos{display:none}}#soloCel{position:fixed;inset:0;z-index:40;background:#fff;color:#17171A;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;padding:24px;font:600 18px/1.4 Barlow,system-ui,sans-serif}#soloCel button{font:700 16px Barlow,system-ui;padding:12px 18px;border:0;border-radius:4px 16px;background:#D50F1F;color:#fff}';
document.head.append(css);portada.append(d);
if(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600){
  const a=document.createElement('div');a.id='soloCel';
  a.innerHTML='<b style="font-size:26px">Abre este link en una computadora</b><span>Después escanea con este celular el código QR que aparezca.</span><button type="button">Copiar link</button>';
  const copiar=a.querySelector("button");
  copiar.onclick=()=>navigator.clipboard.writeText(location.href).then(()=>copiar.textContent='Link copiado',()=>copiar.textContent=location.href);
  document.body.append(a);
}
})();
