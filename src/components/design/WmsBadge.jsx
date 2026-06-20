import React from "react";

export default function WmsBadge({ children, tone = "teal", className = "" }) {
  return <span className={`wms-ds-badge wms-ds-badge--${tone} ${className}`.trim()}>{children}</span>;
}
