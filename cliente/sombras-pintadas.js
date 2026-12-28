// Sombras pintadas: lo fijo no calcula sombra en cada cuadro. Su silueta se dibuja una vez en una imagen
// del piso, inclinada según el sol de esa hora. Los autos la reciben al pasar por debajo (tribunas, arcos,
// árboles) leyendo la misma imagen; la del puente se calcula aparte, porque la pista pasa por arriba y por abajo.
(function(){
if(window.SOMBRAS_VIEJAS||!window.HTMLCanvasElement)return;
const caja=new THREE.Box3().setFromPoints(pts).expandByScalar(160),lado=Math.max(caja.max.x-caja.min.x,caja.max.z-caja.min.z);
const N_PX=2048,lienzo=document.createElement('canvas'),trazo=document.createElement('canvas');lienzo.width=lienzo.height=trazo.width=trazo.height=N_PX;
const k=lienzo.getContext('2d'),kt=trazo.getContext('2d');if(!k||!kt)return;
const textura=new THREE.CanvasTexture(lienzo);textura.flipY=false;
const u={pintada:{value:textura},origen:{value:new THREE.Vector2(caja.min.x,caja.min.z)},escala:{value:1/lado},fuerza:{value:0}};
// puente del cruce: franja de 20.8 m de ancho y 60 de largo, 7 m sobre la pista de abajo
const cruce=S3.cruce>=0?pts[S3.cruce]:null;
u.sol={value:SOL};u.cruce={value:new THREE.Vector4()};u.alto={value:-1e4};
if(cruce){const d=dir(S3.cruce);u.cruce.value.set(cruce.x,cruce.z,d.x,d.z);u.alto.value=relieve(cruce.x,cruce.z)+7}
const fuerzaAuto={value:0};
function sombrea(sh,fuerza){
  Object.assign(sh.uniforms,u,{fuerza});
  sh.vertexShader='varying vec3 vSombra;\n'+sh.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\nvec4 ws=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nws=instanceMatrix*ws;\n#endif\nvSombra=(modelMatrix*ws).xyz;');
  sh.fragmentShader='uniform sampler2D pintada;uniform vec2 origen;uniform float escala,fuerza,alto;uniform vec3 sol;uniform vec4 cruce;varying vec3 vSombra;\n'+
    sh.fragmentShader.replace('#include <fog_fragment>',`float tapa=fuerza*texture2D(pintada,(vSombra.xz-origen)*escala).a;
float h=alto-vSombra.y;
if(h>1.5&&fuerza>0.){vec2 q=vSombra.xz+sol.xz*h/max(sol.y,.2)-cruce.xy;
  float bajo=(1.-smoothstep(9.6,11.2,abs(q.x*cruce.w-q.y*cruce.z)))*(1.-smoothstep(28.,32.,abs(dot(q,cruce.zw))));
  tapa=max(tapa,bajo*max(fuerza*1.3,.25));}
gl_FragColor.rgb*=1.-tapa;
#include <fog_fragment>`);
}
const enPiso=sh=>sombrea(sh,u.fuerza);
// los autos cambian de piezas (garaje, detalle lejano): se revisan de vez en cuando
const hechos=new WeakSet();
function sombreaAutos(){
  for(const a of autos)a.g.traverse(o=>{for(const m of [].concat(o.material||[])){
    if(hechos.has(m)||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial))continue;hechos.add(m);
    const antes=m.onBeforeCompile,llave=m.customProgramCacheKey();
    m.onBeforeCompile=(sh,r)=>{antes.call(m,sh,r);sombrea(sh,fuerzaAuto)};
    m.customProgramCacheKey=()=>llave+'|sombraAuto';m.needsUpdate=true;
  }});
}
S.updateMatrixWorld(true);
const fuera=new Set([cielo,confeti,marcas,...parts.map(o=>o.m)]),publicoM=new Set();
for(const z of publicoZonas)for(const m of [z.cuerpos,z.cabezas,z.brazos])publicoM.add(m);
for(const g of [sierra,...autos.map(a=>a.g)])g.traverse(o=>fuera.add(o));
const v=new THREE.Vector3(),c=new THREE.Box3();
// es piso lo que mira casi todo hacia arriba: asfalto, césped, grava, líneas
// (el asfalto trae las normales hacia abajo, por eso cuenta |y|; un techo mira arriba pero está alto)
function esPiso(o){
  if(o===suelo||o.parent===suelo)return true;
  const n=o.geometry.attributes.normal,p=o.geometry.attributes.position;if(o.isInstancedMesh||!n)return false;
  const paso=Math.max(1,(n.count/200)|0);let planos=0,bajos=0,total=0;
  for(let i=0;i<n.count;i+=paso,total++){
    v.fromBufferAttribute(n,i).transformDirection(o.matrixWorld);if(Math.abs(v.y)>.85)planos++;
    v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(v.y-relieve(v.x,v.z)<1.5)bajos++}
  return planos>total*.9&&bajos>total*.6;
}
const pisos=[],otros=[],fijas=[];
S.traverse(o=>{
  const m=o.material;if(!o.isMesh||fuera.has(o)||Array.isArray(m)||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial))return;
  if(esPiso(o)){pisos.push(o);o.castShadow=false;return}
  otros.push(o);
  if(!o.castShadow)return;
  c.setFromObject(o).getCenter(v);o.castShadow=false;
  if(!publicoM.has(o))fijas.push(o);
});
const delPiso=new Set(pisos.map(o=>o.material)),copias=new Map();
for(const m of delPiso){m.onBeforeCompile=enPiso;m.needsUpdate=true}
for(const o of otros)if(delPiso.has(o.material)){let x=copias.get(o.material);if(!x){x=o.material.clone();copias.set(o.material,x)}o.material=x}
// triángulos de cada objeto fijo, en coordenadas del mundo, con su versión más simple
const piezas=fijas.map(o=>{
  const g=o.userData.lejos?o.userData.lejos[o.userData.lejos.length-1]:o.geometry,p=g.attributes.position,ix=g.index;
  const n=ix?ix.count:p.count,matrices=[];
  if(o.isInstancedMesh){const m=new THREE.Matrix4();for(let i=0;i<(o.userData.n||o.count);i++){o.getMatrixAt(i,m);matrices.push(new THREE.Matrix4().multiplyMatrices(o.matrixWorld,m))}}
  else matrices.push(o.matrixWorld);
  return{p,ix,n,matrices};
});
const esc=N_PX/lado;
// nada de lo que está en el tramo elevado se pinta: oscurecería la propia pista del puente
const altos=cruce?pts.filter((p,i)=>puente(i)>.3):[];
const enPuente=(x,z)=>altos.length&&Math.hypot(x-cruce.x,z-cruce.z)<175&&altos.some(p=>(p.x-x)**2+(p.z-z)**2<196);
function pinta(){
  kt.clearRect(0,0,N_PX,N_PX);kt.fillStyle='#000';
  const sy=Math.max(SOL.y,.2),q=[0,0,0,0,0,0];
  for(const {p,ix,n,matrices} of piezas)for(const m of matrices){
    // cada vértice baja hasta el piso siguiendo la dirección del sol
    const xy=new Float32Array(p.count*2),no=new Uint8Array(p.count);
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);if(enPuente(v.x,v.z))no[i]=1;const t=Math.max(0,v.y-relieve(v.x,v.z))/sy;
      xy[2*i]=(v.x-SOL.x*t-caja.min.x)*esc;xy[2*i+1]=(v.z-SOL.z*t-caja.min.z)*esc}
    kt.beginPath();
    for(let i=0;i+2<n;i+=3){
      if(no[ix?ix.getX(i):i])continue;
      for(let j=0;j<3;j++){const a=ix?ix.getX(i+j):i+j;q[2*j]=xy[2*a];q[2*j+1]=xy[2*a+1]}
      const giro=(q[2]-q[0])*(q[5]-q[1])-(q[3]-q[1])*(q[4]-q[0]);if(!giro)continue;
      // todos en el mismo sentido: donde se enciman no se oscurece dos veces
      kt.moveTo(q[0],q[1]);if(giro>0){kt.lineTo(q[2],q[3]);kt.lineTo(q[4],q[5])}else{kt.lineTo(q[4],q[5]);kt.lineTo(q[2],q[3])}kt.closePath();
    }
    kt.fill();
  }
  k.clearRect(0,0,N_PX,N_PX);k.filter='blur(1px)';k.drawImage(trazo,0,0);k.filter='none';
  textura.needsUpdate=true;
}
let puesto='',cuadros=0;
const dibujaAntes=window.dibuja;
window.dibuja=(p2,dt,orden,rect)=>{
  const clave=SOL.x.toFixed(2)+SOL.y.toFixed(2)+SOL.z.toFixed(2);
  if(clave!==puesto){puesto=clave;pinta()}
  // con sol fuerte la sombra se marca; nublado o de noche casi no
  u.fuerza.value=Math.max(.08,Math.min(.38,(sol.intensity-.25)*.85));
  if(cuadros++%30===0)sombreaAutos();
  // solo en la carrera: el garaje y el podio usan los mismos materiales
  fuerzaAuto.value=u.fuerza.value;dibujaAntes(p2,dt,orden,rect);fuerzaAuto.value=0;
};
window.SOMBRAS_PINTADAS={piezas:fijas.length,pisos:pisos.length,pinta,lienzo,u,fuerzaAuto,caja,lado};
})();
