const variants = ["success", "error", "warning", "info"];

export function createToast(input, id) {
  if (!input.title?.trim()) throw new Error("A toast requires a title.");
  const variant = variants.includes(input.variant) ? input.variant : "info";
  const duration = input.duration ?? (variant === "error" || variant === "warning" ? 0 : 8000);
  if (!Number.isFinite(duration) || duration < 0) throw new Error("Toast duration must be a non-negative number.");
  return { id, title: input.title, description: input.description, variant, duration };
}

export function toastReducer(state, action) {
  if (action.type === "notify") {
    const revision = state.revision + 1;
    const toast = { ...action.toast, revision };
    const exists = state.toasts.some((entry) => entry.id === toast.id);
    return {
      revision,
      toasts: exists
        ? state.toasts.map((entry) => entry.id === toast.id ? toast : entry)
        : [...state.toasts, toast],
    };
  }
  if (action.type === "dismiss") {
    if (!state.toasts.some((entry) => entry.id === action.id)) return state;
    return { ...state, toasts: state.toasts.filter((entry) => entry.id !== action.id) };
  }
  return state;
}

// Pause preserves the time remaining instead of starting the delay again.
export function createToastTimer(onExpire, duration) {
  let remaining = duration;
  let startedAt;
  let timer;
  let cancelled = false;

  function pause() {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    remaining = Math.max(0, remaining - (Date.now() - startedAt));
  }

  return {
    pause,
    resume() {
      if (cancelled || duration === 0 || timer !== undefined) return;
      startedAt = Date.now();
      timer = setTimeout(() => {
        cancelled = true;
        timer = undefined;
        onExpire();
      }, remaining);
    },
    cancel() {
      pause();
      cancelled = true;
    },
  };
}
