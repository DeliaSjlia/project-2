// Stands in for src/hooks/useExerciseContent.js: serves the test fixture
// immediately instead of loading it from Firestore.
import { exerciseContent } from '../fixtures/exerciseContent.js';

export default function useExerciseContent(language) {
  return {
    content: language ? exerciseContent[language] : null,
    error: null,
    isLoading: false,
    retry: () => {},
  };
}
