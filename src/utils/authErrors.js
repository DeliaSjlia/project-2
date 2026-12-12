export function getAuthErrorMessage(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "Diese E-Mail-Adresse wird bereits verwendet.";
    case "auth/weak-password":
      return "Das Passwort ist zu schwach. Verwende mindestens 6 Zeichen.";
    case "auth/operation-not-allowed":
      return "Die Registrierung ist derzeit deaktiviert.";
    case "auth/invalid-credential":
      return "E-Mail-Adresse oder Passwort ist falsch.";
    case "auth/invalid-email":
      return "Bitte gib eine gültige E-Mail-Adresse ein.";
    case "auth/user-disabled":
      return "Dieses Konto wurde deaktiviert.";
    case "auth/too-many-requests":
      return "Zu viele Versuche. Bitte versuche es später erneut.";
    case "auth/network-request-failed":
      return "Netzwerkfehler. Bitte versuche es erneut.";
    case "auth/missing-email":
      return "Bitte gib eine E-Mail-Adresse ein.";
    case "auth/missing-password":
      return "Bitte gib ein Passwort ein.";
    default:
      return "Authentifizierung fehlgeschlagen.";
  }
}
