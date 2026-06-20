import React from "react";

export default function WmsSection({
  title,
  subtitle,
  icon: Icon,
  actions,
  children,
  tone = "teal",
  className = "",
  bodyClassName = "",
}) {
  return (
    <section className={`wms-ds-section wms-ds-section--${tone} ${className}`.trim()}>
      {(title || subtitle || Icon || actions) ? (
        <header className="wms-ds-section__header">
          <div className="flex min-w-0 flex-1 items-center gap-3 text-right">
            {Icon ? (
              <div className="wms-ds-section__icon" aria-hidden="true">
                <Icon className="h-5 w-5" />
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              {title ? <h2 className="wms-ds-section__title">{title}</h2> : null}
              {subtitle ? <p className="wms-ds-section__subtitle">{subtitle}</p> : null}
            </div>
          </div>
          {actions ? <div className="wms-ds-actions">{actions}</div> : null}
        </header>
      ) : null}
      <div className={`wms-ds-section__body ${bodyClassName}`.trim()}>{children}</div>
    </section>
  );
}
