import { Navigate } from "react-router-dom";

/**
 * Proteksi route berdasarkan:
 * - token login
 * - role user
 */
export default function ProtectedRoute({ children, role }) {
    const token = localStorage.getItem("token");
    const userRole = localStorage.getItem("role");

    // belum login
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // role tidak sesuai
    if (role && userRole !== role) {
        return <Navigate to="/" replace />;
    }

    return children;
}
