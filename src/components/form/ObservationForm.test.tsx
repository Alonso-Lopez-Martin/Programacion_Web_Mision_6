// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TINY_PNG, validInput } from '../../../tests/fixtures';
import { DEMO_MODE_MESSAGE } from '@/lib/messages';
import { ObservationForm } from './ObservationForm';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh, push: vi.fn() }) }));

// jsdom no tiene canvas: la compresión se sustituye por un resultado fijo.
vi.mock('@/lib/image/compressImage', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/image/compressImage')>()),
  compressImage: vi.fn(async () => ({ dataUrl: TINY_PNG, width: 1, height: 1, bytes: 68 })),
}));

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Nombre *'), validInput.observerName);
  await user.type(screen.getByLabelText('Apellidos *'), validInput.observerSurname);
  await user.type(screen.getByLabelText('Correo electrónico *'), validInput.email);
  await user.type(screen.getByLabelText('Título del evento o astro *'), validInput.title);
  await user.type(screen.getByLabelText('Región u observatorio *'), validInput.location);
  fireEvent.change(screen.getByLabelText('Fecha y hora local *'), { target: { value: validInput.capturedAt } });
  await user.upload(screen.getByLabelText(/arrastra aquí tu astrofotografía/), new File(['x'], 'jupiter.png', { type: 'image/png' }));
  await user.type(screen.getByLabelText(/Notas técnicas/), validInput.notes);
  await user.click(screen.getByLabelText(/Confirmo que soy autor/));
}

describe('<ObservationForm />', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    refresh.mockReset();
  });

  it('al enviarlo vacío muestra el resumen de errores, le da el foco y no llama a la API', async () => {
    const user = userEvent.setup();
    render(<ObservationForm />);

    await user.click(screen.getByRole('button', { name: 'Publicar en el archivo' }));

    const summary = await screen.findByRole('heading', { name: /Revisa los \d+ campos marcados/ });
    await waitFor(() => expect(summary.parentElement).toHaveFocus());
    expect(screen.getByLabelText('Nombre *')).toHaveAttribute('aria-invalid', 'true');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('cada error del resumen lleva el foco a su campo', async () => {
    const user = userEvent.setup();
    render(<ObservationForm />);
    await user.click(screen.getByRole('button', { name: 'Publicar en el archivo' }));

    await user.click(await screen.findByRole('button', { name: /Correo electrónico:/ }));

    expect(screen.getByLabelText('Correo electrónico *')).toHaveFocus();
  });

  it('envía los datos sin la licencia y anuncia el éxito con enlace a la ficha', async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, { id: 'obs-nueva', slug: 'oposicion-de-jupiter', title: validInput.title }));
    const user = userEvent.setup();
    render(<ObservationForm />);

    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Publicar en el archivo' }));

    const banner = (await screen.findByText(/Observación publicada/)).closest('[role="status"]');
    await waitFor(() => expect(banner).toHaveFocus());
    expect(screen.getByRole('link', { name: 'Ver su ficha' })).toHaveAttribute('href', '/observaciones/oposicion-de-jupiter');
    const sent = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(sent).toMatchObject({ title: validInput.title, imageDataUrl: TINY_PNG });
    expect(sent).not.toHaveProperty('acceptsLicense');
    expect(refresh).toHaveBeenCalled();
    expect(screen.getByLabelText('Nombre *')).toHaveValue('');
  });

  it('pinta en su campo los errores de validación que devuelve el servidor', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(400, {
        message: 'La observación no supera la validación.',
        issues: [{ path: 'title', message: 'Ya existe una captura con ese título' }],
      }),
    );
    const user = userEvent.setup();
    render(<ObservationForm />);

    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Publicar en el archivo' }));

    expect(await screen.findByRole('button', { name: /Título del evento o astro: Ya existe/ })).toBeInTheDocument();
    expect(screen.getByLabelText('Título del evento o astro *')).toHaveAttribute('aria-invalid', 'true');
  });

  it('en modo demo (503) avisa sin borrar lo escrito', async () => {
    fetchMock.mockResolvedValue(jsonResponse(503, { message: DEMO_MODE_MESSAGE, code: 'READ_ONLY_DEMO' }));
    const user = userEvent.setup();
    render(<ObservationForm />);

    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Publicar en el archivo' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Modo demo');
    expect(screen.getByLabelText('Nombre *')).toHaveValue(validInput.observerName);
  });

  it('si falla la red ofrece reintentar y el reintento funciona', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    fetchMock.mockResolvedValueOnce(jsonResponse(201, { id: 'obs-nueva', slug: 'oposicion-de-jupiter', title: validInput.title }));
    const user = userEvent.setup();
    render(<ObservationForm />);

    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Publicar en el archivo' }));
    await user.click(await screen.findByRole('button', { name: 'Reintentar envío' }));

    expect(await screen.findByText(/Observación publicada/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
