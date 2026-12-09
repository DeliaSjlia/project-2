import { useState } from "react";
import { Link } from "react-router";
import LanguagePicker from "../components/LanguagePicker";
import LearningDashboard from "../components/LearningDashboard";
import {
  loadSelectedLanguage,
  saveSelectedLanguage,
} from "../utils/selectedLanguage.js";
import honeyPot from "../assets/illustrations/honey-pot.svg";
import cherryBlossom from "../assets/illustrations/cherry-blossom.svg";
import sunflower from "../assets/illustrations/sunflower.svg";

export default function HomePage({ userId, authLoading }) {
  const [selectedLanguage, setSelectedLanguage] = useState(loadSelectedLanguage);

  function selectLanguage(language) {
    setSelectedLanguage(language);
    saveSelectedLanguage(language);
  }

  return (
    <>
      <LearningDashboard key={userId ?? "guest"} userId={userId} authLoading={authLoading} />
      <section>
        <h1>Sprich wie ein Einheimischer.</h1>
        <p>
          Spanisch, Italienisch oder Japanisch — lerne aus dem Deutschen
          in nur 15 Minuten täglich.
        </p>
      </section>

      <section>
        <h2>Welche Sprache wartet auf dich?</h2>

        <LanguagePicker value={selectedLanguage} onChange={selectLanguage} />
      </section>

      <section>
        <h2>Was möchtest du heute üben?</h2>

        <div className="cards">
          <article>
            <h3>
              <img className="illustration" src={honeyPot} alt="" aria-hidden="true" />{" "}
              Vokabeln
            </h3>
            <p>Wiederhole bekannte Wörter und lerne neue dazu.</p>

            <Link to={`/${selectedLanguage}/vocabulary`}>
              Vokabeln üben
            </Link>
          </article>

          <article>
            <h3>
              <img className="illustration" src={cherryBlossom} alt="" aria-hidden="true" />{" "}
              Übersetzung
            </h3>
            <p>Übersetze kurze Sätze in deine Zielsprache.</p>

            <Link to={`/${selectedLanguage}/translation`}>
              Übersetzung üben
            </Link>
          </article>

          <article>
            <h3>
              <img className="illustration" src={sunflower} alt="" aria-hidden="true" />{" "}
              Lückentext
            </h3>
            <p>Ergänze fehlende Wörter und übe im Kontext.</p>

            <Link to={`/${selectedLanguage}/missing-word`}>
              Lückentext üben
            </Link>
          </article>
        </div>
      </section>

      <section>
        <h2>Mit kleinen Schritten zum Ziel</h2>
        <p>
          Eine kurze Lektion am Morgen, ein paar neue Wörter in der
          Mittagspause: Du bestimmst, wann und wie du lernst.
        </p>
      </section>

      <section>
        <h2>Deine Reise beginnt heute.</h2>
        <p>
          Erstelle dein Konto und starte direkt mit der ersten Lektion.
        </p>
      </section>
    </>
  );
}
