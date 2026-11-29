export function getVocabularySides(word, direction = "forward") {
  const source = {
    text: word.sourceText,
    language: word.sourceLanguage,
    reading: word.sourceLanguage === "ja" ? word.hiragana : undefined,
  };
  const target = {
    text: word.targetText,
    language: word.targetLanguage,
    reading: word.targetLanguage === "ja" ? word.hiragana : undefined,
  };

  return direction === "reverse"
    ? { front: target, back: source }
    : { front: source, back: target };
}
