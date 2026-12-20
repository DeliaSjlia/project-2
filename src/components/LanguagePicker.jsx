import { languages } from "../data/languages";
import { languageFlags } from "../data/languageFlags";
import SelectGrid from "./ui/SelectGrid";

export default function LanguagePicker({ value, onChange }) {
  return (
    <SelectGrid
      legend="Lernsprache auswählen"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      options={languages.map(({ code, label, nativeName }) => ({
        value: code,
        label,
        icon: <img src={languageFlags[code]} alt="" width="40" height="40" />,
        description: <span lang={code}>{nativeName}</span>,
      }))}
    />
  );
}
