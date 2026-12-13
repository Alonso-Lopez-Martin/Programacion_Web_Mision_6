import type {
  CreateObservationInput,
  PublicObservation,
  UpdateObservationInput,
} from '@/lib/schemas/observationSchema';

// Funciones que el navegador usa para hablar con el Route Handler propio (/api/observations).
const API_URL = '/api/observations';

export interface ApiFieldIssue {
  path: string;
  message: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly issues: ApiFieldIssue[] = [],
    readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isDemoMode() {
    return this.code === 'READ_ONLY_DEMO';
  }
}

async function toApiError(response: Response, fallback: string): Promise<ApiError> {
  const body = (await response.json().catch(() => ({}))) as {
    message?: string;
    issues?: ApiFieldIssue[];
    code?: string;
  };
  return new ApiError(body.message ?? `${fallback} (HTTP ${response.status})`, response.status, body.issues, body.code);
}

async function request(input: string, init: RequestInit, fallback: string): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(input, init);
  } catch {
    throw new ApiError('No hay conexión con el servidor. Comprueba tu red e inténtalo de nuevo.', 0);
  }
  if (!response.ok) throw await toApiError(response, fallback);
  return response;
}

export async function postObservation(payload: CreateObservationInput): Promise<PublicObservation> {
  const response = await request(
    API_URL,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
    'No se pudo registrar la observación',
  );
  return (await response.json()) as PublicObservation;
}

export async function deleteObservationRequest(id: string): Promise<void> {
  await request(`${API_URL}/${encodeURIComponent(id)}`, { method: 'DELETE' }, 'No se pudo eliminar el registro');
}

export async function patchObservation(id: string, changes: UpdateObservationInput): Promise<PublicObservation> {
  const response = await request(
    `${API_URL}/${encodeURIComponent(id)}`,
    { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(changes) },
    'No se pudo guardar la corrección',
  );
  return (await response.json()) as PublicObservation;
}
