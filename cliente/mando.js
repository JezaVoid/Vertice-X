// Celular en los menús: cruceta, confirmar, regresar y personalización. Los pedales solo salen en carrera.
(function(){
  let anfitrion=puesto===1;
  const lee=(a,k)=>{try{return JSON.parse(a.getItem(k+puesto))}catch(e){return null}};
  const guarda=()=>{try{localStorage.setItem('auto'+puesto,JSON.stringify([inp.mo,inp.co]));localStorage.setItem('piloto'+puesto,JSON.stringify(inp.pil));localStorage.setItem('estilo'+puesto,JSON.stringify(inp.est));localStorage.setItem('ayuda'+puesto,JSON.stringify(inp.ay));localStorage.setItem('linea'+puesto,JSON.stringify(inp.li));localStorage.setItem('celebra'+puesto,JSON.stringify(inp.ce));sessionStorage.setItem('listo'+puesto,inp.ok)}catch(e){}};
  const prev=lee(localStorage,'auto'),pp=lee(localStorage,'piloto');
  inp.mo=prev&&MODELOS[prev[0]]?prev[0]:TIENDA.INICIAL;inp.co=prev&&PINTURAS[prev[1]]?prev[1]:puesto-1;inp.ok=lee(sessionStorage,'listo')?1:0;
  const pc=completaPiloto(pp,puesto-1),pe=lee(localStorage,'estilo');
  inp.pil=pilotoValido(pc)?pc:pilotoBase(puesto-1);inp.est=estiloValido(pe)?pe:estiloBase();inp.k=0;inp.bt=0;window.enMenu=true;
  const ay=lee(localStorage,'ayuda');inp.ay=ay===0||ay===2?ay:1;
  inp.ce=+lee(localStorage,'celebra')||0;inp.li=+lee(localStorage,'linea')||0;
  const css=document.createElement('style');css.textContent=`
#mando{position:fixed;inset:0;z-index:5;display:flex;flex-direction:column;gap:6px;padding:8px;background:#14233b;touch-action:none;font-family:Barlow,system-ui,sans-serif}
#mando header{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px}#mando header b{font:italic 800 22px 'Exo 2',Impact,sans-serif}
#mPestanas{display:flex;gap:4px}#mando button{font:700 15px Barlow,system-ui;border:3px solid transparent;border-radius:12px;color:#fff;background:#34486b;touch-action:none}
#mPestanas{overflow-x:auto;touch-action:pan-x}#mando #mPestanas button{flex:1 0 auto;padding:8px 7px;font-size:13px;touch-action:pan-x}#mPestanas button.si{background:#e1261c}
#mando #mListo{flex:none;min-height:46px;font-size:19px;font-weight:800;background:#e1261c}#mando #mListo.si{background:#15803d}#mando #mListo.gris{background:#8a8f98}
#mando.res #mFilas,#mando.res #mVista,#mando.res #mPantalla>:not(#mRes){display:none!important}#mando.finCarrera #mPestanas{display:none!important}#mando.finCarrera #mCuerpo{grid-row:2/4}#mando.res #mPantalla{display:flex!important;flex:1!important;overflow:hidden}#mando #mRes .yo{color:#D50F1F;font-weight:800}
#mando.res #mPantalla{padding:8px}#mando.res #mRes{width:100%;max-width:420px;height:100%;display:flex;flex-direction:column;gap:calc(.9*var(--h));font-size:calc(4.6*var(--h));line-height:1}
#mando.res #mRes>div{flex:1;min-height:0;display:flex;align-items:center;gap:10px;padding:0 10px 0 4px;border-radius:8px;background:#fff;color:#17171A;font-weight:700;box-shadow:0 1px 2px #0002;text-align:left}
#mando.res #mRes b{flex:none;width:2.2em;align-self:stretch;margin:3px 0;display:flex;align-items:center;justify-content:center;border-radius:6px;background:#17171A;color:#fff;font:italic 800 .95em 'Exo 2',Barlow,sans-serif}
#mando.res #mRes span{line-height:1.3;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#mando.res #mRes>:nth-child(1) b{background:#f5c518;color:#17171A}#mando.res #mRes>:nth-child(2) b{background:#c3c9d1;color:#17171A}#mando.res #mRes>:nth-child(3) b{background:#d08a4e;color:#17171A}
#mando.res #mRes>.yo{background:#D50F1F;color:#fff}
#mFilas,.mFila{touch-action:pan-y}
#mCuerpo{flex:1;min-height:0;display:flex;flex-direction:column;gap:6px;overflow:auto}
#mPantalla{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:10px;background:#222d44;border-radius:14px;padding:12px}
#mTitulo{font:italic 800 34px 'Exo 2',Impact,sans-serif}#mFoco{font-size:20px;background:#ffd60a;color:#15181c;border-radius:8px;padding:6px 14px}#mFoco:empty{display:none}
#mRes{width:100%;font-size:14px;line-height:1.6}
#mVista{flex:none;height:30vh;min-height:110px;width:100%;background:#222d44;border-radius:14px}
#mVista canvas{display:block;width:100%;height:100%}
#mVista{position:relative}#mNota{position:absolute;left:6px;right:6px;bottom:4px;pointer-events:none;color:#ffd60a;background:#000c;border-radius:8px;padding:3px 6px;font:700 11px/1.25 Barlow,system-ui;text-align:center;white-space:pre-line}#mNota:empty{display:none}
.mFila{display:flex;justify-content:space-between;gap:8px;padding:3px 10px;border-radius:8px;background:#222d44;font-size:13px;line-height:1.5;border:2px solid transparent}.mFila.si{border-color:#ffd60a}.mFila i{font-style:normal;padding:2px 12px}.mFila u{text-decoration:none;background:#ffd60a;color:#15181c;border-radius:6px;padding:1px 8px;margin-left:4px}#mCuenta{white-space:nowrap;flex:none;font-size:13px!important;padding:6px 9px!important;font:700 13px Barlow,system-ui;padding:6px 10px}
#mFilas{display:flex;flex-direction:column;gap:3px;flex:1;min-height:0;overflow:auto}.mFila{flex:none}
#mCruz{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,clamp(44px,8.5vh,66px));gap:6px}
#mando #mCruz button{font-size:24px}#mando #mOk{background:#e1261c;font-size:17px}#mando #mAtras{font-size:14px;background:#555b66}
#mando button:active{filter:brightness(1.5)}
#mando #mCruz{grid-template-columns:repeat(3,minmax(0,1fr))}#mando #mCruz button{min-width:0;padding:0!important}#mando #mOk,#mando #mAtras{font-size:clamp(12px,2.2vw,16px)!important;letter-spacing:0!important}
/* siempre horizontal: con el teléfono vertical se dibuja girado, parte superior a la izquierda */
#mando{--h:1vh;display:grid;grid-template-columns:1.2fr 1fr;grid-template-rows:auto auto minmax(0,1fr)}#mando header,#mPestanas,#mCuerpo{grid-column:1}#mDer{grid-column:2;grid-row:1/4;display:flex;flex-direction:column;justify-content:flex-end;gap:10px;min-height:0}
#mando #mVista{height:calc(30*var(--h))}
@media (orientation:portrait){#mando{--h:1vw;inset:auto;top:0;left:100vw;width:100vh;width:100dvh;height:100vw;transform-origin:0 0;transform:rotate(90deg)}body.reves #mando{top:100vh;top:100dvh;left:0;transform:rotate(-90deg)}}
@media (orientation:landscape) and (max-height:430px),(orientation:portrait) and (max-width:430px){#mando #mVista{min-height:80px;height:calc(23*var(--h))}}
/* menú: pestañas completas, cruceta chica y vista 3D junto a las opciones */
#mando{grid-template-columns:minmax(0,2.4fr) minmax(208px,1fr)}#mando #mPestanas button{flex:1 0 0;padding:8px;font-size:16px;min-height:0}
#mando #mListo{height:clamp(46px,calc(17*var(--h)),66px);min-height:0;font-size:20px;line-height:1.1;padding:2px 6px}#mando #mCruz{grid-template-rows:repeat(3,calc(19.5*var(--h)))}#mando #mCruz button{font-size:19px}#mando #mOk,#mando #mAtras{font-size:12px!important}
#mando #mCuerpo{flex-direction:row}#mando #mVista{width:48%;height:100%;min-height:0}#mando #mFilas{min-width:0}
/* nombres a la izquierda; flechas fijas en columna y el valor centrado entre ellas */
#mando .mFila{font-size:12.5px;min-height:32px;padding:3px 6px 3px 12px;align-items:center;justify-content:space-between}
#mando .mFila>span{flex:1;min-width:0;line-height:1.2}#mando .mFila>b:has(i){flex:0 0 min(156px,56%);display:grid;grid-template-columns:28px minmax(0,1fr) 28px;align-items:center;text-align:center;line-height:1.2}
#mando .mFila>b:not(:has(i)){flex:1;text-align:center}#mando .mFila i{padding:3px 0;text-align:center}
@media (orientation:landscape) and (max-width:620px),(orientation:portrait) and (max-height:620px){#mando #mVista{width:32%}#mando .mFila{font-size:11.5px;padding-left:6px;column-gap:4px}#mando .mFila>b:has(i){flex-basis:min(128px,60%);grid-template-columns:20px minmax(0,1fr) 20px}.mTit{padding-left:8px}}
.mTit{flex:none;font:800 13px Barlow,system-ui;color:#D50F1F;border-bottom:2px solid #D50F1F;margin-top:4px;padding-left:14px}
@media (orientation:portrait){#mando #mFilas,#mando .mFila{touch-action:pan-x}} /* girado 90°: deslizar la lista es un gesto horizontal en la pantalla */
#mAlReves{position:fixed;inset:auto 0 0 0;z-index:40;display:none;background:#e1261c;color:#fff;font:800 16px system-ui;text-align:center;padding:8px;pointer-events:none}`;
  document.head.append(css);
  const d=document.createElement('div');d.id='mando';
  d.innerHTML='<header><b id="mQuien">Jugador '+puesto+(anfitrion?' · Anfitrión':'')+'</b><button id="mCuenta"></button><span id="mEstado"></span></header>'+
    '<div id="mPestanas"><button data-p="pantalla">Carrera</button><button data-p="piloto">Piloto</button><button data-p="auto">Auto</button><button data-p="sonido">Sonido</button></div>'+
    '<div id="mCuerpo"><div id="mPantalla"><div id="mTitulo">Conectando…</div><div id="mFoco"></div><div id="mInfo"></div><div id="mRes"></div></div><div id="mVista"><canvas></canvas></div><div id="mFilas"></div></div>'+
    '<div id="mDer"><button id="mListo">✔ LISTO</button><div id="mCruz"><span></span><button data-b="1" aria-label="Arriba">▲</button><span></span><button data-b="3" aria-label="Izquierda">◀</button><button data-b="5" id="mOk">Confirmar</button><button data-b="4" aria-label="Derecha">▶</button><button data-b="6" id="mAtras">Regresar</button><button data-b="2" aria-label="Abajo">▼</button><button data-b="8" id="mInicia">🏁<br>Iniciar carrera</button></div></div>';
  document.body.append(d);
  let pest=anfitrion?'pantalla':'piloto',fila=0,fase=null,permiso=false;
  const giraOpc=(lista,n,s)=>(n+s+lista.length)%lista.length;
  // qué artículo de la tienda corresponde a cada opción
  const tengoAuto=k=>{const a=TIENDA.articulo('m',k,0);return !a||CUENTA.tiene(a)};
  const articuloDe=(lista,k)=>{const r=TIENDA.REGLAS.find(x=>x[0]===lista&&x[1]===k);return r?()=>TIENDA.articulo(r[2],inp[lista][k],r[3]):null};
  const dePiloto=k=>({articulo:articuloDe('pil',k),oculta:k!==FILA_ESCUDERIA&&(()=>bloqueada(inp.pil,k)),get t(){return etiquetaPiloto(inp.pil,k)},v:()=>OPC_PILOTO[k][1][inp.pil[k]],mover:s=>inp.pil=mueveOpcion(inp.pil.slice(),k,s)});
  // deshacer y los 3 conjuntos guardados de este jugador
  const pasado=[];let hueco=0;
  const extras=claves=>[dado(()=>inp.pil=azarEn(inp.pil.slice(),claves)),
    {t:'',v:()=>'↩ Deshacer',azar:()=>{const p=pasado.pop();if(p)inp.pil=p},deshace:1},
    {t:'Mis conjuntos',v:()=>(hueco+1)+(guardados(puesto)[hueco]?' ●':' ○'),mover:s=>hueco=(hueco+s+3)%3},
    {t:'',v:()=>'Guardar en el '+(hueco+1),azar:()=>guardaConjunto(puesto,hueco,inp.pil)},
    {t:'',v:()=>'Ponerme el '+(hueco+1),azar:()=>{const p=guardados(puesto)[hueco];if(p)inp.pil=p}}];
  const deAuto=k=>({articulo:articuloDe('est',k),t:OPC_AUTO[k][0],oculta:k>=28&&(()=>!hayPieza(inp.mo,k)),v:()=>OPC_AUTO[k][1][leQueda(inp.mo,k,inp.est[k])?inp.est[k]:0],mover:s=>inp.est[k]=giraPieza(inp.mo,k,inp.est[k],s)});
  const azar=n=>Math.floor(Math.random()*n);
  const dado=hacer=>({t:'',v:()=>'🎲 Aleatorio',azar:hacer});
  // sonido de mi pantalla: [general, motor, efectos, comentarista, contador]
  let volPC=[8,8,8,8],antesMudo=8;
  const sonidoAhora=()=>inp.sn||[...volPC,0];
  let enfocada=null,rlVisto=0,votaba=false;
  const ponSonido=(k,v)=>{const s=sonidoAhora().slice();s[k]=Math.max(0,Math.min(10,v));s[4]=(s[4]+1)%1000;inp.sn=s};
  const volumen=(t,k)=>({t,libre:1,v:()=>sonidoAhora()[k]*10+'%',mover:d=>ponSonido(k,sonidoAhora()[k]+d)});
  // cada sección lleva su título encima de la primera fila
  const seccion=(sec,filas,extra)=>filas.map((f,i)=>Object.assign(Object.defineProperties({},Object.getOwnPropertyDescriptors(f)),extra,i?{}:{sec})); // sin copiar el valor de los getters (nombre según el género)
  const clavesPiloto=Object.values(TABS_PILOTO).flatMap(([,c])=>c);
  const PESTANAS={
    sonido:[volumen('Volumen general',0),volumen('Motor',1),volumen('Efectos',2),volumen('Comentarista',3),
      {t:'',libre:1,v:()=>sonidoAhora()[0]?'🔇 Silenciar':'🔊 Activar sonido',azar:()=>{const g=sonidoAhora()[0];if(g)antesMudo=g;ponSonido(0,g?0:antesMudo)}}],
    piloto:[...Object.entries(TABS_PILOTO).flatMap(([k,[n,claves]])=>seccion(n,claves.map(dePiloto),{vista:k})),...seccion('Guardar y deshacer',extras(clavesPiloto))],
    auto:[...seccion('Auto',[{t:'Mostrar',v:()=>tengoAuto(inp.mo)?'Obtenidos':'No obtenidos',mover:()=>{const de=autosDe(tengoAuto,!tengoAuto(inp.mo));if(de.length)inp.mo=de[0]}},
      {articulo:()=>TIENDA.articulo('m',inp.mo,0),t:'Auto',v:()=>MODELOS[inp.mo].nombre,mover:s=>{const de=autosDe(tengoAuto,tengoAuto(inp.mo));inp.mo=de[giraOpc(de,de.indexOf(inp.mo),s)]}},
      {articulo:()=>TIENDA.articulo('c',inp.co,0),t:'Color principal',v:()=>NOMBRE_PINTURA[inp.co],mover:s=>inp.co=giraOpc(PINTURAS,inp.co,s)},
      ...[0,1,2,3,9,10,11,12,28,29].map(deAuto),{t:'Línea en la pista',v:()=>['Como la computadora','Completa','Solo frenadas','Apagada'][inp.li],mover:s=>inp.li=giraOpc([0,1,2,3],inp.li,s)},{t:'Ayudas al manejar',v:()=>['Fácil','Normal','Experto'][inp.ay],mover:s=>inp.ay=giraOpc([0,1,2],inp.ay,s)},{t:'Celebración',v:()=>{const[n,pide]=TIENDA.CELEBRA[inp.ce];return n+(CUENTA.nivel()<pide?' 🔒 nivel '+pide:'')},mover:s=>inp.ce=giraOpc(TIENDA.CELEBRA,inp.ce,s)},]),...seccion('Ruedas',[5,6,7,8].map(deAuto)),dado(()=>{inp.co=azar(PINTURAS.length);for(const k of [0,1,2,3,4,5,6,7,8,9])inp.est[k]=azar(OPC_AUTO[k][1].length)})]};
  console.assert(PESTANAS.piloto.filter(f=>f.sec).length===Object.keys(TABS_PILOTO).length+1&&PESTANAS.auto.filter(f=>f.sec).length===2,'secciones del menú');
  let FILAS=[],filas=[],puestas='';
  function arma(){
    if(puestas===pest||!PESTANAS[pest])return;puestas=pest;FILAS=PESTANAS[pest];fila=0;$('mFilas').textContent='';
    filas=FILAS.map((f,i)=>{if(f.sec){const h=document.createElement('div');h.className='mTit';h.textContent=f.sec;$('mFilas').append(h)}
      const e=document.createElement('div');e.className='mFila';
      // tocar la flecha ◀ retrocede; tocar el resto de la fila avanza
      e.onclick=ev=>{fila=i;pulsa(f.azar||ev.target.dataset.c?5:ev.target.dataset.s==='-1'?3:4,true)};$('mFilas').append(e);return e});
  }
  // al terminar la carrera: solo la tabla, y "LISTO" pasa a ser "Siguiente carrera" tras 5 segundos
  let sig=0,listoEn=0,verTabla=false,habiaRes=false;
  const enTabla=()=>$('mRes').childElementCount>0&&(anfitrion?pest==='pantalla':verTabla);
  const espera=()=>sig<0||Date.now()<listoEn;
  function botonListo(){
    const e=$('mListo'),ver=enTabla()&&sig;
    const t=!ver?(inp.ok?'LISTO ✓ (toca para cambiar)':'✔ LISTO'):!anfitrion?'Esperando al anfitrión':['','Siguiente carrera','Ver resultado final','Terminar campeonato'][Math.abs(sig)]+(sig>0&&espera()?' ('+Math.ceil((listoEn-Date.now())/1000)+')':'');
    if(e.textContent!==t)e.textContent=t;
    e.classList.toggle('si',!ver&&!!inp.ok);e.classList.toggle('gris',!!ver&&(!anfitrion||espera()));
  }
  setInterval(()=>{if(sig&&enMenu)botonListo()},250);
  function pulsa(b,toque){
    if(navigator.vibrate)navigator.vibrate(15);
    if(enTabla()){if(!anfitrion||b===5&&sig&&espera())return} // Confirmar no se salta la cuenta
    if(pest==='pantalla'){inp.bt=b;inp.k=(inp.k+1)%10000;return}
    if(!FILAS.length)return;
    const f=FILAS[fila],antes=inp.pil.slice();
    if(b===1)do fila=(fila+FILAS.length-1)%FILAS.length;while(FILAS[fila].oculta&&FILAS[fila].oculta());
    else if(b===2)do fila=(fila+1)%FILAS.length;while(FILAS[fila].oculta&&FILAS[fila].oculta());
    else if(b===6){if(inp.ok)inp.ok=0;else if(anfitrion)pest='pantalla'}
    else if(f.libre){if(f.azar){if(b===5)f.azar()}else f.mover(b===3?-1:1)} // el sonido se cambia aunque ya esté LISTO
    else if(f.azar){if(b===5&&!inp.ok){f.azar();const x=propio(inp);inp.mo=x.mo;inp.co=x.co;inp.pil=x.pil;inp.est=x.est.slice()}} // al azar solo entre lo que ya tienes
    else if(b===5){const art=f.articulo&&f.articulo();if(art&&!CUENTA.tiene(art))CUENTA.comprar(art)}
    else if(!inp.ok)f.mover(b===3?-1:1);
    if(!f.deshace&&antes.join()!==inp.pil.join()){pasado.push(antes);if(pasado.length>30)pasado.shift()}
    guarda();pinta();
  }
  let ultimo=null; // último diseño válido de este celular
  function propio(x){const r=TIENDA.filtra(x,CUENTA.compras(),puesto-1,ultimo);ultimo={mo:r.mo,co:r.co,est:r.est.slice(),pil:r.pil.slice()};return r}
  const manda=b=>{if(navigator.vibrate)navigator.vibrate(15);inp.bt=b;inp.k=(inp.k+1)%10000};
  // además de las flechas, se puede deslizar el dedo sobre la pantalla del menú
  let toque=null;
  $('mPantalla').onpointerdown=e=>{toque=[e.clientX,e.clientY]};
  $('mPantalla').onpointerup=e=>{if(!toque||pest!=='pantalla')return;let x=e.clientX-toque[0],y=e.clientY-toque[1];toque=null;
    if(matchMedia('(orientation:portrait)').matches){const g=$('rev').checked?-1:1;[x,y]=[g*y,-g*x]}
    if(Math.max(Math.abs(x),Math.abs(y))>40)pulsa(Math.abs(x)>Math.abs(y)?(x<0?3:4):(y<0?1:2))};
  // pausa del anfitrión, guardada dentro de Ajustes para no tocar los controles de manejo
  const bPausa=document.createElement('button');bPausa.type='button';bPausa.textContent='Pausar carrera';bPausa.style.cssText='display:block;width:100%;margin-top:8px';
  bPausa.onclick=()=>manda(7);const ajustes=document.querySelector('#centro details');if(ajustes)ajustes.append(bPausa);
  const son=document.createElement('div');son.style.cssText='display:none;font-size:13px;color:#8a5a00';son.textContent='Para activar el sonido, haz clic o presiona una tecla en la computadora.';$('mInfo').after(son);
  function ponMando(si){
    anfitrion=si;$('mQuien').textContent='Jugador '+puesto+(si?' · Anfitrión':'');pest=si?'pantalla':pest==='pantalla'?'piloto':pest;
  }
  d.querySelectorAll('[data-b]').forEach(e=>e.onpointerdown=ev=>{ev.preventDefault();if(sala&&e.id==='mInicia')$('mListo').onclick();else pulsa(+e.dataset.b)});
  // botón LISTO siempre a la vista, en cualquier pestaña
  $('mListo').onclick=()=>{if(sig&&enTabla()){if(anfitrion&&!espera())manda(8);return}if(navigator.vibrate)navigator.vibrate(15);if(!inp.ok)regresa();inp.ok=inp.ok?0:1;guarda();pinta()};
  // con LISTO no se confirma nada bloqueado: regresa lo último usado y se avisa
  function regresa(){
    const x=propio(inp),de=o=>[o.mo,o.co,o.est,o.pil].join();if(de(x)===de(inp))return;
    inp.mo=x.mo;inp.co=x.co;inp.est=x.est.slice();inp.pil=x.pil.slice();
    const a=document.createElement('div');a.setAttribute('role','status');a.textContent='🔒 Aún no lo tienes: regresó lo último que usaste';
    a.style.cssText='position:absolute;left:50%;bottom:12px;translate:-50% 0;z-index:5;pointer-events:none;width:max-content;max-width:90%;padding:10px 14px;border-radius:8px;background:#17181c;color:#fff;font-weight:800;text-align:center';
    d.append(a);setTimeout(()=>a.remove(),3000);
  }
  d.querySelectorAll('[data-p]').forEach(e=>e.onclick=()=>{pest=e.dataset.p;verTabla=false;pinta()});
  // iPhone pide permiso de movimiento con un toque; se pide desde el menú para que el volante ya funcione al correr
  const revisa=()=>{const t=screen.orientation&&screen.orientation.type||'';av.style.display=t.startsWith('landscape')&&(t==='landscape-secondary')!==$('rev').checked?'block':'none'};
  const av=document.createElement('div');av.id='mAlReves';av.textContent='Voltea tu celular: parte superior a la izquierda, cargador a la derecha.';document.body.append(av);
  addEventListener('resize',revisa);$('rev').addEventListener('change',revisa);revisa();
  d.addEventListener('click',()=>{if(permiso)return;permiso=true;window.fijaHorizontal();if(window.DeviceMotionEvent&&DeviceMotionEvent.requestPermission)DeviceMotionEvent.requestPermission().then(p=>{if(p!=='granted')window.sinPermiso()}).catch(()=>permiso=false)});

  let R=null,escena,cam,obj=null,visto='',giro=.5;
  try{R=new THREE.WebGLRenderer({canvas:$('mVista').firstChild,antialias:true,alpha:true});escena=new THREE.Scene();cam=new THREE.PerspectiveCamera(32,1,.1,60);
    escena.add(new THREE.HemisphereLight('#e8f0ff','#556',1));const sol=new THREE.DirectionalLight('#fff',.7);sol.position.set(4,6,3);escena.add(sol);luzContorno(escena)}catch(e){}
  function pinta(){
    // la pestaña Pantalla es solo del anfitrión
    d.querySelector('[data-p=pantalla]').style.display=anfitrion?'':'none';
    d.querySelectorAll('[data-p]').forEach(e=>e.classList.toggle('si',e.dataset.p===pest));
    const yo=pest!=='pantalla';arma();
    $('mFilas').style.display=yo?'':'none';$('mVista').style.display=yo&&pest!=='sonido'?'':'none';
    // los demás jugadores ven los resultados encima de su personalización
    $('mPantalla').style.display=!yo||$('mRes').childElementCount?'flex':'none';
    $('mPantalla').style.flex=yo?'none':'1';
    pintaSimple();
    if(sala){$('mInicia').innerHTML=inp.ok?'✓<br>LISTO':'✔<br>LISTO';$('mInicia').classList.toggle('si',!!inp.ok)}
    filas.forEach((e,i)=>{const f=FILAS[i];e.style.display=f.oculta&&f.oculta()?'none':'';const art=f.articulo&&f.articulo(),falta=art&&!CUENTA.tiene(art);e.classList.toggle('si',i===fila);if(i===fila&&e!==enfocada&&e.scrollIntoView){enfocada=e;if(f.sec)e.previousSibling.scrollIntoView({block:'nearest'});e.scrollIntoView({block:'nearest'})}const h=f.azar?'<b>'+f.v()+'</b>':'<span>'+f.t+(falta?' <u data-c="1">🔒 Comprar '+TIENDA.PRECIOS[art]+'</u>':'')+'</span><b><i data-s="-1">◀</i> '+f.v()+' <i>▶</i></b>';if(e.html!==h){e.html=h;e.innerHTML=h}});
    $('mEstado').textContent=inp.ok?'LISTO':$('cstat').textContent;
    d.classList.toggle('res',enTabla());d.classList.toggle('finCarrera',enTabla()&&!!sig); // en la tabla final tampoco van las pestañas
    botonListo();
    const G=garG,x=G?G.sel:inp,esAuto=G?!G.ver:pest==='auto',casco=!esAuto&&(G?G.ver:(FILAS[fila]||{}).vista)==='casco',clave=esAuto?'a'+x.mo+'/'+x.co+'/'+x.est.join():(casco?'c':'p')+x.pil.join();
    // lo que no es tuyo se ve oscurecido y con candado
    const mio_=G?TIENDA.filtra(x,CUENTA.compras(),puesto-1):propio(x),cierra_=esAuto?mio_.mo!==x.mo||mio_.co!==x.co||mio_.est.join()!==x.est.join():mio_.pil.join()!==x.pil.join();
    let c=$('mCandado');if(!c){c=document.createElement('div');c.id='mCandado';c.textContent='🔒';c.setAttribute('aria-label','Bloqueado');c.style.cssText='position:absolute;left:50%;top:50%;translate:-50% -50%;font-size:56px;pointer-events:none;filter:drop-shadow(0 3px 8px #000)';$('mVista').append(c);if(getComputedStyle($('mVista')).position==='static')$('mVista').style.position='relative'}
    c.style.display=cierra_?'':'none';$('mVista').firstChild.style.filter=cierra_?'brightness(.3)':'';
    let n=$('mNota');if(!n){n=document.createElement('div');n.id='mNota';n.setAttribute('role','status');$('mVista').append(n)}
    const av=esAuto?avisosEfecto(x.mo,x.est,true).join('\n'):'';if(n.textContent!==av)n.textContent=av;
    if(R&&(G||yo&&pest!=='sonido')&&clave!==visto){visto=clave;if(obj){escena.remove(obj);if(obj.userData.auto)liberaAuto(obj);else liberaPiloto(obj)}
      obj=esAuto?barnizReflejo(construirAuto(x.mo,PINTURAS[x.co],G?1:puesto,x.est).g):casco?cascoHD(x.pil):construirPiloto(x.pil);obj.userData.auto=esAuto;escena.add(obj)}
  }
  // ----- calibrar el volante antes de la salida -----
  const cal=document.createElement('div');cal.id='mCal';let ronda=0,centrado=false;
  cal.innerHTML='<h3>Calibra tu volante</h3><div id="mComo"><svg viewBox="0 0 150 70" width="150" height="70" aria-hidden="true"><rect x="3" y="4" width="144" height="62" rx="12" fill="#222d44" stroke="#fff" stroke-width="3"/><circle cx="12" cy="35" r="3" fill="#fff"/><rect x="141" y="28" width="6" height="14" fill="#ffd60a"/><path d="M27 22h26l3 34H24z" fill="#D50F1F" stroke="#17171A" stroke-width="3" stroke-linejoin="round"/><path d="M100 12h24l9 46H91z" fill="#fff" stroke="#17171A" stroke-width="3" stroke-linejoin="round"/></svg><p>Gira tu celular: <b>parte superior a la izquierda, cargador a la derecha</b>. Freno a la izquierda, acelerador a la derecha.</p></div><ol><li>Ponlo <b>derecho</b>, sin girar.</li><li>Toca <b>Centrar</b> y quédate quieto.</li><li>Inclínalo a los lados para probar.</li></ol>'+
    '<div id="mBarra"><i></i></div><div class="bot"><button id="mCentrar">Centrar volante</button><button id="mVolante">Volante listo</button></div><div class="bot" id="mJefe"><button id="mSalir">Volver</button><button id="mYa">Empezar sin esperar</button></div>';
  d.append(cal);
  $('mSalir').onclick=()=>manda(6);$('mYa').onclick=()=>manda(5);
  const estiloCal=document.createElement('style');estiloCal.textContent=`
#mCal{position:absolute;inset:0;z-index:3;display:none;flex-direction:column;justify-content:center;gap:8px;padding:12px 18px;background:#14233b;color:#fff;overflow:auto}
#mComo{display:flex;align-items:center;gap:12px}#mComo svg{flex:none}#mComo p{margin:0;font-size:14px}#mCal h3{margin:0;font:italic 800 26px 'Exo 2',Impact,sans-serif}#mCal ol{margin:0;padding-left:22px;font-size:16px;line-height:1.5}
#mBarra{position:relative;flex:none;height:22px;border-radius:11px;background:#34486b}#mBarra::after{content:'';position:absolute;left:50%;top:-3px;bottom:-3px;width:3px;margin-left:-1px;background:#fff}
#mBarra i{position:absolute;top:2px;left:50%;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:#ffd60a;z-index:1}
#mCal .bot{display:flex;gap:10px}#mando #mCal button{flex:1;min-height:52px;font-size:18px}#mando #mCentrar{background:#e1261c}#mando #mJefe button{min-height:36px;font-size:14px}#mando #mVolante:disabled{opacity:.4}#mando #mVolante.si{background:#15803d}`;
  document.head.append(estiloCal);
  const pintaCal=()=>{$('mVolante').disabled=!centrado;$('mVolante').textContent=inp.cl?'Listo ✓':'Volante listo';$('mVolante').classList.toggle('si',!!inp.cl);$('mCentrar').textContent=centrado?'Centrar otra vez':'Centrar volante'};
  $('mCentrar').onclick=async()=>{try{if(await $('go').onclick()===false)return}catch(e){}centrado=true;inp.cl=0;if(navigator.vibrate)navigator.vibrate(25);pintaCal()};
  $('mVolante').onclick=()=>{if(!centrado)return;inp.cl=ronda;pintaCal()};
  setInterval(()=>{if(cal.style.display!=='none')cal.querySelector('#mBarra i').style.left=(50+(inp.dv||0)*46)+'%'},50);
  // ----- Garaje: pantalla propia que copia la de la computadora -----
  const gar=document.createElement('div');gar.id='mGar';gar.innerHTML='<div id="mgT"></div><div id="mgM"><div id="mgL"></div></div><div id="mgP"><button data-o="600">Acercar</button><button data-o="601">Alejar</button><button data-o="900" id="mgListo">✔ LISTO</button></div>';
  d.append(gar);
  const eg=document.createElement('style');eg.textContent=`
#mGar{position:absolute;inset:0;z-index:2;display:none;flex-direction:column;gap:6px;padding:8px;background:#14233b;color:#fff}
#mgT,#mgP{display:flex;gap:6px}#mando #mGar button{min-height:40px;touch-action:manipulation}#mando #mgT button,#mando #mgP button{flex:1;min-height:46px;font-size:16px}
#mando #mGar button.si,#mando #mgListo{background:#e1261c}#mando #mgListo{flex:2;font-size:20px;font-weight:800}
#mgM{flex:1;min-height:0;display:flex;gap:6px}#mando #mGar #mVista{display:block!important;flex:none;width:36%;height:100%;min-height:0}
#mgL{flex:1;min-width:0;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:4px}#mgL>*{flex:none}#mando #mgL .sec{text-align:left;padding:8px 12px}
.mgF{display:grid;grid-template-columns:minmax(0,1fr) 52px minmax(0,1fr) 52px;gap:6px;align-items:center;background:#222d44;border-radius:8px;padding:3px 6px 3px 12px;font-size:14px}.mgF b{text-align:center}
.mgF input{width:100%;height:38px;border:0;background:none;padding:0}.mgX{display:flex;flex-wrap:wrap;gap:6px}#mando .mgX button{flex:1 0 30%}
@media (orientation:portrait){#mando #mgL{touch-action:pan-x}}`;
  document.head.append(eg);
  let serieG=0,garVisto='',garG=null; // garG: lo que muestra la computadora, solo para la vista previa
  const orden=(o,valor)=>{if(navigator.vibrate)navigator.vibrate(15);inp.gv=valor||0;inp.g=(++serieG%1000000)*1000+o};
  inp.g=0;inp.gv=0;
  const bot=(texto,o,clase)=>{const b=document.createElement('button');b.type='button';b.textContent=texto;b.dataset.o=o;if(clase)b.className=clase;return b};
  gar.onclick=e=>{const b=e.target.closest('button[data-o]');if(b)orden(+b.dataset.o)};
  function pintaGar(g){
    gar.style.display=g?'flex':'none';
    if(!g){if(garG){garG=null;garVisto='';$('mCuerpo').insertBefore($('mVista'),$('mFilas'));pinta()}return}
    garG=g;if($('mVista').parentNode!==$('mgM'))$('mgM').prepend($('mVista'));
    const clave=JSON.stringify(g);if(clave===garVisto||gar.contains(document.activeElement)&&document.activeElement.type==='color')return;garVisto=clave;
    $('mgT').replaceChildren(...g.t.map((n,i)=>bot(n,100+i,n===g.p?'si':'')));
    const filas=g.f.map(([t,v,tipo],i)=>{const e=document.createElement('div');e.className='mgF';const et=document.createElement('span');et.textContent=t;
      if(tipo==='color'){const c=document.createElement('input');c.type='color';c.value=v;c.setAttribute('aria-label',t);c.onchange=()=>{orden(700+i,parseInt(c.value.slice(1),16));c.blur()};const q=bot('✕',800+i);q.setAttribute('aria-label','Quitar '+t);e.append(et,document.createElement('span'),c,q)}
      else{const a=bot('◀',300+i),s=bot('▶',400+i),n=document.createElement('b');n.textContent=v||'—';a.setAttribute('aria-label',t+' anterior');s.setAttribute('aria-label',t+' siguiente');e.append(et,a,n,s)}
      return e});
    const extras=document.createElement('div');extras.className='mgX';extras.append(...g.x.map((t,i)=>bot(t,500+i)));
    const titulos=g.s.map((n,i)=>bot((n===g.a?'▼  ':'▶  ')+n,200+i,'sec')),en=g.s.indexOf(g.a),arriba=$('mgL').scrollTop;
    $('mgL').replaceChildren(...titulos.slice(0,en+1),...filas,...(g.x.length?[extras]:[]),...titulos.slice(en+1));$('mgL').scrollTop=arriba;
    pinta();
  }
  function adopta(x){
    if(!x||!MODELOS[x.mo]||!estiloValido(x.est)||!pilotoValido(x.pil))return;
    inp.mo=x.mo;inp.co=x.co;inp.est=x.est.slice();inp.pil=x.pil.slice();guarda();
  }
  // ----- menús sencillos: solo la cruceta y una pestaña discreta de sonido -----
  let simple=0,mapa=null,sala=false; // sala: la sala de jugadores en el celular del anfitrión (cruceta y LISTO, con sus pestañas)
  const vMapa=document.createElement('div');vMapa.id='mMapa';vMapa.innerHTML='<img alt=""><b></b>';$('mDer').prepend(vMapa);
  let pideVistas=false;
  function pintaMapa(n,nombre){
    mapa=n??null;d.classList.toggle('conMapa',mapa!==null);if(mapa===null)return;
    vMapa.lastChild.textContent=nombre||'';
    // el celular no carga las fotos al entrar: se piden la primera vez que hacen falta
    if(typeof VISTAS==='undefined'&&!pideVistas){pideVistas=true;const x=document.createElement('script');x.src='cliente/vistas.js';document.head.append(x)}
    const img=vMapa.firstChild,src=typeof VISTAS!=='undefined'&&VISTAS[n]?'data:image/jpeg;base64,'+VISTAS[n]:'';
    img.style.display=src?'':'none';if(src&&img.src!==src)img.src=src;
  }
  const bCta=document.createElement('button');bCta.id='mCta';bCta.type='button';d.append(bCta);bCta.onclick=()=>CUENTA.abre();
  const bSon=document.createElement('button');bSon.id='mSon';bSon.type='button';d.append(bSon);
  bSon.onclick=()=>{if(navigator.vibrate)navigator.vibrate(15);pest=pest==='sonido'?'pantalla':'sonido';pinta()};
  const es=document.createElement('style');es.textContent=`
#mando #mSon{display:none}
#mando #mCta{display:none;position:absolute;top:8px;left:8px;z-index:1;min-height:40px;padding:6px 12px;font-size:13px}
#mando #mCruz #mInicia{visibility:hidden;background:#14813b;color:#fff;font-weight:800;line-height:1.25}
#mando.simple.conInicio #mCruz #mInicia{visibility:visible;font-size:19px}
#mMapa{display:none;align-items:center;justify-content:center;gap:12px;margin-bottom:6px;font:italic 800 20px 'Exo 2',system-ui,sans-serif}
#mMapa img{height:calc(18*var(--h));aspect-ratio:16/9;object-fit:cover;border-radius:8px}
#mando.simple.conMapa #mMapa{display:flex;flex-direction:column;flex:0 0 40%;margin:0}#mando.simple.conMapa #mMapa img{width:100%;height:auto}
#mando.simple.conMapa #mMapa{gap:0;align-self:center;border:3px solid #17171a;border-radius:14px;overflow:hidden;background:#17171a;box-shadow:7px 7px 0 #D50F1F}
#mando.simple.conMapa #mMapa img{border-radius:0;display:block}
#mando.simple.conMapa #mMapa img+b::before{content:'';position:absolute;left:0;right:0;top:0;height:10px;background:repeating-conic-gradient(#17171a 0 25%,#fff 0 50%) 0 0/10px 10px}
#mando.simple.conMapa #mMapa b{position:relative;align-self:stretch;display:flex;justify-content:center;align-items:center;gap:8px;padding:18px 8px 9px;color:#fff;text-align:center}
#mando.simple.conMapa #mMapa b::after{content:'';order:-1;flex:none;width:9px;height:22px;background:#D50F1F;transform:skewX(-18deg)}
#mando.simple.conMapa #mDer{flex-direction:row;gap:20px}#mando.simple.conMapa #mCruz{flex:1;width:auto;min-width:0}
#mando.simple #mSon{display:block;position:absolute;top:8px;right:8px;z-index:1;min-height:40px;padding:6px 12px;font-size:13px;opacity:.6}
#mando.simple header,#mando.simple #mPestanas,#mando.simple #mListo,#mando.simple #mCuerpo{display:none}
#mando.simple #mDer{grid-column:1/-1;grid-row:1/-1;justify-content:center;align-items:center}
#mando.simple #mCruz{width:min(100%,calc(150*var(--h)));grid-template-rows:repeat(3,calc(28*var(--h)))}
#mando.simple #mCruz button{font-size:34px}#mando.simple #mOk,#mando.simple #mAtras{font-size:22px!important}
#mando.simple.sinAtras #mAtras{visibility:hidden}
#mando.simple #mCruz #mInicia:not(.si){background:#e1261c}#mando.simple #mCruz #mInicia.si{background:#14813b}
#mando.simple.sonando #mDer{display:none}#mando.simple.sonando #mCuerpo{display:flex;grid-column:1/-1;grid-row:1/-1;margin-top:48px}#mando.simple.sonando #mSon{opacity:1}`;
  document.head.append(es);
  function pintaSimple(){
    // el anfitrión no usa pestañas: fuera del Garaje y de la tabla de resultados solo ve las flechas, también mientras conecta
    const s=simple||(anfitrion&&!garG&&(pest==='pantalla'||pest==='sonido')&&!$('mRes').childElementCount?2:0);
    d.classList.toggle('simple',!!s);d.classList.toggle('sinAtras',s===1);d.classList.toggle('sonando',!!s&&pest==='sonido');
    // el botón de la cuenta iba en el encabezado: se queda en el menú principal y al conectar
    bCta.style.display=s&&(s===1||fase===null)?'block':'none';bCta.textContent=$('mCuenta').textContent;
    bSon.textContent=pest==='sonido'?'✕ Cerrar sonido':'🔊 Sonido';
  }
  window.pantallaSala=m=>{
    if(!m.estado)return;
    pon_cuenta(m);
    if(m.anf!==undefined&&!!m.anf!==anfitrion)ponMando(!!m.anf);
    bPausa.style.display=anfitrion?'block':'none';$('mJefe').style.display=anfitrion?'':'none';$('mYa').style.display=m.inv?'none':'';$('mSalir').textContent=m.inv?'Salir de la sala':'Volver';son.style.display=m.son?'':'none';
    if(m.premio)CUENTA.premio(m.premio);
    CUENTA.tiendaPC(m.tienda,()=>{inp.bt=6;inp.k=(inp.k+1)%10000}); // la Tienda de la computadora se maneja desde aquí
    adopta(m.elec);pintaGar(m.estado==='menu'?m.gar:null);
    if(m.vol&&m.vol.join()!==volPC.join()){volPC=m.vol;if(pest==='sonido')pinta()}
    if(m.aliasRepetido)CUENTA.repetido();
    const antes=fase;fase=m.estado;window.enMenu=fase!=='carrera';
    d.style.display=enMenu?'':'none';$('pad').style.visibility=enMenu?'hidden':'';
    if(fase==='carrera'){
      // al empezar se centra el volante con el teléfono ya de lado
      // si ya se calibró en la pantalla anterior, no se vuelve a centrar solo
      if(antes!=='carrera'&&!(antes==='calibra'&&centrado))centrarVolante(1800);
      cal.style.display='none';
      habiaRes=false;sig=0;verTabla=false;d.classList.remove('res','finCarrera');
      return;
    }
    cal.style.display=fase==='calibra'?'flex':'none';
    if(fase==='calibra'){
      if(m.ronda!==ronda){ronda=m.ronda;centrado=false;inp.cl=0;pintaCal()}
      return;
    }
    // en línea: la computadora quita el LISTO anterior y abre la votación en la pestaña Pantalla
    if(m.rl&&m.rl!==rlVisto){rlVisto=m.rl;inp.ok=0;guarda()}
    if(m.vota&&!votaba)pest='pantalla';votaba=!!m.vota;
    // al volver de una carrera hay que confirmar otra vez
    if(antes==='carrera'&&m.res){inp.ok=0;guarda()}
    if(antes==='carrera'&&anfitrion)pest='pantalla';
    simple=anfitrion&&(m.estado==='menu'||m.estado==='pausa')?m.simple||0:0;
    sala=anfitrion&&m.estado==='menu'&&!!m.listo; // pantallas donde hace falta marcar LISTO
    pintaMapa(simple?m.mapa:null,m.mapaN);
    d.classList.toggle('conInicio',!!(simple&&m.inicia)||sala);
    if(simple&&m.inicia)$('mInicia').innerHTML=m.inicia===2?'🏁<br>Volver a la carrera':'🏁<br>Iniciar carrera';
    if(simple&&pest!=='sonido')pest='pantalla'; // las flechas mandan en la computadora
    $('mTitulo').textContent=m.pant||'';$('mFoco').textContent=anfitrion?m.foco||'':'';
    $('mInfo').textContent=(m.info||'')+(anfitrion?' · Usa las flechas o desliza':' · '+(m.jefe?m.jefe+' está eligiendo. ':'')+'Personaliza en tu celular y marca LISTO');
    const res=(m.res||[]).map((t,i)=>'<div'+(i===m.yo?' class="yo"':'')+'><b>'+(i+1)+'º</b> <span></span></div>').join('');
    if($('mRes').dataset.h!==JSON.stringify([m.res,m.yo])){$('mRes').dataset.h=JSON.stringify([m.res,m.yo]);$('mRes').innerHTML=res;(m.res||[]).forEach((t,i)=>$('mRes').children[i].lastChild.textContent=t)} // el nombre entra como texto, nunca como HTML
    let extra=$('mPremios');if(!extra){extra=document.createElement('div');extra.id='mPremios';extra.style.cssText='font-size:14px;line-height:1.5;white-space:pre-line';$('mRes').after(extra)}
    extra.textContent=m.res&&m.premios?m.premios.join('\n'):'';
    const hayRes=!!(m.res&&m.res.length),s=hayRes?m.sig||0:0;
    if(hayRes&&!habiaRes)verTabla=true;if(!hayRes)verTabla=false;habiaRes=hayRes;
    if(s>0&&!(sig>0))listoEn=Date.now()+5000;sig=s;
    pinta();
  };
  // aviso del límite de llegada: flota encima, no mueve ningún botón
  function pon_cuenta(m){
    if(m.cuenta===undefined)return;
    let e=$('mCuentaMeta');if(!e){e=document.createElement('div');e.id='mCuentaMeta';e.style.cssText='position:absolute;left:50%;top:34%;transform:translateX(-50%);z-index:40;pointer-events:none;background:#17171A;color:#fff;border:2px solid #fff;border-radius:8px;padding:4px 14px;font:700 16px system-ui;white-space:nowrap';$('pad').append(e)}
    e.textContent=m.cuenta;e.style.display=m.cuenta?'block':'none';
  }
  // lo bloqueado se ve en la vista previa, pero a la carrera va sin ello
  window.paraEnviar=x=>({...propio(x),al:CUENTA.alias(),tk:CUENTA.sesion(),...CUENTA.avance(),cp:CUENTA.compras(), // la computadora aplica los mismos candados
    ce:CUENTA.nivel()>=TIENDA.CELEBRA[x.ce||0][1]?x.ce||0:0});
  CUENTA.alCambiar(()=>{$('mCuenta').textContent=CUENTA.etiqueta();pinta()});
  $('mCuenta').onclick=()=>CUENTA.abre();
  CUENTA.inicia();
  $('pad').style.visibility='hidden';
  setInterval(()=>{
    if(!enMenu||!garG&&(pest==='pantalla'||pest==='sonido')||!R||!obj)return;
    const c=$('mVista').firstChild,w=c.clientWidth,h=c.clientHeight;if(!w||!h||cal.style.display==='flex')return; // tapada por la calibración
    if(c.width!==w||c.height!==h){R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
    giro+=.025;
    if(obj.userData.auto){const r=10.5*Math.max(1,1.5/cam.aspect);cam.position.set(Math.sin(giro)*r,r*.32,Math.cos(giro)*r+.4);cam.lookAt(0,.6,.4)}
    else vistaPiloto(obj,cam,garG?garG.ver:(FILAS[fila]||{}).vista,(garG?garG.sel:inp).pil,performance.now()/1000);
    R.render(escena,cam);
  },50);
  pinta();
})();
