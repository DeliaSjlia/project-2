import { useId, useState } from "react";
import { Clock, Globe, Sparkles } from "lucide-react";
import ExerciseCard from "../components/ExerciseCard";
import Teaser from "../components/Teaser";
import PageIntro from "../components/ui/PageIntro";
import LanguagePicker from "../components/LanguagePicker";
import LearningStatistics from "../components/LearningStatistics";
import { exerciseCards } from "../data/exerciseCards";
import { getExerciseHref } from "../utils/exerciseNavigation";
import {
  loadSelectedLanguage,
  saveSelectedLanguage,
} from "../utils/selectedLanguage.js";

export default function HomePage({ userId, authLoading }) {
  const pageId = useId();
  const languagesTitleId = `${pageId}-languages`;
  const exercisesTitleId = `${pageId}-exercises`;
  const [selectedLanguage, setSelectedLanguage] = useState(loadSelectedLanguage);

  function selectLanguage(language) {
    setSelectedLanguage(language);
    saveSelectedLanguage(language);
  }

  return (
    <div className="c-home">
      <PageIntro
        className="c-home__intro"
        eyebrow="Dein Sprachtrainer"
        title={<>Neue Sprache. <span className="c-page-intro__accent c-home__title-accent">Dein Tempo.</span></>}
        description="Lerne Spanisch, Italienisch oder Japanisch – mit kurzen Übungen, die in deinen Alltag passen."
        art={
          <div className="c-home__globe">
            <Globe className="c-home__globe-icon" size={240} strokeWidth={0.65} />
            <span className="c-home__greeting c-home__greeting--spanish" lang="es">¡Hola!</span>
            <span className="c-home__greeting c-home__greeting--japanese" lang="ja">こんにちは</span>
            <span className="c-home__greeting c-home__greeting--italian" lang="it">Ciao!</span>
          </div>
        }
      />

      <section className="c-home__section" aria-labelledby={languagesTitleId}>
        <h2 id={languagesTitleId}>Welche Sprache wartet auf dich?</h2>

        <LanguagePicker value={selectedLanguage} onChange={selectLanguage} />
      </section>

      <section className="c-home__section" aria-labelledby={exercisesTitleId}>
        <h2 id={exercisesTitleId}>Was möchtest du heute üben?</h2>

        <div className="c-card-grid">
          {exerciseCards.map(({ id, ...card }) => (
            <ExerciseCard
              key={id}
              {...card}
              to={getExerciseHref({ exerciseType: id, targetLanguage: selectedLanguage })}
            />
          ))}
        </div>
      </section>

      <div className="c-home__teasers">
        <Teaser
          icon={<Clock size={24} />}
          title="Mit kleinen Schritten zum Ziel"
          description="Eine kurze Lektion am Morgen, ein paar neue Wörter in der Mittagspause: Du bestimmst, wann und wie du lernst."
        />
        <Teaser
          icon={<Sparkles size={24} />}
          title="Deine Reise beginnt heute."
          description="Wähle eine Sprache und probiere deine erste Übung aus. Du kannst direkt loslegen."
        />
      </div>

      <LearningStatistics key={userId ?? "guest"} userId={userId} authLoading={authLoading} />
    </div>
  );
}
