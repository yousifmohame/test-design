import React, { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../../../api/axios";
import { toast } from "sonner";
import { Search, Plus, Eye, Download, Camera, Vault, ShieldCheck, Loader2, Save, Printer, ChevronDown, Upload, Paperclip, BellRing, TriangleAlert, Settings2, FileText, Edit3 } from "lucide-react";
import AccessControl from "../../../../components/AccessControl";
import { WmsPage, WmsPageHero, WmsSection, WmsCard, WmsStatCard, WmsActionButton, WmsBadge, WmsModal, WmsTable } from "../../../../components/design";
const TreasuryPage = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");

  // Modals States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [editingId, setEditingId] = useState(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [viewingTransaction, setViewingTransaction] = useState(null);

  // 💡 تحديث النموذج لدعم transactionId و personId
  const initialForm = {
    type: "إيداع",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    statement: "",
    reference: "",
    transactionId: "",
    // للربط بقاعدة البيانات
    personId: "",
    // للربط بقاعدة البيانات
    notes: "",
    attachment: null,
    isRelatedToTx: "لا",
    // جعلتها "لا" افتراضياً لتسهيل الإدخال
    beneficiary: "",
    returnMethod: "دفعة واحدة",
    returnDate: ""
  };
  const [formData, setFormData] = useState(initialForm);
  const [reserveSettings, setReserveSettings] = useState({
    enabled: true,
    type: "نسبة مئوية",
    value: 27.3,
    method: "على كل معاملة"
  });
  const {
    data: reserveSettingsData
  } = useQuery({
    queryKey: ["reserve-settings"],
    queryFn: async () => {
      const res = await api.get("/treasury/settings/reserve");
      return res.data?.data;
    }
  });
  useEffect(() => {
    if (reserveSettingsData) setReserveSettings(reserveSettingsData);
  }, [reserveSettingsData]);
  const saveSettingsMutation = useMutation({
    mutationFn: async payload => await api.post("/treasury/settings/reserve", payload),
    onSuccess: () => {
      toast.success("تم حفظ إعدادات الاحتياطي بنجاح");
      queryClient.invalidateQueries(["reserve-settings"]);
      setIsSettingsModalOpen(false);
    }
  });
  const handleSaveSettings = () => saveSettingsMutation.mutate(reserveSettings);

  // ==========================================
  // 1. جلب البيانات
  // ==========================================
  const {
    data: responseData,
    isLoading
  } = useQuery({
    queryKey: ["treasury-transactions"],
    queryFn: async () => {
      const res = await api.get("/treasury");
      return res.data || {
        data: [],
        currentBalance: 0
      };
    }
  });
  const transactions = responseData?.data || [];
  const currentBalance = responseData?.currentBalance || 0;

  // 💡 استبدال Employees بـ Persons
  const {
    data: persons = []
  } = useQuery({
    queryKey: ["persons-directory"],
    queryFn: async () => {
      const res = await api.get("/persons");
      return res.data?.data || [];
    }
  });
  const {
    data: systemTransactions = []
  } = useQuery({
    queryKey: ["private-transactions-simple"],
    queryFn: async () => {
      const res = await api.get("/private-transactions");
      return res.data?.data || [];
    }
  });

  // ==========================================
  // 2. الحسابات والفلترة
  // ==========================================
  const activeTransactions = useMemo(() => transactions.filter(t => t.isActive), [transactions]);
  const overdueAdvances = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return activeTransactions.filter(tx => {
      if (tx.type !== "سلفة" || !tx.metadata?.returnDate) return false;
      const returnDate = new Date(tx.metadata.returnDate);
      return returnDate < today;
    }).map(tx => {
      const returnDate = new Date(tx.metadata.returnDate);
      const diffTime = Math.abs(today - returnDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return {
        ...tx,
        diffDays
      };
    });
  }, [activeTransactions]);
  const filteredData = useMemo(() => {
    if (!searchQuery) return transactions;
    const q = searchQuery.toLowerCase();
    return transactions.filter(t => t.statement?.toLowerCase().includes(q) || t.reference?.toLowerCase().includes(q) || t.notes?.toLowerCase().includes(q));
  }, [transactions, searchQuery]);
  const reserveAmount = reserveSettings.enabled ? currentBalance * (reserveSettings.value / 100) : 0;
  const activeAdvances = activeTransactions.filter(t => t.type === "سلفة").reduce((sum, t) => sum + t.amount, 0);
  const getTypeStyle = type => {
    switch (type) {
      case "إيداع":
        return {
          bg: "rgba(34, 197, 94, 0.15)",
          text: "var(--wms-success)"
        };
      case "تحصيل":
        return {
          bg: "rgba(59, 130, 246, 0.15)",
          text: "var(--wms-blue)"
        };
      case "سحب":
        return {
          bg: "rgba(245, 158, 11, 0.15)",
          text: "var(--wms-warning)"
        };
      case "مصروف":
        return {
          bg: "rgba(239, 68, 68, 0.15)",
          text: "var(--wms-danger)"
        };
      case "سلفة":
        return {
          bg: "rgba(180, 83, 9, 0.15)",
          text: "rgb(180, 83, 9)"
        };
      default:
        return {
          bg: "rgba(100, 116, 139, 0.15)",
          text: "var(--wms-text-muted)"
        };
    }
  };

  // ==========================================
  // 3. العمليات (الـ Mutations)
  // ==========================================
  const handleOpenAddModal = () => {
    setModalMode("add");
    setEditingId(null);
    setFormData(initialForm);
    setIsAddModalOpen(true);
  };
  const handleOpenEditModal = row => {
    setModalMode("edit");
    setEditingId(row.id);
    setFormData({
      type: row.type,
      amount: row.amount,
      date: row.date,
      statement: row.statement || "",
      reference: row.reference || "",
      transactionId: row.transactionId || "",
      // 💡 استرجاع الـ ID
      personId: row.personId || "",
      // 💡 استرجاع الـ ID
      notes: row.notes || "",
      attachment: null,
      isRelatedToTx: row.metadata?.isRelatedToTx || "لا",
      beneficiary: row.metadata?.beneficiary || "",
      returnMethod: row.metadata?.returnMethod || "دفعة واحدة",
      returnDate: row.metadata?.returnDate || ""
    });
    setIsAddModalOpen(true);
  };
  const createMutation = useMutation({
    mutationFn: async payload => {
      const fd = new FormData();
      Object.keys(payload).forEach(key => {
        if (key === "attachment" && payload[key]) fd.append("file", payload[key]);else if (key === "metadata") fd.append("metadata", JSON.stringify(payload.metadata));else fd.append(key, payload[key]);
      });
      return await api.post("/treasury", fd, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
    },
    onSuccess: () => {
      toast.success("تم تسجيل الحركة بنجاح");
      queryClient.invalidateQueries(["treasury-transactions"]);
      setIsAddModalOpen(false);
      setFormData(initialForm);
    },
    onError: err => toast.error(err.response?.data?.message || "حدث خطأ")
  });
  const updateMutation = useMutation({
    mutationFn: async payload => {
      const fd = new FormData();
      Object.keys(payload).forEach(key => {
        if (key === "attachment" && payload[key]) fd.append("file", payload[key]);else if (key === "metadata") fd.append("metadata", JSON.stringify(payload.metadata));else fd.append(key, payload[key]);
      });
      return await api.put(`/treasury/${editingId}`, fd, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
    },
    onSuccess: () => {
      toast.success("تم تعديل الحركة بنجاح");
      queryClient.invalidateQueries(["treasury-transactions"]);
      setIsAddModalOpen(false);
      setFormData(initialForm);
    },
    onError: err => toast.error(err.response?.data?.message || "حدث خطأ")
  });
  const toggleStatusMutation = useMutation({
    mutationFn: async id => {
      const res = await api.put(`/treasury/${id}/toggle`);
      return res.data;
    },
    onSuccess: data => {
      toast.success(data.message);
      queryClient.invalidateQueries(["treasury-transactions"]);
    }
  });
  const handleFormChange = (field, value) => setFormData(p => ({
    ...p,
    [field]: value
  }));
  const handleSubmit = () => {
    if (!formData.amount || !formData.type) return toast.error("أدخل المبلغ ونوع الحركة");
    const metadata = {
      isRelatedToTx: formData.isRelatedToTx,
      beneficiary: formData.beneficiary,
      returnMethod: formData.returnMethod,
      returnDate: formData.returnDate
    };
    if (modalMode === "edit") updateMutation.mutate({
      ...formData,
      metadata
    });else createMutation.mutate({
      ...formData,
      metadata
    });
  };

  const treasuryColumns = [
    { header: "التاريخ", key: "date", render: (row) => <span className="font-mono">{row.date}</span> },
    { header: "نوع الحركة", key: "type", render: (row) => {
      const style = getTypeStyle(row.type);
      return (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="treasury-type-pill" style={{ backgroundColor: style.bg, color: style.text }}>{row.type}</span>
          {!row.isActive ? <span className="treasury-cancelled-pill">ملغاة</span> : null}
        </div>
      );
    }},
    { header: "المبلغ", key: "amount", render: (row) => {
      const isPlus = ["إيداع", "تحصيل"].includes(row.type);
      return <span className={`font-mono font-black ${isPlus ? "text-emerald-700" : "text-rose-700"}`}>{isPlus ? "+" : "-"}{row.amount.toLocaleString()}</span>;
    }},
    { header: "المصدر / المرجع", key: "reference", render: (row) => <span>{row.reference || "—"}</span> },
    { header: "ملاحظات / بيان", key: "statement", render: (row) => <span className="block max-w-[220px] truncate" title={row.statement}>{row.statement || row.notes || "—"}</span> },
    { header: "الرصيد قبل", key: "balanceBefore", render: (row) => <span className="font-mono text-slate-500">{row.balanceBefore?.toLocaleString()}</span> },
    { header: "الرصيد بعد", key: "balanceAfter", render: (row) => <span className="font-mono font-black">{row.balanceAfter?.toLocaleString()}</span> },
    { header: "إجراءات", key: "actions", render: (row) => (
      <div className="treasury-row-actions">
        <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={186} name={"عرض التفاصيل"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
          <WmsActionButton type="button" onClick={() => setViewingTransaction(row)} icon={Eye} variant="light" size="sm">تفاصيل</WmsActionButton>
        </AccessControl>
        <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={187} name={"تعديل الحركة"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
          <WmsActionButton type="button" onClick={() => handleOpenEditModal(row)} icon={Edit3} variant="gold" size="sm">تعديل</WmsActionButton>
        </AccessControl>
        <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={188} name={"عنصر إجراء رقم 188"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
          <WmsActionButton type="button" onClick={() => toggleStatusMutation.mutate(row.id)} loading={toggleStatusMutation.isPending} variant={row.isActive ? "danger" : "teal"} size="sm">
            {row.isActive ? "إلغاء" : "تفعيل"}
          </WmsActionButton>
        </AccessControl>
      </div>
    )},
  ];


  const treasuryPreviewColumns = [
    { header: "التاريخ", key: "date", render: (row) => <span className="font-mono text-slate-500">{row.date}</span> },
    { header: "نوع الحركة", key: "type", render: (row) => <span className="text-slate-600">{row.type}</span> },
    { header: "البيان", key: "statement", render: (row) => <span className="text-slate-700">{row.statement || row.notes || "—"}</span> },
    { header: "المرجع", key: "reference", render: (row) => <span className="text-slate-500">{row.reference || "—"}</span> },
    { header: "المبلغ", key: "amount", render: (row) => {
      const isPlus = ["إيداع", "تحصيل"].includes(row.type);
      return <span className={`font-mono font-bold ${isPlus ? "text-green-600" : "text-red-600"}`}>{isPlus ? "+" : "-"}{row.amount.toLocaleString()}</span>;
    }},
    { header: "الرصيد المتراكم", key: "balanceAfter", render: (row) => <span className="font-mono font-bold text-slate-800">{row.balanceAfter?.toLocaleString()}</span> },
  ];

  return <WmsPage className="h-full overflow-y-auto overflow-x-hidden custom-scrollbar-slim wms-treasury-compact" dir="rtl">
      <div className="wms-ds-stack treasury-page-stack" id="treasury-report">
        <WmsPageHero
          title="الخزنة والحركات المالية"
          subtitle="متابعة رصيد الخزنة، السلف، الاحتياطي، والحركات المالية اليومية من واجهة موحدة وواضحة."
          eyebrow="مركز الحسابات"
          screenCode="TREASURY"
          icon={Vault}
          actions={
            <>
              <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={181} name={"حركة جديدة"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
                <WmsActionButton variant="primary" size="sm" icon={Plus} onClick={handleOpenAddModal}>حركة جديدة</WmsActionButton>
              </AccessControl>
              <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={185} name={"إعدادات الاحتياطي"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
                <WmsActionButton variant="light" size="sm" icon={Settings2} onClick={() => setIsSettingsModalOpen(true)}>إعدادات الاحتياطي</WmsActionButton>
              </AccessControl>
            </>
          }
        />

        <div className="wms-ds-grid wms-ds-grid--4 treasury-kpi-grid">
          <WmsStatCard label="رصيد الخزنة الحالي" value={`${currentBalance.toLocaleString()} ر.س`} icon={Vault} tone="green" trendLabel="الرصيد المتاح حالياً" />
          <WmsStatCard label={`الاحتياطي (${reserveSettings.value}%)`} value={`${reserveAmount.toLocaleString()} ر.س`} icon={ShieldCheck} tone="blue" trendLabel={reserveSettings.enabled ? "الاحتياطي مفعل" : "الاحتياطي غير مفعل"} />
          <WmsStatCard label="السلف القائمة" value={`${activeAdvances.toLocaleString()} ر.س`} icon={TriangleAlert} tone="gold" trend={overdueAdvances.length > 0 ? "down" : "up"} trendLabel={`${overdueAdvances.length} سلفة متأخرة`} />
          <WmsStatCard label="عدد الحركات النشطة" value={activeTransactions.length} icon={FileText} tone="teal" trendLabel={`${transactions.length} سجل إجمالي`} />
        </div>

        <WmsSection
          title="التذكيرات والمتابعات"
          subtitle="تنبيهات السلف المتأخرة والحركات التي تحتاج إلى متابعة"
          icon={BellRing}
          tone={overdueAdvances.length > 0 ? "rose" : "teal"}
          actions={<WmsBadge tone={overdueAdvances.length > 0 ? "rose" : "light"}>{overdueAdvances.length} تنبيه</WmsBadge>}
          bodyClassName="treasury-alert-body"
        >
          {overdueAdvances.length === 0 ? (
            <div className="treasury-empty-state">لا توجد سلف متأخرة أو تذكيرات حالياً</div>
          ) : (
            <div className="treasury-alert-list">
              {overdueAdvances.map((adv) => (
                <div key={adv.id} className="treasury-alert-row">
                  <TriangleAlert className="h-4 w-4 text-rose-600" />
                  <div className="min-w-0 flex-1">
                    <div className="treasury-alert-title">سلفة متأخرة</div>
                    <div className="treasury-alert-text">
                      {adv.metadata?.beneficiary || "موظف"} — سلفة {adv.amount.toLocaleString()} ريال — كان يجب الرد {adv.metadata?.returnDate}
                    </div>
                  </div>
                  <WmsBadge tone="rose">متأخر {adv.diffDays} يوم</WmsBadge>
                </div>
              ))}
            </div>
          )}
        </WmsSection>

        <WmsSection
          title="سجل الحركات المالية"
          subtitle="بحث سريع وجدول مختصر لجميع حركات الخزنة"
          icon={Search}
          tone="blue"
          actions={
            <div className="treasury-toolbar print:hidden">
              <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={182} name={"تصدير"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
                <WmsActionButton variant="light" size="sm" icon={Download} onClick={() => setIsExportModalOpen(true)}>تصدير</WmsActionButton>
              </AccessControl>
              <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={183} name={"معاينة"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
                <WmsActionButton variant="light" size="sm" icon={Eye} onClick={() => setIsPreviewModalOpen(true)}>معاينة</WmsActionButton>
              </AccessControl>
              <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={184} name={"لقطة شاشة"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
                <WmsActionButton variant="light" size="sm" icon={Camera} onClick={() => window.print()}>لقطة شاشة</WmsActionButton>
              </AccessControl>
            </div>
          }
        >
          <div className="treasury-filter-line print:hidden">
            <div className="treasury-search-box">
              <Search className="h-4 w-4" />
              <input
                type="text"
                placeholder="بحث في الحركات، المرجع أو البيان..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <span className="treasury-count-pill">{filteredData.length} نتيجة</span>
          </div>

          <WmsTable
            columns={treasuryColumns}
            data={isLoading ? [] : filteredData}
            empty={isLoading ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : "لا توجد حركات مسجلة"}
            rowKey="id"
            className="treasury-table-wrap treasury-wms-table"
          />

          <div className="treasury-table-note">السجلات الباهتة = ملغاة ولا تدخل في الاحتساب</div>
        </WmsSection>
      </div>

      {/* ========================================================================= */}
      {/* Modals Section */}
      {/* ========================================================================= */}

      {/* 1. Add/Edit Transaction Modal */}
      {isAddModalOpen && (
        <WmsModal
          open={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title={modalMode === "add" ? "تسجيل حركة خزنة" : "تعديل حركة"}
          icon={Vault}
          className="treasury-modal-shell treasury-modal-shell--form"
          footer={(
            <div className="flex justify-end gap-2">
              <WmsActionButton onClick={() => setIsAddModalOpen(false)} variant="light" size="sm">إلغاء</WmsActionButton>
              <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={192} name={"عنصر إجراء رقم 192"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
                <WmsActionButton onClick={handleSubmit} loading={createMutation.isPending || updateMutation.isPending} icon={Save} variant="primary" size="sm">
                  {modalMode === "add" ? "تسجيل الحركة" : "حفظ التعديلات"}
                </WmsActionButton>
              </AccessControl>
            </div>
          )}
        >
            <div className="treasury-modal-body">
              <div>
                <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
              fontSize: "11px",
              fontWeight: 700
            }}>
                  نوع الحركة *
                </label>
                <div className="flex gap-1.5 flex-wrap">
                  {["إيداع", "سحب", "مصروف", "سلفة", "تحصيل"].map(t => <AccessControl key={t} code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={189} name={"عنصر إجراء رقم 189"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}><button key={t} onClick={() => handleFormChange("type", t)} className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${formData.type === t ? t === "إيداع" || t === "تحصيل" ? "bg-green-600 text-white" : t === "سلفة" ? "bg-amber-600 text-white" : "bg-red-600 text-white" : "bg-[var(--wms-surface-2)] text-[var(--wms-text-sec)]"}`} style={{
                  fontSize: "11px",
                  fontWeight: 600
                }}>
                      {t}
                    </button></AccessControl>)}
                </div>
              </div>

              <div className="rounded-lg p-3 space-y-3 border" style={{
            backgroundColor: "rgba(0,0,0,0.02)",
            borderColor: "var(--wms-border)"
          }}>
                {["إيداع", "سحب", "تحصيل"].includes(formData.type) && <>
                    <div>
                      <label className="block mb-1 text-[var(--wms-text-sec)]" style={{
                  fontSize: "10px",
                  fontWeight: 700
                }}>
                        هل يخص معاملة؟
                      </label>
                      <div className="flex gap-2">
                        <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={190} name={"نعم"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}><button onClick={() => {
                      handleFormChange("isRelatedToTx", "نعم");
                      handleFormChange("reference", "");
                      handleFormChange("transactionId", "");
                    }} className={`px-2.5 py-1 rounded-md cursor-pointer ${formData.isRelatedToTx === "نعم" ? "bg-blue-600 text-white" : "bg-[var(--wms-surface-2)] text-[var(--wms-text-sec)]"}`} style={{
                      fontSize: "11px",
                      fontWeight: 600
                    }}>
                          نعم
                        </button></AccessControl>
                        <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={191} name={"لا"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}><button onClick={() => {
                      handleFormChange("isRelatedToTx", "لا");
                      handleFormChange("transactionId", "");
                    }} className={`px-2.5 py-1 rounded-md cursor-pointer ${formData.isRelatedToTx === "لا" ? "bg-blue-600 text-white" : "bg-[var(--wms-surface-2)] text-[var(--wms-text-sec)]"}`} style={{
                      fontSize: "11px",
                      fontWeight: 600
                    }}>
                          لا
                        </button></AccessControl>
                      </div>
                    </div>
                    <div className="relative">
                      <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
                  fontSize: "11px",
                  fontWeight: 700
                }}>
                        {formData.isRelatedToTx === "نعم" ? "المعاملة المرتبطة" : "المصدر / البيان"}
                      </label>
                      {formData.isRelatedToTx === "نعم" ? <div className="relative">
                          {/* 💡 التعديل هنا لإرسال transactionId للباك إند */}
                          <select value={formData.transactionId || ""} onChange={e => {
                    const selectedTx = systemTransactions.find(t => (t.dbId || t.id) === e.target.value);
                    setFormData({
                      ...formData,
                      transactionId: e.target.value,
                      reference: selectedTx ? selectedTx.ref : ""
                    });
                  }} className="w-full bg-[var(--wms-surface-2)] border border-[var(--wms-border)] rounded-md px-3 text-[var(--wms-text)] outline-none focus:border-blue-500 appearance-none cursor-pointer" style={{
                    height: "34px",
                    fontSize: "12px"
                  }}>
                            <option value="">-- اختر المعاملة --</option>
                            {systemTransactions.map(tx => <option key={tx.dbId || tx.id} value={tx.dbId || tx.id}>
                                {tx.ref || tx.id} - {tx.client || tx.owner}
                              </option>)}
                          </select>
                          <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                        </div> : <input type="text" value={formData.reference} onChange={e => handleFormChange("reference", e.target.value)} className="w-full bg-[var(--wms-surface-2)] border border-[var(--wms-border)] rounded-md px-3 text-[var(--wms-text)] outline-none focus:border-blue-500" placeholder="اكتب المصدر..." style={{
                  height: "34px",
                  fontSize: "12px"
                }} />}
                    </div>
                  </>}

                {formData.type === "مصروف" && <>
                    <div>
                      <label className="block mb-1 text-[var(--wms-text-sec)]" style={{
                  fontSize: "10px",
                  fontWeight: 700
                }}>
                        وصف المصروف
                      </label>
                      <input type="text" value={formData.statement} onChange={e => handleFormChange("statement", e.target.value)} className="w-full bg-[var(--wms-surface-2)] border border-[var(--wms-border)] rounded-md px-3 text-[var(--wms-text)] outline-none focus:border-red-500" placeholder="وصف المصروف..." style={{
                  height: "32px",
                  fontSize: "12px"
                }} />
                    </div>
                    <div className="relative">
                      <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
                  fontSize: "11px",
                  fontWeight: 700
                }}>
                        من طلب الصرف
                      </label>
                      {/* 💡 التعديل هنا: جلب أشخاص وإرسال personId */}
                      <select value={formData.personId || ""} onChange={e => {
                  const p = persons.find(x => x.id === e.target.value);
                  setFormData({
                    ...formData,
                    personId: e.target.value,
                    beneficiary: p ? p.name : ""
                  });
                }} className="w-full bg-[var(--wms-surface-2)] border border-[var(--wms-border)] rounded-md px-2 text-[var(--wms-text)] outline-none appearance-none cursor-pointer" style={{
                  height: "34px",
                  fontSize: "12px"
                }}>
                        <option value="">اختر الشخص...</option>
                        {persons.map(e => <option key={e.id} value={e.id}>
                            {e.name}
                          </option>)}
                      </select>
                      <ChevronDown className="absolute left-2 top-[26px] w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                    </div>
                  </>}

                {formData.type === "سلفة" && <>
                    <div className="relative">
                      <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
                  fontSize: "11px",
                  fontWeight: 700
                }}>
                        المستفيد
                      </label>
                      {/* 💡 التعديل هنا: جلب أشخاص وإرسال personId */}
                      <select value={formData.personId || ""} onChange={e => {
                  const p = persons.find(x => x.id === e.target.value);
                  setFormData({
                    ...formData,
                    personId: e.target.value,
                    beneficiary: p ? p.name : ""
                  });
                }} className="w-full bg-[var(--wms-surface-2)] border border-[var(--wms-border)] rounded-md px-2 text-[var(--wms-text)] outline-none appearance-none cursor-pointer" style={{
                  height: "34px",
                  fontSize: "12px"
                }}>
                        <option value="">اختر الشخص المستفيد...</option>
                        {persons.map(e => <option key={e.id} value={e.id}>
                            {e.name}
                          </option>)}
                      </select>
                      <ChevronDown className="absolute left-2 top-[26px] w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block mb-1 text-[var(--wms-text-sec)]" style={{
                    fontSize: "10px",
                    fontWeight: 700
                  }}>
                          طريقة الرد
                        </label>
                        <select value={formData.returnMethod} onChange={e => handleFormChange("returnMethod", e.target.value)} className="w-full bg-[var(--wms-surface-2)] border border-[var(--wms-border)] rounded-md px-2 text-[var(--wms-text)] outline-none cursor-pointer" style={{
                    height: "32px",
                    fontSize: "12px"
                  }}>
                          <option>دفعة واحدة</option>
                          <option>على دفعات / خصم راتب</option>
                        </select>
                      </div>
                      <div>
                        <label className="block mb-1 text-[var(--wms-text-sec)]" style={{
                    fontSize: "10px",
                    fontWeight: 700
                  }}>
                          تاريخ الرد المتوقع
                        </label>
                        <input type="date" value={formData.returnDate} onChange={e => handleFormChange("returnDate", e.target.value)} className="w-full bg-[var(--wms-surface-2)] border border-[var(--wms-border)] rounded-md px-3 text-[var(--wms-text)] outline-none cursor-pointer" style={{
                    height: "32px",
                    fontSize: "12px"
                  }} />
                      </div>
                    </div>
                  </>}
              </div>

              <div>
                <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
              fontSize: "11px",
              fontWeight: 700
            }}>
                  المبلغ *
                </label>
                <input type="number" value={formData.amount} onChange={e => handleFormChange("amount", e.target.value)} className="wms-modal-clean w-full bg-white border border-[var(--wms-border)] rounded-md px-3 text-[var(--wms-text)] font-mono text-lg font-bold outline-none focus:border-blue-500" placeholder="0" style={{
              height: "40px"
            }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
                fontSize: "11px",
                fontWeight: 700
              }}>
                    التاريخ
                  </label>
                  <input type="date" value={formData.date} onChange={e => handleFormChange("date", e.target.value)} className="w-full bg-[var(--wms-surface-2)] border border-[var(--wms-border)] rounded-md px-3 text-[var(--wms-text)] outline-none cursor-pointer" style={{
                height: "34px",
                fontSize: "12px"
              }} />
                </div>
                <div>
                  <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
                fontSize: "11px",
                fontWeight: 700
              }}>
                    البيان (يظهر في الجدول)
                  </label>
                  <input type="text" value={formData.statement} onChange={e => handleFormChange("statement", e.target.value)} className="w-full bg-[var(--wms-surface-2)] border border-[var(--wms-border)] rounded-md px-3 text-[var(--wms-text)] outline-none" placeholder="بيان..." style={{
                height: "34px",
                fontSize: "12px"
              }} />
                </div>
              </div>
              <div>
                <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
              fontSize: "11px",
              fontWeight: 700
            }}>
                  ملاحظات
                </label>
                <textarea value={formData.notes} onChange={e => handleFormChange("notes", e.target.value)} className="w-full bg-[var(--wms-surface-2)] border border-[var(--wms-border)] rounded-md px-3 py-2 text-[var(--wms-text)] resize-none outline-none" placeholder="ملاحظات اختيارية..." style={{
              height: "45px",
              fontSize: "12px"
            }}></textarea>
              </div>
              <div>
                <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
              fontSize: "11px",
              fontWeight: 700
            }}>
                  {modalMode === "edit" ? "إرفاق ملف جديد (سيستبدل القديم إن وجد)" : "المرفق (اختياري)"}
                </label>
                <label className="flex items-center justify-center gap-2 p-2 border-2 border-dashed border-[var(--wms-border)] rounded-lg text-[var(--wms-text-muted)] cursor-pointer hover:border-blue-500 transition-colors" style={{
              fontSize: "11px"
            }}>
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {formData.attachment ? formData.attachment.name : "اضغط لاختيار ملف (صورة أو PDF)"}
                  </span>
                  <input type="file" className="hidden" onChange={e => handleFormChange("attachment", e.target.files[0])} />
                </label>
              </div>
            </div>

        </WmsModal>
      )}

      {/* View Details Modal */}
      {viewingTransaction && (
        <WmsModal
          open={Boolean(viewingTransaction)}
          onClose={() => setViewingTransaction(null)}
          title="تفاصيل الحركة"
          icon={Vault}
          className="treasury-modal-shell treasury-modal-shell--details"
        >
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">النوع:</span>
                <span className="font-bold">{viewingTransaction.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">التاريخ:</span>
                <span className="font-mono">{viewingTransaction.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">المبلغ:</span>
                <span className="font-mono font-bold text-blue-600">
                  {viewingTransaction.amount.toLocaleString()} ر.س
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">المرجع:</span>
                <span>{viewingTransaction.reference || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">البيان:</span>
                <span>{viewingTransaction.statement || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">الملاحظات:</span>
                <span>{viewingTransaction.notes || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">الحالة:</span>
                <span className="font-bold">
                  {viewingTransaction.isActive ? "نشط" : "ملغى"}
                </span>
              </div>
              {viewingTransaction.attachmentUrl && <div className="pt-2 border-t flex justify-between items-center">
                  <span className="text-gray-500">المرفق:</span>
                  <a href={viewingTransaction.attachmentUrl} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline flex items-center gap-1">
                    <Paperclip className="w-4 h-4" /> عرض المرفق
                  </a>
                </div>}
            </div>
        </WmsModal>
      )}

      {/* 2. Settings Modal */}
      {isSettingsModalOpen && (
        <WmsModal
          open={isSettingsModalOpen}
          onClose={() => setIsSettingsModalOpen(false)}
          title="إعدادات الاحتياطي"
          icon={Settings2}
          className="treasury-modal-shell treasury-modal-shell--settings"
          footer={(
            <div className="flex justify-end gap-2">
              <WmsActionButton onClick={() => setIsSettingsModalOpen(false)} variant="light" size="sm">إلغاء</WmsActionButton>
              <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={196} name={"حفظ الإعدادات"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
                <WmsActionButton onClick={handleSaveSettings} icon={Save} variant="primary" size="sm">حفظ الإعدادات</WmsActionButton>
              </AccessControl>
            </div>
          )}
        >
            <div className="treasury-modal-body">
              <div className="flex items-center justify-between">
                <label className="text-[var(--wms-text)]" style={{
              fontSize: "12px",
              fontWeight: 600
            }}>
                  تفعيل الاحتياطي التلقائي
                </label>
                <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={193} name={"عنصر إجراء رقم 193"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}><button onClick={() => setReserveSettings(p => ({
                ...p,
                enabled: !p.enabled
              }))} className={`w-10 h-5 rounded-full cursor-pointer transition-colors ${reserveSettings.enabled ? "bg-green-500" : "bg-gray-300"}`}>
                  <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${reserveSettings.enabled ? "translate-x-5" : "translate-x-1"}`}></div>
                </button></AccessControl>
              </div>
              <div className={`space-y-4 transition-opacity ${reserveSettings.enabled ? "opacity-100" : "opacity-90 pointer-events-none"}`}>
                <div>
                  <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
                fontSize: "11px",
                fontWeight: 700
              }}>
                    نوع الاحتياطي
                  </label>
                  <div className="flex gap-2">
                    <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={194} name={"نسبة مئوية"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}><button onClick={() => setReserveSettings(p => ({
                    ...p,
                    type: "نسبة مئوية"
                  }))} className={`flex-1 py-1.5 rounded-md cursor-pointer transition-colors ${reserveSettings.type === "نسبة مئوية" ? "bg-blue-600 text-white" : "bg-[var(--wms-surface-2)] text-[var(--wms-text-sec)]"}`} style={{
                    fontSize: "12px",
                    fontWeight: 600
                  }}>
                      نسبة مئوية
                    </button></AccessControl>
                    <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={195} name={"مبلغ ثابت"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}><button onClick={() => setReserveSettings(p => ({
                    ...p,
                    type: "مبلغ ثابت"
                  }))} className={`flex-1 py-1.5 rounded-md cursor-pointer transition-colors ${reserveSettings.type === "مبلغ ثابت" ? "bg-blue-600 text-white" : "bg-[var(--wms-surface-2)] text-[var(--wms-text-sec)]"}`} style={{
                    fontSize: "12px",
                    fontWeight: 600
                  }}>
                      مبلغ ثابت
                    </button></AccessControl>
                  </div>
                </div>
                <div>
                  <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
                fontSize: "11px",
                fontWeight: 700
              }}>
                    القيمة
                  </label>
                  <input type="number" value={reserveSettings.value} onChange={e => setReserveSettings(p => ({
                ...p,
                value: e.target.value
              }))} className="w-full bg-[var(--wms-surface-2)] border border-[var(--wms-border)] rounded-md px-3 text-[var(--wms-text)] font-mono outline-none" style={{
                height: "34px",
                fontSize: "13px"
              }} />
                </div>
                <div>
                  <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
                fontSize: "11px",
                fontWeight: 700
              }}>
                    طريقة التطبيق
                  </label>
                  <div className="space-y-2">
                    {["على الجزء النقدي فقط", "على كل معاملة", "على الإيداعات فقط"].map(m => <label key={m} className="flex items-center gap-2 p-2 rounded-md border border-[var(--wms-border)] cursor-pointer hover:bg-[var(--wms-surface-2)] transition-colors">
                        <input type="radio" checked={reserveSettings.method === m} onChange={() => setReserveSettings(p => ({
                    ...p,
                    method: m
                  }))} className="accent-blue-600" />
                        <span className="text-[var(--wms-text)]" style={{
                    fontSize: "12px"
                  }}>
                          {m}
                        </span>
                      </label>)}
                  </div>
                </div>
              </div>
            </div>
        </WmsModal>
      )}

      {/* 3. Export Modal */}
      {isExportModalOpen && (
        <WmsModal
          open={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          title="تصدير تقرير الخزنة"
          icon={Download}
          className="treasury-modal-shell treasury-modal-shell--export"
          footer={(
            <div className="flex justify-end gap-2">
              <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={197} name={"معاينة التقرير"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
                <WmsActionButton onClick={() => { setIsExportModalOpen(false); setIsPreviewModalOpen(true); }} icon={Eye} variant="light" size="sm">معاينة التقرير</WmsActionButton>
              </AccessControl>
              <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={198} name={"تصدير"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
                <WmsActionButton onClick={() => { toast.success("جاري التصدير..."); setIsExportModalOpen(false); }} icon={Download} variant="primary" size="sm">تصدير</WmsActionButton>
              </AccessControl>
            </div>
          )}
        >
            <div className="treasury-modal-body">
              <div>
                <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
              fontSize: "11px",
              fontWeight: 700
            }}>
                  نوع التقرير
                </label>
                <div className="space-y-2">
                  {["ملخص الخزنة", "حركات الخزنة", "تقرير فترة محددة"].map((t, idx) => <label key={t} className="flex items-center gap-2 p-2 rounded-md border border-[var(--wms-border)] cursor-pointer hover:bg-[var(--wms-surface-2)] transition-colors">
                        <input type="radio" name="trRepType" className="accent-blue-600" defaultChecked={idx === 0} />
                        <span className="text-[var(--wms-text)]" style={{
                  fontSize: "12px"
                }}>
                          {t}
                        </span>
                      </label>)}
                </div>
              </div>
              <div>
                <label className="block mb-1.5 text-[var(--wms-text-sec)]" style={{
              fontSize: "11px",
              fontWeight: 700
            }}>
                  صيغة الملف
                </label>
                <div className="flex gap-2">
                  <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--wms-border)] cursor-pointer hover:bg-[var(--wms-surface-2)] transition-colors">
                    <input type="radio" name="trFormat" className="accent-blue-600" defaultChecked />
                    <span className="text-[var(--wms-text)]" style={{
                  fontSize: "12px"
                }}>
                      PDF
                    </span>
                  </label>
                  <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--wms-border)] cursor-pointer hover:bg-[var(--wms-surface-2)] transition-colors">
                    <input type="radio" name="trFormat" className="accent-blue-600" />
                    <span className="text-[var(--wms-text)]" style={{
                  fontSize: "12px"
                }}>
                      Excel
                    </span>
                  </label>
                </div>
              </div>
            </div>
        </WmsModal>
      )}

      {/* 4. Preview Modal (A4 Print Layout) */}
      {isPreviewModalOpen && (
        <WmsModal
          open={isPreviewModalOpen}
          onClose={() => setIsPreviewModalOpen(false)}
          title="معاينة تقرير حركات الخزنة"
          icon={FileText}
          className="treasury-preview-modal"
          footer={(
            <div className="flex justify-end gap-2 print:hidden">
              <AccessControl code={"SCREENS_TREASURY_TREASURYPAGE_ACTION"} permissionNumber={199} name={"طباعة"} moduleName={"شاشة TreasuryPage"} tabName={"شاشة TreasuryPage"} type={"action"} rangeStart={180} rangeEnd={199}>
                <WmsActionButton onClick={() => window.print()} icon={Printer} variant="primary" size="sm">طباعة</WmsActionButton>
              </AccessControl>
            </div>
          )}
        >
            <div className="treasury-preview-body bg-gray-50 custom-scrollbar-slim">
              <div className="wms-modal-clean bg-white rounded-lg border border-gray-200 p-8 mx-auto print:border-none print:shadow-none print:p-0" style={{
            maxWidth: "900px",
            boxShadow: "rgba(0,0,0,0.06) 0px 1px 3px"
          }}>
                <div className="text-center mb-6 pb-4 border-b-2 border-blue-100">
                  <div style={{
                fontSize: "18px",
                fontWeight: 700,
                color: "#1a2332"
              }}>
                    تقرير حركات الخزنة
                  </div>
                  <div className="flex items-center justify-center gap-4 mt-2 text-gray-500" style={{
                fontSize: "11px"
              }}>
                    <span>الفترة: جميع الحركات النشطة</span>
                    <span>•</span>
                    <span>
                      تاريخ الإصدار: {new Date().toISOString().split("T")[0]}
                    </span>
                    <span>•</span>
                    <span>أُعد بواسطة: النظام</span>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3 mb-6 print:break-inside-avoid">
                  <div className="p-3 rounded-lg text-center bg-gray-50 border border-gray-200">
                    <div className="text-gray-500 text-[10px]">
                      الرصيد الافتتاحي (افتراضي)
                    </div>
                    <div className="font-mono mt-0.5 text-[16px] font-bold text-gray-600">
                      0 ر.س
                    </div>
                  </div>
                  <div className="p-3 rounded-lg text-center bg-green-50 border border-green-100">
                    <div className="text-gray-500 text-[10px]">
                      إجمالي الإيداعات
                    </div>
                    <div className="font-mono mt-0.5 text-[16px] font-bold text-green-600">
                      +
                      {activeTransactions.filter(t => ["إيداع", "تحصيل"].includes(t.type)).reduce((s, t) => s + t.amount, 0).toLocaleString()}{" "}
                      ر.س
                    </div>
                  </div>
                  <div className="p-3 rounded-lg text-center bg-red-50 border border-red-100">
                    <div className="text-gray-500 text-[10px]">
                      إجمالي السحب/المصروفات
                    </div>
                    <div className="font-mono mt-0.5 text-[16px] font-bold text-red-600">
                      -
                      {activeTransactions.filter(t => ["سحب", "مصروف", "سلفة"].includes(t.type)).reduce((s, t) => s + t.amount, 0).toLocaleString()}{" "}
                      ر.س
                    </div>
                  </div>
                  <div className="p-3 rounded-lg text-center bg-blue-50 border border-blue-100">
                    <div className="text-gray-500 text-[10px]">
                      الرصيد النهائي
                    </div>
                    <div className="font-mono mt-0.5 text-[16px] font-bold text-blue-600">
                      {currentBalance.toLocaleString()} ر.س
                    </div>
                  </div>
                </div>

                <WmsTable
                  columns={treasuryPreviewColumns}
                  data={activeTransactions.slice().reverse()}
                  rowKey="id"
                  empty="لا توجد حركات نشطة"
                  className="treasury-preview-table print:text-[10px]"
                />
              </div>
            </div>
        </WmsModal>
      )}
    </WmsPage>;
};
export default TreasuryPage;