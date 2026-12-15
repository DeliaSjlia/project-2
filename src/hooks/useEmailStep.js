import { useState } from "react";
import { checkEmailExists } from "../services/authService.js";
import { resolveEmailStep } from "../utils/emailStep.js";

export function useEmailStep(initialEmail = "") {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const result = await resolveEmailStep(email, checkEmailExists);
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return null;
    }

    return result;
  }

  return { email, setEmail, error, loading, submit };
}
