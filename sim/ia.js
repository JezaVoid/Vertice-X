// Pilotos controlados por el juego.
(function(g){
const wrap=typeof module!=='undefined'?require('./fisica.js').wrap:g.wrap;
// Rivales: cada dificultad cambia cuánto se ciñen a la trazada, dónde frenan, qué tan cerca del límite van
// y cuánto espacio buscan para rebasar. Todos usan la misma física que los jugadores.
const NIVELES=[{linea:.8,freno:.4,limite:.82,vista:24,giro:5},{linea:.93,freno:.31,limite:.945,vista:30,giro:6},{linea:1,freno:.29,limite:1.015,vista:36,giro:7}];
const tope=(x,m)=>Math.max(-m,Math.min(m,x));
// Cuánto se aparta de la trazada: sigue su lugar, prepara el rebase por el lado libre o cubre el interior.
function hueco(S,a,n){
  const{pts,N,paso,off,lat,autos}=S;
  const lado=o=>(o.p.x-pts[o.i].x)*lat[o.i].x+(o.p.z-pts[o.i].z)*lat[o.i].z;
  // metros por delante (positivo) o por detrás (negativo) en la pista
  const metros=o=>(((o.i-a.i+N+N/2)%N)-N/2)*paso;
  const base=off[a.i]*n.linea,yo=lado(a),interior=Math.sign(off[(a.i+25)%N])||1;
  if(a.d===undefined||S.T<.1){a.d=yo-base;a.rebase=null}
  let meta=base+a.carril*.3;
  // elegir a quién pasar: el más cercano por delante que no vaya claramente más rápido
  if(a.rebase&&(a.rebase.o.ausente||metros(a.rebase.o)<-7||metros(a.rebase.o)>n.vista+8))a.rebase=null;
  if(!a.rebase){
    let cerca=null;
    for(const o of autos){if(o===a||o.ausente)continue;const g=metros(o);if(g>0&&g<n.vista&&o.v<a.v+3&&(!cerca||g<metros(cerca)))cerca=o}
    if(cerca){const l=lado(cerca),der=6.5-l,izq=l+6.5; // espacio a cada lado del rival
      a.rebase={o:cerca,s:der>3.4&&izq>3.4?interior:der>izq?1:-1}}
  }
  if(a.rebase)meta=lado(a.rebase.o)+a.rebase.s*3.8;
  else if(a.perfil==='defiende'||n.defiende)for(const o of autos){const g=-metros(o);if(o!==a&&!o.ausente&&g>7&&g<18&&o.v>a.v-1){meta=base+interior*2.6;break}}
  // con alguien al costado se le deja su espacio: nadie se le echa encima
  for(const o of autos){if(o===a||o.ausente||Math.abs(metros(o))>7)continue;const l=lado(o);
    if(Math.abs(l-yo)<5.5)meta=l>yo?Math.min(meta,l-3.5):Math.max(meta,l+3.5)}
  // en la salida cada rival se queda en su fila: con la parrilla llena, cruzarse ahí acaba en choque
  if(S.T<4&&autos.length>6){a.rebase=null;meta=(yo>0?1:-1)*3.4}
  meta=tope(meta,6.3);
  const d=meta-base;a.d+=tope(d-a.d,n.giro/60);
  return a.d;
}
function ia(S,a){
  const{pts,N,paso,dir,off,lat,vc,autos,nivel,azar}=S;
  // el perfil solo se vuelve a calcular si cambia la habilidad (antes: un objeto nuevo por bot en cada paso)
  if(!a.humano&&a.hab!=null&&a.habPerfil!==a.hab){a.habPerfil=a.hab;a.bot=g.perfilBot(a.hab)}
  const bot=!a.humano&&a.hab!=null?a.bot:null;
  if(!a.humano){if(a.fallo>0){a.fallo-=1/60;return{s:a.desvio,a:1,f:0,b:false,o:false}}if(a.v>30&&azar()<(bot?bot.errores:a.perfil==='preciso'?0:[.0014,.0005,.0001][nivel])){a.fallo=.35;a.desvio=(azar()-.5)*.5}}
  const obj=(a.i+6+Math.floor(a.v/5))%N;
  const n=bot||NIVELES[nivel];
  let carril,desvio=0;
  if(a.humano){ // piloto automático de los jugadores: se queda como estaba
    carril=tope(off[obj]+a.carril*.3,7);
    for(const o of autos){const g=(o.i-a.i+N)%N;if(o!==a&&!S.sinChoques&&g>0&&g*paso<20)carril=o.p.clone().sub(pts[o.i]).dot(lat[o.i])>0?-4:4}
  }else{desvio=S.sinChoques?0:hueco(S,a,n);carril=tope(off[obj]*n.linea+desvio,6.3)}
  const t=pts[obj].clone().addScaledVector(lat[obj],carril);
  const s=tope(-wrap(Math.atan2(t.x-a.p.x,t.z-a.p.z)-a.h)*2.5,1);
  // frenada: se mira hasta donde hace falta; el arriesgado frena más tarde y el constante, antes
  // salida en grupo (parrilla grande, primeros segundos): se frena antes y se guarda más distancia
  const grupo=!a.humano&&autos.length>6&&S.T<40&&a.perfil!=='arranca';
  const es=a.humano?null:a.perfil,ultima=a.n>=S.total-1;
  const antes=(a.humano?.25:n.freno*(es==='frena'?.9:es==='remata'&&ultima?.93:1))*(grupo?1.25:1);
  const lejos=Math.floor(a.v*antes*(S.lluvia?(es==='lluvia'?1.25:1.45):1)/paso);
  let lim=Math.min(vc[(a.i+3)%N],vc[(a.i+3+(lejos>>1))%N],vc[(a.i+3+lejos)%N]);
  // se mira todo el tramo de frenada, no solo tres puntos: así no se le escapa una curva cerrada
  if(!a.humano)for(let k=6;k<lejos;k+=3)lim=Math.min(lim,vc[(a.i+k)%N]);
  if(!a.humano)lim*=.975;   // margen: con la pista llena así no se van al muro
  if(S.lluvia&&lim<80)lim*=es==='lluvia'?.89:.85; // con lluvia las curvas se toman más despacio
  // fuera de la trazada la curva se toma más despacio
  if(!a.humano&&lim<70)lim*=1-.012*Math.min(6,Math.abs(desvio));
  lim*=(a.humano?[.86,.95,1.03][nivel]:n.limite)*a.estilo*(1-.2*a.dano)*(es==='remata'&&ultima?1.018:1)*(es==='salidas'&&vc[(a.i+12)%N]>vc[a.i]+2?1.025:1);
  for(const o of autos){if(o===a||S.sinChoques)continue;const dx=o.p.x-a.p.x,dz=o.p.z-a.p.z,ade=dx*Math.sin(a.h)+dz*Math.cos(a.h),costado=Math.abs(dx*Math.cos(a.h)-dz*Math.sin(a.h));if(ade>0&&ade<(grupo?8+a.v*.3:6+a.v*.18)&&costado<3.2){ // nunca se queda parado detrás de un auto detenido: avanza despacio y lo rodea
    let f=o.v+Math.max(0,ade-(grupo?6:5))*.8;if(!a.humano&&S.T>6&&o.v<5)f=Math.max(f,9);lim=Math.min(lim,f)}}
  const recto=lim>a.v+15;
  if(recto&&dir(a.i).angleTo(dir((a.i+25)%N))<.12&&(!bot||bot.drs>.5||azar()<.0007))a.recta=true;
  return{s,a:a.v<lim?1:0,f:a.v>lim+2?Math.min(1,(a.v-lim)/10):0};
}
g.ia=ia;
// la especialidad de cada lugar (el 0 es del primer jugador); no se muestra en pantalla
g.PERFILES=[null,'frena','salidas','arranca','lluvia','defiende','rebufo','bateria','preciso','remata'];
// aspecto de los rivales: ningún color ni modelo igual al de un jugador. Todo sale del puesto, así se repite entre carreras.
const RESERVA=['#84cc16','#8b5a2b','#0f766e','#9f1239','#a5b4fc','#14532d'];
const parecido=(a,b)=>Math.hypot(...[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)-parseInt(b.slice(i,i+2),16)))<70;
g.coloresRivales=(base,usados)=>{const libres=RESERVA.filter(c=>!usados.some(u=>parecido(u,c)));return base.map(c=>usados.some(u=>parecido(u,c))?libres.shift()||c:c)};
g.modelosRivales=(usados,variado)=>{if(!variado)return Array.from({length:10},(x,i)=>[0,1,18][i%3]);
  const libres=[10,12,13,16,1].filter(m=>!usados.includes(m));return[0,3,5,7,9,11,2,4,6,8].map(m=>usados.includes(m)?libres.shift()??m:m)};
// ----- nivel de 0 a 100: el de cada jugador (oculto) y la habilidad de cada rival -----
// cinco puntos de 25 en 25 (Bronce, Plata, Oro, Platino, Leyenda) y lo de en medio se interpola
const ANCLAS=[{linea:.8,freno:.4,limite:.787,vista:24,giro:5,errores:.003,drs:0},
  {linea:.93,freno:.31,limite:.888,vista:30,giro:6,errores:.0009,drs:1},
  {linea:.93,freno:.31,limite:.936,vista:30,giro:6,errores:.0004,drs:1},
  {linea:.93,freno:.31,limite:.945,vista:30,giro:6,errores:.0001,drs:1},
  {linea:1,freno:.29,limite:1.005,vista:36,giro:7,errores:0,drs:1}];
const cien=x=>Math.max(0,Math.min(100,x));
g.perfilBot=h=>{const x=cien(h)/25,i=Math.min(3,Math.floor(x)),t=x-i,p={defiende:h>=75};for(const k in ANCLAS[i])p[k]=ANCLAS[i][k]+(ANCLAS[i+1][k]-ANCLAS[i][k])*t;return p};
g.NIVEL_INICIAL=[20,45,70]; // jugador nuevo según la dificultad que elija
g.AJUSTE_DIF=[-20,0,20]; // Fácil, Normal y Difícil mueven el nivel de los rivales
g.promedioNivel=l=>l.length?l.reduce((t,x)=>t+(Number.isFinite(x)?x:45),0)/l.length:45;
// variación del grupo: tres un poco más rápidos, dos parejos y el resto algo más lentos
const REPARTO=[8,-3,4,-9,0,-6,6,-12,0];
g.repartoBots=(autos,centro,parejos)=>autos.filter(a=>!a.humano).forEach((a,n)=>a.hab=cien(centro+(parejos?0:REPARTO[n%9])));
// qué nivel mostró alguien en una carrera, comparado con los rivales de esa misma carrera (misma pista y clima).
// Sirve su mejor vuelta, su lugar, sus choques y sus vueltas a la pista. Sin vuelta completa o sin rivales: null
g.rendimiento=(autos,yo)=>{
  const corren=autos.filter(a=>!a.ausente&&a.mejor),bots=corren.filter(a=>!a.humano&&a.hab!=null);
  if(!yo.mejor||!bots.length)return null;
  const media=f=>bots.reduce((t,a)=>t+f(a),0)/bots.length,hab=media(a=>a.hab),vuelta=media(a=>a.mejor);
  // lugar: primero quien llegó, por tiempo; los demás por lo que alcanzaron a avanzar
  const delante=(a,b)=>a.fin!=null&&b.fin!=null?a.fin-b.fin:a.fin!=null?-1:b.fin!=null?1:(b.n*1e6+b.i)-(a.n*1e6+a.i);
  const todos=autos.filter(a=>!a.ausente).sort(delante),lugar=1-2*todos.indexOf(yo)/Math.max(1,todos.length-1);
  const ritmo=cien(hab+(vuelta-yo.mejor)/vuelta*K),puesto=cien(hab+20*lugar);
  const castigo=Math.min(10,(yo.golpes||0)*.5+(yo.sanciones||[]).filter(s=>s.motivo==='Volver a la pista').length*3);
  // salir adelante ayuda (pista libre): se descuenta según el lugar de salida (medido: unos 9 puntos)
  const salida=yo.cajon==null?0:1-2*yo.cajon/Math.max(1,todos.length-1);
  return cien(.6*ritmo+.4*puesto-castigo-9*salida);
};
const K=700; // puntos de nivel por cada 100 % de diferencia de vuelta (de nivel 0 a 100 hay cerca de 13 %)
// cambia poco a poco y pesan más las carreras recientes: como mucho 8 puntos por carrera
g.nivelNuevo=(antes,carrera)=>{const x=Number.isFinite(antes)?antes:45;return carrera==null?x:Math.round(cien(x+Math.max(-8,Math.min(8,(carrera-x)*.3)))*10)/10};
})(typeof module!=='undefined'?module.exports:window);
