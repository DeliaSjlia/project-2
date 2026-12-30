import { useState } from "react";
import { resetPassword, getAuthErrorMessage } from "../services/authService.js";

export function useForgotPasswordForm(initialEmail = "") {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await resetPassword(email.trim());
      return true;
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { email, setEmail, error, loading, submit };
}
