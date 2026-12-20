// Exercise type → URL segment: /:language/:segment, e.g. /es/missing-word.
export const exerciseSegments = {
  vocabulary: "vocabulary",
  translation: "translation",
  missingWord: "missing-word",
};

export function getExerciseType(segment) {
  return Object.keys(exerciseSegments).find((type) => exerciseSegments[type] === segment) ?? null;
}

// The selection inside an exercise (difficulty, groups, settings) lives in the query string.
export function getExerciseSearch({
  difficulty,
  groupIds = [],
  practice = false,
  showHiragana,
  direction,
}) {
  const search = new URLSearchParams();
  if (difficulty) {
    search.set("difficulty", difficulty);
    for (const id of groupIds) search.append("group", id);
    if (showHiragana != null) search.set("hiragana", showHiragana ? "1" : "0");
    if (direction) search.set("direction", direction);
    if (practice) search.set("practice", "1");
  }
  return search;
}

// Without an exercise type the link leads back to the start page.
export function getExerciseHref({ targetLanguage = "es", exerciseType, ...selection }) {
  if (!exerciseType) return "/";
  const search = getExerciseSearch(selection).toString();
  return `/${targetLanguage}/${exerciseSegments[exerciseType]}${search ? `?${search}` : ""}`;
}

// The page where users add and delete their own words.
export function getOwnVocabularyHref(targetLanguage) {
  return `${getExerciseHref({ exerciseType: "vocabulary", targetLanguage })}/own`;
}
