import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedRoute({ allowedRoles }) {
    const { user } = useAuth();
    const location = useLocation();

    if (!user) {
        // se não tiver user, manda para a rota de login
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    // se estiver autenticado mas não tiver o role permitido
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/nao-autorizado" replace />;
    }

    return <Outlet />;
}