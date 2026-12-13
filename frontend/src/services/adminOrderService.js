
import api from "./api";

const adminOrderService = {
  async obtenerTodos(estado = "") {
    const params = estado ? { estado } : {};

    const response = await api.get("/pedidos/admin", {
      params,
    });

    return response.data.pedidos || [];
  },

  async actualizarEstado(id, estado) {
    const response = await api.patch(
      `/pedidos/${id}/estado`,
      { estado }
    );

    return response.data.pedido;
  },
};

export default adminOrderService;
