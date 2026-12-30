import { addDoc, collection, deleteDoc, deleteField, doc, onSnapshot, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { auth, db } from "../firebase.js";
import { getUserWordData, toUserWord } from "../utils/userVocabulary.js";

function assertSignedIn(userId) {
  if (!userId || auth.currentUser?.uid !== userId) {
    throw new Error("Bitte melde dich an, um deine Vokabeln zu bearbeiten.");
  }
}

export async function addUserWord(userId, word) {
  assertSignedIn(userId);
  const data = getUserWordData(word);
  const reference = await addDoc(collection(db, "users", userId, "vocabulary"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return reference.id;
}

// Replaces the texts of a word. Its language and createdAt stay, so it keeps its place in
// the list. An emptied reading is removed. Fails with the code "not-found" if the word
// was deleted in the meantime.
export async function updateUserWord(userId, wordId, word) {
  assertSignedIn(userId);
  const data = getUserWordData(word);
  await updateDoc(doc(db, "users", userId, "vocabulary", wordId), {
    ...data,
    ...(data.hiragana ? {} : { hiragana: deleteField() }),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteUserWord(userId, wordId) {
  assertSignedIn(userId);
  await deleteDoc(doc(db, "users", userId, "vocabulary", wordId));
}

// Calls onChange with the user's words of one language, newest first, now and after
// every change. Returns the function that ends the subscription.
export function subscribeToUserWords(userId, language, onChange, onError) {
  const reference = query(
    collection(db, "users", userId, "vocabulary"),
    where("targetLanguage", "==", language),
  );
  return onSnapshot(reference, (snapshot) => {
    // Sorted here, because sorting in the query would need a composite index.
    // A word that is still being saved has no server time yet, so use the estimate.
    const words = snapshot.docs
      .map((entry) => ({ id: entry.id, data: entry.data({ serverTimestamps: "estimate" }) }))
      .sort((a, b) => b.data.createdAt.toMillis() - a.data.createdAt.toMillis())
      .map(({ id, data }) => toUserWord(id, data));
    onChange(words);
  }, onError);
}
