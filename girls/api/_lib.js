// Utilidades compartidas por las funciones de la API (no es un endpoint: empieza con "_").
import { timingSafeEqual, createHash } from 'node:crypto';

const h = (s) => createHash('sha256').update(String(s)).digest();

/** Compara la clave recibida con OWNER_KEY sin filtrar tiempos de respuesta. */
export function isOwner(request) {
  const expected = process.env.OWNER_KEY || '';
  const given = request.headers.get('x-owner-key') || '';
  if (!expected || !given) return false;
  return timingSafeEqual(h(expected), h(given));
}

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...extra },
  });
}

export const deny = () => json({ ok: false, error: 'Clave incorrecta' }, 401);
