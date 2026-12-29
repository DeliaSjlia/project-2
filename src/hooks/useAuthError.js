import { useId, useState } from "react";
import useSystemMessages from "./useSystemMessages.js";

// One id for all auth errors in the overlay, so a new attempt replaces the old error.
const authMessageId = "auth-error";

// The error of an auth form. Errors about an input ({ message, field }) stay in the form;
// errors without a field go to a system message. The page shows error.message in an
// element with errorId and spreads fieldProps(name) on each input, which marks the input
// the error is about and links it to the message.
export default function useAuthError() {
  const { showMessage, dismissMessage } = useSystemMessages();
  const [error, setError] = useState(null);
  const errorId = useId();

  // Before a new attempt: an earlier error no longer applies.
  function clearError() {
    setError(null);
    dismissMessage(authMessageId);
  }

  function showError({ message, field }) {
    if (field) setError({ message, field });
    else showMessage({ id: authMessageId, type: "error", text: message });
  }

  function fieldProps(field) {
    const invalid = error?.field === field;
    return {
      "aria-invalid": invalid || undefined,
      "aria-describedby": invalid ? errorId : undefined,
    };
  }

  return { error, errorId, fieldProps, clearError, showError };
}
