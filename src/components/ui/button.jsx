import React from "react";

const getPlainText = (children) => {
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(getPlainText).join(" ").trim();
  if (React.isValidElement(children)) return getPlainText(children.props?.children);
  return "";
};

const inferHelper = (label) => {
  const text = String(label || "").trim();
  if (!text) return "";
  if (/حذف|delete|إزالة|ازالة/i.test(text)) return "حذف";
  if (/تعديل|edit/i.test(text)) return "تعديل";
  if (/عرض|تفاصيل|معاينة|open|view/i.test(text)) return "عرض";
  if (/نسخ|copy|duplicate/i.test(text)) return "نسخ";
  if (/حفظ|save/i.test(text)) return "حفظ";
  if (/إضافة|اضافة|جديد|new|add/i.test(text)) return "إضافة";
  if (/بحث|search/i.test(text)) return "بحث";
  if (/تحديث|refresh/i.test(text)) return "تحديث";
  if (/طباعة|print/i.test(text)) return "طباعة";
  if (/تحميل|download/i.test(text)) return "تحميل";
  if (/إرسال|ارسال|send/i.test(text)) return "إرسال";
  if (text.length > 18) return "";
  return text;
};

export const Button = React.forwardRef(
  ({ className = "", variant = "default", size = "default", helperText, title, children, ...props }, ref) => {
    const variants = {
      default:
        "border border-[#123f59]/10 bg-[#123f59] text-white shadow-[0_8px_18px_rgba(18,63,89,0.14)] hover:bg-[#0b2f45]",
      destructive:
        "border border-rose-500/20 bg-rose-600 text-white shadow-[0_8px_18px_rgba(220,38,38,0.12)] hover:bg-rose-700",
      outline:
        "border border-[#e8ddc8] bg-white text-[#123f59] shadow-sm hover:border-[#c5983c]/45 hover:bg-[#fbf8f1]",
      secondary:
        "border border-[#e8ddc8] bg-[#fbf8f1] text-[#123f59] hover:bg-[#f3ead9]",
      ghost:
        "border border-transparent text-[#123f59] hover:border-[#e8ddc8] hover:bg-[#fbf8f1]",
      link: "h-auto border-0 bg-transparent p-0 text-[#0e7490] underline-offset-4 hover:underline",
      gold:
        "border border-[#c5983c]/25 bg-[#e2bf74] text-[#06111d] shadow-[0_8px_18px_rgba(226,191,116,0.18)] hover:bg-[#f1d38f]",
    };

    const sizes = {
      default: "h-9 px-3.5 py-2 text-[12.5px]",
      sm: "h-8 rounded-md px-3 text-[11.5px]",
      lg: "h-10 rounded-md px-5 text-[13px]",
      icon: "h-9 w-9 flex items-center justify-center p-0",
    };

    const label = getPlainText(children) || props["aria-label"] || title;
    const hint = helperText || title || inferHelper(label);
    const isIconOnly = !getPlainText(children).trim();

    return (
      <button
        ref={ref}
        title={title}
        data-wms-icon-label={isIconOnly && hint ? hint : undefined}
        aria-label={props["aria-label"] || label || hint}
        className={`wms-button inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[14px] font-extrabold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2bf74]/60 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${variants[variant] || variants.default} ${sizes[size] || sizes.default} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";
