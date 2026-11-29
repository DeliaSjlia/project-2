import { useState } from "react";
import { X } from "lucide-react";
import { registrationDialogId } from "../vars.js";
import LoginForm from "./LoginForm.jsx";
import PasswordResetDialog from "./PasswordResetDialog.jsx";
import Button from "./ui/Button.jsx";

export default function LoginDialog({ mode, onModeChange }) {
  const [resetEmail, setResetEmail] = useState("");
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  return (
    <>
      <dialog id={registrationDialogId} closedby="any">
        <div>
          <Button
            variant="ghost"
            iconOnly
            icon={<X />}
            aria-label="Schliessen"
            commandfor={registrationDialogId}
            command="close"
          />
        </div>

        <LoginForm
          mode={mode}
          onModeChange={onModeChange}
          onPasswordReset={(email) => {
            setResetEmail(email);
            document.getElementById(registrationDialogId)?.close();
            setResetDialogOpen(true);
          }}
        />
      </dialog>

      <PasswordResetDialog
        email={resetEmail}
        onEmailChange={setResetEmail}
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
      />
    </>
  );
}
