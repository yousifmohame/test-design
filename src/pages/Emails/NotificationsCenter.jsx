import React, { useState, useEffect } from "react";
import { Bell, AlertTriangle, Clock, CheckCircle2, User, Eye, DollarSign, FileX, AlertCircle, ArrowRight, Calendar, Paperclip, X, Search, Filter, Settings, RefreshCw, Sparkles, Bot, ShieldCheck, FileText } from "lucide-react";
import { toast } from "sonner";
import api from "../../api/axios";
import AccessControl from "../../components/AccessControl";
import { WmsPage, WmsPageHero, WmsSection, WmsStatCard, WmsActionButton, WmsTable, WmsModal } from "../../components/design";
const SimpleTooltip = ({
  children,
  content
}) => {
  return <div className="wms-direct-page wms-page-emails-notificationscenter relative group inline-flex">
      {children}

      <div className="force-dark-header wms-modal-header-clean pointer-events-none absolute top-full left-1/2 z-50 mt-2 hidden w-max max-w-xs -translate-x-1/2 rounded-xl bg-[#06111d] px-3 py-2 text-[10px] font-bold text-white shadow-xl group-hover:block">
        {content}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-[#06111d]" />
      </div>
    </div>;
};
export default function EmailNotificationsCenter() {
  const [allNotifications, setAllNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [financialFilter, setFinancialFilter] = useState(null);
  const [tableSearch, setTableSearch] = useState("");
  const fetchLocalNotifications = async () => {
    setIsLoading(true);
    try {
      const cachedData = localStorage.getItem("aiAnalyzedEmails");
      if (cachedData) {
        setAllNotifications(JSON.parse(cachedData));
      } else {
        await fetchAIAnalyzedEmails();
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء جلب الإشعارات المحفوظة");
    } finally {
      setIsLoading(false);
    }
  };
  const fetchAIAnalyzedEmails = async () => {
    setIsAnalyzing(true);
    try {
      const toastId = toast.loading("جاري تحليل البريد الوارد باستخدام الذكاء الاصطناعي...");
      const res = await api.get("/email/analyze-inbox");
      const analyzedData = res.data.data || [];
      setAllNotifications(analyzedData);
      localStorage.setItem("aiAnalyzedEmails", JSON.stringify(analyzedData));
      localStorage.setItem("lastAiAnalysisDate", new Date().toISOString());
      toast.success("تم جلب وتحليل الإشعارات بنجاح", {
        id: toastId
      });
    } catch (error) {
      toast.error("حدث خطأ أثناء تحليل الإشعارات الذكي");
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };
  useEffect(() => {
    const lastAnalysisDate = localStorage.getItem("lastAiAnalysisDate");
    const shouldRunDailyAnalysis = () => {
      if (!lastAnalysisDate) return true;
      const lastDate = new Date(lastAnalysisDate);
      const now = new Date();
      const diffHours = Math.abs(now - lastDate) / 36e5;
      return diffHours >= 24;
    };
    if (shouldRunDailyAnalysis()) {
      fetchAIAnalyzedEmails();
    } else {
      fetchLocalNotifications();
    }
  }, []);
  const closeDrawer = () => setIsDrawerOpen(false);
  const financialNotifications = allNotifications.filter(n => n.category === "مالي");
  const unreadCount = allNotifications.filter(n => !n.isRead).length;
  const urgentCount = allNotifications.filter(n => n.severity === "high").length;
  const assignedCount = allNotifications.filter(n => n.assignedTo).length;
  const financialCount = financialNotifications.length;
  const selectedNotification = allNotifications.find(n => n.id === selectedNotif);
  const handleRowClick = id => {
    const notif = allNotifications.find(n => n.id === id);
    setSelectedNotif(id);
    if (notif?.category === "مالي") {
      setShowDetailsModal(true);
    } else {
      setIsDrawerOpen(true);
    }
  };
  const financialSubCategories = [{
    id: "فواتير متأخرة",
    label: "فواتير متأخرة",
    icon: AlertCircle,
    color: "red",
    count: financialNotifications.filter(n => n.subCategory === "فواتير متأخرة").length
  }, {
    id: "فواتير قريبة الاستحقاق",
    label: "فواتير قريبة الاستحقاق",
    icon: Calendar,
    color: "amber",
    count: financialNotifications.filter(n => n.subCategory === "فواتير قريبة الاستحقاق").length
  }, {
    id: "دفعات غير مربوطة",
    label: "دفعات غير مربوطة",
    icon: FileX,
    color: "orange",
    count: financialNotifications.filter(n => n.subCategory === "دفعات غير مربوطة").length
  }, {
    id: "تسويات جاهزة",
    label: "تسويات جاهزة",
    icon: CheckCircle2,
    color: "green",
    count: financialNotifications.filter(n => n.subCategory === "تسويات جاهزة").length
  }, {
    id: "تسويات بدون مرفق",
    label: "تسويات بدون مرفق",
    icon: Paperclip,
    color: "purple",
    count: financialNotifications.filter(n => n.subCategory === "تسويات بدون مرفق").length
  }, {
    id: "معاملات معتمدة بمتأخرات",
    label: "معاملات معتمدة بمتأخرات",
    icon: AlertTriangle,
    color: "red",
    count: financialNotifications.filter(n => n.subCategory === "معاملات معتمدة بمتأخرات").length
  }];
  const filteredNotifications = allNotifications.filter(n => {
    if (financialFilter && n.subCategory !== financialFilter) return false;
    if (tableSearch.trim()) {
      const q = tableSearch.trim().toLowerCase();
      const text = `
        ${n.relatedEntityCode || ""}
        ${n.code || ""}
        ${n.category || ""}
        ${n.subCategory || ""}
        ${n.title || ""}
        ${n.description || ""}
        ${n.amount || ""}
      `.toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });
  const lastAnalysisDate = localStorage.getItem("lastAiAnalysisDate");
  const notificationColumns = [
    {
      key: "reference",
      header: "الكود / المرجع",
      render: notif => <span className="wms-notifications-ref">{notif.relatedEntityCode || notif.code || "—"}</span>
    },
    {
      key: "category",
      header: "التصنيف AI",
      render: notif => <div className="wms-notifications-category-cell"><CategoryBadge category={notif.category} />{notif.category === "مالي" && notif.subCategory ? <span>{notif.subCategory}</span> : null}</div>
    },
    {
      key: "title",
      header: "الموضوع",
      render: notif => <button type="button" className="wms-notifications-title" onClick={() => handleRowClick(notif.id)}>{notif.title || "بدون عنوان"}</button>
    },
    {
      key: "amount",
      header: "المبلغ AI",
      render: notif => notif.category === "مالي" && notif.amount ? <span className="wms-notifications-amount">{notif.amount.toLocaleString()} ر.س</span> : "—"
    },
    {
      key: "severity",
      header: "الأولوية",
      render: notif => <SeverityDot severity={notif.severity} />
    },
    {
      key: "date",
      header: "التاريخ",
      render: notif => <span className="wms-notifications-date">{notif.timestamp ? new Date(notif.timestamp).toLocaleDateString("ar-SA") : "—"}</span>
    },
    {
      key: "actions",
      header: "الإجراء",
      render: notif => <WmsActionButton size="sm" variant="light" icon={Eye} onClick={() => handleRowClick(notif.id)}>عرض</WmsActionButton>
    }
  ];

  return <WmsPage className="wms-notifications-compact">
      <div className="wms-ds-stack">
        <WmsPageHero
          icon={Bell}
          eyebrow="مركز البريد الذكي"
          title="مركز الإشعارات الذكي"
          subtitle="فرز وتحليل رسائل البريد بالذكاء الاصطناعي مرة واحدة يومياً مع متابعة الإشعارات المالية والعاجلة."
          screenCode={lastAnalysisDate ? `آخر تحليل: ${new Date(lastAnalysisDate).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}` : "AI EMAIL"}
          actions={<AccessControl code={"PAGES_EMAILS_NOTIFICATIONSCENTER_ACTION"} permissionNumber={557} name={"عنصر إجراء رقم 557"} moduleName={"مركز الإشعارات"} tabName={"مركز الإشعارات"} type={"action"} rangeStart={557} rangeEnd={559}><WmsActionButton onClick={fetchAIAnalyzedEmails} loading={isAnalyzing} icon={RefreshCw} variant="primary">{isAnalyzing ? "جاري التحليل..." : "تحديث وتحليل جديد"}</WmsActionButton></AccessControl>}
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          <WmsStatCard icon={Bell} label="غير مقروءة" value={unreadCount} tone="teal" trendLabel="إشعارات تحتاج مراجعة" />
          <WmsStatCard icon={AlertTriangle} label="عاجلة" value={urgentCount} tone="rose" trendLabel="أولوية عالية" />
          <WmsStatCard icon={User} label="مسندة لي" value={assignedCount} tone="gold" trendLabel="متابعة شخصية" />
          <WmsStatCard icon={DollarSign} label="إشعارات مالية" value={financialCount} tone="green" trendLabel="حسابات وخزينة" />
        </div>

        <WmsSection
          icon={DollarSign}
          title="فلاتر سريعة - الإشعارات المالية"
          subtitle="اختر نوع الإشعار المالي لعرض النتائج المطابقة دون تغيير البيانات الأصلية."
          tone="green"
          actions={<AccessControl code={"PAGES_EMAILS_NOTIFICATIONSCENTER_ACTION"} permissionNumber={558} name={"جميع المالية ( )"} moduleName={"مركز الإشعارات"} tabName={"مركز الإشعارات"} type={"action"} rangeStart={557} rangeEnd={559}><WmsActionButton size="sm" variant={financialFilter === null ? "primary" : "light"} icon={DollarSign} onClick={() => setFinancialFilter(null)}>جميع المالية ({financialCount})</WmsActionButton></AccessControl>}
        >
          <div className="wms-notifications-filter-grid">
            {financialSubCategories.map(cat => {
              const Icon = cat.icon;
              const isActive = financialFilter === cat.id;
              return <AccessControl key={cat.id} code={"PAGES_EMAILS_NOTIFICATIONSCENTER_ACTION"} permissionNumber={559} name={"عنصر إجراء رقم 559"} moduleName={"مركز الإشعارات"} tabName={"مركز الإشعارات"} type={"action"} rangeStart={557} rangeEnd={559}><button type="button" onClick={() => setFinancialFilter(cat.id)} className={`wms-notifications-filter ${isActive ? "is-active" : ""}`}>
                    <Icon className="h-3.5 w-3.5" />
                    <span>{cat.label}</span>
                    <b>{cat.count}</b>
                  </button></AccessControl>;
            })}
          </div>
        </WmsSection>

        <WmsSection
          icon={Bot}
          title="نتائج تحليل الإشعارات"
          subtitle={`${filteredNotifications.length} نتيجة معروضة من أصل ${allNotifications.length}`}
          tone="teal"
          actions={<div className="wms-notifications-search"><Search className="h-4 w-4" /><input type="text" placeholder="بحث سريع..." value={tableSearch} onChange={e => setTableSearch(e.target.value)} /></div>}
        >
          {isLoading || isAnalyzing ? <div className="wms-notifications-state"><RefreshCw className="h-7 w-7 animate-spin" /><span>{isAnalyzing ? "جاري تحليل رسائل البريد الجديدة باستخدام الذكاء الاصطناعي..." : "جاري تحميل البيانات السابقة..."}</span></div> : <WmsTable columns={notificationColumns} data={filteredNotifications} rowKey="id" empty={<div className="wms-notifications-state is-empty"><FileText className="h-9 w-9" /><span>لا توجد إشعارات مطابقة</span></div>} />}
        </WmsSection>
      </div>

      <WmsModal
        open={showDetailsModal && selectedNotification && selectedNotification.category === "مالي"}
        onClose={() => setShowDetailsModal(false)}
        icon={DollarSign}
        title="تحليل الإشعار المالي AI"
        subtitle={selectedNotification?.relatedEntityCode || "—"}
        className="wms-notifications-modal"
      >
        {selectedNotification ? <div className="wms-notifications-modal-content">
          <div className="wms-notifications-description">{selectedNotification.description}</div>
          {selectedNotification.amount ? <div className="wms-notifications-total"><span>المبلغ المكتشف</span><strong>{selectedNotification.amount.toLocaleString()} ر.س</strong></div> : null}
        </div> : null}
      </WmsModal>

      <WmsModal
        open={isDrawerOpen && selectedNotification && selectedNotification.category !== "مالي"}
        onClose={closeDrawer}
        icon={Bell}
        title="تفاصيل الإشعار"
        subtitle={selectedNotification?.category || "إشعار"}
        className="wms-notifications-modal"
      >
        {selectedNotification ? <div className="wms-notifications-modal-content">
          <h3 className="wms-notifications-modal-title">{selectedNotification.title}</h3>
          <div className="wms-notifications-description">{selectedNotification.description}</div>
        </div> : null}
      </WmsModal>
    </WmsPage>;
}
const KpiCard = ({
  icon: Icon,
  label,
  value,
  tone,
  highlighted
}) => {
  const tones = {
    cyan: {
      border: "border-cyan-200",
      bg: "from-cyan-50 via-white to-[#fbf8f1]",
      icon: "bg-cyan-100 text-cyan-800",
      text: "text-cyan-900"
    },
    rose: {
      border: "border-rose-200",
      bg: "from-rose-50 via-white to-[#fbf8f1]",
      icon: "bg-rose-100 text-rose-600",
      text: "text-rose-900"
    },
    purple: {
      border: "border-purple-200",
      bg: "from-purple-50 via-white to-[#fbf8f1]",
      icon: "bg-purple-100 text-purple-700",
      text: "text-purple-900"
    },
    emerald: {
      border: "border-emerald-300",
      bg: "from-emerald-50 via-white to-[#fbf8f1]",
      icon: "bg-emerald-100 text-emerald-700",
      text: "text-emerald-900"
    }
  };
  const t = tones[tone] || tones.cyan;
  return <div className={`
        flex items-center gap-3 rounded-[22px]
        border ${t.border}
        bg-gradient-to-br ${t.bg}
        p-4 shadow-[0_12px_30px_rgba(18,63,89,0.07)]
        transition hover:-translate-y-[1px]
        ${highlighted ? "ring-2 ring-emerald-300/35" : ""}
      `}>
      <span className={`grid h-12 w-12 place-items-center rounded-2xl ${t.icon}`}>
        <Icon className="h-5 w-5" />
      </span>

      <div>
        <div className={`text-[11px] font-black ${t.text}`}>{label}</div>
        <div className={`font-mono text-2xl font-black leading-tight ${t.text}`}>
          {value}
        </div>
      </div>
    </div>;
};
const TableHead = ({
  children,
  className = ""
}) => <th className={`
      border-l border-white/10 px-4 py-3
      text-[11px] font-black text-white/90
      ${className}
    `}>
    {children}
  </th>;
const TableCell = ({
  children,
  className = ""
}) => <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>;
const CategoryBadge = ({
  category
}) => {
  const classes = category === "عاجل" ? "border-rose-200 bg-rose-50 text-rose-700" : category === "مالي" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : category === "توثيق" ? "border-purple-200 bg-purple-50 text-purple-700" : "border-slate-200 bg-slate-100 text-slate-700";
  return <span className={`
        rounded-full border px-2 py-0.5
        text-[9px] font-black
        ${classes}
      `}>
      {category || "غير مصنف"}
    </span>;
};
const SeverityDot = ({
  severity
}) => {
  const classes = severity === "high" ? "bg-rose-500 shadow-[0_0_0_5px_rgba(244,63,94,0.12)]" : severity === "medium" ? "bg-amber-400 shadow-[0_0_0_5px_rgba(251,191,36,0.12)]" : "bg-cyan-400 shadow-[0_0_0_5px_rgba(34,211,238,0.12)]";
  return <span className={`mx-auto block h-3 w-3 rounded-full ${classes}`} title={severity} />;
};
const getFilterClass = color => {
  const classes = {
    red: "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100",
    amber: "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100",
    orange: "border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100",
    green: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
    purple: "border-purple-200 bg-purple-50 text-purple-800 hover:bg-purple-100"
  };
  return classes[color] || classes.green;
};
const getActiveFilterClass = color => {
  const classes = {
    red: "border-rose-600 bg-rose-600 text-white shadow-md",
    amber: "border-amber-600 bg-amber-600 text-white shadow-md",
    orange: "border-orange-600 bg-orange-600 text-white shadow-md",
    green: "border-emerald-600 bg-emerald-600 text-white shadow-md",
    purple: "border-purple-600 bg-purple-600 text-white shadow-md"
  };
  return classes[color] || classes.green;
};