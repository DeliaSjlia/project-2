import { useState } from "react";
import { resetPassword, getAuthErrorMessage } from "../services/authService.js";

export function useForgotPasswordForm(initialEmail = "") {
  const [email, setEmail] = useState(initialEmail);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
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

  return { email, setEmail, message, error, loading, submit };
}
