import React, { useMemo } from "react";
import {
  ArrowLeft,
  ClipboardList,
  FileStack,
  FileText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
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

const permissionProps = {
  code: "PAGES_DOCSSTATION_DOCUMENTSDASHBOARD_ACTION",
  permissionNumber: 496,
  name: "عنصر إجراء رقم 496",
  moduleName: "شاشة DocumentsDashboard",
  tabName: "شاشة DocumentsDashboard",
  type: "action",
  rangeStart: 496,
  rangeEnd: 496,
};

export default function DocumentsDashboard({ onNavigate }) {
  const modules = useMemo(
    () => [
      {
        id: "DOCUMENT_TYPES",
        title: "أنواع المستندات",
        description: "إدارة التصنيفات والقوالب المعتمدة للمستندات الرسمية.",
        icon: FileText,
        tone: "teal",
        badge: "إدارة",
        stat: "قوالب وتصنيفات",
      },
      {
        id: "TECHNICAL_REPORT",
        title: "التقرير الفني",
        description: "إعداد التقارير الفنية ومتابعة محتواها داخل محطة المستندات.",
        icon: ClipboardList,
        tone: "gold",
        badge: "جديد",
        stat: "تقارير فنية",
      },
    ],
    []
  );

  const statCards = useMemo(
    () => [
      {
        label: "وحدات المستندات",
        value: modules.length,
        icon: FileStack,
        tone: "blue",
        trendLabel: "مداخل تشغيلية جاهزة",
      },
      {
        label: "أنواع المستندات",
        value: 1,
        icon: FileText,
        tone: "teal",
        trendLabel: "قوالب وتصنيفات",
      },
      {
        label: "التقارير الفنية",
        value: 1,
        icon: ClipboardList,
        tone: "gold",
        trendLabel: "إعداد ومراجعة",
      },
      {
        label: "حوكمة الملفات",
        value: "متاحة",
        icon: ShieldCheck,
        tone: "green",
        trendLabel: "صلاحيات ونوافذ منظمة",
      },
    ],
    [modules.length]
  );

  return (
    <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-docs-compact" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          eyebrow="محطة المستندات"
          title="المستندات والقوالب"
          subtitle="إدارة أنواع المستندات والتقارير الفنية ضمن واجهة موحدة، واضحة ومتكاملة مع نظام الصلاحيات."
          screenCode="DOC-496"
          icon={FileStack}
          actions={
            <>
              <AccessControl {...permissionProps}>
                <WmsActionButton icon={FileText} variant="primary" onClick={() => onNavigate?.("DOCUMENT_TYPES")}>
                  أنواع المستندات
                </WmsActionButton>
              </AccessControl>
              <AccessControl {...permissionProps}>
                <WmsActionButton icon={ClipboardList} variant="gold" onClick={() => onNavigate?.("TECHNICAL_REPORT")}>
                  التقرير الفني
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          {statCards.map((stat) => (
            <WmsStatCard key={stat.label} {...stat} />
          ))}
        </div>

        <WmsSection
          title="مراكز العمل"
          subtitle="اختر الوحدة المطلوبة للانتقال إلى إدارة المستندات أو التقارير الفنية."
          icon={Sparkles}
          tone="teal"
          actions={<WmsBadge tone="gold">{modules.length} وحدات</WmsBadge>}
        >
          <div className="wms-ds-grid wms-docs-modules-grid">
            {modules.map((module) => (
              <AccessControl key={module.id} {...permissionProps}>
                <WmsCard
                  title={module.title}
                  subtitle={module.description}
                  icon={module.icon}
                  badge={module.badge}
                  tone={module.tone}
                  className="wms-docs-module-card"
                  onClick={() => onNavigate?.(module.id)}
                >
                  <div className="wms-docs-module-footer">
                    <span>{module.stat}</span>
                    <ArrowLeft className="h-4 w-4" />
                  </div>
                </WmsCard>
              </AccessControl>
            ))}
          </div>
        </WmsSection>

      </div>
    </WmsPage>
  );
}
