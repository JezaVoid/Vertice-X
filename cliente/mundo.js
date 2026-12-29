// Escena, cielo, teclado, sonido y pista elegida.
const remotos=[0,1,2,3].map(()=>({s:0,a:0,m:0,f:0,t:0})),remoto=remotos[0],keys={};let au,pideRecta=false,pideVolver=false,nivel=1;
if(ws)ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.url){window.ENLACE=d.url;if(window.pintaSala)pintaSala();$('url').textContent=d.url;$('info').textContent='';if(typeof QRCode!=='undefined'){$('qr').innerHTML='';new QRCode($('qr'),{text:d.url,width:108,height:108})}}else{Object.assign(remotos[(d.j||1)-1]||remoto,d,{t:Date.now()});$('estado').textContent='Celular conectado';$('info').textContent=''}};
onpointerdown=()=>{window.sonido&&sonido();if(fase==='intro'&&T>.4)saltaIntro()};
onkeyup=e=>{keys[e.key.toLowerCase()]=0};
onkeydown=e=>{window.sonido&&sonido();const k=e.key.toLowerCase();keys[k]=1;if(e.repeat)return;if(k==='r')pideVolver=true;if(k==='t')yo.tc=(yo.tc+1)%3;if(k==='b')yo.abs=!yo.abs;if(k==='q')pideRecta=true;if(k==='l')$('linea').value=(+$('linea').value+2)%3;if(k==='enter'){e.preventDefault();avanzar()}if(k==='n')nivel=S3.nivel=(nivel+1)%3;if('123'.includes(k)&&(fase==='menu'||fase==='intro')){yo.comp=k-1;yo.franjas.color.set(COMP[yo.comp])}};
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});document.body.prepend(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color('#bfdcee');S.fog=new THREE.Fog('#bfdcee',120,650);
const cam=new THREE.PerspectiveCamera(65,1,.1,1000);
onresize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize();
S.add(new THREE.HemisphereLight('#d6e8ff','#667a45',.86));
const SOL=new THREE.Vector3(-.55,.62,.45).normalize(),sol=new THREE.DirectionalLight('#ffe6bd',.62);
sol.position.copy(SOL).multiplyScalar(90);S.add(sol,sol.target);
Object.assign(sol.shadow.camera,{left:-44,right:44,top:44,bottom:-44,near:10,far:220});sol.shadow.bias=-.0004;sol.shadow.normalBias=.12;
// cielo con degradado, sol y nubes pintadas (la imagen la hace cielo.js)
const cielo=new THREE.Mesh(new THREE.SphereGeometry(800,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{sol:{value:SOL},t:{value:0},bajo:{value:new THREE.Color(.749,.863,.933)},alto:{value:new THREE.Color(.18,.47,.82)},nube:{value:.5},capa:{value:null},otra:{value:null},cubre:{value:0},velo:{value:1},nubeC:{value:new THREE.Color(1,1,1)}},
vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform vec3 sol;uniform float t;uniform vec3 bajo;uniform vec3 alto;uniform float nube;uniform sampler2D capa;uniform sampler2D otra;uniform float cubre;uniform float velo;uniform vec3 nubeC;varying vec3 d;
void main(){vec3 v=normalize(d);float y=max(v.y,0.);
vec3 c=mix(bajo,alto,pow(y,.55));
float alt=asin(clamp(v.y,0.,1.))/.7854; // la imagen llega hasta 45 grados de altura
vec2 p=vec2(atan(v.z,v.x)/3.14159+fract(t*.0008),alt);
vec4 m=texture2D(capa,p);vec4 m2=texture2D(otra,p+vec2(.13,0.));m=mix(m,m2,m2.a*cubre*(1.-m.a*.5));
c=mix(c,m.rgb*nubeC,m.a*velo*clamp((.8-nube)*2.,.55,1.)*step(alt,1.)*smoothstep(0.,.01,v.y));
float s=max(dot(v,sol),0.);c+=vec3(1.,.85,.55)*(pow(s,900.)*1.2+pow(s,12.)*.18);
gl_FragColor=vec4(c,1.);}`}));
cielo.frustumCulled=false;cielo.renderOrder=-1;S.add(cielo);
const mat=c=>new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide});
const malla=(g,m,x,y,z,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const box=(w,h,d,c,x,y,z,p)=>malla(new THREE.BoxGeometry(w,h,d),c.isMaterial?c:mat(c),x,y,z,p);
const suelo=box(7000,1,7000,'#5c9a3c',0,-.6,0,S);
// la pista 0 es el circuito de práctica: solo la carga el tutorial
let pista=1;try{pista=sessionStorage.getItem('tutorial')?0:+localStorage.getItem('pista')||1}catch(e){}
$('pista').value=pista;$('pista').onchange=()=>{try{sessionStorage.setItem('menu','1')}catch(e){}try{localStorage.setItem('pista',$('pista').value);location.reload()}catch(e){}};
// la carrera (sin gráficos) y sus datos de pista
const S3=crearCarrera({THREE,pista,parrilla:[1,2,0,3,4,5,6,7],
  pilotos:[{humano:true},...ESTILOS.slice(1).map((estilo,n)=>({estilo,carril:n%2?3:-3}))]});
const{pts,N,paso,dir,lado,off,lat,lin,rumbo,vc,ref,META,prog,relieve,puente,altura}=S3;
// altura del suelo de la pista bajo un punto
const sube=a=>altura(a.p.x,a.p.z,a.i);

if(window.PENDIENTES&&ws)PENDIENTES.splice(0).forEach(ws.onmessage);
