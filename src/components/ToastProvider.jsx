import { useCallback, useId, useMemo, useReducer, useRef } from "react";
import { ToastContext } from "../context/ToastContext.js";
import { createToast, toastReducer } from "../utils/toast.js";
import ToastViewport from "./ToastViewport.jsx";

export default function ToastProvider({ children }) {
  const [state, dispatch] = useReducer(toastReducer, { toasts: [], revision: 0 });
  const prefix = useId();
  const counter = useRef(0);

  const notify = useCallback((input) => {
    const id = input.id ?? `${prefix}-toast-${++counter.current}`;
    dispatch({ type: "notify", toast: createToast(input, id) });
    return id;
  }, [prefix]);

  const dismiss = useCallback((id) => dispatch({ type: "dismiss", id }), []);
  const value = useMemo(() => ({ notify, dismiss }), [notify, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Keep the live regions mounted before the first message arrives.
          Announce only message text, not its close/retry controls. */}
      <div className="c-toast-announcer" role="status" aria-live="polite" aria-atomic="false" aria-relevant="additions">
        {state.toasts.filter((toast) => toast.variant !== "error").map((toast) => (
          <div key={`${toast.id}:${toast.revision}`}>{toast.title}. {toast.description}</div>
        ))}
      </div>
      <div className="c-toast-announcer" role="alert" aria-atomic="false" aria-relevant="additions">
        {state.toasts.filter((toast) => toast.variant === "error").map((toast) => (
          <div key={`${toast.id}:${toast.revision}`}>{toast.title}. {toast.description}</div>
        ))}
      </div>
      <ToastViewport toasts={state.toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}
