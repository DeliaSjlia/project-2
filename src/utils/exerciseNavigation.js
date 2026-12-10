export function getExerciseSearch({
  targetLanguage = "es",
  exerciseType,
  difficulty,
  groupIds = [],
  practice = false,
  showHiragana,
  direction,
}) {
  const search = new URLSearchParams({ language: targetLanguage });
  if (exerciseType) search.set("exercise", exerciseType);
  if (difficulty) {
    search.set("difficulty", difficulty);
    for (const id of groupIds) search.append("group", id);
    if (showHiragana != null) search.set("hiragana", showHiragana ? "1" : "0");
    if (direction) search.set("direction", direction);
    if (practice) search.set("practice", "1");
  }
  return search;
}

export function getExerciseHref(selection) {
  return `/?${getExerciseSearch(selection)}`;
}
