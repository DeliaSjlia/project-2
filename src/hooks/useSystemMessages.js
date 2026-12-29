import { createContext, useContext } from "react";

export const SystemMessagesContext = createContext(null);

/**
 * Shows messages in the system overlay at the bottom of the page.
 * showMessage({ text, type, id, action }) returns the id of the message:
 * - type: "success" (default) or "info" hide after a few seconds, "error" stays until closed.
 * - id: optional; a new message with the same id replaces the old one.
 * - action: optional { label, onClick }, a button in the message.
 * @returns {{
 *   showMessage: (message: { text: string, type?: 'success' | 'info' | 'error', id?: string,
 *     action?: { label: string, onClick: () => void } }) => string,
 *   dismissMessage: (id: string) => void,
 * }}
 */
export default function useSystemMessages() {
  const context = useContext(SystemMessagesContext);
  if (!context) {
    throw new Error("useSystemMessages requires a SystemMessagesProvider.");
  }
  return context;
}
