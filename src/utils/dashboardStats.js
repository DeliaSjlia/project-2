export const dashboardTimeZone = "Europe/Zurich";
const millisecondsPerDay = 24 * 60 * 60 * 1000;

export function getPracticeDay(date, timeZone = dashboardTimeZone) {
  const value = date instanceof Date ? date : new Date(date);
  if (!Number.isFinite(value.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(value);
  const part = (type) => Number(parts.find((entry) => entry.type === type).value);
  // Calendar-day arithmetic avoids 23/25-hour daylight-saving days.
  return Date.UTC(part("year"), part("month") - 1, part("day")) / millisecondsPerDay;
}

function getUniqueCompletions(completions, timeZone) {
  const uniqueCompletions = new Map();
  for (const completion of completions) {
    if (completion.id && completion.completedAt != null && getPracticeDay(completion.completedAt, timeZone) !== null) {
      uniqueCompletions.set(completion.id, completion);
    }
  }
  return [...uniqueCompletions.values()];
}

export function getLanguageStats(completions, timeZone = dashboardTimeZone) {
  const byLanguage = new Map();
  for (const completion of getUniqueCompletions(completions, timeZone)) {
    if (!completion.targetLanguage) continue;
    if (!byLanguage.has(completion.targetLanguage)) {
      byLanguage.set(completion.targetLanguage, {
        targetLanguage: completion.targetLanguage,
        completedExercises: 0,
        byExerciseType: { vocabulary: 0, translation: 0, missingWord: 0 },
      });
    }
    const statistics = byLanguage.get(completion.targetLanguage);
    statistics.completedExercises += 1;
    const type = completion.exerciseType;
    statistics.byExerciseType[type] = (statistics.byExerciseType[type] ?? 0) + 1;
  }
  return [...byLanguage.values()].sort((a, b) => a.targetLanguage.localeCompare(b.targetLanguage));
}

export function getDashboardStats(completions, now = new Date(), timeZone = dashboardTimeZone) {
  const uniqueCompletions = getUniqueCompletions(completions, timeZone);
  const activeDays = new Set(
    uniqueCompletions.map((completion) => getPracticeDay(completion.completedAt, timeZone)),
  );
  const today = getPracticeDay(now, timeZone);
  let day = activeDays.has(today) ? today : today - 1;
  let currentStreak = 0;
  while (activeDays.has(day)) {
    currentStreak += 1;
    day -= 1;
  }

  let longestStreak = 0;
  let consecutiveDays = 0;
  let previousDay = null;
  for (const practiceDay of [...activeDays].sort((a, b) => a - b)) {
    consecutiveDays = practiceDay === previousDay + 1 ? consecutiveDays + 1 : 1;
    longestStreak = Math.max(longestStreak, consecutiveDays);
    previousDay = practiceDay;
  }

  return { completedExercises: uniqueCompletions.length, currentStreak, longestStreak };
}
