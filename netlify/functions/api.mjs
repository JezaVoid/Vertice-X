import { getStore } from '@netlify/blobs';
import cuentas from '../../lib/cuentas.js';
import '../../cliente/tienda.js';

// Permiso temporal del servidor de respaldo (Cloudflare TURN). Sin las variables, no se usa.
async function turn() {
  const id = process.env.TURN_KEY_ID, clave = process.env.TURN_KEY_API_TOKEN;
  if (!id || !clave) return Response.json({ iceServers: null });
  try {
    const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${id}/credentials/generate-ice-servers`, {
      method: 'POST', headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' }, body: '{"ttl": 14400}' });
    const x = await r.json();
    // los navegadores bloquean el puerto 53
    const lista = [].concat(x.iceServers || []).map(s => ({ ...s, urls: [].concat(s.urls).filter(u => !/:53(\?|$)/.test(u)) }));
    return Response.json({ iceServers: lista.length ? lista : null });
  } catch { return Response.json({ iceServers: null }); }
}

export default async (req, context) => {
  if (context.params.accion === 'turn') return turn();
  const texto = await req.text();
  let datos = null;
  try { if (texto.length < 4000) datos = JSON.parse(texto); } catch {}
  const store = getStore({ name: 'vertice-cuentas', consistency: 'strong' });
  const almacen = {
    async leer(k) {
      const r = await store.getWithMetadata(k, { type: 'json' });
      // si el almacén no da etiqueta de versión, se guarda sin condición
      return r && { valor: r.data, marca: r.etag || 'sin' };
    },
    async escribir(k, valor, marca) {
      const r = await store.setJSON(k, valor, marca === 'sin' ? {} : marca ? { onlyIfMatch: marca } : { onlyIfNew: true });
      return r.modified;
    },
    async borrar(k) { await store.delete(k); },
  };
  const { estado, cuerpo } = await cuentas.atiende(almacen, context.params.accion, datos);
  return Response.json(cuerpo, { status: estado });
};

export const config = {
  path: '/api/:accion',
  method: 'POST',
  rateLimit: { windowSize: 60, windowLimit: 40, aggregateBy: ['ip', 'domain'] },
};
