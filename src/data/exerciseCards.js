import honeyPot from "../assets/illustrations/honey-pot.svg";
import cherryBlossom from "../assets/illustrations/cherry-blossom.svg";
import sunflower from "../assets/illustrations/sunflower.svg";
import seedling from "../assets/illustrations/seedling.svg";

export const exerciseCards = [
  {
    id: "vocabulary",
    title: "Vokabeln",
    description: "Wiederhole bekannte Wörter und lerne neue dazu.",
    illustration: honeyPot,
    actionLabel: "Vokabeln üben",
  },
  {
    id: "translation",
    title: "Übersetzung",
    description: "Übersetze kurze Sätze in deine Zielsprache.",
    illustration: cherryBlossom,
    actionLabel: "Übersetzung üben",
  },
  {
    id: "missingWord",
    title: "Lückentext",
    description:
      "Lies zusammenhängende Texte und wähle die passenden Wörter für die Lücken.",
    illustration: sunflower,
    actionLabel: "Lückentext üben",
  },
];

// On the start page, in a section of its own: adding words is not an exercise.
export const ownVocabularyCard = {
  title: "Eigene Vokabeln",
  description:
    "Lege Wörter an, die du lernen möchtest. Sie erscheinen als eigene Gruppe in der Vokabelübung.",
  illustration: seedling,
  actionLabel: "Vokabeln bearbeiten",
};
