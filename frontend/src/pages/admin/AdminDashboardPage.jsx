
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import "./AdminDashboardPage.css";

const opcionesMenu = [
  { icono: "⌂", nombre: "Dashboard", activo: true },
  { icono: "▦", nombre: "Productos" },
  { icono: "▣", nombre: "Inventario" },
  { icono: "🛍", nombre: "Pedidos" },
  { icono: "♙", nombre: "Clientes" },
  { icono: "▤", nombre: "Estadísticas" },
  { icono: "⚙", nombre: "Configuración" },
];

const indicadores = [
  {
    titulo: "Ventas totales",
    valor: "—",
    descripcion: "Pendiente de conexión",
    icono: "$",
  },
  {
    titulo: "Pedidos",
    valor: "—",
    descripcion: "Pendiente de conexión",
    icono: "▣",
  },
  {
    titulo: "Productos",
    valor: "—",
    descripcion: "Pendiente de conexión",
    icono: "▦",
  },
  {
    titulo: "Clientes",
    valor: "—",
    descripcion: "Pendiente de conexión",
    icono: "♙",
  },
];

export default function AdminDashboardPage() {
  const { usuario, cerrarSesion } = useAuth();

  const inicial =
    usuario?.nombre?.charAt(0)?.toUpperCase() || "A";

  return (
    <main className="admin-dashboard">

      {/* BARRA LATERAL */}
      <aside className="admin-sidebar">

        <div className="admin-sidebar-brand">
          <div className="admin-sidebar-logo">
            AJ
          </div>

          <div>
            <h2>Aura Jolie</h2>
            <span>BeautyShop Manager</span>
          </div>
        </div>

        <div className="admin-sidebar-section">
          <span className="admin-sidebar-label">
            MENÚ PRINCIPAL
          </span>

          <nav className="admin-sidebar-nav">
            {opcionesMenu.map((opcion) => (
              opcion.nombre === "Productos" ||
              opcion.nombre === "Pedidos" ? (
                <Link
                  key={opcion.nombre}
                  to={
                    opcion.nombre === "Productos"
                      ? "/admin/productos"
                      : "/admin/pedidos"
                  }
                  className="admin-nav-item"
                  style={{ textDecoration: "none" }}
                >
                  <span className="admin-nav-icon">
                    {opcion.icono}
                  </span>

                  <span>{opcion.nombre}</span>
                </Link>
              ) : (
                <div
                  key={opcion.nombre}
                  className={`admin-nav-item ${
                    opcion.activo ? "active" : ""
                  } ${!opcion.activo ? "coming-soon" : ""}`}
                  title={
                    opcion.activo
                      ? "Dashboard"
                      : "Módulo pendiente de implementación"
                  }
                >
                  <span className="admin-nav-icon">
                    {opcion.icono}
                  </span>

                  <span>{opcion.nombre}</span>

                  {!opcion.activo && (
                    <span className="admin-nav-soon">
                      Próximo
                    </span>
                  )}
                </div>
              )
            ))}
          </nav>
        </div>

        {/* USUARIO Y CIERRE DE SESIÓN */}
        <div className="admin-sidebar-bottom">

          <div className="admin-sidebar-user">
            <div className="admin-user-avatar">
              {inicial}
            </div>

            <div className="admin-user-info">
              <strong>
                {usuario?.nombre || "Administrador"}
              </strong>

              <span>Administrador</span>
            </div>
          </div>

          <button
            className="admin-logout-button"
            onClick={cerrarSesion}
          >
            <span>↪</span>
            Cerrar sesión
          </button>

        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <section className="admin-main">

        {/* ENCABEZADO */}
        <header className="admin-topbar">

          <div>
            <span className="admin-breadcrumb">
              Administración / Dashboard
            </span>

            <h1>Dashboard</h1>
          </div>

          <div className="admin-topbar-profile">
            <div className="admin-profile-avatar">
              {inicial}
            </div>

            <div>
              <strong>
                {usuario?.nombre || "Administrador"}
              </strong>

              <span>Panel de control</span>
            </div>
          </div>

        </header>

        {/* CONTENIDO */}
        <div className="admin-content">

          {/* BIENVENIDA */}
          <section className="admin-welcome">

            <div>
              <span className="admin-welcome-tag">
                BEAUTYSHOP MANAGER
              </span>

              <h2>
                ¡Bienvenido, {usuario?.nombre || "Administrador"}!
              </h2>

              <p>
                Aquí podrás gestionar y supervisar la actividad
                de tu tienda Aura Jolie.
              </p>
            </div>

            <div className="admin-welcome-decoration">
              AJ
            </div>

          </section>

          {/* RESUMEN GENERAL */}
          <section className="admin-section-heading">

            <div>
              <h2>Resumen general</h2>

              <p>
                Indicadores principales de tu tienda.
              </p>
            </div>

          </section>

          {/* TARJETAS DE INDICADORES */}
          <section className="admin-stats-grid">

            {indicadores.map((indicador) => (
              <article
                className="admin-stat-card"
                key={indicador.titulo}
              >
                <div className="admin-stat-top">

                  <span>{indicador.titulo}</span>

                  <div className="admin-stat-icon">
                    {indicador.icono}
                  </div>

                </div>

                <strong className="admin-stat-value">
                  {indicador.valor}
                </strong>

                <span className="admin-stat-description">
                  {indicador.descripcion}
                </span>

              </article>
            ))}

          </section>

          {/* PANELES INFERIORES */}
          <section className="admin-bottom-grid">

            {/* ACTIVIDAD */}
            <article className="admin-panel-card admin-activity-card">

              <div className="admin-panel-heading">

                <div>
                  <h3>Actividad de la tienda</h3>

                  <p>
                    Resumen de las operaciones recientes.
                  </p>
                </div>

              </div>

              <div className="admin-empty-state">

                <div className="admin-empty-icon">
                  ▤
                </div>

                <h4>
                  Información pendiente de conexión
                </h4>

                <p>
                  Aquí aparecerán los pedidos recientes y
                  movimientos de tu tienda.
                </p>

              </div>

            </article>

            {/* ACCESOS RÁPIDOS */}
            <article className="admin-panel-card admin-quick-card">

              <div className="admin-panel-heading">

                <div>
                  <h3>Accesos del administrador</h3>

                  <p>
                    Funciones que habilitaremos próximamente.
                  </p>
                </div>

              </div>

              <div className="admin-quick-list">

                <div className="admin-quick-item">

                  <span className="admin-quick-icon">
                    ▦
                  </span>

                  <div>
                    <strong>Gestión de productos</strong>
                    <span>Crear y editar el catálogo.</span>
                  </div>

                </div>

                <div className="admin-quick-item">

                  <span className="admin-quick-icon">
                    ▣
                  </span>

                  <div>
                    <strong>Gestión de pedidos</strong>
                    <span>Consultar y actualizar compras.</span>
                  </div>

                </div>

                <div className="admin-quick-item">

                  <span className="admin-quick-icon">
                    ♙
                  </span>

                  <div>
                    <strong>Gestión de clientes</strong>
                    <span>
                      Consultar información de compradores.
                    </span>
                  </div>

                </div>

              </div>

            </article>

          </section>

          {/* PIE DE PÁGINA */}
          <footer className="admin-footer">
            Aura Jolie · BeautyShop Manager
          </footer>

        </div>
      </section>
    </main>
  );
}
