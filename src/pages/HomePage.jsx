import { useSearchParams } from "react-router";
import Button from "../components/ui/Button.jsx";
import LanguagePicker from "../components/LanguagePicker";
import LearningDashboard from "../components/LearningDashboard";
import VocabularyExercise from "../components/VocabularyExercise";
import TranslationExercise from "../components/TranslationExercise";
import FindMissingWordExercise from "../components/FindMissingWordExercise";
import { getLanguage } from "../data/languages";
import { getExerciseHref } from "../utils/exerciseNavigation";
import useExerciseContent from "../hooks/useExerciseContent.js";
import honeyPot from "../assets/illustrations/honey-pot.svg";
import cherryBlossom from "../assets/illustrations/cherry-blossom.svg";
import sunflower from "../assets/illustrations/sunflower.svg";

export default function HomePage({ userId, authLoading, onRoundComplete }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedExercise = searchParams.get("exercise");
  const activeExercise = ["vocabulary", "translation", "missingWord"].includes(requestedExercise)
    ? requestedExercise
    : null;
  const selectedLanguage = getLanguage(searchParams.get("language")).code;
  // The start page itself needs no exercise content: load it only for an exercise.
  const { content, error: contentError, retry: retryContent } = useExerciseContent(
    activeExercise ? selectedLanguage : null,
  );
  const exerciseKey = `${selectedLanguage}:${userId ?? "guest"}`;

  return (
    <>
      {activeExercise === null && (
        <LearningDashboard key={userId ?? "guest"} userId={userId} authLoading={authLoading} />
      )}
      {activeExercise !== null && content === null ? (
        <section>
          {contentError ? (
            <>
              <p role="alert">Die Übungen konnten nicht geladen werden.</p>
              <Button onClick={retryContent}>Erneut versuchen</Button>
            </>
          ) : (
            <p role="status">Übungen werden geladen …</p>
          )}
        </section>
      ) : activeExercise === "vocabulary" ? (
        <VocabularyExercise
          key={exerciseKey}
          words={content.vocabulary}
          groups={content.groups}
          targetLanguage={selectedLanguage}
          onRoundComplete={onRoundComplete}
        />
      ) : activeExercise === "translation" ? (
        <TranslationExercise
          key={exerciseKey}
          exercises={content.translations}
          groups={content.groups}
          targetLanguage={selectedLanguage}
          onRoundComplete={onRoundComplete}
        />
      ) : activeExercise === "missingWord" ? (
        <FindMissingWordExercise
          key={exerciseKey}
          exercises={content.missingWords}
          groups={content.groups}
          targetLanguage={selectedLanguage}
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

            <LanguagePicker
              value={selectedLanguage}
              onChange={(language) => setSearchParams({ language }, { replace: true })}
            />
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

                <Button
                  to={getExerciseHref({ exerciseType: "vocabulary", targetLanguage: selectedLanguage })}
                >
                  Vokabeln üben
                </Button>
              </article>

              <article>
                <h3>
                  <img className="illustration" src={cherryBlossom} alt="" aria-hidden="true" />{" "}
                  Übersetzung
                </h3>
                <p>Übersetze kurze Sätze in deine Zielsprache.</p>

                <Button
                  to={getExerciseHref({ exerciseType: "translation", targetLanguage: selectedLanguage })}
                >
                  Übersetzung üben
                </Button>
              </article>

              <article>
                <h3>
                  <img className="illustration" src={sunflower} alt="" aria-hidden="true" />{" "}
                  Lückentext
                </h3>
                <p>Ergänze fehlende Wörter und übe im Kontext.</p>

                <Button
                  to={getExerciseHref({ exerciseType: "missingWord", targetLanguage: selectedLanguage })}
                >
                  Lückentext üben
                </Button>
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
