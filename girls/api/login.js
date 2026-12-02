import { isOwner, json, deny } from './_lib.js';

// POST /api/login  — cabecera x-owner-key. Responde 200 si la clave es correcta.
export async function POST(request) {
  await new Promise((r) => setTimeout(r, 400)); // frena intentos por fuerza bruta
  if (!isOwner(request)) return deny();
  return json({ ok: true, blob: Boolean(process.env.BLOB_READ_WRITE_TOKEN) });
}
