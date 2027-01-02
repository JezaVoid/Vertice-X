// Del celular solo se aceptan estos datos, ya recortados. Lo usan server.js (Wi-Fi y Tailscale) y control.js (web):
// hay una sola copia para que los dos límites no vuelvan a separarse.
globalThis.recorta=d=>{
  const num=(x,min,max)=>Math.max(min,Math.min(max,+x||0)),ent=(x,min,max)=>Math.round(num(x,min,max));
  const lista=(v,n,max)=>Array.isArray(v)?v.slice(0,n).map(x=>ent(x,0,max)):null;
  const x={s:num(d.s,-1,1),a:num(d.a,0,1),f:num(d.f,0,1),m:+!!d.m,q:+!!d.q,r:+!!d.r,ok:+!!d.ok,dv:num(d.dv,-1,1),cl:ent(d.cl,0,9999)};
  if(d.mo!==undefined)Object.assign(x,{mo:ent(d.mo,-1,99),co:ent(d.co,0,11),k:ent(d.k,0,9999),bt:ent(d.bt,0,8),ay:ent(d.ay,0,2),ce:ent(d.ce,0,2),li:ent(d.li,0,3),
    tk:/^[a-f0-9]{48}$/.test(d.tk)?d.tk:'', // sesión de la cuenta, para el competitivo
    cp:Array.isArray(d.cp)?d.cp.filter(x=>typeof x==='string'&&/^[a-z]\d{1,2}$/.test(x)).slice(0,200):[], // lo comprado
    xp:ent(d.xp,0,1e7),pt:lista(d.pt,30,30)||[], // avance del pase, solo para mostrarlo
    al:String(d.al||'').replace(/[^\p{L}\p{N} _.-]/gu,'').slice(0,12),
    sn:lista(d.sn,5,999),pil:lista(d.pil,32,120),est:lista(d.est,40,0x1000000)}); // est lleva colores libres (hasta 0xffffff+1)
  if(d.g!==undefined)Object.assign(x,{g:ent(d.g,0,1e9),gv:ent(d.gv,0,0xffffff)}); // toques en el Garaje
  return x;
};
