import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/ui/Button.jsx";
import { Navigate, useLocation, useNavigate } from "react-router";
import AuthEmail from "../components/AuthEmail.jsx";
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
    errorId,
    fieldProps,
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
    <AuthLayout>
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
            {...fieldProps("password")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span className="auth-hint">Mindestens 6 Zeichen.</span>
        </label>

        <label>
          Passwort wiederholen
          <input
            type="password"
            autoComplete="new-password"
            required
            {...fieldProps("passwordRepeat")}
            value={passwordRepeat}
            onChange={(e) => setPasswordRepeat(e.target.value)}
          />
        </label>

        <label>
          Wie sollen wir dich nennen?
          <input
            type="text"
            autoComplete="nickname"
            placeholder="Dein Benutzername"
            required
            {...fieldProps("name")}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        {error && <p id={errorId} role="alert" className="auth-error">{error.message}</p>}

        <Button type="submit" loading={loading}>
          Konto erstellen
        </Button>
      </form>
    </AuthLayout>
  );
}
