import React, { useMemo } from "react";
import {
  BrainCircuit,
  Cpu,
  DatabaseBackup,
  LayoutTemplate,
  Server,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  ArrowLeft,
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
  code: "PAGES_SYSTEMSETTINGS_SYSTEMSETTINGSDASHBOARD_ACTION",
  moduleName: "إعدادات النظام",
  tabName: "إعدادات النظام",
  type: "action",
  rangeStart: 1272,
  rangeEnd: 1272,
};

export default function SystemSettingsDashboard({ onNavigate }) {
  const settingsModules = useMemo(
    () => [
      {
        id: 1,
        targetId: "SET_SIDEBAR",
        title: "المظهر والهيكلة",
        desc: "تخصيص الهيكلة وترتيب القوائم الداخلية.",
        stat: "UI / UX",
        tone: "blue",
        icon: LayoutTemplate,
      },
      {
        id: 2,
        targetId: "SET_BACKUP",
        title: "النسخ الاحتياطي",
        desc: "أخذ نسخة احتياطية لقواعد البيانات والملفات.",
        stat: "حماية البيانات",
        tone: "green",
        icon: DatabaseBackup,
      },
      {
        id: 3,
        targetId: "SET_MONITOR",
        title: "مراقبة الموارد",
        desc: "متابعة استهلاك المعالج، الرام ومساحة التخزين.",
        stat: "Live",
        tone: "gold",
        icon: Cpu,
      },
      {
        id: 4,
        targetId: "SET_SERVER",
        title: "إدارة المحرك",
        desc: "إعادة تشغيل النظام والتحكم بالسيرفر.",
        stat: "منطقة حساسة",
        tone: "rose",
        icon: Server,
      },
      {
        id: 5,
        targetId: "SET_TAILSCALE",
        title: "إعدادات TailScale",
        desc: "إدارة الشبكة الخاصة الافتراضية VPN.",
        stat: "شبكة آمنة",
        tone: "teal",
        icon: ShieldCheck,
      },
      {
        id: 7,
        targetId: "SET_DEVICES",
        title: "إدارة الأجهزة",
        desc: "تتبع الأجهزة، طباعة QR Code والعهد.",
        stat: "الأصول",
        tone: "blue",
        icon: Smartphone,
      },
      {
        id: 8,
        targetId: "SET_AI",
        title: "الذكاء الاصطناعي",
        desc: "إدارة مفاتيح Gemini، الطوابير والأرشفة الذكية.",
        stat: "مركز المعالجة",
        tone: "purple",
        icon: BrainCircuit,
      },
    ],
    []
  );

  const statCards = useMemo(
    () => [
      {
        label: "وحدات الإعداد",
        value: settingsModules.length,
        icon: Settings,
        tone: "blue",
        trendLabel: "لوحات تشغيلية متاحة",
      },
      {
        label: "الأمان والنسخ",
        value: 2,
        icon: ShieldCheck,
        tone: "green",
        trendLabel: "Backup + VPN",
      },
      {
        label: "المراقبة الحية",
        value: 1,
        icon: Cpu,
        tone: "gold",
        trendLabel: "موارد النظام والسيرفر",
      },
      {
        label: "الخدمات الذكية",
        value: 1,
        icon: BrainCircuit,
        tone: "purple",
        trendLabel: "إعدادات الذكاء الاصطناعي",
      },
    ],
    [settingsModules.length]
  );

  const openModule = (module) => {
    if (module.targetId && onNavigate) {
      onNavigate(module.targetId, module.title);
    }
  };

  return (
    <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-system-settings-compact" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          eyebrow="تهيئة النظام"
          title="لوحة التحكم وإعدادات النظام"
          subtitle="إدارة المظهر، الأداء، النسخ الاحتياطي، الأجهزة والخدمات الذكية من مركز واحد واضح ومتناسق."
          screenCode="SET-71"
          icon={Settings}
          actions={
            <>
              <WmsActionButton icon={DatabaseBackup} variant="gold" onClick={() => onNavigate?.("SET_BACKUP", "النسخ الاحتياطي")}>
                النسخ الاحتياطي
              </WmsActionButton>
              <WmsActionButton icon={Cpu} variant="light" onClick={() => onNavigate?.("SET_MONITOR", "مراقبة الموارد")}>
                مراقبة الموارد
              </WmsActionButton>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4">
          {statCards.map((stat) => (
            <WmsStatCard key={stat.label} {...stat} />
          ))}
        </div>

        <WmsSection
          title="مراكز الإعداد"
          subtitle="اختر الوحدة المطلوبة لتعديل إعدادات النظام دون الخروج من لوحة التحكم."
          icon={Sparkles}
          tone="teal"
          actions={<WmsBadge tone="gold">{settingsModules.length} وحدات</WmsBadge>}
        >
          <div className="wms-ds-grid wms-system-settings-modules-grid">
            {settingsModules.map((module) => (
              <AccessControl
                key={module.id}
                permissionNumber={1272}
                name="عنصر إجراء رقم 1272"
                {...permissionProps}
              >
                <WmsCard
                  title={module.title}
                  subtitle={module.desc}
                  icon={module.icon}
                  badge={module.stat}
                  tone={module.tone}
                  className="wms-system-settings-module-card"
                  onClick={() => openModule(module)}
                >
                  <div className="wms-system-settings-module-footer">
                    <span>فتح الإعدادات</span>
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
