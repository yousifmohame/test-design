import React from "react";

const Textarea = React.forwardRef(({ className = "", ...props }, ref) => {
  return (
    <textarea
      className={`wms-card-clean wms-accent-purple flex min-h-[74px] w-full rounded-[14px] border border-[#e8ddc8] bg-white px-3 py-2 text-[13px] font-bold text-[#06111d] ring-offset-background placeholder:text-[#8da0bb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c5983c]/35 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
