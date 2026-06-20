import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../../../api/axios";
import { useAppStore } from "../../../stores/useAppStore";
import { useAuth } from "../../../context/AuthContext";
import { usePermissionBuilder } from "../../../context/PermissionBuilderContext";
import AccessControl from "../../../components/AccessControl";
import { toast } from "sonner";

// 💡 الاستيرادات للمودالز المنفصلة
import { CreateTransactionModal } from "../../../components/CreateTransactionModal";
import { TransactionDetailsModal } from "../../../components/TransactionDetails/components/TransactionDetailsModal";
import { Search, SlidersHorizontal, Plus, Download, RefreshCw, Square, Pin, Loader2, ChevronDown, Lock, Filter, X, Activity, Users, WalletCards, Clock3, CheckCircle2 } from "lucide-react";
import { WmsPage, WmsPageHero, WmsSection, WmsStatCard, WmsActionButton, WmsBadge } from "../../../components/design";

// =========================================================================
// مكون الصفحة الرئيسي (الجدول والداشبورد)
// =========================================================================
const TransactionsPage = ({
  onClose
}) => {
  const {
    openScreens,
    activeScreenId
  } = useAppStore();
  const activeScreen = openScreens.find(s => s.id === activeScreenId);
  const activeSector = activeScreen?.props?.sector || "الكل";
  const {
    user
  } = useAuth();
  const {
    isBuildMode
  } = usePermissionBuilder();
  const userPermissions = user?.permissions || [];
  const isSuperAdmin = user?.email === "admin@wms.com";

  // متغيرات الصلاحيات المنفصلة لكل عمود
  const hasTotalAccess = isSuperAdmin || isBuildMode || userPermissions.includes("TXN_COL_TOTAL");
  const hasPaidAccess = isSuperAdmin || isBuildMode || userPermissions.includes("TXN_COL_PAID");
  const hasRemainingAccess = isSuperAdmin || isBuildMode || userPermissions.includes("TXN_COL_REMAINING");
  const hasCollStatusAccess = isSuperAdmin || isBuildMode || userPermissions.includes("TXN_COL_STATUS");
  let totalVisibleColumns = 10;
  if (hasTotalAccess) totalVisibleColumns++;
  if (hasPaidAccess) totalVisibleColumns++;
  if (hasRemainingAccess) totalVisibleColumns++;
  if (hasCollStatusAccess) totalVisibleColumns++;
  const [searchQuery, setSearchQuery] = useState("");
  const [activeClientFilter, setActiveClientFilter] = useState("الكل");
  const [activeStatusFilter, setActiveStatusFilter] = useState("الكل");

  // State للفلاتر المتقدمة
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advFilters, setAdvFilters] = useState({
    type: "الكل",
    sysStatus: "الكل"
  });
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // جلب البيانات من الباك إند
  const {
    data: transactionsData = [],
    isLoading,
    refetch,
    isRefetching
  } = useQuery({
    queryKey: ["private-transactions-full"],
    queryFn: async () => {
      const res = await api.get("/private-transactions");
      return res.data?.data || [];
    }
  });

  // جلب المكاتب لترجمة الـ IDs إلى أسماء عند الفلترة
  const {
    data: coopOffices = []
  } = useQuery({
    queryKey: ["coop-offices-list"],
    queryFn: async () => {
      const res = await api.get("/coop-offices");
      return res.data?.data || [];
    }
  });
  const uniqueClients = useMemo(() => {
    const clients = transactionsData.map(tx => tx.client || tx.owner).filter(Boolean);
    return ["الكل", ...new Set(clients)].sort();
  }, [transactionsData]);
  const uniqueStatuses = useMemo(() => {
    const statuses = transactionsData.map(tx => tx.status || tx.transactionStatus || tx.notes?.transactionStatusData?.currentStatus || tx.notes?.status || "مسجلة").filter(Boolean);
    return ["الكل", ...new Set(statuses)].sort();
  }, [transactionsData]);

  // فلترة البيانات
  const filteredTransactions = useMemo(() => {
    return transactionsData.filter(tx => {
      // ===================================================================
      // ===================================================================
      const hasAgreement = tx.requestData?.hasAgreement === true || tx.hasAgreement === true;

      // أخذ الـ IDs إذا كانت موجودة، وإلا تركها فارغة تماماً
      const dId = (tx.designerOfficeId || tx.requestData?.designerOffice || "").toString().trim();
      const sId = (tx.supervisorOfficeId || tx.requestData?.supervisorOffice || "").toString().trim();

      // البحث عن الأسماء في قائمة المكاتب
      const dOffice = coopOffices.find(o => o.id === dId || o.name === dId);
      const sOffice = coopOffices.find(o => o.id === sId || o.name === sId);

      // استخراج الاسم النهائي (إذا لم يوجد مكتب، سيكون النص فارغاً)
      const designerName = dOffice ? dOffice.name.toLowerCase() : dId.toLowerCase();
      const supervisorName = sOffice ? sOffice.name.toLowerCase() : sId.toLowerCase();

      // التحقق مما إذا كان الاسم يحتوي صراحة على كلمة "ديتيلز" ويجب أن لا يكون فارغاً
      const isDesignerDetails = designerName !== "" && designerName.includes("ديتيلز");
      const isSupervisorDetails = supervisorName !== "" && supervisorName.includes("ديتيلز");


      // الشرط الإجباري الصارم: إذا لم يكن هناك اتفاقية، والمصمم ليس ديتيلز، والمشرف ليس ديتيلز -> ارفض المعاملة!
      if (!hasAgreement && !isDesignerDetails && !isSupervisorDetails) {
        return false;
      }
      // ===================================================================

      const internalName = tx.internalName || tx.notes?.internalName || "";
      const txClientName = tx.client || tx.owner || "";
      const sysStat = tx.status || tx.transactionStatus || tx.notes?.transactionStatusData?.currentStatus || tx.notes?.status || "مسجلة";
      const matchesSearch = searchQuery === "" || tx.ref?.toLowerCase().includes(searchQuery.toLowerCase()) || txClientName.toLowerCase().includes(searchQuery.toLowerCase()) || tx.district?.toLowerCase().includes(searchQuery.toLowerCase()) || internalName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesClient = activeClientFilter === "الكل" || txClientName === activeClientFilter;
      const matchesStatus = activeStatusFilter === "الكل" || sysStat === activeStatusFilter;
      const matchesSector = activeSector === "الكل" || tx.sector?.includes(activeSector);
      const matchesType = advFilters.type === "الكل" || tx.type === advFilters.type;
      const matchesSysStatus = advFilters.sysStatus === "الكل" || sysStat === advFilters.sysStatus;
      return matchesSearch && matchesClient && matchesStatus && matchesSector && matchesType && matchesSysStatus;
    });
  }, [transactionsData, searchQuery, activeClientFilter, activeStatusFilter, activeSector, advFilters, coopOffices]);

  // حساب المجاميع
  const totals = useMemo(() => {
    return filteredTransactions.reduce((acc, tx) => {
      acc.totalFees += parseFloat(tx.totalPrice || tx.totalFees) || 0;
      acc.paidAmount += parseFloat(tx.collectionAmount || tx.paidAmount) || 0;
      acc.remainingAmount += parseFloat(tx.remainingAmount) || 0;
      return acc;
    }, {
      totalFees: 0,
      paidAmount: 0,
      remainingAmount: 0
    });
  }, [filteredTransactions]);
  const handleRowClick = tx => {
    setSelectedTx(tx);
    setIsTxModalOpen(true);
  };
  const exportToCSV = () => {
    try {
      const headers = ["رقم المعاملة", "الاسم المتداول", "اسم المالك", "الحي", "القطاع", "نوع المعاملة", "المصدر"];
      if (hasTotalAccess) headers.push("إجمالي الأتعاب");
      if (hasPaidAccess) headers.push("المدفوع");
      if (hasRemainingAccess) headers.push("المتبقي");
      headers.push("حالة النظام", "التاريخ");
      const rows = filteredTransactions.map(tx => {
        const row = [tx.ref || tx.id, tx.internalName || tx.notes?.internalName || "—", tx.client || tx.owner, tx.district, tx.sector, tx.type, tx.sourceName || tx.source || "مباشر"];
        if (hasTotalAccess) row.push(tx.totalPrice || tx.totalFees || 0);
        if (hasPaidAccess) row.push(tx.collectionAmount || tx.paidAmount || 0);
        if (hasRemainingAccess) row.push(tx.remainingAmount || 0);
        row.push(tx.status || tx.transactionStatus || "مسجلة", tx.created || tx.date);
        return row.map(item => `"${String(item).replace(/"/g, '""')}"`).join(",");
      });
      const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
      });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `Transactions_Export_${new Date().toLocaleDateString("en-GB")}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("تم تصدير البيانات إلى Excel بنجاح");
    } catch (error) {
      toast.error("حدث خطأ أثناء التصدير");
    }
  };
  const handleRefresh = async () => {
    await refetch();
    toast.success("تم تحديث بيانات المعاملات");
  };
  return <WmsPage className="wms-transactions-continu-compact" dir="rtl">
      <div className="wms-ds-stack">
        <WmsPageHero
          title="متابعة المعاملات"
          subtitle="إدارة ومراقبة معاملات ديتيلز مع الفلاتر المالية والتشغيلية في شاشة واحدة."
          eyebrow="مركز المعاملات"
          screenCode={activeSector !== "الكل" ? `قطاع ${activeSector}` : "10"}
          icon={Activity}
          actions={<>
            <WmsActionButton icon={RefreshCw} variant="light" size="sm" onClick={handleRefresh} loading={isRefetching}>تحديث</WmsActionButton>
            {onClose ? <WmsActionButton icon={X} variant="danger" size="sm" onClick={onClose}>إغلاق</WmsActionButton> : null}
          </>}
        />

      {isTxModalOpen && <TransactionDetailsModal isOpen={isTxModalOpen} onClose={() => setIsTxModalOpen(false)} tx={selectedTx} refetchTable={refetch} />}

      {isCreateModalOpen && <CreateTransactionModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} refetchTable={refetch} />}

      {activeSector !== "الكل" && <div className="transaction-continu-sector-note">
          <div className="flex items-center gap-2">
            <Pin className="w-3.5 h-3.5" />
            <span>عرض المعاملات المخصصة لـ: قطاع {activeSector}</span>
          </div>
          <WmsBadge tone="teal">{filteredTransactions.length} نتيجة</WmsBadge>
        </div>}

        <div className="wms-ds-grid wms-ds-grid--4 transaction-continu-kpi-grid">
          <WmsStatCard label="إجمالي النتائج" value={filteredTransactions.length} icon={Activity} tone="teal" trendLabel="حسب الفلاتر الحالية" />
          <WmsStatCard label="إجمالي الأتعاب" value={hasTotalAccess ? totals.totalFees.toLocaleString() : "محمي"} icon={WalletCards} tone="gold" trendLabel="قيمة المعاملات الظاهرة" />
          <WmsStatCard label="المحصّل" value={hasPaidAccess ? totals.paidAmount.toLocaleString() : "محمي"} icon={CheckCircle2} tone="green" trendLabel="المبالغ المدفوعة" />
          <WmsStatCard label="المتبقي" value={hasRemainingAccess ? totals.remainingAmount.toLocaleString() : "محمي"} icon={Clock3} tone="red" trendLabel="ذمم تحتاج متابعة" />
        </div>

      <WmsSection title="البحث والتصفية" subtitle="تحكم سريع في النتائج بدون تكبير غير ضروري للشاشة." icon={SlidersHorizontal} tone="teal" bodyClassName="transaction-continu-main-body">
        {/* شريط الأدوات العلوي */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <div className="relative flex-1 max-w-[300px]">
            <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="بحث بالرقم، المالك، الحي، الاسم المتداول..." className="wms-modal-clean w-full bg-white border border-gray-200 rounded-md pr-8 pl-3 text-gray-700 placeholder:text-gray-400 h-[32px] text-[12px] outline-none focus:border-blue-500" />
          </div>

          <div className="relative flex items-center">
            <Users className="absolute right-2 w-3.5 h-3.5 text-blue-500 pointer-events-none" />
            <select value={activeClientFilter} onChange={e => setActiveClientFilter(e.target.value)} className="wms-modal-clean appearance-none bg-white border border-gray-200 rounded-md pr-7 pl-6 h-[32px] text-[11px] font-semibold text-gray-700 outline-none focus:border-blue-500 cursor-pointer min-w-[140px] max-w-[200px] truncate">
              {uniqueClients.map(client => <option key={client} value={client}>
                  {client === "الكل" ? "جميع العملاء" : client}
                </option>)}
            </select>
            <ChevronDown className="absolute left-2 w-3 h-3 text-gray-400 pointer-events-none" />
          </div>

          <div className="relative flex items-center">
            <Activity className="absolute right-2 w-3.5 h-3.5 text-amber-500 pointer-events-none" />
            <select value={activeStatusFilter} onChange={e => setActiveStatusFilter(e.target.value)} className="wms-modal-clean appearance-none bg-white border border-gray-200 rounded-md pr-7 pl-6 h-[32px] text-[11px] font-semibold text-gray-700 outline-none focus:border-blue-500 cursor-pointer min-w-[130px]">
              {uniqueStatuses.map(status => <option key={status} value={status}>
                  {status === "الكل" ? "كل الحالات" : status}
                </option>)}
            </select>
            <ChevronDown className="absolute left-2 w-3 h-3 text-gray-400 pointer-events-none" />
          </div>

          <AccessControl code={"TRANSACTIONS_TRANSACTIONCONTINU_TRANSACTIONSPAGE_ACTION"} permissionNumber={1082} name={"فلاتر متقدمة"} moduleName={"المعاملات"} tabName={"المعاملات"} type={"action"} rangeStart={1082} rangeEnd={1084}>
            <WmsActionButton icon={SlidersHorizontal} variant={showAdvancedFilters ? "primary" : "light"} size="sm" onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}>
              فلاتر متقدمة
            </WmsActionButton>
          </AccessControl>

          <AccessControl code={"TRANSACTIONS_TRANSACTIONCONTINU_TRANSACTIONSPAGE_ACTION"} permissionNumber={1083} name={"تحديث البيانات"} moduleName={"المعاملات"} tabName={"المعاملات"} type={"action"} rangeStart={1082} rangeEnd={1084}>
            <WmsActionButton icon={RefreshCw} variant="light" size="sm" loading={isRefetching} onClick={handleRefresh}>
              تحديث
            </WmsActionButton>
          </AccessControl>

          <div className="flex-1"></div>

          {/* ملخص المبالغ العلوية */}
          <div className="wms-modal-clean wms-card-clean wms-accent-gold hidden lg:flex items-center gap-3 text-[11px] bg-white border border-gray-100 px-3 py-1.5 rounded-md shadow-sm">
            <span className="text-gray-500">
              الإجمالي:{" "}
              <span className="text-gray-800 font-mono font-bold">
                {filteredTransactions.length}
              </span>
            </span>
            {hasPaidAccess && <span className="text-gray-500 border-r border-gray-200 pr-3">
                محصّل:{" "}
                <span className="font-mono font-bold text-green-600">
                  {filteredTransactions.filter(tx => (tx.collectionAmount || tx.paidAmount) >= (tx.totalPrice || tx.totalFees) && (tx.totalPrice || tx.totalFees) > 0).length}
                </span>
              </span>}
            {hasRemainingAccess && <span className="text-gray-500 border-r border-gray-200 pr-3">
                معلّق:{" "}
                <span className="font-mono font-bold text-amber-500">
                  {filteredTransactions.filter(tx => (tx.collectionAmount || tx.paidAmount) > 0 && (tx.collectionAmount || tx.paidAmount) < (tx.totalPrice || tx.totalFees)).length}
                </span>
              </span>}
            {hasTotalAccess && <span className="text-gray-500 border-r border-gray-200 pr-3">
                إجمالي الأتعاب:{" "}
                <span className="font-mono font-bold text-blue-600">
                  {totals.totalFees.toLocaleString()}
                </span>
              </span>}
          </div>

          <AccessControl code="TXN_ACTION_CREATE" name="إنشاء معاملة جديدة" moduleName="إدارة المعاملات" tabName="الجدول" type="action">
            <WmsActionButton icon={Plus} variant="primary" size="sm" onClick={() => setIsCreateModalOpen(true)}>
              معاملة جديدة
            </WmsActionButton>
          </AccessControl>

          <AccessControl code="TXN_ACTION_EXPORT" name="تصدير جدول المعاملات" moduleName="إدارة المعاملات" tabName="الجدول" type="action">
            <WmsActionButton icon={Download} variant="gold" size="sm" onClick={exportToCSV}>
              تصدير Excel
            </WmsActionButton>
          </AccessControl>
        </div>

        {/* لوحة الفلاتر المتقدمة */}
        {showAdvancedFilters && <div className="wms-modal-clean wms-card-clean wms-accent-purple flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg shadow-sm animate-in fade-in slide-in-from-top-2 shrink-0">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-500" />
              <span className="text-[11px] font-bold text-gray-700">
                تصفية إضافية:
              </span>
            </div>

            <select value={advFilters.type} onChange={e => setAdvFilters({
          ...advFilters,
          type: e.target.value
        })} className="bg-gray-50 border border-gray-200 rounded-md px-2 py-1 text-[11px] font-semibold text-gray-700 outline-none focus:border-blue-500">
              <option value="الكل">كل أنواع المعاملات</option>
              <option value="اصدار">اصدار</option>
              <option value="تجديد">تجديد</option>
              <option value="تعديل">تعديل</option>
            </select>

            <select value={advFilters.sysStatus} onChange={e => setAdvFilters({
          ...advFilters,
          sysStatus: e.target.value
        })} className="bg-gray-50 border border-gray-200 rounded-md px-2 py-1 text-[11px] font-semibold text-gray-700 outline-none focus:border-blue-500">
              <option value="الكل">كل حالات النظام</option>
              <option value="جارية">جارية</option>
              <option value="مكتملة">مكتملة</option>
              <option value="مجمّدة">مجمّدة</option>
            </select>

            <div className="flex-1"></div>

            <AccessControl code={"TRANSACTIONS_TRANSACTIONCONTINU_TRANSACTIONSPAGE_ACTION"} permissionNumber={1084} name={"مسح الفلاتر"} moduleName={"المعاملات"} tabName={"المعاملات"} type={"action"} rangeStart={1082} rangeEnd={1084}>
              <WmsActionButton variant="danger" size="sm" onClick={() => setAdvFilters({ type: "الكل", sysStatus: "الكل" })}>
                مسح الفلاتر
              </WmsActionButton>
            </AccessControl>
          </div>}

        {/* الجدول الرئيسي */}
        <div className="wms-modal-clean bg-white border border-gray-200 rounded-lg overflow-hidden flex-1 flex flex-col focus:outline-none shadow-sm mt-2">
          <div className="flex-1 overflow-auto custom-scrollbar-slim relative min-h-0">
            <table className="w-full border-collapse text-[12px] min-w-[1300px]">
              <thead className="sticky top-0 z-30">
                <tr className="h-[36px] bg-gray-50 border-b border-gray-200">
                  <th className="text-center select-none w-[36px] min-w-[36px] border-l border-gray-200">
                    <Square className="w-3.5 h-3.5 inline text-gray-400" />
                  </th>
                  <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "105px"
                }}>
                    رقم المعاملة
                  </th>
                  <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "140px"
                }}>
                    الاسم المتداول
                  </th>
                  <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "140px"
                }}>
                    اسم المالك
                  </th>
                  <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "75px"
                }}>
                    الحي
                  </th>
                  <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "80px"
                }}>
                    القطاع
                  </th>
                  <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "80px"
                }}>
                    نوع المعاملة
                  </th>
                  <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "120px"
                }}>
                    المصدر
                  </th>

                  {hasTotalAccess && <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "110px"
                }}>
                      <AccessControl code="TXN_COL_TOTAL" name="عمود إجمالي الأتعاب" moduleName="إدارة المعاملات" tabName="الجدول">
                        <span>إجمالي الأتعاب</span>
                      </AccessControl>
                    </th>}

                  {hasPaidAccess && <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "100px"
                }}>
                      <AccessControl code="TXN_COL_PAID" name="عمود المدفوع" moduleName="إدارة المعاملات" tabName="الجدول">
                        <span>المدفوع</span>
                      </AccessControl>
                    </th>}

                  {hasRemainingAccess && <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "110px"
                }}>
                      <AccessControl code="TXN_COL_REMAINING" name="عمود المتبقي" moduleName="إدارة المعاملات" tabName="الجدول">
                        <span>المتبقي</span>
                      </AccessControl>
                    </th>}

                  {hasCollStatusAccess && <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "110px"
                }}>
                      <AccessControl code="TXN_COL_STATUS" name="عمود حالة التحصيل" moduleName="إدارة المعاملات" tabName="الجدول">
                        <span>حالة التحصيل المالي</span>
                      </AccessControl>
                    </th>}

                  <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "90px"
                }}>
                    حالة المعاملة
                  </th>
                  <th className="text-right px-2 whitespace-nowrap font-bold text-[11px] text-gray-600 border-l border-gray-200" style={{
                  width: "100px"
                }}>
                    التاريخ
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? <tr>
                    <td colSpan={totalVisibleColumns} className="text-center py-10">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-500 mx-auto mb-2" />
                      <span className="text-slate-500 font-bold">
                        جاري جلب المعاملات...
                      </span>
                    </td>
                  </tr> : filteredTransactions.length > 0 ? filteredTransactions.map(tx => {
                const internalName = tx.internalName || tx.notes?.internalName || "—";
                const total = parseFloat(tx.totalPrice || tx.totalFees) || 0;
                const paid = parseFloat(tx.collectionAmount || tx.paidAmount) || 0;
                const remaining = parseFloat(tx.remainingAmount) || (total > 0 ? total - paid : 0);
                const percent = total > 0 ? Math.min(100, Math.round(paid / total * 100)) : 0;
                const progressColor = percent === 100 ? "bg-green-500" : percent > 0 ? "bg-amber-400" : "bg-red-500";
                return <tr key={tx.id} onClick={() => handleRowClick(tx)} className="cursor-pointer transition-colors border-b border-gray-100 hover:bg-blue-50 group">
                        <td className="text-center border-l border-gray-100 py-2">
                          <Square className="w-3.5 h-3.5 inline text-gray-300" />
                        </td>
                        <td className="px-2 border-l border-gray-100 py-2">
                          <span className="font-mono text-[11.5px] font-bold text-blue-600 group-hover:underline">
                            {tx.ref || tx.id}
                          </span>
                        </td>
                        <td className="px-2 border-l border-gray-100 font-bold text-gray-600 text-[10px] py-2">
                          {internalName}
                        </td>
                        <td className="px-2 border-l border-gray-100 font-bold text-gray-700 py-2">
                          {tx.client || tx.owner}
                        </td>
                        <td className="px-2 border-l border-gray-100 text-gray-500 py-2">
                          {tx.district}
                        </td>
                        <td className="px-2 border-l border-gray-100 text-gray-500 py-2">
                          {tx.sector}
                        </td>
                        <td className="px-2 border-l border-gray-100 font-bold text-gray-600 py-2">
                          {tx.type}
                        </td>
                        <td className="px-2 border-l border-gray-100 py-2">
                          <WmsBadge tone="light">{tx.sourceName || tx.source || "مباشر"}</WmsBadge>
                        </td>

                        {hasTotalAccess && <td className="px-2 border-l border-gray-100 font-mono font-bold text-gray-800 py-2">
                            {(tx.totalPrice || tx.totalFees || 0).toLocaleString()}
                          </td>}

                        {hasPaidAccess && <td className="px-2 border-l border-gray-100 font-mono font-bold text-green-600 py-2">
                            {(tx.collectionAmount || tx.paidAmount || 0).toLocaleString()}
                          </td>}

                        {hasRemainingAccess && <td className="px-2 border-l border-gray-100 font-mono font-bold text-red-600 py-2">
                            {(tx.remainingAmount || 0).toLocaleString()}
                          </td>}

                        {hasCollStatusAccess && <td className="px-2 border-l border-gray-100 align-middle py-1.5">
                            <AccessControl code="TXN_COL_STATUS" name="رؤية حالة التحصيل" moduleName="إدارة المعاملات" tabName="الجدول" fallback={<span className="inline-flex items-center gap-1 text-[9px] font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                                  <Lock className="w-2 h-2" /> محمي
                                </span>}>
                              <div className="flex flex-col gap-1 w-full max-w-[100px]">
                                <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden border border-gray-300/50">
                                  <div className={`h-full ${progressColor} transition-all duration-500`} style={{
                            width: `${percent}%`
                          }}></div>
                                </div>
                                <div className="flex flex-col text-[9.5px] font-mono leading-tight">
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">
                                      النسبة:
                                    </span>
                                    <span className="font-bold text-gray-800">
                                      {percent}%
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">محصل:</span>
                                    <span className="font-bold text-green-600">
                                      {paid.toLocaleString()}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">
                                      متبقي:
                                    </span>
                                    <span className="font-bold text-red-500">
                                      {remaining.toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </AccessControl>
                          </td>}

                        <td className="px-2 border-l border-gray-100 py-2">
                          <WmsBadge tone="teal">{tx.status || tx.transactionStatus || "مسجلة"}</WmsBadge>
                        </td>
                        <td className="px-2 border-l border-gray-100 font-mono text-[10px] text-gray-400 py-2">
                          {tx.created || tx.date}
                        </td>
                      </tr>;
              }) : <tr>
                    <td colSpan={totalVisibleColumns} className="text-center py-10 text-gray-400 font-bold">
                      لا توجد معاملات مطابقة
                    </td>
                  </tr>}
              </tbody>

              <tfoot className="sticky bottom-0 z-30">
                <tr className="h-[34px] bg-gray-100 border-t border-gray-200">
                  <td className="border-l border-gray-200"></td>
                  <td className="px-2 font-bold text-[11px] text-gray-700 border-l border-gray-200">
                    المجموع ({filteredTransactions.length})
                  </td>
                  <td className="border-l border-gray-200"></td>
                  <td className="border-l border-gray-200"></td>
                  <td className="border-l border-gray-200"></td>
                  <td className="border-l border-gray-200"></td>
                  <td className="border-l border-gray-200"></td>
                  <td className="border-l border-gray-200"></td>

                  {hasTotalAccess && <td className="px-2 font-mono font-bold text-[12px] text-blue-700 border-l border-gray-200">
                      {totals.totalFees.toLocaleString()}
                    </td>}
                  {hasPaidAccess && <td className="px-2 font-mono font-bold text-[12px] text-green-700 border-l border-gray-200">
                      {totals.paidAmount.toLocaleString()}
                    </td>}
                  {hasRemainingAccess && <td className="px-2 font-mono font-bold text-[12px] text-red-700 border-l border-gray-200">
                      {totals.remainingAmount.toLocaleString()}
                    </td>}
                  {hasCollStatusAccess && <td className="border-l border-gray-200"></td>}

                  <td className="border-l border-gray-200"></td>
                  <td className="border-l border-gray-200"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </WmsSection>
      </div>
    </WmsPage>;
};
export default TransactionsPage;
