import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Carrito from '../../pages/carrito/carrito';

vi.stubGlobal('alert', vi.fn());

const crearTokenMock = (payload) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(
    JSON.stringify({
      exp: Math.floor(Date.now() / 1000) + 3600,
      ...payload
    })
  )
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${header}.${body}.firma_mock`;
};

describe('Pruebas Unitarias y de Integración - Carrito', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('debe agregar un nuevo producto al carrito con cantidad 1', () => {
    const producto = { id: 1, nombre: 'Torta de Chocolate', precio: 45000 };
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];

    const nuevoCarrito = [...carrito, { ...producto, cantidad: 1 }];
    localStorage.setItem('carrito', JSON.stringify(nuevoCarrito));

    const carritoGuardado = JSON.parse(localStorage.getItem('carrito'));
    expect(carritoGuardado).toHaveLength(1);
    expect(carritoGuardado[0].cantidad).toBe(1);
    expect(carritoGuardado[0].nombre).toBe('Torta de Chocolate');
  });

  it('debe incrementar la cantidad si el producto ya existe en el carrito', () => {
    const producto = { id: 1, nombre: 'Torta de Chocolate', precio: 45000, cantidad: 1 };
    localStorage.setItem('carrito', JSON.stringify([producto]));

    const carrito = JSON.parse(localStorage.getItem('carrito'));
    const carritoActualizado = carrito.map((p) =>
      p.id === producto.id ? { ...p, cantidad: p.cantidad + 1 } : p
    );

    localStorage.setItem('carrito', JSON.stringify(carritoActualizado));

    const guardado = JSON.parse(localStorage.getItem('carrito'));
    expect(guardado[0].cantidad).toBe(2);
  });

  it('debe calcular correctamente el total de la compra', () => {
    const carritoMock = [
      { id: 1, precio: 45000, cantidad: 2 },
      { id: 2, precio: 5000, cantidad: 3 }
    ];

    const total = carritoMock.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
    expect(total).toBe(105000);
  });

  it('no debe permitir finalizar compra si no hay sesión JWT activa', () => {
    localStorage.setItem(
      'carrito',
      JSON.stringify([{ id: 1, nombre: 'Torta de Chocolate', precio: 45000, cantidad: 1 }])
    );

    global.fetch = vi.fn();

    render(
      <MemoryRouter>
        <Carrito />
      </MemoryRouter>
    );

    const btnComprar = screen.getByRole('button', { name: /Finalizar Compra/i });
    fireEvent.click(btnComprar);

    expect(window.alert).toHaveBeenCalledWith('Debes iniciar sesión para finalizar tu compra.');
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('debe crear el pedido enviando el token JWT de un usuario cliente', async () => {
    const clienteMock = {
      run: '19011022K',
      nombre: 'Ash Ketchum',
      correo: 'ash@gmail.com',
      rol: 'CLIENTE'
    };

    localStorage.setItem('pasteleria_token', crearTokenMock(clienteMock));
    localStorage.setItem('usuarioLogueado', JSON.stringify(clienteMock));
    localStorage.setItem(
      'carrito',
      JSON.stringify([{ id: 1, nombre: 'Torta de Chocolate', precio: 45000, cantidad: 2 }])
    );

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        text: () => Promise.resolve(JSON.stringify({ id: 77 }))
      })
    );

    render(
      <MemoryRouter>
        <Carrito />
      </MemoryRouter>
    );

    const btnComprar = screen.getByRole('button', { name: /Finalizar Compra/i });
    fireEvent.click(btnComprar);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringMatching(/\/pedidos$/),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: expect.stringMatching(/^Bearer /)
          }),
          body: JSON.stringify({
            usuarioRun: '19011022K',
            items: [{ productoId: 1, cantidad: 2 }]
          })
        })
      );
    });

    expect(JSON.parse(localStorage.getItem('carrito'))).toEqual([]);
  });
});