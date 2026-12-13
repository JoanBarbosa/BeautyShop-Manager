
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";
import authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Comprobar si existe una sesión al cargar la aplicación.
  useEffect(() => {
    const verificarSesion = async () => {
      const token = sessionStorage.getItem("adminToken");

      if (!token) {
        setCargando(false);
        return;
      }

      try {
        const respuesta = await api.get("/auth/me");
        setUsuario(respuesta.data.usuario);
      } catch (error) {
        authService.cerrarSesion();
        setUsuario(null);
      } finally {
        setCargando(false);
      }
    };

    verificarSesion();
  }, []);

  // Iniciar sesión.
  const iniciarSesion = async (correo, password) => {
    const respuesta = await authService.login(correo, password);

    sessionStorage.setItem("adminToken", respuesta.token);
    setUsuario(respuesta.usuario);

    return respuesta;
  };

  // Cerrar sesión.
  const cerrarSesion = () => {
    authService.cerrarSesion();
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        autenticado: Boolean(usuario),
        cargando,
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error(
      "useAuth debe utilizarse dentro de AuthProvider."
    );
  }

  return contexto;
}
