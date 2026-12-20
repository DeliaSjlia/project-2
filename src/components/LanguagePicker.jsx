import { useId } from "react";
import { languages } from "../data/languages";
import FormControl from "./ui/FormControl";
import ControlGroup from "./ui/ControlGroup";
import styles from "./LanguagePicker.module.css";

// compact: smaller tiles, for pages where the picker is not the focus.
export default function LanguagePicker({ value, onChange, compact = false }) {
  const id = useId();

  return (
    <ControlGroup legend="Lernsprache auswählen" layout="grid" className={styles.picker} data-compact={compact || undefined}>
      {languages.map((language) => (
        <FormControl
          key={language.code}
          type="radio"
          appearance="select-grid"
          name={id}
          value={language.code}
          checked={value === language.code}
          onChange={() => onChange(language.code)}
          label={(
            <span className={styles.content}>
              <span className={styles.flag} aria-hidden="true">{language.flag}</span>
              <span>{language.label}</span>
            </span>
          )}
        />
      ))}
    </ControlGroup>
  );
}
