import { useCallback, useMemo, useRef, useState } from "react";
import SystemMessages from "./ui/SystemMessages.jsx";
import { SystemMessagesContext } from "../hooks/useSystemMessages.js";
import { addMessage, removeMessage } from "../utils/systemMessages.js";

// Holds the messages of the whole app and shows them in one overlay. Placed above the
// routes, so a message stays when the page changes.
export default function SystemMessagesProvider({ children }) {
  const [messages, setMessages] = useState([]);
  const nextId = useRef(0);

  const dismissMessage = useCallback((id) => {
    setMessages((current) => removeMessage(current, id));
  }, []);

  const showMessage = useCallback(({ text, type = "success", id, action }) => {
    nextId.current += 1;
    const messageId = id ?? `message-${nextId.current}`;
    // A new key also when an id is reused, so the timer of a replaced message starts over.
    const message = { id: messageId, key: nextId.current, text, type, action };
    setMessages((current) => addMessage(current, message));
    return messageId;
  }, []);

  const value = useMemo(() => ({ showMessage, dismissMessage }), [showMessage, dismissMessage]);

  return (
    <SystemMessagesContext.Provider value={value}>
      {children}
      <SystemMessages messages={messages} onDismiss={dismissMessage} />
    </SystemMessagesContext.Provider>
  );
}
