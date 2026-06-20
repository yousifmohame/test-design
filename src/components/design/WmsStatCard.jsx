import React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export default function WmsStatCard({
  label,
  value,
  icon: Icon,
  trend,
  trendLabel,
  tone = "teal",
  className = "",
}) {
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;
  return (
    <div className={`wms-ds-stat wms-ds-card--${tone} ${className}`.trim()}>
      <div className="wms-ds-stat__top">
        <div className="min-w-0 text-right">
          <div className="wms-ds-stat__label">{label}</div>
          <div className="wms-ds-stat__value">{value ?? 0}</div>
        </div>
        {Icon ? (
          <div className="wms-ds-stat__icon" aria-hidden="true">
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>
      {trendLabel ? (
        <div className={`wms-ds-trend ${trend === "down" ? "wms-ds-trend--down" : ""}`.trim()}>
          <TrendIcon className="h-3.5 w-3.5" />
          <span>{trendLabel}</span>
        </div>
      ) : null}
    </div>
  );
}
