import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function ProtectedRoute({
  children,
  role,
}: {
  children: React.ReactNode;
  role?: "user" | "admin";
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="p-8">Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  if (role && user.role !== role) return <Navigate to="/" replace />;

  return <>{children}</>;
}
