// Récords mundiales de vuelta: una tabla por modo y mapa. Cada alias sale una sola vez, con su mejor tiempo.
const crypto=require('crypto');
const{atiende,clave,secreto,firma}=require('./cuentas.js');
const{crearCarrera}=require('../sim/reglas.js');
const THREE=require('three');
const MODOS=['rapida','camp','linea','compe'],GUARDADOS=20,PISTA_MAX=40;
const error=(estado,mensaje)=>({estado,cuerpo:{error:mensaje}});
const pisos=new Map();
// menos que esto no se puede rodar: 90 % de la vuelta ideal (curvas al límite, sin errores)
function piso(pista){
  if(!pisos.has(pista)){const S=crearCarrera({THREE,pista,parrilla:[0],pilotos:[{humano:true}]});pisos.set(pista,.9*S.vc.reduce((t,v)=>t+S.paso/v,0))}
  return pisos.get(pista);
}
function creaRecords(almacen,pistas){
  const valida=(modo,pista)=>MODOS.includes(modo)&&Number.isInteger(pista)&&pista>0&&pista<Math.min(pistas,PISTA_MAX);
  const llave=(modo,pista)=>'rec_'+modo+'_'+pista;
  const lee=async(modo,pista)=>{const h=await almacen.leer(llave(modo,pista));return{lista:h?h.valor.lista:[],marca:h?h.marca:null}};
  async function cambia(modo,pista,hacer){
    for(let i=0;i<5;i++){const{lista,marca}=await lee(modo,pista),nueva=hacer(lista);if(!nueva)return lista;if(await almacen.escribir(llave(modo,pista),{lista:nueva},marca))return nueva}
    throw new Error('No se pudo guardar el récord');
  }
  // la cuenta guarda el mejor tiempo propio de cada tabla (se ve aunque no esté entre los primeros)
  async function propio(alias,k,t){
    for(let i=0;i<5;i++){const h=await almacen.leer(clave(alias));if(!h)return;const u=h.valor;u.vueltas=u.vueltas||{};
      if(u.vueltas[k]<=t)return;u.vueltas[k]=t;if(await almacen.escribir(clave(alias),u,h.marca))return}
  }
  const lugar=(lista,alias)=>lista.findIndex(x=>x.alias.toLowerCase()===alias.toLowerCase());
  // solo para el servidor: quien llama ya comprobó la cuenta y midió o revisó el tiempo
  async function anota({alias,modo,pista,t,auto}){
    if(!valida(modo,pista)||!(t>=piso(pista)&&t<=900))return null;
    t=Math.round(t*1000)/1000;auto=Math.max(0,Math.min(99,Math.floor(+auto)||0));
    await propio(alias,modo+'_'+pista,t);
    let antes=-1;
    const lista=await cambia(modo,pista,l=>{antes=lugar(l,alias);if(antes>=0&&l[antes].t<=t)return null;
      return[...l.filter((x,i)=>i!==antes),{alias,t,auto}].sort((a,b)=>a.t-b.t).slice(0,GUARDADOS)});
    return{top:lista.slice(0,3),puesto:lugar(lista,alias)+1};
  }
  const envios=new Map();let minuto=0;
  async function api(accion,d,ahora=Date.now()){
    if(!d||!valida(d.modo,d.pista))return error(400,'Mapa o modo no válido');
    let cuenta=null;
    if(d.alias&&d.token){const c=await atiende(almacen,'yo',{alias:d.alias,token:d.token});if(c.estado===200)cuenta=c.cuerpo.alias}
    if(accion==='records'){
      const{lista}=await lee(d.modo,d.pista),h=cuenta&&await almacen.leer(clave(cuenta));
      return{estado:200,cuerpo:{top:lista.slice(0,3),mio:(h&&h.valor.vueltas&&h.valor.vueltas[d.modo+'_'+d.pista])||null}};
    }
    // en línea los tiempos solo los pone el servidor con su propia carrera
    if(d.modo!=='rapida'&&d.modo!=='camp')return error(400,'Ese modo lo anota el servidor');
    if(!cuenta)return error(401,'Inicia sesión con alias y PIN para publicar tu tiempo');
    const base=[d.modo,d.pista,cuenta.toLowerCase()].join('.');
    if(accion==='salidavuelta')return{estado:200,cuerpo:{boleto:ahora+'.'+firma(await secreto(almacen),base+'.'+ahora)}};
    if(Math.floor(ahora/60000)!==minuto){minuto=Math.floor(ahora/60000);envios.clear()}
    const n=(envios.get(cuenta)||0)+1;envios.set(cuenta,n);
    if(n>6)return error(429,'Demasiados tiempos seguidos. Espera un minuto');
    // boleto: la carrera empezó al menos una vuelta antes y hace menos de 2 horas
    // shortcut: un programa que espere y mienta aún pasaría; para evitarlo el servidor tendría que correr la carrera
    const[salida,sello]=String(d.boleto||'').split('.'),t=+d.t;
    if(sello!==firma(await secreto(almacen),base+'.'+salida)||!(ahora-salida>=1000*t&&ahora-salida<7200000))return error(400,'No se pudo comprobar el tiempo');
    const r=await anota({alias:cuenta,modo:d.modo,pista:d.pista,t,auto:d.auto});
    return r?{estado:200,cuerpo:r}:error(400,'Tiempo no válido');
  }
  // cuenta borrada: sus tiempos salen de las tablas donde estuvo
  async function borra(alias,llaves){
    for(const k of llaves){const[modo,p]=k.split('_'),pista=+p;if(valida(modo,pista))await cambia(modo,pista,l=>lugar(l,alias)<0?null:l.filter((x,i)=>i!==lugar(l,alias)))}
  }
  return{api,anota,borra,piso};
}
module.exports={creaRecords,MODOS};
