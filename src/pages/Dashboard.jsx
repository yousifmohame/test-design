import React, { useMemo, useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  AlertCircle,
  Bell,
  Building,
  CheckCircle2,
  ExternalLink,
  FileSignature,
  FileText,
  Layers,
  Link2,
  Loader2,
  Lock,
  MapPin,
  Pin,
  RefreshCw,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import api from "../api/axios";
import AccessControl from "../components/AccessControl";
import { useAuth } from "../context/AuthContext";
import { useAppStore } from "../stores/useAppStore";
import {
  WmsActionButton,
  WmsBadge,
  WmsCard,
  WmsModal,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
  WmsTable,
} from "../components/design";

const cn = (...classes) => classes.filter(Boolean).join(" ");

const EmptyState = ({ icon: Icon, title, description, className = "" }) => (
  <div className={`flex min-h-[180px] items-center justify-center rounded-[18px] border border-dashed border-[#d8b46a]/45 bg-[#fbf8f1]/70 p-5 text-center ${className}`.trim()}>
    <div>
      <Icon className="mx-auto mb-2 h-9 w-9 text-[#8da0bb]" />
      <p className="text-sm font-black text-[#123f59]">{title}</p>
      {description ? <p className="mt-1 text-[11px] font-bold leading-relaxed text-[#60738f]">{description}</p> : null}
    </div>
  </div>
);

const LoadingState = () => (
  <WmsPage>
    <div className="flex min-h-[60vh] items-center justify-center p-4 text-center">
      <div className="rounded-[22px] border border-[#e8ddc8] bg-white px-9 py-8 shadow-[0_18px_45px_rgba(18,63,89,0.10)]">
        <Loader2 className="mx-auto mb-4 h-11 w-11 animate-spin text-[#0e7490]" />
        <h2 className="text-lg font-black text-[#123f59]">جاري تحميل لوحة القيادة...</h2>
        <p className="mt-1 text-xs font-bold text-[#60738f]">يتم جلب المؤشرات والعمليات الحديثة.</p>
      </div>
    </div>
  </WmsPage>
);

const normalizeText = (value) => String(value || "").trim().replace(/\s+/g, " ").toLowerCase();

const flattenSidebarItems = (input) => {
  const result = [];
  const visited = new Set();

  const visit = (node) => {
    if (!node || typeof node !== "object" || visited.has(node)) return;
    visited.add(node);

    if (node.id || node.code || node.label || node.title || node.name) {
      result.push(node);
    }

    [node.items, node.children, node.screens, node.subItems, node.menuItems, node.routes].forEach((group) => {
      if (Array.isArray(group)) group.forEach(visit);
    });
  };

  if (Array.isArray(input)) {
    input.forEach(visit);
  } else if (input && typeof input === "object") {
    [input.categories, input.items, input.screens, input.menuItems, input.routes]
      .filter(Array.isArray)
      .forEach((group) => group.forEach(visit));
    visit(input);
  }

  return result;
};

const QuickActionButton = ({ title, icon: Icon, tone = "teal", onClick }) => (
  <AccessControl
    code="PAGES_DASHBOARD_ACTION"
    permissionNumber={486}
    name="إجراء سريع"
    moduleName="لوحة التحكم"
    tabName="لوحة التحكم"
    type="action"
    rangeStart={486}
    rangeEnd={491}
  >
    <WmsCard title={title} icon={Icon} tone={tone} onClick={onClick} className="min-h-[72px] justify-center" />
  </AccessControl>
);

const Dashboard = () => {
  const { user } = useAuth();
  const { openScreen, sidebarConfig } = useAppStore();
  const [greeting, setGreeting] = useState("");
  const [showQuickLinks, setShowQuickLinks] = useState(false);
  const [quickLinksSearch, setQuickLinksSearch] = useState("");

  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? "صباح الخير" : "مساء الخير");
  }, []);

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const res = await api.get("/dashboard/stats");
      return res.data.data;
    },
    staleTime: 60_000,
  });

  const { data: quickLinks = [], isLoading: isLoadingLinks } = useQuery({
    queryKey: ["quick-links-dashboard"],
    queryFn: async () => (await api.get("/quick-links")).data.data,
    enabled: showQuickLinks,
    staleTime: 60_000,
  });

  const incrementUsageMutation = useMutation({
    mutationFn: async (id) => api.post(`/quick-links/${id}/increment`),
  });

  const stats = data?.kpis || {};
  const chartData = Array.isArray(data?.chartData) ? data.chartData : [];
  const statusData = Array.isArray(data?.statusData) ? data.statusData : [];
  const recentTransactions = Array.isArray(data?.recentTransactions) ? data.recentTransactions : [];
  const upcomingTasks = Array.isArray(data?.upcomingTasks) ? data.upcomingTasks : [];
  const sidebarItems = useMemo(() => flattenSidebarItems(sidebarConfig), [sidebarConfig]);

  const filteredQuickLinks = useMemo(() => {
    const query = quickLinksSearch.trim().toLowerCase();
    return [...quickLinks]
      .sort((a, b) => Number(b.isPinned) - Number(a.isPinned))
      .filter((link) => {
        if (!query) return true;
        return [link.title, link.url, link.category?.name]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      });
  }, [quickLinks, quickLinksSearch]);

  const resolveScreenTarget = (candidates = [], fallbackTitle = "") => {
    const list = Array.isArray(candidates) ? candidates : [candidates];
    const wanted = list.map(normalizeText).filter(Boolean);

    const exactMatch = sidebarItems.find((item) => {
      const fields = [item.id, item.code, item.permissionCode, item.label, item.title, item.name, item.route, item.path].map(normalizeText);
      return wanted.some((candidate) => fields.includes(candidate));
    });

    if (exactMatch) return exactMatch;

    const fuzzyMatch = sidebarItems.find((item) => {
      const fields = [item.label, item.title, item.name, item.categoryTitle, item.description].map(normalizeText);
      return wanted.some((candidate) => fields.some((field) => field && (field.includes(candidate) || candidate.includes(field))));
    });

    if (fuzzyMatch) return fuzzyMatch;

    return { id: list[0], label: fallbackTitle || list[0] };
  };

  const handleNavigate = (candidates, fallbackTitle) => {
    if (typeof openScreen !== "function") {
      toast.error("حدث خطأ في نظام التابات");
      return;
    }

    const target = resolveScreenTarget(candidates, fallbackTitle);
    if (!target?.id) {
      toast.error("تعذر فتح الشاشة المطلوبة");
      return;
    }

    openScreen(target.id, target.label || target.title || fallbackTitle || target.id);
  };

  const normalizeUrl = (url) => {
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;
    return `https://${url}`;
  };

  const handleOpenLink = (link) => {
    const url = normalizeUrl(link?.url);
    if (!url) {
      toast.error("الرابط غير صالح");
      return;
    }
    if (link?.id) incrementUsageMutation.mutate(link.id);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (isLoading) return <LoadingState />;

  const transactionColumns = [
    {
      header: "المعاملة",
      key: "type",
      render: (tx) => (
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#eef7f6] text-[#0e7490]">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-black text-[#123f59]">{tx.type}</p>
            <p className="mt-0.5 text-[10px] font-mono text-[#8da0bb]">{tx.id}</p>
          </div>
        </div>
      ),
    },
    { header: "العميل", key: "clientName" },
    { header: "التاريخ", key: "date" },
    {
      header: "الحالة",
      key: "status",
      render: (tx) => {
        const tone = tx.status === "مكتملة" ? "green" : tx.status === "قيد التنفيذ" || tx.status === "مفتوحة" ? "teal" : "gold";
        return <WmsBadge tone={tone}>{tx.status}</WmsBadge>;
      },
    },
  ];

  const pieColors = ["#0e7490", "#123f59", "#e2bf74", "#c5983c"];

  return (
    <WmsPage className="wms-dashboard-compact">
      <div className="wms-ds-stack wms-ds-page__inner">
        <WmsPageHero
          eyebrow="النظرة العامة"
          title={`${greeting}، ${user?.name || "المدير العام"} 👋`}
          subtitle="ملخص واضح وموحد للنشاطات والعمليات داخل المكتب الهندسي. هذه الصفحة هي النموذج المرجعي لباقي الشاشات الداخلية."
          icon={Activity}
          screenCode="DASH"
          actions={
            <>
              <div className="relative min-w-[220px] flex-1 sm:w-72">
                <Search className="absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8da0bb]" />
                <input
                  type="text"
                  placeholder="بحث في النظام..."
                  onKeyDown={(event) => {
                    if (event.key === "Enter") toast.info("البحث العام غير مفعّل بعد، استعمل بحث كل شاشة حالياً.");
                  }}
                  className="h-9 w-full rounded-xl border border-[#e8ddc8] bg-white pr-8 pl-3 text-[11px] font-bold text-[#123f59] outline-none transition focus:border-[#e2bf74] focus:ring-2 focus:ring-[#e2bf74]/25"
                />
              </div>

              <AccessControl
                code="PAGES_DASHBOARD_ACTION"
                permissionNumber={487}
                name="تحديث"
                moduleName="لوحة التحكم"
                tabName="لوحة التحكم"
                type="action"
                rangeStart={486}
                rangeEnd={491}
              >
                <WmsActionButton icon={RefreshCw} variant="gold" loading={isFetching} onClick={() => refetch()}>
                  تحديث
                </WmsActionButton>
              </AccessControl>

              <AccessControl
                code="PAGES_DASHBOARD_ACTION"
                permissionNumber={488}
                name="الإشعارات"
                moduleName="لوحة التحكم"
                tabName="لوحة التحكم"
                type="action"
                rangeStart={486}
                rangeEnd={491}
              >
                <WmsActionButton icon={Bell} variant="light" onClick={() => toast.info("لا توجد إشعارات جديدة حالياً")}>
                  إشعارات
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        {isError ? (
          <div className="rounded-[18px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
            تعذر تحميل بعض بيانات لوحة القيادة. يمكنك الضغط على زر التحديث لإعادة المحاولة.
          </div>
        ) : null}

        <WmsSection
          title="الإجراءات السريعة"
          subtitle="وصول مباشر للعمليات الأكثر استعمالاً، بنفس نمط البطاقات المعتمد لباقي الصفحات."
          icon={Activity}
          tone="gold"
        >
          <div className="wms-ds-grid wms-ds-grid--3 xl:grid-cols-6">
            <QuickActionButton title="إنشاء ملف عميل" icon={UserPlus} tone="blue" onClick={() => handleNavigate(["العملاء", "إدارة العملاء", "سجل العملاء", "300", "010"], "العملاء")} />
            <QuickActionButton title="إنشاء ملف ملكية" icon={Building} tone="green" onClick={() => handleNavigate(["الملكيات", "الصكوك", "ملفات الملكيات", "الملكيات والصكوك", "310"], "الملكيات والصكوك")} />
            <QuickActionButton title="معاملة جديدة" icon={FileSignature} tone="purple" onClick={() => handleNavigate(["المعاملات", "سجل المعاملات", "055"], "المعاملات")} />
            <QuickActionButton title="سجل المعاملات" icon={Layers} tone="gold" onClick={() => handleNavigate(["المعاملات", "سجل المعاملات", "055"], "المعاملات")} />
            <QuickActionButton title="دليل العملاء" icon={Users} tone="teal" onClick={() => handleNavigate(["العملاء", "إدارة العملاء", "سجل العملاء", "300", "010"], "العملاء")} />
            <QuickActionButton title="الروابط السريعة" icon={Link2} tone="blue" onClick={() => setShowQuickLinks(true)} />
          </div>
        </WmsSection>

        <div className="wms-ds-grid wms-ds-grid--4">
          <WmsStatCard label="إجمالي العملاء" value={stats.totalClients || 0} trendLabel="+12" icon={Users} tone="blue" />
          <WmsStatCard label="المعاملات النشطة" value={stats.activeTransactions || 0} trendLabel="+5" icon={FileText} tone="green" />
          <WmsStatCard label="ملفات الملكيات والصكوك" value={stats.totalProperties || 0} trendLabel="+8" icon={Building} tone="purple" />
          <WmsStatCard label="المهام العاجلة" value={stats.pendingTasks || 0} trend="down" trendLabel="لا عاجل" icon={AlertCircle} tone="rose" />
        </div>

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1.65fr_1fr]">
          <WmsSection title="معدل النشاط الشهري" subtitle="حركة إضافة العملاء والمعاملات خلال الأشهر الماضية" icon={Activity} tone="teal">
            {chartData.length > 0 ? (
              <div className="h-[190px] w-full rounded-[16px] bg-gradient-to-b from-[#f8fbfb] to-white px-2 pt-1" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorClients" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0e7490" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#0e7490" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorTrans" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#123f59" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#123f59" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                    <RechartsTooltip
                      contentStyle={{ borderRadius: "14px", border: "1px solid #e8ddc8", boxShadow: "0 14px 30px rgba(18,63,89,0.10)", fontSize: "12px" }}
                      labelStyle={{ color: "#123f59", fontWeight: 900 }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px", fontWeight: 900 }} />
                    <Area type="monotone" name="عملاء جدد" dataKey="clients" stroke="#0e7490" strokeWidth={3} fillOpacity={1} fill="url(#colorClients)" />
                    <Area type="monotone" name="معاملات جديدة" dataKey="transactions" stroke="#123f59" strokeWidth={3} fillOpacity={1} fill="url(#colorTrans)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState icon={Activity} title="لا توجد بيانات للرسم البياني" description="ستظهر البيانات فور توفرها من لوحة القيادة." />
            )}
          </WmsSection>

          <WmsSection title="توزيع الحالات" subtitle="نظرة مختصرة على حالات المعاملات" icon={Layers} tone="gold">
            {statusData.length > 0 ? (
              <div className="h-[190px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={42} outerRadius={66} paddingAngle={4}>
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${entry.name || index}`} fill={pieColors[index % pieColors.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      contentStyle={{ borderRadius: "14px", border: "1px solid #e8ddc8", boxShadow: "0 14px 30px rgba(18,63,89,0.10)", fontSize: "12px" }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px", fontWeight: 900 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState icon={Layers} title="لا توجد حالات كافية" description="سيظهر التوزيع عندما تتوفر البيانات." />
            )}
          </WmsSection>
        </div>

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1.35fr_1fr]">
          <WmsSection title="أحدث المعاملات" subtitle="آخر العمليات المضافة أو المعدلة داخل النظام" icon={FileText} tone="blue">
            {recentTransactions.length > 0 ? (
              <WmsTable columns={transactionColumns} data={recentTransactions.slice(0, 8)} />
            ) : (
              <EmptyState icon={FileText} title="لا توجد معاملات حديثة" description="ستظهر هنا أحدث المعاملات فور إضافتها." />
            )}
          </WmsSection>

          <WmsSection title="المهام والمواعيد" subtitle="المتابعات القادمة والتنبيهات التشغيلية" icon={CheckCircle2} tone="green">
            <div className="max-h-[255px] space-y-2 overflow-y-auto pr-1">
              {upcomingTasks.length > 0 ? (
                upcomingTasks.slice(0, 8).map((item) => (
                  <WmsCard key={item.id} tone={item.type === "visit" ? "gold" : item.type === "meeting" ? "purple" : "green"} className="min-h-[76px]">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#eef7f6] text-[#0e7490]">
                        {item.type === "visit" ? <MapPin className="h-4 w-4" /> : item.type === "meeting" ? <Users className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0 text-right">
                        <h4 className="text-xs font-black leading-relaxed text-[#123f59]">{item.title}</h4>
                        <p className="mt-1 text-[10px] font-bold text-[#60738f]">{item.date} - {item.time}</p>
                      </div>
                    </div>
                  </WmsCard>
                ))
              ) : (
                <EmptyState icon={CheckCircle2} title="لا توجد مهام أو مواعيد قادمة" description="كل شيء يبدو منظماً في الوقت الحالي." />
              )}
            </div>
          </WmsSection>
        </div>
      </div>

      <WmsModal
        open={showQuickLinks}
        onClose={() => setShowQuickLinks(false)}
        title="الروابط السريعة للنظام"
        subtitle="روابط مختصرة محفوظة من قاعدة البيانات."
        icon={Link2}
        footer={
          <WmsActionButton variant="primary" size="lg" className="w-full" onClick={() => setShowQuickLinks(false)}>
            إغلاق النافذة
          </WmsActionButton>
        }
      >
        <div className="mb-4 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8da0bb]" />
            <input
              value={quickLinksSearch}
              onChange={(event) => setQuickLinksSearch(event.target.value)}
              type="text"
              placeholder="بحث باسم الرابط أو التصنيف..."
              className="h-9 w-full rounded-xl border border-[#e8ddc8] bg-white pr-9 pl-3 text-xs font-bold text-[#123f59] outline-none transition focus:border-[#e2bf74] focus:ring-2 focus:ring-[#e2bf74]/25"
            />
          </div>

          <AccessControl
            code="PAGES_DASHBOARD_ACTION"
            permissionNumber={490}
            name="إدارة الروابط"
            moduleName="لوحة التحكم"
            tabName="لوحة التحكم"
            type="action"
            rangeStart={486}
            rangeEnd={491}
          >
            <WmsActionButton
              variant="gold"
              size="lg"
              onClick={() => {
                setShowQuickLinks(false);
                handleNavigate(["الروابط السريعة", "إدارة الروابط", "Quick Links", "109"], "إدارة الروابط");
              }}
            >
              إدارة الروابط
            </WmsActionButton>
          </AccessControl>
        </div>

        {isLoadingLinks ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="mb-3 h-8 w-8 animate-spin text-[#0e7490]" />
            <span className="text-sm font-black text-[#60738f]">جاري تحميل الروابط...</span>
          </div>
        ) : filteredQuickLinks.length === 0 ? (
          <EmptyState icon={Link2} title="لا توجد روابط مطابقة" description="أضف روابط جديدة أو غيّر كلمات البحث." />
        ) : (
          <div className="wms-ds-grid wms-ds-grid--3">
            {filteredQuickLinks.map((link) => (
              <AccessControl
                key={link.id}
                code="PAGES_DASHBOARD_ACTION"
                permissionNumber={491}
                name="فتح رابط سريع"
                moduleName="لوحة التحكم"
                tabName="لوحة التحكم"
                type="action"
                rangeStart={486}
                rangeEnd={491}
              >
                <WmsCard tone="blue" onClick={() => handleOpenLink(link)} className="min-h-[108px]">
                  <div className="mb-2 flex w-full items-start justify-between gap-2">
                    <div className="grid h-8 w-8 place-items-center rounded-xl bg-[#eef7f6] text-[#0e7490] shadow-sm">
                      <ExternalLink className="h-4 w-4" />
                    </div>
                    <div className="flex items-center gap-2">
                      {link.requiresLogin ? <Lock size={13} className="text-rose-500" title="يحتوي على بيانات دخول" /> : null}
                      {link.isPinned ? <Pin size={15} className="text-[#c5983c]" fill="currentColor" /> : null}
                    </div>
                  </div>

                  <span className="truncate text-sm font-black leading-relaxed text-[#123f59]">{link.title}</span>
                  <div className="mt-auto pt-2">
                    <WmsBadge tone="light">{link.category?.name || "بدون تصنيف"}</WmsBadge>
                  </div>
                </WmsCard>
              </AccessControl>
            ))}
          </div>
        )}
      </WmsModal>
    </WmsPage>
  );
};

export default Dashboard;
