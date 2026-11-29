import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { getAuthErrorMessage, resetPassword } from "../services/authService.js";
import Button from "./ui/Button.jsx";

export default function PasswordResetDialog({
  email,
  onEmailChange,
  open,
  onClose,
}) {
  const dialogRef = useRef(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      await resetPassword(email.trim());
      setMessage("Eine E-Mail zum Zurücksetzen wurde gesendet.");
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog ref={dialogRef} closedby="any" onClose={onClose}>
      <Button
        variant="ghost"
        iconOnly
        icon={<X />}
        aria-label="Schliessen"
        onClick={() => dialogRef.current.close()}
      />
      <form onSubmit={handleSubmit}>
        <h2>Passwort zurücksetzen</h2>
        <p>
          Wir senden dir eine E-Mail mit einem Link, über den du dein Passwort
          zurücksetzen kannst.
        </p>

        <label>
          E-Mail
          <input
            type="email"
            required
            value={email}
            onChange={(event) => onEmailChange(event.target.value)}
          />
        </label>

        {error && <p style={{ color: "red" }}>{error}</p>}
        {message && <p style={{ color: "green" }}>{message}</p>}

        <Button variant="primary" type="submit" loading={loading}>
          Link senden
        </Button>
      </form>
    </dialog>
  );
}
