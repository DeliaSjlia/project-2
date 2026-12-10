import { Link } from "react-router";

/**
 * @param {(import('react').ComponentPropsWithRef<'button'> |
 *   import('react').ComponentPropsWithRef<'a'> |
 *   import('react').ComponentPropsWithRef<typeof Link>) & {
 *   variant?: 'filled' | 'ghost' | 'plain' | 'text',
 *   size?: 'sm' | 'md' | 'lg',
 *   icon?: import('react').ReactNode,
 *   iconPosition?: 'start' | 'end',
 *   iconOnly?: boolean,
 *   loading?: boolean,
 *   disabled?: boolean,
 * }} props
 */
export default function Button({
  variant = "filled",
  size = "md",
  icon,
  iconPosition = "start",
  iconOnly = false,
  loading = false,
  disabled = false,
  type = "button",
  href,
  to,
  state,
  onClick,
  className = "",
  children,
  ...props
}) {
  const isLink = href != null || to != null;
  const isDisabled = disabled || loading;
  const Tag = isLink ? (to != null && !isDisabled ? Link : "a") : "button";
  const elementProps = isLink
    ? {
        ...(to != null && !isDisabled
          ? { to, state }
          : { href: isDisabled ? undefined : href }),
        role: isDisabled ? "link" : props.role,
        "aria-disabled": isDisabled || props["aria-disabled"],
        tabIndex: isDisabled ? -1 : props.tabIndex,
        onClick: isDisabled ? (event) => event.preventDefault() : onClick,
      }
    : { type, disabled: isDisabled, onClick };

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
    <Tag
      {...props}
      {...elementProps}
      className={classes}
      aria-busy={loading || props["aria-busy"]}
    >
      {(iconOnly || iconPosition === "start") && iconElement}
      {!iconOnly && children != null && (
        <span className="btn__label">{children}</span>
      )}
      {!iconOnly && iconPosition === "end" && iconElement}
      {loading && <span className="btn__spinner" aria-hidden="true" />}
    </Tag>
  );
}
