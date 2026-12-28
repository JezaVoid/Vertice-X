// Cuentas y reto del día en Upstash Redis (por su API web), para que no se borren al reiniciar el servidor.
// Sin las dos variables devuelve null y el servidor guarda en archivo, como antes.
// Guardar solo si nadie cambió el dato entre leer y escribir: lo hace Redis de un solo golpe.
const SCRIPT=`local c=redis.call('GET',KEYS[1])
if ARGV[1]=='' then if c then return 0 end
elseif not c or cjson.decode(c).marca~=tonumber(ARGV[1]) then return 0 end
redis.call('SET',KEYS[1],ARGV[2])
return 1`;

function almacenRemoto(env,pide=fetch){
  const url=(env.UPSTASH_REDIS_REST_URL||'').trim().replace(/\/+$/,''),token=(env.UPSTASH_REDIS_REST_TOKEN||'').trim();
  if(!url||!token)return null;
  async function orden(...partes){
    const r=await pide(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(partes),signal:AbortSignal.timeout(5000)});
    const x=await r.json().catch(()=>null);
    if(!r.ok||!x||x.error)throw new Error('La base de datos respondió '+r.status+(x&&x.error?': '+x.error:''));
    return x.result;
  }
  return{
    async leer(k){const t=await orden('GET','vx:'+k);return t===null?null:JSON.parse(t)},
    async escribir(k,valor,marca){return await orden('EVAL',SCRIPT,'1','vx:'+k,marca===null?'':String(marca),JSON.stringify({valor,marca:(marca||0)+1}))===1},
    async borrar(k){await orden('DEL','vx:'+k)},
  };
}
module.exports={almacenRemoto};
