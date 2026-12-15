// Minimal stand-in for "firebase/auth". Tests set the behaviour through `firebaseAuthMock`.
export const firebaseAuthMock = {
  createdUser: null,
  updateProfile: async () => {},
  authStateListeners: new Set(),
  reset() {
    this.createdUser = { uid: 'u1', email: 'anna@example.com', displayName: null };
    this.updateProfile = async () => {};
    this.authStateListeners.clear();
  },
};

export async function createUserWithEmailAndPassword(_auth, email) {
  return { user: { ...firebaseAuthMock.createdUser, email } };
}

export function updateProfile(user, profile) {
  return firebaseAuthMock.updateProfile(user, profile);
}

export function onAuthStateChanged(_auth, listener) {
  firebaseAuthMock.authStateListeners.add(listener);
  return () => firebaseAuthMock.authStateListeners.delete(listener);
}

export async function fetchSignInMethodsForEmail() { return []; }
export async function sendPasswordResetEmail() {}
export async function signInWithEmailAndPassword() { return { user: null }; }
export async function signOut() {}
