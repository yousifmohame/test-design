import React from "react";

export default function WmsCard({
  children,
  title,
  subtitle,
  icon: Icon,
  badge,
  tone = "teal",
  onClick,
  className = "",
}) {
  const Component = onClick ? "button" : "div";
  return (
    <Component
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`wms-ds-card wms-ds-card--${tone} ${onClick ? "wms-ds-card--clickable" : ""} ${className}`.trim()}
    >
      {(title || subtitle || Icon || badge) ? (
        <div className="wms-ds-card__head">
          <div className="min-w-0 flex-1 text-right">
            {title ? <h3 className="wms-ds-card__title">{title}</h3> : null}
            {subtitle ? <p className="wms-ds-card__subtitle">{subtitle}</p> : null}
          </div>
          {badge ? <span className="wms-ds-badge">{badge}</span> : null}
          {Icon ? (
            <div className="wms-ds-card__icon" aria-hidden="true">
              <Icon className="h-5 w-5" />
            </div>
          ) : null}
        </div>
      ) : null}
      {children}
    </Component>
  );
}
