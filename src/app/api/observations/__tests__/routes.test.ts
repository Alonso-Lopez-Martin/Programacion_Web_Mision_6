import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTempDataFile, validInput } from '../../../../../tests/fixtures';
import { GET as getOne, DELETE, PATCH } from '../[id]/route';
import { GET as getImage } from '../[id]/image/route';
import { GET as list, POST } from '../route';

// revalidatePath solo funciona dentro de Next: aquí se espía para comprobar que las
// mutaciones invalidan la portada y la sección.
const { revalidatePath } = vi.hoisted(() => ({ revalidatePath: vi.fn() }));
vi.mock('next/cache', () => ({ revalidatePath }));

const BASE = 'http://localhost/api/observations';

function context(id: string) {
  return { params: Promise.resolve({ id }) };
}

function patchJson(id: string, body: unknown) {
  return PATCH(new Request(`${BASE}/${id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), context(id));
}

function postJson(body: unknown) {
  return POST(new Request(BASE, { method: 'POST', headers: { 'content-type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) }));
}

describe('Route Handlers de /api/observations', () => {
  let temp: Awaited<ReturnType<typeof useTempDataFile>>;

  beforeEach(async () => {
    temp = await useTempDataFile();
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    revalidatePath.mockClear();
    await temp.cleanup();
  });

  describe('GET /api/observations', () => {
    it('200 con las válidas en vista pública y solo el número de corruptas', async () => {
      const response = await list(new NextRequest(BASE));
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.observations.map((obs: { id: string }) => obs.id)).toEqual(['obs-jupiter', 'obs-perseidas']);
      expect(body.observations[0]).not.toHaveProperty('email');
      expect(body.corruptedCount).toBe(1);
      expect(body).not.toHaveProperty('corrupted');
    });

    it('filtra con ?category=', async () => {
      const body = await (await list(new NextRequest(`${BASE}?category=lluvia-meteoros`))).json();
      expect(body.observations.map((obs: { id: string }) => obs.id)).toEqual(['obs-perseidas']);
    });

    it('400 con una categoría desconocida: lista las válidas y cita el valor recortado y sin caracteres de control', async () => {
      const response = await list(new NextRequest(`${BASE}?category=agujeros-negros`));
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        message: 'Categoría desconocida: «agujeros-negros».',
        allowed: expect.arrayContaining(['cielo-profundo']),
      });

      const weird = encodeURIComponent('x'.repeat(200) + '\n');
      const long = await list(new NextRequest(`${BASE}?category=${weird}`));
      expect(long.status).toBe(400);
      expect((await long.json()).message).toBe(`Categoría desconocida: «${'x'.repeat(40)}…».`);
    });

    it('500 con mensaje claro si el archivo está dañado', async () => {
      const { writeFile } = await import('node:fs/promises');
      await writeFile(temp.file, 'no es json', 'utf-8');
      vi.spyOn(console, 'error').mockImplementation(() => {});
      const response = await list(new NextRequest(BASE));
      expect(response.status).toBe(500);
      expect((await response.json()).message).toMatch(/Error interno/);
    });
  });

  describe('POST /api/observations', () => {
    it('201 con Location, sin datos de contacto, y la observación queda guardada', async () => {
      const response = await postJson(validInput);
      expect(response.status).toBe(201);
      const created = await response.json();
      expect(response.headers.get('Location')).toBe(`/api/observations/${created.id}`);
      expect(created).not.toHaveProperty('email');
      expect((await temp.read())[0]).toMatchObject({ id: created.id, email: validInput.email });
      expect(created.slug).toBe('oposicion-de-jupiter-desde-la-palma');
      expect(revalidatePath).toHaveBeenCalledWith('/');
      expect(revalidatePath).toHaveBeenCalledWith('/observaciones', 'layout');
    });

    it('413 si el cuerpo supera 2 MB aunque no traiga Content-Length', async () => {
      const big = new TextEncoder().encode(JSON.stringify({ ...validInput, notes: 'x'.repeat(2.5 * 1024 * 1024) }));
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          for (let i = 0; i < big.length; i += 64 * 1024) controller.enqueue(big.subarray(i, i + 64 * 1024));
          controller.close();
        },
      });
      const request = new Request(BASE, { method: 'POST', body: stream, duplex: 'half', headers: { 'content-type': 'application/json' } } as RequestInit);
      expect(request.headers.get('content-length')).toBeNull();
      const response = await POST(request);
      expect(response.status).toBe(413);
      expect(await temp.read()).toHaveLength(3);
    });

    it('413 si Content-Length ya anuncia más de 2 MB', async () => {
      const request = new Request(BASE, { method: 'POST', body: '{}', headers: { 'Content-Length': String(3 * 1024 * 1024), 'content-type': 'application/json' } });
      expect((await POST(request)).status).toBe(413);
    });

    it('415 si el Content-Type no es application/json', async () => {
      const response = await POST(new Request(BASE, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(validInput) }));
      expect(response.status).toBe(415);
      expect(await temp.read()).toHaveLength(3);
    });

    it('400 si el JSON está mal formado', async () => {
      const response = await postJson('{ roto');
      expect(response.status).toBe(400);
      expect(await temp.read()).toHaveLength(3);
    });

    it('400 con el campo y el mensaje si se incumple una regla cruzada', async () => {
      const response = await postJson({ ...validInput, equipment: 'smartphone', exposureSeconds: 300 });
      expect(response.status).toBe(400);
      const { issues } = await response.json();
      expect(issues).toEqual([{ path: 'exposureSeconds', message: expect.stringMatching(/smartphone/) }]);
    });

    it('400 si el cliente intenta fijar el slug, y no se invalida nada', async () => {
      const response = await postJson({ ...validInput, slug: 'mi-slug' });
      expect(response.status).toBe(400);
      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('400 si el cliente intenta fijar el id', async () => {
      const response = await postJson({ ...validInput, id: 'obs-jupiter' });
      expect(response.status).toBe(400);
      expect(await temp.read()).toHaveLength(3);
    });
  });

  describe('/api/observations/:id', () => {
    it('GET 200 con una existente y 404 con una inexistente', async () => {
      expect((await getOne(new Request(BASE), context('obs-jupiter'))).status).toBe(200);
      const missing = await getOne(new Request(BASE), context('obs-fantasma'));
      expect(missing.status).toBe(404);
      expect((await missing.json()).message).toMatch(/obs-fantasma/);
    });

    it('GET de un registro corrupto: 409 con un código claro y sin volcar su contenido', async () => {
      const response = await getOne(new Request(BASE), context('obs-corrupta'));
      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ message: expect.stringMatching(/corruptos/), code: 'CORRUPTED_RECORD' });
    });

    it('DELETE 204 sin cuerpo; después GET y DELETE dan 404', async () => {
      const deleted = await DELETE(new Request(BASE), context('obs-perseidas'));
      expect(deleted.status).toBe(204);
      expect(revalidatePath).toHaveBeenCalledWith('/observaciones', 'layout');
      expect(await deleted.text()).toBe('');
      expect((await getOne(new Request(BASE), context('obs-perseidas'))).status).toBe(404);
      expect((await DELETE(new Request(BASE), context('obs-perseidas'))).status).toBe(404);
    });

    it('GET /image sirve el binario con su tipo MIME', async () => {
      const response = await getImage(new Request(BASE), context('obs-jupiter'));
      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe('image/png');
      expect((await getImage(new Request(BASE), context('obs-corrupta'))).status).toBe(409);
      expect((await getImage(new Request(BASE), context('obs-fantasma'))).status).toBe(404);
    });
  });

  describe('PATCH /api/observations/:id', () => {
    it('200 con una corrección parcial: cambia solo lo enviado y conserva el resto', async () => {
      const response = await patchJson('obs-jupiter', { title: 'Júpiter y sus lunas galileanas' });
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({ id: 'obs-jupiter', slug: 'oposicion-de-jupiter', title: 'Júpiter y sus lunas galileanas' });
      expect(revalidatePath).toHaveBeenCalledWith('/');
      expect((await temp.read())[0]).toMatchObject({ title: 'Júpiter y sus lunas galileanas', notes: validInput.notes, email: validInput.email });
    });

    it('400 si se intenta editar un campo no editable o no se envía nada', async () => {
      const notEditable = await patchJson('obs-jupiter', { exposureSeconds: 5 });
      expect(notEditable.status).toBe(400);
      expect((await notEditable.json()).issues[0].message).toMatch(/Campos no editables: exposureSeconds/);
      expect((await patchJson('obs-jupiter', {})).status).toBe(400);
    });

    it('400 si el campo enviado no es válido', async () => {
      const response = await patchJson('obs-jupiter', { title: 'Ju' });
      expect(response.status).toBe(400);
      expect((await response.json()).issues).toEqual([{ path: 'title', message: expect.stringMatching(/al menos 5/) }]);
    });

    it('400 si el registro combinado incumple una regla cruzada', async () => {
      await temp.write([{ id: 'obs-urbana', slug: 'urbana', ...validInput, bortleScale: 8, exposureSeconds: 15 }]);
      const response = await patchJson('obs-urbana', { category: 'cielo-profundo' });
      expect(response.status).toBe(400);
      expect((await response.json()).issues[0].path).toBe('exposureSeconds');
      expect((await temp.read())[0].category).toBe('sistema-solar');
    });

    it('404 si no existe y 409 si el registro guardado está corrupto', async () => {
      expect((await patchJson('obs-fantasma', { title: 'Título nuevo válido' })).status).toBe(404);
      expect((await patchJson('obs-corrupta', { title: 'Título nuevo válido' })).status).toBe(409);
    });
  });
});
