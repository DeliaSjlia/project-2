import { useState } from "react";
import { signIn, describeAuthError } from "../services/authService.js";
import useAuthError from "./useAuthError.js";

export function useLoginForm(initialEmail = "") {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const { error, errorId, fieldProps, clearError, showError } = useAuthError();
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    clearError();
    setLoading(true);

    try {
      await signIn(email.trim(), password);
      setPassword("");
      return true;
    } catch (authError) {
      showError(describeAuthError(authError));
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { email, setEmail, password, setPassword, error, errorId, fieldProps, loading, submit };
}
