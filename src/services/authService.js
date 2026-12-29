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

export { getAuthErrorMessage, describeAuthError } from "../utils/authErrors.js";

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
