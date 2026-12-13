// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { storedRecords } from '../../../tests/fixtures';
import { validateObservationsBatch } from '@/lib/schemas/observationSchema';
import { ArchiveStatus } from './ArchiveStatus';

const listObservations = vi.hoisted(() => vi.fn());
vi.mock('@/lib/observations', () => ({ listObservations }));

describe('<ArchiveStatus /> (cabecera de la sección)', () => {
  afterEach(() => {
    listObservations.mockReset();
    vi.restoreAllMocks();
  });

  it('resume el archivo con plurales correctos y los registros bloqueados', async () => {
    listObservations.mockResolvedValue(validateObservationsBatch(storedRecords));
    render(await ArchiveStatus());
    const status = screen.getByRole('list', { name: 'Estado del archivo' });
    expect(status).toHaveTextContent('2 capturas validadas');
    expect(status).toHaveTextContent('1 país');
    expect(status).toHaveTextContent('1 bloqueado por Zod');
  });

  it('si la lectura falla, muestra un aviso en lugar de lanzar el error al layout', async () => {
    listObservations.mockRejectedValue(new Error('JSON dañado'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(await ArchiveStatus());
    expect(screen.getByText('Estado del archivo no disponible ahora mismo.')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Estado del archivo' })).not.toBeInTheDocument();
  });
});
