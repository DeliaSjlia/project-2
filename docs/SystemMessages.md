# System messages

One overlay at the bottom centre of every page for confirmations and errors after an
action. `SystemMessagesProvider` (in `src/main.jsx`) holds the messages and renders the
overlay; components show messages with the hook from `src/hooks/useSystemMessages.js`.
Styles (`c-system-message`) are included through the global SCSS entry point.

```jsx
const { showMessage, dismissMessage } = useSystemMessages();

showMessage({ text: "„Katze“ wurde hinzugefügt." });
showMessage({
  id: "completion-error:42",
  type: "error",
  text: "Deine Übung wurde nicht gespeichert.",
  action: { label: "Nochmals speichern", onClick: retry },
});
```

- `text`: required.
- `type`: `success` (default) and `info` hide after 5 seconds, `error` stays until it is
  closed. The timer pauses while the pointer or the keyboard focus is on the message.
- `id`: optional. A new message with the same id replaces the old one, for example the
  error of a second failed attempt. `dismissMessage(id)` removes it.
- `action`: optional button. Clicking it closes the message and runs `onClick`.

At most 3 messages are shown; the oldest confirmation goes first. The same text of the
same type is not shown twice.

**What belongs here:** the result of an action (saved, deleted, sent) and errors that are
not about one input (offline, save failed). **What does not:** errors about an input
(they stay next to it, linked with `aria-invalid`), loading states, empty or failed lists
with "Erneut versuchen", exercise feedback, and anything inside an open modal `Dialog`:
the page behind a modal is inert, so the overlay cannot be reached there. Show the
message after the dialog has closed, as the edit dialog of the own vocabulary does.

**Accessibility:** the overlay has two live regions that are always in the page, so
screen readers announce new messages: errors in an assertive one, confirmations in a
polite one. The keyboard focus never moves to a message.
