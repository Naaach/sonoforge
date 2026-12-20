/** Enlace compartido (docs/12 §5.6): `#/laboratorio/secuenciador?p=v1.<base64url(deflate-raw(json))>`. Sin servidor. */
import { DEFAULT_PARAMS, mergeParams, type DeepPartial, type SynthParams } from '../audio/params';
import { sanitizePattern, type SeqPattern } from './model';

const MAX_LEN = 8192;

/** Diferencia de `p` respecto a los valores por defecto (misma idea que los `patch` de los presets). */
function diff(p: unknown, d: unknown): unknown {
  if (typeof p !== 'object' || p === null) return p === d ? undefined : p;
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(p)) {
    const v = diff((p as Record<string, unknown>)[k], (d as Record<string, unknown>)?.[k]);
    if (v !== undefined && !(typeof v === 'object' && v !== null && Object.keys(v).length === 0)) out[k] = v;
  }
  return out;
}

const b64 = (u: Uint8Array): string => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s: string): Uint8Array =>
  Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function pipe(data: Uint8Array, s: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Response(new Blob([data as BlobPart]).stream().pipeThrough(s));
  return new Uint8Array(await out.arrayBuffer());
}

export async function encodePattern(p: SeqPattern): Promise<string> {
  const slim = { ...p, tracks: p.tracks.map((t) => ({ ...t, params: diff(t.params, DEFAULT_PARAMS) })) };
  const raw = new TextEncoder().encode(JSON.stringify(slim));
  if (typeof CompressionStream === 'undefined') return 'v1u.' + b64(raw);
  return 'v1.' + b64(await pipe(raw, new CompressionStream('deflate-raw')));
}

/** `null` si el enlace no es válido o es de una versión desconocida (nunca lanza). */
export async function decodePattern(code: string): Promise<SeqPattern | null> {
  try {
    if (code.length > MAX_LEN) return null;
    const dot = code.indexOf('.');
    const ver = code.slice(0, dot);
    if (ver !== 'v1' && ver !== 'v1u') return null;
    let bytes = unb64(code.slice(dot + 1));
    if (ver === 'v1') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
    if (bytes.length > MAX_LEN * 8) return null; // bomba de descompresión
    const j = JSON.parse(new TextDecoder().decode(bytes)) as { tracks?: { params?: DeepPartial<SynthParams> }[] };
    if (!Array.isArray(j.tracks)) return null;
    for (const t of j.tracks) t.params = mergeParams(DEFAULT_PARAMS, t.params ?? null);
    return sanitizePattern(j);
  } catch {
    return null;
  }
}
