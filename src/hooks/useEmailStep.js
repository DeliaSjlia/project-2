import { useState } from "react";
import {
  checkEmailExists,
  getAuthErrorMessage,
} from "../services/authService.js";

export function useEmailStep(initialEmail = "") {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const exists = await checkEmailExists(email.trim());
      return exists ? "existing" : "new";
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { email, setEmail, error, loading, submit };
}
