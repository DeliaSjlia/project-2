import { useRef } from "react";
import Button from "../ui/Button.jsx";
import useUserWordForm from "../../hooks/useUserWordForm.js";
import { getLanguage } from "../../data/languages.js";
import { maxWordLength } from "../../utils/userVocabulary.js";
import styles from "./OwnVocabulary.module.css";

export default function OwnWordForm({ userId, targetLanguage }) {
  const { word, setField, error, savedText, saving, submit } = useUserWordForm(userId, targetLanguage);
  const firstInput = useRef(null);

  async function handleSubmit(event) {
    // Ready for the next word without reaching for the mouse.
    if (await submit(event)) firstInput.current?.focus();
  }

  function getInputProps(field, language) {
    return {
      name: field,
      type: "text",
      lang: language,
      value: word[field],
      onChange: (event) => setField(field, event.target.value),
      // Enter confirms a Japanese conversion (key code 229) and must not submit the form.
      onKeyDown: (event) => {
        if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) {
          event.preventDefault();
        }
      },
      readOnly: saving,
      maxLength: maxWordLength,
      autoComplete: "off",
      autoCapitalize: "none",
    };
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label>
        Deutsch
        <input ref={firstInput} required {...getInputProps("sourceText", "de")} />
      </label>
      <label>
        {getLanguage(targetLanguage).label}
        <input required {...getInputProps("targetText", targetLanguage)} />
      </label>
      {targetLanguage === "ja" && (
        <label>
          Lesung in Hiragana (optional)
          <input {...getInputProps("hiragana", "ja")} />
        </label>
      )}
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <Button type="submit" loading={saving}>Hinzufügen</Button>
      <p role="status">{savedText && `„${savedText}“ wurde hinzugefügt.`}</p>
    </form>
  );
}
