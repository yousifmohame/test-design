import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Clock,
  RefreshCw,
  Wifi,
  XCircle,
} from "lucide-react";
import api from "../../api/axios";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
  WmsTable,
} from "../../components/design";

const statusConfig = {
  COMPLETED: {
    label: "مكتمل",
    tone: "green",
    icon: CheckCircle2,
  },
  FAILED: {
    label: "فشل",
    tone: "rose",
    icon: XCircle,
  },
  PROCESSING: {
    label: "جاري التحليل",
    tone: "gold",
    icon: Activity,
  },
  PENDING: {
    label: "في الانتظار",
    tone: "light",
    icon: Clock,
  },
};

const resolveJobType = (jobType) => {
  if (jobType === "ANALYZE_ARCHIVE") return "تحليل أرشيف";
  if (jobType === "MATCH_DOCUMENT") return "مطابقة مستند";
  if (jobType === "EXTRACT_DATA") return "استخراج بيانات";
  return jobType || "عملية غير محددة";
};

const formatJobTime = (value) => {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleTimeString("ar-SA", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
};

export default function AiDashboard() {
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);

  const fetchDashboardData = async (silent = false) => {
    try {
      if (!silent) setRefreshing(true);

      const [statsRes, jobsRes] = await Promise.all([
        api.get("/ai-dashboard/stats"),
        api.get("/ai-dashboard/jobs"),
      ]);

      setStats(statsRes.data?.data);
      setJobs(jobsRes.data?.data || []);
      setLastUpdate(new Date());
    } catch (error) {
      console.error("Error fetching AI data", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(true);
    const interval = setInterval(() => fetchDashboardData(true), 5000);
    return () => clearInterval(interval);
  }, []);

  const statCards = useMemo(() => [
    {
      label: "في الطابور الآن",
      value: stats?.activeQueue || 0,
      icon: Activity,
      tone: "teal",
      trendLabel: "مراقبة مباشرة",
    },
    {
      label: "إجمالي مهام اليوم",
      value: stats?.today?.totalJobs || 0,
      icon: BrainCircuit,
      tone: "blue",
      trendLabel: "مهام اليوم",
    },
    {
      label: "نجح اليوم",
      value: stats?.today?.successJobs || 0,
      icon: CheckCircle2,
      tone: "green",
      trendLabel: "نتائج مكتملة",
    },
    {
      label: "أخطاء وتحذيرات",
      value: stats?.totalFailed || 0,
      icon: AlertTriangle,
      tone: "rose",
      trend: "down",
      trendLabel: "تحتاج متابعة",
    },
  ], [stats]);

  const columns = useMemo(() => [
    {
      header: "رقم المهمة",
      key: "id",
      render: (job) => (
        <span className="font-mono text-[10px] font-black text-[#123f59]" title={job.id}>
          {job.id ? `${String(job.id).substring(0, 8)}...` : "—"}
        </span>
      ),
    },
    {
      header: "نوع العملية",
      key: "jobType",
      render: (job) => <span className="wms-ai-job-type">{resolveJobType(job.jobType)}</span>,
    },
    {
      header: "الحالة",
      key: "status",
      render: (job) => {
        const currentStatus = statusConfig[job.status] || statusConfig.PENDING;
        const StatusIcon = currentStatus.icon;
        return (
          <WmsBadge tone={currentStatus.tone} className="wms-ai-status-badge">
            <StatusIcon className={job.status === "PROCESSING" ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
            {currentStatus.label}
          </WmsBadge>
        );
      },
    },
    {
      header: "نسبة الإنجاز",
      key: "progress",
      render: (job) => {
        const progress = Math.max(0, Math.min(100, Number(job.progress || 0)));
        return (
          <div className="wms-ai-progress-cell">
            <div className="flex items-center justify-between gap-2">
              <span className="font-black text-[#123f59]">{progress}%</span>
              {job.errorMessage ? <span className="text-[10px] font-black text-rose-600">خطأ</span> : null}
            </div>
            <div className="wms-ai-progress-track">
              <div
                className={`wms-ai-progress-bar ${job.status === "FAILED" ? "is-danger" : job.status === "COMPLETED" ? "is-success" : "is-info"}`}
                style={{ width: `${progress}%` }}
              />
            </div>
            {job.errorMessage ? <p className="wms-ai-error-message">{job.errorMessage}</p> : null}
          </div>
        );
      },
    },
    {
      header: "الوقت",
      key: "createdAt",
      render: (job) => <span dir="ltr" className="text-[10px] font-black text-[#60738f]">{formatJobTime(job.createdAt)}</span>,
    },
  ], []);

  if (loading) {
    return (
      <WmsPage className="wms-ai-compact">
        <div className="wms-ds-page__inner">
          <div className="flex min-h-[55vh] items-center justify-center p-4 text-center">
            <WmsCard icon={BrainCircuit} title="جاري تحميل مركز الذكاء الاصطناعي" subtitle="يتم جلب حالة الطابور والمهام الأخيرة." tone="blue" className="wms-ai-loading-card">
              <div className="flex justify-center pt-2 text-[#0e7490]">
                <RefreshCw className="h-7 w-7 animate-spin" />
              </div>
            </WmsCard>
          </div>
        </div>
      </WmsPage>
    );
  }

  return (
    <WmsPage className="wms-ai-compact">
      <div className="wms-ds-page__inner wms-ds-stack">
        <WmsPageHero
          icon={BrainCircuit}
          eyebrow="مركز الذكاء الاصطناعي"
          title="مركز الذكاء الاصطناعي للطوابير"
          subtitle="مراقبة حية لعمليات تحليل البيانات والمطابقة في الخلفية مع متابعة حالة المهام والنتائج."
          screenCode="AI CENTER"
          actions={
            <>
              <WmsBadge tone="green" className="wms-ai-live-badge">
                <Wifi className="h-3.5 w-3.5" />
                متصل بالطابور
              </WmsBadge>
              <WmsActionButton icon={RefreshCw} variant="teal" loading={refreshing} onClick={() => fetchDashboardData(false)}>
                تحديث
              </WmsActionButton>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          {statCards.map((card) => (
            <WmsStatCard key={card.label} {...card} />
          ))}
        </div>

        <WmsSection
          icon={Activity}
          title="سجل العمليات الأخير"
          subtitle="آخر المهام التي عالجها نظام الذكاء الاصطناعي في الخلفية."
          tone="blue"
          actions={lastUpdate ? <WmsBadge tone="light">آخر تحديث {formatJobTime(lastUpdate)}</WmsBadge> : null}
        >
          <WmsTable
            columns={columns}
            data={jobs || []}
            rowKey={(job, index) => job.id || index}
            empty="لا توجد مهام حالياً في السجل."
            className="wms-ai-table"
          />
        </WmsSection>
      </div>
    </WmsPage>
  );
}
