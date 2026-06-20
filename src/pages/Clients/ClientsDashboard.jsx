import React from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "../../api/axios";
import {
  Archive,
  ArrowLeft,
  BarChart3,
  BookUser,
  FileCheck,
  FileText,
  Grid3x3,
  History,
  Loader2,
  Lock,
  MapPin,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  Star,
  UserPlus,
  Users,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";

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

const CLIENT_TOOLS = [
  {
    id: "A01",
    title: "إنشاء عميل",
    icon: UserPlus,
    badge: null,
    code: "CLIENT_TOOL_CREATE",
    permName: "أداة إنشاء عميل",
  },
  {
    id: "B01",
    title: "دليل العملاء",
    icon: BookUser,
    badge: null,
    target: "300-MAIN",
    code: "CLIENT_TOOL_DIRECTORY",
    permName: "أداة دليل العملاء",
  },
  {
    id: "C01",
    title: "تقييمات وتصنيفات",
    icon: Star,
    badge: null,
    target: "CLIENTS_RATINGS",
    code: "CLIENT_TOOL_RATINGS",
    permName: "أداة تقييم وتصنيف العملاء",
  },
  {
    id: "D01",
    title: "وثائق العملاء",
    icon: FileCheck,
    badge: null,
    target: "CLIENTS_DOCS",
    code: "CLIENT_TOOL_DOCS",
    permName: "أداة إدارة وثائق العملاء",
  },
  {
    id: "E01",
    title: "العنوان الوطني",
    icon: MapPin,
    badge: null,
    code: "CLIENT_TOOL_ADDRESS",
    permName: "أداة العناوين الوطنية",
  },
  {
    id: "F01",
    title: "الزكاة والضريبة",
    icon: Receipt,
    badge: null,
    code: "CLIENT_TOOL_TAX",
    permName: "أداة بيانات الزكاة والضريبة",
  },
  {
    id: "G01",
    title: "وكلاء ومفوضون",
    icon: UsersRound,
    badge: null,
    code: "CLIENT_TOOL_AGENTS",
    permName: "أداة الوكلاء والمفوضين",
  },
  {
    id: "H01",
    title: "ملخص التعاملات",
    icon: FileText,
    badge: null,
    code: "CLIENT_TOOL_TRANSACTIONS",
    permName: "أداة ملخص تعاملات العميل",
  },
  {
    id: "I01",
    title: "تحليلات العملاء",
    icon: BarChart3,
    badge: null,
    code: "CLIENT_TOOL_ANALYTICS",
    permName: "أداة تحليلات العملاء",
  },
  {
    id: "J01",
    title: "تصنيف العملاء",
    icon: Grid3x3,
    badge: null,
    code: "CLIENT_TOOL_SEGMENTS",
    permName: "أداة تصنيف شرائح العملاء",
  },
  {
    id: "K01",
    title: "سجل التدقيق",
    icon: History,
    badge: null,
    code: "CLIENT_TOOL_AUDIT",
    permName: "أداة سجل تدقيق حركات العملاء",
  },
  {
    id: "L01",
    title: "سلة مؤقتة",
    icon: Archive,
    badge: null,
    code: "CLIENT_TOOL_ARCHIVE",
    permName: "أداة سلة المحذوفات المؤقتة",
  },
];

const toolTones = ["blue", "teal", "gold", "blue", "teal", "gold"];

const ClientsDashboard = ({ onNavigate }) => {
  const {
    data: statsData,
    isLoading,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["clients-stats"],
    queryFn: async () => {
      const response = await axios.get("/clients/stats");
      return response.data.data;
    },
    refetchInterval: 60000,
  });

  const stats = statsData || {
    totalClients: 0,
    defaulters: 0,
    missingDocs: 0,
  };

  const toolsWithStats = CLIENT_TOOLS.map((tool) => {
    if (tool.id === "B01") return { ...tool, badge: stats.totalClients };
    if (tool.id === "D01") return { ...tool, badge: stats.missingDocs > 0 ? stats.missingDocs : null };
    return tool;
  });

  const handleToolClick = (tool) => {
    if (!onNavigate) return;

    if (tool.id === "A01") {
      onNavigate("NEW_CLIENT_TAB");
      return;
    }

    if (tool.id === "B01") {
      onNavigate("300-MAIN");
      return;
    }

    if (tool.target) {
      onNavigate(tool.target);
      return;
    }

    toast.info("قريباً - جاري العمل على هذه الشاشة", {
      position: "top-center",
    });
  };

  const renderStatValue = (value) => {
    if (!isLoading) return value ?? 0;
    return <Loader2 className="h-5 w-5 animate-spin text-[#0e7490]" />;
  };

  return (
    <WmsPage className="wms-clients-compact">
      <div className="wms-ds-stack wms-ds-page__inner">
        <WmsPageHero
          eyebrow="مركز العملاء"
          title="ملفات العملاء"
          subtitle="صفحة موحدة لإدارة العملاء، الوثائق، التصنيفات، الملخصات والتحليلات بنفس هوية صفحة الدخول وبنفس نظام البطاقات المعتمد."
          icon={Users}
          screenCode="CLT"
          actions={
            <>
              <AccessControl
                code="PAGES_CLIENTS_CLIENTSDASHBOARD_ACTION"
                permissionNumber={355}
                name="بحث داخل ملفات العملاء"
                moduleName="العملاء"
                tabName="العملاء"
                type="action"
                rangeStart={355}
                rangeEnd={356}
              >
                <WmsActionButton icon={Search} variant="light" onClick={() => onNavigate?.("300-MAIN")}>
                  بحث العملاء
                </WmsActionButton>
              </AccessControl>

              <AccessControl
                code="PAGES_CLIENTS_CLIENTSDASHBOARD_ACTION"
                permissionNumber={356}
                name="تحديث"
                moduleName="العملاء"
                tabName="العملاء"
                type="action"
                rangeStart={355}
                rangeEnd={356}
              >
                <WmsActionButton icon={RefreshCw} variant="gold" loading={isFetching} onClick={() => refetch()}>
                  تحديث
                </WmsActionButton>
              </AccessControl>

              <AccessControl code="CLIENT_DASH_BTN_ADD" name="زر إضافة عميل جديد سريع" moduleName="لوحة تحكم العملاء" tabName="الشريط العلوي">
                <WmsActionButton icon={Plus} variant="primary" onClick={() => onNavigate?.("NEW_CLIENT_TAB")}>
                  عميل جديد
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--3">
          <WmsStatCard label="إجمالي العملاء" value={renderStatValue(stats.totalClients)} icon={Users} tone="blue" trendLabel="قاعدة العملاء الحالية" />

          <AccessControl
            code="CLIENT_DASH_STAT_DEFAULTERS"
            name="إحصائية المتعثرين مالياً"
            moduleName="لوحة تحكم العملاء"
            tabName="المؤشرات"
            fallback={
              <WmsCard tone="gold" className="wms-clients-locked-stat justify-center opacity-75">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-right">
                    <div className="text-xs font-black text-[#60738f]">مؤشر محمي</div>
                    <p className="mt-1 text-[11px] font-bold text-[#8da0bb]">لا تملك صلاحية عرض هذا المؤشر.</p>
                  </div>
                  <div className="grid h-11 w-11 place-items-center rounded-2xl border border-[#e8ddc8] bg-[#fbf8f1] text-[#123f59]">
                    <Lock className="h-5 w-5" />
                  </div>
                </div>
              </WmsCard>
            }
          >
            <WmsStatCard label="متعثرين مالياً" value={renderStatValue(stats.defaulters)} icon={BarChart3} tone="gold" trendLabel="يحتاج متابعة مالية" />
          </AccessControl>

          <WmsStatCard label="وثائق ناقصة" value={renderStatValue(stats.missingDocs)} icon={FileText} tone="teal" trendLabel="ملفات تحتاج استكمال" />
        </div>

        <WmsSection
          title="أدوات إدارة العملاء"
          subtitle="كل أداة تظهر بنفس شكل البطاقات المعتمد، مع الحفاظ على الصلاحيات والتنقلات الموجودة سابقاً."
          icon={Grid3x3}
          tone="teal"
        >
          <div className="wms-ds-grid wms-ds-grid--3 xl:grid-cols-4">
            {toolsWithStats.map((tool, index) => {
              const Icon = tool.icon;
              const tone = toolTones[index % toolTones.length];

              return (
                <AccessControl key={tool.id} code={tool.code} name={tool.permName} moduleName="لوحة تحكم العملاء" tabName="شبكة الأدوات" type="screen">
                  <WmsCard
                    title={tool.title}
                    subtitle={tool.permName || "أداة ضمن مركز ملفات العملاء"}
                    icon={Icon}
                    badge={tool.badge > 0 ? tool.badge : null}
                    tone={tone}
                    onClick={() => handleToolClick(tool)}
                    className="wms-clients-tool-card"
                  >
                    <div className="wms-clients-tool-footer mt-auto flex items-center justify-between gap-3 pt-2">
                      <WmsBadge tone={tone === "gold" ? "gold" : "light"}>{tool.id}</WmsBadge>
                      <div className="inline-flex items-center gap-1 text-[11px] font-black text-[#0e7490]">
                        <span>فتح الأداة</span>
                        <ArrowLeft className="h-4 w-4" />
                      </div>
                    </div>
                  </WmsCard>
                </AccessControl>
              );
            })}
          </div>
        </WmsSection>

      </div>
    </WmsPage>
  );
};

export default ClientsDashboard;
