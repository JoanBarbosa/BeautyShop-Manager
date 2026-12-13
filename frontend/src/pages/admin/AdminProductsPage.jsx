
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import adminProductService from "../../services/adminProductService";
import { useAuth } from "../../context/AuthContext";
import "./AdminProductsPage.css";

const formularioInicial = {
  nombre: "",
  descripcion: "",
  precio: "",
  stock: "",
  categoria: "",
  imagen: "",
};

export default function AdminProductsPage() {
  const { usuario, cerrarSesion } = useAuth();

  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("todos");
  const [formulario, setFormulario] = useState(formularioInicial);
  const [productoEditando, setProductoEditando] = useState(null);

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargarProductos = async () => {
    setCargando(true);
    setError("");

    try {
      const datos = await adminProductService.obtenerTodos();
      setProductos(datos);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "No fue posible consultar los productos."
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const productosFiltrados = useMemo(() => {
    return productos.filter((producto) => {
      const texto = busqueda.trim().toLowerCase();

      const coincideBusqueda =
        producto.nombre?.toLowerCase().includes(texto) ||
        producto.categoria?.toLowerCase().includes(texto);

      const coincideEstado =
        filtro === "todos" ||
        (filtro === "activos" && producto.activo) ||
        (filtro === "inactivos" && !producto.activo);

      return coincideBusqueda && coincideEstado;
    });
  }, [productos, busqueda, filtro]);

  const activos = productos.filter((p) => p.activo).length;
  const inactivos = productos.length - activos;
  const agotados = productos.filter(
    (p) => p.activo && Number(p.stock) === 0
  ).length;

  const abrirNuevo = () => {
    setProductoEditando(null);
    setFormulario(formularioInicial);
    setError("");
    setMensaje("");
    setMostrarFormulario(true);
  };

  const abrirEdicion = (producto) => {
    setProductoEditando(producto);
    setFormulario({
      nombre: producto.nombre || "",
      descripcion: producto.descripcion || "",
      precio: String(producto.precio ?? ""),
      stock: String(producto.stock ?? 0),
      categoria: producto.categoria || "",
      imagen: producto.imagen || "",
    });
    setError("");
    setMensaje("");
    setMostrarFormulario(true);
  };

  const cerrarFormulario = () => {
    if (guardando) return;

    setMostrarFormulario(false);
    setProductoEditando(null);
    setFormulario(formularioInicial);
  };

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }));
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");

    const precio = Number(formulario.precio);
    const stock = Number(formulario.stock);

    if (
      !formulario.nombre.trim() ||
      formulario.precio === "" ||
      formulario.stock === "" ||
      !Number.isFinite(precio) ||
      precio < 0 ||
      !Number.isSafeInteger(stock) ||
      stock < 0
    ) {
      setError(
        "Verifica el nombre, el precio y las existencias. El stock debe ser un número entero igual o mayor que cero."
      );
      return;
    }

    const datos = {
      nombre: formulario.nombre.trim(),
      descripcion: formulario.descripcion.trim(),
      precio,
      stock,
      categoria: formulario.categoria.trim() || "Sin categoría",
      imagen: formulario.imagen.trim(),
    };

    setGuardando(true);

    try {
      if (productoEditando) {
        await adminProductService.actualizar(
          productoEditando._id,
          datos
        );
        setMensaje("Producto actualizado correctamente.");
      } else {
        await adminProductService.crear(datos);
        setMensaje("Producto creado correctamente.");
      }

      setMostrarFormulario(false);
      setProductoEditando(null);
      setFormulario(formularioInicial);

      await cargarProductos();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "No fue posible guardar el producto."
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarEstado = async (producto) => {
    const nuevoEstado = !producto.activo;

    const confirmado = window.confirm(
      nuevoEstado
        ? `¿Deseas activar "${producto.nombre}"?`
        : `¿Deseas desactivar "${producto.nombre}"? El producto dejará de aparecer en el catálogo público.`
    );

    if (!confirmado) return;

    setError("");
    setMensaje("");

    try {
      await adminProductService.cambiarEstado(
        producto._id,
        nuevoEstado
      );

      setMensaje(
        nuevoEstado
          ? "Producto activado correctamente."
          : "Producto desactivado correctamente."
      );

      await cargarProductos();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "No fue posible cambiar la disponibilidad."
      );
    }
  };

  const inicial =
    usuario?.nombre?.charAt(0)?.toUpperCase() || "A";

  return (
    <main className="admin-products-page">
      <header className="admin-products-topbar">
        <div>
          <span>Administración / Productos</span>
          <h1>Gestión de productos</h1>
          <p>Administra el catálogo y las existencias de Aura Jolie.</p>
        </div>

        <div className="admin-products-user">
          <div className="admin-products-avatar">{inicial}</div>
          <div>
            <strong>{usuario?.nombre || "Administrador"}</strong>
            <span>Administrador</span>
          </div>
          <button onClick={cerrarSesion}>Salir</button>
        </div>
      </header>

      <section className="admin-products-content">
        <div className="admin-products-navigation">
          <Link to="/admin">← Volver al dashboard</Link>
          <button
            className="admin-products-add"
            onClick={abrirNuevo}
          >
            + Agregar producto
          </button>
        </div>

        {mensaje && (
          <div className="admin-products-success" role="status">
            {mensaje}
          </div>
        )}

        {error && (
          <div className="admin-products-error" role="alert">
            {error}
          </div>
        )}

        <section className="admin-products-stats">
          <article>
            <span>Productos registrados</span>
            <strong>{productos.length}</strong>
          </article>
          <article>
            <span>Productos activos</span>
            <strong>{activos}</strong>
          </article>
          <article>
            <span>Productos inactivos</span>
            <strong>{inactivos}</strong>
          </article>
          <article>
            <span>Activos sin stock</span>
            <strong>{agotados}</strong>
          </article>
        </section>

        <section className="admin-products-panel">
          <div className="admin-products-panel-heading">
            <div>
              <h2>Catálogo de productos</h2>
              <p>
                {productosFiltrados.length} producto(s) encontrados.
              </p>
            </div>

            <button
              className="admin-products-refresh"
              onClick={cargarProductos}
              disabled={cargando}
            >
              ↻ Actualizar
            </button>
          </div>

          <div className="admin-products-filters">
            <input
              type="search"
              placeholder="Buscar por nombre o categoría..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />

            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
            >
              <option value="todos">Todos los productos</option>
              <option value="activos">Activos</option>
              <option value="inactivos">Inactivos</option>
            </select>
          </div>

          {cargando ? (
            <div className="admin-products-empty">
              Consultando productos...
            </div>
          ) : productosFiltrados.length === 0 ? (
            <div className="admin-products-empty">
              No se encontraron productos.
            </div>
          ) : (
            <div className="admin-products-table-wrapper">
              <table className="admin-products-table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {productosFiltrados.map((producto) => (
                    <tr key={producto._id}>
                      <td>
                        <div className="admin-product-info">
                          {producto.imagen ? (
                            <img
                              src={producto.imagen}
                              alt={producto.nombre}
                            />
                          ) : (
                            <div className="admin-product-no-image">
                              AJ
                            </div>
                          )}

                          <div>
                            <strong>{producto.nombre}</strong>
                            <span>
                              {producto.descripcion || "Sin descripción"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>{producto.categoria || "Sin categoría"}</td>

                      <td>
                        {Number(producto.precio).toLocaleString("es-CO", {
                          style: "currency",
                          currency: "COP",
                          maximumFractionDigits: 0,
                        })}
                      </td>

                      <td>
                        <span
                          className={
                            Number(producto.stock) === 0
                              ? "admin-stock-empty"
                              : "admin-stock-available"
                          }
                        >
                          {producto.stock} unidades
                        </span>
                      </td>

                      <td>
                        <span
                          className={
                            producto.activo
                              ? "admin-product-status active"
                              : "admin-product-status inactive"
                          }
                        >
                          {producto.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-product-actions">
                          <button
                            className="admin-product-edit"
                            onClick={() => abrirEdicion(producto)}
                          >
                            Editar
                          </button>

                          <button
                            className="admin-product-toggle"
                            onClick={() => manejarEstado(producto)}
                          >
                            {producto.activo ? "Desactivar" : "Activar"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>

      {mostrarFormulario && (
        <div className="admin-products-modal-backdrop">
          <section
            className="admin-products-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-product-form-title"
          >
            <div className="admin-products-modal-heading">
              <div>
                <span>AURA JOLIE</span>
                <h2 id="admin-product-form-title">
                  {productoEditando ? "Editar producto" : "Nuevo producto"}
                </h2>
              </div>

              <button
                type="button"
                onClick={cerrarFormulario}
                disabled={guardando}
                aria-label="Cerrar formulario"
              >
                ×
              </button>
            </div>

            <form onSubmit={manejarEnvio}>
              <label>
                Nombre del producto *
                <input
                  name="nombre"
                  value={formulario.nombre}
                  onChange={manejarCambio}
                  maxLength={120}
                  required
                />
              </label>

              <label>
                Descripción
                <textarea
                  name="descripcion"
                  value={formulario.descripcion}
                  onChange={manejarCambio}
                  rows={3}
                />
              </label>

              <div className="admin-products-form-grid">
                <label>
                  Precio (COP) *
                  <input
                    name="precio"
                    type="number"
                    min="0"
                    step="1"
                    value={formulario.precio}
                    onChange={manejarCambio}
                    required
                  />
                </label>

                <label>
                  Stock *
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    value={formulario.stock}
                    onChange={manejarCambio}
                    required
                  />
                </label>
              </div>

              <label>
                Categoría
                <input
                  name="categoria"
                  value={formulario.categoria}
                  onChange={manejarCambio}
                  placeholder="Ej. Maquillaje"
                />
              </label>

              <label>
                URL de la imagen
                <input
                  name="imagen"
                  type="url"
                  value={formulario.imagen}
                  onChange={manejarCambio}
                  placeholder="https://..."
                />
              </label>

              {error && (
                <div className="admin-products-error" role="alert">
                  {error}
                </div>
              )}

              <div className="admin-products-form-actions">
                <button
                  type="button"
                  onClick={cerrarFormulario}
                  disabled={guardando}
                >
                  Cancelar
                </button>

                <button type="submit" disabled={guardando}>
                  {guardando
                    ? "Guardando..."
                    : productoEditando
                      ? "Guardar cambios"
                      : "Crear producto"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
