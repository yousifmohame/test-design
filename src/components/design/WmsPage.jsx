import React from "react";

export default function WmsPage({ children, className = "", dir = "rtl", ...props }) {
  return (
    <div dir={dir} className={`wms-ds-page ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}
