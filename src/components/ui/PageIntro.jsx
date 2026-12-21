import Card from "./Card";

export default function PageIntro({ eyebrow, title, description, meta, art, titleId, titleRef, variant = "default", className = "" }) {
  return (
    <Card as="div" className={["c-page-intro", variant === "compact" && "c-page-intro--compact", className].filter(Boolean).join(" ")}>
      <div className="c-page-intro__content">
        <div className="c-page-intro__meta">
          <span className="c-page-intro__eyebrow">{eyebrow}</span>
          {meta}
        </div>
        <h1 id={titleId} ref={titleRef} tabIndex={titleRef ? -1 : undefined}>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {art && <div className="c-page-intro__art" aria-hidden="true">{art}</div>}
    </Card>
  );
}
