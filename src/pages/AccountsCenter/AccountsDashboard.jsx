import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Banknote,
  FileSpreadsheet,
  Landmark,
  Receipt,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import api from "../../api/axios";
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

export default function AccountsDashboard({ onNavigate }) {
  const [dashboardStats, setDashboardStats] = useState({
    activeFormsCount: 0,
    formsLoading: true,
    activeEmployeesCount: 0,
    totalEmployeesCount: 0,
    employeesLoading: true,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [formsRes, employeesRes] = await Promise.all([
          api.get("/forms/templates").catch(() => ({ data: { data: [] } })),
          api.get("/employees").catch(() => ({ data: { data: [] } })),
        ]);

        const templates = formsRes.data?.data || [];
        const employees = employeesRes.data?.data || employeesRes.data || [];

        setDashboardStats({
          activeFormsCount: templates.filter((template) => template.isActive).length,
          formsLoading: false,
          activeEmployeesCount: employees.filter((employee) => employee.status === "active").length,
          totalEmployeesCount: employees.length,
          employeesLoading: false,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
        setDashboardStats((prev) => ({
          ...prev,
          formsLoading: false,
          employeesLoading: false,
        }));
      }
    };

    fetchStats();
  }, []);

  const accountModules = useMemo(
    () => [
      {
        id: "CONTRACTS_QIWA",
        title: "رواتب موظفي الأوتسورس",
        description: "متابعة الرواتب والتكاليف التشغيلية",
        icon: Receipt,
        tone: "teal",
        badge: "رواتب",
        stat: "رواتب وتكاليف الموارد",
      },
      {
        id: "HR_PAYROLL",
        title: "الخزنة الرئيسية",
        description: "النقدية والحركة المالية اليومية",
        icon: Banknote,
        tone: "gold",
        badge: "خزنة",
        stat: "النقدية والحركة المالية",
      },
    ],
    []
  );

  const statCards = useMemo(
    () => [
      {
        label: "الأنظمة المالية",
        value: accountModules.length,
        icon: Landmark,
        tone: "blue",
        trendLabel: "وحدات مفعّلة داخل مركز الحسابات",
      },
      {
        label: "الموظفون النشطون",
        value: dashboardStats.employeesLoading ? "..." : dashboardStats.activeEmployeesCount,
        icon: Wallet,
        tone: "teal",
        trendLabel: "لربط الحسابات بالرواتب",
      },
      {
        label: "إجمالي الموظفين",
        value: dashboardStats.employeesLoading ? "..." : dashboardStats.totalEmployeesCount,
        icon: Banknote,
        tone: "gold",
        trendLabel: "قاعدة الموارد المرتبطة مالياً",
      },
      {
        label: "النماذج النشطة",
        value: dashboardStats.formsLoading ? "..." : dashboardStats.activeFormsCount,
        icon: FileSpreadsheet,
        tone: "blue",
        trendLabel: "نماذج قابلة للاستخدام الداخلي",
      },
    ],
    [accountModules.length, dashboardStats]
  );

  return (
    <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-accounts-compact" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          eyebrow="إدارة مالية موحدة"
          title="مركز الحسابات"
          subtitle="إدارة الخزنة، رواتب المتعاونين، الحركات المالية والتقارير ضمن واجهة مختصرة ومناسبة لشاشات العمل."
          screenCode="ACC-155"
          icon={Landmark}
          actions={
            <>
              <AccessControl
                code="PAGES_ACCOUNTSCENTER_ACCOUNTSDASHBOARD_ACTION"
                permissionNumber={155}
                name="رواتب الأوتسورس"
                moduleName="شاشة AccountsDashboard"
                tabName="شاشة AccountsDashboard"
                type="action"
                rangeStart={155}
                rangeEnd={158}
              >
                <WmsActionButton icon={Receipt} variant="primary" size="sm" onClick={() => onNavigate?.("CONTRACTS_QIWA")}>
                  رواتب الأوتسورس
                </WmsActionButton>
              </AccessControl>

              <AccessControl
                code="PAGES_ACCOUNTSCENTER_ACCOUNTSDASHBOARD_ACTION"
                permissionNumber={156}
                name="حركة الخزنة"
                moduleName="شاشة AccountsDashboard"
                tabName="شاشة AccountsDashboard"
                type="action"
                rangeStart={155}
                rangeEnd={158}
              >
                <WmsActionButton icon={Wallet} variant="light" size="sm" onClick={() => onNavigate?.("HR_PAYROLL")}>
                  حركة الخزنة
                </WmsActionButton>
              </AccessControl>

              <AccessControl
                code="PAGES_ACCOUNTSCENTER_ACCOUNTSDASHBOARD_ACTION"
                permissionNumber={157}
                name="التقارير المالية"
                moduleName="شاشة AccountsDashboard"
                tabName="شاشة AccountsDashboard"
                type="action"
                rangeStart={155}
                rangeEnd={158}
              >
                <WmsActionButton icon={FileSpreadsheet} variant="gold" size="sm">
                  التقارير المالية
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4 accounts-center-stats-grid">
          {statCards.map((stat) => (
            <WmsStatCard key={stat.label} {...stat} />
          ))}
        </div>

        <WmsSection
          title="الأنظمة المالية"
          subtitle="اختر النظام المطلوب لإدارة الحسابات والرواتب والخزنة."
          icon={Wallet}
          tone="teal"
          actions={<WmsBadge tone="gold">{accountModules.length} وحدة</WmsBadge>}
        >
          <div className="wms-ds-grid wms-ds-grid--2 accounts-center-modules-grid">
            {accountModules.map((module) => (
              <AccessControl
                key={module.id}
                code="PAGES_ACCOUNTSCENTER_ACCOUNTSDASHBOARD_ACTION"
                permissionNumber={158}
                name="عنصر إجراء رقم 158"
                moduleName="شاشة AccountsDashboard"
                tabName="شاشة AccountsDashboard"
                type="action"
                rangeStart={155}
                rangeEnd={158}
              >
                <WmsCard
                  title={module.title}
                  subtitle={module.description}
                  icon={module.icon}
                  badge={module.badge}
                  tone={module.tone}
                  className="wms-accounts-module-card"
                  onClick={() => onNavigate?.(module.id)}
                >
                  <div className="wms-accounts-module-footer">
                    <span>{module.stat}</span>
                    <ArrowLeft className="h-4 w-4" />
                  </div>
                </WmsCard>
              </AccessControl>
            ))}
          </div>
        </WmsSection>

        <WmsCard className="wms-accounts-note" tone="gold">
          <div className="flex items-center gap-3 text-right">
            <div className="wms-ds-card__icon shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h4 className="font-black text-[#123f59]">مركز مالي آمن ومتكامل</h4>
              <p className="mt-1 text-xs font-bold leading-relaxed text-slate-500">
                جميع العمليات المالية والرواتب تتم إدارتها ومراجعتها بشكل آمن مع الحفاظ على وضوح الصلاحيات ومسارات العمل.
              </p>
            </div>
          </div>
        </WmsCard>
      </div>
    </WmsPage>
  );
}
