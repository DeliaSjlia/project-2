import { getLanguage } from "../../data/languages.js";
import { maxWordLength } from "../../utils/userVocabulary.js";

// The inputs of one word, shared by the add form and the edit dialog.
// firstInputRef points to the German input, for moving the focus there. Inputs named
// in invalidFields are marked invalid and described by the element with errorId.
export default function OwnWordFields({ word, setField, targetLanguage, saving, firstInputRef, invalidFields = [], errorId }) {
  function getInputProps(field, language) {
    const invalid = invalidFields.includes(field);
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
      "aria-invalid": invalid || undefined,
      "aria-describedby": invalid ? errorId : undefined,
    };
  }

  return (
    <>
      <label>
        Deutsch
        <input ref={firstInputRef} required {...getInputProps("sourceText", "de")} />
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
    </>
  );
}
