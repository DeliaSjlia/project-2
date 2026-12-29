// The messages the system overlay shows: confirmations ("success", "info") hide after a
// few seconds, errors stay until they are closed.

export const messageTypes = ["success", "info", "error"];
export const maxMessages = 3;
export const autoHideDelay = 5000;

export function hidesAutomatically(message) {
  return message.type !== "error";
}

// Adds a message at the end. A message with the same id, or with the same type and text,
// is replaced, so repeating an action does not stack copies. Beyond maxMessages the
// oldest confirmations go first; errors only once there are no confirmations left.
export function addMessage(messages, message) {
  if (!messageTypes.includes(message.type)) {
    throw new Error(`Unknown message type "${message.type}".`);
  }
  if (typeof message.text !== "string" || !message.text.trim()) {
    throw new Error("A system message requires a text.");
  }
  const next = [
    ...messages.filter((entry) => entry.id !== message.id
      && !(entry.type === message.type && entry.text === message.text)),
    message,
  ];
  while (next.length > maxMessages) {
    const oldestConfirmation = next.findIndex(hidesAutomatically);
    next.splice(oldestConfirmation === -1 ? 0 : oldestConfirmation, 1);
  }
  return next;
}

export function removeMessage(messages, id) {
  return messages.filter((entry) => entry.id !== id);
}
