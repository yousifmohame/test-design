import React from "react";
import { X } from "lucide-react";
import WmsActionButton from "./WmsActionButton";

export default function WmsModal({
  open = true,
  onClose,
  title,
  subtitle,
  icon: Icon,
  footer,
  children,
  className = "",
}) {
  if (!open) return null;
  return (
    <div className="wms-ds-modal-overlay" role="presentation">
      <div className={`wms-ds-modal ${className}`.trim()} role="dialog" aria-modal="true">
        <header className="wms-ds-modal__header">
          <div className="flex min-w-0 flex-1 items-center gap-3 text-right">
            {Icon ? (
              <div className="wms-ds-modal__icon" aria-hidden="true">
                <Icon className="h-5 w-5" />
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              {title ? <h2 className="wms-ds-modal__title">{title}</h2> : null}
              {subtitle ? <p className="wms-ds-modal__subtitle">{subtitle}</p> : null}
            </div>
          </div>
          {onClose ? (
            <WmsActionButton icon={X} variant="light" onClick={onClose}>
              إغلاق
            </WmsActionButton>
          ) : null}
        </header>
        <div className="wms-ds-modal__body">{children}</div>
        {footer ? <footer className="wms-ds-modal__footer">{footer}</footer> : null}
      </div>
    </div>
  );
}

export function ModalHeader({ title, subtitle, icon: Icon, onClose, className = "" }) {
  return (
    <div className={`wms-ds-modal__header ${className}`.trim()}>
      <div className="flex min-w-0 flex-1 items-center gap-3 text-right">
        {Icon ? <div className="wms-ds-modal__icon"><Icon className="h-5 w-5" /></div> : null}
        <div className="min-w-0 flex-1">
          <h2 className="wms-ds-modal__title">{title}</h2>
          {subtitle ? <p className="wms-ds-modal__subtitle">{subtitle}</p> : null}
        </div>
      </div>
      {onClose ? <WmsActionButton icon={X} variant="light" onClick={onClose}>إغلاق</WmsActionButton> : null}
    </div>
  );
}

export function ModalBody({ children, className = "" }) {
  return <div className={`wms-ds-modal__body ${className}`.trim()}>{children}</div>;
}

export function BaseModal({ children, className = "" }) {
  return <div className={`wms-ds-modal ${className}`.trim()}>{children}</div>;
}
