
import { useEffect, useMemo, useState } from "react";
import adminOrderService from "../../services/adminOrderService";
import "./AdminOrdersPage.css";

const estadosPedido = [
  { valor: "pendiente_calculo_envio", texto: "Pendiente de envío" },
  { valor: "pendiente_pago", texto: "Pendiente de pago" },
  { valor: "pagado", texto: "Pagado" },
  { valor: "en_preparacion", texto: "En preparación" },
  { valor: "enviado", texto: "Enviado" },
  { valor: "entregado", texto: "Entregado" },
  { valor: "cancelado", texto: "Cancelado" },
];

const formatoMoneda = (valor) =>
  valor == null
    ? "Pendiente"
    : new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0,
      }).format(valor);

const formatoFecha = (fecha) =>
  new Date(fecha).toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const nombreEstado = (estado) =>
  estadosPedido.find((item) => item.valor === estado)?.texto || estado;

export default function AdminOrdersPage() {
  const [pedidos, setPedidos] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [actualizandoId, setActualizandoId] = useState(null);

  useEffect(() => {
    cargarPedidos();
  }, []);

  const cargarPedidos = async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await adminOrderService.obtenerTodos();
      setPedidos(datos);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "No fue posible cargar los pedidos."
      );
    } finally {
      setCargando(false);
    }
  };

  const pedidosFiltrados = useMemo(() => {
    if (filtroEstado === "todos") return pedidos;

    return pedidos.filter(
      (pedido) => pedido.estado === filtroEstado
    );
  }, [pedidos, filtroEstado]);

  const pendientes = pedidos.filter(
    (pedido) =>
      pedido.estado === "pendiente_calculo_envio" ||
      pedido.estado === "pendiente_pago"
  ).length;

  const pagados = pedidos.filter(
    (pedido) => pedido.pago?.estado === "aprobado"
  ).length;

  const actualizarEstado = async (pedido, nuevoEstado) => {
    if (pedido.estado === nuevoEstado) return;

    try {
      setActualizandoId(pedido._id);
      setError("");

      const pedidoActualizado =
        await adminOrderService.actualizarEstado(
          pedido._id,
          nuevoEstado
        );

      setPedidos((actuales) =>
        actuales.map((item) =>
          item._id === pedido._id
            ? pedidoActualizado || {
                ...item,
                estado: nuevoEstado,
              }
            : item
        )
      );

      setPedidoSeleccionado((actual) =>
        actual?._id === pedido._id
          ? pedidoActualizado || {
              ...actual,
              estado: nuevoEstado,
            }
          : actual
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "No fue posible actualizar el estado del pedido."
      );
    } finally {
      setActualizandoId(null);
    }
  };

  return (
    <main className="admin-orders-page">
      <header className="orders-header">
        <div>
          <span className="orders-breadcrumb">
            Administración / Pedidos
          </span>
          <h1>Gestión de pedidos</h1>
          <p>
            Consulta las compras realizadas en Aura Jolie
            y administra su estado.
          </p>
        </div>

        <button
          className="orders-refresh-button"
          onClick={cargarPedidos}
          disabled={cargando}
        >
          ↻ {cargando ? "Cargando..." : "Actualizar"}
        </button>
      </header>

      {error && (
        <div className="orders-error">
          {error}
        </div>
      )}

      <section className="orders-summary">
        <article className="orders-summary-card">
          <span>Total de pedidos</span>
          <strong>{pedidos.length}</strong>
          <small>Pedidos registrados</small>
        </article>

        <article className="orders-summary-card">
          <span>Pendientes</span>
          <strong>{pendientes}</strong>
          <small>Requieren seguimiento</small>
        </article>

        <article className="orders-summary-card">
          <span>Pagados</span>
          <strong>{pagados}</strong>
          <small>Pagos aprobados</small>
        </article>
      </section>

      <section className="orders-list-card">
        <div className="orders-list-heading">
          <div>
            <h2>Pedidos registrados</h2>
            <p>
              {pedidosFiltrados.length} pedido(s) encontrados
            </p>
          </div>

          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="orders-filter"
          >
            <option value="todos">Todos los estados</option>

            {estadosPedido.map((estado) => (
              <option key={estado.valor} value={estado.valor}>
                {estado.texto}
              </option>
            ))}
          </select>
        </div>

        {cargando ? (
          <div className="orders-empty">
            Cargando pedidos...
          </div>
        ) : pedidosFiltrados.length === 0 ? (
          <div className="orders-empty">
            <span>▤</span>
            <h3>No hay pedidos para mostrar</h3>
            <p>
              Cuando se realicen compras, aparecerán aquí.
            </p>
          </div>
        ) : (
          <div className="orders-table-container">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Cliente</th>
                  <th>Fecha</th>
                  <th>Subtotal</th>
                  <th>Pago</th>
                  <th>Estado del pedido</th>
                  <th>Detalle</th>
                </tr>
              </thead>

              <tbody>
                {pedidosFiltrados.map((pedido) => (
                  <tr key={pedido._id}>
                    <td>
                      <strong>
                        #{pedido._id.slice(-6).toUpperCase()}
                      </strong>
                    </td>

                    <td>
                      <div className="orders-client">
                        <strong>
                          {pedido.cliente?.nombres}{" "}
                          {pedido.cliente?.apellidos}
                        </strong>
                        <span>{pedido.cliente?.correo}</span>
                      </div>
                    </td>

                    <td>{formatoFecha(pedido.createdAt)}</td>

                    <td>
                      <strong>
                        {formatoMoneda(pedido.subtotal)}
                      </strong>
                    </td>

                    <td>
                      <span className="orders-payment">
                        {pedido.pago?.estado || "Sin información"}
                      </span>
                    </td>

                    <td>
                      <select
                        className={`orders-status-select status-${pedido.estado}`}
                        value={pedido.estado}
                        disabled={actualizandoId === pedido._id}
                        onChange={(e) =>
                          actualizarEstado(pedido, e.target.value)
                        }
                      >
                        {estadosPedido.map((estado) => (
                          <option
                            key={estado.valor}
                            value={estado.valor}
                          >
                            {estado.texto}
                          </option>
                        ))}
                      </select>

                      {actualizandoId === pedido._id && (
                        <small className="orders-updating">
                          Actualizando...
                        </small>
                      )}
                    </td>

                    <td>
                      <button
                        className="orders-detail-button"
                        onClick={() =>
                          setPedidoSeleccionado(pedido)
                        }
                      >
                        Ver detalle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {pedidoSeleccionado && (
        <div
          className="orders-modal-overlay"
          onClick={() => setPedidoSeleccionado(null)}
        >
          <section
            className="orders-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="orders-modal-header">
              <div>
                <span>Detalle de compra</span>
                <h2>
                  Pedido #
                  {pedidoSeleccionado._id
                    .slice(-6)
                    .toUpperCase()}
                </h2>
              </div>

              <button
                className="orders-modal-close"
                onClick={() => setPedidoSeleccionado(null)}
              >
                ×
              </button>
            </div>

            <div className="orders-modal-content">
              <section className="orders-detail-section">
                <h3>Información del cliente</h3>
                <p>
                  <strong>Nombre:</strong>{" "}
                  {pedidoSeleccionado.cliente?.nombres}{" "}
                  {pedidoSeleccionado.cliente?.apellidos}
                </p>
                <p>
                  <strong>Documento:</strong>{" "}
                  {pedidoSeleccionado.cliente?.tipoDocumento}{" "}
                  {pedidoSeleccionado.cliente?.numeroDocumento}
                </p>
                <p>
                  <strong>Correo:</strong>{" "}
                  {pedidoSeleccionado.cliente?.correo}
                </p>
                <p>
                  <strong>Teléfono:</strong>{" "}
                  {pedidoSeleccionado.cliente?.telefono}
                </p>
              </section>

              <section className="orders-detail-section">
                <h3>Dirección de entrega</h3>
                <p>
                  <strong>Departamento:</strong>{" "}
                  {pedidoSeleccionado.direccionEntrega?.departamento}
                </p>
                <p>
                  <strong>Ciudad:</strong>{" "}
                  {pedidoSeleccionado.direccionEntrega?.ciudad}
                </p>
                <p>
                  <strong>Barrio:</strong>{" "}
                  {pedidoSeleccionado.direccionEntrega?.barrio}
                </p>
                <p>
                  <strong>Dirección:</strong>{" "}
                  {pedidoSeleccionado.direccionEntrega?.direccion}
                </p>
                <p>
                  <strong>Referencias:</strong>{" "}
                  {pedidoSeleccionado.direccionEntrega?.referencias ||
                    "Sin referencias"}
                </p>
              </section>

              <section className="orders-detail-section">
                <h3>Productos del pedido</h3>

                <div className="orders-detail-products">
                  {pedidoSeleccionado.productos?.map((producto) => (
                    <div
                      className="orders-detail-product"
                      key={producto._id || producto.productoId}
                    >
                      <div>
                        <strong>{producto.nombre}</strong>
                        <span>
                          {producto.cantidad} ×{" "}
                          {formatoMoneda(producto.precioUnitario)}
                        </span>
                      </div>

                      <strong>
                        {formatoMoneda(producto.subtotal)}
                      </strong>
                    </div>
                  ))}
                </div>
              </section>

              <section className="orders-detail-section orders-totals">
                <p>
                  <span>Subtotal</span>
                  <strong>
                    {formatoMoneda(pedidoSeleccionado.subtotal)}
                  </strong>
                </p>
                <p>
                  <span>Costo de envío</span>
                  <strong>
                    {formatoMoneda(pedidoSeleccionado.costoEnvio)}
                  </strong>
                </p>
                <p className="orders-grand-total">
                  <span>Total</span>
                  <strong>
                    {formatoMoneda(pedidoSeleccionado.total)}
                  </strong>
                </p>
              </section>

              <section className="orders-detail-section">
                <h3>Información del pago</h3>
                <p>
                  <strong>Proveedor:</strong>{" "}
                  {pedidoSeleccionado.pago?.proveedor || "No definido"}
                </p>
                <p>
                  <strong>Estado:</strong>{" "}
                  {pedidoSeleccionado.pago?.estado || "No definido"}
                </p>
                <p>
                  <strong>Referencia:</strong>{" "}
                  {pedidoSeleccionado.pago?.referencia || "Pendiente"}
                </p>
                <p>
                  <strong>Transacción:</strong>{" "}
                  {pedidoSeleccionado.pago?.transaccionId || "Pendiente"}
                </p>
              </section>

              <section className="orders-detail-section">
                <h3>Estado del pedido</h3>
                <select
                  className={`orders-status-select status-${pedidoSeleccionado.estado}`}
                  value={pedidoSeleccionado.estado}
                  disabled={actualizandoId === pedidoSeleccionado._id}
                  onChange={(e) =>
                    actualizarEstado(
                      pedidoSeleccionado,
                      e.target.value
                    )
                  }
                >
                  {estadosPedido.map((estado) => (
                    <option key={estado.valor} value={estado.valor}>
                      {estado.texto}
                    </option>
                  ))}
                </select>
              </section>

              <p className="orders-created-date">
                Pedido realizado:{" "}
                {formatoFecha(pedidoSeleccionado.createdAt)}
              </p>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
