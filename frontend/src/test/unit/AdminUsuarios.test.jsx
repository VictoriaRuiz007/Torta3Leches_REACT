import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import AdminUsuarios from '../../pages/admin-usuarios/admin-usuarios';

// Mock de alert para evitar advertencias de JSDOM
vi.stubGlobal('alert', vi.fn());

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

const USUARIOS_MOCK = [
  {
    run: '306869574',
    nombre: 'Carlos',
    apellidos: 'Gómez',
    correo: 'carlos@duoc.cl',
    tipoUsuario: 'administrador',
    region: 'Metropolitana',
    comuna: 'Santiago',
    direccion: 'Av. Siempre Viva 123'
  },
  {
    run: '16115511K',
    nombre: 'Ana',
    apellidos: 'Pérez',
    correo: 'ana@duoc.cl',
    tipoUsuario: 'cliente',
    region: 'Valparaíso',
    comuna: 'Viña del Mar',
    direccion: 'Calle Valparaíso 456'
  }
];

describe('Testing de Componente y Estilos - AdminUsuarios', () => {
  beforeEach(() => {
    localStorage.clear();

    const adminMock = {
      run: '306869574',
      nombre: 'Admin',
      rol: 'ADMINISTRADOR',
      tipoUsuario: 'administrador'
    };

    // 1. Sembrar token JWT válido que lee authService.js ("pasteleria_token")
    localStorage.setItem('pasteleria_token', crearTokenMock(adminMock));
    localStorage.setItem('usuarioLogueado', JSON.stringify(adminMock));

    // 2. Mockear GET /api/usuarios
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(USUARIOS_MOCK),
        text: () => Promise.resolve(JSON.stringify(USUARIOS_MOCK))
      })
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('debe cargar y renderizar la lista de usuarios desde la API con token JWT', async () => {
    render(
      <BrowserRouter>
        <AdminUsuarios />
      </BrowserRouter>
    );

    // Esperar a que fetch resuelva y renderice la tabla
    expect(await screen.findByText(/Carlos Gómez/i)).toBeInTheDocument();
    expect(screen.getByText('carlos@duoc.cl')).toBeInTheDocument();
    expect(screen.getByText(/Ana Pérez/i)).toBeInTheDocument();
    expect(screen.getByText('ana@duoc.cl')).toBeInTheDocument();

    // Verificar que se envió el header Authorization con Bearer token
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/usuarios$/),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: expect.stringMatching(/^Bearer /)
        })
      })
    );
  });

  it('debe renderizar las acciones con sus respectivas clases de estilo de CSS Modules', async () => {
    render(
      <BrowserRouter>
        <AdminUsuarios />
      </BrowserRouter>
    );

    // Esperar los botones de Editar en la tabla
    const btnsEditar = await screen.findAllByRole('button', { name: /✏️ Editar/i });
    expect(btnsEditar.length).toBe(2);

    // Verificar que apliquen las clases dinámicas con Hash de CSS Modules
    expect(btnsEditar[0].className).toMatch(/btn-accion/);
    expect(btnsEditar[0].className).toMatch(/btn-editar/);
  });
});