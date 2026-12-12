import { useId } from "react";
import Card from "./ui/Card";
import Button from "./ui/Button";

export default function ExerciseCard({ title, description, illustration, to, actionLabel }) {
  const titleId = useId();

  return (
    <Card aria-labelledby={titleId}>
      <h3 id={titleId} className="c-card__title">
        {illustration && <img className="illustration c-card__illustration" src={illustration} alt="" aria-hidden="true" />}
        {title}
      </h3>
      <p className="c-card__description">{description}</p>
      <div className="c-card__action">
        <Button to={to}>{actionLabel}</Button>
      </div>
    </Card>
  );
}
