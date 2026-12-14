export default function Card({ as: Tag = "article", className = "", children, ...props }) {
  return (
    <Tag {...props} className={["c-card", className].filter(Boolean).join(" ")}>
      {children}
    </Tag>
  );
}
