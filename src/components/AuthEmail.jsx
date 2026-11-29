import { Link } from "react-router";

export default function AuthEmail({ email }) {
  return (
    <p className="auth-email">
      <input type="email" autoComplete="username" value={email} readOnly hidden />
      <span>{email}</span>
      <Link to="/login" state={{ email }}>
        Ändern
      </Link>
    </p>
  );
}
