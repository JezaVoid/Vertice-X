// Celular: entrar como invitado con un alias, o registrarse para guardar puntos y compras.
(function(){
const lee=k=>{try{return JSON.parse(localStorage.getItem(k+puesto))}catch(e){return null}};
const escribe=(k,v)=>{try{v===null?localStorage.removeItem(k+puesto):localStorage.setItem(k+puesto,JSON.stringify(v))}catch(e){}};
const VALIDO=/^[\p{L}\p{N} _.-]{2,12}$/u;
let invitado=lee('invitado')||{alias:'',puntos:0,compras:[],premios:[]};
let sesion=lee('sesion'); // {alias, token, puntos, compras}
let avisos=()=>{},nota='';
const yo=()=>sesion||invitado;
const guarda=()=>{escribe('invitado',invitado);escribe('sesion',sesion);avisos()};

async function servidor(accion,datos){
  let r,c;
  try{r=await fetch('api/'+accion,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)});c=await r.json()}
  catch(e){return{error:'Aquí no hay servidor de cuentas. Puedes jugar como invitado.',sinRed:true}}
  return r.ok?c:{error:c.error||'No se pudo completar',estado:r.status};
}
const toma=c=>{sesion={secas:c.secas,alias:c.alias,token:c.token||sesion.token,puntos:c.puntos,compras:c.compras,retos:c.retos,xp:c.xp,pase:c.pase};guarda()};

const css=document.createElement('style');css.textContent=`
#mEntrada{position:fixed;inset:0;z-index:20;background:#14233b;display:flex;align-items:center;justify-content:center;overflow:auto;padding:12px;font-family:Barlow,system-ui,sans-serif}
#mEntrada form{width:100%;max-width:340px;display:flex;flex-direction:column;gap:8px;margin:auto}#mEntrada h2{margin:0;font:italic 800 30px 'Exo 2',Impact,sans-serif}
#mEntrada input{font:700 18px Barlow,system-ui;padding:10px;border-radius:10px;border:2px solid #34486b;background:#fff;color:#15181c;user-select:text}
#mEntrada button{font:700 16px Barlow,system-ui;padding:11px;border:0;border-radius:10px;color:#fff;background:#34486b}#mEntrada button.pri{background:#e1261c}
#mEntrada p{margin:0;font-size:13px;min-height:1.2em;color:#ffd60a}`;
document.head.append(css);
const caja=document.createElement('div');caja.id='mEntrada';caja.style.display='none';document.body.append(caja);
const cierra=()=>{caja.style.display='none';caja.textContent='';avisos()};
function el(tag,props){const e=Object.assign(document.createElement(tag),props);return e}
function pantalla(titulo,hijos){
  caja.textContent='';const f=el('form',{});f.onsubmit=e=>e.preventDefault();
  const error=el('p',{id:'eError',textContent:nota});nota='';
  f.append(el('h2',{textContent:titulo}),...hijos,error);caja.append(f);caja.style.display='flex';
  return t=>error.textContent=t;
}
const boton=(t,fn,cls,id)=>el('button',{type:'button',textContent:t,onclick:fn,className:cls||'',id:id||''});
const campoAlias=()=>el('input',{id:'eAlias',placeholder:'Tu alias (2 a 12 letras)',maxLength:12,autocomplete:'username',value:yo().alias||''});

function inicio(){
  if(sesion)return perfil();
  const a=campoAlias();
  const dice=pantalla('Entrar a la carrera',[a,
    boton('Jugar como invitado',()=>{const v=a.value.trim();if(!VALIDO.test(v))return dice('Escribe un alias de 2 a 12 letras o números');if(TIENDA.ofensivo(v))return dice('Elige otro alias');invitado.alias=v;guarda();cierra()},'pri','eInvitado'),
    boton('Iniciar sesión o registrarme',acceso,'','eAcceso'),
    el('small',{textContent:'No pedimos datos personales. Como invitado todo queda en este celular. Con cuenta se guardan tu alias, tu PIN cifrado, tus puntos, compras y auto.'})]);
}
function acceso(){
  const a=campoAlias(),p=el('input',{id:'ePin',placeholder:'PIN de 6 números',type:'password',inputMode:'numeric',maxLength:6,autocomplete:'current-password'});
  async function envia(accion){
    dice('Conectando…');
    const c=await servidor(accion,{alias:a.value.trim(),pin:p.value,...(accion==='registro'?{invitado,equipo:equipoActual()}:{})});
    if(c.error)return dice(c.error);
    // al registrarse, lo ganado como invitado pasa a la cuenta
    if(accion==='registro'){invitado={alias:c.alias,puntos:0,compras:[],premios:invitado.premios,retos:invitado.retos,xp:invitado.xp}}
    sesion={token:c.token};toma(c);if(accion==='entrar')ponEquipo(c.equipo);cierra();
  }
  const dice=pantalla('Tu cuenta',[a,p,boton('Iniciar sesión',()=>envia('entrar'),'pri','eEntrar'),boton('Registrarme',()=>envia('registro'),'','eRegistro'),boton('Privacidad',privacidad,'','ePriv'),boton('Regresar',inicio)]);
}
function privacidad(){
  pantalla('Privacidad',[...PRIVACIDAD.map(t=>el('small',{textContent:t})),boton('Regresar',acceso,'pri')]);
}
function perfil(){
  const u=yo();
  pantalla(u.alias,[el('div',{textContent:u.puntos+' puntos · '+(sesion?'cuenta guardada':'invitado, se guarda solo en este celular')}),
    el('div',{id:'eNivel',textContent:'Nivel '+TIENDA.nivel(u.xp)+' · '+((u.xp||0)%300)+' de 300 para el siguiente'}),
    el('div',{id:'eRetos',style:'font-size:14px;line-height:1.6;white-space:pre-line',textContent:'Retos\n'+TIENDA.RETOS.map(([id,t,p])=>((u.retos||[]).includes(id)?'✓ ':'○ ')+t+' (+'+p+')').join('\n')}),
    boton('Seguir jugando',cierra,'pri','eSeguir'),
    boton('Tienda',()=>cajas(),'','eCajas'),
    ...(sesion?[boton('Cerrar sesión',()=>{sesion=null;guarda();inicio()},'','eSalir'),boton('Borrar mi cuenta',borrar,'','eBorrar')]:[boton('Cambiar alias',()=>{invitado.alias='';guarda();inicio()}),boton('Registrarme para no perder mis puntos',acceso)])]);
}
// contenedores y tienda: todo con puntos ganados corriendo; el sorteo y el cobro los hace el servidor
const nombreCosa=id=>id[0]==='m'?'Auto '+MODELOS[+id.slice(1)].nombre:TIENDA.NOMBRE_COSA[id]||id;
// lo que puede salir ahora mismo en ese contenedor
function verContenido(k,u){
  const grupos=TIENDA.contenido(k,u.compras,TIENDA.semillaDe(u)),n=grupos.reduce((a,g)=>a+g.length,0);
  const d=el('details');d.append(el('summary',{textContent:'Ver contenido ('+n+')'}),
    ...grupos.flatMap((g,i)=>g.length?[el('div',{style:'font-size:14px;line-height:1.5;margin-top:6px',textContent:TIENDA.RAREZAS[i].toUpperCase()+' ('+g.length+'): '+g.map(nombreCosa).join(', ')})]:[]));
  return d;
}
// las tres pestañas de la Tienda
function pestanasTienda(activa){
  const d=el('div',{style:'display:flex;gap:6px'});
  for(const[id,t,fn]of[['eTabCajas','Contenedores',()=>cajas()],['eTienda','Tienda',()=>tienda()],['eTabPase','Pase',()=>pase()]]){
    const b=boton(t,()=>{fn();caja.scrollTop=0},id===activa?'pri':'',id);b.style.cssText='flex:1;padding-inline:4px';d.append(b)}
  return d;
}
function pase(aviso){
  const u=yo(),n=TIENDA.nivel(u.xp),tomados=u.pase||[],avance=(u.xp||0)%300;
  const fila=el('div',{id:'ePase',style:'display:flex;gap:8px;overflow-x:auto;padding-bottom:8px'});
  TIENDA.PASE.forEach((p,i)=>{const k=i+1,ya=tomados.includes(k);
    const c=el('div',{style:'flex:0 0 112px;display:flex;flex-direction:column;gap:6px;justify-content:space-between;color:#17171A;background:'+(k<=n?'#fff':'#e9e9ee')+';border:2px solid '+(k<=n&&!ya?'#D50F1F':'#ccc')+';border-radius:10px;padding:8px;font-size:13px;text-align:center'});
    const b=boton(ya?'✓ Tuyo':k<=n?'Reclamar':'Nivel '+k,async()=>{
      if(!sesion)return dice('Regístrate para reclamar premios');
      if(ocupado)return;ocupado=true;const r=await servidor('pase',{alias:sesion.alias,token:sesion.token,nivel:k});ocupado=false;
      if(r.error)return dice(r.error);toma(r);const g=r.reclamado;pase('¡Ganaste '+(g.item?nombreCosa(g.item):g.puntos+' puntos')+'!')},k<=n&&!ya?'pri':'','ePase'+k);
    b.disabled=ya||k>n;b.style.cssText='padding:8px 2px;font-size:13px';
    c.append(el('b',{textContent:k}),el('span',{textContent:p.item?nombreCosa(p.item):p.puntos+' puntos'}),b);fila.append(c)});
  const barra=el('progress',{max:300,value:n>=30?300:avance,style:'width:100%'});barra.setAttribute('aria-label','Avance al siguiente nivel');
  const dice=pantalla('Tienda',[pestanasTienda('eTabPase'),
    el('div',{textContent:n>=30?'Nivel 30: pase completo':'Nivel '+n+' · '+avance+' de 300'}),barra,fila,
    el('small',{textContent:'Gratis y sin fecha límite. Subes corriendo. Si ya tienes un premio, recibes puntos.'}),
    ...(aviso?[el('div',{id:'eGanado',textContent:aviso,style:'background:#ffd60a;color:#15181c;font:800 18px Barlow,system-ui;padding:10px;border-radius:10px;text-align:center'})]:[]),
    ...(sesion?[]:[boton('Registrarme',acceso)]),boton('Regresar',perfil)]);
  fila.children[Math.min(n,30)-1].scrollIntoView({block:'nearest',inline:'center'});
}
function cajas(resultado){
  const u=yo(),hijos=[pestanasTienda('eTabCajas'),el('div',{textContent:u.puntos+' puntos'})];
  if(resultado)hijos.push(el('div',{id:'eGanado',textContent:'¡Te salió '+nombreCosa(resultado.id)+'! ('+resultado.rareza+')',style:'background:#ffd60a;color:#15181c;font:800 20px Barlow,system-ui;padding:12px;border-radius:10px;text-align:center'}));
  for(const[k,c]of Object.entries(TIENDA.CAJAS))hijos.push(
    boton(c.nombre+' · '+c.precio+' pts',async()=>{
      if(!sesion)return dice('Regístrate para abrir contenedores');
      if(ocupado)return;if(u.puntos<c.precio)return dice('Te faltan '+(c.precio-u.puntos)+' puntos');
      ocupado=true;dice('Abriendo…');const r=await servidor('abrir',{alias:sesion.alias,token:sesion.token,caja:k});ocupado=false;
      if(r.error)return dice(r.error);toma(r);if(navigator.vibrate)navigator.vibrate([40,60,120]);cajas(r.premio)},'pri','eAbre_'+k),
    el('small',{textContent:'Común '+c.prob[0]+'% · Rara '+c.prob[1]+'% · Épica '+c.prob[2]+'% · Legendaria '+c.prob[3]+'%'}),
    verContenido(k,u));
  hijos.push(el('small',{textContent:'El premio sale de las 25 que ves; después de cada tirada cambian. Nunca sale algo repetido. Cada '+TIENDA.GARANTIA+' aperturas, al menos un auto (legendaria). Lo marcado con ★ en la tienda (lo más exclusivo) solo se compra ahí.'}),
    ...(sesion?[]:[boton('Registrarme',acceso)]),boton('Regresar',perfil));
  const dice=pantalla('Tienda',hijos);
}
function tienda(){
  const u=yo(),ahora=Date.now(),falta=Math.ceil(TIENDA.faltaDia(ahora)/6e4);
  const dice=pantalla('Tienda',[pestanasTienda('eTienda'),el('div',{textContent:u.puntos+' puntos'}),
    el('small',{textContent:'La tienda cambia en '+Math.floor(falta/60)+' h '+falta%60+' min.'}),
    ...TIENDA.GRUPOS.flatMap(([titulo,letras])=>[el('b',{textContent:titulo}),
      ...TIENDA.vende(letras,ahora).map(id=>{const ya=u.compras.includes(id);
        const b=boton((ya?'✓ ':TIENDA.SOLO_TIENDA.includes(id)?'★ ':'')+nombreCosa(id)+' · '+(ya?'Tuyo':TIENDA.PRECIOS[id]+' pts'),async()=>{if(!sesion)return dice('Regístrate para comprar');await window.CUENTA.comprar(id);tienda()});
        b.disabled=ya;if(ya)b.style.opacity='.55';return b})]),
    boton('Regresar',perfil,'pri')]);
}
function borrar(){
  const p=el('input',{id:'ePin',placeholder:'PIN de 6 números',type:'password',inputMode:'numeric',maxLength:6});
  const dice=pantalla('Borrar cuenta',[el('div',{textContent:'Se borran tus puntos y compras. No se puede deshacer.'}),p,
    boton('Borrar para siempre',async()=>{
      const c=await servidor('borrar',{alias:sesion.alias,token:sesion.token,pin:p.value});
      if(c.error)return dice(c.error);
      sesion=null;invitado.alias='';guarda();nota='Cuenta borrada';inicio()},'pri','eConfirma'),boton('Regresar',perfil)]);
}
const equipoActual=()=>({mo:inp.mo,co:inp.co,pil:inp.pil,est:inp.est});
function ponEquipo(e){
  if(!e)return;
  if(MODELOS[e.mo])inp.mo=e.mo;if(PINTURAS[e.co])inp.co=e.co;if(pilotoValido(e.pil))inp.pil=e.pil;if(estiloValido(e.est))inp.est=e.est;
}
let ultimoEquipo='',ocupado=false;
// lo que se lleva puesto se guarda en la cuenta un rato después de cambiarlo
setInterval(async()=>{
  if(!sesion||!sesion.token)return;
  const t=JSON.stringify(equipoActual());if(t===ultimoEquipo)return;
  const primera=!ultimoEquipo;ultimoEquipo=t;
  if(!primera)await servidor('equipo',{alias:sesion.alias,token:sesion.token,equipo:equipoActual()});
},8000);

window.CUENTA={
  alias:()=>yo().alias||'',
  sesion:()=>sesion&&sesion.token||'',
  compras:()=>yo().compras||[],
  avance:()=>({xp:yo().xp||0,pt:yo().pase||[]}), // para pintar el pase en la computadora
  nivel:()=>TIENDA.nivel(yo().xp),
  tiene:id=>(yo().compras||[]).includes(id),
  etiqueta:()=>'👤 '+(yo().alias||'Entrar')+' · '+(yo().puntos||0)+' pts',
  alCambiar:f=>{avisos=f},
  abre:()=>yo().alias?perfil():inicio(),
  repetido(){if(caja.style.display!=='none')return;nota='Ese alias ya está en la sala. Elige otro.';
    if(sesion){sesion=null;guarda()}invitado.alias='';guarda();inicio()},
  async comprar(id){
    const precio=TIENDA.PRECIOS[id];if(!precio||ocupado||this.tiene(id))return;
    if(!TIENDA.enTienda(id,Date.now()))return alert('Hoy no está en la tienda. Cambia cada 24 horas.');
    if(!sesion&&id[0]==='m')return alert('Regístrate para conseguir más autos');
    if((yo().puntos||0)<precio)return alert('Te faltan '+(precio-(yo().puntos||0))+' puntos');
    if(!confirm('¿Comprar por '+precio+' puntos?'))return;
    if(!sesion){invitado.puntos-=precio;invitado.compras.push(id);return guarda()}
    ocupado=true;const c=await servidor('comprar',{alias:sesion.alias,token:sesion.token,item:id});ocupado=false;
    if(c.error)alert(c.error);else toma(c);
  },
  async premio(r){
    const vistos=invitado.premios||(invitado.premios=[]);if(vistos.includes(r.id))return;
    vistos.push(r.id);invitado.premios=vistos.slice(-20);
    let g=TIENDA.premio(r);
    let logros=[],subida=null;
    if(!sesion){
      invitado.metas=(invitado.metas||0)+(r.fin?1:0);invitado.victorias=(invitado.victorias||0)+(r.fin&&r.pos===1?1:0);
      const nuevos=TIENDA.cumple(r,invitado);invitado.retos=[...(invitado.retos||[]),...nuevos.map(x=>x[0])];
      logros=nuevos.map(x=>x[1]);subida=TIENDA.sube(invitado,r);invitado.puntos+=g+nuevos.reduce((s,x)=>s+x[2],0);guarda()}
    else{escribe('invitado',invitado);
      const c=await servidor('carrera',{alias:sesion.alias,token:sesion.token,premio:r});
      if(c.error)return toast('No se pudieron guardar los puntos');g=c.ganados;logros=c.retos||[];subida=c.subida;toma(c)}
    toast('+'+g+' puntos'+(logros.length?' · Reto cumplido: '+logros.join(', '):'')+(subida&&subida.subio?' · Nivel '+subida.nivel+(subida.ganado.length?': ganaste '+subida.ganado.join(' y '):''):''));
  },
  inicia(){
    avisos();
    if(sesion&&sesion.token)servidor('yo',{alias:sesion.alias,token:sesion.token}).then(c=>{if(!c.error){toma(c);ponEquipo(c.equipo);avisos()}else if(c.estado===401){sesion=null;guarda();inicio()}});
    else if(!invitado.alias)inicio();
  }};
function toast(t){const e=el('div',{textContent:t,id:'mToast'});e.style.cssText='position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:19;background:#ffd60a;color:#15181c;font:800 24px Barlow,system-ui;padding:12px 22px;border-radius:12px;pointer-events:none';document.body.append(e);setTimeout(()=>e.remove(),3000)}
})();
