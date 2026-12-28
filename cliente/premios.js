// Computadora: avisos de jugada, sectores en color, "casi lo logras", rivalidad entre amigos y logros.
(function(){
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},guarda=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const nuevo=(tag,attr={},...h)=>{const e=Object.assign(document.createElement(tag),attr);e.append(...h);return e};
const css=document.createElement('style');css.textContent=`
.hs{display:flex;gap:.25em;padding:0 .9em .5em}.hs span{flex:1;border-radius:3px;background:#3a3f47;color:#fff;font:800 .8em Barlow,system-ui;text-align:center;line-height:1.6;white-space:nowrap}
.hs .morado{background:#7b2cbf}.hs .verde{background:#12833b}.hs .amarillo{background:#ffd60a;color:#15181c}
html body .ha .av.jugada{background:#D50F1F;color:#fff;order:-2}
.tit{display:inline-block;margin-left:6px;padding:0 6px;border-radius:4px;background:#ffd60a;color:#15181c;font:700 .75em Barlow,system-ui;vertical-align:1px}
html body #p-resultados>.pie #casi{order:-1;flex:1 1 220px;margin-left:auto;text-align:right;color:#15181c;font:700 clamp(11px,1.7vh,14px)/1.3 Barlow,system-ui}
html body #p-resultados>.pie #emp{margin-left:0}
#rivalSala{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;font-weight:700}
html body #p-logros{width:min(900px,100%)}
#logrosCuerpo{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}#logrosCuerpo>label{grid-column:1/-1}
.logro{background:#232c3d;color:#fff;border-radius:8px;padding:6px 10px;border-left:5px solid #56627a;font-size:14px}.logro.si{border-left-color:#ffd60a}.logro small{display:block;opacity:.8}`;
document.head.append(css);

const quien=i=>(conectado(i)&&String(remotos[i].al||'').trim())||(nJug===1?'Tú':nombres[i]);
const clave=n=>n.toLowerCase();

// ----- logros: [id, título, qué hay que hacer, contador, meta] -----
const LOGROS=[
  ['gana','Ganador','Gana tu primera carrera','victorias',1],['campeon','Campeón','Gana 5 carreras','victorias',5],
  ['intocable','Intocable','Termina una carrera sin golpes','sinGolpes',1],['limpio','Juego limpio','Termina 5 carreras sin sanciones','sinSancion',5],
  ['remonta','Remontador','Remonta 5 puestos en una carrera','remontada',5],['lluvia','Rey de la lluvia','Gana con lluvia','conLluvia',1],
  ['buho','Búho','Gana de noche','deNoche',1],['niebla','Ojo de halcón','Gana con niebla','conNiebla',1],
  ['viajero','Trotamundos','Gana en 5 pistas distintas','pistas',5],['leyenda','Leyenda','Gana en todas las pistas','pistas',NOMBRE_PISTA.length-1],
  ['podio','Habitual del podio','Sube 10 veces al podio','podios',10],['rayo','Rayo','Haz 3 veces la vuelta rápida de la carrera','rapidas',3],
  ['reflejos','Reflejos','Haz una salida perfecta','salidas',1],['artista','Artista','Encadena 4 jugadas','combo',4],
  ['derrape','Derrapador','Haz 10 derrapes largos','derrapes',10],['cazador','Cazador','Haz 25 adelantamientos limpios','pasos',25],
  ['morado','Sector morado','Marca 10 sectores morados','morados',10],['veterano','Veterano','Termina 20 carreras','carreras',20]];
const MAXIMOS=['remontada','combo'];
const perfiles=()=>lee('logros',{});
function perfil(todos,n){return todos[clave(n)]||(todos[clave(n)]={n,c:{},pistas:[],t:''})}
const valor=(p,k)=>k==='pistas'?p.pistas.length:p.c[k]||0;
const tiene=(p,l)=>valor(p,l[3])>=l[4];
function tituloDe(n){const p=perfiles()[clave(n)],l=p&&LOGROS.find(x=>x[0]===p.t);return l&&tiene(p,l)?l[1]:''}
const humano=a=>{const i=autos.indexOf(a);return i>=0&&i<nJug?i:-1};
window.chipDe=a=>{const i=humano(a),t=i<0?'':tituloDe(quien(i));return t?'<small class="tit">'+t+'</small>':''};

// ----- marcador entre amigos: victorias del mejor puesto dentro del grupo -----
function grupo(){
  const usados={};
  return J.slice(0,nJug).map(p=>{const n=quien(p.i),k=clave(n);usados[k]=(usados[k]||0)+1;return usados[k]>1?n+' ('+usados[k]+')':n});
}
const claveGrupo=g=>g.map(clave).sort().join('|');
function anotaRival(todos,g,ganador){
  const k=claveGrupo(g),r=todos[k]||(todos[k]={v:{},racha:['',0]}),w=clave(g[ganador]);
  r.v[w]=(r.v[w]||0)+1;r.racha=r.racha[0]===w?[w,r.racha[1]+1]:[w,1];
  return todos;
}
function textoRival(todos,g){
  const r=todos[claveGrupo(g)]||{v:{},racha:['',0]},t=g.map(n=>({n,v:r.v[clave(n)]||0})).sort((a,b)=>b.v-a.v);
  const marca=g.length===2?t[0].n+' '+t[0].v+' - '+t[1].v+' '+t[1].n:'Victorias: '+t.map((x,i)=>(i+1)+'. '+x.n+' '+x.v).join(' · ');
  const de=g.find(n=>clave(n)===r.racha[0]);
  return marca+(de&&r.racha[1]>1?' · racha: '+de+' x'+r.racha[1]:'');
}
{const t=anotaRival(anotaRival({},['Ana','Luis'],0),['Luis','Ana'],1);console.assert(textoRival(t,['Ana','Luis'])==='Ana 2 - 0 Luis · racha: Ana x2','marcador',textoRival(t,['Ana','Luis']))}

// ----- jugadas y sectores durante la carrera -----
let E=null,autosSec=[],mejorSec=[];
function reinicia(){
  mejorSec=[Infinity,Infinity,Infinity];
  autosSec=autos.map(()=>({s:null,t0:null,propio:[Infinity,Infinity,Infinity]}));
  E=J.slice(0,nJug).map(p=>({golpe:-9,golpes:0,cadena:0,ultima:-9,hechas:{},ventaja:[],curva:null,derrape:0,sec:[null,null,null],mejor:null,
    record:window.recordDe?recordDe(p.a)||null:null,salida:PARRILLA.indexOf(autos.indexOf(p.a))+1,
    c:{combo:0,pasos:0,derrapes:0,salidas:0,morados:0}}));
}
function jugada(p,e,nombre,llave){
  if(llave&&e.hechas[llave])return;
  if(llave)e.hechas[llave]=1;
  e.cadena=S3.T-e.ultima<5?e.cadena+1:1;e.ultima=S3.T;e.c.combo=Math.max(e.c.combo,e.cadena);
  p.jugada=[nombre+(e.cadena>1?' x'+e.cadena:''),performance.now()+1600];
  if(/^¡Rebasaste/.test(p.msg))p.msgT=0; // no repetir el aviso del mismo adelantamiento
  if(son){const f=500*Math.pow(1.122,Math.min(e.cadena,8));son.toca('efectos',f,.12,.14,'triangle');son.toca('efectos',f*1.5,.09,.14,'triangle',.08)}
}
function mira(dt){
  const T3=S3.T;
  autos.forEach((a,k)=>{
    const m=autosSec[k];if(a.ausente||a.fin!==null)return;
    const s=Math.floor(a.i*3/N);
    if(s===m.s)return;
    // solo cuenta el paso hacia adelante; retroceder o reaparecer anula el sector en curso
    if(m.s===null||s!==(m.s+1)%3){m.s=s;m.t0=null;return}
    if(m.t0!==null){
      const t=T3-m.t0,antes=m.propio[m.s],color=t<mejorSec[m.s]?'morado':t<antes?'verde':'amarillo';
      mejorSec[m.s]=Math.min(mejorSec[m.s],t);m.propio[m.s]=Math.min(antes,t);
      const i=humano(a);
      if(i>=0){const e=E[i];if(m.s===0)e.sec=[null,null,null];
        e.sec[m.s]={color,txt:antes===Infinity?t.toFixed(2):(t>=antes?'+':'−')+Math.abs(t-antes).toFixed(2),hasta:performance.now()+2000};
        if(color==='morado')e.c.morados++}
    }
    m.s=s;m.t0=T3;
  });
  J.slice(0,nJug).forEach((p,i)=>{
    const a=p.a,e=E[i],u=a.ult;if(a.fin!==null)return;
    if(u.fuera){e.cadena=0;e.ultima=-9;if(e.curva)e.curva.mal=true}
    const limpio=T3-e.golpe>2&&!u.fuera,lugar=Math.floor(a.i*20/N)+'/'+a.n;
    autos.forEach((o,k)=>{
      if(o===a||o.ausente||o.fin!==null){e.ventaja[k]=undefined;return}
      const d=(prog(a)-prog(o))*paso,c=cruce(e.ventaja[k],d);e.ventaja[k]=d;
      // una vez por rival y vuelta: dejarse pasar para repetirlo no sirve
      if(c>0&&T3>8&&limpio&&!e.hechas['p'+k+'/'+a.n]){jugada(p,e,'Adelantamiento limpio','p'+k+'/'+a.n);e.c.pasos++}
    });
    const giro=dir(a.i).angleTo(dir((a.i+25)%N));
    if(!e.curva&&giro>.3&&a.v>20)e.curva={v:a.v,min:a.v,t:T3,lugar:'c'+lugar,mal:!limpio};
    else if(e.curva){
      const c=e.curva;c.min=Math.min(c.min,a.v);if(T3-e.golpe<.5)c.mal=true;
      if(giro<.08){if(!c.mal&&T3-c.t>.5&&c.min>=c.v*.85&&a.v>=c.v*.95)jugada(p,e,'Curva perfecta',c.lugar);e.curva=null}
    }
    e.derrape=u.derrapa&&!u.bloqueo&&!u.fuera&&a.v>20?e.derrape+dt:0;
    if(e.derrape>1.2){e.derrape=0;if(!e.hechas['d'+lugar]){jugada(p,e,'Derrape largo','d'+lugar);e.c.derrapes++}}
  });
}
let lista=false,abierta=false,resumen=null;
const simularBase=simular;
window.simular=dt=>{
  if(fase==='luces'){if(!lista){reinicia();lista=abierta=true;resumen=null;cajaCasi.textContent=''}}else lista=false;
  simularBase(dt);
  if(abierta&&fase==='carrera'&&!(window.textoPractica&&textoPractica()))mira(dt);
};
const atenderBase=atender;
window.atender=ev=>{
  atenderBase(ev);
  const i=ev.a?humano(ev.a):-1,e=E&&E[i];if(!e)return;
  if(ev.tipo==='golpe'&&ev.f>3){e.golpe=S3.T;e.cadena=0;e.ultima=-9;if(ev.f>7)e.golpes++}
  if(ev.tipo==='buenaSalida')e.c.salidas=1;
  if(ev.tipo==='vuelta'&&ev.a.n>=2&&(!e.mejor||ev.t<e.mejor))e.mejor=ev.t;
};
window.sectorHTML=p=>{
  const e=E&&E[p.i];if(!e||fase!=='carrera')return['',''];
  const ya=performance.now(),marca={morado:'★',verde:'▲',amarillo:'▼'};
  return['<div class="hs">'+e.sec.map((s,k)=>s?'<span class="'+s.color+'">'+marca[s.color]+(ya<s.hasta&&nJug<3?' '+s.txt:'')+'</span>':'<span>S'+(k+1)+'</span>').join('')+'</div>',
    p.jugada&&ya<p.jugada[1]?'<span class="av fijo jugada">'+p.jugada[0]+'</span>':''];
};

// ----- al terminar -----
// lo más cerca que estuvo cada quien: récord de vuelta, el de delante o el podio
function casi(e,a,orden){
  if(e.mejor&&e.record&&e.mejor<e.record)return'¡Nuevo récord de vuelta, '+(e.record-e.mejor).toFixed(2)+' s mejor!';
  const n=orden.indexOf(a),l=[];
  if(e.mejor&&e.record&&e.mejor-e.record<.5)l.push([e.mejor-e.record,'para tu récord']);
  if(a.fin!==null){
    if(n>2&&orden[2].fin!==null&&a.fin-orden[2].fin<3)l.push([(a.fin-orden[2].fin)/3,'para subir al podio',a.fin-orden[2].fin]);
    if(n>0&&orden[n-1].fin!==null&&a.fin-orden[n-1].fin<1.5)l.push([a.fin-orden[n-1].fin,'para alcanzar a '+pelado(orden[n-1])]);
  }
  const m=l.sort((x,y)=>x[0]-y[0])[0];
  return m?'Te faltaron '+Math.max(.01,m[2]??m[0]).toFixed(2)+' s '+m[1]:'';
}
const pelado=a=>nombreDe(a).replace(/<[^>]*>/g,'').replace(/&#(\d+);/g,(x,c)=>String.fromCharCode(c));
function cierra(){
  abierta=false;
  const orden=[...autos].sort((a,b)=>a.fin!==null&&b.fin!==null?a.fin-b.fin:a.fin!==null?-1:b.fin!==null?1:prog(b)-prog(a));
  const rapida=Math.min(...orden.map(a=>a.mejor||Infinity)),g=grupo(),todos=perfiles(),nuevos=[];
  J.slice(0,nJug).forEach((p,i)=>{
    const a=p.a,e=E[i],n=orden.indexOf(a)+1;if(a.fin===null)return;
    const q=perfil(todos,g[i]),antes=LOGROS.filter(l=>tiene(q,l)),c=q.c,mas=(k,v)=>c[k]=MAXIMOS.includes(k)?Math.max(c[k]||0,v):(c[k]||0)+v;
    mas('carreras',1);mas('podios',n<4?1:0);mas('sinGolpes',e.golpes?0:1);mas('sinSancion',a.castigo?0:1);
    mas('remontada',e.salida-n);mas('rapidas',a.mejor&&a.mejor===rapida?1:0);
    for(const k in e.c)mas(k,e.c[k]);
    if(n===1){mas('victorias',1);mas('conLluvia',S3.lluvia?1:0);mas('deNoche',tiempo.hora==='noche'?1:0);mas('conNiebla',tiempo.clima==='niebla'?1:0);if(!q.pistas.includes(pista))q.pistas.push(pista)}
    for(const l of LOGROS)if(tiene(q,l)&&!antes.includes(l))nuevos.push((nJug>1?g[i]+': ':'')+l[1]);
  });
  guarda('logros',todos);
  let marcador='';
  if(nJug>1){const r=lee('rivalidad',{}),humanos=orden.filter(a=>humano(a)>=0);guarda('rivalidad',anotaRival(r,g,humano(humanos[0])));marcador=textoRival(r,g)}
  resumen={marcador,nuevos,casi:J.slice(0,nJug).map((p,i)=>{const t=casi(E[i],p.a,orden);return t&&(nJug>1?g[i]+': ':'')+t})};
}
// en línea no hay pantalla de resultados local: enlinea.js cierra la cuenta y muestra estas líneas
window.cierraLogros=()=>{if(!abierta)return[];cierra();return[...resumen.casi.filter(Boolean),...(resumen.nuevos.length?['Logro nuevo: '+resumen.nuevos.join(', ')]:[])]};
const cajaCasi=nuevo('div',{id:'casi'});
const resultadosBase=resultados;
window.resultados=()=>{
  if(abierta&&fase==='fin')cierra();
  resultadosBase();
  const pie=$('emp').parentElement;
  if(resumen&&pie&&pie.classList.contains('pie')){if(cajaCasi.parentElement!==pie)pie.append(cajaCasi);
    const t=resumen.casi.filter(Boolean).join('\n');if(cajaCasi.textContent!==t){cajaCasi.textContent=t;cajaCasi.style.whiteSpace='pre-line'}}
};
const premiosBase=window.premiosEnResultados;
window.premiosEnResultados=()=>{
  premiosBase&&premiosBase();
  const caja=$('premios');if(!caja||!resumen)return;
  if(resumen.marcador)caja.append(nuevo('div',{textContent:resumen.marcador}));
  if(resumen.nuevos.length)caja.append(nuevo('div',{textContent:'Logro nuevo: '+resumen.nuevos.join(', ')}));
};

// ----- sala: marcador y títulos -----
const textoMarca=nuevo('span'),borrar=nuevo('button',{type:'button',className:'plano',textContent:'Borrar marcador'}),rival=nuevo('div',{id:'rivalSala'},textoMarca,borrar);
$('sala').after(rival);
borrar.onclick=()=>{
  if(!borrar.dataset.seguro){borrar.dataset.seguro='1';borrar.textContent='¿Seguro? Toca otra vez';return}
  const r=lee('rivalidad',{});delete r[claveGrupo(grupo())];guarda('rivalidad',r);window.pintaSala();
};
borrar.onblur=()=>{delete borrar.dataset.seguro;borrar.textContent='Borrar marcador'};
const salaBase=pintaSala;
window.pintaSala=()=>{
  salaBase();
  const g=grupo(),r=lee('rivalidad',{}),hay=nJug>1&&!!r[claveGrupo(g)];
  rival.style.display=nJug>1&&fase!=='fin'?'flex':'none';borrar.style.display=hay?'':'none';
  const t=hay?textoRival(r,g):'';if(textoMarca.textContent!==t)textoMarca.textContent=t;
  [...$('sala').children].forEach((el,i)=>{const e=el.querySelector('.que'),t=i<nJug?tituloDe(g[i]):'';if(t&&!e.querySelector('.tit'))e.append(nuevo('small',{className:'tit',textContent:t}))});
};

// ----- pantalla de logros -----
const elige=nuevo('select'),eligeTitulo=nuevo('select');let visto='';
window.pintaLogros=()=>{
  const todos=perfiles();for(const n of grupo())perfil(todos,n);
  const k=todos[visto]?visto:clave(grupo()[0]),p=todos[k];visto=k;
  elige.replaceChildren(...Object.entries(todos).map(([v,q])=>nuevo('option',{value:v,textContent:q.n})));elige.value=k;
  eligeTitulo.replaceChildren(nuevo('option',{value:'',textContent:'Sin título'}),...LOGROS.filter(l=>tiene(p,l)).map(l=>nuevo('option',{value:l[0],textContent:l[1]})));eligeTitulo.value=p.t;
  $('logrosCuerpo').replaceChildren(nuevo('label',{},'Jugador ',elige),nuevo('label',{},'Título junto al nombre ',eligeTitulo),
    ...LOGROS.map(l=>nuevo('div',{className:'logro'+(tiene(p,l)?' si':'')},nuevo('b',{textContent:(tiene(p,l)?'✓ ':'')+l[1]}),nuevo('small',{textContent:l[2]+' · '+Math.min(valor(p,l[3]),l[4])+' de '+l[4]}))));
};
elige.onchange=()=>{visto=elige.value;pintaLogros()};
eligeTitulo.onchange=()=>{const todos=perfiles(),n=elige.options[elige.selectedIndex].textContent;perfil(todos,n).t=eligeTitulo.value;guarda('logros',todos)};
if($('p-logros').classList.contains('activa'))pintaLogros();
})();
