export function getClozeParts(text) {
  return text.split(/(\{\{\d+\}\})/u).filter(Boolean).map((part) => {
    const match = /^\{\{(\d+)\}\}$/u.exec(part);
    return match ? { gapIndex: Number(match[1]) } : { text: part };
  });
}

export function fillClozeText(text, words) {
  return text.replace(/\{\{(\d+)\}\}/gu, (_, index) => words[Number(index)] ?? "＿＿＿");
}

export function evaluateClozeAnswers(item, answers) {
  const complete = item.gaps.length > 0 && item.gaps.every((gap, index) => gap.options.includes(answers[index]));
  const correctGaps = item.gaps.map((gap, index) => gap.answer === answers[index]);
  const correctCount = correctGaps.filter(Boolean).length;
  return { complete, correctGaps, correctCount, correct: complete && correctCount === item.gaps.length };
}
