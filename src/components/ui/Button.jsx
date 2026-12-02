/**
 * @param {import('react').ComponentPropsWithRef<'button'> & {
 *   variant?: 'primary' | 'secondary' | 'text' | 'ghost',
 *   size?: 'sm' | 'md' | 'lg',
 *   icon?: import('react').ReactNode,
 *   iconPosition?: 'start' | 'end',
 *   iconOnly?: boolean,
 *   loading?: boolean,
 * }} props
 */
export default function Button({
  variant = "primary",
  size = "md",
  icon,
  iconPosition = "start",
  iconOnly = false,
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...props
}) {
  if (iconOnly && (icon == null || icon === false)) {
    throw new Error("An icon-only Button requires an icon.");
  }

  if (
    iconOnly &&
    !props["aria-label"]?.trim() &&
    !props["aria-labelledby"]?.trim()
  ) {
    throw new Error(
      "An icon-only Button requires aria-label or aria-labelledby.",
    );
  }

  const classes = [
    "btn",
    `btn-${variant}`,
    `btn--${size}`,
    iconOnly && "btn--icon-only",
    loading && "btn--loading",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const iconElement =
    icon != null && icon !== false ? (
      <span className="btn__icon" aria-hidden="true">
        {icon}
      </span>
    ) : null;

  return (
    <button
      {...props}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || props["aria-busy"]}
    >
      {(iconOnly || iconPosition === "start") && iconElement}
      {!iconOnly && children != null && (
        <span className="btn__label">{children}</span>
      )}
      {!iconOnly && iconPosition === "end" && iconElement}
      {loading && <span className="btn__spinner" aria-hidden="true" />}
    </button>
  );
}
