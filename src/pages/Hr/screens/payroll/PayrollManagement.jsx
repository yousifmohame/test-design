import React, { useState, useEffect, useMemo } from "react";
import {
  AlertCircle,
  Banknote,
  Calculator,
  CheckCircle,
  Clock,
  Download,
  Edit3,
  FileText,
  Loader2,
  Printer,
  Save,
  Search,
  User,
  Users,
  XCircle,
} from "lucide-react";
import api from "../../../../api/axios";
import AccessControl from "../../../../components/AccessControl";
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
} from "../../../../components/design";

const statusMeta = {
  PENDING: { label: "قيد المراجعة", tone: "gold" },
  APPROVED: { label: "معتمد", tone: "teal" },
  PAID: { label: "تم التحويل", tone: "green" },
};

const formatNumber = (value = 0) => Number(value || 0).toLocaleString("en-US");
const formatCurrency = (value = 0) => `${formatNumber(value)} ر.س`;

export default function PayrollManagement() {
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [payrolls, setPayrolls] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMonth, setFilterMonth] = useState(new Date().toISOString().slice(0, 7));
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [selectedPayslip, setSelectedPayslip] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);

  const fetchPayrolls = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/payrolls?month=${filterMonth}`);
      setPayrolls(res.data || []);
    } catch (error) {
      console.error("Fetch Payrolls Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayrolls();
  }, [filterMonth]);

  const handleGeneratePayroll = async () => {
    if (!window.confirm(`هل أنت متأكد من توليد رواتب شهر ${filterMonth} لجميع الموظفين؟`)) return;
    setIsGenerating(true);
    try {
      const res = await api.post("/payrolls/generate", { month: filterMonth });
      alert(res.data.message);
      fetchPayrolls();
    } catch (error) {
      alert("حدث خطأ أثناء التوليد.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdatePayroll = async (id, updatedData) => {
    try {
      const res = await api.put(`/payrolls/${id}`, updatedData);
      setPayrolls((prev) => prev.map((p) => (p.id === id ? res.data : p)));
      setSelectedPayslip(res.data);
      setIsEditing(false);
      alert("تم تحديث وحفظ بيانات المسير بنجاح.");
    } catch (error) {
      alert("فشل تحديث البيانات.");
    }
  };

  const handleApprove = () => {
    handleUpdatePayroll(selectedPayslip.id, { ...selectedPayslip, status: "APPROVED" });
  };

  const handleSaveEdit = () => {
    handleUpdatePayroll(selectedPayslip.id, editForm);
  };

  useEffect(() => {
    if (isEditing && editForm) {
      const net =
        Number(editForm.baseSalary || 0) +
        Number(editForm.housingAllow || 0) +
        Number(editForm.transportAllow || 0) -
        Number(editForm.deductions || 0);
      setEditForm((prev) => ({ ...prev, netSalary: net }));
    }
  }, [editForm?.baseSalary, editForm?.housingAllow, editForm?.transportAllow, editForm?.deductions, isEditing]);

  const openPayslip = (record) => {
    setSelectedPayslip(record);
    setEditForm({
      baseSalary: record.baseSalary,
      housingAllow: record.housingAllow,
      transportAllow: record.transportAllow,
      deductions: record.deductions,
      netSalary: record.netSalary,
      status: record.status,
    });
    setIsEditing(false);
  };

  const handlePrint = () => window.print();

  const filteredPayrolls = useMemo(() => {
    return payrolls.filter((p) => {
      const employeeName = p.employee?.name || "";
      const employeeCode = p.employee?.employeeCode || "";
      const matchesSearch = employeeName.includes(searchQuery) || employeeCode.includes(searchQuery);
      const matchesStatus = filterStatus === "ALL" || p.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [payrolls, searchQuery, filterStatus]);

  const totals = useMemo(() => {
    const totalNetSalaries = filteredPayrolls.reduce((sum, p) => sum + Number(p.netSalary || 0), 0);
    const totalDeductions = filteredPayrolls.reduce((sum, p) => sum + Number(p.deductions || 0), 0);
    const pendingCount = filteredPayrolls.filter((p) => p.status === "PENDING").length;
    return { totalNetSalaries, totalDeductions, pendingCount };
  }, [filteredPayrolls]);

  const columns = [
    {
      header: "الموظف",
      key: "employee",
      render: (record) => (
        <div className="payroll-employee-cell">
          <div className="payroll-avatar"><User size={14} /></div>
          <div className="min-w-0">
            <p className="payroll-employee-name">{record.employee?.name || "—"}</p>
            <p className="payroll-employee-meta">
              {record.employee?.employeeCode || "—"} • {record.employee?.department || "غير محدد"}
            </p>
          </div>
        </div>
      ),
    },
    { header: "الراتب الأساسي", key: "baseSalary", render: (record) => formatCurrency(record.baseSalary) },
    {
      header: "إجمالي البدلات",
      key: "allowances",
      render: (record) => `+${formatCurrency(Number(record.housingAllow || 0) + Number(record.transportAllow || 0))}`,
    },
    { header: "الاستقطاعات", key: "deductions", render: (record) => `-${formatCurrency(record.deductions)}` },
    { header: "الصافي للدفع", key: "netSalary", render: (record) => <strong>{formatCurrency(record.netSalary)}</strong> },
    {
      header: "الحالة",
      key: "status",
      render: (record) => {
        const meta = statusMeta[record.status] || statusMeta.PENDING;
        return <WmsBadge tone={meta.tone}>{meta.label}</WmsBadge>;
      },
    },
    {
      header: "إجراءات",
      key: "actions",
      render: (record) => (
        <AccessControl code="SCREENS_PAYROLL_PAYROLLMANAGEMENT_ACTION" permissionNumber={739} name="فتح القسيمة" moduleName="شاشة PayrollManagement" tabName="شاشة PayrollManagement" type="action" rangeStart={736} rangeEnd={743}>
          <WmsActionButton size="sm" variant="light" onClick={() => openPayslip(record)}>
            فتح القسيمة
          </WmsActionButton>
        </AccessControl>
      ),
    },
  ];

  const statusButtons = [
    { id: "ALL", label: "الكل" },
    { id: "PENDING", label: "قيد المراجعة" },
    { id: "APPROVED", label: "معتمد" },
    { id: "PAID", label: "تم التحويل" },
  ];

  return (
    <WmsPage className="wms-payroll-compact">
      <div className="wms-ds-stack payroll-shell">
        <WmsPageHero
          eyebrow="الموارد البشرية"
          title="إدارة الرواتب والمسيرات"
          subtitle="إصدار، مراجعة، تعديل واعتماد مسيرات الرواتب الشهرية ضمن واجهة موحدة وخفيفة."
          screenCode="PAYROLL"
          icon={Banknote}
          actions={
            <>
              <AccessControl code="SCREENS_PAYROLL_PAYROLLMANAGEMENT_ACTION" permissionNumber={736} name="تصدير ملف البنك" moduleName="شاشة PayrollManagement" tabName="شاشة PayrollManagement" type="action" rangeStart={736} rangeEnd={743}>
                <WmsActionButton icon={Download} variant="light" size="sm">تصدير ملف البنك</WmsActionButton>
              </AccessControl>
              <AccessControl code="SCREENS_PAYROLL_PAYROLLMANAGEMENT_ACTION" permissionNumber={737} name="توليد مسير" moduleName="شاشة PayrollManagement" tabName="شاشة PayrollManagement" type="action" rangeStart={736} rangeEnd={743}>
                <WmsActionButton icon={Calculator} variant="primary" size="sm" onClick={handleGeneratePayroll} loading={isGenerating}>
                  توليد مسير {filterMonth}
                </WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4 payroll-stats-grid print:hidden">
          <WmsStatCard icon={Banknote} label="إجمالي الرواتب الصافية" value={formatCurrency(totals.totalNetSalaries)} tone="green" />
          <WmsStatCard icon={AlertCircle} label="إجمالي الاستقطاعات" value={formatCurrency(totals.totalDeductions)} tone="gold" />
          <WmsStatCard icon={Users} label="عدد الموظفين المستحقين" value={`${formatNumber(filteredPayrolls.length)} موظف`} tone="teal" />
          <WmsStatCard icon={Clock} label="مسيرات بانتظار الاعتماد" value={`${formatNumber(totals.pendingCount)} طلب`} tone="blue" />
        </div>

        <WmsSection
          title="البحث والتصفية"
          subtitle="تحكم في الشهر، الحالة أو اسم الموظف بدون زيادة حجم الصفحة."
          icon={Search}
          className="payroll-filters-section print:hidden"
          bodyClassName="payroll-filters-body"
        >
          <div className="payroll-filter-main">
            <div className="payroll-search-box">
              <Search className="payroll-search-icon" size={15} />
              <input
                type="text"
                placeholder="ابحث بالاسم أو الرقم الوظيفي..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <input
              type="month"
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="payroll-month-input"
            />
          </div>

          <div className="payroll-status-tabs">
            {statusButtons.map((btn) => (
              <AccessControl key={btn.id} code="SCREENS_PAYROLL_PAYROLLMANAGEMENT_ACTION" permissionNumber={738} name="تصفية مسيرات الرواتب" moduleName="شاشة PayrollManagement" tabName="شاشة PayrollManagement" type="action" rangeStart={736} rangeEnd={743}>
                <button
                  type="button"
                  onClick={() => setFilterStatus(btn.id)}
                  className={`payroll-status-tab ${filterStatus === btn.id ? "payroll-status-tab--active" : ""}`.trim()}
                >
                  {btn.label}
                </button>
              </AccessControl>
            ))}
          </div>
        </WmsSection>

        <WmsSection
          title="جدول مسيرات الرواتب"
          subtitle={`${formatNumber(filteredPayrolls.length)} سجل ظاهر للشهر المحدد`}
          icon={FileText}
          className="payroll-table-section print:hidden"
        >
          <div className="payroll-table-area">
            {isLoading ? (
              <div className="payroll-loading-state">
                <Loader2 className="h-9 w-9 animate-spin" />
                <span>جاري تحميل مسيرات الرواتب...</span>
              </div>
            ) : (
              <WmsTable
                columns={columns}
                data={filteredPayrolls}
                rowKey="id"
                empty="لا توجد مسيرات مسجلة لهذا الشهر."
              />
            )}
          </div>
        </WmsSection>
      </div>

      {selectedPayslip && (
        <WmsModal
          open={Boolean(selectedPayslip)}
          onClose={() => setSelectedPayslip(null)}
          title={`قسيمة راتب (${selectedPayslip.month})`}
          subtitle="مراجعة تفاصيل المستحقات، الاستقطاعات وصافي الراتب."
          icon={FileText}
          className="payroll-payslip-modal"
          footer={
            <div className="payroll-modal-actions print:hidden">
              {isEditing ? (
                <>
                  <WmsActionButton variant="light" size="sm" onClick={() => setIsEditing(false)}>إلغاء</WmsActionButton>
                  <AccessControl code="SCREENS_PAYROLL_PAYROLLMANAGEMENT_ACTION" permissionNumber={741} name="حفظ التعديلات" moduleName="شاشة PayrollManagement" tabName="شاشة PayrollManagement" type="action" rangeStart={736} rangeEnd={743}>
                    <WmsActionButton icon={Save} variant="primary" size="sm" onClick={handleSaveEdit}>حفظ التعديلات</WmsActionButton>
                  </AccessControl>
                </>
              ) : (
                <>
                  {selectedPayslip.status !== "PAID" && (
                    <AccessControl code="SCREENS_PAYROLL_PAYROLLMANAGEMENT_ACTION" permissionNumber={740} name="تعديل" moduleName="شاشة PayrollManagement" tabName="شاشة PayrollManagement" type="action" rangeStart={736} rangeEnd={743}>
                      <WmsActionButton icon={Edit3} variant="light" size="sm" onClick={() => setIsEditing(true)}>تعديل</WmsActionButton>
                    </AccessControl>
                  )}
                  <AccessControl code="SCREENS_PAYROLL_PAYROLLMANAGEMENT_ACTION" permissionNumber={742} name="طباعة القسيمة" moduleName="شاشة PayrollManagement" tabName="شاشة PayrollManagement" type="action" rangeStart={736} rangeEnd={743}>
                    <WmsActionButton icon={Printer} variant="light" size="sm" onClick={handlePrint}>طباعة القسيمة</WmsActionButton>
                  </AccessControl>
                  {selectedPayslip.status === "PENDING" && (
                    <AccessControl code="SCREENS_PAYROLL_PAYROLLMANAGEMENT_ACTION" permissionNumber={743} name="اعتماد هذا المسير" moduleName="شاشة PayrollManagement" tabName="شاشة PayrollManagement" type="action" rangeStart={736} rangeEnd={743}>
                      <WmsActionButton icon={CheckCircle} variant="primary" size="sm" onClick={handleApprove}>اعتماد هذا المسير</WmsActionButton>
                    </AccessControl>
                  )}
                </>
              )}
            </div>
          }
        >
          <div className="payslip-print-paper">
            <div className="hidden print:flex justify-between items-center border-b-2 border-gray-800 pb-4 mb-6">
              <div>
                <h1 className="text-2xl font-black text-gray-900">مكتب الهندسة المتكامل</h1>
                <p className="text-sm text-gray-600">قسيمة راتب موظف (Payslip)</p>
              </div>
              <div className="text-left text-gray-600 text-sm font-bold">
                <p>شهر الاستحقاق: {selectedPayslip.month}</p>
                <p>تاريخ الإصدار: {new Date().toLocaleDateString("en-US")}</p>
              </div>
            </div>

            <WmsCard className="payroll-employee-summary" tone="teal">
              <div>
                <h2>{selectedPayslip.employee?.name}</h2>
                <p>
                  الرقم الوظيفي: {selectedPayslip.employee?.employeeCode} | القسم: {selectedPayslip.employee?.department}
                </p>
              </div>
              <WmsBadge tone={(statusMeta[selectedPayslip.status] || statusMeta.PENDING).tone}>
                {(statusMeta[selectedPayslip.status] || statusMeta.PENDING).label}
              </WmsBadge>
            </WmsCard>

            <WmsCard className="payroll-payslip-card" tone="teal">
              <h4 className="payroll-block-title payroll-block-title--green">المستحقات (Earnings)</h4>
              <PayrollLine label="الراتب الأساسي" editing={isEditing} value={editForm?.baseSalary} onChange={(value) => setEditForm({ ...editForm, baseSalary: value })} />
              <PayrollLine label="بدل السكن" editing={isEditing} value={editForm?.housingAllow} onChange={(value) => setEditForm({ ...editForm, housingAllow: value })} />
              <PayrollLine label="بدل النقل" editing={isEditing} value={editForm?.transportAllow} onChange={(value) => setEditForm({ ...editForm, transportAllow: value })} />
            </WmsCard>

            <WmsCard className="payroll-payslip-card" tone="gold">
              <h4 className="payroll-block-title payroll-block-title--rose">الاستقطاعات (Deductions)</h4>
              <PayrollLine label="غياب / تأمينات / أخرى" editing={isEditing} value={editForm?.deductions} onChange={(value) => setEditForm({ ...editForm, deductions: value })} danger />
            </WmsCard>

            <div className="payroll-net-pay-strip">
              <span>صافي الراتب المستحق الدفع (Net Pay)</span>
              <strong>{formatCurrency(editForm?.netSalary)}</strong>
            </div>
          </div>
        </WmsModal>
      )}

      <style dangerouslySetInnerHTML={{
        __html: `
          @media print {
            body * { visibility: hidden; }
            .payroll-payslip-modal, .payroll-payslip-modal * { visibility: visible; }
            .payroll-payslip-modal { position: absolute; inset: 0; box-shadow: none !important; border: 0 !important; }
            .print\\:hidden { display: none !important; }
          }
        `,
      }} />
    </WmsPage>
  );
}

function PayrollLine({ label, value, editing, onChange, danger = false }) {
  return (
    <div className={`payroll-line ${danger ? "payroll-line--danger" : ""}`.trim()}>
      <span>{label}</span>
      {editing ? (
        <input
          type="number"
          value={value ?? 0}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <strong>{formatCurrency(value)}</strong>
      )}
    </div>
  );
}
