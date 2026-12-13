
import { useState } from "react";
import { Navigate, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./AdminLoginPage.css";

export default function AdminLoginPage() {
  const { iniciarSesion, autenticado, cargando } = useAuth();
  const navigate = useNavigate();

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState("");
  const [procesando, setProcesando] = useState(false);

  if (cargando) {
    return (
      <div className="admin-login-loading">
        Verificando sesión...
      </div>
    );
  }

  if (autenticado) {
    return <Navigate to="/admin" replace />;
  }

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError("");
    setProcesando(true);

    try {
      await iniciarSesion(correo.trim(), password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "No fue posible iniciar sesión. Verifica tus credenciales."
      );
    } finally {
      setProcesando(false);
    }
  };

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-login-brand">
          <span className="admin-login-logo">AJ</span>
          <h1>Aura Jolie</h1>
          <p>BeautyShop Manager</p>
        </div>

        <div className="admin-login-heading">
          <h2>Panel administrativo</h2>
          <p>Ingresa tus credenciales para continuar.</p>
        </div>

        <form onSubmit={manejarEnvio}>
          <div className="admin-login-field">
            <label htmlFor="correo">Correo electrónico</label>
            <input
              id="correo"
              type="email"
              placeholder="admin@aurajolie.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="admin-login-field">
            <label htmlFor="password">Contraseña</label>

            <div className="admin-password-wrapper">
              <input
                id="password"
                type={mostrarPassword ? "text" : "password"}
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => setMostrarPassword(!mostrarPassword)}
                aria-label={
                  mostrarPassword
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
                aria-pressed={mostrarPassword}
              >
                {mostrarPassword ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                    <path d="M9.9 5.2A11 11 0 0121 12a11.8 11.8 0 01-3.1 4.2" />
                    <path d="M6.2 6.2A12 12 0 003 12s3.3 7 9 7a9 9 0 004-.9" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="admin-login-button"
            disabled={procesando}
          >
            {procesando ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>

        <Link to="/" className="admin-login-back">
          Volver a la tienda
        </Link>
      </section>
    </main>
  );
}
