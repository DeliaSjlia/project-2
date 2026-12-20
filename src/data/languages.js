export const languages = [
  { code: "es", label: "Spanisch", nativeName: "Español", flag: "🇪🇸", translationInstruction: "Übersetze ins Spanische:" },
  { code: "it", label: "Italienisch", nativeName: "Italiano", flag: "🇮🇹", translationInstruction: "Übersetze ins Italienische:" },
  { code: "ja", label: "Japanisch", nativeName: "日本語", flag: "🇯🇵", translationInstruction: "Übersetze ins Japanische:" },
];

export function getLanguage(code) {
  return languages.find((language) => language.code === code) ?? languages[0];
}
