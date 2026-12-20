import { useId } from "react";
import Card from "./ui/Card";

export default function Teaser({ title, description, icon, children }) {
  const titleId = useId();

  return (
    <Card as="section" className={["c-teaser", icon && "c-teaser--with-icon"].filter(Boolean).join(" ")} aria-labelledby={titleId}>
      {icon && <span className="c-icon-background" aria-hidden="true">{icon}</span>}
      <div className="c-teaser__content">
        <h2 id={titleId}>{title}</h2>
        <p className="c-card__description">{description}</p>
        {children && <div className="c-card__action">{children}</div>}
      </div>
    </Card>
  );
}
