# Toast notifications

`App` mounts one `ToastProvider` above its routes, so notifications survive navigation.
For a local visual preview, run `npm run dev` and open `/docs/toasts.html`.
This page uses sample notifications and never calls Firebase. “Speicherfehler testen” runs the production save-state hook with a local persistence adapter: the first save rejects after one second, and the retry resolves after one second. It uses the same notification observer, recovery panel, and loading button as the app.
Use `useToast()` inside that provider after an operation actually succeeds or fails:

```jsx
const { notify, dismiss } = useToast();

notify({
  id: "example-save",
  variant: "success",
  title: "Fortschritt aktualisiert",
  description: "Deine Übung zählt jetzt zu deiner Statistik.",
});

notify({
  id: "example-save",
  variant: "error",
  title: "Fortschritt nicht gespeichert",
  description: "Bitte versuche es erneut.",
});

dismiss("example-save");
```

- Variants: `success`, `error`, `warning`, `info` (the default).
- `title` is required; `description`, `id`, and `duration` are optional. Toasts display information and a close button; workflow actions belong on the page.
- Providing the same `id` replaces its existing notification and announces the new message.
- Success and information default to 8 seconds. Errors and warnings stay until dismissed. `duration: 0` makes any message persistent; otherwise duration is milliseconds.
- Timers preserve the remaining time during pointer hover, keyboard focus within the notification region, and when the browser tab is hidden.
- The top-right stack scrolls when needed and fits small screens. Status icons sit vertically centered; the Lucide close icon has a 44px button target.
- Persistent live regions announce success/information/warnings politely and errors assertively. Only the message text is announced; controls remain separately keyboard accessible. Notifications never take focus on arrival. Closing a focused notification returns focus to the previous control or the next notification.
- Animation respects reduced motion; variants use soft green/red/amber/blue backgrounds in light mode and muted tinted backgrounds in dark mode, with a forced-colors fallback.

Current uses are registration success, password-reset request confirmation, and exercise-save results. Save retries live in a separate “Nicht gespeicherter Fortschritt” section below page content, available even after dismissing the toast or navigating away from the results. The controls stay while retrying and disappear after confirmation. Field validation remains inline. Save messages are observed once per state change; dismissal and route changes do not cause repeated notifications. Account changes clear the previous account's save notifications and recovery controls.

For a live manual save-failure check, sign in, load an exercise, then set the browser's Network panel to Offline before completing the round. Wait for the save to fail: the error toast appears at the top right and the retry panel below the page content, just above the footer. Restore the connection before clicking “Erneut speichern”. Keep the tab open throughout; unsaved attempts are held in memory. The local preview is the repeatable option without writing actual statistics.

The toast tests in `npm test` use Node's built-in test runner and cover notification defaults, replacement/dismissal, and timer expiry/pause/cancellation without additional dependencies. Use the local preview for manual checks of keyboard focus, announcements, visual appearance, and the full save/retry flow. The preview never creates real accounts, sends email, or writes dashboard records.
