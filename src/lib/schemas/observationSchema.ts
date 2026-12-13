import { z } from 'zod';
import { CATEGORY_VALUES, EQUIPMENT_VALUES, type Category, type Equipment } from '@/lib/catalog';
import { SLUG_REGEX } from '@/lib/slug';

// Mensajes por defecto de Zod en español (los propios de cada campo tienen prioridad).
z.config(z.locales.es());

const PHONE_REGEX = /^\+?[0-9\s-]{7,16}$/;
const DATA_IMAGE_REGEX = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

// Una imagen ya comprimida en el navegador pesa unos cientos de KB; 1,5 millones de caracteres
// en Base64 equivalen a ~1,1 MB y dejan margen sin permitir archivos enormes en el JSON.
export const MAX_IMAGE_DATA_URL_LENGTH = 1_500_000;

function isPastOrPresentDateTime(value: string): boolean {
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return false;
  return parsed <= Date.now() + 60_000;
}

// Campos comunes a todas las variantes. Los numéricos llegan como `number` tanto desde el
// formulario (registrados con `valueAsNumber`) como desde el JSON de la API.
const baseObservationShape = {
  observerName: z
    .string()
    .trim()
    .min(2, { error: 'El nombre debe tener al menos 2 caracteres' })
    .max(50, { error: 'El nombre no puede superar los 50 caracteres' }),
  observerSurname: z
    .string()
    .trim()
    .min(2, { error: 'Los apellidos deben tener al menos 2 caracteres' })
    .max(60, { error: 'Los apellidos no pueden superar los 60 caracteres' }),
  email: z.email({ error: 'Introduce un correo electrónico válido (ej. ada@astro.org)' }),
  phone: z
    .string()
    .trim()
    .regex(PHONE_REGEX, {
      error: 'Formato telefónico no válido (usa dígitos y prefijo opcional, ej. +34 600112233)',
    })
    .or(z.literal('')),
  title: z
    .string()
    .trim()
    .min(5, { error: 'El título de la observación debe tener al menos 5 caracteres' })
    .max(90, { error: 'El título es demasiado largo (máx. 90 caracteres)' }),
  category: z.enum(CATEGORY_VALUES, { error: 'Selecciona una categoría astronómica válida' }),
  country: z.string().trim().min(2, { error: 'Indica el país desde el que se realizó la toma' }),
  location: z.string().trim().min(3, { error: 'Especifica la localidad, comarca u observatorio' }),
  capturedAt: z
    .string()
    .min(1, { error: 'La fecha y hora local de la captura son obligatorias' })
    .refine(isPastOrPresentDateTime, {
      error: 'La fecha y hora de la toma deben ser válidas y no estar en el futuro',
    }),
  equipment: z.enum(EQUIPMENT_VALUES, { error: 'Selecciona el equipo óptico empleado' }),
  exposureSeconds: z
    .number({ error: 'Introduce un tiempo de exposición numérico válido' })
    .positive({ error: 'El tiempo de exposición debe ser mayor que 0 segundos' })
    .max(7200, { error: 'Una toma individual no puede exceder 7200 s (2 horas)' }),
  bortleScale: z
    .number({ error: 'Introduce un nivel numérico de escala Bortle (1 a 9)' })
    .int({ error: 'La escala Bortle debe ser un número entero' })
    .min(1, { error: 'El mínimo en la escala Bortle es 1 (cielo extremadamente oscuro)' })
    .max(9, { error: 'El máximo en la escala Bortle es 9 (centro urbano brillante)' }),
  imageDataUrl: z
    .string()
    .min(1, { error: 'Debes adjuntar una fotografía astronómica (JPG, PNG o WebP)', abort: true })
    .max(MAX_IMAGE_DATA_URL_LENGTH, {
      error: 'La imagen sigue siendo demasiado pesada tras comprimirla; prueba con otra',
    })
    .regex(DATA_IMAGE_REGEX, { error: 'Formato de imagen no válido: usa JPG, PNG o WebP' }),
  notes: z
    .string()
    .trim()
    .min(15, { error: 'Describe las condiciones de captura con al menos 15 caracteres' })
    .max(500, { error: 'Las notas técnicas no pueden superar los 500 caracteres' }),
};

// Campos que intervienen en las reglas cruzadas. Un tipo simple en lugar de genéricos:
// cualquier variante del esquema los contiene.
interface AstroFields {
  category: Category;
  equipment: Equipment;
  exposureSeconds: number;
  bortleScale: number;
}

export interface CrossFieldIssue {
  path: 'exposureSeconds';
  message: string;
}

// Reglas astrofísicas compartidas por formulario, API y datos guardados:
// 1) Un smartphone sin montura ecuatorial no admite más de 60 s de exposición.
// 2) En cielo urbano (Bortle > 7), un objeto de cielo profundo exige al menos 30 s.
export function getAstrophysicalIssues(data: AstroFields): CrossFieldIssue[] {
  const issues: CrossFieldIssue[] = [];
  if (data.equipment === 'smartphone' && data.exposureSeconds > 60) {
    issues.push({
      path: 'exposureSeconds',
      message: 'Un smartphone sin seguimiento ecuatorial no admite exposiciones mayores a 60 s',
    });
  }
  if (data.category === 'cielo-profundo' && data.bortleScale > 7 && data.exposureSeconds < 30) {
    issues.push({
      path: 'exposureSeconds',
      message: 'En cielo urbano (Bortle > 7), un objeto de cielo profundo exige al menos 30 s de integración',
    });
  }
  return issues;
}

function addAstrophysicalIssues(data: AstroFields, ctx: z.RefinementCtx) {
  for (const issue of getAstrophysicalIssues(data)) {
    ctx.addIssue({ code: 'custom', path: [issue.path], message: issue.message });
  }
}

// 1) Formulario del cliente: añade la aceptación de la licencia.
export const observationFormSchema = z
  .object({
    ...baseObservationShape,
    acceptsLicense: z.boolean().refine((val) => val, {
      error: 'Debes confirmar la autoría y ceder la captura para uso científico',
    }),
  })
  .superRefine(addAstrophysicalIssues);

export type ObservationFormInput = z.input<typeof observationFormSchema>;
export type ObservationFormValues = z.output<typeof observationFormSchema>;

// 2) Cuerpo del POST: estricto y sin `id` (lo asigna el servidor). Un `id` o cualquier
// campo desconocido en la petición se rechaza con 400.
export const createObservationSchema = z
  .strictObject(baseObservationShape, {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? `Campos no permitidos: ${issue.keys.join(', ')} (el id lo asigna el servidor)`
        : 'El cuerpo de la petición debe ser un objeto JSON',
  })
  .superRefine(addAstrophysicalIssues);

export type CreateObservationInput = z.output<typeof createObservationSchema>;

// 2b) Corrección de una ficha publicada (PATCH). Solo se editan los datos descriptivos:
// la foto, la telemetría y el contacto forman parte de la toma original y no cambian.
export const EDITABLE_FIELDS = ['title', 'category', 'country', 'location', 'notes'] as const;

const editableShape = {
  title: baseObservationShape.title,
  category: baseObservationShape.category,
  country: baseObservationShape.country,
  location: baseObservationShape.location,
  notes: baseObservationShape.notes,
};

// Formulario de edición: los cinco campos, obligatorios como en el alta.
export const editObservationFormSchema = z.object(editableShape);
export type EditObservationValues = z.output<typeof editObservationFormSchema>;

// Cuerpo del PATCH: validación parcial (cualquier subconjunto, al menos un campo) y estricta.
// Las reglas cruzadas se comprueban después, sobre el registro ya combinado.
export const updateObservationSchema = z
  .strictObject(editableShape, {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? `Campos no editables: ${issue.keys.join(', ')}. Solo se pueden corregir: ${EDITABLE_FIELDS.join(', ')}`
        : 'El cuerpo de la petición debe ser un objeto JSON',
  })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, { error: 'Envía al menos un campo para actualizar' });

export type UpdateObservationInput = z.output<typeof updateObservationSchema>;

// 3) Registro guardado en el archivo JSON (con `id` y `slug`). Se usa para validar lo que se lee.
export const storedObservationSchema = z
  .object({
    id: z.string().min(1),
    // URL legible de la ficha; lo asigna el servidor al crear y no cambia después.
    slug: z.string().regex(SLUG_REGEX, { error: 'El slug debe tener solo minúsculas, números y guiones' }),
    ...baseObservationShape,
  })
  .superRefine(addAstrophysicalIssues);

export type StoredObservation = z.output<typeof storedObservationSchema>;

// Vista pública: el correo y el teléfono nunca salen del servidor, y la imagen se sirve
// aparte (GET /api/observations/:id/image) para no incrustar cientos de KB en cada página.
export type PublicObservation = Omit<StoredObservation, 'email' | 'phone' | 'imageDataUrl'> & { imageUrl: string };

export function observationImageUrl(id: string): string {
  return `/api/observations/${encodeURIComponent(id)}/image`;
}

export function toPublicObservation(observation: StoredObservation): PublicObservation {
  const { email: _email, phone: _phone, imageDataUrl: _image, ...publicData } = observation;
  void [_email, _phone, _image];
  return { ...publicData, imageUrl: observationImageUrl(observation.id) };
}

export interface CorruptedObservationReport {
  rawId: string;
  rawTitle: string;
  // Categoría tal como está guardada (puede no ser válida); sirve para filtrar.
  rawCategory: string | null;
  issues: string[];
}

export interface ValidatedObservationsBatch {
  valid: StoredObservation[];
  corrupted: CorruptedObservationReport[];
}

function describeCorruptedRecord(item: unknown, error: z.ZodError): CorruptedObservationReport {
  const record = (typeof item === 'object' && item !== null ? item : {}) as Record<string, unknown>;
  return {
    rawId: typeof record.id === 'string' && record.id ? record.id : 'ID-desconocido',
    rawTitle: typeof record.title === 'string' && record.title ? record.title : 'Registro sin título legible',
    rawCategory: typeof record.category === 'string' ? record.category : null,
    issues: error.issues.map((iss) => `${FIELD_LABELS[String(iss.path[0])] ?? (iss.path.join('.') || 'Registro')}: ${iss.message}`),
  };
}

// `safeParse` registro a registro: uno corrupto no tumba la galería entera.
export function validateObservationsBatch(rawJson: unknown): ValidatedObservationsBatch {
  if (!Array.isArray(rawJson)) {
    throw new Error('El archivo de observaciones no contiene una lista JSON válida.');
  }
  const batch: ValidatedObservationsBatch = { valid: [], corrupted: [] };
  for (const item of rawJson) {
    const result = storedObservationSchema.safeParse(item);
    if (result.success) batch.valid.push(result.data);
    else batch.corrupted.push(describeCorruptedRecord(item, result.error));
  }
  return batch;
}

export function validateObservation(item: unknown) {
  const result = storedObservationSchema.safeParse(item);
  return result.success
    ? ({ status: 'valid', observation: result.data } as const)
    : ({ status: 'corrupted', report: describeCorruptedRecord(item, result.error) } as const);
}

// Etiquetas legibles por campo para el resumen de errores y los informes de datos corruptos.
export const FIELD_LABELS: Record<string, string> = {
  id: 'Identificador',
  observerName: 'Nombre',
  observerSurname: 'Apellidos',
  email: 'Correo electrónico',
  phone: 'Teléfono de contacto',
  title: 'Título del evento o astro',
  category: 'Categoría astronómica',
  country: 'País',
  location: 'Región / Observatorio',
  capturedAt: 'Fecha y hora local de la toma',
  equipment: 'Equipo óptico',
  exposureSeconds: 'Exposición total (segundos)',
  bortleScale: 'Cielo escala Bortle',
  imageDataUrl: 'Fotografía astronómica',
  notes: 'Notas técnicas',
  acceptsLicense: 'Licencia de uso científico',
};
