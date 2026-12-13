
import api from "./api";

const authService = {
  async login(correo, password) {
    const response = await api.post("/auth/login", {
      correo,
      password,
    });

    return response.data;
  },

  async obtenerPerfil() {
    const response = await api.get("/auth/me");

    return response.data;
  },

  cerrarSesion() {
    sessionStorage.removeItem("adminToken");
  },
};

export default authService;
