import { saveExerciseCompletion } from "../services/exerciseCompletionService.js";
import useCompletionSaveState from "./useCompletionSaveState.js";

export default function useCompletionSaver(userId) {
  return useCompletionSaveState(userId, saveExerciseCompletion);
}
