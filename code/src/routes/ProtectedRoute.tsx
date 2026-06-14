import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type ProtectedRouteProps = {
  children: React.ReactElement;
  allowedRoles?: string[]; // e.g. ['buyer','seller','admin']
};

/**
 * ProtectedRoute
 * - Redirects to /login if user is not authenticated
 * - If allowedRoles is provided, checks user's role and redirects to / if unauthorized
 */
function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const auth = useAuth();
  const location = useLocation();

  if (auth.isLoading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const role = auth.user?.role;
    if (!role || !allowedRoles.includes(role)) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}

export default ProtectedRoute;
