import { Navigate } from "react-router";

export default function ProtectedRoute({ user, isLoading, children }) {
  if (isLoading) {
    return null;
  }

  return user ? children : <Navigate to="/login" replace />;
}
