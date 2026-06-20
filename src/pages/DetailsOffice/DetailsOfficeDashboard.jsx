import React, { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Activity,
  ArrowUpRight,
  Building,
  CheckCircle,
  ChevronDown,
  Clock,
  Download,
  FileText,
  Loader2,
  Phone,
  PlusCircle,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  TrendingUp,
  User,
  Wallet,
  X,
} from "lucide-react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { usePermissionBuilder } from "../../context/PermissionBuilderContext";
import AccessControl from "../../components/AccessControl";
import { TransactionDetailsModal } from "../../components/TransactionDetails/components/TransactionDetailsModal";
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
} from "../../components/design";

const actionPermission = {
  code: "PAGES_DETAILSOFFICE_DETAILSOFFICEDASHBOARD_ACTION",
  moduleName: "تفاصيل المكتب",
  tabName: "تفاصيل المكتب",
  type: "action",
  rangeStart: 492,
  rangeEnd: 495,
};

const initialForm = {
  name: "مكتب ديتيلز للاستشارات الهندسية",
  contactName: "",
  phone: "",
  agreementType: "شهري ثابت",
  monthlyAmount: "",
  responsibleId: "",
  isLinkedToSystem: "مفعل",
  notes: "الكيان الرئيسي والإدارة التشغيلية للنظام.",
  isMainBranch: true,
};

const formatCurrency = (value) => `${Number(value || 0).toLocaleString()} ر.س`;

const getStatusTone = (status) => {
  if (status === "مكتملة") return "green";
  if (status === "مجمّدة") return "light";
  return "blue";
};

const DetailsOfficeDashboard = ({ onClose }) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { isBuildMode } = usePermissionBuilder();
  const userPermissions = user?.permissions || [];
  const isSuperAdmin = user?.email === "admin@wms.com";
  const hasFinanceAccess = isSuperAdmin || isBuildMode || userPermissions.includes("TXN_COL_TOTAL");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTx, setSelectedTx] = useState(null);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [formData, setFormData] = useState(initialForm);

  const {
    data: transactions = [],
    isLoading: txLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ["private-transactions-details-office"],
    queryFn: async () => {
      const res = await api.get("/private-transactions");
      return res.data?.data || [];
    },
  });

  const { data: coopOffices = [], isLoading: officesLoading } = useQuery({
    queryKey: ["coop-offices-list"],
    queryFn: async () => (await api.get("/coop-offices")).data?.data || [],
  });

  const { data: persons = [] } = useQuery({
    queryKey: ["persons-directory"],
    queryFn: async () => {
      const res = await api.get("/persons");
      return res.data?.data || [];
    },
  });

  const staffOnly = persons.filter((person) => person.role === "موظف" || person.role === "شريك");
  const mainOffice = coopOffices.find((office) => office.isMainBranch === true);
  const isLoading = txLoading || officesLoading;

  const saveMainOfficeMutation = useMutation({
    mutationFn: async (data) => {
      const payload = { ...data, isMainBranch: true };
      if (modalMode === "add") return api.post("/coop-offices", payload);
      return api.put(`/coop-offices/${mainOffice.id}`, payload);
    },
    onSuccess: () => {
      toast.success(modalMode === "add" ? "تم تسجيل المكتب الرئيسي بنجاح" : "تم تعديل بيانات المكتب الرئيسي بنجاح");
      queryClient.invalidateQueries(["coop-offices-list"]);
      setIsModalOpen(false);
      setFormData(initialForm);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "حدث خطأ أثناء حفظ بيانات المكتب");
    },
  });

  const deleteMainOfficeMutation = useMutation({
    mutationFn: async (id) => api.delete(`/coop-offices/${id}`),
    onSuccess: () => {
      toast.success("تم حذف وإلغاء تهيئة المكتب الرئيسي بنجاح");
      queryClient.invalidateQueries(["coop-offices-list"]);
    },
    onError: (error) => toast.error(error.response?.data?.message || "حدث خطأ أثناء الحذف"),
  });

  const filteredData = useMemo(() => {
    if (!mainOffice) return [];

    return transactions.filter((tx) => {
      const isDesigner = tx.designerOfficeId === mainOffice.id || tx.requestData?.designerOffice === mainOffice.id;
      const isSupervisor = tx.supervisorOfficeId === mainOffice.id || tx.requestData?.supervisorOffice === mainOffice.id;
      const isTextMatch =
        (tx.designerOfficeId && tx.designerOfficeId.includes(mainOffice.name)) ||
        (tx.supervisorOfficeId && tx.supervisorOfficeId.includes(mainOffice.name));
      const isDetailsMatch = isDesigner || isSupervisor || isTextMatch;
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        tx.ref?.toLowerCase().includes(query) ||
        tx.client?.toLowerCase().includes(query) ||
        tx.internalName?.toLowerCase().includes(query);

      return isDetailsMatch && matchesSearch;
    });
  }, [transactions, searchQuery, mainOffice]);

  const stats = useMemo(() => {
    return filteredData.reduce(
      (acc, tx) => {
        const totalFees = parseFloat(tx.totalFees) || 0;
        const paidAmount = parseFloat(tx.paidAmount) || 0;
        acc.total += totalFees;
        acc.paid += paidAmount;
        acc.pending += totalFees - paidAmount;
        if (tx.status === "مكتملة") acc.completedCount += 1;
        else acc.activeCount += 1;
        return acc;
      },
      { total: 0, paid: 0, pending: 0, completedCount: 0, activeCount: 0 }
    );
  }, [filteredData]);

  const handleRowClick = (tx) => {
    setSelectedTx(tx);
    setIsTxModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setModalMode("add");
    setFormData(initialForm);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = () => {
    if (!mainOffice) return;
    setModalMode("edit");
    setFormData({
      name: mainOffice.name,
      contactName: mainOffice.contactName === "غير محدد" ? "" : mainOffice.contactName,
      phone: mainOffice.phone === "—" ? "" : mainOffice.phone,
      agreementType: mainOffice.agreementType,
      monthlyAmount: mainOffice.monthlyAmount?.replace(/[^\d.]/g, "") || "",
      responsibleId: mainOffice.responsibleId || "",
      isLinkedToSystem: mainOffice.isLinkedToSystem,
      notes: mainOffice.notes === "لا توجد ملاحظات" ? "" : mainOffice.notes,
      isMainBranch: true,
    });
    setIsModalOpen(true);
  };

  const handleDeleteMainOffice = () => {
    if (
      window.confirm(
        "تحذير خطير: هل أنت متأكد من حذف المكتب الرئيسي (ديتيلز) بالكامل من النظام؟ سيؤدي ذلك إلى فقدان الربط المباشر مع معاملاته في هذه الشاشة!"
      )
    ) {
      deleteMainOfficeMutation.mutate(mainOffice.id);
    }
  };

  const handleSubmitMainOffice = () => {
    if (!formData.name) return toast.error("اسم المكتب مطلوب");
    saveMainOfficeMutation.mutate(formData);
  };

  if (!isLoading && !mainOffice) {
    return (
      <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-details-office-compact" dir="rtl">
        <div className="wms-ds-stack">
          <WmsPageHero
            eyebrow="تفاصيل المكتب"
            title="تهيئة المركز الرئيسي"
            subtitle="لم يتم اكتشاف مكتب ديتيلز داخل النظام بعد. يجب تسجيل الكيان الرئيسي قبل عرض المعاملات والإحصائيات المالية الخاصة به."
            screenCode="OFF-492"
            icon={ShieldCheck}
            actions={
              <>
                {onClose ? <WmsActionButton icon={X} variant="light" size="sm" onClick={onClose}>إغلاق</WmsActionButton> : null}
              </>
            }
          />

          <WmsSection title="اعتماد المكتب الرئيسي" subtitle="بعد التسجيل يتم فرز معاملات المكتب الرئيسي بشكل مستقل عن المكاتب المتعاونة." icon={Building} tone="blue">
            <WmsCard className="wms-details-office-setup-card" tone="blue">
              <div className="wms-details-office-setup-icon">
                <ShieldCheck className="h-10 w-10" />
              </div>
              <h3>تسجيل واعتماد مكتب ديتيلز</h3>
              <p>
                هذه الخطوة تربط المركز الرئيسي بمعاملاته وتفعل الإحصائيات، التحصيل، والمستحقات داخل لوحة مستقلة.
              </p>
              <AccessControl
                {...actionPermission}
                permissionNumber={492}
                name={'تسجيل واعتماد "مكتب ديتيلز" الآن'}
              >
                <WmsActionButton icon={PlusCircle} variant="primary" onClick={handleOpenAddModal}>
                  تسجيل واعتماد "مكتب ديتيلز" الآن
                </WmsActionButton>
              </AccessControl>
            </WmsCard>
          </WmsSection>
        </div>

        {isModalOpen ? (
          <OfficeFormModal
            mode={modalMode}
            formData={formData}
            setFormData={setFormData}
            onClose={() => setIsModalOpen(false)}
            onSubmit={handleSubmitMainOffice}
            isPending={saveMainOfficeMutation.isPending}
            staffOnly={staffOnly}
          />
        ) : null}
      </WmsPage>
    );
  }

  const statsCards = [
    { label: "إجمالي الأتعاب", value: formatCurrency(stats.total), icon: TrendingUp, tone: "blue", trendLabel: "قيمة معاملات المكتب" },
    { label: "المبالغ المحصلة", value: formatCurrency(stats.paid), icon: CheckCircle, tone: "green", trendLabel: "مدفوعات مؤكدة" },
    { label: "مستحقات متبقية", value: formatCurrency(stats.pending), icon: Wallet, tone: "gold", trendLabel: "قيد التحصيل" },
    { label: "معاملات جارية", value: stats.activeCount, icon: Clock, tone: "purple", trendLabel: "غير مكتملة" },
  ];

  const transactionColumns = [
    {
      key: "ref",
      header: "رقم المعاملة",
      render: (tx) => (
        <button type="button" className="wms-details-office-ref" onClick={() => handleRowClick(tx)}>
          {tx.ref || tx.transactionCode || tx.id.substring(0, 8)}
        </button>
      ),
    },
    {
      key: "internalName",
      header: "الاسم المتداول",
      render: (tx) => tx.internalName || tx.notes?.internalName || "—",
    },
    {
      key: "client",
      header: "المالك",
      render: (tx) => (
        <span className="wms-details-office-client">
          <User className="h-3.5 w-3.5" />
          {tx.client || "—"}
        </span>
      ),
    },
    {
      key: "district",
      header: "الحي / القطاع",
      render: (tx) => (
        <span className="wms-details-office-district-cell">
          <span className="wms-details-office-district">{tx.district || "—"}</span>
          <small>{tx.sector || "—"}</small>
        </span>
      ),
    },
    hasFinanceAccess
      ? {
          key: "fees",
          header: "أتعاب المكتب",
          render: (tx) => <span className="wms-details-office-money">{formatCurrency(parseFloat(tx.totalFees) || 0)}</span>,
        }
      : null,
    {
      key: "status",
      header: "الحالة",
      render: (tx) => <WmsBadge tone={getStatusTone(tx.status)}>{tx.status || "جارية"}</WmsBadge>,
    },
    {
      key: "actions",
      header: "إدارة",
      render: (tx) => (
        <div className="wms-details-office-row-actions">
          <AccessControl {...actionPermission} permissionNumber={494} name="فتح المعاملة">
            <WmsActionButton icon={ArrowUpRight} variant="light" size="sm" onClick={() => handleRowClick(tx)}>
              فتح
            </WmsActionButton>
          </AccessControl>
        </div>
      ),
    },
  ].filter(Boolean);

  return (
    <WmsPage className="h-full overflow-y-auto custom-scrollbar wms-details-office-compact" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          eyebrow="تفاصيل المكتب"
          title={mainOffice?.name || "إدارة المكتب الرئيسي"}
          subtitle="لوحة موحدة لمتابعة معاملات مكتب ديتيلز، المؤشرات المالية، وحالة الربط التشغيلي مع النظام."
          screenCode="OFF-492"
          icon={Building}
          actions={
            <>
              <AccessControl code="MANAGE_MAIN_OFFICE_CONFIG" name="إدارة إعدادات المكتب الرئيسي" moduleName="مكتب ديتيلز" fallback={<div />}>
                <WmsActionButton icon={Settings} variant="light" size="sm" onClick={handleOpenEditModal}>
                  الإعدادات
                </WmsActionButton>
                <WmsActionButton icon={Trash2} variant="danger" size="sm" onClick={handleDeleteMainOffice} loading={deleteMainOfficeMutation.isPending}>
                  حذف
                </WmsActionButton>
              </AccessControl>
              <AccessControl {...actionPermission} permissionNumber={493} name="تحديث البيانات">
                <WmsActionButton icon={RefreshCw} variant="primary" size="sm" onClick={() => refetch()} loading={isRefetching}>
                  تحديث
                </WmsActionButton>
              </AccessControl>
              {onClose ? <WmsActionButton icon={X} variant="light" size="sm" onClick={onClose}>إغلاق</WmsActionButton> : null}
            </>
          }
        />

        <WmsCard tone="teal" className="wms-details-office-info-card">
          <div className="wms-details-office-info-grid">
            <InfoItem icon={User} label="المندوب" value={mainOffice?.contactName || "—"} />
            <InfoItem icon={Phone} label="الهاتف" value={mainOffice?.phone || "—"} />
            <InfoItem icon={FileText} label="نوع الاتفاق" value={mainOffice?.agreementType || "—"} />
            <InfoItem icon={Activity} label="حالة الربط" value={mainOffice?.isLinkedToSystem || "—"} badge />
          </div>
        </WmsCard>

        {hasFinanceAccess ? (
          <div className="wms-ds-grid wms-ds-grid--4">
            {statsCards.map((stat) => <WmsStatCard key={stat.label} {...stat} />)}
          </div>
        ) : null}

        <WmsSection
          title="معاملات المكتب الرئيسي"
          subtitle="عرض المعاملات المرتبطة بمكتب ديتيلز كمصمم أو مشرف، مع إمكانية البحث والتصدير."
          icon={FileText}
          tone="blue"
          actions={
            <div className="wms-details-office-toolbar">
              <label className="wms-details-office-search">
                <Search className="h-4 w-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="بحث برقم المعاملة، العميل، أو الاسم المتداول..."
                />
              </label>
              <AccessControl code="EXPORT_DETAILS_OFFICE_DATA" name="تصدير تقرير المكتب" moduleName="مكتب ديتيلز" fallback={<div />}>
                <WmsActionButton icon={Download} variant="gold" size="sm">تصدير التقرير</WmsActionButton>
              </AccessControl>
            </div>
          }
        >
          {isLoading ? (
            <div className="wms-details-office-loading-state">
              <Loader2 className="h-7 w-7 animate-spin" />
              <strong>جاري تحميل المعاملات...</strong>
            </div>
          ) : (
            <WmsTable
              className="wms-details-office-wms-table"
              columns={transactionColumns}
              data={filteredData}
              rowKey={(tx) => tx.id || tx.ref}
              empty={
                <div className="wms-details-office-empty-state">
                  <FileText className="mx-auto mb-3 h-8 w-8" />
                  <strong>لا توجد معاملات مطابقة للبحث</strong>
                  <span>تأكد من أن المكتب مرتبط كمصمم أو مشرف في المعاملات.</span>
                </div>
              }
            />
          )}
        </WmsSection>
      </div>

      {isTxModalOpen ? (
        <TransactionDetailsModal
          isOpen={isTxModalOpen}
          onClose={() => setIsTxModalOpen(false)}
          tx={selectedTx}
          refetchTable={refetch}
        />
      ) : null}

      {isModalOpen ? (
        <OfficeFormModal
          mode={modalMode}
          formData={formData}
          setFormData={setFormData}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmitMainOffice}
          isPending={saveMainOfficeMutation.isPending}
          staffOnly={staffOnly}
        />
      ) : null}
    </WmsPage>
  );
};

const InfoItem = ({ icon: Icon, label, value, badge = false }) => (
  <div className="wms-details-office-info-item">
    <Icon className="h-4 w-4" />
    <span>{label}</span>
    {badge ? <WmsBadge tone={value === "مفعل" ? "green" : "light"}>{value}</WmsBadge> : <strong>{value}</strong>}
  </div>
);

const Field = ({ label, children, wide = false }) => (
  <div className={wide ? "wms-details-office-field wms-details-office-field--wide" : "wms-details-office-field"}>
    <label>{label}</label>
    {children}
  </div>
);

const OfficeFormModal = ({ mode, formData, setFormData, onClose, onSubmit, isPending, staffOnly }) => {
  return (
    <WmsModal
      open
      onClose={onClose}
      title={mode === "add" ? "اعتماد المركز الرئيسي" : "تعديل إعدادات المكتب الرئيسي"}
      subtitle="إدارة بيانات الربط والشراكة الخاصة بمكتب ديتيلز"
      icon={Building}
      className="wms-details-office-form-modal"
      footer={
        <>
          <WmsActionButton variant="light" onClick={onClose}>إلغاء</WmsActionButton>
          <AccessControl {...actionPermission} permissionNumber={495} name="حفظ بيانات المكتب">
            <WmsActionButton icon={Save} variant="primary" loading={isPending} onClick={onSubmit}>
              {mode === "add" ? "اعتماد وتسجيل المركز" : "حفظ التعديلات"}
            </WmsActionButton>
          </AccessControl>
        </>
      }
    >
      <div className="wms-details-office-form-grid">
        <Field label="اسم المكتب / الكيان الرئيسي *" wide>
          <input
            type="text"
            value={formData.name}
            onChange={(event) => setFormData({ ...formData, name: event.target.value })}
            placeholder="مثال: مكتب ديتيلز للاستشارات الهندسية"
          />
        </Field>

        <Field label="شخص التواصل / المندوب">
          <input
            type="text"
            value={formData.contactName}
            onChange={(event) => setFormData({ ...formData, contactName: event.target.value })}
            placeholder="اسم المندوب أو المدير"
          />
        </Field>

        <Field label="رقم الجوال">
          <input
            type="text"
            value={formData.phone}
            onChange={(event) => setFormData({ ...formData, phone: event.target.value })}
            placeholder="05xxxxxxxx"
          />
        </Field>

        <Field label="نوع الاتفاق المالي">
          <div className="wms-details-office-select-wrap">
            <select
              value={formData.agreementType}
              onChange={(event) => setFormData({ ...formData, agreementType: event.target.value })}
            >
              <option value="حسب عدد المعاملات">حسب عدد المعاملات (نسبة/مقطوع)</option>
              <option value="شهري ثابت">مبلغ شهري ثابت</option>
              <option value="لكل معاملة على حدى">لكل معاملة على حدى</option>
            </select>
            <ChevronDown className="h-4 w-4" />
          </div>
        </Field>

        <Field label="المبلغ الشهري الثابت">
          <input
            type="number"
            disabled={formData.agreementType !== "شهري ثابت"}
            value={formData.monthlyAmount}
            onChange={(event) => setFormData({ ...formData, monthlyAmount: event.target.value })}
            placeholder="0"
          />
        </Field>

        <Field label="المسؤول من طرفنا">
          <div className="wms-details-office-select-wrap">
            <select
              value={formData.responsibleId}
              onChange={(event) => setFormData({ ...formData, responsibleId: event.target.value })}
            >
              <option value="">-- تفويض أو مسؤولية عامة --</option>
              {staffOnly.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name} ({person.role})
                </option>
              ))}
            </select>
            <ChevronDown className="h-4 w-4" />
          </div>
        </Field>

        <Field label="ربط المعاملات تلقائياً">
          <div className="wms-details-office-select-wrap">
            <select
              value={formData.isLinkedToSystem}
              onChange={(event) => setFormData({ ...formData, isLinkedToSystem: event.target.value })}
            >
              <option value="غير مفعل">غير مفعل (يدوي)</option>
              <option value="مفعل">مفعل (الربط المباشر مع المنصات)</option>
            </select>
            <ChevronDown className="h-4 w-4" />
          </div>
        </Field>

        <Field label="ملاحظات واشتراطات خاصة" wide>
          <textarea
            value={formData.notes}
            onChange={(event) => setFormData({ ...formData, notes: event.target.value })}
            placeholder="اكتب أي ملاحظات أو تفاصيل..."
          />
        </Field>
      </div>
    </WmsModal>
  );
};

export default DetailsOfficeDashboard;
