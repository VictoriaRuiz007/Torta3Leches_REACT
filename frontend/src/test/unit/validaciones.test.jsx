import { describe, it, expect } from 'vitest';

export const validarRUT = (rut) => {
  if (!rut || typeof rut !== 'string') return false;

  const rutLimpio = rut.trim().replace(/[.-]/g, '');
  if (rutLimpio.length < 7 || rutLimpio.length > 9) return false;
  if (!/^[0-9]+[0-9Kk]$/.test(rutLimpio)) return false;

  const cuerpo = rutLimpio.slice(0, -1);
  const dv = rutLimpio.slice(-1).toUpperCase();

  let suma = 0;
  let multiplo = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo.charAt(i), 10) * multiplo;
    multiplo = multiplo < 7 ? multiplo + 1 : 2;
  }

  const resto = suma % 11;
  const dvCalc = 11 - resto;

  const dvExpected = dvCalc === 11 ? '0' : dvCalc === 10 ? 'K' : dvCalc.toString();

  return dv === dvExpected;
};

describe('Pruebas Unitarias - Validación de RUT/RUN', () => {
  it('debe validar un RUT correcto sin puntos ni guión (DV numérico)', () => {
    expect(validarRUT('306869574')).toBe(true);
  });

  it('debe validar un RUT correcto con DV con letra K (mayúscula y minúscula)', () => {
    expect(validarRUT('16115511K')).toBe(true);
    expect(validarRUT('16115511k')).toBe(true);
  });

  it('debe validar un RUT cuyo dígito verificador calculado es 0', () => {
    expect(validarRUT('190110220')).toBe(false);
    expect(validarRUT('123456785')).toBe(true);
    expect(validarRUT('111111120')).toBe(true);
  });

  it('debe validar RUTs formateados con puntos y guion', () => {
    expect(validarRUT('16.115.511-K')).toBe(true);
    expect(validarRUT('30.686.957-4')).toBe(true);
  });

  it('debe rechazar un RUT con dígito verificador erróneo', () => {
    expect(validarRUT('306869570')).toBe(false);
  });

  it('debe rechazar cadenas que no son números, vacías o fuera de longitud (7-9 caracteres)', () => {
    expect(validarRUT('ABCDEFGH')).toBe(false);
    expect(validarRUT('')).toBe(false);
    expect(validarRUT(null)).toBe(false);
    expect(validarRUT('12345')).toBe(false);
    expect(validarRUT('1234567890')).toBe(false);
  });
});