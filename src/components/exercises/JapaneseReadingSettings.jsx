import Toggle from "../ui/Toggle";

export default function JapaneseReadingSettings({ checked, onChange }) {
  return (
    <Toggle
      label="Lesung in Hiragana anzeigen"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
    />
  );
}
