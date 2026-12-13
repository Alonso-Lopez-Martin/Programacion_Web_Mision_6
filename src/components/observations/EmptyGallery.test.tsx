// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyGallery } from './EmptyGallery';

describe('<EmptyGallery />', () => {
  it('sin filtro invita a estrenar el archivo y no ofrece quitar filtros', () => {
    render(<EmptyGallery category={null} />);
    expect(screen.getByRole('heading', { name: /esperando su primera captura/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Publicar una captura' })).toHaveAttribute('href', '/observaciones/nueva');
    expect(screen.queryByRole('link', { name: 'Ver todas las categorías' })).not.toBeInTheDocument();
  });

  it('con filtro nombra la categoría y permite volver a verlas todas', () => {
    render(<EmptyGallery category="lluvia-meteoros" />);
    expect(screen.getByRole('heading', { name: /capturas de lluvia de meteoros/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver todas las categorías' })).toHaveAttribute('href', '/observaciones');
  });
});
