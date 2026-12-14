export function containsKanji(text) {
  return /[\p{Script=Han}々]/u.test(text);
}

export function defaultHiraganaHelp(difficulty) {
  return difficulty === "beginner";
}

export function hasKanjiContent(item) {
  return [
    item.title, item.text, item.targetText, ...(item.acceptedAnswers ?? []),
    ...(item.gaps ?? []).flatMap((gap) => gap.options),
  ].some((text) => containsKanji(text ?? ""));
}

export function getJapaneseReadingParts(text, readings = {}) {
  const words = Object.keys(readings).filter(Boolean).sort((a, b) => b.length - a.length);
  const parts = [];
  let plainText = "";
  let index = 0;
  while (index < text.length) {
    const word = words.find((word) => text.startsWith(word, index));
    if (word) {
      if (plainText) parts.push({ text: plainText });
      plainText = "";
      parts.push({ text: word, reading: readings[word] });
      index += word.length;
    } else {
      plainText += text[index];
      index += 1;
    }
  }
  if (plainText) parts.push({ text: plainText });
  return parts;
}

export function formatJapaneseChoice(word, readings = {}) {
  const reading = readings[word];
  return reading && reading !== word ? `${word}（${reading}）` : word;
}
