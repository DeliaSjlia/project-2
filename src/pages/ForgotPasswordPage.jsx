import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/ui/Button.jsx";
import { useLocation } from "react-router";
import { useForgotPasswordForm } from "../hooks/useForgotPasswordForm.js";

export default function ForgotPasswordPage() {
  const location = useLocation();
  const { email, setEmail, error, errorId, fieldProps, loading, submit } =
    useForgotPasswordForm(location.state?.email ?? "");

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={submit}>
        <h1>Passwort zurücksetzen</h1>
        <p>
          Wir senden dir eine E-Mail mit einem Link, über den du dein Passwort
          zurücksetzen kannst.
        </p>

        <label>
          E-Mail
          <input
            type="email"
            autoComplete="email"
            placeholder="name@beispiel.ch"
            required
            {...fieldProps("email")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        {error && <p id={errorId} role="alert" className="auth-error">{error.message}</p>}

        <Button type="submit" loading={loading}>
          Link senden
        </Button>

        <div className="auth-links">
          <Button
            variant="text"
            to={email.trim() ? "/login/password" : "/login"}
            state={{ email: email.trim() }}
          >
            Zurück zur Anmeldung
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
