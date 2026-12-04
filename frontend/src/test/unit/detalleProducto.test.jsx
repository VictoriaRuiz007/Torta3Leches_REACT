import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import DetalleProducto from '../../pages/detalle-producto/detalle-producto';

const PRODUCTO_MOCK = {
  id: 1,
  codigo: 'TC001',
  nombre: 'Torta Cuadrada de Chocolate',
  descripcion: 'Torta rica en cacao con relleno de ganache.',
  precio: 45000,
  stock: 10,
  categoria: 'Tortas Cuadradas',
  imagen: '/img/torta-chocolate.jpg'
};

describe('Testing de Componente - DetalleProducto', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('debe mostrar mensaje de "Producto no encontrado" para un ID inexistente', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ mensaje: 'No encontrado' })
      })
    );

    render(
      <MemoryRouter initialEntries={['/detalle-producto/999']}>
        <Routes>
          <Route path="/detalle-producto/:idProducto" element={<DetalleProducto />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Producto no encontrado/i)).toBeInTheDocument();
  });

  it('debe renderizar la información correcta cuando el producto existe', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(PRODUCTO_MOCK)
      })
    );

    render(
      <MemoryRouter initialEntries={['/detalle-producto/1']}>
        <Routes>
          <Route path="/detalle-producto/:idProducto" element={<DetalleProducto />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('Torta Cuadrada de Chocolate')).toBeInTheDocument();
    expect(screen.getByText(/Torta rica en cacao con relleno de ganache/i)).toBeInTheDocument();
    expect(screen.getByText('$45.000')).toBeInTheDocument();
  });

  it('debe añadir el producto al carrito en localStorage al hacer clic en el botón', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(PRODUCTO_MOCK)
      })
    );

    render(
      <MemoryRouter initialEntries={['/detalle-producto/1']}>
        <Routes>
          <Route path="/detalle-producto/:idProducto" element={<DetalleProducto />} />
        </Routes>
      </MemoryRouter>
    );

    const btnAgregar = await screen.findByRole('button', { name: /Añadir al Carrito/i });
    fireEvent.click(btnAgregar);

    const carritoGuardado = JSON.parse(localStorage.getItem('carrito'));
    expect(carritoGuardado).toHaveLength(1);
    expect(carritoGuardado[0].id).toBe(1);
  });
});