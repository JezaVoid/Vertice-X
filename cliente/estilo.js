// Personalización de piloto y auto (la usan la computadora y el celular). Todo es visual.
// Para agregar opciones basta sumar a estas listas.
PINTURAS.push('#ff5fa2','#19d3da','#141519','#d9a520');NOMBRE_PINTURA.push('Rosa','Cian','Negro','Dorado');
const MARCAS_P=['Ninguno','NOVA','KRONO','PIXEL','TORQUE','AEROLUZ'];
const NUMEROS=['Del equipo',1,3,7,11,16,22,27,33,44,55,63,77,88,99];
const AUTO_AL_COLOR=['Automático',...NOMBRE_PINTURA];
// orden de la elección del auto
const OPC_AUTO=[['Secundario',AUTO_AL_COLOR],['Detalles',['Carbono',...NOMBRE_PINTURA]],['Acabado',['Brillante','Mate','Metálico']],['Diseño',['Liso','Franjas','Franjas laterales','Degradado','Cuadros','Doble raya','Diagonal','Bandera México','Bandera Italia','Bandera Francia','Bandera Alemania','Bandera Japón','Retro','Neón','Camuflaje','Dorado','Navidad']],['Patrocinador',MARCAS_P],
  ['Rines',['De serie','Estrella','Turbina','Cerrados','Cruz','Panal','Seis radios']],['Color de rin',['De serie',...NOMBRE_PINTURA]],['Banda',['Amarilla','Blanca','Roja','Azul','Sin banda']],['Humo',['Blanco','Del color del auto','Rosa','Azul','Verde','Morado','Naranja']],['Número',NUMEROS.map(String)]];
// ----- garaje: los campos nuevos van al final para que lo guardado siga valiendo -----
// color libre: 0 = el predefinido; cualquier otro valor es el color + 1
const LIBRE={length:0x1000001};
const hexDe=v=>'#'+(v-1).toString(16).padStart(6,'0');
const NUMERO_LIBRE=['El de siempre',...Array.from({length:100},(_,n)=>String(n).padStart(2,'0'))];
const estiloBase=()=>OPC_AUTO.map(()=>0);
// las elecciones guardadas antes tienen menos datos: se completan con la opción de serie
const estiloValido=x=>Array.isArray(x)&&(x.length===32&&(x.length=OPC_AUTO.length),1)&& // 32: guardado con turbo y parrilla, ya quitados
  x.length>=10&&x.length<=OPC_AUTO.length&&!!(()=>{while(x.length<OPC_AUTO.length)x.push(0);return 1})()&&x.every((v,k)=>Number.isInteger(v)&&v>=0&&v<OPC_AUTO[k][1].length);

// ----- auto -----
// franjas, degradado y cuadros se pintan en el sombreador: nítidos y sin mallas extra
function pintura(color,dos,acabado,diseno){
  const oro=diseno===15;
  const m=new THREE.MeshPhongMaterial({color,side:THREE.DoubleSide,shininess:oro?190:[110,4,220][acabado],specular:oro?'#fff1b0':['#777777','#111111','#ffffff'][acabado]});
  if(diseno){const u={uDos:{value:new THREE.Color(dos)},uDis:{value:diseno}};
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
      s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
      s.fragmentShader='varying vec3 vP;uniform vec3 uDos;uniform float uDis;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float k=0.;
      if(uDis<1.5)k=step(.12,abs(vP.x))*step(abs(vP.x),.36);
      else if(uDis<2.5)k=step(.72,abs(vP.x))*step(.44,vP.y)*step(vP.y,.66);
      else if(uDis<3.5)k=smoothstep(1.6,-1.8,vP.z);
      else if(uDis<4.5)k=step(vP.z,-.7)*mod(floor(vP.x*3.4)+floor(vP.z*3.4)+floor(vP.y*3.4),2.);
      else if(uDis<5.5)k=step(.06,abs(vP.x))*step(abs(vP.x),.17)+step(.28,abs(vP.x))*step(abs(vP.x),.39);
      else if(uDis<6.5)k=step(.55,fract((vP.z+vP.x*1.4)*.8));
      diffuseColor.rgb=mix(diffuseColor.rgb,uDos,k);
      // skins que cambian todos los colores
      vec3 blanco=vec3(.95),rojo=vec3(.8,.06,.1);float largo=(vP.z+2.2)/5.4,ancho=(vP.x+1.2)/2.4;
      if(uDis>6.5){
        if(uDis<7.5)diffuseColor.rgb=largo<.36?vec3(0.,.35,.18):largo<.64?blanco:rojo;
        else if(uDis<8.5)diffuseColor.rgb=ancho<.38?vec3(0.,.55,.27):ancho<.62?blanco:rojo;
        else if(uDis<9.5)diffuseColor.rgb=largo<.36?vec3(0.,.2,.62):largo<.64?blanco:rojo;
        else if(uDis<10.5)diffuseColor.rgb=largo<.36?vec3(.06):largo<.64?rojo:vec3(1.,.78,0.);
        else if(uDis<11.5)diffuseColor.rgb=(length(vec2(vP.x,vP.z-1.9))<.6||length(vec2(vP.z-.1,(vP.y-.66)*2.))<.55&&abs(vP.x)>.7)?rojo:blanco;
        else if(uDis<12.5){float b=abs(vP.x);diffuseColor.rgb=b<.14?vec3(.93,.4,.1):b<.3?vec3(1.,.72,.12):b<.42?vec3(.55,.16,.08):vec3(.94,.88,.72);}
        else if(uDis<13.5){diffuseColor.rgb=vec3(.05,.04,.14);if(fract(vP.y*4.5)<.12)diffuseColor.rgb=vec3(0.,.95,1.);if(fract(vP.z*1.3+vP.x*.5)<.07)diffuseColor.rgb=vec3(1.,.1,.75);}
        else if(uDis<14.5){float n=sin(vP.x*4.1+sin(vP.z*3.3))+sin(vP.z*2.7+vP.y*5.)+sin((vP.x+vP.z)*5.3);diffuseColor.rgb=n>.8?vec3(.16,.22,.08):n>-.4?vec3(.33,.4,.16):vec3(.55,.48,.28);}
        else if(uDis<15.5)diffuseColor.rgb=vec3(.86,.62,.13)*(.9+.18*sin(vP.z*2.+vP.y*3.));
        else{vec2 p=fract(vec2(vP.z*3.,(vP.y+vP.x)*3.))-.5;diffuseColor.rgb=vP.y<.5?vec3(.04,.4,.18):rojo;if(length(p)<.16)diffuseColor.rgb=blanco;}
      }`)};
  }
  return m;
}
function autoConEstilo(modelo,color,num=7,est){
  if(!estiloValido(est))est=estiloBase();
  const[sec,det,acabado,diseno,marca,rin,colorRin,banda,humo,n]=est;
  const dos=est[19]?hexDe(est[19]):sec?PINTURAS[sec-1]:color==='#eeeeee'?'#e1261c':color==='#ffd60a'?'#1b1f27':'#f4f4f4';
  const a=carroceria(modelo,color,est[21]?NUMERO_LIBRE[est[21]]:n?NUMEROS[n]:num,est[19]||sec?dos:null);
  const P=pintura(color,dos,acabado,diseno),Q=pintura(dos,color,acabado,0),base=new THREE.Color(color).getHex(),base2=new THREE.Color(dos).getHex();
  const D=det?pintura(PINTURAS[det-1],dos,0,0):null,rinHex=est[20]?hexDe(est[20]):colorRin?PINTURAS[colorRin-1]:null,R2=rinHex?pintura(rinHex,dos,2,0):null;
  a.g.traverse(o=>{if(!o.isMesh||o.material.map||!o.material.isMeshPhongMaterial)return;const h=o.material.color.getHex();
    if(o.material===mCarbono){if(D)o.material=D}else if(o.material===mRin||o.material===mOro){}else if(h===base)o.material=P;else if(h===base2)o.material=Q});
  for(const rueda of a.ruedas){const s=Math.sign(rueda.eje.position.x);
    if(R2)rueda.r.traverse(o=>{if(o.material===mRin||o.material===mOro)o.material=R2});
    if(rin){const l=lote(),claro=R2||mRin;
      l.pon(new THREE.CircleGeometry(.29,18),rin===3?claro:mNegro,s*.27,0,0,0,s*Math.PI/2);
      const radios=rin===1?5:rin===2?11:rin===4?4:rin===6?6:0;
      if(rin===5){l.pon(new THREE.TorusGeometry(.2,.03,4,6),claro,s*.285,0,0,0,Math.PI/2);l.pon(new THREE.TorusGeometry(.11,.025,4,6),claro,s*.29,0,0,0,Math.PI/2)}
      for(let k=0;k<radios;k++){const t=k*Math.PI*2/radios;l.pon(cubito(.025,.27,rin===1?.085:rin===4?.13:rin===6?.055:.035),claro,s*.285,Math.cos(t)*.14,Math.sin(t)*.14,t+(rin===2?.0:0),rin===2?.5:0)}
      l.pon(new THREE.CylinderGeometry(.065,.065,.04,10),P,s*.3,0,0,0,0,Math.PI/2);l.crea(rueda.r)}}
  // las carrocerías nuevas van sin aro salvo que se elija un color en el garaje
  if(banda===4||(banda===0&&CARROCERIAS[modelo]&&CARROCERIAS[modelo].nuevo))a.franjas.visible=false;else a.franjas.color.set(['#ffd60a','#f5f5f5','#ff2b2b','#3b82f6'][banda]);
  a.banda=banda;
  if(marca){const t=MARCAS_P[marca],tinta=base===0xeeeeee||base===0xffd60a?'#111318':'#ffffff';
    const sin=[a.alaT,a.fino,a.volante,a.yelmo],nuevo=est[10]>0;
    if(!CARROCERIAS[modelo]){const placa=!nuevo&&ladoDe(a.alaT,1,1.08,-1.98,0)>.9;
      for(const s of [-1,1])if(placa)rotulo(t,.66,.3,'#111318','#ffffff',a.c,s*1.035,1.08,-1.98,0,s*Math.PI/2);
        else{ // el patrocinador reemplaza al letrero del pontón, donde no choca con el número ni con la llanta
          for(const o of[...a.c.children])if(o.material&&o.material.map&&Math.sign(o.position.x)===s&&Math.abs(o.position.z-.2)<.01){a.c.remove(o);o.geometry.dispose();o.material.map.dispose();o.material.dispose()}
          rotulo(t,.66,.17,'#111318','#ffffff',a.c,s*(ladoDe(a.c,1,.46,.2,.92,sin)+.015),.46,.2,0,s*Math.PI/2)}}
    // entre las dos llantas y delante del número, para que no se meta en el hueco ni lo tape
    else{let w=0;for(const i of [-.24,-.12,0,.12,.24])for(const k of [.52,.6,.68])w=Math.max(w,ladoDe(a.c,1,k,.9+i,0,sin));// el patrocinador reemplaza al letrero que traía el auto y ocupa su altura
      let y=.6,x=Math.min(1.085,(w||1.07)+.018);
      for(const o of[...a.c.children])if(o.material&&o.material.map&&Math.abs(o.position.x)>.8&&Math.abs(o.position.z-.95)<.01){y=o.position.y;x=Math.max(x,Math.abs(o.position.x));a.c.remove(o);o.geometry.dispose();o.material.map.dispose();o.material.dispose()}
      for(const i of[-.24,0,.24])for(const k of[-.06,0,.06]){const p=toca(a.g,[3,y+k,.9+i],[-1,0,0]);if(p&&p.x<1.36)x=Math.max(x,p.x+.006)}
      for(const s of [-1,1])rotulo(t,.5,.17,null,tinta,a.c,s*x,y,.9,0,s*Math.PI/2)}
    // en la cola solo si hay un alerón donde pintarlo; el patrocinador reemplaza al letrero que traía
    if(!(nuevo&&!CARROCERIAS[modelo])&&a.alaT.children.some(o=>o.isMesh)){
      for(const o of [...a.alaT.children])if(o.material&&o.material.map){a.alaT.remove(o);o.geometry.dispose();o.material.map.dispose();o.material.dispose()}
      const z=a.alaT.position.z,y=a.alaT.position.y,p=topeDe(a.alaT,0,z-.08,y+.07),q=topeDe(a.alaT,0,z+.08,y+.07);
      rotulo(t,.7,.2,'#f4f4f4','#111318',a.alaT,0,Math.max((p+q)/2,topeDe(a.alaT,0,z,y+.07))-y+.012,0,-Math.PI/2+Math.atan((p-q)/.16),Math.PI)}}
  a.color=color;a.humoColor=humo?[null,color,'#ff8fc4','#6db3ff','#7ee08a','#b56cff','#ff9d3c'][humo]:null;
  return a;
};

// lo que no se puede encimar o no se ve en la vista previa, dicho en una frase (la elección no se borra)
window.avisosEfecto=(modelo,e,celular)=>{
  const a=[],d=CARROCERIAS[modelo]||{};
  if(e[3]>=7&&(e[0]||e[19]))a.push('Con este diseño casi no se ve el color secundario');
  if(celular){ // los colores y el número libres se eligen en la computadora y mandan sobre estos
    if(e[18])a.push('Tienes un color libre: manda sobre el principal');
    if(e[19]&&e[0])a.push('Tu secundario libre manda sobre el secundario');
    if(e[20]&&e[6])a.push('Tu color libre de rin manda sobre el color de rin');
    if(e[21]&&e[9])a.push('Tu número libre manda sobre este número');
  }
  if(e[7]===4&&d.nuevo)a.push('Este auto ya viene sin banda');
  const pista=[[e[14],'estela'],[e[17],'placa'],[e[8]||e[24]||e[25],'humo'],[e[26]||e[27],'fuego']].filter(x=>x[0]).map(x=>x[1]);
  if(pista.length)a.push('Solo se ve en la carrera: '+pista.join(', '));
  return a;
};
console.assert(avisosEfecto(0,[1,0,0,8],false).length===1&&!avisosEfecto(0,[0,0,0,3],true).length,'avisos de efectos');

// ----- piloto -----
const PIELES=['#f9dcc4','#f1c7a3','#d9a074','#a96f47','#8a5636','#5c3a27'],CABELLOS=['#15110f','#4a2c17','#8b5a2b','#d9b15a','#b5351f','#cfd3da','#2563eb','#ec4899'];
const NOMBRE_CABELLO=['Negro','Castaño','Castaño claro','Rubio','Pelirrojo','Gris','Azul','Rosa'];
const BANDERAS_P=[['Ninguna'],['México','#006847','#ffffff','#ce1126'],['Italia','#008c45','#f4f5f0','#cd212a'],['Francia','#0055a4','#ffffff','#ef4135'],['Alemania','#111111','#dd0000','#ffce00'],['Japón','#ffffff','#bc002d','#ffffff'],['Reino Unido','#012169','#ffffff','#c8102e'],['España','#aa151b','#f1bf00','#aa151b'],['Argentina','#74acdf','#ffffff','#74acdf'],['Colombia','#fcd116','#003893','#ce1126']];
OPC_PILOTO.push(['Cuerpo',['Hombre','Mujer']],['Piel',['Muy clara','Clara','Media','Morena','Oscura','Muy oscura']],['Peinado',['Corto','Largo','Coleta','Rizado','Rapado','Mechones','Trenzas','Moño']],['Cabello',NOMBRE_CABELLO],
  ['Traje secundario',AUTO_AL_COLOR],['Diseño del traje',['Franja','Liso','Mitades','Cuadros']],['Casco secundario',AUTO_AL_COLOR],['Visor',['Oscuro','Dorado','Azul','Rojo','Espejo']],['Guantes y botas',['Negros',...NOMBRE_PINTURA]],['Patrocinador',MARCAS_P],['Bandera',BANDERAS_P.map(b=>b[0])]);
pilotoBase=i=>{const q=i%PILOTOS.length,n=i-PILOTOS.length;
  // del séptimo en adelante repiten persona, con otro casco y otros colores
  return[q,i%8,n<0?1:[5,6,7,3][n],n<0?i%8:[4,0,3,1][n],0,q%2,[1,2,3,4,0,1,2,3][q],q%2,[1,0,0,0,4,7,2,0][q],0,0,0,0,0,0,0]};
pilotoValido=x=>Array.isArray(x)&&x.length>=16&&x.length<=OPC_PILOTO.length&&!!(()=>{while(x.length<OPC_PILOTO.length)x.push(0);return 1})()&&x.every((v,k)=>Number.isInteger(v)&&v>=0&&v<OPC_PILOTO[k][1].length);
// las elecciones guardadas antes solo tenían 5 datos
const completaPiloto=(x,i)=>{if(!Array.isArray(x)||x.length!==5)return x;return[...x,...pilotoBase(i).slice(5)]};
const otroColor=c=>c==='#eeeeee'?'#e1261c':'#f4f4f4';
construirCasco=function(p){
  const[,,estilo,color]=p,g=new THREE.Group(),c=PINTURAS[color],dos=p[11]?PINTURAS[p[11]-1]:otroColor(c);
  // mismo formato que el casco del garaje: calota, franja, visera y mentonera sobre una sola malla
  const P=Math.PI/6,corte=(k,a0,na,b0,nb,col)=>pieza3(g,new THREE.SphereGeometry(.23*k,na,nb,Math.PI/2+a0*P,na*P,b0*Math.PI/10,nb*Math.PI/10),col);
  corte(1,-6.5,12,0,10,c);corte(1.02,-2.5,5,4,2,['#141c2e','#8a6414','#1d4ed8','#a3121f','#aab4c4'][p[12]||0]);corte(1.025,-2.5,5,3,1,dos);corte(1.03,-2.5,5,6,2,'#17191f');
  if(estilo===1){const t=pieza3(g,new THREE.TorusGeometry(.232,.028,4,12,Math.PI),dos);t.rotation.y=Math.PI/2}
  if(estilo===2)for(const s of [-1,1]){const a=pieza3(g,new THREE.ConeGeometry(.07,.24,4),dos,s*.22,.13,-.05);a.rotation.z=-s*.8}
  if(estilo===3){const e=pieza3(g,new THREE.OctahedronGeometry(.08),dos,0,.25,0);e.scale.y=.5;e.scale.x=1.4}
  if(estilo===4)for(const s of [-1,1])for(let k=0;k<3;k++){const a=pieza3(g,new THREE.ConeGeometry(.05-k*.008,.2-k*.03,5),['#ff2a1f','#ff8c00','#ffd60a'][k],s*.212,-.02+k*.06,-.06-k*.03);a.rotation.x=-Math.PI/2}
  if(estilo===5)for(const s of [-1,1])for(const[y,z,r]of[[.1,.05,.7],[.04,-.02,-.7],[-.02,-.09,.7]]){const a=pieza3(g,new THREE.BoxGeometry(.02,.035,.13),'#ffd60a',s*.216,y,z);a.rotation.x=r}
  if(estilo===6){for(const s of [-1,1]){pieza3(g,new THREE.ConeGeometry(.07,.13,4),c,s*.13,.22,0);pieza3(g,new THREE.ConeGeometry(.035,.07,4),'#ff8fc4',s*.13,.215,.035);
    for(const y of [-.08,-.12])pieza3(g,new THREE.BoxGeometry(.09,.012,.012),'#ffffff',s*.172,y,.137).rotation.y=s*.9}}
  if(estilo===7){const b=[['#006847','#ffffff','#ce1126'],['#008c45','#f4f5f0','#cd212a'],['#0055a4','#ffffff','#ef4135'],['#111111','#dd0000','#ffce00']][Math.max(0,(p[15]||1)-1)%4];
    for(let k=0;k<3;k++){const t=pieza3(g,new THREE.TorusGeometry(.234-Math.abs(k-1)*.006,.022,4,10,Math.PI),b[k],(k-1)*.045,0,0);t.rotation.y=Math.PI/2}}
  return g;
};

// El corredor en los autos descubiertos: su piel, peinado, pelo, traje, guantes y casco abierto.
// El origen es el centro de la cabeza; las piezas se funden en una sola malla.
function construirBusto(p,sinCuerpo){
  const eq=window.uniforme&&uniforme(p),g=new THREE.Group(),traje=eq?eq.a:PINTURAS[p[1]],casco=eq?eq.a:PINTURAS[p[3]],piel=PIELES[p[6]||0],pelo=CABELLOS[p[8]||0],peinado=[0,1,2,3,4,5,6,7,4,0,0,5,1,1,6,1][p[7]||0], // en carrera, los nuevos usan la forma más parecida
   
    guante=eq?eq.g:p[13]?PINTURAS[p[13]-1]:'#22242a',B=(w,h,d,c,x,y,z)=>pieza3(g,new THREE.BoxGeometry(w,h,d),c,x,y,z);
  pieza3(g,new THREE.CylinderGeometry(.23,.2,.36,10),piel); // cabeza
  for(const s of [-1,1]){B(.065,.085,.03,'#ffffff',s*.085,.01,.218);B(.035,.055,.03,'#17191f',s*.08,.005,.232);B(.09,.022,.03,pelo,s*.085,.078,.222)}
  B(.1,.028,.03,'#8a3b35',0,-.1,.208);
  // casco abierto: deja la cara a la vista
  pieza3(g,new THREE.SphereGeometry(.265,12,5,0,Math.PI*2,0,Math.PI*.42),casco,0,.05,-.01);
  B(.07,.02,.44,eq?eq.b:PINTURAS[p[11]?p[11]-1:5],0,.315,-.01);
  for(const s of [-1,1])B(.06,.2,.16,casco,s*.235,0,-.03);
  if(peinado!==4){ // 4 = rapado
    B(.4,.2,.08,pelo,0,.02,-.205);B(.3,.045,.04,pelo,0,.135,.225);
    if(peinado===1)B(.42,.3,.1,pelo,0,-.2,-.2);
    if(peinado===2)pieza3(g,new THREE.ConeGeometry(.1,.4,6),pelo,0,-.1,-.33).rotation.x=.5;
    if(peinado===3)for(const[x,y]of[[-.21,-.06],[.21,-.06],[-.14,-.15],[0,-.17],[.14,-.15]])pieza3(g,new THREE.IcosahedronGeometry(.085),pelo,x,y,-.16);
    if(peinado===5)for(const x of [-.12,0,.12])pieza3(g,new THREE.ConeGeometry(.055,.13,4),pelo,x,.1,.24).rotation.x=2.6;
    if(peinado===6)for(const s of [-1,1])for(let k=0;k<3;k++)pieza3(g,new THREE.IcosahedronGeometry(.075-k*.008),pelo,s*.24,-.12-k*.11,-.04+k*.04);
    if(peinado===7)pieza3(g,new THREE.IcosahedronGeometry(.12),pelo,0,-.04,-.31);
  }
  // tronco, hombros y brazos hacia el volante (kart y monoplazas ya los traen)
  if(sinCuerpo)return g;
  B(.56,.27,.28,traje,0,-.33,-.03);B(.1,.28,.02,eq?eq.b:PINTURAS[p[9]?p[9]-1:5],0,-.33,.115);
  for(const s of [-1,1]){B(.14,.14,.2,traje,s*.33,-.26,-.02);B(.11,.11,.34,traje,s*.34,-.36,.18).rotation.x=.25;B(.1,.1,.11,guante,s*.3,-.4,.38)}
  return g;
}

// El celular no conoce los campos del garaje: se conservan, salvo que el celular cambie
// el color o el número, porque entonces manda ese cambio.
function fundeEstilo(antes,cel){
  const r=cel.slice(0,18).concat(antes.slice(18));
  if(cel[0]!==antes[0])r[19]=0;
  if(cel[6]!==antes[6])r[20]=0;
  if(cel[9]!==antes[9])r[21]=0;
  estiloValido(r);return r;
}
