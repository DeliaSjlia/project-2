import { useState } from "react";
import {
  register,
  signIn,
  resetPassword,
  getAuthErrorMessage,
} from "../services/authService.js";

export function useLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordRepeat, setPasswordRepeat] = useState("");
  const [name, setName] = useState("");
  const [mode, setMode] = useState("signin");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (mode === "signup") {
      if (!name.trim()) {
        setError("Bitte gib einen Namen ein.");
        return false;
      }

      if (password !== passwordRepeat) {
        setError("Die Passwörter stimmen nicht überein.");
        return false;
      }
    }

    setLoading(true);

    try {
      if (mode === "signup") {
        await register(email, password, name);
      } else {
        await signIn(email, password);
      }

      setPassword("");
      setPasswordRepeat("");
      setEmail("");
      setName("");
      setMessage("");
      setError("");

      return true;
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
      return false;
    } finally {
      setLoading(false);
    }
  }

  function toggleMode() {
    setMode((current) => (current === "signin" ? "signup" : "signin"));
    setPassword("");
    setPasswordRepeat("");
    setName("");
    setMessage("");
    setError("");
  }

  async function handlePasswordReset() {
    setMessage("");
    setError("");

    if (!email.trim()) {
      setError("Bitte gib deine E-Mail-Adresse ein.");
      return;
    }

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

  return {
    email,
    setEmail,
    password,
    setPassword,
    passwordRepeat,
    setPasswordRepeat,
    name,
    setName,
    mode,
    message,
    error,
    loading,
    submit,
    toggleMode,
    handlePasswordReset,
  };
}
