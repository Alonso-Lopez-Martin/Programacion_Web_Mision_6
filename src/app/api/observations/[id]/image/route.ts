import { corruptedRecordResponse, jsonError, storageErrorResponse } from '@/lib/http';
import { getObservationImage } from '@/lib/observations';

// GET /api/observations/:id/image → la foto en binario. Los ids no se reutilizan, así que
// el navegador puede cachearla sin volver a pedirla.
export async function GET(_request: Request, ctx: RouteContext<'/api/observations/[id]/image'>) {
  const { id } = await ctx.params;
  try {
    const result = await getObservationImage(id);
    if (result.status === 'not-found') return jsonError(404, `No existe ninguna observación con id «${id}».`);
    if (result.status === 'corrupted') return corruptedRecordResponse(id);
    const { image } = result;
    return new Response(new Uint8Array(image.bytes), {
      headers: {
        'Content-Type': image.contentType,
        'Content-Length': String(image.bytes.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    return storageErrorResponse(error, 'leer la imagen');
  }
}
