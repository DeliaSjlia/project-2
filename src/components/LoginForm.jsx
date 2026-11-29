import { useLoginForm } from "../hooks/useLoginForm.js";
import { registrationDialogId } from "../vars.js";
import Button from "./ui/Button.jsx";

export default function LoginForm({ mode, onModeChange, onPasswordReset }) {
  const {
    email,
    setEmail,
    password,
    setPassword,
    passwordRepeat,
    setPasswordRepeat,
    name,
    setName,
    message,
    error,
    loading,
    submit,
    toggleMode,
  } = useLoginForm(mode, onModeChange);

  async function handleSubmit(event) {
    const successful = await submit(event);

    if (!successful) return;

    const dialog = document.getElementById(registrationDialogId);

    if (dialog?.open) {
      dialog.close();
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{mode === "signin" ? "Anmelden" : "Konto erstellen"}</h2>

      <label>
        E-Mail
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>

      <label>
        Passwort
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>

      {mode === "signup" && (
        <>
          <label>
            Passwort wiederholen
            <input
              type="password"
              required
              value={passwordRepeat}
              onChange={(e) => setPasswordRepeat(e.target.value)}
            />
          </label>

          <label>
            Wie sollen wir dich nennen?
            <input
              type="text"
              placeholder="Dein Name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        </>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}

      <Button variant="primary" type="submit" loading={loading}>
        {mode === "signin" ? "Anmelden" : "Konto erstellen"}
      </Button>

      <Button variant="text" onClick={toggleMode}>
        {mode === "signin"
          ? "Noch kein Konto? Konto erstellen"
          : "Bereits registriert? Anmelden"}
      </Button>

      {mode === "signin" && (
        <Button
          variant="text"
          onClick={() => onPasswordReset(email)}
          disabled={loading}
        >
          Passwort vergessen?
        </Button>
      )}
    </form>
  );
}
