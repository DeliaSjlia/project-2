import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/ui/Button.jsx";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import AuthEmail from "../components/AuthEmail.jsx";
import { useLoginForm } from "../hooks/useLoginForm.js";

export default function PasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialEmail = location.state?.email ?? "";
  const { email, password, setPassword, error, errorId, fieldProps, loading, submit } =
    useLoginForm(initialEmail);

  if (!initialEmail) {
    return <Navigate to="/login" replace />;
  }

  async function handleSubmit(event) {
    if (await submit(event)) {
      navigate("/", { replace: true });
    }
  }

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Anmelden</h1>

        <AuthEmail email={email} />

        <label>
          Passwort
          <input
            type="password"
            autoComplete="current-password"
            required
            autoFocus
            {...fieldProps("password")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error && <p id={errorId} role="alert" className="auth-error">{error.message}</p>}

        <Button type="submit" loading={loading}>
          Anmelden
        </Button>

        <div className="auth-links">
          <Link to="/forgot-password" state={{ email }}>
            Passwort vergessen?
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
