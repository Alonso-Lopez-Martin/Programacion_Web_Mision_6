// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DeletableItem } from './DeletableItem';

// router.refresh() vuelve a pedir los Server Components; aquí se simula haciendo que la
// "lista del servidor" deje de incluir la tarjeta borrada.
const server = vi.hoisted(() => ({ refreshList: () => {} }));
const refresh = vi.fn(() => server.refreshList());
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh, push: vi.fn() }) }));

const fetchMock = vi.fn<typeof fetch>();

function GalleryHarness() {
  const [ids, setIds] = useState(['obs-luna']);
  useEffect(() => {
    server.refreshList = () => setIds([]);
  }, []);
  return (
    <ul>
      {ids.map((id) => (
        <DeletableItem key={id} id={id} title="Luna de Sangre" label="Eliminar captura">
          <p>Contenido de la tarjeta</p>
        </DeletableItem>
      ))}
    </ul>
  );
}

async function confirmDelete() {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Eliminar captura' }));
  await user.click(screen.getByRole('button', { name: 'Sí, borrar' }));
}

describe('<DeletableItem /> (borrado optimista)', () => {
  beforeEach(() => vi.stubGlobal('fetch', fetchMock));

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    refresh.mockClear();
  });

  it('pide confirmación antes de borrar y «Cancelar» no llama a la API', async () => {
    const user = userEvent.setup();
    render(<GalleryHarness />);
    await user.click(screen.getByRole('button', { name: 'Eliminar captura' }));
    expect(screen.getByRole('group', { name: '¿Borrar «Luna de Sangre»?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText('Contenido de la tarjeta')).toBeInTheDocument();
  });

  it('oculta la tarjeta al instante y la anuncia mientras el DELETE está en curso', async () => {
    let finishDelete: (response: Response) => void = () => {};
    fetchMock.mockReturnValue(new Promise<Response>((resolve) => (finishDelete = resolve)));
    render(<GalleryHarness />);
    await confirmDelete();

    expect(screen.queryByText('Contenido de la tarjeta')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('«Luna de Sangre» eliminada del archivo.');
    finishDelete(new Response(null, { status: 204 }));
  });

  it('si el DELETE va bien, refresca los datos del servidor y la tarjeta no vuelve', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    render(<GalleryHarness />);
    await confirmDelete();

    await vi.waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(fetchMock).toHaveBeenCalledWith('/api/observations/obs-luna', { method: 'DELETE' });
    expect(screen.queryByText('Contenido de la tarjeta')).not.toBeInTheDocument();
  });

  it('si el DELETE falla, la tarjeta vuelve y se muestra el motivo', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ message: 'No existe ninguna observación con id «obs-luna».' }), { status: 404 }),
    );
    render(<GalleryHarness />);
    await confirmDelete();

    expect(await screen.findByRole('alert')).toHaveTextContent('No existe ninguna observación');
    expect(screen.getByText('Contenido de la tarjeta')).toBeInTheDocument();
    expect(refresh).not.toHaveBeenCalled();
  });
});
