import AuthLayout from "../components/AuthLayout.jsx";
import Button from "../components/ui/Button.jsx";
import { useLocation, useNavigate } from "react-router";
import { useEmailStep } from "../hooks/useEmailStep.js";

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { email, setEmail, error, loading, submit } = useEmailStep(
    location.state?.email ?? "",
  );

  async function handleSubmit(event) {
    const result = await submit(event);
    if (!result) return;

    navigate(result.path, { state: { email: result.email } });
  }

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Anmelden oder Konto erstellen</h1>
        <label>
          E-Mail
          <input
            type="email"
            autoComplete="email"
            placeholder="name@beispiel.ch"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        {error && <p className="auth-error">{error}</p>}

        <Button type="submit" loading={loading}>
          Weiter
        </Button>
      </form>
    </AuthLayout>
  );
}
