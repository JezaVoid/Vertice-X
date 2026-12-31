// Opciones de cara y peinado según el género. Las filas nuevas van al final (después de la escudería) para que lo guardado siga valiendo.
(function(){
const F={};
const fila=(clave,nombre,opciones)=>{F[clave]=OPC_PILOTO.length;OPC_PILOTO.push([nombre,opciones])};
fila('nariz','Nariz',['Pequeña','Recta','Ancha']);
fila('boca','Boca',['Sonrisa','Seria','Sonrisa abierta','De lado']);
fila('lentes','Lentes',['Sin lentes','De vista','De sol']);
fila('marcas','Pecas y lunar',['Nada','Pecas','Lunar']);
fila('aretes','Aretes',['Bolitas','Argollas','Colgantes','Sin aretes']);
window.FILA_ROSTRO=F;
TABS_PILOTO.cara[1].push(F.nariz,F.boca,F.lentes,F.marcas,F.aretes);
CABELLOS.push('#2a1a12','#ece6d2','#7c3aed');NOMBRE_CABELLO.push('Castaño oscuro','Platinado','Morado');
OPC_PILOTO[7][1][1]='Largo liso';
OPC_PILOTO[7][1].push('Degradado','Copete','Raya de lado','Mohicano','Melena','Largo ondulado','Dos coletas','Melena corta');
OPC_PILOTO[22][1][4]='Labial';
OPC_PILOTO[22][1].push('Barba de tres días','Barba completa','Candado','Delineado','Rubor');
// [hombre, mujer]
const PEINADOS=[[0,8,4,9,10,3,11,12],[1,13,2,14,6,7,15,3]];
const PARECIDO=[{1:12,2:12,5:9,6:12,7:12,13:12,14:12,15:12},{0:15,4:15,5:15,8:15,9:15,10:15,11:15,12:1}];
const ROSTRO=[[0,7,1,8,2,3,9],[0,4,5,10,11]];
window.PEINADOS_GENERO=PEINADOS;window.ROSTRO_GENERO=ROSTRO;
// quita lo que no es del género; lo guardado se cambia por lo más parecido
function segunGenero(p){
  const g=p[5]===1?1:0;
  if(!PEINADOS[g].includes(p[7]))p[7]=PARECIDO[g][p[7]];
  if(p[22]===6){p[22]=0;p[F.marcas]=1} // las pecas pasaron a su propia fila
  if(!ROSTRO[g].includes(p[22]))p[22]=0;
  if(!g)p[F.aretes]=0;
  return p;
}
const valido=pilotoValido;pilotoValido=x=>valido(x)&&!!segunGenero(x);
const base=pilotoBase;pilotoBase=i=>{const p=base(i);for(const k of Object.values(F))p[k]=0;return segunGenero(p)};
const mueve=window.mueveOpcion;window.mueveOpcion=(p,k,s)=>{
  if(k!==7&&k!==22)return segunGenero(mueve(p,k,s));
  segunGenero(p);const l=(k===7?PEINADOS:ROSTRO)[p[5]===1?1:0];p[k]=l[(l.indexOf(p[k])+s+l.length)%l.length];return p};
const azar=window.azarEn;window.azarEn=(p,claves)=>{azar(p,claves);const g=p[5]===1?1:0;
  for(const[k,l]of[[7,PEINADOS[g]],[22,ROSTRO[g]]])if(claves.includes(k)&&!bloqueada(p,k))p[k]=l[Math.floor(Math.random()*l.length)];
  return segunGenero(p)};
const rival=window.pilotoRival;window.pilotoRival=i=>segunGenero(rival(i));
window.etiquetaPiloto=(p,k)=>k===22?(p[5]===1?'Maquillaje':'Vello facial'):OPC_PILOTO[k][0];
const bloquea=window.bloqueada;window.bloqueada=(p,k)=>bloquea(p,k)||k===F.aretes&&p[5]!==1;
for(let i=0;i<10;i++)for(const g of[0,1]){const p=pilotoBase(i).slice();p[5]=g;segunGenero(p);
  console.assert(PEINADOS[g].includes(p[7])&&ROSTRO[g].includes(p[22]),'opción de otro género',i,g)}
})();
