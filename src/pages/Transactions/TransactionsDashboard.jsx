import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Archive,
  Banknote,
  Ban,
  BarChart3,
  Building2,
  CalendarCheck,
  CheckCircle2,
  DollarSign,
  FileText,
  FolderOpen,
  History,
  Layers,
  ListChecks,
  Loader2,
  Lock,
  Paperclip,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  ShieldCheck,
  Star,
  Upload,
  UserCheck,
  Users,
  XCircle,
  Zap,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import api from "../../api/axios";

import TransactionFilesManager from "./TransactionFiles/index";
import TransactionsPage from "./TransactionContinu/TransactionsPage";
import { CreateTransactionModal } from "../../components/CreateTransactionModal";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
} from "../../components/design";

// ==========================================
// مسارات مركز المعاملات
// ==========================================
const PATHS = [
  {
    id: "055-PATH-00",
    title: "ملفات المعاملات",
    description: "نظام إدارة مستندات وملفات المعاملات",
    icon: FolderOpen,
    tone: "gold",
  },
  {
    id: "055-PATH-01",
    title: "متابعة المعاملات",
    description: "تحت الإجراء حالياً",
    icon: Activity,
    tone: "blue",
    filterFn: (t) => ["نشطة", "معلقة"].includes(t.status),
  },
  {
    id: "055-PATH-02",
    title: "سجل المعاملات",
    description: "جميع المعاملات",
    icon: Archive,
    tone: "teal",
  },
  {
    id: "055-PATH-03",
    title: "إنشاء معاملة جديدة",
    description: "معالج الإنشاء",
    icon: Plus,
    tone: "green",
  },
  {
    id: "055-PATH-04",
    title: "معاملات معتمدة",
    description: "جاهزة للتنفيذ",
    icon: CheckCircle2,
    tone: "green",
    filterFn: (t) => t.status === "مكتملة",
  },
  {
    id: "055-PATH-05",
    title: "ملغاة / مرفوضة",
    description: "معاملات ملغاة أو مرفوضة",
    icon: XCircle,
    tone: "rose",
    filterFn: (t) => t.status === "ملغاة",
  },
  {
    id: "055-PATH-06",
    title: "أتعاب المعاملات",
    description: "إدارة الأتعاب المالية",
    icon: DollarSign,
    tone: "gold",
  },
  {
    id: "055-PATH-07",
    title: "تقارير المعاملات",
    description: "تقارير ومؤشرات",
    icon: BarChart3,
    tone: "blue",
  },
  {
    id: "055-PATH-08",
    title: "جاهز للرفع",
    description: "تجهيز الرفع للجهات",
    icon: Upload,
    tone: "teal",
  },
  {
    id: "055-PATH-09",
    title: "لوحة اليوم",
    description: "أعلى تأخيراً + جاهز للرفع/الإغلاق + متعثرة",
    icon: Zap,
    tone: "gold",
  },
  {
    id: "055-PATH-10",
    title: "الأطراف والأدوار",
    description: "أطراف المعاملات",
    icon: Users,
    tone: "teal",
    isPlaceholder: true,
  },
  {
    id: "055-PATH-11",
    title: "سجل التدقيق",
    description: "Audit Log",
    icon: History,
    tone: "rose",
    isPlaceholder: true,
  },
  {
    id: "055-PATH-12",
    title: "الإعدادات",
    description: "إعدادات المعاملات",
    icon: Settings,
    tone: "blue",
    isPlaceholder: true,
  },
  {
    id: "055-PATH-13",
    title: "المراحل والحالات",
    description: "إدارة مراحل العمل",
    icon: ListChecks,
    tone: "teal",
    isPlaceholder: true,
  },
  {
    id: "055-PATH-14",
    title: "المستندات المولّدة",
    description: "قوالب ووثائق",
    icon: Layers,
    tone: "gold",
    isPlaceholder: true,
  },
  {
    id: "055-PATH-15",
    title: "التسويات المالية",
    description: "تسوية الحسابات",
    icon: Banknote,
    tone: "blue",
    isPlaceholder: true,
  },
  {
    id: "055-PATH-16",
    title: "الأرشيف",
    description: "معاملات مؤرشفة",
    icon: FolderOpen,
    tone: "teal",
    isPlaceholder: true,
  },
  {
    id: "055-PATH-S01",
    title: "معاملاتي الآن",
    description: "المسندة لي وغير مغلقة",
    icon: Zap,
    tone: "blue",
    filterFn: (t) => t.status === "نشطة",
  },
  {
    id: "055-PATH-S02",
    title: "متأخرة SLA",
    description: "تجاوزت تاريخ الاستحقاق",
    icon: AlertTriangle,
    tone: "rose",
  },
  {
    id: "055-PATH-S03",
    title: "بانتظار مستندات",
    description: "نقص في الوثائق المطلوبة",
    icon: Paperclip,
    tone: "gold",
  },
  {
    id: "055-PATH-S04",
    title: "بانتظار سداد",
    description: "لم تُسدد بالكامل",
    icon: DollarSign,
    tone: "gold",
    filterFn: (t) => t.paymentStatus === "غير مدفوع",
  },
  {
    id: "055-PATH-S05",
    title: "مرتجعة من الجهة",
    description: "أُعيدت بملاحظات",
    icon: RefreshCw,
    tone: "rose",
  },
  {
    id: "055-PATH-S06",
    title: "تصحيح — ناقص رخصة قديمة",
    description: "نوع تصحيح ولا يوجد oldPermitNo",
    icon: FileText,
    tone: "blue",
  },
  {
    id: "055-PATH-S07",
    title: "تعديل — سنة رخصة < 1427",
    description: "رخصة ورقية لا يمكن تعديلها",
    icon: ShieldCheck,
    tone: "rose",
  },
  {
    id: "055-PATH-S08",
    title: "إصدار — أرض قائم بدون هدم",
    description: "إصدار رخصة بأرض قائم بدون رخصة هدم",
    icon: Ban,
    tone: "rose",
  },
  {
    id: "055-PATH-F01",
    title: "VIP — متابعة فورية",
    description: "معاملات VIP نشطة",
    icon: Star,
    tone: "gold",
  },
  {
    id: "055-PATH-F02",
    title: "مخاطر عالية — تدقيق",
    description: "درجة مخاطر ≥ 50",
    icon: Shield,
    tone: "rose",
  },
  {
    id: "055-PATH-F03",
    title: "مُصعَّد — تدخل المشرف",
    description: "معاملات مُصعَّدة",
    icon: AlertTriangle,
    tone: "blue",
  },
  {
    id: "055-PATH-F04",
    title: "مؤمَّن — مراجعة مالية",
    description: "معاملات مؤمَّنة مالياً",
    icon: Lock,
    tone: "teal",
  },
];

const EmptyPanel = ({ title, description, icon: Icon = BarChart3 }) => (
  <div className="wms-transactions-empty-panel flex min-h-[170px] items-center justify-center rounded-[18px] border border-dashed border-[#d8b46a]/45 bg-[#fbf8f1]/70 p-5 text-center">
    <div>
      <Icon className="mx-auto mb-2 h-9 w-9 text-[#8da0bb]" />
      <p className="text-sm font-black text-[#123f59]">{title}</p>
      {description ? <p className="mt-1 text-[11px] font-bold leading-relaxed text-[#60738f]">{description}</p> : null}
    </div>
  </div>
);

const PathCard = ({ path, onClick }) => {
  const Icon = path.icon;
  return (
    <WmsCard
      title={path.title}
      subtitle={path.description}
      icon={Icon}
      tone={path.tone || "teal"}
      onClick={onClick}
      className="wms-transactions-path-card min-h-[132px] justify-between"
      badge={path.badge > 0 ? path.badge : path.isPlaceholder ? "قريباً" : null}
    >
      <div className="flex items-center justify-between gap-2 pt-1">
        <WmsBadge tone={path.isPlaceholder ? "light" : path.tone || "teal"}>
          {path.isPlaceholder ? "قيد التجهيز" : "فتح المسار"}
        </WmsBadge>
        <span className="text-[10px] font-black text-[#8da0bb]">{path.id}</span>
      </div>
    </WmsCard>
  );
};

export default function TransactionsDashboard({ onOpenPath }) {
  const [showFilesManager, setShowFilesManager] = useState(false);
  const [showTransactionsPage, setShowTransactionsPage] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const {
    data: transactions = [],
    refetch,
    isLoading,
    isFetching,
    isError,
  } = useQuery({
    queryKey: ["transactions-dashboard"],
    queryFn: async () => {
      const res = await api.get("/private-transactions");
      return res.data?.data || [];
    },
  });

  const handlePathClick = (pathId) => {
    if (pathId === "055-PATH-00") {
      setShowFilesManager(true);
      return;
    }

    if (pathId === "055-PATH-01") {
      setShowTransactionsPage(true);
      return;
    }

    if (pathId === "055-PATH-03") {
      setIsCreateModalOpen(true);
      return;
    }

    if (onOpenPath) onOpenPath(pathId);
  };

  const kpis = useMemo(() => {
    return {
      underAction: transactions.filter((t) => t.status === "نشطة").length,
      delayed: 0,
      waitingOwner: transactions.filter((t) => t.status === "معلقة").length,
      waitingGov: 0,
      waitingPayment: transactions.filter((t) => t.paymentStatus === "غير مدفوع").length,
      completedThisMonth: transactions.filter((t) => t.status === "مكتملة").length,
    };
  }, [transactions]);

  const pathsWithBadges = useMemo(() => {
    return PATHS.map((p) => ({
      ...p,
      badge: p.filterFn ? transactions.filter(p.filterFn).length : undefined,
    }));
  }, [transactions]);

  const operationalPaths = pathsWithBadges.filter((path) => !path.isPlaceholder);
  const upcomingPaths = pathsWithBadges.filter((path) => path.isPlaceholder);

  const renderValue = (value) => {
    if (!isLoading) return value;
    return <Loader2 className="h-5 w-5 animate-spin text-[#0e7490]" />;
  };

  return (
    <WmsPage className="wms-transactions-compact">
      <div className="wms-ds-stack wms-ds-page__inner">
        <WmsPageHero
          eyebrow="مركز المعاملات"
          title="لوحة المعاملات"
          subtitle="إدارة ملفات المعاملات، المتابعة اليومية، الإنشاء، الأتعاب، التقارير والمسارات التشغيلية بنفس نظام التصميم الداخلي المعتمد."
          icon={Activity}
          screenCode="TRX"
          actions={
            <>
              <WmsActionButton icon={RefreshCw} variant="light" loading={isFetching} onClick={() => refetch()}>
                تحديث
              </WmsActionButton>
              <WmsActionButton icon={FolderOpen} variant="gold" onClick={() => setShowFilesManager(true)}>
                ملفات المعاملات
              </WmsActionButton>
              <WmsActionButton icon={Plus} variant="primary" onClick={() => setIsCreateModalOpen(true)}>
                معاملة جديدة
              </WmsActionButton>
            </>
          }
        />

        {isError ? (
          <WmsSection title="تنبيه" subtitle="تعذر تحميل بيانات المعاملات حالياً" icon={AlertTriangle} tone="rose">
            <EmptyPanel title="حدث خطأ أثناء جلب مؤشرات المعاملات" description="يمكنك إعادة المحاولة من زر التحديث في الأعلى." icon={AlertTriangle} />
          </WmsSection>
        ) : null}

        <div className="wms-ds-grid wms-ds-grid--3">
          <WmsStatCard label="تحت الإجراء" value={renderValue(kpis.underAction)} icon={Activity} tone="blue" />
          <WmsStatCard label="متأخرة" value={renderValue(kpis.delayed)} icon={AlertTriangle} tone="rose" />
          <WmsStatCard label="بانتظار المالك" value={renderValue(kpis.waitingOwner)} icon={UserCheck} tone="gold" />
          <WmsStatCard label="بانتظار الجهات" value={renderValue(kpis.waitingGov)} icon={Building2} tone="teal" />
          <WmsStatCard label="بانتظار سداد" value={renderValue(kpis.waitingPayment)} icon={DollarSign} tone="gold" />
          <WmsStatCard label="مكتملة هذا الشهر" value={renderValue(kpis.completedThisMonth)} icon={CalendarCheck} tone="green" />
        </div>

        <WmsSection
          title="المسارات التشغيلية"
          subtitle="نفس شكل البطاقات والأزرار المعتمد، بدون ألوان عشوائية أو خلفيات داكنة متضاربة."
          icon={BarChart3}
          tone="blue"
        >
          <div className="wms-ds-grid wms-ds-grid--4">
            <WmsCard
              title="لوحة الأداء"
              subtitle="تقارير سريعة وملخصات"
              icon={BarChart3}
              tone="teal"
              className="wms-transactions-path-card min-h-[132px] justify-between"
            >
              <div className="flex items-center justify-between gap-2 pt-1">
                <WmsBadge tone="light">ملخص سريع</WmsBadge>
                <span className="text-[10px] font-black text-[#8da0bb]">REPORTS</span>
              </div>
            </WmsCard>

            {operationalPaths.map((path) => (
              <PathCard key={path.id} path={path} onClick={() => handlePathClick(path.id)} />
            ))}
          </div>
        </WmsSection>

        <WmsSection
          title="مسارات قيد التجهيز"
          subtitle="أقسام محفوظة للمراحل القادمة مع نفس الهوية البصرية حتى لا يظهر تصميم مختلف داخل الصفحة."
          icon={Settings}
          tone="gold"
        >
          <div className="wms-ds-grid wms-ds-grid--4">
            {upcomingPaths.map((path) => (
              <PathCard key={path.id} path={path} onClick={() => handlePathClick(path.id)} />
            ))}
          </div>
        </WmsSection>
      </div>

      {isCreateModalOpen ? (
        <CreateTransactionModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          refetchTable={refetch}
        />
      ) : null}

      {showFilesManager ? (
        <div className="wms-transactions-fullscreen fixed inset-0 z-[999] flex flex-col bg-white">
          <TransactionFilesManager onClose={() => setShowFilesManager(false)} />
        </div>
      ) : null}

      {showTransactionsPage ? (
        <div className="wms-transactions-fullscreen fixed inset-0 z-[999] flex flex-col bg-white">
          <TransactionsPage onClose={() => setShowTransactionsPage(false)} />
        </div>
      ) : null}
    </WmsPage>
  );
}
