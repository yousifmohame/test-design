import React from "react";

export const Badge = ({ className = "", variant = "default", ...props }) => {
  const variants = {
    default: "border-transparent bg-[#123f59] text-white hover:bg-[#123f59]/90",
    secondary: "border-transparent bg-[#fbf8f1] text-[#123f59] hover:bg-[#f3ead9]",
    destructive: "border-transparent bg-rose-600 text-white hover:bg-rose-700",
    outline: "border border-[#e8ddc8] bg-white text-[#123f59]",
    gold: "border border-[#c5983c]/25 bg-[#e2bf74] text-[#06111d]",
  };

  return (
    <div
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-black transition-colors focus:outline-none focus:ring-2 focus:ring-[#c5983c]/35 focus:ring-offset-2 ${variants[variant] || variants.default} ${className}`}
      {...props}
    />
  );
};
