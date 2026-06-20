import React, { useEffect, useMemo, useState } from "react";
import {
  Building,
  Calendar,
  Check,
  CheckCircle,
  Clock,
  FileText,
  Filter,
  Loader2,
  Palmtree,
  RefreshCw,
  Search,
  ShieldAlert,
  User,
  X,
  XCircle,
} from "lucide-react";
import api from "../../../../api/axios";
import AccessControl from "../../../../components/AccessControl";
import {
  WmsActionButton,
  WmsBadge,
  WmsPage,
  WmsPageHero,
  WmsSection,
  WmsStatCard,
  WmsTable,
} from "../../../../components/design";

const STATUS_TABS = [
  { id: "ALL", label: "الكل" },
  { id: "PENDING", label: "قيد الانتظار" },
  { id: "APPROVED", label: "المعتمدة" },
  { id: "REJECTED", label: "المرفوضة" },
];

const STATUS_META = {
  APPROVED: { label: "مقبولة ومعتمدة", tone: "green" },
  REJECTED: { label: "مرفوضة", tone: "rose" },
  PENDING: { label: "في انتظار التدقيق", tone: "gold" },
};

const formatDate = (value) => {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString("en-GB");
  } catch {
    return value;
  }
};

export default function LeavesAbsenceManagement() {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchAllRequests = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/employees/all/leave-requests");
      setRequests(res.data || []);
    } catch (error) {
      console.error("Failed to fetch leave requests:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllRequests();
  }, []);

  const handleProcessRequest = async (leaveId, decision) => {
    setActionLoadingId(leaveId);
    try {
      await api.put(`/employees/leave-requests/${leaveId}/status`, {
        status: decision,
      });

      setRequests((prev) =>
        prev.map((req) =>
          req.id === leaveId
            ? {
                ...req,
                status: decision,
              }
            : req
        )
      );
    } catch (error) {
      alert("فشل تحديث حالة الطلب في قاعدة البيانات");
    } finally {
      setActionLoadingId(null);
    }
  };

  const calculateDays = (start, end) => {
    const diffTime = Math.abs(new Date(end) - new Date(start));
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      const matchesStatus = filterStatus === "ALL" || req.status === filterStatus;
      const searchable = `${req.employee?.name || ""} ${req.type || ""} ${req.reason || ""}`.toLowerCase();
      const matchesSearch = searchable.includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [requests, filterStatus, searchQuery]);

  const pendingCount = requests.filter((request) => request.status === "PENDING").length;
  const approvedCount = requests.filter((request) => request.status === "APPROVED").length;
  const rejectedCount = requests.filter((request) => request.status === "REJECTED").length;

  const columns = [
    {
      key: "employee",
      header: "الموظف",
      render: (req) => (
        <div className="leaves-employee-cell">
          <span className="leaves-avatar">
            <User size={14} />
          </span>
          <div className="min-w-0">
            <p className="leaves-employee-name">{req.employee?.name || "موظف عام"}</p>
            <p className="leaves-employee-meta">
              <Building size={10} />
              <span>{req.employee?.department || "غير محدد"}</span>
              <span>•</span>
              <span>{req.employee?.position || "بدون مسمى"}</span>
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "details",
      header: "نوع الإجازة والسبب",
      render: (req) => (
        <div className="leaves-request-detail">
          <strong>{req.type || "إجازة"}</strong>
          <span title={req.reason}>السبب: {req.reason || "لم تدون ملاحظات"}</span>
        </div>
      ),
    },
    {
      key: "period",
      header: "الفترة",
      render: (req) => (
        <div className="leaves-period-cell">
          <span>من: {formatDate(req.startDate)}</span>
          <span>إلى: {formatDate(req.endDate)}</span>
        </div>
      ),
    },
    {
      key: "days",
      header: "المدة",
      render: (req) => <strong className="leaves-days-value">{calculateDays(req.startDate, req.endDate)} أيام</strong>,
    },
    {
      key: "status",
      header: "الحالة",
      render: (req) => {
        const meta = STATUS_META[req.status] || STATUS_META.PENDING;
        return <WmsBadge tone={meta.tone}>{meta.label}</WmsBadge>;
      },
    },
    {
      key: "actions",
      header: "الإجراء",
      render: (req) =>
        req.status === "PENDING" ? (
          <div className="leaves-row-actions">
            <AccessControl
              code="SCREENS_LEAVESABSENCE_LEAVESABSENCEMANAGEMENT_ACTION"
              permissionNumber={720}
              name="اعتماد الإجازة"
              moduleName="شاشة LeavesAbsenceManagement"
              tabName="شاشة LeavesAbsenceManagement"
              type="action"
              rangeStart={719}
              rangeEnd={721}
            >
              <WmsActionButton
                type="button"
                icon={actionLoadingId === req.id ? Loader2 : Check}
                variant="teal"
                size="sm"
                loading={actionLoadingId === req.id}
                onClick={() => handleProcessRequest(req.id, "APPROVED")}
                disabled={actionLoadingId !== null}
                title="اعتماد الإجازة"
              >
                اعتماد
              </WmsActionButton>
            </AccessControl>
            <AccessControl
              code="SCREENS_LEAVESABSENCE_LEAVESABSENCEMANAGEMENT_ACTION"
              permissionNumber={721}
              name="رفض الإجازة"
              moduleName="شاشة LeavesAbsenceManagement"
              tabName="شاشة LeavesAbsenceManagement"
              type="action"
              rangeStart={719}
              rangeEnd={721}
            >
              <WmsActionButton
                type="button"
                icon={actionLoadingId === req.id ? Loader2 : X}
                variant="danger"
                size="sm"
                loading={actionLoadingId === req.id}
                onClick={() => handleProcessRequest(req.id, "REJECTED")}
                disabled={actionLoadingId !== null}
                title="رفض الإجازة"
              >
                رفض
              </WmsActionButton>
            </AccessControl>
          </div>
        ) : (
          <span className="leaves-muted-action">تمت المعالجة</span>
        ),
    },
  ];

  return (
    <WmsPage className="wms-leaves-compact">
      <div className="wms-ds-page__inner">
        <WmsPageHero
          eyebrow="مركز الموارد البشرية"
          title="سجل الإجازات والغياب"
          subtitle="متابعة طلبات الإجازة، الاعتماد، الرفض، وحالة كل موظف من واجهة موحدة."
          icon={Palmtree}
          screenCode="LEAVES-01"
          actions={
            <>
              <WmsActionButton icon={RefreshCw} variant="light" onClick={fetchAllRequests} loading={isLoading}>
                تحديث
              </WmsActionButton>
              <WmsBadge tone="gold">{filteredRequests.length} نتيجة</WmsBadge>
            </>
          }
        />

        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <WmsStatCard label="قيد المراجعة" value={pendingCount} icon={Clock} tone="gold" />
          <WmsStatCard label="معتمدة" value={approvedCount} icon={CheckCircle} tone="teal" />
          <WmsStatCard label="مرفوضة" value={rejectedCount} icon={XCircle} tone="blue" />
          <WmsStatCard label="إجمالي الطلبات" value={requests.length} icon={Calendar} tone="gold" />
        </div>

        <WmsSection title="البحث والتصفية" subtitle="ابحث باسم الموظف أو نوع الإجازة، ثم حدد الحالة المطلوبة." icon={Filter} tone="teal" className="leaves-filters-section">
          <div className="leaves-filter-main">
            <label className="leaves-search-box">
              <Search size={16} />
              <input
                type="text"
                placeholder="بحث باسم الموظف أو نوع الإجازة..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </label>

            <div className="leaves-status-tabs">
              {STATUS_TABS.map((tab) => (
                <AccessControl
                  key={tab.id}
                  code="SCREENS_LEAVESABSENCE_LEAVESABSENCEMANAGEMENT_ACTION"
                  permissionNumber={719}
                  name="تصفية طلبات الإجازة"
                  moduleName="شاشة LeavesAbsenceManagement"
                  tabName="شاشة LeavesAbsenceManagement"
                  type="action"
                  rangeStart={719}
                  rangeEnd={721}
                >
                  <button
                    type="button"
                    onClick={() => setFilterStatus(tab.id)}
                    className={`leaves-status-tab ${filterStatus === tab.id ? "leaves-status-tab--active" : ""}`.trim()}
                  >
                    {tab.label}
                  </button>
                </AccessControl>
              ))}
            </div>
          </div>
        </WmsSection>

        <WmsSection title="طلبات الإجازة" subtitle="جدول مركزي لقرارات الاعتماد والمتابعة الإدارية." icon={FileText} tone="gold" className="leaves-table-section">
          <div className="leaves-table-area">
            {isLoading ? (
              <div className="leaves-loading-state">
                <Loader2 className="h-7 w-7 animate-spin" />
                <span>جاري تحميل طلبات الإجازة...</span>
              </div>
            ) : (
              <WmsTable
                columns={columns}
                data={filteredRequests}
                rowKey="id"
                empty={
                  <div className="leaves-empty-state">
                    <ShieldAlert size={34} />
                    <span>لا توجد طلبات إجازة تطابق الفلاتر المحددة حالياً.</span>
                  </div>
                }
              />
            )}
          </div>
        </WmsSection>
      </div>
    </WmsPage>
  );
}
