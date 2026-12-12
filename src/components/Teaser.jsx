import { useId } from "react";
import Card from "./ui/Card";

export default function Teaser({ title, description, children }) {
  const titleId = useId();

  return (
    <Card as="section" className="c-card--teaser" aria-labelledby={titleId}>
      <h2 id={titleId} className="c-card__title">{title}</h2>
      <p className="c-card__description">{description}</p>
      {children && <div className="c-card__action">{children}</div>}
    </Card>
  );
}
