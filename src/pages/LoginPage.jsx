import { useLocation, useNavigate } from "react-router";
import { useEmailStep } from "../hooks/useEmailStep.js";
import AuthImage from "../components/AuthImage.jsx";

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
    <section className="auth-page auth-page--split">
      <AuthImage />

      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Anmelden oder Konto erstellen</h1>

        <label>
          E-Mail
          <input
            type="email"
            autoComplete="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        {error && <p className="auth-error">{error}</p>}

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Bitte warten..." : "Weiter"}
        </button>
      </form>
    </section>
  );
}
