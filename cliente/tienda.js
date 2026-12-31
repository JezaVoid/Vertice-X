// Precios y puntos. Lo usan el celular y el servidor, para que las cuentas coincidan.
// Todo lo que se compra es visual.
(function(){
const PRECIOS={c8:300,c9:300,c10:300,c11:300, // colores Rosa, Cian, Negro, Dorado
  a1:200,a2:400, // acabado mate y metálico
  d2:200,d3:350,d4:350, // franjas laterales, degradado, cuadros
  r1:250,r2:250,r3:250, // rines
  k2:200,k3:300, // cascos con aletas y con estrella
  v1:150,v2:150,v3:150,v4:250, // visores
  t2:200,t3:250}; // trajes mitades y cuadros
// qué artículo exige cada dato de la elección: [lista, posición, letra, resta]
const REGLAS=[['est',0,'c',1],['est',1,'c',1],['est',6,'c',1],['est',2,'a',0],['est',3,'d',0],['est',5,'r',0],
  ['pil',1,'c',0],['pil',3,'c',0],['pil',9,'c',1],['pil',11,'c',1],['pil',13,'c',1],['pil',2,'k',0],['pil',12,'v',0],['pil',10,'t',0]];
const articulo=(letra,valor,resta)=>{if(globalThis.TIENDA.todo)return null;const id=letra+(valor-resta);return PRECIOS[id]?id:null};
const premio=r=>(r.fin?100+Math.max(0,r.n-r.pos)*20:20)+(r.fin&&r.vr?50:0)+(r.fin&&r.limpio?30:0);
// quita lo que no se ha comprado (se puede ver en la vista previa, pero no usar)
function filtra(sel,compras,colorBase){
  const s={...sel,pil:sel.pil.slice(),est:sel.est.slice()},tiene=id=>!id||compras.includes(id);
  if(!tiene(articulo('c',s.co,0)))s.co=colorBase;
  for(const[l,k,letra,resta]of REGLAS)if(!tiene(articulo(letra,s[l][k],resta)))s[l][k]=0;
  return s;
}
// filtro básico de alias: ignora acentos, números usados como letras y separadores
const FEOS=['puta','puto','mierda','verga','pendej','culer','cabron','chinga','pinche','joto','maricon','mamon','zorra','perra','nazi','hitler','fuck','shit','bitch','nigg','faggot','whore','cunt','dick','porno','violad'];
const ofensivo=a=>{const t=String(a).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[0134578@$]/g,c=>({0:'o',1:'i',3:'e',4:'a',5:'s',7:'t',8:'b','@':'a','$':'s'}[c])).replace(/[^a-z]/g,'');return FEOS.some(p=>t.includes(p))};
// retos: se cumplen una sola vez cada uno. "u" trae las metas y victorias acumuladas, contando esta carrera
const RETOS=[
  ['meta','Termina una carrera',100,r=>r.fin],
  ['limpia','Termina sin sanciones',100,r=>r.fin&&r.limpio],
  ['rapida','Haz la vuelta más rápida y termina',150,r=>r.fin&&r.vr],
  ['ganador','Gana una carrera',150,r=>r.fin&&r.pos===1],
  ['cinco','Termina 5 carreras',200,(r,u)=>u.metas>=5],
  ['tres','Gana 3 carreras',250,(r,u)=>u.victorias>=3]];
const cumple=(r,u)=>RETOS.filter(x=>!(u.retos||[]).includes(x[0])&&x[3](r,u));
// niveles de piloto: la experiencia solo desbloquea cosas visuales, y nada de lo comprado se pierde
const NIVELES={2:'v1',3:'k2',4:'t2',5:'k3',6:'t3'};
const NOMBRE_PREMIO={v1:'un visor',k2:'casco con aletas',t2:'traje de mitades',k3:'casco con estrella',t3:'traje de cuadros'};
const CELEBRA=[['Confeti',1],['Fuegos',3],['Lluvia dorada',5]];
const nivel=xp=>1+Math.floor((xp||0)/300);
const experiencia=r=>r.fin?100+Math.max(0,r.n-r.pos)*20:0;
// suma experiencia a "u" y entrega lo de los niveles nuevos
function sube(u,r){
  const antes=nivel(u.xp);u.xp=(u.xp||0)+experiencia(r);const ganado=[];
  for(let n=antes+1;n<=nivel(u.xp);n++){const id=NIVELES[n];if(id&&!u.compras.includes(id)){u.compras.push(id);ganado.push(NOMBRE_PREMIO[id])}}
  return{nivel:nivel(u.xp),subio:nivel(u.xp)>antes,ganado};
}
// reto del día: sale de la fecha, así es igual para todos
const PISO=[67,69,71,72,72,55,69,65,52,61,56,87,59,56,61]; // vuelta más rápida que se acepta en cada circuito
function retoDelDia(fecha){
  let h=2166136261;for(const c of String(fecha))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  const pista=1+h%(PISO.length-1); // sin la de práctica
  return{pista,mo:(h>>>8)%12,piso:PISO[pista]};
}
// INTERRUPTOR: true = todo disponible sin comprar. En false vuelven los candados; los puntos y compras no se tocan.
const TODO_DESBLOQUEADO=true;
if(TODO_DESBLOQUEADO)for(const c of CELEBRA)c[1]=1;
globalThis.TIENDA={todo:TODO_DESBLOQUEADO,NIVELES,CELEBRA,nivel,experiencia,sube,retoDelDia,RETOS,cumple,ofensivo,FALLOS:['Se traba o va lento','El celular no conecta','El volante responde mal','Algo se ve mal','Se cerró o se quedó pegado','Otro problema'],PRECIOS,REGLAS,articulo,premio,filtra};
})();
