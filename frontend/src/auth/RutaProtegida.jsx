import { Navigate, Outlet } from "react-router-dom";
import { estaLogueado, tieneRol } from "./auth";

export const RutaProtegida = ({ rolRequerido }) => {
  // 1. Si no hay token válido o ya expiró -> al login
  if (!estaLogueado()) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  // 2. Si la ruta pide un rol específico (ej: ADMINISTRADOR) y no coincide -> al home
  if (rolRequerido && !tieneRol(rolRequerido)) {
    return <Navigate to="/" replace />;
  }

  // 3. Si cumple todo -> renderiza la ruta hija
  return <Outlet />;
};