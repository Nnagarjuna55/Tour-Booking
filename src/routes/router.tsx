import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "../App";
import Home from "../pages/Home";
import PlaceDetails from "../pages/PlaceDetails";
import Checkout from "../pages/Checkout";
import MyBookings from "../pages/MyBookings";
import AdminDashboard from "../pages/AdminDashboard";
import AdminReservations from "../pages/AdminReservations";
import NotFound from "./NotFound";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ProtectedRoute from "./ProtectedRoute";
import { useAuth } from "../hooks/useAuth";

function AuthLanding() {
    const { user, loading } = useAuth();
    if (loading) return <div className="p-8">Loading...</div>;
    if (!user) return <Navigate to="/login" replace />;
    // send admins to admin dashboard directly
    if (user.role === "admin") return <Navigate to="/admin" replace />;
    return <Home />;
}

function PreventAuth({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();
    if (loading) return <div className="p-8">Loading...</div>;
    if (user) {
        // already logged in -> prefer admin dashboard for admins
        if (user.role === "admin") return <Navigate to="/admin" replace />;
        return <Navigate to="/" replace />;
    }
    return <>{children}</>;
}

export const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        errorElement: <NotFound />,
        children: [
            { index: true, element: <AuthLanding /> },
            { path: "place/:id", element: <PlaceDetails /> },
            { path: "checkout/:slotId", element: <ProtectedRoute><Checkout /></ProtectedRoute> },
            { path: "bookings", element: <ProtectedRoute><MyBookings /></ProtectedRoute> },
            { path: "admin", element: <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute> },
            { path: "admin/reservations", element: <ProtectedRoute role="admin"><AdminReservations /></ProtectedRoute> },
            { path: "login", element: <PreventAuth><Login /></PreventAuth> },
            { path: "register", element: <PreventAuth><Register /></PreventAuth> }
        ],
    },
]);
