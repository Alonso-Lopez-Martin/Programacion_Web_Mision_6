import { describe, expect, it } from 'vitest';
import { TINY_PNG, validForm, validInput } from '../../../tests/fixtures';
import {
  createObservationSchema,
  getAstrophysicalIssues,
  MAX_IMAGE_DATA_URL_LENGTH,
  observationFormSchema,
  storedObservationSchema,
  toPublicObservation,
  validateObservationsBatch,
} from './observationSchema';

function issuePaths(result: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) {
  return result.error?.issues.map((issue) => issue.path.join('.')) ?? [];
}

describe('observationFormSchema', () => {
  it('acepta una observación completa y permite el teléfono vacío', () => {
    expect(observationFormSchema.safeParse({ ...validForm, phone: '' }).success).toBe(true);
  });

  it('exige aceptar la licencia', () => {
    const result = observationFormSchema.safeParse({ ...validForm, acceptsLicense: false });
    expect(issuePaths(result)).toEqual(['acceptsLicense']);
  });

  it('rechaza NaN en los campos numéricos (input vacío con valueAsNumber)', () => {
    const result = observationFormSchema.safeParse({ ...validForm, exposureSeconds: Number.NaN });
    expect(issuePaths(result)).toContain('exposureSeconds');
  });

  it('rechaza una fecha de captura en el futuro', () => {
    const result = observationFormSchema.safeParse({ ...validForm, capturedAt: '2999-01-01T00:00' });
    expect(issuePaths(result)).toEqual(['capturedAt']);
  });

  it('rechaza imágenes que no son data URL y las que superan el tamaño máximo', () => {
    expect(issuePaths(observationFormSchema.safeParse({ ...validForm, imageDataUrl: '/Jupiter.jpg' }))).toEqual(['imageDataUrl']);
    const huge = `data:image/png;base64,${'A'.repeat(MAX_IMAGE_DATA_URL_LENGTH)}`;
    expect(issuePaths(observationFormSchema.safeParse({ ...validForm, imageDataUrl: huge }))).toEqual(['imageDataUrl']);
  });
});

describe('reglas astrofísicas cruzadas', () => {
  it('smartphone con más de 60 s de exposición: error en exposureSeconds', () => {
    const result = observationFormSchema.safeParse({ ...validForm, equipment: 'smartphone', exposureSeconds: 95 });
    expect(issuePaths(result)).toEqual(['exposureSeconds']);
  });

  it('smartphone con exactamente 60 s es válido (límite incluido)', () => {
    expect(getAstrophysicalIssues({ ...validInput, equipment: 'smartphone', exposureSeconds: 60 })).toEqual([]);
  });

  it('cielo profundo con Bortle > 7 exige al menos 30 s', () => {
    const tooShort = { ...validInput, category: 'cielo-profundo', bortleScale: 8, exposureSeconds: 15 } as const;
    expect(getAstrophysicalIssues(tooShort)).toHaveLength(1);
    expect(getAstrophysicalIssues({ ...tooShort, bortleScale: 7 })).toEqual([]);
    expect(getAstrophysicalIssues({ ...tooShort, exposureSeconds: 30 })).toEqual([]);
  });

  it('las mismas reglas se aplican a los datos guardados', () => {
    const result = storedObservationSchema.safeParse({ id: 'obs-1', slug: 'obs-uno', ...validInput, equipment: 'smartphone', exposureSeconds: 180 });
    expect(result.success).toBe(false);
  });
});

describe('createObservationSchema (cuerpo del POST)', () => {
  it('acepta los datos sin id ni licencia', () => {
    expect(createObservationSchema.safeParse(validInput).success).toBe(true);
  });

  it('rechaza un id enviado por el cliente con un mensaje en español', () => {
    const result = createObservationSchema.safeParse({ id: 'obs-pirata', ...validInput });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toMatch(/id lo asigna el servidor/);
  });
});

describe('validateObservationsBatch y vista pública', () => {
  it('separa válidas y corruptas sin lanzar y describe los campos que fallan', () => {
    const batch = validateObservationsBatch([
      { id: 'obs-ok', slug: 'obs-ok', ...validInput },
      { id: 'obs-mal', slug: 'obs-mal', ...validInput, email: 'sin-arroba', exposureSeconds: -20, bortleScale: 45 },
      'esto ni siquiera es un objeto',
    ]);
    expect(batch.valid.map((obs) => obs.id)).toEqual(['obs-ok']);
    expect(batch.corrupted.map((report) => report.rawId)).toEqual(['obs-mal', 'ID-desconocido']);
    expect(batch.corrupted[0].issues).toEqual(
      expect.arrayContaining([expect.stringMatching(/^Correo electrónico:/), expect.stringMatching(/^Cielo escala Bortle:/)]),
    );
  });

  it('lanza si el archivo no contiene una lista', () => {
    expect(() => validateObservationsBatch({ observations: [] })).toThrow(/lista JSON/);
  });

  it('la vista pública no expone correo, teléfono ni la imagen en base64', () => {
    const publicObs = toPublicObservation({ id: 'obs-1', slug: 'obs-uno', ...validInput, imageDataUrl: TINY_PNG });
    expect(publicObs).not.toHaveProperty('email');
    expect(publicObs).not.toHaveProperty('phone');
    expect(publicObs).not.toHaveProperty('imageDataUrl');
    expect(publicObs.imageUrl).toBe('/api/observations/obs-1/image');
  });
});
