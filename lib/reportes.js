// Reportes de fallos: cualquiera envía uno; solo quien tiene CLAVE_REPORTES (variable de Render) los lee.
const crypto=require('crypto');
require('../cliente/tienda.js');
const{FALLOS}=globalThis.TIENDA;
const error=(estado,mensaje)=>({estado,cuerpo:{error:mensaje}});
const limpio=(x,n)=>String(x??'').replace(/[^\p{L}\p{N} .,:;/()_+-]/gu,'').slice(0,n);
const huella=t=>crypto.createHash('sha256').update(String(t)).digest();

async function atiende(almacen,accion,d,clave,ahora=Date.now()){
  if(accion==='reportes'){
    if(!clave||clave.length<8)return error(503,'Falta configurar CLAVE_REPORTES (8 caracteres o más)');
    if(!crypto.timingSafeEqual(huella(d&&d.clave),huella(clave)))return error(401,'Clave incorrecta');
    const hay=await almacen.leer('reportes');
    return{estado:200,cuerpo:{lista:hay?hay.valor.lista:[]}};
  }
  const tipo=d&&d.tipo;
  if(!Number.isInteger(tipo)||!FALLOS[tipo])return error(400,'Reporte no válido');
  const nuevo={cuando:new Date(ahora).toISOString(),tipo:FALLOS[tipo],pantalla:limpio(d.pantalla,10),mapa:limpio(d.mapa,40),
    jugadores:Math.max(1,Math.min(10,Math.floor(+d.jugadores)||1)),fps:Math.max(0,Math.min(999,Math.floor(+d.fps)||0)),equipo:limpio(d.equipo,160)};
  for(let i=0;i<4;i++){
    const hay=await almacen.leer('reportes'),lista=[nuevo,...(hay?hay.valor.lista:[])].slice(0,200);
    if(await almacen.escribir('reportes',{lista},hay?hay.marca:null))return{estado:200,cuerpo:{ok:true}};
  }
  return error(503,'Intenta de nuevo');
}

// página para leerlos: /reportes
const PAGINA=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Reportes · VÉRTICE X</title>
<style>body{font:15px system-ui;margin:16px}td,th{border-bottom:1px solid #ccc;padding:6px;text-align:left;vertical-align:top}input,button{font:inherit;padding:6px}</style>
<h1>Reportes de fallos</h1><form><input type="password" aria-label="Clave" placeholder="Clave" required> <button>Ver reportes</button></form><p id="m"></p><table></table>
<script>document.querySelector('form').onsubmit=async e=>{e.preventDefault();const t=document.querySelector('table'),m=document.getElementById('m');t.innerHTML='';m.textContent='Cargando…';
const r=await fetch('/api/reportes',{method:'POST',body:JSON.stringify({clave:document.querySelector('input').value})}),x=await r.json();
if(!r.ok){m.textContent=x.error;return}m.textContent=x.lista.length+' reportes';
const fila=(v,tag)=>{const f=t.insertRow();for(const c of v){const d=document.createElement(tag);d.textContent=c;f.append(d)}};
const K=['cuando','tipo','pantalla','mapa','jugadores','fps','equipo'];fila(K,'th');for(const o of x.lista)fila(K.map(k=>o[k]),'td')}</script>`;
module.exports={atiende,PAGINA};
