// Sonido generado por código: no usa archivos de audio.
// crearSonido(ctx) no depende del juego; recibe el estado en cada cuadro.
function crearSonido(ctx){
  const maestro=ctx.createGain(),comp=ctx.createDynamicsCompressor();
  comp.threshold.value=-14;comp.ratio.value=5;// sin agudos hirientes: el conjunto y, más aún, los motores pasan por un filtro
  const suave=ctx.createBiquadFilter(),ronco=ctx.createBiquadFilter();suave.type=ronco.type='lowpass';suave.frequency.value=4500;ronco.frequency.value=2200;suave.Q.value=ronco.Q.value=.5;
  maestro.gain.value=0;maestro.connect(comp).connect(suave).connect(ctx.destination);ronco.connect(maestro);
  let entrando=true;
  // un volumen por grupo; todo lo que se crea va al grupo que esté en "destino"
  const bus={};for(const n of ['motores','efectos','ambiente','musica']){bus[n]=ctx.createGain();bus[n].connect(maestro)}
  // los motores bajan un poco mientras habla el comentarista, sin tocar el ajuste de mezcla
  const agachado=ctx.createGain();bus.motores.disconnect();bus.motores.connect(agachado).connect(ronco);
  // público y música también le dejan sitio
  const fondo=['ambiente','musica'].map(n=>{const g=ctx.createGain();bus[n].disconnect();bus[n].connect(g).connect(maestro);return g});
  let destino=bus.motores;
  const ganancia=(v=0,a=destino)=>{const g=ctx.createGain();g.gain.value=v;g.connect(a);return g};
  const filtro=(type,f,Q,a)=>{const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=Q;n.connect(a);return n};
  // escape de fórmula grave: pocos armónicos altos, para rugir sin chillar
  const armonicos=[0,1,.88,.66,.42,.24,.13],escapeF1=ctx.createPeriodicWave(new Float32Array(armonicos.length),new Float32Array(armonicos));
  const osc=(type,f,a)=>{const o=ctx.createOscillator();if(type==='f1')o.setPeriodicWave(escapeF1);else o.type=type;o.frequency.value=f;o.connect(a);o.start();return o};
  const ir=(p,v,t=.04)=>p.setTargetAtTime(v,ctx.currentTime,t);
  // ruido blanco compartido
  const buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=buf.getChannelData(0);
  for(let i=0,s=5;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s/1073741823-1}
  const ruido=(a,desde=0)=>{const n=ctx.createBufferSource();n.buffer=buf;n.loop=true;n.connect(a);n.start(0,desde);return n};
  const capa=(type,f,Q,desde)=>{const g=ganancia(),fl=filtro(type,f,Q,g);ruido(fl,desde);return{g,f:fl}};

  // ---- motor propio: varias voces saturadas, con graves reforzados y un grito arriba
  const corte=ganancia(1),motor=ganancia(0,corte),graves=ctx.createBiquadFilter(),sale=[[230,1.4,7],[580,1.6,8],[1350,1.8,6]].reduceRight((a,[f,Q,db])=>{const n=filtro('peaking',f,Q,a);n.gain.value=db;return n},graves),tono=filtro('lowpass',900,1.2,sale),dist=ctx.createWaveShaper(),empuje=ganancia(1,dist);
  graves.type='lowshelf';graves.frequency.value=170;graves.gain.value=7;graves.connect(motor);
  const satura=x=>Math.tanh((x+.14)*4.4)-Math.tanh(.14*4.4),curva=new Float32Array(1024);for(let i=0;i<1024;i++)curva[i]=satura(i/512-1)*.7;dist.curve=curva;dist.connect(tono);
  const voces=[['f1',1,.34],['f1',1.006,.24],['f1',.5,.3],['f1',1.5,.14],['sawtooth',.25,.16]].map(([t,m,g])=>({m,o:osc(t,100*m,ganancia(g,empuje))}));
  const grito=ganancia(0,tono);voces.push({m:2.01,o:osc('f1',300,grito)});
  // aspereza: la explosión de cada cilindro hace vibrar el volumen
  const pulso=ganancia(.16,motor.gain),lfo=osc('sawtooth',40,pulso);
  const turbo=ganancia(),silbido=osc('sine',2000,turbo);
  const escape=capa('bandpass',500,1.2,.3);
  // ---- llantas, viento y superficie
  destino=bus.efectos;
  const rodar=capa('lowpass',300,.7,.5),viento=capa('bandpass',900,.5,1.1),derrape=capa('bandpass',1150,9,1.7),chirrido=ganancia(),
    fChi=filtro('bandpass',1000,4,chirrido),oChi=osc('sawtooth',930,fChi),temblorChi=ganancia(38,oChi.frequency);osc('sine',23,temblorChi);
  const piano=ganancia(),golpeteo=ganancia(.5,piano);ruido(filtro('lowpass',260,1,golpeteo),2.1);
  const lfoPiano=osc('square',30,ganancia(.5,golpeteo.gain));
  const pasto=capa('lowpass',850,1,.9),grava=capa('highpass',2600,.7,2.4);
  // ---- ambiente: público, aire y aves o ciudad
  destino=bus.ambiente;
  const olas=capa('lowpass',600,.5,.4),trafico=capa('bandpass',180,1.2,1.3),grillos=ganancia(),vibraG=ganancia(.5,grillos);
  osc('sine',4300,vibraG);osc('square',17,ganancia(.5,vibraG.gain));
  const publico=capa('bandpass',850,.7,.2),gritos=capa('bandpass',1800,1.5,1.4),aire=capa('lowpass',420,.4,2.7);
  for(const [f,c] of [[.23,publico],[.61,gritos]]){const prof=ganancia(0,c.g.gain);osc('sine',f,prof);c.prof=prof}
  // público grabado: bucle con gritos y aplausos que crece cerca de las gradas y con las jugadas
  const gentio=ganancia(0,bus.ambiente);let euforia=0;
  if(window.PUBLICO)ctx.decodeAudioData(Uint8Array.from(atob(window.PUBLICO),c=>c.charCodeAt(0)).buffer).then(b=>{const n=ctx.createBufferSource();n.buffer=b;n.loop=true;n.loopStart=.1;n.loopEnd=14.1;n.connect(gentio);n.start()}).catch(e=>console.warn(e));
  // ---- rivales: un motor por auto, con distancia, lado y efecto Doppler
  destino=bus.motores;
  const rivales=Array.from({length:5},()=>{const pan=ctx.createStereoPanner();pan.connect(bus.motores);
    const g=ganancia(0,pan),f=filtro('lowpass',1500,1.5,g);return{g,f,pan,o:[osc('f1',150,f),osc('f1',76,f)]}});

  // eco: mi motor rebota en puentes, muros y gradas
  const envioEco=ctx.createGain(),retardo=ctx.createDelay(.5),vuelve=ctx.createGain();envioEco.gain.value=0;retardo.delayTime.value=.09;vuelve.gain.value=.32;
  motor.connect(envioEco).connect(retardo);retardo.connect(vuelve).connect(retardo);retardo.connect(bus.motores);

  // ---- sonidos cortos
  destino=bus.efectos;
  const en=(b,f)=>{const antes=destino;destino=bus[b];f();destino=antes};
  const corto=(fuente,v,dur,cuando=0)=>{const t=ctx.currentTime+cuando,g=ganancia();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(v,.0002),t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);fuente(g,t,t+dur)};
  const nota=(f,v,dur,type='sine',cuando=0,f2=f)=>corto((g,t,fin)=>{const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,fin);o.connect(g);o.start(t);o.stop(fin)},v,dur,cuando);
  const rafaga=(f,v,dur,type='lowpass',cuando=0,f2=f)=>corto((g,t,fin)=>{const n=ctx.createBufferSource(),fl=filtro(type,f,.8,g);fl.frequency.setValueAtTime(f,t);fl.frequency.exponentialRampToValueAtTime(f2,fin);n.buffer=buf;n.connect(fl);n.start(t,Math.random()*2);n.stop(fin)},v,dur,cuando);

  let marcha=1,rpmN=.18,blip=0,tCambio=-1,ave=2,gasAntes=0,golpeteoT=0,daT=0,trueno=12;const delante=[];
  destino=bus.ambiente;const agua=capa('highpass',3000,.5,.8),rocio=capa('bandpass',1700,.6,1.9);destino=bus.efectos; // lluvia
  const chillaFreno=ganancia(),oFre=osc('sine',2900,chillaFreno);
  // timbre por categoría: tono, brillo y aspereza (fórmula, JDM, muscle, GT, turismo, rally, off-road)
  const TIMBRE=[[1,1,1],[.9,.9,1],[.62,.6,1.9],[1.08,1.15,.8],[.82,.75,.7],[.95,.85,1.5],[.7,.55,2.2]];
  // presentador grabado: sale directo, sin el filtro de los motores
  const grabadas=new Map();let locucion=null,turno=0;
  return{
    ctx,
    maestro,
    locutor(clave,i,v){const yo=++turno,id=clave+i;
      if(!grabadas.has(id))grabadas.set(id,ctx.decodeAudioData(Uint8Array.from(atob(window.VOCES[clave][i]),c=>c.charCodeAt(0)).buffer));
      grabadas.get(id).then(b=>{if(yo!==turno)return;const n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=b;g.gain.value=v;n.connect(g).connect(ctx.destination);if(locucion)locucion.stop();locucion=n;n.start()}).catch(e=>console.warn(e))},
    callaLocutor(){turno++;if(locucion)locucion.stop();locucion=null},
    // tope .5 (antes 1.1); la primera vez sube poco a poco
    volumen(v){ir(maestro.gain,v*v*.5,entrando?.6:.05);entrando=false},
    agacha(si){ir(agachado.gain,si?.18:1,.12);for(const g of fondo)ir(g.gain,si?.18:1,.12)},
    mezcla(n,v){if(bus[n])ir(bus[n].gain,v*v*1.55)}, // .8 es el volumen normal
    // nota suelta para música y avisos
    toca(grupo,f,v,dur,tipo='sine',cuando=0){en(grupo,()=>nota(f,v,dur,tipo,cuando))},
    rebase(lado){const p=ctx.createStereoPanner();p.pan.value=lado*.9;p.connect(bus.motores);const a=destino;destino=p;rafaga(400,.16,.45,'bandpass',0,1500);destino=a},
    publicoReacciona(susto){euforia=Math.max(euforia,.7);en('ambiente',()=>{if(susto)rafaga(1000,.13,1.2,'bandpass',0,350);else{rafaga(1200,.09,1.1,'bandpass',0,2000)}})},
    record(){[784,988,1175,1568].forEach((f,k)=>nota(f,.14,.2,'triangle',k*.09))},
    sancion(){nota(220,.22,.35,'square');nota(165,.22,.5,'square',.18)},
    posicion(sube){nota(sube?600:520,.09,.1,'triangle');nota(sube?900:350,.09,.14,'triangle',.09)},
    // entrada de altavoz de pista: clic de micrófono, pitido y, en lo importante, rugido del público
    altavoz(fuerte){en('efectos',()=>{rafaga(2500,.16,.04,'highpass');nota(1250,.11,.16,'square',.05);nota(1250,.03,.14,'square',.2);
      if(fuerte){rafaga(700,.22,1.8,'bandpass',.1,1500);rafaga(1800,.09,1.5,'bandpass',.25,2600)}})},
    ultimaVuelta(){for(let k=0;k<3;k++)nota(1320,.14,.12,'square',k*.16)},
    podio(){[523,659,784,1047,784,1047].forEach((f,k)=>en('musica',()=>nota(f,.2,k>4?.9:.22,'square',k*.17)));this.ovacion(1.5)},
    semaforo(){nota(520,.18,.22,'square');nota(130,.2,.2)},
    salida(){nota(1040,.2,.6,'square');nota(520,.18,.6,'square');rafaga(300,.35,.9,'lowpass',0,2500);this.ovacion(.9)},
    vuelta(){nota(880,.12,.18);nota(1320,.12,.3,'sine',.14)},
    ovacion(v=1){euforia=Math.max(euforia,.8*v);rafaga(900,.16*v,2.6,'bandpass',0,1500);rafaga(2200,.07*v,2,'bandpass',.15,1700)},
    tic(){nota(1200,.05,.05,'triangle')},
    impulso(){rafaga(500,.14,.7,'bandpass',0,3500)},
    claxon(n){ // 1 clásico, 2 doble, 3 tren, 4 melodía
      if(n===1)nota(420,.22,.55,'square');
      if(n===2){nota(520,.2,.16,'square');nota(520,.2,.3,'square',.22)}
      if(n===3){nota(311,.18,.9,'sawtooth');nota(370,.18,.9,'sawtooth')}
      if(n===4)[523,659,784,1047].forEach((f,k)=>nota(f,.18,.22,'square',k*.15));},
    golpe(f){const v=Math.min(1,f/30);rafaga(2400,.5*v,.28,'lowpass',0,200);nota(130,.6*v,.25,'sine',0,40);
      if(f>12){for(let i=0;i<4;i++)rafaga(4000,.12*v,.07,'highpass',.04+i*.06);this.publicoReacciona(true)}},
    // e: {v, acelera, derrape, piano, fuera, activo, publico, ciudad, dt, rivales:[{dist,lado,cierre,v}]}
    actualiza(e){
      const{v=0,acelera=0,dt=1/60}=e,{g,dentro}=marchaDe(v);
      ir(agua.g.gain,e.lluvia&&e.activo?.07:0,.3);
      let rpm=g===1?.18+.82*dentro:.56+.44*dentro;
      // parado en la salida se acelera en vacío: las vueltas suben de golpe y bajan más despacio
      if(e.neutro){const meta=.18+.75*acelera;rpmN+=(meta-rpmN)*Math.min(1,dt*(meta>rpmN?9:3.5));rpm=rpmN}else rpmN=rpm;
      const t0=ctx.currentTime;
      if(g!==marcha&&!e.neutro&&e.activo&&t0-tCambio>.25){
        tCambio=t0;
        if(g>marcha){ // subir: corte seco, golpe de transmisión y estampido del escape
          corte.gain.cancelScheduledValues(t0);corte.gain.setValueAtTime(.1,t0);corte.gain.setTargetAtTime(1,t0+.075,.018);
          nota(120,.5,.13,'sine',.06,36);rafaga(1900,.2,.05,'bandpass',.06);rafaga(620,.3,.12,'lowpass',.075)}
        else{blip=1;nota(95,.32,.11,'sine',0,40);rafaga(700,.26,.09);rafaga(1100,.18,.07,'lowpass',.09)}} // bajar: acelerón corto y petardeo
      marcha=g;blip*=Math.exp(-9*dt);
      const[tm,br,as]=TIMBRE[e.cat||0]||TIMBRE[0];
      // al soltar el acelerador a muchas revoluciones: petardeo (nunca igual) y a veces desahogo del turbo
      if(gasAntes>.6&&acelera<.1&&rpm>.6&&e.activo){if(Math.random()<.6)rafaga(2500+Math.random()*1500,.08,.3,'highpass');
        for(let i=0,n=3+Math.random()*4;i<n;i++)rafaga(450+Math.random()*900,.14+Math.random()*.14,.05,'lowpass',.08+i*.065+Math.random()*.05)}
      else if(acelera<.1&&rpm>.62&&v>20&&e.activo&&Math.random()<dt*7)rafaga(350+Math.random()*900,.07+Math.random()*.12,.04);
      gasAntes=acelera;
      const f=(58+rpm*330)*([1,.68,1.45,2.3][e.motor||0])*tm,carga=.35+.65*acelera;
      // auto golpeado: el motor desafina y algo suelto traquetea
      const dano=e.dano||0;for(const x of voces)ir(x.o.detune,blip*260+(dano>.2?(Math.random()-.5)*dano*120:0),.02);
      if(dano>.25&&v>8&&e.activo&&(daT-=dt)<0){daT=.08+Math.random()*.25;rafaga(2500+Math.random()*2000,.09*dano,.04,'bandpass')}
      ir(pulso.gain,.09*as*(1+.7*acelera),.1);
      ir(envioEco.gain,e.activo?e.eco||0:0,.15);
      ir(chillaFreno.gain,e.activo&&e.freno>.55&&v>35?.012*e.freno:0,.04);ir(oFre.frequency,2500+v*7);
      if(e.piano&&v>30&&(golpeteoT-=dt)<0){golpeteoT=.25+Math.random()*.4;nota(75,.3,.12,'sine',0,40)}
      for(const x of voces)ir(x.o.frequency,f*x.m,.012);
      ir(empuje.gain,.7+1.3*acelera,.03);ir(grito.gain,.07*acelera*rpm*rpm,.04);
      ir(lfo.frequency,f/4,.03);
      ir(tono.frequency,(380+rpm*1300+acelera*1700)*br,.03);
      ir(motor.gain,(e.activo?.09+.03*rpm+.17*acelera*(.5+rpm/2):.035)*.62,.03);
      ir(silbido.frequency,1400+rpm*5200,.08);ir(turbo.gain,e.activo?.014*acelera*rpm:0,.12);
      ir(escape.f.frequency,180+rpm*900);ir(escape.g.gain,e.activo?.05+.09*carga*rpm:.01);
      const r=Math.min(v/92,1);
      ir(rodar.f.frequency,160+r*900);ir(rodar.g.gain,.32*Math.sqrt(r));
      ir(viento.f.frequency,500+r*1700,.1);ir(viento.g.gain,.3*r*r,.1);
      const patina=e.derrape&&v>6?Math.min(1,v/35):0;
      ir(derrape.g.gain,.55*patina,.03);ir(chirrido.gain,.075*patina,.03);ir(oChi.frequency,820+v*3);
      ir(lfoPiano.frequency,Math.max(8,v/1.4));ir(piano.gain,e.piano&&v>4?.55:0,.02);
      ir(pasto.g.gain,e.fuera&&v>3?.3*Math.min(1,v/30):0);ir(grava.g.gain,e.fuera&&v>3?.1*Math.min(1,v/40):0);
      // el público se oye más cerca de las gradas
      const fiesta=e.final?1.9:1,p=Math.max(e.publico||0,e.final?.6:0); // última vuelta: más público, aun lejos de las gradas
      for(const [c,base,extra] of [[publico,.012,.1],[gritos,.002,.035]]){const n=(base+extra*p)*fiesta;ir(c.g.gain,n,.3);ir(c.prof.gain,n*.5,.3)}
      euforia*=Math.exp(-.45*dt);
      ir(gentio.gain,e.activo?(.2+.22*p)*(e.final?1.35:1)*(1+euforia):0,.4);
      ir(aire.g.gain,e.ciudad?.09:.04,.5);
      // ambiente del mapa: bosque, ciudad, costa o noche
      const costa=e.mapa==='costa',t=ctx.currentTime;
      ir(olas.g.gain,costa?.05+.04*Math.sin(t*.7):0,.4);ir(trafico.g.gain,e.ciudad?.12:0,.5);ir(grillos.gain,e.noche&&!e.lluvia?.008:0,.5);
      if((ave-=dt)<0){ave=1.5+Math.random()*4;
        en('ambiente',()=>{
          if(e.ciudad){if(Math.random()<.3)nota(330,.012,.35,'square')}
          else if(!e.noche&&!e.lluvia&&r<.25){if(costa)for(let i=0;i<2;i++)nota(1500,.02,.25,'triangle',i*.3,900);else for(let i=0;i<3;i++)nota(2600+Math.random()*1400,.018,.09,'sine',i*.13,3400)}})}
      // lluvia: gotas sobre el casco, rocío de las llantas y truenos lejanos
      const moja=e.lluvia&&e.activo;
      ir(rocio.g.gain,moja?.2*r:0,.1);
      if(moja&&Math.random()<dt*14)en('ambiente',()=>nota(1800+Math.random()*2500,.012,.03,'triangle'));
      if(e.lluvia&&(trueno-=dt)<0){trueno=14+Math.random()*18;en('ambiente',()=>rafaga(220,.35,3.2,'lowpass',0,60))}
      rivales.forEach((x,i)=>{const o=(e.rivales||[])[i];if(!o)return ir(x.g.gain,0);
        const{dentro:dr}=marchaDe(o.v),
          dop=343/(343-Math.max(-90,Math.min(90,o.cierre))),fr=(58+(.45+.5*dr)*330)*dop*(1+i*.014);
        ir(x.o[0].frequency,fr,.03);ir(x.o[1].frequency,fr*.502,.03);
        ir(x.f.frequency,(400+3200/(1+o.dist/25))*(o.frente<0?.45:1),.08); // detrás suena apagado
        const va=o.frente>0;if(delante[i]!==undefined&&va!==delante[i]&&o.dist<9&&Math.abs(o.cierre)>2)this.rebase(o.lado);delante[i]=va;ir(x.g.gain,o.dist>140?0:.17/(1+(o.dist/11)**2),.06);ir(x.pan.pan,o.lado*.9,.05)});
    }
  };
}

// ---- conexión con el juego
let son=null,densidad=null,vozPrevia={luz:0,fase:'',recta:false};
function sonido(){
  if(au){if(au.state==='suspended'&&!document.hidden)au.resume();return}
  au=new AudioContext();son=crearSonido(au);son.volumen(+$('volumen').value);
}
function audio(dt){
  if(!son)return;
  if(!densidad){densidad=new Float32Array(N);for(const g of gente)for(let k=-25;k<=25;k++)densidad[(g.i+k+N)%N]+=1-Math.abs(k)/26;
    const max=Math.max(1,...densidad);for(let i=0;i<N;i++)densidad[i]=Math.min(1,densidad[i]/max*1.6)}
  const enPista=fase==='luces'||fase==='carrera'||fase==='fin',u=yo.ult,fx=Math.sin(yo.h),fz=Math.cos(yo.h);
  son.actualiza({dt,motor:yo.motor||0,v:yo.v,acelera:enPista&&fase!=='fin'?c.a:0,activo:enPista,neutro:fase==='luces',
    derrape:u.derrapa,piano:u.piano,fuera:u.fuera,publico:densidad[yo.i],final:window.finalIntenso,ciudad:pista===4,lluvia:S3.lluvia,cat:(MODELOS[yo.modelo]||{}).cat,freno:enPista?c.f:0,dano:yo.dano,
    eco:Math.min(.45,(puente(yo.i)>1?.45:0)+densidad[yo.i]*.14),noche:window.tiempo?.hora==='noche',
    mapa:/Costa/.test(NOMBRE_PISTA[pista])?'costa':'campo',
    rivales:rivales.map(a=>{const dx=a.p.x-yo.p.x,dz=a.p.z-yo.p.z,dist=Math.hypot(dx,dz)||1;
      return{dist:enPista?dist:999,v:a.v,frente:(fx*dx+fz*dz)/dist,lado:(-fz*dx+fx*dz)/dist,cierre:((yo.vx-a.vx)*dx+(yo.vz-a.vz)*dz)/dist}})});
  const p=vozPrevia;
  if(fase==='luces'&&luz>p.luz)son.semaforo();
  if(fase==='carrera'&&p.fase==='luces')son.salida();
  p.luz=fase==='luces'?luz:0;p.fase=fase;
}
$('volumen').oninput=()=>{const v=+$('volumen').value;try{localStorage.setItem('volumen',v)}catch(e){}if(son)son.volumen(v)};
// una sola vez: quien tenía el volumen de antes empieza con el suave; después se respeta lo que elija
try{if(!localStorage.getItem('volSuave')){localStorage.removeItem('volumen');localStorage.setItem('volSuave','1')}}catch(e){}
try{const v=localStorage.getItem('volumen');if(v!==null)$('volumen').value=v}catch(e){}
document.addEventListener('visibilitychange',()=>{if(au)au[document.hidden?'suspend':'resume']()});
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&!e.repeat){const s=$('volumen');s.value=+s.value?0:.6;s.oninput()}});
