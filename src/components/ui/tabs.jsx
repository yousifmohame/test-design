export const Tabs = ({ children, className = "", ...props }) => <div className={className} {...props}>{children}</div>;
export const TabsList = ({ children, className = "" }) => (
  <div className={`flex gap-1 rounded-[16px] border border-[#e8ddc8] bg-[#fbf8f1] p-1 ${className}`}>{children}</div>
);
export const TabsTrigger = ({ children, className = "", ...props }) => (
  <button
    type="button"
    className={`rounded-[13px] px-3 py-1.5 text-[12px] font-black text-[#123f59] transition hover:bg-white hover:shadow-sm ${className}`}
    {...props}
  >
    {children}
  </button>
);
export const TabsContent = ({ children, className = "", ...props }) => <div className={className} {...props}>{children}</div>;
