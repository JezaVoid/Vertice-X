// Hora del día y nubes. Todo usa mallas instanciadas o puntos: casi no suma llamadas de dibujo ni luces.
(function(){
const hemi=S.children.find(o=>o.isHemisphereLight),u=cielo.material.uniforms;
u.solC={value:new THREE.Color(1,.85,.55)};u.nubeC={value:new THREE.Color(1,1,1)};
cielo.material.fragmentShader='uniform vec3 solC;uniform vec3 nubeC;\n'+cielo.material.fragmentShader.replace('vec3(1.),smoothstep','nubeC,smoothstep').replace('vec3(1.,.85,.55)','solC');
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

// ----- nubes con formas distintas: un solo dibujo -----
let s=7;const azar=()=>(s=(s*16807)%2147483647)/2147483647;
const bolas=[];
for(let n=0;n<22;n++){const a=n/22*Math.PI*2+azar()*.3,r=300+azar()*350,h=130+azar()*90,forma=n%3,largo=forma===0?7:forma===1?4:3,t=14+azar()*12;
  for(let k=0;k<largo;k++){const d=(k-(largo-1)/2)*t*(forma===1?.75:1.1);
    bolas.push({x:Math.cos(a)*r-Math.sin(a)*d,y:h+(forma===1?(k%2)*t*.7:azar()*4),z:Math.sin(a)*r+Math.cos(a)*d,sx:t*(forma===2?2:1.1),sy:t*(forma===0?.35:forma===1?.75:.22),sz:t*(forma===2?2:1.1)})}}
const nubeM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.85,fog:false,depthWrite:false});
const nubes=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),nubeM,bolas.length),o=new THREE.Object3D();
bolas.forEach((b,n)=>{o.position.set(b.x,b.y,b.z);o.scale.set(b.sx,b.sy,b.sz);o.updateMatrix();nubes.setMatrixAt(n,o.matrix)});
nubes.frustumCulled=false;S.add(nubes);

// ----- noche: estrellas, luna, postes y faros, sin luces reales -----
const noche=new THREE.Group();noche.name='noche';S.add(noche);
const cielito=new THREE.Group();noche.add(cielito);
const p=[];for(let n=0;n<600;n++){const a=azar()*Math.PI*2,y=.08+azar()*.9,r=Math.sqrt(1-y*y);p.push(Math.cos(a)*r*700,y*700,Math.sin(a)*r*700)}
const gE=new THREE.BufferGeometry();gE.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
const estrellas=new THREE.Points(gE,new THREE.PointsMaterial({color:'#ffffff',size:1.6,sizeAttenuation:false,fog:false}));estrellas.frustumCulled=false;cielito.add(estrellas);
const luna=new THREE.Mesh(new THREE.SphereGeometry(22,20,14),new THREE.MeshBasicMaterial({color:'#e9edff',fog:false,transparent:true}));luna.position.set(-.4,.45,-.55).normalize().multiplyScalar(650);luna.frustumCulled=false;cielito.add(luna);
const postes=[],focos2=[],charcos=[],paso2=Math.max(4,Math.round(34/paso));
for(let i=0;i<N;i+=paso2){const lado2=(i/paso2)%2?1:-1,x=pts[i].x+lat[i].x*lado2*14,z=pts[i].z+lat[i].z*lado2*14;
  if(separacion(x,z)>12){postes.push({x,y:4.5,z,i});focos2.push({x:x-lat[i].x*lado2*.8,y:9,z:z-lat[i].z*lado2*.8,i})}
  charcos.push({x:pts[i].x+lat[i].x*lado2*3,y:altura(pts[i].x,pts[i].z,i)-relieve(pts[i].x+lat[i].x*lado2*3,pts[i].z+lat[i].z*lado2*3)+.09,z:pts[i].z+lat[i].z*lado2*3})}
const brillo=(c,op)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});
const lamparas=[...sembrar(new THREE.BoxGeometry(.25,9,.25),mat('#3a4150'),postes),...sembrar(new THREE.SphereGeometry(.85,8,6),new THREE.MeshBasicMaterial({color:'#fff1b8'}),focos2),
  ...sembrar(new THREE.CircleGeometry(8,14).rotateX(-Math.PI/2),brillo('#ffdc8a',.2),charcos)];
for(const m of lamparas){noche.add(m);m.castShadow=m.receiveShadow=false}
const gHaz=new THREE.BufferGeometry();gHaz.setAttribute('position',new THREE.Float32BufferAttribute([-.8,.08,3.2,.8,.08,3.2,3,.08,15,-.8,.08,3.2,3,.08,15,-3,.08,15],3));
const mHaz=brillo('#fff3c4',.16);mHaz.side=THREE.DoubleSide;
function faros(si){for(const a of autos){let h=a.g.userData.haz;if(!h){h=a.g.userData.haz=new THREE.Mesh(gHaz,mHaz);a.g.add(h)}h.visible=si}}

// la llama clima.js, que decide qué hora toca
function aplica(hora){
  const h=HORAS[hora],q=+$('graf').value||0,es=hora==='noche';
  u.bajo.value.set(h?h.bajo:base.bajo);u.alto.value.set(h?h.alto:base.alto);if(q===0)u.alto.value.copy(u.bajo.value).lerp(new THREE.Color(h?h.alto:base.alto),.25);
  u.nube.value=h?h.nube:base.nube;
  u.solC.value.setRGB(...(h?h.solC:[1,.85,.55]));u.nubeC.value.set(h?h.nubeC:'#ffffff');nubeM.color.copy(u.nubeC.value);nubeM.opacity=es?.45:.85;
  S.background.copy(u.bajo.value);S.fog.color.copy(u.bajo.value);
  sol.color.set(h?h.luz:base.luz);sol.intensity=h?h.fuerza:base.fuerza;
  if(h)SOL.set(...h.sol).normalize();else SOL.copy(base.sol);
  hemi.intensity=h?h.hemi:base.hemi;hemi.color.set(h?h.hc:base.hc);hemi.groundColor.set(h?h.hs:base.hs);
  nubes.visible=q>0;noche.visible=es;estrellas.visible=q>0;
  window.tinteHorizonte&&tinteHorizonte();
}
sel.onchange=()=>{try{localStorage.setItem('hora',sel.value)}catch(e){}};
window.aplicaHora=aplica;window.tinteNubes=()=>nubeM.color.copy(u.nubeC.value);
const dibujaAntes=dibuja;
window.dibuja=(p2,dt,orden,rect)=>{
  faros(noche.visible);
  cielito.position.copy(p2.cam.position);nubes.position.set(p2.cam.position.x,0,p2.cam.position.z);nubes.rotation.y+=dt*.004;
  dibujaAntes(p2,dt,orden,rect);
};
})();
