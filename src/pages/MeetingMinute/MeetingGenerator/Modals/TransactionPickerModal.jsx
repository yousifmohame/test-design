import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X, Briefcase, Loader2, CheckCircle2 } from "lucide-react";
import api from "../../../../api/axios";
import AccessControl from "../../../../components/AccessControl";
import { WmsActionButton, WmsBadge, WmsModal } from "../../../../components/design";

export default function TransactionPickerModal({ onClose, onSelect }) {
  const [search, setSearch] = useState("");

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["private-transactions"],
    queryFn: async () => {
      try {
        const res = await api.get("/private-transactions");
        return res.data?.data || res.data || [];
      } catch (error) {
        console.error("Failed to fetch transactions:", error);
        return [];
      }
    },
    staleTime: 5 * 60 * 1000,
  });

  const filtered = useMemo(() => {
    if (!search.trim()) return transactions;
    const term = search.toLowerCase();
    return transactions.filter((tx) => {
      const txRef = String(tx.ref || tx.id || "").toLowerCase();
      const clientName = String(tx.client || tx.owner || "").toLowerCase();
      const internalName = String(tx.internalName || tx.notes?.internalName || "").toLowerCase();
      return txRef.includes(term) || clientName.includes(term) || internalName.includes(term);
    });
  }, [transactions, search]);

  return (
    <WmsModal
      open
      onClose={onClose}
      title="ربط بمعاملة نشطة"
      subtitle="ابحث واختر المعاملة المرتبطة بمحضر الاجتماع"
      icon={Briefcase}
      className="wms-meeting-picker-modal"
    >
      <div className="wms-meeting-picker-shell" dir="rtl">
        <div className="wms-meeting-picker-search">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8da0bb]" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث بالرقم، المالك، أو الاسم المتداول..."
            className="wms-meeting-picker-input"
          />
          {search ? (
            <AccessControl
              code="MEETINGGENERATOR_MODALS_TRANSACTIONPICKERMODAL_ACTION"
              permissionNumber={777}
              name="مسح البحث"
              moduleName="شاشة TransactionPickerModal"
              tabName="شاشة TransactionPickerModal"
              type="action"
              rangeStart={777}
              rangeEnd={778}
            >
              <button type="button" onClick={() => setSearch("")} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8da0bb] hover:text-rose-500">
                <X size={14} />
              </button>
            </AccessControl>
          ) : null}
        </div>

        <div className="wms-meeting-picker-list custom-scrollbar">
          {isLoading ? (
            <div className="wms-meeting-picker-state">
              <Loader2 className="mb-2 h-7 w-7 animate-spin text-[#0e7490]" />
              <span>جاري جلب المعاملات...</span>
            </div>
          ) : filtered.length > 0 ? (
            filtered.map((tx, index) => {
              const clientName = tx.client || tx.owner || "عميل غير محدد";
              const txRef = tx.ref || tx.id;
              const sysStatus = tx.status || tx.transactionStatus || "مسجلة";
              const internalName = tx.internalName || tx.notes?.internalName;
              return (
                <AccessControl
                  key={`${tx.id || "tx"}-${index}`}
                  code="MEETINGGENERATOR_MODALS_TRANSACTIONPICKERMODAL_ACTION"
                  permissionNumber={778}
                  name="اختيار"
                  moduleName="شاشة TransactionPickerModal"
                  tabName="شاشة TransactionPickerModal"
                  type="action"
                  rangeStart={777}
                  rangeEnd={778}
                >
                  <button type="button" onClick={() => onSelect(tx)} className="wms-meeting-picker-row">
                    <div className="min-w-0 text-right">
                      <p className="truncate text-[12px] font-black text-[#123f59]">{clientName}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <WmsBadge tone="teal">{txRef}</WmsBadge>
                        {internalName ? <span className="max-w-[180px] truncate text-[10px] font-bold text-[#8da0bb]">{internalName}</span> : null}
                      </div>
                    </div>
                    <WmsBadge tone="light">{sysStatus}</WmsBadge>
                    <WmsActionButton icon={CheckCircle2} variant="teal" size="sm">
                      اختيار
                    </WmsActionButton>
                  </button>
                </AccessControl>
              );
            })
          ) : (
            <div className="wms-meeting-picker-state">
              <Briefcase className="mb-2 h-7 w-7 text-[#8da0bb]" />
              <span>لا توجد معاملات مطابقة للبحث</span>
              <small>تأكد من رقم المعاملة أو اسم العميل</small>
            </div>
          )}
        </div>
      </div>
    </WmsModal>
  );
}
