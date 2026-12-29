// Selector de circuitos con un mundo de caricatura que gira hasta el país de cada pista.
(function(){
const S_=window.SELECTOR;if(!S_)return;
const{caja,TODAS,tarjetas}=S_;
const css=document.createElement('style');css.textContent=`
#circuitos header{margin-bottom:8px}
#mundoZona{flex:1;min-height:230px;display:grid;grid-template-columns:minmax(0,1fr) minmax(220px,320px);gap:14px}
#mundoZona canvas.globo{width:100%;height:100%;min-height:0;display:block}
#mundoZona .lienzo{position:relative;min-height:0;background:#0a1020;border-radius:12px;overflow:hidden}
#mundoZona .lienzo canvas{position:absolute;inset:0}
#datosPista{background:#1a2438;border-radius:12px;padding:14px;line-height:1.55;font-size:15px;overflow:auto;color:#fff}
#datosPista h3{margin:0 0 2px;font:italic 800 26px 'Exo 2',Impact,sans-serif}#datosPista canvas{width:130px;height:130px;display:block;margin:4px auto;background:#0f1726;border-radius:8px}
#datosPista b{color:#ffd60a}#datosPista canvas{float:right;width:84px!important;height:84px!important;margin:4px 0 4px 8px!important}
#circuitos header button{font-size:14px!important;padding:4px 10px!important}
#rejilla{display:flex!important;flex:none;gap:10px;overflow-x:auto;padding:12px 4px 6px}
#rejilla .circuito{flex:0 0 170px}#rejilla .circuito canvas,#rejilla .circuito .t span,#rejilla .circuito .t em{display:none}
#rejilla .circuito div.t{padding:6px 8px;line-height:1.3;font-size:0!important}#rejilla .circuito b{font-size:13px}#rejilla .circuito br{display:none}
@media (max-width:700px){#mundoZona{grid-template-columns:1fr;grid-template-rows:220px auto}}`;
document.head.append(css);
const zona=document.createElement('div');zona.id='mundoZona';
zona.innerHTML='<div class="lienzo"><canvas class="globo" aria-label="Mundo con la ubicación de cada circuito"></canvas></div><div id="datosPista" aria-live="polite"></div>';
caja.querySelector('#rejilla').before(zona);
const panel=zona.querySelector('#datosPista');

// costas reales (cliente/tierras.js) más la isla Vértice, que es inventada
const TIERRAS=[...(window.TIERRAS_REALES||[]),[[[-142,-22],[-136,-15],[-122,-14],[-112,-21],[-115,-33],[-127,-36],[-138,-31]]]];
// desiertos, selvas y montañas en su sitio aproximado: [longitud, latitud, ancho, alto]
const DESIERTOS=[[12,23,28,10],[45,23,14,11],[62,32,14,8],[95,42,22,7],[-111,32,10,8],[134,-25,18,10],[20,-23,9,8],[-69,-23,4,9],[72,27,6,5]];
const SELVAS=[[-63,-5,18,11],[20,0,14,8],[110,0,20,8],[-88,15,8,6],[95,20,10,7]];
const MONTES=[[-70,-18,3,20],[-73,-40,2,13],[-115,45,5,17],[-106,32,4,12],[10,46,7,2.5],[44,42,6,2],[84,31,18,6],[60,58,2,14],[14,63,3,8],[-5,32,8,2.5],[38,8,5,8],[138,36,2.5,4]];
// pinta el mapa una sola vez en un lienzo que envuelve la esfera
function mapa(){
  const W=2048,H=1024,X=l=>(l+180)/360*W,Y=a=>(90-a)/180*H,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  let sem=7;const azar=()=>(sem=sem*16807%2147483647)/2147483647;
  const traza=()=>{g.beginPath();for(const p of TIERRAS)for(const q of p){q.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.closePath()}};
  const mancha=(lon,lat,rx,ry,color,a=1)=>{g.save();g.translate(X(lon),Y(lat));g.scale(rx*W/360,ry*H/180);const d=g.createRadialGradient(0,0,0,0,0,1);d.addColorStop(0,color);d.addColorStop(.55,color);d.addColorStop(1,color+'00');g.globalAlpha=a;g.fillStyle=d;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()};
  g.fillStyle='#1d6fc4';g.fillRect(0,0,W,H);g.lineJoin='round';
  for(const[w,col]of [[26,'#2a86d4'],[12,'#56b6e0']]){traza();g.lineWidth=w;g.strokeStyle=col;g.stroke()} // agua clara junto a la costa
  traza();g.fillStyle='#63b350';g.fill('evenodd');
  g.save();traza();g.clip('evenodd');
  mancha(30,58,200,9,'#3f8f4a',.9);mancha(-100,55,75,10,'#3f8f4a',.9);
  for(const[a,b,x,y]of SELVAS)mancha(a,b,x*1.2,y*1.2,'#2f8a43');
  for(const[a,b,x,y]of DESIERTOS)mancha(a,b,x*1.25,y*1.25,'#e8c877');
  const tri=(color,...p)=>{g.fillStyle=color;g.beginPath();g.moveTo(...p[0]);g.lineTo(...p[1]);g.lineTo(...p[2]);g.fill()};
  for(const[a,b,x,y]of MONTES){mancha(a,b,x*1.3,y*1.3,'#a98a62',.85);
    for(let i=0;i<x*y*.9;i++){const px=X(a+(azar()-.5)*x*1.7),py=Y(b+(azar()-.5)*y*1.7),s=4+azar()*5;
      tri('#7d654a',[px,py-s],[px+s,py+s*.7],[px-s,py+s*.7]);tri('#f6f4ee',[px,py-s],[px+s*.45,py-s*.25],[px-s*.45,py-s*.25])}}
  for(const[a,b,x,y,o]of [[-42,73,22,13],[0,-90,400,27],[0,88,400,14],[100,72,90,6,.75],[-95,74,50,8,.8]])mancha(a,b,x,y,'#f4f8fc',o);
  for(let i=0;i<9000;i++){g.fillStyle=azar()<.5?'#ffffff10':'#00000012';g.beginPath();g.arc(azar()*W,azar()*H,1.5+azar()*4,0,7);g.fill()}
  g.restore();traza();g.lineWidth=2;g.strokeStyle='#f3e2a6';g.stroke(); // playa
  return c;
}
// coloca el mapa sobre la esfera, sin costura en el meridiano 180
function envuelve(geo){
  const g=geo.index?geo.toNonIndexed():geo,p=g.attributes.position,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i+=3){const u=[0,1,2].map(k=>Math.atan2(p.getX(i+k),p.getZ(i+k))/(2*Math.PI)+.5);
    if(Math.max(...u)-Math.min(...u)>.5)u.forEach((v,k)=>{if(v<.5)u[k]=v+1});
    for(let k=0;k<3;k++){const y=p.getY(i+k)/Math.hypot(p.getX(i+k),p.getY(i+k),p.getZ(i+k));uv[(i+k)*2]=u[k];uv[(i+k)*2+1]=Math.asin(Math.max(-1,Math.min(1,y)))/Math.PI+.5}}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g;
}
function dentro(x,y,p){let si=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)si=!si}return si}
const enTierra=(x,y)=>TIERRAS.some(p=>dentro(x,y,p[0]));
console.assert(!window.TIERRAS_REALES||(enTierra(12.5,42)&&enTierra(138,36)&&!enTierra(-30,30)),'el mapa tiene Italia y Japón en tierra y el Atlántico en agua');
// dos o más sitios por país, separados para que los marcadores no se encimen
const SITIOS={Italia:[[9.3,45.3],[15.6,39.8]],'Reino Unido':[[-1,51.6],[-3.6,56.5]],Alemania:[[6.5,50.6],[11.8,48.6]],Francia:[[.2,47.8],[5.6,43.6]],'Japón':[[137,35.2],[142,43.4]],
  'México':[[-111,29.5],[-104,21]],Brasil:[[-43,-23]],Austria:[[16,47.2]],Noruega:[[7,61]],Singapur:[[103.8,1.35]],Egipto:[[31,29.8]],
  'Vértice':[[-126,-24],[-135,-19],[-118,-19],[-133,-29],[-119,-30]]};
const usados={},lugar=TODAS.map(c=>{const l=SITIOS[c.pais]||[[0,0]],n=usados[c.pais]=(usados[c.pais]||0)+1;return l[(n-1)%l.length]});
const punto=([lon,lat],r)=>{const a=lat*Math.PI/180,o=lon*Math.PI/180;return new THREE.Vector3(Math.cos(a)*Math.sin(o)*r,Math.sin(a)*r,Math.cos(a)*Math.cos(o)*r)};

let r=null,escena,cam,globo,pines=[],aro,cuadro=0,destino=[0,20],vista=[0,20],elegido=0;
function armar(){
  try{r=new THREE.WebGLRenderer({canvas:zona.querySelector('canvas'),antialias:true,alpha:true})}catch(e){return false}
  r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  escena=new THREE.Scene();cam=new THREE.PerspectiveCamera(34,1,.1,20);globo=new THREE.Group();escena.add(globo);
  const tex=new THREE.CanvasTexture(mapa());tex.wrapS=THREE.RepeatWrapping;tex.anisotropy=8;
  globo.add(new THREE.Mesh(envuelve(new THREE.IcosahedronGeometry(1,40)),new THREE.MeshLambertMaterial({map:tex})));
  escena.add(new THREE.HemisphereLight('#e6f1ff','#3a4a68',.85));const sol=new THREE.DirectionalLight('#fff6e0',.65);sol.position.set(-2,2,3);escena.add(sol);
  // nubes de pocas caras, lejos de los circuitos
  const nube=new THREE.IcosahedronGeometry(1,1),algodon=new THREE.MeshLambertMaterial({color:'#ffffff',transparent:true,opacity:.93});
  for(const[lon,lat]of [[-32,44],[-18,12],[47,18],[30,66],[-45,62],[66,47],[-12,28],[25,-12],[170,20],[-165,45],[-95,8],[90,-20],[-60,-45],[-160,-10]]){
    const n=new THREE.Group();for(let i=0;i<5;i++){const e=new THREE.Mesh(nube,algodon),t=.02+((i*7+lat+360)%5)*.0045;e.scale.set(t,t*.8,t*.6);e.position.set((i-2)*.027,(i%2)*.012,0);n.add(e)}
    n.position.copy(punto([lon,lat],1.09));n.lookAt(punto([lon,lat],3));globo.add(n)}
  // atmósfera y estrellas
  escena.add(new THREE.Mesh(new THREE.SphereGeometry(1.14,64,48),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,depthWrite:false,uniforms:{c:{value:new THREE.Color('#6fc3ff')}},
    vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 c;varying vec3 n;void main(){float a=pow(clamp(-n.z*2.1,0.,1.),2.2);gl_FragColor=vec4(c,a*.85);}'})));
  const cielo=[];for(let i=0;i<320;i++)cielo.push(((i*7919)%997/997-.5)*12,((i*104729)%991/991-.5)*6,-3);
  const estrellas=new THREE.BufferGeometry();estrellas.setAttribute('position',new THREE.Float32BufferAttribute(cielo,3));
  escena.add(new THREE.Points(estrellas,new THREE.PointsMaterial({color:'#cfe0ff',size:1.6,sizeAttenuation:false})));
  const bola=new THREE.SphereGeometry(.011,10,8),blanco=new THREE.MeshBasicMaterial({color:'#ffffff'}),rojo=new THREE.MeshBasicMaterial({color:'#ff2a1f'});
  pines=lugar.map(l=>{const m=new THREE.Mesh(bola,blanco);m.position.copy(punto(l,1.012));m.userData={blanco,rojo};m.visible=!!lugar.indexOf(l);globo.add(m);return m});
  aro=new THREE.Mesh(new THREE.RingGeometry(.026,.034,32),new THREE.MeshBasicMaterial({color:'#ffd60a',side:THREE.DoubleSide,transparent:true}));globo.add(aro);
  return true;
}
const corto=(a,b)=>((b-a+540)%360)-180;
let antes=0;
function anima(t){
  cuadro=requestAnimationFrame(anima);
  if(caja.style.display!=='flex'){cancelAnimationFrame(cuadro);cuadro=0;return}
  if(t-antes<31)return; // 30 cuadros por segundo bastan
  const dt=Math.min(.1,(t-antes)/1000||.016);antes=t;const k=1-Math.pow(.02,dt);
  vista[0]+=corto(vista[0],destino[0])*k;vista[1]+=(destino[1]-vista[1])*k;
  globo.rotation.set(vista[1]*Math.PI/180,-vista[0]*Math.PI/180,0);
  const c=r.domElement,w=c.parentElement.clientWidth,h=c.parentElement.clientHeight;if(!w||!h)return;
  if(c.width!==Math.round(w*r.getPixelRatio())||c.height!==Math.round(h*r.getPixelRatio())){r.setSize(w,h,false);c.style.width=w+'px';c.style.height=h+'px';cam.aspect=w/h;cam.updateProjectionMatrix()}
  // se acerca cuando ya casi llegó; de lejos se ve el viaje
  const falta=Math.hypot(corto(vista[0],destino[0]),destino[1]-vista[1]),d=1.9+Math.min(1.5,falta/50);
  cam.position.z+=(d-cam.position.z)*Math.min(1,k*1.5);
  const pulso=1+.25*Math.sin(t/220);aro.scale.setScalar(pulso);aro.material.opacity=.95-.3*(pulso-1);
  r.render(escena,cam);
}
const km={};
const largo=i=>km[i]||(km[i]=(()=>{const p=crearPista(THREE,i).pts;let s=0;p.forEach((q,n)=>s+=q.distanceTo(p[(n+1)%p.length]));return(s/1000).toFixed(1)})());
function marca(i){
  elegido=i;destino=lugar[i].slice();
  pines.forEach((m,n)=>{m.material=n===i?m.userData.rojo:m.userData.blanco;m.scale.setScalar(n===i?2:1)});
  if(aro){aro.position.copy(punto(lugar[i],1.02));aro.lookAt(punto(lugar[i],2));
    // lookAt trabaja en coordenadas del mundo: se deshace el giro del globo
    aro.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),punto(lugar[i],1))}
  const c=TODAS[i],cat=MODELOS[autos[0].modelo].cat;let marcaT='sin marca';
  try{const rec=JSON.parse(localStorage.getItem('rec_'+i+'_'+cat)),t=rec?rec.t:+localStorage.getItem('record2'+i);if(t)marcaT=fmt(t)}catch(e){}
  const v=$('vueltas'),vt=v.options[v.selectedIndex].text;
  panel.innerHTML='<canvas width="148" height="148" aria-label="Forma de la pista"></canvas><h3></h3><div></div><div></div>';
  const[lienzo,h,pais,info]=panel.children;
  h.textContent=c.nombre;pais.textContent=(c.pais==='Vértice'?'Isla Vértice (inventada)':c.pais)+' · dificultad '+'●'.repeat(c.dificultad)+'○'.repeat(5-c.dificultad);
  const origen=tarjetas[i].querySelector('canvas');lienzo.getContext('2d').drawImage(origen,0,0);
  info.innerHTML='Longitud: <b>'+largo(i)+' km</b><br>Vueltas: <b>'+vt.replace(/ vueltas?/,'')+'</b><br>Mejor vuelta: <b>'+marcaT+'</b><br>'+c.estilo+'. '+c.texto;
  if(tarjetas[i].scrollIntoView)tarjetas[i].scrollIntoView({block:'nearest',inline:'center'});
}
window.alMarcar=i=>marca(i);
window.alAbrirCircuitos=i=>{if(!r&&!armar())zona.querySelector('.lienzo').style.display='none';marca(i);if(r){vista=destino.slice();cam.position.z=2.6;if(!cuadro)cuadro=requestAnimationFrame(anima)}};
window.GLOBO={lugar,estado:()=>({destino,vista,elegido,abierto:!!cuadro})};
})();
