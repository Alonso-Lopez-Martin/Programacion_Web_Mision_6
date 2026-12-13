import { NextResponse } from 'next/server';
import { DEMO_MODE_MESSAGE } from '@/lib/messages';
import { ReadOnlyStorageError } from '@/lib/observations';

export function jsonError(status: number, message: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ message, ...extra }, { status });
}

// Traduce los fallos del almacenamiento a respuestas claras: 503 en modo demo
// (sistema de archivos de solo lectura) y 500 para todo lo inesperado.
export function storageErrorResponse(error: unknown, action: string) {
  if (error instanceof ReadOnlyStorageError) {
    return jsonError(503, DEMO_MODE_MESSAGE, { code: 'READ_ONLY_DEMO' });
  }
  console.error(`[api/observations] Error al ${action}:`, error);
  return jsonError(500, `Error interno del servidor al ${action}. Inténtalo de nuevo en unos segundos.`);
}

export class PayloadTooLargeError extends Error {}

// Lee el cuerpo contando los bytes reales que llegan: la cabecera Content-Length puede
// faltar (envío por chunks) o ser falsa, así que el límite se aplica sobre el stream.
export async function readBodyWithLimit(request: Request, maxBytes: number): Promise<string> {
  if (Number(request.headers.get('content-length') ?? 0) > maxBytes) throw new PayloadTooLargeError();
  if (!request.body) return '';

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > maxBytes) {
      await reader.cancel();
      throw new PayloadTooLargeError();
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf-8');
}

function formatLimit(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${bytes / (1024 * 1024)} MB` : `${Math.round(bytes / 1024)} KB`;
}

// Lee y parsea el JSON del cuerpo con límite de tamaño. Si falla, devuelve ya la respuesta
// de error (413 o 400) para que el Route Handler solo tenga que retornarla.
export async function readJsonBody(
  request: Request,
  maxBytes: number,
): Promise<{ ok: true; body: unknown } | { ok: false; response: Response }> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return { ok: false, response: jsonError(415, 'El cuerpo debe enviarse como application/json.') };
  }
  try {
    return { ok: true, body: JSON.parse(await readBodyWithLimit(request, maxBytes)) };
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return { ok: false, response: jsonError(413, `La petición supera los ${formatLimit(maxBytes)} permitidos.`) };
    }
    return { ok: false, response: jsonError(400, 'El cuerpo de la petición no es un JSON válido.') };
  }
}

export function validationErrorResponse(issues: { path: PropertyKey[] | string; message: string }[], message: string) {
  return jsonError(400, message, {
    issues: issues.map((issue) => ({
      path: Array.isArray(issue.path) ? issue.path.join('.') : issue.path,
      message: issue.message,
    })),
  });
}

// Un registro guardado que no cumple el esquema existe (no es 404) y el servidor funciona
// (no es 500): es su estado actual el que impide servirlo o modificarlo. Por eso GET, PATCH y
// la imagen responden igual, 409 Conflict, y la salida es purgarlo con DELETE (204).
export function corruptedRecordResponse(id: string) {
  return jsonError(409, `El registro «${id}» tiene datos corruptos y no se puede servir ni corregir: púrgalo con DELETE.`, {
    code: 'CORRUPTED_RECORD',
  });
}
