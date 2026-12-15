import { put, del } from '@vercel/blob';
import { isOwner, json, deny } from './_lib.js';

const TYPES = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

// POST /api/upload?kind=full|thumb|layer — cuerpo binario de la imagen ya procesada en el celular.
// layer = silueta recortada de la modelo (PNG/WebP con transparencia) usada para el movimiento sutil.
export async function POST(request) {
  if (!isOwner(request)) return deny();
  const type = (request.headers.get('content-type') || '').split(';')[0].trim();
  const ext = TYPES[type];
  if (!ext) return json({ ok: false, error: 'Formato no permitido' }, 415);
  const buf = Buffer.from(await request.arrayBuffer());
  if (!buf.length) return json({ ok: false, error: 'Imagen vacía' }, 400);
  if (buf.length > 4_300_000) return json({ ok: false, error: 'Imagen demasiado pesada' }, 413);
  const k = new URL(request.url).searchParams.get('kind');
  const kind = k === 'thumb' ? 'mini' : k === 'layer' ? 'capa' : 'foto';
  const blob = await put(`fotos/${kind}-${Date.now()}.${ext}`, buf, {
    access: 'public', addRandomSuffix: true, contentType: type, cacheControlMaxAge: 31536000,
  });
  return json({ ok: true, url: blob.url });
}

// DELETE /api/upload — borra fotos que ya no se usan. Cuerpo: { urls: [...] }
export async function DELETE(request) {
  if (!isOwner(request)) return deny();
  try {
    const { urls } = await request.json();
    const ok = (Array.isArray(urls) ? urls : []).filter((u) => typeof u === 'string' && u.includes('.blob.vercel-storage.com/fotos/'));
    if (ok.length) await del(ok);
    return json({ ok: true, deleted: ok.length });
  } catch {
    return json({ ok: false }, 400);
  }
}
