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
// autos: m<número>. Sin cuenta se usan los BASICOS (uno de cada categoría); el resto se gana o se compra
const BASICOS=[8,33,1,24,27],INICIAL=1; // Leyenda 88
const AUTOS_NORMALES=[49,2,3,4,5,9,10,11,12,13,15,16,18,19,20,21,23,25,28,31,32,36,37,39,40,41,42,43,45,6,47,48,50];
const AUTOS_TOP=[46,7,26,0,51];
for(const m of AUTOS_NORMALES)PRECIOS['m'+m]=800;
for(const m of AUTOS_TOP)PRECIOS['m'+m]=2000;
PRECIOS.c11=600;PRECIOS.v4=500;
// piezas: [letra, posición en "est", precio, nombres por valor (0 = de serie, gratis; null = ya tiene artículo arriba)]
const PIEZAS_TIENDA=[
  ['d',3,250,[0,'Diseño Franjas',null,null,null,'Diseño Doble raya','Diseño Diagonal','Bandera México','Bandera Italia','Bandera Francia','Bandera Alemania','Bandera Japón','Diseño Retro','Diseño Neón','Diseño Camuflaje','Diseño Dorado','Diseño Navidad']],
  ['r',5,250,[0,null,null,null,'Rin Cruz','Rin Panal','Rin Seis radios','Rin Rayos en V']],
  ['b',7,150,[0,'Banda Blanca','Banda Roja','Banda Azul','Sin banda']],
  ['h',8,200,[0,'Humo del color del auto','Humo Rosa','Humo Azul','Humo Verde','Humo Morado','Humo Naranja']],
  ['w',10,350,[0,'Alerón Doble plano','Alerón Aleta central','Alerón Cola de pato','Alerón Gran ala']],
  ['n',11,200,[0,'Nariz Punta afilada','Nariz Con aletas']],
  ['j',12,200,[0,'Toma alta','Tomas laterales']],
  ['q',22,300,[0,'Cofre Toma central','Cofre Ventilas','Cofre Doble joroba','Cofre Carbono']],
  ['o',23,200,[0,'Faros Dobles','Faros Rasgados','Faros Barra LED','Faros Cuadrados']],
  ['f',24,200,[0,'Humo en Nubes','Humo en Anillos','Humo en Rombos']],
  ['g',26,300,[0,'Fuego Azul','Fuego Verde','Fuego Morado','Fuego Rosa']],
  ['s',28,350,[0,'Escape Doble','Escape Cuádruple','Escape Lateral','Escape Vertical','Escape Central','Escape Cañón','Escapes Elevados','Escape Salida corta']],
  ['x',29,400,[0,'Ensanchadores Atornillados','Ensanchadores Pintados','Ensanchadores Cuadrados','Ensanchadores De pista','Ensanchadores Todoterreno']]];
const NOMBRE_PIEZA={l1:'Color libre'};
for(const[letra,,precio,nombres]of PIEZAS_TIENDA)nombres.forEach((n,v)=>{if(n){PRECIOS[letra+v]=precio;NOMBRE_PIEZA[letra+v]=n}});
PRECIOS.d13=PRECIOS.d15=600;PRECIOS.l1=800; // l1: color libre, un solo desbloqueo para las tres zonas
// las piezas cuestan el doble de su precio base en la tienda (los autos no), para que las cajas sigan conviniendo
for(const id in PRECIOS)if(id[0]!=='m')PRECIOS[id]*=2;
// lo mejor NUNCA sale en contenedores: solo tienda directa. El color libre va aquí porque permite pintar de dorado
const SOLO_TIENDA=[...AUTOS_TOP.map(m=>'m'+m),'c11','v4','l1','d13','d15','r7','w4','s6','s7','x5','q4','o3','g3'];
const rareza=id=>SOLO_TIENDA.includes(id)?'exclusivo':id[0]==='m'?'legendaria':PRECIOS[id]>=700?'épica':PRECIOS[id]>=500?'rara':'común';
const RAREZAS=['común','rara','épica','legendaria'];
// probabilidades en %: común, rara, épica, legendaria; "cupo" reparte las 25 de la caja en esa proporción. Se muestran antes de abrir
const CAJAS={basico:{nombre:'Básico',precio:300,prob:[65,25,8,2],cupo:[16,6,2,1]},pro:{nombre:'Pro',precio:450,prob:[40,32,20,8],cupo:[10,8,5,2]},elite:{nombre:'Élite',precio:550,prob:[20,32,32,16],cupo:[5,8,8,4]}};
const GARANTIA=20; // cada 20 aperturas sin legendaria (auto), la siguiente lo es
// las 25 que hay ahora en un contenedor: al azar, y salen otras 25 después de cada tirada.
// La mezcla sale del alias y de cuántas cosas tienes: así el celular enseña exactamente las mismas de las que sortea el servidor.
const revuelto=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>16,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);return(h^h>>>16)>>>0};
const semillaDe=u=>(u.alias||'')+'|'+u.compras.length;
const contenido=(caja,compras,semilla='')=>RAREZAS.map((r,i)=>Object.keys(PRECIOS).filter(id=>rareza(id)===r&&!compras.includes(id))
  .sort((a,b)=>revuelto(semilla+caja+a)-revuelto(semilla+caja+b)).slice(0,CAJAS[caja].cupo[i]));
// sortea algo que no se tenga; "azar(n)" da un entero de 0 a n-1 (en el servidor, criptográfico)
function sortea(caja,compras,secas,azar,semilla){
  const libres=contenido(caja,compras,semilla);
  const peso=CAJAS[caja].prob.map((p,i)=>!libres[i].length||secas>=GARANTIA-1&&i<3&&libres[3].length?0:p),total=peso.reduce((a,b)=>a+b,0);
  if(!total)return null;
  let x=azar(total),i=0;while(x>=peso[i])x-=peso[i++];
  return{id:libres[i][azar(libres[i].length)],rareza:RAREZAS[i]};
}
const NOMBRE_COSA={c8:'Color Rosa',c9:'Color Cian',c10:'Color Negro',c11:'Color Dorado',a1:'Acabado mate',a2:'Acabado metálico',d2:'Franjas laterales',d3:'Degradado',d4:'Cuadros',
  r1:'Rin 1',r2:'Rin 2',r3:'Rin 3',k2:'Casco con aletas',k3:'Casco con estrella',v1:'Visor 1',v2:'Visor 2',v3:'Visor 3',v4:'Visor especial',t2:'Traje de mitades',t3:'Traje de cuadros',...NOMBRE_PIEZA};
// qué artículo exige cada dato de la elección: [lista, posición, letra, resta]
const REGLAS=[['est',0,'c',1],['est',1,'c',1],['est',6,'c',1],['est',2,'a',0],...PIEZAS_TIENDA.map(([l,k])=>['est',k,l,0]),['est',18,'l',0],['est',19,'l',0],['est',20,'l',0],
  ['pil',1,'c',0],['pil',3,'c',0],['pil',9,'c',1],['pil',11,'c',1],['pil',13,'c',1],['pil',2,'k',0],['pil',12,'v',0],['pil',10,'t',0]];
const articulo=(letra,valor,resta)=>{if(globalThis.TIENDA.todo)return null;const id=letra==='l'?(valor?'l1':''):letra+(valor-resta);return PRECIOS[id]?id:null};
const premio=r=>(r.fin?100+Math.max(0,r.n-r.pos)*20:20)+(r.fin&&r.vr?50:0)+(r.fin&&r.limpio?30:0);
// quita lo que no se ha comprado (se puede ver en la vista previa, pero no usar)
// "antes" es lo último que se usó y sí se tiene: lo bloqueado regresa a eso, y si no hay, a lo básico
function filtra(sel,compras,colorBase,antes){
  const s={...sel,pil:sel.pil.slice(),est:sel.est.slice()},tiene=id=>!id||compras.includes(id);
  if(s.mo!==undefined&&!tiene(articulo('m',s.mo,0))){ // auto bloqueado: regresa el último, con sus colores y piezas
    if(antes&&tiene(articulo('m',antes.mo,0))){s.mo=antes.mo;s.co=antes.co;s.est=antes.est.slice()}else s.mo=INICIAL}
  if(!tiene(articulo('c',s.co,0)))s.co=antes&&tiene(articulo('c',antes.co,0))?antes.co:colorBase;
  for(const[l,k,letra,resta]of REGLAS)if(!tiene(articulo(letra,s[l][k],resta))){
    const v=antes&&antes[l][k];s[l][k]=v!=null&&tiene(articulo(letra,v,resta))?v:0}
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
const TODO_DESBLOQUEADO=false;
if(TODO_DESBLOQUEADO)for(const c of CELEBRA)c[1]=1;
// pase de batalla: gratis y sin caducidad. Su nivel es el nivel de piloto (sube corriendo).
// Pares 2 a 28: una pieza de contenedor; 15 y 30: un auto; los demás: puntos. Si la pieza o el auto ya se tiene, se dan los puntos.
const PIEZAS_PASE=['n1','b1','h2','j1','o1','f1','a1','d6','h4','g1','w1','s1','q1','x1'];
const PASE=Array.from({length:30},(_,i)=>{const n=i+1;return n===15?{item:'m2',puntos:400}:n===30?{item:'m12',puntos:400}:n%2?{puntos:150}:{item:PIEZAS_PASE[n/2-1],puntos:150}});
// entrega el premio de un nivel una sola vez; devuelve el texto del error o lo reclamado
function reclama(u,n){
  if(!Number.isInteger(n)||!PASE[n-1])return{error:'Ese nivel no existe'};
  u.pase=u.pase||[];
  if(u.pase.includes(n))return{error:'Ese premio ya lo reclamaste'};
  if(nivel(u.xp)<n)return{error:'Todavía no llegas a ese nivel'};
  const p=PASE[n-1],nuevo=p.item&&!u.compras.includes(p.item);
  if(nuevo)u.compras.push(p.item);else u.puntos+=p.puntos;
  u.pase.push(n);return nuevo?{item:p.item}:{puntos:p.puntos};
}
// la tienda va por grupos: son más de cien cosas
const GRUPOS=[['Autos','m'],['Pintura','cadl'],['Rines y llantas','rbx'],['Piezas','wnjqos'],['Humo y fuego','hfg'],['Piloto','kvt']];
// tienda del día: los autos exclusivos siempre, y 5 cosas al azar de cada grupo. Sale de la fecha (medianoche de Sonora),
// así es igual para todos y el servidor puede comprobarla
const DIA=864e5,HUSO=7*36e5;
const diaDe=ms=>Math.floor((ms-HUSO)/DIA),faltaDia=ms=>DIA-(ms-HUSO)%DIA;
const TOP=SOLO_TIENDA.filter(id=>id[0]==='m');
const orden=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;h^=h>>>16;h=Math.imul(h,2246822507);return(h^(h>>>13))>>>0};
const deHoy=(letras,ms)=>Object.keys(PRECIOS).filter(id=>letras.includes(id[0])&&!TOP.includes(id))
  .sort((a,b)=>orden(diaDe(ms)+a)-orden(diaDe(ms)+b)).slice(0,5);
const vende=(letras,ms)=>[...TOP.filter(id=>letras.includes(id[0])),...deHoy(letras,ms)];
const enTienda=(id,ms)=>GRUPOS.some(g=>vende(g[1],ms).includes(id));
globalThis.TIENDA={vende,enTienda,faltaDia,PASE,reclama,GRUPOS,todo:TODO_DESBLOQUEADO,NIVELES,CELEBRA,nivel,experiencia,sube,retoDelDia,RETOS,cumple,ofensivo,FALLOS:['Se traba o va lento','El celular no conecta','El volante responde mal','Algo se ve mal','Se cerró o se quedó pegado','Otro problema'],PRECIOS,REGLAS,articulo,premio,filtra,BASICOS,INICIAL,CAJAS,GARANTIA,SOLO_TIENDA,NOMBRE_COSA,rareza,sortea,contenido,semillaDe,RAREZAS};
})();
