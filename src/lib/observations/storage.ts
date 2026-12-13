import 'server-only';
import { readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Capa más baja: lee y escribe el archivo `data/observaciones.json`. Nadie fuera de
// lib/observations/ toca el sistema de archivos.

export class StorageReadError extends Error {
  constructor(cause: unknown) {
    super('No se pudo leer el archivo de observaciones.', { cause });
    this.name = 'StorageReadError';
  }
}

// En Vercel el sistema de archivos es de solo lectura: escribir falla con EROFS.
export class ReadOnlyStorageError extends Error {
  constructor(cause: unknown) {
    super('El almacenamiento de observaciones es de solo lectura.', { cause });
    this.name = 'ReadOnlyStorageError';
  }
}

const READ_ONLY_CODES = new Set(['EROFS', 'EACCES', 'EPERM']);

export function isReadOnlyError(error: unknown): boolean {
  const code = (error as NodeJS.ErrnoException | null)?.code;
  return typeof code === 'string' && READ_ONLY_CODES.has(code);
}

// Ruta configurable para que los tests trabajen sobre una copia temporal.
export function dataFilePath(): string {
  return process.env.OBSERVATIONS_DATA_FILE ?? path.join(process.cwd(), 'data', 'observaciones.json');
}

// Versión del archivo (ruta + fecha de modificación + tamaño), o null si no existe.
export async function fileVersion(): Promise<string | null> {
  const file = dataFilePath();
  try {
    const info = await stat(/* turbopackIgnore: true */ file);
    return `${file}:${info.mtimeMs}:${info.size}`;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw new StorageReadError(error);
  }
}

export async function readRawRecords(): Promise<unknown[]> {
  let text: string;
  try {
    // La ruta es dinámica (variable de entorno en los tests): se excluye del trazado de Turbopack
    // y `data/` se incluye explícitamente con outputFileTracingIncludes en next.config.ts.
    text = await readFile(/* turbopackIgnore: true */ dataFilePath(), 'utf-8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw new StorageReadError(error);
  }
  try {
    const parsed: unknown = JSON.parse(text);
    if (!Array.isArray(parsed)) throw new Error('El JSON no es una lista');
    return parsed;
  } catch (error) {
    throw new StorageReadError(error);
  }
}

// Escritura atómica (archivo temporal + rename) y en cola, para que dos peticiones
// simultáneas no se pisen ni dejen el JSON a medias.
let writeQueue: Promise<unknown> = Promise.resolve();

export type RecordsChange<T> = (records: unknown[]) => { records: unknown[] | null; result: T };

// Si `change` devuelve `records: null` no hay nada que guardar y no se escribe.
export function updateRecords<T>(change: RecordsChange<T>): Promise<T> {
  const task = writeQueue.then(async () => {
    const { records, result } = change(await readRawRecords());
    if (records === null) return result;
    const file = dataFilePath();
    const tempFile = `${file}.${process.pid}.tmp`;
    try {
      await writeFile(tempFile, `${JSON.stringify(records, null, 2)}\n`, 'utf-8');
      await rename(tempFile, file);
    } catch (error) {
      if (isReadOnlyError(error)) throw new ReadOnlyStorageError(error);
      throw error;
    }
    return result;
  });
  writeQueue = task.catch(() => undefined);
  return task;
}

export function recordId(record: unknown): string | null {
  const id = (record as { id?: unknown } | null)?.id;
  return typeof id === 'string' ? id : null;
}
