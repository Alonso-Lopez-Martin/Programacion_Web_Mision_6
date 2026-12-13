// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EditObservationForm } from './EditObservationForm';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh, push: vi.fn() }) }));

const fetchMock = vi.fn<typeof fetch>();

const initialValues = {
  title: 'Luna de Sangre',
  category: 'eclipse-transito',
  country: 'España',
  location: 'Sierra de Gredos, Ávila',
  notes: 'Tomé la foto durante el eclipse lunar con un adaptador.',
} as const;

function renderForm(onSaved = vi.fn()) {
  render(<EditObservationForm id="obs-luna" initialValues={initialValues} onSaved={onSaved} onCancel={vi.fn()} />);
  return onSaved;
}

describe('<EditObservationForm />', () => {
  beforeEach(() => vi.stubGlobal('fetch', fetchMock));

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    refresh.mockReset();
  });

  it('no deja guardar mientras no haya cambios', () => {
    renderForm();
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeDisabled();
  });

  it('envía por PATCH solo los campos modificados y refresca la ficha', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ id: 'obs-luna', slug: 'luna-de-sangre', ...initialValues, location: 'Hoyos del Espino, Ávila' }), {
        status: 200,
      }),
    );
    const user = userEvent.setup();
    const onSaved = renderForm();

    const location = screen.getByLabelText('Región u observatorio *');
    await user.clear(location);
    await user.type(location, 'Hoyos del Espino, Ávila');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    // El panel recibe la ficha tal como la devuelve el API (no lo escrito en el formulario).
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith({ ...initialValues, location: 'Hoyos del Espino, Ávila' }));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/observations/obs-luna');
    expect(init?.method).toBe('PATCH');
    expect(JSON.parse(String(init?.body))).toEqual({ location: 'Hoyos del Espino, Ávila' });
    expect(refresh).toHaveBeenCalled();
  });

  it('valida en el cliente antes de llamar a la API', async () => {
    const user = userEvent.setup();
    renderForm();
    await user.clear(screen.getByLabelText('Título *'));
    await user.type(screen.getByLabelText('Título *'), 'Lu');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByText(/al menos 5 caracteres/)).toBeInTheDocument();
    expect(screen.getByLabelText('Título *')).toHaveAttribute('aria-invalid', 'true');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('muestra las reglas cruzadas que rechaza el servidor aunque no sean de un campo editable', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          message: 'Con esos cambios la observación dejaría de ser válida.',
          issues: [{ path: 'exposureSeconds', message: 'En cielo urbano (Bortle > 7), un objeto de cielo profundo exige al menos 30 s de integración' }],
        }),
        { status: 400 },
      ),
    );
    const user = userEvent.setup();
    const onSaved = renderForm();
    await user.selectOptions(screen.getByLabelText('Categoría *'), 'cielo-profundo');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('dejaría de ser válida');
    expect(alert).toHaveTextContent('exige al menos 30 s');
    expect(onSaved).not.toHaveBeenCalled();
  });
});
