import React, { useMemo } from "react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  BarChart3,
  Brain,
  Building,
  CheckCircle2,
  ChevronLeft,
  FileSearch,
  FileText,
  FolderOpen,
  Grid3x3,
  History,
  Loader2,
  MapPin,
  Plus,
  Shield,
  User,
  Users,
} from "lucide-react";
import { getDeeds } from "../../api/propertyApi";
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

const getSafeClientName = (client) => {
  if (!client) return "غير محدد";
  const name = client.name;
  if (!name) return "غير محدد";
  if (typeof name === "string") return name;
  if (name.ar) return name.ar;
  if (typeof name === "object") {
    return [name.firstName, name.fatherName, name.grandFatherName, name.familyName]
      .filter(Boolean)
      .join(" ");
  }
  return "اسم غير معروف";
};

const getStatusMeta = (status) => {
  const st = status?.toLowerCase() || "";
  if (st === "active" || st === "مؤكد" || st === "معتمد") {
    return { tone: "green", label: "مؤكد" };
  }
  if (st === "pending" || st === "قيد المراجعة") {
    return { tone: "gold", label: "قيد المراجعة" };
  }
  if (st === "disputed" || st === "متنازع") {
    return { tone: "rose", label: "متنازع" };
  }
  return { tone: "light", label: status || "غير محدد" };
};

const formatPropertyDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return format(date, "dd MMM yyyy", { locale: ar });
};

const PropertiesDashboardTab = ({ onNavigate, onOpenDetails }) => {
  const {
    data: response,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["properties"],
    queryFn: () => getDeeds(),
  });

  const properties = response?.data || [];

  const stats = useMemo(() => {
    let confirmed = 0;
    let pending = 0;
    let disputed = 0;
    let totalDocs = 0;
    let totalOwners = 0;
    const types = {
      land: 0,
      residential: 0,
      commercial: 0,
      agricultural: 0,
      industrial: 0,
      mixed: 0,
    };

    properties.forEach((property) => {
      const st = property.status?.toLowerCase() || "";
      if (st === "active" || st === "مؤكد") confirmed += 1;
      else if (st === "pending" || st === "قيد المراجعة") pending += 1;
      else if (st === "disputed" || st === "متنازع") disputed += 1;

      totalDocs += property.documents?.length || 0;
      totalOwners += property.owners?.length || 0;

      const propertyType = property.plots?.[0]?.propertyType || "أرض";
      if (propertyType.includes("سكني")) types.residential += 1;
      else if (propertyType.includes("تجاري")) types.commercial += 1;
      else if (propertyType.includes("زراعي")) types.agricultural += 1;
      else if (propertyType.includes("صناعي")) types.industrial += 1;
      else if (propertyType.includes("مختلط")) types.mixed += 1;
      else types.land += 1;
    });

    return { confirmed, pending, disputed, totalDocs, totalOwners, types };
  }, [properties]);

  const recentProperties = useMemo(() => {
    return [...properties]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
  }, [properties]);

  const statCards = useMemo(
    () => [
      {
        label: "إجمالي الملكيات",
        value: properties.length,
        icon: Building,
        tone: "blue",
        trendLabel: "كل ملفات الملكية المسجلة",
      },
      {
        label: "ملفات مؤكدة",
        value: stats.confirmed,
        icon: CheckCircle2,
        tone: "green",
        trendLabel: "صكوك معتمدة وقابلة للمتابعة",
      },
      {
        label: "قيد المراجعة",
        value: stats.pending,
        icon: Loader2,
        tone: "gold",
        trendLabel: "تحتاج إلى استكمال أو تحقق",
      },
      {
        label: "متنازع عليها",
        value: stats.disputed,
        icon: AlertTriangle,
        tone: "rose",
        trendLabel: "ملفات تحتاج عناية خاصة",
      },
      {
        label: "الوثائق",
        value: stats.totalDocs,
        icon: FileText,
        tone: "teal",
        trendLabel: "مرفقات مرتبطة بالملكيات",
      },
      {
        label: "المُلّاك",
        value: stats.totalOwners,
        icon: Users,
        tone: "purple",
        trendLabel: "أطراف ومالكون مرتبطون",
      },
    ],
    [properties.length, stats]
  );

  const quickAccessItems = useMemo(
    () => [
      { id: "log", title: "سجل الصكوك", description: "القائمة المعتمدة والمؤرشفة", icon: FolderOpen, tone: "blue" },
      { id: "new", title: "ملكية جديدة", description: "إضافة صك وربطه بالعميل", icon: Plus, tone: "green" },
      { id: "verify", title: "مراجعة", description: "تدقيق البيانات والوثائق", icon: Shield, tone: "gold" },
      { id: "ai", title: "AI محلل", description: "مساعدة ذكية في قراءة الملفات", icon: Brain, tone: "purple" },
      { id: "search", title: "بحث", description: "بحث سريع داخل الملكيات", icon: FileSearch, tone: "rose" },
    ],
    []
  );

  const propertyTypes = useMemo(
    () => [
      { label: "أرض", count: stats.types.land },
      { label: "سكني", count: stats.types.residential },
      { label: "تجاري", count: stats.types.commercial },
      { label: "زراعي", count: stats.types.agricultural },
    ],
    [stats.types]
  );

  const handleNavigate = (targetId) => {
    onNavigate?.(targetId);
  };

  if (isLoading) {
    return (
      <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-property-compact" dir="rtl">
        <div className="wms-ds-stack">
          <WmsCard className="wms-property-state-card" tone="teal">
            <Loader2 className="h-8 w-8 animate-spin text-[#0e7490]" />
            <h3 className="text-sm font-black text-[#123f59]">جاري إعداد لوحة الملكيات...</h3>
            <p className="text-xs font-bold text-slate-500">يتم تحميل الصكوك والوثائق المرتبطة بها.</p>
          </WmsCard>
        </div>
      </WmsPage>
    );
  }

  if (isError) {
    return (
      <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-property-compact" dir="rtl">
        <div className="wms-ds-stack">
          <WmsCard className="wms-property-state-card" tone="rose">
            <AlertTriangle className="h-8 w-8 text-rose-600" />
            <h3 className="text-sm font-black text-[#123f59]">تعذر تحميل إحصائيات الملكيات</h3>
            <p className="text-xs font-bold text-slate-500">يرجى إعادة المحاولة أو التحقق من الاتصال بالخادم.</p>
          </WmsCard>
        </div>
      </WmsPage>
    );
  }

  return (
    <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-property-compact" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          eyebrow="ملفات الملكية والصكوك"
          title="لوحة الملكيات والصكوك"
          subtitle="متابعة الصكوك، العقارات، الوثائق، الملاك، والحالات القانونية ضمن واجهة موحدة وواضحة."
          screenCode="PROP-310"
          icon={Building}
          actions={
            <>
              <AccessControl
                code="PAGES_PROPERTY_PROPERTIESDASHBOARDTAB_ACTION"
                permissionNumber={839}
                name="فتح سجل الصكوك"
                moduleName="لوحة الملكيات"
                tabName="PropertiesDashboard"
                type="action"
                rangeStart={839}
                rangeEnd={842}
              >
                <WmsActionButton icon={FolderOpen} variant="light" onClick={() => handleNavigate("log")}>
                  سجل الصكوك
                </WmsActionButton>
              </AccessControl>
              <AccessControl
                code="PAGES_PROPERTY_PROPERTIESDASHBOARDTAB_ACTION"
                permissionNumber={840}
                name="إنشاء ملكية جديدة"
                moduleName="لوحة الملكيات"
                tabName="PropertiesDashboard"
                type="action"
                rangeStart={839}
                rangeEnd={842}
              >
                <WmsActionButton icon={Plus} variant="primary" onClick={() => handleNavigate("new")}>
                  ملكية جديدة
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <div className="wms-property-stats-grid">
          {statCards.map((stat) => (
            <AccessControl
              key={stat.label}
              code="PAGES_PROPERTY_PROPERTIESDASHBOARDTAB_ACTION"
              permissionNumber={839}
              name="بطاقة مؤشر الملكيات"
              moduleName="لوحة الملكيات"
              tabName="PropertiesDashboard"
              type="action"
              rangeStart={839}
              rangeEnd={842}
            >
              <button type="button" className="wms-property-stat-button" onClick={() => handleNavigate("log")}>
                <WmsStatCard {...stat} />
              </button>
            </AccessControl>
          ))}
        </div>

        <WmsSection
          title="الوصول السريع"
          subtitle="اختصارات تشغيلية للوصول إلى السجل، إنشاء ملكية، المراجعة والبحث."
          icon={Grid3x3}
          tone="teal"
          actions={<WmsBadge tone="gold">{quickAccessItems.length} مسارات</WmsBadge>}
        >
          <div className="wms-property-quick-grid">
            {quickAccessItems.map((item, index) => (
              <AccessControl
                key={item.id}
                code="PAGES_PROPERTY_PROPERTIESDASHBOARDTAB_ACTION"
                permissionNumber={840}
                name="عنصر وصول سريع"
                moduleName="لوحة الملكيات"
                tabName="PropertiesDashboard"
                type="action"
                rangeStart={839}
                rangeEnd={842}
              >
                <WmsCard
                  title={item.title}
                  subtitle={item.description}
                  icon={item.icon}
                  tone={item.tone}
                  className="wms-property-quick-card"
                  onClick={() => handleNavigate(item.id)}
                >
                  <div className="wms-property-card-footer">
                    <span>مسار رقم {index + 1}</span>
                    <ChevronLeft className="h-4 w-4" />
                  </div>
                </WmsCard>
              </AccessControl>
            ))}
          </div>
        </WmsSection>

        <div className="wms-property-main-grid">
          <WmsSection
            title="توزيع العقارات"
            subtitle="تصنيف مختصر حسب نوع العقار المسجل."
            icon={BarChart3}
            tone="gold"
          >
            <div className="wms-property-type-grid">
              {propertyTypes.map((type) => (
                <div key={type.label} className="wms-property-type-item">
                  <span className="wms-property-type-value">{type.count}</span>
                  <span className="wms-property-type-label">{type.label}</span>
                </div>
              ))}
            </div>
            <div className="wms-property-safe-note">
              <Shield className="h-5 w-5" />
              <div>
                <strong>أرشفة آمنة</strong>
                <p>جميع الوثائق والملكيات محفوظة ضمن صلاحيات وصول واضحة ومقيدة.</p>
              </div>
            </div>
          </WmsSection>

          <WmsSection
            title="أحدث الملفات المضافة"
            subtitle="آخر الملكيات التي تم تسجيلها أو تحديثها داخل النظام."
            icon={History}
            tone="blue"
            actions={
              <AccessControl
                code="PAGES_PROPERTY_PROPERTIESDASHBOARDTAB_ACTION"
                permissionNumber={841}
                name="عرض السجل كاملاً"
                moduleName="لوحة الملكيات"
                tabName="PropertiesDashboard"
                type="action"
                rangeStart={839}
                rangeEnd={842}
              >
                <WmsActionButton icon={FolderOpen} variant="light" size="sm" onClick={() => handleNavigate("log")}>
                  عرض السجل كاملاً
                </WmsActionButton>
              </AccessControl>
            }
          >
            <div className="wms-property-recent-list">
              {recentProperties.length > 0 ? (
                recentProperties.map((property) => {
                  const clientName = getSafeClientName(property.client);
                  const statusMeta = getStatusMeta(property.status);
                  return (
                    <AccessControl
                      key={property.id}
                      code="PAGES_PROPERTY_PROPERTIESDASHBOARDTAB_ACTION"
                      permissionNumber={842}
                      name="فتح ملف ملكية"
                      moduleName="لوحة الملكيات"
                      tabName="PropertiesDashboard"
                      type="action"
                      rangeStart={839}
                      rangeEnd={842}
                    >
                      <button
                        type="button"
                        className="wms-property-recent-item"
                        onClick={() => onOpenDetails?.(property.id, property.code)}
                      >
                        <div className="wms-property-recent-icon">
                          <Building className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1 text-right">
                          <div className="wms-property-recent-title-row">
                            <span className="wms-property-recent-code">{property.code || "—"}</span>
                            <strong>
                              {property.plots?.[0]?.propertyType || "أرض"}
                              {property.district ? ` - ${property.district}` : ""}
                            </strong>
                          </div>
                          <div className="wms-property-recent-meta">
                            <span>
                              <MapPin className="h-3 w-3" />
                              {property.city || "---"} - {property.district || "---"}
                            </span>
                            <span>
                              <User className="h-3 w-3" />
                              {clientName}
                            </span>
                          </div>
                        </div>
                        <div className="wms-property-recent-status">
                          <WmsBadge tone={statusMeta.tone}>{statusMeta.label}</WmsBadge>
                          <span>{formatPropertyDate(property.createdAt)}</span>
                        </div>
                      </button>
                    </AccessControl>
                  );
                })
              ) : (
                <div className="wms-property-empty-state">
                  <Building className="h-8 w-8" />
                  <strong>لا توجد ملكيات مضافة حتى الآن.</strong>
                  <span>ابدأ بإضافة ملكية جديدة أو افتح سجل الصكوك للمراجعة.</span>
                </div>
              )}
            </div>
          </WmsSection>
        </div>
      </div>
    </WmsPage>
  );
};

export default PropertiesDashboardTab;
