// Stands in for src/hooks/useExerciseContent.js: serves the local content
// immediately instead of loading it from Firestore.
import { mockExerciseContent } from '../../src/data/mockExerciseContent.js';

export default function useExerciseContent(language) {
  return {
    content: language ? mockExerciseContent[language] : null,
    error: null,
    isLoading: false,
    retry: () => {},
  };
}
