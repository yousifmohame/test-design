import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  PenLine,
  Printer,
  X,
  Plus,
  Loader2,
  FileText,
  ClipboardCheck,
  Clock3,
  Hash,
  RefreshCw,
} from "lucide-react";
import TechnicalReportBuilder from "./TechnicalReport/TechnicalReportBuilder";
import api from "../../../api/axios";
import { toast } from "sonner";
import AccessControl from "../../../components/AccessControl";
import {
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
  WmsActionButton,
  WmsBadge,
  WmsTable,
} from "../../../components/design";

export default function TechnicalReportScreen() {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [editingReportId, setEditingReportId] = useState(null);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/technical-reports");
      setReports(res.data?.data || res.data || []);
    } catch (error) {
      console.error("Error fetching reports:", error);
      toast.error("فشل جلب التقارير الفنية");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const openBuilder = (reportId = null) => {
    setEditingReportId(reportId);
    setIsBuilderOpen(true);
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("هل أنت متأكد من حذف هذا التقرير نهائياً؟")) return;
    try {
      await api.delete(`/technical-reports/${id}`);
      toast.success("تم حذف التقرير بنجاح");
      fetchReports();
    } catch (error) {
      toast.error("فشل حذف التقرير");
    }
  };

  const getClientName = (client) => {
    if (!client) return "غير محدد";
    if (client.officialNameAr) return client.officialNameAr;
    if (typeof client.name === "string") {
      try {
        return JSON.parse(client.name).ar || "عميل";
      } catch {
        return client.name;
      }
    }
    return client.name?.ar || "عميل";
  };

  const filteredReports = useMemo(() => {
    const searchLower = searchQuery.trim().toLowerCase();
    if (!searchLower) return reports;

    return reports.filter((report) => {
      const type = report.reportData?.template || "";
      const txCode = report.transaction?.transactionCode || "";
      const clientName = getClientName(report.client).toLowerCase();

      return (
        report.serialNumber?.toLowerCase().includes(searchLower) ||
        txCode.toLowerCase().includes(searchLower) ||
        type.toLowerCase().includes(searchLower) ||
        clientName.includes(searchLower)
      );
    });
  }, [reports, searchQuery]);

  const stats = useMemo(() => {
    const drafts = reports.filter((report) => report.status === "DRAFT").length;
    const completed = reports.filter((report) => report.status !== "DRAFT").length;
    const linkedTransactions = reports.filter((report) => report.transaction?.transactionCode).length;

    return {
      total: reports.length,
      visible: filteredReports.length,
      drafts,
      completed,
      linkedTransactions,
    };
  }, [reports, filteredReports.length]);

  const formatDate = (dateValue) => {
    if (!dateValue) return "—";
    try {
      return new Date(dateValue).toLocaleDateString("ar-SA");
    } catch {
      return "—";
    }
  };

  const tableColumns = [
    {
      header: "#",
      key: "index",
      render: (_report, index) => <span className="wms-technical-index">{index + 1}</span>,
    },
    {
      header: "الرقم المرجعي",
      key: "serialNumber",
      render: (report) => (
        <button
          type="button"
          onClick={() => openBuilder(report.id)}
          className="wms-technical-link"
          title="فتح التقرير"
        >
          {report.serialNumber || "بدون رقم"}
        </button>
      ),
    },
    {
      header: "العميل",
      key: "client",
      render: (report) => <span className="wms-technical-client">{getClientName(report.client)}</span>,
    },
    {
      header: "المعاملة",
      key: "transaction",
      render: (report) => (
        <span className="wms-technical-code">
          {report.transaction?.transactionCode || "بدون ربط"}
        </span>
      ),
    },
    {
      header: "الحالة",
      key: "status",
      render: (report) => (
        <WmsBadge tone={report.status === "DRAFT" ? "gold" : "green"}>
          {report.status === "DRAFT" ? "مسودة" : "مكتمل"}
        </WmsBadge>
      ),
    },
    {
      header: "بواسطة",
      key: "createdBy",
      render: (report) => <span>{report.createdBy || "النظام"}</span>,
    },
    {
      header: "التاريخ",
      key: "createdAt",
      render: (report) => <span className="wms-technical-date">{formatDate(report.createdAt)}</span>,
    },
    {
      header: "إجراءات",
      key: "actions",
      render: (report) => (
        <div className="wms-technical-actions">
          <AccessControl
            code="DOCSSTATION_PAGES_TECHNICALREPORTSCREEN_ACTION"
            permissionNumber={529}
            name="استكمال/تعديل"
            moduleName="شاشة TechnicalReportScreen"
            tabName="شاشة TechnicalReportScreen"
            type="action"
            rangeStart={528}
            rangeEnd={531}
          >
            <button
              type="button"
              title="استكمال/تعديل"
              onClick={(e) => {
                e.stopPropagation();
                openBuilder(report.id);
              }}
              className="wms-technical-icon-btn"
            >
              <PenLine className="h-3.5 w-3.5" />
            </button>
          </AccessControl>

          <AccessControl
            code="DOCSSTATION_PAGES_TECHNICALREPORTSCREEN_ACTION"
            permissionNumber={530}
            name="معاينة وطباعة"
            moduleName="شاشة TechnicalReportScreen"
            tabName="شاشة TechnicalReportScreen"
            type="action"
            rangeStart={528}
            rangeEnd={531}
          >
            <button
              type="button"
              title="معاينة وطباعة"
              onClick={(e) => {
                e.stopPropagation();
              }}
              className="wms-technical-icon-btn"
            >
              <Printer className="h-3.5 w-3.5" />
            </button>
          </AccessControl>

          <AccessControl
            code="DOCSSTATION_PAGES_TECHNICALREPORTSCREEN_ACTION"
            permissionNumber={531}
            name="حذف"
            moduleName="شاشة TechnicalReportScreen"
            tabName="شاشة TechnicalReportScreen"
            type="action"
            rangeStart={528}
            rangeEnd={531}
          >
            <button
              type="button"
              title="حذف"
              onClick={(e) => handleDelete(e, report.id)}
              className="wms-technical-icon-btn wms-technical-icon-btn--danger"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </AccessControl>
        </div>
      ),
    },
  ];

  if (isBuilderOpen) {
    return (
      <TechnicalReportBuilder
        existingReportId={editingReportId}
        onClose={() => {
          setIsBuilderOpen(false);
          fetchReports();
        }}
      />
    );
  }

  return (
    <WmsPage className="wms-technical-reports-compact flex h-full min-h-0 flex-col overflow-hidden" dir="rtl">
      <div className="wms-ds-stack h-full min-h-0">
        <WmsPageHero
          icon={FileText}
          eyebrow="محطة المستندات"
          title="التقارير الفنية"
          subtitle="إدارة تقارير المعاينة الفنية، ربطها بالعملاء والمعاملات، ومتابعة المسودات والتقارير المكتملة."
          screenCode="DOCS-TR"
          actions={
            <>
              <WmsActionButton
                icon={RefreshCw}
                variant="light"
                size="sm"
                onClick={fetchReports}
                loading={isLoading}
              >
                تحديث
              </WmsActionButton>

              <AccessControl
                code="DOCSSTATION_PAGES_TECHNICALREPORTSCREEN_ACTION"
                permissionNumber={528}
                name="إنشاء تقرير فني جديد"
                moduleName="شاشة TechnicalReportScreen"
                tabName="شاشة TechnicalReportScreen"
                type="action"
                rangeStart={528}
                rangeEnd={531}
              >
                <WmsActionButton icon={Plus} variant="primary" size="sm" onClick={() => openBuilder(null)}>
                  تقرير جديد
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          <WmsStatCard
            icon={FileText}
            label="إجمالي التقارير"
            value={stats.total}
            tone="teal"
            trendLabel="كل التقارير المسجلة"
          />
          <WmsStatCard
            icon={Search}
            label="نتائج البحث"
            value={stats.visible}
            tone="blue"
            trendLabel="حسب الفلتر الحالي"
          />
          <WmsStatCard
            icon={Clock3}
            label="مسودات"
            value={stats.drafts}
            tone="gold"
            trendLabel="تحتاج استكمال"
          />
          <WmsStatCard
            icon={ClipboardCheck}
            label="مكتملة"
            value={stats.completed}
            tone="green"
            trendLabel={`${stats.linkedTransactions} مرتبطة بمعاملة`}
          />
        </section>

        <WmsSection
          icon={Hash}
          title="سجل التقارير الفنية"
          subtitle="ابحث بالرقم المرجعي، اسم العميل، رقم المعاملة أو نوع التقرير."
          actions={
            <div className="wms-technical-toolbar">
              <label className="wms-technical-search">
                <Search className="h-4 w-4 text-[#0e7490]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="بحث برقم المرجع، العميل، المعاملة..."
                />
              </label>
            </div>
          }
          className="min-h-0 flex-1"
          bodyClassName="min-h-0"
        >
          {isLoading ? (
            <div className="wms-technical-loading">
              <Loader2 className="h-7 w-7 animate-spin text-[#0e7490]" />
              <span>جاري تحميل التقارير الفنية...</span>
            </div>
          ) : (
            <WmsTable
              columns={tableColumns}
              data={filteredReports}
              rowKey="id"
              empty="لا توجد تقارير فنية مطابقة للبحث الحالي."
              className="wms-technical-table"
            />
          )}
        </WmsSection>
      </div>
    </WmsPage>
  );
}
