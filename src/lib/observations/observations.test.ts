import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTempDataFile, validInput } from '../../../tests/fixtures';

// Permite simular un sistema de archivos de solo lectura (como en Vercel) en un test concreto.
const fsControl = vi.hoisted(() => ({ failWritesWith: null as string | null, reads: 0 }));

vi.mock('node:fs/promises', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs/promises')>();
  return {
    ...actual,
    readFile: ((...args: Parameters<typeof actual.readFile>) => {
      fsControl.reads += 1;
      return actual.readFile(...args);
    }) as typeof actual.readFile,
    writeFile: (async (...args: Parameters<typeof actual.writeFile>) => {
      if (fsControl.failWritesWith) throw Object.assign(new Error('fs falso'), { code: fsControl.failWritesWith });
      return actual.writeFile(...args);
    }) as typeof actual.writeFile,
  };
});

const store = await import('./index');

describe('lib/observations', () => {
  let temp: Awaited<ReturnType<typeof useTempDataFile>>;

  beforeEach(async () => {
    temp = await useTempDataFile();
  });

  afterEach(async () => {
    fsControl.failWritesWith = null;
    await temp.cleanup();
  });

  it('lista las válidas y aparta las corruptas', async () => {
    const batch = await store.listObservations();
    expect(batch.valid.map((obs) => obs.id)).toEqual(['obs-jupiter', 'obs-perseidas']);
    expect(batch.corrupted.map((report) => report.rawId)).toEqual(['obs-corrupta']);
  });

  it('filtra por categoría (incluidos los registros corruptos de esa categoría)', async () => {
    const meteoros = await store.listObservations('lluvia-meteoros');
    expect(meteoros.valid.map((obs) => obs.id)).toEqual(['obs-perseidas']);
    expect(meteoros.corrupted).toEqual([]);

    const solar = await store.listObservations('sistema-solar');
    expect(solar.corrupted.map((report) => report.rawId)).toEqual(['obs-corrupta']);
  });

  it('getGallery filtra y cuenta todas las categorías con una sola lectura del archivo', async () => {
    fsControl.reads = 0;
    const gallery = await store.getGallery('lluvia-meteoros');
    expect(gallery.valid.map((obs) => obs.id)).toEqual(['obs-perseidas']);
    expect(gallery.counts).toEqual({ 'sistema-solar': 1, 'lluvia-meteoros': 1 });
    expect(fsControl.reads).toBe(1);
  });

  it('devuelve una lista vacía si el archivo todavía no existe', async () => {
    process.env.OBSERVATIONS_DATA_FILE = `${temp.file}.no-existe`;
    await expect(store.listObservations()).resolves.toEqual({ valid: [], corrupted: [] });
  });

  it('lanza StorageReadError si el JSON está dañado', async () => {
    const { writeFile } = await import('node:fs/promises');
    await writeFile(temp.file, '{ esto no es json', 'utf-8');
    await expect(store.listObservations()).rejects.toBeInstanceOf(store.StorageReadError);
  });

  it('getObservation distingue válida, corrupta e inexistente', async () => {
    expect((await store.getObservation('obs-jupiter'))?.status).toBe('valid');
    expect((await store.getObservation('obs-corrupta'))?.status).toBe('corrupted');
    expect(await store.getObservation('obs-fantasma')).toBeNull();
  });

  it('createObservation asigna un id nuevo y guarda la observación la primera', async () => {
    const created = await store.createObservation({ ...validInput, title: 'Nebulosa de Orión' });
    expect(created.id).toMatch(/^obs-[0-9a-f-]{36}$/);
    const saved = await temp.read();
    expect(saved).toHaveLength(4);
    expect(saved[0]).toMatchObject({ id: created.id, title: 'Nebulosa de Orión' });
  });

  it('dos altas simultáneas no se pisan', async () => {
    await Promise.all([
      store.createObservation({ ...validInput, title: 'Alta simultánea A' }),
      store.createObservation({ ...validInput, title: 'Alta simultánea B' }),
    ]);
    const titles = (await temp.read()).map((record) => record.title);
    expect(titles).toEqual(expect.arrayContaining(['Alta simultánea A', 'Alta simultánea B']));
    expect(titles).toHaveLength(5);
  });

  it('deleteObservation borra el registro y devuelve false si no existía', async () => {
    await expect(store.deleteObservation('obs-perseidas')).resolves.toBe(true);
    expect((await temp.read()).map((record) => record.id)).toEqual(['obs-jupiter', 'obs-corrupta']);
    await expect(store.deleteObservation('obs-perseidas')).resolves.toBe(false);
  });

  it('con el disco en solo lectura lanza ReadOnlyStorageError y no cambia nada', async () => {
    fsControl.failWritesWith = 'EROFS';
    await expect(store.createObservation(validInput)).rejects.toBeInstanceOf(store.ReadOnlyStorageError);
    expect(await temp.read()).toHaveLength(3);
  });

  it('getObservationImage decodifica la imagen de una observación válida', async () => {
    const result = await store.getObservationImage('obs-jupiter');
    if (result.status !== 'ok') throw new Error('se esperaba una imagen');
    expect(result.image.contentType).toBe('image/png');
    expect(result.image.bytes.subarray(1, 4).toString()).toBe('PNG');
    expect(await store.getObservationImage('obs-corrupta')).toEqual({ status: 'corrupted' });
    expect(await store.getObservationImage('obs-fantasma')).toEqual({ status: 'not-found' });
  });

  describe('slugs y URL pública', () => {
    it('resuelve por slug, redirige desde el id antiguo y deja los corruptos accesibles por id', async () => {
      expect(await store.resolveObservationParam('perseidas-sobre-teruel')).toMatchObject({
        status: 'valid',
        observation: { id: 'obs-perseidas' },
      });
      expect(await store.resolveObservationParam('obs-perseidas')).toEqual({ status: 'moved', slug: 'perseidas-sobre-teruel' });
      expect((await store.resolveObservationParam('obs-corrupta'))?.status).toBe('corrupted');
      expect(await store.resolveObservationParam('no-existe')).toBeNull();
    });

    it('createObservation asigna un slug único a partir del título', async () => {
      const first = await store.createObservation({ ...validInput, title: 'Perseidas sobre Teruel' });
      const second = await store.createObservation({ ...validInput, title: 'Perseidas sobre Teruel' });
      expect([first.slug, second.slug]).toEqual(['perseidas-sobre-teruel-2', 'perseidas-sobre-teruel-3']);
    });

    it('el slug no cambia al corregir el título', async () => {
      const result = await store.updateObservation('obs-perseidas', { title: 'Perseidas desde Javalambre' });
      expect(result).toMatchObject({ status: 'updated', observation: { slug: 'perseidas-sobre-teruel' } });
      expect(await store.resolveObservationParam('perseidas-sobre-teruel')).toMatchObject({
        observation: { title: 'Perseidas desde Javalambre' },
      });
    });
  });

  describe('instantánea en memoria', () => {
    it('lecturas seguidas sin cambios en el archivo no vuelven a leerlo', async () => {
      await store.getObservation('obs-jupiter');
      fsControl.reads = 0;
      await store.getObservation('obs-perseidas');
      await store.listObservations();
      await store.getObservationImage('obs-jupiter');
      expect(fsControl.reads).toBe(0);
    });

    it('tras escribir, la siguiente lectura ve el cambio', async () => {
      await store.listObservations();
      await store.deleteObservation('obs-jupiter');
      expect(await store.getObservation('obs-jupiter')).toBeNull();
      expect((await store.listObservations()).valid.map((obs) => obs.id)).toEqual(['obs-perseidas']);
    });

    it('detecta que el archivo se ha editado por fuera', async () => {
      await store.listObservations();
      await temp.write([{ id: 'obs-nueva', slug: 'editada-a-mano', ...validInput, title: 'Editada a mano' }]);
      expect((await store.listObservations()).valid.map((obs) => obs.title)).toEqual(['Editada a mano']);
    });
  });
});
