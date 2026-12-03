// Códigos de producto (no es un endpoint: empieza con "_").
// Ropa: VRG-0001, VRG-0002…  ·  Perfumes: VRP-0001, VRP-0002…
// Un código, una vez asignado, no cambia aunque el producto cambie de sección,
// y no se reutiliza aunque el producto se elimine (el último número usado queda en settings.codeSeq).

const RX = /^VR[GP]-(\d{1,6})$/;
const prefixFor = (p) => (p && p.sec === 'perfumes' ? 'VRP' : 'VRG');

/** Asigna código a los productos que no lo tienen (los más antiguos primero). Devuelve true si cambió algo. */
export function assignCodes(products, settings) {
  if (!Array.isArray(products)) return false;
  const seq = settings && typeof settings.codeSeq === 'object' && settings.codeSeq ? settings.codeSeq : {};
  const next = { VRG: Number(seq.VRG) || 0, VRP: Number(seq.VRP) || 0 };
  const seen = new Set();
  const missing = [];

  for (const p of products) {
    if (!p || typeof p !== 'object') continue;
    const code = typeof p.code === 'string' ? p.code.trim().toUpperCase() : '';
    const m = RX.exec(code);
    if (m && !seen.has(code)) {
      p.code = code;
      seen.add(code);
      const pre = code.slice(0, 3);
      next[pre] = Math.max(next[pre], Number(m[1]));
    } else {
      missing.push(p);
    }
  }
  const changed = missing.length > 0 || next.VRG !== (Number(seq.VRG) || 0) || next.VRP !== (Number(seq.VRP) || 0);

  missing.sort((a, b) => (Number(a.t) || 0) - (Number(b.t) || 0));
  for (const p of missing) {
    const pre = prefixFor(p);
    next[pre] += 1;
    p.code = `${pre}-${String(next[pre]).padStart(4, '0')}`;
  }
  if (settings && typeof settings === 'object') settings.codeSeq = { VRG: next.VRG, VRP: next.VRP };
  return changed;
}
