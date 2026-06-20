import React from "react";

export const Select = ({ value, onValueChange, children, disabled }) => {
  const handleChange = (e) => {
    if (onValueChange) onValueChange(e.target.value);
  };

  return (
    <div className="relative">
      <select
        value={value}
        onChange={handleChange}
        disabled={disabled}
        className="flex h-9 w-full items-center justify-between rounded-[14px] border border-[#e8ddc8] bg-white px-3 py-2 text-[13px] font-bold text-[#06111d] placeholder:text-[#8da0bb] focus:outline-none focus:ring-2 focus:ring-[#c5983c]/35 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {React.Children.map(children, (child) => {
          if (child.type === SelectTrigger) return null;
          if (child.type === SelectContent) return child.props.children;
          return child;
        })}
      </select>
    </div>
  );
};

export const SelectTrigger = ({ children, className }) => null;
export const SelectValue = () => null;
export const SelectContent = ({ children }) => <>{children}</>;
export const SelectItem = ({ value, children }) => <option value={value}>{children}</option>;
