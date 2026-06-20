import React from "react";
import { Wrench, Sparkles } from "lucide-react";

const DevelopmentPlaceholder = ({
  title = "هذه الشاشة قيد التطوير",
  subtitle = "نعمل حالياً على تجهيز هذه الصفحة بالشكل النهائي مع الحفاظ على نفس هوية النظام.",
  screenCode,
  compact = false,
}) => {
  return (
    <div
      className={`flex h-full w-full items-center justify-center ${compact ? "p-3" : "p-6"}`}
      dir="rtl"
    >
      <div className="relative w-full max-w-[620px] overflow-hidden rounded-[28px] border border-[#e8ddc8] bg-gradient-to-b from-white to-[#fbf8f1] px-6 py-8 text-center shadow-[0_14px_34px_rgba(18,63,89,0.08)]">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-[-40px] top-[-40px] h-28 w-28 rounded-full bg-[#eef7f6] blur-2xl" />
          <div className="absolute bottom-[-40px] left-[-30px] h-24 w-24 rounded-full bg-[#f8efe0] blur-2xl" />
        </div>

        <div className="relative z-10 mx-auto mb-5 grid h-20 w-20 place-items-center rounded-[24px] border border-[#d8e6ee] bg-white text-[#123f59] shadow-[0_8px_18px_rgba(18,63,89,0.08)]">
          <Wrench className="h-9 w-9" strokeWidth={1.8} />
        </div>

        <div className="relative z-10 space-y-2">
          <h2 className="text-[24px] font-black leading-tight text-[#123f59]">
            {title}
          </h2>
          <p className="mx-auto max-w-[460px] text-[13px] font-bold leading-7 text-[#64748b]">
            {subtitle}
          </p>
        </div>

        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d8b46a]/35 bg-[#f8efe0] px-4 py-2 text-[11px] font-black text-[#123f59]">
            <Sparkles className="h-4 w-4 text-[#c5983c]" />
            قريباً
          </span>
          {screenCode ? (
            <span className="inline-flex items-center rounded-full border border-[#d8e6ee] bg-white px-4 py-2 font-mono text-[11px] font-black text-[#64748b]">
              {screenCode}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default DevelopmentPlaceholder;
