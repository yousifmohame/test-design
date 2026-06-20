import React from "react";

export const Card = ({ className = "", children, ...props }) => (
  <div
    className={`rounded-[18px] border border-[#e8ddc8] bg-white text-[#123f59] shadow-[0_8px_20px_rgba(18,63,89,.075)] ${className}`}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader = ({ className = "", children, ...props }) => (
  <div className={`flex flex-col space-y-1 p-3 ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ className = "", children, ...props }) => (
  <h3 className={`text-[15px] font-black leading-snug tracking-normal text-[#123f59] ${className}`} {...props}>
    {children}
  </h3>
);

export const CardDescription = ({ className = "", children, ...props }) => (
  <p className={`text-[11px] font-bold leading-relaxed text-[#64748b] ${className}`} {...props}>
    {children}
  </p>
);

export const CardContent = ({ className = "", children, ...props }) => (
  <div className={`p-3 pt-0 ${className}`} {...props}>
    {children}
  </div>
);

export const CardFooter = ({ className = "", children, ...props }) => (
  <div className={`flex items-center p-3 pt-0 ${className}`} {...props}>
    {children}
  </div>
);
