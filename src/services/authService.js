import {
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase.js";
import { toAuthUser } from "../models/authUser.js";
import { withRetry } from "../utils/withRetry.js";

const authUserListeners = new Set();

export function subscribeToAuth(onUserChanged) {
  const notify = (firebaseUser) => {
    onUserChanged(toAuthUser(firebaseUser));
  };
  authUserListeners.add(notify);

  const unsubscribe = onAuthStateChanged(auth, notify);

  return () => {
    authUserListeners.delete(notify);
    unsubscribe();
  };
}

export async function checkEmailExists(email) {
  const methods = await fetchSignInMethodsForEmail(auth, email);
  return methods.length > 0;
}

export function resetPassword(email) {
  return sendPasswordResetEmail(auth, email);
}

export async function signIn(email, password) {
  const credentials = await signInWithEmailAndPassword(auth, email, password);
  return toAuthUser(credentials.user);
}

export async function register(email, password, displayName) {
  const credentials = await createUserWithEmailAndPassword(
    auth,
    email,
    password,
  );

  try {
    await withRetry(() =>
      updateProfile(credentials.user, { displayName: displayName.trim() }),
    );
  } catch (profileError) {
    console.error("Fehler beim Aktualisieren des Profils:", profileError);
  }

  const user = toAuthUser(credentials.user);
  authUserListeners.forEach((notify) => notify(credentials.user));

  return user;
}

export function logOut() {
  return signOut(auth);
}

export function getAuthErrorMessage(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "Diese E-Mail-Adresse wird bereits verwendet.";
    case "auth/weak-password":
      return "Das Passwort ist zu schwach. Verwende mindestens 6 Zeichen.";
    case "auth/operation-not-allowed":
      return "Die Registrierung ist derzeit deaktiviert.";
    case "auth/invalid-credential":
    case "auth/invalid-login-credentials":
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
