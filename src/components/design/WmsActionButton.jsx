import React from "react";
import { Loader2 } from "lucide-react";

export default function WmsActionButton({
  children,
  label,
  icon: Icon,
  variant = "light",
  size = "md",
  loading = false,
  className = "",
  ...props
}) {
  return (
    <button
      type="button"
      className={`wms-ds-button wms-ds-button--${variant} wms-ds-button--${size} ${className}`.trim()}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4" /> : null}
      <span>{children || label}</span>
    </button>
  );
}
