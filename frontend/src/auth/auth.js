const KEY = "pasteleria_token";

export const getToken = () => localStorage.getItem(KEY);
export const guardarToken = (token) => localStorage.setItem(KEY, token);
export const cerrarSesion = () => localStorage.removeItem(KEY);
// Decodifica el payload del JWT para leer rol y fecha de expiración (exp)
export const getDatosUsuario = () => {
  const token = getToken();
  if (!token) return null;

  try {
    const payloadBase64 = token.split(".")[1];
    const payloadJson = atob(payloadBase64.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(payloadJson);
  } catch (error) {
    cerrarSesion();
    return null;
  }
};

// Verifica que exista el token y que no haya expirado
export const estaLogueado = () => {
  const datos = getDatosUsuario();
  if (!datos) return false;

  // 'exp' viene en segundos; Date.now() en milisegundos
  if (datos.exp && datos.exp * 1000 < Date.now()) {
    cerrarSesion();
    return false;
  }

  return true;
};

// Helper para validar rol (ej. "ADMINISTRADOR" o "ROLE_ADMINISTRADOR")
export const tieneRol = (rolEsperado) => {
  const datos = getDatosUsuario();
  if (!datos) return false;

  const rolToken = datos.rol || datos.role || datos.authorities?.[0] || "";
  return rolToken.includes(rolEsperado);
};