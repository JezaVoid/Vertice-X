// Rangos del competitivo: todo se calcula y se guarda en el servidor.
const{atiende}=require('./cuentas.js');
const{nivelNuevo}=require('../sim/ia.js');
const INICIO=800,RANGOS=['Bronce','Plata','Oro','Platino','Leyenda'];
// Bronce < 900, Plata < 1100, Oro < 1300, Platino < 1500, Leyenda de ahí en adelante
const nivelDe=m=>Math.max(0,Math.min(4,Math.floor((m-700)/200)));
const temporada=f=>Math.floor((f.getUTCFullYear()*12+f.getUTCMonth())/2); // dos meses
// orden: el campo de la carrera del primero al último, {mmr,bot}. Los bots pesan menos que las personas.
function cambio(orden,yo){
  let s=0;
  orden.forEach((o,n)=>{if(n===yo)return;const espera=1/(1+10**((o.mmr-orden[yo].mmr)/400));s+=(o.bot?.4:1)*((yo<n?1:0)-espera)});
  return Math.round(80*s/(orden.length-1));
}
const de=(o,k)=>Object.hasOwn(o,k)?o[k]:null;

// shortcut: todos los rangos en un solo dato (alcanza para miles de jugadores); con más, una clave por jugador y un índice ordenado
function creaRangos(almacen,hoy=()=>new Date()){
  // copia en memoria: amigos y sala la consultan muchas veces; se vuelve a leer después de escribir
  let copia=null,cambios=0;
  async function lee(){
    const t=temporada(hoy());let c=copia;
    if(!c){const n=cambios,hay=await almacen.leer('rk');c={v:hay?hay.valor:{t,j:{}},marca:hay?hay.marca:null};if(n===cambios)copia=c}
    const v=c.v;
    // temporada nueva: todos bajan un poco hacia el punto de inicio, sin volver a cero
    for(;v.t<t;v.t++)for(const x of Object.values(v.j))x.m=Math.round(INICIO+(x.m-INICIO)*.75);
    return c;
  }
  // si dos carreras terminan a la vez, se vuelve a leer y se repite
  async function cambia(hacer){
    for(let i=0;i<5;i++){
      const{v,marca}=await lee(),w=structuredClone(v),r=hacer(w.j),bien=await almacen.escribir('rk',w,marca);
      cambios++;copia=null;if(bien)return r;
    }
    throw new Error('No se pudo guardar el rango');
  }
  const clave=a=>a.toLowerCase();
  // nivel oculto de cada cuenta, aparte de los rangos para que quien solo juega casual no salga en la tabla
  async function cambiaNivel(hacer){
    for(let i=0;i<5;i++){const h=await almacen.leer('nv'),v=h?{...h.valor}:{},r=hacer(v);if(await almacen.escribir('nv',v,h?h.marca:null))return r}
    throw new Error('No se pudo guardar el nivel');
  }
  return{
    async verifica(alias,token){
      const c=await atiende(almacen,'yo',{alias,token});if(c.estado!==200)return null;
      const x=de((await lee()).v.j,clave(c.cuerpo.alias));
      return{alias:c.cuerpo.alias,mmr:x?x.m:INICIO};
    },
    async consulta(alias){const x=de((await lee()).v.j,clave(alias));return{alias,mmr:x?x.m:INICIO}},
    suma:cambios=>cambia(j=>cambios.map(({alias,d})=>{
      const k=clave(alias),x=de(j,k)||(j[k]={a:alias,m:INICIO}),antes=x.m;x.m=Math.max(0,x.m+d);
      return{alias,antes,despues:x.m,rango:RANGOS[nivelDe(x.m)]};
    })),
    async tabla(alias){
      const lista=Object.values((await lee()).v.j).sort((a,b)=>b.m-a.m),yo=lista.findIndex(x=>clave(x.a)===clave(String(alias||''))),
        ver=x=>({alias:x.a,puntos:x.m,rango:RANGOS[nivelDe(x.m)]});
      return{top:lista.slice(0,100).map(ver),yo:yo<0?null:{pos:yo+1,...ver(lista[yo])},temporadaTermina:Date.UTC(Math.floor((temporada(hoy())+1)/6),(temporada(hoy())+1)%6*2,1)};
    },
    async leeNivel(alias){const h=await almacen.leer('nv');return h?de(h.valor,clave(alias)):null},
    sumaNivel:(alias,carrera)=>cambiaNivel(v=>v[clave(alias)]=nivelNuevo(de(v,clave(alias))??45,carrera)),
    borra:async alias=>{await cambiaNivel(v=>{delete v[clave(alias)]});await cambia(j=>{delete j[clave(alias)]})},
  };
}
console.assert(nivelDe(800)===0&&nivelDe(900)===1&&nivelDe(1500)===4&&temporada(new Date('2026-02-28'))===temporada(new Date('2026-01-01')),'rangos y temporadas');
console.assert(cambio([{mmr:800},{mmr:800}],0)===40&&cambio([{mmr:800},{mmr:800,bot:true}],0)===16&&cambio([{mmr:800},{mmr:800}],1)===-40,'ganar sube, perder baja, el bot vale menos');
module.exports={creaRangos,cambio,nivelDe,RANGOS,INICIO};
