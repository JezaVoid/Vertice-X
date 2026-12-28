// Hora del día y nubes. Todo usa mallas instanciadas o puntos: casi no suma llamadas de dibujo ni luces.
(function(){
const hemi=S.children.find(o=>o.isHemisphereLight),u=cielo.material.uniforms;
u.solC={value:new THREE.Color(1,.85,.55)};
cielo.material.fragmentShader='uniform vec3 solC;\n'+cielo.material.fragmentShader.replace('vec3(1.,.85,.55)','solC');
cielo.material.needsUpdate=true;
// lo que trae el circuito, para poder volver a ello
const base={bajo:u.bajo.value.clone(),alto:u.alto.value.clone(),nube:u.nube.value,luz:sol.color.clone(),fuerza:sol.intensity,sol:SOL.clone(),hemi:hemi.intensity,hc:hemi.color.clone(),hs:hemi.groundColor.clone()};
// sol: dirección, color y fuerza; hemi: luz ambiental; nubes: cantidad y color
const HORAS={
  manana:{bajo:'#ffe3c2',alto:'#5b9bd9',nube:.52,sol:[.75,.35,.4],luz:'#ffe2b0',fuerza:.6,hemi:.82,hc:'#dcecff',hs:'#6b7a48',solC:[1,.85,.55],nubeC:'#fff6ea'},
  amanecer:{bajo:'#ffd0c0',alto:'#6a7fc0',nube:.5,sol:[.9,.22,.3],luz:'#ffc2a0',fuerza:.65,hemi:.72,hc:'#e6dcff',hs:'#5f6250',solC:[1,.7,.55],nubeC:'#ffd8cc'},
  tarde:{bajo:'#ffe8c8',alto:'#3b83d0',nube:.52,sol:[-.6,.55,.3],luz:'#ffe4b8',fuerza:.7,hemi:.84,hc:'#e2eaff',hs:'#697846',solC:[1,.85,.55],nubeC:'#fff4e2'},
  mediodia:{bajo:'#cfe8fb',alto:'#1f6fd0',nube:.55,sol:[-.2,.95,.25],luz:'#fff6e6',fuerza:.7,hemi:.9,hc:'#dbeaff',hs:'#6a7d46',solC:[1,.95,.8],nubeC:'#ffffff'},
  atardecer:{bajo:'#ff9a5a',alto:'#56357f',nube:.46,sol:[-.85,.2,.25],luz:'#ff9a55',fuerza:.75,hemi:.66,hc:'#ffc2b0',hs:'#5a4a56',solC:[1,.55,.3],nubeC:'#ffb59a'},
  noche:{bajo:'#1b2747',alto:'#050a1c',nube:.62,sol:[-.4,.6,-.55],luz:'#9db8ff',fuerza:.34,hemi:.66,hc:'#8ea6e0',hs:'#2a3248',solC:[.25,.28,.4],nubeC:'#3a4668'}};
const sel=document.createElement('select');sel.id='hora';
sel.innerHTML=[['azar','Al azar'],['circuito','Según el circuito'],['amanecer','Amanecer'],['manana','Mañana'],['mediodia','Mediodía'],['tarde','Tarde'],['atardecer','Atardecer'],['noche','Noche']].map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('');
const rot=document.createElement('label');rot.append(document.createTextNode('Hora del día '),sel);$('menu').append(rot);
try{const x=localStorage.getItem('hora');if(x&&(HORAS[x]||x==='circuito'))sel.value=x}catch(e){}

// ----- nubes pintadas: dos estilos, en cada carrera sale uno al 50 % -----
let s=7;const azar=()=>(s=(s*16807)%2147483647)/2147483647;
function pintaNubes(estilo){
  const W=2048,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const k=c.getContext('2d');
  const fila=g=>H-g/45*H; // grados sobre el horizonte
  const nube=(x,base,an,al)=>{const t=document.createElement('canvas');t.width=an*2+al*2|0;t.height=al*2.4|0;const q=t.getContext('2d'),b=t.height-4;
    q.fillStyle='#fff';q.beginPath();
    for(let i=0;i<7;i++){const f=i/6,r=al*(.28+.55*Math.sin(Math.PI*(f*.8+.1)))*(.8+azar()*.35),cx=t.width/2+(f-.5)*an*.95;q.moveTo(cx+r,b-r*.75);q.arc(cx,b-r*.75,r,0,7)}
    q.rect(t.width/2-an*.5,b-al*.45,an,al*.45);q.fill();
    q.globalCompositeOperation='source-atop';const g=q.createLinearGradient(0,b-al*1.2,0,b);g.addColorStop(.45,'rgba(150,170,210,0)');g.addColorStop(1,'rgba(150,170,210,.75)');q.fillStyle=g;q.fillRect(0,0,t.width,t.height);
    for(const dx of[-W,0,W])k.drawImage(t,x+dx-t.width/2,base-t.height)}; // dobla la orilla: sin costura al girar
  if(estilo===0)for(let i=0;i<16;i++)nube((i+azar()*.6)*W/16,fila(5+azar()*15),60+azar()*75,24+azar()*22);
  else{for(let i=0;i<30;i++)nube((i+azar()*.5)*W/30,fila(1+azar()*2),80+azar()*70,26+azar()*40);for(let i=0;i<9;i++)nube((i+azar())*W/9,fila(13+azar()*9),34+azar()*34,12+azar()*9)}
  const tx=new THREE.CanvasTexture(c);tx.wrapS=THREE.RepeatWrapping;tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter; // con mipmaps se ve una raya donde da la vuelta
  return tx;
}
const CIELOS=[pintaNubes(0),pintaNubes(1)];
// par: en línea, un número que todos comparten para que vean el mismo cielo
window.sorteaCielo=par=>{const n=par===undefined?(Math.random()<.5?0:1):par%2;u.capa.value=CIELOS[n];u.otra.value=CIELOS[1-n]};
sorteaCielo();

// ----- noche: estrellas, luna, postes y faros, sin luces reales -----
const noche=new THREE.Group();noche.name='noche';S.add(noche);
const cielito=new THREE.Group();noche.add(cielito);window.cieloTapado=s=>{cielito.visible=!s};
const p=[];for(let n=0;n<600;n++){const a=azar()*Math.PI*2,y=.08+azar()*.9,r=Math.sqrt(1-y*y);p.push(Math.cos(a)*r*700,y*700,Math.sin(a)*r*700)}
const gE=new THREE.BufferGeometry();gE.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
const estrellas=new THREE.Points(gE,new THREE.PointsMaterial({color:'#ffffff',size:1.6,sizeAttenuation:false,fog:false}));estrellas.frustumCulled=false;cielito.add(estrellas);
const luna=new THREE.Mesh(new THREE.SphereGeometry(22,20,14),new THREE.MeshBasicMaterial({color:'#e9edff',fog:false,transparent:true}));luna.position.set(-.4,.45,-.55).normalize().multiplyScalar(650);luna.frustumCulled=false;cielito.add(luna);
const postes=[],focos2=[],charcos=[],paso2=Math.max(4,Math.round(34/paso));
for(let i=0;i<N;i+=paso2){const lado2=(i/paso2)%2?1:-1,x=pts[i].x+lat[i].x*lado2*14,z=pts[i].z+lat[i].z*lado2*14;
  if(separacion(x,z)>12){postes.push({x,y:4.5,z,i});focos2.push({x:x-lat[i].x*lado2*.8,y:9,z:z-lat[i].z*lado2*.8,i})}
  charcos.push({x:pts[i].x+lat[i].x*lado2*3,y:altura(pts[i].x,pts[i].z,i)-relieve(pts[i].x+lat[i].x*lado2*3,pts[i].z+lat[i].z*lado2*3)+.09,z:pts[i].z+lat[i].z*lado2*3})}
// halos y manchas de luz: texturas difuminadas, sin luces reales
const textura=(w,h,alfa)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const k=c.getContext('2d'),d=k.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const n=(y*w+x)*4;d.data[n]=d.data[n+1]=d.data[n+2]=255;d.data[n+3]=255*Math.max(0,Math.min(1,alfa((x+.5)/w,(y+.5)/h)))}
  k.putImageData(d,0,0);return new THREE.CanvasTexture(c)};
const redondo=textura(64,64,(u,v)=>{const r=Math.hypot(u-.5,v-.5)*2,a=Math.max(0,1-r);return a*a*.85+(r<.22?.6*(1-r/.22):0)});
const brillo=(c,op,map=redondo)=>new THREE.MeshBasicMaterial({color:c,map,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});
const punto=(c,op,tam)=>{const m=new THREE.PointsMaterial({color:c,map:redondo,size:tam,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});m.userData.tam=tam;return m};
const puntos=(lista,m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(lista.flat(),3));return new THREE.Points(g,m)};
const mCharco=brillo('#ffcf7a',.3);
const lamparas=[...sembrar(new THREE.BoxGeometry(.25,9,.25),mat('#3a4150'),postes),...sembrar(new THREE.BoxGeometry(1.1,.3,1.1),mat('#2b303b'),focos2.map(f=>({...f,y:9.4}))),
  ...sembrar(new THREE.SphereGeometry(.42,8,6),new THREE.MeshBasicMaterial({color:'#fff6d0'}),focos2),...sembrar(new THREE.PlaneGeometry(18,18).rotateX(-Math.PI/2),mCharco,charcos)];
for(const m of lamparas){noche.add(m);m.castShadow=m.receiveShadow=false}
const mFarol=punto('#ffd68a',.75,7),halos=puntos(focos2.map(f=>[f.x,f.y,f.z]),mFarol);halos.frustumCulled=false;noche.add(halos);

// haz sobre la pista: se abre y se desvanece, con los bordes suaves
const gHaz=new THREE.PlaneGeometry(8,13).rotateX(-Math.PI/2).translate(0,.08,9.4);
const mHaz=brillo('#fff0c0',.45,textura(64,128,(u,v)=>{const t=v,a=Math.max(0,1-Math.abs(u-.5)/(.13+.37*t));return a*a*(3-2*a)*Math.pow(1-t,1.3)*Math.min(1,t*7)}));
const mFrente=punto('#fff4d6',.9,1.3),mCola=punto('#ff2a1f',.9,1.35),mFrena=punto('#ff3b25',1,2.3),mRojo=brillo('#ff2a1f',.32),mBlanco=brillo('#fff0c0',.18);
const gReflejo=new THREE.PlaneGeometry(1.8,6).rotateX(-Math.PI/2);
function luces(a){
  const c=a.c,abierto=Math.abs(a.stop.position.y-.62)<.01;let zf=2;
  for(const m of c.children)if(m.isMesh&&m!==a.llama){if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();zf=Math.max(zf,m.geometry.boundingBox.max.z+m.position.z)}
  const z=a.stop.position.z-.3,y=a.stop.position.y,x=abierto?.3:.62,g=new THREE.Group();
  const frente=puntos([[-x,.55,zf+.1],[x,.55,zf+.1]],mFrente),cola=puntos(abierto?[[0,y,z]]:[[-x,y,z],[x,y,z]],mCola);
  g.add(frente,cola);g.userData.cola=cola;g.userData.z=z;c.add(g);return g;
}
function faros(si){const agua=si&&!!S3.lluvia;
  for(const a of autos){
    let h=a.g.userData.haz;if(!h){h=a.g.userData.haz=new THREE.Mesh(gHaz,mHaz);a.g.add(h)}h.visible=si;
    let l=a.c.userData.luces;if(!l){if(!si)continue;l=a.c.userData.luces=luces(a)}l.visible=si;
    l.userData.cola.material=a.stop.material.color.r>.5?mFrena:mCola;
    let r=a.g.userData.reflejo;if(!r){if(!agua)continue;r=a.g.userData.reflejo=new THREE.Group();
      const atras=new THREE.Mesh(gReflejo,mRojo),delante=new THREE.Mesh(gReflejo,mBlanco);atras.position.set(0,.07,l.userData.z-2.6);delante.position.set(0,.07,5.4);r.add(atras,delante);a.g.add(r)}
    r.visible=agua;
  }}

// la llama clima.js, que decide qué hora toca
function aplica(hora){
  const h=HORAS[hora],q=+$('graf').value||0,es=hora==='noche';
  u.bajo.value.set(h?h.bajo:base.bajo);u.alto.value.set(h?h.alto:base.alto);if(q===0)u.alto.value.copy(u.bajo.value).lerp(new THREE.Color(h?h.alto:base.alto),.25);
  u.nube.value=h?h.nube:base.nube;
  u.solC.value.setRGB(...(h?h.solC:[1,.85,.55]));u.nubeC.value.set(h?h.nubeC:'#ffffff');u.velo.value=es?.45:1;u.cubre.value=0;
  S.background.copy(u.bajo.value);S.fog.color.copy(u.bajo.value);
  sol.color.set(h?h.luz:base.luz);sol.intensity=h?h.fuerza:base.fuerza;
  if(h)SOL.set(...h.sol).normalize();else SOL.copy(base.sol);
  hemi.intensity=h?h.hemi:base.hemi;hemi.color.set(h?h.hc:base.hc);hemi.groundColor.set(h?h.hs:base.hs);
  noche.visible=es;estrellas.visible=q>0;
  window.tinteHorizonte&&tinteHorizonte();
}
sel.onchange=()=>{try{localStorage.setItem('hora',sel.value)}catch(e){}};
window.aplicaHora=aplica;
const dibujaAntes=dibuja;
window.dibuja=(p2,dt,orden,rect)=>{
  faros(noche.visible);
  if(noche.visible){const v=rect?rect[3]:1; // en pantalla dividida los halos se achican con la vista
    for(const m of [mFarol,mFrente,mCola,mFrena])m.size=m.userData.tam*v;mCharco.opacity=S3.lluvia?.45:.3}
  cielito.position.copy(p2.cam.position);
  dibujaAntes(p2,dt,orden,rect);
};
})();
