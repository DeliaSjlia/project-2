import { useState } from "react";
import LanguagePicker from "../components/LanguagePicker";
import LearningDashboard from "../components/LearningDashboard";
import VocabularyExercise from "../components/VocabularyExercise";
import TranslationExercise from "../components/TranslationExercise";
import FindMissingWordExercise from "../components/FindMissingWordExercise";
import { mockExerciseContent } from "../data/mockExerciseContent";
import honeyPot from "../assets/illustrations/honey-pot.svg";
import cherryBlossom from "../assets/illustrations/cherry-blossom.svg";
import sunflower from "../assets/illustrations/sunflower.svg";

export default function HomePage({ userId, authLoading, onRoundComplete }) {
  const [activeExercise, setActiveExercise] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("es");
  const content = mockExerciseContent[selectedLanguage];
  const exerciseKey = `${selectedLanguage}:${userId ?? "guest"}`;

  function closeExercise() {
    setActiveExercise(null);
  }

  return (
    <>
      {activeExercise === null && (
        <LearningDashboard key={userId ?? "guest"} userId={userId} authLoading={authLoading} />
      )}
      {activeExercise === "vocabulary" ? (
        <VocabularyExercise
          key={exerciseKey}
          words={content.vocabulary}
          groups={content.groups}
          targetLanguage={selectedLanguage}
          onClose={closeExercise}
          onRoundComplete={onRoundComplete}
        />
      ) : activeExercise === "translation" ? (
        <TranslationExercise
          key={exerciseKey}
          exercises={content.translations}
          groups={content.groups}
          targetLanguage={selectedLanguage}
          onClose={closeExercise}
          onRoundComplete={onRoundComplete}
        />
      ) : activeExercise === "missingWord" ? (
        <FindMissingWordExercise
          key={exerciseKey}
          exercises={content.missingWords}
          groups={content.groups}
          targetLanguage={selectedLanguage}
          onClose={closeExercise}
          onRoundComplete={onRoundComplete}
        />
      ) : (
        <>
          <section>
            <h1>Sprich wie ein Einheimischer.</h1>
            <p>
              Spanisch, Italienisch oder Japanisch — lerne aus dem Deutschen
              in nur 15 Minuten täglich.
            </p>
          </section>

          <section>
            <h2>Welche Sprache wartet auf dich?</h2>

            <LanguagePicker value={selectedLanguage} onChange={setSelectedLanguage} />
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

                <button
                  type="button"
                  onClick={() => setActiveExercise("vocabulary")}
                >
                  Vokabeln üben
                </button>
              </article>

              <article>
                <h3>
                  <img className="illustration" src={cherryBlossom} alt="" aria-hidden="true" />{" "}
                  Übersetzung
                </h3>
                <p>Übersetze kurze Sätze in deine Zielsprache.</p>

                <button
                  type="button"
                  onClick={() => setActiveExercise("translation")}
                >
                  Übersetzung üben
                </button>
              </article>

              <article>
                <h3>
                  <img className="illustration" src={sunflower} alt="" aria-hidden="true" />{" "}
                  Lückentext
                </h3>
                <p>Lies zusammenhängende Texte und wähle die passenden Wörter für die Lücken.</p>

                <button
                  type="button"
                  onClick={() => setActiveExercise("missingWord")}
                >
                  Lückentext üben
                </button>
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
      )}
    </>
  );
}
