import { NextResponse, type NextRequest } from 'next/server';
import { CATEGORY_VALUES, isCategory, previewUserText } from '@/lib/catalog';
import { jsonError, readJsonBody, storageErrorResponse, validationErrorResponse } from '@/lib/http';
import { createObservation, listObservations } from '@/lib/observations';
import { revalidateArchive } from '@/lib/revalidate';
import { createObservationSchema, toPublicObservation } from '@/lib/schemas/observationSchema';

// Tope del cuerpo del POST: la imagen ya llega comprimida desde el formulario.
const MAX_BODY_BYTES = 2 * 1024 * 1024;

// GET /api/observations?category=sistema-solar
// Endpoint de datos abiertos para terceros. La interfaz no lo consume a propósito: sus páginas
// son Server Components que leen con lib/observations sin pasar por HTTP (pedirse datos a sí
// mismas solo añadiría un viaje de red). La app sí usa el API para escribir (POST, PATCH, DELETE).
// Solo expone la vista pública: de los registros corruptos da el número, no su contenido.
export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get('category');
  if (category !== null && category !== 'all' && !isCategory(category)) {
    return jsonError(400, `Categoría desconocida: «${previewUserText(category)}».`, { allowed: CATEGORY_VALUES });
  }

  try {
    const batch = await listObservations(isCategory(category) ? category : undefined);
    return NextResponse.json({
      observations: batch.valid.map(toPublicObservation),
      corruptedCount: batch.corrupted.length,
    });
  } catch (error) {
    return storageErrorResponse(error, 'leer las observaciones');
  }
}

// POST /api/observations  → 201 con la observación creada (sin datos de contacto)
export async function POST(request: Request) {
  const read = await readJsonBody(request, MAX_BODY_BYTES);
  if (!read.ok) return read.response;

  const parsed = createObservationSchema.safeParse(read.body);
  if (!parsed.success) return validationErrorResponse(parsed.error.issues, 'La observación no supera la validación.');

  try {
    const created = await createObservation(parsed.data);
    revalidateArchive();
    return NextResponse.json(toPublicObservation(created), {
      status: 201,
      headers: { Location: `/api/observations/${created.id}` },
    });
  } catch (error) {
    return storageErrorResponse(error, 'guardar la observación');
  }
}
