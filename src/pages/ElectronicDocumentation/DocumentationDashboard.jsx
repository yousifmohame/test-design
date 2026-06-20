import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Database,
  FileCheck2,
  Fingerprint,
  History,
  Plus,
  SearchCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import RegistryModal from "./Screens/RegistryModal";
import VerificationModal from "./Screens/VerificationModal";
import LogsModal from "./Screens/LogsModal";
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

const toneByAccent = {
  blue: "blue",
  green: "green",
  slate: "purple",
  cyan: "teal",
};

const actionPermission = {
  code: "PAGES_ELECTRONICDOCUMENTATION_DOCUMENTATIONDASHBOARD_ACTION",
  moduleName: "التوثيق الإلكتروني",
  tabName: "التوثيق الإلكتروني",
  type: "action",
  rangeStart: 532,
  rangeEnd: 532,
};

export default function DocumentationDashboard({ onNavigate, onNewDocument }) {
  const [modalOpen, setModalOpen] = useState({
    registry: false,
    verify: false,
    supervisor: false,
    logs: false,
  });

  const docModules = useMemo(
    () => [
      {
        id: 1,
        type: "modal",
        target: "registry",
        title: "سجل الوثائق",
        desc: "أرشيف رقمي كامل لجميع المستندات التي تم توثيقها مسبقاً.",
        stat: "الأرشيف الرقمي",
        accent: "blue",
        icon: History,
      },
      {
        id: 2,
        type: "modal",
        target: "verify",
        title: "فحص ملف موثق",
        desc: "التحقق من صحة المستند عبر الرمز الرقمي أو رمز QR.",
        stat: "أداة التحقق",
        accent: "green",
        icon: SearchCheck,
      },
      {
        id: 4,
        type: "modal",
        target: "logs",
        title: "سجل العمليات",
        desc: "تتبع عمليات التوثيق، الوصول، الطباعة، التحميل والإرسال.",
        stat: "رقابة أمنية",
        accent: "slate",
        icon: Fingerprint,
      },
      {
        id: 5,
        type: "tab",
        targetId: "DOC_STORAGE",
        title: "إدارة التخزين",
        desc: "مراقبة مساحة الملفات الموثقة والنسخ السحابي.",
        stat: "قواعد البيانات",
        accent: "cyan",
        icon: Database,
      },
    ],
    []
  );

  const openModule = (module) => {
    if (module.type === "modal") {
      setModalOpen((prev) => ({ ...prev, [module.target]: true }));
      return;
    }

    onNavigate && onNavigate(module.targetId, module.title);
  };

  const openNewDocumentation = () => {
    if (typeof onNewDocument === "function") {
      onNewDocument();
      return;
    }

    setModalOpen((prev) => ({ ...prev, registry: true }));
  };

  return (
    <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-documentation-compact" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          eyebrow="التوثيق الإلكتروني"
          title="مركز إدارة التوثيق الرقمي"
          subtitle="وحدة آمنة لإدارة، فحص، تتبع وأرشفة الوثائق الرسمية ضمن واجهة موحدة وواضحة."
          screenCode="DOC-532"
          icon={ShieldCheck}
          actions={
            <AccessControl
              {...actionPermission}
              permissionNumber={532}
              name="توثيق مستند جديد"
            >
              <WmsActionButton icon={Plus} variant="primary" onClick={openNewDocumentation}>
                توثيق مستند جديد
              </WmsActionButton>
            </AccessControl>
          }
        />

        <div className="wms-ds-grid wms-documentation-kpi-grid">
          <WmsStatCard
            label="الموثقة اليوم"
            value="24"
            icon={FileCheck2}
            tone="blue"
            trendLabel="وثائق تم اعتمادها رقمياً"
          />
          <WmsStatCard
            label="ملفات سليمة"
            value="100%"
            icon={ShieldCheck}
            tone="green"
            trendLabel="مطابقة تحقق كاملة"
          />
          <WmsStatCard
            label="قنوات التوثيق"
            value="4"
            icon={Database}
            tone="teal"
            trendLabel="سجل، فحص، عمليات وتخزين"
          />
        </div>

        <WmsSection
          title="خدمات التوثيق الرقمي"
          subtitle="الوصول السريع إلى السجل، التحقق، سجل العمليات وإدارة التخزين."
          icon={Sparkles}
          tone="teal"
          actions={<WmsBadge tone="gold">{docModules.length} خدمات</WmsBadge>}
        >
          <div className="wms-ds-grid wms-documentation-module-grid">
            {docModules.map((module) => {
              const Icon = module.icon;
              return (
                <AccessControl
                  key={module.id}
                  {...actionPermission}
                  permissionNumber={532}
                  name={`فتح ${module.title}`}
                >
                  <WmsCard
                    title={module.title}
                    subtitle={module.desc}
                    icon={Icon}
                    tone={toneByAccent[module.accent] || "teal"}
                    onClick={() => openModule(module)}
                    className="wms-documentation-module-card"
                  >
                    <div className="wms-documentation-module-footer">
                      <WmsBadge tone="light">{module.stat}</WmsBadge>
                      <ArrowLeft className="h-4 w-4" />
                    </div>
                  </WmsCard>
                </AccessControl>
              );
            })}
          </div>
        </WmsSection>

      </div>

      <RegistryModal
        isOpen={modalOpen.registry}
        onClose={() => setModalOpen((prev) => ({ ...prev, registry: false }))}
      />
      <VerificationModal
        isOpen={modalOpen.verify}
        onClose={() => setModalOpen((prev) => ({ ...prev, verify: false }))}
      />
      <LogsModal
        isOpen={modalOpen.logs}
        onClose={() => setModalOpen((prev) => ({ ...prev, logs: false }))}
        onSuccess={() => console.log("تم تحديث السجلات")}
      />
    </WmsPage>
  );
}
