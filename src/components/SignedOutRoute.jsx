import { Navigate } from "react-router";

// Pages like login and registration make no sense once signed in.
export default function SignedOutRoute({ user, children }) {
  return user ? <Navigate to="/" replace /> : children;
}
