import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/ui/Button.jsx";
import { useLocation } from "react-router";
import { useForgotPasswordForm } from "../hooks/useForgotPasswordForm.js";
import useToast from "../hooks/useToast.js";

export default function ForgotPasswordPage() {
  const location = useLocation();
  const { notify } = useToast();
  const { email, setEmail, error, loading, submit } =
    useForgotPasswordForm(location.state?.email ?? "");

  async function handleSubmit(event) {
    if (await submit(event)) {
      notify({
        id: "password-reset-success",
        variant: "success",
        title: "E-Mail angefordert",
        description: "Falls zu dieser Adresse ein Konto existiert, erhältst du eine E-Mail zum Zurücksetzen deines Passworts.",
        duration: 12000,
      });
    }
  }

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSubmit}>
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
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        {error && <p className="auth-error" role="alert">{error}</p>}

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
