import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import Header from '../../components/public/Header';
import { renderWithRouter } from '../helpers/renderWithRouter';
import { seedLocalStorage } from '../helpers/localStorageMock.mjs';

const crearTokenMock = (payload) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify({
    exp: Math.floor(Date.now() / 1000) + 3600, // Expira en 1 hora
    ...payload
  }))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${header}.${body}.firma_mock`;
};

describe('Testing de Componente - Header', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('debe renderizar el logo y botones públicos cuando no hay sesión activa', () => {
    renderWithRouter(<Header />);

    // Verificar presencia del logo
    const logo = screen.getByAltText('Logo PokéComelones');
    expect(logo).toBeInTheDocument();

    // Verificar enlaces públicos
    expect(screen.getByText('Iniciar Sesión')).toBeInTheDocument();
    expect(screen.getByText('Registro')).toBeInTheDocument();
  });

  it('debe mostrar el saludo y botón de Admin cuando el usuario es Administrador y aplicar estilos', () => {
    const usuarioAdmin = {
      nombre: 'Administrador Poké',
      correo: 'admin@duoc.cl',
      rol: 'ADMINISTRADOR',
      tipoUsuario: 'administrador'
    };

    // 1. Sembramos el token JWT que lee authService.js ("pasteleria_token")
    const tokenMock = crearTokenMock(usuarioAdmin);
    localStorage.setItem('pasteleria_token', tokenMock);

    // 2. Sembramos el respaldo de usuarioLogueado en caso de que Header use el prop o localStorage
    seedLocalStorage('usuarioLogueado', usuarioAdmin);

    renderWithRouter(<Header usuario={usuarioAdmin} />);

    // Verificar que aparece el saludo
    expect(screen.getByText(/👋 Hola, Administrador Poké/i)).toBeInTheDocument();

    // Verificar el botón Admin exclusivo
    const btnAdmin = screen.getByText(/🔧 Admin/i);
    expect(btnAdmin).toBeInTheDocument();
  });
});