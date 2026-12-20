import { languages } from "../data/languages";
import SelectGrid from "./ui/SelectGrid";
import spanishFlag from "../assets/illustrations/spanish-flag.svg";
import italianFlag from "../assets/illustrations/italian-flag.svg";
import japanFlag from "../assets/illustrations/japan-flag.svg";

const languageFlags = { es: spanishFlag, it: italianFlag, ja: japanFlag };

export default function LanguagePicker({ value, onChange }) {
  return (
    <SelectGrid
      legend="Lernsprache auswählen"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      options={languages.map(({ code, label }) => ({
        value: code,
        label,
        icon: <img src={languageFlags[code]} alt="" width="40" height="40" />,
      }))}
    />
  );
}
