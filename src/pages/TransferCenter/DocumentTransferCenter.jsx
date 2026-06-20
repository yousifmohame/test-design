import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../../api/axios";
import {
  Share2,
  Send,
  Plus,
  Link as LinkIcon,
  Inbox,
  Activity,
  LayoutTemplate,
  Settings,
  Clock,
  Loader2,
  ShieldCheck,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import RequestLinkModal from "./Components/modals_screens/RequestLinkModal";
import SendPackageModal from "./Components/modals_screens/SendPackageModal";
import RequestsTab from "./Components/Tabs_screens/RequestsTab";
import InboxTab from "./Components/Tabs_screens/InboxTab";
import SettingsTab from "./Components/Tabs_screens/SettingsTab";
import StatsTab from "./Components/Tabs_screens/StatsTab";
import HistoryTab from "./Components/Tabs_screens/HistoryTab";
import TemplatesTab from "./Components/Tabs_screens/TemplatesTab";
import { FileAnalysisPanel } from "./Components/ai/FileAnalysisPanel";
import AccessControl from "../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsModal,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
} from "../../components/design";

export default function DocumentTransferCenter() {
  const [activeTab, setActiveTab] = useState("requests");
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [analyzingFile, setAnalyzingFile] = useState(null);

  const {
    data: centerData,
    isLoading,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["transfer-center-data"],
    queryFn: async () => {
      const res = await api.get("/transfer-center/dashboard");
      return res.data?.data;
    },
  });

  if (isLoading) {
    return <LoadingScreen />;
  }

  const {
    requests = [],
    packages = [],
    inbox = [],
    logs = [],
    stats = {},
    settings = {},
  } = centerData || {};

  const sidebarTabs = [
    {
      id: "requests",
      label: "الطلبات النشطة",
      subLabel: "روابط واردة",
      icon: LinkIcon,
      badge: requests.length,
      tone: "blue",
    },
    {
      id: "inbox",
      label: "الملفات المستلمة",
      subLabel: "صندوق الوارد",
      icon: Inbox,
      badge: inbox.length,
      tone: "gold",
    },
    {
      id: "outbox",
      label: "الحزم الصادرة",
      subLabel: "إرسال خارجي",
      icon: Send,
      badge: packages.length,
      tone: "teal",
    },
    {
      id: "templates",
      label: "القوالب المحفوظة",
      subLabel: "رسائل جاهزة",
      icon: LayoutTemplate,
      badge: "قوالب",
      tone: "blue",
    },
    {
      id: "stats",
      label: "تقارير الأداء",
      subLabel: "إحصائيات المركز",
      icon: Activity,
      badge: "تقارير",
      tone: "teal",
    },
    {
      id: "settings",
      label: "إعدادات المركز",
      subLabel: "الهوية والصفحات",
      icon: Settings,
      badge: "إعدادات",
      tone: "gold",
    },
    {
      id: "history",
      label: "سجل العمليات",
      subLabel: "Audit Trail",
      icon: Clock,
      badge: logs.length,
      tone: "blue",
    },
  ];

  const activeTabMeta = sidebarTabs.find((tab) => tab.id === activeTab) || sidebarTabs[0];

  const topStats = [
    {
      label: "روابط نشطة",
      value: stats.activeLinks || 0,
      icon: LinkIcon,
      tone: "blue",
      trendLabel: "طلبات مشاركة مفتوحة",
    },
    {
      label: "ملفات للفرز",
      value: stats.pendingFiles || 0,
      icon: Inbox,
      tone: "gold",
      trendLabel: "بانتظار المراجعة",
    },
    {
      label: "إجمالي المستلم",
      value: stats.totalReceived || 0,
      icon: Activity,
      tone: "teal",
      trendLabel: "ملفات واردة للنظام",
    },
    {
      label: "إجمالي الصادر",
      value: stats.totalSent || 0,
      icon: Send,
      tone: "blue",
      trendLabel: "حزم مرسلة خارجياً",
    },
  ];

  const renderActiveTab = () => {
    if (activeTab === "requests" || activeTab === "outbox") {
      return (
        <RequestsTab
          activeTab={activeTab}
          requests={activeTab === "requests" ? requests : packages}
          setAnalyzingFile={setAnalyzingFile}
        />
      );
    }

    if (activeTab === "inbox") {
      return <InboxTab inboxFiles={inbox} setAnalyzingFile={setAnalyzingFile} />;
    }

    if (activeTab === "settings") {
      return <SettingsTab initialSettings={settings} refetch={refetch} />;
    }

    if (activeTab === "stats") {
      return <StatsTab stats={stats} />;
    }

    if (activeTab === "history") {
      return <HistoryTab logs={logs} />;
    }

    if (activeTab === "templates") {
      return <TemplatesTab />;
    }

    return null;
  };

  return (
    <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-transfer-compact" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          eyebrow="تبادل الوثائق الخارجي"
          title="مركز الإرسال والاستقبال"
          subtitle="إدارة روابط الطلبات، الحزم الصادرة، الملفات المستلمة، القوالب والسجل التشغيلي ضمن واجهة موحدة وآمنة."
          screenCode="TRF-1194"
          icon={Share2}
          actions={
            <>
              {isFetching ? (
                <WmsBadge tone="gold" className="wms-transfer-refresh-badge">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  تحديث
                </WmsBadge>
              ) : null}

              <AccessControl
                code="PAGES_TRANSFERCENTER_DOCUMENTTRANSFERCENTER_ACTION"
                permissionNumber={1194}
                name="إرسال صادر"
                moduleName="مركز إرسال واستلام الوثائق"
                tabName="مركز إرسال واستلام الوثائق"
                type="action"
                rangeStart={1194}
                rangeEnd={1197}
              >
                <WmsActionButton icon={Send} variant="light" onClick={() => setShowSendModal(true)}>
                  إرسال صادر
                </WmsActionButton>
              </AccessControl>

              <AccessControl
                code="PAGES_TRANSFERCENTER_DOCUMENTTRANSFERCENTER_ACTION"
                permissionNumber={1195}
                name="طلب وارد"
                moduleName="مركز إرسال واستلام الوثائق"
                tabName="مركز إرسال واستلام الوثائق"
                type="action"
                rangeStart={1194}
                rangeEnd={1197}
              >
                <WmsActionButton icon={Plus} variant="primary" onClick={() => setShowRequestModal(true)}>
                  طلب وارد
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          {topStats.map((stat) => (
            <WmsStatCard key={stat.label} {...stat} />
          ))}
        </div>

        <div className="wms-transfer-layout">
          <WmsSection
            title="القائمة الرئيسية"
            subtitle="تنقل سريع بين وحدات مركز التبادل."
            icon={ShieldCheck}
            tone="gold"
            className="wms-transfer-sidebar-panel"
          >
            <div className="wms-transfer-tabs-list">
              {sidebarTabs.map((tab, index) => (
                <AccessControl
                  key={tab.id}
                  code="PAGES_TRANSFERCENTER_DOCUMENTTRANSFERCENTER_ACTION"
                  permissionNumber={1196 + Math.min(index, 1)}
                  name={`عنصر ${tab.label}`}
                  moduleName="مركز إرسال واستلام الوثائق"
                  tabName="مركز إرسال واستلام الوثائق"
                  type="action"
                  rangeStart={1194}
                  rangeEnd={1197}
                >
                  <TransferTabButton tab={tab} active={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} />
                </AccessControl>
              ))}
            </div>
          </WmsSection>

          <WmsSection
            title={activeTabMeta.label}
            subtitle={activeTabMeta.subLabel}
            icon={activeTabMeta.icon}
            tone={activeTabMeta.tone}
            className="wms-transfer-content-section"
            actions={<WmsBadge tone={activeTabMeta.tone}>{activeTabMeta.badge}</WmsBadge>}
          >
            <div className="wms-transfer-content-panel">{renderActiveTab()}</div>
          </WmsSection>
        </div>

        <WmsCard className="wms-transfer-note" tone="teal">
          <div className="flex items-center gap-3 text-right">
            <div className="wms-ds-card__icon shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h4 className="font-black text-[#123f59]">تبادل ملفات آمن وقابل للتتبع</h4>
              <p className="mt-1 text-xs font-bold leading-relaxed text-slate-500">
                كل رابط أو حزمة يتم تسجيلها في السجل التشغيلي مع إمكانية التحليل والمراجعة قبل الاعتماد النهائي.
              </p>
            </div>
          </div>
        </WmsCard>
      </div>

      {showRequestModal && (
        <RequestLinkModal
          onClose={() => {
            setShowRequestModal(false);
            refetch();
          }}
        />
      )}

      {showSendModal && (
        <SendPackageModal
          onClose={() => {
            setShowSendModal(false);
            refetch();
          }}
        />
      )}

      {analyzingFile && (
        <WmsModal
          title="تحليل وربط الملف"
          subtitle="مراجعة الملف المستلم قبل اعتماده وربطه داخل النظام."
          icon={Activity}
          onClose={() => setAnalyzingFile(null)}
          className="wms-transfer-analysis-modal"
        >
          <FileAnalysisPanel
            file={analyzingFile}
            onClose={() => setAnalyzingFile(null)}
            onApprove={() => {
              toast.success("تم تحليل وربط الملف بنجاح");
              refetch();
            }}
          />
        </WmsModal>
      )}
    </WmsPage>
  );
}

function TransferTabButton({ tab, active, onClick }) {
  const Icon = tab.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`wms-transfer-tab ${active ? "wms-transfer-tab--active" : ""}`.trim()}
    >
      <span className="wms-transfer-tab__icon">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1 text-right">
        <span className="wms-transfer-tab__label">{tab.label}</span>
        <span className="wms-transfer-tab__sub">{tab.subLabel}</span>
      </span>
      <WmsBadge tone={tab.tone} className="wms-transfer-tab__badge">
        {tab.badge}
      </WmsBadge>
      {active ? <ArrowLeft className="h-4 w-4 text-[#e2bf74]" /> : null}
    </button>
  );
}

function LoadingScreen() {
  return (
    <WmsPage className="h-full wms-transfer-compact" dir="rtl">
      <div className="flex h-full min-h-[420px] items-center justify-center">
        <WmsCard className="w-full max-w-sm text-center" tone="gold">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#123f59] text-[#e2bf74] shadow-sm">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
          <h2 className="text-lg font-black text-[#123f59]">جاري تحميل مركز الوثائق...</h2>
          <p className="mt-2 text-xs font-bold leading-6 text-slate-500">
            يتم جلب بيانات الروابط، الحزم، الملفات، والسجل التشغيلي.
          </p>
        </WmsCard>
      </div>
    </WmsPage>
  );
}
