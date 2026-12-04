import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import AdminProductos from '../../pages/admin-productos/admin-productos';
import { renderWithRouter } from '../helpers/renderWithRouter';
import { seedLocalStorage } from '../helpers/localStorageMock.mjs';

const crearTokenMock = (payload) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify({
    exp: Math.floor(Date.now() / 1000) + 3600,
    ...payload
  }))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${header}.${body}.firma_mock`;
};

describe('Testing de Componente y Estilos - AdminProductos', () => {
  const productosMock = [
    {
      id: 1,
      codigo: 'BER01',
      nombre: 'Berlín Pastelero',
      precio: 1000,
      stock: 5,
      stockCritico: 10,
      categoria: 'Pastelería'
    }
  ];

  beforeEach(() => {
    localStorage.clear();

    const adminMock = { nombre: 'Admin', rol: 'ADMINISTRADOR', tipoUsuario: 'administrador' };
    localStorage.setItem('pasteleria_token', crearTokenMock(adminMock));
    seedLocalStorage('usuarioLogueado', adminMock);

    // Mockear respuesta de GET /api/productos
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(productosMock),
        text: () => Promise.resolve(JSON.stringify(productosMock))
      })
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('debe renderizar la tabla con las clases de CSS Modules', async () => {
    renderWithRouter(<AdminProductos />);

    // Esperar de forma asíncrona a que fetch resuelva y renderice la fila
    const celdaNombre = await screen.findByText('Berlín Pastelero');
    expect(celdaNombre).toBeInTheDocument();

    // Comprobar que los botones tienen las clases de acciones
    const btnEditar = screen.getByText(/✏️ Editar/i);
    expect(btnEditar.className).toMatch(/btn-accion/);
    expect(btnEditar.className).toMatch(/btn-editar/);
  });
});