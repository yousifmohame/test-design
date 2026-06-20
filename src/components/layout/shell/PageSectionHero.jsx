import React from "react";
import { Settings2 } from "lucide-react";

const PageSectionHero = ({
  title,
  subtitle,
  screenCode,
  icon: Icon = Settings2,
}) => {
  return (
    <section
      className="wms-page-section-hero relative overflow-hidden rounded-[28px] border border-[#d8b46a]/35 bg-gradient-to-l from-[#0b2536] via-[#123f59] to-[#0e7490] px-5 py-4 shadow-[0_16px_34px_rgba(18,63,89,0.14)]"
      dir="rtl"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-10 bottom-[-44px] h-28 w-28 rounded-full bg-white/8 blur-2xl" />
        <div className="absolute right-[18%] top-[-42px] h-24 w-24 rounded-full bg-[#e2bf74]/12 blur-2xl" />
      </div>

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-[58px] w-[58px] shrink-0 place-items-center rounded-[20px] bg-[#e2bf74] text-[#123f59] shadow-[0_10px_24px_rgba(226,191,116,0.24)] ring-1 ring-white/20">
            <Icon className="h-7 w-7" />
          </div>

          <div className="min-w-0 text-right">
            <h1 className="truncate text-[30px] font-black leading-none text-white drop-shadow-[0_1px_2px_rgba(6,17,29,0.18)]">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-1 text-[12px] font-bold leading-relaxed text-white/80">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>

        {screenCode ? (
          <div className="hidden shrink-0 items-center rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-black text-white/90 shadow-sm backdrop-blur-sm md:inline-flex">
            {screenCode}
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default PageSectionHero;
