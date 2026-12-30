# Dialog

Import from `src/components/ui/Dialog.jsx`. Styles (`c-dialog`) are included through
the global SCSS entry point. `Dialog` is a native `<dialog>` that opens as a modal as
soon as it is shown, so the browser handles the backdrop, Escape and keeping the
focus inside.

- `title`: visible heading, required. It labels the dialog.
- `description`: optional text below the title. It describes the dialog.
- `actions`: optional buttons, shown in a row at the end.
- `busy`: while true, Escape does not close the dialog and it is marked `aria-busy`.
- `initialFocusRef`: the element that gets the focus when the dialog opens.
- `onClose`: called after every close (buttons, Escape). Remove the dialog here.
- `ref`: gives `close()`.

Other props, such as `role="alertdialog"` or `className`, go to the `<dialog>`.

**Open and close:** show the dialog only while it is needed and remove it in
`onClose`. Always close it with `ref.current.close()`, never by removing it while it
is open: only closing returns the focus to the button that opened it.

```jsx
const [confirming, setConfirming] = useState(false);

<Button onClick={() => setConfirming(true)}>Löschen</Button>
{confirming && <ConfirmDialog onClose={() => setConfirming(false)} />}

function ConfirmDialog({ onClose }) {
  const dialog = useRef(null);
  const cancelButton = useRef(null);

  return (
    <Dialog
      ref={dialog}
      role="alertdialog"
      title="Vokabel löschen?"
      description="„Katze“ wird endgültig gelöscht."
      initialFocusRef={cancelButton}
      onClose={onClose}
      actions={(
        <>
          <Button ref={cancelButton} variant="ghost" onClick={() => dialog.current?.close()}>Abbrechen</Button>
          <Button onClick={() => { dialog.current?.close(); deleteWord(); }}>Löschen</Button>
        </>
      )}
    />
  );
}
```

**Forms:** put the form in the children and link the submit button in `actions` with
the `form` attribute (`<Button type="submit" form={formId}>`). Enter in a field still
submits. See `OwnWordEditDialog` for an example.
