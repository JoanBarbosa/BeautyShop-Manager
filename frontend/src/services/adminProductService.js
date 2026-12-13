
import api from "./api";

const adminProductService = {
  // Consultar todos los productos, incluidos los inactivos.
  async obtenerTodos() {
    const response = await api.get("/productos/admin");
    return response.data.productos || [];
  },

  // Crear producto.
  async crear(datos) {
    const response = await api.post("/productos", datos);
    return response.data.producto;
  },

  // Actualizar producto.
  async actualizar(id, datos) {
    const response = await api.patch(`/productos/${id}`, datos);
    return response.data.producto;
  },

  // Activar o desactivar producto.
  async cambiarEstado(id, activo) {
    const response = await api.patch(
      `/productos/${id}/estado`,
      { activo }
    );

    return response.data.producto;
  },
};

export default adminProductService;
