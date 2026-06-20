import React, { createContext, useContext } from "react";
import { X } from "lucide-react";

const DialogContext = createContext({});

export const Dialog = ({ open, onOpenChange, children }) => {
  if (!open) return null;

  return (
    <DialogContext.Provider value={{ onOpenChange }}>
      <div className="force-dark-header wms-modal-header-clean fixed inset-0 z-50 flex items-center justify-center bg-[#06111d]/55 p-4 backdrop-blur-sm animate-in fade-in duration-200">
        <div
          className="absolute inset-0 z-40"
          onClick={() => onOpenChange(false)}
        />
        <div className="relative z-50 w-full max-w-[min(780px,calc(100vw-2rem))]">
          {children}
        </div>
      </div>
    </DialogContext.Provider>
  );
};

export const DialogContent = ({ className, children, ...props }) => {
  const { onOpenChange } = useContext(DialogContext);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className={`wms-card-clean wms-accent-green relative w-full max-h-[80vh] overflow-auto rounded-[18px] border border-[#e8ddc8] bg-white p-4 text-[#06111d] shadow-[0_18px_44px_rgba(18,63,89,0.20)] ${className || ""}`}
      {...props}
    >
      <button
        type="button"
        onClick={() => onOpenChange(false)}
        title="إغلاق النافذة"
        data-action-label="إغلاق"
        className="wms-modal-clean absolute left-4 top-4 grid h-8 w-8 place-items-center rounded-[12px] border border-[#e8ddc8] bg-white text-[#60738f] transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none disabled:pointer-events-none"
      >
        <X className="h-4 w-4" />
        <span className="sr-only">إغلاق</span>
      </button>
      {children}
    </div>
  );
};

export const DialogHeader = ({ className, children, ...props }) => (
  <div className={`mb-3 flex flex-col space-y-1.5 text-center sm:text-right ${className || ""}`} {...props}>
    {children}
  </div>
);

export const DialogTitle = ({ className, children, ...props }) => (
  <h2 className={`text-[17px] font-black leading-snug tracking-normal text-[#123f59] ${className || ""}`} {...props}>
    {children}
  </h2>
);

export const DialogDescription = ({ className, children, ...props }) => (
  <p className={`text-[12px] font-bold leading-relaxed text-[#60738f] ${className || ""}`} {...props}>
    {children}
  </p>
);

export const DialogFooter = ({ className, children, ...props }) => (
  <div className={`mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end ${className || ""}`} {...props}>
    {children}
  </div>
);

export const DialogClose = ({ asChild, children, ...props }) => {
  const { onOpenChange } = useContext(DialogContext);

  const handleClose = (e) => {
    onOpenChange(false);
    if (children?.props?.onClick) children.props.onClick(e);
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, { ...props, onClick: handleClose });
  }

  return (
    <button type="button" onClick={handleClose} data-action-label="إغلاق" title="إغلاق النافذة" {...props}>
      {children}
    </button>
  );
};
