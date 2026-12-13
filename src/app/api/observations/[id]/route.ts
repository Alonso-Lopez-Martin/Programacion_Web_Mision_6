import { NextResponse } from 'next/server';
import { corruptedRecordResponse, jsonError, readJsonBody, storageErrorResponse, validationErrorResponse } from '@/lib/http';
import { deleteObservation, getObservation, updateObservation } from '@/lib/observations';
import { revalidateArchive } from '@/lib/revalidate';
import { toPublicObservation, updateObservationSchema } from '@/lib/schemas/observationSchema';

// Una corrección solo lleva texto: con 64 KB sobra.
const MAX_PATCH_BYTES = 64 * 1024;

// GET /api/observations/:id
export async function GET(_request: Request, ctx: RouteContext<'/api/observations/[id]'>) {
  const { id } = await ctx.params;
  try {
    const result = await getObservation(id);
    if (!result) return jsonError(404, `No existe ninguna observación con id «${id}».`);
    // El detalle de los fallos solo se muestra dentro de la app, no en el API público.
    if (result.status === 'corrupted') return corruptedRecordResponse(id);
    return NextResponse.json(toPublicObservation(result.observation));
  } catch (error) {
    return storageErrorResponse(error, 'leer la observación');
  }
}

// PATCH /api/observations/:id  → 200 con la ficha corregida
// Validación en dos pasos: primero los campos enviados (parcial y estricta) y después el
// registro combinado completo, para que las reglas cruzadas sigan cumpliéndose.
export async function PATCH(request: Request, ctx: RouteContext<'/api/observations/[id]'>) {
  const { id } = await ctx.params;
  const read = await readJsonBody(request, MAX_PATCH_BYTES);
  if (!read.ok) return read.response;

  const parsed = updateObservationSchema.safeParse(read.body);
  if (!parsed.success) return validationErrorResponse(parsed.error.issues, 'La corrección no supera la validación.');

  try {
    const result = await updateObservation(id, parsed.data);
    switch (result.status) {
      case 'not-found':
        return jsonError(404, `No existe ninguna observación con id «${id}».`);
      case 'corrupted':
        return corruptedRecordResponse(id);
      case 'invalid':
        return validationErrorResponse(result.issues, 'Con esos cambios la observación dejaría de ser válida.');
      case 'updated':
        revalidateArchive();
        return NextResponse.json(toPublicObservation(result.observation));
    }
  } catch (error) {
    return storageErrorResponse(error, 'actualizar la observación');
  }
}

// DELETE /api/observations/:id  → 204 sin cuerpo, o 404 si no existía
export async function DELETE(_request: Request, ctx: RouteContext<'/api/observations/[id]'>) {
  const { id } = await ctx.params;
  try {
    const deleted = await deleteObservation(id);
    if (!deleted) return jsonError(404, `No existe ninguna observación con id «${id}».`);
    revalidateArchive();
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return storageErrorResponse(error, 'borrar la observación');
  }
}
