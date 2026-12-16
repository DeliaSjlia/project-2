import FormControl from "../ui/FormControl";

export default function JapaneseReadingSettings({ checked, onChange }) {
  return (
    <FormControl
      type="checkbox"
      appearance="switch"
      label="Lesung in Hiragana anzeigen"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
    />
  );
}
