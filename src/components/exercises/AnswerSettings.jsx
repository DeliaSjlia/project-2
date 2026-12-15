import Checkbox from "../ui/Checkbox";

export default function AnswerSettings({ ignoreAccents, onChange, disabled, targetLanguage = "es" }) {
  return (
    <Checkbox
      label="Akzente ignorieren"
      description={targetLanguage === "it"
        ? "Zum Beispiel caffe statt caffè."
        : "Zum Beispiel dias statt días; ñ bleibt erforderlich."}
      checked={ignoreAccents}
      onChange={(event) => onChange(event.target.checked)}
      disabled={disabled}
    />
  );
}
