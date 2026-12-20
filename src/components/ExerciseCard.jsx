import { useId } from "react";
import Card from "./ui/Card";
import Button from "./ui/Button";

export default function ExerciseCard({ title, category, description, illustration, to, actionLabel }) {
  const titleId = useId();

  return (
    <Card className="c-exercise-card" aria-labelledby={titleId}>
      <div className="c-exercise-card__meta">
        {illustration && (
          <span className="c-icon-background c-icon-background--large" aria-hidden="true">
            <img src={illustration} alt="" width="40" height="40" />
          </span>
        )}
        {category && <span className="c-exercise-card__category">{category}</span>}
      </div>
      <h3 id={titleId} className="c-card__title">
        {title}
      </h3>
      <p className="c-card__description">{description}</p>
      <div className="c-card__action c-exercise-card__action">
        <Button to={to} variant="filled" size="lg">{actionLabel}</Button>
      </div>
    </Card>
  );
}
