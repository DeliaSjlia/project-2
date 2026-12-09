import { Navigate, useLocation, useNavigate } from "react-router";
import AuthEmail from "../components/AuthEmail.jsx";
import AuthImage from "../components/AuthImage.jsx";
import { useRegisterForm } from "../hooks/useRegisterForm.js";

export default function RegisterPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialEmail = location.state?.email ?? "";
  const {
    email,
    password,
    setPassword,
    passwordRepeat,
    setPasswordRepeat,
    name,
    setName,
    error,
    loading,
    submit,
  } = useRegisterForm(initialEmail);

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
        <h1>Konto erstellen</h1>

        <AuthEmail email={email} />

        <label>
          Passwort
          <input
            type="password"
            autoComplete="new-password"
            required
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <label>
          Passwort wiederholen
          <input
            type="password"
            autoComplete="new-password"
            required
            value={passwordRepeat}
            onChange={(e) => setPasswordRepeat(e.target.value)}
          />
        </label>

        <label>
          Wie sollen wir dich nennen?
          <input
            type="text"
            autoComplete="nickname"
            placeholder="Dein Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        {error && <p className="auth-error">{error}</p>}

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Bitte warten..." : "Konto erstellen"}
        </button>
      </form>
    </section>
  );
}
