// Amigos: la lista y las solicitudes viven en el servidor; aquí solo se muestran.
(function(){
const el=(tag,p={},...h)=>{const e=Object.assign(document.createElement(tag),p);e.append(...h);return e};
const boton=(texto,accion,clase='plano',id='')=>el('button',{type:'button',textContent:texto,onclick:accion,className:clase,id});
let datos=null,ver=false,pestana='amigos',aviso='',seguro='',texto='',version=0;
const ESTADO={menu:'En el menú',sala:'En sala',carrera:'En carrera',desconectado:'Desconectado'};
const yo=()=>({t:'amigos',alias:remotos[0].al,token:remotos[0].tk,corre:fase!=='menu'});
const sesion=()=>window.ENLINEA&&window.RANKED&&conectado(0)&&!!remotos[0].tk;
const repinta=()=>{version++;window.LINEA.repinta()};
function pide(op,arg){
  if(!sesion()){aviso='Conecta tu celular e inicia sesión con alias y PIN';return repinta()}
  seguro='';window.LINEA.envia({...yo(),op,arg});
}
// cada pocos segundos: avisa que sigo aquí y trae la lista
setInterval(()=>{if(sesion())window.LINEA.envia(yo());else if(datos){datos=null;repinta()}},4000);

// ----- aviso de invitación: se ve en cualquier menú y se maneja con la cruceta -----
const invita=el('div',{id:'invita'});
invita.style.cssText='position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:30;display:none;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;background:#fff;color:#17171A;border:3px solid #D50F1F;border-radius:12px;padding:12px 16px;box-shadow:0 8px 30px #0006;font:700 16px Barlow,system-ui';
document.body.append(invita);
let relojInvita=0;
const cierra=()=>{invita.style.display='none';invita.textContent=''};
const estilo=el('style',{textContent:`#invita button{font:700 16px Barlow,system-ui;border:2px solid #17171A;border-radius:8px;padding:8px 18px;background:#fff;color:#17171A}#invita button.sig{background:#D50F1F;border-color:#D50F1F;color:#fff}
.amFila{display:flex;gap:6px;align-items:center;flex-wrap:wrap;border-bottom:1px solid #ddd;padding:4px 0}.amFila span{flex:1;min-width:150px}.amFila small{display:block;color:#555}#enlineaCuerpo .amFila button{width:auto;margin:0;padding:4px 10px;font-size:13px}
.amPestanas{display:flex;gap:6px}#enlineaCuerpo .amPestanas button{flex:1;margin:0}#enlineaCuerpo .amPestanas button.on{background:#D50F1F;color:#fff}
.amLista{display:grid;gap:4px}.paginas{display:flex;gap:10px;align-items:center;justify-content:center}#enlineaCuerpo .paginas button{width:auto;margin:0;padding:4px 12px}#enlineaCuerpo .paginas button:disabled{opacity:.4}.amInvitar{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#enlineaCuerpo .amInvitar button{width:auto;margin:0;padding:3px 10px;font-size:12px}`});
document.head.append(estilo);
function muestraInvita(d){
  if(fase!=='menu')return; // a media carrera no se interrumpe
  invita.textContent='';
  invita.append(el('span',{textContent:d.de+' te invita a su sala'}),boton('Entrar',()=>{cierra();window.LINEA.unirme(d.code)},'sig'),boton('No',cierra));
  invita.style.display='flex';clearTimeout(relojInvita);relojInvita=setTimeout(cierra,20000);
}

const fila=(titulo,debajo,...botones)=>el('div',{className:'amFila'},el('span',{},el('b',{textContent:titulo}),...(debajo?[el('small',{textContent:debajo})]:[])),...botones);
const nota=t=>el('p',{textContent:t});
// borrar y bloquear piden una segunda pulsación
const doble=(texto,clave,accion,id)=>boton(seguro===clave?'¿Seguro?':texto,()=>{if(seguro===clave){seguro='';return accion()}seguro=clave;repinta()},'plano',id);
const ordenados=()=>[...datos.amigos].sort((a,b)=>(a.estado==='desconectado')-(b.estado==='desconectado')||a.alias.localeCompare(b.alias));

function listaAmigos(){
  if(!datos.amigos.length)return[nota('Todavía no tienes amigos agregados. Entra a "Agregar".')];
  return ordenados().map((a,n)=>fila(a.alias,a.rango+' · '+ESTADO[a.estado]+' · Tú '+a.yo+' – '+a.el+' '+a.alias,
    ...(a.enSala?[boton('Unirme',()=>pide('unirme',a.alias),'sig','amUnir'+n)]:[]),
    doble('Eliminar','e'+a.alias,()=>pide('elimina',a.alias),'amElim'+n),doble('Bloquear','b'+a.alias,()=>pide('bloquea',a.alias),'amBloq'+n)));
}
function solicitudes(){
  const out=[...datos.recibidas.map((a,n)=>fila(a,'Quiere ser tu amigo',boton('Aceptar',()=>pide('acepta',a),'sig','amSi'+n),boton('Rechazar',()=>pide('rechaza',a),'plano','amNo'+n),doble('Bloquear','b'+a,()=>pide('bloquea',a),'amBq'+n))),
    ...datos.enviadas.map((a,n)=>fila(a,'Solicitud enviada',boton('Cancelar',()=>pide('cancela',a),'plano','amCan'+n))),
    ...datos.bloqueados.map((a,n)=>fila(a,'Bloqueado',boton('Desbloquear',()=>pide('desbloquea',a),'plano','amDes'+n)))];
  return out.length?out:[nota('No hay solicitudes pendientes.')];
}
function agregar(){
  const c=el('input',{id:'amTexto',maxLength:12,placeholder:'Alias o código',value:texto});
  c.oninput=()=>texto=c.value;c.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')envia()};
  const envia=()=>{if(!texto.trim()){aviso='Escribe un alias o un código';return repinta()}pide('pide',texto);texto='';c.value=''};
  return[nota('Escríbelo con el teclado de la computadora.'),c,boton('Enviar solicitud',envia,'sig fin','amEnviar'),
    fila('Tu código: '+datos.codigo,'Compártelo para que te agreguen',boton('Copiar',()=>navigator.clipboard&&navigator.clipboard.writeText(datos.codigo).then(()=>{aviso='Código copiado';repinta()}),'plano','amCopia'))];
}
const pendientes=()=>datos?datos.recibidas.length:0;
// listas que crecen: por páginas, sin barra de desplazamiento
const hoja={};
window.paginas=(clave,filas,n)=>{
  const total=Math.max(1,Math.ceil(filas.length/n)),p=hoja[clave]=Math.min(hoja[clave]||0,total-1);
  if(total<2)return filas;
  const ir=(t,d)=>Object.assign(boton(t,()=>{hoja[clave]=p+d;window.LINEA.repinta()},'plano','pag_'+clave+d),{disabled:p+d<0||p+d>=total});
  return[...filas.slice(p*n,(p+1)*n),el('div',{className:'paginas'},ir('◀ Anterior',-1),el('span',{textContent:(p+1)+' / '+total}),ir('Siguiente ▶',1))];
};
window.AMIGOS={
  abierto:()=>ver,
  clave:()=>[ver,pestana,aviso,seguro,version,datos,hoja],
  recibe(d){
    if(d.t==='invita')return muestraInvita(d);
    if(d.t==='irA')return window.LINEA.unirme(d.code);
    const{t,aviso:a,...resto}=d;datos=resto;if(a)aviso=a;window.LINEA.repinta();
  },
  entrada:()=>boton('Amigos'+(pendientes()?' ('+pendientes()+' pendiente'+(pendientes()>1?'s':'')+')':''),()=>{ver=true;aviso='';if(sesion())pide('');repinta()},'plano','linAmigos'),
  vista(){
    const volver=boton('Volver',()=>{ver=false;seguro='';repinta()},'plano','amVolver');
    if(!datos)return[el('h3',{textContent:'Amigos'}),nota(sesion()?'Cargando…':'Conecta tu celular e inicia sesión con alias y PIN. Los invitados no tienen lista de amigos.'),volver];
    const tab=(id,t)=>boton(t,()=>{pestana=id;aviso='';seguro='';repinta()},pestana===id?'plano on':'plano','am_'+id);
    return[el('div',{className:'amPestanas'},tab('amigos','Amigos'),tab('solicitudes','Solicitudes'+(pendientes()?' ('+pendientes()+')':'')),tab('agregar','Agregar')),
      ...(aviso?[nota(aviso)]:[]),el('div',{className:'amLista'},...(pestana==='agregar'?agregar():window.paginas(pestana,pestana==='amigos'?listaAmigos():solicitudes(),Math.max(3,Math.floor((innerHeight-380)/55))))),volver];
  },
  // en una sala privada: los amigos conectados, para invitarlos
  invitar(){
    const s=window.LINEA.sala;if(!datos||!s)return[];
    const van=ordenados().filter(a=>a.estado!=='desconectado');
    return[el('div',{className:'amInvitar'},el('b',{textContent:'Invitar:'}),...(van.length?van.map((a,n)=>boton(a.alias+' · '+ESTADO[a.estado],()=>pide('invita',a.alias),'plano','amInv'+n)):[el('small',{textContent:'ningún amigo conectado'})])),...(aviso?[el('small',{textContent:aviso})]:[])];
  },
};
})();
