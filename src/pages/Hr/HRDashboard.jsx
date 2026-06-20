import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  Banknote,
  Bot,
  Calendar,
  CircleX,
  Clock,
  Computer,
  FileText,
  Globe,
  Inbox,
  LayoutDashboard,
  Plus,
  Settings,
  ShieldCheck,
  SquareUserRound,
  Users,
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

export default function HRDashboard({ onNavigate }) {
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

  const HR_MODULES = useMemo(
    () => [
      {
        id: "DASHBOARD",
        title: "لوحة المؤشرات",
        description: "Dashboard",
        icon: LayoutDashboard,
        tone: "blue",
        permissionNumber: 622,
        permissionName: "فتح لوحة المؤشرات",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_DASHBOARD",
      },
      {
        id: "HR_EMPLOYEES",
        title: "إدارة الموظفين",
        description: "ملفات الموظفين والبيانات الأساسية",
        icon: Users,
        tone: "teal",
        badge: dashboardStats.employeesLoading ? "تحميل" : `${dashboardStats.activeEmployeesCount} نشط`,
        permissionNumber: 623,
        permissionName: "فتح إدارة الموظفين",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_HR_EMPLOYEES",
      },
      {
        id: "ATTENDANCE_AI",
        title: "الحضور والانصراف",
        description: "AI Powered",
        icon: Clock,
        tone: "gold",
        badge: "AI",
        permissionNumber: 624,
        permissionName: "فتح الحضور والانصراف",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_ATTENDANCE_AI",
      },
      {
        id: "CONTRACTS_QIWA",
        title: "العقود والاتفاقيات",
        description: "إدارة العقود وربط قوى",
        icon: FileText,
        tone: "blue",
        permissionNumber: 625,
        permissionName: "فتح العقود والاتفاقيات",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_CONTRACTS_QIWA",
      },
      {
        id: "ROLES_PERMISSIONS",
        title: "باني الأدوار والصلاحيات",
        description: "إدارة الصلاحيات حسب الأدوار",
        icon: ShieldCheck,
        tone: "teal",
        permissionNumber: 626,
        permissionName: "فتح باني الأدوار والصلاحيات",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_ROLES_PERMISSIONS",
      },
      {
        id: "ROLES_PERMISSIONSـEMPLOYE",
        title: "الأدوار والصلاحيات للموظف",
        description: "صلاحيات مخصصة لكل موظف",
        icon: ShieldCheck,
        tone: "gold",
        permissionNumber: 627,
        permissionName: "فتح الأدوار والصلاحيات للموظف",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_ROLES_PERMISSIONS_EMPLOYE",
      },
      {
        id: "HR_REQUESTS",
        title: "مركز الطلبات والنماذج",
        description: "طلبات الموظفين وإشعاراتها",
        icon: Inbox,
        tone: "blue",
        badge: "7 إشعار",
        permissionNumber: 628,
        permissionName: "فتح مركز الطلبات والنماذج",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_HR_REQUESTS",
      },
      {
        id: "MY_PORTAL",
        title: "بوابة الموظف",
        description: "My Portal",
        icon: SquareUserRound,
        tone: "teal",
        permissionNumber: 629,
        permissionName: "فتح بوابة الموظف",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_MY_PORTAL",
      },
      {
        id: "HR_PAYROLL",
        title: "الرواتب والمسيرات",
        description: "WPS وحسابات الرواتب",
        icon: Banknote,
        tone: "gold",
        permissionNumber: 630,
        permissionName: "فتح الرواتب والمسيرات",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_HR_PAYROLL",
      },
      {
        id: "LEAVES_ABSENCE",
        title: "سجل الإجازات والغياب",
        description: "متابعة الإجازات والاستئذانات",
        icon: Calendar,
        tone: "blue",
        permissionNumber: 631,
        permissionName: "فتح سجل الإجازات والغياب",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_LEAVES_ABSENCE",
      },
      {
        id: "HR_SETTINGS",
        title: "إعدادات الحالات والبدلات",
        description: "إعدادات الموارد البشرية",
        icon: Settings,
        tone: "teal",
        permissionNumber: 632,
        permissionName: "فتح إعدادات الحالات والبدلات",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_HR_SETTINGS",
      },
      {
        id: "PROF_PLATFORMS",
        title: "المنصات المهنية والهيئات",
        description: "متابعة المنصات والاشتراكات",
        icon: Award,
        tone: "gold",
        permissionNumber: 633,
        permissionName: "فتح المنصات المهنية والهيئات",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_PROF_PLATFORMS",
      },
      {
        id: "RESIDENCY_INSURANCE",
        title: "شؤون المقيمين والتأمين",
        description: "الإقامات والتأمين الطبي",
        icon: Globe,
        tone: "blue",
        permissionNumber: 634,
        permissionName: "فتح شؤون المقيمين والتأمين",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_RESIDENCY_INSURANCE",
      },
      {
        id: "HR_INTERNAL_FORMS",
        title: "النماذج الذكية",
        description: "قوالب داخلية جاهزة للاستخدام",
        icon: FileText,
        tone: "teal",
        badge: dashboardStats.formsLoading ? "تحميل" : `${dashboardStats.activeFormsCount} نموذج`,
        permissionNumber: 635,
        permissionName: "فتح النماذج الذكية",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_HR_INTERNAL_FORMS",
      },
      {
        id: "ASSETS_CUSTODY",
        title: "العهد و الأصول",
        description: "أجهزة وأصول الموظفين",
        icon: Computer,
        tone: "gold",
        permissionNumber: 636,
        permissionName: "فتح العهد والأصول",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_ASSETS_CUSTODY",
      },
      {
        id: "SMART_UPDATE",
        title: "التحديث الذكي",
        description: "أتمتة تحديث بيانات الموارد البشرية",
        icon: Bot,
        tone: "blue",
        badge: "جديد",
        permissionNumber: 637,
        permissionName: "فتح التحديث الذكي",
        permissionCode: "PAGES_HR_HRDASHBOARD_OPEN_SMART_UPDATE",
      },
    ],
    [dashboardStats]
  );

  return (
    <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-hr-compact" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          eyebrow="إدارة داخلية موحدة"
          title="لوحة الموارد البشرية"
          subtitle="إدارة الموظفين، الحضور، الرواتب، الطلبات، الصلاحيات والنماذج الداخلية ضمن واجهة واحدة واضحة ومتناسقة."
          screenCode="HR-88"
          icon={Users}
          actions={
            <>
              <AccessControl
                code="PAGES_HR_HRDASHBOARD_QUICK_NEW_EMPLOYEE"
                permissionNumber={619}
                name="إضافة موظف جديد"
                moduleName="الموارد البشرية"
                tabName="لوحة الموارد البشرية"
                type="action"
                rangeStart={619}
                rangeEnd={637}
              >
                <WmsActionButton icon={Plus} variant="gold" onClick={() => onNavigate?.("HR_EMPLOYEES", { action: "create" })}>
                  موظف جديد
                </WmsActionButton>
              </AccessControl>

              <AccessControl
                code="PAGES_HR_HRDASHBOARD_QUICK_LEAVE_REQUEST"
                permissionNumber={620}
                name="تسجيل إجازة أو إذن"
                moduleName="الموارد البشرية"
                tabName="لوحة الموارد البشرية"
                type="action"
                rangeStart={619}
                rangeEnd={637}
              >
                <WmsActionButton icon={Clock} variant="teal" onClick={() => onNavigate?.("LEAVES_ABSENCE")}>
                  تسجيل إجازة
                </WmsActionButton>
              </AccessControl>

              <AccessControl
                code="PAGES_HR_HRDASHBOARD_QUICK_TERMINATION"
                permissionNumber={621}
                name="إنهاء خدمات موظف"
                moduleName="الموارد البشرية"
                tabName="لوحة الموارد البشرية"
                type="action"
                rangeStart={619}
                rangeEnd={637}
              >
                <WmsActionButton icon={CircleX} variant="light" onClick={() => onNavigate?.("HR_EMPLOYEES", { action: "termination" })}>
                  إنهاء خدمات
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--3">
          <WmsStatCard
            label="الموظفون النشطون"
            value={dashboardStats.employeesLoading ? "..." : dashboardStats.activeEmployeesCount}
            icon={Users}
            tone="teal"
            trendLabel="مؤشر مباشر من قاعدة البيانات"
          />
          <WmsStatCard
            label="إجمالي الموظفين"
            value={dashboardStats.employeesLoading ? "..." : dashboardStats.totalEmployeesCount}
            icon={SquareUserRound}
            tone="blue"
            trendLabel="يشمل جميع الحالات المسجلة"
          />
          <WmsStatCard
            label="النماذج النشطة"
            value={dashboardStats.formsLoading ? "..." : dashboardStats.activeFormsCount}
            icon={FileText}
            tone="gold"
            trendLabel="قوالب جاهزة للاستخدام الداخلي"
          />
        </div>

        <WmsSection
          title="أنظمة الموارد البشرية"
          subtitle="كل بطاقة تفتح القسم الخاص بها مع الحفاظ على نفس الهوية البصرية والوضوح في القراءة."
          icon={LayoutDashboard}
          tone="teal"
          actions={<WmsBadge tone="gold">{HR_MODULES.length} وحدة</WmsBadge>}
        >
          <div className="wms-ds-grid wms-ds-grid--4">
            {HR_MODULES.map((module) => (
              <AccessControl
                key={module.id}
                code={module.permissionCode}
                permissionNumber={module.permissionNumber}
                name={module.permissionName}
                moduleName="الموارد البشرية"
                tabName="لوحة الموارد البشرية"
                type="screen"
                rangeStart={619}
                rangeEnd={637}
              >
                <WmsCard
                  title={module.title}
                  subtitle={module.description}
                  icon={module.icon}
                  badge={module.badge}
                  tone={module.tone}
                  onClick={() => onNavigate?.(module.id)}
                  className="wms-hr-module-card min-h-[132px] justify-between"
                >
                  <div className="wms-hr-module-footer mt-auto flex items-center justify-between gap-3 border-t border-[#e8ddc8]/70 pt-3">
                    <span className="text-[10.5px] font-black text-[#60738f]">فتح القسم وإدارة وظائفه</span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e8ddc8] bg-[#eef7f6] text-[#123f59]">
                      <LayoutDashboard className="h-3.5 w-3.5" />
                    </span>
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
