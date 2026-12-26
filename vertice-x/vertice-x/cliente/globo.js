// Selector de circuitos con un mundo low-poly que gira hasta el país de cada pista.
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

// continentes simplificados [longitud, latitud]; la isla Vértice es inventada
const TIERRAS=[
 [[-168,66],[-140,70],[-95,72],[-80,73],[-60,60],[-55,50],[-70,43],[-75,35],[-81,31],[-80,25],[-84,30],[-97,27],[-97,18],[-88,21],[-83,10],[-78,9],[-86,11],[-105,20],[-115,30],[-124,40],[-125,49],[-135,58],[-152,60],[-165,55]],
 [[-78,9],[-62,11],[-50,0],[-35,-6],[-39,-15],[-48,-27],[-58,-35],[-65,-42],[-68,-55],[-75,-50],[-72,-30],[-71,-18],[-81,-5],[-79,2]],
 [[-17,15],[-13,28],[-6,36],[10,37],[20,31],[32,31],[37,22],[43,11],[51,12],[40,-3],[40,-15],[35,-24],[27,-34],[18,-35],[12,-17],[9,0],[8,5],[-8,5]],
 // Europa
 [[-9,37],[-9,43],[-2,43.5],[-1,46],[-5,48],[-1,49.5],[3,51],[8,54],[8,57],[11,56],[11,54],[19,55],[30,60],[40,66],[60,69],[60,45],[41,42],[29,41],[23,40],[23,37],[19,40],[13,45.5],[10,44],[7,43.5],[3,43],[0,39],[-6,36]],
 [[7,44],[12,45.5],[14,42],[18,40],[16,38],[15,40],[11,42.5]], // Italia
 [[-5,50],[1,51],[2,53],[-2,56],[-2,58.5],[-6,58],[-5,54.5],[-3,53.5],[-5,52]], // Gran Bretaña
 [[-10,52],[-6,52],[-6,55],[-10,54]],
 [[5,59],[11,58.5],[13,56],[18,59],[22,65],[28,71],[15,69],[5,62]],
 [[26,40],[60,45],[60,69],[105,77],[180,68],[180,65],[160,60],[156,51],[143,54],[135,44],[129,35],[122,39],[122,30],[108,21],[105,9],[100,14],[98,8],[94,17],[88,22],[80,8],[72,20],[62,25],[50,29],[58,23],[52,16],[43,13],[35,28],[36,36],[27,37]],
 [[130,31],[132,34],[136,34],[140,35],[142,40],[141,45],[145,44],[140,41],[136,37],[131,34.5],[129.5,33]], // Japón
 [[114,-22],[130,-12],[137,-12],[142,-11],[153,-26],[150,-37],[140,-38],[132,-32],[115,-35]],
 [[95,5],[106,-6],[120,-9],[104,-2]],[[109,1],[118,6],[117,-3],[110,-3]],[[132,-1],[150,-6],[143,-9]],
 [[-55,60],[-42,60],[-20,70],[-25,83],[-55,82],[-68,77]],[[44,-25],[50,-15],[48,-12],[44,-17]],
 [[-142,-22],[-136,-15],[-122,-14],[-112,-21],[-115,-33],[-127,-36],[-138,-31]], // isla Vértice
 [[-180,-72],[-60,-66],[0,-70],[90,-66],[180,-72],[180,-90],[-180,-90]]];
function dentro(x,y,p){let si=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)si=!si}return si}
// dos o más sitios por país, separados para que los marcadores no se encimen
const SITIOS={Italia:[[9.3,45.3],[15.6,39.8]],'Reino Unido':[[-1,51.6],[-3.6,56.5]],Alemania:[[6.5,50.6],[11.8,48.6]],Francia:[[.2,47.8],[5.6,43.6]],'Japón':[[137,35.2],[142,43.4]],
  'Vértice':[[-126,-24],[-135,-19],[-118,-19],[-133,-29],[-119,-30]]};
const usados={},lugar=TODAS.map(c=>{const l=SITIOS[c.pais]||[[0,0]],n=usados[c.pais]=(usados[c.pais]||0)+1;return l[(n-1)%l.length]});
const punto=([lon,lat],r)=>{const a=lat*Math.PI/180,o=lon*Math.PI/180;return new THREE.Vector3(Math.cos(a)*Math.sin(o)*r,Math.sin(a)*r,Math.cos(a)*Math.cos(o)*r)};

let r=null,escena,cam,globo,pines=[],aro,cuadro=0,destino=[0,20],vista=[0,20],elegido=0;
function armar(){
  try{r=new THREE.WebGLRenderer({canvas:zona.querySelector('canvas'),antialias:true,alpha:true})}catch(e){return false}
  r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  escena=new THREE.Scene();cam=new THREE.PerspectiveCamera(34,1,.1,20);globo=new THREE.Group();escena.add(globo);
  const g=new THREE.IcosahedronGeometry(1,44),g2=g.index?g.toNonIndexed():g,p=g2.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color();
  for(let i=0;i<p.count;i+=3){
    const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
    const lat=Math.atan2(y,Math.hypot(x,z))*180/Math.PI,lon=Math.atan2(x,z)*180/Math.PI,t=TIERRAS.findIndex(q=>dentro(lon,lat,q));
    const v=((i*7919)%97)/97;
    c.set(t<0?'#1d4f91':lat<-62||(t===15)?'#eef3f8':t===17?'#e8b13a':'#4e9a4a').offsetHSL(0,0,(v-.5)*.06);
    for(let k=0;k<3;k++)col.set([c.r,c.g,c.b],(i+k)*3);
  }
  g2.setAttribute('color',new THREE.BufferAttribute(col,3));g2.computeVertexNormals();
  globo.add(new THREE.Mesh(g2,new THREE.MeshLambertMaterial({vertexColors:true})));
  escena.add(new THREE.HemisphereLight('#dfeaff','#33405c',.95));const sol=new THREE.DirectionalLight('#fff',.55);sol.position.set(-2,2,3);escena.add(sol);
  const bola=new THREE.SphereGeometry(.011,10,8),blanco=new THREE.MeshBasicMaterial({color:'#ffffff'}),rojo=new THREE.MeshBasicMaterial({color:'#ff2a1f'});
  pines=lugar.map(l=>{const m=new THREE.Mesh(bola,blanco);m.position.copy(punto(l,1.012));m.userData={blanco,rojo};globo.add(m);return m});
  aro=new THREE.Mesh(new THREE.RingGeometry(.026,.034,32),new THREE.MeshBasicMaterial({color:'#ffd60a',side:THREE.DoubleSide,transparent:true}));globo.add(aro);
  return true;
}
const corto=(a,b)=>((b-a+540)%360)-180;
let antes=0;
function anima(t){
  cuadro=requestAnimationFrame(anima);
  if(caja.style.display!=='flex'){cancelAnimationFrame(cuadro);cuadro=0;return}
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
