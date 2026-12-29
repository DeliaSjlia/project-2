import { useState } from "react";
import { register, describeAuthError } from "../services/authService.js";
import useAuthError from "./useAuthError.js";
import useSystemMessages from "./useSystemMessages.js";

export function useRegisterForm(initialEmail = "") {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [passwordRepeat, setPasswordRepeat] = useState("");
  const [name, setName] = useState("");
  const { error, errorId, fieldProps, clearError, showError } = useAuthError();
  const [loading, setLoading] = useState(false);
  const { showMessage } = useSystemMessages();

  async function submit(event) {
    event.preventDefault();
    clearError();

    if (!name.trim()) {
      showError({ message: "Bitte gib einen Namen ein.", field: "name" });
      return false;
    }

    if (password !== passwordRepeat) {
      showError({ message: "Die Passwörter stimmen nicht überein.", field: "passwordRepeat" });
      return false;
    }

    setLoading(true);

    try {
      await register(email.trim(), password, name);
      setPassword("");
      setPasswordRepeat("");
      // Shown on the start page the app moves to next: the overlay stays across pages.
      showMessage({ text: `Willkommen, ${name.trim()}! Dein Konto wurde erstellt.` });
      return true;
    } catch (authError) {
      showError(describeAuthError(authError));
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
    errorId,
    fieldProps,
    loading,
    submit,
  };
}
