
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { autenticado, cargando } = useAuth();

  if (cargando) {
    return (
      <div className="admin-login-loading">
        Verificando acceso...
      </div>
    );
  }

  if (!autenticado) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
