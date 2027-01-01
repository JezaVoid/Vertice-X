// La carrera: parrilla, salida, vueltas, tiempos y sanciones.
// La misma simulación sirve para el navegador y, más adelante, para un servidor.
(function(g){
const M=typeof module!=='undefined'?{...require('./pistas.js'),...require('./fisica.js'),...require('./ia.js')}:g;
const SIN_MANDO={s:0,a:0,f:0};
// cuántos autos corren y el ritmo de cada lugar (el 0 es el primer jugador)
const N_AUTOS=8,ESTILOS=[1,1.01,.995,1,1.005,.992,1.008,.995];
g.N_AUTOS=N_AUTOS;g.ESTILOS=ESTILOS;

// clima y hora al azar. Aquí se cambian los porcentajes (cada grupo suma 100).
const PROB_TIEMPO={clima:{soleado:40,nublado:25,lluvia:20,niebla:8,tormenta:7},hora:{mediodia:30,manana:20,tarde:20,atardecer:10,amanecer:10,noche:10}};
function sorteaUno(tabla,azar){let r=azar()*100;for(const[k,p]of Object.entries(tabla))if((r-=p)<0)return k;return Object.keys(tabla)[0]}
const sorteaTiempo=(azar=Math.random)=>({clima:sorteaUno(PROB_TIEMPO.clima,azar),hora:sorteaUno(PROB_TIEMPO.hora,azar)});
// parrilla: sin carrera anterior se sortea; después sale primero quien quedó último. "nuevos" (no corrieron) van al final
const parrillaNueva=(ultimo,nuevos=[],azar=Math.random,total=8)=>{
  if(!ultimo){const o=[...Array(total).keys()];for(let i=total-1;i>0;i--){const k=Math.floor(azar()*(i+1));[o[i],o[k]]=[o[k],o[i]]}return o}
  const o=[...ultimo].reverse().filter(i=>i>=0&&i<total&&!nuevos.includes(i));
  for(let i=0;i<total;i++)if(!o.includes(i))o.push(i);
  return o;
};
g.parrillaNueva=parrillaNueva;
const mojado=clima=>clima==='lluvia'||clima==='tormenta';
g.PROB_TIEMPO=PROB_TIEMPO;g.sorteaTiempo=sorteaTiempo;g.mojado=mojado;

// nombres inventados para los competidores del juego: sin pilotos reales, famosos ni marcas, y sin repetir los de las personas
const PILA=['Toño','Chuy','Lalo','Pipe','Memo','Nacho','Fer','Dani','Majo','Vale','Rulo','Paco','Tavo','Yuli','Kike','Lucho','Nando','Sami','Gaby','Karla','Iván','Mía','Ximena','Renata','Diego','Sofi','Alex','Cami','Beto','Pau'],
  APODO=['Turbo','Rayo','Zorro','Cometa','Lobo','Pixel','Tornado','Chispa','Nitro','Halcón','Ninja','Trueno','Bala','Puma','Mango','Taco','Pingüino','Fantasma','Cactus','Tigre','Volcán','Gato','Meteoro','Yeti'];
function nombresAlAzar(n,usados=[],azar=Math.random){
  const limpio=x=>String(x).toLowerCase().replace(/[^\p{L}]/gu,''),ya=new Set(usados.map(limpio)),de=l=>l[Math.floor(azar()*l.length)],out=[];
  while(out.length<n){
    const a=de(PILA),b=de(APODO),num=String(1+Math.floor(azar()*99)),f=Math.floor(azar()*6);
    const x=f===0?a:f===1?b:f===2?a+num:f===3?b+num:f===4?b+'_'+a:a.toLowerCase()+'.'+b.toLowerCase();
    if(x.length<=12&&!ya.has(limpio(x))){ya.add(limpio(x));out.push(x)}
  }
  return out;
}
g.nombresAlAzar=nombresAlAzar;

function crearCarrera({THREE,pista=0,datos,pilotos,parrilla,azar=Math.random}){
  const S={...(datos||M.crearPista(THREE,pista)),azar,fase:'espera',T:0,total:3,nivel:1,apaga:6,eventos:[]};
  const{pts,N,paso,dir,lado}=S;
  S.autos=pilotos.map((o,n)=>({perfil:M.PERFILES[n]||null,humano:!!o.humano,estilo:o.estilo??1,carril:o.carril??0,p:new THREE.Vector3(),
    vx:0,vz:0,h:0,v:0,i:0,tc:2,abs:true,comp:1,desg:0,dano:0,rueda:0,giro:0,roto:false,recta:false,
    ult:{s:0,f:0}}));
  const orden=S.parrilla=parrilla||S.autos.map((a,n)=>n);
  // al cerrarse el límite de llegada, cada quien queda donde estaba
  S.prog=a=>a.congelado??(a.cruzo?a.n*N+a.i:a.i-N);

  S.alinear=()=>{
    S.fase='espera';S.T=0;S.eventos.length=0;S.cerrada=false;
    // vuelta de clasificación (S.solo): todos salen del mismo punto, así nadie pierde tiempo por su lugar
    orden.forEach((quien,n)=>{const a=S.autos[quien];a.cajon=n;a.i=N-6-(S.solo?0:n*4);a.p.copy(pts[a.i]).addScaledVector(lado(a.i),S.solo?0:n%2?3:-3);const d=dir(a.i);a.h=Math.atan2(d.x,d.z);
      a.vx=a.vz=a.v=a.desg=a.dano=a.giro=a.rueda=a.n=a.t0=a.castigo=a.parado=a.fallo=0;a.medio=a.cruzo=a.recta=a.roto=a.salio=false;a.drsT=a.drsE=a.derT=a.turbo=0;a.fin=a.mejor=a.congelado=a.limpia=null;a.sucia=false;a.reb=0;a.tReb=a.golpes=0;a.lugar1=null;a.impulso=0;a.sanciones=[];a.ult={s:0,f:0}})};

  S.sancionar=(a,seg,motivo)=>{a.sucia=true;a.castigo+=seg;a.sanciones.push({motivo,seg,t:S.T});S.eventos.push({tipo:'sancion',a,seg,motivo})};

  S.largar=(total,nivel)=>{S.total=total;S.nivel=nivel;S.apaga=5.5+azar()*1.5;S.fase='luces';S.T=0};

  // mandos: un objeto por auto (mismo orden que pilotos); vacío para los que maneja el juego
  S.avanza=(dt,mandos=[])=>{
    S.T+=dt;
    if(S.fase==='luces'&&S.T>S.apaga){S.fase='carrera';S.T=0;for(const a of S.autos){a.t0=0;a.salio=false}}
    const corre=S.fase==='carrera';
    // ayuda según la posición (fisica.js: VENTAJA): el primero 0 y el último completo, entrando poco a poco
    if(corre){
      const enPista=S.autos.filter(a=>!a.ausente&&a.fin===null).sort((a,b)=>S.prog(b)-S.prog(a)),
        total=S.autos.filter(a=>!a.ausente).length,llegados=total-enPista.length;
      enPista.forEach((a,n)=>{const meta=S.sinImpulso||S.T<10||total<2?0:(llegados+n)/(total-1);a.impulso+=Math.max(-dt*.4,Math.min(dt*.4,meta-a.impulso))});
    }
    S.autos.forEach((a,n)=>{
      if(a.ausente)return;
      const m=a.humano?mandos[n]||SIN_MANDO:null,maneja=m&&a.fin===null;
      if(m){
        // salida: acelerar antes de que se apaguen las luces cuesta 5 s
        if(S.fase==='luces'&&m.manual&&m.a>.1&&S.T>.5&&!a.castigo)S.sancionar(a,5,'Salida en falso');
        if(corre&&!a.salio&&m.manual&&m.a>.5){a.salio=true;if(!a.castigo&&S.T<.4){a.vx=Math.sin(a.h)*12;a.vz=Math.cos(a.h)*12;S.eventos.push({tipo:'buenaSalida',a})}}
        if(m.modoRecta)a.recta=!a.recta;
        if(m.volver&&a.fin===null){M.recolocar(S,a);if(corre)S.sancionar(a,3,'Volver a la pista')}
      }
      // rebufo: pegado detrás de otro auto, en recta, se gana velocidad poco a poco
      if(corre&&!S.sinChoques){
        const s=Math.sin(a.h),c=Math.cos(a.h),estela=a.v>30&&a.ult.zona&&S.autos.some(o=>{if(o===a||o.ausente)return false;
          const dx=o.p.x-a.p.x,dz=o.p.z-a.p.z,del=dx*s+dz*c;return del>5&&del<45&&Math.abs(dx*c-dz*s)<3.2&&Math.abs(M.wrap(o.h-a.h))<.35});
        a.reb=Math.max(0,Math.min(1,a.reb+(estela?dt/.9:-dt*1.5)));
      }
      M.mover(S,a,!corre?{s:maneja?m.s:0,a:0,f:0}:maneja?m:M.ia(S,a),dt);
      if(!corre)return;
      if(a.ult.fuera)a.sucia=true; // salirse de la pista anula la vuelta para los récords
      if(a.reb>.3)a.tReb+=dt;
      if(!a.cruzo&&a.i<N*.5)a.cruzo=true;
      if(a.i>N*.45&&a.i<N*.55)a.medio=true;
      if(a.medio&&a.i<N*.05&&!S.cerrada){a.medio=false;a.n++;
        if(a.n===1)a.lugar1=S.autos.filter(o=>!o.ausente&&o.n>=1).length;
        const t=S.T-a.t0;a.t0=S.T;const record=!a.mejor||t<a.mejor;if(record)a.mejor=t;
        const limpia=!a.sucia;a.sucia=false;if(limpia&&(!a.limpia||t<a.limpia))a.limpia=t;
        S.eventos.push({tipo:'vuelta',a,t,record,limpia});
        if(a.n>=S.total&&a.fin===null){a.fin=S.T+a.castigo;S.eventos.push({tipo:'meta',a})}}
    });
    if(!S.sinChoques)M.chocar(S);
  };
  // premios para presumir; orden: índices de los autos del primero al último. Si nadie hizo nada, no se da
  S.premios=orden=>{
    const cajon=i=>S.parrilla.indexOf(i)+1,mejor=f=>orden.reduce((m,i)=>{const v=f(i);return v>0&&(!m||v>m[1])?[i,v]:m},null),out=[];
    const pon=(t,x,texto)=>{if(x)out.push([t,x[0],texto(x[1])])},puestos=n=>'+'+n+(n===1?' puesto':' puestos');
    pon('Rey del rebufo',mejor(i=>S.autos[i].tReb>=1?S.autos[i].tReb:0),v=>Math.round(v)+' s pegado');
    pon('Mejor salida',mejor(i=>S.autos[i].lugar1?cajon(i)-S.autos[i].lugar1:0),puestos);
    pon('Más choques',mejor(i=>S.autos[i].golpes),n=>n+(n===1?' golpe':' golpes'));
    pon('Remontada',mejor(i=>cajon(i)-orden.indexOf(i)-1),puestos);
    return out;
  };
  S.alinear();
  return S;
}
g.crearCarrera=crearCarrera;
})(typeof module!=='undefined'?module.exports:window);
