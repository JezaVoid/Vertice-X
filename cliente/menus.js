// Portada, menú, resultados y campeonato.
let teclaS=0,frenoT=0,mejor=null,antes=performance.now(),fase='menu',T=0,total=3,luz=0,pint=0;
const NOMBRE_PISTA=['Circuito de práctica','Santuario del Viento','Bosque Umbrío','Aeródromo Viejo','Gran Ciudad',...CIRCUITOS.map(c=>c.nombre)];
function vueltasDe(){const v=String($('vueltas').value);return v[0]==='m'?Math.max(2,Math.round(+v.slice(1)*60/(enCamp()?3:1)/(ref*1.35))):+v}
function mostrar(q){$('portada').style.display=q==='portada'?'flex':'none';$('menu').style.display=q==='menu'?'grid':'none';for(const k of ['hud','vel','aviso'])$(k).style.display=q===''&&nJug===1?'block':'none';$('map').style.display=q===''?'block':'none';$('vistas').style.display=q===''?'block':'none';$('semaforo').style.display='none';$('intro').style.display='none'}
function portada(){menu();mostrar('portada')}
function semaforo(){mostrar('');fase='luces';T=0;S3.largar(total,nivel)}
function avanzar(){if(fase==='intro'){if(T>.4)saltaIntro()}else if(fase==='menu'&&$('portada').style.display==='flex')mostrar('menu');else if(fase==='menu'||fase==='fin')empezar()}
function parrilla(){prepararJugadores();S3.alinear();for(const a of autos){a.calor=a.freno=0;colocar(a)}}
function empezar(){if(entregado){seguirCamp();return}if(!todosListos())return;carreras++;
  // nombres nuevos en cada carrera; en campeonato y torneo se conservan
  if(enCamp()){if(!camp.nombres){camp.nombres=nombresNuevos();guardarCamp()}ponNombres(camp.nombres)}else ponNombres(window.nombresTorneo?.()||(sessionStorage.getItem('ultimoOrden')&&window.nombresSeguidos)||(window.nombresSeguidos=nombresNuevos()));
  window.sorteaCarrera?.();parrilla();window.reglasParrilla?.();total=vueltasDe();
  // en campeonato la dificultad queda fija desde la primera carrera
  if(enCamp()){if(camp.r===0||camp.dif===undefined){camp.dif=+$('dif').value;guardarCamp()}$('dif').value=camp.dif}
  nivel=+$('dif').value;ajustaRivales();mostrar('intro');fase='intro';$('intro').style.display='block';pintaSala();avisaEstado();const aviso_=window.textoTiempo?.()||'';$('intro').innerHTML='<b>'+NOMBRE_PISTA[pista]+'</b>'+total+' vueltas, '+N_AUTOS+' pilotos'+(nJug>1?', '+nJug+' jugadores':'')+'. Enter para saltar.';T=0;if(aviso_)$('intro').innerHTML+='<br><b>'+aviso_+'</b>';if(pista&&!S3.sinImpulso)$('intro').innerHTML+=htmlParrilla()}
// los rivales se ajustan antes de salir y no cambian en carrera; en el reto del día y en línea no (en línea lo decide el servidor)
let mideRitmo=false;
const seAdapta=()=>{try{return localStorage.getItem('adapta')!=='0'}catch(e){return true}};
const niveles=()=>{try{return JSON.parse(localStorage.getItem('niveles'))||{}}catch(e){return{}}};
// cada jugador se reconoce por su alias; sin alias, por su lugar
const quienNivel=i=>{const al=typeof remotos!=='undefined'&&String(remotos[i]?.al||'').trim().toLowerCase().slice(0,12);return al?'a:'+al:'j'+i};
function ajustaRivales(){
  mideRitmo=seAdapta()&&!S3.sinImpulso;
  autos.forEach((a,i)=>{a.estilo=ESTILOS[i];a.hab=null});
  if(!mideRitmo)return;
  // sin historial: solo, según la dificultad; en grupo, nivel medio
  const g=niveles(),media=promedioNivel(Array.from({length:nJug},(x,i)=>g[quienNivel(i)]??(nJug===1?NIVEL_INICIAL[nivel]:45)));
  let centro=media+AJUSTE_DIF[nivel];
  // en campeonato se fija en la primera carrera
  if(enCamp()){if(camp.r===0||!Number.isFinite(camp.hab)){camp.hab=centro;guardarCamp()}centro=camp.hab}
  repartoBots(autos,centro);
}
window.anotaRitmo=orden=>{
  if(!mideRitmo||S3.sinImpulso)return;mideRitmo=false;
  const g=niveles();
  for(let i=0;i<nJug;i++){const r=rendimiento(orden,autos[i]);if(r!==null)g[quienNivel(i)]=nivelNuevo(g[quienNivel(i)]??NIVEL_INICIAL[nivel],r)}
  try{localStorage.setItem('niveles',JSON.stringify(Object.fromEntries(Object.entries(g).slice(-30))))}catch(e){}
};
function menu(){parrilla();fase='menu';mostrar('menu');$('res').innerHTML='<h2>Vértice X</h2>';$('volver').style.display='none';$('emp').textContent='Iniciar carrera (Enter)';$('aviso').textContent='';if(enCamp())$('res').innerHTML+=tabla()}
// la pantalla se refresca cada medio segundo: solo se vuelve a armar si algo cambió, para no reiniciar las entradas
let resClave='';
function resultados(){
  const orden=[...autos].sort((a,b)=>a.fin!==null&&b.fin!==null?a.fin-b.fin:a.fin!==null?-1:b.fin!==null?1:prog(b)-prog(a));
  puntuar(orden);
  const res=$('res'),nueva=!res.querySelector('.tabla');
  if(nueva){res.classList.remove('ya');resClave=''}
  if(nueva||document.body.classList.contains('repitiendo'))window.resT0=performance.now();
  const clave=JSON.stringify([orden.map(a=>[autos.indexOf(a),a.fin,a.mejor,a.castigo,nombreDe(a)]),window.premiosDe&&premiosDe(J[0]),enCamp()&&entregado]);
  if(clave===resClave)return;resClave=clave;
  const nom=a=>nombreDe(a),col=a=>a.color,pasado=(performance.now()-window.resT0)/1000;
  const rapida=Math.min(...orden.map(a=>a.mejor||Infinity)),g=orden[0];
  const tiempo=(a,n)=>a.fin===null?'en pista':n&&g.fin!==null?'+'+(a.fin-g.fin).toFixed(3):fmt(a.fin);
  const filas=orden.map((a,n)=>'<tr class="'+(n?'':'gana ')+(autos.indexOf(a)<nJug?'humano':'')+'" style="animation-delay:'+(1.6+n*.08-pasado).toFixed(2)+'s">'+
    '<td>'+(n+1)+'º</td><td class="piloto"><b style="background:'+col(a)+'"></b>'+nom(a)+(window.chipDe?chipDe(a):'')+'</td><td>'+tiempo(a,n)+'</td>'+
    '<td'+(a.mejor&&a.mejor===rapida?' class="rapida" title="Vuelta más rápida"':'')+'>'+(a.mejor?fmt(a.mejor):'sin marca')+'</td><td>'+(a.castigo?'+'+a.castigo+' s':'—')+'</td></tr>').join('');
  res.innerHTML='<h2>Bandera a cuadros</h2><div style="display:flex;gap:6px;justify-content:center;align-items:end">'+[1,0,2].map(k=>'<div style="width:80px;height:'+[90,65,45][k]+'px;background:'+col(orden[k])+'">'+(k+1)+'º<br>'+nom(orden[k])+'</div>').join('')+'</div>'+
    '<div class="tabla"><table><thead><tr><th>Pos.</th><th class="piloto">Piloto</th><th>Tiempo</th><th>Mejor vuelta</th><th>Sanción</th></tr></thead><tbody>'+filas+'</tbody></table></div>';
  if(enCamp())res.innerHTML+=entregado?tabla():'<div>Esperando a los demás pilotos...</div>';
  // lo que añaden otros módulos, en orden
  window.anotaAyudas&&anotaAyudas();window.premiosEnResultados&&premiosEnResultados();window.podioEnResultados&&podioEnResultados();window.recordsEnResultados&&recordsEnResultados();
}
// un toque muestra todo de golpe
$('res').addEventListener('pointerdown',()=>{$('res').classList.add('ya');window.resT0=-1e6});
$('emp').onclick=e=>{e.target.blur();sonido();empezar()};$('volver').onclick=menu;$('jugar').onclick=e=>{e.target.blur();sonido();mostrar('menu')};$('atras').onclick=portada;
$('como').onclick=()=>{$('ayudaPanel').style.display=$('ayudaPanel').style.display==='block'?'none':'block'};
$('torneo').onclick=()=>{try{sessionStorage.removeItem('jugadores')}catch(e){}camp=nuevo();guardarCamp();irA(RONDAS[0])};
const NOMBRES=['Tú','Bruno','Kira','Leo','Nadia','Omar','Sofía','Dante'],RONDAS=[2,3,4],PUNTOS=[25,18,15,12,10,8,6,4,2,1];
let camp=null,entregado=false,campRoto=false;
// los competidores del juego llevan nombres inventados (el lugar 0 es tuyo)
const ponNombres=l=>NOMBRES.splice(1,NOMBRES.length-1,...l.slice(0,NOMBRES.length-1));
const nombresNuevos=()=>nombresAlAzar(NOMBRES.length-1,typeof remotos==='undefined'?[]:remotos.map(r=>r.al||''));
// un guardado dañado o de otra versión se avisa y se descarta, sin romper el juego
const campValido=c=>!!c&&(c.v===undefined||c.v===2)&&Number.isInteger(c.r)&&c.r>=0&&c.r<=3&&[c.pts,c.pos,c.ult].every(x=>Array.isArray(x)&&(x.length===6||x.length===N_AUTOS||x.length===10))&&c.pos.every(Array.isArray);
try{const x=localStorage.getItem('camp');if(x){camp=JSON.parse(x);if(camp!==null&&!campValido(camp)){camp=null;campRoto=true}}}catch(e){camp=null;campRoto=true}
// guardados con 6 o 10 pilotos siguen: los que faltan entran con 0 puntos y los que sobran salen
if(camp){while(camp.pts.length<N_AUTOS){camp.ult.push(camp.pts.length);camp.pts.push(0);camp.pos.push([])}camp.pts.length=camp.ult.length=camp.pos.length=N_AUTOS;camp.pos=camp.pos.map(p=>NOMBRES.map((n,k)=>p[k]||0))}
if(campRoto)try{localStorage.removeItem('camp')}catch(e){}
const campPendiente=()=>!!camp&&camp.r>0&&camp.r<3;
const guardarCamp=()=>{try{localStorage.setItem('camp',JSON.stringify(camp))}catch(e){}};
const irA=p=>{try{localStorage.setItem('pista',p)}catch(e){}location.reload()};
const nuevo=()=>({v:2,activo:true,r:0,pts:NOMBRES.map(()=>0),pos:NOMBRES.map(()=>NOMBRES.map(()=>0)),ult:NOMBRES.map((n,k)=>k)});
const enCamp=()=>camp&&camp.activo;
ponNombres(camp&&camp.nombres||nombresNuevos());
function tabla(){
  const o=NOMBRES.map((n,k)=>k).sort((a,b)=>{let d=camp.pts[b]-camp.pts[a];for(let k=0;!d&&k<N_AUTOS;k++)d=camp.pos[b][k]-camp.pos[a][k];return d||camp.ult[a]-camp.ult[b]});
  return'<h3>'+(camp.r>=3?'Campeón: '+NOMBRES[o[0]]:'Campeonato, carreras: '+camp.r+' de 3')+'</h3>'+o.map((n,k)=>'<div>'+(k+1)+'. '+NOMBRES[n]+' '+camp.pts[n]+' pts</div>').join('');
}
function puntuar(orden){
  if(!enCamp()||entregado)return;
  if(!orden.every(a=>a.fin!==null)&&T<yo.fin+30)return;
  entregado=true;const todos=[yo,...rivales];
  orden.forEach((a,k)=>{const n=todos.indexOf(a);camp.ult[n]=k;if(a.fin!==null){camp.pts[n]+=PUNTOS[k];camp.pos[n][k]++}});
  camp.r++;guardarCamp();$('emp').textContent=camp.r<3?'Siguiente carrera':'Terminar campeonato';
}
function seguirCamp(){
  if(camp.r>=3){camp.activo=false;guardarCamp();location.reload()}else irA(RONDAS[camp.r]);
}
try{const x=localStorage.getItem('dif');if(x!==null)$('dif').value=x}catch(e){}
$('dif').addEventListener('change',()=>{try{localStorage.setItem('dif',$('dif').value)}catch(e){}});
if(enCamp()&&camp.dif!==undefined)$('dif').value=camp.dif;
$('modo').value=enCamp()?'1':'0';
$('modo').onchange=()=>{if($('modo').value==='1'){camp=nuevo();guardarCamp();irA(RONDAS[0])}else{if(camp){camp.activo=false;guardarCamp()}location.reload()}};
if(enCamp()&&camp.r<3&&pista!==RONDAS[camp.r])irA(RONDAS[camp.r]);
$('pista').disabled=!!enCamp();
let directo=enCamp();try{directo=directo||sessionStorage.getItem('menu');sessionStorage.removeItem('menu')}catch(e){}
try{const r=+localStorage.getItem('record2'+pista);if(r)mejor=r}catch(e){}
