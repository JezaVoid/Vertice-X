// qué versión de un modelo toca a la distancia d: c es una distancia (dos versiones) o dos (tres versiones)
const nivelLejos=(c,d)=>c.length?(d>c[1]?2:d>c[0]?1:0):(d>c?1:0);
console.assert(nivelLejos(70,80)===1&&nivelLejos([60,170],30)===0&&nivelLejos([60,170],100)===1&&nivelLejos([-1e9,90],100)===2,'niveles de detalle');
// Rendimiento: une piezas fijas, no dibuja lo lejano, simplifica autos distantes,
// ajusta la calidad sola si bajan los FPS y muestra un contador opcional.
(function(){
// ----- 1. unir las piezas sueltas del escenario que comparten material, por zonas de 160 m -----
const fuera=new Set([cielo,suelo,confeti,...focos,...parts.map(o=>o.m),marcas]);
for(const a of autos)a.g.traverse(o=>fuera.add(o));
sierra.traverse(o=>fuera.add(o));
S.updateMatrixWorld(true);
const grupos=new Map(),caja=new THREE.Box3(),centro=new THREE.Vector3(),tam=new THREE.Vector3();
S.traverse(o=>{
  const m=o.material;
  if(!o.isMesh||o.isInstancedMesh||fuera.has(o)||Array.isArray(m)||m.transparent||m.vertexColors||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshBasicMaterial))return;
  caja.setFromObject(o);caja.getSize(tam);if(Math.max(tam.x,tam.z)>70)return; // las cintas largas de la pista se quedan igual
  caja.getCenter(centro);
  // sin imagen, el color se guarda en cada vértice: piezas de distinto color van en un solo dibujo
  const k=[m.type,m.map?m.color.getHex():m.emissive?m.emissive.getHex():0,m.map?m.map.uuid:'',m.side,m.fog,o.castShadow,o.receiveShadow,Math.floor(centro.x/160),Math.floor(centro.z/160)].join();
  if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(o);
});
for(const lista of grupos.values()){
  if(lista.length<2)continue;
  const pos=[],nor=[],uv=[],col=[],pinta=!lista[0].material.map;
  for(const o of lista){
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);
    const p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv;
    for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n?n.getX(i):0,n?n.getY(i):1,n?n.getZ(i):0);uv.push(t?t.getX(i):0,t?t.getY(i):0);if(pinta){const c=o.material.color;col.push(c.r,c.g,c.b)}}
    g.dispose();
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeBoundingSphere();
  let mt=lista[0].material;
  if(pinta){g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));mt=mt.clone();mt.color.set('#ffffff');mt.vertexColors=true}
  const u=new THREE.Mesh(g,mt);u.castShadow=lista[0].castShadow;u.receiveShadow=lista[0].receiveShadow;u.userData.unida=true;S.add(u);
  for(const o of lista)o.parent.remove(o);
}
// ----- 2. lo que queda muy lejos (lo tapa la niebla) no se dibuja -----
const lejanos=[];
S.traverse(o=>{if(!o.isMesh||fuera.has(o)||!o.frustumCulled||!(o.isInstancedMesh||o.userData.unida))return;
  const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();lejanos.push({o,c:g.boundingSphere.center,r:g.boundingSphere.radius,menor:detalles.includes(o)})});
let nivel=0; // 0 = lo elegido; solo cambia entre carreras
let detalle=1; // distancia de dibujo: se mueve de a poco durante la carrera (la niebla lo disimula)
const nieblaLejos=S.fog.far;
function recorta(p){
  const q=+$('graf').value||0,ligero=(nJug>2?.82:1)*(nivel>0&&modoNitidez()!=='rend'?.88:1)*(nivel>1?.85:1)*detalle,adorno=[160,260,380][q]*ligero*(nJug>2?.6:1);
  // la niebla llega justo hasta donde se dibuja: lo lejano aparece poco a poco, no de golpe
  const lejos=Math.min(nieblaLejos,window.topeNiebla||Infinity,[400,520,700][q]*ligero);S.fog.far=lejos;
  for(const e of lejanos){const d=p.distanceTo(e.c)-e.r,v=e.o.userData.lejos;const h=e.o.userData.hasta; // brazos y banderas del público: solo de cerca y nunca con 3 o 4 pantallas
    e.o.visible=d<lejos&&!(nJug>2&&d>e.o.userData.cerca)&&(!e.menor||q>0&&d<adorno)&&(!h||q>0&&nJug<3&&d<h);if(v){const L=nivelLejos(e.o.userData.corte?.[nJug>2?1:0]??70,d),mt=e.o.userData.materiales;e.o.geometry=nJug>1&&e.o.userData.dividida||v[L];if(mt)e.o.material=mt[L]}
    if(e.o.userData.n)e.o.count=nJug>1?Math.round(e.o.userData.n*e.o.userData.queda):e.o.userData.n}
}
// autos lejanos: sin las piezas pequeñas
const piezasAuto=new Map();
function chicas(a){
  let v=piezasAuto.get(a.g);
  if(!v){v=[];a.g.traverse(o=>{if(!o.isMesh||sombras.includes(o))return;o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius<.42)v.push(o)});piezasAuto.set(a.g,v)}
  return v;
}
// ----- piezas largas de la pista: se dibuja solo el tramo que se ve -----
// Muros, bordes y grava dan la vuelta entera. Sus triángulos se ordenan por tramo y cada cámara
// dibuja el trozo seguido que le toca (con margen), sin llamadas de dibujo extra.
const TRAMOS=32,cintas=[];
{
  const veces=new Map();S.traverse(o=>{if(o.isMesh)veces.set(o.geometry,(veces.get(o.geometry)||0)+1)});
  const guia=[];for(let i=0;i<pts.length;i+=6)guia.push([pts[i].x,pts[i].z,Math.min(TRAMOS-1,Math.floor(i/pts.length*TRAMOS))]);
  const unidad=new THREE.Matrix4(),v=new THREE.Vector3(),largos=[];
  S.traverse(o=>{const g=o.geometry,m=o.material;
    if(!o.isMesh||o.isInstancedMesh||fuera.has(o)||o===suelo||o.parent===suelo||!o.frustumCulled||o.renderOrder<0||Array.isArray(m)||m.fog===false||!g.index||g.groups.length>1||veces.get(g)>1||!o.matrixWorld.equals(unidad))return;
    g.computeBoundingBox();const t=g.boundingBox.getSize(v);if(Math.max(t.x,t.z)>70)largos.push(o)});
  // tiras iguales (pianos, líneas, alambres, muros de ambos lados) van en un solo dibujo
  const iguales=new Map();
  for(const o of largos){const m=o.material,g=o.geometry,
    k=[m.type,m.map?m.uuid:[m.color.getHex(),m.emissive&&m.emissive.getHex(),m.opacity,m.transparent,m.vertexColors,m.polygonOffset,m.flatShading].join(),m.side,o.renderOrder,o.castShadow,o.receiveShadow,Object.keys(g.attributes).sort().join()].join();
    (iguales.get(k)||iguales.set(k,[]).get(k)).push(o)}
  largos.length=0;
  for(const lista of iguales.values()){
    const a=lista[0];if(lista.length<2||a.material.transparent){largos.push(...lista);continue}
    const g=new THREE.BufferGeometry(),ix=[];let base=0;
    for(const n of Object.keys(a.geometry.attributes)){const d=[];for(const o of lista)for(const x of o.geometry.attributes[n].array)d.push(x);g.setAttribute(n,new THREE.Float32BufferAttribute(d,a.geometry.attributes[n].itemSize))}
    for(const o of lista){for(const i of o.geometry.index.array)ix.push(i+base);base+=o.geometry.attributes.position.count;o.parent.remove(o)}
    g.setIndex(ix);g.computeBoundingSphere();
    const u=new THREE.Mesh(g,a.material);u.castShadow=a.castShadow;u.receiveShadow=a.receiveShadow;u.renderOrder=a.renderOrder;S.add(u);largos.push(u);
  }
  for(const o of largos){
    const g=o.geometry,ix=g.index.array,p=g.attributes.position,listas=[...Array(TRAMOS)].map(()=>[]),cajas=listas.map(()=>new THREE.Box3());
    for(let t=0;t<ix.length;t+=3){
      const x=(p.getX(ix[t])+p.getX(ix[t+1])+p.getX(ix[t+2]))/3,z=(p.getZ(ix[t])+p.getZ(ix[t+1])+p.getZ(ix[t+2]))/3;
      let mejor=0,d=1e18;for(const q of guia){const e=(q[0]-x)**2+(q[1]-z)**2;if(e<d){d=e;mejor=q[2]}}
      for(let k=0;k<3;k++){listas[mejor].push(ix[t+k]);cajas[mejor].expandByPoint(v.fromBufferAttribute(p,ix[t+k]))}
    }
    const orden=[].concat(...listas),doble=new(p.count>65535?Uint32Array:Uint16Array)(orden.length*2);doble.set(orden);doble.set(orden,orden.length);
    g.setIndex(new THREE.BufferAttribute(doble,1));g.setDrawRange(0,orden.length);
    const desde=[];let n=0;for(const l of listas){desde.push(n);n+=l.length}
    for(const c of cajas)if(!c.isEmpty())c.expandByScalar(25);
    cintas.push({g,desde,cuantos:listas.map(l=>l.length),cajas,total:n});
  }
}
const vision=new THREE.Frustum(),producto=new THREE.Matrix4(),donde=new THREE.Vector3(),antesDeDibujar=S.onBeforeRender;
S.onBeforeRender=function(r,escena,cam,...resto){
  antesDeDibujar.call(this,r,escena,cam,...resto);
  producto.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);vision.setFromProjectionMatrix(producto);donde.setFromMatrixPosition(cam.matrixWorld);
  const lejos=S.fog.far+30;
  for(const c of cintas){
    // lo cercano siempre (también da las sombras); lo demás solo si entra en la vista y antes de la niebla
    const ve=c.cajas.map((b,k)=>{if(!c.cuantos[k])return false;const d=b.distanceToPoint(donde);return d<80||(d<lejos&&vision.intersectsBox(b))});
    let hueco=0,finHueco=0,seguidos=0;
    for(let k=0;k<TRAMOS*2;k++){if(ve[k%TRAMOS])seguidos=0;else if(++seguidos>hueco){hueco=seguidos;finHueco=k+1}}
    if(hueco>=TRAMOS){c.g.setDrawRange(0,0);continue}
    if(!hueco){c.g.setDrawRange(0,c.total);continue}
    const primero=finHueco%TRAMOS;let n=0;for(let k=0;k<TRAMOS-hueco;k++)n+=c.cuantos[(primero+k)%TRAMOS];
    c.g.setDrawRange(c.desde[primero],n);
  }
};
// ----- autos lejanos: una sola pieza con la misma silueta y colores -----
const material=new THREE.MeshPhongMaterial({vertexColors:true,shininess:70,side:THREE.DoubleSide}),simples=new Map();
function simple(a){
  let s=simples.get(a);if(s&&s.de===a.g)return s;
  if(s){S.remove(s.m);s.m.geometry.dispose();}
  const pos=[],nor=[],col=[],enRueda=new Set();for(const r of a.ruedas)r.eje.traverse(o=>enRueda.add(o));
  a.g.updateWorldMatrix(true,true);const inversa=new THREE.Matrix4().copy(a.g.matrixWorld).invert(),mm=new THREE.Matrix4(),esc=new THREE.Vector3(),manchas=[];
  (function ver(o){
    if(o===a.fino||o===a.llama||(o!==a.g&&!o.visible&&!sombras.includes(o)))return;
    if(sombras.includes(o)){manchas.push(o);return}
    const m=o.material;
    if(o.isMesh&&!o.isInstancedMesh&&m===a.goma){ // de lejos la rueda es un cilindro con su rin: 60 caras en vez de cientos
      const w=o.geometry.clone().applyMatrix4(mm.multiplyMatrices(inversa,o.matrixWorld)),c=w.attributes.color,t=w.attributes.uv,rin=[0,0,0];let k=0;
      for(let i=0;i<t.count;i++)if(t.getY(i)<=.1){rin[0]+=c.getX(i);rin[1]+=c.getY(i);rin[2]+=c.getZ(i);k++}
      w.computeBoundingBox();const z=w.boundingBox.getSize(new THREE.Vector3()),q=w.boundingBox.getCenter(new THREE.Vector3()),r=Math.max(z.y,z.z)/2,goma=[.09,.095,.1];
      const piezas=[[new THREE.CylinderGeometry(r,r,z.x,10).rotateZ(Math.PI/2),goma]];
      for(const lado of[-1,1])piezas.push([new THREE.CircleGeometry(r*.6,10).rotateY(lado*Math.PI/2).translate(lado*(z.x/2+.005),0,0),k?rin.map(x=>x/k):goma]);
      for(const[base,color]of piezas){const g=base.toNonIndexed().translate(q.x,q.y,q.z),p=g.attributes.position,n=g.attributes.normal;
        for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));col.push(...color)}
        g.dispose();base.dispose()}
      w.dispose();
    }else if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(m)&&!m.map&&!m.transparent&&m.color){
      o.geometry.computeBoundingSphere();mm.multiplyMatrices(inversa,o.matrixWorld);esc.setFromMatrixScale(mm);
      if(o.geometry.boundingSphere.radius*Math.max(esc.x,esc.y,esc.z)>(enRueda.has(o)?.2:.3)){
        const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(mm);
        const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color;
        for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));
          if(m.vertexColors&&c)col.push(c.getX(i)*m.color.r,c.getY(i)*m.color.g,c.getZ(i)*m.color.b);else col.push(m.color.r,m.color.g,m.color.b)}
        g.dispose();
      }
    }
    o.children.forEach(ver);
  })(a.g);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeBoundingSphere();
  const m=new THREE.Mesh(g,material);m.castShadow=true;m.visible=false;
  const copias=manchas.map(o=>{const c=o.clone();m.add(c);return[c,o]});
  S.add(m);s={de:a.g,m,copias,lejos:[false,false,false,false]};simples.set(a,s);return s;
}
window.preparaAutoLejano=simple;
window.cintasPista=cintas;
// humo y chispas: un dibujo por color y forma en vez de uno por cubito (se ve igual)
const lotes=new Map();
function juntaParticulas(){
  for(const l of lotes.values())l.count=0;
  for(const {m} of parts){
    const viva=m.position.y>-5;m.visible=false; // las que están sin usar esperan bajo el suelo
    if(!viva)continue;
    const k=m.geometry.uuid+m.material.uuid;let l=lotes.get(k);
    if(!l){l=new THREE.InstancedMesh(m.geometry,m.material.clone(),parts.length);l.count=0;l.frustumCulled=false;S.add(l);lotes.set(k,l)}
    m.updateMatrix();l.setMatrixAt(l.count++,m.matrix);
  }
  for(const l of lotes.values()){l.visible=l.count>0;l.instanceMatrix.needsUpdate=true}
}
// fuera del dibujo del juego (fotos, precarga) quedan como antes
function sueltaParticulas(){for(const l of lotes.values())l.visible=false;for(const {m} of parts)m.visible=m.position.y>-5}
// las sombras no necesitan detalle: el escenario repetido las da con su versión más simple
if(R.shadowMap&&R.shadowMap.render){const sombraBase=R.shadowMap.render;
  R.shadowMap.render=function(...args){
    const puestas=[];
    if(this.enabled)for(const e of lejanos){const o=e.o,v=o.userData.lejos;if(!o.visible||!v)continue;
      puestas.push([o,o.geometry,o.material]);o.geometry=v[v.length-1];if(o.userData.materiales)o.material=o.userData.materiales[v.length-1]}
    sombraBase.apply(this,args);
    for(const [o,g,m] of puestas){o.geometry=g;o.material=m}
  };
}
// autos ajenos a más de 22 m: la sombra pintada del suelo en vez de calcularla
const conSombra=new Map();
function sombraPintada(p,c){
  const cambiados=[];
  if(!R.shadowMap.enabled)return cambiados;
  autos.forEach((a,i)=>{
    if(a===p.a||!a.g.visible||c.distanceTo(a.p)<22)return;
    let v=conSombra.get(a.g);if(!v){v=[];a.g.traverse(o=>{if(o.isMesh&&o.castShadow)v.push(o)});conSombra.set(a.g,v)}
    for(const o of v)o.castShadow=false;
    const s=sombras[i],antes=s.visible;s.visible=true;cambiados.push([v,s,antes]);
  });
  return cambiados;
}
const dibujaBase=dibuja;
window.dibuja=(p,dt,orden,rect)=>{
  const c=p.cam.position,corte=nJug>2||nivel>1?50:85;
  recorta(c);
  juntaParticulas();
  for(const a of autos){const d=c.distanceTo(a.p),ver=a===p.a||d<corte;for(const o of chicas(a))o.visible=ver;a.g.visible=a===p.a||d<(nJug>2?300:420);if(a.fino)a.fino.visible=ver} // con 3 o 4 pantallas, el disco solo al frenar
  const cambiados=[];
  if(fase==='carrera'||fase==='luces')for(const a of autos){
    if(a===p.a||!a.g.visible)continue;
    const s=simple(a),d=c.distanceTo(a.p),limite=nJug>2?32:65;
    // con margen, para que no cambie una y otra vez en el límite
    s.lejos[p.i]=s.lejos[p.i]?d>limite-7:d>limite+7;
    if(!s.lejos[p.i])continue;
    s.m.position.copy(a.g.position);s.m.quaternion.copy(a.g.quaternion);s.m.scale.copy(a.g.scale);s.m.visible=true;
    // muy lejos la sombra no se distingue: no se calcula
    s.m.castShadow=d<limite+30;for(const o of s.m.children)o.castShadow=s.m.castShadow&&o.material!==sombraMat;
    for(const [copia,o] of s.copias)copia.visible=o.visible;
    a.g.visible=false;cambiados.push([a,s]);
  }
  const pintadas=sombraPintada(p,c);
  dibujaBase(p,dt,orden,rect);
  for(const [v,s,antes] of pintadas){for(const o of v)o.castShadow=true;s.visible=antes}
  sueltaParticulas();
  for(const [a,s] of cambiados){a.g.visible=true;s.m.visible=false}
};
// el minimapa no necesita redibujarse en cada cuadro
const mapaBase=mapa;let turno=0;window.mapa=()=>{if(turno++%4===0)mapaBase()};

// ----- 3. calidad automática y contador -----
const ajustes=$('p-ajustes'),pie=ajustes.querySelector('.pie');
function casilla(id,texto,inicial){
  const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.id=id;
  try{const v=localStorage.getItem(id);c.checked=v===null?inicial:v==='1'}catch(e){c.checked=inicial}
  l.append(document.createTextNode(texto+' '),c);ajustes.insertBefore(l,pie);
  c.onchange=()=>{try{localStorage.setItem(id,c.checked?'1':'0')}catch(e){}if(id==='autoCalidad'&&!c.checked){nivel=0;escala=1;detalle=1;calidad()}if(id==='verFps')cont.style.display=c.checked?'block':'none'};
  return c;
}
const cont=document.createElement('div');cont.id='fps';cont.style.cssText='position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:6;background:#000b;color:#4ade80;font:700 13px Barlow,system-ui;padding:3px 10px;border-radius:6px;pointer-events:none';
document.body.append(cont);
const auto=casilla('autoCalidad','Calidad automática',true),ver=casilla('verFps','Mostrar FPS y ping',false);cont.style.display=ver.checked?'block':'none';
const aviso=document.createElement('div');aviso.id='avisoGraf';aviso.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:8;background:#000c;color:#fff;font:700 15px Barlow,system-ui;padding:8px 16px;border-radius:8px;opacity:0;transition:opacity .6s;pointer-events:none';
document.body.append(aviso);
let escala=1,puesta=1,pendiente=null; // escala extra de resolución, solo para casos extremos en carrera
const calidadBase=calidad;
function aplica(){
  if(!R.setPixelRatio)return;
  calidadBase();
  // con 3 o 4 pantallas: sin sombras completas
  const menos=nJug>2;
  if(menos){if(R.shadowMap.enabled){R.shadowMap.enabled=false;sol.castShadow=false;for(const m of sombras)m.visible=true;S.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}
  puesta=escala;const rend=modoNitidez()==='rend',r=(!rend||nivel===0?1:nivel===1?.85:.7)*escala;if(r<1)R.setPixelRatio(R.getPixelRatio()*r);
  if(nivel>(rend?2:1)&&R.shadowMap.enabled){R.shadowMap.enabled=false;sol.castShadow=false;for(const m of sombras)m.visible=true;S.traverse(o=>{if(o.material)o.material.needsUpdate=true})}
  onresize();
}
window.calidad=aplica;
$('graf').onchange=()=>{nivel=0;escala=1;aplica()};
$('nitidez').onchange=()=>{try{localStorage.setItem('nitidez',modoNitidez())}catch(e){}nivel=0;escala=1;aplica()};
addEventListener('resize',()=>{R.setPixelRatio(resolucion(+$('graf').value||0)*escala);puesta=escala});
aplica();
function avisa(t){aviso.textContent=t;aviso.style.opacity=1;clearTimeout(avisa.t);avisa.t=setTimeout(()=>aviso.style.opacity=0,3500)}
// en carrera el cambio de resolución se hace justo antes de dibujar, para que no parpadee
const dibujaQuieta=window.dibuja;
window.dibuja=(p,dt,orden,rect)=>{
  if(pendiente!==null){const antesR=R.getPixelRatio();R.setPixelRatio(antesR*pendiente/puesta);escala=puesta=pendiente;pendiente=null;onresize()}
  dibujaQuieta(p,dt,orden,rect);
};
// ----- nivel de Gráficos recomendado (solo se sugiere; no cambia lo que la persona eligió) -----
// 0 Bajos, 1 Medios, 2 Altos. Primero por el equipo; después de correr mandan los FPS reales.
// Automática: si va lento baja hasta el 80% de la resolución normal de la pantalla, y al ir bien la recupera
// (tarda más en subir que en bajar, para que no ande cambiando). Devuelve la escala nueva o null
function pasoResolucion(e,f,detalle,escala,normal){
  const piso=.8*normal;
  e.lento=f<45&&detalle<=.71?e.lento+1:0;e.bien=f>57&&escala<1?e.bien+1:0;
  if(e.lento>=5&&escala>piso){e.lento=3;return Math.max(piso,Math.round((escala-.05)*100)/100)}
  if(e.bien>=10){e.bien=0;return Math.min(1,Math.round((escala+.05)*100)/100)}
  return null;
}
function recomiendaGraf(gpu,nucleos,memoria,fps,q){
  const base=/swiftshader|llvmpipe|basic render/i.test(gpu)||nucleos<=2||memoria<=2?0:/intel(?!.*\barc\b)|mali|adreno|powervr/i.test(gpu)||nucleos<=4||memoria<=4?1:2;
  return!fps?base:fps<45?Math.max(0,q-1):fps>=57?Math.max(base,q):q;
}
let equipo=1;
try{const gl=R.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');
  equipo=recomiendaGraf(String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER)),navigator.hardwareConcurrency||4,navigator.deviceMemory||8)}catch(e){}
function marcaGraf(q){for(const o of $('graf').options){o.dataset.n=o.dataset.n||o.textContent;o.textContent=o.dataset.n+(+o.value===q?' (recomendado para tu equipo)':'')}}
// shortcut: se guarda solo la última carrera (con 1 a 4 pantallas), guardar una por número de jugadores si la sugerencia salta mucho
try{const v=localStorage.getItem('recGraf');marcaGraf(v===null?equipo:+v)}catch(e){marcaGraf(equipo)}
let antes=0,n=0,suma=0,enCarrera=[],enMenu=[],muyLento=0,ritmo={lento:0,bien:0},probado=false,faseAntes=fase;
function mide(t){
  requestAnimationFrame(mide);
  const d=t-antes;antes=t;if(d<=0||d>500||document.hidden)return;
  // al terminar de correr (o al volver al menú) se decide la calidad de la siguiente
  if(fase!==faseAntes){
    const corria=faseAntes==='carrera';faseAntes=fase;
    if(fase==='intro'||fase==='luces')enCarrera=[]; // cada carrera se mide por separado
    if(corria&&(fase==='fin'||fase==='menu')&&enCarrera.length>5){
      const media=enCarrera.reduce((x,y)=>x+y,0)/enCarrera.length,nuevo=media<45?Math.min(3,nivel+1):media>57?Math.max(0,nivel-1):nivel;
      enCarrera=[];
      const rec=recomiendaGraf('',8,8,nivel?Math.min(media,44):media,+$('graf').value||0);
      // con FPS de sobra no se baja de lo que sugiere el equipo
      const fin=media>=57&&!nivel?Math.max(rec,equipo):rec;marcaGraf(fin);try{localStorage.setItem('recGraf',fin)}catch(e){}
      if(auto.checked&&(nuevo!==nivel||escala<1)){const sube=nuevo<nivel;nivel=nuevo;escala=1;aplica();avisa(sube?'Gráficos mejorados para la siguiente carrera':'Gráficos ajustados para la siguiente carrera')}
    }
  }
  n++;suma+=d;if(suma<1000)return;
  const f=Math.round(1000*n/suma);n=suma=0;
  const ms=window.pingLinea&&window.pingLinea();
  cont.textContent=f+' FPS'+(ms!==null&&ms!==undefined?' · ping '+ms+' ms':'')+(window.rutaControl?' · control: '+window.rutaControl:'')+(nivel?' · ahorro '+nivel:'');
  if(fase==='carrera')enCarrera.push(window.fpsCarrera=f);
  if(!auto.checked)return;
  // prueba corta al abrir el juego, antes de la primera carrera
  if(!probado&&fase==='menu'){enMenu.push(f);if(enMenu.length===4){probado=true;const m=(enMenu[1]+enMenu[2]+enMenu[3])/3;if(m<35){marcaGraf(0);nivel=m<22?2:1;aplica();avisa('Gráficos ajustados a esta computadora')}}return}
  if(fase!=='carrera'){muyLento=ritmo.lento=ritmo.bien=0;return}
  probado=true;
  detalle=Math.max(.7,Math.min(1,detalle+(f<45?-.02:f>57?.01:0)));
  // la resolución es lo último que cambia, poco a poco
  const modo=modoNitidez(),base=resolucion(+$('graf').value||0);
  if(modo==='auto'){const x=pasoResolucion(ritmo,f,detalle,escala,Math.min(1,base)/base);if(x!==null)pendiente=x;return}
  // en Rendimiento, solo en caso extremo
  muyLento=modo==='rend'&&f<22?muyLento+1:0;
  if(muyLento>=5&&escala>.65){pendiente=Math.max(.65,Math.round((escala-.05)*100)/100);muyLento=3}
}
requestAnimationFrame(mide);

// ----- 4. elegir piloto y auto solo desde el celular; aquí queda la vista previa -----
const miAuto=$('miAuto'),selectores=miAuto.querySelector('div');selectores.style.display='none';
const figura=document.createElement('canvas');figura.width=130;figura.height=250;figura.id='miPiloto';miAuto.prepend(figura);
const texto=document.createElement('div');texto.id='miTexto';miAuto.append(texto);
const css=document.createElement('style');css.textContent='#miAuto{flex-wrap:wrap}#miAuto canvas{width:calc(50% - 5px);max-width:none;height:140px;object-fit:contain;background:#222831;border-radius:8px}#miTexto{width:100%;line-height:1.5}';document.head.append(css);
setInterval(()=>{
  if(!miAuto.getClientRects().length)return;
  // el QR solo se muestra mientras falta el celular
  const cel=conectado(0);$('conecta').classList.toggle('ok',cel);const est=$('estado');if(cel){if(est.textContent!=='Celular conectado')est.textContent='Celular conectado'}else if(est.textContent==='Celular conectado')est.textContent='Celular sin conectar';
  const p=pilotoDe(0),k=p.join();
  if(figura.dataset.k!==k&&mini){figura.dataset.k=k;const m=construirPiloto(p);mini.r.setSize(130,250,false);mini.c.aspect=130/250;mini.c.updateProjectionMatrix();mini.e.add(m);mini.c.position.set(.62,1.35,5.3);mini.c.lookAt(-.17,.9,0);mini.r.render(mini.e,mini.c);mini.e.remove(m);liberaPiloto(m);
    copiaNitida(figura,130,250);mini.r.setSize(240,130,false);mini.c.aspect=240/130;mini.c.updateProjectionMatrix()}
  const html='<b>'+PILOTOS[p[0]].n+' · '+MODELOS[mio[0]].nombre+'</b>Cambia auto y piloto en tu celular';
  if(texto.dataset.h!==html){texto.dataset.h=html;texto.innerHTML=html}
},200);
})();
