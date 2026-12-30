// wordExample (and readingExample for Japanese) translate "die Katze", the placeholder of the German input.
export const languages = [
  { code: "es", label: "Spanisch", flag: "🇪🇸", translationInstruction: "Übersetze ins Spanische:", wordExample: "el gato" },
  { code: "it", label: "Italienisch", flag: "🇮🇹", translationInstruction: "Übersetze ins Italienische:", wordExample: "il gatto" },
  { code: "ja", label: "Japanisch", flag: "🇯🇵", translationInstruction: "Übersetze ins Japanische:", wordExample: "猫", readingExample: "ねこ" },
];

export function getLanguage(code) {
  return languages.find((language) => language.code === code) ?? languages[0];
}
