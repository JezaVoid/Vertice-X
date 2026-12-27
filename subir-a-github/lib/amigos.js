// Amigos: solicitudes, lista, bloqueos y marcador. Todo lo decide el servidor.
const crypto=require('crypto');
const{nivelDe,RANGOS}=require('./rangos.js');
const TOPE=100,LETRAS='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const k=a=>String(a).toLowerCase();
const cuentaDe=a=>'u_'+Buffer.from(k(a)).toString('base64url');

// shortcut: todo en un solo dato con copia en memoria (un solo servidor, miles de jugadores); con más, una clave por jugador
function creaAmigos(almacen,rangos){
  let copia=null;
  async function lee(){
    if(!copia){const h=await almacen.leer('am');copia={v:h?h.valor:{},marca:h?h.marca:null}}
    return copia;
  }
  let fila=Promise.resolve(); // los cambios van de uno en uno
  function cambia(hacer){
    const turno=fila.then(async()=>{
      for(let n=0;n<4;n++){
        const c=await lee(),v=structuredClone(c.v),r=await hacer(v);
        if(await almacen.escribir('am',v,c.marca)){copia=null;return r}
        copia=null;
      }
      throw new Error('No se pudieron guardar los amigos');
    });
    fila=turno.catch(()=>{});return turno;
  }
  const hay=(v,a)=>Object.hasOwn(v,k(a))?v[k(a)]:null;
  function ficha(v,a){
    let f=hay(v,a);if(f)return f;
    let codigo;do codigo=Array.from(crypto.randomBytes(6),b=>LETRAS[b%LETRAS.length]).join('');while(Object.values(v).some(x=>x.codigo===codigo));
    return v[k(a)]={a,codigo,am:[],de:[],a_:[],no:[],m:{}};
  }
  const quita=(l,x)=>{const i=l.indexOf(x);if(i>=0)l.splice(i,1)};
  const separa=(x,y)=>{for(const[p,q]of[[x,y],[y,x]]){quita(p.am,k(q.a));quita(p.de,k(q.a));quita(p.a_,k(q.a));delete p.m[k(q.a)]}};
  const junta=(x,y)=>{separa(x,y);x.am.push(k(y.a));y.am.push(k(x.a))};

  // devuelve el mensaje para quien lo pidió
  async function hace(yo,op,arg){
    let nuevo=null;
    if(op==='pide'){
      const texto=String(arg).trim(),v=(await lee()).v;
      nuevo=Object.values(v).find(x=>x.codigo===texto.toUpperCase())?.a;
      if(!nuevo){const c=await almacen.leer(cuentaDe(texto));nuevo=c&&c.valor.alias}
      if(!nuevo)return'No hay ninguna cuenta con ese alias o código';
      if(k(nuevo)===k(yo))return'Ese eres tú';
    }
    return cambia(v=>{
      const x=ficha(v,yo);
      if(op==='pide'){
        const y=ficha(v,nuevo);
        if(x.am.includes(k(y.a)))return'Ya son amigos';
        if(x.no.includes(k(y.a)))return'Primero desbloquea a '+y.a;
        if(x.am.length>=TOPE||x.a_.length>=TOPE)return'Llegaste al límite de '+TOPE;
        // quien me bloqueó no se entera: se le responde igual
        if(y.no.includes(k(x.a)))return'Solicitud enviada a '+y.a;
        if(x.de.includes(k(y.a))){junta(x,y);return'Ahora son amigos'}
        if(y.am.length>=TOPE||y.de.length>=TOPE)return y.a+' no puede recibir más solicitudes';
        if(!x.a_.includes(k(y.a))){x.a_.push(k(y.a));y.de.push(k(x.a))}
        return'Solicitud enviada a '+y.a;
      }
      if(op==='desbloquea'){quita(x.no,k(arg));return''}
      const y=hay(v,arg);if(!y||y===x)return'No encontrado';
      if(op==='acepta'){
        if(!x.de.includes(k(y.a)))return'Esa solicitud ya no está';
        if(x.am.length>=TOPE||y.am.length>=TOPE)return'La lista está llena';
        junta(x,y);return'Ahora son amigos';
      }
      if(op==='rechaza'){quita(x.de,k(y.a));quita(y.a_,k(x.a));return''}
      if(op==='cancela'){quita(x.a_,k(y.a));quita(y.de,k(x.a));return''}
      if(op==='elimina'){separa(x,y);return'Eliminaste a '+y.a}
      if(op==='bloquea'){separa(x,y);if(!x.no.includes(k(y.a))&&x.no.length<TOPE)x.no.push(k(y.a));return'Bloqueaste a '+y.a}
      return'';
    });
  }
  return{
    hace,
    async ver(yo){
      let v=(await lee()).v;
      if(!hay(v,yo)){await cambia(d=>{ficha(d,yo)});v=(await lee()).v}
      const x=hay(v,yo),nombre=c=>hay(v,c)?hay(v,c).a:c;
      const amigos=[];
      for(const c of x.am){const r=await rangos.consulta(nombre(c)),m=x.m[c]||[0,0];amigos.push({alias:r.alias,rango:RANGOS[nivelDe(r.mmr)],yo:m[0],el:m[1]})}
      return{codigo:x.codigo,amigos,recibidas:x.de.map(nombre),enviadas:x.a_.map(nombre),bloqueados:x.no.map(nombre)};
    },
    async son(a,b){const x=hay((await lee()).v,a);return!!x&&x.am.includes(k(b))},
    // orden de llegada de una carrera: cada par de amigos anota quién quedó delante
    async marcador(orden){
      const v=(await lee()).v,pares=[];
      orden.forEach((a,i)=>{for(const b of orden.slice(i+1))if(hay(v,a)?.am.includes(k(b)))pares.push([a,b])});
      if(!pares.length)return;
      await cambia(d=>{for(const[g,p]of pares){const x=hay(d,g),y=hay(d,p);if(!x||!y)continue;(x.m[k(p)]||(x.m[k(p)]=[0,0]))[0]++;(y.m[k(g)]||(y.m[k(g)]=[0,0]))[1]++}});
    },
    borra:alias=>cambia(v=>{
      const c=k(alias);delete v[c];
      for(const x of Object.values(v)){for(const l of[x.am,x.de,x.a_,x.no])quita(l,c);delete x.m[c]}
    }),
  };
}
module.exports={creaAmigos,TOPE};
