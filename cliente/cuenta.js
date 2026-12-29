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
const toma=c=>{sesion={alias:c.alias,token:c.token||sesion.token,puntos:c.puntos,compras:c.compras,retos:c.retos,xp:c.xp};guarda()};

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
    ...(sesion?[boton('Cerrar sesión',()=>{sesion=null;guarda();inicio()},'','eSalir'),boton('Borrar mi cuenta',borrar,'','eBorrar')]:[boton('Cambiar alias',()=>{invitado.alias='';guarda();inicio()}),boton('Registrarme para no perder mis puntos',acceso)])]);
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
  nivel:()=>TIENDA.nivel(yo().xp),
  tiene:id=>(yo().compras||[]).includes(id),
  etiqueta:()=>'👤 '+(yo().alias||'Entrar')+' · '+(yo().puntos||0)+' pts',
  alCambiar:f=>{avisos=f},
  abre:()=>yo().alias?perfil():inicio(),
  repetido(){if(caja.style.display!=='none')return;nota='Ese alias ya está en la sala. Elige otro.';
    if(sesion){sesion=null;guarda()}invitado.alias='';guarda();inicio()},
  async comprar(id){
    const precio=TIENDA.PRECIOS[id];if(!precio||ocupado||this.tiene(id))return;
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
