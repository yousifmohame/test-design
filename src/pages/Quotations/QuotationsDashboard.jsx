import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "../../api/axios";
import {
  Archive,
  ArrowLeft,
  Ban,
  BarChart3,
  Bell,
  Bookmark,
  CheckCircle,
  CircleDollarSign,
  ClipboardList,
  Clock,
  CreditCard,
  Download,
  FilePlus,
  FileSearch,
  FileText,
  Hourglass,
  Layout,
  Link2,
  Loader2,
  Package,
  PenTool,
  Plus,
  RotateCcw,
  ScrollText,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Stamp,
  TrendingUp,
  Upload,
  WalletCards,
} from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import AccessControl from "../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
} from "../../components/design";

const SCREEN_ID = "815";

const defaultStats = {
  totalQuotations: 0,
  pendingApproval: 0,
  awaitingSignature: 0,
  approvedPendingPayment: 0,
  partiallyPaid: 0,
  fullyPaid: 0,
  expired: 0,
  cancelled: 0,
  totalValue: 0,
  totalCollected: 0,
  avgApprovalDays: 0,
  approvalRate: 0,
  noResponseRate: 0,
  totalSent: 0,
};

const formatNumber = (value) => Number(value || 0).toLocaleString("ar-SA");
const formatCurrency = (value) => `${formatNumber(value)} ر.س`;

const permissionProps = {
  code: "PAGES_QUOTATIONS_QUOTATIONSDASHBOARD_ACTION",
  moduleName: "عروض الأسعار",
  tabName: "عروض الأسعار",
  type: "action",
  rangeStart: 975,
  rangeEnd: 976,
};

const toneByColor = {
  blue: "blue",
  emerald: "green",
  green: "green",
  violet: "purple",
  orange: "gold",
  cyan: "teal",
  indigo: "blue",
  red: "rose",
  slate: "blue",
  amber: "gold",
  pink: "rose",
  sky: "teal",
  yellow: "gold",
};

const QuotationsDashboard = () => {
  const { addTab } = useAppStore();

  const openCreateTab = () =>
    addTab(SCREEN_ID, {
      id: `CREATE-QUOTATION-${Date.now()}`,
      title: "إنشاء عرض سعر",
      type: "create-quotation",
      closable: true,
    });

  const openDirectoryTab = () =>
    addTab(SCREEN_ID, {
      id: "QUOTATIONS-DIRECTORY",
      title: "دليل العروض",
      type: "directory",
      closable: true,
    });

  const openTemplatesTab = () =>
    addTab(SCREEN_ID, {
      id: "QUOTATIONS-TEMPLATES",
      title: "نماذج عروض الأسعار",
      type: "templates",
      closable: true,
    });

  const openItemsTab = () =>
    addTab(SCREEN_ID, {
      id: "QUOTATIONS-ITEMS",
      title: "البنود والمجموعات",
      type: "items",
      closable: true,
    });

  const openApprovalsTab = () =>
    addTab(SCREEN_ID, {
      id: "QUOTATIONS-APPROVALS",
      title: "الاعتماد والمراجعة",
      type: "approvals",
      closable: true,
    });

  const openPaymentsTab = () =>
    addTab(SCREEN_ID, {
      id: "QUOTATIONS-PAYMENTS",
      title: "الدفعات والتحصيل",
      type: "payments",
      closable: true,
    });

  const openReportsTab = () =>
    addTab(SCREEN_ID, {
      id: "QUOTATIONS-REPORTS",
      title: "تقارير عروض الأسعار",
      type: "reports",
      closable: true,
    });

  const openCancellationsTab = () =>
    addTab(SCREEN_ID, {
      id: "QUOTATIONS-CANCELLATIONS",
      title: "الملغاة والاسترجاع",
      type: "cancellations",
      closable: true,
    });

  const { data: statsData, isLoading } = useQuery({
    queryKey: ["quotations-stats"],
    queryFn: async () => {
      const response = await axios.get("/quotations/stats");
      return response.data.data;
    },
    refetchInterval: 60000,
  });

  const stats = { ...defaultStats, ...(statsData || {}) };

  const statCards = useMemo(
    () => [
      {
        label: "إجمالي العروض",
        value: stats.totalQuotations,
        icon: ClipboardList,
        tone: "blue",
        trendLabel: "كل عروض الأسعار المسجلة",
      },
      {
        label: "قيد المراجعة",
        value: stats.pendingApproval,
        icon: FileSearch,
        tone: "purple",
        trendLabel: "تحتاج اعتماداً أو تدقيقاً",
      },
      {
        label: "بانتظار التوقيع",
        value: stats.awaitingSignature,
        icon: PenTool,
        tone: "gold",
        trendLabel: "متوقفة على توقيع المالك",
      },
      {
        label: "بانتظار الدفع",
        value: stats.approvedPendingPayment,
        icon: CircleDollarSign,
        tone: "teal",
        trendLabel: "معتمدة ولم يتم تحصيلها",
      },
      {
        label: "مسددة جزئياً",
        value: stats.partiallyPaid,
        icon: Hourglass,
        tone: "gold",
        trendLabel: "تحتاج متابعة مالية",
      },
      {
        label: "مسددة بالكامل",
        value: stats.fullyPaid,
        icon: CheckCircle,
        tone: "green",
        trendLabel: "مكتملة التحصيل",
      },
      {
        label: "منتهية الصلاحية",
        value: stats.expired,
        icon: Clock,
        tone: "rose",
        trendLabel: "تحتاج تجديداً أو إغلاقاً",
      },
      {
        label: "ملغاة / مستردة",
        value: stats.cancelled,
        icon: Ban,
        tone: "rose",
        trendLabel: "عروض غير نشطة",
      },
    ],
    [stats]
  );

  const financialMetrics = useMemo(
    () => [
      {
        label: "إجمالي قيمة العروض",
        value: formatCurrency(stats.totalValue),
        icon: WalletCards,
        tone: "blue",
        hint: "القيمة الإجمالية للعروض المسجلة",
      },
      {
        label: "إجمالي المحصّل",
        value: formatCurrency(stats.totalCollected),
        icon: CircleDollarSign,
        tone: "green",
        hint: "المبالغ المحصلة فعلياً",
      },
      {
        label: "متوسط الموافقة",
        value: `${formatNumber(stats.avgApprovalDays)} يوم`,
        icon: Stamp,
        tone: "purple",
        hint: "زمن دورة الاعتماد التقريبي",
      },
      {
        label: "نسبة الموافقة",
        value: `${formatNumber(stats.approvalRate)}%`,
        icon: CheckCircle,
        tone: "teal",
        hint: "العروض التي وصلت للاعتماد",
      },
      {
        label: "عدم الرد",
        value: `${formatNumber(stats.noResponseRate)}%`,
        icon: Clock,
        tone: "rose",
        hint: "عروض تنتظر تفاعل العميل",
      },
      {
        label: "العروض المُرسلة",
        value: formatNumber(stats.totalSent),
        icon: Send,
        tone: "gold",
        hint: "تم إرسالها للعميل أو المالك",
      },
    ],
    [stats]
  );

  const operationButtons = useMemo(
    () => [
      {
        color: "blue",
        icon: FileText,
        label: "دليل العروض",
        description: "استعراض كل العروض المسجلة",
        code: "B-815",
        badge: stats.totalQuotations,
        onClick: openDirectoryTab,
      },
      {
        color: "emerald",
        icon: FilePlus,
        label: "إنشاء عرض",
        description: "إنشاء عرض سعر جديد",
        code: "A-815",
        onClick: openCreateTab,
      },
      {
        color: "violet",
        icon: Layout,
        label: "نماذج العروض",
        description: "القوالب الجاهزة لعروض الأسعار",
        code: "T-815",
        onClick: openTemplatesTab,
      },
      {
        color: "orange",
        icon: Package,
        label: "البنود والمجموعات",
        description: "إدارة بنود التسعير والخدمات",
        code: "I-815",
        onClick: openItemsTab,
      },
      {
        color: "cyan",
        icon: ShieldCheck,
        label: "الاعتماد والمراجعة",
        description: "متابعة الموافقات الداخلية",
        code: "W-815",
        badge: stats.pendingApproval,
        onClick: openApprovalsTab,
      },
      {
        color: "green",
        icon: CreditCard,
        label: "الدفعات والتحصيل",
        description: "مراقبة المدفوعات وحالة التحصيل",
        code: "P-815",
        onClick: openPaymentsTab,
      },
      {
        color: "indigo",
        icon: BarChart3,
        label: "تقارير العروض",
        description: "تحليلات الأداء والقيم المالية",
        code: "R-815",
        onClick: openReportsTab,
      },
      {
        color: "red",
        icon: RotateCcw,
        label: "الملغاة والاسترجاع",
        description: "متابعة العروض الملغاة أو المستردة",
        code: "C-815",
        badge: stats.cancelled,
        onClick: openCancellationsTab,
      },
      { color: "slate", icon: Settings, label: "الإعدادات", description: "إعدادات عروض الأسعار", code: "S-815", readyForDev: true },
      { color: "amber", icon: Bell, label: "الإشعارات", description: "تنبيهات الموافقة والتحصيل", code: "N-815" },
      { color: "slate", icon: ScrollText, label: "سجل التدقيق", description: "تتبع العمليات والتغييرات", code: "L-815" },
      { color: "cyan", icon: Archive, label: "التصدير والأرشفة", description: "تصدير وحفظ ملفات العروض", code: "X-815", readyForDev: true },
      { color: "pink", icon: Link2, label: "ربط العملاء", description: "ربط العرض بملفات العملاء", code: "CL-815", readyForDev: true },
      { color: "violet", icon: Sparkles, label: "المساعد الذكي", description: "اقتراحات وصياغات ذكية", code: "AI-815", readyForDev: true },
      { color: "sky", icon: TrendingUp, label: "التحليلات", description: "مؤشرات التحويل والاعتماد", code: "D-815", readyForDev: true },
      { color: "yellow", icon: Bookmark, label: "القوالب السريعة", description: "اختصارات وقوالب متكررة", code: "M-815", badge: 1, readyForDev: true },
    ],
    [stats, openCreateTab, openDirectoryTab, openTemplatesTab, openItemsTab, openApprovalsTab, openPaymentsTab, openReportsTab, openCancellationsTab]
  );

  if (isLoading) {
    return (
      <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-quotations-compact" dir="rtl">
        <div className="wms-ds-stack">
          <WmsCard className="wms-quotations-state-card" tone="teal">
            <Loader2 className="h-8 w-8 animate-spin text-[#0e7490]" />
            <h3 className="text-sm font-black text-[#123f59]">جاري تحميل لوحة عروض الأسعار...</h3>
            <p className="text-xs font-bold text-slate-500">يتم تحديث الإحصائيات والخدمات المرتبطة بالعروض.</p>
          </WmsCard>
        </div>
      </WmsPage>
    );
  }

  return (
    <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-quotations-compact" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          eyebrow="إدارة عروض الأسعار"
          title="لوحة عروض الأسعار"
          subtitle="متابعة العروض، الموافقات، التحصيل، التقارير والخدمات المرتبطة ضمن واجهة موحدة وواضحة."
          screenCode="QUOTE-815"
          icon={ClipboardList}
          actions={
            <>
              <QuickAction icon={Plus} label="عرض جديد" onClick={openCreateTab} variant="primary" />
              <QuickAction icon={Upload} label="استيراد" variant="light" />
              <QuickAction icon={Download} label="تصدير" variant="light" />
              <QuickAction icon={Stamp} label="موافقة المالك" variant="gold" badge={stats.awaitingSignature} />
              <QuickAction icon={Search} label="بحث" variant="teal" shortcut="Ctrl+K" />
            </>
          }
        />

        <div className="wms-ds-grid wms-quotations-kpi-grid">
          {statCards.map((stat) => (
            <WmsStatCard key={stat.label} {...stat} />
          ))}
        </div>

        <WmsSection
          title="المؤشرات المالية والتشغيلية"
          subtitle="قراءة سريعة لقيمة العروض، التحصيل، الاعتماد وحالة الإرسال."
          icon={WalletCards}
          tone="blue"
          actions={<WmsBadge tone="gold">6 مؤشرات</WmsBadge>}
        >
          <div className="wms-ds-grid wms-quotations-finance-grid">
            {financialMetrics.map((metric) => (
              <WmsCard
                key={metric.label}
                title={metric.label}
                subtitle={metric.hint}
                icon={metric.icon}
                tone={metric.tone}
                className="wms-quotations-metric-card"
              >
                <strong className="wms-quotations-metric-value">{metric.value}</strong>
              </WmsCard>
            ))}
          </div>
        </WmsSection>

        <WmsSection
          title="العمليات والخدمات"
          subtitle="فتح الشاشات الفرعية الخاصة بإدارة عروض الأسعار بدون تغيير منطق العمل."
          icon={ClipboardList}
          tone="teal"
          actions={<WmsBadge tone="light">{operationButtons.length} خدمة</WmsBadge>}
        >
          <div className="wms-ds-grid wms-quotations-modules-grid">
            {operationButtons.map((button) => (
              <DashboardButton key={button.code} {...button} />
            ))}
          </div>
        </WmsSection>
      </div>
    </WmsPage>
  );
};

const QuickAction = ({ icon: Icon, label, onClick, variant = "light", badge, shortcut }) => {
  return (
    <AccessControl
      {...permissionProps}
      permissionNumber={975}
      name={`إجراء ${label}`}
    >
      <WmsActionButton icon={Icon} variant={variant} onClick={onClick}>
        <span>{label}</span>
        {Number(badge) > 0 ? <span className="wms-quotations-action-badge">{badge}</span> : null}
        {shortcut ? <span className="wms-quotations-shortcut">{shortcut}</span> : null}
      </WmsActionButton>
    </AccessControl>
  );
};

const DashboardButton = ({ color, icon: Icon, label, description, code, badge, readyForDev, onClick }) => {
  const tone = toneByColor[color] || "teal";
  return (
    <AccessControl
      {...permissionProps}
      permissionNumber={976}
      name={`فتح ${label}`}
    >
      <WmsCard
        title={label}
        subtitle={description}
        icon={Icon}
        tone={tone}
        onClick={onClick}
        className="wms-quotations-module-card"
      >
        {Number(badge) > 0 ? <span className="wms-quotations-count-badge">{badge}</span> : null}
        {readyForDev ? <span className="wms-quotations-dev-dot" title="جاهز للتطوير" /> : null}
        <div className="wms-quotations-module-footer">
          <WmsBadge tone="light">{code}</WmsBadge>
          <ArrowLeft className="h-4 w-4" />
        </div>
      </WmsCard>
    </AccessControl>
  );
};

export default QuotationsDashboard;
