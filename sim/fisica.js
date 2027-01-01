// Física de un auto: movimiento, barreras, choques y daño. No dibuja nada.
// Lo que la pantalla o el sonido deban saber sale como eventos.
(function(g){
// velocidad punta extra del último lugar (6 %); en medio es proporcional al puesto
const VENTAJA=.06;
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const agarreDe=a=>(17+28*Math.min(a.v/92,1)**2)*COMP[a.comp]*(1-.3*a.desg)*(1-.35*a.dano)*(a.recta?.75:1);

// círculos de choque: las cuatro llantas, la carrocería y las puntas del alerón delantero
const HIT=[[-1.15,-1.3,.46],[-1.15,1.8,.46],[1.15,-1.3,.46],[1.15,1.8,.46],[0,2.4,.4],[0,1.4,.55],[0,0,.85],[0,-1.5,.75],[-.8,2.45,.3],[.8,2.45,.3],
  // costados entre las llantas: llegan a 1.2 de medio ancho, igual para todos los autos
  ...[-.45,.25,.95].flatMap(z=>[[-.7,z,.5],[.7,z,.5]])];
// sin crear listas nuevas en cada paso (la basura de memoria causa tirones): chocar reutiliza siempre las mismas dos
const lista=()=>HIT.map(()=>[0,0,0,0]),PA=lista(),PB=lista(),TRAMOS=[1.7,0,-1.5],COMP=[1.08,1,.93];
function puntosChoque(a,o=lista()){
  const s=Math.sin(a.h),c=Math.cos(a.h);
  for(let i=0;i<HIT.length;i++){const lx=HIT[i][0],lz=HIT[i][1],q=o[i];q[0]=a.p.x+c*lx+s*lz;q[1]=a.p.z-s*lx+c*lz;q[2]=HIT[i][2];q[3]=lz}
  return o;
}

// los choques se sienten (rebote, sonido, vibración) pero no dañan el auto
function golpear(S,a,d,f,x,z,muro){
  if(f>7&&a)a.golpes=(a.golpes||0)+1;
  if(a&&f>3)a.derT=a.turbo=0;
  S.eventos.push({tipo:'golpe',a,f,x,z,muro:!!muro});
}

// DRS: impulso corto y luego espera; empuje en m/s²
const DRS={dura:2.5,espera:7.5,empuje:1.5};
// turbo de derrape: derrapar en curva y soltar da un empujón; chocar o salirse lo pierde
const TURBO={carga:.5,dura:1.2,empuje:6};
function mover(S,a,c,dt){
  const{pts,N,paso,dir,vc,ref}=S;
  let cerca=1e9;{const de=a.i;for(let k=-30;k<=30;k++){const j=(de+k+N)%N,d=pts[j].distanceToSquared(a.p);if(d<cerca){cerca=d;a.i=j}}}
  if(cerca>900)pts.forEach((p,j)=>{const d=p.distanceToSquared(a.p);if(d<cerca){cerca=d;a.i=j}});
  const dist=Math.sqrt(cerca),fuera=dist>10.94,piano=dist>8.84&&!fuera;
  const zona=(S.zonas||(S.zonas=pts.map((p,i)=>dir(i).angleTo(dir((i+25)%N))<.12)))[a.i];if(!zona||c.f>.1||S.sinDRS)a.recta=false;
  if(a.drsE>0){a.drsE-=dt;a.recta=false}
  if(a.recta){a.drsT=(a.drsT||0)+dt;if(a.drsT>=DRS.dura)a.recta=false}
  if(!a.recta&&a.drsT){a.drsT=0;a.drsE=DRS.espera}
  if(a.turbo>0)a.turbo-=dt;
  const fX=Math.sin(a.h),fZ=Math.cos(a.h);let u=a.vx*fX+a.vz*fZ,w=a.vx*fZ-a.vz*fX;
  // con potencia ×ventaja y resistencia ÷ventaja², la velocidad punta sube justo en esa proporción
  const ventaja=1+VENTAJA*(a.impulso||0),pot=740*(1-.35*a.dano)*ventaja;
  const derrape=c.f>.5&&Math.abs(c.s)>.6&&u>25&&u<65;
  if(fuera)a.derT=0;
  else if(derrape){if(!zona)a.derT=(a.derT||0)+dt}
  else{if(a.derT>=TURBO.carga)a.turbo=TURBO.dura;a.derT=0}
  const agarre=agarreDe(a)*1.12*(fuera?.45:piano?.85:1)*(S.lluvia?.74:1),bloqueo=!a.abs&&c.f>.8&&u>20;
  const patina=c.a>.5&&Math.abs(c.s)>.5&&u>5&&u<42?(2-a.tc)/2:0;
  // pedal por altura: cada posición tiene su velocidad tope (a fondo, sin límite)
  const tope=c.porAltura&&c.a>0&&c.a<.98?(12+80*c.a)*(1+.1*(a.reb||0))*(a.recta||a.turbo>0?1.1:1)*ventaja:Infinity;
  const gas=tope===Infinity?c.a:Math.max(0,Math.min(1,(tope-u)/8)),retiene=Math.min(9,Math.max(0,u-tope)*.6);
  u+=(gas*Math.min(12,pot/Math.max(u,1))+(a.recta?DRS.empuje*c.a:0)+(a.turbo>0?TURBO.empuje*c.a:0)-retiene-Math.min(c.f*(S.lluvia?.75:1)*(25+25*u/92)*(bloqueo?.7:1)*(1-.2*a.dano),u/Math.max(dt,.001))-(u>0?.5+(1-c.a)*1.5:0)-u*Math.abs(u)*((a.recta?.00072:.0009)+a.dano*.0005)*(1-.3*(a.reb||0))/(ventaja*ventaja)-(fuera?u*.8:0)-Math.abs(c.s)*u*u*.0012)*dt;
  // las subidas quitan velocidad y las bajadas la dan
  if(u>3&&S.altura){const e=S.altura(a.p.x+fX*3,a.p.z+fZ*3,a.i+1)-S.altura(a.p.x,a.p.z,a.i);u-=Math.max(-.14,Math.min(.14,e/3))*6*dt}
  u=Math.max(0,u);
  let tasa=Math.min(2.2*Math.min(u/10,1),agarre*1.15/Math.max(u,1));if(bloqueo)tasa*=.25;
  a.h-=c.s*(tasa+patina*1.3+(derrape?.35:0))*dt;
  a.vx=fX*u+fZ*w;a.vz=fZ*u-fX*w;
  const x=Math.sin(a.h),z=Math.cos(a.h);u=a.vx*x+a.vz*z;w=a.vx*z-a.vz*x;
  w-=Math.sign(w)*Math.min(Math.abs(w),agarre*(1-.6*patina)*(derrape?.45:1)*dt);
  if(!c.s&&u>10)a.h+=Math.atan2(w,u)*Math.min(1,dt*3);
  a.vx=x*u+z*w;a.vz=z*u-x*w;a.v=Math.hypot(a.vx,a.vz);
  a.h+=a.giro*dt;a.giro*=Math.exp(-3*dt);a.h-=a.rueda*.12*Math.min(a.v/40,1)*dt;
  for(const d of TRAMOS){const x=a.p.x+Math.sin(a.h)*d,z=a.p.z+Math.cos(a.h)*d;let b=a.i,m=1e9;
    for(let k=-6;k<=6;k++){const j=(a.i+k+N)%N,q=(x-pts[j].x)**2+(z-pts[j].z)**2;if(q<m){m=q;b=j}}
    const l=Math.sqrt(m);if(l<=11.9)continue;
    const nx=(x-pts[b].x)/l,nz=(z-pts[b].z)/l,choque=a.vx*nx+a.vz*nz,blanda=vc[b]<45;
    a.p.x-=nx*(l-11.9);a.p.z-=nz*(l-11.9);if(choque<=0)continue;
    const jx=-nx*choque*(blanda?1.1:1.35),jz=-nz*choque*(blanda?1.1:1.35),roce=1-Math.min(blanda?.6:.4,choque*(blanda?.03:.014));
    a.vx=(a.vx+jx)*roce;a.vz=(a.vz+jz)*roce;a.giro+=d*(jx*Math.cos(a.h)-jz*Math.sin(a.h))*.04;
    golpear(S,a,d,choque*(blanda?.5:1),x+nx,z+nz,true)}
  if(S.muro)pegaPilas(S,a);
  a.parado=c.a>0&&a.v<4?(a.parado||0)+dt:0;
  if(a.parado>2.5){a.parado=0;recolocar(S,a)}
  const derrapa=a.v>10&&(Math.abs(w)>3||derrape||bloqueo||patina>0);
  a.p.x+=a.vx*dt;a.p.z+=a.vz*dt;
  a.ult={s:c.s,f:c.f,bloqueo,derrapa,fuera,piano,zona};
}

function recolocar(S,a){a.p.copy(S.pts[a.i]);const d=S.dir(a.i);a.h=Math.atan2(d.x,d.z);a.vx=a.vz=a.v=a.derT=a.turbo=0}

// pilas de llantas: barrera blanda que frena al auto por su costado, no solo por su línea central
const CARA=12.13; // del centro de la pista a la cara de las pilas
function pegaPilas(S,a){
  const{pts,lat,muro,N}=S,i=a.i;
  let cerca=0;for(let k=-2;k<=2&&!cerca;k++)cerca=muro[(i+k+N)%N];
  // lejos de las pilas no se calcula nada: ningún círculo se aleja más de 3.2 del centro del auto
  if(!cerca||Math.abs((a.p.x-pts[i].x)*lat[i].x+(a.p.z-pts[i].z)*lat[i].z)<CARA-3.2)return;
  let hondo=0,nx,nz,d,x,z;
  for(const q of puntosChoque(a,PA)){
    let j=i,m=1e9;for(let k=-3;k<=3;k++){const n=(i+k+N)%N,t=(q[0]-pts[n].x)**2+(q[1]-pts[n].z)**2;if(t<m){m=t;j=n}}
    const s=muro[j];if(!s)continue;
    const e=((q[0]-pts[j].x)*lat[j].x+(q[1]-pts[j].z)*lat[j].z)*s+q[2]-CARA;
    if(e>hondo){hondo=e;nx=lat[j].x*s;nz=lat[j].z*s;d=q[3];x=q[0];z=q[1]}}
  if(!hondo)return;
  a.p.x-=nx*hondo;a.p.z-=nz*hondo;
  const f=a.vx*nx+a.vz*nz;if(f<=0)return;
  const jx=-nx*f*1.1,jz=-nz*f*1.1,roce=1-Math.min(.6,f*.03);
  a.vx=(a.vx+jx)*roce;a.vz=(a.vz+jz)*roce;a.giro+=d*(jx*Math.cos(a.h)-jz*Math.sin(a.h))*.04;
  golpear(S,a,d,f*.5,x,z,true);
}

// choques entre autos
// solo: en línea, cada computadora resuelve al instante nada más su auto; golpes y daño los sigue mandando el servidor
function chocar(S,solo){
  const autos=S.autos;
  for(let vez=0;vez<3;vez++)for(let n=0;n<autos.length;n++)for(let m=n+1;m<autos.length;m++){
    const a=autos[n],b=autos[m];if(a.ausente||b.ausente||(solo&&a!==solo&&b!==solo)||a.p.distanceToSquared(b.p)>49)continue;
    if(S.puente&&Math.abs(S.puente(a.i)-S.puente(b.i))>3)continue; // uno pasa por el puente y otro por debajo
    let hondo=0,nx,nz,da,db,x,z;const B=puntosChoque(b,PB);
    for(const A of puntosChoque(a,PA))for(const C of B){
      const dx=A[0]-C[0],dz=A[1]-C[1],l=Math.sqrt(dx*dx+dz*dz)||.01,h=A[2]+C[2]-l;
      if(h>hondo){hondo=h;nx=dx/l;nz=dz/l;da=A[3];db=C[3];x=A[0]-dx/2;z=A[1]-dz/2}}
    if(!hondo)continue;
    const A_=!solo||a===solo,B_=!solo||b===solo;
    if(A_){a.p.x+=nx*hondo/2;a.p.z+=nz*hondo/2}if(B_){b.p.x-=nx*hondo/2;b.p.z-=nz*hondo/2}
    const f=-((a.vx-b.vx)*nx+(a.vz-b.vz)*nz);if(f<=0)continue;
    const J=f*.65,jx=nx*J,jz=nz*J;
    if(A_){a.vx+=jx;a.vz+=jz;a.giro+=da*(jx*Math.cos(a.h)-jz*Math.sin(a.h))*.05}
    if(B_){b.vx-=jx;b.vz-=jz;b.giro-=db*(jx*Math.cos(b.h)-jz*Math.sin(b.h))*.05}
    if(!solo){golpear(S,a,da,f,x,z);golpear(S,b,db,f,x,z)}
  }
}
Object.assign(g,{wrap,agarreDe,puntosChoque,mover,recolocar,chocar});
})(typeof module!=='undefined'?module.exports:window);
