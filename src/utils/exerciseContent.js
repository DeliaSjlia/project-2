// Exercise content as stored in Firestore and as used by the exercise pages.
//
// Firestore:
//   learningGroups/{groupId}  title, difficulty, sourceLanguage, targetLanguage, order
//   exerciseItems/{itemId}    type, groupId, sourceLanguage, targetLanguage, order
//                             + the fields of that type (see requiredItemFields)
//
// App (one language): { groups, vocabulary, translations, missingWords }

export const LEARNING_GROUPS = "learningGroups";
export const EXERCISE_ITEMS = "exerciseItems";

// Item type in Firestore → list name in the app's content object.
export const contentListByType = {
  vocabulary: "vocabulary",
  translation: "translations",
  missingWord: "missingWords",
};

const requiredGroupFields = ["title", "difficulty", "sourceLanguage", "targetLanguage"];
const requiredItemFields = {
  vocabulary: ["sourceText", "targetText"],
  translation: ["prompt", "acceptedAnswers"],
  missingWord: ["hint", "acceptedAnswers"],
};
// Text around the gap: must exist, but may be empty (gap at the start or end).
const requiredTextFields = {
  vocabulary: [],
  translation: [],
  missingWord: ["before", "after"],
};

// Turns the app-shaped content of all languages into Firestore documents.
// Language and order are taken from the group and the list position, so the
// source files need not repeat them on every item.
export function toFirestoreDocuments(contentByLanguage) {
  const groups = [];
  const items = [];

  for (const content of Object.values(contentByLanguage)) {
    const groupsById = new Map(content.groups.map((group) => [group.id, group]));

    content.groups.forEach(({ id, ...group }, order) => {
      groups.push({ id, data: { ...group, order } });
    });

    for (const [type, list] of Object.entries(contentListByType)) {
      content[list].forEach(({ id, ...item }, order) => {
        const group = groupsById.get(item.groupId);
        items.push({
          id,
          data: {
            ...item,
            type,
            sourceLanguage: group?.sourceLanguage ?? item.sourceLanguage,
            targetLanguage: group?.targetLanguage ?? item.targetLanguage,
            order,
          },
        });
      });
    }
  }

  return { groups, items };
}

const byOrder = (a, b) => a.order - b.order;

function stripStorageFields(entry) {
  const { type, order, ...rest } = entry;
  void type;
  void order;
  return rest;
}

// Turns the Firestore documents of one language back into the app's shape.
// Entries are plain objects: { id, ...documentData }.
export function toExerciseContent(groupEntries, itemEntries) {
  const content = {
    groups: [...groupEntries].sort(byOrder).map(stripStorageFields),
  };

  for (const [type, list] of Object.entries(contentListByType)) {
    content[list] = itemEntries
      .filter((item) => item.type === type)
      .sort(byOrder)
      .map(stripStorageFields);
  }

  return content;
}

function isFilled(value) {
  if (Array.isArray(value)) return value.length > 0 && value.every(isFilled);
  return typeof value === "string" && value.trim() !== "";
}

// Lists everything that would make the content unusable. An empty list means valid.
export function validateExerciseContent(contentByLanguage) {
  const problems = [];
  const seenIds = new Set();

  function checkId(id, label) {
    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id ?? "")) problems.push(`${label}: invalid ID "${id}"`);
    else if (seenIds.has(id)) problems.push(`${label}: duplicate ID "${id}"`);
    seenIds.add(id);
  }

  for (const [language, content] of Object.entries(contentByLanguage)) {
    const groupsById = new Map();

    for (const group of content.groups) {
      checkId(group.id, `group ${group.id}`);
      groupsById.set(group.id, group);
      for (const field of requiredGroupFields) {
        if (!isFilled(group[field])) problems.push(`group ${group.id}: missing ${field}`);
      }
      if (group.targetLanguage !== language) {
        problems.push(`group ${group.id}: listed under "${language}" but targets "${group.targetLanguage}"`);
      }
    }

    for (const [type, list] of Object.entries(contentListByType)) {
      for (const item of content[list] ?? []) {
        const label = `${type} ${item.id}`;
        checkId(item.id, label);
        if (!groupsById.has(item.groupId)) {
          problems.push(`${label}: group "${item.groupId}" does not exist in "${language}"`);
        }
        for (const field of requiredItemFields[type]) {
          if (!isFilled(item[field])) problems.push(`${label}: missing ${field}`);
        }
        for (const field of requiredTextFields[type]) {
          if (typeof item[field] !== "string") problems.push(`${label}: missing ${field}`);
        }
        if (item.targetLanguage && item.targetLanguage !== language) {
          problems.push(`${label}: listed under "${language}" but targets "${item.targetLanguage}"`);
        }
      }
    }
  }

  return problems;
}
