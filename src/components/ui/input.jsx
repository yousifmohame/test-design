import React from "react";

export const Input = React.forwardRef(({ className = "", type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={`flex h-9 w-full rounded-[14px] border border-[#e8ddc8] bg-white px-3 py-2 text-[13px] font-bold text-[#06111d] ring-offset-background placeholder:text-[#8da0bb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c5983c]/35 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";
