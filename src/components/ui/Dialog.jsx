import { useEffect, useId, useImperativeHandle, useRef } from "react";

/**
 * A modal dialog that opens as soon as it is shown. Show it while it is needed and
 * remove it in onClose. Close it with ref.current.close() (or Escape), never by
 * removing it while it is open: only closing returns the focus to where it was.
 * @param {Omit<import('react').ComponentPropsWithoutRef<'dialog'>, 'title'> & {
 *   title: import('react').ReactNode,
 *   description?: import('react').ReactNode,
 *   actions?: import('react').ReactNode,
 *   busy?: boolean,
 *   initialFocusRef?: import('react').RefObject<HTMLElement | null>,
 *   onClose: () => void,
 *   ref?: import('react').Ref<{ close: () => void }>,
 * }} props
 */
export default function Dialog({
  title,
  description,
  actions,
  busy = false,
  initialFocusRef,
  onClose,
  className = "",
  children,
  ref,
  ...dialogProps
}) {
  const dialog = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  if (title == null || (typeof title === "string" && !title.trim())) {
    throw new Error("A dialog requires a visible title.");
  }

  useImperativeHandle(ref, () => ({ close: () => dialog.current?.close() }), []);

  useEffect(() => {
    // In development React runs effects twice; the dialog is already open the second time.
    if (!dialog.current.open) dialog.current.showModal();
    initialFocusRef?.current?.focus();
    // Only when it opens: a new initialFocusRef must not move the focus again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <dialog
      {...dialogProps}
      ref={dialog}
      className={["c-dialog", className].filter(Boolean).join(" ")}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      aria-busy={busy || undefined}
      onClose={onClose}
      // Escape must not hide work that is still running.
      onCancel={(event) => { if (busy) event.preventDefault(); }}
    >
      <h2 id={titleId} className="c-dialog__title">{title}</h2>
      {description && <p id={descriptionId} className="c-dialog__description">{description}</p>}
      {children}
      {actions && <div className="c-dialog__actions">{actions}</div>}
    </dialog>
  );
}
