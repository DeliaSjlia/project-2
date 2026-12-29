import { useState } from "react";
import { resetPassword, describeAuthError } from "../services/authService.js";
import useAuthError from "./useAuthError.js";
import useSystemMessages from "./useSystemMessages.js";

export function useForgotPasswordForm(initialEmail = "") {
  const [email, setEmail] = useState(initialEmail);
  const { showMessage } = useSystemMessages();
  const { error, errorId, fieldProps, clearError, showError } = useAuthError();
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    clearError();
    setLoading(true);

    try {
      await resetPassword(email.trim());
      showMessage({ text: "Eine E-Mail zum Zurücksetzen wurde gesendet." });
    } catch (authError) {
      showError(describeAuthError(authError));
    } finally {
      setLoading(false);
    }
  }

  return { email, setEmail, error, errorId, fieldProps, loading, submit };
}
