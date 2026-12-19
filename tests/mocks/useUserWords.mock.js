// Stands in for src/hooks/useUserWords.js. Tests set the result to render.
export const userWordsMock = { result: { words: [], error: null, retry: () => {} } };

export default function useUserWords() {
  return userWordsMock.result;
}
