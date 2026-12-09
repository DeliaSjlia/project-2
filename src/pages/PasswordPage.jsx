import { Link, Navigate, useLocation, useNavigate } from "react-router";
import AuthEmail from "../components/AuthEmail.jsx";
import AuthImage from "../components/AuthImage.jsx";
import { useLoginForm } from "../hooks/useLoginForm.js";

export default function PasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialEmail = location.state?.email ?? "";
  const { email, password, setPassword, error, loading, submit } =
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
    <section className="auth-page auth-page--split">
      <AuthImage />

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
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error && <p className="auth-error">{error}</p>}

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Bitte warten..." : "Anmelden"}
        </button>

        <div className="auth-links">
          <Link to="/forgot-password" state={{ email }}>
            Passwort vergessen?
          </Link>
        </div>
      </form>
    </section>
  );
}
