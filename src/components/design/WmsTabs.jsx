import React from "react";

export default function WmsTabs({ tabs = [], value, onChange, className = "" }) {
  return (
    <div className={`wms-ds-tabs ${className}`.trim()} role="tablist">
      {tabs.map((tab) => {
        const active = tab.value === value || tab.id === value;
        return (
          <button
            key={tab.value || tab.id || tab.label}
            type="button"
            role="tab"
            aria-selected={active}
            className={`wms-ds-tab ${active ? "wms-ds-tab--active" : ""}`.trim()}
            onClick={() => onChange?.(tab.value || tab.id)}
          >
            {tab.icon ? <tab.icon className="h-4 w-4" /> : null}
            <span>{tab.label || tab.title}</span>
          </button>
        );
      })}
    </div>
  );
}
