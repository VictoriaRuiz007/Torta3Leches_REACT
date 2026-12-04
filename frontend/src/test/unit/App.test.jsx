import { render, screen } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import App from '../../App';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();

    // Mockear fetch global para la petición inicial de /productos en Inicio
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
        text: () => Promise.resolve('[]')
      })
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renderiza la aplicación y la vista inicial sin errores', async () => {
    render(<App />);

    expect(document.body).toBeInTheDocument();
    expect(await screen.findByText(/Nuestros Productos/i)).toBeInTheDocument();
  });
});