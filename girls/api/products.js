import { put, list, del } from '@vercel/blob';
import { isOwner, json, deny } from './_lib.js';
import { assignCodes } from './_codes.js';

const PREFIX = 'data/catalogo-';
const KEEP = 6; // versiones anteriores que se conservan como respaldo

async function versions() {
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix: PREFIX, cursor, limit: 100 });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
}

// GET /api/products — catálogo vigente (público, con caché corta en el CDN).
export async function GET() {
  try {
    const [latest] = await versions();
    if (!latest) return json({ products: [], settings: {} }, 200, { 'cache-control': 'public, s-maxage=5, stale-while-revalidate=30' });
    const res = await fetch(latest.url, { cache: 'no-store' });
    const data = await res.json();
    // Catálogos guardados antes de existir los códigos: se numeran al vuelo (en orden de antigüedad),
    // y quedan fijos en el próximo guardado de la dueña.
    if (!data.settings || typeof data.settings !== 'object') data.settings = {};
    assignCodes(data.products, data.settings);
    return json(data, 200, { 'cache-control': 'public, s-maxage=5, stale-while-revalidate=30' });
  } catch (e) {
    return json({ products: [], settings: {}, error: 'Catálogo no disponible' }, 200, { 'cache-control': 'no-store' });
  }
}

// POST /api/products — guarda el catálogo completo (solo dueña).
export async function POST(request) {
  if (!isOwner(request)) return deny();
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'Datos inválidos' }, 400); }
  if (!body || !Array.isArray(body.products)) return json({ ok: false, error: 'Falta la lista de productos' }, 400);
  const products = body.products.slice(0, 2000);
  const settings = body.settings && typeof body.settings === 'object' ? body.settings : {};
  // Se conserva el mayor número ya usado, aunque el navegador envíe un contador más viejo.
  try {
    const [latest] = await versions();
    if (latest) {
      const prev = await (await fetch(latest.url, { cache: 'no-store' })).json();
      const ps = (prev && prev.settings && prev.settings.codeSeq) || {};
      const cs = settings.codeSeq && typeof settings.codeSeq === 'object' ? settings.codeSeq : {};
      settings.codeSeq = { VRG: Math.max(Number(cs.VRG) || 0, Number(ps.VRG) || 0), VRP: Math.max(Number(cs.VRP) || 0, Number(ps.VRP) || 0) };
    }
  } catch { /* sin versión previa legible: se usa el contador recibido */ }
  assignCodes(products, settings);
  const payload = JSON.stringify({
    products,
    settings,
    updatedAt: new Date().toISOString(),
  });
  if (payload.length > 2_000_000) return json({ ok: false, error: 'Catálogo demasiado grande' }, 413);

  await put(`${PREFIX}${Date.now()}.json`, payload, {
    access: 'public', addRandomSuffix: true, contentType: 'application/json', cacheControlMaxAge: 31536000,
  });
  // Limpieza de versiones antiguas (se conservan las últimas KEEP).
  try {
    const old = (await versions()).slice(KEEP).map((b) => b.url);
    if (old.length) await del(old);
  } catch { /* la limpieza no es crítica */ }
  return json({ ok: true, products, settings }, 200, { 'cache-control': 'no-store' });
}
