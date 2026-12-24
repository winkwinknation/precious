// The scanned stone, wood and props come in a few big files, made by tools\bake.js. Each holds a small table and then the pictures and shapes themselves.
const got = {}, dec = new TextDecoder();
export function pack(name, on) { return got[name] ||= fetchPack(name, on).catch(async e => { console.warn('art', name, e); await new Promise(r => setTimeout(r, 900)); return fetchPack(name, on).catch(() => { delete got[name]; return null; }); }); }
async function fetchPack(name, on) {
  const v = window.__arts?.[name], r = await fetch(`art/${name}.bin${v ? '?v=' + v : ''}`); if (!r.ok) throw Error(r.status); const n = +r.headers.get('content-length') || 0; let buf;
  if (r.body && n) { const rd = r.body.getReader(), out = new Uint8Array(n); let o = 0; for (; ;) { const { done, value } = await rd.read(); if (done) break; if (o + value.length > n) { o = -1; break; } out.set(value, o); o += value.length; on?.(o / n); } if (o !== n) buf = await (await fetch(`art/${name}.bin${v ? '?v=' + v : ''}`)).arrayBuffer(); else buf = out.buffer; } else buf = await r.arrayBuffer(); // a squeezed transfer gives another length than it says
  const j = new DataView(buf).getUint32(0, true), t = JSON.parse(dec.decode(new Uint8Array(buf, 4, j))), b0 = 4 + j; on?.(1);
  return { meta: t.meta, names: Object.keys(t.files), has: k => !!t.files[k], bytes: k => new Uint8Array(buf, b0 + t.files[k][0], t.files[k][1]), buf, at: k => b0 + t.files[k][0], drop: () => { buf = null; delete got[name]; },
    bitmap: k => createImageBitmap(new Blob([new Uint8Array(buf, b0 + t.files[k][0], t.files[k][1])], { type: 'image/webp' }), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }) };
}
