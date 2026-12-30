import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/ui/Button.jsx";
import { Navigate, useLocation, useNavigate } from "react-router";
import AuthEmail from "../components/AuthEmail.jsx";
import { useRegisterForm } from "../hooks/useRegisterForm.js";
import useToast from "../hooks/useToast.js";

export default function RegisterPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { notify } = useToast();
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
      notify({ id: "registration-success", variant: "success", title: "Konto erstellt", description: "Deine Registrierung war erfolgreich. Schön, dass du dabei bist!" });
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

        {error && <p className="auth-error" role="alert">{error}</p>}

        <Button type="submit" loading={loading}>
          Konto erstellen
        </Button>
      </form>
    </AuthLayout>
  );
}
