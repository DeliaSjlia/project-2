import { useState } from "react";
import { register, getAuthErrorMessage } from "../services/authService.js";

export function useRegisterForm(initialEmail = "") {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [passwordRepeat, setPasswordRepeat] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Bitte gib einen Namen ein.");
      return false;
    }

    if (password !== passwordRepeat) {
      setError("Die Passwörter stimmen nicht überein.");
      return false;
    }

    setLoading(true);

    try {
      await register(email.trim(), password, name);
      setPassword("");
      setPasswordRepeat("");
      return true;
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
      return false;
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
    error,
    loading,
    submit,
  };
}
