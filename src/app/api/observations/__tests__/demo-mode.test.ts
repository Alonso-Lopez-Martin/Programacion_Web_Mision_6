import { describe, expect, it, vi } from 'vitest';
import { validInput } from '../../../../../tests/fixtures';
import { DEMO_MODE_MESSAGE } from '@/lib/messages';

// Simula el despliegue en Vercel: el almacenamiento rechaza cualquier escritura.
vi.mock('@/lib/observations', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/observations')>();
  const readOnly = () => Promise.reject(new actual.ReadOnlyStorageError(new Error('EROFS')));
  return { ...actual, createObservation: readOnly, deleteObservation: readOnly };
});

const { POST } = await import('../route');
const { DELETE } = await import('../[id]/route');

describe('modo demo (sistema de archivos de solo lectura)', () => {
  it('POST responde 503 con el aviso de modo demo', async () => {
    const response = await POST(new Request('http://localhost/api/observations', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(validInput) }));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ message: DEMO_MODE_MESSAGE, code: 'READ_ONLY_DEMO' });
  });

  it('DELETE responde 503 en lugar de un 500 genérico', async () => {
    const response = await DELETE(new Request('http://localhost/api/observations/x'), { params: Promise.resolve({ id: 'x' }) });
    expect(response.status).toBe(503);
  });
});
