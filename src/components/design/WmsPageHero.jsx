import React from "react";

export default function WmsPageHero({
  title,
  subtitle,
  eyebrow,
  screenCode,
  icon: Icon,
  actions,
  className = "",
}) {
  return (
    <section className={`wms-ds-hero ${className}`.trim()}>
      <div className="wms-ds-hero__content">
        {Icon ? (
          <div className="wms-ds-hero__icon" aria-hidden="true">
            <Icon className="h-6 w-6" />
          </div>
        ) : null}

        <div className="min-w-0 flex-1 text-right">
          {eyebrow ? <div className="wms-ds-eyebrow mb-1.5">{eyebrow}</div> : null}
          <h1 className="wms-ds-hero__title">{title}</h1>
          {subtitle ? <p className="wms-ds-hero__subtitle">{subtitle}</p> : null}
        </div>
      </div>

      <div className="wms-ds-hero__aside">
        {screenCode ? <span className="wms-ds-code-badge">{screenCode}</span> : null}
        {actions ? <div className="wms-ds-actions">{actions}</div> : null}
      </div>
    </section>
  );
}
