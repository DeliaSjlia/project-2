import { useRef } from "react";
import { Trash2 } from "lucide-react";
import Button from "../ui/Button.jsx";
import Dialog from "../ui/Dialog.jsx";

// Asks before the selected words are deleted. onConfirm starts the deletion after the
// dialog has closed; onClose is called after every close.
export default function OwnWordDeleteDialog({ words, onConfirm, onClose }) {
  const dialog = useRef(null);
  const cancelButton = useRef(null);

  function confirm() {
    dialog.current?.close();
    onConfirm();
  }

  return (
    <Dialog
      ref={dialog}
      role="alertdialog"
      title={words.length === 1 ? "Vokabel löschen?" : "Vokabeln löschen?"}
      description={words.length === 1
        ? `„${words[0].sourceText}“ wird endgültig gelöscht.`
        : "Die ausgewählten Vokabeln werden endgültig gelöscht."}
      // Abbrechen gets the focus, so Enter cancels rather than deletes. Escape cancels too.
      initialFocusRef={cancelButton}
      onClose={onClose}
      actions={(
        <>
          <Button ref={cancelButton} variant="ghost" onClick={() => dialog.current?.close()}>Abbrechen</Button>
          <Button icon={<Trash2 />} onClick={confirm}>Löschen</Button>
        </>
      )}
    />
  );
}
