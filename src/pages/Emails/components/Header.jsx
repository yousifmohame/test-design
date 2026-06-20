import React from "react";
// 💡 أضفنا Loader2 لأيقونة التحميل
import { Search, RefreshCw, Sparkles, FileSignature, Loader2 } from "lucide-react";
import AccessControl from "../../../components/AccessControl";
import { WmsActionButton } from "../../../components/design";
export default function Header({
  searchQuery,
  setSearchQuery,
  handleRefresh,
  handleAISearch,
  // 👈 استبدلنا setShowAISmartSearch بهذه الدالة
  isAILoading,
  // 👈 لمعرفة ما إذا كان الـ AI يفكر حالياً
  setShowSignatureSettings
}) {
  return <header className="relative shrink-0 overflow-hidden border-b border-[#d8b46a]/15 bg-transparent px-2 py-1.5 sm:px-3 sm:py-2 lg:px-4 lg:py-2" dir="rtl">
      {/* Fond décoratif du header */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-l from-[#f8efe0]/35 via-white/20 to-[#e8f0ef]/30" />
        <div className="force-dark-header absolute right-[20%] top-[-50px] h-28 w-28 rounded-full bg-[#123f59]/10 blur-3xl" />
        <div className="absolute left-[12%] bottom-[-55px] h-32 w-32 rounded-full bg-[#c5983c]/14 blur-3xl" />
      </div>

      {/* Toolbar */}
      <div className="wms-card-clean wms-accent-green wms-email-top-toolbar relative z-10 flex min-w-0 items-center gap-2 overflow-hidden rounded-[18px] border border-white/60 bg-white/45 px-2 py-1.5 shadow-[0_10px_24px_rgba(18,63,89,0.07)] backdrop-blur-xl sm:gap-2.5 sm:rounded-[20px] sm:px-3 lg:gap-3 lg:rounded-[22px] lg:px-3 lg:py-2">
        {/* Search Input */}
        <div className="relative min-w-0 flex-1">
          <div className="relative mx-auto w-full max-w-4xl">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#123f59]/55 sm:right-4 sm:h-5 sm:w-5" />

            <input type="text" dir="auto" placeholder="البحث في البريد (اضغط على 🌟 للبحث بالذكاء الاصطناعي)..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
          // 💡 دعم الضغط على Enter للبحث الذكي كاختصار
          onKeyDown={e => {
            if (e.key === "Enter" && searchQuery) {
              handleAISearch();
            }
          }} className="h-9 w-full min-w-0 rounded-xl border border-[#d8b46a]/30 bg-white/85 pr-9 pl-3 text-[12px] font-semibold text-[#123f59] shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_6px_16px_rgba(18,63,89,0.05)] outline-none backdrop-blur-md transition-all placeholder:text-right placeholder:text-[#6b7a80]/65 focus:border-[#c5983c]/65 focus:bg-white/95 focus:ring-4 focus:ring-[#c5983c]/12 sm:h-9 sm:pr-10 sm:text-[13px] lg:h-10" />
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <HeaderActionButton onClick={handleRefresh} title="تحديث" label="تحديث" tone="light">
            <RefreshCw className="h-4 w-4 transition-transform duration-500 group-hover:rotate-180 sm:h-5 sm:w-5" />
          </HeaderActionButton>

          {/* 💡 زر البحث بالذكاء الاصطناعي */}
          <HeaderActionButton onClick={handleAISearch} disabled={isAILoading} title="البحث الذكي بالذكاء الاصطناعي" label={isAILoading ? "يفكر..." : "بحث ذكي"} tone="primary" loading={isAILoading}>
            {isAILoading ? <Loader2 className="h-4 w-4 animate-spin sm:h-5 sm:w-5" /> : <Sparkles className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 sm:h-5 sm:w-5" />}
          </HeaderActionButton>

          <HeaderActionButton onClick={() => setShowSignatureSettings(true)} title="إعدادات التوقيع" label="التوقيع" tone="light">
            <FileSignature className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 sm:h-5 sm:w-5" />
          </HeaderActionButton>
        </div>
      </div>
    </header>;
}
const HeaderActionButton = ({
  children,
  onClick,
  title,
  label,
  tone = "light",
  disabled = false,
  loading = false
}) => {
  const tones = {
    light: "border-[#d8b46a]/25 bg-white/70 text-[#123f59] hover:border-[#c5983c]/55 hover:bg-[#f8efe0]/85 hover:text-[#c5983c]",
    primary: "border-[#d8b46a]/40 bg-gradient-to-br from-[#123f59] to-[#1a5874] text-[#e2bf74] hover:shadow-[0_14px_30px_rgba(18,63,89,0.28)]"
  };
  return <AccessControl code={"EMAILS_COMPONENTS_HEADER_ACTION"} permissionNumber={580} name={"عنصر إجراء رقم 580"} moduleName={"شاشة Header"} tabName={"شاشة Header"} type={"action"} rangeStart={580} rangeEnd={580}><WmsActionButton onClick={onClick} disabled={disabled} loading={loading} variant={tone === "primary" ? "primary" : "light"} size="sm" className="wms-email-header-action" title={title}>
      <span className="wms-email-action-icon">{loading ? null : children}</span>
      <span className="whitespace-nowrap">{label}</span>
    </WmsActionButton></AccessControl>;
};