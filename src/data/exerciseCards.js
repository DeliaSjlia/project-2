import honeyPot from "../assets/illustrations/honey-pot.svg";
import cherryBlossom from "../assets/illustrations/cherry-blossom.svg";
import sunflower from "../assets/illustrations/sunflower.svg";

export const exerciseCards = [
  {
    id: "vocabulary",
    title: "Vokabeln",
    category: "Wortschatz",
    description: "Wiederhole bekannte Wörter und lerne neue dazu.",
    illustration: honeyPot,
    actionLabel: "Vokabeln üben",
  },
  {
    id: "translation",
    title: "Übersetzung",
    category: "Satzbau",
    description: "Übersetze kurze Sätze in deine Zielsprache.",
    illustration: cherryBlossom,
    actionLabel: "Übersetzung üben",
  },
  {
    id: "missingWord",
    title: "Lückentext",
    category: "Leseverständnis",
    description: "Lies zusammenhängende Texte und wähle die passenden Wörter für die Lücken.",
    illustration: sunflower,
    actionLabel: "Lückentext üben",
  },
];
