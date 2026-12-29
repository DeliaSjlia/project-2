import { useState } from "react";
import { checkEmailExists } from "../services/authService.js";
import { resolveEmailStep } from "../utils/emailStep.js";
import useAuthError from "./useAuthError.js";

export function useEmailStep(initialEmail = "") {
  const [email, setEmail] = useState(initialEmail);
  const { error, errorId, fieldProps, clearError, showError } = useAuthError();
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    clearError();
    setLoading(true);

    const result = await resolveEmailStep(email, checkEmailExists);
    setLoading(false);

    if (result.error) {
      showError(result.error);
      return null;
    }

    return result;
  }

  return { email, setEmail, error, errorId, fieldProps, loading, submit };
}
